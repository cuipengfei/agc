# OMP Turn、Run 与中途消息投递模式

> Sources: 本机 OMP 19.0.1 源码直读, 2026-11-21; oh-my-pi GitHub 提交记录, 2026-11-16 与 2026-05-22; 本机安装包 @oh-my-pi/pi-coding-agent 19.4.9 的收尾续行守卫与限制源码直读, 2026-12-08; can1357/oh-my-pi v19.8.2 Release Notes 与本机 19.8.2 配置快照, 2026-12-18; 本机安装包 @oh-my-pi/pi-coding-agent 19.8.4、pi-agent-core 19.8.4、pi-ai 19.8.4 客户端续行机制源码直读, 2026-12-19 与 2026-12-20; can1357/oh-my-pi v19.8.12 Release Notes 与本机 19.8.12 配置快照, 2026-12-24; can1357/oh-my-pi v19.8.13 源码与提交 4565c597d6 / b3ffba5ac9, 2026-12-24
> Raw: [turn 与 run 生命周期源码摘录](../../raw/omp-turn/2026-11-21-omp-turn-lifecycle-source.md); [中途消息投递模式源码摘录](../../raw/omp-turn/2026-11-21-omp-midrun-message-modes-source.md); [收尾续行机制与各自限制](../../raw/omp-turn/2026-12-08-continuation-mechanisms-and-limits.md); [OMP 19.8.4 客户端续行机制分类与持久化边界源码摘录](../../raw/omp-turn/2026-12-19-omp-19-8-4-continuation-pipeline-source.md); [OMP 19.8.4 内外双层循环源码摘录与单场 Advisor 分模型审查快照](../../raw/omp-turn/2026-12-20-omp-19-8-4-outer-inner-loop-and-advisor-model-audit.md); [各模式系统指令对照](../../raw/omp-modes/2026-11-02-mode-system-instructions.md); [workflowz 运行时与生命周期源码摘录](../../raw/omp-modes/2026-10-27-workflowz-runtime-source-excerpts.md); [OMP advisor 18.2.6 运行时语义核验摘录](../../raw/omp-config/2026-09-19-advisor-runtime-18-2-6.md); [OMP v19.8.0 至 v19.8.2 Release Notes](../../raw/omp/2026-12-18-omp-release-19-8-0-to-19-8-2.md); [OMP 19.7.1 至 19.8.2 本机配置与交互面差异摘录](../../raw/omp-config/2026-12-18-omp-config-diff-19-7-1-to-19-8-2.md); [OMP 19.8.11 → 19.8.12 配置与交互面增量摘录](../../raw/omp-config/2026-12-24-omp-19-8-12-config-delta-and-local-apply.md); [OMP 默认配置变更提示机制与 v19.8.13 两项默认值变更源码及实测摘录](../../raw/omp-config/2026-12-24-omp-changed-default-prompts-and-19-8-13-revert.md)
> Updated: 2026-12-24

## Overview

OMP 中 `turn` 是一次模型 HTTP 响应及其产生的工具调用和结果；`run` 是 OMP 处理一次用户指令的完整过程，可包含多个 `turn`。非 Goal 模式下长任务的步数由模型自主决定，没有预设最大步数上限。用户中途发消息有三种底层队列：steering（打断当前批次）、followUp（等内层循环停下后注入）、aside（非打断旁注）。`run` 的结束由 AgentSession 统一判定，只在无任何唤醒源时发出 `agent_end`。

## Turn 的生命周期

一个 `turn` 从 OMP 发起 HTTP 请求开始，到 `turn_end` 事件登记结束（`agent-loop.ts:1392-1865`）。

正常流程中一个 `turn` 对应一次 HTTP 请求和流式响应。模型在同一条响应里可以同时输出 `text` 块和 `toolCall` 块。OMP 提取 `toolCall` 后执行工具，执行完毕发出 `turn_end`，然后根据 `hasMoreToolCalls` 决定是否开启下一个 `turn`。

`stopReason` 的语义需要区分：API 返回 `"stop"` 只表示模型停止生成文字，不表示工具循环结束。只要消息中包含未截断的 `toolCall` 块，即使 `stopReason === "stop"`，OMP 仍会执行这些工具并进入下一个 `turn`（19.8.4 `pi-agent-core/src/agent-loop.ts:830,1714,1855,1869`）。只有 `stopReason === "length"`（达到输出 token 上限）时，尾部被截断的 `toolCall` 才不会被执行。

遇到 `stopReason === "length"` 截断 `toolCall` 且未超 `deadline` 时，客户端会跳过执行并配发 `source: "assistant_stop_length"` 的合成错误 `toolResult`，提示模型改用更小调用并继续循环（`pi-agent-core/src/agent-loop.ts:1971,1990,4301,4344,4367`）。下轮发往 provider 前，`sanitizeMalformedToolCalls`（`pi-ai/src/providers/transform-messages.ts:369-389,470-483`）按参数解析状态分流：流式局部 JSON 解析器若已闭合截断参数为合法对象，该截断 `toolCall` 与合成错误结果会一并送回下轮模型；若参数未能解析（含 `__parseError`）且目标模型策略声明 `drop-unparsed-tool-calls`（如 Gemini），则在发送前把损坏的 `toolCall` 与配对错误结果一起剥除。

## Run 的生命周期

一个 `run` 从 `agent_start` 开始，经过多个 `turn`，最终发出 `agent_end`（`agent-loop.ts:1925`）。

在 2026-11-16 的提交 `07308793` 之前，每次模型循环停下都会发出 `agent_end`，导致界面状态栏、RPC 客户端等模块误以为整个 `run` 已结束。该提交将"模型循环停下"与"整个 `run` 结束"分开：中间停止发出 `agent_pause`，只有没有任何唤醒源时才发出 `agent_end`。

唤醒源（wakeSources）共四类：当前会话启动的后台 `bash` 作业、排队待投递的异步结果或子代理消息、仍在运行的子代理、子代理通信锁。只要存在唤醒源，`run` 就不会结束，而是进入 `agent_pause` 状态，终端标题保持 `running`。

外部 RPC、JSON 输出和扩展插件通过 `loop-end-wire.ts` 兼容层接收 `agent_end` 消息，但标记 `isTerminal: false` 代表"中途暂停"；`run` 真正结束才发送 `isTerminal: true`。

## 非 Goal 长任务的步数控制

非 Goal 模式下，模型自主决定每一步调用什么工具。外层 `while (true)` 循环没有预设最大步数上限。只要模型在每个 `turn` 的响应中继续输出 `toolCall`，OMP 执行完工具就会自动开启下一个 `turn`。

`onBeforeYield` 是宿主在模型停止后的最后一个续行检查点（`agent-loop.ts:1901-1902`）。如果 OMP 需要注入续行指令（例如 JEV decision API 判定模型提前停止），通过 `config.onBeforeYield` 或 `followUp` 队列实现。

## 内层循环、外层循环与会话层三层分工

把单次模型循环再拆开看，`19.8.4` 的 `pi-agent-core/src/agent-loop.ts` 实际是内外两层嵌套，外面再接会话层：

- **内层（`agent-loop.ts:1537-1539`，`while (hasMoreToolCalls || pendingMessages.length > 0)`）**：连续跑工具调用与实时插话 `steering`。每轮结束时（`agent-loop.ts:2050-2066`），若还要继续调工具，把 `work` 档非打断旁注 `resolveAsides(getAsideMessages("work"))` 与 `steering` 合并成下一轮输入；若模型准备停下，则只留 `steering`，故意把 `aside` 留给外层——源码注释明写这是为了防止一条被动旁注抢在 `followUp` 之前单独多触发一轮。
- **外层（`agent-loop.ts:1535` 注释 `Outer loop: continues when queued follow-up messages arrive after agent would stop`，随后 `while (true)`）**：内层退出后运行 `onBeforeYield`，补 poll 一次 `steering`（防止插话在 `onBeforeYield` 执行期间落入队列而滞留），再一次性拉取 `stop` 档旁注与 `followUp`（`agent-loop.ts:2077-2092`）。三类任一非空就 `continue` 重启内层，全空才 `break` 退出本次模型循环。
- **会话层（`pi-coding-agent/src/session/agent-session.ts`）**：两层都退出后才接管错误重试、压缩、停后守卫与 `agent_pause` 异步唤醒。

行业归属上，内层工具循环与外层会话编排是主流 coding agent 的通用职责；把单次模型循环再分成内外两层来隔开 `steering` / `followUp` / `aside` 三套优先级队列，属于 Pi / OMP 家族特有实现。它与方法论上的「双层循环（外层 PDCA 规划 + 内层操控循环）」同名不同义，后者是任务设计框架。完整对照见 [2026 年 Coding Agent 循环与外层调度架构对照](../ai-coding-agents/coding-agent-loop-architectures-2026.md)。

## 谁决定生命周期事件与循环推进

主模型只决定两件与推进有关的事：本轮回复写什么文字、是否附带工具调用。其余状态都由 OMP 的固定代码算出，不依赖模型自我判断。

| 事件或判定 | 产出方 | 依据 |
|---|---|---|
| `turn_end` | OMP 代码 | 本轮流式响应结束，且该响应携带的工具已全部执行、结果已回收 |
| 是否开启下一轮 | OMP 代码 | 响应含未截断的工具调用，且停止原因为 `toolUse` 或 `stop`；`length` 时放弃尾部残缺工具 |
| `agent_end` | OMP 代码 | 工具循环停下、无排队消息、无唤醒源 |

Advisor 收到的「本轮仍在进行」标记同源：代码在记录 `turn_end` 时已知道下一轮模型请求即将发起，因此把该增量标记为中间状态。

## 关闭意外停止检测后，哪些机制仍可续行

`features.unexpectedStopDetection` 只管「纯文字停下是否算意外」的一路分类。关掉它之后，下面这些机制仍会把准备收尾的运行推回下一轮，但每一条都有自己的上限或跳过条件，不构成完成保证。

1. **工具调用自驱动**：模型每轮继续发出工具调用，工具执行完就自动发起下一轮，外层循环没有预设步数上限。
2. **空停止守卫**：模型交出空回复（或仅未签名思考、或 provider 空输出错误）时自动重试，`EMPTY_STOP_MAX_RETRIES` 为 3；超出后转为最终错误，不再继续。
3. **待办提醒**：仍有未完成的 todo 项时，注入一条提醒并要求继续，默认上限 `todo.remindersMax: 3`。以下情况不发：等待用户回答、计划模式、目标预算耗尽、用户强制过工具选择、`todo.reminders` 或 `todo.enabled` 关闭、`todo` 不在生效工具表面、已有唤醒源、上一条提醒尚未得到行动。
4. **`/goal` 模式**：完成前必须调用 `goal({op:"complete"})`；该模式下的待办提醒会被目标预算状态旁路，预算耗尽即不再用待办拦住收尾。
5. **checkpoint 守卫**：存在活动检查点且尚未 rewind 时，追加一条 developer 角色警告（「You MUST call rewind … before yielding」）并调度继续，属提示加调度，不是硬拒绝。
6. **后台唤醒源**：存在后台作业、子代理或排队结果时，运行只进入暂停而不发出终态 `agent_end`；唤醒源消失后才结束。注意它与第 3 条互斥：有唤醒源时不再发待办提醒。
7. **外层循环模式**：`/loop --until <命令>` 用退出码决定是否重发同一提示，`/green` 盯 CI，`workflowz` 以池中工作项是否排空为准。

关掉意外停止检测后，模型写一段纯文字准备收尾时，是否被接回取决于当时还有哪些信号：有待办但提醒已达上限、被关闭，或正在等用户回答，收尾仍会成立；有活动检查点、后台唤醒源或环绕模式，则会被接回循环。因此「建了待办」不等于完成保证，每条入路都有次数与状态条件，真正的完成判定要靠外部验证或模式门槛。

## 客户端六大类续行机制（OMP 19.8.4 全量，按子系统归类）

OMP `19.8.4` 收到一次模型 HTTP 响应后，共有 **6 大类、28 种客户端续行机制**可能触发下一次请求。下表按触发子系统归类，不代表 6 组之间的全局先后顺序；实际执行顺序上，`pi-agent-core/src/agent-loop.ts:2059-2100` 会先在内层循环与让出边界取出 `steering`、`onBeforeYield` 与 `followUp`，待循环结束发出 `agent_end` 后，才进入 `pi-coding-agent/src/session/agent-session.ts:6690` 及之后的错误恢复与停后守卫。

| 触发子系统 | 包含机制（共 28 种） | 核心源码位置（OMP `19.8.4`） |
|---|---|---|
| 内层工具循环与流内续接 | 1) 正常 `toolUse`；2) `stop` 带完整 `toolCall`；3) `length` 截断 `toolCall` 合成错误续跑；4) `pause_turn` 续行；5) `softRequiredTool` 升级续行；6) `HarmonyLeakInterruption` 最多 2 次截断恢复 | `pi-agent-core/src/agent-loop.ts:1534-2023,242-249,1737-1743` |
| 流式守卫、协议错误与溢出恢复 | 7) TTSR 流中拦截重发；8) `StreamingEditGuard` 预览失败恢复；9) 思考循环检测续行（19.8.4 由 `withThinkingLoopGuard` 在流层处理，早期版本发 `thinking-loop-redirect`）；10) 可重试错误原模型重试与备用链切换；11) 畸形函数调用重试（上限 3 次）；12) 已输出正文后断流续写（上限 3 次）；13) 溢出升窗（`context-promotion-overflow`）与溢出压缩续行；14) 常规压缩后 `auto-continue`；15) 无工具 `length` 截断重试（`incomplete-retry`） | `ttsr-coordinator.ts:88,620,636-637`；`stream-guards.ts:11,24-33`；`pi-ai/src/utils/thinking-loop.ts:56,72,89,584`；`agent-session.ts:6690-6776,7205-7237`；`turn-recovery.ts:137-138,892-1014`；`session-maintenance.ts:273-428,4270,4420-4540` |
| 停下后的完整性检查、规则判官与规划守卫 | 16) 空停止重试（上限 3 次）；17) 意外停止判官（超时 15,000 ms，上限 3 次）；18) 精确模式续行（`precise-mode`）；19) TTSR 停后判官召回；20) `prewalk-continue` 规划期防早停；21) 未完成待办提醒（`todo-reminder`，默认上限 3 次）；22) 活动检查点未 rewind 守卫（`checkpoint-rewind-reminder`）；23) 计划模式提醒（`plan-mode-reminder`）；24) 残留后台进程提醒（`leftover-processes`）与停滞等待守卫（`stalled-waiters`）；25) 子代理空转 / 未回收后台作业 `yield` 守卫 | `turn-recovery.ts:130-136,1395-1751`；`ttsr-coordinator.ts:620,888`；`prewalk.ts:23,37`；`todo-tracker.ts:257-351`；`agent-session.ts:1306,4744,6877-6884,16342,16512`；`task/yield-driver.ts:8` |
| 运行中队列与旁白转发 | 26) `steering`、`followUp`（在 `onBeforeYield` 之后取出）与 `steeringTarget: "aside"` 转发的 `btw-inject`（`btw → main`） | `agent-loop.ts:1463,2059,2083-2100`；`btw-controller.ts:97,810` |
| 异步唤醒源与 Advisor 收尾复核 | 27) `agent_pause` 下的 `async-result`、`irc:incoming`、`launch-completion` 唤醒，以及 Advisor 收尾复核 | `agent-session.ts:518,1573,2329-2342`；`session-advisors.ts:574,840,1937-2043` |
| 外层自主模式与扩展停止钩子 | 28) `/goal`（`goal-continuation`）、`autolearn-nudge`、扩展 `session_stop` 钩子（`session-stop-continuation`），以及 `/loop --until`、`/green`、`workflowz`、`autoresearch` 外层循环 | `interactive-mode.ts:3084,3650`；`autolearn/controller.ts:19,24`；`sdk.ts:2069`；`agent-session.ts:7427-7438,7647-7655` |

### Advisor 收尾续行门控与顺路捎带项分界

- **`advisor.continueSeverity` 门控**：在 OMP `19.8.4` 中，主模型交出最终文本且无排队工作时，Advisor 笔记由 `#continuesFinishedRun(severity)` 对照 `advisor.continueSeverity` 决定是否拉起下一轮（`session-advisors.ts:574,840,1937-2043`）；严重度低于该阈值的笔记通过 `preserveAdvisorCard` 只保留展示卡片，不触发续行。
- **顺路捎带项不等于续行触发项**：`tool-call-loop-redirect`、`prewalk-checklist`、`todo-error-reminder`（`deliverAs: "nextTurn"`）、`date-cwd-reminder`、`lsp-late-diagnostic`、`plannotator-inbox-reminder` 仅在已经决定发送下一轮时附带注入上下文，自身不会把准备结束的对话拉起新回合。
- **部分续行提示只存内存**：`malformed-function-call-retry`、`stream-stall-continue`、`empty-stop-retry`、`unexpected-stop-retry`、`precise-mode`、`checkpoint-rewind-reminder`、`stalled-waiters` 均通过 `agent.appendMessage` 注入内存提示而不直接写入 JSONL；事后分析历史日志需结合树结构与 `model_usage` 判别（详见历史会话实证文章）。

## 中途消息投递模式

用户在 `run` 运行中途发消息时，根据发送方式进入不同的底层队列：

| 模式 | 键盘入口 | 何时进入 HTTP 请求 | 是否打断当前工具批次 | 底层队列 |
|---|---|---|---|---|
| steering | `Enter` | 当前 `turn` 结束时 | 是（打断 interruptible 工具） | `#steeringQueue` |
| followUp | `Ctrl+Enter` | 内层工具循环停下后（`onBeforeYield` 之后） | 否 | `#followUpQueue` |
| aside | 无直接入口 | 下一个 `turn` 边界顺带捎入 | 否（不打断工具批次） | IRC aside 队列 |
| btw / `?问题` | `?` 或 `/btw` | 不进主会话队列 | 完全旁路 | 独立问答面板 |
| nextTurn | 扩展 API | 下一个 `turn` 开始时 | 否 | 扩展内部队列 |

### steering 模式

steering 消息在入队时带 `steering: true` 标记（`agent-session.ts:10805-10814`）。OMP 在下一个 `turn` 开头取出时，给消息套上高优先级提示框（`messages.ts:771-773`、`user-interjection.md:1-4`）：

```xml
<system-notice>
User interjection during work: priority; supersedes conflicting prior instructions. Re-read; ensure current work reflects user intent.
</system-notice>
你的原话
```

当前 `turn` 正在执行的工具批次中，纯等待类工具（`interruptible: true`，如 `wait`、`vibe`）会被跳过并标记 `Skipped due to queued user message`；普通 side-effecting 工具（`bash`、`edit`、`read`）不会被跳过，继续执行完毕（`agent-loop.ts:3597-3616`）。支持协作让位的长耗时 `bash` 会收到 `steeringSignal` 自动转入后台。

### followUp 模式

followUp 消息不带 `steering: true` 标记，也不加 `<system-notice>` 外框。OMP 不会在两个工具 `turn` 之间插队，而是等模型把手头所有连续的 `toolCall` 全部跑完、内层循环原本准备停下时，才从队列取出放进下一个 `turn`。

### aside 模式

aside 队列没有用户键盘入口，由三类调用方使用：子代理 IRC 通信（`#irc.queueAside`）、Advisor 温和提醒（`advise-tool.ts:76`）、扩展插件 `deliverAs: "aside"`。aside 消息在下一个 `turn` 边界顺带捎入上下文，不打断当前工具批次，除唤醒纯等待的 `wait` 外不会触发 `steeringSignal`。

注意区分同名配置：OMP `v19.8.2` 新增的 `steeringTarget: "aside"`（默认 `"steer"`）并非把用户输入送入上述底层 `aside` 队列，而是把运行期间按回车提交的消息路由到每次 run 独立的旁白会话即时作答，仅把需要主 agent 行动的请求转发为 steering 消息（在记录中显示为 `btw → main`），未回复消息则在主 agent 结束后原样交给它。

> **Status: Outdated** (2026-12-24)
> 自 OMP `v19.8.12` 起，`steeringTarget` 的默认值已从 `"steer"` 改为 `"aside"`（详见 [OMP 19.8.12 配置与交互面变化](../omp-config/release-config-changes-19-8-12.md)）；其余路由语义（独立旁白会话即时作答、仅转发可执行请求为 `btw → main`）未变。

> **Status: Outdated** (2026-12-24)
> 上述 `v19.8.12` 默认值在 `v19.8.13`（提交 `4565c597d6`，`2026-12-24T00:16:35Z`）已回调回 `"steer"`，`aside` 恢复为 opt-in；同时 `v19.8.13`（提交 `b3ffba5ac9`）为 `steeringTarget: aside` 新增快速双击回车直发主 agent 的操作，详见 [OMP 默认配置变更提示机制](../omp-config/changed-default-prompts.md)。

### joinActiveTurn 的 admission 边界

外部客户端（如 ACP 桥）调用 `joinActiveTurn` 时，OMP 只在客户端 `prompt` 的 `run` 仍然存活期间才接受消息，否则返回 `false` 让调用方保留内容（`agent-session.ts:10556-10621`）。

### steeringMode / followUpMode 配置

`steeringMode` 和 `followUpMode` 各有 `"all"` 和 `"one-at-a-time"` 两种取值。`"all"` 在到达边界时把队列里攒的多条消息一次性全放进同一个 HTTP 请求；`"one-at-a-time"` 每次 `turn` 只取一条（`agent.ts:138-140,460-461`）。

## See Also

- [OMP 历史会话续行实证与长时自主运行分析](session-history-continuation-and-long-runs.md)
- [2026 年 Coding Agent 循环与外层调度架构对照](../ai-coding-agents/coding-agent-loop-architectures-2026.md)
- [OMP Advisor Concern 投递策略](../omp-config/advisor-concern-delivery-policy.md)
- [OMP 内建工具全集、会话暴露边界与内部地址空间](../omp-tools/builtin-tools-and-internal-urls.md)
- [OMP 工具调用循环防护与 exemptTools](../omp-config/tool-call-loop-guard.md)
- [OMP hook-status footer：主题着色与变化提示](../omp-extensibility/hook-status-footer-patterns.md)
- [OMP 普通终端下 pendingShell 与 btwAside 挤占主输出区](../omp/terminal-dock-starvation-pending-shell-and-btw-aside.md)
- [OMP 19.8.12 配置与交互面变化（相对 19.8.11）及本机切换与闭环](../omp-config/release-config-changes-19-8-12.md)
- [OMP 默认配置变更提示机制（changed-default prompts）：触发门控、seen-defaults 状态与 CI 门禁](../omp-config/changed-default-prompts.md)
