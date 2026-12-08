# OMP v19.4.9 发布说明摘录

> Source: `https://github.com/can1357/oh-my-pi/releases/tag/v19.4.9`（via `info-tracker` `20261208T121059.296530Z.json`）
> Collected: 2026-12-08
> Published: 2026-12-08

## @oh-my-pi/pi-agent-core

### Fixed

- Fixed an issue where background job completions and other notifications could be lost if a queued follow-up failed to load just before the agent stopped (#22050).
- Fixed V2 remote compaction for GPT-6.2 Sol and Azure OpenAI so it reuses the prompt cache from normal conversation turns (#22097).

## @oh-my-pi/pi-ai

### Added

- Added `onProviderRetry` and `stallSignal` to `StreamOptions`. The callback reports the attempt, HTTP status, reason, and backoff before each provider retry; aborting the signal marks an in-flight request as stalled so it can be retried.

### Changed

- Tool-call errors for missing or unknown arguments now list the expected parameters and identify which are required (#21988).

### Fixed

- Switching to Claude no longer replays another model's reasoning as assistant text, preventing reasoning-extraction refusals. To preserve structured reasoning notes in the original turns' tool results, enable `StreamOptions.relocateDemotedReasoning`.
- Antigravity CLI now keeps the conversation active across batches of tool calls and `/shake` history elisions. If a history replay is too large, it reports an error instead of silently dropping the latest prompt (#22176, #22164).
- Fixed concurrent sessions signing out locally stored OAuth accounts when an auth broker is configured and another session has already used the refresh token.
- Fixed GLM-style tool calls merging a later argument into the previous one when the model omits the argument's opening tag (#22066).
- Fixed OpenRouter Gemini models losing surrounding text from tool results.
- Google, OpenAI, and Anthropic HTTP errors no longer include HTML error-page boilerplate. Google streams now retry transient Cloudflare 520-524 errors, connection resets, and Gemini malformed-response errors that occur before any output (#21799).
- Antigravity CLI models now receive full tool results even when the output exceeds the roughly 10 KB MCP limit, avoiding repeated reads caused by truncated previews (#22175).

## @oh-my-pi/browser-relay

### Fixed

- Fixed an "Another debugger is already attached" error when opening or controlling a Chrome tab while another omp session is using the same browser. Sessions can now share the tab.

## @oh-my-pi/pi-catalog

### Fixed

- Fixed Gemini models on OpenRouter losing text that accompanies structured tool results.
- Fixed Claude models on OpenRouter showing spurious "reasoning unavailable" messages or repeating reasoning across tool-call turns.
- Fixed Antigravity CLI plan usage showing $0 instead of the equivalent pay-as-you-go cost based on model API list prices.

## @oh-my-pi/pi-coding-agent

### Breaking Changes

- Removed the `encourageEdits` setting. The agent is now always instructed to use `edit` for individual file edits rather than Python scripts run through `bash`; `sed` and `perl` remain allowed.

### Added

- Paste images into ask form text fields, Other answers and option notes. Tern and the TUI show them as colored image chips you can move across or delete in one keystroke.
- `python` commands in the bash tool start in a few milliseconds: the shell hands each one to an interpreter it started in advance, with common standard modules already imported, and every command still runs in a process of its own; `PI_DISABLE_WARM_PYTHON=1` opts a command out.
- The Work Tape breaks a `bash` call or job down into the programs its run started, with each one's command, timing and exit, and names a call that ran several programs by them (`Bash rg · sed · python3`) instead of its raw script.
- Extensions can run their own work as background jobs with `ctx.startAsyncJob()`: the agent can `wait` on them, see them in the job list, cancel them, and receives their results like native background jobs (#20785).
- Extensions can show agents they run elsewhere as subagents with `ctx.startAgent()`: they appear in the roster, Agent Hub and subagent HUD, `wait` and `cancel` work on them, peer messages and operator chat (Agent Hub, tray, collab, RPC `steer_subagent`) reach the extension, RPC `cancel_subagent` kills them, an optional `onFollowUp` runs further turns when they are messaged after finishing (until the extension calls `close()`), and their transcripts are readable through `agent://`, `history://` and RPC (#20818).
- Automatic table charts now include calendar heatmaps for daily counts, scorecards for mixed-unit comparisons, treemaps for shares of a total, scatter plots for tradeoffs, and Sankey diagrams for flows between states.
- Choose which MCP servers a subagent and its descendants can access with `mcp:` in the agent definition or `task.agentMcp` in settings. Specify a list of server names or `none`; excluded servers' tools, instructions, and resources are hidden (#8599).
- Enable `relocateForeignReasoning` under Model → Thinking to preserve code blocks and technical notes from another model's reasoning in tool results when switching to Claude. It is off by default.
- `omp auth-gateway serve` accepts role selectors such as `@smol` in the request's `model` field. It picks the first served model from the role's `modelRoles` setting, then its `retry.fallbackChains` entry, then its built-in priority list.
- Added `task.pendingJobs` to choose what happens when a subagent finishes with background jobs still running: `handoff` (default) returns its result at once and passes its running bash jobs to the parent, naming them in the result; `block` keeps reminding the subagent to wait for or cancel its jobs before it may end a turn.
- Requests that show no progress for 20 seconds now display their status, including provider retry countdowns (`529 · retry 3/10 in 18s`). Expand the status for diagnostics or use `/debug request` to follow the latest request live. Tern also lets you inspect the raw stream, copy diagnostics, or abort and retry. Replies retain a note about retries or delays of a minute or more, and the usage line shows request timing and ID on hover. Use `/debug <tool>` to open a debug tool directly.
- Choose "Not a secret" to paste a flagged value as plain text, or press Esc to keep it protected for the session. Use `/secrets rm #<n>` to remove session-only protection and make the value visible to the model.

### Changed

- The `read` tool translates foreign range and `raw` arguments (`offset`/`limit`, `start_line`/`end_line`, `from`/`to`, `view_range`, `line_range`, `range`, `lines`, `raw`) into inline `path` selectors instead of silently ignoring them, rejecting only malformed or conflicting inputs.
- Subagents now return results immediately and hand off any running background `bash` jobs to the parent, listing those jobs in the result. Set `task.pendingJobs` to `block` to make subagents wait for or cancel their jobs before finishing; `handoff` is the default.
- Esc Esc, `/branch` (`/rewind`), `/tree`, and turn Edit and Retry now rewind within the current session, preserving the old path as a branch. They stop running work, offer a branch summary, reopen past `ask` forms, and provide Undo. Selecting a notice or tool call in `/tree` preserves the notice or recorded results.
- The `pragmatic` personality preset now leads with answers and recommendations, keeps post-action reports brief, and avoids emotional language (#21780).
- When the subagent you're viewing finishes, is parked, or is stopped, the view returns to its parent or to the main session if the parent is no longer active.
- Print mode (`-p`, `--mode json`) omits TUI color and LaTeX guidance and the personality section from the system prompt (#21969).
- Pressing F5 (Alt+R) during an active request now aborts it and triggers an automatic retry.
- Automatically named background jobs with single-word names now get a numeric suffix, such as `test-1`, so replies can mention them without turning ordinary words into job chips. Names such as `bun-test` are unchanged.
- `ask` forms now appear in the transcript as the model writes them, including questions, options, and SVG images in Tern and image-capable terminals.

### Fixed

- Browser number fields accept valid values with surrounding whitespace or a leading plus.
- Images now work with Refuseless models by being sent inline rather than as remote links.
- Pasting common code identifiers no longer triggers false secret warnings.
- SVG images in `ask` forms now render gradients, clip paths, and filters correctly.
- `/shake thinking` preserves reasoning held in the live Antigravity CLI conversation and no longer reports it as freed context (#22164).
- Rewinding or forking to a notice, such as a job or agent completion, no longer fails with an invalid entry ID.
- Agent and job mentions now open the correct view and stop appearing as clickable chips when their targets are gone.
- Interrupting a running `bash` command or `eval` cell moves it to the background instead of canceling it, even when interrupted early.
- `history://` queries omit agent reasoning unless a compatible model explicitly requests it, avoiding Claude refusals when reading a sibling agent's assignment.
- `wait` and `proc://` report when a subagent is retrying without passing temporary provider errors to the parent. Final failures still include the error.
- Switching agents in Tern now opens the selected chat at its latest message.
- Ranged reads without line numbers now return only the selected lines, so copying text for an edit no longer includes lines outside the range (#21987).
- Codex and OpenAI remote compaction now reuse the previous turn's prompt cache, including on GPT-6 after a mid-session thinking-level change.
- When XDG caching is enabled, file-tracking hooks and JavaScript eval package environments now use `$XDG_CACHE_HOME/omp/cache` instead of the agent configuration directory (#22145).
- Completed background `bash` and `eval` jobs now retain their final output and show file changes as edit and write cards, including after resuming and in the Agent Hub, copy, and rewind views.
- Web reads now accept compressed responses on the first request, avoiding a redundant fetch.
- With secrets configured, mid-turn replies written to `out://` once again stream as response text rather than appearing as write cards.
- `omp read proc://` now reconnects when an older daemon disconnects immediately after its welcome message (#22111).
- `omp gc --archive` no longer archives sessions in use by a running process, including sessions with active nested artifacts (#22121).
- ACP sessions now use the configured `plan` role model and thinking effort in plan mode, then restore the previous selection on exit (#22112).
- Exiting omp now reliably restores the terminal to its normal state (#21761).
- The `/tree` keyboard help wraps on narrow terminals so filter shortcuts stay visible (#22128).
- Print, RPC, ACP, and SDK sessions no longer make unnecessary model requests for background-job widgets or captions unless `async.widgets: true` is set (#22063).
- Python eval cells now support `asyncio.run(...)` without a running-event-loop error (#21967).
- The `workflowz` notice no longer recommends the `todo` tool when it isn't available (#21969).
- Fixed a composer crash when a pasted-text chip preview contains Indic conjuncts (#22037).
- Tool approval prompts now show the relevant pattern, query, path, or arguments (#22044).
- Typing in an open `/settings` menu filters its choices again (#22209).

## @oh-my-pi/pi-natives

- Fixed the commit helper so it runs Git hooks when `core.hooksPath` starts with `~/` (#22113).

## @oh-my-pi/pi-tui

- Added `Host.renew()` to replace the document in Tern's main view on the next frame and start at the end of the new document.
- Fixed an issue where exiting while terminal output was backed up could hang or leave synchronized output enabled (#21761).

## @oh-my-pi/pi-utils

- `TempDir.create()`/`createSync()` now create relative prefixes under the OS temp dir instead of the current working directory, and the `@` prefix marker is gone.
- Added an `onRetry` callback to `fetchWithRetry`.
- Added `getAgentCacheDir()` returning `$XDG_CACHE_HOME/omp/cache` when XDG caching is enabled (#22145).
- `fetchWithRetry` now retries connection resets and related socket errors even when the error message omits the error code (#21799).
- `parseHTML` now preserves the case of SVG element names such as `linearGradient` and `clipPath`.

## @oh-my-pi/pi-wire

- Track which programs shell calls and jobs run, in execution order (`omp.tape.cmd` rows within `omp.tape.span`, `AgentProgress.currentToolCommands`, `AgentProgress.recentTools[].commands`).
