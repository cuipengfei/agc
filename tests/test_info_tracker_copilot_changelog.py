import copy
import html
import io
import importlib
import json
import sys
import tempfile
import unittest
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock


SCRIPTS_DIR = Path(__file__).resolve().parent.parent / ".agents" / "skills" / "info-tracker" / "scripts"
sys.path.insert(0, str(SCRIPTS_DIR))
changelog = importlib.import_module("github_copilot_changelog")

URL = "https://blog.github.com/changelog/"
CONFIG = {"url": URL, "label": "copilot", "backfill_days": 28}
CUTOFF = "2026-10-14T12:00:00Z"
NOW = datetime(2026, 11, 11, 12, tzinfo=timezone.utc)


def post(identifier, published, content="<p>body</p>", title="Copilot update", modified=None):
    key = f"/changelog/example-{identifier}"
    return {
        "id": key,
        "title": title,
        "published_at": published,
        "modified_at": modified or published,
        "url": f"https://blog.github.com{key}/",
        "content": content,
    }


def article_page(article):
    data = {"@graph": [
        {"@type": "Organization", "name": "GitHub"},
        {"@type": "BlogPosting", "headline": article["title"],
         "datePublished": article["published_at"], "dateModified": article["modified_at"]},
    ]}
    return (
        '<html><head><link rel="canonical" href="' + article["url"] + '">'
        '<script type="application/ld+json">' + json.dumps(data) + '</script></head>'
        '<body><main><div class="markdown-body markdown-body--changelog">'
        + article["content"] + '</div></main></body></html>'
    )


def archive(entries, next_url=None):
    rows = []
    for article, labels in entries:
        rows.append(
            f'<li data-entry data-labels="{html.escape(labels)}" hidden>'
            f'<time datetime="{article["published_at"][:10]}"></time>'
            f'<a href="{urllib.parse.urlsplit(article["url"]).path}">Update</a></li>'
        )
    navigation = f'<a rel="next" href="{next_url}">Next</a>' if next_url else ""
    return "<html><body><ul>" + "".join(rows) + "</ul>" + navigation + "</body></html>"


class FakeResponse:
    def __init__(self, body):
        self.body = body

    def read(self):
        return self.body

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


class CopilotChangelogTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.state_dir = Path(self.temporary.name)
        self.pages = {}
        self.requests = []
        patcher = mock.patch.object(urllib.request, "urlopen", side_effect=self.fetch)
        patcher.start()
        self.addCleanup(patcher.stop)
        clock = mock.patch.object(changelog, "datetime", wraps=datetime)
        clock.start().now.return_value = NOW
        self.addCleanup(clock.stop)

    def fetch(self, request, timeout):
        self.assertEqual(timeout, 30)
        url = request.full_url
        self.requests.append(url)
        if url not in self.pages:
            raise urllib.error.URLError(f"page failed: {url}")
        response = self.pages[url]
        if isinstance(response, Exception):
            raise response
        return FakeResponse(response.encode())

    def seed(self, articles, cutoff=CUTOFF):
        (self.state_dir / "state.json").write_text(
            json.dumps({"cutoff": cutoff, "articles": articles}), encoding="utf-8"
        )

    def serve(self, articles, next_url=None):
        self.pages[URL] = archive([(article, "copilot") for article in articles], next_url)
        self.pages.update({article["url"]: article_page(article) for article in articles})

    def test_first_run_backfills_28_days_and_saves_cutoff(self):
        now = NOW
        articles = [post(identifier, published.isoformat().replace("+00:00", "Z")) for identifier, published in (
            (2, now - timedelta(days=1)),
            (1, now - timedelta(days=28)),
            (3, now - timedelta(days=28, seconds=1)),
        )]
        articles[0]["title"] = "New &amp; improved"
        self.serve(articles)

        result = changelog.collect(self.state_dir, CONFIG)

        self.assertEqual(result["status"], "ok")
        self.assertEqual([item["id"] for item in result["changes"]], [articles[1]["id"], articles[0]["id"]])
        self.assertEqual([item["change_type"] for item in result["changes"]], ["added", "added"])
        self.assertEqual(result["changes"][1]["title"], "New & improved")
        state = json.loads((self.state_dir / "state.json").read_text(encoding="utf-8"))
        self.assertEqual(set(state["articles"]), {articles[0]["id"], articles[1]["id"]})
        self.assertEqual(state["cutoff"], CUTOFF)

    def test_pagination_and_duplicate_entries_produce_one_change_per_article(self):
        self.seed({})
        first = post(1, "2026-11-01T00:00:00Z")
        second = post(2, "2026-11-02T00:00:00Z")
        third = post(3, "2026-11-03T00:00:00Z")
        old = post(4, "2026-10-01T00:00:00Z")
        next_url = URL + "2026/?page=2"
        self.serve([second, first], next_url)
        self.pages[next_url] = archive([(first, "copilot"), (third, "copilot"), (old, "actions")])
        self.pages[third["url"]] = article_page(third)

        result = changelog.collect(self.state_dir, CONFIG)

        self.assertEqual(result["status"], "ok")
        self.assertEqual([item["id"] for item in result["changes"]], [first["id"], second["id"], third["id"]])
        self.assertEqual(self.requests.count(first["url"]), 1)
        self.assertEqual(changelog.collect(self.state_dir, CONFIG)["changes"], [])

    def test_year_boundary_fetches_the_previous_archive(self):
        self.seed({}, cutoff="2025-12-20T12:00:00Z")
        current = post(2, "2026-01-02T00:00:00Z")
        older = post(1, "2025-12-31T00:00:00Z")
        excluded = post(3, "2025-12-01T00:00:00Z")
        previous_year = URL + "2025/"
        self.serve([current], previous_year)
        self.pages[previous_year] = archive([(older, "copilot"), (excluded, "copilot")])
        self.pages[older["url"]] = article_page(older)

        result = changelog.collect(self.state_dir, CONFIG)

        self.assertEqual(result["status"], "ok")
        self.assertEqual([item["id"] for item in result["changes"]], [older["id"], current["id"]])
        self.assertNotIn(excluded["url"], self.requests)

    def test_label_filter_uses_exact_words_and_includes_hidden_entries(self):
        self.seed({})
        selected = post(1, "2026-11-01T00:00:00Z")
        unrelated = post(2, "2026-11-02T00:00:00Z")
        similar = post(3, "2026-11-03T00:00:00Z")
        self.pages[URL] = archive([
            (selected, "copilot copilot-business"),
            (unrelated, "actions"),
            (similar, "copilot-extension"),
        ])
        self.pages[selected["url"]] = article_page(selected)

        result = changelog.collect(self.state_dir, CONFIG)

        self.assertEqual(result["status"], "ok")
        self.assertEqual([item["id"] for item in result["changes"]], [selected["id"]])
        self.assertNotIn(unrelated["url"], self.requests)
        self.assertNotIn(similar["url"], self.requests)

    def test_listing_day_before_utc_cutoff_still_fetches_article(self):
        self.seed({})
        article = post(1, "2026-10-14T12:00:00Z")
        self.serve([article])
        self.pages[URL] = self.pages[URL].replace('datetime="2026-10-14"', 'datetime="2026-10-13"')

        result = changelog.collect(self.state_dir, CONFIG)

        self.assertEqual(result["status"], "ok")
        self.assertEqual([item["id"] for item in result["changes"]], [article["id"]])

    def test_legacy_ids_and_redirected_domain_migrate_without_duplicate_changes(self):
        article = post(1, "2026-11-01T00:00:00Z")
        legacy = {**article, "id": 100065, "url": "https://github.blog/changelog/example-1"}
        self.seed({"100065": legacy})
        self.serve([article])

        result = changelog.collect(self.state_dir, CONFIG)

        self.assertEqual(result, {"status": "ok", "changes": [], "errors": []})
        state = json.loads((self.state_dir / "state.json").read_text(encoding="utf-8"))
        self.assertEqual(state, {"cutoff": CUTOFF, "articles": {article["id"]: article}})

    def test_full_content_changes_are_detected_without_modified_timestamp_changes(self):
        original = post(1, "2026-11-05T00:00:00Z", content='<p><a href="/old">Open</a></p>')
        self.seed({original["id"]: original})
        current = {**original, "content": '<p><a href="/new">Open</a></p>'}
        recent = post(2, "2026-11-01T00:00:00Z")
        self.serve([recent])
        self.pages[current["url"]] = article_page(current)

        result = changelog.collect(self.state_dir, CONFIG)

        modified = [item for item in result["changes"] if item["change_type"] == "modified"]
        self.assertEqual(modified, [{"change_type": "modified", **current}])
        self.assertEqual(changelog.collect(self.state_dir, CONFIG)["changes"], [])

    def test_fetch_and_response_errors_preserve_complete_state(self):
        original = post(1, "2026-11-01T00:00:00Z")
        self.seed({original["id"]: original})
        original_bytes = (self.state_dir / "state.json").read_bytes()
        cases = ("archive-network", "article-404", "missing-schema", "missing-body", "invalid-json", "invalid-date", "pagination-cycle")
        for case in cases:
            with self.subTest(case=case):
                self.serve([original])
                if case == "archive-network":
                    next_url = URL + "2025/"
                    self.pages[URL] = archive([(original, "copilot")], next_url)
                elif case == "article-404":
                    self.pages[original["url"]] = urllib.error.HTTPError(original["url"], 404, "Not Found", None, None)
                elif case == "missing-schema":
                    self.pages[original["url"]] = '<div class="markdown-body--changelog">body</div>'
                elif case == "missing-body":
                    self.pages[original["url"]] = article_page(original).replace("markdown-body--changelog", "other")
                elif case == "invalid-json":
                    self.pages[original["url"]] = article_page(original).replace('"@graph"', 'invalid-json')
                elif case == "invalid-date":
                    self.pages[original["url"]] = article_page(original).replace(original["published_at"], "invalid-date")
                else:
                    self.pages[URL] = archive([(original, "copilot")], URL)

                result = changelog.collect(self.state_dir, CONFIG)

                self.assertEqual(result["status"], "error")
                self.assertEqual(result["changes"], [])
                self.assertIn("GitHub Copilot changelog", result["errors"][0])
                self.assertEqual((self.state_dir / "state.json").read_bytes(), original_bytes)

    def test_articles_outside_the_recheck_window_are_not_refetched(self):
        old = post(1, "2026-09-01T00:00:00Z")
        recent = post(2, "2026-11-01T00:00:00Z")
        self.seed({old["id"]: old})
        self.serve([recent])
        self.pages[old["url"]] = article_page({**old, "content": "<p>edited</p>"})

        result = changelog.collect(self.state_dir, CONFIG)

        self.assertEqual([item["id"] for item in result["changes"]], [recent["id"]])
        self.assertNotIn(old["url"], self.requests)

    def test_empty_archive_is_an_error_and_creates_no_state(self):
        self.pages[URL] = "<html><body>unavailable</body></html>"

        result = changelog.collect(self.state_dir, CONFIG)

        self.assertEqual(result["status"], "error")
        self.assertEqual(result["changes"], [])
        self.assertIn("GitHub Copilot changelog", result["errors"][0])
        self.assertFalse((self.state_dir / "state.json").exists())

    def test_write_failure_preserves_state_and_reports_changes_on_retry(self):
        self.seed({})
        article = post(1, "2026-11-01T00:00:00Z")
        self.serve([article])
        state_path = self.state_dir / "state.json"
        original_bytes = state_path.read_bytes()
        with mock.patch.object(Path, "replace", side_effect=OSError("replace failed")):
            failed = changelog.collect(self.state_dir, CONFIG)

        self.assertEqual(failed["status"], "error")
        self.assertEqual(failed["changes"], [])
        self.assertEqual(state_path.read_bytes(), original_bytes)
        self.assertIn("GitHub Copilot changelog", failed["errors"][0])
        self.assertEqual(changelog.collect(self.state_dir, CONFIG)["changes"], [{"change_type": "added", **article}])

    def test_runner_includes_configured_changelog_and_propagates_failure(self):
        import run

        article = post(1, "2026-11-01T00:00:00Z")
        self.serve([article])
        (self.state_dir / "sources.json").write_text(json.dumps({
            "releases": [],
            "github_copilot_pricing": [],
            "opencode_go_pricing": {},
            "github_copilot_changelog": CONFIG,
        }), encoding="utf-8")
        unchanged = {"status": "ok", "changes": [], "errors": []}
        with (
            mock.patch.object(run.release, "collect", return_value=copy.deepcopy(unchanged)),
            mock.patch.object(run.copilot_pricing, "collect", return_value=copy.deepcopy(unchanged)),
            mock.patch.object(run.opencode_pricing, "collect", return_value=copy.deepcopy(unchanged)),
        ):
            with mock.patch("sys.stdout", new_callable=io.StringIO) as output:
                code = run.main(self.state_dir)
            payload = json.loads(output.getvalue())
            self.assertEqual(code, 0)
            self.assertEqual(set(payload["sources"]), {
                "releases", "github_copilot_pricing", "opencode_go_pricing", "github_copilot_changelog"
            })
            self.assertEqual(payload["sources"]["github_copilot_changelog"]["changes"], [{"change_type": "added", **article}])
            self.assertEqual(json.loads(Path(payload["result_path"]).read_text(encoding="utf-8")), payload)
            self.pages[URL] = urllib.error.URLError("archive failed")
            with mock.patch("sys.stdout", new_callable=io.StringIO) as output:
                code = run.main(self.state_dir)
            failed = json.loads(output.getvalue())["sources"]["github_copilot_changelog"]
            self.assertEqual(code, 1)
            self.assertEqual(failed["changes"], [])
            self.assertIn("GitHub Copilot changelog", failed["errors"][0])


if __name__ == "__main__":
    unittest.main()
