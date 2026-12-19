# OMP 19.8.4 客户端续行机制分类与持久化边界源码摘录

> Source: 本机安装包 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent` (`19.8.4`)、`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-agent-core` (`19.8.4`)、`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-ai` (`19.8.4`) 源码直读
> Collected: 2026-12-19
> Published: Unknown

## 1. 版本核对

三个核心包 `package.json` 版本号实测均为 `19.8.4`：

- `@oh-my-pi/pi-coding-agent`: `19.8.4`
- `@oh-my-pi/pi-agent-core`: `19.8.4`
- `@oh-my-pi/pi-ai`: `19.8.4`

## 2. 外层循环与六大类 28 种客户端续行机制索引（按子系统归类）

OMP 客户端收到一次模型 HTTP 响应后，有 6 大类、共 28 种客户端机制可能触发下一轮请求。下列 6 大类按触发子系统归类，不表示 6 组之间的全局先后顺序；在真实执行路径中，`pi-agent-core/src/agent-loop.ts:2059-2100` 会先在内层循环与让出边界取出 `steering`、`onBeforeYield` 与 `followUp`，待循环结束发出 `agent_end` 后，才进入 `pi-coding-agent/src/session/agent-session.ts:6690` 及之后的错误恢复与停后守卫处理。外层 `while (true)`（`pi-agent-core/src/agent-loop.ts:1534-1539`）无固定最大步数上限，只在触发可选 `config.deadline` 或 `/goal` 预算上限时停止。

### 一、内层工具循环与流内续接（`pi-agent-core/src/agent-loop.ts`）

| 编号 | 机制 | 源码位置 | 触发条件与行为 | JSONL 持久化 |
|---|---|---|---|---|
| 1 | 正常 `toolUse` 自续 | `pi-agent-core/src/agent-loop.ts:1539,1869` | `message.stopReason === "toolUse"` 且存在可执行 `toolCall`，执行完毕后继续内层循环 | 写入（assistant + toolResult） |
| 2 | `stopReason: "stop"` 携带完整 `toolCall` | `pi-agent-core/src/agent-loop.ts:830,1714,1855,1869` | `runnableStop` 将 `"stop"` 与 `"toolUse"` 同等视为可执行工具调用；存在完整 `toolCall` 块即照常执行并进入下一轮 | 写入（assistant + toolResult） |
| 3 | `stopReason: "length"` 截断 `toolCall` | `pi-agent-core/src/agent-loop.ts:1971,1990,4301,4344,4367` | 输出达到 token 上限导致工具调用未完整结束时，不执行该工具，生成 `source: "assistant_stop_length"` 的合成错误 `toolResult`（提示模型改用更小调用）并继续下一轮 | 写入（assistant + 合成 toolResult） |
| 4 | `pause_turn` 续行 | `pi-agent-core/src/agent-loop.ts:160,1473,2003,2017-2023` | `stopDetails.type === "pause_turn"` 且未超上限时递增 `pausedTurnContinuations`，置 `hasMoreToolCalls = true`、`continuesTurn = true` 继续下一轮 | 写入（assistant 携带 `stopDetails`） |
| 5 | `softRequiredTool` 升级续行 | `pi-agent-core/src/agent-loop.ts:1481,1592,1720-1724,1882-1902` | 模型未调用要求的工具而改调其他工具或直接停下时，丢弃旁路调用并配发跳过结果，再以强制工具选择重新发起请求 | 仅改调其他工具时可见 `assistant_stop_skipped`；零工具停下时无专用标记 |
| 6 | `HarmonyLeakInterruption` 流内中断重试 | `pi-agent-core/src/agent-loop.ts:242-249,1737-1743,2133,2657` | 检测到 GPT-5 Harmony 协议内容泄漏时抛出中断，最多截断恢复 2 次后才升级报错 | 仅内存中截断重发，不保留被拦截半截回复 |

### 二、流式守卫、协议错误与上下文溢出恢复

| 编号 | 机制 | 源码位置 | 触发条件与行为 | JSONL 持久化 |
|---|---|---|---|---|
| 7 | TTSR 流中拦截重发 | `pi-coding-agent/src/session/ttsr-coordinator.ts:88,620,636-637` | 输出流命中正则/规则条件时中断当前生成，注入 `customType: "ttsr-injection"` 并调度 `source: "ttsr-injection"` | 写入（aborted assistant + `ttsr-injection` + `ttsr_injection`） |
| 8 | `StreamingEditGuard` 预览失败恢复 | `pi-coding-agent/src/session/stream-guards.ts:11,24-33` | 流式 `edit` 参数预览失败时以 `"Streaming edit preview failed"` 中止，注入 `streaming-edit-recovery` 提示恢复 | 写入（aborted assistant + 合成 `assistant_stop_aborted` toolResult） |
| 9 | 思考循环检测与流内续行 | `pi-ai/src/utils/thinking-loop.ts:56,72,89,584` | 检测到模型思考文本陷入重复循环时中断流，19.8.4 由 `withThinkingLoopGuard` 在流层注入 `thinking-loop-continuation.md` 重试；更早版本通过 `customType: "thinking-loop-redirect"` 续行 | 早期版本写入 error assistant + `thinking-loop-redirect`；19.8.4 在流层处理 |
| 10 | 可重试错误自动重试与备用链切换 | `pi-coding-agent/src/session/agent-session.ts:6690,6727,6760,6776` | 上游流断开、限流、临时错误触发 `#recovery.handleRetryableError`，按 `maxRetries` 原模型重试或按备用链写入 `model_change(role="fallback")` 切换模型后重发 | 写入 error assistant、可选 `model_change(role="fallback")` 或 `model_usage(purpose="stream-retry:provider-error")` |
| 11 | 畸形函数调用重试（`malformed-function-call-retry`） | `pi-coding-agent/src/session/turn-recovery.ts:46,137,892,911,926-940,4030-4034` | Provider 报 `MALFORMED_FUNCTION_CALL` 时，最多重试 3 次（`MALFORMED_FUNCTION_CALL_MAX_RETRIES = 3`），通过 `agent.appendMessage` 注入模板并调度续行 | 提示仅写入内存（`agent.appendMessage`），不写入 JSONL |
| 12 | 已输出正文后断流续写（`stream-stall-continue`） | `pi-coding-agent/src/session/turn-recovery.ts:48,138,983,999-1014` | `stopDetails.type === "stream_interrupted_after_content"` 时保留已展示正文，最多续写 3 次（`STREAM_STALL_CONTINUE_MAX_RETRIES = 3`），调用 `agent.appendMessage` 注入续写提示并调度 `source: "stream-stall-continue"` | 保留 error assistant（含 `stopDetails`），续写提示仅存内存，下轮 assistant 挂在其 `parentId` 之下 |
| 13 | 上下文溢出升窗（`context-promotion-overflow`）与溢出压缩续行 | `pi-coding-agent/src/session/session-maintenance.ts:273-277,360-428,4270` | 命中上下文溢出且存在更大窗口目标时先调度 `source: "context-promotion-overflow"`；否则执行 `overflow` 压缩后再续行；若属真实字节/媒体负载超限且无 token 溢出证据则阻断自动续行 | 压缩写入 `type: "compaction"`（含 `tokensBefore`）与下轮重试 |
| 14 | 常规压缩后 `auto-continue` | `pi-coding-agent/src/session/agent-session.ts:284,7205,7229,7237` | 自动压缩完成后若仍有未完任务或排队消息，注入 `auto-continue.md`（`"Resume the user's latest intent..."`）或调度 `source: "compaction-queued-message"` | 写入 `type: "compaction"` 与 developer 角色提示 |
| 15 | 无工具 `length` 截断重试（`incomplete-retry`） | `pi-coding-agent/src/session/session-maintenance.ts:4085,4420-4424,4540,8039` | 无 `toolCall` 的回复触发 `stopReason === "length"`（如纯思考占满上限或 `response.incomplete`）时，尝试升窗、压缩或丢弃空/截断回复后调度 `source: "incomplete-retry"` | 可表现为同父节点的兄弟分支 assistant 或触发压缩 |

### 三、停下后的完整性检查、规则判官与规划守卫

| 编号 | 机制 | 源码位置 | 触发条件与行为 | JSONL 持久化 |
|---|---|---|---|---|
| 16 | 空停止重试（`empty-stop-retry`） | `pi-coding-agent/src/session/turn-recovery.ts:45,136,1395,1447-1473` | 产出无有效文本与工具调用的空回复时，最多重试 3 次（`EMPTY_STOP_MAX_RETRIES = 3`），调用 `agent.appendMessage` 注入提示并调度 `source: "empty-stop-retry"` | 提示仅存内存；保留旧版空 assistant 时呈兄弟分支，新版丢弃时记 `discarded-turn` |
| 17 | 意外停止判官（`unexpected-stop-retry`） | `pi-coding-agent/src/session/turn-recovery.ts:49,130,135,1545-1579` | 纯文字停下后调用判官模型（超时 15,000 ms），判定属于提前中断时最多重试 3 次（`UNEXPECTED_STOP_MAX_RETRIES = 3`），调用 `agent.appendMessage` 注入提示并调度续行 | `model_usage(purpose="unexpected-stop")` 仅记录判官调用与用量，不记录判决结果字段；续行提示本身仅存内存 |
| 18 | 精确模式续行（`precise-mode`） | `pi-coding-agent/src/session/turn-recovery.ts:47,79,745,1666-1673,1735-1751` | 启用精确模式时预测后由 `precise-stop` 分类判定，需要继续时通过 `agent.appendMessage` 注入 `preciseModeContinueTemplate` 并调度续行 | 分类调用写入 `model_usage(purpose="precise-stop")`，不记录判决字段，续行提示仅存内存 |
| 19 | TTSR 停后判官召回 | `pi-coding-agent/src/session/ttsr-coordinator.ts:620,636-637,888` | 模型完整停下后，独立规则判官检出违规时注入 `ttsr-injection` 并调度下一轮修正 | 写入 `model_usage(purpose="ttsr")` + `ttsr-injection` + `ttsr_injection` |
| 20 | Prewalk 规划期防早停（`prewalk-continue`） | `pi-coding-agent/src/session/prewalk.ts:23,37` | 处于 prewalk 调研/规划阶段却提前收尾时，注入 `customType: "prewalk-continue"` 拉回执行 | 写入 `custom_message(customType="prewalk-continue")` |
| 21 | 未完成待办提醒（`todo-reminder`） | `pi-coding-agent/src/session/todo-tracker.ts:257-351` | 存在未完成 todo 且不命中跳过条件时，注入提醒并调度 `source: "todo-reminder"`（默认上限 3 次） | 写入 developer 角色 `<system-reminder>` |
| 22 | 活动检查点未 rewind 守卫（`checkpoint-rewind-reminder`） | `pi-coding-agent/src/session/agent-session.ts:285,16342` | 存在活动 checkpoint 尚未调用 `rewind` 时，调用 `agent.appendMessage` 追加警告并调度 `source: "checkpoint-rewind-reminder"` | 仅写入内存（`agent.appendMessage`），不写入 JSONL |
| 23 | 计划模式提醒（`plan-mode-reminder`） | `pi-coding-agent/src/session/agent-session.ts:16512` | Plan 模式要求提交方案却停下时调度 `source: "plan-mode-reminder"` | 写入提醒消息 |
| 24 | 残留后台进程提醒（`leftover-processes`）与停滞等待守卫（`stalled-waiters`） | `pi-coding-agent/src/session/agent-session.ts:707,710,4744,6877,6884` | `bash` 遗留后台进程时注入提醒并调度 `source: "leftover-processes"`；检测到等待方停滞时调度 `source: "stalled-waiters"` | `leftover-processes` 写入 developer 提醒；`stalled-waiters` 仅写入内存 |
| 25 | 子代理空转 / 未回收后台作业 `yield` 守卫 | `pi-coding-agent/src/task/yield-driver.ts:8`、`pi-coding-agent/src/session/agent-session.ts:1306` | 子代理未调工具停下（`subagent-yield-reminder.md`）或自有后台作业未完成即调用 `yield`（`subagent-async-pending.md` / `subagent-jobs-block.md`）时推回继续 | 写入 developer 提醒或工具提示 |

### 四至六、排队消息、异步唤醒、Advisor 与外层自主模式

| 编号 | 机制 | 源码位置 | 触发条件与行为 | JSONL 持久化 |
|---|---|---|---|---|
| 26 | 运行中队列与旁白转发（`steering` / `followUp` / `btw → main`） | `pi-agent-core/src/agent-loop.ts:1463,2059,2083-2100`、`pi-coding-agent/src/modes/controllers/btw-controller.ts:97,810` | `steering` 在工具间隙切入；`followUp` 在 `onBeforeYield`（`agent-loop.ts:2083`）后取出续行（二者均早于 `agent_end` 恢复流程）；`steeringTarget: "aside"` 下旁白需要主代理行动时转发 `customType: "btw-inject"` | `steering` 写入 `steering: true`；`followUp` 写入普通 `user` 且无专用 `followUp` 字段（仅可由早于上轮响应时间戳观察到提前排队）；旁白转发写入 `btw-inject` |
| 27 | `agent_pause` 异步唤醒源与 Advisor 收尾复核 | `pi-coding-agent/src/session/agent-session.ts:518,1573,2329-2342`、`pi-coding-agent/src/session/session-advisors.ts:574,840,1937-2043` | 后台作业（`async-result`）、启动完成（`launch-completion`）、子代理 IRC（`irc:incoming`）唤醒暂停态；Advisor 依据 `advisor.continueSeverity` 决定对已结束运行是否续行（低于阈值走 `preserveAdvisorCard` 仅留卡片） | 写入对应 `custom_message`（`async-result`、`irc:incoming`、`launch-completion`、`advisor`） |
| 28 | 外层自主模式与扩展停止钩子（`/goal`、`autolearn-nudge`、`session-stop-continuation`、外层脚本循环） | `pi-coding-agent/src/modes/interactive-mode.ts:3084,3650`、`pi-coding-agent/src/autolearn/controller.ts:19,24`、`pi-coding-agent/src/sdk.ts:2069`、`pi-coding-agent/src/session/agent-session.ts:7427-7438,7647-7655` | `/goal` 未完成时注入 `goal-continuation`；自动学习满足条件时发送 `autolearn-nudge`；扩展 `session_stop` 钩子返回拦截上下文时写入 `session-stop-continuation`；外层 `/loop --until`、`/green`、`workflowz`、`autoresearch` 按各自外部条件重发 | `/goal`、`autolearn-nudge`、`session-stop-continuation` 写入 `custom_message`；外层脚本循环无统一专用标记 |

## 3. `stopReason: "length"` 截断 `toolCall` 的下轮回放条件

- `pi-agent-core/src/agent-loop.ts:1971,1990`：当 `message.stopReason === "length"` 且存在截断的 `toolCall`、且未超过 `deadline` 时，客户端跳过执行并生成合成 `toolResult`（`source: "assistant_stop_length"`，`agent-loop.ts:4301,4344,4367`），文本告知模型因达到输出 token 上限工具未执行，应改用更小调用，随后继续循环。
- `pi-ai/src/providers/transform-messages.ts:369-389,470-483`：下一轮向 provider 发送历史消息前调用 `sanitizeMalformedToolCalls`。若流式局部 JSON 解析器已经把截断参数闭合为合法对象，该截断 `toolCall` 与配对的 `assistant_stop_length` 错误结果会一起送回模型；若参数未能解析（保留 `__parseError`）且目标模型目录策略声明 `drop-unparsed-tool-calls`（`policy.dropUnparsedToolCalls === true`，例如 Gemini），则将损坏的 `toolCall` 及其配对错误结果一并剥除，不送往上游。

## 4. `advisor.continueSeverity` 收尾门控

- `pi-coding-agent/src/session/session-advisors.ts:574,840,1937-1985,2033-2043`：在 OMP `19.8.4` 中，主代理产出最终文本且无排队工作时，Advisor 笔记是否发起一轮续行由 `#continuesFinishedRun(severity)` 对照 `advisor.continueSeverity` 配置判定。严重度低于该阈值的笔记（如普通 `nit`）不会拉起新回合，而是通过 `preserveAdvisorCard` 保留卡片展示给用户。

## 5. `discarded-turn` 持久化边界

- `pi-coding-agent/src/session/session-manager.ts:185-187,5373-5390`：`discardEntryDurably` 删除一条 assistant 记录时，只写入一条 `purpose: "discarded-turn"` 的 `model_usage` 条目（含 `api`、`provider`、`model`、`usage`、`stopReason`、可选 `errorMessage`）和一条空摘要 `branch_summary`（`kind: "discarded-entry-branch"`），不保存被丢弃 assistant 消息的 `content` 正文。因此仅凭 `discarded-turn` 的 token 用量不能反推原回复是空回复还是具体文本。

## 6. 顺路捎带注入项与续行触发项的分界

以下 6 类消息仅在已经确定要发起下一轮请求时随上下文一并捎带，自身不触发新的模型请求：

- `tool-call-loop-redirect`（`pi-coding-agent/src/session/tool-call-loop-redirect.ts:3-4`、`advisor/loop-guard.ts:6`）
- `prewalk-checklist`（`pi-coding-agent/src/session/prewalk.ts:22,38`）
- `todo-error-reminder`（`pi-coding-agent/src/session/agent-session.ts:6060,6069,6470`，`deliverAs: "nextTurn"`）
- `date-cwd-reminder`（`pi-coding-agent/src/sdk.ts:262`、`session/agent-session.ts:487`）
- `lsp-late-diagnostic`（`pi-coding-agent/src/sdk.ts:216`、`session/transcript/messages.ts:36`）
- `plannotator-inbox-reminder`（扩展侧下一轮注入）
