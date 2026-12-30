# OMP @smol 角色：直接使用、后级回退与本机模型

> Sources: 本机 `@oh-my-pi/pi-coding-agent` 19.1.1 源码与配置, 2026-11-23; 本机 OMP 19.8.14 源码、cfg:// 与 vibe_spawn 冒烟取证, 2026-12-27; 本会话 Magic Edit 7 档候选（含 Terra 与 Luna）两阶段对照实测, 2026-12-27; 本机 OMP 19.8.15 源码直读与本仓 omp/agent/config.yml 核对, 2026-12-28; 本机 OMP 19.9.0 源码直读与本仓 omp/agent/config.yml、models.yml 核对, 2026-12-30
> Raw: [OMP @smol 角色消费方与本机 gpt-6.1-terra 配置](../../raw/omp-config/2026-11-23-smol-role-consumers-and-terra-config.md); [OMP 技能简介压缩、缓存与 Optimizing skills 进度显示取证](../../raw/omp-config/2026-11-24-skill-description-optimization.md); [Vibe fast/good 解耦、sonic 覆盖边界与 good prewalk 继承（OMP 19.8.14）](../../raw/omp-modes/2026-12-27-vibe-fast-sonic-override-and-good-prewalk.md); [OMP Magic Edit 7 档候选模型两阶段基准对照与本地网关冒烟实测](../../raw/omp-tools/2026-12-27-magic-edit-7-variant-benchmark-and-gateway-smoke.md); [OMP Magic Edit 增补四档实测（SenseNova / aws-quick-local）、回退链源码审计与上游 #23630 反馈](../../raw/omp-tools/2026-12-28-magic-edit-sensenova-aws-quick-and-fallback-audit.md); [OMP 19.8.16 → 19.9.0 配置增量与 Yield to Ask / Media 机制源码摘录](../../raw/omp-config/2026-12-30-omp-19-9-0-config-delta-and-yield-to-ask-audit.md)
> Updated: 2026-12-30

## Overview

`@smol` 在 `/model` 中显示为 `SMOL / Fast`，用于轻量编辑、只读侦察、机械修改、后台摘要与规划后的执行交接。它是角色别名，不是固定模型。本机当前 `omp config get modelRoles` 读回 `smol: c8787/gpt-6.1-terra:low`。

> **Status: Outdated** (2026-12-27)
>
> 本机 `modelRoles.smol` 当前已改为 `copilot-api/gpt-6.1-terra:low`；同时 `/home/cpf/.omp/agent/config.yml:644-646` 在 `task.agentModelOverrides` 中单独将 `sonic` 覆盖为 `copilot-api/gpt-6.2-sol:high`，使 Vibe `fast` 与继续走 `@smol` 的 Magic Edit 解耦。

消费方分两类：直接读取 `@smol` 的功能，以及先读取自己的专用角色、再把 `@smol` 放入后级候选的功能。配置专用角色后，不能把后者当前的主模型也笼统写成 smol。

## 直接使用 @smol

| 消费方 | 用途 |
|---|---|
| Magic Edit | `edit.magic.model` 未设置时作为 apply model |
| Edit Auto-Repair | 编辑破坏 AST 后修复区域并重新 parse |
| bundled `scout` | 只读代码探索 |
| bundled `sonic` / Vibe 轻量执行 | 机械修改与数据收集 |
| 本机 `librarian` | 外部文档与开源仓库考证；frontmatter 为 `model: "@smol"` |
| `omp cleanse` | 默认子代理模型 |
| 后台 skill 描述压缩 | 技能简介路由提示压缩；smol 链优先，其后尝试 tiny |
| Sharpshooter | 未配置专用提取模型时使用 |
| Prewalk / auto-prewalk | 默认交接目标 |
| plan-yolo | 未指定执行模型时的默认目标 |
| 模型档位循环 | 默认顺序为 `smol`、`default`、`slow` |
| eval `completion()` | `model="smol"` tier |
| CLI / 环境变量 | `--smol` 或 `PI_SMOL_MODEL` 临时覆盖角色 |
| Yield to Ask 表单抽取 | `judge` 判中后，用 `@smol` 把问题抽成结构化 `ask` 表单（`session/yield-to-ask.ts:459-560`） |

## 专用角色优先，smol 位于后级

`model-resolver.ts` 将 `memory`、`tiny`、`widget` 的默认优先级别名设为 `smol`；`memory` 还先尝试 `tiny`。各功能的实际候选还受显式 `modelRoles` 和 `retry.fallbackChains` 影响。

| 功能 | 角色关系 | 本机专用角色 |
|---|---|---|
| commit message | 先 `commit`，再 `smol`；conventional commit 的 summary 默认 secondary 为 smol | `commit: c8787/gpt-6-luna:low` |
| 会话标题 | tiny 候选包含 `tiny`、`commit`、`smol` | `tiny: sensenova/glm-5.3:max` |
| TTS 文本改写 | 先 tiny，再按 tiny → smol 链解析 | `tiny: sensenova/glm-5.3:max` |
| 记忆提取 | memory 先 tiny，再 smol | `memory: sensenova/glm-5.3:max` |
| 后台 widget | widget 未配置时按 smol 解析，再看 fallback | `widget: sensenova/glm-5.3:max` |
| judge | 部分候选链可含 `@tiny`、`@smol`、`@default` | `judge: c8787/gpt-6-luna-decisions` |

> **Status: Outdated** (2026-12-30)
>
> 表中 `judge` 一行是旧快照。本机配置首选现为 `copilot-api/microsoft-decision-1-1`。文本判断链剔除第一个原生判断候选之后的非原生项；配置中仍列出的 `@smol` 在这些条件下不参与分类。Yield to Ask 判中后另走 `@smol` 抽表单，与 `judge` 回退是两个步骤。

## thinkingLevel 的来源

Magic Edit 在未设置 `edit.magic.model` 时通过 `resolveRoleSelection(["smol"], ...)` 取得模型，并用解析后的 `thinkingLevel` 生成 `reasoning.effort`。当前选择器后缀为 `:low`，所以可确认它按 `low` 请求；尚无 Terra 与 Luna 的对照实测。

> **Status: Outdated** (2026-12-27)
> 已补齐同轮 16 题 × 2 次 `EditTool` 对照：`gpt-6.1-terra:low` 通过 `32/32`（中位 `4.43s`、`0.272 AI Credits/次`），`gpt-6-luna:low` 通过 `30/32`（中位 `6.96s`、`0.046 AI Credits/次`，在 `reconcile` 两次误删受保护函数），仍保留 `gpt-6.1-terra:low`；完整对照见 [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)。

本机 `librarian` frontmatter 另写 `thinkingLevel: high`，但 `@smol` 选择器本身带 `:low`。按既有 selector 后缀优先规则，角色选择器后缀优先于 frontmatter 的独立档位字段。

## 通过 `task.agentModelOverrides.sonic` 局部解耦 `@smol`

按 OMP `19.8.14` 源码（`config/model-resolver.ts:1523-1555`），子代理模型解析顺序为 `requestModel > task.agentModelOverrides > agentModel > parent/default fallback`。在不改动 `modelRoles.smol` 的前提下单独设置 `task.agentModelOverrides.sonic`，拆出与保留的边界如下：

- **随 `sonic` 覆写拆出 `@smol`**：Vibe `fast` worker（`vibe/runtime.ts:71-74, 367-385`）、未传单次 `model` 的 `task(agent="sonic")`、agentic `commit` 的文件分析子代理（`commit/agentic/tools/analyze-file.ts:85-90`）。
- **继续留在 `@smol`**：Magic Edit（`edit.magic.model` 为 `null` 时回退 `@smol`）、`scout`、`librarian` 以及 `omp cleanse`——`cleanse/agent.ts:162-174` 虽派发 `sonic`，但显式传入宿主级 `model: modelSelector`（`cleanse/index.ts:19, 59` 默认 `"@smol"`），在 `task/structured-subagent.ts:597-604` 填入 `requestModel`，优先级高于 `task.agentModelOverrides`。
- **实测范围**：2026-12-27 已通过零工具调用 `vibe_spawn` 冒烟确认 `smoke-fast` 实际运行 `copilot-api/gpt-6.2-sol:high`（`4.7s`）；Magic Edit、`commit` 文件分析与 `omp cleanse` 尚未在改配置后实跑复测。

## `retry.fallbackChains.smol` 对 Magic Edit 无效与角色复用边界

- **Magic Edit 不读取 `retry.fallbackChains.smol`**：在 OMP 19.8.14–19.8.15 中，`edit/magic.ts` 的 `resolveApplier` 只经 `resolveRoleSelection(["smol"])` 解析单个模型，不调用 `resolveRoleChain`，也不按 429 冷却剔除候选；给 `retry.fallbackChains` 增加 `smol` 链不会让 Magic Edit 运行时自动回退（详见 [OMP retry 预算与 fallback 链语义](retry-budget-and-fallback-chain-semantics.md) 与 [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)）。
- **单独替换编辑模型应改 `edit.magic.model`**：本仓 `omp/agent/config.yml` 中 `smol` 同时被 `cycleOrder`（第 108–109 行）、`retry.fallbackChains.judge`（第 291 行）和 `mnemopi.llmMode`（第 412 行）复用；仅需更换 Magic Edit 辅助模型时，应直接配置 `edit.magic.model`（当前未设置），避免改动 `modelRoles.smol` 牵连其他消费方。

## See Also

- [OMP 技能简介压缩：模型、缓存与 Optimizing skills](skill-description-optimization.md)
- [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)
- [OMP /model 模型浏览器：角色解析与 kind 过滤](model-browser-role-resolution.md)
- [OMP 自定义 sub-agent：定义、工具名适配与验证](custom-subagent-deployment.md)
- [OMP Prewalk：规划后切换模型](../omp-prewalk/prewalk.md)
- [OMP 工作模式与 Magic Keywords](../omp-modes/modes-and-magic-keywords.md)
- [OMP retry 预算与 fallback 链语义](retry-budget-and-fallback-chain-semantics.md)
- [OMP 19.8.16 → 19.9.0 配置与交互面变化及 Yield to Ask 门控机制](release-config-changes-19-9-0.md)
