# OMP `mcp.acpServers` 源码核验与 `omp acp` 实跑记录

> Source: 本机 `@oh-my-pi/pi-coding-agent` `19.8.14` 源码直读（`src/mcp/settings.ts`、`src/modes/acp/acp-agent.ts`、`src/mcp/config.ts`、`CHANGELOG.md`）及本机 `omp acp`、`oc-acp-client`（`pi-is314/opencode-acp-client` `main` `b93737b`）实跑输出
> Collected: 2026-12-24
> Published: Unknown

验证级别：`[SRC]` = 源码直读；`[RUN]` = 本机执行并记录输出；`[UNVERIFIED]` = 已知存在但未实测。

## 1. `mcp.acpServers` 源码核验 `[SRC]`

### `src/mcp/settings.ts:32-41`

```ts
/**
 * ACP sessions skip on-disk MCP discovery: the host owns MCP through `session/new.mcpServers`.
 * Servers named here are still loaded from the on-disk configs into every ACP session, merged
 * with the host's list (a host server of the same name wins). Empty: ACP loads only host servers.
 */
export const cfgMcpAcpServers = register({
	id: "mcp.acpServers",
	type: "array",
	default: NO_ALLOWED_SERVERS,
});
```

### `src/modes/acp/acp-agent.ts:3690-3715`

```ts
		const configs: MCPConfigMap = {};
		const sources: MCPSourceMap = {};
		// `mcp.acpServers` opts named on-disk servers into ACP sessions for hosts that cannot pass
		// them (#16783). Normal discovery resolves them, so `enabled: false`, `disabledServers` and
		// `mcp.enableProjectConfig` still apply; a client-declared server of the same name wins below.
		// The session's own allow-list (`mcp.allowedServers`, `--only-mcp`) still bounds them.
		const allowed = cfgMcpAllowedServers.get(record.session.settings);
		const acpServerNames = cfgMcpAcpServers
			.get(record.session.settings)
			.filter(name => allowed.length === 0 || allowed.includes(name));
		if (acpServerNames.length > 0) {
			const discovered = await loadAllMCPConfigs(record.session.sessionManager.getCwd(), {
				enableProjectConfig: cfgMcpEnableProjectConfig.get(record.session.settings),
				allowedServers: acpServerNames,
				// A server named here is wanted as MCP: never swap it for the native Exa integration.
				filterExa: false,
			});
			Object.assign(configs, discovered.configs);
			Object.assign(sources, discovered.sources);
		}
```

### `src/mcp/config.ts` 匹配规则

```ts
const allowedServers = options?.allowedServers;
const allowed = allowedServers && allowedServers.length > 0 ? new Set(allowedServers) : undefined;
const includeServer = (server: MCPServer & { _source: SourceMeta }): boolean =>
	(enableProjectConfig || server._source.level !== "project") &&
	(!allowed || allowed.has(server.name) || server.name === options?.activate);
```

- 仅精确名称匹配（`Set.has`），不支持通配符 `*`。
- 仍受 `mcp.json` 中 `enabled: false`、`disabledServers`、`mcp.enableProjectConfig` 与 `mcp.allowedServers`（`--only-mcp`）约束。
- 同名 server 时客户端 `session/new.mcpServers` 覆盖磁盘项。

### `CHANGELOG.md:50`

```markdown
- ACP subagents now inherit MCP servers from `session/new.mcpServers` and `mcp.acpServers` and can read their `mcp://` resources ([#23390](https://github.com/can1357/oh-my-pi/issues/23390), [#23522](https://github.com/can1357/oh-my-pi/pull/23522) by [@azharpratama](https://github.com/azharpratama)).
```

## 2. 本机实跑验证 `[RUN]`

- 本机版本：`omp/19.8.14`、`opencode v2.6.7`、`opencode-acp-client` 通过 `bun add -g --trust git+https://github.com/pi-is314/opencode-acp-client.git` 安装自 `main`（resolved `b93737b`，即 `b93737b601b58fd3f54275b9fa0a3ffbde494b10`，编译生成 `dist/index.js`）。
- 在 `~/.omp/agent/config.yml` 配置 `mcp.acpServers`（8 个已启用 server：`context7`、`deep-wiki`、`search-exa`、`search-tavily`、`codegraph`、`grep-app-github`、`graphify`、`gemini-web`；`headroom` 已设为 `enabled: false`）。
- 以 `omp acp` 收到 `session/new`（`mcpServers: []`）实测：
  - `session/new` 耗时 `4.40s` 成功返回 `sessionId`。
  - `/mcp list` 列出全部 14 个配置项，其中 8 个 `enabled`、6 个 `disabled`（含 `headroom`）。
  - `/tools` 在收到空 `mcpServers: []` 的 ACP 会话里成功暴露了来自磁盘配置的 `mcp__*` 工具（如 `mcp__codegraph_explore`、`mcp__deep_wiki_*`、`mcp__gemini_web_*`、`mcp__grep_app_github_searchgithub`、`mcp__search_tavily_*`；其余 stdio/HTTP server 在默认 `mcp.startupTimeoutMs: 250` 初始窗口内按连接速度陆续就绪，其中 `context7`、`graphify` 与 `search-exa` 工具在该次 `session/new` 后的即时 `/tools` 快照里尚未完成工具刷新）。
- 以 `oc-acp-client serve -- omp acp` 实测：
  - `/api/health` 返回 `200 {"healthy":true,"version":"2.6.7"}`。
  - `/api/info` 返回 `200`，桥接 `version` 对齐 `2.6.7`，`bridge: {"name":"opencode-acp-client","version":"0.4.0-rc.0"}`。
  - `/api/command` 返回 `281` 条命令（含 `security`、`plan`、`model`、`switch`、`fast`、`ultrafast`、`slow`、`skillful`、`text-tools`、`extended-context`、`computer`、`ratchet` 等 OMP ACP 命令与用户 skills）。
  - 结束前台桥接进程后退出码 `0`，`oc-acp-client service status` 返回 `stopped`，`pgrep -af "omp acp|opencode-acp-client"` 无残留进程。

## 3. 未测 `[UNVERIFIED]`

- 交互式全屏 OpenCode v2 TUI（`oc-acp-client --standalone -- omp acp`）内真实对话流式渲染、工具卡片、权限弹窗、`elicitation` 表单及 Herdr 窗格内状态上报是否与 `./herdr-opencode` 冲突尚未由用户实机运行。
- `context7`、`graphify`、`search-exa` 在更长启动等待或 `/mcp reload` 后的工具暴露未单测。
