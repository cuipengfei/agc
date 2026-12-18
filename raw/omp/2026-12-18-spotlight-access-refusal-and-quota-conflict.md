# omp 19.8.2 Spotlight 拒绝、额度冲突与端点覆盖取证

> Source: `https://github.com/can1357/oh-my-pi/releases/tag/v19.8.2`；`https://raw.githubusercontent.com/can1357/oh-my-pi/main/packages/coding-agent/src/spotlight/client.ts`；`https://raw.githubusercontent.com/can1357/oh-my-pi/main/packages/coding-agent/src/spotlight/scorer.ts`；`https://raw.githubusercontent.com/can1357/oh-my-pi/main/packages/coding-agent/src/spotlight/types.ts`；`https://omp.sh/docs/privacy`；`https://github.com/can1357/oh-my-pi/blob/main/docs/auth-broker-gateway.md`；`https://github.com/can1357/oh-my-pi/blob/main/docs/environment-variables.md`；`https://teapawt.org/can1357/status/2133770816252785114`；`https://teapawt.org/can1357/status/2133720405705683306`
> Collected: 2026-12-18
> Published: 2026-12-18

## 1. OMP v19.8.2 release notes 原文

v19.8.2 发布于 2026-12-18。相关条目：

- `@oh-my-pi/pi-ai` Added:
  - `Check Spotlight access through the auth gateway with GET /v1/spotlight without running a ranking.`
- `@oh-my-pi/pi-coding-agent` Fixed:
  - `Spotlight no longer sends dummy ranking requests to check access or warm up. If Stencil Cloud rejects a ranking request because your omp pass is missing, you're out of credit, or your plan is past due, Spotlight shows the reason once and pauses requests for a few hours.`

## 2. 客户端源码边界

`src/spotlight/client.ts`：

- `export const DENIED_BACKOFF_MS = 6 * 60 * 60_000;` 注释写明 `How long a refusal of the account (403 waitlisted/forbidden, or a 402) stands before it asks again.`
- `ACCESS_TIMEOUT_MS = 5_000`；`ACCESS_RETRY_MS = 60_000`；`GRANTED_TTL_MS = 6 * 60 * 60_000`。
- `spotlightAccess()` 的注释：200 为 `granted`，403 `waitlisted`/`forbidden` 或 402 后 403/402 为 `denied`（保持 `DENIED_BACKOFF_MS`），否则 `unknown`；裁决写入 `agent.db` 的 `spotlight_access:` 前缀键，跨进程共享。
- 无凭据抛 `SpotlightError` status 0 code `no_credential`；排名失败不重试，调用方在工具调用预算内回退。

`src/spotlight/types.ts` 与 `scorer.ts`：

- `Scorer.score()` 注释：`One score per item, in item order, or null when Spotlight did not answer within its budget (no credential, timeout, HTTP error): callers then fall back to a rule that needs no scores.`
- `RecordingScorer.score()` 捕 `SpotlightError` 后记录 failures 与 failureCauses，`return null`。
- `SCORE_FREE_SCORER = { scoreFree: true, score: async () => null }` 是对照组 scorer，不请求 Spotlight。
- judge/decision 模型不在 tool-output shaping 链路；旧文章与源码核查已确认长工具输出裁剪和上下文压缩只有 Spotlight 路径，judge 只参与 `find` 排名与独立 judge 调用。

## 3. Spotlight 默认关闭与 OMP privacy 文档

`https://omp.sh/docs/privacy` 的 opt-in 表：

- 功能名：`Stencil Spotlight (spotlight.experiment.enabled)`；destination `https://cloud.stencil.so/v1/spotlight`；Default `Off (false)`；说明：`Experimental tool-output shaping/ranking. Stays off unless you opt in; --no-spotlight or --offline also restricts it.`
- `--no-spotlight` / `models.noSpotlight` 与 `--offline` / `models.offline` 把辅助模型调用限制在当前 provider，但不会阻断 bash/eval/web_search/read URL/MCP。

## 4. STENCIL_CLOUD_URL 与 Spotlight 端点覆盖

`docs/environment-variables.md` Stencil Cloud (omp pass) 表：

- `STENCIL_API_KEY`: Stencil credential (a personal `sk-omp-…` key); wins over the `/login stencil` account for the `stencil` model provider, usage, web search, Spotlight and `omp stream`.
- `STENCIL_CLOUD_URL`: Stencil Cloud origin (default `https://cloud.stencil.so`; trailing slashes and a trailing `/v1` are dropped). Every Cloud route derives from it: `/v1/models`, inference, `/v1/usage`, `/v1/search`, `/v1/spotlight`, `/v1/systemone`.
- `STENCIL_SEARCH_URL`: Full URL of the web search endpoint; wins over `STENCIL_CLOUD_URL` (default `<STENCIL_CLOUD_URL>/v1/search`).
- `STENCIL_SPOTLIGHT_URL`: Full URL of the Spotlight ranking endpoint (`spotlight.url`); wins over `STENCIL_CLOUD_URL` (default `<STENCIL_CLOUD_URL>/v1/spotlight`).
- `STENCIL_AUTH_URL`: OIDC issuer of `/login stencil` (default `https://auth.stencil.so`).
- 优先级：单端点变量 > `STENCIL_CLOUD_URL` > 生产默认。

`docs/auth-broker-gateway.md`：

- `POST /v1/spotlight`（gateway 路由）描述：`Stencil Spotlight ranking, forwarded to Stencil Cloud's /v1/spotlight (under the gateway host's STENCIL_CLOUD_URL, default https://cloud.stencil.so) under the gateway's stencil credential; Cloud's status, error code, Retry-After and stencil-cost-usd come back unchanged.`
- 无凭据 OMP 可通过设置 `spotlight.url`（`STENCIL_SPOTLIGHT_URL`）为 `http://gateway:4000/v1/spotlight`、`STENCIL_API_KEY` 为 gateway token，经 gateway 做 Spotlight 排名。
- `omp checks Spotlight access with GET on the same URL. The gateway applies the same client scope and forwards the check to Cloud. A 204 No Content confirms access without running a ranking or recording inference usage. A custom ranking server can implement the same check; omp does not send dummy rankings if GET is unsupported.`
- gateways/docs 说明这是一种部署与凭证边界机制：把私有 Stencil Cloud 路由放到受控网关或其他部署后面，而不是让第三方改成提供公共协议。

## 5. X 线程中的额度说法冲突

来源：`https://teapawt.org/can1357/status/2133770816252785114` 与同一线程 `https://teapawt.org/can1357/status/2133720405705683306`。

- 用户 `@monsieurbarti` 问：`Will spotlight work even after we run out of tokens for our subscription?`
- Can Bölük（@can1357）回复：`yes!`
- 同一线程稍后 `@monsieurbarti` 追问：`Any idea why it says that when I'm clearly subscribed and using my account through oauth ?`

与 v19.8.2 release notes 的 `you're out of credit` 拒绝原因并列，构成未消解的冲突：一方声称订阅额度用完后仍可用，另一方文档写明 out of credit 会触发暂停。
