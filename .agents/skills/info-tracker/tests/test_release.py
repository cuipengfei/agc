import json
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from unittest import mock

SCRIPTS_DIR = Path(__file__).resolve().parent.parent / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import release as mod  # type: ignore[import-not-found]


def _make_release(tag: str, published_at: str, body: str = "") -> dict:
    return {
        "tag_name": tag,
        "published_at": published_at,
        "html_url": f"https://github.com/org/repo/releases/tag/{tag}",
        "prerelease": False,
        "body": body,
    }


class TestReleaseCollector(unittest.TestCase):
    def test_early_stops_on_known_tag_and_captures_new_releases(self):
        pages = {
            1: [
                _make_release("v2.0.0", "2026-12-12T03:00:00Z", "new"),
                _make_release("v1.0.0", "2026-12-10T00:00:00Z", "old"),
            ]
            + [
                _make_release(f"v0.9.{i}", f"2026-12-09T00:{i:02d}:00Z")
                for i in range(28)
            ],
            2: [_make_release("v0.8.0", "2026-11-01T00:00:00Z")],
            3: [_make_release("v0.7.0", "2026-10-01T00:00:00Z")],
        }
        calls: list[str] = []

        def fake_run(cmd, **_kwargs):
            del _kwargs
            endpoint = cmd[2]
            calls.append(endpoint)
            page_num = int(endpoint.split("&page=")[1])
            return subprocess.CompletedProcess(
                cmd, 0, stdout=json.dumps(pages[page_num]), stderr=""
            )

        with tempfile.TemporaryDirectory() as td:
            state_dir = Path(td)
            (state_dir / "state.json").write_text(
                json.dumps(
                    {
                        "pairs": [],
                        "solo": [],
                        "repos": {
                            "demo": {
                                "owner": "org",
                                "repo": "demo",
                                "latest_tag": "v1.0.0",
                                "latest_published": "2026-12-10T00:00:00Z",
                                "notes_digest": "old",
                                "history": [],
                                "version_history": [
                                    {
                                        "tag": "v1.0.0",
                                        "published_at": "2026-12-10T00:00:00Z",
                                        "prerelease": False,
                                        "notes_digest": "old",
                                    }
                                ],
                            }
                        },
                    }
                ),
                encoding="utf-8",
            )

            with mock.patch.object(mod.subprocess, "run", side_effect=fake_run):
                res = mod.collect(state_dir, [{"owner": "org", "repo": "demo"}])

            self.assertEqual(res["status"], "ok")
            self.assertEqual(res["errors"], [])
            self.assertEqual(len(calls), 1)
            self.assertEqual([c["tag"] for c in res["changes"]], ["v2.0.0"])

            saved = json.loads((state_dir / "state.json").read_text(encoding="utf-8"))
            self.assertEqual(saved["repos"]["demo"]["latest_tag"], "v2.0.0")

    def test_paginates_page_2_when_page_1_has_only_unseen_releases(self):
        pages = {
            1: [
                _make_release(f"v3.0.{i}", f"2026-12-12T01:{i:02d}:00Z")
                for i in range(30, 0, -1)
            ],
            2: [
                _make_release("v3.0.0", "2026-12-11T12:00:00Z"),
                _make_release("v2.0.0", "2026-12-10T00:00:00Z"),
            ]
            + [
                _make_release(f"v1.0.{i}", f"2026-12-09T00:{i:02d}:00Z")
                for i in range(28)
            ],
            3: [_make_release("v0.1.0", "2026-10-01T00:00:00Z")],
        }
        calls: list[str] = []

        def fake_run(cmd, **_kwargs):
            del _kwargs
            endpoint = cmd[2]
            calls.append(endpoint)
            page_num = int(endpoint.split("&page=")[1])
            return subprocess.CompletedProcess(
                cmd, 0, stdout=json.dumps(pages[page_num]), stderr=""
            )

        with tempfile.TemporaryDirectory() as td:
            state_dir = Path(td)
            (state_dir / "state.json").write_text(
                json.dumps(
                    {
                        "pairs": [],
                        "solo": [],
                        "repos": {
                            "busy": {
                                "owner": "org",
                                "repo": "busy",
                                "latest_tag": "v2.0.0",
                                "latest_published": "2026-12-10T00:00:00Z",
                                "notes_digest": "",
                                "history": [],
                                "version_history": [
                                    {
                                        "tag": "v2.0.0",
                                        "published_at": "2026-12-10T00:00:00Z",
                                        "prerelease": False,
                                        "notes_digest": "",
                                    }
                                ],
                            }
                        },
                    }
                ),
                encoding="utf-8",
            )

            with mock.patch.object(mod.subprocess, "run", side_effect=fake_run):
                res = mod.collect(state_dir, [{"owner": "org", "repo": "busy"}])

            self.assertEqual(res["status"], "ok")
            self.assertEqual(len(calls), 2)
            self.assertEqual(len(res["changes"]), 31)
            self.assertIn("v3.0.0", [c["tag"] for c in res["changes"]])

    def test_fetches_multiple_repos_and_isolates_per_repo_errors(self):
        lock = threading.Lock()
        seen_repos: list[str] = []

        def fake_run(cmd, **_kwargs):
            del _kwargs
            endpoint = cmd[2]
            repo = endpoint.split("/releases")[0].replace("repos/", "")
            with lock:
                seen_repos.append(repo)
            if repo == "org/bad":
                raise subprocess.CalledProcessError(1, cmd, stderr="HTTP 500")
            return subprocess.CompletedProcess(
                cmd,
                0,
                stdout=json.dumps([_make_release("v2.0.0", "2026-12-12T00:00:00Z")]),
                stderr="",
            )

        with tempfile.TemporaryDirectory() as td:
            state_dir = Path(td)
            (state_dir / "state.json").write_text(
                json.dumps(
                    {
                        "pairs": [],
                        "solo": [],
                        "repos": {
                            "ok1": {
                                "owner": "org",
                                "repo": "ok1",
                                "latest_tag": "v1.0.0",
                                "latest_published": "2026-12-01T00:00:00Z",
                                "notes_digest": "",
                                "history": [],
                                "version_history": [
                                    {
                                        "tag": "v1.0.0",
                                        "published_at": "2026-12-01T00:00:00Z",
                                        "prerelease": False,
                                        "notes_digest": "",
                                    }
                                ],
                            },
                            "ok2": {
                                "owner": "org",
                                "repo": "ok2",
                                "latest_tag": "v1.0.0",
                                "latest_published": "2026-12-01T00:00:00Z",
                                "notes_digest": "",
                                "history": [],
                                "version_history": [
                                    {
                                        "tag": "v1.0.0",
                                        "published_at": "2026-12-01T00:00:00Z",
                                        "prerelease": False,
                                        "notes_digest": "",
                                    }
                                ],
                            },
                        },
                    }
                ),
                encoding="utf-8",
            )

            with mock.patch.object(mod.subprocess, "run", side_effect=fake_run):
                res = mod.collect(
                    state_dir,
                    [
                        {"owner": "org", "repo": "ok1"},
                        {"owner": "org", "repo": "bad"},
                        {"owner": "org", "repo": "ok2"},
                    ],
                )

            self.assertEqual(res["status"], "error")
            self.assertEqual(res["errors"], ["org/bad: HTTP 500"])
            self.assertEqual({c["repository"] for c in res["changes"]}, {"org/ok1", "org/ok2"})
            saved = json.loads((state_dir / "state.json").read_text(encoding="utf-8"))
            self.assertEqual(saved["repos"]["ok1"]["latest_tag"], "v2.0.0")
            self.assertEqual(saved["repos"]["ok2"]["latest_tag"], "v2.0.0")
            self.assertEqual(set(seen_repos), {"org/ok1", "org/bad", "org/ok2"})


if __name__ == "__main__":
    unittest.main()
