# tokscale 4.30.0：渠道归属、OpenCode 渠道名归一化与 AWS Quick 补价调查

> Source: 2026-12-31 本机 `tokscale 4.30.0` CLI 实测、`junhoyeo/tokscale` `v4.30.0` 源码、`/home/cpf/.config/tokscale/custom-pricing.json`、OpenCode 本地数据库与 `aws-quick2api` 模型目录及用量账本（仅汇总）、`models.dev` Google 价目与 Anthropic 标准 API 价目
> Collected: 2026-12-31
> Published: 2026-12-31

## 环境与触发背景

2026-12-31 的运行日志显示版本为 `tokscale 4.30.0`，月度和周度 `submit` 共报出以下 7 组 `unpriced` 警告：

- `copilot-api-chat/gemini-4-hydrogen`
- `antigravity-cli/gemini-4-carbon`
- `aws-quick-local/quick-balanced`、`aws-quick-local/quick-smart`、`aws-quick-local/quick-fast`
- `aws_quick_local/quick-balanced`、`aws_quick_local/quick-fast`

## v4.30.0 的渠道归属判定

- `tokscale pricing gemini-4-hydrogen` 与 `tokscale pricing gemini-4-carbon` 在省略 `--billing-provider` 或显式传入各自的 `copilot-api-chat` / `antigravity-cli` 渠道时，均可匹配到上游 Google 行。两条查询结果均为 `exactModelIdentity: true`、`priceConsensus: true`、`matchedProviderId: null`、`submissionSafe: false`。
- `google/gemini-4-hydrogen` 的输入 / 输出 / 缓存读单价为 `1.5` / `7.5` / `0.075`，`google/gemini-4-carbon` 为 `4.0` / `20.0` / `0.2`（美元 / 百万 tokens）。两条 Google 行均未提供 `cache_creation`，缺失不等于零价。
- [`crates/tokscale-core/src/pricing/lookup.rs`（230–266 行）](https://github.com/junhoyeo/tokscale/blob/v4.30.0/crates/tokscale-core/src/pricing/lookup.rs#L230-L266)：跨渠道命中模型名的 `ModelPart`、`ProviderPrefix` 匹配标为 `UnverifiedProviderIdentity`，即使只有一个候选也不能证明请求所指定的渠道。
- [`crates/tokscale-core/src/pricing/mod.rs`（823–947 行）](https://github.com/junhoyeo/tokscale/blob/v4.30.0/crates/tokscale-core/src/pricing/mod.rs#L823-L947)：`explain` 对这类匹配给出 `PartialEstimate` 和 `coverage: false`。
- [`crates/tokscale-cli/src/main.rs`（7665–7675 行）](https://github.com/junhoyeo/tokscale/blob/v4.30.0/crates/tokscale-cli/src/main.rs#L7665-L7675)：`submit` 报 `unpriced ... at $0.00: model price match does not establish the requested provider`，并把受影响日期标为 `cost-incomplete`。
- 补价前，`/home/cpf/.config/tokscale/custom-pricing.json` 的 `provider_overrides` 中 `copilot-api-chat` 仅有 `gemini-4-argon`、`gemini-4-neon`，缺 `gemini-4-hydrogen`；`antigravity-cli` 仅有 `gemini-4-neon`、`gemini-4-hydrogen`、`gemini-helium`，缺 `gemini-4-carbon`。

## OpenCode 展示名与原始计费渠道

- `/home/cpf/.local/share/opencode/opencode.db` 的 `session_message` 表中，所核对的 AWS Quick 记录的原始 `model.providerID` 均为 `aws-quick-local`。
- Tokscale OpenCode 解析器的 `provider_identity.rs` 将 `-` 归一化为 `_` 用于统计展示，因此可看到 `aws_quick_local`；计费所用的 `billingProviderId` 仍保留原始连字符 ID `aws-quick-local`。
- 只为 `aws-quick-local` 增加 3 条规则后，`tokscale submit --month --dry-run` 中 `aws-quick-local/*` 和 `aws_quick_local/*` 的共 5 组警告同时消失，不需要为下划线版重复维护规则。

## AWS Quick 动态路由与参考费率

`/home/cpf/code-inside/aws-quick2api/src/services/model-catalog.ts` 将 `quick-balanced`、`quick-smart`、`quick-fast` 定义为服务端动态路由档位。`/home/cpf/code-inside/aws-quick2api/usage-ledger.json` 中，`2026-12-26` 至 `2026-12-30` 的全部成功请求按档位汇总如下；这只是观察窗的路由结果，不是固定映射：

| 请求档位 | 成功次数 | 实际路由模型 |
|---|---:|---|
| `quick-balanced` | 243 | `claude-sonnet-5` |
| `quick-smart` | 94 | `claude-sonnet-5` |
| `quick-fast` | 241 | `claude-haiku-5-5` |

[Anthropic 标准 API 价目表](https://platform.claude.com/docs/en/about-claude/pricing)和 [Haiku 5.5 模型说明](https://platform.claude.com/docs/en/models/haiku-5-5/overview)的参考价（美元 / 百万 tokens），不是 AWS Quick 实际扣费：

| 模型与请求档位 | 输入 | 输出 | 缓存读 | 5m 缓存写 | 1h 缓存写 |
|---|---:|---:|---:|---:|---:|
| `claude-sonnet-5` | `2.0` | `10.0` | `0.2` | `2.5` | `4.0` |
| `claude-haiku-5-5`，单次请求 `<=100,000` tokens | `0.1` | `0.5` | `0.01` | `0.125` | `0.2` |
| `claude-haiku-5-5`，单次请求 `>100,000` tokens | `0.5` | `2.5` | `0.05` | `0.625` | `1.0` |

[`crates/tokscale-core/src/pricing/custom.rs`（176–270 行）](https://github.com/junhoyeo/tokscale/blob/v4.30.0/crates/tokscale-core/src/pricing/custom.rs#L176-L270)支持 1 小时缓存写字段 `cache_creation_input_token_cost_per_million_tokens_above_1hr`，但把所有 `*_above_100k_tokens` 字段硬编码为 `None`。因此 `quick-fast` 只能写基础价，不能用 `128k` / `200k` 分档字段冒充 `>100k`；单次请求超过 `100k` tokens 时仍按基础价计算，会低估参考费用。

## 新增 5 条 provider_overrides

以下是 `/home/cpf/.config/tokscale/custom-pricing.json` 末尾实写的 5 条规则。价格列单位为美元 / 百万 tokens，`—` 表示字段未写入，不是零价。配置的 `pricing` 字段对应关系：输入为 `input_cost_per_million_tokens`，输出为 `output_cost_per_million_tokens`，缓存读为 `cache_read_input_token_cost_per_million_tokens`，5m 缓存写为 `cache_creation_input_token_cost_per_million_tokens`，1h 缓存写为 `cache_creation_input_token_cost_per_million_tokens_above_1hr`。

| `provider_id` | `model_id` | 输入 | 输出 | 缓存读 | 5m 缓存写 | 1h 缓存写 | `source` |
|---|---|---:|---:|---:|---:|---:|---|
| `copilot-api-chat` | `gemini-4-hydrogen` | `1.5` | `7.5` | `0.075` | — | — | `https://models.dev/providers/google` |
| `antigravity-cli` | `gemini-4-carbon` | `4.0` | `20.0` | `0.2` | — | — | `https://models.dev/providers/google` |
| `aws-quick-local` | `quick-balanced` | `2.0` | `10.0` | `0.2` | `2.5` | `4.0` | `https://platform.claude.com/docs/en/about-claude/pricing` |
| `aws-quick-local` | `quick-smart` | `2.0` | `10.0` | `0.2` | `2.5` | `4.0` | `https://platform.claude.com/docs/en/about-claude/pricing` |
| `aws-quick-local` | `quick-fast` | `0.1` | `0.5` | `0.01` | `0.125` | `0.2` | `https://platform.claude.com/docs/en/about-claude/pricing` |

## 验收实测与重提语义

1. `python3 -m json.tool /home/cpf/.config/tokscale/custom-pricing.json` 退出 `0`。
2. `tokscale pricing validate-overrides --strict` 返回 `Custom pricing: valid (82 usable rules)`。
3. 对上述 5 条规则逐一运行 `tokscale pricing <model> --billing-provider <provider> --source custom --json --no-spinner`，均返回 `source: "Custom"`、`scope: "provider"`、`submissionSafe: true`。
4. `tokscale submit --month --dry-run` 退出 `0`；全部 7 组 `unpriced` 警告与 `Unpriced total` 行消失。
5. 服务端按 `day_key` 取 `GREATEST(existing, new)`。同日完整计价的新值更高时，按记载的 `GREATEST` 规则可补记；本次没有执行真实 `submit`，也没有实测历史金额是否变化。
