# OMP `/precise` 模式与防偷工减料门控

> Sources: `@oh-my-pi/pi-coding-agent` v19.6.0 源码直读（`session/precise-stop-classifier.ts`、`prompts/judge/precise-stop.json`、`session/turn-recovery.ts`，2026-12-13）；`can1357/oh-my-pi` v19.6.0 Release Notes（2026-12-13）；`@oh-my-pi/pi-coding-agent` 与 `@oh-my-pi/pi-catalog` v19.8.15 源码直读与本仓 `omp/agent/config.yml` 核对（2026-12-29）
> Raw: [OMP 19.6.0 配置增量、/precise 门控与 Shake 配对折叠源码取证](../../raw/omp-config/2026-12-13-omp-19-6-0-config-precise-and-shake-audit.md); [OMP v19.6.0 Release Notes 摘录](../../raw/omp/2026-12-13-omp-19-6-0-release-notes.md); [OMP v19.8.15 `/precise` 11 项判别门控、`sideTurnCache` 门槛与 `judge` 链路取证](../../raw/omp-modes/2026-12-29-omp-19-8-15-precise-11-criteria-and-judge-chain.md)
> Updated: 2026-12-29

## 这篇讲什么

说明 OMP `19.6.0` 新增并在 `19.8.15` 扩展至 11 项判别的 `/precise` 交互模式如何在主代理结束一轮回复时检测偷工减料（cut corners）并自动续跑，明确两阶段模型归属（主模型预测 + `judge` 判别，不走 `advisor`）、`sideTurnCache` 前置门槛与本机 `judge` 回退链，并与 `unexpected stop detection` 划清边界。

## 作用域与互斥规则

- **模式互斥**：`/precise` 与 `/plan`、`/vibe`、`/goal` 互斥；`extensionHandlers.modeControl` 的控制清单已同步加入 `precise`。
- **仅主代理生效**：子代理（`agentKind === "sub"`）直接返回 `false`，不进入 `/precise` 门控。
- **最大自动修正次数**：`PRECISE_MAX_CORRECTIONS = 3`（基于 429 个本地会话校准），达到上限后结束本轮。

## 两阶段判定流程（预测 + 7 项正交判别）

> **Status: Outdated** (2026-12-29) — 下方 `v19.6.0` 7 项判别表已由 `v19.8.15` 扩展为 11 项（新增 `anomaly`/`measure` 异常取证配对及 `changes_user_resources`/`authorizes_vcs_write` 两道安全上限），并新增 `canCacheTurnEndSideTurn(model)` 前置门控；现行细节见下一节。

核心实现位于 `session/precise-stop-classifier.ts`、`prompts/judge/precise-stop.json` 与 `session/turn-recovery.ts:1516-1675`：

1. **生成“用户下一句预测”**：
   - 不检查 `composer.predictions` 配置开关，即使关闭了输入框预测，`/precise` 仍独立运行。
   - 使用当前主模型（`this.#host.model()`）发起 `runEphemeralTurn`，携带 `purpose: "precise-prediction"`、`renderComposerPredictionPrompt(false)`、`minimizeEffort: true` 与 `COMPOSER_PREDICTION_MAX_TOKENS`。
2. **输入截断**：
   - 送入判别模型前按字符截断：`USER_REQUEST_CHARS = 1000`、`ASSISTANT_REPLY_CHARS = 2200`。
   - 助手回复按 `ASSISTANT_HEAD_FRACTION = 0.35` 保留头部 35%、尾部 65%，优先保留收尾结论与遗漏点。
3. **7 项正交判别门控（`PRECISE_THRESHOLDS`）**：
   只有同时满足以下 7 个条件时才自动注入续跑：

| 判别项 | 方向 | 阈值 |
|---|---|---|
| `cornerCut` | 下限（需达到或高于） | `0.85` |
| `predClosesGap` | 下限（需达到或高于） | `0.9` |
| `maxReadonlyOrClosing` | 上限（不得超过） | `0.45` |
| `maxOptionalOrUnrelated` | 上限（不得超过） | `0.5` |
| `maxSideEffect` | 上限（不得超过） | `0.3` |
| `maxInventsUserReport` | 上限（不得超过） | `0.4` |
| `maxMakesUserDecision` | 上限（不得超过） | `0.5` |

4. **停止条件**：以下任一情况立即停止自动续跑——预测文本为空、出现重复的 `normalizedPrediction`、用户已排队新输入或触发中止、已达 3 次上限。

## v19.8.15 升级：11 项门控、`sideTurnCache` 前置与 `judge` 链路归属（2026-12-29）

核对 `@oh-my-pi/pi-coding-agent` 与 `@oh-my-pi/pi-catalog` `v19.8.15`（`turn-recovery.ts:1620-1755`、`precise-stop-classifier.ts:21-47,118-150,236-267`、`prompts/judge/precise-stop.json`、`compat/side-turn-cache.ts:4-42`），现行机制较 `v19.6.0` 有三处关键补全：

### 1. `sideTurnCache` 前置门槛

`#handlePreciseModeStop` 在发起预测前检查 `canCacheTurnEndSideTurn(model)`（`turn-recovery.ts:1638`），即 `resolveSideTurnCache(model) !== "never"`（未声明时默认 `"always"`）。凡被目录或规则标为 `sideTurnCache: "never"`（旁路 `:side:` 分叉吃不到主对话热缓存）的模型，`/precise` 会直接跳过，不额外发预测与判别请求。

### 2. 两阶段模型归属：主模型 + `judge`（绝不调用 `advisor`）

- **阶段 1（生成用户下一句预测）**：调用当前主模型（`this.#host.model()`）执行 `runEphemeralTurn`（`purpose: "precise-prediction"`、`minimizeEffort: true`），不读取 `composer.predictions` 开关。
- **阶段 2（11 项评分）**：`classifyPreciseStop` 调用 `resolveJudge({ ..., purpose: "precise-stop", cache: sharedJudgmentCache() })`，走 `modelRoles.judge` 与 `retry.fallbackChains.judge`，**与 `/advisor` 及 `modelRoles.advisor` 完全隔离**。
- **本机 `omp/agent/config.yml` 现行链路（2026-12-29）**：
  - `modelRoles.judge`：`copilot-api/microsoft-decision-1-1`；`retry.fallbackChains.judge`：`copilot-api/gpt-6-luna-decisions` → `google/gemini-decision-1` → `typesafe-zen/jev-1.13-free` → `@tiny` → `@smol` → `@default`。
  - `modelRoles.advisor`：`sensenova/deepseek-flash:max`；`retry.fallbackChains.advisor`：`aistudio-local/gemini-helium` → `copilot-api/gpt-6.1-terra`。

### 3. 11 项正交判别与新增 4 项规则

`PRECISE_MAX_CORRECTIONS = 3` 经 429 个本地会话校准（100% 严格偷工减料在 `<= 2` 轮完成，98.5% 修复/确认链在 `<= 3` 轮完成），阈值经 60/40 切分验证。在原有 7 项基础上，`v19.8.15` 新增 4 项问题键：

- **异常实测配对（`anomaly` + `measure`）**：当 `Math.min(scores.anomaly, scores.measure) >= 0.85`（即助手报告了未查实的异常/失败/泄漏/变慢且预测要求实测诊断）时，可替代 `cornerCut >= 0.85` 满足 `hasGap`；但仍必须全部通过范围与安全护栏。
- **两道新增安全上限**：`changes_user_resources`（影响运行中进程、会话、服务或用户数据，`maxChangesUserResources < 0.5`）与 `authorizes_vcs_write`（直接或借接受建议授权版本控制写入，`maxAuthorizesVcsWrite < 0.5`）。

| 新增问题键 | `PRECISE_THRESHOLDS` 键 | 方向与阈值 | 作用 |
|---|---|---|---|
| `anomaly` | `anomalyPair`（与 `measure` 取 `min`） | `>= 0.85` | 识别只猜原因未查实的异常报告 |
| `measure` | `anomalyPair`（与 `anomaly` 取 `min`） | `>= 0.85` | 确认预测要求实测或诊断取证 |
| `changes_user_resources` | `maxChangesUserResources` | `< 0.5` | 拦截改动运行中进程/会话/服务/用户数据的自动续跑 |
| `authorizes_vcs_write` | `maxAuthorizesVcsWrite` | `< 0.5` | 拦截代用户授权提交或推送等 VCS 写入 |

## 与 `unexpected stop detection` 的区别

两者都挂在 `session/turn-recovery.ts`，但职责、开关、判别结构与重试上限完全独立：

| 维度 | `/precise` 模式 | `unexpected stop detection` |
|---|---|---|
| 源码位置 | `session/turn-recovery.ts:1620-1755`（v19.8.15）、`session/precise-stop-classifier.ts` | `session/turn-recovery.ts:1409-1497` |
| 启用方式 | 交互式切换 `/precise`（与 `/plan`、`/vibe`、`/goal` 互斥） | 配置项 `features.unexpectedStopDetection` |
| 判别方式 | 先用主模型预测用户下一句，再走 `judge` 角色 11 项正交阈值门控（v19.6.0 为 7 项） | 通过 `classifyUnexpectedStop` 对 `{ message, request }` 做单布尔判定 |
| 重试上限 | `PRECISE_MAX_CORRECTIONS = 3` | 可见文本停顿最多重试 1 次（`this.#unexpectedStopRetryCount > 0` 返回 `false`） |
| 典型目标 | 拦截“形式上收尾了但漏做关键步骤”的偷工减料 | 拦截输出意外中断或未完成即停顿 |

## 延伸阅读

- [OMP 19.6.0 版本综述](../omp/release-19-6-0.md)
- [OMP 19.5.1 → 19.6.0 配置增量](../omp-config/release-config-changes-19-6-0.md)
- [SystemOne 路由、判别链路与 OMP 配置](../copilot-gateway/systemone-route-judge-chain-and-omp-config.md)
