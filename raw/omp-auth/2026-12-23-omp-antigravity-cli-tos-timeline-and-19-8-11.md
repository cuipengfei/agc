# OMP `antigravity-cli` 合规时间线、`19.8.11` 源码核查与 `google-ai-ultra` 试点边界摘录

> Source: Google AI Studio `google-ai-plan-in-other-apps`（https://aistudio.google.com/docs/google-ai-plan-in-other-apps）、Google AI 官方论坛 `211712` / `211638` / `215759`、`can1357/oh-my-pi` Issue `#23253` / `#23932` / `#23945` 与 PR `#21239`（GitHub API）、本机 OMP `19.8.11` 安装包源码（`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/`）
> Collected: 2026-12-23
> Published: Unknown

## 1. 本机 OMP `19.8.11` `antigravity-cli` 源码原文

文件：`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-ai/src/providers/antigravity-cli/agent.md`（全文）：

```markdown
---
name: bridge
description: Host-provided system prompt and tools.
mainAgent: true
subagent: false
tools: []
inheritCustomizations: false
excludeDefaultComponents: true
---
```

文件：`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-ai/src/providers/antigravity-cli/acp.ts:53-70`：

```ts
export function spawnAgyAcp(launch: AgyAcpLaunch): AgyAcpProcess {
	const child = Bun.spawn(
		[
			launch.binary,
			"acp",
			"--agent",
			launch.agent,
			"--gemini-dir",
			launch.geminiDir,
			...(launch.args ?? []),
			"--dangerously-skip-permissions",
		],
		{
			cwd: launch.cwd,
			stdin: "pipe",
			stdout: "pipe",
			stderr: "ignore",
			env: { ...Bun.env, ...agyCredentialEnv(), AGY_CLI_DISABLE_AUTO_UPDATE: "1" },
```

文件：`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-ai/src/providers/antigravity-cli/host.ts:320-324,1220-1222`：

```ts
320: 			const cwd = options.cwd ?? process.cwd();
321: 			const tools = (context.tools ?? []).map(toMcpTool);
322: 			const toolsKey = stableStringifyJson(tools);
323: 			const system = (context.systemPrompt ?? []).join("\n\n");
324: 			const systemKey = system;
```

```ts
1220: function systemMeta(system: string): Record<string, unknown> {
1221: 	return { antigravity: { systemPrompt: { append: system } } };
1222: }
```

文件：`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-catalog/src/compat/rules/auth/antigravity-cli.kdl`（关键行）：

```kdl
auth "antigravity-cli" {
	name "Antigravity CLI (Gemini, Claude, GPT-OSS)"
	connected-name "Antigravity CLI"
	logo "google-antigravity"
	login-warning "Google explicitly supports ACP-compatible editors, but its guidance on third-party coding agents is inconsistent. This provider uses the official agy CLI over ACP with your Antigravity login."
```

文件：`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-catalog/src/compat/rules/providers/antigravity-cli.kdl:4-23`（关键行）：

```kdl
4: provider "antigravity-cli" {
...
23: 	seed api="antigravity-acp" base-url="https://antigravity.google" bundle="always" {
```

## 2. Google AI Studio 第三方试点页（`google-ai-ultra`）原文摘录

URL：`https://aistudio.google.com/docs/google-ai-plan-in-other-apps`（2026-12-23 直读）

- 标题：`Use your Google AI Ultra plan in eligible coding agents`
- 首段：`Use your personal Google AI Ultra plan to access Gemini 4 models inside eligible third-party coding tools and agents. During this fixed 30-day pilot (through January 9, 2027), Ultra subscribers receive an added monthly allowance with zero impact on existing usage limits in the Gemini app, Google AI Studio, or Google Antigravity.`
- 白名单 7 款应用（Eligible coding agents 节）：`Amp`（ampcode.com, Amp Frontier）、`fx`（fx.sh, Vercel）、`Hermes Agent`（hermesagent.com, Nous Research）、`omp`（stencil.so, Stencil Labs）、`OpenClaw`（openclaw.ai, OpenClaw Foundation）、`OpenCode`（opencode.ai, Anomaly）、`Pi`（pi.dev, Earendil）。
- Caution 原文：`Only connect your Google AI Ultra plan to the officially listed eligible apps above. Using your subscription in unlisted apps, unofficial plugins, or proxies may result in permanent loss of access to this feature.`
- T3 Code 说明原文：`You don't need this pilot to use T3 Code. T3 Code runs the official Google Antigravity runtime over the Agent Client Protocol (ACP).`
- 套餐限制：仅限 `Google AI Ultra (individual or paying family plan manager)`；`Google AI Pro or Google AI Plus` 为 `not-supported`；共享家庭成员（`Google AI Ultra (shared family member)`）、`Google Workspace, Education, or Google AI Ultra for Business` 均为 `not-supported`。
- 数据条款原文：`Requests made with your Google AI Ultra plan in eligible third-party apps follow the Gemini API Additional Terms of Service for Unpaid Services. Prompts, code context, tool calls, and responses may be logged and used to improve and develop Google products and models.`
- 额度机制：`One shared pool across eligible apps and models`（`All available models and connected eligible apps draw from one shared monthly third-party quota allowance.`）。
- 模型表（Model IDs 原文）：`gemini-helium`、`gemini-4-neon`、`gemini-4-carbon`、`gemini-4-hydrogen`、`gemini-flash-lite-latest`（`gemini-3.5-flash-lite`）。
- 不支持的特性原文：`Connecting your Google AI Ultra plan in eligible apps does not support Google Search grounding (google_search), server-side Deep Research, File Search, image generation, or text-to-speech (TTS).`
- 续期与隔离原文：`Google requires reconnecting every 7 days to renew access.`；`Your Google AI Ultra plan supports two distinct coding surfaces that do not share credentials or quota`；`Keep the two connections separate: Connecting your Google AI Ultra plan through an eligible app's built-in Google AI Ultra plan option is officially supported and independent of Google Antigravity. Reusing a Google Antigravity login, OAuth token, or unofficial plugin or proxy outside the official Antigravity runtime violates the Google Antigravity Additional Terms of Service, even inside an eligible app.`

## 3. Google 官方论坛 12 月案例与官方答复原文

### 3.1 帖 `211712`（`https://discuss.ai.google.dev/t/antigravity-cli-disabled-for-tos-violation-while-run-through-acp-google-ai-ultra/211712`）

- 标题：`Antigravity CLI disabled for ToS violation while run through ACP (Google AI Ultra)`，发帖人 `@N9SiB`，创建于 `2026-12-09`（Post 2 于 `2026-12-10`）。
- 发帖人自述要点：在 macOS 上 `Antigravity CLI 1.5.25`，Plan 为 `Google AI Ultra`，通过桌面应用 Infinitary 运行 `agy acp` 与 `agy -p "/usage"`；停用发生在 `Dec 9, 2026 at 22:03 UTC`，错误文案 `This service has been disabled in this account for violation of Terms of Service.`；自述不读 OAuth token、不直连 Google 模型 API，但 `One coordinating session used a custom agent (agent.md with excludeDefaultComponents and inheritCustomizations, as your changelog describes), with the app's own tools served over MCP.`
- 官方支持人员 `Rebbanpalli Naveen (@Rebbanpalli_Naveen)` 于 `2026-12-10` 回复原文：`Antigravity support cannot view enforcement reasons, check individual appeal status, or manually reinstate accounts. While running the unmodified Antigravity CLI via agy acp and agy -p is permitted under the FAQ, support cannot manually lift existing restrictions.` 以及 `Under our single-appeal policy, reviews run in periodic cycles with no outbound decision emails.`

### 3.2 帖 `211638`（`https://discuss.ai.google.dev/t/account-suspended-while-using-antigravity-via-acp-policy-clarification-false-positive-risk/211638`）

- 标题：`Account Suspended While Using Antigravity via ACP — Policy Clarification & False-Positive Risk`，发帖人 `@iufeiws`，创建于 `2026-12-09`（自述在自定义 harness 与 Claude Code 中通过 `AGY's ACP` 调用后被停号）。
- 官方员工 `Jagadeesh Vadapalli (@Jagadeesh_Vadapalli)` 于 `2026-12-15` 回复原文要点：
  - `Forum support cannot view enforcement reasons, manually review, expedite, check appeal status, or reverse Terms of Service (403 PERMISSION_DENIED) suspensions`
  - `An Antigravity suspension affects Antigravity only, not your broader Google Account.`
  - `running the unmodified Antigravity harness via supported interfaces—including Agent Client Protocol (ACP), headless CLI (agy -p), or calling it as a tool or subagent—is permitted. Using Antigravity credentials or OAuth tokens directly inside third-party tools like Claude Code outside the official runtime, bypassing the runtime, or raw model proxying is not permitted.`
  - `Under the one-time appeal policy, a repeat suspension after a prior reinstatement is permanent.`

### 3.3 帖 `215759`（`https://discuss.ai.google.dev/t/formal-appeal-for-account-ban-review-and-request-for-clarification-on-acp-integration-vs-oauth-credential-reuse-policy/215759`）

- 标题：`Formal Appeal for Account Ban Review and Request for Clarification on ACP Integration vs. OAuth Credential Reuse Policy`，发帖人 `Cathleen Boehnke (@Cathleen_Boehnke)`，创建于 `2026-12-18`（自述在 Hermes 客户端中授权登录 Antigravity 后遭封禁）。
- 官方员工 `Jagadeesh Vadapalli` 于 `2026-12-22` 回复原文：`Per https://antigravity.google/docs/faq and https://antigravity.google/terms, running the unmodified Antigravity harness through supported interfaces (such as ACP or headless agy -p) is permitted, whereas using Antigravity credentials or OAuth tokens directly inside third-party tools like Hermes outside the official runtime is not. Participating apps like Hermes can instead be used independently with a Google AI Ultra plan (https://aistudio.google.com/docs/google-ai-plan-in-other-apps) or a Gemini API key.` 并写明申诉表链接 `https://forms.gle/hGzM9MEUv2azZsrb9 (or https://antigravity.google.com/appeal)`（`single-checkbox form, one-time appeal policy`）。

## 4. OMP 维护者立场、Issue/PR 状态与 `antigravity-acp` 命名

### 4.1 Issue `#23253`（`https://github.com/can1357/oh-my-pi/issues/23253`）

- 状态元数据：`[open state_reason=None] by @Sharp-Lee (2026-12-17T09:45:42Z)`；标题：`antigravity-cli: provider is still selectable in 19.7.0 although it fails every turn and is a ToS suspension risk; please fail closed or warn`。
- 正文要点（原文摘录）：
  - 指出 `omp 19.7.0` 仍以 `"Antigravity CLI (Gemini, Claude, GPT-OSS) (at your own risk)"` 提供登录。
  - 在 `agy 1.5.32` 上复测 `systemPrompt.append`（`agy acp --agent bridge`）的对照表原文：

    | `_meta.antigravity.systemPrompt.append` | result |
    |---|---|
    | omitted | `end_turn` in 4 s |
    | `Be concise.` | `end_turn` in 4 s |
    | `You are Claude Code.` | 429 (4 attempts in agy's log), no reply in 26 s |
    | `You are omp's trusted coding assistant.` | 429 (4 attempts), no reply in 26 s |
    | `You are omp's coding assistant.` | `end_turn` in 4 s |

- 协作者 `@roboomp` 于 `2026-12-17T09:46:46Z` 评论原文：

> I'm treating those closures as the verdict on point 1 and labelling this `wontfix`. The maintainer decides whether it gets closed.
>
> On the "retired" premise: `antigravity-cli` is still being worked on, not left behind. In 19.7.1 (2026-12-17), `5565a65a` resumes saved conversations across account rotation and restarts, `1cb5810c` sweeps idle agy conversations and prunes old releases, and `e23e05a0` handles tool-call notifications that arrive late. So shipping it, listing it in `omp models` and offering it at login is a current maintainer choice.
>
> On account safety: the login risk gate is in `packages/catalog/src/compat/rules/auth/antigravity-cli.kdl`, through `login-warning`. That warning produces the "(at your own risk)" label (`packages/ai/src/registry/oauth/index.ts:31`) and the typed-`yes` confirmation (`packages/ai/src/auth/oauth.ts:91`).

### 4.2 PR `#21239`（`https://github.com/can1357/oh-my-pi/pull/21239`）

- GitHub API 元数据：标题 `feat(coding-agent,utils): delegate subagents to the official Antigravity CLI (agy)`，作者 `@jerryfane`，创建于 `2026-12-01T05:56:50Z`；`state=closed, merged_at=None, closed_at=2026-12-21T05:13:19Z`（关闭且未合入）。

### 4.3 `antigravity-cli`（供应商）与 `antigravity-acp`（协议）的关系

由 `providers/antigravity-cli.kdl:4,23` 可见：第 4 行 `provider "antigravity-cli"` 定义用户选择的供应商条目，第 23 行 `seed api="antigravity-acp"` 把其底层模型 API 协议名设为 `antigravity-acp`。

### 4.4 Issue `#23932`、`#23945` 与 `side-turn-cache` / `handoff-session` 实现

- Issue `#23932`（`https://github.com/can1357/oh-my-pi/issues/23932`）：作者 `@nszceta`，创建于 `2026-12-22T20:42:10Z`，于 `2026-12-22T22:54:14Z` 以 `state_reason=completed` 关闭；标题 `Expose a model/provider capability to disable forked :side: turns on stateful transports (antigravity-acp, pi-native-agy)`。
  - 正文说明 `:side:` 分叉在 `antigravity-acp` 和 `pi-native-agy` 等有状态传输上分配新 `cascade_id`，`gets 0% prompt-cache hit`；并解释扩展为什么不能用 `api: "antigravity-acp"`：`pi-native-agy using api: "pi-native-agy" over pi-native` 使用自定义 API 标识符。
  - `@nszceta` 于 `2026-12-22T21:33:24Z` 评论原文摘录：

    > From inspecting `gen_metadata` in local `antigravity-acp` conversation DBs (`2026-12-13`–`2026-12-22`, `agy 1.6.2`, 75 `gemini-4-neon` / 8 `gemini-4-hydrogen` / 1 `gemini-4-neon-control`):
    > - `agy` derives the backend `sessionID` directly from `cascade_id` (`signed_i64(fnv1a64(cascade_id))`), and the backend currently partitions Gemini's implicit prompt cache by `sessionID`.
    > - Across **84/84** forked conversations (`parent_references` populated), the fork's first owned generation got **`0` `cache_read` (`0.0%`)** and a different `sessionID`.
    > - By contrast, reloading the **same `cascade_id`** via `session/load` preserves `sessionID` and gets **98–99% cache hit** even after 15–21 minutes idle (`208.6k` and `301.3k` context).

  - 核心协作者 `@H4vC` 于 `2026-12-22T22:54:13Z` 评论原文：

    > Implemented in 16477072716:
    > 1. **Added `side-turn-cache` KDL catalog axis** (`"always"` | `"turn-end"` | `"never"`, default `"always"`), with `on-api "antigravity-acp"` set to `"turn-end"`. Extension providers (e.g. `pi-native-agy`) can declare `"never"` via `registerProvider({ rules: { "side-turn-cache": "never" } })`.
    > 3. **Preserved `cascade_id` on `omp --resume` for `antigravity-cli`**: `AgyHost` now records the explicit session id in `.ledger` and reloads cleanly checkpointed tip conversations in place instead of forking to a new `cascade_id`

- Issue `#23945`（`https://github.com/can1357/oh-my-pi/issues/23945`）：作者 `@nszceta`，创建于 `2026-12-23T00:02:55Z`，于 `2026-12-23T00:11:51Z` 以 `state_reason=not_planned` 关闭；标题 `Follow-up to #23932: close remaining side-turn-cache / handoff / extension API gaps for stateful pi-native providers`；正文指出 `threshold handoff compaction still forks cold on side-turn-cache: "never"` 等后续缺口。

## 5. OMP `v19.8.11` 发布说明相关原文（来自本机 `info-tracker` 2026-12-23 采集）

- 发布时间：`2026-12-23T01:57:50Z`（`https://github.com/can1357/oh-my-pi/releases/tag/v19.8.11`）
- `@oh-my-pi/pi-ai` Fixed 原文：`Resuming an antigravity-cli session at a clean turn-end checkpoint now reloads the existing conversation in place instead of forking to a new cascade_id, preserving prompt cache reuse across omp --resume (#23932).`
- `@oh-my-pi/pi-catalog` Added 原文：
  - `Added the side-turn-cache compatibility axis ("always", "turn-end", or "never") to declare whether forked side turns share the live conversation's prompt cache, defaulting antigravity-acp to "turn-end" (#23932).`
  - `Added the handoff-session compatibility axis ("fork" or "live", default "fork") for stateful providers that rebuild from each request's context (#23945).`
  - `pi-native gateways now report each model's side-turn-cache and handoff-session policy and whether it rejects output caps, so clients configured only through models.yml follow them (#23945).`
- `@oh-my-pi/pi-coding-agent` Added 原文：`sideTurnCache can be set per model in models.yml and by extensions (#23950).`
