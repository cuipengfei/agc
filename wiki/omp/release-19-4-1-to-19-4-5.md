# OMP 19.4.1–19.4.5：近期五版变更汇总

> Sources: can1357/oh-my-pi v19.4.1 至 v19.4.5 发布说明, 2026-12-01 至 2026-12-05
> Raw: [OMP v19.4.1–v19.4.5 发布说明摘录](../../raw/omp/2026-12-06-omp-19-4-1-to-19-4-5-release-notes.md)
> Updated: 2026-12-06

## Overview

`can1357/oh-my-pi` 在 2026-12-01 至 2026-12-05 连续发布了 `v19.4.1` 到 `v19.4.5` 五个版本。`v19.4.1` 与 `v19.4.2` 集中扩充工具、界面、自定义提供商识别与浏览器能力并带有一批配置/SDK 破坏性变更；`v19.4.3` 补齐 MCP/LSP/子代理隔离与审批护栏；`v19.4.4` 整理多个第三方提供商状态并修复 RPC 登录提示；`v19.4.5` 增加会话分支图与用量轮询控制。

## v19.4.1（2026-12-01）

- **工具与安全**：新增 `gitlab` 工具（`gitlab.enabled`）、GitHub `pr_update`、`edit` 的 `Insert Before Block` / `Insert After Block`，以及 MCP 服务器在工具调用期间弹出提问表单；新增 `toolInterceptor.enabled` / `toolInterceptor.rules`（支持正则或 `judge` 模型在审批前拦截并引导）；`agent.db` 凭据支持通过系统凭据库中的主密钥加密。
- **界面与提供商**：新增可选 `tui.screen: fullscreen`（带回滚、`Alt+/` 搜索与鼠标选择复制）和 `display.toolActivity`（`detailed`、`concise`、`hidden`，替代 `display.hideToolActivity`，`Ctrl+Shift+O` 切换）；Gemini 4 Neon 成为 Google、Google Vertex 与 Google AI Ultra 默认模型，新增 `kimi-code-global`（`kimi.ai`），`/fast` 切换 Devin fast 通道。
- **破坏性变更**：会话头不再按提供商 base URL 自动推断。Morph 改用 `x-session-id`，自定义指向 `api.x.ai` 的提供商需设置 `providerType: xai` 或 `compat.promptCacheSessionHeader` 才会发送 `x-grok-conv-id`。

## v19.4.2（2026-12-03）

- **自定义提供商与推理控制**：`models.yml` 中 `type` 支持 `vllm`、`sglang`、`tensorrt-llm`、`dynamo`、`lmdeploy`、`mlx-lm` 等引擎；未写 `type` 的自定义 OpenAI 兼容端点通过只读 GET 请求自动识别背后引擎并学习 thinking 控制方式。
- **执行、编辑与浏览器**：同一回复中互不依赖的工具调用并行执行；支持 `$$IMG1$$`、`$$VID1$$`、`$$ATT1$$`、`$$MDL1$$` 引用标记、编辑器 redo（`Ctrl+^`）、`/sampling temperature|top_p|top_k` 会话采样覆盖；浏览器新增 `tab.form()`、`waitUnobscured`、`tab.pageDialogs()`、`tab.waitForDownload()` 与 `tab.fetchFile()`。
- **评测、签名与修复**：新增 `omp wm-bench`、`omp size-bench` 与 GitHub Copilot `-1m` 长上下文模型；Windows 可执行文件带 Authenticode 签名；`antigravity-cli` 修复旧工具结果裁剪时截断当前对话的问题（`#21491`）。
- **破坏性变更**：`/slow` 改为无参切换并接受 `on`/`off`（查看状态改用 `/session info`）；`images.autoResize: false` 替换为 `images.noAutoResize: true`；浏览器 `select()` 返回 `{value, label, index}`；RPC `switch_session` 参数从 `sessionPath` 改为 `sessionId`；`ThinkingCapability` 拆分为包含 `enable`/`disable` 的结构。

## v19.4.3（2026-12-04）

- **模型与 Claude 选项**：`MiniMax-M4` 成为四个 MiniMax 提供商的默认模型并新增 `MINIMAX_CN_API_KEY`；Anthropic OAuth 请求对齐 Claude Code `2.1.336`；新增 `Progress updates instead of summaries` 与 `Anthropic Cache Keepalive` 设置。
- **隔离与护栏**：新增 `--only-mcp`、`mcp.allowedServers` 与 MCP 条目 `platforms` 过滤；新增用户级 `lsp.projectConfig`、`lsp.localBinaries`、`lsp.workspaceDiagnostics` 限制项目提供 LSP；子代理新增 `task.maxEffortByModel`、`task.peerMessaging: false` 与 frontmatter `memory: false`；审批与输入新增 `tools.approvalKeys: strict`、`input.confirmClear`、`input.confirmInterrupt` 与 `/session unpin`。
- **扩展 API**：支持 `ctx.hideSkill(name)` / `ctx.unhideSkill(name)`、读取 composer Vim 状态（`ctx.ui.composer.vimState()` / `onVimChange()`），以及扩展代用户回答工具审批。

## v19.4.4（2026-12-04）

- **提供商目录调整**：Yolo-Auto 将于 `2026-12-18` 下线，Inception 于 `2026-12-28` 后下线；OpenCode Zen 更名为 OpenCode Console（端点改至 `https://opencode.ai/inference`）；Umans 更名为 Umans AI 并结束包月 Coding Plan 改为按 token 付费；GitHub Copilot 默认改为 GPT-6.1 Sol（GPT-5.5 下线），Meta Model API 默认 Muse Spark 1.3。
- **登录、接口与修复**：OAuth 回调支持 `fallback-port`（`openai-codex` 设 `1457`）；模型中心（`Alt+M`）宽屏顶部显示价格与智能对比图；`antigravity-cli` 在 RPC 模式下登录改为引导用户回终端界面输入隐藏授权码（`#21554`）；SDK 新增 `AgentLoopConfig.getPruneToolDescriptions`，原生包移除 `TtyWriter` 并以 terminal output guard 替换 stderr guard。

## v19.4.5（2026-12-05）

- **会话分支图**：`/tree` 新增 Branches 图并在会话分叉后默认打开（`Alt+B` / `app.tree.graph` 切换）；`/resume` 将回退、编辑与重试折叠为单行（`Alt+E` 展开树）；Tern 中 `/rewind` 停靠可点击分叉图。
- **用量与压缩**：新增 `usage.refreshInterval`（`30s`、`1m`、`5m`、`off`）控制用量轮询；已保存重置的消耗记入日志；`omp auth-broker status` 显示本地版本并在与 broker 不一致时警告；`models.yml` 新增 `fallbackImageCountBudget`（默认 `5`，或 `off`）；`/` 命令补全按 frecency 排序；`snapcompact` 改按模型目录分类决定帧尺寸（DeepSeek V4.1 Flash 改用 `snapcompact-text-archive`，Devin Gemini 4 Carbon/Hydrogen 用 `1568px` 帧）；原生 `DesktopCapabilities.displayCount` 改为可选字段（`displayCount?: number`）。

## See Also

- [OMP 19.4.0：按使用行为看变化](release-19-4-0.md)
- [OMP `antigravity-cli`：Antigravity CLI 的 ACP provider](../omp-auth/antigravity-cli-acp-provider.md)
