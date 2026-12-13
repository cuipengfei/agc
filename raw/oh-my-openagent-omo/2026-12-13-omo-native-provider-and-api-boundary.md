# OMO Native 的 provider 结构、认证绑定与路由改动（2026-12-13）

> Source: 本机 `omo-ai` 5.1.108 / Senpi 2026.12.12 安装与 `~/.omo/` 配置，2026-12-13；仓库脱敏副本 `omo/agent/models.json`、`omo/agent/settings.json`、`omo/omo.jsonc`、`omo/agent/mcp.json`
> Collected: 2026-12-13
> Published: Unknown

## 版本

本机 `omo-ai@5.1.108`，引擎 Senpi 2026.12.12。

## models.json 的 provider 结构

`~/.omo/agent/models.json` 的 `providers.<名>` 每项有 `baseUrl`、`api`、`apiKey`、`compat`、`models`。`models` 是数组，每项含 `id`、`name`、`reasoning`、`input`、`contextWindow`、`maxTokens`、`promptCache`、`cost`。

改后 provider：

| provider | baseUrl | api | 模型 |
|---|---|---|---|
| `copilot-api` | `http://localhost:4140/v1` | `openai-responses` | `gpt-5.3-codex` 272000/24000；`gpt-6-luna` 1000000/128000；`gpt-6.1-sol` 400000/55000；`gpt-6.1-terra` 400000/55000；`gpt-6-astra` 400000/58000 |
| `copilot-api-chat` | `http://localhost:4140/v1` | `openai-completions` | `gemini-3.8-flash` 1048576/65536；`gemini-4-argon` 1048576/65536 |
| `kimi-claw` | `https://agent-gw.kimi.com/coding` | `anthropic-messages` | `k3d1-agent`、`k3-agent`、`k2d8-preview`，均 262144/32768 |
| `sensenova` | `https://token.sensenova.cn/v1` | `openai-completions` | `deepseek-v4-flash`、`deepseek-flash`、`deepseek-v4.1-flash`、`glm-5.2`、`glm-5.3`、`kimi-k3`、`sensenova-6.8-flash`、`sensenova-6.8-flash-lite`、`sensenova-u1.5-lite`（上限分别为 1048576/65536、1048576/131072、262144/65536 三组） |
| `aistudio-local` | `http://127.0.0.1:2048/v1beta` | `google-generative-ai` | `gemini-4-neon`、`gemini-4-hydrogen`，1048576/65536，`apiKey: "${AISTUDIO2API_KEY}"` |
| `gemini-web-local` | `http://127.0.0.1:8083/v1` | `openai-completions` | `gemini-4-neon`、`gemini-4-hydrogen`、`gemini-4-carbon`，1048576/65536，`apiKey: "${GEMINI_WEB2API_KEY}"` |

旧的 `4140`、`c8787`、`4140-chat`、`c8787-chat` 四个重复 provider 已删除。`deepseek` 经合并校验补了 `deepseek-v4-flash` 与 `deepseek-v4-flash-vision-exp`，内置 `baseUrl`、`api` 与认证不变。

## api 字段不是枚举

Senpi 的 `ModelConfig.parse` 对 `api` 只要求非空字符串，没有内置取值集合（不是 enum）。写 `openai-decisions`、`typesafe` 这类字符串能通过 schema，但运行时代码没有对应聊天/判定实现。因此 `gpt-6-luna-decisions` 与 `microsoft-decision-1-1` 不放进 OMO 的 `models.json`；本次只把它们配进 OpenCode。

## 认证与默认值

- `~/.omo/agent/auth.json` 的 provider 键必须与 `models.json` 同名。改动前登记着 `4140`、`4140-chat`，改名后移除这两个悬空键，保留 `opencode-go`、`deepseek`、`kimi-coding`、`openrouter`。
- `~/.omo/agent/settings.json`：`defaultProvider` 为 `copilot-api`，`defaultModel` 为 `gpt-6.1-sol`，`enabledModels` 为 `["copilot-api/*", "copilot-api-chat/*", "kimi-claw/*", "sensenova/*", "aistudio-local/*", "gemini-web-local/*", "opencode/*", "opencode-go/*", "kimi-coding/*", "deepseek/*", "openrouter/*"]`。
- `enabledModels` 是通配过滤；只改 `models.json` 而漏掉这里，新 provider 会被过滤掉。

## omo.jsonc 的路由面

`[native]` 的 categories 用 `models` 数组加 `reasoning`，例如 `architect`：`["copilot-api/gpt-6.1-sol", "copilot-api/gpt-6.1-terra"]`、`reasoning: "high"`；`explore`：`["copilot-api/gpt-6-luna", "copilot-api/gpt-6.1-terra"]`、`reasoning: "low"`。9 个 category 为 `architect`、`ultrabrain`、`artistry`、`visual-engineering`、`unspecified-high`、`quick`、`unspecified-low`、`writing`、`deep`；2 个具名 agent 为 `explore`、`librarian`。

| category / agent | models 数组 | reasoning |
|---|---|---|
| `architect` | `copilot-api/gpt-6.1-sol`、`copilot-api/gpt-6.1-terra` | high |
| `ultrabrain` | `copilot-api/gpt-6.1-sol`、`copilot-api/gpt-6.1-terra` | medium |
| `artistry` | `copilot-api/gpt-6.1-terra`、`copilot-api/gpt-6-luna` | medium |
| `visual-engineering` | `copilot-api/gpt-6.1-terra`、`copilot-api/gpt-6-luna` | medium |
| `unspecified-high` | `copilot-api/gpt-6.1-sol`、`copilot-api/gpt-6.1-terra` | high |
| `quick` | `copilot-api/gpt-6-luna`、`copilot-api/gpt-6.1-terra` | low |
| `unspecified-low` | `copilot-api/gpt-6-luna`、`copilot-api/gpt-6.1-terra` | low |
| `writing` | `copilot-api/gpt-6-luna`、`copilot-api/gpt-6.1-terra` | low |
| `deep` | `copilot-api/gpt-6.1-sol`、`copilot-api/gpt-6.1-terra` | medium |
| `explore`（agent） | `copilot-api/gpt-6-luna`、`copilot-api/gpt-6.1-terra` | low |
| `librarian`（agent） | `copilot-api/gpt-6-luna`、`copilot-api/gpt-6.1-terra` | low |

`[opencode]` 块有 11 个 agent 与 8 个 category，均写成 `copilot-api/gpt-6.1-sol`、`copilot-api/gpt-6.1-terra`、`copilot-api/gpt-6-luna` 三种之一；`background_task.providerConcurrency` 的键从 `"4140"` 改为 `"copilot-api"`，值为 5。

## OpenCode 宿主侧的加载版本

- 全局 `@opencode/cli` 2.5.1；`/api/plugin?location[directory]=…` 报 `oh-my-openagent` 5.1.108（active）。早先服务加载的是 5.1.48，重启后才变成 5.1.108。
- `[opencode]` 块在 OpenCode 2.5.1 下只提供通知适配，不运行完整编排。

## 验证

- Senpi `ModelConfig.parse` 对改后文件 0 警告；`ModelRegistry` 全部新模型注册，`hasConfiguredAuth` 为 `true`。
- scope resolver 解析出 189 个模型、0 条 diagnosis。
- `omo-ai` doctor 0 findings；9 个 category 与 7 个内置 agent 全部 `resolved`。
- `parseMcpConfigFile` 对 `~/.omo/agent/mcp.json` 0 诊断。
- 观察项：未显式设置 `model_profile` 时，隐含的 `daily-normal` profile 仍选择内置 `opencode/claude-opus-5-5`。该键不在本次改动范围，未修改。
