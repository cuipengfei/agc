#!/usr/bin/env python3
import argparse
from collections import Counter
from dataclasses import asdict, dataclass
from datetime import date
import json
import logging
import os
from pathlib import Path
import re
import sys
import tempfile
import time

logger = logging.getLogger("render_shelf")

DEFAULT_INDEX_PATH = Path("wiki/software-fundamentals-reading/classified-master-reading-index.md")
DEFAULT_QUEUE_PATH = Path("reading/queue.md")
DEFAULT_READING_DIR = Path("reading")
DEFAULT_LOCAL_READING_DIR = Path("local/reading")
DEFAULT_OUT_PATH = Path("local/reading/shelf.html")

VALID_LAYERS = ("底层", "底层 / 中层", "中层", "中层 / 上层", "上层", "不适用")
VALID_MEDIUMS = ("纸书", "纸书 / 在线书", "在线书", "预览书", "付费专栏", "文章", "源码与仓库")
VALID_STATUSES = ("想读", "在读", "读完", "搁置")
VALID_EFFECTIVE_STATUSES = ("在读", "想读", "搁置", "读完", "未标记")
VALID_MODES = ("精读", "速览", "备查")
VALID_ERAS = ("2014 及以前", "2015–2022", "2023–2026", "未正式出版", "年份未单列")

STATUS_SORT_ORDER = {"在读": 0, "想读": 1, "搁置": 2, "读完": 3, "未标记": 4}
UNCERTAIN_YEAR_MARKERS = ("未知", "待核", "未核", "待版权页", "进行中", "未单列", "未正式出版", "计划 2027")

THEME_HEADING_RE = re.compile(r"^## (\d+)\.\s+(.+?)（(\d+)\s*条）$")
INDEX_ROW_RE = re.compile(
    r"^\| `([^`]+)` \| (.+?) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \|$"
)
QUEUE_ROW_RE = re.compile(
    r"^\| `([^`]+)` \|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|$"
)
SEPARATOR_ROW_RE = re.compile(r"^\|(?:\s*:?-+:?\s*\|)+$")
YEAR_RE = re.compile(r"(?:19|20)\d{2}")
CATALOG_ID_RE = re.compile(r"^\s*-\s+\*\*Catalog ID\*\*:\s*`?([^`\n]+?)`?\s*$", re.I)
MAP_TITLE_RE = re.compile(r"^#\s+(.+?)(?:\s+[—-]\s+Reading Map)?\s*$")


@dataclass(frozen=True)
class ThemeInfo:
    number: int
    name: str
    declared_count: int


@dataclass(frozen=True)
class CatalogItem:
    id: str
    theme_number: int
    theme_name: str
    title: str
    aux_topic: str
    layer: str
    layer_tags: tuple[str, ...]
    medium: str
    medium_tags: tuple[str, ...]
    year_text: str
    ref_year: int | None
    era: str
    year_uncertain: bool
    source_location: str
    order: int


@dataclass(frozen=True)
class QueueEntry:
    id: str
    status: str
    mode: str
    note: str
    updated: str


@dataclass(frozen=True)
class ReadingProgress:
    slug: str
    map_path: str
    done: int
    total: int
    a_done: int
    a_total: int


def split_tags(raw: str) -> tuple[str, ...]:
    return tuple(part.strip() for part in raw.split("/") if part.strip())


def classify_year(year_text: str) -> tuple[int | None, str, bool]:
    uncertain = any(marker in year_text for marker in UNCERTAIN_YEAR_MARKERS)
    if "Early Release" in year_text:
        return None, "未正式出版", True
    years = [int(match) for match in YEAR_RE.findall(year_text)]
    if not years:
        return None, "年份未单列", True
    ref_year = max(years)
    if ref_year <= 2014:
        era = "2014 及以前"
    elif ref_year <= 2022:
        era = "2015–2022"
    else:
        era = "2023–2026"
    return ref_year, era, uncertain


def parse_index(index_path: Path) -> tuple[list[ThemeInfo], list[CatalogItem]]:
    if not index_path.is_file():
        raise FileNotFoundError(f"Index file not found: {index_path}")

    lines = index_path.read_text(encoding="utf-8").splitlines()
    themes: list[ThemeInfo] = []
    items: list[CatalogItem] = []
    seen_ids: dict[str, int] = {}
    current_theme: ThemeInfo | None = None
    theme_row_count = 0

    def finalize_theme() -> None:
        if current_theme is None:
            return
        if theme_row_count != current_theme.declared_count:
            raise ValueError(
                f"{index_path}: theme {current_theme.number}. {current_theme.name} "
                f"declared {current_theme.declared_count} rows, parsed {theme_row_count}"
            )

    for lineno, raw_line in enumerate(lines, start=1):
        line = raw_line.strip()
        heading_match = THEME_HEADING_RE.match(line)
        if heading_match:
            finalize_theme()
            current_theme = ThemeInfo(
                number=int(heading_match.group(1)),
                name=heading_match.group(2).strip(),
                declared_count=int(heading_match.group(3)),
            )
            themes.append(current_theme)
            theme_row_count = 0
            continue

        if current_theme is not None and line.startswith("## "):
            finalize_theme()
            current_theme = None
            continue

        if current_theme is None or not line.startswith("|"):
            continue
        if line.startswith("| 原编号 |") or SEPARATOR_ROW_RE.match(line):
            continue

        row_match = INDEX_ROW_RE.match(line)
        if not row_match:
            raise ValueError(f"{index_path}:{lineno}: malformed index table row: {line}")

        item_id, title, aux_topic, layer, medium, year_text, source_loc = (
            part.strip() for part in row_match.groups()
        )
        if item_id in seen_ids:
            raise ValueError(
                f"{index_path}:{lineno}: duplicate catalog id {item_id!r} "
                f"(first seen at line {seen_ids[item_id]})"
            )
        if layer not in VALID_LAYERS:
            raise ValueError(
                f"{index_path}:{lineno}: invalid layer {layer!r} for {item_id!r}; "
                f"allowed: {', '.join(VALID_LAYERS)}"
            )
        if medium not in VALID_MEDIUMS:
            raise ValueError(
                f"{index_path}:{lineno}: invalid medium {medium!r} for {item_id!r}; "
                f"allowed: {', '.join(VALID_MEDIUMS)}"
            )

        ref_year, era, year_uncertain = classify_year(year_text)
        seen_ids[item_id] = lineno
        theme_row_count += 1
        items.append(
            CatalogItem(
                id=item_id,
                theme_number=current_theme.number,
                theme_name=current_theme.name,
                title=title,
                aux_topic=aux_topic,
                layer=layer,
                layer_tags=split_tags(layer),
                medium=medium,
                medium_tags=split_tags(medium),
                year_text=year_text,
                ref_year=ref_year,
                era=era,
                year_uncertain=year_uncertain,
                source_location=source_loc,
                order=len(items),
            )
        )

    finalize_theme()
    if not themes or not items:
        raise ValueError(f"{index_path}: no theme sections or catalog rows parsed")

    logger.info("parsed index path=%s themes=%d items=%d", index_path, len(themes), len(items))
    return themes, items


def parse_queue(queue_path: Path, items_by_id: dict[str, CatalogItem]) -> dict[str, QueueEntry]:
    if not queue_path.exists():
        return {}
    if not queue_path.is_file():
        raise ValueError(f"Queue path is not a file: {queue_path}")

    entries: dict[str, QueueEntry] = {}
    for lineno, raw_line in enumerate(queue_path.read_text(encoding="utf-8").splitlines(), start=1):
        line = raw_line.strip()
        if not line.startswith("|"):
            continue
        if line.startswith("| 原编号 |") or SEPARATOR_ROW_RE.match(line):
            continue

        row_match = QUEUE_ROW_RE.match(line)
        if not row_match:
            raise ValueError(
                f"{queue_path}:{lineno}: malformed queue row (expected 6 columns): {line}"
            )
        item_id, _title, status, mode, note, updated = (part.strip() for part in row_match.groups())
        if item_id not in items_by_id:
            raise ValueError(
                f"{queue_path}:{lineno}: unknown catalog id {item_id!r}; "
                f"run `render_shelf.py query --search <keyword>` to inspect valid ids"
            )
        if item_id in entries:
            raise ValueError(f"{queue_path}:{lineno}: duplicate catalog id {item_id!r}")
        if status not in VALID_STATUSES:
            raise ValueError(
                f"{queue_path}:{lineno}: invalid status {status!r} for {item_id!r}; "
                f"allowed: {', '.join(VALID_STATUSES)}"
            )
        if mode and mode not in VALID_MODES:
            raise ValueError(
                f"{queue_path}:{lineno}: invalid mode {mode!r} for {item_id!r}; "
                f"allowed: {', '.join(VALID_MODES)}"
            )
        entries[item_id] = QueueEntry(
            id=item_id,
            status=status,
            mode=mode,
            note=note,
            updated=updated,
        )

    logger.info("parsed queue path=%s entries=%d", queue_path, len(entries))
    return entries


def _write_atomic(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", dir=path.parent)
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            handle.write(content)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(tmp_path, path)
    except Exception:
        if tmp_path.exists():
            tmp_path.unlink()
        raise


def write_queue(
    queue_path: Path,
    entries: dict[str, QueueEntry],
    items_by_id: dict[str, CatalogItem],
) -> None:
    ordered = sorted(
        entries.values(),
        key=lambda e: (STATUS_SORT_ORDER[e.status], items_by_id[e.id].order),
    )
    lines = [
        "# 读书队列与进度",
        "",
        "按原编号关联 `wiki/software-fundamentals-reading/classified-master-reading-index.md`，由 `.agents/skills/read-book/scripts/render_shelf.py` 读写校验。",
        "",
        "| 原编号 | 完整作品名称 | 状态 | 读法 | 备注 | 更新日期 |",
        "|---|---|---|---|---|---|",
    ]
    for entry in ordered:
        title = items_by_id[entry.id].title
        lines.append(
            f"| `{entry.id}` | {title} | {entry.status} | {entry.mode} | {entry.note} | {entry.updated} |"
        )
    _write_atomic(queue_path, "\n".join(lines) + "\n")
    logger.info("wrote queue path=%s entries=%d", queue_path, len(ordered))


def _normalize_title_key(text: str) -> str:
    cleaned = re.sub(r"[*`《》\"'“”‘’()（）\[\]]", "", text)
    cleaned = re.sub(r"\s+", " ", cleaned).strip().lower()
    return cleaned


def _title_keys_for_item(item: CatalogItem) -> set[str]:
    keys: set[str] = set()
    full_key = _normalize_title_key(item.title)
    if full_key:
        keys.add(full_key)
    for part in item.title.split(" / "):
        stripped = re.sub(r"（[^）]*译名[^）]*）", "", part).strip()
        k = _normalize_title_key(stripped)
        if k:
            keys.add(k)
    for cn_title in re.findall(r"《([^》]+)》", item.title):
        k = _normalize_title_key(cn_title)
        if k:
            keys.add(k)
    return keys


def _parse_map_progress(map_path: Path) -> tuple[str | None, str | None, int, int, int, int]:
    catalog_id: str | None = None
    heading_title: str | None = None
    in_triage = False
    done = 0
    total = 0
    a_done = 0
    a_total = 0

    for raw_line in map_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if heading_title is None and line.startswith("# "):
            title_match = MAP_TITLE_RE.match(line)
            if title_match:
                heading_title = title_match.group(1).strip()
            continue
        if catalog_id is None:
            cid_match = CATALOG_ID_RE.match(line)
            if cid_match:
                candidate = cid_match.group(1).strip()
                if candidate and not candidate.startswith("<"):
                    catalog_id = candidate
                continue
        if line.startswith("## Chapter Triage"):
            in_triage = True
            continue
        if in_triage and line.startswith("## "):
            in_triage = False
            continue
        if not in_triage or not line.startswith("|"):
            continue
        if line.startswith("| # |") or SEPARATOR_ROW_RE.match(line):
            continue
        cells = [cell.strip() for cell in line.strip("|").split("|")]
        if len(cells) < 8:
            continue
        tier_cell = cells[6]
        status_cell = cells[7].lower()
        if status_cell not in {"todo", "done", "skipped"}:
            continue
        total += 1
        if status_cell == "done":
            done += 1
        tier_norm = re.sub(r"[*`]", "", tier_cell).strip()
        if tier_norm == "A" or re.match(r"^A(?:\s|[—–-]|$)", tier_norm):
            a_total += 1
            if status_cell == "done":
                a_done += 1

    return catalog_id, heading_title, done, total, a_done, a_total


def scan_reading_maps(
    reading_dir: Path,
    items_by_id: dict[str, CatalogItem],
) -> dict[str, ReadingProgress]:
    if not reading_dir.exists():
        return {}

    title_lookup: dict[str, list[str]] = {}
    for item_id, item in items_by_id.items():
        for key in _title_keys_for_item(item):
            title_lookup.setdefault(key, []).append(item_id)

    progress_by_id: dict[str, ReadingProgress] = {}
    for map_path in sorted(reading_dir.glob("*/map.md")):
        slug = map_path.parent.name
        catalog_id, heading_title, done, total, a_done, a_total = _parse_map_progress(map_path)
        matched_id: str | None = None
        if catalog_id is not None:
            if catalog_id not in items_by_id:
                raise ValueError(
                    f"{map_path}: unknown Catalog ID {catalog_id!r}; verify against index"
                )
            matched_id = catalog_id
        elif heading_title:
            norm = _normalize_title_key(heading_title)
            candidates = title_lookup.get(norm, [])
            if len(candidates) == 1:
                matched_id = candidates[0]
            else:
                logger.warning(
                    "unlinked map.md path=%s title=%r matches=%d (add `- **Catalog ID**: <id>` to link)",
                    map_path,
                    heading_title,
                    len(candidates),
                )
        if matched_id:
            progress_by_id[matched_id] = ReadingProgress(
                slug=slug,
                map_path=str(map_path),
                done=done,
                total=total,
                a_done=a_done,
                a_total=a_total,
            )

    if progress_by_id:
        logger.info("linked reading maps dir=%s count=%d", reading_dir, len(progress_by_id))
    return progress_by_id


def build_shelf_records(
    items: list[CatalogItem],
    queue_entries: dict[str, QueueEntry],
    progress_by_id: dict[str, ReadingProgress],
) -> list[dict]:
    records: list[dict] = []
    for item in items:
        q = queue_entries.get(item.id)
        prog = progress_by_id.get(item.id)
        if q is not None:
            status = q.status
            mode = q.mode
            note = q.note
            updated = q.updated
            status_source = "queue"
        elif prog is not None:
            status = "在读"
            mode = ""
            note = ""
            updated = ""
            status_source = "map"
        else:
            status = "未标记"
            mode = ""
            note = ""
            updated = ""
            status_source = ""

        rec = asdict(item)
        rec.update(
            {
                "status": status,
                "mode": mode,
                "note": note,
                "updated": updated,
                "status_source": status_source,
                "progress": asdict(prog) if prog else None,
            }
        )
        records.append(rec)
    return records


def filter_records(
    records: list[dict],
    *,
    theme: str | None = None,
    layer: str | None = None,
    medium: str | None = None,
    era: str | None = None,
    status: str | None = None,
    mode: str | None = None,
    uncertain_year: bool = False,
    search: str | None = None,
) -> list[dict]:
    result = records
    if theme:
        if theme.isdigit():
            num = int(theme)
            result = [r for r in result if r["theme_number"] == num]
        else:
            needle = theme.lower()
            result = [r for r in result if needle in r["theme_name"].lower()]
    if layer:
        req_layers = set(split_tags(layer))
        result = [r for r in result if req_layers.issubset(r["layer_tags"])]
    if medium:
        req_mediums = set(split_tags(medium))
        result = [r for r in result if req_mediums.issubset(r["medium_tags"])]
    if era:
        result = [r for r in result if r["era"] == era]
    if status:
        result = [r for r in result if r["status"] == status]
    if mode:
        result = [r for r in result if r["mode"] == mode]
    if uncertain_year:
        result = [r for r in result if r["year_uncertain"]]
    if search:
        tokens = [tok for tok in search.lower().split() if tok]
        result = [
            r
            for r in result
            if all(
                tok
                in (
                    f"{r['id']} {r['title']} {r['aux_topic']} "
                    f"{r['source_location']} {r['note']} {r['year_text']}"
                ).lower()
                for tok in tokens
            )
        ]
    return result


HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>软件工程基本功书架（__TOTAL__ 条）</title>
<style>
:root {
  --bg: #f8f7f4;
  --surface: #ffffff;
  --surface-2: #f1efe9;
  --fg: #1d1f21;
  --muted: #5d6470;
  --border: #dcd8ce;
  --accent: #1d5b79;
  --accent-soft: #e6f0f5;
  --ok: #256f49;
  --ok-soft: #e6f4ec;
  --warn: #9a5b13;
  --warn-soft: #fbf1e2;
  --pause: #6b5b7b;
  --pause-soft: #f0ecf4;
  --chip-active-bg: #1d5b79;
  --chip-active-fg: #ffffff;
  --shadow: 0 2px 10px rgba(20, 24, 31, 0.08);
  --font-sans: "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
[data-theme="dark"] {
  --bg: #14171c;
  --surface: #1c2128;
  --surface-2: #242b35;
  --fg: #e7ebf0;
  --muted: #98a3b3;
  --border: #323b47;
  --accent: #58a6d8;
  --accent-soft: #1b3142;
  --ok: #52c288;
  --ok-soft: #183326;
  --warn: #e3a74d;
  --warn-soft: #362914;
  --pause: #b49bd1;
  --pause-soft: #2c2436;
  --chip-active-bg: #58a6d8;
  --chip-active-fg: #0f1419;
  --shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
}
* { box-sizing: border-box; }
body {
  margin: 0;
  padding: 20px 24px 96px;
  background: var(--bg);
  color: var(--fg);
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.55;
}
.wrap { max-width: 1280px; margin: 0 auto; }
header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}
h1 { margin: 0; font-size: 22px; font-weight: 700; letter-spacing: -0.01em; }
.meta { color: var(--muted); font-size: 13px; margin-top: 4px; }
.top-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
button, select, input[type="search"] {
  font-family: inherit;
  font-size: 13px;
  color: var(--fg);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 6px 10px;
}
button { cursor: pointer; }
button:hover { border-color: var(--accent); }
button.primary {
  background: var(--accent);
  color: var(--chip-active-fg);
  border-color: var(--accent);
  font-weight: 600;
}
button.tab-active {
  background: var(--chip-active-bg);
  color: var(--chip-active-fg);
  border-color: var(--chip-active-bg);
  font-weight: 600;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}
.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 12px;
}
.stat-val { font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; }
.stat-lbl { font-size: 12px; color: var(--muted); }
.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px 16px;
  margin-bottom: 14px;
}
.filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.filter-row:last-child { margin-bottom: 0; }
.filter-label {
  min-width: 68px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
}
.search-box { flex: 1; min-width: 240px; }
.chip-group { display: flex; flex-wrap: wrap; gap: 6px; }
.chip {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  background: var(--surface-2);
  border: 1px solid transparent;
}
.chip.active {
  background: var(--chip-active-bg);
  color: var(--chip-active-fg);
  font-weight: 600;
}
.bars-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}
.bar-title { font-size: 13px; font-weight: 600; margin-bottom: 8px; color: var(--muted); }
.bar-row {
  display: grid;
  grid-template-columns: 185px 1fr 44px;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
}
.bar-row:hover { background: var(--surface-2); }
.bar-name { font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bar-track { height: 10px; background: var(--surface-2); border-radius: 5px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 5px; transition: width 0.15s ease; }
.bar-num { font-size: 12px; text-align: right; color: var(--muted); font-variant-numeric: tabular-nums; }
.shelf-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}
details.theme-group {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  margin-bottom: 10px;
  overflow: hidden;
}
details.theme-group > summary {
  list-style: none;
  cursor: pointer;
  padding: 11px 14px;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  background: var(--surface);
}
details.theme-group > summary::-webkit-details-marker { display: none; }
details.theme-group[open] > summary { border-bottom: 1px solid var(--border); }
.theme-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 8px;
  flex-shrink: 0;
}
.theme-count { font-size: 12px; color: var(--muted); font-weight: 500; }
.table-wrap { overflow-x: auto; }
table.shelf-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
table.shelf-table th, table.shelf-table td {
  padding: 8px 10px;
  border-bottom: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}
table.shelf-table th {
  font-size: 12px;
  color: var(--muted);
  background: var(--surface-2);
  font-weight: 600;
  white-space: nowrap;
}
table.shelf-table tr:last-child td { border-bottom: none; }
table.shelf-table tr.picked { background: var(--accent-soft); }
.id-code {
  font-family: var(--font-mono);
  font-size: 12px;
  white-space: nowrap;
  padding: 2px 5px;
  border-radius: 4px;
  background: var(--surface-2);
}
.work-title { font-weight: 500; line-height: 1.45; }
.work-sub { font-size: 12px; color: var(--muted); margin-top: 2px; }
.badge {
  display: inline-block;
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 999px;
  white-space: nowrap;
  background: var(--surface-2);
  color: var(--fg);
  margin: 1px 2px 1px 0;
}
.badge.st-在读 { background: var(--accent-soft); color: var(--accent); font-weight: 600; }
.badge.st-想读 { background: var(--warn-soft); color: var(--warn); font-weight: 600; }
.badge.st-读完 { background: var(--ok-soft); color: var(--ok); font-weight: 600; }
.badge.st-搁置 { background: var(--pause-soft); color: var(--pause); font-weight: 600; }
.badge.uncertain { background: var(--warn-soft); color: var(--warn); }
.quad-wrap { position: relative; }
.quad-svg {
  width: 100%;
  height: auto;
  display: block;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
}
.quad-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: var(--muted);
  margin-top: 8px;
}
.tooltip {
  position: fixed;
  z-index: 50;
  max-width: 380px;
  padding: 10px 12px;
  background: var(--surface);
  color: var(--fg);
  border: 1px solid var(--accent);
  border-radius: 8px;
  box-shadow: var(--shadow);
  font-size: 12px;
  pointer-events: none;
  display: none;
}
.tooltip-title { font-weight: 600; font-size: 13px; margin-bottom: 4px; }
.shortlist-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  background: var(--surface);
  border-top: 2px solid var(--accent);
  box-shadow: var(--shadow);
  padding: 10px 20px;
}
.shortlist-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.shortlist-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 64px;
  overflow-y: auto;
  flex: 1;
}
.pick-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
}
.pick-chip button {
  border: none;
  background: transparent;
  padding: 0 2px;
  color: inherit;
  font-weight: 700;
}
.hidden { display: none !important; }
.empty-msg { padding: 28px; text-align: center; color: var(--muted); }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <h1>软件工程基本功选材书架</h1>
      <div class="meta" id="header-meta"></div>
    </div>
    <div class="top-actions">
      <button id="btn-view-shelf" class="tab-active" type="button">书架目录视图</button>
      <button id="btn-view-quad" type="button">四象限挑书视图</button>
      <button id="btn-theme-toggle" type="button">切换明暗</button>
    </div>
  </header>

  <section class="stats-grid" id="stats-grid"></section>

  <section class="panel">
    <div class="filter-row">
      <span class="filter-label">关键词</span>
      <input id="search-input" class="search-box" type="search" placeholder="搜编号、完整书名、辅助主题、原清单位置或备注（空格分词）">
      <select id="theme-select" aria-label="按主题目录筛选"></select>
      <button id="btn-only-picked" type="button">只看已选候选 (0)</button>
      <button id="btn-uncertain" type="button">仅看年份待核</button>
      <button id="btn-reset" type="button">重置筛选</button>
    </div>
    <div class="filter-row">
      <span class="filter-label">技术层次</span>
      <div class="chip-group" id="chips-layer"></div>
    </div>
    <div class="filter-row">
      <span class="filter-label">参考年份</span>
      <div class="chip-group" id="chips-era"></div>
    </div>
    <div class="filter-row">
      <span class="filter-label">载体形式</span>
      <div class="chip-group" id="chips-medium"></div>
    </div>
    <div class="filter-row">
      <span class="filter-label">个人进度</span>
      <div class="chip-group" id="chips-status"></div>
      <span class="filter-label" style="min-width:44px;margin-left:8px;">读法</span>
      <div class="chip-group" id="chips-mode"></div>
    </div>
  </section>

  <details class="panel" open>
    <summary style="cursor:pointer;font-weight:600;">分布概览（点击条形可直达筛选）</summary>
    <div class="bars-grid" style="margin-top:12px;">
      <div>
        <div class="bar-title">按 8 个主主题目录</div>
        <div id="bars-theme"></div>
      </div>
      <div>
        <div class="bar-title">按技术层次标签（跨层同时计入两端）</div>
        <div id="bars-layer"></div>
      </div>
    </div>
  </details>

  <section id="view-shelf">
    <div class="shelf-toolbar">
      <div id="shelf-summary" class="meta"></div>
      <div class="top-actions">
        <button id="btn-expand-all" type="button">全部展开</button>
        <button id="btn-collapse-all" type="button">全部折叠</button>
      </div>
    </div>
    <div id="shelf-container"></div>
  </section>

  <section id="view-quad" class="hidden">
    <div class="panel">
      <div class="shelf-toolbar">
        <div>
          <strong>出版／发布年份 × 技术层次</strong>
          <span class="meta" style="margin-left:8px;">点击圆点可加入或移出候选篮；中层摆在中轴带附近，不强行挤入四角。</span>
        </div>
        <div id="quad-summary" class="meta"></div>
      </div>
      <div class="quad-wrap">
        <svg id="quad-svg" class="quad-svg" viewBox="0 0 1000 540" role="img" aria-label="出版年份与技术层次四象限散点图"></svg>
      </div>
      <div class="quad-legend">
        <span>形状编码：实心菱形 = 在读</span>
        <span>双圈 = 想读</span>
        <span>实心方块 = 读完</span>
        <span>空心虚线圆 = 搁置</span>
        <span>实心圆 = 未标记</span>
        <span>颜色 = 8 个主主题目录</span>
      </div>
    </div>
    <details class="theme-group" id="quad-excluded-box" open>
      <summary>
        <span>不进入技术层次四象限的匹配项（跨界「不适用」与无单一数字年份）</span>
        <span class="theme-count" id="quad-excluded-count"></span>
      </summary>
      <div class="table-wrap" id="quad-excluded-body"></div>
    </details>
  </section>
</div>

<div class="tooltip" id="tooltip"></div>

<div class="shortlist-bar">
  <div class="shortlist-inner">
    <strong id="shortlist-title" style="white-space:nowrap;">候选篮 (0)</strong>
    <div class="shortlist-chips" id="shortlist-chips"></div>
    <div class="top-actions">
      <button id="btn-copy-picked" class="primary" type="button">复制候选清单</button>
      <button id="btn-clear-picked" type="button">清空</button>
    </div>
  </div>
</div>

<script id="shelf-data" type="application/json">__PAYLOAD__</script>
<script>
(() => {
  const DATA = JSON.parse(document.getElementById("shelf-data").textContent);
  const ITEMS = DATA.items;
  const THEMES = DATA.themes;
  const THEME_COLORS = {
    1: "#2b6cb0",
    2: "#2f855a",
    3: "#b7791f",
    4: "#805ad5",
    5: "#c53030",
    6: "#0987a0",
    7: "#d65a31",
    8: "#718096"
  };
  const LAYER_ORDER = ["底层", "中层", "上层", "不适用"];
  const QUAD_LAYERS = ["底层", "底层 / 中层", "中层", "中层 / 上层", "上层"];
  const ERA_ORDER = ["2014 及以前", "2015–2022", "2023–2026", "未正式出版", "年份未单列"];
  const MEDIUM_ORDER = ["纸书", "在线书", "预览书", "付费专栏", "文章", "源码与仓库"];
  const STATUS_ORDER = ["在读", "想读", "读完", "搁置", "未标记"];
  const MODE_ORDER = ["精读", "速览", "备查"];
  const STORAGE_KEY = "agc-read-book-shortlist-v1";

  const state = {
    view: "shelf",
    search: "",
    theme: "",
    layers: new Set(),
    eras: new Set(),
    mediums: new Set(),
    statuses: new Set(),
    modes: new Set(),
    uncertainOnly: false,
    onlyPicked: false,
    picked: new Set(),
    openThemes: new Set(),
    openOverride: null
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const validIds = new Set(ITEMS.map((x) => x.id));
    if (Array.isArray(saved)) {
      saved.forEach((id) => { if (validIds.has(id)) state.picked.add(id); });
    }
  } catch (_) {}

  function savePicked() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.picked])); } catch (_) {}
  }

  function escHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTitle(raw) {
    const escaped = escHtml(raw);
    return escaped
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code class='id-code'>$1</code>");
  }

  function buildChips(containerId, values, targetSet) {
    const box = document.getElementById(containerId);
    box.innerHTML = "";
    values.forEach((val) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (targetSet.has(val) ? " active" : "");
      btn.textContent = val;
      btn.addEventListener("click", () => {
        if (targetSet.has(val)) targetSet.delete(val);
        else targetSet.add(val);
        state.openOverride = null;
        render();
      });
      box.appendChild(btn);
    });
  }

  function buildThemeSelect() {
    const sel = document.getElementById("theme-select");
    sel.innerHTML = "<option value=''>全部 8 个主主题目录</option>";
    THEMES.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = String(t.number);
      opt.textContent = `${t.number}. ${t.name}（${t.declared_count}）`;
      sel.appendChild(opt);
    });
  }

  function filteredItems() {
    const tokens = state.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return ITEMS.filter((item) => {
      if (state.onlyPicked && !state.picked.has(item.id)) return false;
      if (state.uncertainOnly && !item.year_uncertain) return false;
      if (state.theme && String(item.theme_number) !== state.theme) return false;
      if (state.layers.size && !item.layer_tags.some((t) => state.layers.has(t))) return false;
      if (state.eras.size && !state.eras.has(item.era)) return false;
      if (state.mediums.size && !item.medium_tags.some((t) => state.mediums.has(t))) return false;
      if (state.statuses.size && !state.statuses.has(item.status)) return false;
      if (state.modes.size && !state.modes.has(item.mode)) return false;
      if (tokens.length) {
        const hay = `${item.id} ${item.title} ${item.aux_topic} ${item.source_location} ${item.note} ${item.year_text}`.toLowerCase();
        if (!tokens.every((tok) => hay.includes(tok))) return false;
      }
      return true;
    });
  }

  function renderStats(matched) {
    const counts = { "在读": 0, "想读": 0, "读完": 0, "搁置": 0, "未标记": 0 };
    matched.forEach((it) => { counts[it.status] = (counts[it.status] || 0) + 1; });
    const cards = [
      { lbl: "当前显示 / 全量主记录", val: `${matched.length} / ${ITEMS.length}` },
      { lbl: "在读", val: String(counts["在读"]) },
      { lbl: "想读", val: String(counts["想读"]) },
      { lbl: "读完", val: String(counts["读完"]) },
      { lbl: "已选候选篮", val: String(state.picked.size) }
    ];
    document.getElementById("stats-grid").innerHTML = cards
      .map((c) => `<div class="stat-card"><div class="stat-val">${escHtml(c.val)}</div><div class="stat-lbl">${escHtml(c.lbl)}</div></div>`)
      .join("");
  }

  function renderBars(matched) {
    const themeMap = new Map(THEMES.map((t) => [t.number, 0]));
    const layerMap = new Map(LAYER_ORDER.map((l) => [l, 0]));
    matched.forEach((it) => {
      themeMap.set(it.theme_number, (themeMap.get(it.theme_number) || 0) + 1);
      it.layer_tags.forEach((t) => {
        layerMap.set(t, (layerMap.get(t) || 0) + 1);
      });
    });
    const maxT = Math.max(1, ...themeMap.values());
    const maxL = Math.max(1, ...layerMap.values());

    const themeBox = document.getElementById("bars-theme");
    themeBox.innerHTML = THEMES.map((t) => {
      const n = themeMap.get(t.number) || 0;
      const pct = Math.round((n / maxT) * 100);
      return `<div class="bar-row" data-theme-bar="${t.number}" title="${escHtml(t.number + '. ' + t.name)}">
        <span class="bar-name">${t.number}. ${escHtml(t.name)}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${pct}%;background:${THEME_COLORS[t.number]};display:block;"></span></span>
        <span class="bar-num">${n}</span>
      </div>`;
    }).join("");
    themeBox.querySelectorAll("[data-theme-bar]").forEach((el) => {
      el.addEventListener("click", () => {
        const v = el.getAttribute("data-theme-bar");
        state.theme = state.theme === v ? "" : v;
        document.getElementById("theme-select").value = state.theme;
        state.openOverride = null;
        render();
      });
    });

    const layerBox = document.getElementById("bars-layer");
    layerBox.innerHTML = LAYER_ORDER.map((layer) => {
      const n = layerMap.get(layer) || 0;
      const pct = Math.round((n / maxL) * 100);
      return `<div class="bar-row" data-layer-bar="${escHtml(layer)}">
        <span class="bar-name">${escHtml(layer)}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${pct}%;background:var(--accent);display:block;"></span></span>
        <span class="bar-num">${n}</span>
      </div>`;
    }).join("");
    layerBox.querySelectorAll("[data-layer-bar]").forEach((el) => {
      el.addEventListener("click", () => {
        const v = el.getAttribute("data-layer-bar");
        if (state.layers.has(v)) state.layers.delete(v);
        else { state.layers.clear(); state.layers.add(v); }
        state.openOverride = null;
        render();
      });
    });
  }

  function renderTableHtml(rows) {
    if (!rows.length) return "<div class='empty-msg'>当前筛选条件下无匹配条目。</div>";
    const body = rows.map((it) => {
      const checked = state.picked.has(it.id) ? "checked" : "";
      const rowCls = state.picked.has(it.id) ? "picked" : "";
      const stBadge = it.status !== "未标记"
        ? `<span class="badge st-${escHtml(it.status)}">${escHtml(it.status)}</span>`
        : `<span class="badge">未标记</span>`;
      const modeBadge = it.mode ? `<span class="badge">${escHtml(it.mode)}</span>` : "";
      let progHtml = "";
      if (it.progress) {
        const p = it.progress;
        const label = p.a_total > 0 ? `A 级 ${p.a_done}/${p.a_total}（全书 ${p.done}/${p.total}）` : `已读 ${p.done}/${p.total}`;
        progHtml = `<div class="work-sub">map.md 进度：${escHtml(label)}（<code>${escHtml(p.slug)}</code>）</div>`;
      }
      const noteHtml = it.note ? `<div class="work-sub">备注：${escHtml(it.note)}</div>` : "";
      const yearCls = it.year_uncertain ? "badge uncertain" : "badge";
      return `<tr class="${rowCls}">
        <td style="width:36px;"><input type="checkbox" data-pick-id="${escHtml(it.id)}" ${checked} aria-label="加入候选 ${escHtml(it.id)}"></td>
        <td><span class="id-code">${escHtml(it.id)}</span></td>
        <td>
          <div class="work-title">${formatTitle(it.title)}</div>
          <div class="work-sub">${escHtml(it.aux_topic)} · ${escHtml(it.source_location)}</div>
          ${progHtml}${noteHtml}
        </td>
        <td><span class="badge">${escHtml(it.layer)}</span></td>
        <td><span class="badge">${escHtml(it.medium)}</span></td>
        <td><span class="${yearCls}">${escHtml(it.year_text)}</span></td>
        <td>${stBadge}${modeBadge}</td>
      </tr>`;
    }).join("");
    return `<table class="shelf-table">
      <thead>
        <tr>
          <th>选</th>
          <th>原编号</th>
          <th>完整作品名称与辅助主题</th>
          <th>技术层次</th>
          <th>载体</th>
          <th>出版／发布年份</th>
          <th>进度与读法</th>
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table>`;
  }

  function syncPickUi(id) {
    const isPicked = state.picked.has(id);
    document.querySelectorAll("input[data-pick-id]").forEach((cb) => {
      if (cb.getAttribute("data-pick-id") === id) {
        cb.checked = isPicked;
        const row = cb.closest("tr");
        if (row) row.classList.toggle("picked", isPicked);
      }
    });
    renderStats(filteredItems());
    renderShortlist();
  }

  function bindPickCheckboxes(root) {
    root.querySelectorAll("input[data-pick-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.getAttribute("data-pick-id");
        if (cb.checked) state.picked.add(id);
        else state.picked.delete(id);
        savePicked();
        if (state.onlyPicked || state.view === "quad") render();
        else syncPickUi(id);
      });
    });
  }

  function renderShelf(matched) {
    const container = document.getElementById("shelf-container");
    document.getElementById("shelf-summary").textContent =
      `共匹配 ${matched.length} 条（筛选结果 ≤ 40 条时默认自动展开，全量默认按目录折叠）`;
    if (!matched.length) {
      container.innerHTML = "<div class='panel empty-msg'>没有符合当前条件的条目，点「重置筛选」查看全部 224 条。</div>";
      return;
    }
    const grouped = new Map();
    matched.forEach((it) => {
      if (!grouped.has(it.theme_number)) grouped.set(it.theme_number, []);
      grouped.get(it.theme_number).push(it);
    });
    container.innerHTML = THEMES.filter((t) => grouped.has(t.number)).map((t) => {
      const rows = grouped.get(t.number);
      const isOpen = state.openOverride !== null
        ? state.openOverride
        : (matched.length <= 40 || state.openThemes.has(t.number));
      const openAttr = isOpen ? " open" : "";
      return `<details class="theme-group" data-theme-num="${t.number}"${openAttr}>
        <summary>
          <span style="display:flex;align-items:center;">
            <span class="theme-dot" style="background:${THEME_COLORS[t.number]};"></span>
            ${t.number}. ${escHtml(t.name)}
          </span>
          <span class="theme-count">显示 ${rows.length} / ${t.declared_count} 条</span>
        </summary>
        <div class="table-wrap">${renderTableHtml(rows)}</div>
      </details>`;
    }).join("");
    container.querySelectorAll("details.theme-group[data-theme-num]").forEach((el) => {
      el.addEventListener("toggle", () => {
        const num = Number(el.getAttribute("data-theme-num"));
        state.openOverride = null;
        if (el.open) state.openThemes.add(num);
        else state.openThemes.delete(num);
      });
    });
    bindPickCheckboxes(container);
  }

  function hashJitter(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 1000) / 1000;
  }

  function showTooltip(ev, item) {
    const tip = document.getElementById("tooltip");
    const prog = item.progress
      ? `<div>map.md 进度：A 级 ${item.progress.a_done}/${item.progress.a_total}（全书 ${item.progress.done}/${item.progress.total}）</div>`
      : "";
    const note = item.note ? `<div>备注：${escHtml(item.note)}</div>` : "";
    tip.innerHTML = `
      <div class="tooltip-title">[${escHtml(item.id)}] ${formatTitle(item.title)}</div>
      <div>${item.theme_number}. ${escHtml(item.theme_name)}</div>
      <div>层次：${escHtml(item.layer)} ｜ 载体：${escHtml(item.medium)} ｜ 年份：${escHtml(item.year_text)}</div>
      <div>状态：${escHtml(item.status)}${item.mode ? " · " + escHtml(item.mode) : ""}</div>
      ${prog}${note}
      <div style="color:var(--muted);margin-top:4px;">点击可${state.picked.has(item.id) ? "移出" : "加入"}候选篮</div>
    `;
    tip.style.display = "block";
    const x = Math.min(window.innerWidth - 400, ev.clientX + 14);
    const y = Math.min(window.innerHeight - 160, ev.clientY + 14);
    tip.style.left = Math.max(10, x) + "px";
    tip.style.top = Math.max(10, y) + "px";
  }

  function hideTooltip() {
    document.getElementById("tooltip").style.display = "none";
  }

  function renderQuadrant(matched) {
    const plotItems = matched.filter((it) => it.layer !== "不适用" && it.ref_year !== null);
    const excluded = matched.filter((it) => it.layer === "不适用" || it.ref_year === null);
    document.getElementById("quad-summary").textContent =
      `图中 ${plotItems.length} 条，图外单列 ${excluded.length} 条`;

    const svg = document.getElementById("quad-svg");
    const W = 1000, H = 540;
    const pad = { left: 108, right: 32, top: 44, bottom: 52 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const minYear = plotItems.length ? Math.min(1968, ...plotItems.map((i) => i.ref_year)) : 1968;
    const maxYear = 2027;
    const xOf = (yr) => pad.left + ((yr - minYear) / (maxYear - minYear)) * plotW;
    const bandH = plotH / QUAD_LAYERS.length;
    const yCenterOf = (layer) => {
      const idx = QUAD_LAYERS.indexOf(layer);
      return pad.top + plotH - (idx + 0.5) * bandH;
    };

    const parts = [];
    const midTop = pad.top + plotH - 3 * bandH;
    parts.push(`<rect x="${pad.left}" y="${midTop}" width="${plotW}" height="${bandH}" fill="var(--surface-2)" opacity="0.7" />`);

    QUAD_LAYERS.forEach((layer, idx) => {
      const yLine = pad.top + plotH - idx * bandH;
      const yMid = yCenterOf(layer);
      parts.push(`<line x1="${pad.left}" y1="${yLine}" x2="${W - pad.right}" y2="${yLine}" stroke="var(--border)" stroke-dasharray="3,4" />`);
      parts.push(`<text x="${pad.left - 12}" y="${yMid + 4}" text-anchor="end" font-size="12" fill="var(--muted)">${escHtml(layer)}</text>`);
    });
    parts.push(`<line x1="${pad.left}" y1="${pad.top}" x2="${W - pad.right}" y2="${pad.top}" stroke="var(--border)" />`);

    const ticks = [1970, 1980, 1990, 2000, 2010, 2015, 2020, 2023, 2026].filter((t) => t >= minYear);
    ticks.forEach((t) => {
      const x = xOf(t);
      const isSplit = t === 2015 || t === 2023;
      parts.push(`<line x1="${x}" y1="${pad.top}" x2="${x}" y2="${pad.top + plotH}" stroke="${isSplit ? "var(--accent)" : "var(--border)"}" stroke-dasharray="${isSplit ? "5,4" : "2,4"}" opacity="${isSplit ? "0.7" : "0.8"}" />`);
      parts.push(`<text x="${x}" y="${pad.top + plotH + 20}" text-anchor="middle" font-size="11" fill="${isSplit ? "var(--accent)" : "var(--muted)"}">${t}</text>`);
    });

    parts.push(`<text x="${pad.left + 8}" y="${pad.top - 14}" font-size="12" font-weight="600" fill="var(--muted)">旧 × 上层（经典方法与组织）</text>`);
    parts.push(`<text x="${W - pad.right - 8}" y="${pad.top - 14}" text-anchor="end" font-size="12" font-weight="600" fill="var(--muted)">新 × 上层（AI 时代流程与代理 harness）</text>`);
    parts.push(`<text x="${pad.left + 8}" y="${H - 10}" font-size="12" font-weight="600" fill="var(--muted)">旧 × 底层（变动慢的计算地基）</text>`);
    parts.push(`<text x="${W - pad.right - 8}" y="${H - 10}" text-anchor="end" font-size="12" font-weight="600" fill="var(--muted)">新 × 底层（新一代算力与模型机制）</text>`);

    const cellGroups = new Map();
    plotItems.forEach((it) => {
      const k = `${it.ref_year}|${it.layer}`;
      if (!cellGroups.has(k)) cellGroups.set(k, []);
      cellGroups.get(k).push(it);
    });

    const byId = new Map();
    plotItems.forEach((it) => {
      byId.set(it.id, it);
      const group = cellGroups.get(`${it.ref_year}|${it.layer}`);
      const idx = group.indexOf(it);
      const spreadY = group.length > 1 ? ((idx / (group.length - 1)) - 0.5) * (bandH * 0.68) : (hashJitter(it.id) - 0.5) * 12;
      const spreadX = (hashJitter(it.id + "x") - 0.5) * 9;
      const cx = Math.max(pad.left + 8, Math.min(W - pad.right - 8, xOf(it.ref_year) + spreadX));
      const cy = yCenterOf(it.layer) + spreadY;
      const color = THEME_COLORS[it.theme_number];
      const picked = state.picked.has(it.id);
      const r = picked ? 7.5 : 5.5;
      const stroke = picked ? "var(--fg)" : "var(--surface)";
      const sw = picked ? 2.2 : 1.2;

      let shape = "";
      if (it.status === "在读") {
        shape = `<polygon points="${cx},${cy - r - 1} ${cx + r + 1},${cy} ${cx},${cy + r + 1} ${cx - r - 1},${cy}" fill="${color}" stroke="${stroke}" stroke-width="${sw}" />`;
      } else if (it.status === "读完") {
        shape = `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" rx="2" fill="${color}" stroke="${stroke}" stroke-width="${sw}" />`;
      } else if (it.status === "想读") {
        shape = `<circle cx="${cx}" cy="${cy}" r="${r + 2.5}" fill="none" stroke="${color}" stroke-width="1.8" /><circle cx="${cx}" cy="${cy}" r="${r - 1.5}" fill="${color}" stroke="${stroke}" stroke-width="${sw}" />`;
      } else if (it.status === "搁置") {
        shape = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface)" stroke="${color}" stroke-width="2" stroke-dasharray="2,2" />`;
      } else {
        shape = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity="0.88" stroke="${stroke}" stroke-width="${sw}" />`;
      }
      const label = (picked || plotItems.length <= 20)
        ? `<text x="${cx + r + 4}" y="${cy + 3.5}" font-size="11" fill="var(--fg)">${escHtml(it.id)}</text>`
        : "";
      parts.push(`<g class="dot-node" data-dot-id="${escHtml(it.id)}" style="cursor:pointer;">${shape}${label}</g>`);
    });

    svg.innerHTML = parts.join("");
    svg.querySelectorAll(".dot-node").forEach((node) => {
      const id = node.getAttribute("data-dot-id");
      const item = byId.get(id);
      node.addEventListener("mouseenter", (ev) => showTooltip(ev, item));
      node.addEventListener("mousemove", (ev) => showTooltip(ev, item));
      node.addEventListener("mouseleave", hideTooltip);
      node.addEventListener("click", () => {
        if (state.picked.has(id)) state.picked.delete(id);
        else state.picked.add(id);
        savePicked();
        hideTooltip();
        render();
      });
    });

    document.getElementById("quad-excluded-count").textContent = `${excluded.length} 条`;
    const exBody = document.getElementById("quad-excluded-body");
    exBody.innerHTML = renderTableHtml(excluded);
    bindPickCheckboxes(exBody);
  }

  function renderShortlist() {
    const n = state.picked.size;
    document.getElementById("shortlist-title").textContent = `候选篮 (${n})`;
    const btnOnly = document.getElementById("btn-only-picked");
    btnOnly.textContent = `只看已选候选 (${n})`;
    btnOnly.classList.toggle("tab-active", state.onlyPicked);
    document.getElementById("btn-uncertain").classList.toggle("tab-active", state.uncertainOnly);

    const byId = new Map(ITEMS.map((i) => [i.id, i]));
    const box = document.getElementById("shortlist-chips");
    if (!n) {
      box.innerHTML = "<span class='meta'>在列表勾选或在四象限点击圆点加入候选，凑齐 3–15 本后可点「只看已选候选」或复制回对话做对比。</span>";
      return;
    }
    box.innerHTML = [...state.picked].map((id) => {
      const it = byId.get(id);
      return `<span class="pick-chip" title="${escHtml(it ? it.title : id)}">
        <span>${escHtml(id)}</span>
        <button type="button" data-unpick="${escHtml(id)}" aria-label="移出 ${escHtml(id)}">×</button>
      </span>`;
    }).join("");
    box.querySelectorAll("[data-unpick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-unpick");
        state.picked.delete(id);
        savePicked();
        if (state.onlyPicked || state.view === "quad") render();
        else syncPickUi(id);
      });
    });
  }

  function render() {
    buildChips("chips-layer", LAYER_ORDER, state.layers);
    buildChips("chips-era", ERA_ORDER, state.eras);
    buildChips("chips-medium", MEDIUM_ORDER, state.mediums);
    buildChips("chips-status", STATUS_ORDER, state.statuses);
    buildChips("chips-mode", MODE_ORDER, state.modes);

    const matched = filteredItems();
    renderStats(matched);
    renderBars(matched);
    renderShortlist();

    document.getElementById("view-shelf").classList.toggle("hidden", state.view !== "shelf");
    document.getElementById("view-quad").classList.toggle("hidden", state.view !== "quad");
    document.getElementById("btn-view-shelf").classList.toggle("tab-active", state.view === "shelf");
    document.getElementById("btn-view-quad").classList.toggle("tab-active", state.view === "quad");

    if (state.view === "shelf") renderShelf(matched);
    else renderQuadrant(matched);
  }

  document.getElementById("header-meta").textContent =
    `数据来源：${DATA.index_path}（${ITEMS.length} 条主记录）｜ 队列：${DATA.queue_path}（已登记 ${DATA.queued_count} 条，关联 map.md ${DATA.active_maps_count} 本）｜ 生成时间：${DATA.generated_at}`;

  buildThemeSelect();
  document.getElementById("search-input").addEventListener("input", (e) => {
    state.search = e.target.value;
    state.openOverride = null;
    render();
  });
  document.getElementById("theme-select").addEventListener("change", (e) => {
    state.theme = e.target.value;
    state.openOverride = null;
    render();
  });
  document.getElementById("btn-only-picked").addEventListener("click", () => {
    state.onlyPicked = !state.onlyPicked;
    state.openOverride = null;
    render();
  });
  document.getElementById("btn-uncertain").addEventListener("click", () => {
    state.uncertainOnly = !state.uncertainOnly;
    state.openOverride = null;
    render();
  });
  document.getElementById("btn-reset").addEventListener("click", () => {
    state.search = "";
    state.theme = "";
    state.layers.clear();
    state.eras.clear();
    state.mediums.clear();
    state.statuses.clear();
    state.modes.clear();
    state.uncertainOnly = false;
    state.onlyPicked = false;
    state.openOverride = null;
    document.getElementById("search-input").value = "";
    document.getElementById("theme-select").value = "";
    render();
  });
  document.getElementById("btn-view-shelf").addEventListener("click", () => { state.view = "shelf"; render(); });
  document.getElementById("btn-view-quad").addEventListener("click", () => { state.view = "quad"; render(); });
  document.getElementById("btn-expand-all").addEventListener("click", () => {
    state.openOverride = true;
    THEMES.forEach((t) => state.openThemes.add(t.number));
    render();
  });
  document.getElementById("btn-collapse-all").addEventListener("click", () => {
    state.openOverride = false;
    state.openThemes.clear();
    render();
  });
  document.getElementById("btn-clear-picked").addEventListener("click", () => {
    state.picked.clear();
    state.onlyPicked = false;
    savePicked();
    render();
  });
  function copyViaTextarea(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  document.getElementById("btn-copy-picked").addEventListener("click", async () => {
    if (!state.picked.size) return;
    const byId = new Map(ITEMS.map((i) => [i.id, i]));
    const lines = ["以下是我从全量书架挑出的候选：", ""];
    [...state.picked].forEach((id) => {
      const it = byId.get(id);
      if (it) lines.push(`- \`${it.id}\` ${it.title}（${it.layer} · ${it.medium} · ${it.year_text}）`);
    });
    const text = lines.join("\n");
    const btn = document.getElementById("btn-copy-picked");
    let copied = false;
    if (location.protocol === "file:") {
      copied = copyViaTextarea(text);
      if (!copied && navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (_) {}
      }
    } else if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (_) {
        copied = copyViaTextarea(text);
      }
    } else {
      copied = copyViaTextarea(text);
    }
    if (copied) {
      btn.textContent = `已复制 (${state.picked.size} 条)`;
      setTimeout(() => { btn.textContent = "复制候选清单"; }, 1600);
    } else {
      window.prompt("浏览器拒绝写入剪贴板，请手动复制：", text);
    }
  });

  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (prefersDark) document.documentElement.setAttribute("data-theme", "dark");
  document.getElementById("btn-theme-toggle").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    document.documentElement.setAttribute("data-theme", cur === "dark" ? "light" : "dark");
  });

  render();
})();
</script>
</body>
</html>
"""


def render_shelf_html(
    *,
    index_path: Path = DEFAULT_INDEX_PATH,
    queue_path: Path = DEFAULT_QUEUE_PATH,
    reading_dir: Path = DEFAULT_READING_DIR,
    out_path: Path = DEFAULT_OUT_PATH,
) -> dict:
    started = time.perf_counter()
    themes, items = parse_index(index_path)
    items_by_id = {item.id: item for item in items}
    queue_entries = parse_queue(queue_path, items_by_id)
    progress_by_id = scan_reading_maps(reading_dir, items_by_id)
    records = build_shelf_records(items, queue_entries, progress_by_id)

    payload = {
        "index_path": str(index_path),
        "queue_path": str(queue_path),
        "generated_at": date.today().isoformat(),
        "queued_count": len(queue_entries),
        "active_maps_count": len(progress_by_id),
        "themes": [asdict(t) for t in themes],
        "items": records,
    }
    safe_json = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")
    html = (
        HTML_TEMPLATE.replace("__TOTAL__", str(len(records)))
        .replace("__PAYLOAD__", safe_json)
    )
    _write_atomic(out_path, html)
    elapsed_ms = round((time.perf_counter() - started) * 1000, 1)

    summary = {
        "out": str(out_path),
        "total": len(records),
        "themes": len(themes),
        "queued": len(queue_entries),
        "active_maps": len(progress_by_id),
        "eras": dict(Counter(r["era"] for r in records)),
        "layers": dict(Counter(r["layer"] for r in records)),
        "uncertain_years": sum(1 for r in records if r["year_uncertain"]),
        "elapsed_ms": elapsed_ms,
    }
    logger.info(
        "rendered shelf out=%s total=%d queued=%d maps=%d elapsed_ms=%.1f",
        out_path,
        len(records),
        len(queue_entries),
        len(progress_by_id),
        elapsed_ms,
    )
    return summary


def update_queue_entry(
    *,
    item_id: str,
    status: str | None,
    mode: str | None,
    note: str | None,
    clear_mode: bool = False,
    clear_note: bool = False,
    updated: str | None = None,
    index_path: Path = DEFAULT_INDEX_PATH,
    queue_path: Path = DEFAULT_QUEUE_PATH,
) -> QueueEntry:
    _, items = parse_index(index_path)
    items_by_id = {item.id: item for item in items}
    if item_id not in items_by_id:
        raise ValueError(
            f"Unknown catalog id {item_id!r}; run `render_shelf.py query --search <keyword>` to inspect valid ids"
        )
    if note is not None and ("|" in note or "\n" in note or "\r" in note):
        raise ValueError("Note must be a single line without '|' characters")

    entries = parse_queue(queue_path, items_by_id)
    existing = entries.get(item_id)
    final_status = status if status is not None else (existing.status if existing else None)
    if final_status is None:
        raise ValueError(
            f"--status is required when adding a new entry {item_id!r}; allowed: {', '.join(VALID_STATUSES)}"
        )
    if final_status not in VALID_STATUSES:
        raise ValueError(f"Invalid status {final_status!r}; allowed: {', '.join(VALID_STATUSES)}")

    final_mode = "" if clear_mode else (mode if mode is not None else (existing.mode if existing else ""))
    if final_mode and final_mode not in VALID_MODES:
        raise ValueError(f"Invalid mode {final_mode!r}; allowed: {', '.join(VALID_MODES)}")

    final_note = "" if clear_note else (note if note is not None else (existing.note if existing else ""))
    final_updated = updated or date.today().isoformat()
    if not re.match(r"^\d{4}-\d{2}-\d{2}$", final_updated):
        raise ValueError(f"Invalid --updated date {final_updated!r}; expected YYYY-MM-DD")

    entry = QueueEntry(
        id=item_id,
        status=final_status,
        mode=final_mode,
        note=final_note.strip(),
        updated=final_updated,
    )
    entries[item_id] = entry
    write_queue(queue_path, entries, items_by_id)
    return entry


def _parse_map_chapters(map_path: Path) -> tuple[str | None, str | None, list[dict]]:
    catalog_id: str | None = None
    heading_title: str | None = None
    chapters: list[dict] = []
    in_triage = False

    for raw_line in map_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if heading_title is None and line.startswith("# "):
            title_match = MAP_TITLE_RE.match(line)
            if title_match:
                heading_title = title_match.group(1).strip()
            continue
        if catalog_id is None:
            cid_match = CATALOG_ID_RE.match(line)
            if cid_match:
                candidate = cid_match.group(1).strip()
                if candidate and not candidate.startswith("<"):
                    catalog_id = candidate
                continue
        if line.startswith("## Chapter Triage"):
            in_triage = True
            continue
        if in_triage and line.startswith("## "):
            in_triage = False
            continue
        if not in_triage or not line.startswith("|"):
            continue
        if line.startswith("| # |") or SEPARATOR_ROW_RE.match(line):
            continue
        cells = [cell.strip() for cell in line.strip("|").split("|")]
        if len(cells) < 8:
            continue
        status_cell = cells[7].lower()
        if status_cell not in {"todo", "done", "skipped"}:
            continue
        tier_norm = re.sub(r"[*`]", "", cells[6]).strip()
        tier = "A" if (tier_norm == "A" or re.match(r"^A(?:\s|[—–-]|$)", tier_norm)) else (tier_norm[:1] or "?")
        chapters.append(
            {
                "num": cells[0],
                "title": cells[1],
                "file": cells[2].strip("`"),
                "share": cells[3],
                "tier": tier,
                "status": status_cell,
            }
        )

    return catalog_id, heading_title, chapters


def _extract_last_carry_forward(memo_path: Path) -> tuple[str | None, str | None]:
    if not memo_path.is_file():
        return None, None
    last_section: str | None = None
    last_carry_section: str | None = None
    last_carry_text: str | None = None
    lines = memo_path.read_text(encoding="utf-8").splitlines()
    i = 0
    while i < len(lines):
        stripped = lines[i].strip()
        if stripped.startswith("## "):
            last_section = stripped[3:].strip()
            i += 1
            continue
        if stripped in ("### 带去下一章的问题", "### 带去下一章的未决问题"):
            i += 1
            while i < len(lines) and not lines[i].strip():
                i += 1
            parts = []
            while i < len(lines):
                nxt_s = lines[i].strip()
                if nxt_s.startswith("## ") or nxt_s.startswith("### ") or nxt_s == "---":
                    break
                if nxt_s:
                    parts.append(nxt_s[2:].strip() if nxt_s.startswith("- ") else nxt_s)
                i += 1
            if parts:
                last_carry_section = last_section
                last_carry_text = " ".join(parts)
            continue
        m = re.match(r"^-\s+\*\*带去下一章的未决问题\*\*[：:]?\s*(.*)$", stripped)
        if m:
            parts = [m.group(1).strip()] if m.group(1).strip() else []
            i += 1
            while i < len(lines):
                nxt = lines[i]
                nxt_s = nxt.strip()
                if not nxt_s or nxt_s.startswith("## ") or nxt_s == "---" or re.match(r"^-\s+\*\*", nxt_s):
                    break
                if nxt_s.startswith("- "):
                    parts.append(nxt_s[2:].strip())
                else:
                    parts.append(nxt_s)
                i += 1
            if parts:
                last_carry_section = last_section
                last_carry_text = " ".join(parts)
            continue
        i += 1
    if last_carry_section != last_section:
        return last_section, None
    return last_section, last_carry_text


def get_book_status(
    slug: str,
    *,
    reading_dir: Path = DEFAULT_READING_DIR,
    local_reading_dir: Path = DEFAULT_LOCAL_READING_DIR,
) -> dict:
    book_dir = reading_dir / slug
    map_path = book_dir / "map.md"
    if not map_path.is_file():
        raise ValueError(f"missing reading map for slug={slug!r}: {map_path}")

    catalog_id, heading_title, chapters = _parse_map_chapters(map_path)
    total = len(chapters)
    done = sum(1 for c in chapters if c["status"] == "done")
    skipped = sum(1 for c in chapters if c["status"] == "skipped")
    a_chapters = [c for c in chapters if c["tier"] == "A"]
    a_done = sum(1 for c in a_chapters if c["status"] == "done")
    todo_a = [c for c in a_chapters if c["status"] == "todo"]

    next_chapter: dict | None = None
    if todo_a:
        nxt = todo_a[0]
        chapter_path = local_reading_dir / slug / "chapters" / nxt["file"]
        line_count = (
            len(chapter_path.read_text(encoding="utf-8").splitlines())
            if chapter_path.is_file()
            else None
        )
        next_chapter = {
            "num": nxt["num"],
            "title": nxt["title"],
            "share": nxt["share"],
            "path": str(chapter_path),
            "exists": chapter_path.is_file(),
            "lines": line_count,
        }

    memo_path = book_dir / "memo.md"
    last_memo_section, carry_forward = _extract_last_carry_forward(memo_path)
    logger.info("book status slug=%s done=%d/%d a_done=%d/%d", slug, done, total, a_done, len(a_chapters))
    return {
        "slug": slug,
        "title": heading_title or slug,
        "catalog_id": catalog_id,
        "done": done,
        "skipped": skipped,
        "total": total,
        "a_done": a_done,
        "a_total": len(a_chapters),
        "remaining_a": len(todo_a),
        "next_a": next_chapter,
        "last_memo_section": last_memo_section,
        "carry_forward": carry_forward,
        "map_path": str(map_path),
        "memo_path": str(memo_path) if memo_path.is_file() else None,
    }


def format_book_status(status: dict) -> str:
    cid = f" ({status['catalog_id']})" if status["catalog_id"] else ""
    lines = [
        f"Book: {status['title']}{cid} [{status['slug']}]",
        f"Progress: {status['done']}/{status['total']} done (A-tier: {status['a_done']}/{status['a_total']}, skipped: {status['skipped']})",
    ]
    nxt = status["next_a"]
    if nxt:
        if nxt["exists"]:
            lines.append(f"Next A: #{nxt['num']} {nxt['title']} ({nxt['share']}) -> {nxt['path']} ({nxt['lines']} lines)")
        else:
            lines.append(f"Next A: #{nxt['num']} {nxt['title']} ({nxt['share']}) -> {nxt['path']} [MISSING]")
    else:
        lines.append("Next A: none (all A-tier chapters complete)")
    if status["last_memo_section"]:
        lines.append(f"Last memo: {status['last_memo_section']}")
    lines.append(f"Carry-forward: {status['carry_forward'] or 'none'}")
    lines.append(f"Files: map={status['map_path']} | memo={status['memo_path'] or 'missing'}")
    return "\n".join(lines)


def remove_queue_entry(
    *,
    item_id: str,
    index_path: Path = DEFAULT_INDEX_PATH,
    queue_path: Path = DEFAULT_QUEUE_PATH,
) -> None:
    _, items = parse_index(index_path)
    items_by_id = {item.id: item for item in items}
    entries = parse_queue(queue_path, items_by_id)
    if item_id not in entries:
        raise ValueError(f"Catalog id {item_id!r} is not in {queue_path}")
    del entries[item_id]
    write_queue(queue_path, entries, items_by_id)


def _add_common_paths(subparser: argparse.ArgumentParser) -> None:
    subparser.add_argument("--index", default=str(DEFAULT_INDEX_PATH), help="Master classified index markdown path")
    subparser.add_argument("--queue", default=str(DEFAULT_QUEUE_PATH), help="Personal reading queue markdown path")
    subparser.add_argument("--reading-dir", default=str(DEFAULT_READING_DIR), help="Directory containing <slug>/map.md")


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Parse classified-master-reading-index.md, manage reading/queue.md, and render local/reading/shelf.html."
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    p_render = subparsers.add_parser("render", help="Generate self-contained interactive shelf HTML")
    _add_common_paths(p_render)
    p_render.add_argument("--out", default=str(DEFAULT_OUT_PATH), help="Output HTML path (default: local/reading/shelf.html)")

    p_query = subparsers.add_parser("query", help="Filter and inspect catalog items from CLI")
    _add_common_paths(p_query)
    p_query.add_argument("--theme", help="Theme number (1-8) or substring")
    p_query.add_argument("--layer", choices=VALID_LAYERS, help="Technical abstraction layer")
    p_query.add_argument("--medium", choices=VALID_MEDIUMS, help="Material medium")
    p_query.add_argument("--era", choices=VALID_ERAS, help="Reference year era bucket")
    p_query.add_argument("--status", choices=VALID_EFFECTIVE_STATUSES, help="Effective reading status")
    p_query.add_argument("--mode", choices=VALID_MODES, help="Planned reading mode")
    p_query.add_argument("--uncertain-year", action="store_true", help="Only items with uncertain/unverified year notes")
    p_query.add_argument("--search", help="Space-separated keywords matched against id/title/topic/source/note")
    p_query.add_argument("--limit", type=int, default=0, help="Max rows to print (0 = unlimited)")
    p_query.add_argument("--json", action="store_true", help="Output JSON array instead of text lines")

    p_set = subparsers.add_parser("set", help="Add or update a catalog item in reading/queue.md")
    _add_common_paths(p_set)
    p_set.add_argument("id", help="Exact catalog id from master index (e.g. '#28', 'N6', 'C5a/b')")
    p_set.add_argument("--status", choices=VALID_STATUSES, help="Personal reading status")
    p_set.add_argument("--mode", choices=VALID_MODES, help="Target reading mode")
    p_set.add_argument("--note", help="Single-line note without '|'")
    p_set.add_argument("--clear-mode", action="store_true", help="Clear existing reading mode")
    p_set.add_argument("--clear-note", action="store_true", help="Clear existing note")
    p_set.add_argument("--updated", help="Override update date (YYYY-MM-DD)")

    p_remove = subparsers.add_parser("remove", help="Remove a catalog item from reading/queue.md")
    _add_common_paths(p_remove)
    p_remove.add_argument("id", help="Catalog id to remove from reading/queue.md")

    p_status = subparsers.add_parser("status", help="Show compact reading status and next A-tier chapter for a book slug")
    p_status.add_argument("slug", help="Book slug under reading/<slug>/map.md")
    p_status.add_argument("--reading-dir", default=str(DEFAULT_READING_DIR), help="Directory containing <slug>/map.md")
    p_status.add_argument("--local-reading-dir", default=str(DEFAULT_LOCAL_READING_DIR), help="Directory containing <slug>/chapters/")
    p_status.add_argument("--json", action="store_true", help="Output JSON object instead of text summary")

    return parser


def main(argv: list[str] | None = None) -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    parser = _build_parser()
    args = parser.parse_args(argv)

    try:
        if args.command == "render":
            summary = render_shelf_html(
                index_path=Path(args.index),
                queue_path=Path(args.queue),
                reading_dir=Path(args.reading_dir),
                out_path=Path(args.out),
            )
            print(json.dumps(summary, ensure_ascii=False, indent=2))
            return 0

        if args.command == "query":
            _, items = parse_index(Path(args.index))
            items_by_id = {item.id: item for item in items}
            queue_entries = parse_queue(Path(args.queue), items_by_id)
            progress_by_id = scan_reading_maps(Path(args.reading_dir), items_by_id)
            records = build_shelf_records(items, queue_entries, progress_by_id)
            matched = filter_records(
                records,
                theme=args.theme,
                layer=args.layer,
                medium=args.medium,
                era=args.era,
                status=args.status,
                mode=args.mode,
                uncertain_year=args.uncertain_year,
                search=args.search,
            )
            if args.limit > 0:
                matched = matched[: args.limit]
            if args.json:
                print(json.dumps(matched, ensure_ascii=False, indent=2))
            else:
                for r in matched:
                    extra = f" [{r['status']}{('·' + r['mode']) if r['mode'] else ''}]" if r["status"] != "未标记" else ""
                    print(f"{r['id']}\t{r['theme_number']}.{r['theme_name']}\t{r['layer']}\t{r['medium']}\t{r['year_text']}{extra}\t{r['title']}")
            return 0

        if args.command == "set":
            entry = update_queue_entry(
                item_id=args.id,
                status=args.status,
                mode=args.mode,
                note=args.note,
                clear_mode=args.clear_mode,
                clear_note=args.clear_note,
                updated=args.updated,
                index_path=Path(args.index),
                queue_path=Path(args.queue),
            )
            print(json.dumps(asdict(entry), ensure_ascii=False, indent=2))
            return 0

        if args.command == "remove":
            remove_queue_entry(
                item_id=args.id,
                index_path=Path(args.index),
                queue_path=Path(args.queue),
            )
            print(json.dumps({"removed": args.id, "queue": args.queue}, ensure_ascii=False))
            return 0

        if args.command == "status":
            status = get_book_status(
                args.slug,
                reading_dir=Path(args.reading_dir),
                local_reading_dir=Path(args.local_reading_dir),
            )
            if args.json:
                print(json.dumps(status, ensure_ascii=False, indent=2))
            else:
                print(format_book_status(status))
            return 0

    except (OSError, ValueError, RuntimeError) as err:
        logger.error("command failed cmd=%s err=%s", args.command, err)
        return 2

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
