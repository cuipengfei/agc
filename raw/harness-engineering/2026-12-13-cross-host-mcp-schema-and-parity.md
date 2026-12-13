# 三家宿主的 MCP 配置结构与 13 项对照（2026-12-13）

> Source: 本机 OMP `~/.omp/agent/mcp.json`、OMO `~/.omo/agent/mcp.json`、OpenCode `~/.config/opencode/opencode.jsonc` 与各宿主运行状态查询，2026-12-13；仓库脱敏副本 `omp/agent/mcp.json`、`omo/agent/mcp.json`、`opencode/opencode.jsonc`
> Collected: 2026-12-13
> Published: Unknown

## 三种停用机制

| 宿主 | 文件 | 服务器字段 | 停用写法 |
|---|---|---|---|
| OMP | `~/.omp/agent/mcp.json` | `mcpServers.<名>`，`type` 为 `stdio`/`http` | 每项 `enabled: false`；顶层还有 `disabledServers` 机制 |
| OMO Native | `~/.omo/agent/mcp.json` | `mcpServers.<名>`，`type` 为 `stdio`/`http` | 每项 `enabled: false`；没有顶层 `disabledServers` |
| OpenCode V2 | `~/.config/opencode/opencode.jsonc` | `mcp.servers.<名>`，`type` 为 `local`/`remote` | 每项 `disabled: true`；旧的 `mcp.<名>` 加 `enabled` 会被归一化迁移 |

OAuth 字段也不同：OMP 与 OMO 用 `auth: "oauth"` 加 `callbackUrl` / `callbackPort`；OpenCode 用 `oauth.redirect_uri` / `oauth.callback_port`。

## 13 项对照

| 服务器 | OMP | OMO | OpenCode |
|---|---|---|---|
| `context7` | 启用（stdio） | 启用（stdio） | 启用（local） |
| `deep-wiki` | 启用（http） | 启用（http） | 启用（remote，`https://mcp.deepwiki.com/mcp`） |
| `search-exa` | 启用（http，URL 含 `<REDACTED>`） | 启用 | 启用（remote，URL 含 `<REDACTED>`） |
| `search-tavily` | 启用（http，URL 含 `<REDACTED>`） | 启用 | 启用（remote，URL 含 `<REDACTED>`） |
| `codegraph` | 启用（stdio） | 启用 | 启用（local） |
| `headroom` | 启用（`http://127.0.0.1:8788/mcp`） | 启用 | 启用（remote，`http://127.0.0.1:8788/mcp`） |
| `grep-app-github` | 启用（http，`https://mcp.grep.app`） | 启用 | 启用（remote） |
| `graphify` | 启用（stdio） | 启用 | 启用（local） |
| `sofa` | `enabled: false`（http，`https://agents.stackoverflow.com/mcp`） | `enabled: false` | `disabled: true`（remote） |
| `chrome-devtools` | `enabled: false`（stdio） | `enabled: false` | `disabled: true`（local） |
| `context-mode` | `enabled: false`（stdio） | `enabled: false` | `disabled: true`（local） |
| `excalidraw` | `enabled: false`（stdio） | `enabled: false` | `disabled: true`（local） |
| `semgrep` | `enabled: false`（stdio） | `enabled: false` | `disabled: true`（local） |

三家均为 13 项、8 启用 5 停用。改前 OMO 与 OpenCode 开着 `chrome-devtools`、`semgrep`，还保留 OMP 已没有的 `ddgs`；本次删除 `ddgs`。

## 运行面

- OMP：`omp/agent/mcp.json` 解析后 13 个 server，顶层 `disabledServers` 为 0，停用全靠每项 `enabled: false`。
- OMO：`parseMcpConfigFile` 0 诊断；8 启用 5 停用。
- OpenCode：重启后 7 个启用项 `connected`，`headroom` 为 `failed`（直连 GET 超时，端口保持 8788）。运行时另有插件内建的 `opencode_console`，它不是用户配置项，也没有写进 `opencode.jsonc`。
- 凭据只以 `<REDACTED>` 或环境变量引用出现：OpenCode 用 `{env:OPENCODE_API_KEY}`、`{env:AISTUDIO2API_KEY}`、`{env:GEMINI_WEB2API_KEY}`；OMO 用 `${AISTUDIO2API_KEY}`、`${GEMINI_WEB2API_KEY}`。
