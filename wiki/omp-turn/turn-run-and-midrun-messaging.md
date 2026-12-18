# OMP Turn、Run 与中途消息投递模式

> Sources: 本机 OMP 19.0.1 源码直读, 2026-11-21; oh-my-pi GitHub 提交记录, 2026-11-16 与 2026-05-22; 本机安装包 @oh-my-pi/pi-coding-agent 19.4.9 的收尾续行守卫与限制源码直读, 2026-12-08; can1357/oh-my-pi v19.8.2 Release Notes 与本机 19.8.2 配置快照, 2026-12-18
> Raw: [turn 与 run 生命周期源码摘录](../../raw/omp-turn/2026-11-21-omp-turn-lifecycle-source.md); [中途消息投递模式源码摘录](../../raw/omp-turn/2026-11-21-omp-midrun-message-modes-source.md); [收尾续行机制与各自限制](../../raw/omp-turn/2026-12-08-continuation-mechanisms-and-limits.md); [各模式系统指令对照](../../raw/omp-modes/2026-11-02-mode-system-instructions.md); [workflowz 运行时与生命周期源码摘录](../../raw/omp-modes/2026-10-27-workflowz-runtime-source-excerpts.md); [OMP advisor 18.2.6 运行时语义核验摘录](../../raw/omp-config/2026-09-19-advisor-runtime-18-2-6.md); [OMP v19.8.0 至 v19.8.2 Release Notes](../../raw/omp/2026-12-18-omp-release-19-8-0-to-19-8-2.md); [OMP 19.7.1 至 19.8.2 本机配置与交互面差异摘录](../../raw/omp-config/2026-12-18-omp-config-diff-19-7-1-to-19-8-2.md)
> Updated: 2026-12-18

## Overview

OMP 中 `turn` 是一次模型 HTTP 响应及其产生的工具调用和结果；`run` 是 OMP 处理一次用户指令的完整过程，可包含多个 `turn`。非 Goal 模式下长任务的步数由模型自主决定，没有预设最大步数上限。用户中途发消息有三种底层队列：steering（打断当前批次）、followUp（等内层循环停下后注入）、aside（非打断旁注）。`run` 的结束由 AgentSession 统一判定，只在无任何唤醒源时发出 `agent_end`。

## Turn 的生命周期

一个 `turn` 从 OMP 发起 HTTP 请求开始，到 `turn_end` 事件登记结束（`agent-loop.ts:1392-1865`）。

正常流程中一个 `turn` 对应一次 HTTP 请求和流式响应。模型在同一条响应里可以同时输出 `text` 块和 `toolCall` 块。OMP 提取 `toolCall` 后执行工具，执行完毕发出 `turn_end`，然后根据 `hasMoreToolCalls` 决定是否开启下一个 `turn`。

`stopReason` 的语义需要区分：API 返回 `"stop"` 只表示模型停止生成文字，不表示工具循环结束。只要消息中包含未截断的 `toolCall` 块，即使 `stopReason === "stop"`，OMP 仍会执行这些工具并进入下一个 `turn`（`agent-loop.ts:1677-1701`）。只有 `stopReason === "length"`（达到 max_tokens 截断）时，尾部不完整的 `toolCall` 才会被放弃。

## Run 的生命周期

一个 `run` 从 `agent_start` 开始，经过多个 `turn`，最终发出 `agent_end`（`agent-loop.ts:1925`）。

在 2026-11-16 的提交 `07308793` 之前，每次模型循环停下都会发出 `agent_end`，导致界面状态栏、RPC 客户端等模块误以为整个 `run` 已结束。该提交将"模型循环停下"与"整个 `run` 结束"分开：中间停止发出 `agent_pause`，只有没有任何唤醒源时才发出 `agent_end`。

唤醒源（wakeSources）共四类：当前会话启动的后台 `bash` 作业、排队待投递的异步结果或子代理消息、仍在运行的子代理、子代理通信锁。只要存在唤醒源，`run` 就不会结束，而是进入 `agent_pause` 状态，终端标题保持 `running`。

外部 RPC、JSON 输出和扩展插件通过 `loop-end-wire.ts` 兼容层接收 `agent_end` 消息，但标记 `isTerminal: false` 代表"中途暂停"；`run` 真正结束才发送 `isTerminal: true`。

## 非 Goal 长任务的步数控制

非 Goal 模式下，模型自主决定每一步调用什么工具。外层 `while (true)` 循环没有预设最大步数上限。只要模型在每个 `turn` 的响应中继续输出 `toolCall`，OMP 执行完工具就会自动开启下一个 `turn`。

`onBeforeYield` 是宿主在模型停止后的最后一个续行检查点（`agent-loop.ts:1901-1902`）。如果 OMP 需要注入续行指令（例如 JEV decision API 判定模型提前停止），通过 `config.onBeforeYield` 或 `followUp` 队列实现。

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

### joinActiveTurn 的 admission 边界

外部客户端（如 ACP 桥）调用 `joinActiveTurn` 时，OMP 只在客户端 `prompt` 的 `run` 仍然存活期间才接受消息，否则返回 `false` 让调用方保留内容（`agent-session.ts:10556-10621`）。

### steeringMode / followUpMode 配置

`steeringMode` 和 `followUpMode` 各有 `"all"` 和 `"one-at-a-time"` 两种取值。`"all"` 在到达边界时把队列里攒的多条消息一次性全放进同一个 HTTP 请求；`"one-at-a-time"` 每次 `turn` 只取一条（`agent.ts:138-140,460-461`）。

## See Also

- [OMP 内建工具全集、会话暴露边界与内部地址空间](../omp-tools/builtin-tools-and-internal-urls.md)
- [OMP 工具调用循环防护与 exemptTools](../omp-config/tool-call-loop-guard.md)
- [OMP hook-status footer：主题着色与变化提示](../omp-extensibility/hook-status-footer-patterns.md)
- [OMP 普通终端下 pendingShell 与 btwAside 挤占主输出区](../omp/terminal-dock-starvation-pending-shell-and-btw-aside.md)
