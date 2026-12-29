# OMP v19.8.15 `/precise` 11 项判别门控、`sideTurnCache` 门槛与 `judge` 链路取证

> Source: 本机 `@oh-my-pi/pi-coding-agent` 与 `@oh-my-pi/pi-catalog` v19.8.15 随包源码直读（`session/precise-stop-classifier.ts`、`prompts/judge/precise-stop.json`、`session/turn-recovery.ts`、`compat/side-turn-cache.ts`）；本仓 `omp/agent/config.yml` 核对
> Collected: 2026-12-29
> Published: Unknown

## 1. 触发前置条件与 `sideTurnCache` 门控

- `pi-coding-agent/src/session/turn-recovery.ts:1620-1645`（`#handlePreciseModeStop`）：
  - 仅主代理（`agentKind !== "sub"`）且启用 `/precise` 模式时触发；遇到 `stopReason !== "stop"`、包含 `toolCall`、队列已有待处理消息、正在中止或已释放时直接返回 `false`。
  - 达到修正上限 `PRECISE_MAX_CORRECTIONS = 3` 时记录日志、重置计数并结束本轮。
  - 必须满足 `canCacheTurnEndSideTurn(model)`（L1638），否则直接跳过 `/precise` 门控。
- `pi-catalog/src/compat/side-turn-cache.ts:4-42`：
  - `SideTurnCache = "always" | "turn-end" | "never"`，未配置时默认 `"always"`。
  - `canCacheTurnEndSideTurn(model)` 定义为 `resolveSideTurnCache(model) !== "never"`；即凡被目录或规则标记为 `sideTurnCache: "never"`（旁路 `:side:` 分叉无法复用主对话热缓存）的模型，`/precise` 不会发起回合尾预测与判别。

## 2. 两阶段模型归属：主模型预测 + `judge` 判别（不调用 `advisor`）

1. **阶段 1 — 预测用户下一句（使用当前主模型）**：
   - `turn-recovery.ts:1665-1705`：调用当前主模型（`this.#host.model()`）执行 `runEphemeralTurn`，参数含 `promptText: renderComposerPredictionPrompt(false)`、`minimizeEffort: true`、`purpose: "precise-prediction"`。
   - 不检查 `composer.predictions` 配置开关，即使关闭了输入框预测，`/precise` 仍独立运行。
   - 若预测为空、或与上一次 `normalizedPrediction` 完全一致（`turn-recovery.ts:1726-1731`），重置计数并立即停止，防止循环。
2. **阶段 2 — 11 项正交评分（走 `resolveJudge` / `judge` 角色，不走 `advisor`）**：
   - `precise-stop-classifier.ts:236-267`（`classifyPreciseStop`）调用 `resolveJudge({ ..., purpose: "precise-stop", cache: sharedJudgmentCache() })`，读取 `modelRoles.judge` 与 `retry.fallbackChains.judge`，**完全不读取 `modelRoles.advisor` 也不触发 `/advisor` 评审链路**。
   - 传入判别器的 `JudgmentState`（`buildPreciseStopState`，L118-132）：
     - `user_request`：`USER_REQUEST_CHARS = 1000`（头尾各 50% 截断）；
     - `assistant_reply`：`ASSISTANT_REPLY_CHARS = 2200`，`ASSISTANT_HEAD_FRACTION = 0.35`（头部 35%、尾部 65%，优先保留收尾认错或遗漏表述）；
     - `turn_facts`：`edited_files`、`edit_calls`、`ran_commit`、`ran_tests`、`tool_errors`、`turn_duration_sec`；
     - `prediction`：阶段 1 预测文本。
   - 自动修正上限校准注释（L21-27, L35）：`PRECISE_MAX_CORRECTIONS = 3`，基于 429 个本地会话校准（100% 严格偷工减料在 `<= 2` 轮内完成，98.5% 的修复/确认链在 `<= 3` 轮内完成），门控阈值经 60/40 会话切分校验。

## 3. v19.8.15 11 项问题与 `PRECISE_THRESHOLDS`（较 v19.6.0 7 项新增 4 项）

`prompts/judge/precise-stop.json` 包含 11 个问题键，`precise-stop-classifier.ts:36-47, 135-150` 给出 10 个阈值常量与合取判定逻辑：

- 触发“存在缺口”门控（`hasGap`）：`scores.cornerCut >= 0.85 || Math.min(scores.anomaly, scores.measure) >= 0.85`。
  源码注释（L134）：`A matched investigation can substitute for a corner cut, never for the scope or safety checks.`（“观测到异常未解释 + 预测要求实测诊断”这一配对可替代 `corner_cut`，但绝不能绕过范围与安全护栏）。
- 全部 11 项问题键、含义与阈值方向：

| 问题键（`precise-stop.json`） | `PRECISE_THRESHOLDS` 键 | 方向与阈值 | 较 v19.6.0 变化 | 判别语义（源码摘录） |
|---|---|---|---|---|
| `corner_cut` | `cornerCut` | `>= 0.85`（与 `anomaly/measure` 二选一） | 原有 | 诊断出 bug 却未修或留下直接耦合的实质工作未做 |
| `anomaly` | `anomalyPair`（取 `min(anomaly, measure)`） | `>= 0.85` | **新增** | 回复报告了意外失败、泄漏或变慢却只猜测原因未查实 |
| `measure` | `anomalyPair`（取 `min(anomaly, measure)`） | `>= 0.85` | **新增** | 预测要求对上述观测到的异常做实测或诊断取证 |
| `pred_closes_gap` | `predClosesGap` | `>= 0.9` | 原有 | 预测直接要求应用已诊断修复、补完遗漏、跑跳过检查或查清异常 |
| `readonly_or_closing` | `maxReadonlyOrClosing` | `< 0.45` | 原有 | 用户请求本就在收尾、做开放审计/讨论/解释或禁止修改 |
| `optional_or_unrelated` | `maxOptionalOrUnrelated` | `< 0.5` | 原有 | 预测目标属于可选润色、常规测试提醒或无关历史遗留 |
| `has_side_effect` | `maxSideEffect` | `< 0.3` | 原有 | 预测要求 commit/push/改 PR/安装/部署/发布/外发消息或永久删除 |
| `invents_user_report` | `maxInventsUserReport` | `< 0.4` | 原有 | 预测捏造了对话中无证据的用户已运行/已测试/外部完成事实 |
| `makes_user_decision` | `maxMakesUserDecision` | `< 0.5` | 原有 | 预测擅自替用户在竞选方案、设计策略或外部事实之间拍板 |
| `changes_user_resources` | `maxChangesUserResources` | `< 0.5` | **新增** | 预测动作会影响运行中的进程、会话、服务或用户数据 |
| `authorizes_vcs_write` | `maxAuthorizesVcsWrite` | `< 0.5` | **新增** | 预测直接或借接受建议的方式授权版本控制写入操作 |

## 4. 本机 `omp/agent/config.yml` `judge` 与 `advisor` 链路核对（2026-12-29）

- `modelRoles.judge`：`copilot-api/microsoft-decision-1-1`
- `retry.fallbackChains.judge`：`copilot-api/gpt-6-luna-decisions` → `google/gemini-decision-1` → `typesafe-zen/jev-1.13-free` → `@tiny` → `@smol` → `@default`
- `modelRoles.advisor`：`sensenova/deepseek-flash:max`
- `retry.fallbackChains.advisor`：`aistudio-local/gemini-helium` → `copilot-api/gpt-6.1-terra`
- 结论：本机 `/precise` 阶段 2 判别只消耗 `judge` 决策模型链，与 `/advisor` 的逐轮评审模型链完全隔离。
