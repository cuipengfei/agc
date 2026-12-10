# info-tracker 300 秒超时：触发形态与手工增量降级

> Source: 本仓库 `.agents/skills/info-tracker/{scripts/run.py,scripts/release.py,scripts/github_copilot_changelog.py,sources.json,state/}`；本会话两次 `uv run --with-requirements .agents/skills/info-tracker/requirements.txt .agents/skills/info-tracker/scripts/run.py` 的后台作业结果；手工增量脚本输出（`gh api` 与 urllib 直读）
> Collected: 2026-12-10
> Published: Unknown

## 两次超时的观察

- 第一次以 `rtk uv run --with-requirements … run.py` 后台执行，`proc://rtk-uv` 记录：`failed — Error: [timed out after 300s]`。
- 第二次改用 `uv run --offline` 并把 stdout 重定向到 `/tmp`，后台作业结果同样为 `timed out after 90s`。
- 两次都未产出新的 `state/runs/<timestamp>.json`；最后一次成功运行是 `20261208T121059.296530Z.json`。

## 采集器的执行形态（源码直读）

`scripts/run.py` 串行调用四个 collector：`releases`、`github_copilot_pricing`、`opencode_go_pricing`、`github_copilot_changelog`。

`scripts/release.py` 对 `sources.json` 中 14 个仓库逐个执行：

```python
for page_number in (1, 2, 3):
    result = subprocess.run(
        ["gh", "api", f"repos/{repository}/releases?per_page={page_size}&page={page_number}"],
        check=True, capture_output=True, text=True,
    )
```

即每个仓库最多 3 次 `gh api` 子进程调用，共最多 42 次。

`scripts/github_copilot_changelog.py` 的 `_fetch_articles` 把「已存文章 URL」与「列表页新发现文章 URL」合并进 `urls`，然后逐篇重抓正文：

```python
urls = {key: article["url"] for key, article in previous.items()}
...
for article_url in urls.values():
    article = _article(_get_page(article_url))
```

`state/github-copilot-changelog/state.json` 为 380,119 字节，含 83 篇文章；列表页核对时打印的 `prev_count=83` 即此数。因此每次运行都要把 83 篇存量文章加新增文章逐篇串行 GET 一遍，每篇一次 `urllib` 请求（`timeout=30`）。

**根因属推断**：两次超时运行都没有按源输出计时，无法指出具体卡在哪个 collector；「串行重抓 83 篇 + 14 仓 × 3 页在 300 秒预算内跑不完」是从上述源码与状态规模推得的解释，不是实测归因。

## 手工增量路径（本次实际采用）

1. **releases**：读 `state/release-tracker/state.json`，按 `version_history[].published_at > 上次运行时间` 过滤，不调 API。结果：自 `2026-12-08T12:10:59Z` 起新增 46 个 tag，按仓库计数为 oh-my-codex 14、codex 15、opencode 7、oh-my-pi 3、claude-code 2、prime-agent 2、headroom 1、plannotator 1、pi 1。
2. **定价两个源**：用 `uv run --offline --with-requirements …` 单独 import `copilot_pricing.collect` 与 `opencode_pricing.collect` 并调用，两个 collector 都返回 `status=ok`、`changes=0`。
3. **GitHub Copilot changelog**：只取列表页第一页，按 `li[data-entry][data-labels]` 的 `data-labels` 含 `copilot` 过滤。先筛「canonical 路径不在 `state.json` 里」，得 388 条（跨 2026-01 至 2026-12，原因是状态只保留 28 天回填窗口内的 83 篇）；再按「发布日期晚于上次覆盖到的 2026-12-04」收窄，得 3 条：2026-12-09 的 Word/Excel/PowerPoint 支持、2026-12-09 的 code review 严重级别筛选、2026-12-07 的 Visual Studio 十一月更新。其中 2026-12-07 早于上次运行时间 2026-12-08T12:10:59Z 但晚于上次覆盖的公告日期，说明上次运行没有收录它；原因未核实。

## 列表页核对的一个读数陷阱

同一次核对打印出 `new copilot changelog entries on page 1: 388`。这不是 388 篇新文章：`state.json` 只保留 28 天回填窗口内的 83 篇，而列表页第一页覆盖 2026-01 至 2026-12 的多个月份，于是「页面有、状态无」的条目达 388 条。按日期过滤后只有 3 条落在上次运行之后。引用这个数字时必须带上日期过滤，否则会把历史条目误报为新增。

## 与既有采集设计的对应

既有 wiki `agent-tooling/web-source-change-and-incremental-collection.md` 记录了 canonical 键迁移、cutoff 与列表粒度、失败保留状态等设计。本次观察到的是该设计在「正文重抓」这一层的成本上限：只要 `_fetch_articles` 对存量文章全量重抓，运行时间就随状态规模线性增长，与本次新增量无关。可行修法是只重抓窗口内或 `dateModified` 变化的文章，或并发抓取；本会话按用户要求未修改脚本。
