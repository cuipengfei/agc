# tokscale provider_overrides 补价与未上架模型口径调查

> Source: 本会话实证调查（`tokscale 4.26.0`、`/home/cpf/.config/tokscale/custom-pricing.json`、`/home/cpf/.config/tokscale/cache/pricing-models-dev.json`、`https://models.dev/api.json`、`https://opencode.ai/inference/go/v1/models`、`https://opencode.ai/zen/go/v1/models`、本地 OMP 配置与会话文件）
> Collected: 2026-12-14
> Published: 2026-12-14

## 环境与背景

- CLI 版本：`tokscale 4.26.0`，扫描本地 `66` 个 client（日期范围 `2026-12-08` 至 `2026-12-14`，汇总区间 `2026-11-18` 至 `2026-12-14`）。
- 本机配置文件：`/home/cpf/.config/tokscale/custom-pricing.json`，不在 `/home/cpf/code-inside/agc/manifest.json` 同步清单中。
- 定价缓存文件：`/home/cpf/.config/tokscale/cache/pricing-models-dev.json`（`timestamp` 字段为 `1797261553`）。网络拉取 LiteLLM 或 `models.dev` 超时或 TLS 握手失败时，CLI 回退到该本地缓存。

## unpriced 报错与 Hint 原文摘录

第一次与第二次 `tokscale submit --week` 输出（脱敏整理自真实终端输出）：

- `aistudio-local/gemini-4-neon`：初轮报 `32` 条消息（`4,014,522` tokens），重跑时增长到 `35` 条消息（`4,598,900` tokens）。
- `aistudio-local/gemini-4-hydrogen`：`9` 条消息（`1,240,562` tokens）。
- `opencode-go/deepseek-v4.1-flash-fast`：`4` 条消息（`206,670` tokens）。
- `aistudio-local/gemini-4-argon`：随后一次提交新出现 `1` 条消息（`203,726` tokens）。

报错模式与 CLI 提示原文：

> Warning: submitting 35 unpriced aistudio-local/gemini-4-neon message(s) (4,598,900 tokens) at $0.00: model price match does not establish the requested provider. Affected days are marked cost-incomplete so they cannot lower previously recorded spend.

> Hint: unpriced usage is included in token totals with zero cost. Add exact-match entries to `/home/cpf/.config/tokscale/custom-pricing.json` using global `models` or scoped `provider_overrides`; explicit 0 declares a free rate. Run `tokscale pricing explain --json --no-spinner` to copy the log billing channel and raw model, then query `pricing <model-id> --billing-provider <id> --source custom`. Re-check with `tokscale submit --dry-run`, then resubmit to replace the temporary cost floor with a complete total.

服务端最终对合并家族（Antigravity desktop / CLI / IDE）的说明摘录：

> Some models could not be priced: tokens are credited, costs stay partial and floored at the credited lifetime until a fully priced snapshot replaces them.

## `custom-pricing.json` 结构与新增 `provider_overrides`

`/home/cpf/.config/tokscale/custom-pricing.json` 同时包含全局 `models` 对象和数组 `provider_overrides`。其中 `provider_overrides` 每条记录包含 `provider_id`、`model_id`、`pricing`（每百万 tokens 单价字段）、`source` 与 `notes`：

| `provider_id` | `model_id` | `input_cost_per_million_tokens` | `output_cost_per_million_tokens` | `cache_read_input_token_cost_per_million_tokens` | `source` | `notes` 要点 |
|---|---|---:|---:|---:|---|---|
| `aistudio-local` | `gemini-4-neon` | `3.0` | `15.0` | `0.15` | `https://models.dev/providers/google` | Google `gemini-4-neon` 参考价 |
| `aistudio-local` | `gemini-4-hydrogen` | `1.5` | `7.5` | `0.075` | `https://models.dev/providers/google` | Google `gemini-4-hydrogen` 参考价 |
| `aistudio-local` | `gemini-4-argon` | `4.0` | `20.0` | `0.2` | `https://models.dev/providers/google` | Google `gemini-4-argon` 参考价 |
| `opencode-go` | `deepseek-v4.1-flash-fast` | `0.15` | `0.60` | `0.003` | `https://models.dev/providers/opencode-go` | `No dedicated fast row on models.dev or the opencode-go models API; reference pricing from the opencode-go deepseek-v4.1-flash row (0.15/0.6/0.003)` |

## `models.dev` 与 `opencode-go` 官方接口核验结果

### 1. Google / `aistudio-local` 模型原始价目

本地缓存 `/home/cpf/.config/tokscale/cache/pricing-models-dev.json` 中 `data["google/gemini-4-neon"]`、`data["google/gemini-4-hydrogen"]`、`data["google/gemini-4-argon"]` 字段：

- `google/gemini-4-neon`：`input_cost_per_token = 0.000003`（`$3.0` / 1M）、`output_cost_per_token = 0.000015`（`$15.0` / 1M）、`cache_read_input_token_cost = 1.5E-7`（`$0.15` / 1M）。
- `google/gemini-4-hydrogen`：`input_cost_per_token = 0.0000015`（`$1.5` / 1M）、`output_cost_per_token = 0.0000075`（`$7.5` / 1M）、`cache_read_input_token_cost` 对应 `$0.075` / 1M。
- `google/gemini-4-argon`：`input_cost_per_token = 0.000004`（`$4.0` / 1M）、`output_cost_per_token = 0.00002`（`$20.0` / 1M）、`cache_read_input_token_cost = 2.0000000000000002E-7`（`$0.2` / 1M）。

### 2. `opencode-go` 官方模型清单与 `deepseek-v4.1-flash` 详情

2026-12-14 实测请求结果：

- `GET https://opencode.ai/inference/go/v1/models`：返回 `http_code=200`，共 `37` 个模型 ID（含 `deepseek-v4.1-flash`、`gemini-4-argon` 等），不含 `deepseek-v4.1-flash-fast`。
- `GET https://opencode.ai/zen/go/v1/models`：返回 `zen_go_http=200`（`50796` 字节），同样不含该 fast 变体。
- `GET https://opencode.ai/zen/go/v1/models/deepseek-v4.1-flash-fast` 与 `GET https://opencode.ai/inference/go/v1/models/deepseek-v4.1-flash-fast`：均返回 `404`。
- `opencode-go` 接口中的 `gemini-4-argon`：`cost.text.input.price = 4`，`cost.text.input.cache.read = 0.2`，`cost.text.output.price = 20`，`limit.context = 1048576`，`limit.output = 65536`。
- `opencode-go` 接口中的 `deepseek-v4.1-flash`：`cost.text.input.price = 0.15`，`cost.text.input.cache.read = 0.003`，`cost.text.output.price = 0.6`，`limit.context = 1000000`，`limit.output = 384000`；另附 `cost.multipliers`：`mon` 至 `fri` 在 UTC `01:00`–`04:00` 与 `06:00`–`10:00` 时段乘以 `factor: 2`；`go.monthly_usage` 为 `go: 100`、`go-plus: 200`、`go-teams: 105`。

### 3. `models.dev` 跨渠道 `deepseek-v4.1-flash-fast` 价格离散度

同日从 `/home/cpf/.config/tokscale/cache/pricing-models-dev.json` 与在线 `https://models.dev/api.json` 提取到的各渠道 `deepseek-v4.1-flash-fast`（按每百万 tokens：输入 / 输出 / 缓存读）：

| 渠道键 | 输入 | 输出 | 缓存读 |
|---|---:|---:|---:|
| `refuseless/deepseek-v4.1-flash-fast` | `0.01` | `0.08` | `0.002` |
| `commandcode/deepseek/deepseek-v4.1-flash-fast` | `0.16` | `0.58` | `0.016` |
| `lithosai/deepseek-ai/deepseek-v4.1-flash-fast` | `0.25` | `2` | `0.005` |
| `wally/deepseek-v4.1-flash-fast` | `0.275` | `1.2` | `0.006` |
| `concentrate/deepseek-v4-1-flash-fast` | `0.275` | `1.2` | `0.006` |
| `coralbricks/deepseek-v4.1-flash-fast` | `0.45` | `1.8` | `0.009` |
| `oathbreaker/oathbreaker-deepseek-v4.1-flash-fast` | `0.5` | `1.5` | `0.05` |
| `baseten/deepseek-ai/deepseek-v4.1-flash-fast` | `0.6` | `2.4` | `0.014` |
| `kilo/deepseek/deepseek-v4.1-flash-fast` | `0.6` | `2.4` | `0.014` |
| `vercel/deepseek/deepseek-v4.1-flash-fast` | `0.6` | `2.4` | `0.014` |

`models.dev` 中 `opencode-go` 节点仅含 `deepseek-v4.1-flash`（`0.15 / 0.6 / 0.003`），`opencode` 节点则有 `deepseek-v4.1-flash-ultra-fast`（`1.2 / 4.8 / 0.024`）、`deepseek-v4.1-flash-free`（`0 / 0 / 0`）与 `deepseek-v4.1-flash`（`0.12 / 0.48 / 0.0024`），均无 `opencode-go/deepseek-v4.1-flash-fast`。

## `opencode-go/deepseek-v4.1-flash-fast` 本地来源追踪

- `omp models find deepseek-v4.1-flash-fast` 返回 `No models matching "deepseek-v4.1-flash-fast"`。
- `/home/cpf/code-inside/agc/omp/agent/models.yml`、`/home/cpf/.config/opencode/opencode.jsonc`、`/home/cpf/.cache/opencode/models.json`、`/home/cpf/.omp/agent/models.db` 与 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-catalog` 均无 `opencode-go/deepseek-v4.1-flash-fast` 定义。
- 实际触发源位于会话文件 `/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-12T04-16-51-585Z_01a26877-cd81-7461-9fea-9d06ded57920.jsonl` 第 7 行：`"type":"model_change"`、`"timestamp":"2026-12-12T04:17:27.313Z"`、`"model":"opencode-go/deepseek-v4.1-flash-fast"`、`"role":"temporary"`、`"resolvedModelIsFallback":false`。

## 验证输出摘录

1. `jq empty /home/cpf/.config/tokscale/custom-pricing.json` 退出码 `0`。
2. `tokscale pricing explain --json --no-spinner`（退出码 `0`）中 `aistudio-local` 三项与 `opencode-go/deepseek-v4.1-flash-fast` 均返回 `priceSource: "Custom"`、`scope: "provider"`、`coverage: true`、`estimateStatus: "CurrentEstimate"`（其中 `aistudio-local` 条目数分别为 `gemini-4-argon` `13`、`gemini-4-hydrogen` `13`、`gemini-4-neon` `64`）。
3. 最终 `tokscale submit --week`（退出码 `0`，扫描耗时 `3.0s`）：
   - 无任何 `unpriced` 警告。
   - `Date range: 2026-11-18 to 2026-12-14`、`Active days: 14`、`Total tokens: 1,756,464,520`、`Total cost: $793.42`、`Clients: antigravity-cli, omp, opencode, senpi`、`Models: 20 models`。
   - `Submission ID: dab65a60-b0f7-431c-a466-30e63e625672`、`Profile totals`：`Total tokens: 86,845,164,345`、`Total cost: $49933.44`、`Active days: 372`。
