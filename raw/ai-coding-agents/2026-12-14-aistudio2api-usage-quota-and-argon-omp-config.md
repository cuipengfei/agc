# AIStudio2API 本机用量统计、Playground 额度面板核查、Gemini 4 四型号权限与 OMP Argon 配置（2026-12-14）

> Source: 本机 http://127.0.0.1:2048/api/usage、http://127.0.0.1:2048/v1beta/models?pageSize=200、/home/cpf/.omp/agent/models.yml（同步至 omp/agent/models.yml）、`omp models aistudio-local` 输出，以及 https://aistudio.google.com/docs/google-ai-plans 与 https://discuss.ai.google.dev 主题 #199806、#210752、#203148（2026-12-14 核查）
> Collected: 2026-12-14
> Published: 2026-12-14

## 1. 本机 GET /api/usage 用量记录（2026-12-14）

请求 `GET http://127.0.0.1:2048/api/usage?from=2026-12-14T12:51:01Z&to=2026-12-14T14:56:01Z`（`bucket_seconds: 300`，`generated_at: 2026-12-14T14:51:01.432469483Z`，`latest_at: 2026-12-14T14:51:01.168Z`）返回要点：

- `totals.requests`: `49`，`succeeded`: `49`，`failed`: `0`，`canceled`: `0`，`rate_limited`: `0`
- `totals.input_tokens`: `4994292`（即 `4,994,292`），`cached_tokens`: `4440410`（即 `4,440,410`），`reasoning_tokens`: `23220`（即 `23,220`），`reply_tokens`: `47901`（即 `47,901`），`total_tokens`: `5065413`（即 `5,065,413`）
- `cost`: `2.8655397500000004`（约 `$2.87`，`api_key_cost` 下 `<REDACTED_KEY_SUFFIX>: 2.8655397500000004`），`unpriced_models`: `["gemma-4-31b-it"]`
- `recent`: `minutes: 5`，`requests: 3`，`tokens: 540021`

说明：经 `127.0.0.1:2048` 发出的 AI Studio Playground 网页请求不会进入 Google Cloud 项目的 `/rate-limit?project=...` 页面，全部由本机 AIStudio2API 的 `/api/usage`（Web 控制台 Usage 页）统计。

## 2. 官方 Google AI Plans 文档与开发者论坛核查（2026-12-14）

`https://aistudio.google.com/docs/google-ai-plans`（2026-12-14 读取）原文要点：

- 网页每日额度重置方式：「Google AI Pro and Ultra subscriptions unlock paid models and higher daily rate limits across the Playground and Build interfaces, including the Code Assistant in Build mode. Daily allowances reset each day rather than using rolling windows.」
- 三档定性额度表：
  - `Free`：AI Studio daily quota 为 `Modest quota`，Model access 含 `Gemini 4 Hydrogen`，Monthly API credits 为 `None`。
  - `AI Pro`：AI Studio daily quota 为 `Higher quota`，Model access 含 `Gemini 4 Neon`、`Gemini Nano Banana 3`、`Lyria 3.5`，Monthly API credits 为 `$10/month`。
  - `AI Ultra`：AI Studio daily quota 为 `Highest quota`，Model access 含 `Gemini 4 Carbon` 与 `Gemini 4 Neon`，Monthly API credits 为 `$40/month (Ultra 5x) or $100/month (Ultra 20x)`。
- 用量监控页面仅面向付费或绑定的 API Key / 项目：
  - `https://aistudio.google.com/billing`：查看 promotional credits、到期日与 paid balance。
  - `https://aistudio.google.com/usage` 与 `https://aistudio.google.com/projects`：按 project 或 API key 查看请求量与费用。
  - `https://aistudio.google.com/spend`：设置月度 project spend cap。
- 订阅额度与 API credits 边界及 Ultra 30 天试点原文：「Your AI Studio subscription quota applies inside the Google AI Studio web interface. Personal Google AI Ultra subscribers also receive an added monthly allowance for eligible third-party coding agents during the fixed 30-day pilot (through January 9, 2027). Subscribing during this period does not affect your Google AI Ultra plan access to Google apps after the pilot. Claimed Google Cloud credits apply to Gemini API requests made with a paid API key, both in AI Studio and in external applications.」
- Gemini 4 型号档位权限原文：「Gemini 4 Hydrogen is available on all plans, including Free. Gemini 4 Neon is available on AI Pro and AI Ultra. Gemini 4 Carbon requires AI Ultra in AI Studio, or a paid API key.」

Google AI Developers Forum 近期主题（2026-12-14 检索）：

- 主题 `#199806/9`（`2026-11-12`）：「The Dashboard does not show limits for the Playground. The Dashboard only shows limits for the API.」
- 主题 `#210752`（2026-12，距检索 6 天前）：「Since AI Studio still has no usage meter and no published daily token limits (even on $99.99/mo Ultra), I got tired of guessing by message count and actually measured them using the `tokenCount` metadata inside Google Drive’s prompt JSON files...」
- 主题 `#203148`（2026-11）：「Right now there is no way for a paying user to distinguish “my quota is exhausted” from “the service is down.” The Usage dashboard explicitly says it covers the API only, not Playground.」

## 3. 本机 Pro 账户 `/v1beta/models` 中 Gemini 4 四型号元数据对照（2026-12-14）

从 `GET http://127.0.0.1:2048/v1beta/models?pageSize=200` 提取的四项基础模型（不含 `-search`）字段：

- `models/gemini-4-hydrogen`（`displayName: "Gemini 4 Hydrogen"`）：`channels: ["playground"]`、`accessModes: null`、`paid: null`、`inputTokenLimit: 1048576`、`outputTokenLimit: 65536`、`thinking: true`、`thinkingLevels: ["LOW", "MEDIUM", "HIGH", "EXTRA_HIGH"]`、`defaultThinkingLevel: "HIGH"`、`supportedGenerationMethods: ["generateContent", "countTokens"]`。
- `models/gemini-4-neon`（`displayName: "Gemini 4 Neon"`）：`channels: ["playground"]`、`accessModes: [1, 3]`、`paid: true`、`inputTokenLimit: 1048576`、`outputTokenLimit: 65536`、`thinking: true`、`thinkingLevels: ["LOW", "MEDIUM", "HIGH", "EXTRA_HIGH"]`、`defaultThinkingLevel: "HIGH"`、`supportedGenerationMethods: ["generateContent", "countTokens"]`。相对 `gemini-4-argon` 多出能力项 `capability_code_48` 与 `code_assistant`。
- `models/gemini-4-argon`（`displayName: "Gemini 4 Argon"`）：`channels: ["playground"]`、`accessModes: [1, 3]`、`paid: true`、`inputTokenLimit: 1048576`、`outputTokenLimit: 32768`、`thinking: true`、`thinkingLevels: ["LOW", "MEDIUM", "HIGH"]`、`defaultThinkingLevel: "MEDIUM"`、`supportedGenerationMethods: ["generateContent", "countTokens"]`。在 AI Pro 账户 Playground 下可直接调用，输出上限为 `32768` 且仅 3 档思考（无 `EXTRA_HIGH`）。
- `models/gemini-4-carbon`（`displayName: "Gemini 4 Carbon"`）：`channels: null`、`accessModes: [1, 4]`、`paid: true`（列入 `/api/accounts` 不可调用的 4 个模型，AI Pro 账户无法在 Playground 调用）。

## 4. OMP `aistudio-local` 接入 `gemini-4-argon` 与验证（2026-12-14）

在 `/home/cpf/.omp/agent/models.yml`（并通过 `agc_sync.pull.run` 单条目同步至 `omp/agent/models.yml`）的 `providers.aistudio-local.models` 下新增 `gemini-4-argon`：

- `id: gemini-4-argon`
- `compactionModel: copilot-api/gpt-6.1-terra`
- `name: Gemini 4 Argon (AI Studio)`
- `reasoning: true`
- `thinking`: `mode: effort`，`efforts: [low, medium, high]`
- `input`: `[text, image]`
- `contextWindow: 1048576`
- `maxTokens: 32768`

`omp models aistudio-local` 验证输出（`aistudio-local (3)`）：

- `gemini-4-argon`：context `1M`、max-out `33K`、thinking `low,medium,high`、images `yes`
- `gemini-4-hydrogen`：context `1M`、max-out `66K`、thinking `minimal,low,medium,high`、images `yes`
- `gemini-4-neon`：context `1M`、max-out `66K`、thinking `minimal,low,medium,high`、images `yes`

配置完成后，用户将当前 OMP 会话实时切换至 `aistudio-local/gemini-4-argon` 并正常完成对话回合。
