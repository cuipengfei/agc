import html
import http.client
import json
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path

from bs4 import BeautifulSoup

from release import _write_json


SOURCE = "GitHub Copilot changelog"
DEFAULT_RECHECK_DAYS = 14
DEFAULT_MAX_WORKERS = 8


def _timestamp(value: str) -> datetime:
    return datetime.fromisoformat(value.removesuffix("Z")).replace(tzinfo=timezone.utc)


def _article_id(url: str) -> str:
    return urllib.parse.urlsplit(url).path.rstrip("/")


def _get_page(url: str) -> BeautifulSoup:
    request = urllib.request.Request(url, headers={"User-Agent": "info-tracker/1.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return BeautifulSoup(response.read(), "html.parser")


def _article(page: BeautifulSoup) -> dict:
    schema = page.select_one('script[type="application/ld+json"]')
    canonical = page.select_one('link[rel="canonical"][href]')
    content = page.select_one(".markdown-body--changelog")
    if schema is None or canonical is None or content is None:
        raise ValueError("article is missing JSON-LD, canonical URL or changelog body")
    data = json.loads(schema.get_text())
    if not isinstance(data, dict) or not isinstance(data.get("@graph"), list):
        raise ValueError("article JSON-LD must contain an @graph array")
    posts = [
        item for item in data["@graph"]
        if isinstance(item, dict) and item.get("@type") == "BlogPosting"
    ]
    if len(posts) != 1 or any(
        not isinstance(posts[0].get(field), str) or not posts[0][field]
        for field in ("headline", "datePublished", "dateModified")
    ):
        raise ValueError("article must contain one BlogPosting with title and dates")
    post = posts[0]
    url = canonical["href"]
    if not url or not content.get_text(strip=True):
        raise ValueError("article URL and changelog body must be nonempty")
    return {
        "id": _article_id(url),
        "title": html.unescape(post["headline"]),
        "published_at": _timestamp(post["datePublished"]).isoformat().replace("+00:00", "Z"),
        "modified_at": _timestamp(post["dateModified"]).isoformat().replace("+00:00", "Z"),
        "url": url,
        "content": content.decode_contents(),
    }


def _needs_recheck(article: dict, recheck_cutoff: datetime) -> bool:
    return (
        _timestamp(article["published_at"]) >= recheck_cutoff
        or _timestamp(article["modified_at"]) >= recheck_cutoff
    )


def _fetch_articles(
    url: str, label: str, cutoff: datetime, previous: dict, *,
    now: datetime | None = None, recheck_days: int = DEFAULT_RECHECK_DAYS,
    max_workers: int = DEFAULT_MAX_WORKERS,
) -> dict:
    now = now or datetime.now(timezone.utc)
    recheck_cutoff = max(cutoff, now - timedelta(days=recheck_days))
    urls = {
        key: article["url"] for key, article in previous.items()
        if _needs_recheck(article, recheck_cutoff)
    }
    if previous:
        latest_known = max(_timestamp(a["published_at"]) for a in previous.values())
        scan_cutoff = max(cutoff, min(recheck_cutoff, latest_known))
    else:
        scan_cutoff = cutoff
    visited = set()
    # 列表日期可能比 JSON-LD 的 UTC 发布时间早一天。
    listing_cutoff = (scan_cutoff - timedelta(days=1)).date()
    while url:
        if url in visited:
            raise ValueError("changelog archive pagination contains a cycle")
        visited.add(url)
        page = _get_page(url)
        entries = page.select("li[data-entry][data-labels]")
        if not entries:
            raise ValueError("changelog archive contains no dated entries")
        dates = []
        for entry in entries:
            published = entry.select_one("time[datetime]")
            if published is None:
                raise ValueError("changelog archive entry is missing its date")
            date = _timestamp(published["datetime"]).date()
            dates.append(date)
            if label in entry["data-labels"].split() and date >= listing_cutoff:
                link = entry.select_one('a[href^="/changelog/"]')
                if link is None:
                    raise ValueError("Copilot archive entry is missing its article URL")
                article_url = urllib.parse.urljoin(url, link["href"])
                entry_id = _article_id(article_url)
                if entry_id not in previous or _needs_recheck(previous[entry_id], recheck_cutoff):
                    urls[entry_id] = article_url
        next_page = page.select_one('a[rel="next"][href]')
        if min(dates) <= listing_cutoff or next_page is None:
            break
        url = urllib.parse.urljoin(url, next_page["href"])

    url_list = list(urls.values())
    if not url_list:
        return {}
    if max_workers <= 1 or len(url_list) == 1:
        fetched = [_article(_get_page(u)) for u in url_list]
    else:
        with ThreadPoolExecutor(max_workers=min(max_workers, len(url_list))) as executor:
            fetched = list(executor.map(lambda u: _article(_get_page(u)), url_list))

    articles = {}
    for article in fetched:
        key = article["id"]
        if key in articles and articles[key] != article:
            raise ValueError(f"conflicting entries for changelog id {key}")
        articles[key] = article
    return articles


def collect(state_dir: Path, config) -> dict:
    result = {"status": "ok", "changes": [], "errors": []}
    try:
        days = config["backfill_days"]
        if isinstance(days, bool) or not isinstance(days, int) or days < 1:
            raise ValueError("backfill_days must be a positive integer")
        recheck_days = config.get("recheck_days", DEFAULT_RECHECK_DAYS)
        if isinstance(recheck_days, bool) or not isinstance(recheck_days, int) or recheck_days < 0:
            raise ValueError("recheck_days must be a non-negative integer")
        max_workers = config.get("max_workers", DEFAULT_MAX_WORKERS)
        if isinstance(max_workers, bool) or not isinstance(max_workers, int) or max_workers < 1:
            raise ValueError("max_workers must be a positive integer")
        now = datetime.now(timezone.utc)
        state_path = state_dir / "state.json"
        if state_path.exists():
            state = json.loads(state_path.read_text(encoding="utf-8"))
            if (
                not isinstance(state, dict)
                or not isinstance(state.get("articles"), dict)
                or not isinstance(state.get("cutoff"), str)
            ):
                raise ValueError("state.json must contain cutoff and an articles object")
            cutoff = _timestamp(state["cutoff"])
        else:
            state = {"articles": {}}
            cutoff = now - timedelta(days=days)

        previous = {}
        for article in state["articles"].values():
            if not isinstance(article, dict) or any(
                not isinstance(article.get(field), str) or not article[field]
                for field in ("url", "title", "published_at", "modified_at", "content")
            ):
                raise ValueError("state.json contains an invalid article")
            key = _article_id(article["url"])
            previous[key] = {
                **article,
                "id": key,
                "url": urllib.parse.urljoin(config["url"], key + "/"),
            }

        current = _fetch_articles(
            config["url"], config["label"], cutoff, previous,
            now=now, recheck_days=recheck_days, max_workers=max_workers,
        )
        current = {
            key: article
            for key, article in current.items()
            if key in previous
            or _timestamp(article["published_at"]) >= cutoff
            or _timestamp(article["modified_at"]) >= cutoff
        }
        changes = []
        for key, article in sorted(
            current.items(), key=lambda pair: (pair[1]["published_at"], pair[0])
        ):
            old_article = previous.get(key)
            if old_article is None and _timestamp(article["published_at"]) >= cutoff:
                changes.append({"change_type": "added", **article})
            elif old_article is not None and old_article != article:
                changes.append({"change_type": "modified", **article})
        _write_json(
            state_path,
            {
                "cutoff": cutoff.isoformat().replace("+00:00", "Z"),
                "articles": {**previous, **current},
            },
        )
        result["changes"] = changes
    except (OSError, ValueError, http.client.HTTPException) as error:
        result["status"] = "error"
        result["errors"] = [f"{SOURCE}: {error}"]
    return result
