# openINTJ 公众号长文与 GitHub 仓库源码摘录

> Source: 公众号「腾讯技术工程」（作者 benja，2026-12-23 17:57）：https://mp.weixin.qq.com/s?__biz=MjM5ODYwMjI2MA==&mid=2649812346&idx=1&sn=f0bbb5ad5431a460bac5d2187f047846 ；GitHub 仓库 https://github.com/oceancolor/openINTJ （默认分支 main，commit 4d3f8b1e3ec6ee4dbd0779965ab7959aa152c6c0）
> Collected: 2026-12-24
> Published: 2026-12-23

## 一、微信公众号原文核心摘录（benja，12,457 字，2026-12-23）

- 定位与起点：2026 年 3 月底作者以自己作为 INTJ 工作者的习惯为研究样本启动 openINTJ，早期发现人类用户在充当 LLM 的「人肉 Agent Harness」（对应 Goal、Context、Memory、Tool Calling、Observation、Planning、Governance、Evaluation 八项机制）。
- 演进时间线（原文第十二节总表）：
  - 3 月底：开始 Agent 研究和开发，认为 Agent 应该具备独立工作的能力。
  - 4 月 20 日：Python v0.2.0（原文总表写作 v2.0），设计 Control / Execution / Memory / Governance 四平面、PERCEIVE→DECIDE→ACT→OBSERVE→REFLECT 五阶段循环，以及借用图形学 Vertex / Geometry / Fragment Shader 的 Memory Shader Pipeline。
  - 4 月 22 日：架构研究文档提出将操作系统并发原语（Thread Pool、Mutex、Channel、Condition Variable、Fork/Join、Backpressure）映射到 Agent 协调，反对程序间只靠自然语言对话协调。
  - 4 月 29 日：冻结 Python v0.2.0，转向 TypeScript、Electron 模块化 Monorepo（v0.3.0，总表写作 v3）；作者复盘早期 Python 代码发现「看起来支持重试但状态转换卡住无法重试的 Executor」以及「用 SHA256 生成伪向量、无真正语义相似度能力的 Embedding」两类假能力；主循环演化为外层 TAO（Think–Act–Observe）宏循环嵌套内层 ReAct 微循环。
  - 5 月：接入 LanceDB 与 SQLite 持久化、5 月 9 日形成持久化端到端测试与 GitHub Actions CI、5 月 20 日前后完成 Electron 桌面端真实渲染测试。
  - 6—7 月：投入 Memory Flywheel（按任务分类、检索、执行、记录、增量更新索引与分类器，并以 Memory On/Off 对照评测）与 Skill Learning（工作轨迹蒸馏出 Skill Proposal，必须经人工审核才能成为正式技能：「允许模型提出改进，但不允许未经验证的改进自动取得权威」）。
  - 7—8 月：7 月 22 日发布 v0.3.0-alpha.0，8 月 24 日发布 v0.3.0 与 v0.3.1，将任务状态、文件结果、审批请求和错误信息显性化。
  - 10 月：10 月 26 日提交 Hy4 Workbench、图像生成、Monaco 编辑器与工作区管理；11 月初剥离 VSCodium 嵌入方案，回到自研桌面工作台。
  - 11 月：11 月 9 日启动 Reliable Memory Loop，列举十四项旧系统问题（工具未执行却记成功、固定时间衰减误淘汰、上下文压缩漏处理却误报覆盖、跨会话权限边界不清等），提出区分执行状态、业务状态与证据状态，以及在 14 样本记忆提取对照中，通用原文直存出现较多误存、确定性规则召回有限、本地 qwen2.5:7b 取得较好效果而 Hy-Memory 在当时配置和条件下未表现出预期优势；11 月 30 日开展 CLI 与桌面端联调验收。
  - 12 月：12 月 7 日完成 Windows 安装包验收，12 月 10 日提交标准 MCP 支持并改善无 API Key 首次启动体验。
- 认知总结：Work 包含「任务闭环」（理解目标→组织上下文→规划与执行→观察与修正→验证结果）与「认知闭环」（工作经验→提取规律→验证知识→沉淀方法→改善后续工作）两个闭环；目标不是造出「永远赞同我的数字分身」，而是将人类的认知机制与计算机的并行、精确存储、状态管理、自动调度、可重复验证结合。

## 二、GitHub 仓库 `oceancolor/openINTJ` 一手快照与源码摘录

### 1. 仓库基本元数据（2026-12-24 读取）

- URL：`https://github.com/oceancolor/openINTJ`，公开仓库，主语言 TypeScript，默认分支 `main`。
- 社区指标：8 stars，2 forks，`updated` 时间戳 `2026-12-23T14:04:16Z`。
- README.md 定位：本地优先的 TypeScript Agent 框架（CLI / Server / Electron Desktop），四平面：控制 / 执行 / 记忆 / 治理。
- `ts/packages/` 共 20 个包：`channels`、`classifier`、`concurrency`、`connectors`、`core`、`dormant`、`embed`、`identity`、`llm`、`planes`（含 `control`、`execution`、`memory`、`governance`）、`profile`、`runtime`、`scheduler`、`shared`、`skills`、`storage`（`lance`、`sqlite`）、`sync`、`taskpool`、`telemetry`、`voice`。
- 工具面（`ts/packages/planes/execution/src/`）：工作区工具提供 `readFile`、`writeFile`、`executeCommand`（`workspace-tools.ts` 中 `enableCommands` 默认 `false`，`assertNoShellChain` 拒绝 `&&`、`||`、`;`、`|`、`` ` ``、`$()` 等 shell 链式/元字符，越界绝对路径和 `..` 一律拒绝），另有 `office-tools.ts`（无原生工具时 Markdown 降级）、`dev-tools.ts`（`runTests` 固定调用 `npx vitest run`、`typecheck`、`httpRequest`、`startServer`）、`image-generation.ts`、`video-generation.ts`、`web-search-tool.ts`（Tavily/Brave，未配 key 时返回 `[search_not_configured]`），无内置 AST 搜索、LSP 或 git worktree 隔离模块。

### 2. 显性计划与立场校验（`ts/apps/desktop/src/main/explicit-plan.ts`）

- 触发条件（`shouldBuildExplicitPlan`）：仅当非 preflight、非 clarify、非 artifactRequest 且 `queryLength >= 12` 时，若 `orchestrationMode === "taskpool"` 或路由任务类型属于 `PLAN_WORTHY_TYPES`（`planning`、`analysis`、`research`、`complex`、`implementation`、`debugging`），则单独发起一次 LLM 调用（`temperature: 0.2`，`maxTokens: 900`，超时 `45_000` ms）输出严格 JSON 计划（2 到 7 步）。
- 数据结构：`ExplicitPlanJudgment` 包含 `stance`（`"support" | "conditional" | "challenge" | "uncertain"`）、`assumptions`、`facts`、`objections`、`alternatives`（每组最多 3 条、单条上限 120 字符）。
- 防迎合规则（`parseJudgment`）：
  - 先剔除与 `assumptions` 完全重复的 `facts`。
  - 默认 `grounded = "uncertain"`。
  - `stance === "challenge"` 且 `objections.length > 0` 时保留 `"challenge"`。
  - `stance === "conditional"` 且 `(assumptions.length || objections.length)` 非空时保留 `"conditional"`。
  - `stance === "support"` 仅当 `facts.length > 0` 且 `!objections.length && !assumptions.length` 时保留 `"support"`。
  - 提示模板 `formatPlanJudgment` 写明：「结论先行，省去客套和无依据的认同」。
- 接线范围：全仓搜索 `buildExplicitPlan` 仅命中 `explicit-plan.ts`、`ts/apps/desktop/src/main/agent.ts` 与 `explicit-plan.spec.ts`（CLI 与 Server 未接入）。

### 3. 任务地图与工具原文引证验收（`ts/apps/desktop/src/main/task-map.ts`）

- 触发门槛：普通问答不走这里；仅当用户输入匹配 `requestsStepExecution` 正则，或开启 `OPENINTJ_TASK_POOL=1` 且 `isExecutablePlan(explicitPlan)` 通过（无 `advisoryOnly`、2 到 7 步、每步有非默认 `acceptance` 和有效 `verification: "text" | "tool"`）才调度 `runTaskMap`。
- `runCheckedStep` 验收规则：
  - `verification === "text"`：不下发工具，只校验模型是否返回可解析 JSON 回执 `{ id, status, evidence, answer }`，且不等于占位符 `"<依据>"` / `"<交付物>"`；`ts/README.md` 明确注明「自然语言验收条件由模型判断，回执不能独立证明结论正确」。
  - `verification === "tool"`：先检查该步骤轨迹中的所有工具调用没有 `!r.success`、`r.businessStatus === "failure"` 或未完成执行状态；随后要求至少一条 `r.toolName === receipt.usedTool` 的成功工具结果满足：`r.businessStatus === "success" || r.evidenceStatus === "verified"`，或调用 `containsEvidence(r.output, receipt.evidence)` 递归（最大深度 `5`，对象值前 `64` 项）检查 `quote.length >= 2` 的字符串是否为 `output` 的子串（或数字字符串相等），排除属性名、空容器及错误对象。
  - 遇 `status === "replan"` 时立即调用 `halt.abort()` 终止整张图；`agent.ts:1837-1860` 最多再生成一条标明「修订建议（尚未执行）」的建议，绝不自动重做已完成步骤。

### 4. 输入结构化与 INTJ 离线评测器（`input-structuring.ts` & `intj-eval.ts`）

- `ts/packages/core/src/input-structuring.ts`：默认策略 `adaptive`（env `OPENINTJ_INPUT_STRUCTURING`），命中模糊指代词或规划关键词（或长度 ≥ 120）时以 `maxTokens: 512`、`timeoutMs: 8_000` 生成 `StructuredTaskSchema`（`goal`、`context`、`relations`、`constraints`、`deliverables`、`dependencies`、`assumptions`）与 `ambiguityScore`。当 `action === "clarify"` 或 `ambiguityScore >= 0.62` 且有 `questions` 时，返回 1–3 个澄清问题中断后续执行。
- `ts/packages/shared/src/intj-eval.ts`（CLI 命令 `eval-intj`）：
  - `fillerRatio`：正则匹配开头寒暄（`你好`、`好问题`、`hello`、`sure`、`great question`、`happy to help` 等）与结尾客套（`希望对你有帮助`、`hope this helps` 等），统计占非空白 Unicode 码点比例。
  - `assumptionRecall`：对照独立标注 `expectedAssumptions` 同义词组计算 `assumptions` 归一化召回率。
  - `planAdherence`：严格按依赖顺序统计依赖已通过且自身 `completed` 且 `accepted === true` 的节点比例。
  - `taskClosure`：整图有效、全部节点验收通过且 `completed !== false` 为 1，否则为 0。

### 5. 名实对照与可靠记忆 / 技能约束

- `ts/packages/planes/memory/src/shader/`（`pipeline.ts`、`vertex.ts`、`geometry.ts`、`fragment.ts`、`types/shader.ts`）：
  - `TASK_SHADER_MAP` 将 6 种任务映射到 `high_fidelity`、`low_fidelity`、`hybrid`、`adaptive`；`getLodForMode` 按预算占用率映射到 `LOD_0`–`LOD_4`。
  - `vertexShader` 按排序分位数（`hybrid` 前 30%）或分数阈值（`> 0.7` / `< 0.3` / `< 0.05`）调整 LOD 整数等级。
  - `geometryShader` 对 `long_term` 仅检查 `importance >= importanceThreshold`（默认 `0.3`），对短期/工作记忆按 `recencyHalfLifeHours`（默认 `24`）衰减后过滤，再按 `maxFragmentsPerQuery`（默认 `10`）切片。
  - `fragmentShader` 优先取预存 `summaries[lod]`，否则调用 `summarize`（默认 `truncateSummarize`）按 `maxSummaryLength`（默认 `200`）与剩余 `memoryBudgetTokens` 截断。
- `ts/packages/concurrency/src/index.ts`：头注释明确写明集成状态（截至 `2026-07-08`）：`RateLimitedLlmClient`、`forkJoin` 与 `Semaphore`（用于 `selfConsistency` 多采样投票）已接入产品路径；`Mutex`、`Channel`、`ConditionVar`、`AgentPool`、`Backpressure` 标为「实验性（仅库 + 单测，未接入 `agent.run()` 主路径）」。
- `ts/packages/planes/execution/src/tool-hub.ts`：`ToolCallResult` 区分 `executionStatus`、`businessStatus`（识别 `exitCode === 0` 或 `ok/success` 布尔值）、`evidenceStatus`（识别 `contentHash` 或 `exitCode`）；无 handler 返回 `not_executed`。
- `ts/packages/planes/memory/src/validity.ts` & `activation-gate.ts`：`validityOf` 区分 `valid | expired | superseded`，`isVerifiedAssertion` 要求当前有效且 `assertion === "user"`；桌面 `agent.ts:835` 默认 `OPENINTJ_MEMORY_WRITER = "fixture"`，写入默认落入 `shadow_only`，`activation-gate.ts` 设 `OPENINTJ_MEMORY_AUTO_APPLY` 与 `FIELD_REVIEW_THRESHOLD = 50`（或 `FIELD_DEADLINE_MS = 2026-12-02T00:00:00+08:00`）双门。
- `ts/packages/skills/src/verifier.ts`：`verifySkillOutcome` 要求 `status === "completed"`、无 `businessStatus === "failure"`，且至少一条工具结果达到 `businessStatus === "success" && evidenceStatus === "verified"`（或用户正反馈）才返回 `verified: true`。
- `docs/rfcs/RFC-021-reliable-memory-loop.md` 第 715–720 行 14 样本（应写 8）记忆提取对照数据：原文直存基线 4/8（召回 0.50、误存 9、总准确 36%）；fixture writer 2/8（召回 0.25、误存 0、总准确 57%）；`qwen2.5:7b` 8/8（召回 1.00、误存 0、总准确 100%、耗时 272s）；`Hy-Memory 8g`（drop-in）6/8（召回 0.75、误存 4、总准确 57%、耗时 499s）。
