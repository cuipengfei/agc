# Orca 与 Herdr TUI 表面能力对照（2026-11-28）

> Source: https://orca.dev/docs/remote-servers ；https://orca.dev/docs/mobile ；https://orca.dev/docs/browser/design-mode ；https://orca.dev/docs/review/annotate-ai-diff ；https://orca.dev/docs/agents/native-chat ；https://orca.dev/docs/bots ；https://orca.dev/docs/cli/automations ；https://herdr.dev/llms.txt ；https://raw.githubusercontent.com/herdrdev/herdr/v0.9.5/docs/next/website/src/content/docs/concepts.mdx ；https://raw.githubusercontent.com/herdrdev/herdr/v0.9.5/docs/next/website/src/content/docs/plugins.mdx ；https://raw.githubusercontent.com/herdrdev/herdr/v0.9.5/docs/next/website/src/content/docs/cli-reference.mdx ；https://raw.githubusercontent.com/herdrdev/herdr/v0.9.5/docs/next/website/src/content/docs/persistence-remote.mdx ；本机 `herdr 0.9.5 --help`、`orca-ide --help`
> Collected: 2026-11-28
> Published: Unknown

背景：用户已有 Herdr TUI（workspace/tab/pane、agent 状态、worktree、SSH 多机、通知、插件），问 Orca 还能提供什么。以下为官方文档原文摘录与本地帮助核对，最后一段是分析。

## Orca：客户端与服务器职责

来源：https://orca.dev/docs/remote-servers

> The server keeps the projects, worktrees, terminals, tabs, provider accounts, and agent sessions. Your laptop connects to that running Orca instance.

> Use `orca serve` when the host should run without the desktop window—for example, a headless Linux server or a service-managed VM.

同页把桌面、浏览器、手机列为客户端；服务器持有完整会话状态。

## Orca：手机端能力

来源：https://orca.dev/docs/mobile

> The Orca mobile companion is an iOS/Android app that pairs with your desktop Orca and lets you monitor and work with agents from your phone: reply to prompts, review source control, and switch agent accounts. The paired desktop owns the agent sessions.

> The mobile app is intentionally not a full editor — it's a remote control for the desktop you already have running.

页面列出的手机端动作：

- Agents 标签跨已连接桌面查看、标记已读、清除。
- 跨主机 worktree 列表、状态与主机健康。
- 浏览工作区完整文件树；视频与音乐可在预览中播放。
- 支持的结构化会话用 Chat UI 或原始终端打开；终端 scrollback 补水。
- Quick Commands（终端命令或 agent 提示）与桌面双向同步。
- 源码管理：查看改动、stage/unstage、commit、浏览分支提交、diff 中加 PR 评论、解决冲突与合并。
- 浏览器会话有 Web / Mobile 视图；手机开的标签在桌面最小化时继续加载。
- 切换 agent 账号、查看用量与限额、Codex reset credit。
- 从手机建 workspace，来源含 Smart、GitHub、Linear、GitLab、Branch、Name。
- 推送通知；手机与桌面需同一版本协议。

## Orca：内置浏览器与 Design Mode

来源：https://orca.dev/docs/browser/design-mode

> Design Mode turns the Orca browser into a pointer-to-code tool. Toggle it on, click any UI element on the rendered page, and the element drops into the agent chat as rich context — with its DOM, computed styles, and a screenshot.

点击元素时捕获：

- 元素的 HTML（外层与邻近节点）。
- 计算后的 CSS（颜色、字体、间距）。
- 元素的裁剪截图。
- dev-mode source map 可用时的源文件与行号。

以上作为一条附件进入当前 agent 终端。未发送的批注在刷新或重启后恢复；桌面 agent 可用 `orca tab annotations` 读取未发送批注。

## Orca：行级 diff 批注

来源：https://orca.dev/docs/review/annotate-ai-diff

> You leave comments on any line of any AI-generated hunk, then send them back to the agent as a single batch for revision — no copying line numbers, no context-switching.

批注钉在具体行，跨编辑跟随；`Send to agent` 把全部评论组成一条提示，选择 worktree 中的 agent 后发送。

## Orca：Chat UI

来源：https://orca.dev/docs/agents/native-chat

> Chat UI is a view for supported agent sessions.

结构化 chat 支持的 agent 列表含 Claude、Codex、Grok、OpenCode（含 2.x）、Pi、OMP、Antigravity、GitHub Copilot、Kimi Code、Cursor、Hermes、Kiro、Goose、Auggie、Gemini CLI、Factory Droid、Kilo Code、MiMo Code、Qwen Code。

可用范围原文：

> Chat UI ships on desktop for supported local and remote (paired server) agent sessions. The mobile companion reuses chat-style transcript patterns for the same paired sessions.

## Orca：Bots 与定时任务

来源：https://orca.dev/docs/bots

> A bot takes jobs from its chat, Slack, Linear, GitHub or a schedule. It works on your computer with your own Claude Code or Codex, or another supported agent, and reports back where you asked.

> Schedules can be hourly, daily, weekdays, weekly, cron or RRULE.

连接器覆盖 Slack、GitHub、Linear；每个 bot 可设 who can ask 与审批策略。

来源：https://orca.dev/docs/cli/automations

> `--trigger` accepts presets such as `hourly`, `daily`, `weekdays`, and `weekly`, plus cron expressions or RRULE strings.

自动化还支持 `--precheck` 跳过运行、指定 host/setup、`--reuse-session`、每次运行的 model/effort 附加参数。

## Herdr TUI：官方命令面与远程路径

来源：https://herdr.dev/llms.txt（2026-11-28 读取）

文档索引列出 concepts、CLI reference、plugins、marketplace、session-state、socket API、persistence-remote 等页面；索引与页面列表中没有 web 客户端或 HTTP 服务入口。

来源：https://raw.githubusercontent.com/herdrdev/herdr/v0.9.5/docs/next/website/src/content/docs/cli-reference.mdx

> Herdr commands for sessions, workspaces, tabs, panes, notifications, agents, waits, integrations, and status.

远程路径原文（persistence-remote.mdx）：

> Remote attach over SSH

> `herdr --remote workbox`

本机 `herdr 0.9.5 --help` 的命令组：workspace、worktree、tab、notification、agent、pane、session、integration、machine、api、config、channel；没有 web/HTTP 子命令。

## Herdr TUI：插件边界

来源：https://raw.githubusercontent.com/herdrdev/herdr/v0.9.5/docs/next/website/src/content/docs/plugins.mdx

> Runtime action registration and native non-terminal plugin UI are not part of plugin v1. Actions, event hooks, panes, and link handlers are all declared in the manifest.

插件可以提供 manifest 动作、事件钩子、终端 pane 与 link handler；Herdr 有插件机制（marketplace 与 plugins 文档）。

## 本机 Orca CLI 帮助（浏览器与桌面控制）

`/opt/Orca/orca-ide --help` 的命令组含：

- Browser Automation：`tab create`、`tab list`、`goto`、`snapshot`、`click`、`fill`、`type`、`screenshot`、`eval`。
- Computer Use：`computer click`、`computer type-text`、`computer get-app-state` 等。
- Mobile Emulator：`emulator tap`、`emulator type` 等。
- Automation、Bots、Accounts、Worktrees、Terminals、Orchestration。

## 对比结论（分析）

- Herdr TUI 的界面全部是终端 pane；没有官方 web 客户端，远程访问是 SSH attach/保存的 SSH 机器。
- Herdr 插件 v1 只能加动作、事件与终端 pane，不能加非终端 UI，因此无法自行补出浏览器面板或 diff 批注界面。
- Herdr 已有 workspace/tab/pane、agent 状态与等待、worktree、SSH 多机、通知、命名会话、插件与主题；这些不构成 Orca 的增量。
- Orca 的增量集中在图形表面：runtime 提供的 Web 客户端与手机 App、内置浏览器与 Design Mode、行级 diff 批注、结构化 Chat UI、bots 与定时任务。
- 未确认：Web 客户端与手机端功能是否逐项一致；内置浏览器与 Design Mode 在 Web 端是否可用。官方逐项描述集中在手机端与桌面端。
- 内置浏览器依赖 Electron sidecar 与 X11；本机无 `DISPLAY` 时 sidecar 未就绪，设置 `DISPLAY=:0` 后相同参数可启动，详见 `raw/agent-development-environments/2026-11-28-orca-deb-runtime-and-browser-sidecar.md`。

## 证据边界

- 一手直读：上述官方文档正文、本机两个 CLI 的帮助输出。
- 二手：仓库 wiki 的两篇综述文章，未作为独立来源。
- 推断：Herdr 插件无法补非终端 UI 是由 v1 限制推出的直接结论；Orca Web 端能力边界属未知项。
