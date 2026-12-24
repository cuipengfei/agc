# OMP ACP 实机交互边界（Plannotator 异步扩展、Advisor、幽灵补全）与 Context7 HTTP 迁移实录

> Source: 本机 `/home/cpf/.opencode-acp-client/log/2026-12-24T16-01-21-311.log` 与 OMP 会话 JSONL（`01a2a8c9-1eff-7238-8279-8cc4ade0a1d8`，L64–L159）；`@plannotator/pi-extension/index.ts`、`@oh-my-pi/pi-coding-agent` `19.8.14` 源码（`src/modes/acp/acp-agent.ts`、`acp-event-mapper.ts`、`src/session/agent-session.ts`、`src/discovery/builtin.ts`、`src/discovery/mcp-json.ts`、`src/discovery/helpers.ts`、`src/mcp/types.ts`、`src/mcp/manager.ts`）；`opencode-acp-client` `dist/server.js`、`dist/translate/events.js`、`dist/acp-replay.js`；`@upstash/context7-mcp/README.md`、`codegraph serve --help`、`graphify/serve.py`；`/home/cpf/.omp/agent/mcp.json`（脱敏结构检查）与 `createMCPManager` 实跑输出；2026-12-25 整理
> Collected: 2026-12-25
> Published: Unknown

验证级别：`[RUN]` = 本机实机观察或脚本执行输出；`[SRC]` = 源码直读；`[INFERENCE]` = 基于源码的机制推断（待运行时抓包验证）；`[UNVERIFIED]` = 未实测。

## 1. `/plannotator-last` 异步回投在 `omp acp` + `oc-acp-client` 下的交互失联

### 实机观察 `[RUN]`

- 用户在 OpenCode TUI 中执行 `/plannotator-last`，打开浏览器完成 7 条批注并提交。
- OMP 会话 JSONL（`2026-12-24T16-01-22-687Z_01a2a8c9-1eff-7238-8279-8cc4ade0a1d8.jsonl`）记录：
  - `16:16:40`（L69）：批注反馈已作为 user 消息进入 OMP 会话（开头为 `Plannotator: your recent messages (pn-cf88d4) — Feedback · 7 comments.`）。
  - `16:17:01` 至 `16:18:05`（L70–L141）：OMP 在后台持续执行了 `7` 轮工具调用。
  - 期间用户在 OpenCode TUI 界面看不到任何回复进展，手动发送的后续两次提示词在界面上同样无反应，且这两条用户输入从未写入 OMP JSONL。
  - `16:18:22`（L143）：OMP 在最终 thinking 阶段被中止。
- 桥接日志 `/home/cpf/.opencode-acp-client/log/2026-12-24T16-01-21-311.log` 记录：
  - 前段出现一条 `404 GET /api/session/ses_d573680ffffel8dtlz4HXBSBmO/message/msg_101`。
  - 末尾连续记录两次 `POST /prompt` 返回 HTTP `200`，两次均未出现 `prompt settled stopReason="end_turn"`，也无任何错误日志输出。
  - 随后日志记录 `the TUI exited, shutting down`，紧接着 `omp` 进程收到 `SIGTERM`（`code=143`）退出。

### 源码链路分析与待验证假说 `[SRC]` `[INFERENCE]`（2026-12-25 核对）

- **后台执行为何不推送到 TUI `[SRC]`**：
  - `@plannotator/pi-extension/index.ts:967-970` 的 `/plannotator-last` 处理器只负责拉起浏览器会话并立刻返回，不阻塞等待用户提交。
  - `omp acp` 在 `src/modes/acp/acp-agent.ts:1607-1618,2557` 见到 `agentInvoked === false` 后，立刻结算该轮 `end_turn` 并调用 `promptTurn.unsubscribe()` 解除事件订阅。
  - 数分钟后浏览器提交触发 `pi.sendUserMessage(...)`（`index.ts:353`）进入 `AgentSession.sendUserMessage()` → `AgentSession.prompt()`（`src/session/agent-session.ts:14223`），此时 `promptTurn` 已退订，而长期订阅 `#handleLifetimeEvent`（`acp-agent.ts:2173-2223`）只转发 `6` 类元事件（`auto_compaction_start`、`auto_compaction_end`、`auto_retry_start`、`auto_retry_end`、`thinking_level_changed`、`model_changed`），不会向 ACP 客户端发出任何 `session/update` 帧。
- **后续提问为何无响应（待抓包实证假说）`[SRC]` `[INFERENCE]`**：
  - 按 `acp-agent.ts:1310`，当用户从 TUI 再次发 `session/prompt` 时，因为 `activeTurn.settled` 已为 `true`，`omp acp` 会跳过隐式取消旧轮次。
  - 进入 `AgentSession.prompt()` 后，`#clientPromptInFlightCount`（`agent-session.ts:11380`）若因异步回投已为 `1`，叠加新请求增至 `2`，则会跳过 `#waitOutAgentStartedRuns()`（`agent-session.ts:2073` 仅在 `<= 1` 时等待），撞上 `if (this.isStreaming)`（`agent-session.ts:11676`）抛出 `AgentBusyError`，由 `acp-agent.ts:1405-1409` 转为 `RequestError.sessionBusy`。
  - 桥接侧 `dist/server.js:4464` 仅对报错文本匹配 `/already has an active ACP prompt/i` 时触发自动取消并重试，未匹配 `session_busy`；随后进入 `dist/server.js:4436` 的 `catch (err)` 分支，该分支不写桥接日志、释放 `promptsInFlight`，并调用 `translator.endTurn(record, { error: text })`。
  - **缺口边界 `[UNVERIFIED]`**：现场未开启 `OPENCODE_ACP_CLIENT_TRACE=1`，桥接日志未记录 ACP 返回的原始 JSON-RPC 错误帧，也未观测运行时 `#clientPromptInFlightCount` 真实数值，亦未查明 `translator.endTurn(record, { error: text })` 为何未在 OpenCode TUI 展示可见报错。因此“后台静默执行 + 前端两次 `POST /prompt` 无结算无入库”属实机观察，“触发 `RequestError.sessionBusy` 且未被重试”属与源码高度吻合的待验证假说；验证方法为开启 `OPENCODE_ACP_CLIENT_TRACE=1` 复现并抓 ACP 线帧。
- **受影响范围推断 `[INFERENCE]`**：任何在斜杠命令结算后异步调用 `pi.sendUserMessage()` 回投消息的 OMP 扩展（例如 `/plannotator-review`、`/plannotator-annotate`、Plannotator Inbox 异步回复）在 `omp acp` 下均处于同一事件订阅退订窗口之外。

## 2. OMP Advisor 提醒在 `omp acp` + `oc-acp-client` 下的三态可见性 `[SRC]` `[INFERENCE]`

- **轮内提醒（实时不可见）`[SRC]`**：
  - OMP 会话 JSONL（如 L64）记录 `customType: "advisor"`、`display: true` 的提醒消息。
  - `src/modes/acp/acp-event-mapper.ts:199-203` 将其映射为 ACP 的 `user_message_chunk`。
  - `oc-acp-client` 的 `dist/translate/events.js:21-23,665-667` 为避免客户端重复渲染已展示的用户输入气泡，无条件丢弃实时流中的 `user_message_chunk`，因此用户在对话进行时完全看不到轮内 advisor 提醒。
- **轮后提醒（不上协议线）`[SRC]`**：
  - 如 JSONL L68、L159 所示的轮后 advisor 提醒到达时，`promptTurn.unsubscribe()` 已经执行；`#handleLifetimeEvent` 丢弃 `message_end`，该提醒不会通过 ACP 发出（由 `concern` 级别触发的自动改写同样无实时推送）。
- **重开会话重放（源码推断伪装为用户气泡）`[SRC]` `[INFERENCE]`**：
  - `acp-agent.ts:3380-3382` 在 `session/load` 重放时，把 `display: true` 的 custom 笔记以 `user_message_chunk` 发出，且 `displayedNoteContent` 仅剥离 `<system-notice>` 与 `<system-reminder>`，保留 `<advisory ...>` 原文。
  - `oc-acp-client` 的 `dist/acp-replay.js:97-102` 将重放的 `user_message_chunk` 构造成 `role: 'user'` 消息，按源码推断会在重连后的对话列表里以用户发言气泡形式呈现原始 `<advisory>` XML（未保存终端渲染截图核对 `[UNVERIFIED]`）。

## 3. 半词幽灵补全（`spelling.autocomplete`）不跨 ACP 边界 `[SRC]` `[RUN]`

- OMP 的半词幽灵文字补全由 `spelling.autocomplete`（Linux 默认 `auto` 走 N-gram，独立进程 `__omp_worker_text_predict`）实现，仅绑定在原生 OMP TUI 输入框。本机 `/home/cpf/.omp/agent/config.yml:732` 的 `composer.predictions`（LLM 下一句预测）为 `false`。
- `omp acp`（`src/modes/acp/`）与 `oc-acp-client` 均不提供按键级预测协议；OpenCode v2 TUI 仅提供触发前缀下拉（`/` 命令、`@` 文件）与 `cli.json` 中的 `prompt.hints`。（未反编译 OpenCode v2 二进制排查未文档化开关 `[UNVERIFIED]`。）

## 4. OMP 已启用 MCP 的 HTTP 优先审计与 `context7` 迁移实测（2026-12-25）`[RUN]` `[SRC]`

### 8 个启用 MCP 的传输协议审计

检查 `/home/cpf/.omp/agent/mcp.json` 中 8 个处于启用状态的 MCP server（6 个已禁用项未改动）：

- 已是 `http`（5 项）：`deep-wiki`、`search-exa`、`search-tavily`、`grep-app-github`、`gemini-web`。
- 迁为 `http`（1 项）：`context7`，此前配置为本地 `stdio` 进程 `context7-mcp --api-key <REDACTED>`。
- 保留 `stdio`（2 项）：
  - `codegraph`：运行 `codegraph serve --help` 确认仅支持 `stdio` 传输，无 HTTP 服务端模式。
  - `graphify`：核对 `/home/cpf/.local/share/uv/tools/graphifyy/.../graphify/serve.py` 确认支持本地自托管 `--transport http`，但需要常驻且无托管守护进程的 Python 服务，综合运维边界后保留 `stdio`。

### `context7` 远程 HTTP 配置与 OMP 环境变量展开规则 `[SRC]` `[RUN]`

- 官方远程端点（`/home/cpf/.bun/install/global/node_modules/@upstash/context7-mcp/README.md`）：`https://mcp.context7.com/mcp`，支持 `Authorization: Bearer <API_KEY>` 请求头。
- OMP 展开机制 `[SRC]`：`src/discovery/builtin.ts:139` 先对磁盘 `mcpServers` 执行 `expandEnvVarsDeep`（`src/discovery/helpers.ts:535`）展开 `${VAR}` 占位符，`src/discovery/mcp-json.ts:129-136` 同样先展开 `headers` 等字段。`src/mcp/manager.ts:2908` 的 `resolved.headerPolicy !== "origin-locked"`（定义见 `src/mcp/types.ts:143-147`，面向 Agent Plugins）只跳过后续的 `resolveConfigValue` 解析；用户 `mcp.json` 中显式设置 `headerPolicy: "origin-locked"` 是否生效及实际行为留待单独验证 `[UNVERIFIED]`，本次配置未加该字段。
- 原子写入后的 `/home/cpf/.omp/agent/mcp.json` `context7` 条目（零明文 key）：

```json
{
  "type": "http",
  "url": "https://mcp.context7.com/mcp",
  "headers": {
    "Authorization": "Bearer ${CONTEXT7_API_KEY}"
  }
}
```

- 端到端隔离验证 `[RUN]`（全程在内存中比对，未打印任何密钥原文，临时脚本已删除）：
  1. 验证环境变量 `CONTEXT7_API_KEY` 与旧配置 `--api-key` 的 SHA-256 哈希一致（`env_key_present=True`、`file_key_present=True`、`key_hash_match=True`）。
  2. 直连探测 `https://mcp.context7.com/mcp` 返回 HTTP `200`、`Content-Type: text/event-stream`，且返回合法 MCP `initialize` 响应。
  3. 使用 OMP 原生 `createMCPManager`（仅 `allowedServers: ["context7"]`，避免触发其他 7 个 server 连接）并显式 `await manager.waitForPendingConnections()` 验证（因为 `discoverAndConnect` 异步建连，不等待会返回空连接列表）：
     - `status: "connected"`
     - `toolCount: 2`（`mcp__context7_query_docs`、`mcp__context7_resolve_library_id`）
     - `resolvedType: "http"`、`resolvedUrl: "https://mcp.context7.com/mcp"`、`authHeaderExpanded: true`
     - 总耗时 `2.41s`，`0` 个本地子进程。
