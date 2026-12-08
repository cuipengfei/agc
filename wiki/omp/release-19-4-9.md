# OMP 19.4.9：按使用行为看变化

> Sources: can1357/oh-my-pi v19.4.9 发布说明, 2026-12-08
> Raw: [OMP v19.4.9 发布说明摘录](../../raw/omp/2026-12-08-omp-19-4-9-release-notes.md)
> Updated: 2026-12-08

## Overview

`can1357/oh-my-pi` 在 2026-12-08 发布的 `v19.4.9` 移除了 `encourageEdits` 开关并新增 `task.agentMcp`、`relocateForeignReasoning`、`task.pendingJobs` 三项配置，同时向扩展开放外部后台任务与外部子代理注册接口，补充 20 秒卡顿诊断与 `/debug request` 实时跟踪，并集中修复了 Antigravity CLI 工具结果截断、V2 远程压缩提示词缓存、XDG 缓存目录与 Chrome relay 多会话共享标签问题。

## 配置迁移与子代理边界

- **移除 `encourageEdits`**：不再提供配置开关，agent 固定收到优先用 `edit` 修改单文件的指令，通过 `bash` 运行 Python 脚本改文件被明确劝阻，`sed` 与 `perl` 仍允许。
- **按代理隔离 MCP 服务**：配置项 `task.agentMcp`（如 `scout: none`）与代理定义 frontmatter `mcp:`（`none` 或服务器名列表）共同限制子代理及其派生代理可见的 MCP 工具、指令和资源。
- **后台任务结束交接**：`task.pendingJobs` 默认值为 `handoff`，子代理结束时直接返回结果并把仍在运行的后台 `bash` 任务交给父会话；设为 `block` 时继续提醒子代理先等待或取消任务。
- **跨模型切到 Claude 的推理保留**：切换到 Claude 时不再把其他模型的推理重放为 assistant 文本；开启 `relocateForeignReasoning`（`Model → Thinking`，默认关闭）后，可将其他模型推理中的代码块与技术笔记保留在原回合的工具结果中（底层由 `StreamOptions.relocateDemotedReasoning` 控制）。

## 扩展接口与工具行为

- **外部作业与子代理 API**：`ctx.startAsyncJob()` 允许扩展把自有工作注册为后台作业并接入 `wait`、作业列表和取消；`ctx.startAgent()` 允许扩展把外部代理登记为子代理，接入花名册、Agent Hub、HUD、`agent://`、`history://` 以及 RPC `steer_subagent` / `cancel_subagent`。
- **Shell 与 `read` 改进**：`bash` 工具的 `python` 命令改由预先启动的解释器拉起独立子进程（设 `PI_DISABLE_WARM_PYTHON=1` 可跳过），Work Tape 按程序名拆分记录 `omp.tape.cmd` 与 `Bash rg · sed · python3` 标题；`read` 把外源范围参数（`offset`/`limit`、`start_line`/`end_line`、`from`/`to`、`view_range`、`line_range`、`range`、`lines`、`raw`）自动转成行内路径选择器，无行号区间读取不再多输出区块首尾越界行（#21987）。
- **`omp auth-gateway serve` 角色路由**：请求 `model` 接受 `@smol` 等角色选择器，按 `modelRoles` → `retry.fallbackChains` → 内置优先级列表解析首个可用模型。

## 诊断、交互与修复

- **卡顿与调试**：请求超过 20 秒无进展时在旋转图标旁显示状态与重试倒计时（如 `529 · retry 3/10 in 18s`），可展开查看请求 ID 与事件速率；新增 `/debug <tool>` 与 `/debug request` 实时跟踪最近请求；`F5`（`Alt+R`）立即中断当前请求并触发自动重试。
- **凭据误报与解除**：粘贴触发 Secret detected 提示时新增「Not a secret」按普通文本粘贴，新增 `/secrets rm #<n>` 解除仅限当前会话的秘密保护。
- **Antigravity CLI 与缓存**：Antigravity CLI 在工具结果超过约 10 KB MCP 上限时仍向模型传递完整结果（#22175），并在批量工具调用与 `/shake thinking` 后保留活跃对话（#22176、#22164）；GPT-6.2 Sol、Azure OpenAI、Codex 与 OpenAI 远程压缩在 V2/正常路径复用前序回合 prompt cache（#22097）；启用 XDG 缓存时，文件跟踪钩子与 JS eval 环境迁入 `$XDG_CACHE_HOME/omp/cache`（#22145）；多会话使用 Chrome relay 时不再因其他 omp 会话占用标签页而报 `Another debugger is already attached`。

## See Also

- [OMP 19.4.1–19.4.5：近期五版变更汇总](release-19-4-1-to-19-4-5.md)
- [OMP 19.4.8 配置增量与新增键消费方源码核查](../omp-config/release-config-changes-19-4-8.md)
- [OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider](../omp-auth/antigravity-cli-acp-provider.md)
- [OMP Hooks vs Extensions](../omp-extensibility/hooks-vs-extensions.md)
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md)
