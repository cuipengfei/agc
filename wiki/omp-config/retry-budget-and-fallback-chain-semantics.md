# OMP retry 预算与 fallback 链语义

> Sources: 本机安装包 `@oh-my-pi/pi-coding-agent` 19.4.0 源码直读, 2026-12-01; `can1357/oh-my-pi` 本地 checkout `docs/non-compaction-retry-policy.md`, 2026-12-01; 本机 `cfg://retry`、`cfg://modelRoles`、`cfg://retry/fallbackChains` 与 `~/.omp/agent/config.yml`, 2026-12-01; 本机 19.4.11 `src/config/model-resolver.ts`、`src/session/side-request.ts`、`src/step-summary/step-summarizer.ts` 直读, 2026-12-10; 本机 `cfg://retry/fallbackChains/save` 写入回显, 2026-12-15；本机 19.7.0 冷却分类实测与 2026-12-16 日志, 2026-12-16; 本机安装包 19.8.6 dist/cli.js 运行时摘录与 omp config get, 2026-12-21; 本机 OMP 19.8.15 源码直读、本仓 omp/agent/config.yml 与 can1357/oh-my-pi #23630, 2026-12-28
> Raw: [OMP retry 预算与 fallback 链语义源码摘录](../../raw/omp-config/2026-12-01-omp-retry-budget-and-fallback-chain.md); [OMP 19.4.9→19.4.11 配置增量、本机应用与基线丢失](../../raw/omp-config/2026-12-10-omp-19-4-9-to-19-4-11-config-delta-and-local-apply.md); [OMP advisor 回退链加入 gemini-4-hydrogen 的本机改动与取证记录](../../raw/omp-config/2026-12-15-advisor-fallback-chain-gemini-hydrogen.md); [OMP advisor 回退真实触发、提前回切与 TUI 静默成功（2026-12-16）](../../raw/omp-config/2026-12-16-advisor-fallback-premature-revert-and-tui-silent-success.md); [OMP 19.8.6 generate_image 回退链、retry.fallbackChains 与 MCP 请求头行为摘录](../../raw/omp-config/2026-12-21-omp-19-8-6-generate-image-fallback-and-mcp-headers.md); [OMP Magic Edit 增补四档实测（SenseNova / aws-quick-local）、回退链源码审计与上游 #23630 反馈](../../raw/omp-tools/2026-12-28-magic-edit-sensenova-aws-quick-and-fallback-audit.md)
> Updated: 2026-12-28

## Overview

OMP 的 `retry.maxRetries` 是主代理会话层的共享重试计数器。fallback 链在每次符合条件的失败时都会先查，不会等到重试次数用完；切换成功且此时预算已耗尽，计数器才重置为 1。`retry.fallbackChains` 同时被多个子系统读取，但只有主代理 TurnRecovery 读完整的 `retry.*`；web 搜索、judge、advisor 与 side request（tiny/widget）各有自己的候选循环或等待规划。

## 主代理 TurnRecovery 的预算

默认值：`retry.enabled` 为 `true`，`retry.maxRetries` 为 `10`，`retry.baseDelayMs` 为 `500`，`retry.maxDelayMs` 为 `5 * 60 * 1000`（`300000` ms），`retry.modelFallback` 为 `true`，`retry.fallbackOn` 为 `any`，`retry.rateLimitWalksChain` 为 `false`，`retry.fallbackRevertPolicy` 为 `cooldown-expiry`，`retry.waitForUsageReset` 为 `false`。

计数器在每次失败进入重试处理时先加 1；`maxRetries: N` 表示首次请求之后最多再发 N 次重试。耗尽条件是 `transportRetriesExhausted || counter > maxRetries || genericAbortStreak > 2`。`transportRetriesExhausted` 来自 provider 传输层已经用完自身重试预算的 `RetriesExhausted` 标记；此时同一模型不再重放，但 fallback 链仍会被查询。`GENERIC_ABORT_MAX_RETRIES` 是 `2`。

fallback 链的查询在预算判断之前，条件里没有 `retryBudgetExhausted`。因此链比预算长时，仍能继续走到下一个候选；每次在预算已经耗尽时切换成功，`#retryAttempt` 重置为 `1`，`#genericAbortStreak` 清零，新模型获得一份新预算。

两个特殊上限：已知 thinking 后 stream close 路由把 `maxRetries` 压到 `Math.min(maxRetries, 1)`；分类器拒答走独立的 refusal walk，每个模型每轮最多一次，用 `#refusalWalkTried` 防止链互相指向造成循环。

`maxRetries: 0` 仍会查链：链查询条件不含预算，切换在耗尽时重置为 `1`，所以链上每个模型仍各有一次请求。这个结论按源码推导。失败回合已经产生提交文本、图片或工具调用时，重放安全 veto 会阻止重试和 fallback；已证明未执行的工具调用、分类器拒答和 malformed function call 属于例外。

## fallback 的触发与链键

`modelFallback` 为 `false` 时不切换。`fallbackOn` 的取值：`any` 允许所有进入判断的错误；`usage-limit` 只让配额类错误走链；`except-usage-limit` 只让非配额类走链。

链键按精确模型选择器、provider 通配符、角色、`default` 的顺序解析；模型键优先于角色键；`default` 链必须非空才会被选中。`retry.rateLimitWalksChain` 默认 `false`：带签名 thinking 的限流回合会先在当前模型上把预算用完，再走链；设为 `true` 才立即走链。

## 预算总数

请求总数没有固定的 `1 + x` 或 `2x + 1` 上界。以下示例按源码推导，未做真实请求实测：

- `x = 3`、链为主模型 → 第一个 fallback：主模型 `1` 次，fallback `3` 次，总计 `4` 次。
- `x = 1`、链为主模型 → 第一个 fallback → 第二个 fallback：三个模型各 `1` 次，总计 `3` 次；第二个 fallback 的切换发生在计数器已经大于 `1` 的位置，因此计数器重置为 `1`。
- `x = 3`、链为主模型 → 第一个 fallback，切换发生在预算耗尽之后：主模型首次请求加 `3` 次重试，共 `4` 次；fallback 再 `3` 次，总计 `7` 次。
- `x = 0`、链为主模型 → 第一个 fallback → 第二个 fallback：三个模型各 `1` 次，总计 `3` 次；每次切换都在计数器大于 `0` 的位置重置为 `1`。

这些次数是会话层请求数；每个会话层请求内部还可能有 provider 自己的传输重试。

## 等待、上限与回切

退避是 `min(baseDelayMs × 2^(attempt-1), 8_000)`，再乘以 `1 - 0.25 × random`。provider 的 `retry-after` / `retry-after-ms` 和限流原因窗口可以覆盖它；模型切换的等待是 `0`。

`maxDelayMs` 是 fail-fast 上限：下一次等待超过它且没有凭据或模型切换时，直接报错；设为 `0` 关闭。`waitForUsageReset` 默认 `false`；为 `true` 时，只有 provider 给出权威重置时间的用量上限才允许等待超过该上限。

`fallbackRevertPolicy: cooldown-expiry` 在切换后抑制主模型；provider 没给 retry-after 且限流原因未知时默认 `5 * 60 * 1000`（5 分钟），已知限流原因按对应窗口（本机实测 429 rpm exhausted 归为 RATE_LIMIT_EXCEEDED 冷却 30000 ms，首事件超时归为 UNKNOWN 冷却 300000 ms）；冷却结束后尝试切回主模型。2026-12-16 advisor 场景中，30 秒冷却在 90.655 秒的 fallback 等待期间过期，下一轮维护钩子提前切回主模型并多撞一次 429，见 [advisor 链页](advisor-web-fallback-chain.md)。`never` 留在 fallback，直到手动切换。

## fallbackChains 的多个消费者

- 主代理 TurnRecovery：读取完整的 `retry.*`，包括 `fallbackOn`、`rateLimitWalksChain`、`fallbackRevertPolicy`、`waitForUsageReset`。
- web 搜索：`resolveRoleChain("web")` 从 `retry.fallbackChains.web` 构建候选列表，`executeSearch` 逐候选循环；429 的引擎冷却 `5 * 60 * 1000`。该文件不读 `cfgRetry`、`maxRetries`、`baseDelayMs`、`fallbackOn`、`fallbackRevertPolicy`、`rateLimitWalksChain`。
- judge：`resolveRoleChain("judge")` 取候选，`for (const [index, candidate] of candidates.entries())` 逐候选尝试，带拒绝冷却和单次尝试超时；不读上述 `retry.*` 键。
- advisor：`planAdvisorUsageLimitWait` 读取 `enabled`、`maxRetries`、`baseDelayMs`、`maxDelayMs`；`session-advisors.ts` 还读 `modelFallback` 和 `fallbackOn`；拒绝恢复走 host 的 `onTurnError` fallback 钩子。
- tiny（step summary）：`display.stepSummaries` 的摘要走 `completeSideRequest`，按 `resolveRoleChain("tiny")` 取候选。未配置 `retry.fallbackChains.tiny` 时用 `rolePriorityDefaults("tiny")`（`claude-haiku-5-5`、`gemini-3.8-flash`…`gpt-5.3-codex-spark`），不继承 `modelRoles.smol`；`ROLE_PRIORITY_ALIAS` 的 `tiny: "smol"` 只影响别名解析。整条链共用 step summary 的 15 秒 `AbortSignal.timeout`，超时中止后不切下一个候选，只有候选明确报错才继续。
- widget（job widget 与 caption）：`side-request.ts` 头注释写明这两类 side request 用 `widget` 角色，`tiny` 只服务 step summary。所有 side request 都由 `completeSideRequest` 固定传 `disableReasoning: true`；跳过被 `providers.maxInFlightRequests` 限流的 provider 只在调用方设 `avoidCappedProviders: true` 时生效（`side-request.ts:112-113`），step summary 设了它，job widget/caption 是否设置本次未核对。15 秒预算只来自 step summary 调用方。
- `generate_image`（OMP 19.8.6）：`retry.fallbackChains` 定义（`Fg`，偏移 `5439693`）与校验器 `x7n`（偏移 `9763356`）本身支持角色键、`"provider/model-id"` 模型级键和 `"provider/*"` 通配键，聊天/会话链路 `k7n`/`ZRa`/`eEa` 会读模型级键；但 `generate_image.execute`（偏移 `18111114`）不调用它们。未传 `--model` 时只走 `NUf(Gp("image", a, c), r.model, c)`，其中 `Gp`（偏移 `21584928`）只读 `Fg.get(t)["image"]`，`NUf`（偏移 `18108439`）按 `explicit` → 当前模型 `imageModel`/`hostedImage` → 非 `explicit` 排序并按 `provider/id` 去重；传 `--model` 时候选固定为 `[v]`，跳过整条兜底链。`catch` 仅在 `I instanceof Tn`（`ProviderHttpError`，含子类 `KQ`/`ImageApiError`）且未中止时继续尝试下一项；连接被拒等非 HTTP 错误会直接报错停止。
- Magic Edit（`edit.mode: magic`，OMP 19.8.14–19.8.15，非消费者反例）：`edit/magic.ts` 的 `resolveApplier`（第 367–389、521 行）只经 `resolveModelRoleValue` / `resolveRoleSelection(["smol"])` 解析单个模型，不调用 `resolveRoleChain`（`config/model-resolver.ts:1834`），因此不读取 `retry.fallbackChains`（包括 `smol` 键或模型级键）；`ModelRegistry.getAvailable()`（`config/model-registry.ts:5608`）也不剔除 429 冷却模型。请求阶段仅对单模型走 `retryTransientCompletion`（`pi-ai/src/oneshot-retry.ts:34-44, 200-235`：默认 3 次、退避起 500 ms、单次上限 30 秒，上游提示超过 30 秒直接放弃重试）与 120 秒总预算（`APPLY_TIMEOUT_MS = 120_000`），失败抛 `ToolError` 且原文件不变；上游支持回退链的需求追踪在 `can1357/oh-my-pi#23630`（截至 `v19.8.15` 未合入），详见 [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)。

## 本机快照（2026-12-01）

`~/.omp/agent/config.yml` 第 213-251 行：`enabled: true`、`maxRetries: 5`、`baseDelayMs: 500`、`maxDelayMs: 300000`、`modelFallback: true`、`usageAwareFallback: false`、`usageReservePct: 10`、`usageReservePolicy: confirm`、`fallbackRevertPolicy: cooldown-expiry`。`fallbackOn` 与 `rateLimitWalksChain`、`waitForUsageReset` 走默认：`any`、`false`、`false`。

`fallbackChains` 只有 `advisor`、`web`、`judge`，没有 `default`。主模型 `opencode-go/deepseek-v4.1-flash:max` 没有匹配的模型键或 `opencode-go/*` 通配键，因此当前没有 fallback 候选；`modelFallback: true` 对主模型没有可切换目标，只会对同一模型重试。

`maxRetries` 在 2026-12-01 从 `10` 改成 `5`；`cfg://retry/maxRetries` 已返回 `5`。AGC 仓库镜像 `omp/agent/config.yml` 第 215 行在 `./pull.sh` 前仍是 `10`。

2026-12-15 起 `fallbackChains.advisor` 为 `gemini-web-local/gemini-4-hydrogen`、`aistudio-local/gemini-4-hydrogen`、`copilot-api/gpt-6.1-terra` 三项（此前为单项），经 `cfg://retry/fallbackChains/save` 写入，细节与未核对项见 [advisor 链页](advisor-web-fallback-chain.md)。

2026-12-21 本机已启用 `generate_image.enabled: true`，`modelRoles.image` 设为 `aistudio-local/gemini-nano-banana-3`，`retry.fallbackChains.image` 设为 `["google/gemini-nano-banana-3"]`（AI Studio 反代优先、失败回退官方 `$10` 赠金通道），经 `omp config get` 复查确认；尚未模拟 HTTP 402/429 或停服实测自动切换。

## 证据边界

安装包 19.4.0 源码与本地 checkout 的 `docs/non-compaction-retry-policy.md` 是主证据；没有真实触发 provider 限流或故障。请求次数示例按源码推导；provider 传输重试是另一层。本机快照会随配置变化；2026-12-16 补 429 rpm 冷却 30000 ms、首事件超时冷却 300000 ms 的 bun -e 实测与 advisor 提前回切时间线，日志、源码直读和轨迹均已核对。

## See Also

- [OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训](release-config-changes-19-4-9-to-19-4-11.md) — `display.stepSummaries` 与 `task.pendingJobs` 的默认值
- [OMP 配置语义手册](config-semantics.md)
- [OMP advisor fallback 链解析与 web 角色 effort 层级坑](advisor-web-fallback-chain.md)
- [judge 角色链与 Jev latest 400](../omp/judge-role-chain-and-jev-latest-400.md)
- [judge 路由与 eval judge 实测](../omp/judgment-provider-and-eval-judge.md)
- [OMP per-call model 与许可机制](per-call-model-and-allowlist.md)
- [Nano Banana 3 与 noslop 提示词规则（minimaxir 实测笔记）](../ai-coding-agents/nano-banana-3-and-noslop-prompting.md)
- [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)
