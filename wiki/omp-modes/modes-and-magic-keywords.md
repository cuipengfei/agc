# OMP 工作模式与 Magic Keywords

> Sources: [OMP Vibe Mode 官方文档](../../raw/omp-modes/2026-08-26-omp-vibe-mode.md); [OMP Magic Keywords 官方文档](../../raw/omp-modes/2026-08-26-omp-magic-keywords.md); [OMP Vibe vs Task 对比分析](../../raw/omp-modes/2026-08-26-vibe-vs-task-comparison.md); [OMP 工作模式总览](../../raw/omp-modes/2026-08-26-omp-modes-overview.md); OMP 源码 d49918fab2; oh-my-pi 官方文档与源码，2026-10-10; workflowz 运行时源码与实测，2026-10-27; 本机 OMP 19.6.0 `MAGIC_KEYWORDS` 抽取与 5 词核对, 2026-12-13; 本机 OMP 19.8.14 源码、cfg:// 与 vibe_spawn 冒烟取证, 2026-12-27
> Raw: [OMP Vibe Mode 官方文档](../../raw/omp-modes/2026-08-26-omp-vibe-mode.md); [OMP Magic Keywords 官方文档](../../raw/omp-modes/2026-08-26-omp-magic-keywords.md); [OMP Vibe vs Task 对比分析](../../raw/omp-modes/2026-08-26-vibe-vs-task-comparison.md); [OMP 工作模式总览](../../raw/omp-modes/2026-08-26-omp-modes-overview.md); [OMP Workflowz DAG 修正](../../raw/omp-modes/2026-09-09-workflowz-dag-correction.md); [Magic Keywords jevify](../../raw/omp-modes/2026-09-21-magic-keywords-jevify.md); [OMP Magic Keywords 与 Vibe Mode 官方文档/源码摘录](../../raw/omp-modes/2026-10-10-magic-keywords-vibe-official-docs.md); [workflowz 运行时与生命周期源码摘录](../../raw/omp-modes/2026-10-27-workflowz-runtime-source-excerpts.md); [workflowz 五项池实测](../../raw/omp-modes/2026-10-27-workflowz-live-pool-run.md); [Vibe fast/good 模型映射](../../raw/omp-modes/2026-11-02-vibe-fast-good-model-mapping.md); [各模式系统指令对照](../../raw/omp-modes/2026-11-02-mode-system-instructions.md); [OMP 19.6.0 七面交互清单实际抽取](../../raw/omp-config/2026-12-13-omp-interaction-surfaces-inventory.md); [Vibe fast/good 解耦、sonic 覆盖边界与 good prewalk 继承（OMP 19.8.14）](../../raw/omp-modes/2026-12-27-vibe-fast-sonic-override-and-good-prewalk.md)
> Updated: 2026-12-27

## 工作流模式

| 模式 | 适合场景 | 核心机制 |
|---|---|---|
| 普通模式 | 日常开发 | 主 agent 自己调查、编辑、执行；需要时调用 `task` subagents |
| `/plan` | 复杂设计、重构、迁移 | 只调查并写计划，不修改工作树；批准后才执行 |
| `/vibe` | 多条并行工作线 | 主 agent 变只读导演；persistent `fast/good` workers 执行 |
| `/goal` | 长期、明确、必须验收的目标 | 保存 objective、budget；验证后才能结束 |
| `/guided-goal` | 目标不够具体 | 采访用户明确目标后进入普通 Goal；不是独立模式 |
| `/loop` | 重复检查、有界修复循环 | 每次 yield 后重复提交同一 prompt |
| `/prewalk` | 强模型规划、便宜模型实现 | 第一次 `edit/write` 时一次性切换模型 |

Plan、Goal、Vibe 互斥；官方明确 Vibe 与 active 及 paused 的 plan/goal 均互斥，进入 Vibe 前需先退出这些模式。

## 各模式系统指令对照

每种模式注入的系统指令决定了主代理的行为边界。以下按源码文件列出核心约束：

| 模式 | 系统指令文件 | 核心约束 |
|---|---|---|
| `/plan` | `src/prompts/system/plan-mode-active.md` | 只读，写 `local://<slug>-plan.md`，用 `xd://propose` 审批 |
| `/vibe` | `src/prompts/system/vibe-mode-active.md` | 只派活，工具面收窄到 `read` + `vibe_*` |
| `/goal` | `src/prompts/goals/goal-mode-active.md` | 预算意识，完成前必须验证 |
| `orchestrate` | `src/prompts/system/orchestrate-notice.md` | 分解、并行派发、验证、不提前结束 |
| `workflowz` | `src/prompts/system/workflow-notice.md` | pool 优先，worker 保活 |
| `/loop` | 无独立 .md | 自动重发同一 prompt |

### Orchestrate 的 10 条规则

`orchestrate-notice.md:9-18`：

1. 绝不在完成前结束
2. 派发前列出全部工作面
3. 最大化并行
4. 每个 task 自包含
5. 下一阶段前验证当前阶段
6. 只在被要求时提交
7. 子代理错误时派修正子代理
8. 不扩大或缩小范围
9. 子代理绝不验证、lint 或格式化
10. 合理分配工作量

### Orchestrate 的 7 步 Workflow

`orchestrate-notice.md:22-28`：Ingest → Plan → Dispatch → Verify → Commit → Advance → Final verification。

### Orchestrate 的 7 条 Anti-patterns

`orchestrate-notice.md:32-38`：自己做实质工作、琐碎编辑加 task 脚手架、阶段后问继续吗、串行派发、跳过阶段间验证、不经验证关闭 todo、聊天总结代替前进。

### Vibe 的 fast/good 模型映射边界

`src/vibe/runtime.ts:68-71` 固定映射 `fast`→`sonic`、`good`→`task`。`agentModelOverrides` 按 agent 名生效，Vibe 与普通 task 调用共享同一套 override。无法只改 Vibe 不改普通 task。当前 OMP 没有 Vibe 专用的模型覆盖机制。

在 OMP `19.8.14` 源码中，`vibe/runtime.ts:71-74` 与 `vibe/runtime.ts:367-385` 通过 `resolveAgentModelSelection` 读取 `task.agentModelOverrides[agentName]`；`config/model-resolver.ts:1523-1555` 的解析优先级为 `requestModel > settingsOverride (task.agentModelOverrides) > agentModel > parent/default fallback`。内置 `sonic`（`task/agents.ts:64-72`）默认为 `model: "@smol"`、`thinkingLevel: Effort.Medium`；子代理推理档位（`task/executor.ts:5984-5990`）按父会话 thinking `off` > per-call `:level` > 调用方 `effort` > 解析后 selector 显式 `:level` > agent 默认 `thinkingLevel` > pattern 推导档位生效，并受 `spawnEffortCeiling` 封顶。

只覆写 `task.agentModelOverrides.sonic` 可将 Vibe `fast` 与默认回退 `@smol` 的 Magic Edit（`edit/settings.ts:61-72`、`edit/magic.ts:346-352`）解耦。其精确作用面与边界如下：

- **会一起生效的三处**：Vibe `fast` worker、未显式传单次 `model` 的 `task(agent="sonic")`，以及 agentic `commit` 的文件分析子代理（`commit/agentic/tools/analyze-file.ts:85-90` 派发 `agent: "sonic"` 且未传 `model`）。
- **不受影响**：`omp cleanse` 在 `cleanse/agent.ts:162-174` 虽派发 `sonic`，但同时传入宿主级 `model: modelSelector`（`cleanse/index.ts:19, 59` 默认 `"@smol"` 或 `--model`），在 `task/structured-subagent.ts:597-604` 填入 `requestModel`，优先级高于 `task.agentModelOverrides`。
- **冲突与角色链边界**：对已配置 `task.agentModelOverrides` 的 agent 再由 `task` 工具传入单次 `model`，会在 `task/structured-subagent.ts:419-423` 被预检拒绝（Vibe 的 `vibe_spawn` 不传单次 `model`，不触碰该限制）。直写具体模型 ID 时解析出的 `modelRole` 为 `undefined`（`vibe/runtime.ts:374-384`、`task/structured-subagent.ts:605-610`），不命中按角色名索引的 `retry.fallbackChains`；写 `@task` 等角色别名则保留角色名并随对应角色联动。OMP TUI `/agents`（`modes/agents-hub-deps.ts:128-140`）与 `cfg://task/agentModelOverrides/save` 均按单键合并保存，不会冲掉其他 agent 条目。
- **Vibe `good` 与 `task.agentPrewalkAuto` 继承**：`vibe/runtime.ts:1413, 1474-1487` 首轮调用 `runSubprocess`（`keepAlive: true`，未设 `restrictToolNames: true`），后续 `vibe_send` 走 `runSubagentFollowUpTurn`。当 `task.agentPrewalkAuto` 包含 `task` 且满足 `canPrewalk && !restrictToolNames`（`task/executor.ts:6058-6105`）时，首轮由 `judgeSubagentAutoPrewalk` 决定是否武装 prewalk；一旦首次编辑触发切换，后续 `vibe_send` 经 warm revive 读取 `getSessionLocalModelChange()`（`task/executor.ts:5402-5434`）会延续切换后的模型。
- **本机 2026-12-27 配置与启动冒烟**：`/home/cpf/.omp/agent/config.yml:644-646` 已设为 `task: "@architect"`、`sonic: copilot-api/gpt-6.2-sol:high`，`modelRoles.smol` 维持 `copilot-api/gpt-6.1-terra:low`、`edit.magic.model` 维持 `null`、`task.agentPrewalkAuto` 含 `task: "@task"`（不含 `sonic`）。零工具调用冒烟中，`smoke-fast`（`fast`）实际运行 `copilot-api/gpt-6.2-sol:high`（`4.7s`，`0` 次工具调用），`smoke-good`（`good`）实际运行 `copilot-api/gpt-6.1-sol:high`（`9.8s`，`0` 次工具调用）。Magic Edit 编辑、`cleanse`/`commit` 与 `good` 写文件触发 prewalk 切换均尚未实测。

## Vibe 的 fast/good 与 persistent

- **fast**：`sonic` agent / `@smol` role；机械修改、大批量工作
- **good**：`task` agent / `@task` role；设计、判断、复杂实现

`fast/good` 不是固定模型名，是 capability tier 到 agent/role 的映射；实际模型受 `task.agentModelOverrides`、`modelRoles` 等配置影响。

**Persistent** 指 worker 有自己的 child session 和上下文；完成一次 turn 后进入 idle，可用 `vibe_send` 继续指导；退出 Vibe 才终止。
- 官方 worker 控制工具共五个：`vibe_spawn`、`vibe_send`、`vibe_wait`（默认等 30 秒）、`vibe_kill`、`vibe_list`。

## Vibe vs 普通模式 + Task/Hub

| | 普通模式 + `task/hub` | Vibe |
|---|---|---|
| 主 agent 工具 | 完整：edit、bash、task、eval 等 | 只读：read、todo、vibe_* |
| Worker 类型 | 任意 agent、role、model | 只提供 fast/good 两档 |
| 持久通信 | `task` 后用 `hub send` | `vibe_spawn` 后用 `vibe_send` |
| 生命周期 | 每个 agent 独立管理 | 统一绑定 Vibe scope，退出时清理 |
| 灵活性 | 高 | 刻意降低 |

**结论：Vibe 没有新的 subagent 能力。它是普通 `task + hub` 的强制收窄和专用包装。**

普通模式是能力超集。Vibe 的核心价值是**强制主 agent 只当导演，不能碰实现**——把“导演不干活”从 prompt 建议变成工具层约束。

## IRC 澄清

- `hub send` 底层是 OMP 的 IRC mailbox 机制。
- 旧 `irc`、`job`、`launch` 已合并为统一的 `hub` 工具。
- Vibe director 没有 `hub`，只能用 `vibe_send` 控制 workers。

## 命名反直觉

“Vibe”通常暗示松散、随意，但 OMP 的 Vibe Mode 实际是**更严格的内部组织**：对人宽松（高层指令），对 agent 严格（只读导演 + 固定 worker 池）。叫 `Director Mode` 或 `Managed Worker Pool Mode` 会更清楚。

## Magic Keywords

| Keyword | 效果 | 条件 |
|---|---|---|
| `ultrathink` | 当前 turn 深度推理；auto-thinking 激活时选择当前模型支持的最高 reasoning effort，绕过 `providers.autoThinkingMaxEffort` | 无 |
| `chillax` | 把 thinking 降到模型最低力度；支持逐消息力度的模型可在回合中途生效 | 无 |
| `orchestrate` | 用 `task` subagents 并行执行 | 需要 `task` 工具 |
| `workflowz` | 在 `eval` 内核用 `workpool()` 建池；依赖链或需要 schema 时用 `agent()` handle；共享 `context` 只在工作者第一回合进入系统提示 | 需要 `task` + `eval` |
| `jevify` | 追加隐藏提示，引导 agent 在 eval kernel 中调用 `judge()`：先冻结 rubric，再批量分类，最后人工复核低置信度、错误或边界项 | 需要 `eval` 工具；`magicKeywords.jevify` 默认开启，可用 `omp config set magicKeywords.jevify false` 关闭 |

当前触发词是 `workflowz`，源码 id 与设置键是 `workflow`。池、批次、notice 生命周期与匹配边界的详细行为见 [workflowz 运行机制与生命周期](workflowz-runtime-and-lifecycle.md)。

开关（settings key，全局与五个单关键词开关全部默认 `true`）：

- 全局：`magicKeywords.enabled` 控制所有隐藏 notice 与编辑器动画，`omp config set magicKeywords.enabled false` 一次关闭全部。
- 单关键词：`magicKeywords.ultrathink` / `magicKeywords.chillax` / `magicKeywords.orchestrate` / `magicKeywords.workflow` / `magicKeywords.jevify` 各自只控制自己的 notice（以及 ultrathink 的最高 auto-thinking 覆写）。
- `workflowz` 的开关 key 是 `magicKeywords.workflow`——源码 `MAGIC_KEYWORDS` 表 `id` 为 `workflow`（不带 z），`omp config set magicKeywords.workflow false` 只关 workflowz。

匹配规则：

- 精确小写、独立成词。
- 只影响当前 turn。
- 代码块、inline code、HTML/XML 注释与标签不触发；未闭合或闭合名字不匹配的 XML 元素仍可能命中，缩进代码不会被掩码，关键词仍可能触发。
- 匹配基于 expanded prompt：slash 命令与 prompt 模板展开之后才匹配。
- 系统/agent 发起的合成 prompt 不触发。
- 可多关键词组合。

Vibe 父 session 没有普通 `task`/`eval`，因此 `orchestrate`/`workflowz` 不会注入。

## 实用组合

| 场景 | 推荐 |
|---|---|
| 困难单点问题 | 普通模式 + `ultrathink` |
| 复杂设计 | `/plan` + `ultrathink` |
| 大型端到端实现 | `/goal` + `orchestrate` |
| 多阶段研究、审查 | `/goal` + `workflowz` |
| 长期管理多个 workers | `/vibe`；困难调度判断加 `ultrathink` |
| 强模型规划、便宜模型实现 | `/prewalk` + `ultrathink` |
| 重复检查 | 有界 `/loop`，通常不加 magic keyword |

## 不要这样组合

- `/vibe` + `orchestrate`/`workflowz`：不会注入。
- `/loop` + `orchestrate`/`workflowz`：每轮可能重复派工。
- `/goal` + `/loop`：两个机制都在负责“继续推进”，重复。

## 快速选择

```text
先审方案 → Plan
持续做到验收 → Goal
导演多个长期 worker → Vibe
重复同一动作 → Loop
强模型规划、便宜模型接手 → Prewalk

深思 → ultrathink
普通并行派工 → orchestrate
带依赖关系的多阶段 DAG → workflowz
语义批量分类、冻结 rubric、低置信度复核 → jevify
```

## See Also

- [OMP Prewalk：规划后切换模型](../omp-prewalk/prewalk.md) — `/prewalk` 的触发门槛、模型交接与生命周期细节。
- [OMP TTSR 与 /omfg：流式行为护栏](../omp-ttsr/ttsr-and-omfg.md) — 与 magic keywords 对照的规则匹配、提示注入与流式中断机制。
- [workflowz 运行机制与生命周期](workflowz-runtime-and-lifecycle.md) — 池与批次、配置项、notice 生命周期和匹配边界。
- [OMP @smol 角色：直接使用、后级回退与本机模型](../omp-config/smol-role-consumers.md) — @smol 直接消费方、后级回退与 sonic 局部解耦边界。
- [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md) — edit.magic.model 解析、推理开关与 @smol 回退语义。
