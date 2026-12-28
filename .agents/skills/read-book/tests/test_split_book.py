import base64
import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

from bs4 import BeautifulSoup
from bs4.element import Declaration, ProcessingInstruction
from ebooklib import epub
from markdown_it import MarkdownIt
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

SCRIPT_PATH = Path(__file__).resolve().parents[1] / "scripts" / "split_book.py"
VERIFY_SCRIPT_PATH = Path(__file__).resolve().parents[1] / "scripts" / "verify_web_scrape.py"
SCRIPTS_DIR = SCRIPT_PATH.parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))


def _load_module(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


split_book_mod = _load_module(SCRIPT_PATH, "split_book")
verify_web_mod = _load_module(VERIFY_SCRIPT_PATH, "verify_web_scrape")
book_html_mod = _load_module(SCRIPTS_DIR / 'book_html.py', 'book_html')
fetch_web_mod = _load_module(SCRIPTS_DIR / 'fetch_web_book.py', 'fetch_web_book')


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
        "<table><tr><th>Name</th><th>Value</th></tr><tr><td>pipe | value</td><td>42</td></tr></table>"
        "<ol><li>Parent item<ol><li>Nested item</li></ol></li></ol>"
        "<details open><summary>Prompt</summary><blockquote><p>Run this:</p><pre><code class='language-json'>{\"ok\": true}</code></pre></blockquote></details>"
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

    book.toc = [
        epub.Link("ch01.xhtml", "Chapter 1: Complexity", "ch1"),
        epub.Link("ch02.xhtml", "Chapter 2: Interfaces", "ch2"),
    ]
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
            rendered = BeautifulSoup(MarkdownIt('commonmark', {'html': True}).enable('table').render(ch1_text), 'html.parser')
            cell = rendered.select_one('td')
            assert cell is not None
            self.assertEqual(cell.get_text(), 'pipe | value')
            nested_item = rendered.select_one('ol ol li')
            assert nested_item is not None
            self.assertEqual(nested_item.get_text(), 'Nested item')
            details = rendered.select_one('details')
            assert details is not None
            self.assertTrue(details.has_attr('open'))
            summary = rendered.select_one('details summary')
            assert summary is not None
            self.assertEqual(summary.get_text(), 'Prompt')
            code = rendered.select_one('details blockquote pre code')
            assert code is not None
            self.assertEqual(code.get_text().strip(), '{"ok": true}')
            self.assertFalse(ch1_text.startswith('---'))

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


    def test_html_to_markdown_preserves_nested_lists_details_and_blockquote_pre(self) -> None:
        html = (
            '<ol><li>Parent<ol><li>Nested sub-item</li></ol></li></ol>'
            '<details><summary>Prompt</summary><blockquote><p>Run this:</p>'
            '<pre><code class="language-json">{"ok": true}</code></pre>'
            '</blockquote></details>'
        )
        markdown, _ = split_book_mod.html_to_markdown(html)
        rendered = BeautifulSoup(MarkdownIt('commonmark', {'html': True}).enable('table').render(markdown), 'html.parser')
        nested_item = rendered.select_one('ol ol li')
        assert nested_item is not None
        self.assertEqual(nested_item.get_text(), 'Nested sub-item')
        summary = rendered.select_one('details summary')
        assert summary is not None
        self.assertEqual(summary.get_text(), 'Prompt')
        code = rendered.select_one('details blockquote pre code')
        assert code is not None
        self.assertEqual(code.get_text().strip(), '{"ok": true}')
        self.assertIn('language-json', code.get_attribute_list('class'))

    def test_verify_web_scrape_catches_dropped_lists_appendix_and_images(self) -> None:
        html = (
            '<div class="frontMatter"><p>Abstract text for the paper.</p></div>'
            '<div class="paperBody"><ul><li>List item with '
            '<a href="#anchor">an anchor</a>.</li></ul></div>'
            '<div class="appendix"><figure><img src="figure.png" '
            'alt="Figure with [bracketed] text"></figure>'
            '<p>Appendix paragraph with important details.</p></div>'
        )
        report = verify_web_mod.find_missing_blocks(html, "Abstract text for the paper.")
        missing_text = " ".join(item["snippet"] for item in report["missing_blocks"])
        self.assertIn("List item with an anchor", missing_text)
        self.assertIn("Appendix paragraph with important details", missing_text)
        self.assertEqual(report["html_img_count"], 1)
        self.assertEqual(report["md_img_count"], 0)

        complete = (
            "Abstract text for the paper.\n\n"
            "- List item with [an anchor](#anchor).\n\n"
            "![Figure with [bracketed] text](figure.png)\n\n"
            "Appendix paragraph with important details.\n"
        )
        ok_report = verify_web_mod.find_missing_blocks(html, complete)
        self.assertEqual(ok_report["missing_blocks"], [])
        self.assertEqual(ok_report["html_img_count"], 1)
        self.assertEqual(ok_report["md_img_count"], 1)


class WebPipelineTests(unittest.TestCase):
    SVG = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">'
           '<title>Architecture diagram</title><rect width="200" height="100"/></svg>')
    PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='

    def test_xhtml_conversion_uses_body_only(self):
        raw = '<?xml version="1.0"?><html><head><title>HEAD_ONLY</title></head><body><nav>NAV_ONLY</nav><h1>Book</h1><p>Actual body.</p><script>SCRIPT_ONLY</script><style>STYLE_ONLY</style></body></html>'
        markdown, heading = split_book_mod.html_to_markdown(raw)
        self.assertEqual(heading, 'Book')
        self.assertIn('Actual body.', markdown)
        for sentinel in ('HEAD_ONLY', 'NAV_ONLY', 'SCRIPT_ONLY', 'STYLE_ONLY', '<?xml'):
            self.assertNotIn(sentinel, markdown)
        self.assertFalse(markdown.startswith('---'))

    def test_bare_aside_short_and_mixed_text_are_required(self):
        raw = '<main><aside>x</aside><div>text<span>inline</span>tail</div><blockquote>Q</blockquote></main>'
        report = verify_web_mod.find_missing_blocks(raw, 'Q', min_chars=999, probe_len=1)
        snippets = [item['snippet'] for item in report['missing_blocks']]
        self.assertIn('x', snippets)
        self.assertIn('textinlinetail', snippets)
        markdown, _ = split_book_mod.html_to_markdown(raw)
        self.assertFalse(verify_web_mod.report_failed(verify_web_mod.find_missing_blocks(raw, markdown)))

    def test_middle_loss_and_duplicate_short_blocks(self):
        prefix, suffix = 'Beginning ' * 8, ' ending' * 8
        raw = f'<main><p>{prefix}MIDDLE IS REQUIRED{suffix}</p></main>'
        report = verify_web_mod.find_missing_blocks(raw, prefix + suffix)
        self.assertEqual(len(report['missing_blocks']), 1)
        self.assertIn('MIDDLE IS REQUIRED', report['missing_blocks'][0]['snippet'])
        duplicates = verify_web_mod.find_missing_blocks('<main><p>Again.</p><p>Again.</p></main>', 'Again.')
        self.assertEqual(len(duplicates['missing_blocks']), 1)

    def test_literal_star_emphasis_degradation(self):
        raw = '<main><p><i>13 October 2026:</i></p></main>'
        bad = verify_web_mod.find_missing_blocks(raw, r'\*13 October 2026:\*')
        self.assertTrue(bad['formatting_mismatches'])
        good = verify_web_mod.find_missing_blocks(raw, '*13 October 2026:*')
        self.assertFalse(good['formatting_mismatches'])
        self.assertFalse(good['missing_blocks'])

    def test_svg_requires_existing_valid_local_asset(self):
        raw = '<main>' + self.SVG + '</main>'
        missing = verify_web_mod.find_missing_blocks(raw, '')
        self.assertEqual(missing['html_svg_count'], 1)
        self.assertTrue(missing['missing_svgs'])
        self.assertEqual(missing['missing_blocks'], [])
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            markdown = '![diagram](./figures/diagram.svg)'
            report = verify_web_mod.find_missing_blocks(raw, markdown, md_dir=base)
            self.assertTrue(report['broken_assets'])
            self.assertTrue(report['missing_svgs'])
            (base / 'figures').mkdir()
            target = base / 'figures/diagram.svg'
            target.write_text(self.SVG, encoding='utf-8')
            report = verify_web_mod.find_missing_blocks(raw, markdown, md_dir=base)
            self.assertFalse(verify_web_mod.report_failed(report))
            target.write_text('<svg><invalid>', encoding='utf-8')
            invalid = verify_web_mod.find_missing_blocks(raw, markdown, md_dir=base)
            self.assertTrue(invalid['broken_assets'])
            self.assertTrue(invalid['missing_svgs'])

    def test_parenthesized_image_path_and_empty_file(self):
        raw = '<main><img src="remote.png"></main>'
        markdown = '![plot](./figures/plot(v1).png)'
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            report = verify_web_mod.find_missing_blocks(raw, markdown, md_path=base / 'chapter.md')
            self.assertEqual(report['md_img_count'], 1)
            self.assertTrue(report['broken_assets'])
            (base / 'figures').mkdir()
            target = base / 'figures/plot(v1).png'
            target.write_bytes(base64.b64decode(self.PNG))
            self.assertFalse(verify_web_mod.report_failed(verify_web_mod.find_missing_blocks(raw, markdown, md_dir=base)))
            target.write_bytes(b'')
            self.assertTrue(verify_web_mod.find_missing_blocks(raw, markdown, md_dir=base)['broken_assets'])

    def test_svg_xml_case_static_safety_and_embedded_images(self):
        href = 'data:image/png;base64,' + self.PNG
        raw = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" onclick="bad()">'
               '<script>bad()</script><foreignObject width="100" height="50">'
               '<div xmlns="http://www.w3.org/1999/xhtml"><br/><i style="color:red">XML text</i></div></foreignObject>'
               + ''.join(f'<image href="{href}" width="1" height="1"/>' for _ in range(15)) + '</svg>')
        with tempfile.TemporaryDirectory() as tmp:
            rewritten, assets = book_html_mod.extract_inline_svgs(raw, Path(tmp) / 'figures', 'chapter')
            self.assertIn('<img src="./figures/', rewritten)
            self.assertEqual(len(assets), 1)
            root = ET.fromstring(Path(assets[0]['path']).read_bytes())
            self.assertEqual(root.get('viewBox'), '0 0 200 100')
            self.assertIsNone(root.get('onclick'))
            self.assertFalse(any(node.tag.endswith('script') for node in root.iter()))
            images = [node for node in root.iter() if node.tag.endswith('image')]
            self.assertEqual(len(images), 15)
            self.assertTrue(all(node.get('href') == href for node in images))
            italic = root.find('.//{http://www.w3.org/1999/xhtml}i')
            assert italic is not None
            self.assertEqual(italic.text, 'XML text')

    def test_xml_processing_instructions_and_declarations_are_not_text(self):
        raw = '<main><p>Real paragraph.</p><?xml version="1.0" encoding="UTF-8"?>' + self.SVG + '</main>'
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            (base / 'diagram.svg').write_text(self.SVG, encoding='utf-8')
            report = verify_web_mod.find_missing_blocks(raw, 'Real paragraph.\n\n![diagram](diagram.svg)', md_dir=base)
            self.assertFalse(verify_web_mod.report_failed(report))
        soup = BeautifulSoup('<main><p>Real paragraph.</p></main>', 'html.parser')
        root = soup.find('main')
        assert root is not None
        root.append(Declaration('not body text'))
        root.append(ProcessingInstruction('xml version="1.0"'))
        self.assertEqual(verify_web_mod._text_blocks(root), [{'tag': 'p', 'text': 'Real paragraph.'}])

    def test_pre_unknown_nested_tags_share_one_exact_code_block(self):
        raw = '<main><pre>class X {\r\n    List<Step> steps;\r\n\r\n\r\n    List<String> names;\r\n}</pre></main>'
        markdown = '```java\nclass X {\n    List steps;\n\n    List names;\n}\n```\n'
        report = verify_web_mod.find_missing_blocks(raw, markdown)
        self.assertFalse(report['missing_blocks'])
        source = BeautifulSoup(verify_web_mod.select_content_html(raw), 'html.parser')
        blocks = verify_web_mod._text_blocks(source)
        self.assertEqual(len(blocks), 1)
        self.assertEqual(blocks[0]['tag'], 'pre')
        self.assertEqual(blocks[0]['text'], 'class X {\n    List steps;\n\n    List names;\n}')
        lost = verify_web_mod.find_missing_blocks(raw, markdown.replace('    List names;\n', ''))
        self.assertTrue(lost['missing_blocks'])
        wrong_indent = verify_web_mod.find_missing_blocks(raw, markdown.replace('    List names;', 'List names;'))
        self.assertTrue(wrong_indent['missing_blocks'])

    def test_plain_markdown_metacharacters_keep_literal_text_and_real_emphasis(self):
        raw = '<main><p>Literal ¯_(ツ)_/¯ and *stars*, with <em>real emphasis</em>.</p></main>'
        markdown, _ = split_book_mod.html_to_markdown(raw)
        rendered = BeautifulSoup(MarkdownIt('commonmark', {'html': True}).render(markdown), 'html.parser')
        self.assertIn('¯_(ツ)_/¯ and *stars*', rendered.get_text())
        self.assertEqual([tag.get_text() for tag in rendered.find_all('em')], ['real emphasis'])
        self.assertFalse(verify_web_mod.report_failed(verify_web_mod.find_missing_blocks(raw, markdown)))

    def test_table_code_literal_backslash_pipe_survives_gfm(self):
        commands = ['grep -R "human-readable" -n ui/src ' + '\\' * count + '| head' for count in (1, 2, 3)]
        for command in commands:
            with self.subTest(command=command):
                raw = '<main><table><tr><th>Command</th><th>Note</th></tr><tr><td><code>' + command + '</code></td><td>plain | pipe</td></tr></table><p><code>outside \\| code</code></p></main>'
                markdown, _ = split_book_mod.html_to_markdown(raw)
                rendered = BeautifulSoup(MarkdownIt('commonmark', {'html': True}).enable('table').render(markdown), 'html.parser')
                code = rendered.select_one('td code')
                assert code is not None
                self.assertEqual(code.get_text(), command)
                cells = rendered.find_all('td')
                self.assertEqual([cell.get_text() for cell in cells], [command, 'plain | pipe'])
                outside = rendered.select_one('p code')
                assert outside is not None
                self.assertEqual(outside.get_text(), 'outside \\| code')
                self.assertFalse(verify_web_mod.report_failed(verify_web_mod.find_missing_blocks(raw, markdown)))

    def test_multiline_prompt_hyphens_remain_literal_not_a_list(self):
        for separator in ('\n', '<br>'):
            with self.subTest(separator=separator):
                raw = '<main><div class="prompt">Change the diagram titled Messages per poster.' + separator + '- Keep the original title.' + separator + '- Sort all bars.' + separator + '- Show percentages.</div></main>'
                markdown, _ = split_book_mod.html_to_markdown(raw)
                rendered = BeautifulSoup(MarkdownIt('commonmark', {'html': True}).render(markdown), 'html.parser')
                self.assertEqual(rendered.find_all('li'), [])
                self.assertIn('- Keep the original title.', rendered.get_text())
                self.assertIn('- Sort all bars.', rendered.get_text())
                self.assertFalse(verify_web_mod.report_failed(verify_web_mod.find_missing_blocks(raw, markdown)))
                lost = markdown.replace('Sort all bars.', '')
                self.assertTrue(verify_web_mod.find_missing_blocks(raw, lost)['missing_blocks'])

    def test_svg_google_font_import_warns_but_graphics_dependencies_fail(self):
        imports = ('url(https://fonts.googleapis.com/css?family=Open+Sans:300italic,400)', 'url(\'https://fonts.googleapis.com/css2?family=Open+Sans\')', '"https://fonts.googleapis.com/css2?family=Open+Sans"')
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            for font_import in imports:
                with self.subTest(font_import=font_import):
                    svg = self.SVG.replace('<title>', '<style>@import ' + font_import + '; text { font-family: Open Sans, sans-serif; fill: url(#paint); }</style><title>')
                    (base / 'author.svg').write_text(svg, encoding='utf-8')
                    report = verify_web_mod.find_missing_blocks('<main><img src="https://example.com/author.svg"></main>', '![author](author.svg)', md_dir=base)
                    self.assertFalse(verify_web_mod.report_failed(report))
                    self.assertEqual(len(report['svg_font_warnings']), 1)
                    self.assertIn('fonts.googleapis.com', report['svg_font_warnings'][0]['url'])
                    with self.assertLogs('book_html', level='WARNING'):
                        _, assets = book_html_mod.extract_inline_svgs(svg, base / 'figures', 'font')
                    self.assertEqual(len(assets), 1)
            for extra in ('<image href="https://example.com/raster.png"/>', '<use href="https://example.com/shapes.svg#shape"/>', '<style>rect { fill: url(https://example.com/paint.svg#paint); }</style>', '<style>@import url(https://example.com/layout.css);</style>', '<style>@import url(https://fonts.googleapis.com.evil.test/css);</style>'):
                with self.subTest(extra=extra):
                    svg = self.SVG.replace('</svg>', extra + '</svg>')
                    (base / 'author.svg').write_text(svg, encoding='utf-8')
                    report = verify_web_mod.find_missing_blocks('<main><img src="https://example.com/author.svg"></main>', '![author](author.svg)', md_dir=base)
                    self.assertTrue(report['broken_assets'])
                    self.assertTrue(verify_web_mod.report_failed(report))

    def test_external_svg_dependencies_cannot_pass(self):
        svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">'
               + '<rect width="200" height="100" fill="url(other.svg#gradient)"/>'
               + '</svg>')
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            with self.assertRaises(ValueError):
                book_html_mod.extract_inline_svgs(svg, base / 'figures', 'chapter')
            target = base / 'external.svg'
            target.write_text(svg, encoding='utf-8')
            report = verify_web_mod.find_missing_blocks(
                '<main>' + svg + '</main>', '![diagram](./external.svg)', md_dir=base
            )
            self.assertTrue(report['broken_assets'])

            internal = svg.replace('url(other.svg#gradient)', 'url(#gradient)').replace(
                '<rect', '<defs><linearGradient id="gradient"/></defs><rect', 1
            )
            _, assets = book_html_mod.extract_inline_svgs(internal, base / 'figures', 'chapter')
            self.assertEqual(len(assets), 1)
            root = ET.fromstring(Path(assets[0]['path']).read_bytes())
            self.assertEqual(root.get('viewBox'), '0 0 200 100')

    def test_markdown_resources_source_snapshot_and_no_self_copy(self):
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            source = base / 'input'
            (source / 'figures').mkdir(parents=True)
            (source / 'images').mkdir()
            (source / 'figures/a.svg').write_text(self.SVG, encoding='utf-8')
            (source / 'images/a.png').write_bytes(base64.b64decode(self.PNG))
            (source / '01.md').write_text('# Resources\n\nEvery diagram must remain available after the source is moved.\n\n![svg](./figures/a.svg)\n\n![png](images/a.png)\n', encoding='utf-8')
            out = base / 'reading'
            split_book_mod.split_book(source, 'book', out_root=out)
            book = out / 'book'
            for relative in ('figures/a.svg', 'images/a.png'):
                expected = (source / relative).read_bytes()
                self.assertEqual((book / 'chapters' / relative).read_bytes(), expected)
                self.assertEqual((book / 'source/input' / relative).read_bytes(), expected)
            snapshot = book / 'source/input'
            rebuilt = split_book_mod.split_book(snapshot, 'book', out_root=out, overwrite=True)
            self.assertEqual(rebuilt['total_chapters'], 1)
            self.assertFalse((snapshot / 'source').exists())

    def test_failed_overwrite_preserves_chapters_and_toc(self):
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            source = base / 'source'
            source.mkdir()
            (source / '01.md').write_text('# Stable\n\nThis existing chapter must survive extraction and resource failures.\n', encoding='utf-8')
            out = base / 'reading'
            split_book_mod.split_book(source, 'book', out_root=out)
            book = out / 'book'
            old_toc = (book / 'toc.json').read_bytes()
            old_chapters = {path.name: path.read_bytes() for path in (book / 'chapters').glob('*.md')}
            empty = base / 'empty'
            empty.mkdir()
            with self.assertRaises(ValueError):
                split_book_mod.split_book(empty, 'book', out_root=out, overwrite=True)
            broken = base / 'broken'
            broken.mkdir()
            (broken / '01.md').write_text('# Broken\n\nThis chapter has a missing image that must prevent replacement.\n\n![missing](figures/no.png)\n', encoding='utf-8')
            with self.assertRaises(FileNotFoundError):
                split_book_mod.split_book(broken, 'book', out_root=out, overwrite=True)
            self.assertEqual((book / 'toc.json').read_bytes(), old_toc)
            self.assertEqual({path.name: path.read_bytes() for path in (book / 'chapters').glob('*.md')}, old_chapters)

    def test_offline_fetch_cli_and_verifier_gate(self):
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            page = base / 'page.html'
            page.write_text((Path(__file__).parent / 'fixtures/web-book.html').read_text(encoding='utf-8'), encoding='utf-8')
            png = base / 'image.png'
            png.write_bytes(base64.b64decode(self.PNG))
            manifest = base / 'manifest.json'
            manifest.write_text(json.dumps([{'url': page.as_uri(), 'title': 'Offline Book', 'author': 'Author', 'published': '2026-12-28', 'filename': '01-offline.md'}]), encoding='utf-8')
            out = base / 'source/articles-md'
            command = [sys.executable, str(SCRIPTS_DIR / 'fetch_web_book.py'), str(manifest), '--out', str(out), '--workers', '2']
            result = subprocess.run(command, capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn('SUMMARY total=1 ok=1 failed=0', result.stdout)
            markdown_path = out / '01-offline.md'
            markdown = markdown_path.read_text(encoding='utf-8')
            for text in ('**Author**: Author', '**Published**: 2026-12-28', 'This bare aside is necessary.', 'Appendix material must not disappear.', '<details'):
                self.assertIn(text, markdown)
            for text in ('HEAD_ONLY_TITLE', 'OUTSIDE_NAVIGATION', 'OUTSIDE_FOOTER'):
                self.assertNotIn(text, markdown)
            self.assertTrue((out.parent / 'html/01-offline.html').is_file())
            self.assertEqual(len(list((out / 'figures').glob('image-*.png'))), 1)
            svgs = list((out / 'figures').glob('*.svg'))
            self.assertEqual(len(svgs), 1)
            root = ET.fromstring(svgs[0].read_bytes())
            image = root.find('.//{http://www.w3.org/2000/svg}image')
            assert image is not None
            href = image.get('href')
            assert href is not None
            self.assertTrue(href.startswith('data:image/png;base64,'))
            self.assertTrue(all(not verify_web_mod.report_failed(report) for report in verify_web_mod.verify_directory(out)))
            page.unlink()
            png.unlink()
            cached = subprocess.run(command + ['--use-cache'], capture_output=True, text=True)
            self.assertEqual(cached.returncode, 0, cached.stdout + cached.stderr)
            markdown_path.write_text(markdown.replace('This bare aside is necessary.', ''), encoding='utf-8')
            audit = subprocess.run([sys.executable, str(VERIFY_SCRIPT_PATH), str(out), '--json'], capture_output=True, text=True)
            self.assertEqual(audit.returncode, 1, audit.stdout + audit.stderr)
            self.assertTrue(json.loads(audit.stdout)['results'][0]['missing_blocks'])

    def test_manifest_and_selector_failures_are_explicit(self):
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            manifest = base / 'manifest.json'
            manifest.write_text('{broken', encoding='utf-8')
            self.assertEqual(fetch_web_mod.main([str(manifest), '--out', str(base / 'out')]), 1)
            manifest.write_text(json.dumps([{'url': 'https://example.com/a', 'filename': 'same.md'}, {'url': 'https://example.com/b', 'filename': 'same.md'}]), encoding='utf-8')
            with self.assertRaises(ValueError):
                fetch_web_mod.load_manifest([str(manifest)])
            page = base / 'page.html'
            page.write_text('<main><p>Body.</p></main>', encoding='utf-8')
            self.assertEqual(fetch_web_mod.main([page.as_uri(), '--out', str(base / 'out'), '--content-selector', '.absent']), 1)


if __name__ == "__main__":
    unittest.main()
