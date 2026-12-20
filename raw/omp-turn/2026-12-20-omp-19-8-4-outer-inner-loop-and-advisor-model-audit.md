# OMP 19.8.4 内外双层循环源码摘录与单场 Advisor 分模型审查快照

> Source: 本机 OMP 19.8.4 安装包直读（`@oh-my-pi/pi-agent-core/src/agent-loop.ts`）；当前会话 `/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-19T04-36-11-185Z_01a28c96-0331-7507-a035-3668b88ad78f.jsonl` 及其旁路日志 `__advisor.default.jsonl` 直读
> Collected: 2026-12-20
> Published: 2026-12-20

采集与快照日期 2026-12-20，源码与日志均在该日直读。

## 1. 内外双层循环的精确边界（agent-loop.ts 源码直读）

### 1.1 外层循环（outer loop）

- `agent-loop.ts:1535`：注释 `// Outer loop: continues when queued follow-up messages arrive after agent would stop`，随后 `while (true) {`。外层循环无固定步数上限，其在「模型准备收工」时接管，负责拉取排队消息。
- `agent-loop.ts:2077-2087`：外层让出边界。先 `await config.onBeforeYield?.()`，再依次取三类排队消息：
  - `lateSteering = await config.getSteeringMessages?.(signal)`（晚到的实时插话）；
  - `asideMessages = resolveAsides(await config.getAsideMessages?.("stop"))`（停下边界的旁注）；
  - `followUpMessages = await config.getFollowUpMessages?.(signal)`（排队等收工后处理的后续指令）。
- `agent-loop.ts:2087-2092`：只要三类里任一非空，`pendingMessages = [...lateSteering, ...asideMessages, ...followUpMessages]` 并 `continue`，把合并后的输入交回内层循环；三类全空才 `break`，本次模型循环退出（`endAgentStream`）。
- 源码注释（`agent-loop.ts:2070-2074`）：跳过队列排空时须小心外部 abort 造成的消息滞留；`steering` 可能在 `onBeforeYield` 执行期间落入队列，故在让出点重新 poll 一次。

### 1.2 内层循环（inner loop）

- `agent-loop.ts:1537-1539`：`let hasMoreToolCalls = true; // Inner loop: process tool calls and steering messages` 与 `while (hasMoreToolCalls || pendingMessages.length > 0) {`。
- `agent-loop.ts:2050-2066`：每轮结束时的消息分流，两档 `aside` 行为不同：
  - `liveReachedModel` 为真时，把本轮实时并入的消息留作 `pendingMessages`，其余新到消息延后到下一边界，避免与服务端续接错位。
  - 否则若 `hasMoreToolCalls` 为真（还在连续调工具），把非打断旁注 `resolveAsides(await config.getAsideMessages?.("work"))` 与 `steering` 合并成 `pendingMessages`，顺路夹带进下一轮。
  - 若 `hasMoreToolCalls` 为假（模型准备停下），`pendingMessages = steering`——故意把 `aside` 留给外层 `stop` 边界与 `followUp` 打包，防止一条被动旁注抢在 `followUp` 之前单独多触发一轮模型请求（源码注释 `agent-loop.ts:2060-2064`）。

### 1.3 三层分工边界

- 内层：工具调用链 + 高优先级实时插话（`steering`）与 `work` 档旁注。
- 外层：`onBeforeYield` + `steering` 补poll + `stop` 档旁注 + `followUp`，决定是否重启一次内层循环。
- 更外围会话层（本机 `19.8.4` 的 `pi-coding-agent/src/session/agent-session.ts`）：在两层都退出后才接管错误重试、压缩、停后守卫（空停 / 意外停止判官 / 待办 / 残留进程 / Advisor / `/goal`）与 `agent_pause` 异步唤醒。
- 与方法论上的「双层循环（外层 PDCA 规划 + 内层操控循环，见 wiki/harness-engineering/dual-loop-steering-model.md）」同名不同义：后者是任务设计框架，此处是单个模型循环内的队列控制代码。

## 2. 单场 Advisor 分模型审查快照

> **快照时刻：2026-12-20T04:02:04Z（UTC）。会话 `/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-19T04-36-11-185Z_01a28c96-0331-7507-a035-3668b88ad78f.jsonl` 当时仍在进行中；下列数字为该时刻的即时快照，此后新增的 advise 调用与投递不计入。若日后以会话终局日志复核，数字会因会话继续运行而变大，属预期漂移，不是矛盾。**

快照时刻 `2026-12-20T04:02:04Z`，会话当时仍在进行，数字会继续漂移；日后以终局日志复核时数字变大属预期，不是矛盾。

快照时点会话尚未结束，此后新增的 advise 与投递不计入本节；用终局日志复核时若数字更大属预期漂移，不是矛盾。

### 2.1 旁路日志 `__advisor.default.jsonl` 按模型统计（快照时刻）

| 模型 | assistant 轮次 | 工具调用 | `advise` 严重度分布 |
|---|---|---|---|
| `copilot-api/gpt-6.1-terra` | 45 | `read` 19、`grep` 11、`advise` 5 | 4 `blocker` + 1 `concern`，0 `nit` |
| `sensenova/glm-5.3` | 55 | `grep` 2、`read` 2、`advise` 4 | 4 `nit` |
| `aistudio-local/gemini-4-hydrogen` | 24 | `read` 16、`eval` 1、`advise` 2 | 2 `nit` |
| `gemini-web-local/gemini-4-hydrogen` | 12 | `read` 3、`advise` 1 | 1 `concern` |

快照时刻旁路日志 `advise()` 调用共 **12** 次；主会话收到的 `custom_message(customType="advisor")` 投递共 **12** 条。

### 2.2 12 条 advise 逐条归属（旁路日志行号为快照时刻位置）

| 旁路日志行 | 模型 | 严重度 | 内容摘要 |
|---|---|---|---|
| L67 | `sensenova/glm-5.3` | `nit` | 建议转入逐类取证、一次抓全三段上下文（迟到 17 轮到货） |
| L124 | `copilot-api/gpt-6.1-terra` | `blocker` | 拦 `discarded-turn` 空回复误判与 `precise-mode` 内存提示边界 |
| L231 | `aistudio-local/gemini-4-hydrogen` | `nit` | 点评数据与版本边界 |
| L273 | `aistudio-local/gemini-4-hydrogen` | `nit` | 夸「结对同事 → 红线守门员 → 静默盯梢员」比喻 |
| L339 | `copilot-api/gpt-6.1-terra` | `blocker` | 拦统计污染（排除前数字混入排除后表格）与 8 次 `mode_change` 归因 |
| L360 | `copilot-api/gpt-6.1-terra` | `blocker` | 拦「六阶段依次判定」源码顺序写反 |
| L374 | `copilot-api/gpt-6.1-terra` | `blocker` | 拦「依赖客户端兜底」因果跳步与 `unexpected-stop` 缺判决字段 |
| L411 | `copilot-api/gpt-6.1-terra` | `concern` | 拦 `01a1c0af` L2204 `message.timestamp` 与外层记录时间差及 `followUp` 证据强度 |
| L423 | `sensenova/glm-5.3` | `nit` | 复盘前 8 条账目（误把 `gemini-4-hydrogen` 的两条捧场认作自己发的） |
| L857 | `gemini-web-local/gemini-4-hydrogen` | `concern` | 纠正 `[S15]` 归因：约 80 万 tokens 源自 Karan Bansal 转引的 Reddit 自报 `/loop` 场景，非 ralph-wiggum 插件、非作者本人实测 |
| L884 | `sensenova/glm-5.3` | `nit` | 夸 Hermes PR 关闭未合并的取证 |
| L895 | `sensenova/glm-5.3` | `nit` | 点评提案完整，提醒 raw 数字需注明快照时刻（本文件据此标注） |

### 2.3 与早期口头答复的差异（诚实记录）

本会话早前口头答复曾按当时的 9 条 advise 称「5 次正式拦错全由 `gpt-6.1-terra` 发出、其余 3 条 `nit` 来自另外两个模型」。到快照时刻，会话继续运行后又新增了 1 条 `concern`（`gemini-web-local/gemini-4-hydrogen`，L857）与 2 条 `nit`（`sensenova/glm-5.3`，L884、L895），总数升到 12。故准确表述应为：`gpt-6.1-terra` 独占全部 4 条 `blocker` 与 1 条 `concern`（拦错主力）；正式意见中的另 1 条 `concern` 来自 `gemini-web-local/gemini-4-hydrogen`；`nit` 全部来自 `sensenova/glm-5.3`（4 条）与 `aistudio-local/gemini-4-hydrogen`（2 条）。口头答复的数字属当时快照，本 raw 以 2026-12-20T04:02:04Z 快照为准。

### 2.4 证据边界

- 全部来自日志静态直读，未读取任何凭据字段；会话路径按仓库惯例保留相对定位。
- 「拦错是否成立」的判断来自主会话随后实际采纳并修改的内容；本快照只记录投递与采纳事实，不对模型能力作普遍化结论。
