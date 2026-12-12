# info-tracker 采集器性能修复：基线、根因、前后对比与端到端摘录

> Source: 本仓库 `.agents/skills/info-tracker` 采集器源码、隔离基准写入 `/tmp/changelog-baseline.json`、`/tmp/changelog-postfix.json`、`/tmp/release-baseline.json`、`/tmp/release-postfix.json`，2026-12-12
> Collected: 2026-12-12
> Published: 2026-12-12

## 1. `github_copilot_changelog.collect` 基线

隔离副本上运行 1 次：`total_sec 93.27`、`status ok`、`changes_count 8`、`errors []`、`listing_requests 1`、`listing_sec 4.0`、`article_requests 93`、`article_sec 89.08`、`article_errors 0`。93 篇文章延迟 `min 0.577s`、`p50 0.918s`、`p95 1.395s`、`max 1.802s`。8 条 change 全部为 `added`，日期范围 `2026-12-07T23:47:58Z` 至 `2026-12-12T00:36:06Z`。

HTTP 头实测：`GET https://blog.github.com/changelog/` 200，5.74s，867669 B，`cache-control: public, max-age=60`，`age: 181`，`x-cache: HIT, HIT`，`connection: close`；单篇文章 200，0.79s，53418 B，`cache-control: public, max-age=60`，`age: 976`，`x-cache: HIT, HIT`。没有 `ETag` 与 `Last-Modified`。`state.json` 83 篇文章中 `modified_at != published_at` 为 `0 / 83`；按发布时间统计，7 天内 2 篇、14 天内 9 篇、28 天内 34 篇、60 天内 83 篇。`cutoff 2026-10-14T14:20:11.678696Z`，`article_count 83`。主机 `uptime` load average `0.44, 0.23, 0.34`，20 核。

## 2. `github_copilot_changelog.py` 修复内容

新增 `DEFAULT_RECHECK_DAYS = 14`、`DEFAULT_MAX_WORKERS = 8`。`_fetch_articles(url, label, cutoff, previous, *, now=None, recheck_days=14, max_workers=8)`：

- `recheck_cutoff = max(cutoff, now - timedelta(days=recheck_days))`，`urls` 只保留 `published_at >= recheck_cutoff` 或 `modified_at >= recheck_cutoff` 的既往文章。
- `previous` 非空时 `latest_known = max(published_at)`，`scan_cutoff = max(cutoff, min(recheck_cutoff, latest_known))`，否则 `scan_cutoff = cutoff`；列表页继续向前分页到 `listing_cutoff = (scan_cutoff - timedelta(days=1)).date()`，避免长间隔漏掉新文章。
- 文章页按 `url_list = list(urls.values())` 收集；`max_workers <= 1` 或仅 1 篇时串行，否则 `ThreadPoolExecutor(max_workers=min(max_workers, len(url_list)))` 并发抓取，结果按 `url_list` 顺序处理并保留重复 id 冲突检查。
- `collect()` 校验 `recheck_days` 为非负整数、`max_workers` 为正整数，并把一次 `datetime.now(timezone.utc)` 传给 `_fetch_articles`。

`SKILL.md` 的 GitHub Copilot changelog 段落补：增量运行只重查 `recheck_days`（默认 14 天）内发布或修改的文章，较早文章保留在 `state.json` 而不重抓，始终向前分页到足以捕获遗漏文章，并经 `max_workers`（默认 8）并发抓取。

新增 `.agents/skills/info-tracker/tests/test_github_copilot_changelog.py`，用本地 `ThreadingHTTPServer` 驱动公开 `collect()`，两条测试覆盖「跳过旧文章、重查近期文章、新增文章」与「长间隔后补抓遗漏的新文章并翻页到第二页」。`python3 -m unittest discover -s .agents/skills/info-tracker/tests -v` 输出 `Ran 2 tests`、`OK`、`1.104s`。

## 3. changelog 修复后基准（5 次隔离运行）

`postfix_runs 5`，`postfix_median_sec 6.05`，`postfix_min_sec 4.64`，`postfix_max_sec 8.72`，`speedup_vs_baseline 15.42`，`all_matched_baseline_changes true`，`all_ok true`。每次固定 `listing_requests 1`、`article_requests 17`、`article_errors 0`，5/5 次均产出与基线相同的 8 条 `added`。5 次总耗时 `6.84, 5.41, 8.72, 6.05, 4.64` 秒；文章并发壁钟 `4.02, 3.32, 3.13, 2.54, 2.40` 秒；文章请求累计秒数 `22.09, 18.21, 20.98, 16.63, 15.76`。修复后主要耗时转为列表首页请求（2.09–5.60s）。真实 `state/` 单独跑 `github_copilot_changelog.collect` 用时 `14.37s`、`status ok`、`changes 8`、`errors []`。

## 4. `release.collect` 基线

隔离副本全量运行 1 次：`total_sec 138.58`、`api_calls 38`、`api_sum_sec 135.32`、`call_p50_sec 3.079`、`call_min_sec 1.313`、`call_max_sec 7.315`、`changes_count 1`、`errors []`。唯一 change 是 `code-yeongyu/oh-my-openagent v5.1.107`，`published_at 2026-12-12T04:26:18Z`。38 次调用来自 14 个仓库串行翻页（最多 3 页 × 30 条）；非 API 时间约 3.26s，其中每处理完一个仓库重写一次约 6 MB 的 `state.json`，共 14 次。

## 5. `release.py` 修复内容

`import concurrent.futures.ThreadPoolExecutor`，`DEFAULT_MAX_WORKERS = 8` 与新 helper `_collect_repo(state_dir, source, previous_raw, checked_at) -> tuple[str, dict|None, list, str|None]`。在拉页之前先算 `known_tags`、`cutoff`、`has_baseline`，`for page_number in (1, 2, 3)` 内 `gh api repos/{repository}/releases?per_page=30&page={page_number}`，满足 `len(page) < 30` 或该页任一 `tag_name in known_tags` / `published_at < cutoff` 即停止翻页；冷启动仓库仍可拉满三页。每个 worker 只写自己的 `state_dir/repos/<key>.json`，不改共享 `state.json`，并把 `(key, updated, new_changes, error)` 返回主线程。

`collect(state_dir, config, *, max_workers=8)` 按 `config` 顺序把 `_collect_repo` 交给 `ThreadPoolExecutor(max_workers=min(8, len(config)))` 或串行执行；主线程汇总 `next_repos`、`changes`、`errors`，若任一仓库更新则只写一次 `state.json`；错误按仓库隔离，`status` 仍为 `error` 但其他仓库结果保留。

`run.py` 的四个 collector 也改为 `ThreadPoolExecutor(max_workers=len(jobs))` 并发执行，`sources` 字典保持注册顺序。

新增 `.agents/skills/info-tracker/tests/test_release.py` 三条测试：已知 tag 早停、30 条新版本翻到第二页、多仓库并发与单仓错误隔离。测试桩中 `endpoint.split("page=")[1]` 曾误切到 `per_page=30` 导致两条测试失败，改用 `&page=` 后 5 条测试全部通过：`Ran 5 tests`、`OK`、`1.105s`。

## 6. release 修复后基准与端到端

`postfix_runs 5`，`postfix_median_sec 13.91`，`postfix_min_sec 11.58`，`postfix_max_sec 16.97`，`speedup_vs_baseline 9.96`，`all_matched_baseline_changes true`，`all_ok true`。每次 `api_calls 14`，5 次总耗时 `12.79, 13.91, 11.58, 16.49, 16.97` 秒。修复后单次最慢 `gh api` 首页调用在 `9.47–15.73s`，成为新的 limiter。

端到端 `uv run --offline --with-requirements ... run.py` 实测 `wall=11.11s`、`exit_code=0`，四个来源全部 `status=ok`、`errors=[]`；写出的结果文件为 `.agents/skills/info-tracker/state/runs/20261212T043208.175310Z.json`。`releases` 返回 1 条 change（`code-yeongyu/oh-my-openagent v5.1.107`），`github_copilot_pricing` 0 条，`opencode_go_pricing` 0 条，`github_copilot_changelog` 0 条（上一轮真实采集已写入）。

## 7. 方法论与证据边界

按 `/poteto-mode` 的 `perf-issue` playbook 执行：先跑基线并核对 artifact，再按性能口诀排序（不做 / 做一次 / 少做 / 延后 / 并发 / 变便宜），本次实际命中的是「少做」（14 天重查窗与已知版本早停）与「并发」（8 worker），再用 `ThreadPoolExecutor` 与单次状态写入减少共享状态写入。指导决策的 leaf 原则均已读全文：`Explain the Number`、`benchmark-checklist`、`Laziness Protocol`、`Sequence Work into Verifiable Units`、`Test Behavior, Not Implementation`、`Prove It Works`、`Separate Before Serializing Shared State`。

基线只运行 1 次，避免对 GitHub 上游重复发出 89 篇串行请求；后测各 5 次，所有后测输出与基线 change 集合一致。优化后的 limiter 是上游单次 API 往返 RTT，不是本地解析或写盘。advisory 曾提示两条 release 测试失败，核对后为延迟信息，失败已在当轮修复。
