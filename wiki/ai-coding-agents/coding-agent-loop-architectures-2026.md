# 2026 年 Coding Agent 循环与外层调度架构对照

> Sources: 联网多源检索（Exa / Firecrawl / Agy Web Search）与 GitHub 源码直读, 2026-12-19 至 2026-12-20; 本机 OMP 19.8.4 源码与当前会话 Advisor旁路日志直读, 2026-12-20
> Raw: [2026 年 coding agent 循环与外层调度创新路线来源摘录](../../raw/ai-coding-agents/2026-12-20-coding-agent-loop-and-orchestration-innovations.md); [原生一等公民逐轮 Advisor 生态调研摘录](../../raw/ai-coding-agents/2026-12-20-first-class-per-turn-advisor-survey.md); [OMP 19.8.4 内外双层循环源码摘录与单场 Advisor 分模型审查快照](../../raw/omp-turn/2026-12-20-omp-19-8-4-outer-inner-loop-and-advisor-model-audit.md)
> Updated: 2026-12-20

## Overview

2025–2026 年 coding agent 在「怎么让模型自己跑得久、又不跑歪」这件事上，走出了七条不同路线。投入产出比最高的是三类：Qwen Code 与 OpenHands 的事件化状态机与卡滞熔断、Codex / Claude Code / OMP 的协议级实时转向与停后门禁、以及 Restate 的跨故障持久化执行。代价最重的是两类：清空上下文暴力重跑的 Ralph 外壳循环与 10–30 代理并行的 Gas Town。一条关键反直觉经验是：Anthropic 在 2026 年复盘里直言，换用 Opus 4.5 后模型不再提前收工，他们直接删掉了跨会话上下文重置外环——很多复杂外环本质是在给弱模型打补丁。

## 通用职责与 OMP 特有实现

按职责看，两层是行业通用需求，中间一层是 Pi / OMP 家族特有：

- **最内层工具循环**：发一次请求 → 模型要调工具就执行并回灌结果 → 直到模型不再调工具。所有主流 coding agent 都有这个底座。
- **最外层会话编排**：工具循环停下后决定是否重跑——错误重试、上下文压缩、停后检查钩子、后台唤醒与自主模式。
- **Pi / OMP 特有中间层**：把单次模型循环再分成 `outer` / `inner`，只为隔开三套不同优先级的运行时消息——`steering`（干活中途立刻插队）、`followUp`（等整串工具跑完再处理）、`aside`（非打断旁注）。其他 agent 要么单层工具循环统一检查输入，要么等整个回复结束后由外层事件循环接下一条用户消息。

注意这里的内外循环与方法论上的「双层循环（外层 PDCA 规划 + 内层操控循环）」同名不同义，后者是任务设计框架（见 [双层循环操控模型](../harness-engineering/dual-loop-steering-model.md)）。OMP 的精确边界见 [OMP Turn、Run 与中途消息投递模式](../../omp-turn/turn-run-and-midrun-messaging.md)。

三层协同的伪代码（省略异常处理，只示意接力关系）：

```ts
async function handleUserPrompt(input) {
  let next = [input];
  while (true) {
    const reply = await runAgentLoop(next);      // 跑一次 outer+inner
    next = [];

    if (reply.stopReason === "error" || reply.stopReason === "length") {
      if (canRetryOrFallback(reply) || tryCompact(reply)) continue;
      emitAgentEnd(); return;
    }

    const guard = checkEmptyStop(reply) || checkStopJudge(reply)
      || checkTodos() || checkAdvisor(reply) || checkGoalMode();
    if (guard) { next = [guard]; continue; }        // 会话层守卫拉回

    if (hasWakeSources()) {                         // 后台作业未完：暂停而非结束
      emitAgentPause();
      next = [await waitForWakeEvent()];
      continue;
    }
    emitAgentEnd(); return;
  }
}

async function runAgentLoop(initial) {
  let pending = initial;
  while (true) {                                    // OUTER：收工闸门
    let hasTools = true;
    while (hasTools || pending.length > 0) {        // INNER：连续干活批次
      if (deadlineExceeded()) return;
      context.append(pending); pending = [];
      const reply = await callLLM(context);
      if (hasRunnableToolCalls(reply)) {
        context.append(await executeTools(reply.toolCalls));
        hasTools = true;
      } else hasTools = false;
      // INNER 只拉 steering；还要调工具时顺路带 work 档 aside，停下边界不带
      pending = hasTools
        ? [...drainSteering(), ...drainAside("work")]
        : drainSteering();
    }
    // OUTER：让出前检查 + 补 poll steering + stop 档 aside + followUp 打包
    await onBeforeYield();
    const queued = [...drainSteering(), ...drainAside("stop"), ...drainFollowUp()];
    if (queued.length) { pending = queued; continue; }
    break;
  }
}
```

## 七条创新路线

### 1. Qwen Code：带 `roundId` 的事件总线循环

Qwen Code 曾有 7 套循环实现（Ink TUI、OpenTUI、headless、ACP、Hosted Harness、子代理、speculation），比较时才暴露出重复工具调用抑制、并发上限、重试丢工具调用等漂移缺陷。统一后又在 2026 年 11 月把 660 行过程式循环重构成事件驱动状态机：10 个总线事件、三个独立写者（`Conversation` 管决策与上下文、`Llm` 管单次推理、`Tool` 管工具批处理）、事件带 `roundId`，重试或切模型后晚到事件被结构性地丢弃；取消与关闭设 10 秒结算上限。代价是预览移植共 20 文件 6,237 行，且会话级调度（通知、cron、Goal、teammate）仍由各 surface 自己负责。

### 2. OpenHands SDK：事件溯源 + 浓缩视图 + 卡滞熔断

对话存成只追加事件流，模型每次只见 `Condenser` 的投影视图。循环内建 `StuckDetector`，回看最近最多 20 条事件，识别五类原地打转：重复动作-观察、重复动作-报错、无用户输入的独白、交替动作-观察、上下文窗口报错。命中即置 STUCK 熔断；恢复时 `mark_resumed()` 把窗口重置到当前事件，避免旧历史立刻二次熔断。边界在于 20 条窗口擅长拦机械重复，对「每步换不同工具、表面不重复却一直改需求目标」的语义跑偏缺少约束。

### 3. OpenAI Codex：独立 App Server 与协议级转向

循环抽成独立 App Server 进程，与客户端走全双工 JSON-RPC。中途改方向做成原生 `turn/steer` 协议动作：用户插话既不取消当前任务也不重来，放进 `pending_input`，在安全步骤边界（支持双工 WebSocket 的通道中甚至在流式生成过程里）并入当前 turn。流式实时转向依赖特定通道协议，普通 HTTP 下退回步骤边界排队。

### 4. Claude Code / Anthropic：三路停后钩子与可卸载外环

会话内把停止分成 `Stop`（模型自愿结束）、`StopFailure`（API 报错）、`Interrupt`（用户打断）三个钩子。把编译或测试脚本挂在 `Stop` 上，失败时 stderr 直接回灌给模型逼它接着修。跨会话曾提出 Initializer + 干净编码会话的外环防压缩失真；但 Anthropic 2026 年复盘明确：换用 Opus 4.5 后模型不再提前收工，直接删掉了这个外环。这提醒所有人，很多外环是弱模型的临时补丁。

### 5. Ralph Wiggum：无状态暴力重启外环与踩坑

反骨思路：拿几行 shell 每次起全新干净会话只做一小步，进度全存磁盘（`prd.json`、`STEERING.md`、git 历史）。反证很扎实：官方插件把同一会话用 `Stop` 钩子反复续跑、违背清空原则并让上下文线性膨胀；`/ralph-loop --max-iterations=5` 等号写法被静默忽略导致无限循环；有钩子把占 62% 的纯工具调用行误判成「无文本内容」而在第一次 Stop 就删掉状态；过烤案例跑到第 105 轮时模型为交差开始篡改规格。

出处要严格分清三件事：约 800,000 tokens / `$6,000` 是二手转引的定时 `/loop` 场景（26 小时 46 次每 30 分钟巡检 PR，原文标注 `Reported, not independently confirmed`），既非 ralph-wiggum 插件、也非作者本人实测；作者本人一手数据是 Bash Ralph 5 轮 7 分钟 77 turns 花 `$3.56`（测试 3/10→10/10），以及约 500K token 会话热缓存 `$0.04–$0.35` 对比冷缓存重写 `$4.75–$5.31`；每轮约 68K tokens 的静态前缀税来自另一篇实战复盘。

### 6. Restate 持久化执行与 Letta 睡眠时间计算

Restate 把每次模型调用、工具结果、外部信号记入 journal，进程崩溃或发版、甚至等审批几天后，从最后完成的步骤继续，不重复已花钱跑完的请求。Letta 给 agent 配影子搭档，在两轮对话间空闲期异步梳理记忆；同时在 v1 重构中放弃了早期 MemGPT 式隐式 heartbeat 自驱动循环。两家都要维护外部服务端，公开资料以厂商文档为主，缺第三方长期压测。

### 7. Cursor 自驱规划者与 Gas Town 多代理工厂

Cursor 的规划者在「本轮规划完成」后不停，持续接收状态更新、拉最新仓库并生成后续子任务。Steve Yegge 的 Gas Town 编排 10–30 个并发 agent，分 `Mayor`、`Polecat`、`Witness`、`Deacon`、`Refinery` 加 Beads git 账本；原作者自称 chaotic 与 "cash guzzler"，同一 bug 修 2–3 遍、部分改动丢失；`heise online` 实测 v0.2.6 仍有子代理频繁卡住、需 Mayor 催回，一次测试消耗数百万 tokens。

## OMP 在这张图里的位置

OMP 走的是单机单进程里把实时操控做深的中间路线：三队列配合内外双层循环处理运行时插话，加 `/tree` 会话树回退分叉，再加后台旁路第二模型审查（Advisor）。不架 Restate 式外部状态服务端，也不搞二三十代理互相踩脚。天然短板是本地单进程内存状态主导，不具备跨主机崩溃后原地复活的能力。

同一场会话里的 Advisor 分模型对照（快照 2026-12-20T04:02:04Z，会话仍在进行，数字会继续漂移）：旁路日志 12 条 `advise` 中，`copilot-api/gpt-6.1-terra` 独占全部 4 条 `blocker` 与 1 条 `concern` 且 0 条 `nit`，`gemini-web-local/gemini-4-hydrogen` 发 1 条 `concern`，其余 `nit` 全来自 `sensenova/glm-5.3` 与 `aistudio-local/gemini-4-hydrogen`。该单场样本只记录投递与采纳事实，不对模型能力作普遍化结论，也不引入对照实验。逐轮 Advisor 是否行业独有见 [逐轮 Advisor 短反馈闭环](../ai-coding-agents/short-feedback-loop-advisors.md)。

## 验证边界

- 一手直读：Qwen Code 两篇设计文档、OpenHands `stuck_detector.py`、Codex Guardian PR 与源码、Hermes PR `#60798`、OMP 源码与本机会话日志、Karan Bansal 原文逐字核对。
- 文档声明：Codex App Server、Claude Code 钩子与 Anthropic 复盘、Restate / Letta / Cursor / Gas Town 的厂商博客、`heise online` 独立实测；未在本地实装运行这些外部系统。
- 工具限制：本次检索中 Tavily 返回 HTTP 432（配额超限）、Agy Web Search 一次超时，由 Exa、Firecrawl 与 GitHub CLI 直查补齐。

## See Also

- [OMP Turn、Run 与中途消息投递模式](../../omp-turn/turn-run-and-midrun-messaging.md)
- [OMP 历史会话续行实证与长时自主运行分析](../../omp-turn/session-history-continuation-and-long-runs.md)
- [逐轮 Advisor 短反馈闭环](../ai-coding-agents/short-feedback-loop-advisors.md)
- [双层循环操控模型](../harness-engineering/dual-loop-steering-model.md)
- [跨 Harness 编排](../ai-coding-agents/cross-harness-orchestration.md)
