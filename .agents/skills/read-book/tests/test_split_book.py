import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path

from ebooklib import epub
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

SCRIPT_PATH = Path(__file__).resolve().parents[1] / "scripts" / "split_book.py"


def _load_module():
    spec = importlib.util.spec_from_file_location("split_book", SCRIPT_PATH)
    module = importlib.util.module_from_spec(spec)
    sys.modules["split_book"] = module
    spec.loader.exec_module(module)
    return module


split_book_mod = _load_module()


def _make_text_pdf(dest: Path, pages: list[str], bookmarks: list[tuple[str, int]] | None = None) -> None:
    writer = PdfWriter()
    font = DictionaryObject(
        {
            NameObject("/Type"): NameObject("/Font"),
            NameObject("/Subtype"): NameObject("/Type1"),
            NameObject("/BaseFont"): NameObject("/Helvetica"),
        }
    )
    font_ref = writer._add_object(font)

    for text in pages:
        page = writer.add_blank_page(width=612, height=792)
        page[NameObject("/Resources")] = DictionaryObject(
            {NameObject("/Font"): DictionaryObject({NameObject("/F1"): font_ref})}
        )
        if text:
            escaped = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
            stream = DecodedStreamObject()
            stream.set_data(f"BT /F1 12 Tf 72 720 Td ({escaped}) Tj ET".encode("latin-1"))
            stream_ref = writer._add_object(stream)
            page[NameObject("/Contents")] = stream_ref

    if bookmarks:
        for title, page_index in bookmarks:
            writer.add_outline_item(title, page_index)

    with dest.open("wb") as handle:
        writer.write(handle)


def _make_sample_epub(dest: Path) -> None:
    book = epub.EpubBook()
    book.set_identifier("test-book-001")
    book.set_title("Deep Modules Handbook")
    book.set_language("en")

    cover = epub.EpubHtml(title="Cover", file_name="cover.xhtml", lang="en")
    cover.content = "<html><body><p>Hi</p></body></html>"

    ch1 = epub.EpubHtml(title="Chapter 1: Complexity", file_name="ch01.xhtml", lang="en")
    ch1.content = (
        "<html><body>"
        "<h1>Chapter 1: Complexity</h1>"
        "<p>Complexity is anything related to the structure of a software system that makes it hard to understand and modify.</p>"
        "<pre><code class='language-python'>def deep_module(x):\n    return x * 2</code></pre>"
        "</body></html>"
    )

    ch2 = epub.EpubHtml(title="Chapter 2: Interfaces", file_name="ch02.xhtml", lang="en")
    ch2.content = (
        "<html><body>"
        "<h1>Chapter 2: Interfaces</h1>"
        "<p>Deep modules expose simple interfaces while hiding substantial implementation details behind clean boundaries.</p>"
        "<ul><li>Hide design decisions</li><li>Avoid shallow wrappers</li></ul>"
        "</body></html>"
    )

    for item in (cover, ch1, ch2):
        book.add_item(item)

    book.toc = (
        epub.Link("ch01.xhtml", "Chapter 1: Complexity", "ch1"),
        epub.Link("ch02.xhtml", "Chapter 2: Interfaces", "ch2"),
    )
    book.spine = ["nav", cover, ch1, ch2]
    book.add_item(epub.EpubNcx())
    book.add_item(epub.EpubNav())
    epub.write_epub(str(dest), book)


class SplitBookTests(unittest.TestCase):
    def test_epub_splits_chapters_preserves_code_and_skips_sparse_cover(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            epub_path = tmp_path / "deep.epub"
            _make_sample_epub(epub_path)

            toc = split_book_mod.split_book(
                input_path=epub_path,
                slug="deep-modules",
                out_root=tmp_path / "reading",
            )

            self.assertEqual(toc["title"], "Deep Modules Handbook")
            self.assertEqual(toc["source_format"], "epub")
            self.assertEqual(toc["total_chapters"], 2)
            self.assertIsNotNone(toc["source_sha256"])
            self.assertAlmostEqual(sum(c["share_pct"] for c in toc["chapters"]), 100.0, delta=0.2)

            ch1_file = tmp_path / "reading" / "deep-modules" / "chapters" / toc["chapters"][0]["file"]
            ch1_text = ch1_file.read_text(encoding="utf-8")
            self.assertIn("```python", ch1_text)
            self.assertIn("def deep_module(x):", ch1_text)

            toc_json = json.loads(
                (tmp_path / "reading" / "deep-modules" / "toc.json").read_text(encoding="utf-8")
            )
            self.assertEqual(toc_json["total_chapters"], 2)

    def test_pdf_splits_along_top_level_bookmarks(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            pdf_path = tmp_path / "outlined.pdf"
            _make_text_pdf(
                pdf_path,
                pages=[
                    "Preface material explaining why software fundamentals still matter in the AI era.",
                    "Chapter one introduces testing seams and deterministic verification loops in detail.",
                    "Chapter one continued with legacy code dependency breaking techniques and examples.",
                    "Chapter two focuses on balancing coupling strength across module boundaries cleanly.",
                ],
                bookmarks=[
                    ("Chapter 1 Seams", 1),
                    ("Chapter 2 Coupling", 3),
                ],
            )

            toc = split_book_mod.split_book(
                input_path=pdf_path,
                slug="outlined-book",
                out_root=tmp_path / "reading",
            )

            self.assertEqual(toc["total_chapters"], 3)
            self.assertEqual(
                [(c["title"], c["page_range"]) for c in toc["chapters"]],
                [
                    ("Front Matter", "1-1"),
                    ("Chapter 1 Seams", "2-3"),
                    ("Chapter 2 Coupling", "4-4"),
                ],
            )

    def test_pdf_without_bookmarks_falls_back_to_page_chunks(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            pdf_path = tmp_path / "no-toc.pdf"
            _make_text_pdf(
                pdf_path,
                pages=[
                    "Page one discusses storage engines, B-trees, and write-ahead logs in production systems.",
                    "Page two discusses LSM trees, compaction strategies, and read amplification tradeoffs.",
                    "Page three discusses replication lag, read-your-writes consistency, and failover risks.",
                ],
            )

            with self.assertLogs("split_book", level="WARNING") as logs:
                toc = split_book_mod.split_book(
                    input_path=pdf_path,
                    slug="no-toc-book",
                    out_root=tmp_path / "reading",
                    pages_per_chunk=2,
                )

            self.assertEqual(toc["total_chapters"], 2)
            self.assertEqual(toc["chapters"][0]["page_range"], "1-2")
            self.assertEqual(toc["chapters"][1]["page_range"], "3-3")
            self.assertTrue(any("falling back to page chunks" in msg for msg in logs.output))

    def test_scanned_empty_pdf_fails_fast_with_docling_hint(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            pdf_path = tmp_path / "scanned.pdf"
            _make_text_pdf(pdf_path, pages=["", ""])

            with self.assertRaises(RuntimeError) as ctx:
                split_book_mod.split_book(
                    input_path=pdf_path,
                    slug="scanned-book",
                    out_root=tmp_path / "reading",
                )
            self.assertIn("--pdf-engine docling", str(ctx.exception))

    def test_markdown_dir_import_and_overwrite_guard(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            src_dir = tmp_path / "md-book"
            src_dir.mkdir()
            (src_dir / "01.md").write_text(
                "# Intro to Systems\n\nThis chapter frames system boundaries and feedback loops clearly.\n",
                encoding="utf-8",
            )
            (src_dir / "02.md").write_text(
                "# Refactoring Habits\n\nSmall behavior-preserving steps keep regressions cheap to isolate.\n",
                encoding="utf-8",
            )

            out_root = tmp_path / "reading"
            toc = split_book_mod.split_book(input_path=src_dir, slug="md-book", out_root=out_root)
            self.assertEqual(toc["source_format"], "markdown-dir")
            self.assertEqual([c["title"] for c in toc["chapters"]], ["Intro to Systems", "Refactoring Habits"])

            with self.assertRaises(FileExistsError):
                split_book_mod.split_book(input_path=src_dir, slug="md-book", out_root=out_root)

            rebuilt = split_book_mod.split_book(
                input_path=src_dir, slug="md-book", out_root=out_root, overwrite=True
            )
            self.assertEqual(rebuilt["total_chapters"], 2)

    def test_docling_markdown_heading_split_and_empty_dir_reject(self) -> None:
        md = (
            "# Chapter One\n\n"
            "First section explains module boundaries and cognitive load in detail.\n\n"
            "## Chapter Two\n\n"
            "Second section covers deterministic tests as an AI verification loop.\n"
        )
        sections = split_book_mod._split_markdown_by_headings(md, "fallback")
        self.assertEqual([s["title"] for s in sections], ["Chapter One", "Chapter Two"])

        with tempfile.TemporaryDirectory() as tmp:
            empty_dir = Path(tmp) / "empty"
            empty_dir.mkdir()
            with self.assertRaises(ValueError):
                split_book_mod.split_book(input_path=empty_dir, slug="empty", out_root=Path(tmp) / "out")


if __name__ == "__main__":
    unittest.main()
