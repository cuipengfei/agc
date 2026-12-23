# openINTJ 架构剖析与工具输出原文验真横向对照

> Sources: 公众号「腾讯技术工程」（benja），2026-12-23；`oceancolor/openINTJ` 源码直读，2026-12-24；`NVlabs/SoL-Pi`、`GreyDGL/PentestGPT`、`chu0119/pojun`、`mecha-core`、`1solomonwakhungu/handoff-verify`、`Kiro` 及 `angel291592/Intent-Router` 一手核查，2026-12-24
> Raw: [openINTJ 公众号长文与 GitHub 仓库源码摘录](../../raw/ai-coding-agents/2026-12-24-openintj-wechat-article-and-repo-source.md); [工具输出原文验真与规划立场自洽校验跨生态反向核查摘录](../../raw/ai-coding-agents/2026-12-24-tool-output-grounding-and-stance-check-survey.md)
> Updated: 2026-12-24

## Overview

`oceancolor/openINTJ`（截至 `2026-12-23` 为 8 stars、2 forks）是一个以桌面端优先的本地 TypeScript Agent 框架（CLI / Server / Electron Desktop），把「先审前提、反迎合、按步骤证据验收、减少客套」的行为规范写进了工程组件。与专门修改代码仓库的终端 Coding Agent 相比，它侧重于通用桌面工作台与多模态连接器。经跨生态源码反向核查：它「工具返回原文给每一步验真」的做法并不独有，`NVlabs/SoL-Pi`、`GreyDGL/PentestGPT`、`mecha-core` 与 `1solomonwakhungu/handoff-verify` 均已在代码中实现且校验条件更严格；仅有「规划 JSON 立场与自报事实/异议代码归约校验」在已查工具中暂未见到完全等价物，但仍属十余行规则、未接入事实核验的桌面端局部机制。

## 定位差异：通用桌面工作台 vs Coding Agent

判断 `openINTJ` 的能力之前，需先区分它与典型终端 Coding Agent 的架构位置：

- **包含的开发能力**：工作区沙箱内置 `readFile`、`writeFile`、`executeCommand`（`workspace-tools.ts` 中 `enableCommands` 默认 `false`，`assertNoShellChain` 拒绝 `&&`、`||`、`;`、`|`、`` ` ``、`$()` 等链式元字符），以及 `dev-tools.ts` 里的 `runTests`、`typecheck`、`httpRequest`、`startServer`。
- **缺失的代码工程底座**：没有内置 AST 搜索、LSP 语言服务器集成或 git worktree 隔离；核心发力面是办公文档降级、生图/生视频/生3D、日历与邮件连接器、STT 语音、定时调度与个人档案，整体更接近个人桌面助理平台。

## openINTJ 的五层「INTJ」机制与两处名实落差

作者在 2026 年 3 月底启动该项目，在经历 Python v0.2.0 冻结、4 月 29 日迁移至 TypeScript Monorepo（v0.3.0）以及 11 月 9 日启动 `RFC-021` 可靠记忆改造后，最终在代码层形成了五组对应「理性审查、证据优先」的设计：

### 1. 显性计划立场校验（`ts/apps/desktop/src/main/explicit-plan.ts`）

针对 `planning`、`analysis`、`research`、`complex`、`implementation`、`debugging` 任务（且输入长度 `>= 12`、`orchestrationMode` 或路由类型命中条件），桌面端会在执行前单独调用一次模型（`temperature: 0.2`、`maxTokens: 900`）产出 2 到 7 步 JSON 计划及 `ExplicitPlanJudgment`。`parseJudgment` 用确定性规则约束立场与依据自洽：

- 剔除与 `assumptions` 完全重复的 `facts`；默认 `grounded` 为 `"uncertain"`。
- `stance === "support"` 仅当 `facts.length > 0` 且无 `objections`、无 `assumptions` 时才允许保留；`stance === "challenge"` 必须伴随非空 `objections`；`stance === "conditional"` 要求 `assumptions` 或 `objections` 非空，否则一律压回 `"uncertain"`。
- 该能力目前只接在桌面端 `ts/apps/desktop/src/main/agent.ts`，CLI 与 Server 未接入。

### 2. 任务地图与工具原文引证（`ts/apps/desktop/src/main/task-map.ts`）

普通对话不触发逐节点调度；仅当请求命中 `requestsStepExecution` 或启用 `OPENINTJ_TASK_POOL=1` 且 `isExecutablePlan` 校验通过后，`runTaskMap` 才按 DAG 节点推进：

- `verification === "tool"` 节点要求模型回执 `{ id, status, usedTool, evidence, answer }`，且在轨迹中至少找到一条对应工具名、无 `businessStatus === "failure"` 的成功调用，满足 `businessStatus === "success" || evidenceStatus === "verified"` 或由 `containsEvidence(r.output, receipt.evidence)` 确认长度 `>= 2` 的 `evidence` 字符串确为 `output` 的子串。
- `verification === "text"` 纯文字节点不下发工具，`ts/README.md` 注明「自然语言验收条件由模型判断，回执不能独立证明结论正确」。
- 任意节点返回 `"replan"` 即调用 `halt.abort()` 中断全图，最多附带一条标明「修订建议（尚未执行）」的新方案。

### 3. 输入结构化反问、记忆权威分离与风格评测

- **高歧义反问拦截**（`ts/packages/core/src/input-structuring.ts`）：默认 `adaptive` 策略，命中模糊指代或规划词时提取 7 个结构字段与 `ambiguityScore`，达到阈值 `0.62` 且存在 `questions` 时直接短路反问 1–3 个问题。
- **三轴工具状态与双门记忆**（`tool-hub.ts`、`validity.ts`、`activation-gate.ts`、`skills/verifier.ts`）：把单一成功布尔值分为 `executionStatus`、`businessStatus`、`evidenceStatus`，无 handler 返回 `not_executed`；桌面端记忆提取默认走 `fixture`，`llm` 模式下默认写入 `shadow_only`，需过 `FIELD_REVIEW_THRESHOLD = 50` 或 `FIELD_DEADLINE_MS` 双门才可开启白名单自动应用；技能只有看到工具证据或用户正反馈才升权；`validityOf` 区分 `valid | expired | superseded`，优先采信 `assertion === "user"`。
- **离线评测器 `eval-intj`**（`ts/packages/shared/src/intj-eval.ts`）：计算四个指标——`fillerRatio`（正则匹配首尾寒暄占非空白码点比例）、`assumptionRecall`、`planAdherence` 与 `taskClosure`。

### 4. 两处名实落差

| 宣传概念 | 代码实际形态 | 源码依据 |
| --- | --- | --- |
| Memory Shader Pipeline（Vertex / Geometry / Fragment） | 按任务类型查表选 `LOD_0`–`LOD_4`、按 `importanceThreshold`（`0.3`）与 `recencyHalfLifeHours`（`24`）过滤、按 `maxSummaryLength`（`200`）与剩余预算截断摘要 | `ts/packages/planes/memory/src/shader/{pipeline,vertex,geometry,fragment}.ts` |
| 操作系统并发原语（Mutex / Channel / ConditionVar / AgentPool / Backpressure） | 文件头注记截至 `2026-07-08` 这五项标为实验库与单测、未接入 `agent.run()` 主路径；已接入产品路径的仅为 `RateLimitedLlmClient`、`forkJoin` 与 `Semaphore` | `ts/packages/concurrency/src/index.ts` |

## 横向对照一：工具输出原文验真（非独有）

「防止模型在交差报告里伪造工具返回」并非 `openINTJ` 独有机制。反向核查显示，多套开源代码已经实现同原理且更严格的确定性核验：

| 项目 | 验证触发点 | 原文核对规则 | 防短词误命中与额外边界 |
| --- | --- | --- | --- |
| **`openINTJ`**（`task-map.ts`） | 任务地图 `tool` 节点结束时 | `containsEvidence` 递归检查回执 `evidence` 是否为对应 `usedTool` 返回值的子串 | 仅限字符串长度 `>= 2`（数字转字符串精确匹配）；CLI/Server 未接入，纯文字节点不校验 |
| **`NVlabs/SoL-Pi`**（`receipt.ts`） | `Evidence-Preserving Reducer` 处理长诊断日志后 | `validateReceipt` 校验每条 `quote` 必须满足 `body.includes(quote)` 并记录行号与 `quoteSha256` | 额外校对 `schema`、`source_sha256` 与 `isError` 退出码一致性，失败则整份丢弃回退原文 |
| **`GreyDGL/PentestGPT`**（`execution.py`）与 **`chu0119/pojun`**（`tool_outputs.go`） | Executor 提交任务 `ExecutionDelta` / 发现报告时 | 校验 `evidence_excerpt` 在 `EpisodeTrace` 中为真实命令输出的连续子串（`_exact_receipt_slice` / `_ordered_exact_line_span`） | `pojun` 重写版 `ToolOutputLedger.VerifyEvidence` 跳过 `< 20` 字符短行并支持 `off` / `warn` / `block` 三档 |
| **`mecha-core`** 0.1.25（`grounding.rs`） | `admit()` 准入检查每条 `Claim` | 校验 `referent.text().contains(quote)` | 强制 `min_quote_chars > 0` 返回 `QuoteTooShort`，跳过错误调用与 `[stale:` 压缩标记 |
| **`1solomonwakhungu/handoff-verify`**（`v0.1.1`） | Claude Code `Stop` / `SubagentStop` hook 与本地 CLI | 解析 JSONL 比对 `path:line` 读写窗口、代码/输出原文引述与搜索范围 | 12 个稳定错误码额外拦截 `TRUNCATED_SEARCH_OUTPUT` 与 `UNREAD_PAGINATION_CURSOR` |
| **`OmO`**（`EVIDENCE_RECORDED`） | 子代理结束门控 | 正则提取最后一条消息中 `.omo/evidence/` 路径并做四重校验 | 校验证据文件而非工具输出文本子串，详见 [OmO 停止条件与意图检测机制](../agent-harness/omo-stop-condition-mechanisms.md) |

## 横向对照二：规划立场-依据自洽校验

- **主流 Plan Mode 与提示词技能**：Claude Code、Codex CLI、Cursor Plan Mode 提供只读探索与自然语言计划展示；`anti-sycophancy`、`doubt-driven-development`、`validate-plan` 等 Skill 依赖提示词提醒模型自我审查，缺少宿主代码层 JSON 矛盾降级。
- **Kiro（Specs + Validation Agent）**：Kiro 在需求文档层有 `analyze-requirements`，并于 `2026-12-17` 推出独立上下文逐条取证验收的 Validation Agent；但公开 issue `#12891`（`2026-12-20`）显示 Kiro 仍缺乏变更时的需求/设计矛盾自动阻断门。
- **`dsh-myintent`（`angel291592/Intent-Router`）**：通过 `PROBE` 在提问前先查仓库代码与历史记录来验证前提、标出矛盾指令并输出 `.intent/*.intent.yaml`；但它依赖模型流程判断与人工在侧边栏改写，没有宿主代码对规划 JSON 进行状态归约。
- **`openINTJ` 的真实定位**：经 `grep.app` 搜索 `"stance" "objections" "assumptions"` 返回零匹配，其 `parseJudgment` 确为较罕见的宿主层代码自洽检查；但存在明显边界——它只验证单段 JSON 内「立场字段」与「自报数组」不自相矛盾，不核对 `facts` 本身是否真出自仓库或工具返回，模型仍可填写未经核实的句子来凑出 `"support"`。

## 证据边界

- `openINTJ` 与 `SoL-Pi`、`PentestGPT`、`pojun`、`mecha-core`、`handoff-verify`、`dsh-myintent` 均为远端源码或官方文档直读（`[single-source]`），未在本地克隆安装或运行各自测试套件。
- 规划立场校验的「未见等价实现」结论受限于本次检索的公开仓库与主流工具文档范围，不覆盖未公开代码的闭源产品。

## See Also

- [AI Coding Agent 对比：真正独特优势（19 家）](4-agent-comparison.md) — `openINTJ` 在多工具对比总表中的第 21 家增补裁定
- [SoL-Pi 与 OMP 兼容性](../agent-harness/sol-pi-omp-compat.md) — `Evidence-Preserving Reducer` 所属项目及与 `OMP` 兼容性分析
- [OmO 停止条件与意图检测机制](../agent-harness/omo-stop-condition-mechanisms.md) — 文件证据收据门 `EVIDENCE_RECORDED`
- [100x-engineer-skill 与 pstack / ub-mode 三层验证对照](100x-engineer-skill-and-pstack-ub-comparison.md) — 资产哈希账本与变异测试层验证
- [NVIDIA NOCA：安全隔离多机 Computer Use 及与 OMP、Skydive 对照](../agent-tooling/nvidia-noca-vs-omp-and-skydive.md) — GUI/VM 隔离领域三角色证据验收
