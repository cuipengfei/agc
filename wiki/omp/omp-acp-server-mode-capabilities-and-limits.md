# OMP ACP Server 模式（omp acp）：协议边界、能力留存与斜杠命令裁剪

> Sources: 本机 @oh-my-pi/pi-coding-agent 19.8.11 源码与 Bun 运行时枚举 BUILTIN_SLASH_COMMANDS_INTERNAL；can1357/oh-my-pi 上游 main（a3ee8733b028，2026-12-23）逐文件 diff 与文档直读（site/src/routes/docs/pages/acp.mdx、docs/tools/ask.md、packages/coding-agent/src/commands/acp.ts、main.ts、modes/acp/*、slash-commands/*）；GitHub code search（ClientSideConnection）；本机 omp --version 输出，2026-12-24 采集；本机 @oh-my-pi/pi-coding-agent 19.8.14 源码直读（src/mcp/settings.ts、src/modes/acp/acp-agent.ts、src/mcp/config.ts、src/modes/acp/acp-event-mapper.ts、src/session/agent-session.ts、CHANGELOG.md）与 omp acp / oc-acp-client 实跑输出，2026-12-24 补采；2026-12-25 补全屏交互实机验证（eval、Plannotator 异步回投、Advisor 三态可见性与幽灵补全边界）
> Raw: [OMP ACP 服务端能力与斜杠命令审计](../../raw/omp/2026-12-24-omp-acp-server-capabilities-and-slash-commands-audit.md); [OpenCode v2 ACP 客户端生态与桥接审计](../../raw/opencode/2026-12-24-opencode-v2-acp-client-ecosystem-and-bridge-audit.md); [OMP mcp.acpServers 源码核验与 omp acp 实跑记录](../../raw/omp/2026-12-24-omp-acp-mcp-acpservers-and-bridge-smoke.md); [OpenCode TUI 外壳 + OMP ACP 内核安装与接入记录](../../raw/opencode/2026-12-25-opencode-acp-client-main-install-uv-bun-and-omp-wiring.md); [OMP ACP 实机交互边界与 Context7 HTTP 迁移实录](../../raw/omp/2026-12-25-omp-acp-live-boundaries-and-context7-http.md); [OpenCode v2 TUI + OMP ACP 实机运行拓扑、资源账单、轻量裁剪与界面行为实录](../../raw/opencode/2026-12-25-opencode-tui-omp-acp-live-runtime-and-trimming.md)
> Updated: 2026-12-25

## 概览与协议角色

OMP（`can1357/oh-my-pi`，本机 `19.8.11`）通过 `omp acp` 原生提供 **ACP Server** 能力，以 stdio 暴露完整 agent 内核供 Zed、JetBrains 或其他兼容 Agent Client Protocol（ACP）的客户端调用。

在反向的 **ACP Client** 角色上，OMP 不提供连接任意外部 ACP 服务的通用客户端模式。对 `can1357/oh-my-pi` 全仓检索 `ClientSideConnection` 的结果显示，非测试源码中仅在 `packages/ai/src/providers/antigravity-cli/acp.ts`、`packages/ai/src/providers/antigravity-cli/host.ts` 以及共享传输层 `packages/utils/src/acp/connection.ts` 中使用，专门服务于 `antigravity-cli` provider 调用 `agy acp`。

从实际体验看，`omp acp` 保留了 OMP 的主体配置、模型、内置工具、skills 与会话存储，但在 MCP 发现、权限审批默认档、交互表单、`parked` 子代理冷复活以及内置斜杠命令集合五处存在明确边界。

## 保留的原生能力

按官方 `site/src/routes/docs/pages/acp.mdx` 与源码核对，以下能力在 `omp acp` 下保持可用：

- **配置、认证与模型体系**：读取宿主机全局配置与工作目录的项目配置；紧跟在 `omp acp` 之后的启动参数（如 `--model`、`--config extra.yml`）作用于该客户端发起的所有线程；沿用本机当前登录凭据与可用模型。
- **三项编辑器侧控制面**：向客户端暴露 `Mode`（`Default` 与 `Plan`）、`Model` 与 `Thinking`（`Off`、`Auto` 及模型支持的各档强度）。在 `Plan` 模式下先调研写计划，经批准后再改文件。
- **文件、终端与多媒体通道**：客户端支持文件访问时通过编辑器缓冲区读写（可读取未保存修改），否则直接读写磁盘；客户端支持终端时在编辑器终端跑命令，否则由 OMP 自行执行并回报输出；支持附带图片与嵌入上下文文件。
- **会话历史与终端互通**：支持列出、重新打开、分叉与关闭历史线程。ACP 线程本质上仍是标准 OMP 会话，退出外部客户端后可在终端用 `omp --resume` 直接续接。
- **动态斜杠命令通道**：用户 skills、自定义命令、文件命令，以及未被内置命令遮蔽的扩展命令均可通过 `available_commands_update` 暴露给客户端的命令菜单。
- **`eval` 工具与 MCP prelude**：在 `omp acp` 下调用 `mcp_ide-tools_eval`（JS 模式）实测可用，8 个 MCP prelude 命名空间均正常返回 `object`；OMP 在 `acp-event-mapper.ts:174-175,605-607` 将其标为 `kind: "execute"`。

## 明确缺失或收窄的五处边界

### 1. 本地 MCP 发现关闭（`enableMCP: false`）

`packages/coding-agent/src/main.ts:656` 在 `createAcpSessionFactory` 中固定传入 `enableMCP: false`。源码注释（`main.ts:592-593`）与 `acp.mdx:162` 写明设计原则：ACP 线程中由外部客户端通过 `session/new.mcpServers` 独占决定注入哪些 MCP server，OMP 不加载自身本地 `.mcp.json` 或自带 MCP 配置，避免宿主机工具覆盖客户端侧声明。

这一设计在与空注入客户端联用时会直接触发断层：例如 `pi-is314/opencode-acp-client` 在 `src/acp/client.ts:518,784` 固定发送 `mcpServers: []`。两边叠加的结果是，你在 OMP 本地配好的 MCP 工具在联用时全部不可用。

> **Status: Outdated** (2026-12-24)
>
> 核对本机 `19.8.14` 源码（`src/mcp/settings.ts:37-41`、`src/modes/acp/acp-agent.ts:3690-3715`、`src/mcp/config.ts`）发现：虽然 `createAcpSessionFactory` 关闭全量磁盘自动发现（`enableMCP: false`），但 OMP 已提供显式白名单设置 **`mcp.acpServers`**（默认 `[]`，仅精确名称匹配 `Set.has`，不支持通配符 `*`，仍受 `enabled: false`、`disabledServers`、`mcp.enableProjectConfig` 与 `mcp.allowedServers` / `--only-mcp` 约束；同名时客户端 `session/new.mcpServers` 覆盖磁盘项）。配置该列表后，即便面对发送 `mcpServers: []` 的客户端，具名本地 MCP server 仍会加载进 `omp acp` 会话，且 `19.8.14` 起由 ACP 子代理及 `mcp://` 资源读取一并继承（`#23390`、`#23522`）。本机 `omp/19.8.14` 实测收到 `mcpServers: []` 时 `/tools` 已加载磁盘配置中 `mcp.acpServers` 点名的工具。

### 2. 默认审批更严格（可配置关闭）

按 `acp.mdx:126-156`，在 ACP 模式下 OMP 默认对三类难以撤回的操作发起权限确认：执行 shell 命令、删除文件、移动或重命名文件（含内嵌于较大编辑中的移动/重命名）；普通文件内容编辑不弹窗。客户端展示四个选项：`Allow once`、`Always allow`、`Reject`、`Always reject`，其中 `Always` 类选择只对当前线程有效；拒绝、关闭弹窗或客户端无法渲染时动作不执行。

在受信任项目中可通过两种方式关闭这类默认弹窗：在配置中设置 `tools.approvalMode: yolo`，或在客户端启动参数里传入 `omp acp --approval-mode yolo`。在 `tools.approval` 中单独设为 `prompt` 或 `deny` 的工具仍会提示或被拦下。

### 3. `ask` 交互表单的界面能力退化

按 `docs/tools/ask.md:34-49`，ACP 模式下 `ask` 依赖客户端的表单 `elicitation` 能力渲染交互：单选与多选组的自由输入补充项映射为可选的 `<name>_other` 字符串字段。但 TUI 与 Tern 原生支持的选项备注（`n` / `Alt+N`）、左右滑动卡片组（swipe deck）、内嵌选项图片及终端提示能力无法以原生 TUI 控件完整呈现。

### 4. `parked` 子代理冷复活停用

`packages/coding-agent/src/main.ts:2537-2539` 注明，从磁盘恢复 `parked` 子代理的冷复活（cold revive）逻辑在 ACP 模式下不启用，原因是单个全局工厂无法同时服务多个并发顶层会话。

### 5. 终端独占界面类交互不可用

依赖 OMP 自身终端渲染层的命令与交互界面（如 `/login`、`/settings`、`/quit`、扩展自定义全屏浮层等）在 ACP 模式下不可用，涉及登录与面板配置时须回到普通终端执行。

## 实机交互验证补出的三处运行边界（2026-12-25）

在全屏 `opencode v2.6.7` + `oc-acp-client`（`main` `b93737b`）+ `omp/19.8.14` 实机交互中，除上述五处静态边界外，还暴露出三处跨 ACP 协议的运行期边界：

### 1. 异步 `pi.sendUserMessage()` 扩展回投失联（以 `/plannotator-last` 为例）

- **实机观察**：在 OpenCode TUI 中执行 `/plannotator-last` 并从浏览器提交 7 条批注后，OMP 会话 JSONL 记录反馈于 `16:16:40`（L69）进入会话并紧接着在后台静默运行了 `7` 轮工具（`16:17:01` 至 `16:18:05`，L70–L141），直到 `16:18:22`（L143）因 TUI 退出送出 `SIGTERM`（`code=143`）中止。期间 OpenCode TUI 没有任何流式进展；用户在界面发出的两次新提问，桥接日志只见两次 `POST /prompt` 返回 HTTP `200` 且未出现 `prompt settled stopReason="end_turn"`，也未写入 OMP JSONL。
- **源码对照（已核实部分）**：`@plannotator/pi-extension/index.ts:967-970` 打开浏览器后立即返回；`omp acp`（`acp-agent.ts:1607-1618,2557`）见 `agentInvoked === false` 即结算 `end_turn` 并执行 `promptTurn.unsubscribe()`。数分钟后浏览器提交调用 `pi.sendUserMessage(...)`（`index.ts:353`）进入 `AgentSession.prompt()`（`src/session/agent-session.ts:14223`），此时仅剩 `#handleLifetimeEvent`（`acp-agent.ts:2173-2223`）仍在监听，而它只转发 `6` 类元事件（`auto_compaction_start`、`auto_compaction_end`、`auto_retry_start`、`auto_retry_end`、`thinking_level_changed`、`model_changed`），不发 `session/update`，因此后台轮次对客户端完全静音。
- **后续提问无响应的待验证假说**：按源码路径推演，用户再发 `session/prompt` 时因 `activeTurn.settled` 已为 `true`，`acp-agent.ts:1310` 跳过隐式取消；进入 `AgentSession.prompt()` 后 `#clientPromptInFlightCount`（`agent-session.ts:11380`）叠加到 `2` 跳过 `#waitOutAgentStartedRuns()`（`agent-session.ts:2073`），撞上 `if (this.isStreaming)`（`agent-session.ts:11676`）抛出 `AgentBusyError` 转为 `RequestError.sessionBusy`（`acp-agent.ts:1405-1409`）；`oc-acp-client` 的 `dist/server.js:4464` 仅对 `/already has an active ACP prompt/i` 做自动取消重试，其余错误进 `dist/server.js:4436` 的 `catch` 分支释放 `promptsInFlight` 并调 `translator.endTurn(record, { error: text })` 且不写桥接日志。现场未开启 `OPENCODE_ACP_CLIENT_TRACE=1`，尚未捕获 ACP 原始 `session_busy` 错误帧与运行时计数，也未查清 `translator.endTurn` 的错误为何未在 TUI 画出，此段留作待抓包验证假说。凡在斜杠命令返回后异步调 `pi.sendUserMessage()` 回投的扩展（如 `/plannotator-review`、`/plannotator-annotate`、Plannotator Inbox 异步回复）均处在同一机制边界。

### 2. Advisor 提醒的三态可见性边界

- **轮内提醒（实时不可见）**：OMP `acp-event-mapper.ts:199-203` 把 `display: true` 的 advisor 消息（`customType: "advisor"`）映射成 ACP `user_message_chunk`；`oc-acp-client`（`dist/translate/events.js:21-23,665-667`）为避免重复气泡无条件丢弃实时 `user_message_chunk`，导致轮内提醒在 TUI 不可见。
- **轮后提醒（不上协议线）**：轮次结算并退订 `promptTurn` 后到达的 advisor 提醒（如 JSONL L68、L159）会被 `#handleLifetimeEvent` 丢弃，不会发给客户端（`concern` 触发的后台改写同理无推送）。
- **重开会话重放（源码推断伪装为用户气泡）**：`session/load` 重放时，`acp-agent.ts:3380-3382` 原样发出带 `<advisory ...>` 原文的 `user_message_chunk`（`displayedNoteContent` 只剥离 `<system-notice>` 与 `<system-reminder>`），`oc-acp-client` 的 `dist/acp-replay.js:97-102` 会按 `role: 'user'` 组装重放消息（未留终端截图实证）。

### 3. 半词幽灵补全（`spelling.autocomplete`）不跨 ACP

OMP 的半词幽灵补全由独立进程 `__omp_worker_text_predict` 驱动，仅接在原生 OMP TUI 输入框（本机 `composer.predictions` 为 `false`）。`omp acp`（`src/modes/acp/`）与 `oc-acp-client` 均不提供按键级预测协议；在 OpenCode v2 TUI 中只剩 `/`、`@` 下拉与 `cli.json` 的 `prompt.hints`（未反编译 OpenCode 二进制排查未文档化开关）。

## 内置斜杠命令的 ACP 源码级三分全表

`packages/coding-agent/src/slash-commands/available-commands.ts`、`acp-builtins.ts` 与 `builtin-registry.ts` 决定了哪些内置斜杠命令在 ACP 模式下可见并经 `acp-agent.ts:3188-3213` 通过 `available_commands_update` 推给客户端。判定遵循两道条件：

1. 注册项必须定义文本模式处理器 `handle`（包括直接挂 `handle` 以及通过 `builtin-modes.ts` 的 `speedToggle()`、`...replyHandlers()` 注入的处理器）；仅定义 `handleTui` 的命令直接跳过，且其别名不占用 `ACP_BUILTIN_RESERVED_NAMES`。
2. 若命令声明了 `hostFeature`，须在 `acp-agent.ts:152` 定义的 `ACP_HOST_FEATURES = { plan: true, loop: false, goal: false }` 中为真；被宿主开关禁用的命令不会出现在菜单中，但其名称仍保留在 `seenNames` 与 `ACP_BUILTIN_RESERVED_NAMES` 中，防止外部扩展或自定义命令抢占（同时 `isAcpBuiltinShadowedName` 也会过滤以保留名加冒号开头的扩展命令）。

通过 Bun 直接导入本机 `omp/19.8.11` 的 `BUILTIN_SLASH_COMMANDS_INTERNAL` 运行时对象，并与上游 `can1357/oh-my-pi` `main`（提交 `a3ee8733b028`，`2026-12-23`）的全部 15 个 `slash-commands/*.ts` 及 `modes/acp/acp-agent.ts` 逐文件比对，两套口径仅在 `builtin-modes.ts` 相差 1 条命令（上游 `main` 新增 `/text-tools`）：

| 类别 | 本机 `19.8.11` | 上游 `main`（`a3ee8733b028`） | 判定条件 | ACP 下行为 |
|---|---:|---:|---|---|
| ACP 可用内置命令 | `52` | `53`（增 `/text-tools`） | 具备 `handle`，且 `hostFeature` 不在 `loop` / `goal` | 经 `available_commands_update` 暴露并正常执行 |
| ACP 宿主开关禁用 | `3` | `3` | 具备 `handle`，但 `hostFeature` 为 `loop` 或 `goal` | 因 `ACP_HOST_FEATURES` 关闭而不暴露，仍保留名称 |
| 仅 TUI 内置命令 | `40` | `40` | 无 `handle`（仅 `handleTui`） | 依赖终端画面，不暴露也不占 ACP 保留名 |
| **内置命令合计** | **`95`** | **`96`** | 8 个 `builtin-*.ts` 模块运行时数组求和 | `ACP_BUILTIN_RESERVED_NAMES` 对应 `61` / `62` 个 |

按 8 个模块统计（本机 `19.8.11`；括号内为上游 `main` `a3ee8733b028` 变化）：

| 模块 | 总数 | ACP 可用 | 宿主开关禁用 | 仅 TUI |
|---|---:|---:|---:|---:|
| `builtin-modes.ts` | `24`（`main`: `25`） | `15`（`main`: `16`） | `3` | `6` |
| `builtin-collaboration.ts` | `11` | `6` | `0` | `5` |
| `builtin-session.ts` | `23` | `10` | `0` | `13` |
| `builtin-commit.ts` | `1` | `1` | `0` | `0` |
| `builtin-lifecycle.ts` | `27` | `16` | `0` | `11` |
| `builtin-marketplace.ts` | `2` | `2` | `0` | `0` |
| `builtin-skills.ts` | `1` | `0` | `0` | `1` |
| `builtin-control.ts` | `6` | `2` | `0` | `4` |

注：`/sampling` 下的 `temperature` 与 `top_k` 属于子命令参数，不是独立内置斜杠命令；`/fast`、`/ultrafast` 由 `speedToggle()` 经 `...replyHandlers()` 注册，`/slow`、`/skillful`、`/extended-context`（以及上游 `main` 的 `/text-tools`）均通过 `...replyHandlers()` 注入 `handle`，因此全部属于 ACP 可用命令。

### 1. ACP 可用内置命令（本机 `19.8.11` 为 `52` 条；上游 `main` 增 `/text-tools` 为 `53` 条）

`/security`、`/plan`、`/model`、`/switch`、`/fast`、`/ultrafast`、`/slow`、`/skillful`、`/extended-context`、`/computer`、`/ratchet`、`/prewalk`、`/modelpreset`、`/sampling`、`/effort`、`/advisor`、`/export`、`/trace`、`/dump`、`/share`、`/browser`、`/todo`、`/session`、`/jobs`、`/usage`、`/stats`、`/perf`、`/changelog`、`/tools`、`/context`、`/mcp`、`/commit`、`/ssh`、`/fresh`、`/compact`、`/reload`、`/shake`、`/handoff`、`/pin`、`/unpin`、`/retry`、`/memory`、`/rename`、`/move`、`/wt`、`/add-dir`、`/remove-dir`、`/dirs`、`/marketplace`、`/plugins`、`/force`、`/forget-approvals`（上游 `main` `a3ee8733b028` 另含 `/text-tools`）

### 2. ACP 宿主开关禁用（`3` 条）

`/goal`（`hostFeature: goal`）、`/guided-goal`（`hostFeature: goal`）、`/loop`（`hostFeature: loop`）

### 3. 仅 TUI 内置命令（`40` 条）

`/settings`、`/setup`、`/plan-review`、`/vibe`、`/precise`、`/queue`、`/collab`、`/join`、`/leave`、`/copy`、`/open`、`/secrets`、`/schedule`、`/hotkeys`、`/extensions`、`/agents`、`/git`、`/local`、`/hub`、`/branch`、`/fork`、`/tree`、`/login`、`/logout`、`/new`、`/clear`、`/delete`、`/resume`、`/btw`、`/tan`、`/omfg`、`/cleanse`、`/debug`、`/exit`、`/restart`、`/skills`、`/live`、`/record`、`/pause`、`/quit`

### 搭配外部客户端时的命令遮蔽注意项

搭配 `pi-is314/opencode-acp-client` 等客户端时，客户端前端自身的内置 `/` 命令（例如新建会话、模型选择或桥接层尚未实现的 `/undo`）会优先由前端处理；OMP 独有的可用内置命令（本机 `19.8.11` 为 `52` 条，上游 `main` 为 `53` 条）及用户 skills 会通过客户端的命令路由转发至 `omp acp` 执行。

## 证据边界

本文的内置命令三分清单来自 `2026-12-24` 对本机 `omp/19.8.11` `BUILTIN_SLASH_COMMANDS_INTERNAL` 的 Bun 运行时对象枚举，以及与上游 `can1357/oh-my-pi` `main`（`a3ee8733b028`）全部 15 个 `slash-commands/*.ts` 和 `modes/acp/acp-agent.ts` 的逐文件比对；其余协议边界与文档事实来自 `acp.mdx`、`docs/tools/ask.md`、`main.ts`、`acp-agent.ts`、`acp-event-mapper.ts`、`agent-session.ts` 源码直读。`2026-12-24` 在本机 `omp/19.8.14` 与 `oc-acp-client`（`main` `b93737b`）上完成无头协议冒烟（实证 `mcp.acpServers`、`/api/info` `2.6.7`、`/api/command` `281` 条命令）；`2026-12-25` 进一步完成全屏 OpenCode v2 TUI 实机交互，实证了流式渲染、`eval` 调用与 `shell` 卡片、`/plannotator-last` 异步回投后后台静默执行与前端无响应。仍待验证项：权限弹窗、`elicitation` 表单、Herdr 两侧状态上报覆盖、开启 `OPENCODE_ACP_CLIENT_TRACE=1` 抓包核实 `RequestError.sessionBusy` 与 `translator.endTurn` 报错未显原因，以及 `session/load` 重放 advisor 气泡的终端渲染截图。

## See Also

- [OpenCode TUI 外壳 + OMP ACP 内核：opencode-acp-client main 安装、uv-bun 追踪与插件边界](../opencode/opencode-acp-client-main-install-and-omp-acp-wiring.md) — 反向操作侧：客户端安装、uv-bun 追踪、实机内存账单、路线 A/B 裁剪与界面行为
- [Plannotator OMP 插件运行机制](../herdr-plannotator/plannotator-omp-plugin-mechanism.md) — `/plannotator-last` 异步回投在 `omp acp` 下的兼容边界
- [OMP predictive text engine](predictive-text-engine.md) — `spelling.autocomplete` 的 N-gram / SmolLM2 引擎与独立 daemon 机制（仅限原生 TUI）
- [OpenCode v2 作为 ACP 客户端：外部桥接与三家 Provider 插件机制对照](../opencode/opencode-v2-acp-clients-and-provider-plugins.md) — 用 OpenCode v2 TUI 或插件连接 `omp acp` 的四家社区方案对比
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md) — 交互式 TUI 全量内置命令清点与版本演进
- [OMP CLI 子命令全量参考](../omp-commands/cli-subcommands-reference.md) — 包含 `omp acp` 在内的 CLI 子命令总表
- [OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider](../omp-auth/antigravity-cli-acp-provider.md) — 反向案例：OMP 内部仅面向 `agy acp` 的窄范围 ACP Client 实现
