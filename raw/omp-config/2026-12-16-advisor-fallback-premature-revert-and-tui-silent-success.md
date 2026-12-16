# OMP advisor 回退真实触发、提前回切与 TUI 静默成功（2026-12-16）

> Source: 本机 OMP 会话日志 `/home/cpf/.omp/logs/omp.2026-12-16.1010843.log`；advisor 会话轨迹 `/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-16T11-51-35-408Z_01a27eb1-8ef0-703f-8528-e8de971f451e/__advisor.default.jsonl`；本机 `cfg://retry`、`cfg://modelRoles` 与 `~/.omp/agent/config.yml`；本机 `@oh-my-pi/pi-coding-agent` 19.7.0 与 `@oh-my-pi/pi-ai` 源码；`can1357/oh-my-pi` 上游提交
> Collected: 2026-12-16
> Published: Unknown

## 用户问题（2026-12-16）

终端出现三条 Warning：

```
Warning: Fallback: sensenova/glm-5.3:max -> gemini-web-local/gemini-4-hydrogen
Advisor request failed: 429 rpm exhausted (type=quota_exceeded_error param=8)

Warning: Fallback: gemini-web-local/gemini-4-hydrogen:xhigh -> aistudio-local/gemini-4-hydrogen
Advisor request failed: OpenAI completions stream timed out while waiting for the first event

Warning: Fallback: sensenova/glm-5.3:max -> aistudio-local/gemini-4-hydrogen
Advisor request failed: 429 rpm exhausted (type=quota_exceeded_error param=8)
```

用户问题：发生了什么；有没有最终回退到链尾的 `copilot-api/gpt-6.1-terra`；为什么以前会提示 fallback 成功、这次只剩警告。

## 配置快照

`cfg://modelRoles`（节选）：

```
"advisor":"sensenova/glm-5.3:max"
```

`cfg://retry`（节选）：

```
fallbackOn: "any"
fallbackRevertPolicy: "cooldown-expiry"
maxRetries: 5
modelFallback: true
fallbackChains: {"advisor":["gemini-web-local/gemini-4-hydrogen","aistudio-local/gemini-4-hydrogen","copilot-api/gpt-6.1-terra"],...}
```

`~/.omp/agent/config.yml`：

```
58:  streamFirstEventTimeoutSeconds: 45
59:  streamIdleTimeoutSeconds: 120
289:  fallbackRevertPolicy: cooldown-expiry
```

## 会话时间线

主会话 JSONL 第 309 行：`2026-12-16T12:34:07.619Z`（本地 `20:34:07`）assistant 消息，`model=deepseek-v4.1-flash`，usage `input=488`、`output=4624`、`totalTokens=163064`。

`~/.omp/logs/omp.2026-12-16.1010843.log` 第 248–255 行：

```
20:33:26.773 advisor turn failed  err: Error: 429 rpm exhausted (type=quota_exceeded_error param=8)
20:34:57.429 advisor turn failed  err: Error: OpenAI completions stream timed out while waiting for the first event
20:34:57.487 Model request preparation outcome=sent inputMessages=4
20:35:13.554 advisor turn failed  err: Error: 429 rpm exhausted (type=quota_exceeded_error param=8)
20:35:13.682 Model request preparation outcome=sent inputMessages=4
```

`__advisor.default.jsonl` 第 115–121 行：

| 行 | 时间（UTC） | provider/model | stopReason | 备注 |
|---|---|---|---|---|
| 115 | 2026-12-16T12:33:26.773Z | `sensenova/glm-5.3` | `error` | `429 rpm exhausted (type=quota_exceeded_error param=8)` |
| 116 | 2026-12-16T12:34:57.428Z | `gemini-web-local/gemini-4-hydrogen` | `error` | `OpenAI completions stream timed out while waiting for the first event` |
| 120 | 2026-12-16T12:35:13.554Z | `sensenova/glm-5.3` | `error` | `429 rpm exhausted (type=quota_exceeded_error param=8)` |
| 121 | 2026-12-16T12:35:22.309Z | `aistudio-local/gemini-4-hydrogen` | `stop` | `input=172285`，`output=742`，`reasoningTokens=740`；仅输出换行，未调用 `advise` |

第 116 行到第 120 行之间：20:34:57.428 超时，20:34:57.487 准备下一次请求，20:35:13.554 再次 429；第 120 行到第 121 行成功耗时约 8.755 秒。第 115 行到第 116 行耗时约 90.655 秒。

## 当天全部会话 advisor 统计（快照 2026-12-16 21:01 +08:00）

清点 `~/.omp/agent/sessions/-code-inside-agc/2026-12-16*/__advisor*.jsonl` 中 `role=assistant` 的模型字段：

| provider/model | stop | toolUse | error | aborted |
|---|---:|---:|---:|---:|
| `sensenova/glm-5.3` | 60 | 13 | 48 | 1 |
| `gemini-web-local/gemini-4-hydrogen` | 2 | 0 | 19 | 1 |
| `aistudio-local/gemini-4-hydrogen` | 38 | 3 | 0 | 0 |
| `copilot-api/gpt-6.1-terra` | 0 | 0 | 0 | 0 |

## 限流分类与冷却时长实测

本机 `@oh-my-pi/pi-ai` 源码 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-ai/src/error/rate-limit.ts`：

```
17:const QUOTA_EXHAUSTED_BACKOFF_MS = 30 * 60 * 1000; // 30 min
18:const RATE_LIMIT_EXCEEDED_BACKOFF_MS = 30 * 1000; // 30s
139:const TPM_RPM_THROTTLE_PATTERN =
140: /\b(?:tpm|rpm)\b[^\n]{0,40}\b(?:exhaust\w*|exceed\w*|limit\w*|throttl\w*|reach\w*)\b|.../
```

`bun -e` 直接调用 `parseRateLimitReason` / `calculateRateLimitBackoffMs` 输出：

```
{"msg":"429 rpm exhausted (type=quota_exceeded_error param=8)","reason":"RATE_LIMIT_EXCEEDED","cooldownMs":30000}
{"msg":"OpenAI completions stream timed out while waiting for the first event","reason":"UNKNOWN","cooldownMs":300000}
```

即 429 冷却 30 秒，首事件超时按 UNKNOWN 冷却 5 分钟（300000 ms）。对应冷却毫秒数为 30000 与 300000。

`@oh-my-pi/pi-coding-agent` 19.7.0 `src/session/turn-recovery.ts`：

```
2408: noteRetryFallbackCooldown(currentSelector: string, retryAfterMs: number | undefined, errorMessage: string): void {
2409:   let cooldownMs = retryAfterMs;
2410:   if (!cooldownMs || cooldownMs <= 0) {
2411:     const reason = parseRateLimitReason(errorMessage);
2412:     cooldownMs = reason === "UNKNOWN" ? 5 * 60 * 1000 : calculateRateLimitBackoffMs(reason);
2413:   }
2414:   this.#host.modelRegistry.suppressSelector(currentSelector, Date.now() + cooldownMs);
2415: }
```

## 提前回切的源码路径

本机 `@oh-my-pi/pi-coding-agent` 19.7.0 `src/session/session-advisors.ts`：

- `#recoverAdvisorTurn` 切换候选模型后置位：第 2449 行 `advisor.retryFallbackPendingSuccess = true;`，第 2452 行发出 `retry_fallback_applied`。
- 成功后 `onTurnSuccess` 发出完成事件：第 1813–1818 行检查并清除 `retryFallbackPendingSuccess`，发出 `retry_fallback_succeeded`。（第 1816 行）
- 工具续轮钩子带保护（第 1668 行）：

```
if (!context.continuesTurn && !advisorRef.retryFallbackPendingSuccess) {
    await this.#maybeRestoreAdvisorRetryFallbackPrimary(advisorRef, signal);
}
```

- `#maintainAdvisorContext` 无保护地调用回切（第 2640 行）：

```
await this.#maybeRestoreAdvisorRetryFallbackPrimary(advisor, signal);
```

恢复函数定义在第 2233 行，维护钩子在第 2640 行调用它。

结合时间线：第一次 429 给 `sensenova/glm-5.3:max` 记 30 秒冷却；`gemini-web-local` 约 90.655 秒后超时；切到 `aistudio-local` 并置位 `retryFallbackPendingSuccess = true` 后，下一次请求准备前 `#maintainAdvisorContext` 调用回切函数；此时 `sensenova` 的 30 秒冷却已过期，模型被切回 `sensenova/glm-5.3`，于是 20:35:13 再出现一次 429，之后才发给 `aistudio-local`。

## TUI 不再显示 fallback 成功

本机 `@oh-my-pi/pi-coding-agent` 19.7.0 `src/modes/controllers/event-controller.ts`：

```
651: retry_fallback_applied: e => this.#handleRetryFallbackApplied(e),
652: retry_fallback_succeeded: async () => {},
```

上游 `can1357/oh-my-pi` 提交：

- `323a3bc29cf60906049c3b95c1c335b52d216dbc`，日期 `2026-03-29T15:50:36Z`，标题 `feat(core): add first-class retry fallback chains for model/provider failover (#541)`，新增 `case "retry_fallback_succeeded"` 与 `Fallback succeeded on ${event.model}`。
- `0756e349b2523be9bfdcfd85e71d44fbdfb5b13b`，日期 `2026-12-15T05:20:16Z`，标题 `refactor(coding-agent): dropped status messages echoing the screen`，把 `retry_fallback_succeeded` 改为空处理并删除 `#handleRetryFallbackSucceeded`。

结论：advisor 成功后仍发出 `retry_fallback_succeeded`，但 TUI 不再显示成功状态；advisor 审查通过时保持沉默、不弹卡片，屏幕上只剩切换警告。

## 未核对

- 配置 `streamFirstEventTimeoutSeconds: 45` 与观察到的超时耗时约 90.655 秒（两次 45 秒）之间如何换算，本次未核对源码，不写成结论。
- `cfg://…/save` 热更新、`aistudio-local` 设备验证状态不在本次核对范围。
