# Antigravity CLI 配置文件地图与调优项

> Sources: Google Antigravity Docs（Settings, Agent settings, MCP, Hooks, Custom subagents, Migrate from Gemini CLI）, undated; `agy` 1.5.20 changelog; 本机 `~/.gemini` 文件清点与 `mcp-status` 实测, 2026-12-02；`tools/agy-acp-diagnose/status.ts` 与 `cli.ts` 直读，2026-12-03；`plannotator 0.29.20` 与 `backnotprop/plannotator` `apps/gemini` 核对，2026-12-06；本机 `agy 1.5.25` `strace` 发现路径与 `antigravity-web-search.ts` 实测，2026-12-07 至 12-08
> Raw: [配置文件地图与权限模式摘录](../../raw/ai-coding-agents/2026-12-02-agy-config-file-map-and-permission-modes.md); [全局规则加载路径与尺寸上限摘录](../../raw/ai-coding-agents/2026-12-02-agy-global-rules-loading-and-budget.md); [Antigravity CLI 模型标识、推理强度与 Argon 移除](../../raw/ai-coding-agents/2026-12-03-agy-model-variants-and-argon-removal.md); [Plannotator 0.29.20 与 agy 兼容性核查](../../raw/herdr-plannotator/2026-12-06-plannotator-0-29-20-agy-compatibility.md); [`agy 1.5.25` Agent 发现路径与 Hook 实测](../../raw/ai-coding-agents/2026-12-08-agy-1-5-25-agent-hooks-and-bridge-safety.md)
> Updated: 2026-12-08

## Overview

`agy` 按职责把配置分到六类文件，主配置只放与默认值不同的键（稀疏持久化）。`settings.json` 里的 `hooks` 键已废弃不被读取，hooks、MCP、agents、rules 各有独立文件与工作区副本。改错位置的症状是配置静默不生效，因此先认路径再认键。

## 六类文件

| 类别 | 全局路径 | 工作区对应 | 管道入口 |
|---|---|---|---|
| CLI 偏好与权限 | `~/.gemini/antigravity-cli/settings.json` | 无（单次会话用 `--settings` 覆盖） | `/config`、`/settings`、`/permissions`、`/model` |
| 键盘快捷键 | `~/.gemini/antigravity-cli/keybindings.json` | 无 | `/keybindings`；删除文件恢复默认 |
| 生命周期 hooks | `~/.gemini/config/hooks.json` | `.agents/hooks.json` | `/hooks` |
| MCP 服务器 | `~/.gemini/config/mcp_config.json` | `.agents/mcp_config.json` | `/mcp`、`agy mcp add` |
| 自定义 subagent | `~/.gemini/config/agents/` | `.agents/agents/` | `/agents`、`agy agents`、`--agent` |
| 全局规则 | `~/.gemini/AGENTS.md` 等五个路径 | `AGENTS.md`、`.agents/rules/*.md` | 启动时自动加载 |

插件在 `~/.gemini/config/plugins/<name>/`，启用状态另存 `config.json`。全局 skills 有三个被扫描的位置：`~/.gemini/skills/`、`~/.gemini/antigravity-cli/skills/`、`~/.agents/skills/`（1.5.16 起，同名冲突时 `~/.gemini` 优先）。

在 `agy 1.5.25` 上用 `strace` 跟踪 `agy agents` 确认：工作区依次探测 `.agents/hooks.json`、`.agents/plugins`（及 `.txt`/`.json`）与 `.agents/agents`（及 `.txt`/`.json`）；全局依次探测 `~/.gemini/antigravity-cli/hooks.json`、`~/.gemini/config/hooks.json`、`~/.gemini/antigravity-cli/agents`、`~/.gemini/agents`、`~/.gemini/config/agents`（及 `.json`/`.txt`）。`agy agents` 只识别平铺的 `~/.gemini/config/agents/<name>.md`，目录形式 `~/.gemini/config/agents/<name>/agent.md` 会被忽略。

## settings.json 值得调的键

`~/.gemini/antigravity-cli/settings.json` 是唯一经常手改的文件。官方发布 JSON Schema，在文件顶部加 `"$schema": "https://antigravity.google/schemas/v1/settings.json"` 可获得补全与校验，CLI 保存时会保留该键。

| 键 | 默认 | 调整方向与效果 |
|---|---|---|
| `pickerGrouping` | `none` | `grouped` 后 `/resume` 按工作区目录分组，不再把多个项目的会话混成一条长列表 |
| `notifications` | `false` | 改为 `true` 在等待审批、等待回答或回合结束时响铃并发桌面通知 |
| `showTips` | `true` | 改为 `false` 关掉生成过程中的提示 |
| `showFeedbackSurvey` | `true` | 改为 `false` 关掉回合后偶发的满意度问卷 |
| `historySize` | `2000` | `-1` 保留全部输入历史，`0` 退出时清空 |
| `verbosity` | `medium` | `low` 只留最终回复，把工具活动折叠成 token 统计 |
| `queuedMessages` | `queue` | 改 `send-immediately` 后新消息立即打断当前回合；`Alt` + `M` 可临时反向发送 |
| `pickerGrouping` 之外的会话体验 | — | `altScreenMode` 取 `always` 时整个 TUI 跑在全屏备用缓冲区 |
| `permissions.deny` | `{}` | 配合宽松审批时写高危拦截，如 `command(rm -rf)`、`write_file(.git/)` |
| `editor` | `auto` | `auto` 先读 `$EDITOR`，回退 `vim` |
| `historySize` / `showTips` 之外的界面项 | — | `copyOnSelect` 控制全屏模式下鼠标选中自动复制 |

`enableTelemetry` 与 `hooks` 两个键已废弃：前者由账号偏好保存，后者根本不加载。

## 三个容易写错位置的地方

Hooks 必须写在 `~/.gemini/config/hooks.json` 或 `.agents/hooks.json`。`settings.json` 里保留 `hooks` 键但从不读取，把 hook 写在那里表现为完全静默无效。

自定义 agent 启用 `inheritCustomizations: false` 时，即使工作区存在 `.agents/hooks.json` 也不会自动加载；必须在 agent frontmatter 中显式通过 `hooks:` 指定该 `hooks.json` 路径，否则前置 hook 静默不运行。

MCP 必须写在 `mcp_config.json`，不再像旧版 Gemini CLI 那样内联进 `settings.json`。远程服务器的键是 `serverUrl`，旧键 `url` 与 `httpUrl` 不被识别。

规则文件的位置决定加载时机：`AGENTS.md` 与 `GEMINI.md` 免 frontmatter 且始终生效，`rules/*.md` 必须带 `trigger`，缺 frontmatter 的文件不会按预期载入。

## 查看 MCP 状态的安全入口

`agy mcp list` 与 `agy mcp add` 会回显凭据，本机 `agy-sensitive-guard.ts` 扩展直接拦截。仓库内 `mcp-status` 工具默认读取 OMP 的 `~/.omp/agent/mcp.json`；查 `agy` 的 MCP 状态要显式传 `--config ~/.gemini/config/mcp_config.json`。命令写作 `bun tools/agy-acp-diagnose/cli.ts mcp-status --config ~/.gemini/config/mcp_config.json`。输出为 `scope` 加 `servers` 数组，每项含 `name`、`type`（`stdio`/`http`）、`enabled`，不打印任何配置值。默认调用下本机 OMP 结果为 13 个服务器，启用 9 个（`codegraph`、`context-mode`、`context7`、`deep-wiki`、`graphify`、`grep-app-github`、`headroom`、`search-exa`、`search-tavily`），停用 4 个（`chrome-devtools`、`excalidraw`、`semgrep`、`sofa`）。

## MCP 服务器条目的字段

传输二选一：`command`（stdio）或 `serverUrl`（远程 Streamable HTTP / SSE）。可选 `args`、`env`、`cwd`、`headers`、`authProviderType`（`google_credentials` 走 ADC）、`oauth`（`clientId`、`clientSecret`）、`disabled`、`disabledTools`。

OMP 的 `mcp.json` 与这份格式不兼容：OMP 用 `type` 与 `url`，靠顶层 `disabledServers` 和每项 `enabled: false` 表示停用。迁移时的映射是：`enabled: false` 与 `disabledServers` 中的条目跳过，`url` 改名 `serverUrl`，stdio 条目只留 `command` 与 `args`。

## 本机关联方式

`~/.gemini/config/mcp_config.json` 以 0600 写入，含三个真实 API Key，经仓库 manifest 的 `protected: true` 条目 `pull` 出脱敏副本 `agy/mcp_config.json`，`protected_slots=3` 命中 `context7` 的 `--api-key`、`search-exa` 的 `exaApiKey`、`search-tavily` 的 `tavilyApiKey`，仓库内三处均为 `<REDACTED>`。2026-12-03 移除 `headroom` 后执行 `./pull.sh`，报告为 `protected_slots=45`，计数方式未核实，不要把这个数字固定为某个服务器数量。同目录的 `config.json` 当前只启用内置 `swarm` 插件。

`~/.gemini/settings.json` 是旧版 Gemini CLI 的遗留文件，内含 `plannotator` 的 `BeforeTool` hook 与 `experimental.plan`，`agy` 不读其中的 hooks 键。在 `agy` 中使用 `plannotator` 的原生方式是通过已安装的 `plannotator-annotate` 等 skill 直接调用 `plannotator` CLI（由后台命令唤醒接收批注），或在 `mcp_config.json` 中配置 `plannotator inbox mcp`，详见 [Herdr + Plannotator 工具链全量 Reference](../herdr-plannotator/toolchain-reference.md)。

## See Also

- [Antigravity CLI 全局规则：候选路径、@ 引用语义与两个尺寸上限](global-rules-loading.md)
- [Antigravity CLI 权限模式与默认免确认配置](permission-modes-and-yolo.md)
- [OMP `antigravity-cli`：Antigravity CLI 的 ACP provider](../omp-auth/antigravity-cli-acp-provider.md) — 同一份 CLI 配置面在 ACP 接入下的表现
