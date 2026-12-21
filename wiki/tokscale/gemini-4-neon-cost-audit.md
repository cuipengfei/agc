# tokscale 中 gemini-4-neon 跨渠道核账与网页反代用量边界

> Sources: 本会话实证核账（`tokscale 4.26.1`、OMP JSONL、`antigravity-cli` 210 个 SQLite 库、`/home/cpf/code-inside/gemini-web2api-go` 源码与抓包，2026-12-21）；Google AI Studio 与 Google Cloud 官方文档（2026-12）；`Gemini-Web2API` 与 `Asymptote` 网页协议资料
> Raw: [2026-12-21-gemini-4-neon-cost-audit-and-web-proxy-usage](../../raw/tokscale/2026-12-21-gemini-4-neon-cost-audit-and-web-proxy-usage.md)
> Updated: 2026-12-21

## Overview

本机 `tokscale 4.26.1` 对全部 `7` 条 `gemini-4-neon`（含 `gemini-4-neon-b`）记录的单价和算术公式本身正确，改价前全部按每百万 tokens 输入 `$3.00`、输出 `$15.00`、缓存读 `$0.15` 计算，与 Google 官方全局 1M 统一定价一致（无 `>200K` 阶梯加价；`2027-01-12` 前缓存写不单独收费，当前所有记录 `cacheWrite=0`）。总账显著虚高的根源在 `omp / gemini-web-local` 上游 `/home/cpf/code-inside/gemini-web2api-go`：网页接口不返回任何 token 或 `cached_tokens` 字段，代理用 `tiktoken` 对完整历史做本地估算且 `cacheRead` 恒为 `0`，同时漏算了 `tool_calls` 与 `reasoning_tokens`。改价前该渠道记 `$680.7419`，占全部 `gemini-4-neon` 费用（`$1013.4128`）的 `67.2%`；已在 `/home/cpf/.config/tokscale/custom-pricing.json:582` 将其输入单价改为等效折算价 `0.36`。

上述金额均为按公开 API 单价计算的 token 等价估值，`antigravity-cli` 与 `gemini-web-local` 属于订阅或网页渠道，不代表实际现金账单。

## 7 条 `gemini-4-neon` 记录核对表

改价前取自同一次 `tokscale models --offline --json --no-spinner --group-by client,provider,model` 运行（合计 `9171` 条消息、`$1013.4128`）：

| Client | Provider | Model | 消息数 | Input | CacheRead（命中率） | Output | Reasoning | 改价前费用 | 核对结论 |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| `omp` | `gemini-web-local` | `gemini-4-neon` | 1768 | 223549087 | 0（0.0%） | 672979 | 0 | $680.7419 | 用量估算失真（`0` 缓存高估输入、漏算输出） |
| `omp` | `antigravity-cli` | `gemini-4-neon` | 4949 | 18095719 | 347341943（95.0%） | 3449258 | 0 | $158.1273 | 计价正确，`submissionSafe: true` |
| `antigravity-cli` | `google` | `gemini-4-neon` | 1916 | 19608794 | 249967887（92.7%） | 1345313 | 1111948 | $133.1805 | 金额正确（含 `rsn`），`submissionSafe: false` |
| `omp` | `aistudio-local` | `gemini-4-neon` | 412 | 3955748 | 50085593（92.7%） | 507598 | 0 | $26.9941 | 计价正确，`submissionSafe: true` |
| `omp` | `google` | `gemini-4-neon` | 68 | 2859419 | 7242875（71.7%） | 62590 | 0 | $10.6035 | 金额正确，`submissionSafe: false` |
| `omp` | `copilot-api-chat` | `gemini-4-neon` | 43 | 727822 | 5326425（88.0%） | 31582 | 0 | $3.4562 | 计价正确，`submissionSafe: true` |
| `antigravity-cli` | `google` | `gemini-4-neon-b` | 15 | 48996 | 46643（48.8%） | 7941 | 2416 | $0.3093 | 金额正确（含 `rsn`），`submissionSafe: false` |

改价后（仅调低 `gemini-web-local` 的 `gemini-4-neon` 输入单价为 `0.36`，实时新增 `2` 条消息后该渠道为 `1770` 条、`223730717` input、`672979` output），`omp / gemini-web-local / gemini-4-neon` 降至 `$90.6377`（与 `0.36 / 15` 精确重算差值 `$0.000000`），全部 `7` 条总计 `$423.3086`（同批按旧价 `3.0` 计会是 `$1013.96`，其中网页渠道 `$681.29`，减少 `$590.65`）。

`google` 渠道 3 行未被写入 `provider_overrides`：`tokscale pricing --billing-provider google` 返回 `OpenRouter`、`scope: "upstream"`、`matchedProviderId: null`、`submissionSafe: false`（`gemini-4-neon-b` 剥离后缀 `resolution.stripped: true`），`tokscale pricing explain` 返回 `LiteLLM`、`scope: "upstream"`、`matchedProviderId: null`、`estimateStatus: "CurrentEstimate"`。两路单价仍为 `3.0 / 15.0 / 0.15`，仅影响渠道归属确认。

## `gemini-web-local` 失真根因与本地折算

`/home/cpf/code-inside/gemini-web2api-go` 存在两个反方向偏差，输入端的影响远超输出端：

1. **接口不返回用量与 `cached_tokens`**：`README.md:714` 与 `854` 写明网页端不返回真实 token 字段，接口返回的仍是本地 `tiktoken` 对完整历史的估算、`cached_tokens` 恒为 `0`。扫描仓库真实抓包 `/home/cpf/code-inside/gemini-web2api-go/internal/app/testdata/search_raw.txt`（`185.6KB`、`46` 个 `wrb.fr` 帧），搜索 `token`、`usage`、`cache`、`cached`、`thought`、`prompt`、`candidate`、`billing`、`quota` 为 `0` 命中；运行库 `/home/cpf/code-inside/gemini-web2api-go/data/gemini.db` 中 `multi_turn: true`、`web_channel: false`，即使服务端复用了网页会话，对外仍按完整历史估算输入。
2. **漏算 `tool_calls` 与 `reasoning_tokens`**：`internal/app/server.go:62-88`、`388`、`419`、`424-429` 中 `usageOf(prompt, text, res)` 仅传入 `text`（不含 `tool_calls`），且 `buildUsageWithReasoning` 把 `reasoning_tokens` 单列、排除在 `completion_tokens` 之外。本机 OMP 原日志 `1778` 条（含 `90` 条 `error`）里，`cacheRead > 0` 为 `0` 条，`1240` 条仅含 `toolCall` 无正文的消息被记成 `output=0`（其中 `905` 条带 `thinking` 块），可见字符/输出比达 `5.05`（对比 `aistudio-local` `1.48`、`omp/google` `1.27`、`copilot-api-chat` `1.59`）。

按其余真实渠道缓存命中率对该批 `223549087` input 与 `672979` output 反事实折算：

| 假设缓存命中率（参照渠道） | 折算费用 | 相对 `$680.74` 差额 |
|---:|---:|---:|
| `71.7%`（`omp/google`） | $223.96 | -$456.78 |
| `88.0%`（`omp/copilot-api-chat`） | $120.22 | -$560.52 |
| `92.7%`（`omp/aistudio-local`） | $90.26 | -$590.48 |
| `92.7%`（`antigravity-cli/google`） | $89.97 | -$590.77 |
| `95.0%`（`omp/antigravity-cli`） | $75.18 | -$605.57 |

由于 `tokscale 4.26.1` 本地无按 `provider` 排除渠道的配置（`settings.json` 与 `tokscale config list` 仅暴露 `timezone`；`submit` 仅支持 `-c / --client`），本地选用 `0.36` 美元/百万 tokens（`0.073 * 3.0 + 0.927 * 0.15`）作为 `gemini-web-local` 的等效输入折算价。该值属于基于「网页端同样受益于多轮前缀缓存、参照 `aistudio-local` 与 `antigravity-cli/google` 的 `92.7%` 命中率」的近似估值，不代表 Google 网页端真实计费或实测命中率。同渠道下的 `gemini-4-hydrogen`（`561` 条、`$72.6897`）与 `gemini-4-carbon`（`40` 条、`$16.9275`）也存在 `cacheRead=0`，本次未修改。

## 已排除的 4 个可疑点

- **`antigravity-cli / google` 未重复计收 `reasoning`**：解包 `/home/cpf/.gemini/antigravity-cli/conversations/*.db` 全部 `210` 个库的 `gen_metadata` protobuf 字段 `1.4`，确认 `f9`（thoughts）与 `f10`（visible）不相交且之和严格等于 `f3`（total output），零误差：`gemini-4-neon` 1916 条（`1111948 + 1345313 = 2457261`），`gemini-4-neon-b` 15 条（`2416 + 7941 = 10357`）。`tokscale` 在 `output` 之外加收 `reasoning` 的 `$16.679220` 与 `$0.036240` 与 Google 官方「thinking tokens 按 output 价计费」一致。
- **`omp / antigravity-cli` 与 `antigravity-cli / google` 未双计**：运行中的 `agy acp` 使用独立 `--gemini-dir /home/cpf/.omp/antigravity-cli/gemini/<hash>`，该目录下 `conversations/*.db` 为 `0` 个，与用户目录 `210` 个 DB 文件名重叠数为 `0`；日期分布亦互补（`2026-12-03` 至 `2026-12-06` 仅 `antigravity-cli/google`，`2026-12-13`、`2026-12-14`、`2026-12-17` 仅 `omp/antigravity-cli`）。
- **`omp / antigravity-cli` 单条 `3953550` 超大 prompt 与日志差额**：`4951` 条原始记录中 `4154` 条为 0-token 消息（无 `reasoningTokens` 字段）；`797` 条非零消息中 `2026-11-28` 至 `2026-12-10` 有 `97` 条 `cost.total=0`，其余 `700` 条记录费用与 `3/15/0.15` 重算同为 `$132.953653`，`tokscale` 补算该 `97` 条后得 `$158.1273`。单条最大 `prompt` 达 `3953550`（`input=39153`、`cacheRead=3914397`，同期 `contextTokens=375446`），系 `antigravity-acp` 把多步 agent turn 内多次内部调用的 token 汇总记为一条消息（亦解释 `chars/out(vis)=0.51`）；且全部非零消息满足 `in+out+cr+cw == totalTokens` 与 `output >= reasoningTokens`，`tokscale` 侧 `rsn=0`，无重复计收。
- **`omp / aistudio-local`、`omp / google`、`omp / copilot-api-chat`**：三者 `tokscale` 费用与原日志一致（`copilot-api-chat` 的 `usage.aiu` 亦按 `3/15/0.15` 换算）。前两者满足 `output >= reasoningTokens` 且 `tokscale` 侧 `rsn=0`。`copilot-api-chat` 中 `rsn=0` 但 `13` 条含 `thinking` 块（`8906` 字符），可见加思考字符/输出比 `1.86`（接近 `aistudio-local` `2.03`、`omp/google` `1.37`），**推断** thinking token 已并入 `output`（未查 `copilot-api` 生成 `aiu` 的源码）。

## 消费级网页端与 API 缓存的公开资料边界

- **开发者 API 与 Cloud 平台（明确默认开启）**：Google 官方文档写明 Gemini 2.5 及更新模型默认开启 implicit caching（含内存与 durable caching），Gemini 4 命中前缀减免 `95%`，Vertex AI 与 Interactions API（`previous_interaction_id`）均复用缓存前缀降低 prefill 与 TTFT。具体规则与 `2027-01-12` 变更详见 [Gemini 4 隐式缓存规则与现状](../prompt-caching/gemini-4-implicit-caching-status-and-rules.md)。
- **消费级网页版 `gemini.google.com`（未公开内部缓存数据）**：公开检索未见 Google 官方披露网页版后端的 KV cache / prefix cache 实现、命中率或 TTL。网页协议逆向资料与本地仓库均确认 `StreamGenerate` 及新版 `geminiweb-pa.clients6.google.com/v1/processSession`（WebChannel）均面向网页界面，不返回类似 `usage_metadata.cached_content_token_count` 的用量字段。`[conv] 续接命中` 只代表匹配本地会话，不代表 Google 后端命中缓存。

## 未核查范围与复用命令

- 未核查：`/home/cpf/code-inside/aistudio2api/aistudio2api` 为编译二进制，未反编译核查 `usageMetadata` 透传；未展开阅读 `/home/cpf/code-inside/copilot-api` 的 `aiu` 生成代码；未在线抓包登录态 `gemini-4-neon` 的 `StreamGenerate` 或新版 `processSession` 响应体；未跑 `multi_turn` 与新会话的首字延迟（TTFT）对比。
- 复用验证命令：`tokscale pricing validate-overrides --json --no-spinner`、`tokscale pricing gemini-4-neon --billing-provider <provider> --offline --json --no-spinner`、`tokscale models --offline --json --no-spinner --group-by client,provider,model`。

## See Also

- [tokscale provider_overrides 补价与未上架模型口径](custom-pricing-provider-overrides.md) — `provider_overrides` 作用域、`aistudio-local` 补价与本次 `gemini-web-local` 改价记录
- [Gemini 4 隐式缓存规则与现状](../prompt-caching/gemini-4-implicit-caching-status-and-rules.md) — API / Cloud 侧 `4,096` 门槛、SSD 持久缓存与 `2027-01-12` 规则
- [Antigravity 后端 responseModel 与路由后缀](../ai-coding-agents/antigravity-response-model-suffixes.md) — `gemini-4-neon-b` 后缀来源与剥离计价
- 全局 `models` 众数定价与服务端 `GREATEST` 去重语义见 `/home/cpf/.omp/agent/managed-skills/gateway/references/tokscale.md`
