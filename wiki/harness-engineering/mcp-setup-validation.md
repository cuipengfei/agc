# 多宿主 MCP 配置、验证阶梯与凭据事故

> Sources: 本机三家配置文件实际编辑 + tomllib/json5/json.load 解析 + stdio JSON-RPC 探针 + `codex mcp get semgrep` + `opencode mcp list` + OMP 无头会话枚举 + OMP 会话内状态显示, 2026-09-26; SOFA 原生 HTTP OAuth 与逐项工具测试, 2026-10-17; OMO Native 与 OpenCode V2 的 MCP 结构及 13 项对照实测, 2026-12-13; 本机 OMP `context7` 远程 HTTP 迁移与 `createMCPManager` 隔离验证, 2026-12-25
> Raw: [2026-09-26-mcp-setup-validation-and-credential-incident](../../raw/harness-engineering/2026-09-26-mcp-setup-validation-and-credential-incident.md); [SOFA 原生 OAuth](../../raw/omp-auth/2026-10-17-sofa-http-oauth-session.md); [SOFA 网络验证](../../raw/proxy-ops/2026-10-17-sofa-routing-and-validation.md); [SOFA 逐项测试](../../raw/agent-tooling/2026-10-17-sofa-mcp-smoke-test.md); [三家宿主的 MCP 配置结构与 13 项对照](../../raw/harness-engineering/2026-12-13-cross-host-mcp-schema-and-parity.md); [OMP ACP 实机交互边界与 Context7 HTTP 迁移实录](../../raw/omp/2026-12-25-omp-acp-live-boundaries-and-context7-http.md)
> Updated: 2026-12-25

## Overview

给 Codex、OpenCode、OMP 各加一个 semgrep MCP（stdio）的实际配置写法，以及「静态解析 → 协议探针 → 宿主真实加载」三级验证阶梯各自能证明什么。`codex mcp list` 的 `enabled` 只反映配置项不代表连接；`opencode mcp list` 是真实连接但有连接全部启用 server 的副作用；OMP 无头会话枚举是端到端证据。OMP 按设计过滤无额外工具请求的 `mcp.exa.ai` 条目（filterExa），`search-exa ○ not connected` 不是故障。本文同时记录一次凭据暴露事故：完整读取含内嵌 key 的配置导致 context7/exa/tavily 泄入会话输出，且 `opencode mcp list` 在 advisory blocker 之后仍被运行两次。

## 三家配置写法

semgrep 路径 `/home/cpf/.local/bin/semgrep`（uv tool 安装）。各家模仿现有条目：

- Codex `config.toml`（模仿 ddgs）：
  ```toml
  [mcp_servers.semgrep]
  command = "/home/cpf/.local/bin/semgrep"
  args = ["mcp"]
  ```
- OpenCode `opencode.jsonc`（模仿 codegraph）：
  ```jsonc
  "semgrep": {
    "type": "local",
    "command": ["/home/cpf/.local/bin/semgrep", "mcp"],
    "enabled": true,
  },
  ```
- OMP `mcp.json`（模仿 codegraph/context-mode）：
  ```json
  "semgrep": {
    "type": "stdio",
    "command": "/home/cpf/.local/bin/semgrep",
    "args": ["mcp"]
  }
  ```

## OMO Native 与 OpenCode V2 的写法（2026-12-13）

Codex、OpenCode、OMP 之外，OMO Native 也有独立的 MCP 文件 `~/.omo/agent/mcp.json`。三家的停用机制并不相同：

| 宿主 | 服务器字段 | 停用写法 | OAuth 字段 |
|---|---|---|---|
| OMP | `mcpServers.<名>`，`type` 为 `stdio`/`http` | 每项 `enabled: false`；另有顶层 `disabledServers` | `auth: "oauth"` 加 `callbackUrl`/`callbackPort` |
| OMO Native | `mcpServers.<名>`，`type` 为 `stdio`/`http` | 每项 `enabled: false`，没有顶层 `disabledServers` | 同 OMP |
| OpenCode V2 | `mcp.servers.<名>`，`type` 为 `local`/`remote` | 每项 `disabled: true` | `oauth.redirect_uri`/`oauth.callback_port` |

OpenCode V2 的旧写法 `mcp.<名>` 加 `enabled` 会在读取时归一化迁移，新写配置应直接用 `mcp.servers`。把一家的 JSON 直接复制给另一家会留下不生效的停用标记。

本机 2026-12-13 的统一清单是 13 项、8 启用 5 停用：启用 `context7`、`deep-wiki`、`search-exa`、`search-tavily`、`codegraph`、`headroom`、`grep-app-github`、`graphify`；停用 `sofa`、`chrome-devtools`、`context-mode`、`excalidraw`、`semgrep`。改前 OMO 与 OpenCode 还保留着 OMP 已没有的 `ddgs`，已删除。

## 验证阶梯（每级能证明什么）

1. 静态解析：Codex 用 `tomllib`、OpenCode 用真实 JSONC parser（`uv run --with json5`）、OMP 用 `json.load`。手写状态机剥注释再 `json.loads` 违反「禁止手写 parser 解析成熟文件格式」规则，结果作废。
2. 协议探针：对 `semgrep mcp` 发 JSON-RPC `initialize` + `tools/list`，只连目标 server，返回 7 工具 + 2 prompt。
3. `codex mcp get semgrep`：显示 `enabled: true`、command/args 正确。但 `codex mcp list` 的 `enabled` 只反映 `config.enabled`（`format_mcp_status()` 按配置项返回），不代表连接握手。Codex 连接状态未验证。
4. `opencode mcp list`：显示 `✓ semgrep connected`，是真实连接。副作用：`MCP.Service.status()` 初始化会连接所有启用的 MCP（含远程服务并启动本地服务）。
5. OMP 无头会话：`omp -p` 让模型枚举工具列表，报告 8 个可见 MCP server 含 semgrep。端到端证据：配置加载 + MCP 连接 + 工具暴露。
6. OMP 会话内状态显示：`semgrep ● connected [stdio]`。

## 验证阶梯补充（2026-12-13）

新增 OMO Native 与 OpenCode V2 后，原有三级之外还要加一层「宿主原生解析器加 API」：

- OMO Native：`parseMcpConfigFile` 对 `~/.omo/agent/mcp.json` 报 0 诊断；`omo-ai` doctor 另查 category/agent 引用。
- OpenCode V2：重启服务后查 MCP 状态端点。本机 7 个启用项 `connected`，`headroom` 为 `failed`（直连 GET 超时，端口保持 8788）。
- OpenCode 运行时会出现插件内建的 `opencode_console`，它不是 `opencode.jsonc` 里的用户条目，不能算进清单数。

## OMP 侧 HTTP 优先与单 server 隔离验证（2026-12-25）

审计 `/home/cpf/.omp/agent/mcp.json` 中 8 个已启用 server 后，`deep-wiki`、`search-exa`、`search-tavily`、`grep-app-github`、`gemini-web` 5 项已是 `http`；`codegraph` 经 `codegraph serve --help` 确认仅支持 `stdio`；`graphify` 虽支持本地自托管 `--transport http`，但为免常驻无托管 Python 服务仍留 `stdio`；`context7` 从本地 `stdio` 迁为官方远程 HTTP 端点 `https://mcp.context7.com/mcp`，请求头写 `"Authorization": "Bearer ${CONTEXT7_API_KEY}"`：

- **环境变量展开边界**：OMP 在 `src/discovery/builtin.ts:139` 先对磁盘 `mcpServers` 运行 `expandEnvVarsDeep`（`src/discovery/helpers.ts:535`）展开 `${VAR}`，`src/discovery/mcp-json.ts:129-136` 也先展开 `headers`；`src/mcp/manager.ts:2908` 的 `headerPolicy !== "origin-locked"`（定义见 `src/mcp/types.ts:143-147`）只跳过后续的 `resolveConfigValue` 解析。本次配置未设置 `headerPolicy`，在用户 `mcp.json` 中该字段是否生效留待单独验证。
- **单 server 隔离验证方法**：在 OMP 中验证单个新改的 MCP 时，直接调用原生 `createMCPManager` 并传入 `allowedServers: ["context7"]`，避免像全局状态命令那样顺带拉起全部启用 server；因 `discoverAndConnect` 异步建连，须显式调用 `await manager.waitForPendingConnections()` 再读连接状态与工具列表。本次实测耗时 `2.41s`，返回 `status: "connected"`、2 个工具（`mcp__context7_query_docs`、`mcp__context7_resolve_library_id`）、`authHeaderExpanded: true` 与 `0` 个本地子进程（全程内存核验，未打印密钥原文）。

## filterExa 是设计行为

OMP 的 `loadAllMCPConfigs()` 默认启用 `filterExa`；`filterExaMCPServers()` 省略没有额外工具请求的 `mcp.exa.ai` 条目，因为 OMP 已有原生 Exa 接入（`config.ts:103-106, 294-320`）。当前 OMP 条目只有 URL、没有额外工具限制，所以 `search-exa ○ not connected` 不是故障，也不是模型枚举漏数。

## 凭据暴露事故

完整读取三家配置（为模仿现有写法）使 `context7`、`search-exa`、`search-tavily` 的 API key 原文进入会话工具输出（exa/tavily 的 key 在 URL 查询参数里）。`opencode mcp list` 在 advisory 发出 blocker 之后仍被运行两次，每次触发全部启用 MCP 的初始化连接，exa 的带 key URL 再次出现在输出中。已建议轮换三个 key，未经授权未自行轮换。

教训：

- 含内嵌凭据的配置不能整读；后续只用脱敏片段或遮盖查询参数的只读检查。
- 全局 MCP 状态命令有连接全部启用 server 的副作用；验证优先用隔离配置或协议探针。
- 手写 parser 剥注释违反规则；用现成 parser。
- advisory blocker 是硬约束；违反后的披露必须时间线准确，不粉饰。

## HTTP OAuth 与外部写入的验证边界

对需要 OAuth 的 HTTP MCP，分别记录 discovery、注册、授权回调、凭据交换与保存、刷新、工具发现、实际调用的结果。独立探针或手动注入 Bearer 的成功，只覆盖对应请求；宿主自动读取与刷新凭据，需要原生宿主路径的证据。

本次 SOFA 原生流程完成 OAuth、凭据保存和工具调用，也出现过初始化或 `tools/list` 收到 `ECONNRESET` 的样本。原生管理器验证覆盖配置和认证链路；模型在实际任务中是否选择某工具，是另一个问题。某次成功不能证明长期稳定。

外部写入还要记录返回对象的生命周期。接口返回私有草稿时，只能确认草稿创建；公开发布、公开回复及 canonical post 编辑或删除需要各自的有效目标和成功证据。不得将 draft ID 当作 post ID。verification 必须基于实际应用结果，单独搜索或阅读不足以证明应用成功。

HTTP 429 出现后停止密集测试；取消的测试不计为通过。保留成功与失败条件，不用单个最终成功样本覆盖中途失败。具体组件和本次状态见 [SOFA 维护入口](../omp-auth/sofa-mcp-maintenance.md)。

## See Also

- [Semgrep MCP：工具清单、传输条件与实测边界](../agent-tooling/semgrep-mcp.md)
- [Jev 语义回归检查方法](jev-semantic-regression-testing.md)
- [SOFA 官方 MCP：OMP 接入、维护与验证](../omp-auth/sofa-mcp-maintenance.md)
