# OMP advisor fallback 链解析与 web 角色 effort 层级坑

> Sources: 本会话取证（本机 @oh-my-pi/pi-coding-agent 18.6.3 安装源码直读 + 探针复现）, 2026-10-07; 本机安装包 @oh-my-pi/pi-coding-agent 19.4.0 源码直读, 2026-12-01; 本机 cfg:// 读写、AGC `models.yml` 与 `pull.sh` 输出, 2026-12-15；本机 gemini-web2api-go 本地 IP slot 限流与 requests 表只读查询, 2026-12-15；本机 OMP 19.7.0 安装源码、2026-12-16 会话日志与 advisor 轨迹、上游提交记录, 2026-12-16
> Raw: [advisor-web-fallback-chain-root-cause](../../raw/omp-config/advisor-web-fallback-chain-root-cause.md); [OMP retry 预算与 fallback 链语义源码摘录](../../raw/omp-config/2026-12-01-omp-retry-budget-and-fallback-chain.md); [OMP advisor 回退链加入 gemini-4-hydrogen 的本机改动与取证记录](../../raw/omp-config/2026-12-15-advisor-fallback-chain-gemini-hydrogen.md); [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据（2026-12-15）](../../raw/ai-coding-agents/2026-12-15-gemini-web2api-rph-local-slot-429.md); [OMP advisor 回退真实触发、提前回切与 TUI 静默成功（2026-12-16）](../../raw/omp-config/2026-12-16-advisor-fallback-premature-revert-and-tui-silent-success.md)
> Updated: 2026-12-16

## Overview

18.4.5 起 OMP 给 `retry.fallbackChains` 加了 effort 层级（commit `5f012e314d`，修 #13789）。这个改动带来一个坑：advisor 角色没有自己的 fallback 链时，`resolveRetryFallbackChainKey` 的 step3 会按 effort 层级匹配到 web 角色键（同模型 :high），把 advisor 路由到 web 检索链。web 检索链的 provider 全是 `web-search` API，advisor 的 LLM 请求走 `mapOptionsForApi` 时全部报 `Unhandled API in mapOptionsForApi: web-search`，最终 `Advisor "default" unavailable for web/ollama`。

## 根因链

源码直读确认（18.6.3）：

1. `recoverAdvisorTurn` roleHint="advisor" 无链
2. `resolveRetryFallbackChainKey` step3 effort 层级命中 web 角色键（同模型 :high）
3. advisor 走 web 链，19 个 web-search provider 全部报 `Unhandled API in mapOptionsForApi: web-search`
4. 最终 `Advisor "default" unavailable for web/ollama`

探针复现输出：`resolved chain key for advisor: web`。

## effort 层级来源

commit `5f012e314d`（修 #13789），v18.4.5 起携带。安装版 18.6.3 = 本地 fork HEAD。

## 本地修法

- `modelRoles.web` 从 `c8787/gpt-6-luna:high` 改为 `web/firecrawl`
- `retry.fallbackChains.web` 显式链（删除与链头重复的 web/firecrawl 项）
- `retry.fallbackChains.advisor` 加 `c8787/gpt-5.6-luna`

有效链顺序探针验证：当前模型 = web/firecrawl 时，解析到 web 链，实际候选序列 `web/tavily → web/exa → c8787/gpt-6-luna → web/duckduckgo → …`。

## 上游 issue

- #13158：同机制，closed wontfix，维护者留话"复现就 reopen"
- #13789：5 天后加 effort 层级，使 #13158 原关闭理由失效
- #13187：同角色共享链为 by-design
- 无人报过 advisor+web 检索链形态

## 19.4.0 补充：web 链的消费路径

19.4.0 的 `web` 链由 `resolveRoleChain("web")` 从 `retry.fallbackChains.web` 构建候选，`executeSearch` 逐候选循环；429 的引擎按 `5 * 60 * 1000` 冷却。这条循环不读 `retry.enabled`、`retry.maxRetries`、`retry.baseDelayMs`、`retry.fallbackOn`、`retry.fallbackRevertPolicy`、`retry.rateLimitWalksChain`。本文的 18.6.3 advisor→web 链碰撞是链键解析问题，与 web 链自身的候选循环分开。

## 本机 advisor 链现状（2026-12-15）

`modelRoles.advisor` 当时为 `sensenova/glm-5.3:low`（2026-12-16 查询为 `sensenova/glm-5.3:max`）。`retry.fallbackChains.advisor` 经 `cfg://retry/fallbackChains/save` 由单项 `[copilot-api/gpt-6.1-terra]` 改为三项，按顺序：

1. `gemini-web-local/gemini-4-hydrogen`
2. `aistudio-local/gemini-4-hydrogen`
3. `copilot-api/gpt-6.1-terra`

两个 hydrogen 条目来自 `models.yml` 的 `gemini-web-local`（`http://127.0.0.1:8083/v1`，`openai-completions`）与 `aistudio-local`（`http://127.0.0.1:2048/v1beta`，`google-generative-ai`），都是本机服务；第三项走 copilot-api。`web`、`judge`、`tiny` 三条链改前改后相同。写入后 `./pull.sh` 把 `omp/agent/config.yml` 的两行新增同步进仓库，提交为 `05f5c553f5`。上文「本地修法」里的 `c8787/gpt-5.6-luna` 是当时的做法，不在当前链里。

2026-12-15 后续会话观察到链首项 gemini-web-local/gemini-4-hydrogen 返回本地 429 direct IP slot full: rph limit reached (configure proxies to scale)；当时 gemini-web2api-go 直连 slot 的 RPH 已到 80/80（最近 60 分钟 hydrogen 52 条 + neon 28 条 = 80），本地请求在发往 Google 前被拦，细节见 [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据](../gateway-maintenance/gemini-web2api-rate-limit-and-ip-slots.md)。

未核对与风险：

- 2026-12-16 已核对：首项 gemini-web-local 超时后，第二项 aistudio-local/gemini-4-hydrogen 成功接替；链尾 copilot-api/gpt-6.1-terra 未被使用，细节见下一节。
- `cfg://…/save` 经 `host.applied` 热更新（见 [OMP cfg:// 配置解析](cfg-url-resolution.md)），但 advisor 在失败时现读设置还是构造时缓存，本次没有核对。
- [Gemini 网页池反代项目对照与工具调用机制](../ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md) 记录过 `aistudio-local` 首次真实生成收到要求设备验证的 HTTP 错误；设备验证状态本次仍未单独核对；2026-12-16 的实际请求中第二档已成功返回，见下节。
- 链条目 `gemini-4-hydrogen` 没带思考档位后缀，实际推理强度本次没有查。

## 2026-12-16 真实回退：aistudio-local 接替与提前回切

2026-12-16 20:33–20:35 的一次真实触发（会话 `01a27eb1`）确认第二项可接替：

- 20:33:26 `sensenova/glm-5.3` 报 `429 rpm exhausted (type=quota_exceeded_error param=8)`；
- 切到 `gemini-web-local/gemini-4-hydrogen` 后，20:34:57 报 `OpenAI completions stream timed out while waiting for the first event`，耗时约 90.655 秒；
- 20:35:13 `sensenova/glm-5.3` 又报同一条 429，20:35:22 `aistudio-local/gemini-4-hydrogen` 以 `stop` 成功返回（`input=172285`、`output=742`、`reasoningTokens=740`），未调用 `advise`，所以没有走到链尾 `copilot-api/gpt-6.1-terra`。

提前回切的机制：

- 本机 `@oh-my-pi/pi-ai` 把 `rpm exhausted` 命中 `TPM_RPM_THROTTLE_PATTERN`，归类为 `RATE_LIMIT_EXCEEDED`，冷却 `30000` ms（30 秒）；首事件超时归类为 `UNKNOWN`，冷却 `300000` ms（5 分钟）。
- `session-advisors.ts` 切换候选后置 `retryFallbackPendingSuccess = true`（第 2449 行）；成功后在第 1816 行发出 `retry_fallback_succeeded`。
- 工具续轮钩子带保护：第 1668 行 `if (!context.continuesTurn && !advisorRef.retryFallbackPendingSuccess)`；但 `#maintainAdvisorContext` 在第 2640 行无条件调用 `#maybeRestoreAdvisorRetryFallbackPrimary`（定义在第 2233 行）。
- 等到 `gemini-web-local` 超时（约 90.655 秒）时，`sensenova` 的 30 秒冷却已过期；维护钩子因此在请求发出前把模型静默切回 `sensenova/glm-5.3`，导致多撞一次 429，之后才真正发给 `aistudio-local`。

当天全部会话 advisor 结果（快照 2026-12-16 21:01 +08:00）：

| provider/model | stop | toolUse | error | aborted |
|---|---:|---:|---:|---:|
| `sensenova/glm-5.3` | 60 | 13 | 48 | 1 |
| `gemini-web-local/gemini-4-hydrogen` | 2 | 0 | 19 | 1 |
| `aistudio-local/gemini-4-hydrogen` | 38 | 3 | 0 | 0 |
| `copilot-api/gpt-6.1-terra` | 0 | 0 | 0 | 0 |

## TUI 不再显示 fallback 成功

- 上游提交 `323a3bc29c`（PR #541）原本在 `retry_fallback_succeeded` 时显示 `Fallback succeeded on ${event.model}`。
- 2026-12-15 的提交 `0756e349b2`（`refactor(coding-agent): dropped status messages echoing the screen`）把 `event-controller.ts` 第 652 行的 `retry_fallback_succeeded` 改为 `async () => {}`，并删除 `#handleRetryFallbackSucceeded`。
- advisor 成功后仍发出 `retry_fallback_succeeded`（`session-advisors.ts` 第 1816 行），但 TUI 静默吞掉；advisor 审查通过时按默认沉默不弹卡片，屏幕上只剩切换警告。整条链失败或额度耗尽时才有可见警告。

## 证据边界

- 根因链、effort 层级来源、探针复现、本地修法、有效链顺序：源码直读 + 探针复现，已验证
- pull 方向异常（live 配置被剥掉多处 luna 条目）：来源无法确认，已补回
- 19.4.0 的 web 链消费路径：安装包源码直读，未做真实搜索请求
- 2026-12-15 的本机 advisor 链：cfg:// 回显、models.yml 与 pull.sh/gd 输出，已核对；回退行为已于 2026-12-16 核对，热更新与设备验证状态仍未核对
- 2026-12-16 真实回退时间线、冷却分类（30000 ms / 300000 ms）、当天计数与上游提交：日志、advisor 轨迹、cfg://、源码直读和 bun -e 实测，已核对。
- streamFirstEventTimeoutSeconds: 45 与观察到的约 90.655 秒超时之间的换算本次未核对。

## See Also

- [长驻 OMP 进程的模型注册表陈旧：Provider 改名后备用链失效](model-registry-staleness.md)
- [OMP retry 预算与 fallback 链语义](retry-budget-and-fallback-chain-semantics.md)
- [OMP cfg:// 配置解析：合并视图与 source 归属](cfg-url-resolution.md)
