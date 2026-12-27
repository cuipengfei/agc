# 本机 `:4142` 7 天账单实测：Gemini 4 Neon vs GPT-6.1 Sol 成本拆解与 Fusion 30% 折扣延展

> Source: GitHub Docs《Models and pricing for GitHub Copilot》（`https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing`）、《Model multipliers for annual plans on request-based billing (legacy)》（`https://docs.github.com/en/copilot/reference/copilot-billing/request-based-billing-legacy/model-multipliers-for-annual-plans`）、《About GitHub Copilot Fusion》（`https://docs.github.com/en/copilot/concepts/models/copilot-fusion`）；本机 `:4142/v1/models`、`:4142/token-usage?period=last_7_days`、`copilot-api.sqlite` 只读查询、`copilot-api` 源码（`pricing.ts` 与前端 bundle）及本机 OMP `models.yml`
> Collected: 2026-12-27
> Published: 2026-12-27

## 1. GitHub Copilot 官方计费与定价摘录

- GitHub 已于 `2026-06-01` 切换为按 token 计费的 GitHub AI Credits（`1 AI credit = $0.01 USD`）。`models-and-pricing#model-multipliers-for-annual-copilot-pro-and-copilot-pro-subscribers` 锚点指向旧版年付订阅的 Legacy 按请求倍率说明页，该页面写明：`Model multipliers are a concept specific to the legacy premium request-based billing system, and do not apply to GitHub's new usage-based billing model.`
- 官方《About GitHub Copilot Fusion》页面写明：`Through December 31, 2026, users on paid Copilot plans receive a 30% discount on model costs when using Copilot Fusion.`
- 官方主表标价（每 1M tokens）：
  - `GPT-6.1 Sol`（Default ≤ 272K）：Input `$2.00`，Cached input `$0.10`，Cache write `$2.50`，Output `$10.00`
  - `GPT-6.1 Sol`（Long context > 272K）：Input `$4.00`，Cached input `$0.20`，Cache write `$5.00`，Output `$15.00`
  - `Gemini 4 Neon`（Default，Not applicable 长上下文加价）：Input `$3.00`，Cached input `$0.15`，无 Cache write，Output `$15.00`

## 2. 本机 `:4142/v1/models` 计费目录摘录

- `gpt-6.1-sol`：`auto_discount: 0.1`；`token_prices.default`（`max_prompt_tokens: 272000`）：`input_price: 200`、`cache_read_price: 10`、`cache_write_price: 250`、`output_price: 1000`（单位 AIU / 1M tokens）；`long_context`（`max_prompt_tokens: 922000`）：`400 / 20 / 500 / 1500`。
- `gemini-4-neon`：无 `auto_discount` 字段；`token_prices.default`（`max_prompt_tokens: 200000`）与 `long_context`（`max_prompt_tokens: 983040`）单价相同：`input_price: 300`、`cache_read_price: 15`、`cache_write_price: 0`、`output_price: 1500`。
- 本机 `copilot-api` 配置 `autoDiscovery.models` 为 `gpt-6-luna`、`gpt-6.1-terra`、`gpt-6.1-sol`、`gpt-6.2-sol`、`gpt-6.3-astra`、`mai-code-2-flash`；最近一周（`2026-12-2x`）`probe-history` 返回的候选模型仅包含这 6 个模型，未返回任何 Gemini 4 模型。

## 3. 本机 `:4142/token-usage?period=last_7_days` 实测快照

统计窗口：`2026-12-20T16:00:00.000Z` 至 `2026-12-27T04:11:20.088Z`（所有记录 `source = copilot`、`cost_source = copilot_aiu`，金额由 `total_nano_aiu / 1e11 = USD` 换算）。

| 指标 | `gpt-6.1-sol` | `gemini-4-neon` | Neon / Sol |
|---|---:|---:|---:|
| 请求数 | 1,685 | 275 | 0.1632（1/6.13） |
| 会话数（`root_session_id`） | 69 | 6 | — |
| 7 天总花费（USD） | $50.5381 | $26.5929 | 0.5262（52.62%） |
| 单次请求均价（USD） | $0.02999 | $0.09670 | 3.2241×（约 3.22×） |
| `input_tokens` | 5,055 | 4,621,988 | — |
| `cache_creation_input_tokens` | 13,800,817 | 0 | — |
| `cache_read_input_tokens` | 187,980,262 | 53,624,950 | — |
| `output_tokens` | 1,279,706 | 312,215 | — |
| 均次总输入（tokens） | 119,754 | 211,807 | 1.77× |
| 均次未命中输入（`in + cw`） | 8,193 | 16,807 | 2.05× |
| 均次缓存读取（tokens） | 111,561 | 195,000 | 1.75× |
| 均次输出（tokens） | 760 | 1,135 | 1.49× |
| 面板缓存命中率 | 93.16% | 92.06% | -1.10pp |
| 未命中率（`1 - 命中率`） | 6.84% | 7.94% | 1.16× |
| 分项成本：未命中输入 / 写缓存 | $25.4720（50.4%） | $13.8660（52.1%） | 均次 3.34× |
| 分项成本：缓存读取 | $15.6334（30.9%） | $8.0437（30.2%） | 均次 3.15× |
| 分项成本：输出 | $9.4326（18.7%） | $4.6832（17.6%） | 均次 3.04× |

补充：`2026-12-20` / `2026-12-27` 统计窗口内，Neon / Sol 单次请求均价约 `3.22×`，总输入中位比 `2.25×`，未命中输入中位比 `0.84×`；Sol `99.96%` 的未命中输入走 cache write，面板缓存命中率相差 `1.10pp`。分位数使用的快照样本量见第 6 节。

## 4. 逐笔实付单价核验与 Fusion 30% 折扣证实（跨 5 账号、脱敏）

- `gpt-6.1-sol`（`N=1,685`）逐笔实付单价：
  - `1,569` 笔（93.1%，≤272K）精确按默认价 7 折结算：Input `$1.40/M`、Cache write `$1.75/M`、Cache read `$0.07/M`、Output `$7.00/M`。
  - `116` 笔（6.9%，>272K）精确按长上下文档 7 折结算：Input `$2.80/M`、Cache write `$3.50/M`、Cache read `$0.14/M`、Output `$10.50/M`。
  - 7 天加权实付单价：未命中/写缓存 `$1.845/M`、缓存读 `$0.0832/M`、输出 `$7.371/M`。
- `gemini-4-neon`（`N=275`）全部按原价结算：Input `$3.00/M`、Cache read `$0.15/M`、Output `$15.00/M`。实付单价比（Neon / Sol）：未命中输入 `1.63×`、缓存读 `1.80×`、输出 `2.03×`。
- 跨本机全部 5 个脱敏账号（`acct_1`–`acct_5`）近 7 天汇总核验：`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6.2-sol`、`gpt-6-luna` 均稳定为 `0.70×` 实付（其中 `gpt-6.1-terra` 12-18 曾出现 1 条短暂回退原价 `$5.00/M` 后立即恢复 `$3.50/M`）；`gemini-4-neon` 与 `gemini-4-hydrogen` 在全部账号均稳定为 `1.00×` 原价。
- 历史轨迹核验：`gpt-6.1-sol` 实付输出单价在 `2026-10-10` 至 `2026-11-09` 为 `$9.00/M`（Auto 10% 折扣），`2026-11-10` 起切换为 `$7.00/M`（Fusion 30% 折扣）并持续至 `2026-12-26`。

## 5. 无误差乘法分解（`3.2241×`）

将 Neon 的实际 token 篮子分别按 Sol 默认表价（含 `$2.50/M` cache write）与 Sol 实际加权单价估值（Sol 99.96% 未命中输入走 $2.50/M cache write）：

- 因子 1（表价混合差：Neon 原价 vs Sol 默认表价）：`1.3270×`
- 因子 2（实际折扣与长上下文档差：Sol 0.70× Fusion 扣减 6.9% 长上下文加价）：`1.3107×`（因子 1 × 因子 2 = `1.7394×` 实付单价比）
- 因子 3（单请求 token 体量与构成差）：`1.8536×`
- 乘积：`1.3270 × 1.3107 × 1.8536 = 3.2241×`（反向以 Sol token 篮子交叉校验：`1.3434 × 1.3081 × 1.8347 = 3.2241×`）。
- 反事实基准：若 Sol 无 30% Fusion 折扣（按 `1.00×`），同期 1,685 笔 Sol 账单为 `$72.20`（而非 `$50.54`），Neon 占 Sol 总花费比例将从 `52.62%` 降至 `36.8%`；30% 折扣到期停折后，Sol 实付单价将相对 7 折基线上升 `42.9%`（`1 / 0.7 - 1`）。

## 6. 分位数、已排除假说与 OMP 配置差异

- SQLite 逐笔分位数（快照 `N=272` Neon vs `N=1,685` Sol）：
  - 单请求花费（USD）：Neon P25 `$0.04897` / P50 `$0.06539` / P75 `$0.09207` / P90 `$0.19539` / Max `$0.67025`；Sol P25 `$0.01175` / P50 `$0.02130` / P75 `$0.03600` / P90 `$0.05912` / Max `$0.42536`。各分位比值稳定在 `2.56×`–`4.17×`（中位 `3.07×`）。
  - 单请求总输入（tokens）：Neon P50 `221,098`（中位比 2.25×）（53.3% > 200K，31.2% > 272K，Max `386,433`）；Sol P50 `98,348`（14.8% > 200K，6.9% > 272K，Max `359,237`）。
  - 单请求未命中输入（tokens）：Neon P50 `3,961`（中位比 0.84×）（低于 Sol P50 `4,689`），但均值被拉高至 `16,873`（P90 `44,899`，Max `221,098`）。
  - 有效会话（≥5 请求）单请求均价：Neon 6 个会话中位 `$0.0885`（范围 `$0.0655`–`$0.1095`）；Sol 68 个会话中位 `$0.0248`（范围 `$0.0092`–`$0.0729`）；Neon Top 10 最贵请求仅占总花费 `18.1%`。
- 本地计费与 UI 公式核实：
  - `copilot-api` `src/lib/token-usage/pricing.ts` 中 `resolveCopilotCost` 对 `source === "copilot"` 直接取上游 `total_nano_aiu * (1e9 / 1e11)`，不经本地价表。
  - 前端 `/console/assets/index-BMitH3Nn.js` 统一按 `cache_read_input_tokens / (input_tokens + cache_read_input_tokens + cache_creation_input_tokens) * 100` 计算缓存命中率。
  - `request_traces` 中两模型 `avg_att = 1.00`、`max_att = 1`（无网关重试）；Neon 取消 2 次费用 `$0.00`，Sol 取消 80 次合计 `$1.8175`（3.6%）。
- 本机 OMP `models.yml` 配置差异：`gpt-6.1-sol` 为 `contextWindow: 400000`、`promptCache: { short: 1500, long: 1500 }`；`gemini-4-neon` 为 `contextWindow: 1048576`、`promptCache: { short: 267, long: 267 }`。
