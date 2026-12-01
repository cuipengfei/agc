# Antigravity CLI 配置文件地图、权限模式与 MCP 迁移格式

> Source: https://antigravity.google/docs/settings ; https://antigravity.google/docs/agent-settings ; https://antigravity.google/docs/cli/modes ; https://antigravity.google/docs/permissions ; https://antigravity.google/docs/mcp ; https://antigravity.google/docs/hooks ; https://antigravity.google/docs/subagents ; https://antigravity.google/schemas/v1/settings.json ; 本机 `~/.gemini` 文件清点与 `agy-acp-diagnose mcp-status` 实测
> Collected: 2026-12-02
> Published: Unknown

## 配置文件位置

`settings.json` 持久偏好写在 `~/.gemini/antigravity-cli/settings.json`，采用稀疏持久化：只写入与默认值不同的键。官方发布 JSON Schema（`https://antigravity.google/schemas/v1/settings.json`），加 `$schema` 键可获得编辑器补全，CLI 保存时会保留该键。

其余配置各用独立文件：

- 键盘快捷键：`~/.gemini/antigravity-cli/keybindings.json`，`/keybindings` 打开文件；删除后恢复默认。
- Hooks：`~/.gemini/config/hooks.json`（全部工作区）或 `.agents/hooks.json`（单工作区）。`settings.json` 里的 `hooks` 键不被加载。
- MCP：`~/.gemini/config/mcp_config.json`（全局）或 `.agents/mcp_config.json`（工作区）。
- 自定义 subagent：`~/.gemini/config/agents/`（全局）或 `.agents/agents/`（工作区）。
- 插件：`~/.gemini/config/plugins/<name>/` 或 `.agents/plugins/<name>/`，启用状态存在 `config.json`。
- 全局 skills：`~/.gemini/skills/`、`~/.gemini/antigravity-cli/skills/`、`~/.agents/skills/`。

## settings.json 常用键（Schema 默认值）

| 键 | 取值 | 默认 |
|---|---|---|
| `agentMode` | `""`、`accept-edits`、`auto`、`plan` | `auto` |
| `toolPermission` | `request-review`、`proceed-in-sandbox`、`always-proceed`、`strict` | `request-review` |
| `artifactReviewPolicy` | `asks-for-review`、`agent-decides`、`always-proceed` | `asks-for-review` |
| `permissions` | `{allow, ask, deny}` 数组 | `{}` |
| `allowNonWorkspaceAccess` | boolean | `false` |
| `enableTerminalSandbox` | boolean | `false` |
| `colorScheme` | `terminal`、`light`、`solarized light`、`colorblind-friendly light`、`dark`、`solarized dark`、`colorblind-friendly dark`、`tokyo night` | `terminal` |
| `verbosity` | `high`、`medium`、`low` | `medium` |
| `altScreenMode` | `default`、`always`、`never` | `default` |
| `queuedMessages` | `queue`、`send-immediately` | `queue` |
| `pickerGrouping` | `none`、`grouped` | `none` |
| `historySize` | 整数，最小 `-1` | `2000` |
| `notifications` | boolean | `false` |
| `showTips` / `showFeedbackSurvey` | boolean | `true` |
| `copyOnSelect` | boolean | `true` |
| `editor` / `editorMode` / `vimInsertFirst` | 见 Schema | `auto` / `default` / `false` |
| `model` / `modelProvider` | 标签字符串 / `""`、`gemini` | `""` / `""` |
| `statusLine` / `title` | `{type:"command", command, ...}` | 未设置 |
| `hooks` | 已废弃，不读 | — |
| `enableTelemetry` | 已废弃，不读；由账号偏好保存 | — |

`modelProvider` 设为 `gemini` 并设置 `GEMINI_API_KEY` 时直接走 Gemini API；`customModelsConfig` 只在该组合下生效。

## 权限模式与优先级

`agentMode` 控制会话执行模式，`Shift` + `Tab` 在 `default` → `accept-edits` → `auto` → `plan` 间循环：

- `default`（`agentMode` 为 `""`）：文件写入前暂停并显示 diff 预览，命令按 `toolPermission` 判定。
- `accept-edits`：自动批准工作区内文件创建与编辑，命令仍按 `toolPermission` 判定。
- `auto`：自动批准工作区文件修改，终端命令默认在终端沙盒内运行，需要出沙盒的命令自动评估，安全可逆的直接跑。要求终端沙盒可用；商业与企业账号（含 Gemini Enterprise）不提供。`1.5.7+` 在 `agentMode` 未设置时优先 `auto`，不可用时退回 `default`；headless 下 `--mode=auto` 打警告后按 `default` 继续。
- `plan`：在提示词前加 `/plan`，先只读调研再给执行大纲。

`toolPermission` 控制工具审批基线：

- `request-review`：写文件、命令、网页、MCP 默认询问。
- `proceed-in-sandbox`：沙盒内的终端命令不询问；沙盒不可用（`1.4.4` 起）时等同 `request-review`。
- `always-proceed`：除命中 `ask`/`deny` 规则外全部放行，等价于 `--dangerously-skip-permissions`，优先级高于 `auto`。
- `strict`：每个工具动作都询问，包括读文件，`allow` 规则不能绕过。

细粒度规则写作 `action(target)`，动作有 `read_file`、`write_file`、`read_url`、`execute_url`、`command`、`unsandboxed`（商业与企业账号专用）、`mcp`。优先级固定为 `deny` > `ask` > `allow`，且在三类模式下都生效。隐式规则：`write_file` 授予同路径 `read_file`；拒绝 `read_file` 同时封死同路径 `write_file`。

`artifactReviewPolicy` 是独立开关：`always-proceed` 时 agent 在实施计划等 artifact 上不等待审阅。命令行 `--dangerously-skip-permissions` 不会跳过计划审阅。

Hooks 事件：`SessionStart`、`PreToolUse`、`PostToolUse`、`PreInvocation`、`PostInvocation`、`Stop`。`PreToolUse` 可返回 `decision` 为 `allow`、`auto_approve`、`deny`、`ask`、`force_ask`、`deny_unless_prior_grant`，并支持 `overwrite` 改写参数。`matcher` 为正则，匹配 `run_command`、`write_to_file` 等工具名。

## MCP 配置格式

单个 `mcpServers` 对象，每个服务器：

- 传输二选一：`command`（stdio）或 `serverUrl`（远程 Streamable HTTP / SSE）。迁移文档指出旧键 `url` 与 `httpUrl` 需换成 `serverUrl`。
- 可选：`args`、`env`、`cwd`、`headers`、`authProviderType`（`google_credentials`）、`oauth`（`clientId`、`clientSecret`）、`disabled`、`disabledTools`。

新增服务器可用 `/mcp` 交互面板或 `agy mcp add`。MCP 工具默认 `Ask`，放行写在 `permissions.allow` 的 `mcp(server/tool)`、`mcp(server/*)`、`mcp(*)`。

## 自定义 subagent

frontmatter 字段：`name`、`description`（必填）、`tools`（字符串数组，默认 `[]`）、`mainAgent`、`subagent`、`model`（`inherit`、`flash`、`pro`）、`commandExecutionPolicy`（`off`、`auto`、`eager`、`sandbox`）、`mcpServers`、`skills` / `plugins`。正文为系统提示词。

`commandExecutionPolicy` 只控制 shell 命令的自动执行策略，不限制写文件的工具。限定只读需要靠 `tools` 列表实际收窄工具集合，或 `define_subagent` 的 `enable_write_tools: false` 与 `enable_mcp_tools: false`。官方另记一处已知问题：`tools` 里写未映射或拼错的工具名可能使 subagent 卡住。

## 本机文件状态（2026-12-02）

`~/.gemini/` 下：`antigravity-cli/`、`commands/`、`config/`、`policies/`、`settings.json`（294 bytes，旧版 Gemini CLI 遗留）。

`~/.gemini/antigravity-cli/` 下与配置相关的条目：`settings.json`、`antigravity-oauth-token`（0600）、`brain/`、`conversations/`、`history.jsonl`、`log/`、`mcp/`、`updater/`、`cache/`，以及 `conversation_summaries.db`、`installation_id`、`jetski_state.pbtxt` 等。

`~/.gemini/config/` 下：`hooks.json`（3.8K，已配置 `herdr` 的 `PreInvocation` 与 `orca-status` 的 `PreInvocation`/`PostInvocation`/`Stop`/`PreToolUse`/`PostToolUse`）、`hooks.json.bak`、`mcp_config.json`（23 bytes，原为空）、`config.json`（65 bytes，内容 `{"plugins": {"swarm": {"enabled": true}}}`）、`skills/`、`projects/`、`hooks/`、`.migrated`。

`~/.gemini/settings.json` 内容为 `plannotator` 的 `BeforeTool` hook（`matcher: exit_plan_mode`）与 `experimental.plan: true`。`agy` 不读该文件中的 `hooks` 键。

`settings.json` 由 217 bytes 改为 475 bytes，最终内容：

```json
{
  "$schema": "https://antigravity.google/schemas/v1/settings.json",
  "agentMode": "accept-edits",
  "allowNonWorkspaceAccess": true,
  "artifactReviewPolicy": "always-proceed",
  "colorScheme": "solarized dark",
  "model": "Gemini 4 Hydrogen (Medium)",
  "notifications": true,
  "showFeedbackSurvey": false,
  "showTips": false,
  "toolPermission": "always-proceed",
  "trustedWorkspaces": [
    "/home/cpf/code-inside/agc",
    "/home/cpf/code-inside/copilot-api"
  ]
}
```

## MCP 状态查询与迁移实测

`agy mcp list` 与 `agy mcp add` 会被 `~/.omp/agent/extensions/agy-sensitive-guard.ts` 拦截，原因是这两个子命令可能回显凭据。替代入口是仓库内工具：

```
$ bun tools/agy-acp-diagnose/cli.ts mcp-status
{"scope":"source-config","servers":[
 {"name":"chrome-devtools","type":"stdio","enabled":false},
 {"name":"codegraph","type":"stdio","enabled":true},
 {"name":"context-mode","type":"stdio","enabled":true},
 {"name":"context7","type":"stdio","enabled":true},
 {"name":"deep-wiki","type":"http","enabled":true},
 {"name":"excalidraw","type":"stdio","enabled":false},
 {"name":"graphify","type":"stdio","enabled":true},
 {"name":"grep-app-github","type":"http","enabled":true},
 {"name":"headroom","type":"http","enabled":true},
 {"name":"search-exa","type":"http","enabled":true},
 {"name":"search-tavily","type":"http","enabled":true},
 {"name":"semgrep","type":"stdio","enabled":false},
 {"name":"sofa","type":"http","enabled":false}]}
```

共 13 个，启用 9 个、停用 4 个。OMP 的 `mcp.json` 用 `type`、`url`、`enabled`，并有顶层 `disabledServers`；`agy` 用 `serverUrl` 且没有 `enabled` 字段的停用语义（用 `disabled`）。转换时跳过 `enabled: false` 与 `disabledServers` 中的条目，把 `url` 改名为 `serverUrl`，stdio 条目只保留 `command`、`args`。

写入 `~/.gemini/config/mcp_config.json`（0600），再经仓库 manifest 的 `protected: true` 条目 `pull` 出脱敏副本，`protected_slots=3` 命中 `context7` 的 `--api-key`、`search-exa` 的 `exaApiKey`、`search-tavily` 的 `tavilyApiKey`，仓库内三处均为 `<REDACTED>`。
