# Stencil Spotlight：访问门槛、候补状态与定价边界

> Source: https://github.com/can1357/oh-my-pi/blob/main/packages/catalog/src/compat/rules/auth/stencil.kdl ；`@oh-my-pi/pi-coding-agent` 19.4.11 `src/spotlight/{access,client,session,settings}.ts`、`src/step-summary/step-summarizer.ts`；`https://cloud.stencil.so/` 与 `https://auth.stencil.so/` 响应头与页面标题；本机会话记录（`role: "bashExecution"`）与用户粘贴的 App access 页面；既有 wiki `omp/spotlight-relevance-scoring.md` 的 2026-11-16 取证
> Collected: 2026-12-10
> Published: Unknown

## 登录与账号身份

`rules/auth/stencil.kdl`：

```
auth "stencil" {
	name "Stencil (invite only)"
	env "STENCIL_API_KEY"
	login "oauth-code" { ... }
}
```

- 两个主机：API `https://api.stencil.so`（`STENCIL_BASE_URL`）与 OIDC 发行方 `https://auth.stencil.so`（`STENCIL_AUTH_URL`）。
- 公共 client id `omp`，回环回调 `127.0.0.1:54547/callback`，scope `openid profile email offline_access`，PKCE 强制。
- `omp login stencil` 在本机成功后输出 `Logged in to Stencil (invite only) as <EMAIL>`，凭据写入 `~/.omp/agent/agent.db`。登录成功本身不代表 Spotlight 已开通。

## 访问判定（19.4.11 源码）

`src/spotlight/access.ts:59-63` 的三态：

> - `unavailable`: {@link spotlightAllowed} forbids it, no Stencil credential exists (`STENCIL_API_KEY`, `authStorage`, or Tern), or Cloud refused the account (403 `waitlisted`/`forbidden`).
> - `granted`: permitted, and the account's verdict ({@link spotlightAccess}, shared through agent.db) grants it.
> - `unknown`: permitted and credentialed, but no verdict for the account stands.

`src/spotlight/client.ts`：

- `DENIED_BACKOFF_MS = 6 * 60 * 60_000`（6 小时）：`waitlisted`/`forbidden` 的拒绝结果按账号缓存 6 小时，期间同一账号不再请求。
- `GRANTED_TTL_MS = 6 * 60 * 60_000`：无过期时间的凭据（API key）一次 200 的放行有效期；登录 token 的有效期跟随 token。
- 403 的两种 code：`waitlisted`（候补）与 `forbidden`（无权限）。
- 拒绝结果写入 `agent.db` 的 `spotlight_access:` 前缀键，跨进程共享。

`src/spotlight/session.ts:77-80` 的拒绝提示：

> Spotlight ranking is off: {reason} Tool output is cut by the unranked fallback rules; omp asks again in a few hours, or as soon as you sign in to another Stencil account.

## 本机实测（2026-12-10）

用户在本机会话用 `!` 前缀执行：

```
printf "alpha\nbeta\ngamma\n" | omp spot --query "beta" --json
```

会话记录（`role: "bashExecution"`，`exitCode: 1`，`cancelled: false`，`truncated: false`）的 `output` 为：

```
Error: spotlight HTTP 403: This Stencil account does not have Stencil Cloud access yet.
```

该拒绝与 `client.ts` 的 403 分支一致；具体 code（`waitlisted` 或 `forbidden`）在错误文本中没有出现，本会话未从响应体读取。

## 控制台与候补状态

- `https://cloud.stencil.so/`：HTTP 200，`<title>Stencil Cloud</title>`，响应头含 `x-robots-tag: noindex, nofollow`，正文为 `Stencil Cloud requires JavaScript.`。
- `https://auth.stencil.so/`：HTTP 200，`<title>Account · Stencil</title>`，正文为 `Stencil Auth requires JavaScript.`。
- 用户在浏览器打开 Stencil 的 App access 页面后粘贴的正文：

```
Stencil
App access
Cloud
Your Stencil account is ready. Access to this app is managed separately.
On the waitlist
You joined 2026年10月15日 19:24. An administrator will grant access.
```

即：账号已创建，应用访问单独管理，当前处于候补，入队时间 2026-10-15 19:24，由管理员放行，没有自助开通入口。

## 定价边界

- 2026-11-16 的既有取证（`wiki/omp/spotlight-relevance-scoring.md`）与 2026-12-10 的公开检索均未找到 Spotlight 的公开单价：Stencil 官网与 Cloud 公开页面没有价目表，账号额度页需要登录后查看。
- 单次请求金额由响应头 `stencil-cost-usd` 动态返回，客户端不含价目表或公式；`src/spotlight/index.ts:258` 记账时用 `costUsd.toFixed(8)` 保留 8 位小数。
- `src/spotlight/types.ts:45` 注明 `thinking` 档位越高成本越高，未给费率。
- 未取得真实调用账单，所以「单次很便宜」属推断，不是实测。

## 与 `judge` 角色（Decisions / Jev）的接入位置差异

- `find` 文件名排名：两者共用同一入口。`src/tools/jfind/cascade.ts:98` 的 `ranker` 为 `"judge" | "spotlight"`；`src/spotlight/session.ts:220-224` 说明未开实验时用 judge，开启后 Spotlight 优先，失败回退 judge。
- 长工具输出裁剪：只有 Spotlight 参与。开启 `spotlight.experiment.enabled` 后接管 `read`/`bash`/`eval`/`grep` 等结果的裁剪；未开启时由本地 `read.summarize` 与 `shellMinimizer` 处理，judge 不参与。
- 上下文压缩：只有 Spotlight 参与。`session/session-maintenance.ts:1557-1565` 的 `compactSpotlight` 把历史块按相关性打分后交给 `/shake` 逐步裁剪到 `compaction.spotlightTargetTokens`；`compaction.idleMethodOrder` 里的 `spotlight` 项依赖它。
- 协议外层：Spotlight 用 `items[]` + `questions{probe}` 返回等长分数数组；Decisions 用带 `type` 的问题返回 predicate/choice/score；Jev 用带 `type`/`criteria` 的问题返回答案与概率。三者协议不互通。

## 缓存与重试

- 403 拒绝在 6 小时内不再请求；重新登录另一个 Stencil 账号会立即重新询问（`session.ts:79` 的提示）。
- 429/503 按 `Retry-After` 暂停，无可用值时 `BUSY_BACKOFF_MS = 60_000`。
- 请求失败、超时或缺凭据时，调用方使用不依赖分数的规则处理，工具调用继续执行；客户端不重试，单次预算由 `spotlight.timeoutMs` 控制（默认 5000 ms）。
