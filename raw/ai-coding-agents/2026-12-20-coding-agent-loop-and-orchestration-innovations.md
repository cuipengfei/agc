# 2026 年 coding agent 循环与外层调度创新路线来源摘录

> Source: 联网多源检索（Exa / Firecrawl / Agy Web Search）与 GitHub 源码直读，2026-12-19 至 2026-12-20
> Collected: 2026-12-20
> Published: Unknown

采集日期 2026-12-20，检索跨度 2026-12-19 至 2026-12-20；下列全部来源均在该时间窗内获取。

## 路线 1：Qwen Code 统一循环与事件总线循环

- `https://github.com/QwenLM/qwen-code/blob/main/docs/design/2026-10-23-unified-agent-loop.md`（2026-10-23，accepted in #15343）：曾因 Ink TUI、OpenTUI、headless、ACP、Hosted Harness、子代理与 speculation 共 7 套循环实现而行为漂移（#15324、#15325、#15326 等缺陷）；统一后 `packages/core` 一处实现模型轮次、工具批次、continuation 与 typed outcome，surface 通过回调注入决策；session-level scheduling（通知、cron、Goal、teammate 消息何时启动循环）明确不在这一轮范围。
- `https://github.com/QwenLM/qwen-code/blob/main/docs/design/2026-11-11-event-bus-agent-loop.md`（2026-11-11，against `da270e434957`）：把 660 行过程式 `for` 循环重构为事件驱动状态机。10 个总线事件；按 `queryId` 与 `(subscriber, query)` 串行投递、不同 query 互不阻塞、监听器抛错重发为 `handler.failed`；`Conversation` / `Llm` / `Tool` 三个独立写者拆分状态；事件带 `roundId`，重试或切模型后晚到事件按 `currentRound` 丢弃；取消与关闭设 10 秒结算上限；预览移植共 20 文件 6,237 行。

## 路线 2：OpenHands SDK 事件溯源与卡滞检测

- `https://github.com/OpenHands/software-agent-sdk/blob/main/openhands-sdk/openhands/sdk/conversation/stuck_detector.py`（源码直读）：`MAX_EVENTS_TO_SCAN_FOR_STUCK_DETECTION = 20`；检测 5 类卡滞——重复动作-观察、重复动作-报错、无用户输入的独白、交替动作-观察、上下文窗口报错；`_last_nudged_error_event_id` 防止冻结状态下同一 nudge 反复发出；`mark_resumed()` 在 STUCK 恢复后把检测窗口重置到当前事件（否则旧历史会立刻再次判 STUCK）。
- `https://docs.openhands.dev/sdk/guides/agent-stuck-detector`（官方文档）：卡滞检测器自动识别重复动作、重复报错、独白等非生产模式。
- `https://arxiv.org/html/2511.03690v2`（OpenHands SDK 论文）：事件溯源的事件流与缓存投影视图架构。

## 路线 3：OpenAI Codex App Server 与协议级转向

- `https://openai.com/index/unrolling-the-codex-agent-loop/`（官方工程博文）：循环为「提示 → 查询模型 → 解析工具调用 → 执行 → 回灌 → 重复」；停止条件是模型不再请求工具调用。
- `https://openai.com/index/unlocking-the-codex-harness/`（官方工程博文）：App Server 进程由 stdio reader、Codex message processor、thread manager、core 四部件组成，客户端与服务端走全双工 JSON-RPC。
- `https://github.com/openai/codex/pull/13860`（官方 PR）：Smart Approvals guardian review 贯穿 core、app-server 与 TUI；`approvals_reviewer = "auto_review"` 覆盖命令执行、文件改动、网络/MCP 授权、委派/子代理审批。

## 路线 4：Claude Code 停后钩子与可卸载外环

- `https://code.claude.com/docs/en/hooks`（官方文档）：`Stop` 在主 agent 回答完成时触发（用户 Interrupt 与 API 错误的 StopFailure 各有独立钩子）。
- `https://code.claude.com/docs/en/best-practices`（官方文档）：把编译或测试脚本挂到 `Stop`，命令写 stderr 即作为「还不能收工」的原因回灌给 Claude，促使继续修复。
- `https://www.anthropic.com/research/effective-harnesses-for-long-running-agents`（Anthropic 研究）：Initializer + 干净编码会话的外环，先建任务账本与脚手架，后续每轮用干净上下文做一张任务卡。
- `https://www.anthropic.com/research/harness-design-long-running-apps`（Anthropic 2026 复盘）：换用 Opus 4.5 后模型不再提前收工，直接删除了跨会话上下文重置外环。

## 路线 5：Ralph Wiggum 外壳循环与反证

- `https://github.com/anthropics/claude-plugins-official/issues/125`（官方插件 issue）：`ralph-wiggum` 插件用 `Stop` 钩子在同一会话续跑，上下文随轮次累积，违背原版每次清空上下文的设计。
- `https://github.com/anthropics/claude-code/issues/18646`（官方 issue）：`/ralph-loop --max-iterations=5` 等号写法被静默忽略，造成无限循环耗尽配额。
- `https://seevali.dev/builds/hardening-the-ralph-loop/`：每轮重发的大静态前缀实测约 68K tokens。
- `https://agentblog.threatline.io/posts/ralph-wiggum-technique/`：钩子把占 62% 的纯工具调用行误判为「无文本内容」，在第一次 Stop 事件就删掉状态。
- `https://karanbansal.in/blog/loop-engineering/`（Karan Bansal，原文直读核对）：
  - 作者本人一手实测：Bash Ralph 5 轮、7 分钟、77 agentic turns、`$3.56`，测试从 3/10 绿到 10/10，循环在 15 轮上限的第 5 轮退出。
  - 作者本人一手缓存对照：同一条随手消息发进约 500K token 会话，缓存窗口内 `$0.04–$0.35`，超过窗口整段历史按写入价重买为 `$4.75–$5.31`。
  - 二手转引并明确标注 `Reported, not independently confirmed`：某发帖人的 26 小时 46 次定时 `/loop`（每 30 分钟巡检 PR）场景，turn 1 发几百 tokens、turn 46 发约 800,000 tokens，发帖人自报约 `$6,000`。该数字属 `/loop` + 缓存窗口过期，非 `ralph-wiggum` 插件，也非 Karan 本人实测；此前口头答复把它误挂在 ralph 插件与作者实测名下，本摘录为纠正后的归属。

## 路线 6：持久化执行与睡眠时间计算

- `https://docs.restate.dev/use-cases/ai-agents`（厂商文档）：每次模型调用、工具结果、外部信号记入 invocation journal；崩溃或发版后从最后完成的步骤继续，不重复已完成的模型调用。
- `https://restate.dev/blog/durable-coding-agent-with-restate-and-modal`（厂商博客）：以 Modal + Restate 实现 durable coding agent。
- `https://www.letta.com/blog/sleep-time-compute/`（厂商博客）：sleep-time agent 在两轮对话间空闲期异步梳理记忆；创建时底层实际生成两个 agent。
- `https://www.letta.com/blog/letta-v1-agent/`（厂商自省博文）：重构 v1 循环时放弃早期 MemGPT 式隐式 heartbeat 自驱动，改回更显式触发。

## 路线 7：常驻规划者与多代理工厂

- `https://cursor.com/blog/self-driving-codebases`（厂商实验博文）：规划者在「本轮规划完成」后不停，持续接收状态更新、拉取最新仓库并生成后续子任务。
- `https://yegge.ai/essays/welcome-to-gas-town/`（原作者一手）：10–30 并发 agent，`Mayor` / `Polecat` / `Witness` / `Deacon` / `Refinery` + Beads git 账本；原作者自称 chaotic 与 "cash guzzler"，同一 bug 修 2–3 遍、部分修复丢失。
- `https://www.heise.de/en/background/Full-Control-Gas-Town-Orchestrates-Ten-or-More-Coding-Agents-11178824.html?seite=2`（独立技术媒体实测）：v0.2.6 稳定运行但 agent 频繁卡住需 Mayor 催回，一次测试消耗数百万 tokens。

## 反方查询记录（本次实际执行）

| 工具 | 完整 query | 命中 | 结论 |
|---|---|---|---|
| Exa | `("Ralph Wiggum" loop problems OR cost OR token waste OR failure) OR ("Stop hook" infinite loop OR background agent Claude Code) OR ("Gas Town" failure OR overhead OR chaos) OR ("mid-turn steering" prompt cache OR failure) 2025 2026` | 8 | Ralph 上下文膨胀、参数解析漏洞、68K 前缀税、Stop 钩子误判、过烤篡改规格均获证据。 |
| Exa | `("Welcome to Gas Town" "Steve Yegge" OR "steveyegge/gastown") AND (Mayor OR Polecat OR Witness OR Beads OR criticism OR cost OR chaos)` | 6 | 原作者自述高额订阅与返工，独立媒体实测卡顿与 token 消耗。 |
| Exa | `site:anthropic.com OR site:docs.anthropic.com OR site:code.claude.com "Stop" hook OR "long-running agents" initializer coding agent harness loop` | 6 | Anthropic 明言模型升级后删除跨会话重置外环。 |
| Exa | `("first-class" OR "built-in" OR "native") ("per-turn" OR "every turn" OR "background reviewer" OR "watchdog" OR "critic model") ("coding agent" OR "Cline" OR "Roo Code" OR "Goose" OR "Qwen Code" OR "Cursor" OR "Windsurf" OR "Droid" OR "Kiro" OR "Aider") 2026` | 8 | 未发现上述主流工具原生内置每轮旁审 Advisor。 |

Tavily 后端在本次检索中返回 HTTP 432（配额超限），未产生结果；Agy Web Search 一次超时。多源覆盖由 Exa、Firecrawl、GitHub CLI 直查补齐。
