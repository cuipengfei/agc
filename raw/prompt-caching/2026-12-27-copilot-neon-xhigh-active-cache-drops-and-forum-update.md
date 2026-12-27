# 本机 Copilot 渠道 Gemini 4 Neon `xhigh` 活跃期掉缓存统计与 Google 论坛 12 月中旬跟进

> Source: 本机 `copilot-api.sqlite`（`2026-12-20T16:00Z`–`2026-12-27T04:11Z`）与 OMP 会话 JSONL 脱敏统计；Google AI Developers Forum 主题 `#207624`（`https://discuss.ai.google.dev/t/gemini-4-neon-repeated-implicit-cache-misses-after-conversational-pauses-despite-identical-append-only-prefixes/207624`）与 `#202481`（`https://discuss.ai.google.dev/t/bug-report-severe-server-side-implicit-cache-eviction-on-gemini-4-neon-64-5-miss-rate-at-400k-500k-context-95-redundant-uncached-input/202481`）；Google Cloud Context Caching 文档（`https://docs.cloud.google.com/gemini/platform/models/capabilities/context-caching`）
> Collected: 2026-12-27
> Published: 2026-12-27

## 1. 本机 6 个 Copilot 渠道 Neon 会话的思考档位与未命中成因分类

统计范围：`2026-12-20T16:00:00Z` 至 `2026-12-27T04:11:20Z`，`gemini-4-neon` 共 `275` 次请求（`6` 个会话，总花费 `$26.5929`，未命中输入花费 `$13.8660`）；对照同期 `gpt-6.1-sol` `1,685` 次请求（`69` 个会话，总花费 `$50.5381`，未命中输入/写缓存花费 `$25.4720`）。经核对对应 6 份 OMP 会话日志，6 个 Copilot 渠道 Neon 会话的 Neon 回合全部运行在 `xhigh` 思考档位。

按会话内相邻回合时间间隔、总输入增减与缓存读取变化，对 `uncached >= 15,000` tokens 的高未命中回合做分类（已将 `total_in < prev_tot * 0.85` 单独划归上下文压缩/回退）：

| 成因分类 | `gemini-4-neon`（N=275） | `gpt-6.1-sol`（N=1,685） |
|---|---:|---:|
| 正常回合（未命中 < 15K） | 220 次（80.00%），`$3.1966`（占新输入 23.1% / 总账 12.0%） | 1,470 次（87.24%），`$12.9967`（占新输入 51.0% / 总账 25.7%） |
| ≤5 分钟活跃期掉缓存 | 15 次（5.45%），`1,475,121` tok，`$4.4254`（占新输入 31.9% / 总账 16.6%） | 34 次（2.02%），`2,511,646` tok，`$4.3953`（占新输入 17.3% / 总账 8.7%） |
| >5 分钟间隔后缓存过期 | 8 次（2.91%），`1,051,138` tok，`$3.1534`（占新输入 22.7% / 总账 11.9%） | 5 次（0.30%），`670,807` tok，`$1.1739`（占新输入 4.6% / 总账 2.3%） |
| 正常大段新增内容（≥15K） | 22 次（8.00%），`493,584` tok，`$1.4808`（占新输入 10.7% / 总账 5.6%） | 162 次（9.61%），`3,461,831` tok，`$6.2886`（占新输入 24.7% / 总账 12.4%） |
| 会话冷启动首轮 | 6 次（2.18%），`378,293` tok，`$1.1349`（占新输入 8.2% / 总账 4.3%） | 8 次（0.47%），`235,225` tok，`$0.4116`（占新输入 1.6% / 总账 0.8%） |
| 其他（≥15K） | 3 次（1.09%），`79,698` tok，`$0.2391`（占新输入 1.7% / 总账 0.9%） | 4 次（0.24%），`80,537` tok，`$0.1409`（占新输入 0.6% / 总账 0.3%） |
| 上下文压缩或回退 | 1 次（0.36%），`78,629` tok，`$0.2359`（占新输入 1.7% / 总账 0.9%） | 2 次（0.12%），`37,063` tok，`$0.0649`（占新输入 0.3% / 总账 0.1%） |

汇总：Neon 仅 23 次缓存跌落（15 次 ≤5 分钟活跃跌落 + 8 次 >5 分钟过期，占请求数 `8.36%`）合计烧掉 `$7.5788`（约 `$7.58`），占 Neon 全部未命中输入费的 `54.7%`、占 Neon 7 天总花费的 `28.5%`。

## 2. 代表性「活跃期掉缓存 → 下一轮立刻恢复」实测样本（脱敏）

以下摘自同一长会话（`sess_A`，同一账号、全程 `xhigh`）内的连续回合：

- 间隔 `80.2s`：前轮 `cr=115,383 / tot=118,728` → 跌落轮 `in=76,875 / cr=43,805 / tot=120,680`（回退至约 `43.8K` 边界）→ `+20.4s` 下一轮 `in=4,571 / cr=120,681 / tot=125,252`（立刻满血恢复）。
- 间隔 `64.6s` 与 `12.0s`：前轮 `cr=164,321 / tot=167,495` → 连续两轮跌回 `cr=43,805`（分别重算 `124,107` 与 `127,777` tokens，单笔 `$0.3977` / `$0.3993`）→ `+10.4s` 下一轮 `in=17,696 / cr=171,583 / tot=189,279` 恢复完整缓存。
- 间隔 `21.4s`（340K 大上下文）：前轮 `cr=337,540 / tot=339,778` → 跌落轮 `in=177,220 / cr=165,863 / tot=343,083`（单笔 `$0.5749`）→ `+16.3s` 下一轮 `in=2,692 / cr=343,084 / tot=345,776` 立刻恢复。
- 间隔 `30.1s`（310K 大上下文）：前轮 `cr=305,778 / tot=307,980` → 跌落轮 `in=126,960 / cr=184,205 / tot=311,165`（单笔 `$0.4239`）→ `+15.2s` 下一轮 `in=3,240 / cr=311,166 / tot=314,406` 立刻恢复。

另有一例不同会话在 5 小时以上长间隔（`19,688s`）后 `cr=0`，单笔重灌 `221,098` tokens，花费 `$0.6703`。

## 3. Google 官方文档与开发者论坛 2026 年 12 月中旬跟进摘录

- Google Cloud Context Caching 文档（2026-12-25 更新）：明确隐式缓存分内存与 Durable caching 两层，`Gemini Neon` 支持持久化缓存，但仍注明 `in-memory storage is limited, so prefixes are evicted as capacity is reclaimed`、`most entries are evicted earlier`，且隐式缓存为自动、无保证留存窗口。
- Google AI Developers Forum `#207624`（`Gemini 4 Neon: Repeated implicit cache misses after conversational pauses despite identical append-only prefixes`）：
  - `2026-12-01` 楼主报告通过 Gemini Developer API 使用 `models/gemini-4-neon`（`MEDIUM`），在程序化校验前后 JSON 字节完全一致的情况下，停顿后反复出现隐式缓存未命中。
  - `2026-12-07` Google 员工回复确认：`Implicit caching is opportunistic with no guaranteed retention window`，并称自 `2026-12-04` 起 `gemini-4-neon` 已上线加密 SSD 持久化缓存（最长 12 小时、无额外费用）。
  - `2026-12-15` 另一位付费开发者跟帖报告：在 SSD 持久层上线十天后的 `2026-12-14`，稳定前缀的连续 `gemini-4-neon` 请求仍反复返回 0 cached tokens（而 `2026-12-12` 曾达 80%–85% 命中，甚至跨 45 分钟间隔命中）。
  - `2026-12-17` Google 员工继续回复，要求提交 Project ID、模型名、response ID 与精确 UTC 时间戳以排查 `2026-12-14` 的未命中原因。
- Google AI Developers Forum `#202481`（`2026-11-19` 发帖）：单线程 50 分钟 `Gemini 4 Neon (Extra)` 会话在 400K–500K 上下文录得 `64.5%` 未命中率；`2026-11-20` 跟帖开发者汇总 8 个 Neon 会话（430 次调用，35k–380k 上下文，Medium/High/XHigh）报告 `4s–31s` 短间隔内出现 `cache_read_tokens = 0` 驱逐与 `~30.6%` 部分前缀跌落。
