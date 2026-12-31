# tokscale provider_overrides 补价与未上架模型口径

> Sources: 本会话实证调查（`tokscale 4.26.0`、`models.dev`、`https://opencode.ai/inference/go/v1/models`、`https://opencode.ai/zen/go/v1/models`，2026-12-14）；本机 Antigravity CLI 1.5.31 与 tokscale 4.26.0 实测（Antigravity responseModel 路由后缀），2026-12-15；本机 `tokscale 4.26.1`、`gemini-web2api-go` 与 `antigravity-cli` 210 库核账，2026-12-21；本机 tokscale 4.30.0 实测、junhoyeo/tokscale v4.30.0 源码与 Anthropic 标准 API 价目，2026-12-31
> Raw: [2026-12-14-provider-overrides-and-unlisted-fast-pricing](../../raw/tokscale/2026-12-14-provider-overrides-and-unlisted-fast-pricing.md); [Antigravity 后端 response_model 与路由后缀调查](../../raw/ai-coding-agents/2026-12-15-antigravity-response-model-and-routing-suffixes.md); [2026-12-21-gemini-4-neon-cost-audit-and-web-proxy-usage](../../raw/tokscale/2026-12-21-gemini-4-neon-cost-audit-and-web-proxy-usage.md); [2026-12-31-v430-provider-attribution-opencode-norm-and-aws-quick](../../raw/tokscale/2026-12-31-v430-provider-attribution-opencode-norm-and-aws-quick.md)
> Updated: 2026-12-31

## Overview

在 `tokscale 4.26.0` 中，即便模型名称已在 `models.dev` 或 LiteLLM 中存在，本地自建网关（如 `aistudio-local`）或未建立对应渠道归属的模型（如 `opencode-go/deepseek-v4.1-flash-fast`）仍会在 `submit` 时触发 `model price match does not establish the requested provider`，导致受影响日期被标为 `cost-incomplete` 并只记为费用下限。解决路径是在 `/home/cpf/.config/tokscale/custom-pricing.json` 的 `provider_overrides` 数组写入 `(provider_id, model_id)` 精确映射并用 `tokscale pricing explain --json --no-spinner` 验证；对于上游与 `models.dev` 均无独立行的变体（如临时切换留下的 fast 模型），不能按单个第三方渠道的加价倍数盲猜，只能暂取同渠道基础型号作参考价并在 `notes` 中标明口径边界。

## `provider_overrides` 与全局 `models` 的边界

- **触发现象**：`tokscale submit --week` 提示 `model price match does not establish the requested provider` 时，未定价消息虽然计入总 token 数，但费用按 `$0.00` 计，且当天被锁为 `cost-incomplete`，避免低估覆盖此前已提交的花费（`Affected days are marked cost-incomplete so they cannot lower previously recorded spend`）。
- **两层作用域分工**：全局 `models` 映射针对任意渠道都未定价的独立模型 ID；而自建本地反代（`aistudio-local`）或已在其他渠道有行但缺少当前 `provider_id` 归属的模型，必须写入 `/home/cpf/.config/tokscale/custom-pricing.json`（该文件不在 `/home/cpf/code-inside/agc/manifest.json` 同步范围内）的 `provider_overrides` 数组。
- **验证口径**：写完后先用 `jq empty` 确认 JSON 语法，再跑 `tokscale pricing explain --json --no-spinner`，核对对应记录返回 `priceSource: "Custom"`、`scope: "provider"`、`coverage: true`、`estimateStatus: "CurrentEstimate"`，最后跑 `tokscale submit --week --dry-run` 确认 `unpriced` 警告清零。

## `aistudio-local` 与 `opencode-go` 实测补价表

2026-12-14 按 `/home/cpf/.config/tokscale/cache/pricing-models-dev.json`（`timestamp: 1797261553`）中 `google/` 渠道与 `opencode-go` 官方接口核对后的 `provider_overrides` 单价（单位：美元 / 百万 tokens）：

| `provider_id` | `model_id` | 输入 | 输出 | 缓存读 | 依据 |
|---|---|---:|---:|---:|---|
| `aistudio-local` | `gemini-4-neon` | `3.0` | `15.0` | `0.15` | `models.dev` `google/gemini-4-neon` |
| `aistudio-local` | `gemini-4-hydrogen` | `1.5` | `7.5` | `0.075` | `models.dev` `google/gemini-4-hydrogen` |
| `aistudio-local` | `gemini-4-argon` | `4.0` | `20.0` | `0.2` | `models.dev` `google/gemini-4-argon`；与 `opencode-go` `/v1/models` 接口一致（`4` / `20` / `0.2`） |
| `opencode-go` | `deepseek-v4.1-flash-fast` | `0.15` | `0.60` | `0.003` | 无独立 fast 行，暂取 `opencode-go/deepseek-v4.1-flash` 基础行并在 `notes` 注明 |

补齐上述 `4` 项后（对应原本未定价的 `gemini-4-neon` `35` 条 `4,598,900` tokens、`gemini-4-hydrogen` `9` 条 `1,240,562` tokens、`gemini-4-argon` `1` 条 `203,726` tokens、`deepseek-v4.1-flash-fast` `4` 条 `206,670` tokens），`tokscale submit --week` 零告警完成提交（`Total tokens: 1,756,464,520`，`Total cost: $793.42`，`Submission ID: dab65a60-b0f7-431c-a466-30e63e625672`）。

## 未上架模型的来源追踪与定价边界

以 `opencode-go/deepseek-v4.1-flash-fast` 为例，当日志出现渠道目录里查不到的模型时，核查步骤与结论如下：

1. **先查本地模型目录，再查会话记录**：该 ID 未出现在 `/home/cpf/code-inside/agc/omp/agent/models.yml`、`/home/cpf/.config/opencode/opencode.jsonc`、`/home/cpf/.cache/opencode/models.json`、`/home/cpf/.omp/agent/models.db`、`@oh-my-pi/pi-catalog` 与 `omp models find` 中；实际来源是 OMP 会话 `/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-12T04-16-51-585Z_01a26877-cd81-7461-9fea-9d06ded57920.jsonl` 第 7 行以 `"role":"temporary"` 写入的临时模型切换记录。
2. **核对上游模型接口与 `models.dev`**：`https://opencode.ai/inference/go/v1/models`（`37` 个模型）与 `https://opencode.ai/zen/go/v1/models` 均只列有 `deepseek-v4.1-flash`，单独查询 `.../models/deepseek-v4.1-flash-fast` 在两端均返回 `404`；`models.dev` 的 `opencode-go` 节点也只有 `deepseek-v4.1-flash`（`0.15 / 0.6 / 0.003`）。
3. **跨渠道同类变体不可盲套倍率**：在 `models.dev` 上，`deepseek-v4.1-flash-fast` 在不同 provider 之间差距悬殊（输入 / 输出每百万 tokens 从 `refuseless` 的 `0.01 / 0.08`、`commandcode` 的 `0.16 / 0.58`、`wally` 的 `0.275 / 1.2`、`coralbricks` 的 `0.45 / 1.8` 到 `baseten`、`kilo`、`vercel` 的 `0.6 / 2.4`）。按单个外部渠道（如 `baseten`）的 2 倍或 4 倍推算 `opencode-go` 没有依据，因此若要消除 `cost-incomplete` 锁定，只能暂取同渠道基础行参考价并在 `notes` 显式写明缺失依据。
4. **静态补价的已知局限**：`opencode-go` 官方接口对 `deepseek-v4.1-flash` 返回了工作日时段倍率字段 `cost.multipliers`（`mon` 至 `fri` UTC `01:00`–`04:00` 与 `06:00`–`10:00` `factor: 2`）。静态写入 `custom-pricing.json` 的固定单价不按时段翻倍；如后续上游正式上架 `fast` 独立行且单价更高，可直接更新覆盖并重交，但若新单价更低，服务端按日保留 `GREATEST` 不会向下改写已记账费用。

## Antigravity responseModel 路由后缀

Antigravity CLI 会在 `gen_metadata` 的 `response_model` 中保存服务端返回的模型字符串，除公开模型名外还可能带路由后缀，例如 `gemini-4-neon-b`。这类名称不是独立模型，也不是上文的未上架模型缺口：tokscale 会原样显示该字符串，但计价时会剥离后缀并匹配到 `google/gemini-4-neon`（`matchedKey` 为 `google/gemini-4-neon`、`resolution.stripped` 为 `true`），按 `$3/$15/$0.15` 每百万 tokens 估算；页面上的 `43.4K · $0.16` 是按公开 API 单价估算，不是 Antigravity 订阅实际扣费。详见 [Antigravity 后端 responseModel 与路由后缀](../ai-coding-agents/antigravity-response-model-suffixes.md)。

## `gemini-web-local` 等效输入折算与 `google` 归属缺口（2026-12-21）

- **本地无按 `provider` 排除开关**：`tokscale 4.26.1` 的 `/home/cpf/.config/tokscale/settings.json` 与 `tokscale config list`（仅 `timezone`）不支持排除单个 `provider`，`submit` 仅提供 `-c / --client` 过滤。
- **`gemini-web-local` 的 `gemini-4-neon` 输入折算**：上游 `/home/cpf/code-inside/gemini-web2api-go` 不返回 Google 真实用量或 `cached_tokens`（`cacheRead` 恒为 `0`），原 `3.0` 输入单价将 `1770` 条 `223730717` input 估为 `$681.29`（占全部 neon 费用的大头）。已将 `/home/cpf/.config/tokscale/custom-pricing.json:582` 的 `input_cost_per_million_tokens` 改为 `0.36`（按 `aistudio-local` 与 `antigravity-cli/google` 实测 `92.7%` 命中率折算：`0.073 * 3.0 + 0.927 * 0.15`），`output` 保持 `15.0`、`cache_read` 保持 `0.15`；改后验证 `valid: true`（`count: 77`）、`source: "Custom"`、`submissionSafe: true`，该行费用降至 `$90.6377`（全部 `7` 条 neon 总计 `$423.3086`）。同渠道 `gemini-4-hydrogen` 与 `gemini-4-carbon` 尚未调整；服务端按日取 `GREATEST`，已上传的历史高估值不会随本地降价重投下调。
- **`google` 渠道归属未绑定**：`google` 未写入 `provider_overrides`，查询 `billing-provider=google` 时 `tokscale pricing` 返回 `OpenRouter`、`submissionSafe: false`，`tokscale pricing explain` 返回 `LiteLLM`、`scope: "upstream"`、`matchedProviderId: null`。单价同为 `3.0 / 15.0 / 0.15`，不影响金额。

## `tokscale 4.30.0` 归属门槛、OpenCode 归一化与动态路由 / `>100k` 边界（2026-12-31）

**匹配到模型和价格，不代表确认了计费渠道。** `copilot-api-chat/gemini-4-hydrogen` 和 `antigravity-cli/gemini-4-carbon` 都能查到对应 Google 行：传不传各自的 `--billing-provider`，结果都是 `exactModelIdentity: true`、`priceConsensus: true`，但 `matchedProviderId: null`、`submissionSafe: false`。`lookup.rs` 把跨渠道的 `ModelPart` / `ProviderPrefix` 匹配标为 `UnverifiedProviderIdentity`，即使只有一个候选也不例外；`mod.rs` 因此在 `explain` 给出 `PartialEstimate`、`coverage: false`。`submit` 会报 `model price match does not establish the requested provider`，该部分用量按 `$0.00` 计，并把当天标为 `cost-incomplete`。补价表里的 Google 单价是参考价，不是这两个渠道的账单费率。

**OpenCode 只按原始渠道 ID 写规则。** 本机 AWS Quick 记录的 `model.providerID` 是 `aws-quick-local`；`provider_identity.rs` 把 `-` 归一化为 `_` 用于统计展示，但 `billingProviderId` 仍是 `aws-quick-local`。实测只加连字符版 3 条，`aws-quick-local/*` 与 `aws_quick_local/*` 的 5 组警告就同时消失，不需要下划线版。

**AWS Quick 用实测路由选参考价，不能假定档位永远对应同一个模型。** `aws-quick2api` 的 `model-catalog.ts` 定义的是服务端动态路由。账本中 `2026-12-26` 至 `2026-12-30` 的成功请求，`quick-balanced`（243 次）和 `quick-smart`（94 次）均路由到 `claude-sonnet-5`，`quick-fast`（241 次）均路由到 `claude-haiku-5-5`。按这些模型的 Anthropic 标准 API 价补价，不代表 AWS Quick 实际扣费。

**`quick-fast` 的长请求仍会低估。** Haiku 5.5 的基础档适用于单次请求 `<=100,000` tokens；`>100,000` tokens 时，输入 / 输出 / 缓存读 / 5m 缓存写 / 1h 缓存写的参考价为 `0.5` / `2.5` / `0.05` / `0.625` / `1.0`（美元 / 百万 tokens）。`custom.rs` 支持 `cache_creation_input_token_cost_per_million_tokens_above_1hr`，但所有 `*_above_100k_tokens` 均硬编码为 `None`。因此这里只录入基础档；不能用 `128k` / `200k` 分档字段代替 `>100k`，超过 `100k` 的请求仍会按基础价估算。

### 新增 5 条补价规则与验收

`/home/cpf/.config/tokscale/custom-pricing.json` 中新增的 `provider_overrides` 单价（美元 / 百万 tokens；`—` 表示未配置，不是零价）：

| `provider_id` | `model_id` | 输入 | 输出 | 缓存读 | 5m 缓存写 | 1h 缓存写 | 参考依据 |
|---|---|---:|---:|---:|---:|---:|---|
| `copilot-api-chat` | `gemini-4-hydrogen` | `1.5` | `7.5` | `0.075` | — | — | `google/gemini-4-hydrogen` |
| `antigravity-cli` | `gemini-4-carbon` | `4.0` | `20.0` | `0.2` | — | — | `google/gemini-4-carbon` |
| `aws-quick-local` | `quick-balanced` | `2.0` | `10.0` | `0.2` | `2.5` | `4.0` | `claude-sonnet-5` |
| `aws-quick-local` | `quick-smart` | `2.0` | `10.0` | `0.2` | `2.5` | `4.0` | `claude-sonnet-5` |
| `aws-quick-local` | `quick-fast` | `0.1` | `0.5` | `0.01` | `0.125` | `0.2` | `claude-haiku-5-5` 基础档 |

本次实测 `tokscale pricing validate-overrides --strict` 返回 `Custom pricing: valid (82 usable rules)`。逐条执行 `tokscale pricing <model> --billing-provider <provider> --source custom --json --no-spinner`，均返回 `source: "Custom"`、`scope: "provider"`、`submissionSafe: true`。`tokscale submit --month --dry-run` 退出 `0`，7 组 `unpriced` 警告及 `Unpriced total` 行均消失。服务端按 `day_key` 取 `GREATEST(existing, new)`。同日完整计价的新值更高时，按记载的 `GREATEST` 规则可补记；本次没有执行真实 `submit`，也没有实测历史金额是否变化。

## See Also

- [tokscale 采集 omo native 用量](senpi-omo-native-collection.md)
- [tokscale 中 gemini-4-neon 跨渠道核账与网页反代用量边界](gemini-4-neon-cost-audit.md) — 7 条 neon 记录核对、`antigravity-cli` protobuf 验证与 `gemini-web2api-go` 证据
- [Antigravity 后端 responseModel 与路由后缀](../ai-coding-agents/antigravity-response-model-suffixes.md) — 服务端路由后缀与 tokscale 计价
- 全局 `models` 的众数 shadow pricing 流程与服务端去重语义见 `~/.omp/agent/managed-skills/gateway/references/tokscale.md`
