# OMP 19.5.1 → 19.6.0 配置增量与消费方核查

> Sources: 本机 OMP 19.5.1 → 19.6.0 `dump-settings` / `report-gaps.mjs` 核对与源码消费方直读（2026-12-13）；`can1357/oh-my-pi` v19.6.0 Release Notes（2026-12-13）
> Raw: [OMP 19.6.0 配置增量、/precise 门控与 Shake 配对折叠源码取证](../../raw/omp-config/2026-12-13-omp-19-6-0-config-precise-and-shake-audit.md); [OMP v19.6.0 Release Notes 摘录](../../raw/omp/2026-12-13-omp-19-6-0-release-notes.md)
> Updated: 2026-12-13

## 这篇讲什么

记录 OMP 从 `19.5.1` 升级到 `19.6.0` 时的全量配置键变更（新增 2 项、移除 2 项、指纹变化 3 项）、自动迁移行为、源码消费方位置，以及 `omp-configs` 知识资产同步核对结果。

## 快照汇总与 Diff 概览

在 `OMP_AGENT_DIR=~/.omp/agent`、`OMP_PROBE_CWD=/tmp` 环境下采集的 `19.6.0` 配置全量快照：

| 指标 | 19.6.0 数值 |
|---|---|
| `total` | `698` |
| `onDefault` | `570` |
| `customized` | `128` |
| `credentials` | `9` |
| `configOnly` | `210` |

`report-gaps.mjs` 对比 `19.5.1` → `19.6.0`：`added: 2`、`removed: 2`、`fingerprintChanged: 3`、`staleEvidence: 61`。更新 `.agents/skills/omp-configs/translations.json`、`behavior-evidence.json`、`cache/settings.json`、`cache/settings-prev.json`、`cache/settings.html` 后复检：`missingTranslations=0`、`missingGroups=0`、`staleTranslations=0`；`bun test ./omp-configs.test.ts` 通过（`16 pass, 0 fail, 344 expect() calls`）。

## 新增键（2 项）与移除键（2 项）

`19.6.0` 用统一的 Usage Lines 配置替代旧的两个显示开关，旧值在未显式配置 `display.usage.items` 时自动迁移：

### 1. `display.usage.enabled`

- **分组与类型**：`Display`，`boolean`，默认 `true`，本机有效值 `true`（状态 `unset`）。
- **标签与说明**：`Usage Lines` — `Show usage under assistant replies; Usage Items picks what they hold`。
- **行为与消费方**：总开关关闭时隐藏 `Usage Items` 设置项；消费位置为 `modes/settings.ts:973-983,1015-1017`、`modes/interactive-mode.ts:579,855,3814,3884,3913`、`ui/transcript/messages/assistant-message.tsx:152,783`。

### 2. `display.usage.items`

- **分组与类型**：`Display`，`array`，默认 `["turn.time", "turn.tokens", "turn.cost"]`。
- **本机有效值**：`["turn.time", "turn.tokens", "turn.cost", "request.stamp", "request.input", "request.output", "request.cache", "request.ttft", "request.rate", "request.delta"]`（状态 `customized`）。
- **12 个允许项**：`turn.time`、`turn.tokens`、`turn.cost`、`request.stamp`、`request.delta`、`request.duration`、`request.input`、`request.output`、`request.cache`、`request.ttft`、`request.rate`、`request.cost`。
- **自动迁移**：`config/settings.ts:3475-3507` 在未显式配置 `display.usage.items` 时，将移除的 `display.showTokenUsage`（旧默认 `false`，本机旧值 `true`）与 `display.showTurnTime`（旧默认 `false`，本机旧值 `true`）自动映射到新数组。
- **消费方**：`modes/settings.ts:985-1017`、`config/settings.ts:3475-3507`、`modes/interactive-mode.ts:580,855,3814,3884,3914`、`modes/controllers/event-controller.ts:2843`、`modes/utils/ui-helpers.ts:607,1216`、`ui/transcript/messages/assistant-message.tsx:152,783`。

## 指纹变化键（3 项）

### 1. `defaultThinkingLevel`

- **分组与状态**：`Thinking`，`enum`，默认 `high`，本机有效值 `high`（`default-explicit`）。
- **变化内容**：枚举新增 `persistent`，完整集合为 `["minimal", "low", "medium", "high", "xhigh", "max", "persistent", "auto"]`；说明变更为 `Reasoning depth or mode for thinking-capable models`。
- **适用边界**：`persistent` 是面向受支持 Codex 模型（例如 `GPT-6.3 Astra`）的显式开启持续推理档位；Google 或非 Codex 模型传入该档位会直接抛出错误（`pi-ai/src/stream.ts:1418`、`pi-catalog/src/model-thinking.ts:160-161`）。
- **消费方**：`session/settings.ts:282-294`、`thinking/levels.ts:22-56`、`session/agent-session.ts:17002-17017`、`main.ts:1212-1216`、`../../pi-catalog/src/effort.ts:9-26`、`../../pi-ai/src/stream.ts:1109,1418`。

### 2. `extensionHandlers.modeControl`

- **分组与状态**：`Extensions`，`boolean`，默认 `true`，本机有效值 `true`（`default-explicit`）。
- **变化内容**：说明在原有 `plan`、`vibe`、`goal`、`loop` 之外新增 `precise` 模式。
- **消费方**：`extensibility/settings.ts:165-176`、`modes/interactive-mode.ts:3366,3415-3465`、`extensibility/extensions/types.ts:1799,1818`、`slash-commands/builtin-modes.ts:375-388`。

### 3. `task.maxEffort`

- **分组与状态**：`Subagents`，`enum`（`["minimal", "low", "medium", "high", "xhigh", "max"]`），默认 `max`，本机有效值 `high`（`customized`）。
- **变化内容**：说明新增明确限定 `even \`max\` excludes persistent mode`。源码中 `STANDARD_EFFORTS` 排除 `Effort.Persistent`，`task.maxEffortByModel` 同样忽略 `persistent`。
- **消费方**：`task/settings.ts:713-755`、`thinking/levels.ts:384-431,446-465`、`task/executor.ts:5836`、`task/persisted-revive.ts:505-509,584`。

## 延伸阅读

- [OMP 19.6.0 版本综述](../omp/release-19-6-0.md)
- [OMP 配置键全量清单、指纹与凭据遮蔽边界](config-key-census.md)
- [OMP `/precise` 模式与防偷工减料门控](../omp-modes/precise-mode-and-corner-cut-gating.md)
