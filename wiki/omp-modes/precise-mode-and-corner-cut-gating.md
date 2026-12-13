# OMP `/precise` 模式与防偷工减料门控

> Sources: `@oh-my-pi/pi-coding-agent` v19.6.0 源码直读（`session/precise-stop-classifier.ts`、`prompts/judge/precise-stop.json`、`session/turn-recovery.ts`，2026-12-13）；`can1357/oh-my-pi` v19.6.0 Release Notes（2026-12-13）
> Raw: [OMP 19.6.0 配置增量、/precise 门控与 Shake 配对折叠源码取证](../../raw/omp-config/2026-12-13-omp-19-6-0-config-precise-and-shake-audit.md); [OMP v19.6.0 Release Notes 摘录](../../raw/omp/2026-12-13-omp-19-6-0-release-notes.md)
> Updated: 2026-12-13

## 这篇讲什么

说明 OMP `19.6.0` 新增的 `/precise` 交互模式如何在主代理结束一轮回复时检测偷工减料（cut corners）并自动续跑，列出 7 个正交判别阈值与截断参数，并与现有的 `unexpected stop detection` 划清边界。

## 作用域与互斥规则

- **模式互斥**：`/precise` 与 `/plan`、`/vibe`、`/goal` 互斥；`extensionHandlers.modeControl` 的控制清单已同步加入 `precise`。
- **仅主代理生效**：子代理（`agentKind === "sub"`）直接返回 `false`，不进入 `/precise` 门控。
- **最大自动修正次数**：`PRECISE_MAX_CORRECTIONS = 3`（基于 429 个本地会话校准），达到上限后结束本轮。

## 两阶段判定流程（预测 + 7 项正交判别）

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

## 与 `unexpected stop detection` 的区别

两者都挂在 `session/turn-recovery.ts`，但职责、开关、判别结构与重试上限完全独立：

| 维度 | `/precise` 模式 | `unexpected stop detection` |
|---|---|---|
| 源码位置 | `session/turn-recovery.ts:1516-1675`、`session/precise-stop-classifier.ts` | `session/turn-recovery.ts:1409-1497` |
| 启用方式 | 交互式切换 `/precise`（与 `/plan`、`/vibe`、`/goal` 互斥） | 配置项 `features.unexpectedStopDetection` |
| 判别方式 | 先用主模型预测用户下一句，再走 7 项正交阈值门控 | 通过 `classifyUnexpectedStop` 对 `{ message, request }` 做单布尔判定 |
| 重试上限 | `PRECISE_MAX_CORRECTIONS = 3` | 可见文本停顿最多重试 1 次（`this.#unexpectedStopRetryCount > 0` 返回 `false`） |
| 典型目标 | 拦截“形式上收尾了但漏做关键步骤”的偷工减料 | 拦截输出意外中断或未完成即停顿 |

## 延伸阅读

- [OMP 19.6.0 版本综述](../omp/release-19-6-0.md)
- [OMP 19.5.1 → 19.6.0 配置增量](../omp-config/release-config-changes-19-6-0.md)
- [SystemOne 路由、判别链路与 OMP 配置](../copilot-gateway/systemone-route-judge-chain-and-omp-config.md)
