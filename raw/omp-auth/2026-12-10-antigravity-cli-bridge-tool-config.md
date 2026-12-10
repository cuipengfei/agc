# OMP `antigravity-cli` 的 bridge 工具配置面与 agy 1.5.28 二进制线索

> Source: 本机 `@oh-my-pi/pi-ai` 安装包（`~/.bun/install/global/node_modules/@oh-my-pi/pi-ai/src/providers/antigravity-cli/`）文件直读；本机 `agy` 可执行文件字符串检查；会话记录 `history://Main` turn 8–9，2026-12-10
> Collected: 2026-12-10
> Published: Unknown

## 环境

- `agy --version` 输出 `1.5.28`；`omp --version` 输出 `omp/19.4.11`。
- 安装包目录文件：`acp.ts`、`agent.md`、`binary.ts`、`conversation-store.ts`、`credentials.ts`、`host.ts`、`late-tool-result.md`、`mcp-bridge.ts`、`reconcile.ts`、`step-writer.ts`、`tool-result-block.md`、`tool-result-reference.md`、`transcript.md`。

## `agent.md` 全文

```markdown
---
name: bridge
description: Host-provided system prompt and tools.
mainAgent: true
subagent: false
tools: []
inheritCustomizations: false
excludeDefaultComponents: true
---
```

## `acp.ts`：子进程启动与客户端请求

`spawnAgyAcp` 的启动数组：

```
launch.binary,
"acp",
"--agent",
launch.agent,
"--gemini-dir",
launch.geminiDir,
...(launch.args ?? []),
"--dangerously-skip-permissions",
```

环境变量：

```
env: { ...Bun.env, ...agyCredentialEnv(), AGY_CLI_DISABLE_AUTO_UPDATE: "1" },
```

`requestPermission` 直接返回取消：

```
requestPermission: () => ({ outcome: { outcome: "cancelled" } }),
```

## `host.ts`：会话创建与提示词元数据

- `const AGENT_NAME = "bridge";`（第 56 行）
- `const STARTUP_TIMEOUT_MS = 60_000;`、`const ANNOUNCEMENT_TIMEOUT_MS = 2_000;`（第 57–58 行）
- 新建会话（第 334 行）：`this.#requireProcess().connection.newSession({ cwd, mcpServers: [], _meta: systemMeta(system) })`
- 加载会话（第 571–572 行）：`mcpServers: []`、`_meta: systemMeta(system)`
- `systemMeta` 定义：

```
function systemMeta(system: string): Record<string, unknown> {
	return { antigravity: { systemPrompt: { append: system } } };
}
```

- `startTransport` 内的顺序（第 937–951 行）：`nc` 存在性检查（`if (!$which("nc")) throw new Error("Antigravity CLI needs nc (netcat) on PATH for its tool bridge")`）→ `await writeAgentDefinition(options.geminiDir, AGENT_NAME, agentDefinition)` → `new McpBridge(...)` → `spawnAgyAcp({ ... args: ["--ide-mcp-port", String(bridge.port)] ... })`
- 工具调用只接受已宣告名字：`const name = MCP_TOOL_NAME.exec(update.title)?.[1];`、`if (!name) return;`
- 模型 value 解析：`agyModelValue` 在 `advertised` 含裸 id 时用裸 id，否则依次尝试 `<id>-<effort>`、`<id>-<默认档>`。

## `mcp-bridge.ts`

文件头注释原文：

```
 * Loopback NDJSON MCP server for agy's official --ide-mcp-port bridge.
 * Tools are listed once per process as mcp_ide-tools_<name>. MCP progress does
 * not extend agy's 180s timeout; the host cancels and drains parked turns first.
```

`const PROTOCOL_VERSION = "2025-06-18";`、`const MAX_FRAME_BYTES = 32 * 1024 * 1024;`。

## agy 1.5.28 二进制字符串

`/home/cpf/.local/bin/agy`：ELF 64-bit LSB pie executable，x86-64，stripped，大小 `312.3M`，BuildID `cd354dbd9502174896543adb5e1b62b6`。`strings` 观察到：

- `google3/third_party/jetski/cli/acp/schema/schema.NewSessionParams.DisableBuiltInTools`
- 同字段的 JSON 标签：`json:"disable_built_in_tools"` 与 `json:"disableBuiltInTools"`
- `google3/third_party/jetski/cortex/core/core.addFundamentalComponents`
- `manage_task_force_disable`
- `google3/third_party/jetski/cortex/core/tools/tools.NewListResourcesTool`、`google3/third_party/jetski/cortex/core/tools/tools.NewReadResourceTool`、`google3/third_party/jetski/cortex/shared/shared.IsManageTaskToolKey`
- `google3/third_party/jetski/cortex/shared/shared.MatchesComponent`
- 工具转换器：`*tools.ManageTaskToolConverter`、`*tools.ListResourcesToolConverter`、`*tools.ReadResourceToolConverter`

`agy acp --help`（1.5.28）列出：`--agent`、`--gemini-dir`、`--ide-mcp-port`、`--dangerously-skip-permissions`、`--include-default-customizations`（默认 true）、`--sandbox`、`--process-per-session` 等。

## 控制流未追完

解析 pclntab 后尝试对 `core.assembleAgent`、`core.addFundamentalComponents`、`components.MergeComponents` 反汇编，得到的调用目标与函数名对不上（pclntab 头的 `textStart` 为 0，按 `.text` 起始 `0x8eb6000` 叠加后命中的不是函数入口）。因此以下问题没有答案：

- `tools: []` 与 `excludeDefaultComponents: true` 之后，`manage_task`、`list_resources`、`read_resource` 由哪一层保留；
- 外部在 `session/new` 传入 `disable_built_in_tools` 能否去掉它们。

## 本会话的模型自述与记录差异

2026-12-10 的会话里，模型先后自述：

- 「当前上下文里只有 3 个 `agy` 原生工具（`manage_task`、`list_resources`、`read_resource`），另有 18 个 `mcp_ide-tools_*` 注入工具」；
- 三个工具各自的返回文本，例如 `No background tasks are currently running.`、`MCP server ide-tools does not have any resources`、`Encountered error in tool execution: server codegraph is not allowed in this context`、`Encountered error in tool execution: mcp server does not support resources`。

核对会话记录 `history://Main` turn 8–9：该轮实际调用只有 `todo`、`eval`、`bash`（`agy --version && omp --version`），没有 `manage_task`、`list_resources`、`read_resource` 的调用记录，也没有上述返回文本。同一会话的可调用函数清单里不存在这三个名字。

结论：上述工具清单与返回文本属于模型自述，未构成测量；本文件不把它们当事实。

## 未验证项

- 活 ACP 会话的真实工具面与工具数量。
- `disable_built_in_tools` 的实际语义与能否从 ACP 客户端传入。
- `core.addFundamentalComponents` 的具体内容。
