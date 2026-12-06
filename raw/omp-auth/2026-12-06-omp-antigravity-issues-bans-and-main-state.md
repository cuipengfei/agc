# OMP 仓库 Antigravity 封号报告、近期 Issue/PR 与主分支状态（2026-12-06 快照）

> Source: https://github.com/can1357/oh-my-pi (GitHub API issues, pulls, contents, commits, 2026-12-06 检索与直读)
> Collected: 2026-12-06
> Published: 2026-03-19 至 2026-12-06

## 1. 主分支与最新版本目录状态

- latest_release: `v19.4.5` (`2026-12-05T20:09:08Z`)
- main_head: `8079c28c` (`2026-12-05T21:47:36Z`)
- `packages/ai/src/providers/antigravity-cli/` 文件清单：
  - `agent.md`
  - `binary.ts`
  - `conversation-store.ts`
  - `credentials.ts`
  - `host.ts`
  - `late-tool-result.md`
  - `mcp-bridge.ts`
  - `reconcile.ts`
  - `step-writer.ts`
  - `tool-result-image-reference.md`

## 2. 近期 Antigravity 相关 Issue 与 PR 快照

### Issue #21519: Is the current `antigravity-cli` provider compliant with the updated Antigravity ToS?
- state: open | created_at: `2026-12-03T06:00:40Z` | comments: 3
- `@patrickmanev` (`2026-12-03T07:26`): It's not, still uses agy's OAuth token as opposed to an interop layer between OMP and agy-cli running in headless mode.
- `@azais-corentin` (`2026-12-03T10:07`): There are no "official" news, but I believe an official integration similar to `https://github.com/earendil-works/pi/pull/12614` is being worked on. See `3c7c414` and `b883264`.
- `@SebastianRohner` (`2026-12-04T13:59`): PR exists, waiting on `https://github.com/can1357/oh-my-pi/pull/21383`

### Issue #21841: antigravity-cli: mid-turn completionProbe side requests replay full transcript and miss Google prompt cache (0-36% hit vs 95-97% parent)
- state: open | created_at: `2026-12-05T13:44:02Z` | comments: 1
- Summary: On `antigravity-cli`, subagent completion probes (`task.completionProbe`) always run mid-turn while the subagent's single `agy` turn is still active. Because the transport only records a forkable checkpoint at turn end and `assertCheckpoint` requires `executions > 0`, every probe falls back to `fresh` full-transcript replay (`<conversation-checkpoint>`), missing Google's prompt cache past `systemInstruction + tools` (0–36% cached vs 95–97% on the subagent's own adjacent requests).
- Environment: `omp 19.4.3` (`v19.4.4` unchanged), built-in `antigravity-cli`, `agy 1.5.24` (`acp --agent bridge`), Gemini 4 Neon (`low`).
- `@roboomp` (`2026-12-05T13:45`): Confirmed against `main`: the mechanism is as described. `planTurn` (`packages/ai/src/providers/antigravity-cli/reconcile.ts:46-80`) can only `restore` from an assistant message carrying an `antigravityCli` checkpoint. While the subagent's `agy` turn is still running, no such message exists, so the side turn falls through to `fresh` and replays everything inside `<conversation-checkpoint>` (`host.ts:309-324`). `readConversationCheckpoint` and `forkConversation` (`conversation-store.ts:20-100`) record and fork only nonempty turn-end high-water marks. `assertCheckpoint` (`:113-117`) rejects a store with no `executor_metadata` row. Labeled `proposal`, not `bug`.

### 其他近期开放与关闭条目（截至 2026-12-06 检索）
- Issue #21757 (open, updated `2026-12-04T15:12`): `antigravity-cli: idle agy acp subprocesses accumulate indefinitely in providerSessionState`
- Issue #21554 (closed, updated `2026-12-04T18:00`): `RPC login for antigravity-cli fails immediately after open_url (prompt.secret rejected)` — v19.4.4 修复
- Issue #21562 (open, updated `2026-12-04T06:47`): `antigravity-cli: omp login antigravity-cli still fails on macOS with agy 1.5.23`
- Issue #21352 (open, updated `2026-12-04T18:41`): `antigravity-cli: session/prompt waits with no timeout during agy >= 1.5.14 silent retries`
- PR #21940 (open, updated `2026-12-06T04:38`): `fix(ai): keep antigravity-cli conversations live across provider image-budget clamping`
- PR #21784 (open, updated `2026-12-05T13:18`): `fix(antigravity): recycle idle ACP subprocesses and evict stale session hosts`
- PR #21005 (open, updated `2026-12-05T13:47`): `feat(coding-agent): imported Antigravity CLI sessions with --from-agy and /resume @agy`
- PR #21383 (open, updated `2026-12-05T17:17`): `feat(ai): added Google AI Ultra plan sign-in with DPoP-bound OAuth credentials`
- PR #21239 (open, created `2026-12-01`): `feat(coding-agent,utils): delegate subagents to the official Antigravity CLI (agy)` (`agy -p --output-format stream-json --input-format stream-json`, `task.agySubagents` + `task.agyBinary`)

## 3. 封号与 ToS 违约报告（按创建日期排序）

### Issue #478: Got my Antigravity Account suspended :(
- author: `@mochadwi` | state: closed | created_at: `2026-03-19T09:00:01Z` | closed_at: `2026-03-20T22:42:47Z` | comments: 3
- Description: when login using pi.dev I use antigravity oauth, and after a day it got me suspended (`omp 13.12.8`, macOS).
- `@cosmiclasagnadev` (`2026-03-19`): +1 here -- seems like this isn't exclusive to pi users.
- `@segmentationf4u1t` (`2026-03-19`): We've all been banned, google doesnt like if you use 3rd party tools for their coding plan.
- `@can1357` (`2026-03-20`): `^ I stopped using it months ago :)`

### Issue #18341: Antigravity provider receives 403 PERMISSION_DENIED due to ToS violation
- author: `@RaySky-Rt` | state: closed | created_at: `2026-11-06T21:14:34Z` | closed_at: `2026-11-27T10:11:53Z` | comments: 17
- `@RaySky-Rt` (`2026-11-06`): Jio plan account used for about 2 weeks, only on omp and gemini webapp; receives `403 PERMISSION_DENIED` (`reason: TOS_VIOLATION`, `domain: cloudcode-pa.googleapis.com`).
- `@SuperUserA` (`2026-11-06`): Same issue on 1 of 3 Google accounts (1 original Antigravity Pro sub, 2 Jio accounts).
- `@roboomp` (`2026-11-27`): "We're retiring the Antigravity integrations rather than fixing them further. A properly supported replacement is on the way, so we're closing Antigravity-specific reports in the meantime. Keep an eye on the release notes."

### Issue #19222: [FYI] Antigravity account hit 403 PERMISSION_DENIED (TOS_VIOLATION) as of 2026-11-14
- author: `@Realtyxxx` | state: closed | created_at: `2026-11-14T04:33:15Z` | closed_at: `2026-11-27T10:12:08Z` | comments: 19
- Time of occurrence: `2026-11-14T04:27Z` (`403 PERMISSION_DENIED`, `TOS_VIOLATION`, `appeal_url: https://forms.gle/hGzM9MEUv2azZsrb9`).
- `@tmoasz` (`2026-11-15`): previously working subscription access, now `TOS_VIOLATION` after the 18.20.2 upgrade.
- `@jotafurtado` (`2026-11-20`): Update: the appeal form worked for me. It was approved and my account is back. One appeal per account, and repeat violations after reinstatement are permanent.
- `@blackchicken20` (`2026-11-20`): 也已解封，先提交了 Google 的申诉表；`@MintOcha` 同样报告解封。
- `@roboomp` (`2026-11-27`): 同上统一关闭声明。

### Issue #19343: antigravity-cli (ACP): consumer accounts suspended with 403 TOS_VIOLATION — fresh account banned on first request
- author: `@twotnguyen` | state: closed | created_at: `2026-11-15T14:04:40Z` | closed_at: `2026-11-27T10:12:22Z` | comments: 8
- Using `antigravity-cli` provider (managed `agy 1.5.9`, ACP route) on `omp 18.20.2`: one machine, 10 consumer accounts — 5 Working, 1 `429 RESOURCE_EXHAUSTED`, 4 `403 TOS_VIOLATION`. One account logged in after the first suspensions received 403 on its very first request.
- `@roboomp` (`2026-11-27`): 同上统一关闭声明。

### Issue #19526: [Account safety] Three accounts suspended in the same period after OMP-only use without a reverse proxy; improve antigravity-cli warnings and suspension handling
- author: `@a88883284` | state: closed | created_at: `2026-11-17T05:28:30Z` | closed_at: `2026-11-27T10:12:37Z` | comments: 2
- Three accounts suspended in the same period after OMP-only use without a reverse proxy, credential-sharing gateway, or third-party API relay.
- `@roboomp` (`2026-11-17`): Duplicate of `#19343`; (`2026-11-27`): 同上统一关闭声明。

### Issue #21048: antigravity-cli: agy's "disabled for violation of Terms of Service" notice is saved as a successful assistant reply
- author: `@Dave3991` | state: closed | created_at: `2026-11-29T20:58:35Z` | closed_at: `2026-12-02T11:13:17Z` | comments: 3
- `@jeffscottward` (`2026-12-02`, `omp 19.3.0`, Linux x64): With `OMP_DAEMON_DIR` pointing to an empty dir, `omp -p --model antigravity-cli/gemini-4-neon "reply OK"` still selects the blocked credential: 3 of 4 runs returned the ToS notice with exit 0. With the daemon: 3/3 OK.
- `@roboomp` (`2026-12-02`): Issue closed.
