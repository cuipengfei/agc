# 本机 `:4142` 账单实证拆解：Gemini 4 Neon 与 GPT-6.1 Sol 的 3.2241× 单请求成本差

> Sources: GitHub Docs《Models and pricing for GitHub Copilot》《Model multipliers for annual plans on request-based billing (legacy)》《About GitHub Copilot Fusion》, 2026-12-27; 本机 `:4142/v1/models`、`:4142/token-usage?period=last_7_days`、`copilot-api.sqlite` 与 OMP `models.yml` 实测, 2026-12-27
> Raw: [本机 :4142 7 天账单实测与乘法拆解](../../raw/copilot-gateway/2026-12-27-4142-neon-vs-sol-7d-cost-decomposition.md); [本机 Copilot 渠道 Neon xhigh 活跃掉缓存统计与论坛跟进](../../raw/prompt-caching/2026-12-27-copilot-neon-xhigh-active-cache-drops-and-forum-update.md)
> Updated: 2026-12-27

## Overview

在 2026-12-20 至 2026-12-27 的 7 天统计窗口内，本机 `:4142` 用量面板记录 `gemini-4-neon` 请求数仅为 `gpt-6.1-sol` 的 `1/6.13`（`275` vs `1,685`），但总花费达到后者的 `52.62%`（`$26.5929` vs `$50.5381`），且表面缓存命中率相近（`92.06%` vs `93.16%`）。逐笔核验 SQLite 账单与 `copilot-api` 源码后确认本地计费无误：核心原因是 `gemini-4-neon` 单请求均价（`$0.09670`）达到 `gpt-6.1-sol`（`$0.02999`）的 **`3.2241×`**，由三层独立因子相乘构成——表价混合差（`1.3270×`）× Fusion 30% 折扣不对称（`1.3107×`）× 单请求 token 体量与掉缓存构成差（`1.8536×`）。

## 近 7 天实测对照与口径边界

GitHub 已于 `2026-06-01` 切换为按 token 计费的 GitHub AI Credits（`1 AI credit = $0.01 USD`）；定价页锚点 `#model-multipliers-for-annual-copilot-pro-and-copilot-pro-subscribers` 指向旧版年付订阅的 Legacy 按请求倍率，不适用于新版按 token AIU 计费。本机 `:4142` 全部 Copilot 记录均以 `cost_source = copilot_aiu` 直接按上游 `total_nano_aiu / 1e11 = USD` 入账。

| 指标 | `gpt-6.1-sol` | `gemini-4-neon` | Neon / Sol |
|---|---:|---:|---:|
| 请求数（会话数） | 1,685（69） | 275（6） | 0.1632（1/6.13） |
| 7 天总花费（USD） | $50.5381 | $26.5929 | 0.5262（52.62%） |
| 单请求均价 / 中位数（USD） | $0.02999 / $0.02130 | $0.09670 / $0.06539 | 3.2241× / 3.07× |
| 均次总输入 / 中位数（tokens） | 119,754 / 98,348 | 211,807 / 221,098 | 1.77× / 2.25× |
| 均次未命中输入 / 中位数（tokens） | 8,193 / 4,689 | 16,807 / 3,961 | 2.05× / 0.84× |
| 均次缓存读取（tokens） | 111,561 | 195,000 | 1.75× |
| 均次输出（tokens） | 760 | 1,135 | 1.49× |
| 面板缓存命中率 / 未命中率 | 93.16% / 6.84% | 92.06% / 7.94% | -1.10pp / 1.16× |

三类成本分项（未命中输入/写缓存、缓存读取、输出）的均次花费倍数分别落在 `3.34×`、`3.15×`、`3.04×`，与整体 `3.2241×` 吻合。

## 无误差三因子乘法拆解

将 Neon 的实际 token 篮子分别按 Sol 默认表价（含 `$2.50/M` cache write）与 Sol 实际加权单价估值，可将 `3.2241×` 精确拆为三项（`1.3270 × 1.3107 × 1.8536 = 3.2241×`；反向以 Sol 篮子校验为 `1.3434 × 1.3081 × 1.8347 = 3.2241×`）：

1. **官网表价混合差（`1.3270×`）**：表面上 Neon 输入/缓存读/输出（`$3.00 / $0.15 / $15.00`）是 Sol 默认档（`$2.00 / $0.10 / $10.00`）的 `1.5×`，但 Sol 99.96% 的未命中输入实际走 `$2.50/M` 的 cache write，Neon 无写入费，因此按表价混合估算 Neon 仅贵 `1.3270×`。
2. **Fusion 30% 折扣不对称（`1.3107×`，叠加表价达 `1.7394×`）**：
   - `gpt-6.1-sol` 全部 `1,685` 笔均挂上本机 `copilot-api` 探测到的 Copilot Fusion 30% 折扣令牌：`1,569` 笔（93.1%，≤272K）按 `$1.40 / $1.75 / $0.07 / $7.00` 结算，`116` 笔（6.9%，>272K）按长上下文档 7 折 `$2.80 / $3.50 / $0.14 / $10.50` 结算；7 天加权实付单价为未命中/写缓存 `$1.845/M`、缓存读 `$0.0832/M`、输出 `$7.371/M`。
   - `gemini-4-neon` 在 `:4142/v1/models` 目录无 `auto_discount` 字段，本机 `autoDiscovery.models` 与近期 `probe-history` 均仅覆盖 GPT-6 系与 `mai-code-2-flash`，全部 `275` 笔按 `1.00×` 原价结算（实付单价比：未命中 `1.63×`、缓存读 `1.80×`、输出 `2.03×`）。
   - 反事实估算：若 Sol 无 30% 折扣（`1.00×`），同期账单应为 `$72.20`（而非 `$50.5381`），Neon/Sol 总花费比将从 `52.62%` 降至 `36.8%`。官方《About GitHub Copilot Fusion》标注该 30% 折扣持续至 `2026-12-31`，到期停折后 Sol 实付单价将相对 7 折基线上升 `42.9%`。
3. **单请求 Token 体量与掉缓存构成差（`1.8536×`，最大单项推手）**：
   - **长会话与压缩上限**：Neon 集中在 6 个深度会话（中位总输入 `221,098`，53.3% > 200K、31.2% > 272K），本机 OMP `models.yml` 给 `gemini-4-neon` 配置了 `contextWindow: 1048576`、`promptCache: 267s`，而 `gpt-6.1-sol` 为 `contextWindow: 400000`、`promptCache: 1500s`，导致 Neon 压缩更晚、缓存保温窗口更短。
   - **高命中区未命中率杠杆**：命中率仅差 `1.10pp`（`92.06%` vs `93.16%`），但未命中率相对高出 `1.16×`（`7.94%` vs `6.84%`），乘以 `1.77×` 上下文体量使均次未命中输入放大至 `2.05×`。
   - **活跃期掉缓存拉爆均值**：Neon 单请求未命中中位数仅 `3,961`（低于 Sol 的 `4,689`），但 6 个会话全部运行在 `xhigh` 档，录得 15 次 ≤5 分钟活跃期掉缓存（`$4.4254`）与 8 次 >5 分钟过期重灌（`$3.1534`），仅这 23 次跌落（占请求 `8.36%`）就消耗 `$7.5788`，占 Neon 全部新输入费 `54.7%`、总花费 `28.5%`。

## 已用证据排除的其他假说

- **本地算价或价表错误**：`copilot-api` `src/lib/token-usage/pricing.ts` 对 `source === "copilot"` 直接换算上游 `total_nano_aiu`，全部记录 `cost_source = copilot_aiu`。
- **前端缓存命中率口径不一致**：前端 bundle `/console/assets/index-BMitH3Nn.js` 对所有模型统一按 `cache_read_input_tokens / (input_tokens + cache_read_input_tokens + cache_creation_input_tokens) * 100` 计算。
- **网关重试或取消空转**：`request_traces` 显示两模型 `avg_att = 1.00`、`max_att = 1`；Neon 取消 2 次费用 `$0.00`，Sol 取消 80 次合计 `$1.8175`（3.6%）。
- **少数极端请求拉偏均值**：Neon 在 P25/P50/P75/P90 各分位单请求花费均稳定为 Sol 的 `2.56×`–`4.17×`（中位 `3.07×`），Top 10 请求仅占总花费 `18.1%`，6 个会话均价范围 `$0.0655`–`$0.1095`（中位 `$0.0885`），远高于 Sol 68 个有效会话中位 `$0.0248`（最高 `$0.0729`）。
- **多账号折扣不一致**：跨本机全部 5 个账号近 7 天汇总，GPT-6 系全账号统一 `0.70×`，Gemini 4 Neon / Hydrogen 全账号统一 `1.00×`。

## 证据边界

- 本次分析为 2026-12-20 至 2026-12-27 单周快照；6 个 Copilot 渠道 Neon 会话全部为 `xhigh` 档位，尚无本机 `medium` / `high` 档在同等大上下文下的对照账单。
- 活跃期掉缓存未抓相邻两轮原始 HTTP 载荷做字节级 diff，结合社区回溯命中与本机下一轮 6–20 秒自愈现象推断主因为 Google 侧多副本路由与淘汰，不能完全排除少数轮次本地注入的叠加作用。

## See Also

- [Copilot Fusion：effort 档位、按计划可用性与计费](../ai-coding-agents/copilot-fusion.md)
- [Copilot 网关 Auto/Fusion 选模探测、Max 退役与历史日志断电自愈](auto-fusion-probe-and-history-healing.md)
- [Gemini 4 隐式缓存：官方规则与四模型实测现状](../prompt-caching/gemini-4-implicit-caching-status-and-rules.md)
