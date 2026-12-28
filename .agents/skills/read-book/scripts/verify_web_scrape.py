#!/usr/bin/env python3
import argparse
import concurrent.futures
import html as html_lib
import json
import logging
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path
from typing import cast

from bs4 import BeautifulSoup, Comment, Doctype, Tag
from bs4.element import Declaration, NavigableString, ProcessingInstruction
from markdown_it import MarkdownIt

from book_html import inline_svg_slices, is_large_svg, parse_svg, svg_external_resources

logger = logging.getLogger("verify_web_scrape")
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; agc-read-book/1.0)"}
BOILERPLATE_SELECTORS = ("nav", "script", "style", "noscript")
INLINE_TAGS = {
    "a", "abbr", "b", "bdi", "bdo", "cite", "code", "del", "em", "i", "ins",
    "kbd", "label", "mark", "q", "s", "samp", "small", "span", "strong", "sub",
    "sup", "time", "u", "var",
}


def select_content_html(
    raw_html: str, *, content_selector: str | None = None,
    exclude_selectors: list[str] | tuple[str, ...] = (),
) -> str:
    soup = BeautifulSoup(raw_html, "html.parser")
    if content_selector:
        root = soup.select_one(content_selector)
        if root is None:
            raise ValueError(f"content selector did not match: {content_selector}")
    else:
        root = soup.find("main") or soup.find("article") or soup.body or soup
    # Restore original XML slices after HTML parsing, which lowercases viewBox.
    slices = inline_svg_slices(raw_html)
    svg_tags = [svg for svg in soup.find_all("svg") if not svg.find_parent("svg")]
    if len(slices) != len(svg_tags):
        raise ValueError("cannot map inline SVGs to source HTML")
    for index, svg in enumerate(svg_tags):
        svg.replace_with(Comment(f"agc-svg:{index}"))
    for selector in (*BOILERPLATE_SELECTORS, *exclude_selectors):
        for junk in root.select(selector):
            logger.debug("excluding content selector=%s tag=%s", selector, junk.name)
            junk.decompose()
    return re.sub(
        r"<!--agc-svg:(\d+)-->", lambda match: slices[int(match.group(1))][2], str(root)
    )


def _normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", html_lib.unescape(text)).strip()


def _normalize_pre(text: str) -> str:
    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    text = "\n".join(line.rstrip() for line in lines).strip("\n")
    return re.sub(r"\n{3,}", "\n\n", text)


def _text_blocks(root: Tag) -> list[dict]:
    blocks = []
    owner = None
    parts = []

    def flush():
        if not parts:
            return
        assert owner is not None
        text = "".join(parts)
        text = _normalize_pre(text) if owner.name == "pre" else _normalize_text(text)
        if text.strip():
            blocks.append({"tag": owner.name, "text": text})
        parts.clear()

    for node in root.descendants:
        if isinstance(node, Tag) and node.name == "br":
            if owner is not None:
                parts.append("\n")
            continue
        if not isinstance(node, NavigableString) or isinstance(node, (Comment, Doctype, ProcessingInstruction, Declaration)):
            continue
        if not str(node).strip():
            if owner is not None:
                parts.append(str(node))
            continue
        pre_ancestor = node.find_parent("pre")
        parent = pre_ancestor if pre_ancestor is not None else cast(Tag, node.parent)
        if any(
            ancestor.name in {"script", "style", "noscript", "head", "svg"}
            or ancestor.has_attr("hidden")
            or ancestor.get("aria-hidden") == "true"
            or re.search(r"(?:display\s*:\s*none|visibility\s*:\s*hidden)", cast(str, ancestor.get("style", "")), re.I)
            for ancestor in node.parents if isinstance(ancestor, Tag)
        ):
            continue
        if pre_ancestor is None:
            while parent.name in INLINE_TAGS and parent.parent is not None:
                parent = cast(Tag, parent.parent)
        if parent is not owner:
            flush()
            owner = parent
        parts.append(str(node))
    flush()
    return blocks


def _extract_source_url(markdown: str) -> str | None:
    match = re.search(r"^\s*-\s*\*\*Source\*\*:\s*(\S+)", markdown, re.MULTILINE)
    return match.group(1).strip("<>") if match else None


def find_missing_blocks(
    raw_html: str, markdown: str, *, min_chars: int = 12, probe_len: int = 35,
    md_dir: Path | None = None, md_path: Path | None = None,
    content_selector: str | None = None, exclude_selectors: list[str] | tuple[str, ...] = (),
) -> dict:
    # Legacy keywords stay callable, but never weaken full-text checks.
    source_html = select_content_html(
        raw_html, content_selector=content_selector, exclude_selectors=exclude_selectors
    )
    html_svg_count = sum(is_large_svg(parse_svg(raw)) for _, _, raw in inline_svg_slices(source_html))
    source = BeautifulSoup(source_html, "html.parser")
    html_img_count = len([img for img in source.find_all("img") if not img.find_parent("svg")])
    rendered = BeautifulSoup(
        MarkdownIt("commonmark", {"html": True}).enable("table").render(markdown), "html.parser"
    )
    plain = "\n".join(block["text"] for block in _text_blocks(rendered))
    missing_blocks = []
    cursor = 0
    for block in _text_blocks(source):
        index = plain.find(block["text"], cursor)
        if index < 0:
            missing_blocks.append({"tag": block["tag"], "path": block["tag"], "snippet": block["text"][:200]})
        else:
            cursor = index + len(block["text"])

    formatting_mismatches = []
    for tags, kind in ((["em", "i"], "emphasis"), (["strong", "b"], "strong")):
        expected = Counter(
            _normalize_text(tag.get_text()) for tag in source.find_all(tags)
            if not tag.find_parent("svg") and _normalize_text(tag.get_text())
        )
        actual = Counter(_normalize_text(tag.get_text()) for tag in rendered.find_all(tags))
        for text, count in expected.items():
            if actual[text] < count:
                formatting_mismatches.append({"kind": kind, "text": text, "expected": count, "actual": actual[text]})

    md_images = rendered.find_all("img")
    base = Path(md_path).parent if md_path is not None else Path(md_dir) if md_dir is not None else None
    broken_assets = []
    svg_font_warnings = []
    svg_refs = set()
    for img in md_images:
        src = cast(str, img.get("src", ""))
        parsed = urllib.parse.urlsplit(src)
        if parsed.scheme in {"http", "https", "data", "blob"} or src.startswith("//"):
            continue
        if parsed.scheme not in {"", "file"} or not parsed.path:
            broken_assets.append({"src": src, "reason": "invalid local image path"})
            continue
        relative = Path(urllib.parse.unquote(parsed.path))
        is_svg = relative.suffix.lower() == ".svg"
        if base is None:
            if is_svg:
                svg_refs.add(str(relative))
            continue
        path = relative if relative.is_absolute() else base / relative
        if not path.is_file() or path.stat().st_size == 0:
            broken_assets.append({"src": src, "reason": "missing or empty local image", "path": str(path)})
            continue
        if is_svg:
            try:
                root = ET.fromstring(path.read_bytes())
                if root.tag.rsplit("}", 1)[-1] != "svg":
                    raise ValueError("root element is not svg")
                font_warnings = []
                resources = svg_external_resources(root, font_warnings=font_warnings)
                svg_font_warnings.extend(
                    {"src": src, "url": url, "reason": "external web font; system-font fallback"}
                    for url in font_warnings
                )
                if resources:
                    raise ValueError("SVG has unresolved external dependencies")
            except (ET.ParseError, ValueError) as exc:
                broken_assets.append({"src": src, "reason": f"invalid SVG XML: {exc}", "path": str(path)})
                continue
            svg_refs.add(str(path.resolve()))
    missing_svgs = [
        {"index": index + 1, "reason": "missing valid local SVG reference"}
        for index in range(len(svg_refs), html_svg_count)
    ]
    return {
        "missing_blocks": missing_blocks, "missing_svgs": missing_svgs,
        "broken_assets": broken_assets, "svg_font_warnings": svg_font_warnings,
        "formatting_mismatches": formatting_mismatches,
        "html_img_count": html_img_count, "html_svg_count": html_svg_count,
        "md_img_count": len(md_images),
        "img_count_mismatch": len(md_images) != html_img_count + html_svg_count,
    }


def _fetch_html(url: str, timeout: int = 30) -> str:
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read().decode(response.headers.get_content_charset() or "utf-8", errors="strict")


def report_failed(report: dict) -> bool:
    return any(report.get(key) for key in (
        "error", "missing_blocks", "missing_svgs", "broken_assets", "formatting_mismatches", "img_count_mismatch"
    ))


def verify_directory(
    md_dir: Path, *, workers: int = 6, timeout: int = 30,
    html_dir: Path | None = None, live: bool = False,
    content_selector: str | None = None, exclude_selectors: list[str] | tuple[str, ...] = (),
) -> list[dict]:
    md_dir = Path(md_dir)
    files = sorted(path for path in md_dir.glob("*.md") if path.is_file())
    if not files:
        raise ValueError(f"no .md files found in {md_dir}")

    def check_one(path: Path) -> dict:
        markdown = path.read_text(encoding="utf-8")
        url = _extract_source_url(markdown)
        snapshots = [Path(html_dir) / f"{path.stem}.html"] if html_dir is not None else [
            directory / "html" / f"{path.stem}.html"
            for directory in (md_dir, md_dir.parent, md_dir.parent.parent)
        ]
        snapshot = next((candidate for candidate in snapshots if candidate.is_file()), None)
        try:
            if snapshot is not None and not live:
                logger.info("verifying snapshot file=%s html=%s", path, snapshot)
                raw_html = snapshot.read_text(encoding="utf-8")
            elif html_dir is not None and not live:
                raise FileNotFoundError(f"HTML snapshot missing: {snapshots[0]}")
            else:
                if not url:
                    raise ValueError("missing **Source** URL and HTML snapshot")
                logger.info("verifying live source file=%s url=%s", path, url)
                raw_html = _fetch_html(url, timeout=timeout)
            report = find_missing_blocks(
                raw_html, markdown, md_path=path, content_selector=content_selector,
                exclude_selectors=exclude_selectors,
            )
            return {"file": path.name, "url": url, "error": None, **report}
        except (OSError, ValueError, ET.ParseError) as exc:
            logger.error("verification failed file=%s url=%s err=%s", path, url, exc)
            return {"file": path.name, "url": url, "error": str(exc)}

    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as executor:
        return list(executor.map(check_one, files))


def main(argv: list[str] | None = None) -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    parser = argparse.ArgumentParser(description="Verify scraped chapters against snapshots or live **Source** HTML.")
    parser.add_argument("md_dir", type=Path)
    parser.add_argument("--workers", type=int, default=6)
    parser.add_argument("--html-dir", type=Path)
    parser.add_argument("--live", action="store_true")
    parser.add_argument("--content-selector")
    parser.add_argument("--exclude-selector", action="append", default=[])
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args(argv)
    results = verify_directory(
        args.md_dir, workers=args.workers, html_dir=args.html_dir, live=args.live,
        content_selector=args.content_selector, exclude_selectors=args.exclude_selector,
    )
    failures = [report for report in results if report_failed(report)]
    if args.as_json:
        print(json.dumps({"total": len(results), "failed": len(failures), "results": results}, ensure_ascii=False, indent=2))
    else:
        for report in failures:
            print(f"FAIL {report['file']}: {json.dumps(report, ensure_ascii=False)}")
        print(f"SUMMARY total={len(results)} ok={len(results) - len(failures)} failed={len(failures)}")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
