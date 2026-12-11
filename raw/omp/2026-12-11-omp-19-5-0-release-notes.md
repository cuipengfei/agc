# OMP v19.5.0 发布说明摘录

> Source: https://github.com/can1357/oh-my-pi/releases/tag/v19.5.0
> Collected: 2026-12-11
> Published: 2026-12-11

以下为发布说明正文摘录（保留原始条目与数值；省略重复的 What's Changed 列表）。

## @oh-my-pi/pi-agent-core

### Added

- `Agent.continue()` now accepts `firstRequestEffort` to override the configured effort for the first inference request only. Subsequent tool rounds still use the configured effort.

### Fixed

- Improved Shake planning performance in long sessions by skipping older history that Shake cannot modify after compaction.
- Pending tool requirements retry without forcing a tool on models that do not support it, and report retries rather than forced turns if the requirement stays unmet (#22468).

## @oh-my-pi/pi-ai

### Breaking Changes

- Removed `StreamOptions.relocateDemotedReasoning`. When switching to Claude, reasoning from other providers is no longer added to tool results.

### Added

- Added `claudeCacheKeepaliveHeldUntil(sessionId, requestId)` to report when an active Anthropic prompt-cache keepalive expires for a request.
- Enable `StreamOptions.dumpRefusals` to save refused Anthropic requests and any reply streamed before the refusal to `~/.omp/logs/http-400-requests/`. The error includes the dump path. Refusal diagnostics include the request ID, stop details, and an event timeline without payloads, even for long streams. The dump itself can contain private request and reply content.

### Removed

- Anthropic subscription replies no longer continue automatically after a server pause or when an output or time limit is reached. The partial reply is returned instead.

## @oh-my-pi/pi-catalog

### Breaking Changes

- Replaced the boolean `prompt-cache-prewarm` compatibility axis and `isPromptCachePrewarmSupported` helper with the `prompt-cache-refresh` axis (`"prewarm"` or `"replay"`) and the `promptCacheRefresh` helper from `compat/prompt-cache-refresh`. Amazon Bedrock Converse declares `"replay"`.

## @oh-my-pi/pi-coding-agent

### Breaking Changes

- Use `@int:` (Integrations) in place of `@mcp:` and rename the theme symbol `mention.mcp` to `mention.integration`.

### Added

- Select Computer use or Browser via `@computer`, `@browser`, or `@int:` and send your prompt to enable it for the session.
- Recover from repeated reasoning-only refusals by trying configured fallbacks, then retrying once at a lower reasoning effort when available, without sharing tool output with another model. The next tool round uses the original effort.
- Use `/handoff --local` to save a reviewable brief for a fresh session in the same workspace, even if the provider refuses or is offline. The brief includes the task, tool outcomes, and paths referenced by tool calls, but excludes assistant reasoning and raw tool output.
- Opt in to Save Refused Requests under Settings → Providers → Privacy (`providers.anthropic.dumpRefusals`) to save refused Claude requests and partial replies to `~/.omp/logs/http-400-requests/`. Each report shows response events in order, with timing and token counts; raw payloads are kept in a separate private log.
- Enable `providers.webSearchProviderChoice` to let the model select a configured search engine for each `web_search` call. If the selected engine fails, the call reports the failure instead of falling back (#21775).
- Inspect the shared context given to newly spawned subagents by expanding it above their assignments.
- Follow running `/tan` tangents in live Tern cards without interrupting the main conversation. Cards show current activity, then the full report with duration, token usage, and cost. Click a card header to message the tangent directly; its reply appears in a separate card without waking the main agent.

### Changed

- Prompt-cache warming now uses only known low-cost refreshes: first-party Anthropic pre-warming and one-token Amazon Bedrock Converse requests. OpenRouter, gateways and proxies, Factory Droid, and Bedrock's Anthropic Messages routes let their caches expire instead. If an Anthropic endpoint rejects pre-warming, OMP stops refreshing rather than replaying the request.
- The `cache` indicator assumes a five-minute prompt-cache lifetime when the model declares none. For Claude subscriptions, `providers.anthropic.cacheKeepalive` is now on by default: while it keeps the cache warm, OMP skips its own refresh requests and does not compact on resume.
- Idle compaction (`compaction.idleEnabled`) is now on by default. After the prompt cache goes cold, sessions over 200K tokens compact before the next prompt using Spotlight, or shake if Spotlight is unavailable. Compaction labels identify the method and mark cold resumes with a snowflake or `[cold]` in ASCII. Disable idle compaction under Settings → Context → Idle Compaction.
- Removed the "Carry Foreign Reasoning to Claude" setting. Tool results no longer include notes from another model's reasoning, and archived reasoning is excluded from Claude's history and archive tools and from SDK profiler display snapshots. Saved transcripts and native reasoning replay are unchanged.
- The default edit mode is now `sloppy`. Start edits with `@@:open path`; pair `@@:find` with `@@:rep` for one match or `@@:repn` for all matches, or use `@@:before` and `@@:after` to insert text. Edit bodies use raw source text; escape literal header lines with a leading backslash.
- Imports from Claude Code, Codex, and Antigravity display recorded calls as native OMP tool cards, with details such as exit codes, line numbers, and diffs. Imported plans become session todos, and Claude Code `!` commands appear as bash executions with their recorded output.
- `omp mv` supports moves across filesystems and, with a compatible daemon, pauses and resumes live sessions at the new location without stopping their processes. Moves still work without daemon coordination.
- The judgment cache uses about one-third as much disk space and retains the newest 10,000 answers per question across judge models. Existing caches migrate automatically in the background.

### Fixed

- The browser side panel honors the installing OMP instance's `PI_CONFIG_DIR`, `PI_NATIVES_DIR`, and `XDG_*_HOME` paths even when the browser starts without your shell profile (#22524).
- The model picker reports "pricing unknown" rather than "free" for Cursor models without a known rate (#22528).
- Manual and automatic shakes preserve the visible chat history while reducing the context sent to the model.
- On Windows, headed managed Chromium (`headed: true`) opens a visible desktop window instead of a hidden one (#22459).

## @oh-my-pi/pi-tui

### Added

- Added `Host.presentNow()` to display pending changes immediately, before synchronous work can delay the next frame.
- Added `SurfaceTemplate.coverInline` to let a view temporarily replace Tern's inline transcript without discarding it.

### Fixed

- Fixed stray `$` or `$$` appearing in streamed Markdown after text that resembles the start of a math expression.

## @oh-my-pi/pi-utils

### Added

- Added `openSqliteReader` to open an existing SQLite database in query-only mode by default, even when its WAL sidecar files are missing on Apple platforms (#22434).

### Fixed

- Fixed plain prose containing adjacent words and no backslashes between `$` or `$$` delimiters being rendered as a run-together formula.

## What's Changed（节选）

- feat(web-search): opt-in per-request provider choice from the web chain by @Xytronix in #21775
- fix(browser): showed headed managed chromium window on windows by @roboomp in #22460
- fix(catalog): set Google AI Ultra image budgets and verified image tokenization by @will-bogusz in #22388
- feat(install): verify release signatures in the install scripts by @H4vC in #22419

**Full Changelog**: https://github.com/can1357/oh-my-pi/compare/v19.4.11...v19.5.0
