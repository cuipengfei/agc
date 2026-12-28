import base64
import hashlib
import html
import logging
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections.abc import Callable
from html.parser import HTMLParser
from pathlib import Path

from bs4 import BeautifulSoup
from html_to_markdown import ConversionOptions, PreprocessingOptions, convert

logger = logging.getLogger("book_html")
ET.register_namespace("", "http://www.w3.org/2000/svg")
ET.register_namespace("xlink", "http://www.w3.org/1999/xlink")


def convert_html_to_markdown(
    raw_html: str, *, preserve_details: bool = True
) -> tuple[str, str | None, list]:
    soup = BeautifulSoup(raw_html, "html.parser")
    root = soup.body or soup
    heading = root.find(re.compile(r"^h[1-6]$"))
    first_heading = heading.get_text(" ", strip=True) if heading else None
    for junk in root.find_all(["script", "style", "nav", "head"]):
        junk.decompose()
    placeholders = {}
    digest = hashlib.sha256(raw_html.encode("utf-8")).hexdigest()
    # GFM consumes backslash-pipe even inside code spans.
    for cell_index, cell in enumerate(root.find_all(["td", "th"])):
        for code_index, code in enumerate(cell.find_all("code")):
            if code.find_parent(["td", "th"]) is not cell:
                continue
            text = code.get_text()
            if "\\|" not in text:
                continue
            placeholder = f"BOOKCODE{digest}X{cell_index}X{code_index}"
            assert placeholder not in raw_html
            escaped = html.escape(text).replace("\\", "&#92;").replace("|", "&#124;").replace("\n", "&#10;").replace("\r", "&#13;")
            placeholders[placeholder] = f"<code>{escaped}</code>"
            code.replace_with(placeholder)
    result = convert(
        str(root),
        ConversionOptions(
            heading_style="atx",
            wrap=False,
            escape_asterisks=True,
            escape_underscores=True,
            escape_misc=True,
            preprocessing=PreprocessingOptions(enabled=False),
            preserve_tags=["details", "summary"] if preserve_details else [],
        ),
    )
    warnings = list(result.warnings)
    for warning in warnings:
        logger.warning("HTML conversion warning=%s", warning)
    content = result.content
    for placeholder, fragment in placeholders.items():
        content = content.replace(placeholder, fragment)
    return content.strip(), first_heading, warnings


class _SvgSlices(HTMLParser):
    def __init__(self, source: str):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.lines = [0]
        self.lines.extend(match.end() for match in re.finditer("\n", source))
        self.depth = 0
        self.start = 0
        self.slices = []

    def _position(self) -> int:
        line, column = self.getpos()
        return self.lines[line - 1] + column

    def handle_starttag(self, tag, attrs):
        if tag == "svg":
            if not self.depth:
                self.start = self._position()
            self.depth += 1

    def handle_endtag(self, tag):
        if tag == "svg" and self.depth:
            self.depth -= 1
            if not self.depth:
                end = self.source.index(">", self._position()) + 1
                self.slices.append((self.start, end, self.source[self.start:end]))

    def handle_startendtag(self, tag, attrs):
        if tag == "svg" and not self.depth:
            start = self._position()
            tag_text = self.get_starttag_text()
            assert tag_text is not None
            end = start + len(tag_text)
            self.slices.append((start, end, self.source[start:end]))


def inline_svg_slices(raw_html: str) -> list[tuple[int, int, str]]:
    parser = _SvgSlices(raw_html)
    parser.feed(raw_html)
    parser.close()
    if parser.depth:
        raise ValueError("unclosed inline SVG in source HTML")
    return parser.slices


def parse_svg(raw_svg: str) -> ET.Element:
    if "xlink:" in raw_svg and "xmlns:xlink=" not in raw_svg:
        raw_svg = re.sub(r"(<svg\b)", r'\1 xmlns:xlink="http://www.w3.org/1999/xlink"', raw_svg, count=1)
    return ET.fromstring(raw_svg)


def is_large_svg(root: ET.Element) -> bool:
    view_box = root.get("viewBox", "").replace(",", " ").split()

    def pixels(value: str | None) -> float | None:
        if value and re.fullmatch(r"\d+(?:\.\d+)?(?:px)?", value.strip()):
            return float(value.strip().removesuffix("px"))
        return None

    width, height = pixels(root.get("width")), pixels(root.get("height"))
    if len(view_box) == 4:
        if width is None:
            width = float(view_box[2])
        if height is None:
            height = float(view_box[3])
    if len(view_box) == 4 and width is not None and height is not None and min(width, height) >= 48:
        return True
    text = "".join(
        node.text or "" for node in root.iter()
        if node.tag.rsplit("}", 1)[-1] not in {"style", "script"}
    ).strip()
    if len(text) >= 20:
        return True
    small = width is not None and height is not None and max(width, height) <= 32
    return not small and any(
        node.tag.rsplit("}", 1)[-1] in {"path", "rect", "g", "image", "foreignObject"}
        for node in root.iter()
    )


def svg_external_resources(
    root: ET.Element, *, font_warnings: list[str] | None = None
) -> list[str]:
    resources = []

    def external(value: str) -> bool:
        value = value.strip()
        return bool(value) and not value.lower().startswith(("#", "data:"))

    def collect_css(css: str) -> None:
        def classify_import(match: re.Match) -> str:
            statement = match.group()
            target_match = re.match(
                r"@import\s+(?:url\(\s*(?:(['\"])(.*?)\1|([^\s)]*))\s*\)|(['\"])(.*?)\4)",
                statement, re.IGNORECASE | re.DOTALL,
            )
            target = (target_match.group(2) or target_match.group(3) or target_match.group(5) or "").strip() if target_match else ""
            try:
                parsed = urllib.parse.urlsplit(target)
                is_font = parsed.scheme.lower() in {"http", "https"} and parsed.hostname == "fonts.googleapis.com"
            except ValueError:
                is_font = False
            if is_font:
                if font_warnings is not None:
                    font_warnings.append(target)
                else:
                    logger.warning("SVG font import %s unavailable; using system-font fallback", target)
            else:
                resources.append(statement.strip())
            return ""

        css = re.sub(
            r"@import\s+(?:url\([^)]*\)|\"[^\"]*\"|'[^']*')[^;]*;?|@import\b[^;]*;?",
            classify_import, css, flags=re.IGNORECASE,
        )
        for match in re.finditer(r"url\(\s*(['\"]?)(.*?)\1\s*\)", css, re.IGNORECASE | re.DOTALL):
            target = match.group(2).strip()
            if external(target):
                resources.append(target)

    for node in root.iter():
        tag = node.tag.rsplit("}", 1)[-1].lower()
        for attr, value in node.attrib.items():
            name = attr.rsplit("}", 1)[-1].lower()
            if tag != "a" and name in {"href", "src"} and external(value):
                resources.append(value.strip())
            if name == "style" or "url(" in value.lower():
                collect_css(value)
        if tag == "style":
            collect_css("".join(node.itertext()))
    return resources


def extract_inline_svgs(
    raw_html: str, figures_dir: Path, prefix: str, *, base_url: str | None = None,
    image_loader: Callable[[str], tuple[bytes, str]] | None = None,
) -> tuple[str, list[dict]]:
    assets = []
    parts = []
    cursor = 0
    svg_tags = None
    for slice_index, (start, end, raw_svg) in enumerate(inline_svg_slices(raw_html)):
        root = parse_svg(raw_svg)
        if not is_large_svg(root):
            continue
        for parent in root.iter():
            for child in list(parent):
                if child.tag.rsplit("}", 1)[-1] == "script":
                    parent.remove(child)
            for attr in list(parent.attrib):
                if attr.rsplit("}", 1)[-1].lower().startswith("on"):
                    del parent.attrib[attr]
        for image in root.iter():
            if image.tag.rsplit("}", 1)[-1] != "image":
                continue
            for attr in ("href", "{http://www.w3.org/1999/xlink}href"):
                href = image.get(attr)
                if not href or href.startswith(("data:", "#")):
                    continue
                url = urllib.parse.urljoin(base_url or "", href)
                scheme = urllib.parse.urlsplit(url).scheme
                if scheme not in {"http", "https", "file"}:
                    raise ValueError(f"SVG image requires a resolvable base URL: {href}")
                if scheme == "file" and urllib.parse.urlsplit(base_url or "").scheme in {"http", "https"}:
                    raise ValueError(f"SVG image file URL not allowed with remote base URL: {href}")
                logger.info("embedding SVG image url=%s", url)
                if image_loader is not None:
                    data, mime = image_loader(url)
                else:
                    with urllib.request.urlopen(url, timeout=30) as response:
                        data = response.read()
                        mime = response.headers.get_content_type()
                if not data or not mime.startswith("image/"):
                    raise ValueError(f"invalid SVG image resource url={url} mime={mime}")
                image.set(attr, f"data:{mime};base64,{base64.b64encode(data).decode('ascii')}")
        dependencies = svg_external_resources(root)
        if dependencies:
            raise ValueError(f"SVG has unresolved external resources: {dependencies}")
        if not root.tag.startswith("{"):
            root.set("xmlns", "http://www.w3.org/2000/svg")
        data = ET.tostring(root, encoding="utf-8", xml_declaration=True)
        ET.fromstring(data)
        digest = hashlib.sha256(data).hexdigest()[:8]
        filename = f"{prefix}-svg-{len(assets) + 1}-{digest}.svg"
        figures_dir.mkdir(parents=True, exist_ok=True)
        path = figures_dir / filename
        path.write_bytes(data)
        title = next((node for node in root.iter() if node.tag.rsplit("}", 1)[-1] == "title"), None)
        caption = "".join(title.itertext()).strip() if title is not None else ""
        if not caption:
            if svg_tags is None:
                soup = BeautifulSoup(raw_html, "html.parser")
                svg_tags = [tag for tag in soup.find_all("svg") if tag.find_parent("svg") is None]
            svg_tag = svg_tags[slice_index] if slice_index < len(svg_tags) else None
            figure = svg_tag.find_parent("figure") if svg_tag else None
            figcaption = figure.find("figcaption") if figure else None
            caption = figcaption.get_text(" ", strip=True) if figcaption else ""
        caption = caption or f"Diagram {len(assets) + 1}"
        parts.append(raw_html[cursor:start])
        parts.append(f'<img src="./figures/{filename}" alt="{html.escape(caption, quote=True)}">')
        cursor = end
        assets.append({"file": filename, "path": str(path), "alt": caption, "sha256": hashlib.sha256(data).hexdigest()})
        logger.info("extracted SVG file=%s bytes=%d", path, len(data))
    parts.append(raw_html[cursor:])
    return "".join(parts), assets
