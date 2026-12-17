import io
import json
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest import mock

SCRIPTS_DIR = Path(__file__).resolve().parent.parent / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import run as mod  # type: ignore[import-not-found]


def _write_sources(root: Path) -> None:
    (root / "sources.json").write_text(
        json.dumps(
            {
                "releases": [
                    {"owner": "can1357", "repo": "oh-my-pi"},
                    {"owner": "openai", "repo": "codex"},
                ],
                "github_copilot_pricing": [
                    {"name": "pricing.yml", "url": "https://example.com/pricing.yml"}
                ],
                "opencode_go_pricing": {"url": "https://example.com/go"},
                "github_copilot_changelog": {
                    "url": "https://example.com/changelog",
                    "label": "copilot",
                },
            }
        ),
        encoding="utf-8",
    )


class TestRunCli(unittest.TestCase):
    def test_default_runs_all_configured_sources(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _write_sources(root)
            seen = []

            def make_collector(name):
                def _collect(state_dir, cfg):
                    seen.append((name, state_dir.name, cfg))
                    return {"status": "ok", "changes": [], "errors": []}

                return _collect

            with (
                mock.patch.object(mod.release, "collect", side_effect=make_collector("releases")),
                mock.patch.object(
                    mod.copilot_pricing,
                    "collect",
                    side_effect=make_collector("github_copilot_pricing"),
                ),
                mock.patch.object(
                    mod.opencode_pricing,
                    "collect",
                    side_effect=make_collector("opencode_go_pricing"),
                ),
                mock.patch.object(
                    mod.github_copilot_changelog,
                    "collect",
                    side_effect=make_collector("github_copilot_changelog"),
                ),
                redirect_stdout(io.StringIO()) as out,
            ):
                rc = mod.main(root, [])

            self.assertEqual(rc, 0)
            payload = json.loads(out.getvalue())
            self.assertEqual(
                set(payload["sources"].keys()),
                {
                    "releases",
                    "github_copilot_pricing",
                    "opencode_go_pricing",
                    "github_copilot_changelog",
                },
            )
            self.assertEqual(len(seen), 4)

    def test_source_filter_runs_only_requested_sources(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _write_sources(root)
            calls = []

            def fake_changelog(state_dir, cfg):
                calls.append((state_dir.name, cfg))
                return {"status": "ok", "changes": [], "errors": []}

            with (
                mock.patch.object(mod.release, "collect") as m_rel,
                mock.patch.object(mod.copilot_pricing, "collect") as m_cp,
                mock.patch.object(mod.opencode_pricing, "collect") as m_og,
                mock.patch.object(
                    mod.github_copilot_changelog, "collect", side_effect=fake_changelog
                ),
                redirect_stdout(io.StringIO()) as out,
            ):
                rc = mod.main(root, ["--source", "github_copilot_changelog"])

            self.assertEqual(rc, 0)
            m_rel.assert_not_called()
            m_cp.assert_not_called()
            m_og.assert_not_called()
            self.assertEqual(len(calls), 1)
            payload = json.loads(out.getvalue())
            self.assertEqual(list(payload["sources"].keys()), ["github_copilot_changelog"])

    def test_repo_filter_defaults_to_releases_only_and_matches_short_or_full_name(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _write_sources(root)
            captured = []

            def fake_releases(_state_dir, cfg):
                del _state_dir
                captured.append(cfg)
                return {"status": "ok", "changes": [], "errors": []}

            with (
                mock.patch.object(mod.release, "collect", side_effect=fake_releases),
                mock.patch.object(mod.copilot_pricing, "collect") as m_cp,
                mock.patch.object(mod.opencode_pricing, "collect") as m_og,
                mock.patch.object(mod.github_copilot_changelog, "collect") as m_cl,
                redirect_stdout(io.StringIO()) as out,
            ):
                rc = mod.main(root, ["--repo", "oh-my-pi"])

            self.assertEqual(rc, 0)
            m_cp.assert_not_called()
            m_og.assert_not_called()
            m_cl.assert_not_called()
            self.assertEqual(captured, [[{"owner": "can1357", "repo": "oh-my-pi"}]])
            payload = json.loads(out.getvalue())
            self.assertEqual(list(payload["sources"].keys()), ["releases"])

            captured.clear()
            with (
                mock.patch.object(mod.release, "collect", side_effect=fake_releases),
                redirect_stdout(io.StringIO()),
            ):
                rc2 = mod.main(root, ["--repo", "openai/codex"])
            self.assertEqual(rc2, 0)
            self.assertEqual(captured, [[{"owner": "openai", "repo": "codex"}]])

    def test_invalid_filters_exit_2(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _write_sources(root)
            for bad_argv in (
                ["--source", "nonexistent"],
                ["--repo", "no-such-repo"],
                ["--source", "opencode_go_pricing", "--repo", "oh-my-pi"],
            ):
                with self.assertRaises(SystemExit) as cm:
                    mod.main(root, bad_argv)
                self.assertEqual(cm.exception.code, 2)


if __name__ == "__main__":
    unittest.main()
