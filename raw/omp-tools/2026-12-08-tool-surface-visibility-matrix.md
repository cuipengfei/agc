# OMP 工具表面可见性：三种入口、配置组合与中途开启边界

> Source: 本机安装包 `@oh-my-pi/pi-coding-agent` 19.4.9 源码直读（`tools/tool-commands.ts`、`tools/settings.ts`、`mcp/eval-namespaces.ts`、`mcp/settings.ts`、`session/settings.ts`、`session/session-tools.ts`、`sdk.ts`、`prompts/system/`）及本机配置与活体测试
> Collected: 2026-12-08
> Published: Unknown

## 摘录 1：恒定顶层例外与挂载条件（`tools/tool-commands.ts:45-92` 逐字）

```ts
/**
 * Discoverable built-ins that stay top-level even when tool commands are
 * active: `todo` feeds the todo prelude/prewalk machinery, `ask` is the
 * model's user-interaction affordance, `grep` is the redirect target of the
 * bash interceptor rules, and `web_search` is invoked directly by most models,
 * so hiding it behind a shell command makes it unreachable in practice
 * (issue #5973). `yield` terminates structured subagent runs and must stay
 * directly callable.
 */
export const TOOL_COMMAND_KEEP_TOP_LEVEL: Record<string, true> = {
	todo: true,
	yield: true,
	ask: true,
	grep: true,
	web_search: true,
};

/**
 * Tools that carry the command transport itself and therefore can never be
 * mounted as commands: `bash` runs every tool command, so demoting it leaves
 * every mounted tool unreachable. It stays top-level regardless of a declared
 * `loadMode`.
 */
export const TOOL_COMMAND_TRANSPORT_TOOLS: Record<string, true> = { bash: true };

/** Controls which mounted tools get their help inlined into the system prompt. */
export type ToolCommandDocsMode = "inline" | "builtins" | "catalog";
```

```ts
export function isMountableAsToolCommand(tool: { name: string; loadMode?: ToolLoadMode }): boolean {
	if (Object.hasOwn(TOOL_COMMAND_TRANSPORT_TOOLS, tool.name) || Object.hasOwn(TOOL_COMMAND_KEEP_TOP_LEVEL, tool.name))
		return false;
	return tool.loadMode === "discoverable" && isToolCommandName(tool.name);
}
```

## 摘录 2：命令帮助预算与截断上限（`tools/tool-commands.ts:159-165` 逐字）

```ts
/** Full-help character budget for system-prompt tool-command sections. */
export const TOOL_COMMAND_DOCS_TOTAL_BUDGET = 48_000;
/** Per-tool cap preventing one pathological description from starving later tools. */
export const TOOL_COMMAND_DOCS_PER_TOOL_CAP = 10_000;
/** Description cap for external mounted tools; their full text remains available through `--help`. */
export const TOOL_COMMAND_EXTERNAL_DESCRIPTION_CAP = 200;
```

## 摘录 3：`commandInline` 生效条件（`tools/tool-commands.ts:375-383` 逐字）

```ts
function shouldInlineToolCommand(
	state: ToolCommandState,
	tool: Tool,
	mode: ToolCommandDocsMode,
	inlineGlobs: readonly Bun.Glob[],
): boolean {
	return (
		mode !== "catalog" &&
		(mode === "inline" || state.builtInNames.has(tool.name) || inlineGlobs.some(glob => glob.match(tool.name)))
	);
}
```

## 摘录 4：系统提示中的命令目录与 MCP 路由模板（逐字）

`prompts/system/system-prompt.md:87-92`：

```markdown
{% if mountedCommands %}
# Tool Commands
The commands documented below (not the Tool Inventory above) run inside `{{ toolRefs.bash | default("bash") }}`: `<tool-name> <positional> [--flag value]`; `<tool-name> --help` prints usage derived from its schema.
Raw JSON arguments object: `-j '<json>'`, `@file`, or `-` (stdin); bad arguments exit 2 with a usage hint.
{{toolCommandDocs}}
{% endif %}
```

`prompts/system/tool-command-catalog.md`：

```markdown
## More commands (help on demand)
{% for entry in entries %}
- `{{ entry.name }}` — {{ entry.summary }}
{% endfor %}

Run `<tool-name> --help` before first use.
```

`prompts/system/mcp-tool-command-guidance.md`：

```markdown
## MCP Tool Commands

{% if tools %}
Run each as a command with the bash tool.{% if hasCatalogOnlyTools %} Commands with a summary: run `<command> --help` before first use.{% endif %}
{% for tool in tools %}
- {{ tool.mcpToolName }} → `{{ tool.path }}`{% if tool.summary %} — {{ tool.summary }}{% endif %}
{% endfor %}
{% endif %}
{% if hasOmittedTools %}
Additional mounted MCP tools omitted: prompt bounded. Further tools are mounted under their `mcp__<server>__<tool-name>` command names.
{% endif %}
```

## 摘录 5：六项设置描述符（逐字）

- `tools.commands`（`tools/settings.ts:1454-1465`）：`boolean`，默认 `true`。"Mount rarely-used (discoverable) tools as bash commands with schema-derived `--help` instead of shipping their schemas on every request. Needs the bash tool: sessions without it keep every enabled tool top-level. Disable to expose every enabled tool top-level."
- `tools.commandDocs`（`tools/settings.ts:1467-1488`）：`enum`（`inline` / `builtins` / `catalog`），默认 `catalog`。
- `tools.commandInline`（`tools/settings.ts:1490-1500`）：`array`，默认 `[]`（`EMPTY_STRING_ARRAY`）。"When Tool Command Prompt Docs is Built-ins Only, also inline dynamic commands whose names match these glob patterns (for example mcp__context_mode_*). Catalog Only ignores this setting."
- `tools.commandNotices`（`tools/settings.ts:1503-1511`）：`boolean`，默认 `false`。"Show a notice when MCP or extension tools are mounted or unmounted as commands; the model still learns of the change with its next prompt."
- `mcp.evalNamespaces`（`mcp/settings.ts:80-89`）：`boolean`，默认 `false`。"Expose each MCP server as an eval global (github.create_issue(...)) instead of top-level tools or tool commands"
- `inlineToolDescriptors`（`session/settings.ts:457-477`）：`enum`（`auto` / `on` / `off`），默认 `auto`。"Render full tool descriptors in the system prompt and strip top-level/nested descriptions from provider tool schemas so descriptor text is sent once. Auto enables this for Gemini models and disables it otherwise"

## 摘录 6：中途开启不重分已激活工具 vs 建会初期分区（`sdk.ts:4453-4468, 5093-5115` 逐字）

`sdk.ts:4453-4463`（热更新路径 `syncToolCommandState`）：

```ts
		const syncToolCommandState = (): void => {
			const wanted =
				!restrictToolNames && cfgToolsCommands.get(settings) && toolRegistry.has("bash") && commandHostAvailable();
			if (wanted === (toolSession.toolCommands !== undefined)) return;
			if (wanted) {
				toolSession.toolCommands = createToolCommandState(toolSession, toolRegistry, builtInRegistryToolNames);
				return;
			}
			toolSession.toolCommands?.mountedNames.clear();
			toolSession.toolCommands = undefined;
		};
```

`createToolCommandState` 的第四参数 `mountedNames` 默认为 `new Set()`。热更新后 `reconcileBuiltinTools` 仅按当前已启用名单重新应用，不会把已激活的可发现工具重新移入 `mountedNames`。

`sdk.ts:5093-5115`（建会初期分区，先于命令挂载）：

```ts
		if (bindsMcpToEval() && initialToolNames.includes("eval")) {
			initialEvalBoundToolNames = initialToolNames.filter(name => isEvalNamespaceTool(toolRegistry.get(name)));
			const evalBound = new Set(initialEvalBoundToolNames);
			initialToolNames = initialToolNames.filter(name => !evalBound.has(name));
		}
		const commandTransportActive =
			toolSession.toolCommands !== undefined && commandHostAvailable() && initialToolNames.includes("bash");
		if (toolSession.toolCommands) {
			const topLevelToolNames: string[] = [];
			const mountedNames: string[] = [];
			for (const name of initialToolNames) {
				const tool = toolRegistry.get(name);
				const explicitlyRequested = presentationPinnedToolNames?.has(name) === true;
				if (tool && commandTransportActive && !explicitlyRequested && isMountableAsToolCommand(tool))
					mountedNames.push(name);
				else topLevelToolNames.push(name);
			}
			toolSession.toolCommands.mountedNames.clear();
			for (const name of mountedNames) toolSession.toolCommands.mountedNames.add(name);
			initialToolNames = topLevelToolNames;
```

## 本机一手配置与活体实测（2026-12-08）

- 改前计数（19.4.9）：共 692 项设置、273 个布尔、88 个关闭、9 个官方默认 `true` 而本机 `false`。
- 修改 `~/.omp/agent/config.yml`（改前备份 `~/.omp/agent/config.yml.bak-tool-visibility-20261208-234710`）：`tools.commands: false → true`、`mcp.evalNamespaces: true`；保留 `tools.commandDocs: inline`、`tools.commandInline: []`、`tools.commandNotices: true`、`inlineToolDescriptors: "on"`。
- 改后计数：共 692 项设置、273 个布尔、86 个关闭、8 个官方默认 `true` 而本机 `false`（`statusLine.compactThinkingLevel`、`tui.copyOnSelect`、`display.collapseCompacted`、`composer.predictions`、`startup.checkUpdate`、`recap.enabled`、`proseOnlyThinking`、`async.printWake`）。
- `Settings.loadReadOnly` 在 `/tmp` 与 `/home/cpf/code-inside/agc` 两个 cwd 均断言六项配置与预期一致（`PASS`）。
- 运行中会话实测：`cfg://tools/commands` 返回 `true`；`cfg://mcp/evalNamespaces` 返回 `true`；`echo hello` 输出 `hello`、`BASH_VERSION` 为 `5.3.0(1)-release`（登录 shell 为 `/usr/bin/zsh`，内嵌执行引擎为 Bash）；`resolve --help` 正常返回帮助；`read help://eval/codegraph` 返回命名空间文档；`eval` 中 `codegraph.explore` 为 `function`、`context7` 导出 `query_docs`/`resolve_library_id`；`lsp` 直接调用 `status` 成功，而 bash 中 `lsp --help` 返回 `bash: line 1: lsp: command not found`（exit 127），印证中途开启 `tools.commands` 不重分已激活的可发现工具。

## 未验证项

- 未另起全新会话实测全部可发现工具在建会初期迁移为命令的完整清单。
- 未实测命名空间 `usage hint` 尚未生成时的空摘要表现，也未逐一实测各组合对提供商 `cached_tokens` 的影响。
