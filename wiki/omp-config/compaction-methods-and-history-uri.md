# OMP Compaction Methods & History URI Tool Support

> Sources: can1357/oh-my-pi source code at `/home/cpf/code-inside/oh-my-pi` (`d2c894854d`), 2026-10-09; installed `@oh-my-pi/pi-coding-agent` 18.8.7 source, 2026-10-10; OMP session JSONL `01a1163e` + log `omp.2026-10-10.41920.log`, 2026-10-10; 本机 oh-my-pi 源码直读（换窗门控、前瞻带宽、裁剪保护区）, 2026-11-01; installed `@oh-my-pi/pi-coding-agent` 19.0.1 source + session JSONL + log `omp.2026-11-21.<PID>.log`, 2026-11-21; oh-my-pi v19.4.6 与 v19.4.9 release notes, 2026-12-06 至 2026-12-08; `@oh-my-pi/pi-agent-core` v19.6.0 `shake.ts` 源码直读与 v19.6.0 release notes, 2026-12-13; installed `@oh-my-pi/pi-coding-agent` 19.8.6 `/compact` 与 `/handoff` 源码直读, 2026-12-20; installed `@oh-my-pi/pi-coding-agent` 19.8.13 `compaction/registry.ts` 与 `default-changes.ts` 源码直读, 2026-12-24
> Raw: [compaction methods and history URI (2026-10-09)](../../raw/omp-config/2026-10-09-compaction-methods-and-history-uri.md); [experimental context management (2026-09-11)](../../raw/omp-config/2026-09-11-experimental-context-management.md); [experimental context deep dive (2026-09-12)](../../raw/omp-config/2026-09-12-experimental-context-deep-dive.md); [Vibe mode 关闭实验性 rollover (2026-10-10)](../../raw/omp-config/2026-10-10-vibe-mode-disables-experimental-rollover.md); [OpenAI Responses API Compaction 官方指南、Codex 源码与社区取舍摘录](../../raw/openai-api/2026-10-24-responses-compaction-docs-and-community.md); [OMP 换窗与裁剪机制](../../raw/omp-config/2026-11-01-omp-experimental-rollover-and-prune-mechanics.md); [OMP 19.0.1 自动换窗运行取证](../../raw/omp-config/2026-11-21-omp-19-rollover-runtime-forensics.md); [OMP v19.4.6 Release Notes 摘录](../../raw/omp/2026-12-06-omp-19-4-6-release-notes.md); [OMP v19.4.9 发布说明摘录](../../raw/omp/2026-12-08-omp-19-4-9-release-notes.md); [OMP 19.6.0 配置增量、/precise 门控与 Shake 配对折叠源码取证](../../raw/omp-config/2026-12-13-omp-19-6-0-config-precise-and-shake-audit.md); [OMP v19.6.0 Release Notes 摘录](../../raw/omp/2026-12-13-omp-19-6-0-release-notes.md); [OMP 19.8.6 `/compact <text>` 与 `/handoff <text>` 源码与本机路由取证](../../raw/omp-slash-commands/2026-12-20-compact-vs-handoff-with-text-source-audit.md); [OMP 默认配置变更提示机制与 v19.8.13 两项默认值变更源码及实测摘录](../../raw/omp-config/2026-12-24-omp-changed-default-prompts-and-19-8-13-revert.md)
> Updated: 2026-12-24

## Overview

OMP 提供五种本地压缩方法（remote、snapcompact、handoff、shake、soft），按 `methodOrder` 链式 fallback。soft 和 handoff 都调用 LLM 生成摘要，但 soft 用压缩候选链模型、生成两段摘要；handoff 用当前模型、生成单份 markdown 文档。实验性 rollover 不调用 LLM，依赖 notebook 和 `history://current/full` 恢复上下文。`history://current/full` 支持 read、grep、find 三种工具，compact 后模型可搜索完整历史。

## 五种压缩方法

| 方法 | 调 LLM | 做什么 |
|---|---|---|
| remote | 否（服务端） | 用 OpenAI Responses 或 Anthropic compaction beta 的服务端压缩 |
| snapcompact | 否（视觉模型读图） | 把历史渲染成位图，视觉模型读回 |
| handoff | 是 | 生成固定格式的 markdown 交接文档 |
| shake | 否 | 本地丢弃工具输出、图片、thinking 等重内容 |
| soft | 是 | 用配置的压缩模型生成摘要，替换被裁掉的历史 |

## 默认 fallback chain

默认顺序：`remote → snapcompact → handoff → shake → soft`。用户配置 `methodOrder` 后，过滤非法项、去重、保留顺序；未列出的默认方法不会自动补回。

> **Status: Outdated** (2026-12-24)
> `v19.8.13`（`src/session/compaction/registry.ts:126-134`、`CHANGELOG.md`）中 `DEFAULT_COMPACTION_METHOD_ORDER` 为 `["remote", "handoff", "snapcompact", "spotlight", "shake", "smolscan", "soft"]`：`spotlight` 与 `smolscan` 在 `19.8.13` 之前已纳入 7 项默认链，`v19.8.13` 的变动是将 `handoff` 调至 `snapcompact` 之前（在 `DEFAULT_CHANGES` 中标为 `unannounced`，不触发升级弹窗，详见 [OMP 默认配置变更提示机制](changed-default-prompts.md)）。

运行时按顺序尝试，第一个能跑的成功方法执行。失败判定：抛错或返回空结果 → 下一个；方法不可跑（如 remote 无服务端支持）→ 跳过；shake 回收不足 → 下一个。例外：手动 `/compact snapcompact` 失败没有 fallback。

19.4.6 起失败切换语义收紧：remote 压缩首次失败后立即尝试 `compaction.methodOrder` 中的下一种方法；19.4.6 之前会在 provider 自身重试之后回放同一个失败的 remote 压缩多轮，把会话阻塞数分钟（#21885，v19.4.6 release notes）。

19.4.9 发布说明记录两项 remote 压缩缓存修复（本机尚未安装该版本）：GPT-6.2 Sol 与 Azure OpenAI 的 V2 远程压缩改为复用正常对话回合的 prompt cache（#22097）；Codex 与 OpenAI 远程压缩发送与正常回合一致的 Text Verbosity 与 Responses Lite/full 请求格式，且在 GPT-6 会话中途切换思考强度后仍保持缓存复用。

19.6.0 起 `shake` 不再原地改写 `toolCall.arguments`（`pi-agent-core/src/compaction/shake.ts:20-23,147-150`）：旧版插入的 `[shaken ~N tokens …]` 占位文本会被模型复制到后续工具调用参数中；新版回收超大工具调用输入时，将成对的 `(toolCall, toolResult)` 交互一起折叠为一个清空后的 `toolCall` 加上运行框架提示 `[collapsed 1 tool call (<toolName>) — recover: ...]`。同期 `/switch` 与 Alt+P 切模型改为立即生效，即使上下文超出新模型窗口也先完成切换，压缩推迟到下一条消息前按 `spotlight → shake` 执行，取消压缩不再取消切换。

## soft vs handoff

两者都调用 LLM、都写同一个 compaction entry、都截断历史。区别：

| 维度 | soft | handoff |
|---|---|---|
| 模型 | 压缩候选链（`compactionModel` 或 fallback） | 当前模型 |
| LLM 调用次数 | 两次：`generateSummary`（完整摘要）+ `generateShortSummary`（短摘要） | 一次：`generateDocument` |
| 输出 | 完整摘要 + 短摘要（给 UI 显示） | 单份 markdown 文档 |
| 输入 pipeline | 对话序列化成纯文本，包在 `<conversation>` 标签里 | 完整 live pipeline（系统提示、工具定义、消息历史） |
| 落盘 | 不写磁盘 | 自动触发且 `handoffSaveToDisk=true` 时写磁盘 |
| 失败行为 | 自动 fallback 到下一个方法 | 手动直接报错，无 fallback |

19.8.6 源码补充（`compaction/registry.ts:50-58`、`compaction/handoff.ts:105-198`、`session-maintenance.ts:1736-1790, 2178-2201`）：`handoff` 标记为 `background: true`，在后台基于分支 `snapshot` 运行且复用当前主对话热缓存（`toolChoice: "none"`），若生成期间会话 `generation` 推进则提交前丢弃并报错；`countContextOverrun` 超窗时直接报错不回退 `soft`，而 `soft` 支持窗口分块滚动折叠。在未显式指定模式子命令的手动 `/compact <text>` 下，`customInstructions` 会跳过实验性 `rollover`，且 `runsManually` 会跳过 `shake` 与 `handoff`，直接落入 `soft`（`/handoff <text>` 等价于 `/compact handoff <text>`）。

## 实验性 rollover

`experimentalContextManagement: true` 时，自动触发走 rollover，不调用任何压缩方法。用固定 prompt 作为 `summary` 写入 compaction entry，保留 `firstKeptEntryId` 之后的尾部消息。但配置开关为 true 不等于每次都走 rollover：`#usesExperimentalContextManagement()` 是开关 AND 工具表面（`session-maintenance.ts:576-582`），工具表面要求 `context_notes`、`new_context`、`read`、`grep` 四项都启用且已注册（`agent-session.ts:562-567`、`2238-2243`，18.8.7）。工具门不满足时，自动压缩退回 `methodOrder`。

rollover 后模型有三样恢复机制：
1. **notebook**：模型在 rollover 前被提醒写 `context_notes`，记录任务状态、决定、改动文件、阻塞点、下一步
2. **保留尾部**：`firstKeptEntryId` 之后的近期消息保留在上下文里
3. **`history://current/full`**：完整历史入口，支持 read、grep、find

如果模型没写 notebook，它仍可用 grep 或 find 搜索完整历史，找回之前的工作内容。

## v19.0.1 运行时取证：rollover 不先跑 shake

2026-11-21 12:21:03（UTC+8），父会话 `<SESSION_ID>` 的 compaction entry `<ENTRY_ID>` 记录 `details.kind: "experimental-context-rollover"`、`tokensBefore: 370256`；同一秒的 runtime log 记录 `messagesBefore: 715`、`messagesAfter: 20`。续接会话 `<SESSION_ID>` 的 `parentSession` 字段指回父会话。

已安装 19.0.1 的 `runAutoCompaction` 在 `usesExperimentalContextManagement()` 为真时直接调用 `#runExperimentalContextRollover` 并返回，后续 `resolveCompactionMethodOrder` 与 `shake` 分支不会执行；rollover 的 result 使用固定 `experimentalContextRolloverPrompt` 并以 `method: undefined` 提交，因此没有压缩摘要模型调用。

日志中的 `methods: ["shake","handoff","soft"]` 来自阈值决策日志写入的 `resolveCompactionMethodOrder(compactionSettings.methodOrder)`，是配置顺序，不是当次执行顺序。12:12:52 和 12:17:40 的两次阈值决策均为 `shouldCompact: false`，早于 12:21:03 的 rollover。


## Vibe mode 使实验 rollover 失效

进入 Vibe mode 时，主会话有效工具被改为 `read`、可选 `todo` 与五个 `vibe_*` 工具（`interactive-mode.ts:6002-6025` 调 `activateVibeTools(["read"]+可选 todo)`；`vibe.ts:30` 的 `VIBE_TOOL_NAMES` 为 `vibe_spawn/send/wait/kill/list`，`vibe.ts:275` 的 `createVibeTools` 安装它们），不含 `grep`、`context_notes`、`new_context`。因此即使 `experimentalContextManagement: true`，Vibe 期间的自动压缩也不满足上节的工具门。

运行取证（邻近会话 `01a1163e`，JSONL + `omp.2026-10-10.41920.log`）：

- 该会话全部 8 次压缩的模式—结果对应：普通模式 5 次全部 `experimental-context-rollover`；Vibe 模式 3 次全部 `soft`。
- 当次 Vibe 压缩（`2026-10-09T16:29:54.047Z`，落在进入 `15:29:57.064Z`、退出 `17:17:23.286Z` 区间内）记录 `method: "soft"`，日志显示 `handoff` autoTriggered 无内容后由 `soft` 完成（263177 → 48597）。

**证据边界**：Vibe 收缩工具表面导致工具门不满足属机制推断，由时间窗覆盖、安装版实现与 8 次模式—结果一致三项支撑。压缩那一刻的精确工具清单无独立 dump；当次运行的 OMP 应用版本未独立证实；`shake` 自动分支归属只见 advisor context reset，未独立确认。

## history://current/full 工具支持

实测当前会话（2026-10-09）：

| 工具 | 结果 |
|---|---|
| `read` | 支持，支持行号选择器 |
| `grep` | 支持，关键词搜索 |
| `find` | 支持，语义搜索 |
| `glob` | 返回 URI 本身，无实际匹配 |
| `ast-grep` | 解析失败（markdown 非代码） |

`history-protocol.ts` 声明 `selectors: "lines"`，未声明 grep/find 支持，但实测可用。在下述 gate 满足时，compact 或 rollover 后模型可用这些工具主动恢复之前的上下文，不必完全依赖 notebook 或摘要。

**限制条件**：`history://current/full` 仅在 `experimentalContextManagement === true` 且存在 caller-bound live session branch 时可用。关闭实验开关时，普通 compact 后的模型无法访问该 URI。

每次解析该 URI 都重新调 `getSessionBranch()` 取调用方当前 branch（`history-protocol.ts:377-387`），无 registry、无 on-disk fallback。若 `getSessionBranch()` 返回另一 branch，则 URI 渲染该 branch 历史；无 live branch 时抛错不可解析。branch 切换与 resume 后能否再用，取决于调用方是否重新绑定 live branch，调用方生命周期本次未追踪，标为推断。

## 当前配置

- `compaction.methodOrder: [shake, handoff, soft]`
- `compaction.experimentalContextManagement: true`

自动压缩在工具门满足时走实验性 rollover；实验开关关闭、运行时工具门不满足（如 Vibe mode）、或手动带 mode/focus 的 `/compact` 时，走 methodOrder 链。

## 换窗与裁剪的保护区

实验性 rollover 的判定来自 `#usesExperimentalContextManagement()`：`compaction.experimentalContextManagement: true`，且 `context_notes`、`new_context`、`read`、`grep` 四项工具同时在生效工具表面。这一判定只管自动压缩路径；`history://current/full` 的可用性另有条件（调用者为 owner 并绑定 live branch），两层要分开看。判定不成立时回落到 `methodOrder`，切换开关后要重启才刷新工具列表。

压缩在阈值前有前瞻带宽：后台摘要器在 `clamp(12.5% × 阈值, 8,192, 32,000)` 的区间内启动，先算好摘要再等触发点。

裁剪保护最近 16,000 tokens 的尾部（`shake`）与 8,000 tokens 的后缀（`pruning`）；整段刷写要等空闲超过 90 分钟，即超过 1 小时缓存 TTL。保护窗内的内容原样发出，命中机会不受影响；窗外的消息被裁剪或改写会改变前缀，使其后整段缓存失效。长会话里"前缀没动却掉缓存"因此不该先归因于本地裁剪。

## See Also

- [OMP 命令的等价与不等价](../omp-slash-commands/command-equivalents-and-semantics.md) — `/compact <text>` 与 `/handoff <text>` 逐维对照与选型
- [OMP Experimental Context Management vs OpenCode DCP](experimental-context-vs-dcp.md) — 实验性 rollover 与 DCP 的对比
- [Compaction Model 与 Thinking Level](compaction-model.md) — 压缩模型选择与 thinking 档位
- [Compaction 阈值解析机制](compaction-threshold.md) — 阈值计算与后备空间
- [Snapcompact 机制](snapcompact-mechanics.md) — 视觉模型读图的压缩方法
- [OpenAI Responses API Remote Compaction 与客户端 Normal Compaction 对比](../openai-api/responses-compaction-vs-normal-compaction.md) — OpenAI 原生加密压缩的三条路径、增量差异与跨模型 Agent 双轨取舍
- [OMP 默认配置变更提示机制（changed-default prompts）：触发门控、seen-defaults 状态与 CI 门禁](changed-default-prompts.md)
