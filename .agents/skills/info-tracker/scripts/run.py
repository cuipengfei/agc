import argparse
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

import copilot_pricing
import github_copilot_changelog
import opencode_pricing
import release


SKILL_ROOT = Path(__file__).resolve().parent.parent


def main(root: Path = SKILL_ROOT, argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", action="append")
    parser.add_argument("--repo", action="append")
    args = parser.parse_args(argv if argv is not None else [])

    root = root.resolve()
    config = json.loads((root / "sources.json").read_text(encoding="utf-8"))
    registered_jobs = (
        ("releases", "release-tracker", release.collect),
        (
            "github_copilot_pricing",
            "github-copilot-pricing-monitor",
            copilot_pricing.collect,
        ),
        (
            "opencode_go_pricing",
            "opencode-go-pricing-monitor",
            opencode_pricing.collect,
        ),
        (
            "github_copilot_changelog",
            "github-copilot-changelog",
            github_copilot_changelog.collect,
        ),
    )
    available_sources = {name for name, _, _ in registered_jobs if name in config}
    unknown_sources = set(args.source or ()) - available_sources
    if unknown_sources:
        parser.error(f"unknown source: {', '.join(sorted(unknown_sources))}")
    if args.repo and args.source and "releases" not in args.source:
        parser.error("--repo requires the releases source")
    if args.repo:
        releases = config.get("releases", [])

        def repo_names(item):
            repo = item["repo"]
            names = {repo, repo.rsplit("/", 1)[-1]}
            if item.get("owner"):
                names.add(f"{item['owner']}/{repo}")
            return names

        known_repos = set().union(*(repo_names(item) for item in releases))
        unknown_repos = set(args.repo) - known_repos
        if unknown_repos:
            parser.error(f"unknown repo: {', '.join(sorted(unknown_repos))}")
        config["releases"] = [item for item in releases if repo_names(item) & set(args.repo)]
    selected_sources = set(args.source) if args.source else ({"releases"} if args.repo else None)
    run_at = datetime.now(timezone.utc)
    result_path = root / "state" / "runs" / f"{run_at:%Y%m%dT%H%M%S.%fZ}.json"
    jobs = [
        (name, root / "state" / state_name, collector, config[name])
        for name, state_name, collector in registered_jobs
        if name in config and (selected_sources is None or name in selected_sources)
    ]
    if len(jobs) <= 1:
        results = [(name, collector(state_path, config)) for name, state_path, collector, config in jobs]
        sources = dict(results)
    else:
        with ThreadPoolExecutor(max_workers=len(jobs)) as executor:
            results = executor.map(lambda job: (job[0], job[2](job[1], job[3])), jobs)
            sources = dict(results)

    payload = {
        "run_at": run_at.isoformat(),
        "result_path": str(result_path),
        "sources": sources,
    }
    output = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    print(output, end="")
    result_path.parent.mkdir(parents=True, exist_ok=True)
    result_path.write_text(output, encoding="utf-8")
    return 1 if any(source["errors"] for source in sources.values()) else 0


if __name__ == "__main__":
    raise SystemExit(main(argv=sys.argv[1:]))
