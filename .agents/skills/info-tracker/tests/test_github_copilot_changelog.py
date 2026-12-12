import http.server
import json
import sys
import tempfile
import threading
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent.parent / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import github_copilot_changelog as mod  # type: ignore[import-not-found]


def _listing_html(entries: list[tuple[str, str, str]], next_path: str | None = None) -> str:
    items = []
    for date_str, slug, labels in entries:
        items.append(
            f'<li data-entry data-labels="{labels}">'
            f'<time datetime="{date_str}T00:00:00Z">{date_str}</time>'
            f'<a href="/changelog/{slug}/">{slug}</a>'
            f"</li>"
        )
    next_link = f'<a rel="next" href="{next_path}">Next</a>' if next_path else ""
    return f"<html><body><ul>{''.join(items)}</ul>{next_link}</body></html>"


def _article_html(base_url: str, slug: str, title: str, pub: str, mod_at: str, body: str) -> str:
    canonical = f"{base_url}/changelog/{slug}/"
    ld = json.dumps(
        {
            "@graph": [
                {
                    "@type": "BlogPosting",
                    "headline": title,
                    "datePublished": pub,
                    "dateModified": mod_at,
                }
            ]
        }
    )
    return (
        "<html><head>"
        f'<link rel="canonical" href="{canonical}">'
        f'<script type="application/ld+json">{ld}</script>'
        "</head><body>"
        f'<div class="markdown-body--changelog"><p>{body}</p></div>'
        "</body></html>"
    )


class _FixtureServer:
    def __init__(self, routes: dict[str, str]):
        self.routes = routes
        self.hits: list[str] = []
        self._lock = threading.Lock()
        server_ref = self

        class Handler(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                with server_ref._lock:
                    server_ref.hits.append(self.path)
                body = server_ref.routes.get(self.path)
                if body is None:
                    self.send_response(404)
                    self.end_headers()
                    return
                raw = body.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)

            def log_message(self, format, *args):
                del format, args

        self._httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.base_url = f"http://127.0.0.1:{self._httpd.server_address[1]}"
        self._thread = threading.Thread(target=self._httpd.serve_forever, daemon=True)

    def __enter__(self):
        self._thread.start()
        return self

    def __exit__(self, exc_type, exc, tb):
        del exc_type, exc, tb
        self._httpd.shutdown()
        self._httpd.server_close()
        self._thread.join(timeout=5)


class TestGithubCopilotChangelog(unittest.TestCase):
    def test_skips_old_articles_rechecks_recent_and_adds_new(self):
        now = datetime.now(timezone.utc).replace(microsecond=0)
        old_dt = (now - timedelta(days=40)).isoformat().replace("+00:00", "Z")
        recent_dt = (now - timedelta(days=3)).isoformat().replace("+00:00", "Z")
        recent_mod = (now - timedelta(days=1)).isoformat().replace("+00:00", "Z")
        new_dt = (now - timedelta(hours=2)).isoformat().replace("+00:00", "Z")
        cutoff_dt = (now - timedelta(days=60)).isoformat().replace("+00:00", "Z")

        routes: dict[str, str] = {}
        with _FixtureServer(routes) as srv:
            routes["/changelog/"] = _listing_html(
                [
                    (new_dt[:10], "new-post", "copilot"),
                    (recent_dt[:10], "recent-post", "copilot"),
                    (old_dt[:10], "old-post", "copilot"),
                ]
            )
            routes["/changelog/old-post/"] = _article_html(
                srv.base_url, "old-post", "Old Post", old_dt, old_dt, "old body"
            )
            routes["/changelog/recent-post/"] = _article_html(
                srv.base_url, "recent-post", "Recent Post", recent_dt, recent_mod, "updated body"
            )
            routes["/changelog/new-post/"] = _article_html(
                srv.base_url, "new-post", "New Post", new_dt, new_dt, "fresh body"
            )

            with tempfile.TemporaryDirectory() as td:
                state_dir = Path(td)
                (state_dir / "state.json").write_text(
                    json.dumps(
                        {
                            "cutoff": cutoff_dt,
                            "articles": {
                                "/changelog/old-post": {
                                    "id": "/changelog/old-post",
                                    "title": "Old Post",
                                    "published_at": old_dt,
                                    "modified_at": old_dt,
                                    "url": f"{srv.base_url}/changelog/old-post/",
                                    "content": "<p>old body</p>",
                                },
                                "/changelog/recent-post": {
                                    "id": "/changelog/recent-post",
                                    "title": "Recent Post",
                                    "published_at": recent_dt,
                                    "modified_at": recent_dt,
                                    "url": f"{srv.base_url}/changelog/recent-post/",
                                    "content": "<p>original body</p>",
                                },
                            },
                        }
                    ),
                    encoding="utf-8",
                )

                res = mod.collect(
                    state_dir,
                    {
                        "url": f"{srv.base_url}/changelog/",
                        "label": "copilot",
                        "backfill_days": 28,
                        "recheck_days": 14,
                        "max_workers": 4,
                    },
                )

                self.assertEqual(res["status"], "ok")
                self.assertEqual(res["errors"], [])
                self.assertNotIn("/changelog/old-post/", srv.hits)
                self.assertIn("/changelog/recent-post/", srv.hits)
                self.assertIn("/changelog/new-post/", srv.hits)

                by_id = {c["id"]: c for c in res["changes"]}
                self.assertEqual(set(by_id.keys()), {"/changelog/recent-post", "/changelog/new-post"})
                self.assertEqual(by_id["/changelog/recent-post"]["change_type"], "modified")
                self.assertEqual(by_id["/changelog/new-post"]["change_type"], "added")

                saved = json.loads((state_dir / "state.json").read_text(encoding="utf-8"))
                self.assertIn("/changelog/old-post", saved["articles"])
                self.assertEqual(saved["articles"]["/changelog/recent-post"]["content"], "<p>updated body</p>")
                self.assertIn("/changelog/new-post", saved["articles"])

    def test_catches_up_new_articles_after_long_gap(self):
        now = datetime.now(timezone.utc).replace(microsecond=0)
        old_known = (now - timedelta(days=35)).isoformat().replace("+00:00", "Z")
        missed_new = (now - timedelta(days=25)).isoformat().replace("+00:00", "Z")
        cutoff_dt = (now - timedelta(days=60)).isoformat().replace("+00:00", "Z")

        routes: dict[str, str] = {}
        with _FixtureServer(routes) as srv:
            routes["/changelog/"] = _listing_html(
                [(now.strftime("%Y-%m-%d"), "non-copilot", "actions")],
                next_path="/changelog/page/2/",
            )
            routes["/changelog/page/2/"] = _listing_html(
                [
                    (missed_new[:10], "missed-post", "copilot"),
                    (old_known[:10], "old-known", "copilot"),
                ]
            )
            routes["/changelog/missed-post/"] = _article_html(
                srv.base_url, "missed-post", "Missed Post", missed_new, missed_new, "missed body"
            )

            with tempfile.TemporaryDirectory() as td:
                state_dir = Path(td)
                (state_dir / "state.json").write_text(
                    json.dumps(
                        {
                            "cutoff": cutoff_dt,
                            "articles": {
                                "/changelog/old-known": {
                                    "id": "/changelog/old-known",
                                    "title": "Old Known",
                                    "published_at": old_known,
                                    "modified_at": old_known,
                                    "url": f"{srv.base_url}/changelog/old-known/",
                                    "content": "<p>known</p>",
                                }
                            },
                        }
                    ),
                    encoding="utf-8",
                )

                res = mod.collect(
                    state_dir,
                    {
                        "url": f"{srv.base_url}/changelog/",
                        "label": "copilot",
                        "backfill_days": 28,
                        "recheck_days": 14,
                    },
                )

                self.assertEqual(res["status"], "ok")
                self.assertEqual([c["id"] for c in res["changes"]], ["/changelog/missed-post"])
                self.assertEqual(res["changes"][0]["change_type"], "added")
                self.assertIn("/changelog/page/2/", srv.hits)
                self.assertNotIn("/changelog/old-known/", srv.hits)


if __name__ == "__main__":
    unittest.main()
