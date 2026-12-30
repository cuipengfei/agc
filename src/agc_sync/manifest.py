"""Manifest loading and source/repository path mapping."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable


ROOT = Path(__file__).resolve().parents[2]
MANIFEST_PATH = ROOT / "manifest.json"

IGNORED_NAMES = {
    ".git",
    "__pycache__",
    "node_modules",
    "cache",
    "caches",
    "logs",
    "log",
    "run",
    "sessions",
    "terminal-sessions",
    "profiles",
    "puppeteer",
}
IGNORED_SUFFIXES = (".bak", ".backup", ".db", ".sqlite", ".db-shm", ".db-wal")


@dataclass(frozen=True)
class Entry:
    name: str
    source: Path
    repo: Path
    protected: bool
    directory: bool
    excluded: frozenset[str]
    included: tuple[str, ...] = ()


@dataclass(frozen=True)
class FilePair:
    source: Path
    destination: Path
    source_present: bool


def load_entries() -> list[Entry]:
    data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    if data.get("version") != 1:
        raise RuntimeError("不支持的 manifest 版本")

    entries: list[Entry] = []
    for raw in data["entries"]:
        entries.append(
            Entry(
                name=raw["name"],
                source=Path(os.path.expanduser(raw["source"])),
                repo=ROOT / raw["repo"],
                protected=bool(raw.get("protected", False)),
                directory=bool(raw.get("directory", False)),
                excluded=frozenset(raw.get("exclude", [])),
                included=tuple(raw.get("include", [])),
            )
        )
    return entries


def is_ignored(path: Path) -> bool:
    return any(part in IGNORED_NAMES for part in path.parts) or path.name.endswith(
        IGNORED_SUFFIXES
    )


def _relative_files(entry: Entry, root: Path) -> set[Path]:
    if root.is_symlink() or not root.is_dir():
        return set()
    if entry.included:
        # Glob patterns drive the walk directly so a shallow pattern like
        # */uv-receipt.toml never descends into tool venvs.
        paths = (path for pattern in entry.included for path in root.glob(pattern))
    else:
        paths = []
        for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
            directory = Path(dirpath)
            dirnames[:] = [
                name for name in dirnames
                if name not in IGNORED_NAMES and not (directory / name).is_symlink()
            ]
            paths.extend(directory / name for name in filenames)
    relatives: set[Path] = set()
    for path in paths:
        relative = path.relative_to(root)
        if (
            is_ignored(relative)
            or relative.as_posix() in entry.excluded
            or not path.is_file()
            or any((root / part).is_symlink() for part in (relative, *relative.parents))
        ):
            continue
        relatives.add(relative)
    return relatives


def iter_pull_files(entry: Entry) -> Iterable[FilePair]:
    if not entry.directory:
        yield FilePair(
            entry.source,
            entry.repo,
            entry.source.is_file() and not entry.source.is_symlink(),
        )
        return
    sources = _relative_files(entry, entry.source)
    relatives = sources | _relative_files(entry, entry.repo)
    if not relatives and (entry.source.is_symlink() or not entry.source.is_dir()):
        yield FilePair(entry.source, entry.repo, False)
        return
    for relative in sorted(relatives, key=lambda path: path.as_posix()):
        yield FilePair(
            entry.source / relative, entry.repo / relative, relative in sources
        )
