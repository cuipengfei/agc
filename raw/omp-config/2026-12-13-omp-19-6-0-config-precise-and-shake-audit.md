# OMP 19.6.0 配置增量、/precise 门控与 Shake 配对折叠源码取证

- 日期：2026-12-13
- 来源：本机 OMP `19.5.1` → `19.6.0` `dump-settings` / `report-gaps.mjs` 核对、`omp-configs.test.ts` 测试，以及 `@oh-my-pi/pi-coding-agent` 与 `@oh-my-pi/pi-agent-core` / `pi-ai` / `pi-catalog` v19.6.0 源码直读
- 快照环境：`OMP_AGENT_DIR=~/.omp/agent`，`OMP_PROBE_CWD=/tmp`

## 1. 19.5.1 → 19.6.0 配置键全量快照与 Diff

### 快照汇总（19.6.0）

- `total`: `698`
- `onDefault`: `570`
- `customized`: `128`
- `credentials`: `9`
- `configOnly`: `210`

### `report-gaps.mjs` 差异结果（19.5.1 → 19.6.0）

- `added`: `2`
- `removed`: `2`
- `fingerprintChanged`: `3`
- `staleEvidence`: `61`
- 更新 `.agents/skills/omp-configs/translations.json`、`behavior-evidence.json`、`cache/settings.json`、`cache/settings-prev.json`、`cache/settings.html` 后复检：`missingTranslations=0`、`missingGroups=0`、`staleTranslations=0`
- `bun test ./omp-configs.test.ts` 结果：`16 pass, 0 fail, 344 expect() calls`

### 新增键（2）

1. `display.usage.enabled`
   - Group: `Display`
   - Type: `boolean`
   - Default: `true`，本机有效值：`true`，状态：`unset`
   - Label: `Usage Lines`
   - Description: `Show usage under assistant replies; Usage Items picks what they hold`
   - 消费方源码：
     - `modes/settings.ts:973-983,1015-1017`
     - `modes/interactive-mode.ts:579,855,3814,3884,3913`
     - `ui/transcript/messages/assistant-message.tsx:152,783`

2. `display.usage.items`
   - Group: `Display`
   - Type: `array`
   - Default: `["turn.time", "turn.tokens", "turn.cost"]`
   - 本机有效值：`["turn.time", "turn.tokens", "turn.cost", "request.stamp", "request.input", "request.output", "request.cache", "request.ttft", "request.rate", "request.delta"]`，状态：`customized`
   - 12 个允许项：`turn.time`、`turn.tokens`、`turn.cost`、`request.stamp`、`request.delta`、`request.duration`、`request.input`、`request.output`、`request.cache`、`request.ttft`、`request.rate`、`request.cost`
   - 自动迁移：`config/settings.ts:3475-3507` 在未显式设置 `display.usage.items` 时，将旧键 `display.showTokenUsage` 与 `display.showTurnTime` 自动映射到新结构。
   - 消费方源码：
     - `modes/settings.ts:985-1017`
     - `config/settings.ts:3475-3507`
     - `modes/interactive-mode.ts:580,855,3814,3884,3914`
     - `modes/controllers/event-controller.ts:2843`
     - `modes/utils/ui-helpers.ts:607,1216`
     - `ui/transcript/messages/assistant-message.tsx:152,783`

### 移除键（2）

1. `display.showTokenUsage`（旧默认 `false`，本机旧值 `true`）
2. `display.showTurnTime`（旧默认 `false`，本机旧值 `true`）

### 指纹变化键（3）

1. `defaultThinkingLevel`
   - Group: `Thinking`
   - Type: `enum`
   - Default: `high`，本机有效值：`high`，状态：`default-explicit`
   - 枚举新增 `persistent`：`["minimal", "low", "medium", "high", "xhigh", "max", "persistent", "auto"]`
   - Description 变更为：`Reasoning depth or mode for thinking-capable models`
   - 行为核查：`persistent` 为面向受支持 Codex 模型（例如 `GPT-6.3 Astra`）的持续推理档位，属于显式开启选项；Google 或非 Codex 模型传入该档位会直接抛出错误（`pi-ai/src/stream.ts:1418`，`pi-catalog/src/model-thinking.ts:160-161`）。
   - 消费方源码：`session/settings.ts:282-294`、`thinking/levels.ts:22-56`、`session/agent-session.ts:17002-17017`、`main.ts:1212-1216`、`../../pi-catalog/src/effort.ts:9-26`、`../../pi-ai/src/stream.ts:1109,1418`

2. `extensionHandlers.modeControl`
   - Group: `Extensions`
   - Type: `boolean`
   - Default: `true`，本机有效值：`true`，状态：`default-explicit`
   - Description 在原有 `plan`、`vibe`、`goal`、`loop` 基础上新增 `precise` 模式。
   - 消费方源码：`extensibility/settings.ts:165-176`、`modes/interactive-mode.ts:3366,3415-3465`、`extensibility/extensions/types.ts:1799,1818`、`slash-commands/builtin-modes.ts:375-388`

3. `task.maxEffort`
   - Group: `Subagents`
   - Type: `enum`（`["minimal", "low", "medium", "high", "xhigh", "max"]`）
   - Default: `max`，本机有效值：`high`，状态：`customized`
   - Description 更新并明确说明：`even \`max\` excludes persistent mode`
   - 行为核查：`STANDARD_EFFORTS` 排除 `Effort.Persistent`，`task.maxEffortByModel` 同样忽略 `persistent`。
   - 消费方源码：`task/settings.ts:713-755`、`thinking/levels.ts:384-431,446-465`、`task/executor.ts:5836`、`task/persisted-revive.ts:505-509,584`

## 2. `/precise` 模式与 `unexpected stop detection` 源码核查

### `/precise` 核心机制

- 源码位置：`session/precise-stop-classifier.ts`、`prompts/judge/precise-stop.json`、`session/turn-recovery.ts:1516-1675`
- 互斥与作用域：
  - 与 `/plan`、`/vibe`、`/goal` 互斥。
  - 仅作用于主代理（`agentKind === "sub"` 时直接返回 `false`）。
  - 最大自动纠偏次数：`PRECISE_MAX_CORRECTIONS = 3`（基于 429 个本地会话校准）。
- 预测触发路径：
  - 不检查 `composer.predictions` 配置开关。
  - 使用当前主模型（`this.#host.model()`）调用 `runEphemeralTurn`，参数包含 `purpose: "precise-prediction"`、`renderComposerPredictionPrompt(false)`、`minimizeEffort: true`、`COMPOSER_PREDICTION_MAX_TOKENS`，用于预测用户的下一句输入。
- 上下文截断参数：
  - `USER_REQUEST_CHARS = 1000`
  - `ASSISTANT_REPLY_CHARS = 2200`
  - `ASSISTANT_HEAD_FRACTION = 0.35`（保留头部 35%、尾部 65%）。
- 7 个正交判别问题与阈值（`PRECISE_THRESHOLDS`）：
  - `cornerCut: 0.85`（下限，需达到或高于）
  - `predClosesGap: 0.9`（下限，需达到或高于）
  - `maxReadonlyOrClosing: 0.45`（上限）
  - `maxOptionalOrUnrelated: 0.5`（上限）
  - `maxSideEffect: 0.3`（上限）
  - `maxInventsUserReport: 0.4`（上限）
  - `maxMakesUserDecision: 0.5`（上限）
- 停止条件：预测为空、出现重复的 `normalizedPrediction`、用户已排队输入或中止、或已达到 3 次自动纠偏上限。

### `unexpected stop detection` 对照

- 源码位置：`session/turn-recovery.ts:1409-1497`
- 开关控制：受 `features.unexpectedStopDetection` 控制。
- 判定方式：通过 `classifyUnexpectedStop` 对 `{ message, request }` 做单布尔判定。
- 重试上限：对于可见文本停顿，最多重试 1 次（`this.#unexpectedStopRetryCount > 0` 直接返回 `false`）。

## 3. Shake 配对折叠（Paired Collapse）源码核查

- 源码位置：`pi-agent-core/src/compaction/shake.ts:20-23,147-150`
- 改动要点：
  - 不再原地改写 `toolCall.arguments`（此前模型会把 `[shaken ~N tokens …]` 占位文本直接复制进新的工具调用参数）。
  - 回收超大工具调用输入时，将成对的 `(toolCall, toolResult)` 交互一起折叠为一个清空后的 `toolCall` 加上运行框架提示 `[collapsed 1 tool call (<toolName>) — recover: ...]`。
