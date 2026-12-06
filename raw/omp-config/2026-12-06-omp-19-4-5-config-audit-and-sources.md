# OMP v19.4.5 配置项描述符与源码消费核查摘录

> Source: 本机 @oh-my-pi/pi-coding-agent 19.4.5、@oh-my-pi/pi-ai、@oh-my-pi/pi-catalog 源码直读与 omp-configs dump-settings.mjs 输出（2026-12-06）
> Collected: 2026-12-06
> Published: 2026-12-06

## 1. 运行时快照元信息

- version: `19.4.5`
- total settings: 688

## 2. v19.4.1–v19.4.5 相关配置项描述符（不含个人生效取值）

### `auth.encrypt`
- type: `boolean` | default: `None` | enumValues: `None`

### `codexResets.expirySalvage`
- type: `boolean` | default: `True` | enumValues: `None`
- description: Spend saved Codex resets that are about to expire, even when no chat window is exhausted (a full reset forfeits any remaining weekly headroom and restarts the window). Off: auto-redeem only restores an exhausted, blocked account, and expiring credits are left to lapse, including the 5-minute last chance.

### `compaction.summaryMaxTokens`
- type: `number` | default: `None` | enumValues: `None`

### `completion.notify`
- type: `enum` | default: `'on'` | enumValues: `['on', 'off']`
- description: Notify when the agent finishes a turn or a plan is ready for approval

### `display.toolActivity`
- type: `enum` | default: `'detailed'` | enumValues: `['detailed', 'concise', 'hidden']`
- description: How model-initiated tool calls show in the transcript (concise draws one status row per call; the tool-output toggle opens the full card)

### `eval.envPassthrough.names`
- type: `array` | default: `[]` | enumValues: `None`

### `eval.envPassthrough.prefixes`
- type: `array` | default: `[]` | enumValues: `None`

### `eval.workpool.freshAgents`
- type: `boolean` | default: `False` | enumValues: `None`
- description: Spawn a new subagent for every workpool item instead of reusing workers or batching queued items

### `find.timeoutMs`
- type: `number` | default: `20000` | enumValues: `None`
- description: Wall-clock budget for one find tool call, in milliseconds (1000 to 600000). Raise it for a slow or serial judge; on expiry find returns the hits verified so far

### `git.childRepoDiscovery`
- type: `boolean` | default: `True` | enumValues: `None`
- description: Outside a repository, scan direct child directories and adopt a single child checkout for the status line, git/PR lookup, and prompt context.

### `gitlab.enabled`
- type: `boolean` | default: `False` | enumValues: `None`
- description: Enable the gitlab tool (op-based dispatch for project, file, issue, merge request, discussion, search, checkout, push, and CI pipeline workflows)

### `hindsight.mentalModelMaxTokens`
- type: `number` | default: `None` | enumValues: `None`

### `images.noAutoResize`
- type: `boolean` | default: `False` | enumValues: `None`
- description: Stop resizing large images to 1568px max for model compatibility: attached and @file images keep their original size, which a provider may reject. Images from extension before_agent_start payloads and custom messages stay capped either way. Images that extension context hooks add are not resized, except WebP a model cannot decode, which is re-encoded at full size when on.

### `images.questionRouting`
- type: `enum` | default: `'auto'` | enumValues: `['auto', 'active']`
- description: Which model answers read's ?q= image questions. Auto tries the vision role, the default role and the active model, then any available vision model, possibly on another provider. Active only uses the active model and fails if it cannot read images.

### `input.confirmClear`
- type: `enum` | default: `'off'` | enumValues: `['off', 'double', 'confirm']`
- description: What Ctrl+C on a non-empty prompt does before clearing it: nothing (clear at once), require a second press within a moment, or ask for confirmation

### `input.confirmExit`
- type: `enum` | default: `'off'` | enumValues: `['off', 'double', 'confirm']`
- description: What Ctrl+D on an empty editor does before quitting: nothing (quit at once), require a second press within a moment, or ask for confirmation

### `input.confirmInterrupt`
- type: `boolean` | default: `False` | enumValues: `None`
- description: ⎋ on a running main-agent turn asks before stopping it; the stop control still stops at once

### `launch.ownerNotifications`
- type: `boolean` | default: `True` | enumValues: `None`

### `live.sleepPrevention`
- type: `enum` | default: `'off'` | enumValues: `['off', 'idle', 'display']`
- description: Keep the machine awake for the whole connected live call, including while listening and between turns; manual locking still works

### `lsp.localBinaries`
- type: `boolean` | default: `True` | enumValues: `None`
- description: Prefer language-server binaries from project directories (node_modules/.bin, .venv/bin, venv/bin, vendor/bundle/bin, bin, …) over PATH. Off: servers resolve from PATH only. Project settings cannot set this

### `lsp.projectConfig`
- type: `boolean` | default: `True` | enumValues: `None`
- description: Load language-server definitions from the project (lsp.json/.lsp.* in the working directory, lsp.* under .omp/, .claude/ and other project config dirs, project-scoped plugins). Off: only user-level config applies. Project settings cannot set this

### `lsp.workspaceDiagnostics`
- type: `boolean` | default: `True` | enumValues: `None`
- description: Let lsp diagnostics with file "*" run the project's checkers (cargo check, npx tsc --noEmit, go build, pyright), which execute project-controlled code and config. Project settings cannot set this

### `mcp.acpServers`
- type: `array` | default: `[]` | enumValues: `None`

### `mcp.allowedServers`
- type: `array` | default: `[]` | enumValues: `None`

### `prewalk.escalateTimeoutMs`
- type: `number` | default: `1000` | enumValues: `None`
- description: Milliseconds (default 1000) Auto Prewalk's Escalate mode waits for the judge before setup; a slower answer leaves the task on the active model. Raise it for a judge that routinely answers in more than a second.

### `providers.anthropic.cacheKeepalive`
- type: `boolean` | default: `False` | enumValues: `None`
- description: Keep a Claude subscription session's 1-hour prompt cache warm while you are active, renewing it every 30 seconds (Anthropic `cache-keepalive-2026-09-03` beta, when your account offers it). While renewed, the cache expires about 5 minutes after the last renewal instead of 1 hour after the last request.

### `providers.openaiExternalWebAccess`
- type: `boolean` | default: `True` | enumValues: `None`
- description: Let OpenAI API web search fetch live pages. Off, it searches only OpenAI's cached index; healthcare models search only their clinical index.

### `retry.fallbackChains`
- type: `record` | default: `{}` | enumValues: `None`
- description: JSON object mapping model roles, model selectors ("provider/model-id"), or provider wildcards ("provider/*") to ordered fallback selectors, e.g. {"default":["openai/gpt-4o-mini"],"google/*":["google-vertex/*"]}. Model-oriented keys apply whenever that model/provider is active, regardless of role; a "provider/*" entry keeps the failing model's id and swaps the provider. An id-prefixed wildcard ("openrouter/google/*") re-prefixes the failing model's bare id (google/gemini-x -> openrouter/google/gemini-x) and, used as a key, matches only that provider's ids under the prefix. A fallback entry may carry an explicit thinking suffix ("provider/model:low", ":high", ":max", ":off"); a bare entry inherits the failing turn's effort, and "provider/*" entries always inherit.

### `ssh.multiplexing`
- type: `boolean` | default: `True` | enumValues: `None`
- description: Share one OpenSSH ControlMaster connection per host for ssh:// reads, writes and probes. Disable to pass no ControlMaster/ControlPath/ControlPersist options, so ssh_config (or an ssh wrapper) applies unmodified and every call opens its own connection.

### `statusLine.separator`
- type: `enum` | default: `'powerline-thin'` | enumValues: `['powerline', 'powerline-thin', 'slash', 'pipe', 'block', 'none', 'ascii']`
- description: Style of separators between segments. Plain layouts (bottom bar, rule chip) draw the powerline styles as a dot

### `task.crossInstance`
- type: `boolean` | default: `True` | enumValues: `None`
- description: Let other omp instances on this machine read agent outputs and send messages that can wake agents

### `task.maxEffortByModel`
- type: `record` | default: `{}` | enumValues: `None`

### `task.peerMessaging`
- type: `boolean` | default: `True` | enumValues: `None`
- description: Let subagents message peers and the main agent. Off, subagents get no peer roster and can only report through their final result

### `thinkingProgressUpdates`
- type: `boolean` | default: `False` | enumValues: `None`
- description: Show the short progress notes a model writes between tool calls instead of thinking summaries (Claude Fable 5, Mythos 5.1+, Opus 5.5, Sonnet 5.5)

### `tier.devin`
- type: `enum` | default: `'none'` | enumValues: `['none', 'priority']`
- description: Processing tier for Devin requests. `priority` sends a model's fast lane (`-fast`, `-priority`, `-lightning` wire ids) where it has one; the same switch as `/fast` on a Devin model.

### `toolInterceptor.enabled`
- type: `boolean` | default: `False` | enumValues: `None`
- description: Block tool calls that match interceptor patterns or judge questions before prompting for approval

### `toolInterceptor.rules`
- type: `array` | default: `[6 built-in eval rules]` | enumValues: `None`

### `tools.approvalKeys`
- type: `enum` | default: `'default'` | enumValues: `['default', 'strict']`
- description: Keys that answer an approval prompt. 'Strict' ignores Enter and leaves the arrow keys to the editor, so a habitual Enter cannot approve, deny, or send a half-written draft; approve with a click or the approve key (Ctrl+Enter), deny with Esc.

### `tui.motion`
- type: `enum` | default: `'full'` | enumValues: `['full', 'reduced', 'none']`
- description: One switch over spinners, shimmer, decorative blink/fade, and the setup and startup splash. Streaming text is unaffected (see Max Frames Per Second). A spinner interval you set still wins

### `tui.screen`
- type: `enum` | default: `'inline'` | enumValues: `['inline', 'fullscreen']`
- description: Where the session draws in a plain terminal (Tern draws its own): inline keeps the transcript in terminal scrollback; fullscreen uses the alternate screen with the composer pinned to the bottom and the transcript scrolled in omp (PgUp/PgDn, Ctrl+Home/Ctrl+End, mouse wheel), written to the terminal on exit unless Fullscreen Exit Transcript is off. Drag to select text; double-click selects a word, triple-click a line. ⇧+drag (Option+drag in iTerm2) bypasses omp selection

### `tui.showLinkUrl`
- type: `boolean` | default: `True` | enumValues: `None`
- description: Show the target URL in parentheses after named markdown links; off only hides it where terminal hyperlinks make the label clickable

### `tui.titlePrefix`
- type: `string` | default: `''` | enumValues: `None`
- description: Text put before omp's terminal title (e.g. an emoji per profile, '🔵 π > project'); empty for none. An extension's own title is shown as is

### `tui.titleSpinner`
- type: `enum` | default: `'centered'` | enumValues: `['braille', 'centered', 'pulse', 'dots', 'line']`
- description: Glyph set for the working-state spinner in the terminal title — centered braille sweep, classic braille sweep, filling moon, single-dot cycle, or ASCII-safe line

### `usage.refreshInterval`
- type: `enum` | default: `'5m'` | enumValues: `['30s', '1m', '5m', 'off']`
- description: How often omp polls provider usage endpoints for the status-line quota and account ranking. Off: no background polls; usage comes from response headers, /usage and resets. An auth broker polls on its own schedule

### `wait.idleTimeout`
- type: `string` | default: `'ladder'` | enumValues: `None`
- description: How long `wait` blocks on the agent's own background jobs and services with nothing new before it returns a still-running snapshot. Ladder: 5s, then 4m for back-to-back waits. A duration: that one window every time. None: only a finished job or service, a message, steering, or an interrupt ends it. Waits for a reply keep the ladder

## 3. 关键源码消费摘录（19.4.5）

### `thinkingProgressUpdates`（pi-ai + pi-catalog）
- `pi-coding-agent/src/session/settings.ts:343` 注册 `thinkingProgressUpdates`（`boolean`，默认 `false`）。
- `pi-ai/src/stream.ts:1447-1454`：仅 `case "anthropic-messages":` 消费，映射为 `thinkingDisplay = options?.hideThinkingSummary ? "omitted" : options?.thinkingProgressUpdates ? "updates" : undefined`。
- `pi-ai/src/providers/anthropic.ts:3945`：`requestedDisplay === "updates" && !model.compat.supportsThinkingDisplayUpdates ? "summarized" : requestedDisplay`。
- `pi-catalog/src/compat/rules/classes/anthropic.kdl:346-399`：beta `thinking-display-updates-2026-08-18`，仅 `Fable 5.x`、`Mythos`、`Opus 5.5`、`Sonnet 5.5` 等标记 `supports-thinking-display-updates #true`。

### `display.toolActivity` 与快捷键（pi-coding-agent）
- `src/config/keybindings/app-keybindings.ts:140-147`：`"app.tools.expand"` 默认 `"ctrl+o"`（Expand tools）；`"app.tools.toggleVisibility"` 默认 `"ctrl+shift+o"`（Cycle tool activity: detailed, concise, hidden）。
- `src/modes/controllers/input-controller.ts:3770-3775`：`toggleToolOutputExpansion()` 在 `toolActivity === "hidden"` 时提示先用 `app.tools.toggleVisibility` 或 `/settings` 恢复显示再展开。

### `classes/openai.kdl` `web-search` 规则（pi-catalog）
- `pi-catalog/src/compat/rules/classes/openai.kdl:113-120`：`class "openai"` 下 `on-api "openai-responses"` 且 `revision ">=5"` 授予 `web-search "openai"`、`web-search-model "gpt-6-luna"`（healthcare 模型用各自 id）。

### 其他补充消费方（pi-coding-agent）
- `src/config/model-settings.ts:66-71`：`auth.encrypt`（`boolean`，默认 `undefined`，env `OMP_AUTH_ENCRYPT`）。
- `src/session/context-settings.ts:305-311`：`compaction.summaryMaxTokens`（`number`，默认 `undefined`，未设置时上限为 `min(0.8 × reserve, 16384)`）。
- `src/hindsight/settings.ts:286-320`：`hindsight.mentalModelMaxTokens`（`number`，默认 `undefined`，env `HINDSIGHT_MENTAL_MODEL_MAX_TOKENS`，允许 `256` 至 `8192` 的整数，仅创建时生效）。
- `src/tools/settings.ts:1410-1452`：`wait.idleTimeout`（`string`，默认 `"ladder"`，允许 `"ladder"`、`"none"` 或如 `"90s"`、`"30m"`、`"1h30m"` 的正时长）。
- `src/tools/settings.ts:945-952` 与 `src/launch/services.ts:74-137`：`launch.ownerNotifications`（`boolean`，默认 `true`；设为 `false` 时仅显式带 `notify` 正则的服务保留归属通知，其余状态与日志留于 `proc://`）。
- `src/task/settings.ts:682-706`：`task.maxEffortByModel`（`record`，默认 `{}`，仅配置文件生效，按 `provider/id` 最长匹配子串下调上限，不可高于 `task.maxEffort`）。
- `src/mcp/settings.ts:27,38`、`src/mcp/config.ts:34-174`、`src/modes/acp/acp-agent.ts:3412-3415`：`mcp.allowedServers`（默认 `[]`，`--only-mcp` 临时覆盖）与 `mcp.acpServers`（默认 `[]`，向 ACP 会话补充本机磁盘 MCP 服务器，仍受 `allowedServers` 约束）。
- `src/eval/settings.ts:97,104`、`src/eval/py/runtime.ts:134-194`：`eval.envPassthrough.names` 与 `eval.envPassthrough.prefixes`（默认 `[]`，提供商 API 密钥保持屏蔽）。
