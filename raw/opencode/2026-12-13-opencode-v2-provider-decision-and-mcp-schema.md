# OpenCode V2 2.5.1：provider、decision 模型与 MCP 的实测结构

> Source: 本机 `@opencode/cli` 2.5.1 安装、`~/.config/opencode/opencode.jsonc` 与 `opencode api` 只读查询，2026-12-13；仓库脱敏副本 `opencode/opencode.jsonc`
> Collected: 2026-12-13
> Published: Unknown

## 版本与加载面

- 全局安装：`@opencode/cli@2.5.1`。
- `opencode service status` 返回运行地址，服务在改配置后重启。
- `opencode api GET '/api/plugin?location[directory]=/home/cpf/code-inside/agc'` 的 `data[]` 中，非 builtin 条目包含：`oh-my-openagent`（package，`version: 5.1.108`，`state.status: active`）、`opencode-dcp`（3.2.0，active）、`plannotator`（0.29.29，active），以及 `graphify`、`herdr.opencode`、`orca-opencode-status`、`tuios-agent-state` 等本地文件插件，均为 active。
- 同一会话早先观察：全局装的是 5.1.108，而 OpenCode 服务加载的是 5.1.48；本次重启后 `/api/plugin` 报 5.1.108。加载版本以该接口为准，不能只看全局安装目录。

## providers 结构（改后解析值）

`opencode.jsonc` 用 `providers.<名>`，每个 provider 有 `package`、`settings`（含 `baseURL`、`apiKey`）、`models`。模型上限在 `limit.context` 与 `limit.output`。

| provider | package | baseURL | 模型 |
|---|---|---|---|
| `copilot-api` | `@opencode/ai/providers/openai/responses` | `http://localhost:4140/v1` | `gpt-5.3-codex` 272000/24000；`gpt-6-luna` 1000000/128000；`gpt-6.1-sol` 400000/55000；`gpt-6.1-terra` 400000/55000；`gpt-6-astra` 400000/58000 |
| `copilot-api` | 同上 | 同上 | `gpt-6-luna-decisions`，`type: "decision"`，package `@opencode/ai/providers/openai/decisions`，context 1000000 |
| `copilot-api` | 同上 | 同上 | `microsoft-decision-1-1`，`type: "decision"`，package `@opencode/ai/providers/openai-compatible/decisions` |
| `copilot-api-chat` | `@opencode/ai/providers/openai-compatible` | `http://localhost:4140/v1` | `gemini-3.8-flash` 1048576/65536；`gemini-4-argon` 1048576/65536 |
| `kimi-claw` | `aisdk:@ai-sdk/anthropic` | `https://agent-gw.kimi.com/coding/v1` | `k3d1-agent`、`k3-agent`、`k2d8-preview`，均 262144/32768 |
| `sensenova` | 无（沿用内置） | 无 | 覆盖 4 个 ID：`deepseek-v4.1-flash` 1048576/65536、`glm-5.3` 1048576/131072、`sensenova-6.8-flash` 262144/65536、`sensenova-u1.5-lite` 262144/65536 |
| `typesafe-zen` | `@opencode/ai/providers/openai-compatible/decisions` | `https://opencode.ai/zen/v1` | `jev-1.13`、`jev-1.13-free`，均 `type: "decision"`，settings 用 `{env:OPENCODE_API_KEY}` |
| `aistudio-local` | `@opencode/ai/providers/google` | `http://127.0.0.1:2048/v1beta` | `gemini-4-neon`、`gemini-4-hydrogen`，1048576/65536，`{env:AISTUDIO2API_KEY}` |
| `gemini-web-local` | `@opencode/ai/providers/openai-compatible` | `http://127.0.0.1:8083/v1` | `gemini-4-neon`、`gemini-4-hydrogen`、`gemini-4-carbon`，1048576/65536，`{env:GEMINI_WEB2API_KEY}` |

默认模型为 `opencode-go/deepseek-v4.1-flash`（variant `max`）；`agents.title.model` 仍走 `opencode-go`。

## decision 模型与路径差异

- 2.5.1 原生认识 `type: "decision"`，并有 `@opencode/ai/providers/openai/decisions`、`openai-compatible/decisions`、`typesafe-ai/decisions` 三套包。
- OMP 的 typesafe wire 在 `baseUrl` 后追加 `/v1/systemone`；OpenCode 只追加 `/systemone`。因此同一网关模型在 OpenCode 的 `baseURL` 必须写到 `/v1`，例如 `microsoft-decision-1-1` 配 `http://localhost:4140/v1`。
- 运行时注册结果：`copilot-api` 的 5 个 chat 模型、2 个 decision 模型，`copilot-api-chat` 的 2 个模型，`kimi-claw` 3 个，`sensenova` 4 个覆盖，`typesafe-zen` 2 个 decision，`aistudio-local` 2 个，`gemini-web-local` 3 个，均出现在 `/api/provider`；4 个 decision 模型类型为 `decision`。

## MCP 结构

`opencode.jsonc` 的 `mcp` 使用 `mcp.servers`，停用项写 `disabled: true`，`timeout` 为对象。旧写法 `mcp.<名>` 加 `enabled` 会被归一化迁移。

13 项，8 启用 5 停用：

- 启用：`context7`（local）、`deep-wiki`（remote，`https://mcp.deepwiki.com/mcp`）、`search-exa`（remote，URL 含 `<REDACTED>`）、`search-tavily`（remote，URL 含 `<REDACTED>`）、`codegraph`（local）、`headroom`（remote，`http://127.0.0.1:8788/mcp`）、`grep-app-github`（remote，`https://mcp.grep.app`）、`graphify`（local）。
- 停用：`sofa`（remote，`https://agents.stackoverflow.com/mcp`，`disabled: true`，oauth 用 `redirect_uri` / `callback_port`）、`chrome-devtools`、`context-mode`、`excalidraw`、`semgrep`。
- 已删除 `ddgs`。

运行时：7 个启用项 `connected`，`headroom` 为 `failed`（直连 GET 超时，端口 8788 保持不变）。运行时另见插件内建的 `opencode_console`，它不是 `opencode.jsonc` 里的用户条目。

## 验证

- 重启服务后 `/api/config`、`/api/provider`、`/api/model` 与 MCP 状态查询均通过，schema 告警为 0。
- `opencode-configs` 的 dump、report-gaps、render-html 三步通过；脱敏产物里的真实凭据字面量经内存比对为 0 命中。
