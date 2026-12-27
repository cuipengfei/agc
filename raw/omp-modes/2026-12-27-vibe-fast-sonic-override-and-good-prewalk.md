# Vibe fast/good 解耦、sonic 覆盖边界与 good prewalk 继承（OMP 19.8.14）

> Source: 本机 `@oh-my-pi/pi-coding-agent` `19.8.14` 源码直读、实时 `cfg://` 与 `/home/cpf/.omp/agent/config.yml:644-651`、本次会话 `vibe_spawn` 冒烟输出（`smoke-fast` / `smoke-good`）
> Collected: 2026-12-27
> Published: Unknown

## 一、核心源码事实（OMP 19.8.14）

源码根目录：`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/`。

### 1. Vibe worker 固定映射与解析优先级

- `vibe/runtime.ts:71-74`：`VIBE_CLI_AGENT` 固定将 `fast` 映射到内置 `sonic`、将 `good` 映射到内置 `task`。
- `vibe/runtime.ts:367-385`：`#resolveWorker` 读取 `task.agentModelOverrides[agentName]`，调用 `resolveAgentModelSelection` 解析出 `patterns` 与 `role`。
- `task/agents.ts:64-72`：内置 `sonic` 定义为 `model: "@smol"`、`thinkingLevel: Effort.Medium`。
- `config/model-resolver.ts:1523-1555`：`resolveEffectiveAgentModelSelection` 按以下优先级解析模型：
  1. `requestModel`（调用方传入的宿主级模型）
  2. `settingsOverride`（`task.agentModelOverrides[agentName]`）
  3. `agentModel`（agent 定义中的 `model`）
  4. 父会话 `activeModelPattern` / `fallbackModelPattern` / `modelRoles.default`
- `task/executor.ts:5984-5990`：子代理有效推理档位优先级为：父会话 thinking `off` > per-call `:level` > 调用方 `effort` > 解析后 selector 上的显式 `:level` > agent 默认 `thinkingLevel`（如 `sonic` 的 `medium`） > pattern 推导档位，并受 `spawnEffortCeiling` 封顶。
- `vibe/runtime.ts:374-384` 与 `task/structured-subagent.ts:605-610`：直写具体模型 ID 时解析出的 `modelRole` 为 `undefined`，不会命中按角色名索引的 `retry.fallbackChains`；写 `@task` 等角色别名时保留角色名，但会随对应角色配置联动。

### 2. `task.agentModelOverrides.sonic` 的作用面、豁免面与冲突边界

- **受影响的三处**：
  1. Vibe `fast` worker（`vibe/runtime.ts:71-74, 367-385`）；
  2. 未显式传单次 `model` 的 `task(agent="sonic")`；
  3. agentic `commit` 的文件分析子代理：`commit/agentic/tools/analyze-file.ts:85-90` 派发 `agent: "sonic"` 且未传 `model`。
- **不受影响**：`omp cleanse` 虽然在 `cleanse/agent.ts:162-174` 派发 `agent: "sonic"`，但同时传入了宿主级 `model: modelSelector`（`cleanse/index.ts:19, 59` 默认 `"@smol"`，或 CLI `--model`）；在 `task/structured-subagent.ts:597-604` 中该值填入 `requestModel`，优先级高于 `settingsOverride`（`task.agentModelOverrides`）。
- **冲突边界**：对已配置 `task.agentModelOverrides` 的 agent 再通过 `task` 工具传入单次 `model`，会在 `task/structured-subagent.ts:419-423` 触发预检报错（`Per-call model conflicts with task.agentModelOverrides for agent "..."`）。Vibe 的 `vibe_spawn` 不传单次 `model`，不触碰该拒绝路径。
- **单键保存**：OMP TUI `/agents` 通过 `modes/agents-hub-deps.ts:128-140` 逐键写入并保留其余 agent 的持久化与会话级选择；`cfg://task/agentModelOverrides/save` 同样按 patch 合并写入。

### 3. Magic Edit 模型解析与推理开关

- `edit/settings.ts:61-72`：`edit.magic.model` 为 string 类型，默认 `undefined`（空则使用 `smol` 角色）。
- `edit/magic.ts:346-355`：优先读取 `edit.magic.model` 并调用 `resolveModelRoleValue`（`config/model-resolver.ts:1720-1756`）；未设置时调用 `resolveRoleSelection(["smol"], ...)`（`config/model-resolver.ts:2138-2154`）。
- `edit/magic.ts:355, 392-393`：通过 `toReasoningEffort(concreteThinkingLevel(resolved?.thinkingLevel))` 计算 `reasoning`，并传入 `disableReasoning: reasoning === undefined`。
- `thinking/levels.ts:116-120`：`toReasoningEffort` 仅在 `level` 为 `undefined`、`ThinkingLevel.Off` 或 `ThinkingLevel.Inherit` 时返回 `undefined`。
- 因此，推理开关按**解析后的 `thinkingLevel`** 判断：填无后缀的 `@role` 别名（如 `@smol`）仍会展开到角色配置里的档位（如 `copilot-api/gpt-6.1-terra:low`）并保留推理；只有解析结果无具体档位时（例如直接写不带 `:level` 的具体模型 ID，或目标角色自身未带档位 / 为 `off` / `inherit`），才会设 `disableReasoning: true`。

### 4. Vibe `good` 与 `task.agentPrewalkAuto` 持久继承

- `vibe/runtime.ts:1413, 1474-1487`：Vibe worker 首轮调用 `runSubprocess`（`keepAlive: true`，未设 `restrictToolNames: true`），后续 `vibe_send` 走 `runSubagentFollowUpTurn`。
- `task/executor.ts:6058-6105`：在满足 `canPrewalk && !restrictToolNames` 且未配无条件 `task.agentPrewalk` 时，读取 `task.agentPrewalkAuto[agent.name]`；先通过 `prewalkWouldBeNoop` 排除模型与有效 `thinkingLevel` 均相同的空操作（仅降 effort 仍武装），再由 `judgeSubagentAutoPrewalk` 决定是否武装。
- `task/executor.ts:5402-5434`：持久子代理 warm revive 时读取 `reopened.getSessionLocalModelChange()?.model`，将已发生的 prewalk 切换模型放到 `modelPattern` 首位，使后续回合延续切换后的模型。

## 二、本机配置脱敏快照（2026-12-27）

- `/home/cpf/.omp/agent/config.yml:644-646`（经 `cfg://task/agentModelOverrides/save` 写入并回读 `cfg://task/agentModelOverrides` 验证）：
  - `task`: `"@architect"`（对应 `copilot-api/gpt-6.1-sol:high`）
  - `sonic`: `copilot-api/gpt-6.2-sol:high`
- `cfg://task/agentPrewalkAuto`：`{"builder":"@balanced","frontend":"@designer","qa":"@task","task":"@task"}`（不含 `sonic`）。
- `modelRoles.smol`：`copilot-api/gpt-6.1-terra:low`（未改）。
- `modelRoles.task`：`copilot-api/gpt-6.2-sol:high`。
- `edit.mode`：`magic`（当前由环境变量 `PI_EDIT_VARIANT` 生效）；`edit.magic.model`：`null`。
- 本次未运行 `./pull.sh` 将 `/home/cpf/.omp/agent/config.yml` 同步至本仓库 `omp/agent/config.yml`。

## 三、真机冒烟实测（2026-12-27）

通过 `vibe_spawn` 并行启动两个零工具调用冒烟会话，`vibe_wait` 回收运行元数据与回复后 `vibe_kill` 关闭：

| 会话 | `cli` | 运行元数据 `model` | 子代理自报模型 ID | 耗时 | 工具调用 |
| --- | --- | --- | --- | --- | --- |
| `smoke-fast` | `fast` | `copilot-api/gpt-6.2-sol:high` | `copilot-api/gpt-6.2-sol` | `4.7s` | `0` |
| `smoke-good` | `good` | `copilot-api/gpt-6.1-sol:high` | `copilot-api/gpt-6.1-sol` | `9.8s` | `0` |

## 四、未验证边界

- 未在改配置后实际触发 Magic Edit 编辑、agentic `commit` 文件分析或 `omp cleanse` 运行。
- 未运行带文件写入的 Vibe `good` 多轮会话，尚未取得 `judgeSubagentAutoPrewalk` 触发与 `vibe_send` 延续切换模型的真实运行日志。
