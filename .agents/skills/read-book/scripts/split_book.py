#!/usr/bin/env python3
import argparse
import hashlib
import json
import logging
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from bs4 import BeautifulSoup, NavigableString, Tag
from ebooklib import ITEM_DOCUMENT, epub
from pypdf import PdfReader

logger = logging.getLogger("split_book")

MIN_CHAPTER_CHARS = 40
DEFAULT_OUT_ROOT = Path("local/reading")
DEFAULT_PAGES_PER_CHUNK = 25


def _slugify(text: str, fallback: str = "section") -> str:
    cleaned = re.sub(r"[^\w\u4e00-\u9fff-]+", "-", text.strip().lower())
    cleaned = re.sub(r"-{2,}", "-", cleaned).strip("-_")
    return cleaned[:48] or fallback


def _sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _word_count(text: str) -> int:
    latin_words = re.findall(r"[A-Za-z0-9_]+", text)
    cjk_chars = re.findall(r"[\u4e00-\u9fff]", text)
    return len(latin_words) + len(cjk_chars)


def _table_to_markdown(table: Tag) -> str:
    rows: list[list[str]] = []
    for tr in table.find_all("tr"):
        cells = [
            re.sub(r"\s+", " ", cell.get_text(" ", strip=True)).replace("|", "\\|")
            for cell in tr.find_all(["th", "td"])
        ]
        if cells:
            rows.append(cells)
    if not rows:
        return ""
    col_count = max(len(r) for r in rows)
    normalized = [r + [""] * (col_count - len(r)) for r in rows]
    header = "| " + " | ".join(normalized[0]) + " |"
    sep = "| " + " | ".join(["---"] * col_count) + " |"
    body = ["| " + " | ".join(r) + " |" for r in normalized[1:]]
    return "\n".join([header, sep, *body])


def _inline_to_markdown(node: Tag | NavigableString) -> str:
    if isinstance(node, NavigableString):
        return str(node)
    name = (node.name or "").lower()
    if name in {"script", "style"}:
        return ""
    if name == "br":
        return "\n"
    if name == "code":
        text = node.get_text()
        return f"`{text}`" if text else ""
    inner = "".join(_inline_to_markdown(child) for child in node.children)
    if name in {"strong", "b"} and inner.strip():
        return f"**{inner.strip()}**"
    if name in {"em", "i"} and inner.strip():
        return f"*{inner.strip()}*"
    return inner


def html_to_markdown(raw_html: str) -> tuple[str, str | None]:
    soup = BeautifulSoup(raw_html, "html.parser")
    for junk in soup.find_all(["script", "style", "nav"]):
        junk.decompose()

    root = soup.body or soup
    first_heading: str | None = None
    blocks: list[str] = []

    def walk(container: Tag) -> None:
        nonlocal first_heading
        for child in container.children:
            if isinstance(child, NavigableString):
                text = re.sub(r"\s+", " ", str(child)).strip()
                if text:
                    blocks.append(text)
                continue
            if not isinstance(child, Tag):
                continue
            name = (child.name or "").lower()
            if name in {"h1", "h2", "h3", "h4", "h5", "h6"}:
                level = int(name[1])
                title = re.sub(r"\s+", " ", child.get_text(" ", strip=True))
                if title:
                    if first_heading is None:
                        first_heading = title
                    blocks.append(f"{'#' * level} {title}")
            elif name == "pre":
                code_tag = child.find("code")
                lang = ""
                if code_tag and code_tag.get("class"):
                    for cls in code_tag.get("class"):
                        if cls.startswith("language-"):
                            lang = cls.removeprefix("language-")
                            break
                code_text = (code_tag or child).get_text().strip("\n")
                if code_text:
                    blocks.append(f"```{lang}\n{code_text}\n```")
            elif name == "blockquote":
                quote_lines = [
                    line.strip()
                    for line in child.get_text("\n").splitlines()
                    if line.strip()
                ]
                if quote_lines:
                    blocks.append("\n".join(f"> {line}" for line in quote_lines))
            elif name in {"ul", "ol"}:
                items: list[str] = []
                for idx, li in enumerate(child.find_all("li", recursive=False), start=1):
                    text = re.sub(r"\s+", " ", _inline_to_markdown(li)).strip()
                    if text:
                        prefix = f"{idx}. " if name == "ol" else "- "
                        items.append(f"{prefix}{text}")
                if items:
                    blocks.append("\n".join(items))
            elif name == "table":
                md_table = _table_to_markdown(child)
                if md_table:
                    blocks.append(md_table)
            elif name == "p":
                text = re.sub(r"\s+", " ", _inline_to_markdown(child)).strip()
                if text:
                    blocks.append(text)
            elif name in {"div", "section", "article", "main", "header", "figure", "aside"}:
                walk(child)
            else:
                text = re.sub(r"\s+", " ", _inline_to_markdown(child)).strip()
                if text:
                    blocks.append(text)

    walk(root)
    markdown = "\n\n".join(blocks).strip()
    return markdown, first_heading


def _collect_epub_toc(toc_items: list | tuple, mapping: dict[str, str]) -> None:
    for entry in toc_items:
        if isinstance(entry, epub.Link):
            href = entry.href.split("#", 1)[0]
            if href and href not in mapping and entry.title:
                mapping[href] = entry.title.strip()
        elif isinstance(entry, (list, tuple)) and len(entry) == 2:
            section, children = entry
            if hasattr(section, "href") and section.href:
                href = section.href.split("#", 1)[0]
                if href and href not in mapping and getattr(section, "title", None):
                    mapping[href] = str(section.title).strip()
            if isinstance(children, (list, tuple)):
                _collect_epub_toc(children, mapping)


def _extract_epub(input_path: Path) -> tuple[str, list[dict]]:
    book = epub.read_epub(str(input_path))
    title_meta = book.get_metadata("DC", "title")
    book_title = title_meta[0][0].strip() if title_meta and title_meta[0] else input_path.stem

    toc_map: dict[str, str] = {}
    _collect_epub_toc(book.toc, toc_map)

    items_by_id = {
        item.get_id(): item
        for item in book.get_items_of_type(ITEM_DOCUMENT)
    }

    chapters: list[dict] = []
    for spine_id, _linear in book.spine:
        item = items_by_id.get(spine_id)
        if item is None:
            continue
        raw_html = item.get_content().decode("utf-8", errors="replace")
        md_body, heading = html_to_markdown(raw_html)
        if len(re.sub(r"\s+", "", md_body)) < MIN_CHAPTER_CHARS:
            logger.warning(
                "skipping sparse epub item id=%s name=%s chars=%d",
                spine_id,
                item.get_name(),
                len(md_body),
            )
            continue

        item_name = item.get_name()
        base_name = Path(item_name).name
        title = (
            toc_map.get(item_name)
            or toc_map.get(base_name)
            or heading
            or Path(item_name).stem
        )
        if not md_body.lstrip().startswith("#"):
            md_body = f"# {title}\n\n{md_body}"
        chapters.append({"title": title, "content": md_body, "page_range": None})

    if not chapters:
        raise RuntimeError(f"no readable chapters extracted from epub path={input_path}")
    return book_title, chapters


def _extract_pdf_top_outline(reader: PdfReader) -> list[tuple[str, int]]:
    outline = reader.outline
    if not outline:
        return []
    entries: list[tuple[str, int]] = []
    for item in outline:
        if isinstance(item, list):
            continue
        title = getattr(item, "title", None)
        if not title:
            continue
        try:
            page_index = reader.get_destination_page_number(item)
        except Exception as err:
            logger.warning("skipping unreadable pdf outline item title=%r err=%s", title, err)
            continue
        entries.append((str(title).strip(), int(page_index)))

    entries.sort(key=lambda pair: pair[1])
    deduped: list[tuple[str, int]] = []
    seen_pages: set[int] = set()
    for title, page_index in entries:
        if page_index in seen_pages:
            continue
        seen_pages.add(page_index)
        deduped.append((title, page_index))
    return deduped


def _extract_pdf_pypdf(input_path: Path, pages_per_chunk: int) -> tuple[str, list[dict]]:
    reader = PdfReader(str(input_path))
    num_pages = len(reader.pages)
    if num_pages == 0:
        raise RuntimeError(f"pdf has zero pages path={input_path}")

    meta_title = reader.metadata.title if reader.metadata and reader.metadata.title else None
    book_title = str(meta_title).strip() if meta_title else input_path.stem

    page_texts = [(page.extract_text() or "").strip() for page in reader.pages]
    non_empty_chars = sum(len(re.sub(r"\s+", "", text)) for text in page_texts)
    if non_empty_chars < MIN_CHAPTER_CHARS:
        raise RuntimeError(
            f"pdf appears scanned or lacks selectable text path={input_path} "
            f"extracted_chars={non_empty_chars}; rerun with --pdf-engine docling"
        )

    outline = _extract_pdf_top_outline(reader)
    ranges: list[tuple[str, int, int]] = []
    if len(outline) >= 2:
        first_page = outline[0][1]
        if first_page > 0:
            ranges.append(("Front Matter", 0, first_page))
        for idx, (title, start) in enumerate(outline):
            end = outline[idx + 1][1] if idx + 1 < len(outline) else num_pages
            if end > start:
                ranges.append((title, start, end))
    else:
        logger.warning(
            "pdf has fewer than 2 top-level bookmarks path=%s; falling back to page chunks pages_per_chunk=%d",
            input_path,
            pages_per_chunk,
        )
        for start in range(0, num_pages, pages_per_chunk):
            end = min(start + pages_per_chunk, num_pages)
            ranges.append((f"Pages {start + 1}-{end}", start, end))

    chapters: list[dict] = []
    for title, start, end in ranges:
        parts = [
            f"<!-- page {p + 1} -->\n{page_texts[p]}"
            for p in range(start, end)
            if page_texts[p]
        ]
        body = "\n\n".join(parts).strip()
        if len(re.sub(r"\s+", "", body)) < MIN_CHAPTER_CHARS:
            logger.warning(
                "skipping sparse pdf section title=%r pages=%d-%d",
                title,
                start + 1,
                end,
            )
            continue
        chapters.append(
            {
                "title": title,
                "content": f"# {title}\n\n{body}",
                "page_range": f"{start + 1}-{end}",
            }
        )

    if not chapters:
        raise RuntimeError(f"no readable chapters extracted from pdf path={input_path}")
    return book_title, chapters


def _split_markdown_by_headings(markdown_text: str, fallback_title: str) -> list[dict]:
    lines = markdown_text.splitlines()
    heading_re = re.compile(r"^(#{1,2})\s+(.+?)\s*$")
    sections: list[tuple[str, list[str]]] = []
    current_title = fallback_title
    current_lines: list[str] = []

    for line in lines:
        match = heading_re.match(line)
        if match:
            if current_lines and len(re.sub(r"\s+", "", "\n".join(current_lines))) >= MIN_CHAPTER_CHARS:
                sections.append((current_title, current_lines))
            current_title = match.group(2).strip()
            current_lines = [line]
        else:
            current_lines.append(line)

    if current_lines and len(re.sub(r"\s+", "", "\n".join(current_lines))) >= MIN_CHAPTER_CHARS:
        sections.append((current_title, current_lines))

    if not sections:
        raise RuntimeError("docling markdown output had no sections above minimum length")
    return [
        {"title": title, "content": "\n".join(body).strip(), "page_range": None}
        for title, body in sections
    ]


def _run_docling_export(pdf_path: Path, out_md_path: Path) -> None:
    from docling.document_converter import DocumentConverter

    converter = DocumentConverter()
    result = converter.convert(str(pdf_path))
    out_md_path.write_text(result.document.export_to_markdown(), encoding="utf-8")


def _extract_pdf_docling(input_path: Path) -> tuple[str, list[dict]]:
    uv_bin = shutil.which("uv")
    if not uv_bin:
        raise RuntimeError("uv is required for --pdf-engine docling but was not found on PATH")
    with tempfile.TemporaryDirectory(prefix="read_book_docling_") as tmp_dir:
        out_md = Path(tmp_dir) / "converted.md"
        cmd = [
            uv_bin,
            "run",
            "--with",
            "docling",
            "python3",
            str(Path(__file__).resolve()),
            "--_docling-export",
            str(input_path.resolve()),
            str(out_md),
        ]
        logger.info("invoking docling conversion cmd=%s", " ".join(cmd))
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0:
            raise RuntimeError(
                f"docling conversion failed rc={proc.returncode} stderr={proc.stderr.strip()}"
            )
        markdown_text = out_md.read_text(encoding="utf-8")
    return input_path.stem, _split_markdown_by_headings(markdown_text, input_path.stem)


def _extract_markdown_dir(input_dir: Path) -> tuple[str, list[dict]]:
    md_files = sorted(
        p for p in input_dir.iterdir() if p.is_file() and p.suffix.lower() == ".md"
    )
    if not md_files:
        raise ValueError(f"no .md files found in directory path={input_dir}")

    chapters: list[dict] = []
    heading_re = re.compile(r"^#\s+(.+?)\s*$", re.MULTILINE)
    for md_file in md_files:
        content = md_file.read_text(encoding="utf-8").strip()
        if len(re.sub(r"\s+", "", content)) < MIN_CHAPTER_CHARS:
            logger.warning("skipping sparse markdown file path=%s", md_file)
            continue
        match = heading_re.search(content)
        title = match.group(1).strip() if match else md_file.stem
        chapters.append({"title": title, "content": content, "page_range": None})

    if not chapters:
        raise RuntimeError(f"no readable markdown chapters found in path={input_dir}")
    return input_dir.name, chapters


def split_book(
    input_path: Path,
    slug: str,
    out_root: Path = DEFAULT_OUT_ROOT,
    pdf_engine: str = "pypdf",
    pages_per_chunk: int = DEFAULT_PAGES_PER_CHUNK,
    overwrite: bool = False,
) -> dict:
    if not input_path.exists():
        raise FileNotFoundError(f"input path does not exist: {input_path}")
    if pages_per_chunk < 1:
        raise ValueError(f"pages_per_chunk must be >= 1, got {pages_per_chunk}")

    book_dir = out_root / slug
    chapters_dir = book_dir / "chapters"
    if chapters_dir.exists() and any(chapters_dir.iterdir()):
        if not overwrite:
            raise FileExistsError(
                f"chapters directory already populated: {chapters_dir} (pass --overwrite to rebuild)"
            )
        shutil.rmtree(chapters_dir)

    source_sha256: str | None = None
    source_format: str
    source_name: str
    engine_used: str

    if input_path.is_dir():
        source_format = "markdown-dir"
        source_name = input_path.name
        engine_used = "markdown-import"
        book_title, raw_chapters = _extract_markdown_dir(input_path)
    else:
        suffix = input_path.suffix.lower()
        source_name = input_path.name
        source_sha256 = _sha256_file(input_path)
        if suffix == ".epub":
            source_format = "epub"
            engine_used = "ebooklib"
            book_title, raw_chapters = _extract_epub(input_path)
        elif suffix == ".pdf":
            source_format = "pdf"
            engine_used = pdf_engine
            if pdf_engine == "pypdf":
                book_title, raw_chapters = _extract_pdf_pypdf(input_path, pages_per_chunk)
            elif pdf_engine == "docling":
                book_title, raw_chapters = _extract_pdf_docling(input_path)
            else:
                raise ValueError(f"unsupported pdf_engine={pdf_engine!r}")
        else:
            raise ValueError(
                f"unsupported input format suffix={suffix!r}; expected .epub, .pdf, or markdown directory"
            )

        source_dir = book_dir / "source"
        source_dir.mkdir(parents=True, exist_ok=True)
        dest_source = source_dir / input_path.name
        if input_path.resolve() != dest_source.resolve():
            shutil.copy2(input_path, dest_source)

    chapters_dir.mkdir(parents=True, exist_ok=True)
    total_words = sum(_word_count(ch["content"]) for ch in raw_chapters)
    total_chars = sum(len(ch["content"]) for ch in raw_chapters)
    width = max(2, len(str(len(raw_chapters))))

    manifest_chapters: list[dict] = []
    for idx, ch in enumerate(raw_chapters, start=1):
        ch_slug = _slugify(ch["title"], fallback=f"chapter-{idx}")
        filename = f"{idx:0{width}d}-{ch_slug}.md"
        out_file = chapters_dir / filename
        out_file.write_text(ch["content"].rstrip() + "\n", encoding="utf-8")
        words = _word_count(ch["content"])
        chars = len(ch["content"])
        share_pct = round((words / total_words) * 100, 1) if total_words else 0.0
        entry = {
            "index": idx,
            "title": ch["title"],
            "file": filename,
            "words": words,
            "chars": chars,
            "share_pct": share_pct,
        }
        if ch.get("page_range"):
            entry["page_range"] = ch["page_range"]
        manifest_chapters.append(entry)

    toc = {
        "slug": slug,
        "title": book_title,
        "source_file": source_name,
        "source_format": source_format,
        "source_sha256": source_sha256,
        "engine": engine_used,
        "total_chapters": len(manifest_chapters),
        "total_words": total_words,
        "total_chars": total_chars,
        "chapters": manifest_chapters,
    }
    toc_path = book_dir / "toc.json"
    toc_path.write_text(json.dumps(toc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    logger.info(
        "split complete slug=%s format=%s engine=%s chapters=%d words=%d toc=%s",
        slug,
        source_format,
        engine_used,
        len(manifest_chapters),
        total_words,
        toc_path,
    )
    return toc


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Split an EPUB, PDF, or Markdown directory into chapter files for read-book."
    )
    parser.add_argument("input_path", nargs="?", help="Path to .epub, .pdf, or markdown directory")
    parser.add_argument("--slug", help="Book slug (e.g. philosophy-of-software-design)")
    parser.add_argument(
        "--out-root",
        default=str(DEFAULT_OUT_ROOT),
        help="Workspace root directory (default: local/reading)",
    )
    parser.add_argument(
        "--pdf-engine",
        choices=("pypdf", "docling"),
        default="pypdf",
        help="PDF extraction engine (default: pypdf; use docling for dense tables/formulas)",
    )
    parser.add_argument(
        "--pages-per-chunk",
        type=int,
        default=DEFAULT_PAGES_PER_CHUNK,
        help="Fallback pages per chapter when a PDF lacks bookmarks (default: 25)",
    )
    parser.add_argument(
        "--overwrite",
        action="store_true",
        help="Rebuild chapters/ if it already exists",
    )
    parser.add_argument(
        "--_docling-export",
        nargs=2,
        metavar=("PDF_PATH", "OUT_MD_PATH"),
        help=argparse.SUPPRESS,
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    parser = _build_parser()
    args = parser.parse_args(argv)

    if args._docling_export:
        pdf_arg, out_md_arg = args._docling_export
        _run_docling_export(Path(pdf_arg), Path(out_md_arg))
        return 0

    if not args.input_path:
        parser.error("input_path is required")

    input_path = Path(args.input_path)
    slug = args.slug or _slugify(input_path.stem, fallback="book")
    try:
        toc = split_book(
            input_path=input_path,
            slug=slug,
            out_root=Path(args.out_root),
            pdf_engine=args.pdf_engine,
            pages_per_chunk=args.pages_per_chunk,
            overwrite=args.overwrite,
        )
    except (OSError, ValueError, RuntimeError) as err:
        logger.error("split failed slug=%s path=%s err=%s", slug, input_path, err)
        return 2

    print(json.dumps(toc, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
