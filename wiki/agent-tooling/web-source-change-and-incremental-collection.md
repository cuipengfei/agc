# Web 信息源变更后的增量采集设计

> Sources: 本仓库 info-tracker 采集器源码、测试与运行记录，2026-12-07 至 2026-12-08；GitHub Blog 官方页面与 Feed 直读，2026-12-07；本仓库 info-tracker 两次超时运行与手工增量核对，2026-12-10; 本仓库 info-tracker 两个采集器的前后基准与端到端运行, 2026-12-12; GitHub Actions run `49304760487`、`49313833270` 与修复提交 `94f2359`、`ad08161`, 2026-12-14
> Raw: [GitHub Blog 迁移与 changelog 采集器修复取证](../../raw/agent-tooling/2026-12-07-github-copilot-changelog-collector-repair.md); [info-tracker 2026-12-08 运行记录与 Copilot Changelog 摘录](../../raw/agent-tooling/2026-12-08-info-tracker-run-and-copilot-changelog.md); [info-tracker 300 秒超时：触发形态与手工增量降级](../../raw/agent-tooling/2026-12-10-info-tracker-timeout-and-manual-incremental.md); [info-tracker 采集器性能修复：基线、根因、前后对比与端到端摘录](../../raw/agent-tooling/2026-12-12-info-tracker-collector-performance.md); [info-tracker 上游版本与定价增量摘录](../../raw/agent-tooling/2026-12-12-info-tracker-upstream-release-and-pricing-delta.md); [info-tracker 与 Tern CI 回归排查、修复与验证记录](../../raw/agent-tooling/2026-12-14-info-tracker-and-tern-ci-regressions.md)
> Updated: 2026-12-14

## Overview

采集器把上游当成不稳定接口：传输方式、文章身份、正文内容和本地状态会分别变化。四层分开处理，源变更时只替换传输层，身份与状态可以迁移，失败也不会被当成「无变化」。

## 四层模型

| 层 | 失效表现 | 设计规则 |
|---|---|---|
| 传输 | API 路径 404，域名跳转 | 读取官方当前页面；RSS 只用于新鲜度 |
| 身份 | 旧整数 ID 不再出现 | 使用 canonical URL 路径；换键时迁移旧记录 |
| 内容 | 修改时间不变，正文已改 | 归一化后比较完整正文 |
| 状态 | 重复报新增或漏报修改 | 完整采集成功后原子写入；失败保留旧状态 |

GitHub Blog 的案例里，`https://github.blog/changelog/` 301 到 `https://blog.github.com/changelog/`，`/wp-json/wp/v2/changelogs` 返回 404。旧文章 URL 仍返回 301 并指向新域名，身份层还能靠旧路径迁移。

## 身份与迁移

文章身份选稳定的 canonical URL 路径或 slug，避免依赖平台分配的整数 ID。换标识方案时，用旧记录的 URL 路径映射到新键，保留 cutoff 与已见文章集合；先归一化再比较。否则下一次运行会把历史文章全部报成新增。

## 增量判定

发布时间决定新增，修改时间不足以决定修改。已跟踪的文章要重新抓取并比较正文。列表日期可能只有日期粒度，比正文里的 UTC 发布时间早一天；边界比较按最粗粒度放宽一天。

## 归档分页

沿 `rel=next` 或年度归档向后翻，直到本页最旧条目到达 cutoff。案例中的站点按年份分页，2026 年的列表通过 `rel=next` 指向 2025 年；跨年时继续进入上一年归档。固定页数会在发布密集或稀疏时出错。

## 失败语义

空列表、缺日期、缺链接、缺结构化数据、非法 JSON、分页循环都应报错。只有完整采集成功后才写状态，写入使用临时文件替换。把抓取失败报告成「无变化」会让损坏静默累积。

## 测试形状

fixture 覆盖页面结构，假网络隔离外部依赖；用例覆盖日期边界、跨年分页、重复条目、标签精确匹配、旧状态迁移、正文修改、畸形响应、写入失败后重试。真实抓取只做一次隔离冒烟，证明当前页面可解析；生产状态迁移与历史回填是单独步骤。

2026-12-07 案例的测试结果为 29 项通过；隔离冒烟抓取 5 篇文章，包含最近 3 篇。2026-12-08 实际生产运行（`20261208T121059.296530Z.json`）恢复正常，`github_copilot_changelog` 返回 `status: "ok"`、83 条变更（`added: 9`, `modified: 74`），其中 74 条 `modified` 来自 `old_article != article` 的记录比对（发布日期 2026-10-14 至 2026-11-25），表示归一化记录与此前本地基线不同，并不直接等同于 74 篇文章发生了实质内容改写。

## 正文重抓的成本上限

增量判定要求「已跟踪文章重新抓取并比较正文」，代价是运行时间随状态规模线性增长，与本次新增量无关。2026-12-10 的两次运行都在预算内没有完成：一次后台作业 300 秒超时，一次 90 秒超时，均未产出新的 `state/runs/*.json`。

> **Status: Outdated**（2026-12-12）
> 下文记录的 300 秒与 90 秒超时是 2026-12-10 的状态。2026-12-12 已将「少做」与「并发」两条口诀落到源码：changelog 只重查 14 天窗口内的文章并用 8 个 worker 并发抓正文，release 在已知 tag 或早于基线时间戳时停止翻页并并发查询 14 个仓库，run.py 的四个来源也并发执行。修复后的实测数字见下文「有界重查窗与并发」。

源码形态（`scripts/github_copilot_changelog.py`）：把已存文章 URL 与列表页新发现 URL 合并后逐篇串行 GET，状态里已有 83 篇；`scripts/release.py` 对 14 个仓库各取 3 页 `gh api`。按源码与状态规模推断，超时来自这两段串行抓取的叠加；两次超时运行都没有按源输出计时，所以这是解释而非实测归因。

## 手工增量降级

完整运行超时时，可以按源手工取增量，不必等脚本修好：

1. releases：读 `state/release-tracker/state.json`，按 `version_history[].published_at` 大于上次运行时间过滤，不调 API。
2. 定价源：用 `uv run --offline --with-requirements …` 单独 import 并调用对应 collector，各自返回 `status` 与 `changes`。
3. changelog：只取列表页第一页，按标签先筛出 canonical 路径不在 `state.json` 里的条目（本次 388 条，跨多个月份），再用「发布日期晚于上次覆盖到的日期」收窄。只按日期或只按状态都会误判。

2026-12-10 用这条路径得到 46 个新 tag、两个定价源 0 变化；changelog 按「不在状态」得 388 条，再按「晚于上次覆盖的 2026-12-04」收窄得 3 条（2026-12-09 两条、2026-12-07 一条）。其中 2026-12-07 那条早于上次运行时间，属上次漏收，原因未核实。

可行的脚本修法：只重抓窗口内或 `dateModified` 变化的文章，或并发抓取正文；未修改脚本前，手工路径是可靠降级。这条脚本修法已于 2026-12-12 实现，手工路径不再必要，保留作为上游故障时的备用手段。

## 有界重查窗与并发（2026-12-12 实测）

changelog 的带宽上限由 recheck_days（默认 14）界定：只重查 published_at 或 modified_at 落在窗口内的既往文章，较早文章保留在 state.json 但不重抓；列表页仍向前分页到足以捕获遗漏的新文章，避免长间隔漏收。文章页由 max_workers（默认 8）并发抓取，结果按 URL 顺序归并并保留冲突检查。基线里 93 篇文章串行耗时 89.08 秒，实测响应头只有 cache-control public max-age=60，没有 ETag 或 Last-Modified，83 篇存量文章中 modified_at 与 published_at 不相等的为 0 篇，因此选择「少做」优先于条件 GET。

隔离基准：changelog 从 93.27 秒降到中位数 6.05 秒（5 轮，范围 4.64–8.72 秒），文章请求数从 93 降到 17，5/5 次产出与基线相同的 8 条 added，提速 15.42 倍。修复后 limiter 转为单次列表首页请求（2.09–5.60 秒）。

release 在拉页前先算已知 tag 与 cutoff，某页出现已知 tag 或早于 cutoff 的时间戳即停止翻页；14 个仓库并发查询，每个 worker 只写自己的 repos/<key>.json，主线程汇总后写一次 state.json，原先每仓库重写一次约 6 MB 的 state.json 共 14 次。基线 38 次 gh api 调用合计 135.32 秒，总耗时 138.58 秒；修复后 5 轮中位数 13.91 秒（范围 11.58–16.97 秒），调用降到 14 次，提速 9.96 倍。新 limiter 是最慢的单次 gh api 首页调用（9.47–15.73 秒）。

四个来源在 run.py 中并发执行，sources 字典保持注册顺序。端到端实测 11.11 秒、退出码 0，四个来源均 status ok、errors 为空，结果写入 state/runs/20261212T043208.175310Z.json。测试覆盖改为 5 条，1.105 秒通过，包括已知 tag 早停、翻页补抓、多仓库并发与单仓错误隔离。

测量口径：基线各 1 次以避免对上游重复发出 89 篇串行请求，后测各 5 次并比对 change 集合；后测输出与基线一致。指导原则为 Explain the Number、Laziness Protocol、Sequence Work into Verifiable Units、Test Behavior, Not Implementation、Prove It Works 与 Separate Before Serializing Shared State。

### 2026-12-14 性能优化后的两类回归边界

上述并发与窗口化改造（`5831726`）在根目录 `tests/test_info_tracker*.py`（run `49304760487`）暴露出两类容易漏掉的边界条件，当日完成修复并在 run `49313833270` 转绿：

- **汇总写入共享状态必须保留错误隔离**：`release.collect` 把逐仓写状态合并为主线程单次 `_write_json(state_path, ...)` 后，该写入位于 `try` 块之外。替换 `state.json` 抛 `OSError` 时异常直接穿过 `run.py` 的 `ThreadPoolExecutor.map`，连带丢掉其他来源的结果。提交 `94f2359` 将汇总写入包入 `try/except OSError`，写入失败时调用 `changes.clear()` 并按受影响仓库记错，保证未写入磁盘的变更不会在当次提前对外报告、下次重试时仍能正常检出。
- **相对时间窗的离线测试必须冻结时钟**：`github_copilot_changelog.py` 引入 `DEFAULT_RECHECK_DAYS = 14` 并读取真实 `datetime.now(timezone.utc)` 后，根目录旧测试中固定为 `2026-09-01`、`2026-11-01` 的夹具在 `2026-11-30` 之后不再被重抓，原本依靠抓文章触发错误的 5 个子用例全部误返 `ok` 并重写 `state.json` 格式，继而导致 `pagination-cycle` 字节比对一并失败，内容变更用例也返回空列表。提交 `ad08161` 在 `setUp` 统一固定 `NOW = datetime(2026, 11, 11, 12, tzinfo=timezone.utc)`，把内容变更夹具日期移入窗口（`2026-11-05T00:00:00Z`），并新增窗口外文章不重抓的用例（根目录测试增至 30 项全部通过）。

## 依赖与运行

HTML 解析器属于运行时依赖，写入 requirements 清单并固定版本。案例使用 `beautifulsoup4==4.14.3`，本地与 CI 使用同一条 `uv run --with-requirements` 命令。

## See Also

- [配置清单类 skill 的证据复用与确定性检查](config-inventory-skill-maintenance.md)
- [Horizon 架构与部署方式](../horizon/horizon-architecture-and-deployment.md)
- [OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训](../omp-config/release-config-changes-19-4-9-to-19-4-11.md) — 同类「基线失效后如何取证」的教训
