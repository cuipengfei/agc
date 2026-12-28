#!/usr/bin/env python3
import argparse
import concurrent.futures
import hashlib
import json
import logging
import mimetypes
import re
import threading
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import cast

from bs4 import BeautifulSoup

from book_html import convert_html_to_markdown, extract_inline_svgs
from verify_web_scrape import HEADERS, _fetch_html, report_failed, select_content_html, verify_directory

logger = logging.getLogger("fetch_web_book")


def _slugify(text: str) -> str:
    return re.sub(r"[^\w-]+", "-", text.lower()).strip("-_")[:64] or "chapter"


def load_manifest(inputs: list[str]) -> list[dict]:
    if len(inputs) == 1 and Path(inputs[0]).is_file():
        path = Path(inputs[0])
        text = path.read_text(encoding="utf-8")
        if path.suffix.lower() == ".json":
            entries = json.loads(text)
            if not isinstance(entries, list) or any(not isinstance(entry, dict) for entry in entries):
                raise ValueError("JSON manifest must be a list of objects")
        else:
            entries = []
            for line in text.splitlines():
                if line.strip():
                    url, _, title = line.strip().partition("\t")
                    entries.append({"url": url, "title": title})
    else:
        entries = [{"url": url} for url in inputs]
    if not entries:
        raise ValueError("manifest contains no URLs")
    filenames = set()
    result = []
    width = max(2, len(str(len(entries))))
    for index, entry in enumerate(entries, 1):
        url = entry.get("url")
        if not isinstance(url, str) or urllib.parse.urlsplit(url).scheme not in {"http", "https", "file"}:
            raise ValueError(f"invalid manifest URL at entry {index}")
        for field in ("title", "author", "published", "filename"):
            if entry.get(field) is not None and not isinstance(entry[field], str):
                raise ValueError(f"manifest field {field} must be text at entry {index}")
        name = entry.get("filename") or f"{index:0{width}d}-{_slugify(entry.get('title') or Path(urllib.parse.urlsplit(url).path).stem)}.md"
        if Path(name).name != name or not name.endswith(".md") or name.startswith("."):
            raise ValueError(f"unsafe Markdown filename: {name}")
        if name in filenames:
            raise ValueError(f"duplicate Markdown filename: {name}")
        filenames.add(name)
        result.append({**entry, "url": url, "filename": name})
    return result


def _markdown_text(value: str) -> str:
    return re.sub(r"([\\`*_{}\[\]<>])", r"\\\1", " ".join(value.splitlines()))


def fetch_book(
    entries: list[dict], out: Path, *, content_selector: str | None = None,
    exclude_selectors: list[str] | tuple[str, ...] = (), workers: int = 6,
    use_cache: bool = False,
) -> list[dict]:
    if workers < 1:
        raise ValueError("workers must be at least 1")
    out.mkdir(parents=True, exist_ok=True)
    html_dir = out.parent / "html"
    html_dir.mkdir(parents=True, exist_ok=True)
    figures_dir = out / "figures"
    figures_dir.mkdir(parents=True, exist_ok=True)
    lock_guard = threading.Lock()
    image_locks: dict[str, threading.Lock] = {}
    image_files: dict[str, str] = {}

    def download_image(url: str, page_url: str) -> str:
        scheme = urllib.parse.urlsplit(url).scheme
        if scheme not in {"http", "https", "file", "data"}:
            raise ValueError(f"unsupported image URL scheme: {scheme}")
        if scheme == "file" and urllib.parse.urlsplit(page_url).scheme != "file":
            raise ValueError("remote pages cannot read local image files")
        with lock_guard:
            lock = image_locks.setdefault(url, threading.Lock())
        with lock:
            if url in image_files:
                return image_files[url]
            identity = hashlib.sha256(url.encode("utf-8")).hexdigest()[:16]
            if use_cache:
                for cached in sorted(figures_dir.glob(f"image-{identity}.*")):
                    if cached.is_file() and cached.stat().st_size:
                        if cached.suffix.lower() == ".svg":
                            ET.fromstring(cached.read_bytes())
                        image_files[url] = cached.name
                        return cached.name
            logger.info("downloading image id=%s url=%s", identity, "data:" if scheme == "data" else url)
            request = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(request, timeout=30) as response:
                data = response.read()
                mime = response.headers.get_content_type()
            if not data or not mime.startswith("image/"):
                raise ValueError(f"invalid image response id={identity} mime={mime}")
            suffix = mimetypes.guess_extension(mime) or Path(urllib.parse.urlsplit(url).path).suffix
            if mime == "image/svg+xml":
                ET.fromstring(data)
            filename = f"image-{identity}{suffix}"
            (figures_dir / filename).write_bytes(data)
            image_files[url] = filename
            return filename

    def fetch_one(entry: dict) -> None:
        url = entry["url"]
        filename = entry["filename"]
        snapshot = html_dir / f"{Path(filename).stem}.html"
        logger.info("fetching chapter url=%s file=%s cache=%s", url, filename, use_cache)
        if use_cache and snapshot.is_file():
            raw_html = snapshot.read_text(encoding="utf-8")
        else:
            raw_html = _fetch_html(url)
            snapshot.write_text(raw_html, encoding="utf-8")
        document = BeautifulSoup(raw_html, "html.parser")
        base_tag = document.find("base", href=True)
        base_url = urllib.parse.urljoin(url, cast(str, base_tag["href"])) if base_tag else url
        content = select_content_html(
            raw_html, content_selector=content_selector, exclude_selectors=exclude_selectors
        )
        def load_svg_image(image_url: str) -> tuple[bytes, str]:
            local_name = download_image(image_url, url)
            path = figures_dir / local_name
            mime, _ = mimetypes.guess_type(path.name)
            if not mime or not mime.startswith("image/"):
                raise ValueError(f"cannot identify image MIME type: {local_name}")
            return path.read_bytes(), mime

        content, svg_assets = extract_inline_svgs(
            content, figures_dir, Path(filename).stem, base_url=base_url, image_loader=load_svg_image
        )
        extracted_paths = {f"./figures/{asset['file']}" for asset in svg_assets}
        soup = BeautifulSoup(content, "html.parser")
        for image in soup.find_all("img"):
            src = cast(str, image.get("src") or image.get("data-src") or "")
            if src in extracted_paths:
                continue
            if not src:
                srcset = cast(str, image.get("srcset", ""))
                src = srcset.split(",", 1)[0].strip().split(" ", 1)[0]
            if not src:
                raise ValueError(f"image has no source url={url} file={filename}")
            image_url = urllib.parse.urljoin(base_url, src)
            local_name = download_image(image_url, url)
            image["src"] = f"./figures/{local_name}"
            for attribute in ("srcset", "data-src", "loading"):
                image.attrs.pop(attribute, None)
        markdown, heading, warnings = convert_html_to_markdown(str(soup))
        if warnings:
            raise ValueError(f"conversion warnings file={filename}: {warnings}")
        if not markdown.strip():
            raise ValueError(f"empty chapter content file={filename} url={url}")
        title = entry.get("title") or heading or (document.title.get_text(strip=True) if document.title else Path(filename).stem)
        if markdown.splitlines()[0] == f"# {title}":
            markdown = markdown.partition("\n")[2].lstrip("\n")
        metadata = []
        for key, label in (("author", "Author"), ("published", "Published")):
            metadata.append(f"- **{label}**: {_markdown_text(entry.get(key) or '')}")
        metadata.append(f"- **Source**: <{url}>")
        text = f"# {_markdown_text(title)}\n\n" + "\n".join(metadata) + f"\n\n{markdown.rstrip()}\n"
        temporary = out / f".{filename}.tmp"
        temporary.write_text(text, encoding="utf-8")
        temporary.replace(out / filename)
        logger.info("saved chapter file=%s snapshot=%s", out / filename, snapshot)

    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as executor:
        list(executor.map(fetch_one, entries))
    return verify_directory(
        out, workers=workers, html_dir=html_dir, content_selector=content_selector,
        exclude_selectors=exclude_selectors,
    )


def main(argv: list[str] | None = None) -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    parser = argparse.ArgumentParser(description="Fetch a web-book manifest, preserve figures, and verify every chapter.")
    parser.add_argument("manifest_or_urls", nargs="+")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--content-selector")
    parser.add_argument("--exclude-selector", action="append", default=[])
    parser.add_argument("--workers", type=int, default=6)
    parser.add_argument("--use-cache", action="store_true")
    args = parser.parse_args(argv)
    try:
        entries = load_manifest(args.manifest_or_urls)
        results = fetch_book(
            entries, args.out, content_selector=args.content_selector,
            exclude_selectors=args.exclude_selector, workers=args.workers, use_cache=args.use_cache,
        )
    except (OSError, ValueError, ET.ParseError) as exc:
        logger.error("web-book acquisition failed out=%s err=%s", args.out, exc)
        return 1
    failures = [report for report in results if report_failed(report)]
    for report in failures:
        print(json.dumps(report, ensure_ascii=False))
    print(f"SUMMARY total={len(results)} ok={len(results) - len(failures)} failed={len(failures)}")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
