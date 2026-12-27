# Copilot Business 上游全量目录、本地过滤与新模型实测定位

> Sources: 本机 `:4142` 对应的 GitHub Copilot Business 上游 `/models` 与本地 `/v1/models` 探测, 2026-12-27; `gpt-5.4-nano` 与 `gpt-41-copilot` 实时请求实测, 2026-12-27; Microsoft MAI Code 2 Model Card / 公告 / Satyajit Ghana 拆解与 `microsoft/vscode#338809`, 2026-11-17 至 2026-12-27; GitHub Changelog, 2025-08-27; gpt-41-copilot FIM 与 OMP 适配核查, 2026-12-27 至 2026-12-28
> Raw: [GitHub Copilot Business 上游 33 模型目录、vscModelF、gpt-5.4-nano 与 gpt-41-copilot 实测记录](../../raw/copilot-gateway/2026-12-27-business-upstream-models-vscmodelf-nano-and-41-copilot.md); [VS Code Copilot 隐藏上游 API 盘点、proxy/models、配额头与 FIM 实测记录](../../raw/copilot-gateway/2026-12-28-vscode-copilot-hidden-apis-proxy-models-fim-and-quota-probe.md)
> Updated: 2026-12-28

## Overview

`2026-12-27T11:38:44Z` 直连 `4142` 实例（Copilot Business 账户）上游 `GET https://api.business.githubcopilot.com/models`，共返回 **33 个模型**（`model_picker_enabled: true` 12 个、隐藏 21 个、`policy.state: "disabled"` 0 个）；经本机 `copilot-api` 的 `filterCopilotModels()` 滤除 16 个隐藏条目并补充 1 个静态图像条目 `github-copilot/gpt-image-2.5-flare` 后，本地 `/v1/models` 对外暴露 **18 个模型**。这次盘点补齐了三个长期未测清的条目边界：`gpt-5.4-nano`（直连 `200` 且计费字段为 `0`，走本地网关因被过滤而 `400`）、`gpt-41-copilot`（VS Code Ghost Text FIM 专用模型，拒绝 `/responses` 工具调用）以及微软 `mai-code-2` / `mai-code-2-flash` 的 `family: "vscModelF"` 提示词代号机制。

## 上游 33 模型 vs 本地 18 模型的过滤边界

探测条件：使用绑定端口 `4142`（PID `3727924`）的 Business 账户 `-g` token 与默认 VS Code Copilot Chat OAuth app（`vscode/1.150.0`、`copilot-chat/0.78.0`、`x-github-api-version: 2026-08-01`）。带 `?include_disabled=true`、`?all=true` 与历史 API 版本（`2025-05-01`、`2025-10-01`）均返回同一份 33 模型列表；服务端策略静默剔除的模型不会出现在 `/models` 响应中。

| 类别 | 上游数量 | 本地 `/v1/models` | 代表条目与过滤规则 |
|---|---:|---:|---|
| Picker 启用 Chat（OpenAI） | 7 | 全保留（7） | `gpt-6.3-astra`、`gpt-6-astra`、`gpt-6.2-sol`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-luna`、`gpt-5.3-codex`（均走 `/responses`、`ws:/responses`，带 `10%` `auto_discount`） |
| Picker 启用 Chat（Google） | 3 | 全保留（3） | `gemini-4-carbon`、`gemini-4-neon`、`gemini-4-hydrogen`（均走 `/chat/completions`，无 `auto_discount`） |
| Picker 启用 Chat（Microsoft） | 2 | 全保留（2） | `mai-code-2`、`mai-code-2-flash`（均走 `/responses`、`ws:/responses`，`family: "vscModelF"`，带 50% promo 至 `2027-05-18` 与 `10%` `auto_discount`） |
| Picker 隐藏 Chat（新代） | 1 | 滤除（0） | `gpt-5.4-nano`（`/responses`、`ws:/responses`，400k/128k，`none–xhigh`，`batch_size: 0` 单价全 0） |
| Picker 隐藏 Chat（旧代快照） | 14 | 滤除（0） | `gpt-4.1`（含 `2026-06-01` 弃用提示）、`gpt-4o`、4o-mini、GPT-4/4-Turbo、GPT-3.5 等 Azure OpenAI 快照 |
| 非对话 `decisions` / `embeddings` | 5 | 全保留（5） | `gpt-6-luna-decisions`、`microsoft-decision-1-1` 与 3 个 `text-embedding-*` 条目 |
| 非对话 `completion` | 1 | 滤除（0） | `gpt-41-copilot`（不带 `x-github-api-version` 时上游也不返回） |
| 静态图像条目 | 0 | 本地补充（1） | `github-copilot/gpt-image-2.5-flare`（仅本地静态目录补充，不在上游 `/models` 中） |

## 隐藏 Chat 模型 `gpt-5.4-nano`：直连零计费 vs 本地 400

`2026-12-27T11:45:05Z` 以同一 Business 账户 token 执行 `Reply with exactly: hi`（`reasoning.effort: "none"`）对照实测：

- **直连上游 `POST https://api.business.githubcopilot.com/responses`**：返回 HTTP `200 OK`（耗时 `2272ms`，实际响应 ID `gpt-5.4-nano-2026-03-17`），输出 `"hi"`（`input_tokens: 11`、`output_tokens: 5`），且 `copilot_usage.total_nano_aiu` 与 `token_details` 四项 `cost_per_batch` 全部为 `0`。
- **经本地代理 `POST http://localhost:4142/v1/responses`**：4ms 即返回 HTTP `400 Bad Request`（`This model does not support the responses endpoint. Please choose a different model.`）。根因是 `model_picker_enabled: false` 使其在 `src/services/copilot/models-cache.ts:38` 被 `filterCopilotModels()` 滤除，本地路由查不到其 `supported_endpoints: ["/responses"]` 元数据。

`total_nano_aiu: 0` 仅在已测 Business 账户与当前上游策略下成立，上游可随时变更隐藏模型放行或费率。它在 OMP Magic Edit 中的实际编辑表现与局限见 [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)。

## 代码补全模型 `gpt-41-copilot` 的用途与限制

`gpt-41-copilot`（200 / 800 / 50 / 0 每 1M token）是 VS Code 官方 Copilot 编辑器内灰色幽灵补全（Inline Completions / Ghost Text）的默认云端 FIM 模型（GitHub Changelog `2025-08-27`；VS Code `getInlineCompletions.spec.ts`），独立于 Next Edit Suggestions，走专门的补全路径 `/v1/engines/gpt-41-copilot/completions`。

实测确认其流式代码补全请求可返回 `a + b`，但携带工具调用的 `/responses` 请求被上游直接以 HTTP `400` 拒绝（不支持），因此不能用于对话或 OMP Magic Edit，`copilot-api` 对其进行过滤符合协议能力边界。

直连 `${proxy}/v1/engines/gpt-41-copilot/completions` 在 `stream: true` 时成功（热请求 `556ms`–`630ms`，冷请求 `1820ms` / `1916ms`），`stream: false` 时返回 HTTP `400`；响应缺少标准 OpenAI 元数据、usage 字段及配额头，也不适合 OMP 本地输入预测（`spelling.autocomplete`）。详见 [VS Code Copilot 隐藏上游 API、proxy/models 与 FIM / 配额头实测评估](vscode-copilot-hidden-apis-proxy-models-and-fim.md)。

## `vscModelF` 与 MAI Code 2 系列规格定位

- **`family: "vscModelF"` 的含义**：它是 VS Code Copilot Chat 源码（`microsoft/vscode#338809`）用来为内部/新上线模型挂载专属提示词与工具格式的代号（类似 `vscModelA`、`vscModelC`、`vscModelD`、`vscModelF`），并非模型架构名。服务端返回该 `family` 时，客户端 `isVSCModelF()` 会自动匹配 `VSCModelPromptF` 提示词并让 `mai-code-2` 与 `mai-code-2-flash` 共用同一套模板。
- **规格与微软自测基准**：`mai-code-2`（约 2.8T 总参 / 80B 激活）与 `mai-code-2-flash`（约 398B 总参 / 12B 激活）于 `2026-11-17` 发布，均为稀疏 MoE。以下分数出自微软 MSBench + Copilot CLI 自测（开 `max` 推理档，RL 在 Copilot CLI / VS Code 环境训练，缺独立第三方榜单复测）：
  - `mai-code-2` 在常规任务（DeepSWE 1.1 `73.2%`、Terminal-Bench 2.1 `84.6%`）接近 `gpt-6.1-sol`（`74.6%` / `85.0%`），但在 SWE Atlas（`43.1%`）与 Terminal-Bench 4.0（`26.3%`）明显落后顶级旗舰（Opus 5.5 为 `57.5%` / `59.6%`）；Model Card 注明其对齐度接近 GPT-5.6 Sol、弱于 GPT-6，实测 token 消耗约为 Sol 的 1.2–2.0 倍，原价与 `gpt-6.1-terra` 相同（100 / 500），`2027-05-18` 前半价促销（50 / 250）。
  - `mai-code-2-flash` 在三项日常编程基准（DeepSWE `59.9%`、Terminal-Bench 2.1 `78.3%`、SWE Atlas `44.8%`）均优于 `gpt-6-luna`（`59.6%` / `69.3%` / `36.4%`），原价 10 / 50、促销 5 / 25，在 Copilot 上最低仅支持 `reasoning_effort: "low"`。

## See Also

- [VS Code Copilot 隐藏上游 API、proxy/models 与 FIM / 配额头实测评估](vscode-copilot-hidden-apis-proxy-models-and-fim.md)
- [GPT-6 Luna 与 Sol 三宿主接入记录](gpt-6-luna-sol-config.md)
- [sticky-router 模型目录与重启状态](sticky-router-model-discovery-and-restart.md)
- [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)
- [Copilot 决策模型的计费信号：目录 0 单价与预览期额度实测](copilot-decision-models-billing.md)
