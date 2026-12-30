"""Pull source configuration into the repository."""

from __future__ import annotations

from collections import Counter

from .manifest import ROOT, Entry, FilePair, iter_pull_files, load_entries
from .sync_plan import prepare_pull
from .transfer import delete_file, same_bytes, write_atomic


def run(entries: list[Entry] | None = None, dry_run: bool = False) -> int:
    entries = load_entries() if entries is None else entries
    counters: Counter[str] = Counter()
    protected = 0

    for entry in entries:
        for pair in iter_pull_files(entry):
            status, count = _process_file(entry, pair, dry_run)
            counters[status] += 1
            protected += count
            if status in {"updated", "would-update", "deleted", "would-delete"}:
                print(f"pull: {status}: {entry.name}: {pair.destination}")
            elif status == "missing":
                print(f"pull: missing: {entry.name}: {pair.source}")

    print(
        f"pull: updated={counters['updated']} "
        f"would_update={counters['would-update']} "
        f"deleted={counters['deleted']} would_delete={counters['would-delete']} "
        f"unchanged={counters['unchanged']} missing={counters['missing']} "
        f"protected_slots={protected}"
    )
    return 0


def _process_file(
    entry: Entry, pair: FilePair, dry_run: bool
) -> tuple[str, int]:
    source, destination = pair.source, pair.destination
    if not pair.source_present:
        if destination.is_file() and not destination.is_symlink():
            if dry_run:
                return "would-delete", 0
            delete_file(destination, entry.repo if entry.directory else ROOT)
            return "deleted", 0
        return "missing", 0
    output_bytes, protected_count = prepare_pull(entry, source)

    if same_bytes(destination, output_bytes):
        return "unchanged", protected_count
    if dry_run:
        return "would-update", protected_count
    write_atomic(destination, output_bytes)
    return "updated", protected_count
