# OMP 19.6.1 版本综述：模型预设隔离、共享工作树子代理、TUI 指令块与 `wait.watchdog` 缺码考证

> Sources: `can1357/oh-my-pi` v19.6.1 Release Notes 与五包 `CHANGELOG.md`（2026-12-14）；本机 OMP 19.6.1 配置快照与源码核查（2026-12-14）；GitHub 提交历史 `08aa633891`、`a0302eb355`、`v19.6.0...v19.6.1`（2026-12-14）
> Raw: [OMP v19.6.1 Release Notes、`wait.watchdog` 缺码考证与 `pi-tui` Markdown 源码摘录](../../raw/omp/2026-12-14-omp-19-6-1-release-and-tui-markdown.md); [OMP 19.6.0 → 19.6.1 配置增量、`modelPreset` 消费方与 `out://` 移除源码取证](../../raw/omp-config/2026-12-14-omp-19-6-1-config-delta-and-modelpreset.md)
> Updated: 2026-12-14

## Overview

OMP `v19.6.1`（2026-12-14T07:13Z 发布）聚焦六组变化：`/modelpreset` 改为会话级按名绑定并分离新会话默认值、子代理改用共享工作树并由主代理按波次统一构建验证、连续 `notify` 唤醒合并为单张 `wait` 卡片、会话分支与 prompt cache 复用修复、TUI/Tern 富文本指令块与 H3–H6 标题去 `#` 渲染，以及移除 `out://` 中途回复通道。核查还发现 changelog 中记载的 `wait.watchdog: true` 在 19.6.1 发行包与上游 `main` 均无对应实现代码。

## 1. 模型预设破坏性变更（#22741）

- `/modelpreset switch` 不再改写全局 `modelRoles`，改为写入新配置键 `modelPreset` 作为新会话默认预设；当前会话按名称记住预设，预设内声明的角色覆盖 `modelRoles`，未声明的角色回退 `modelRoles`，写 `null` 清空该角色，`--config` 覆盖层优先。
- 会话内对预设控制的角色或 `defaultThinkingLevel` 的改动只留在当前会话，直到执行 `/modelpreset save` 才写回；恢复、fork 或 rewind 带未保存改动的会话时会给出提示。
- 新增 `/modelpreset clear`（或在选择器里选 “no preset”），返回配置的 `modelRoles` 并让新会话不带预设启动；删除当前默认预设时一并清空 `modelPreset`。
- 详细配置差异与源码位置见 [OMP 19.6.0 → 19.6.1 配置增量与消费方核查](../omp-config/release-config-changes-19-6-1.md)。

## 2. 子代理共享工作树与按波次验证

- 子代理改为直接编辑同一个共享工作树，主代理收到单个结果即刻处理，待一波结果到齐后再统一构建和验证一次，取代以往每个子代理各自构建的做法。
- 这一改动改变的是默认子代理协作模式；显式开启 `task.isolation.enabled` 时的工作区隔离后端机制仍见 [OMP 子 agent 工作区隔离](subagent-workspace-isolation.md)。
- 机制推断（未实测）：共享工作树下若多个子代理并发修改同一文件仍可能互相覆盖，派发并行任务时需按文件范围分工。

## 3. `wait` 合并卡片与 `wait.watchdog` 缺码考证

- 后台 job 的 `notify` 输出唤醒 `wait` 后，紧接着的多次连续等待合并展示为一张卡片，汇总全部上报行与总等待时间。
- **`wait.watchdog` 实际不存在于 19.6.1**：
  - 2026-12-14 05:20 UTC 的早期 `CHANGELOG.md`（commit `08aa633891` 第 11 行）曾写明设计阈值：开启 `wait.watchdog: true` 后，连续等待 3 分钟即主动结束 `wait` 并提示主 agent 行动，触发条件包括 job 5 分钟无输出、子代理 5 分钟无请求、用户 10 分钟无消息或已完成结果压着未处理；3 分钟后 commit `a0302eb355` 将其改写为无具体阈值的表述。
  - 核对本机 `omp/19.6.1` 全包、GitHub `v19.6.1` tag、`main`（HEAD `0bc4fde`）及 `v19.6.0...v19.6.1` 全部 74 个提交，除 `CHANGELOG.md:17` 及 `dist` 副本外没有任何实现代码（`wait.ts` 最近一次修改在 2026-12-09）。推断该条目为 changelog 先写而代码未随包发布或已被撤回，当前写入配置不会报错也不会生效。
  - 现阶段实际生效的等待控制仍是 `wait.idleTimeout`（`src/tools/wait.ts:57-62`，默认 `ladder` 首窗 5 秒、顶窗 4 分钟起，随 prompt cache 最长 30 分钟，也可设为固定时长或 `none`）、后台 job 的 `notify` 唤醒，以及 `src/session/stalled-waiters.ts` 的 turn 收尾提醒。

## 4. 会话分支、缓存复用与可靠性修复

- **分支与历史边界**：`/clear` 后历史不会在退出恢复、手动重试或 checkpoint 恢复时重新出现（#22812）；fork 或导航进入一批工具调用时仅取当前分支记录的结果，不再混入兄弟分支（#22813）；rewind 或分支提示时恢复原始附件来源且不带旧通知，`/tree` 摘要包含根部被 rewind 的提示，`history://` 截断保留附件通知归属（#22814）。
- **Prompt Cache 与上下文同步**：composer 预测、`/btw`、recap、handoff、auto-learn 与原生压缩保留会话前缀设置以复用 prompt cache，Persistent 模式下的 fork 和 tangent 首轮也命中缓存（#22767）；`pi-agent-core` 修复 append-only 上下文同步，不再复用过期对话内容，工具的 `deferLoading`/`native` 变化会重发工具定义（#22811）。
- **重试与记忆**：`pi-ai` 对标有 `x-should-retry: false` 的临时错误跳过同模型重试，直接进入 fallback 链（无 fallback 则结束本轮，#22735）；`memory.backend: mnemopi` 下启动后首个 `omp -p` 或 RPC 提示即可自动召回记忆且首轮可用 `recall`（#22729）。
- **其他修复与改进**：`/precise` 对疑似异常跟进测量或诊断并在动手前核查对会话/服务/数据/版本历史的影响；Bash 二进制输出不再生成假图片附件（#22744）；重排 todo 不再以示例标题覆盖会话标题；`/review` 与 `/annotate code-review` 的 PR/MR 选择器支持实时搜索与直接打开编号或链接（#22760）；`pi-catalog` 将 Gemini 4 的 Argon、Carbon、Hydrogen、Neon 按独立 family 标注，并在 `ollama-cloud` 选择器中过滤返回 HTTP 410 的下架模型（#22825）。

## 5. 回复渲染、Tern 与扩展接口

- `pi-tui` 新增 callout（含 GitHub 风格 `> [!KIND]` 提醒）、折叠详情、tabs、columns、卡片网格、步骤时间线、前后对比统计、树与推断标记；文件行号引用（如 `src/foo.ts:42`）显示为紧凑标签并在文件存在时可点击；diff 块按行高亮并显示路径。
- H3–H6 标题不再显示 `#` 前缀，改为字形区分；语法与源码细节见 [Markdown 标题与指令块的 TUI 渲染](markdown-heading-rendering.md)。
- Tern 支持点击已发送消息的粘贴文本标签在编辑器打开全文、内嵌 SVG 放大保持清晰、长会话 fork/恢复更快且不重复上传已有图片，并修复从 Tern shell 启动终端时的乱码与图片方块问题（界面项来自 changelog，未在真机逐项复测）。
- 移除 `out://` 中途回复通道与 `out.enabled` 设置，agent 统一在最终回复中输出。
- 扩展接口新增 `ctx.ui.searchSelect`，支持随用户输入异步检索与分页，在 RPC/ACP 模式自动回退为普通对话框。

## See Also

- [OMP 19.6.0 → 19.6.1 配置增量与消费方核查](../omp-config/release-config-changes-19-6-1.md)
- [Markdown 标题与指令块的 TUI 渲染](markdown-heading-rendering.md)
- [OMP 19.6.0 版本综述](release-19-6-0.md)
- [OMP 子 agent 工作区隔离](subagent-workspace-isolation.md)
- [OMP 内建工具全集、会话暴露边界与内部地址空间](../omp-tools/builtin-tools-and-internal-urls.md)
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md)
