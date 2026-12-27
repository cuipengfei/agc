# GitHub Copilot Business 上游 33 模型目录、vscModelF、gpt-5.4-nano 与 gpt-41-copilot 实测记录

> Source: 直连 `https://api.business.githubcopilot.com/models` 与本机 `http://127.0.0.1:4142/v1/models` 探测；`gpt-5.4-nano` 与 `gpt-41-copilot` 实时请求实测；VS Code `microsoft/vscode#338809`、Microsoft MAI Code 2 Model Card（`https://microsoft.ai/pdf/MAI-Code-2-And-MAI-Code-2-Flash-Model-Card.pdf?v=2`）与公告（`https://microsoft.ai/news/introducing-mai-code-2-and-mai-code-2-flash/`）、Satyajit Ghana 拆解（`https://ai.satyajit.si/articles/mai-code-2.md`）、GitHub Changelog（`https://blog.github.com/changelog/2025-08-27-copilot-code-completion-now-uses-the-gpt-4-1-copilot-model/`）
> Collected: 2026-12-27
> Published: Unknown

## 1. 探测上下文与鉴权条件（2026-12-27T11:38:44Z）

- **选定运行实例**：`127.0.0.1:4142`（PID `3727924`，启动命令 `bun src/main.ts start -g <REDACTED> -p 4142 -a business -M -F`；未探测同机其余 `4143–4146` 与路由 `4139/4140`）。
- **身份与凭据**：使用端口 `4142` 进程的 `-g` GitHub token，未设置 `COPILOT_API_OAUTH_APP`（默认 VS Code Copilot Chat OAuth app）。
- **账户与上游路由**：`GET https://api.github.com/copilot_internal/user` 与 `GET https://api.github.com/copilot_internal/v2/token` 均返回 `200`，账户计划 `business`（SKU `copilot_for_business_seat_quota`，`token_based_billing: true`），`endpoints.api` 为 `https://api.business.githubcopilot.com`。
- **请求头与版本**：`vscode/1.150.0`、`copilot-chat/0.78.0`，token exchange 使用 `x-github-api-version: 2025-04-01`，`/models` 使用 `x-github-api-version: 2026-08-01` 与 `model-access` intent headers，HTTP `200`，无生成扣费。
- **目录总量与过滤对比**：
  - 上游原始 `GET https://api.business.githubcopilot.com/models` 返回 **33 个模型**（`model_picker_enabled: true` 12 个，`model_picker_enabled: false` 21 个，`policy.state === "disabled"` 0 个）。尝试 `?include_disabled=true`、`?all=true` 与历史 API 版本（`2025-05-01`、`2025-10-01`）均返回完全相同的 33 个模型；服务端组织策略静默剔除的条目不会出现在响应中。
  - 按本机 `copilot-api` 仓库 `filterCopilotModels` 与发现层逻辑，本地 `http://localhost:4142/v1/models` 筛掉 16 个隐藏旧/内部模型（15 个隐藏 Chat 模型 + 1 个 `completion` 模型 `gpt-41-copilot`），并额外补充 1 个内置静态图像模型 `github-copilot/gpt-image-2.5-flare`，共返回 **18 个模型**。

## 2. 上游 33 模型分组清单（以及本地静态补充 1 项）

定价为原始 `billing.token_prices.default`（每 `1,000,000` token 的输入 / 输出 / 缓存读 / 缓存写，单位与上游字段原值一致）。

### 2.1 对话模型 — Picker 启用（12 个，本地 `/v1/models` 全量暴露）

1. **OpenAI（7 个，均走 `/responses`、`ws:/responses`，均带 `10%` `auto_discount`）**

| 模型 ID | 显示名 | 档位 / 价格档 | Policy | 上下文 / 最大输出 | Reasoning Effort | 默认单价（In / Out / CacheR / CacheW） | 备注 |
|---|---|---|---|---|---|---|---|
| `gpt-6.3-astra` | GPT-6.3 Astra | `powerful` / `very_high` | 无 | 1,050k / 128k | low–max | 800 / 4000 / 40 / 1000 | >272k 长上下文加价（1600 / 6000） |
| `gpt-6-astra` | GPT-6 Astra | `powerful` / `very_high` | `enabled` | 1,050k / 128k | low–max | 1000 / 5000 / 100 / 1250 | >272k 长上下文加价（2000 / 7500） |
| `gpt-6.2-sol` | GPT-6.2 Sol | `powerful` / `medium` | 无 | 1,050k / 128k | low–max | 200 / 1000 / 10 / 250 | >272k 长上下文加价（400 / 1500） |
| `gpt-6.1-sol` | GPT-6.1 Sol | `powerful` / `medium` | `enabled` | 1,050k / 128k | low–max | 200 / 1000 / 10 / 250 | >272k 长上下文加价（400 / 1500） |
| `gpt-6.1-terra` | GPT-6.1 Terra | `versatile` / `low` | 无 | 1,000k / 128k | low–max | 100 / 500 / 5 / 125 | >272k 长上下文加价（200 / 750） |
| `gpt-6-luna` | GPT-6 Luna | `lightweight` / `low` | `enabled` | 1,000k / 128k | none–max | 10 / 50 / 1 / 12.5 | >272k 长上下文加价（20 / 75），含 free 档 |
| `gpt-5.3-codex` | GPT-5.3-Codex | `powerful` / `medium` | 无 | 400k / 128k | low–xhigh | 175 / 1400 / 17.5 / 0 | `is_chat_default: true`、`is_chat_fallback: true` |

2. **Google（3 个，均走 `/chat/completions`，无 `auto_discount`）**

| 模型 ID | 显示名 | 档位 / 价格档 | Policy | 上下文 / 最大输出 | Reasoning Effort | 默认单价（In / Out / CacheR / CacheW） | 备注 |
|---|---|---|---|---|---|---|---|
| `gemini-4-carbon` | Gemini 4 Carbon | `powerful` / `high` | 无 | 1,000k / 64k | low–high | 400 / 2000 / 20 / 0 | 长上下文同价（上限 936k prompt） |
| `gemini-4-neon` | Gemini 4 Neon | `versatile` / `medium` | 无 | 1,048k / 65k | low–xhigh | 300 / 1500 / 15 / 0 | 长上下文同价（上限 983k prompt） |
| `gemini-4-hydrogen` | Gemini 4 Hydrogen | `versatile` / `medium` | 无 | 1,048k / 65k | low–xhigh | 150 / 750 / 7.5 / 0 | 含 pro 档 |

3. **Microsoft（2 个，均走 `/responses`、`ws:/responses`，`family: "vscModelF"`）**

| 模型 ID | 显示名 | 档位 / 价格档 | Policy | 上下文 / 最大输出 | Reasoning Effort | 默认单价（In / Out / CacheR / CacheW） | 备注 |
|---|---|---|---|---|---|---|---|
| `mai-code-2` | MAI Code 2 | `powerful` / `low` | `enabled` | 1,050k / 128k | low–max | 100 / 500 / 5 / 0 | 50% promo 至 `2027-05-18`，`10%` `auto_discount` |
| `mai-code-2-flash` | MAI Code 2 Flash | `lightweight` / `low` | `enabled` | 1,050k / 128k | low–max | 10 / 50 / 1 / 0 | 50% promo 至 `2027-05-18`，`10%` `auto_discount`，含 free 档 |

### 2.2 对话模型 — Picker 隐藏（15 个，本地 `/v1/models` 默认过滤）

1. **新代隐藏模型（OpenAI，1 个）**：`gpt-5.4-nano`（`GPT-5.4 nano`，端点 `/responses`、`ws:/responses`，无 policy，400k / 128k，`none–xhigh`，`batch_size: 0` 单价全 0，支持 vision，`picker_cat: "versatile"`）。
2. **旧代与快照别名（Azure OpenAI，14 个，上游未返回 `supported_endpoints`）**：
   - `gpt-4.1`（`gpt-4.1-2025-04-14`，`enabled`，128k / 16k，`batch_size: 0`，含 `model_pending_deprecation` 计划 `2026-06-01` 弃用，`auto_discount: 0.1`）与 `gpt-4.1-2025-04-14`
   - `gpt-4o`、`gpt-4o-2024-11-20`、`gpt-4o-2024-08-06`、`gpt-4o-2024-05-13`、`gpt-4-o-preview`（128k / 4k–16k，`batch_size: 0`）
   - `gpt-4o-mini`、`gpt-4o-mini-2024-07-18`（128k / 4k，`batch_size: 0`）
   - `gpt-4-0125-preview`（128k / 4k，1000 / 3000 / 0 / 0）
   - `gpt-4`、`gpt-4-0613`（32k / 4k，250 / 1000 / 125 / 0）
   - `gpt-3.5-turbo`、`gpt-3.5-turbo-0613`（16k / 4k，`batch_size: 0`）

### 2.3 非对话专用模型（6 个）与仅本地静态注入条目（1 个）

- **本地可见的 5 个非对话模型**（虽 `model_picker_enabled: false` 仍保留）：
  - `decisions`：`gpt-6-luna-decisions`（OpenAI，`/v1/decisions`，ctx 1,000k，需 `agent-host` GitHub token）、`microsoft-decision-1-1`（Microsoft，`/v1/systemone`，原生用 Copilot token、经统一 `/v1/decisions` 自动转换用 GitHub token）
  - `embeddings`：`text-embedding-3-small`、`text-embedding-3-small-inference`、`text-embedding-ada-002`（Azure OpenAI，`max_inputs: 512`，`batch_size: 0`）
- **被本地过滤的 1 个补全模型**：`completion` 类型 `gpt-41-copilot`（GPT-4.1 Copilot，Azure OpenAI，`family: gpt-4.1`，不带 `x-github-api-version` 时上游不返回；单价 200 / 800 / 50 / 0 每 1M token）。
- **仅本地代理注入的静态目录条目（1 个）**：`github-copilot/gpt-image-2.5-flare`（`image` 类型，仅在本地 `http://localhost:4142/v1/models` 静态目录补充，不在上游 `/models` 响应中）。

## 3. 专题核查：`vscModelF`、MAI Code 2 定位、`gpt-5.4-nano` 与 `gpt-41-copilot`

### 3.1 `family: "vscModelF"` 与 MAI Code 2 系列规格

- `vscModelF` 是 VS Code Copilot Chat 源码用于给内部/新发布模型配专属系统提示词和工具定义的内部代号标签（`vscModelA`、`vscModelC`、`vscModelD`、`vscModelF`），并非模型架构名；服务端 `/models` 返回 `family: "vscModelF"` 时，VS Code 的 `isVSCModelF()` 为其挂载 `VSCModelPromptF` 提示词与编辑工具格式（见 `microsoft/vscode#338809`）。
- 2026-11-17 发布的稀疏 MoE 编程模型：`MAI Code 2` 约 2.8T 总参 / 80B 激活，`MAI Code 2 Flash` 约 398B 总参 / 12B 激活。以下自测分数来自微软 MSBench + GitHub Copilot CLI（`max` 推理档，RL 在 Copilot CLI / VS Code 环境完成，缺 Artificial Analysis / Vals.ai 独立复测）：

| 基准 | MAI Code 2 Flash | MAI Code 2 | GPT-6 Luna | Claude Haiku 5.5 | GPT-6.1 Sol | Claude Opus 5.5 |
|---|---|---|---|---|---|---|
| DeepSWE 1.1 | 59.9% | 73.2% | 59.6% | 46.0% | 74.6% | 69.0% |
| Terminal-Bench 2.1 | 78.3% | 84.6% | 69.3% | 73.4% | 85.0% | 78.7% |
| SWE Atlas（读大仓+单测+重构） | 44.8% | 43.1% | 36.4% | 42.1% | 47.4% | 57.5% |
| FrontierCode v1.1 | 未公布 | 52.0% | — | — | 49.4% | 56.0% |
| Terminal-Bench 4.0（最难终端） | 2.5% | 26.3% | 12.6%（AA） | 32.8%（AA） | 56.1%（AA） | 59.6%（AA） |

- `mai-code-2` 原价与 `gpt-6.1-terra` 一致（100 / 500），2027-05-18 前半价促销（50 / 250），实测 token 消耗约为 Sol 的 1.2–2.0 倍；Model Card 注明其“对齐度接近 GPT-5.6 Sol，弱于 GPT-6”且“未针对超长程难题调优”。`mai-code-2-flash` 原价 10 / 50，促销半价 5 / 25，是 `gpt-6.1-terra` 的 1/20，Copilot 上最低仅支持 `reasoning_effort: "low"`。

### 3.2 `gpt-5.4-nano` 实测（2026-12-27T11:45:05Z）

使用端口 `4142` 对应 business 账户 token，请求 `Reply with exactly: hi`（`reasoning.effort: "none"`）：

- **直连上游 `POST https://api.business.githubcopilot.com/responses`**：HTTP `200 OK`，耗时 `2272ms`，响应模型 ID `gpt-5.4-nano-2026-03-17`，返回 `"hi"`（`input_tokens: 11`、`output_tokens: 5`）；`copilot_usage.total_nano_aiu: 0`，`token_details` 四项 `cost_per_batch` 全为 `0`。
- **本地代理 `POST http://localhost:4142/v1/responses`**：HTTP `400 Bad Request`，耗时 `4ms`，报错 `This model does not support the responses endpoint. Please choose a different model.`；原因是 `model_picker_enabled: false` 被本地 `src/services/copilot/models-cache.ts:38` 的 `filterCopilotModels()` 滤出缓存，本地路由查不到其 `supported_endpoints: ["/responses"]` 元数据。

### 3.3 `gpt-41-copilot` 用途与端点边界

- 为 VS Code 编辑器 Inline Completions / Ghost Text 的默认云端 FIM 补全模型（GitHub Changelog 2025-08-27 与 VS Code 源码 `extensions/copilot/src/lib/vscode-node/test/getInlineCompletions.spec.ts`），走 `/v1/engines/gpt-41-copilot/completions`（与 Next Edit Suggestions 分开）。
- 同会话补测：流式代码补全请求返回 `a + b`，但带工具调用的 `/responses` 请求返回 HTTP `400`，提示该模型不支持此请求。
