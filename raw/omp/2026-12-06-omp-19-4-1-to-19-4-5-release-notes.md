# OMP v19.4.1–v19.4.5 发布说明摘录
> Source: https://github.com/can1357/oh-my-pi/releases (v19.4.1 至 v19.4.5，经 info-tracker 采集)
> Collected: 2026-12-06
> Published: 2026-12-01 至 2026-12-05

## v19.4.1

- published_at: 2026-12-01T18:40:58Z
- url: https://github.com/can1357/oh-my-pi/releases/tag/v19.4.1

## @oh-my-pi/pi-agent-core

### Fixed

- Fixed Codex remote compaction dropping earlier reasoning context for GPT-6.2 and missing the prompt cache. Compacted turns now keep both, the same as a normal turn ([#20995](https://github.com/can1357/oh-my-pi/issues/20995), [#21228](https://github.com/can1357/oh-my-pi/pull/21228) by [@alphastorm](https://github.com/alphastorm)).

## @oh-my-pi/pi-ai

### Added

- Thinking blocks in streamed replies now include a `duration` field giving the model's thinking time in milliseconds. Saved replies keep this value.

### Fixed

- The auth-gateway now passes structured `response_format` (`json_schema`/`json_object`) through to Chat Completions upstreams. If an upstream can't honor it, the gateway returns a 400 error instead of silently returning free text ([#20815](https://github.com/can1357/oh-my-pi/issues/20815)).
- `omp usage` now reports quota for the key that requests actually use. Before, it checked the stored login key even when a `models.yml` key or `--api-key` overrode it ([#16084](https://github.com/can1357/oh-my-pi/pull/16084)).
- When Claude retries after a `reasoning_extraction` refusal, it no longer resends `<think>…</think>` reasoning that another model put at the start of its reply. GPT sometimes does this on the Codex endpoint ([#21112](https://github.com/can1357/oh-my-pi/pull/21112) by [@Mannan-Goyal](https://github.com/Mannan-Goyal)).
- GPT-6.2 on `openai-codex` now keeps its earlier reasoning and prompt cache on side requests and on turns sent in full after a reconnect. Side requests include subagent completion probes, `/btw`, and composer predictions ([#20995](https://github.com/can1357/oh-my-pi/issues/20995), [#21228](https://github.com/can1357/oh-my-pi/pull/21228) by [@alphastorm](https://github.com/alphastorm)).
- Logging in again now clears a block on an account that its organization rejected (`oauth_not_allowed_for_organization`) or that hit an auth or account-policy error. A renewed account no longer has to wait out the seven-day block. If Anthropic still refuses the account, the next request blocks it again ([#21258](https://github.com/can1357/oh-my-pi/issues/21258)).

## @oh-my-pi/pi-catalog

### Breaking Changes

- Session headers are no longer inferred from the provider base URL. Morph (`api.morphllm.com`) now gets the generic `x-session-id` header with the conversation ID. Custom providers that point at `api.x.ai` send `x-grok-conv-id` only if they set `providerType: xai` or `compat.promptCacheSessionHeader`.

### Added

- `promptCacheSessionHeader` and `sessionHeader` (KDL `prompt-cache-session-header` and `session-header`) now accept any header name.

### Changed

- Gemini 4 Neon is now the default model for Google, Google Vertex and Google AI Ultra.

### Fixed

- Databricks Claude serving endpoints (`databricks-claude-*`) are now recognized as Claude models and use the same model settings as Claude on other hosts ([#21172](https://github.com/can1357/oh-my-pi/issues/21172)).
- Fixed Vercel AI Gateway model discovery returning no models when the configured base URL is empty or contains only whitespace. It now uses the default gateway URL in that case ([#21125](https://github.com/can1357/oh-my-pi/pull/21125) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Fixed Devin SWE-2.1 session cost estimates showing $0. They now use Devin's published price of $0.50 input and $2.50 output per million tokens through January 30, 2027, and its list price after that ([#21190](https://github.com/can1357/oh-my-pi/pull/21190) by [@will-bogusz](https://github.com/will-bogusz)).
- Removed Modular Cloud's retired `deepseek/deepseek-v4.1-flash` and `minimax/minimax-m3` models, which returned 404 errors when selected. DeepSeek V4.1 Flash is available as `deepseek/deepseek-v4.1-flash-1017` ([#21193](https://github.com/can1357/oh-my-pi/pull/21193) by [@tommyjtl](https://github.com/tommyjtl)).

## @oh-my-pi/pi-coding-agent

### Added

- With `task.crossInstance`, typing in a session gives the omp instances it messaged in the last 10 minutes a fresh 20-message budget, so human-in-the-loop exchanges between sessions are no longer refused. RPC-mode sessions (`--mode rpc`) now join cross-instance messaging, and RPC client prompts also refresh the budget ([#21241](https://github.com/can1357/oh-my-pi/issues/21241))
- Transcript blocks for aborted replies now flag the interruption, including Esc interrupts
- Signing in with `/login` or the setup wizard re-discovers the provider's models and selects a default model when none is set, so the status line no longer shows `no-model`
- Added `toolInterceptor.enabled` and `toolInterceptor.rules` to catch matching tool calls before approval, using regex patterns and/or `judge`-model questions, and redirect the agent with custom guidance ([#19642](https://github.com/can1357/oh-my-pi/pull/19642) by [@asuffield](https://github.com/asuffield))
- Added `hindsight.mentalModelMaxTokens` (env `HINDSIGHT_MENTAL_MODEL_MAX_TOKENS`). The built-in seed budgets went up to 4096 tokens, so mental model refreshes no longer get cut off ([#6300](https://github.com/can1357/oh-my-pi/issues/6300))
- Added the `ssh.multiplexing` setting (env `PI_SSH_MULTIPLEXING`); turning it off uses ssh_config as written, without ControlMaster options ([#17532](https://github.com/can1357/oh-my-pi/issues/17532))
- Status line: the `full` and `nerd` presets now include the `usage` segment, `showResetCredits: false` hides the saved-reset badge, and the model segment gains `showProvider`, `display` and `maxLength` options ([#9929](https://github.com/can1357/oh-my-pi/issues/9929), [#12915](https://github.com/can1357/oh-my-pi/issues/12915), [#20559](https://github.com/can1357/oh-my-pi/pull/20559) by [@Xytronix](https://github.com/Xytronix))
- GitHub tool: added `pr_update` to edit a PR's title, body, base, reviewers, assignees, labels, draft status and open/closed state. `file_read` lists directories and reads line ranges, `search_code` shows the matched line, and `pr_create` suggests the `owner:branch` form for fork branches ([#20968](https://github.com/can1357/oh-my-pi/pull/20968) by [@asuffield](https://github.com/asuffield))
- Added an opt-in `gitlab` tool (`gitlab.enabled`) for projects, files, issues, merge requests, discussions, search and CI pipelines/logs. `mr://` URLs now also support MR listings and cached overviews ([#20396](https://github.com/can1357/oh-my-pi/pull/20396) by [@asuffield](https://github.com/asuffield))
- The shell's `rg` rejects grep-style `-rn`/`-nr` with an error explaining that `-r` means `--replace`
- `edit` accepts `*** Insert Before Block:` and `*** Insert After Block:`
- Bash cards show whether a call read files, wrote them or ran an outside program, and show a diff or the new content for each changed file
- Added the `models.yml` options `compat.promptCacheSessionHeader`/`compat.sessionHeader` to set the session id header, and `compat.neutralizeDeepseekSpecialTokens`. `omp models --json` now reports compat overrides, with `extraBody` values redacted ([#20832](https://github.com/can1357/oh-my-pi/pull/20832) by [@dany-on-demand](https://github.com/dany-on-demand), [#17092](https://github.com/can1357/oh-my-pi/issues/17092))
- Added `--preset <name>` to start a session on a saved model preset ([#20306](https://github.com/can1357/oh-my-pi/pull/20306) by [@nick-maderight](https://github.com/nick-maderight))
- Credentials in `agent.db` can be encrypted with a master key stored in the OS credential vault. Fresh installs encrypt automatically when the vault can be used without a prompt. `auth.encrypt` (or `OMP_AUTH_ENCRYPT`) forces encryption on or off, and `omp auth key` prints or installs the key
- Added OSC 7577 Program Resume Protocol reporting, so supporting terminals can restore omp sessions after a crash or restart
- Added `display.toolActivity` (`detailed`, `concise`, `hidden`), which replaces `display.hideToolActivity` and migrates its saved values. `Ctrl+Shift+O` cycles through the modes ([#2785](https://github.com/can1357/oh-my-pi/issues/2785))
- Added the settings `wait.idleTimeout`, `compaction.summaryMaxTokens`, `find.timeoutMs`, `images.questionRouting: active`, `codexResets.expirySalvage` and `git.childRepoDiscovery` ([#18485](https://github.com/can1357/oh-my-pi/issues/18485), [#20029](https://github.com/can1357/oh-my-pi/issues/20029), [#18688](https://github.com/can1357/oh-my-pi/issues/18688), [#18335](https://github.com/can1357/oh-my-pi/issues/18335), [#18308](https://github.com/can1357/oh-my-pi/issues/18308), [#18232](https://github.com/can1357/oh-my-pi/issues/18232))
- Added `tui.showLinkUrl` to hide the URL shown after clickable named Markdown links ([#13162](https://github.com/can1357/oh-my-pi/pull/13162) by [@pavel-kalmykov](https://github.com/pavel-kalmykov))
- Speech: dictation supports xAI speech-to-text models and the local `local/parakeet-tdt-0.6b-v2` model. `models.yml` speech models accept `voice` and `speechFormats`, and `speech.cloud` speaks output through cloud speech models. Codex's 17 new live voices are available in `live.voice` ([#19184](https://github.com/can1357/oh-my-pi/pull/19184) by [@Xytronix](https://github.com/Xytronix), [#19183](https://github.com/can1357/oh-my-pi/pull/19183) by [@Xytronix](https://github.com/Xytronix))
- `/fast` now switches Devin models to their fast lanes, replacing the separate Devin Fast entries; set `tier.devin: priority` to start every session in fast mode
- The glob tool header shows the globs being searched, with syntax highlighting ([#20616](https://github.com/can1357/oh-my-pi/pull/20616) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Ask forms highlight `<mark>` text in the terminal and in Tern ([#19559](https://github.com/can1357/oh-my-pi/pull/19559) by [@pavel-kalmykov](https://github.com/pavel-kalmykov))
- Added a centered `tui.titleSpinner` style and made it the default; `braille` restores the old spinner ([#20729](https://github.com/can1357/oh-my-pi/issues/20729))
- `omp gc` now includes `tool_approvals` in session statistics and purges ([#20294](https://github.com/can1357/oh-my-pi/pull/20294) by [@asuffield](https://github.com/asuffield))
- Learned skills record where they came from; review them with `/skills learned` and remove one with `/skills forget <name>`. A notice appears when auto-learn creates a skill ([#2189](https://github.com/can1357/oh-my-pi/issues/2189), [#20440](https://github.com/can1357/oh-my-pi/pull/20440) by [@BadAd84](https://github.com/BadAd84))
- Esc hides slash-command output previewed above the editor while the agent streams, without interrupting the turn ([#17954](https://github.com/can1357/oh-my-pi/issues/17954))
- The install scripts can uninstall omp (`--uninstall`/`-Uninstall`); add `--purge` to also remove `~/.omp` ([#3351](https://github.com/can1357/oh-my-pi/issues/3351))
- Added an opt-in `tui.screen: fullscreen` mode with scrollback, search (`Alt+/`), jumping between prompts, and mouse selection and copy ([#2040](https://github.com/can1357/oh-my-pi/issues/2040), [#2103](https://github.com/can1357/oh-my-pi/pull/2103) by [@shoucandanghehe](https://github.com/shoucandanghehe), [#20766](https://github.com/can1357/oh-my-pi/pull/20766) by [@camjac251](https://github.com/camjac251))
- RPC: the `logout` response includes `signOutError` when the provider could not confirm revoking the login, and a new `clear_context` command (`RpcClient.clearContext()`) is available ([#16686](https://github.com/can1357/oh-my-pi/issues/16686))
- Added the `kimi-code-global` provider (kimi.ai) for accounts outside mainland China, and relabeled `kimi-code` as "Kimi Code (China)". `KIMI_API_KEY` and `KIMI_CODE_GLOBAL_API_KEY` authenticate each provider. Quota usage accepts API keys, and web search follows your login region ([#15889](https://github.com/can1357/oh-my-pi/pull/15889) by [@z80dev](https://github.com/z80dev), [#960](https://github.com/can1357/oh-my-pi/pull/960) by [@tsubus](https://github.com/tsubus), [#12405](https://github.com/can1357/oh-my-pi/pull/12405) by [@evanmaranzano](https://github.com/evanmaranzano), [#20509](https://github.com/can1357/oh-my-pi/pull/20509) by [@digi4care](https://github.com/digi4care))
- Copilot sessions show server-reported AI credits, including subagent credits, in the footer, status line, `/session`, `/usage` and RPC stats. Billed attempts that a retry discards now count toward session usage and `omp stats` ([#20667](https://github.com/can1357/oh-my-pi/issues/20667), [#20806](https://github.com/can1357/oh-my-pi/pull/20806) by [@wapenshaw](https://github.com/wapenshaw))
- Extension API additions: `parentToolCallId`/`itemIndex` on `before_subagent_spawn`, `ctx.cancelAsyncJob(id)`, and the `agent_view_changed` event ([#19807](https://github.com/can1357/oh-my-pi/issues/19807), [#18033](https://github.com/can1357/oh-my-pi/issues/18033), [#16546](https://github.com/can1357/oh-my-pi/issues/16546))
- Added an "Insert as editable text" option to the large-paste menu ([#17037](https://github.com/can1357/oh-my-pi/issues/17037))
- `task` results include `model` and `fallback` attributes ([#16017](https://github.com/can1357/oh-my-pi/issues/16017))
- Added a terminal notification when a plan is ready for approval (controlled by `completion.notify`) ([#7724](https://github.com/can1357/oh-my-pi/issues/7724))
- MCP servers can ask you questions during tool calls, `mcp://` reads and prompt commands, shown as a form you can submit, decline or cancel ([#20270](https://github.com/can1357/oh-my-pi/pull/20270) by [@ilayu-blip](https://github.com/ilayu-blip))
- Session reports and toggles (such as `/tools`, `/context`, `/stats` and `/fast`) now run against a focused subagent instead of being refused. Sent to a headless subagent, they run against its session without using a model turn

### Changed

- The working row keeps showing the last tool's intent while the model works
- Opening a compacted session no longer shows a notice; the context gauge shows the compaction count instead
- `/move` and `/wt` interrupt a running turn instead of waiting, and tell the agent its new working directory
- Shell command previews show negation as `!` and draw `until` loops as `until`
- Tern: images the agent reads appear as cards, other files appear as chips, finished background commands show receipts with Show/Re-run, and clicking an agent opens its chat
- Pasted or dropped media shows its chip immediately with load progress instead of blocking typing
- Spotlight limits how much of long source ranges and eval output it shows, and collapses rows written by an edit
- The linux-x64 standalone binary is smaller
- Background results, notices and IRC messages that reach an idle agent within a second of each other now start a single turn
- Auto-QA reports strip personal data and secrets
- Faster rendering of grep, AST grep, LSP hover and folded shell previews; expanded grep always shows the first match ([#21200](https://github.com/can1357/oh-my-pi/pull/21200) by [@JustasMasiulis](https://github.com/JustasMasiulis), [#21199](https://github.com/can1357/oh-my-pi/pull/21199) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- `statusLine.separator` now applies to the plain bar and to `top-rule-chip` ([#19084](https://github.com/can1357/oh-my-pi/issues/19084))
- `tui.motion` `reduced`/`none` skips the setup animations and the splash screen ([#18066](https://github.com/can1357/oh-my-pi/issues/18066))
- Session titles are more reliable with small local models ([#17386](https://github.com/can1357/oh-my-pi/issues/17386))
- The "Could not restore model" warning now explains how to log in again ([#12024](https://github.com/can1357/oh-my-pi/issues/12024))
- The browser tool redacts Authorization, Cookie, Set-Cookie and Proxy-Authorization header values ([#19582](https://github.com/can1357/oh-my-pi/issues/19582), [#20427](https://github.com/can1357/oh-my-pi/pull/20427) by [@JamieJ5926](https://github.com/JamieJ5926))

### Fixed

- `read` directory listings include sockets, FIFOs and device files, and show size, type and age for recently modified entries ([#16014](https://github.com/can1357/oh-my-pi/issues/16014))
- Resuming a session that continued in another file reliably opens the newer copy
- `/extensions` selection is no longer slow ([#21289](https://github.com/can1357/oh-my-pi/issues/21289), [#21101](https://github.com/can1357/oh-my-pi/issues/21101))
- In VS Code's integrated terminal, the terminal title no longer animates, so closing another terminal works on the first click ([#21270](https://github.com/can1357/oh-my-pi/pull/21270) by [@yusufgngor](https://github.com/yusufgngor))
- Esc cancels extension dialogs opened while no turn is running ([#21272](https://github.com/can1357/oh-my-pi/issues/21272))
- An image pasted after a follow-up send no longer merges into the sent message's image chip ([#21267](https://github.com/can1357/oh-my-pi/issues/21267))
- Tool-call loop guard: repeated idle `vibe_wait` calls now trip it, and `tool_result` handlers no longer reset it ([#19938](https://github.com/can1357/oh-my-pi/pull/19938) by [@JamieJ5926](https://github.com/JamieJ5926))
- MCP fixes: resource links include their MIME type, title and description; legacy and handshake-era Streamable HTTP servers connect; results keep images and save binary/audio resources ([#16561](https://github.com/can1357/oh-my-pi/pull/16561) by [@mottopanikeiku](https://github.com/mottopanikeiku), [#21053](https://github.com/can1357/oh-my-pi/pull/21053) by [@ThaddeusJiang](https://github.com/ThaddeusJiang), [#21079](https://github.com/can1357/oh-my-pi/issues/21079), [#14598](https://github.com/can1357/oh-my-pi/issues/14598))
- Session search and `/resume` rank title matches higher and open large histories faster
- Prompts sent through ACP/RPC/SDK while the agent is busy now queue instead of failing
- The first frame of a new launch shows your configured default model and thinking level again
- Tern fixes: messages and receipts are saved where they appeared, resumed sessions keep durations, SVG figures keep their colors, config warnings appear under the composer, All agents opens on phones, and Copy message includes images
- Running `/tan` agents show their current call instead of "Thinking"
- Fixed spacing when typing punctuation after a Tab word completion
- Ask forms: long questions and wide tables wrap, IME input works, forms fit the terminal, arrow keys scroll long text, and rows pushed off screen move into scrollback ([#21231](https://github.com/can1357/oh-my-pi/issues/21231), [#21176](https://github.com/can1357/oh-my-pi/issues/21176), [#21129](https://github.com/can1357/oh-my-pi/pull/21129) by [@loishi](https://github.com/loishi), [#20920](https://github.com/can1357/oh-my-pi/pull/20920) by [@loishi](https://github.com/loishi), [#20788](https://github.com/can1357/oh-my-pi/pull/20788) by [@jaredlyon](https://github.com/jaredlyon), [#20816](https://github.com/can1357/oh-my-pi/issues/20816))
- The localhost-run image backend publishes the correct tunnel URL ([#21147](https://github.com/can1357/oh-my-pi/issues/21147))
- Key hints respect the theme's `key.*` symbol overrides ([#20926](https://github.com/can1357/oh-my-pi/issues/20926), [#21128](https://github.com/can1357/oh-my-pi/pull/21128) by [@JamieJ5926](https://github.com/JamieJ5926))
- A positive `tools.maxTimeout` now caps bash and eval calls that pass `timeout: 0` ([#21164](https://github.com/can1357/oh-my-pi/issues/21164))
- Eval commit helpers: `write()` output is credited to the agent, hooks behave as with `git commit -m`, and selective commits handle deselected edits, session env vars, bare `take(path)` and files moved with `git mv` ([#21165](https://github.com/can1357/oh-my-pi/issues/21165), [#21065](https://github.com/can1357/oh-my-pi/pull/21065) by [@Dangerboi](https://github.com/Dangerboi), [#20397](https://github.com/can1357/oh-my-pi/pull/20397) by [@alphastorm](https://github.com/alphastorm), [#20364](https://github.com/can1357/oh-my-pi/issues/20364), [#20367](https://github.com/can1357/oh-my-pi/pull/20367) by [@Eridanus117](https://github.com/Eridanus117), [#20036](https://github.com/can1357/oh-my-pi/issues/20036), [#20221](https://github.com/can1357/oh-my-pi/pull/20221) by [@JamieJ5926](https://github.com/JamieJ5926), [#20298](https://github.com/can1357/oh-my-pi/issues/20298), [#20308](https://github.com/can1357/oh-my-pi/pull/20308) by [@koeria](https://github.com/koeria))
- `issue://`/`pr://` list URLs reject unsupported query parameters and say when results were truncated ([#17536](https://github.com/can1357/oh-my-pi/issues/17536))
- On Windows, sessions started in a temp folder with an 8.3 short path no longer split across two folders ([#18305](https://github.com/can1357/oh-my-pi/issues/18305), [#21127](https://github.com/can1357/oh-my-pi/pull/21127) by [@koeria](https://github.com/koeria))
- Browser fixes: URL queries and credentials are hidden in summaries, Chrome panel and profile tab handling is corrected, named CDP opens attach only matching tabs, `frame.ariaSnapshot` respects `diff`, and cmux `requests` accepts globs ([#17724](https://github.com/can1357/oh-my-pi/issues/17724), [#20447](https://github.com/can1357/oh-my-pi/issues/20447), [#20293](https://github.com/can1357/oh-my-pi/pull/20293) by [@xiaolikt](https://github.com/xiaolikt), [#20865](https://github.com/can1357/oh-my-pi/issues/20865), [#16621](https://github.com/can1357/oh-my-pi/issues/16621), [#16622](https://github.com/can1357/oh-my-pi/issues/16622), [#21007](https://github.com/can1357/oh-my-pi/pull/21007) by [@H4vC](https://github.com/H4vC))
- Table chart fixes for column sizing, label wrapping, day-first dates, non-ASCII units and spurious comparison charts ([#16331](https://github.com/can1357/oh-my-pi/issues/16331))
- Documentation: removed the defunct `PI_TUI_TSP_RECORD` variable, corrected `browser.freezeOnTurnEnd`, and clarified that the checkpoint tool marks a conversation checkpoint, not a Git one ([#21095](https://github.com/can1357/oh-my-pi/issues/21095), [#21098](https://github.com/can1357/oh-my-pi/issues/21098), [#20230](https://github.com/can1357/oh-my-pi/issues/20230), [#20404](https://github.com/can1357/oh-my-pi/pull/20404) by [@JamieJ5926](https://github.com/JamieJ5926))
- `edit` is more robust with deletions, blank lines, multi-file parse failures, empty Replace Block bodies and slightly malformed edits, and gives clearer errors
- Bash `pgrep`/`pkill`/`pidwait` use POSIX extended regex, and `pkill` refuses overly broad signals
- `--restore` and `/restart` no longer re-run interrupted tool calls, and only restart subagents from the last run ([#16868](https://github.com/can1357/oh-my-pi/issues/16868))
- Claude `reasoning_extraction` refusals are retried for unrecognized Claude model ids, including in resumed sessions ([#21172](https://github.com/can1357/oh-my-pi/issues/21172), [#21113](https://github.com/can1357/oh-my-pi/pull/21113) by [@Mannan-Goyal](https://github.com/Mannan-Goyal))
- Long advisor reviews stay within the advisor model's context window
- Recalled memories show the part that matches the task ([#21203](https://github.com/can1357/oh-my-pi/pull/21203) by [@itskaism](https://github.com/itskaism))
- JS eval syntax errors explain backtick escaping problems ([#14275](https://github.com/can1357/oh-my-pi/issues/14275), [#21106](https://github.com/can1357/oh-my-pi/pull/21106) by [@JamieJ5926](https://github.com/JamieJ5926))
- Vibe-mode wait cards no longer cause flicker ([#21243](https://github.com/can1357/oh-my-pi/issues/21243))
- Bash cards show a hoisted `cd` again, draw scripts as the command that ran them, and cap large traces ([#19627](https://github.com/can1357/oh-my-pi/issues/19627), [#20882](https://github.com/can1357/oh-my-pi/issues/20882))
- Large sessions avoid needless temporary transcript copies ([#21102](https://github.com/can1357/oh-my-pi/pull/21102) by [@joshuaswarren](https://github.com/joshuaswarren))
- Saving settings keeps comments and formatting in `config.yml` ([#11477](https://github.com/can1357/oh-my-pi/issues/11477), [#21119](https://github.com/can1357/oh-my-pi/pull/21119) by [@XYZ1024-alt](https://github.com/XYZ1024-alt))
- Ctrl+R no longer closes dialogs shown in the composer's place ([#21072](https://github.com/can1357/oh-my-pi/pull/21072) by [@Dangerboi](https://github.com/Dangerboi))
- Bash commands no longer inherit `OSC7577_TOKEN` ([#21056](https://github.com/can1357/oh-my-pi/issues/21056))
- `--offline` reads X URLs with the active provider ([#21058](https://github.com/can1357/oh-my-pi/pull/21058) by [@Dangerboi](https://github.com/Dangerboi))
- `/rewind` opens on the cancelled prompt ([#20867](https://github.com/can1357/oh-my-pi/issues/20867))
- LSP reports server exits instead of timing out, `lsp reload` restarts TypeScript analysis, and references work across symlinked checkouts ([#19238](https://github.com/can1357/oh-my-pi/issues/19238), [#20459](https://github.com/can1357/oh-my-pi/pull/20459) by [@J4ck1e2000](https://github.com/J4ck1e2000), [#20402](https://github.com/can1357/oh-my-pi/pull/20402) by [@alphastorm](https://github.com/alphastorm))
- Isolated task merge-back no longer fails on a root runtime lock ([#12328](https://github.com/can1357/oh-my-pi/issues/12328), [#20414](https://github.com/can1357/oh-my-pi/pull/20414) by [@JamieJ5926](https://github.com/JamieJ5926))
- RPC stdin rejects commands over 64 MiB and commands that are not valid UTF-8 ([#20410](https://github.com/can1357/oh-my-pi/pull/20410) by [@JamieJ5926](https://github.com/JamieJ5926))
- Switching away from an OpenAI model after a remote compaction no longer fails on long sessions ([#20099](https://github.com/can1357/oh-my-pi/issues/20099), [#20342](https://github.com/can1357/oh-my-pi/pull/20342) by [@lemonleks](https://github.com/lemonleks))
- Fixed grep output highlighting for single-file matches and near hidden context lines ([#21090](https://github.com/can1357/oh-my-pi/pull/21090) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Prompt-cache reuse works again after rewinds, forks, `/tan` clones of vibe sessions and resumed notebook sessions ([#21110](https://github.com/can1357/oh-my-pi/issues/21110), [#16855](https://github.com/can1357/oh-my-pi/issues/16855), [#18836](https://github.com/can1357/oh-my-pi/issues/18836), [#20391](https://github.com/can1357/oh-my-pi/pull/20391) by [@JamieJ5926](https://github.com/JamieJ5926))
- The model picker chart uses the selected row's scores, `/model` fallback chains accept only chat-eligible models, and thinking chips use the symbol preset ([#20897](https://github.com/can1357/oh-my-pi/issues/20897), [#20907](https://github.com/can1357/oh-my-pi/pull/20907) by [@koeria](https://github.com/koeria), [#21016](https://github.com/can1357/oh-my-pi/issues/21016))
- Running tool cards keep updating across turns, and the working row no longer names finished tools ([#11136](https://github.com/can1357/oh-my-pi/issues/11136), [#20313](https://github.com/can1357/oh-my-pi/issues/20313))
- On Linux, prompts no longer hang when `systemd-logind` doesn't respond ([#20307](https://github.com/can1357/oh-my-pi/issues/20307))
- Extension fixes: transcript presenters receive TTSR notices and todo reminders, invalid `context` hook messages are dropped with an error, tools run inside `bash` report `parentToolCallId`, and compiled binaries can import autolearn settings ([#20994](https://github.com/can1357/oh-my-pi/issues/20994), [#20910](https://github.com/can1357/oh-my-pi/issues/20910), [#21045](https://github.com/can1357/oh-my-pi/issues/21045), [#16454](https://github.com/can1357/oh-my-pi/issues/16454))
- Codex auto-reset no longer uses another Team member's saved reset ([#20619](https://github.com/can1357/oh-my-pi/issues/20619))
- Anthropic `compaction_content_mismatch` errors end the turn instead of retrying ([#15377](https://github.com/can1357/oh-my-pi/issues/15377))
- Mouse input works in fullscreen screens when `tui.mouse` is off
- Parallel `web_search` keeps results under `site:` paths and reports engines whose results fell out of scope ([#21082](https://github.com/can1357/oh-my-pi/issues/21082))
- Reduced memory use from subagents, SSE capture, file snapshots, `fd`, service logs and the subagent tray. Service logs collapse in-place redraws, and detached service logs are capped at 25 MiB ([#21030](https://github.com/can1357/oh-my-pi/pull/21030) by [@sjawhar](https://github.com/sjawhar), [#20982](https://github.com/can1357/oh-my-pi/pull/20982) by [@sjawhar](https://github.com/sjawhar), [#20983](https://github.com/can1357/oh-my-pi/pull/20983) by [@sjawhar](https://github.com/sjawhar), [#20981](https://github.com/can1357/oh-my-pi/pull/20981) by [@sjawhar](https://github.com/sjawhar), [#21050](https://github.com/can1357/oh-my-pi/issues/21050), [#21156](https://github.com/can1357/oh-my-pi/pull/21156) by [@sjawhar](https://github.com/sjawhar), [#21152](https://github.com/can1357/oh-my-pi/pull/21152) by [@sjawhar](https://github.com/sjawhar))
- Status line presets: time segments tick, and the `pr`/`cache`/`hostname` segments update ([#20911](https://github.com/can1357/oh-my-pi/issues/20911), [#21014](https://github.com/can1357/oh-my-pi/pull/21014) by [@hyeonggyu](https://github.com/hyeonggyu))
- In-process shell utilities no longer stall other tools, and `fd | head` stops early ([#21050](https://github.com/can1357/oh-my-pi/issues/21050))
- Tool command `--help` lists array item fields, array flags take multiple values, and relative or omitted paths after `cd` are rejected ([#21045](https://github.com/can1357/oh-my-pi/issues/21045), [#20271](https://github.com/can1357/oh-my-pi/issues/20271), [#20288](https://github.com/can1357/oh-my-pi/pull/20288) by [@koeria](https://github.com/koeria))
- `/skill:<name>` CLI prompts run the skill, and the session picker previews them correctly ([#16506](https://github.com/can1357/oh-my-pi/issues/16506), [#16502](https://github.com/can1357/oh-my-pi/issues/16502))
- `/review` and diff views work with reftable repos, and cached PR/MR diffs are refreshed ([#16591](https://github.com/can1357/oh-my-pi/issues/16591), [#20905](https://github.com/can1357/oh-my-pi/pull/20905) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Ollama models without tool support use the text tool-call dialect, LiteLLM reasoning levels follow the deployment, and llama.cpp decision models are available to `judge` ([#21041](https://github.com/can1357/oh-my-pi/issues/21041), [#11353](https://github.com/can1357/oh-my-pi/issues/11353), [#20997](https://github.com/can1357/oh-my-pi/issues/20997))
- The todo reminder no longer auto-continues after a recommendation ([#17253](https://github.com/can1357/oh-my-pi/issues/17253))
- On Windows, calling task/agent tools from Python cells fails clearly instead of deadlocking ([#18644](https://github.com/can1357/oh-my-pi/issues/18644))
- Hindsight recall caps its query length, avoiding HTTP 400 errors ([#17787](https://github.com/can1357/oh-my-pi/issues/17787))
- Eval starts even when the working directory was deleted ([#16376](https://github.com/can1357/oh-my-pi/issues/16376))
- Composer predictions work on reasoning models that can't lower effort, and resumed sessions restore the last prediction ([#20992](https://github.com/can1357/oh-my-pi/pull/20992) by [@shryu1994](https://github.com/shryu1994))
- Git app diffs wrap at word boundaries ([#21020](https://github.com/can1357/oh-my-pi/pull/21020) by [@aleister1102](https://github.com/aleister1102))
- Subagent fixes: costs are counted under `--no-session`, id reuse no longer clobbers live agents, MCP tool views are correct, revived agents stay in the Agent Hub, activity status is accurate, assignments display as written, and the Tape reopens from `/hub` ([#21029](https://github.com/can1357/oh-my-pi/pull/21029) by [@sjawhar](https://github.com/sjawhar), [#21033](https://github.com/can1357/oh-my-pi/pull/21033) by [@sjawhar](https://github.com/sjawhar), [#21031](https://github.com/can1357/oh-my-pi/pull/21031) by [@sjawhar](https://github.com/sjawhar), [#21032](https://github.com/can1357/oh-my-pi/pull/21032) by [@sjawhar](https://github.com/sjawhar), [#20989](https://github.com/can1357/oh-my-pi/pull/20989) by [@sjawhar](https://github.com/sjawhar), [#20922](https://github.com/can1357/oh-my-pi/pull/20922) by [@Xytronix](https://github.com/Xytronix), [#21155](https://github.com/can1357/oh-my-pi/pull/21155) by [@sjawhar](https://github.com/sjawhar), [#21152](https://github.com/can1357/oh-my-pi/pull/21152) by [@sjawhar](https://github.com/sjawhar))
- CPU profiles cover the whole capture and show idle time
- Large outputs with many `{`/`[` lines no longer stall
- Background processes: self-detaching daemons and macOS wrapper-launched services are left alone, reminders are more accurate, and `cmd &` servers survive exit in non-interactive modes ([#20572](https://github.com/can1357/oh-my-pi/issues/20572), [#20828](https://github.com/can1357/oh-my-pi/pull/20828) by [@koeria](https://github.com/koeria))
- `@` completion lists all folder entries and no longer flashes unrelated files
- `bash` reports when `exit` or `set -e` ended a call ([#18879](https://github.com/can1357/oh-my-pi/issues/18879), [#21002](https://github.com/can1357/oh-my-pi/pull/21002) by [@Bensonluo](https://github.com/Bensonluo))
- Sessions with missing images continue with placeholders ([#20903](https://github.com/can1357/oh-my-pi/issues/20903), [#20906](https://github.com/can1357/oh-my-pi/pull/20906) by [@koeria](https://github.com/koeria))
- `!` commands that probe the terminal no longer wait about 5 seconds ([#10214](https://github.com/can1357/oh-my-pi/issues/10214), [#19946](https://github.com/can1357/oh-my-pi/pull/19946) by [@JamieJ5926](https://github.com/JamieJ5926))
- ACP turns interrupted by signals can be resumed, and signal exit codes are reported correctly ([#20446](https://github.com/can1357/oh-my-pi/pull/20446) by [@nick-maderight](https://github.com/nick-maderight), [#20400](https://github.com/can1357/oh-my-pi/pull/20400) by [@JamieJ5926](https://github.com/JamieJ5926))
- Collaboration guests keep history, and large joins no longer close the room ([#20990](https://github.com/can1357/oh-my-pi/pull/20990) by [@sjawhar](https://github.com/sjawhar), [#17286](https://github.com/can1357/oh-my-pi/issues/17286))
- Paged SQLite reads no longer stall on row counts ([#17554](https://github.com/can1357/oh-my-pi/pull/17554) by [@Bensonluo](https://github.com/Bensonluo))
- Timed-out model discovery no longer overwrites the model cache ([#20720](https://github.com/can1357/oh-my-pi/pull/20720) by [@lij113](https://github.com/lij113))
- Cursor sessions no longer compact prematurely, and they show completed tool output after interruptions ([#20510](https://github.com/can1357/oh-my-pi/issues/20510), [#20356](https://github.com/can1357/oh-my-pi/pull/20356) by [@morali](https://github.com/morali))
- Sessions saved with a web-search model restore the default chat model ([#17314](https://github.com/can1357/oh-my-pi/issues/17314), [#20383](https://github.com/can1357/oh-my-pi/pull/20383) by [@JamieJ5926](https://github.com/JamieJ5926))
- SQL/Redis sessions stay writable during rewrites and save idle recaps ([#20740](https://github.com/can1357/oh-my-pi/pull/20740) by [@sjawhar](https://github.com/sjawhar), [#20743](https://github.com/can1357/oh-my-pi/pull/20743) by [@sjawhar](https://github.com/sjawhar))
- `omp --help` works without the native addon ([#20733](https://github.com/can1357/oh-my-pi/pull/20733) by [@Quantum-Quasar](https://github.com/Quantum-Quasar))
- `/usage` shows Z.AI quotas as percentages ([#9979](https://github.com/can1357/oh-my-pi/pull/9979) by [@aleister1102](https://github.com/aleister1102))
- Fixed startup failures when several omp processes start on the same database ([#17968](https://github.com/can1357/oh-my-pi/pull/17968) by [@sjawhar](https://github.com/sjawhar))
- The TUI no longer freezes on unresponsive filesystems or while streaming large edits under TTSR
- Tall SVG figures fit on short SIXEL/iTerm2 terminals ([#20977](https://github.com/can1357/oh-my-pi/issues/20977))
- Python eval tool results can be read as attributes (e.g. `result.text`) as well as keys, and a missing field lists the available ones ([#21210](https://github.com/can1357/oh-my-pi/pull/21210) by [@aktanazat](https://github.com/aktanazat))
- A theme that fails to load now shows a warning with the reason instead of silently falling back to `dark` ([#21185](https://github.com/can1357/oh-my-pi/pull/21185) by [@ahashim](https://github.com/ahashim))
- Interactive sessions whose parent shell and terminal are gone shut down instead of lingering as orphans ([#21135](https://github.com/can1357/oh-my-pi/pull/21135) by [@itskaism](https://github.com/itskaism))
- The bash tool's `compgen -G`/`-f`/`-d` list matching paths, and `compgen -X` matches as bash does ([#21237](https://github.com/can1357/oh-my-pi/pull/21237) by [@itskaism](https://github.com/itskaism))
- `/models` explains why a role or preset name is refused, and Tern shows the naming rule beside the field ([#21226](https://github.com/can1357/oh-my-pi/pull/21226) by [@peterrauscher](https://github.com/peterrauscher))
- Mnemopi first-turn auto-recall no longer holds the first prompt while the embedder is busy; after 10 seconds it recalls by keyword instead ([#21173](https://github.com/can1357/oh-my-pi/issues/21173))
- `timeout` in the bash tool waits for commands that handle its signal, and sends `KILL` only with `-k`, as GNU `timeout` does ([#21166](https://github.com/can1357/oh-my-pi/issues/21166))

## @oh-my-pi/pi-mnemopi

### Added

- Added `Mnemopi.embedQuery()`, which returns the query embedding that `recallEnhanced()` would compute. Pass it to `recallEnhanced()` as `queryEmbedding` to limit how long recall waits for embeddings ([#21173](https://github.com/can1357/oh-my-pi/issues/21173)).

### Fixed

- Fixed recall previews of long memories showing only the first 500 characters. Previews now show the part of the memory that best matches the query. If no later part matches better, they show the beginning ([#21203](https://github.com/can1357/oh-my-pi/pull/21203) by [@itskaism](https://github.com/itskaism)).
- Fixed sleep consolidation changing transcripts and other free-form text. Commands and punctuation are now kept, and Unicode characters are no longer split when episode size is limited ([#21142](https://github.com/can1357/oh-my-pi/pull/21142) by [@J4ck1e2000](https://github.com/J4ck1e2000)).

## @oh-my-pi/pi-natives

### Breaking Changes

- x64 platforms now ship one native addon built for x86-64-v2 CPUs, named `pi_natives.<platform>-x64.node` to match the arm64 addons. The separate AVX2 build and the `PI_NATIVE_VARIANT` environment variable have been removed. This halves the linux-x64 package size.

### Added

- Added `ShellFilesystem.onAccess`, which reports how a shell run escalates its access: `read` (files read or directories listed), `write` (entries created, changed or removed) and `execute` (a program launched). Each kind is reported at most once.
- Added `HighlightStream.preview()`, which highlights an unfinished line without advancing the stream ([#21202](https://github.com/can1357/oh-my-pi/pull/21202) by [@JustasMasiulis](https://github.com/JustasMasiulis)).

### Changed

- `highlightCode` now supports about 220 grammars, covering bat's full set plus Stencil's. New languages include Vue, Svelte, Less, Git Attributes, Blade, Gleam, CUDA, HLSL, Metal, WGSL, PTX, LLVM IR, and x86 and ARM64 assembly.
- Shell reads now keep at most 256 MiB. Reads of input that never ends, such as `x=$(</dev/zero)`, `. /dev/stdin`, `mapfile` and bash `read`, now fail with `input exceeds 256 MiB, the most a read keeps` instead of filling memory until the command is cancelled ([#21136](https://github.com/can1357/oh-my-pi/pull/21136) by [@itskaism](https://github.com/itskaism)).

### Fixed

- Fixed sloppy-mode edit matcher digests starting with an internal marker when an edit uses `*** Find` headers. Rules that match an edit's content now see only the edit text.
- Fixed `highlightCode` hanging and freezing the JavaScript thread on deeply nested JavaScript ([#21133](https://github.com/can1357/oh-my-pi/issues/21133)).
- Fixed the embedded shell sometimes dropping the last output of a command on a busy system ([#21230](https://github.com/can1357/oh-my-pi/pull/21230) by [@sjawhar](https://github.com/sjawhar)).
- Fixed the embedded shell's process substitution and large here-documents failing with "File exists" when an earlier process with the same PID left its temporary file behind ([#21225](https://github.com/can1357/oh-my-pi/pull/21225) by [@sjawhar](https://github.com/sjawhar)).
- Fixed the embedded shell keeping a closed FIFO, pipe or socket open while waiting on it. This could lose a FIFO writer's output and hang the next reader ([#21224](https://github.com/can1357/oh-my-pi/pull/21224) by [@sjawhar](https://github.com/sjawhar)).
- Fixed `omp worktree clear` deleting Git worktree registrations that could still be in use, such as locked worktrees or ones whose relative `gitdir` points to an existing checkout ([#21191](https://github.com/can1357/oh-my-pi/pull/21191) by [@sjawhar](https://github.com/sjawhar)).
- Fixed shell commands such as `cp -R` failing with an internal error when a path inside a git work tree contains a doubled `/` (e.g. `${TMPDIR}/x` on macOS) ([#21255](https://github.com/can1357/oh-my-pi/issues/21255)).

## @oh-my-pi/omp-stats

### Fixed

- Fixed the stats database being left without its schema when setup hit a temporary SQLite lock. Retries now finish setting up the database correctly ([#21254](https://github.com/can1357/oh-my-pi/pull/21254) by [@jerryfane](https://github.com/jerryfane)).

## @oh-my-pi/pi-tui

### Changed

- Improved rendering performance of streaming source previews by reusing syntax highlighting for completed lines, including parallel previews that share a header and repeated grep patterns ([#21202](https://github.com/can1357/oh-my-pi/pull/21202) by [@JustasMasiulis](https://github.com/JustasMasiulis)).

### Fixed

- Fixed links with no visible text (empty, whitespace-only or image-only) disappearing when `tui.showLinkUrl` is off. These links now keep their URL suffix ([#13960](https://github.com/can1357/oh-my-pi/pull/13960) by [@pbondoer](https://github.com/pbondoer)).
- Fixed key hints ignoring a theme's `symbols.overrides` for `key.*` keys. Custom glyphs such as the Esc symbol now appear in the interrupt hint ([#20926](https://github.com/can1357/oh-my-pi/issues/20926), [#21128](https://github.com/can1357/oh-my-pi/pull/21128) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Fixed edit diffs losing each line's original spacing when changed words are highlighted. Long replacements with many differing words now skip word-level highlighting so rendering stays responsive ([#21201](https://github.com/can1357/oh-my-pi/pull/21201) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Fixed oversized bracketed pastes sending their leftover content as keystrokes after hitting the size limit. Anything past the limit is now discarded up to the end of the paste ([#21124](https://github.com/can1357/oh-my-pi/pull/21124) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Fixed custom themes without a `btwMode` color failing to load. The color now falls back to `accent` ([#21185](https://github.com/can1357/oh-my-pi/pull/21185) by [@ahashim](https://github.com/ahashim)).
- Fixed JPEG, WebP and other non-PNG images leaving blank rows when written to scrollback on Kitty with in-place resize (Herdr, `PI_TUI_RESIZE_IN_PLACE`) ([#21150](https://github.com/can1357/oh-my-pi/issues/21150)).
- Fixed italic text, such as thinking blocks, showing as reverse-video standout under `screen*` terminfo sessions like byobu or GNU screen ([#21043](https://github.com/can1357/oh-my-pi/pull/21043) by [@Shra1V32](https://github.com/Shra1V32)).

## @oh-my-pi/pi-utils

### Fixed

- Fixed HTTP retry hint parsing: `Retry-After` HTTP-date values and delimited numeric values in response bodies are now recognized, and `asctime` headers without a timezone are no longer read as local time ([#21184](https://github.com/can1357/oh-my-pi/pull/21184) by [@b0r1sOm4g0](https://github.com/b0r1sOm4g0)).
- Fixed bash commands on the main session thread picking up dotenv-only values from the launch directory after `omp --cwd`, a resume, or a `/move` before the first command. Launching from the home directory works the same as before ([#21059](https://github.com/can1357/oh-my-pi/pull/21059) by [@Dangerboi](https://github.com/Dangerboi)).
- Fixed `resolveEquivalentPath` so it expands Windows 8.3 short-name aliases. Short and long spellings of the same path are now treated as the same path ([#18305](https://github.com/can1357/oh-my-pi/issues/18305), [#21127](https://github.com/can1357/oh-my-pi/pull/21127) by [@koeria](https://github.com/koeria)).

## @oh-my-pi/pi-wire

### Added

- Added an `interrupted` flag on `omp.assistant` blocks. It's set when a reply stops early, for example when it's aborted. Hosts can use it to treat the reply as unanswered and keep the earlier work open. An Esc interrupt doesn't show a label.
- Added a `tool` field on `omp.tape.span` rows. It holds the raw name of the tool the span records, such as `read` or `bash`. Spans for tool results and job lifetimes don't include it.


## What's Changed
* feat(coding-agent): add toolInterceptor with regex and judge-backed rules by @asuffield in https://github.com/can1357/oh-my-pi/pull/19642
* feat(github): improve search_code, file_read, pr_create hint, and add pr_update by @asuffield in https://github.com/can1357/oh-my-pi/pull/20968
* fix(catalog): classified databricks-claude endpoints as anthropic by @roboomp in https://github.com/can1357/oh-my-pi/pull/21188
* perf(coding-agent): skip wrapping hidden shell lines that fit by @JustasMasiulis in https://github.com/can1357/oh-my-pi/pull/21199
* fix(tui): preserve original text in word-highlighted diffs by @JustasMasiulis in https://github.com/can1357/oh-my-pi/pull/21201
* perf(coding-agent): limit highlighting to visible search previews by @JustasMasiulis in https://github.com/can1357/oh-my-pi/pull/21200
* perf(tui): reuse grammar state across streaming source previews by @JustasMasiulis in https://github.com/can1357/oh-my-pi/pull/21202
* fix(coding-agent): name the escaping rule when a JS eval template closes early by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21106
* fix(ai): treat a foreign turn's `<think>` text as demoted reasoning for Claude by @Mannan-Goyal in https://github.com/can1357/oh-my-pi/pull/21112
* fix(tui): drop a capped bracketed paste's body without leaking keys by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21124
* fix(catalog): fall back to the default Vercel AI Gateway URL for an empty baseUrl by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21125
* fix(utils): expand Windows 8.3 aliases in resolveEquivalentPath by @koeria in https://github.com/can1357/oh-my-pi/pull/21127
* fix(coding-agent): put the terminal cursor on the ask form's caret and wrap long one-line answers by @loishi in https://github.com/can1357/oh-my-pi/pull/21129
* fix(mnemopi): preserve raw evidence in sleep consolidation by @J4ck1e2000 in https://github.com/can1357/oh-my-pi/pull/21142
* test(coding-agent): restored the dirs state useTempAgentDir found by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21163
* fix(utils): parse HTTP-date and delimited retry-after values in extractRetryHint by @b0r1sOm4g0 in https://github.com/can1357/oh-my-pi/pull/21184
* test(robomp): ran status-contract tests on a pool that never dispatches by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21186
* fix(mnemopi): centered recall previews on the part of a memory that matches the query by @itskaism in https://github.com/can1357/oh-my-pi/pull/21203
* fix(coding-agent): wrapped long open-field labels in ask forms by @roboomp in https://github.com/can1357/oh-my-pi/pull/21232
* fix(coding-agent): froze finished vibe walls so scrollback stops replaying by @roboomp in https://github.com/can1357/oh-my-pi/pull/21247
* fix(catalog): price Devin SWE-2.1 at its published token rate by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21190
* feat(coding-agent): answer MCP form elicitations from the session UI by @ilayu-blip in https://github.com/can1357/oh-my-pi/pull/20270
* fix(usage): probed the key requests use when a stored login key is overridden by @roboomp in https://github.com/can1357/oh-my-pi/pull/16084
* fix(coding-agent): counted empty vibe_wait polls in the tool-call loop guard by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/19938
* fix(tui): kept the URL of a link with no visible text when link URLs are hidden by @pbondoer in https://github.com/can1357/oh-my-pi/pull/13960
* fix(mcp): gave the model each resource link's type, title and description by @mottopanikeiku in https://github.com/can1357/oh-my-pi/pull/16561
* fix(tui): disable SGR 3 italics under screen* terminfo (byobu/screen/tmux) by @Shra1V32 in https://github.com/can1357/oh-my-pi/pull/21043
* fix(utils): filtered the launch directory's dotenv values from child shells by @Dangerboi in https://github.com/can1357/oh-my-pi/pull/21059
* fix(coding-agent): ended an orphaned interactive session once its terminal is gone by @itskaism in https://github.com/can1357/oh-my-pi/pull/21135
* fix(shell): kept at most 256 MiB in one read by @itskaism in https://github.com/can1357/oh-my-pi/pull/21136
* fix(tray): stop retaining ended subagent run data by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21152
* fix(task): keep one copy of an ended subagent's prompt by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21155
* fix(task): drop the nested task snapshot from an aborted subagent's ended row by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21156
* fix(tui): held settled blocks out of history while images convert by @roboomp in https://github.com/can1357/oh-my-pi/pull/21157
* fix(mnemopi): bounded first-turn recall's wait for the query embedding by @roboomp in https://github.com/can1357/oh-my-pi/pull/21178
* fix(shell): let timeout's command finish its signal handler by @roboomp in https://github.com/can1357/oh-my-pi/pull/21180
* fix(tui): make `btwMode` optional and warn when a theme falls back by @ahashim in https://github.com/can1357/oh-my-pi/pull/21185
* fix(vcs): kept locked and unjudgeable worktree registrations on prune by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21191
* fix(catalog): remove Modular's retired DeepSeek V4.1 Flash and MiniMax M3 by @tommyjtl in https://github.com/can1357/oh-my-pi/pull/21193
* fix(eval): let python tool results read as attributes by @aktanazat in https://github.com/can1357/oh-my-pi/pull/21210
* fix(shell): ended the readiness wait before a dropped watch's fd closed by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21224
* fix(shell): skipped temp node names another process left by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21225
* fix(coding-agent): explained refused role and preset names in /models by @peterrauscher in https://github.com/can1357/oh-my-pi/pull/21226
* fix(ai): replay Codex call statuses so GPT-6.2 keeps earlier reasoning by @alphastorm in https://github.com/can1357/oh-my-pi/pull/21228
* fix(shell): kept a command's last output after the post-exit wait by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21230
* fix(build): restored the shell bazel package after the zsh help move by @yyydddkkk in https://github.com/can1357/oh-my-pi/pull/21233
* chore(bazel): refreshed MODULE.bazel.lock after the bat grammar switch by @yyydddkkk in https://github.com/can1357/oh-my-pi/pull/21234
* fix(shell): listed files, directories and glob matches in compgen by @itskaism in https://github.com/can1357/oh-my-pi/pull/21237
* fix(stats): publish initDb singleton only after schema initialization succeeds by @jerryfane in https://github.com/can1357/oh-my-pi/pull/21254
* fix(natives): normalized //-spelled paths before gitignore matching by @roboomp in https://github.com/can1357/oh-my-pi/pull/21259
* fix(auth): lifted stale org-policy blocks on oauth re-login by @roboomp in https://github.com/can1357/oh-my-pi/pull/21262
* fix(composer): gave a reused chip label to the new attachment only by @roboomp in https://github.com/can1357/oh-my-pi/pull/21269
* fix(coding-agent): kept the terminal title static in VS Code's integrated terminal by @yusufgngor in https://github.com/can1357/oh-my-pi/pull/21270
* fix(coding-agent): cancelled an idle extension ask on composer esc by @roboomp in https://github.com/can1357/oh-my-pi/pull/21273

## New Contributors
* @b0r1sOm4g0 made their first contribution in https://github.com/can1357/oh-my-pi/pull/21184
* @ilayu-blip made their first contribution in https://github.com/can1357/oh-my-pi/pull/20270
* @pbondoer made their first contribution in https://github.com/can1357/oh-my-pi/pull/13960
* @Shra1V32 made their first contribution in https://github.com/can1357/oh-my-pi/pull/21043
* @ahashim made their first contribution in https://github.com/can1357/oh-my-pi/pull/21185
* @peterrauscher made their first contribution in https://github.com/can1357/oh-my-pi/pull/21226
* @yusufgngor made their first contribution in https://github.com/can1357/oh-my-pi/pull/21270

**Full Changelog**: https://github.com/can1357/oh-my-pi/compare/v19.4.0...v19.4.1

## v19.4.2

- published_at: 2026-12-03T16:21:04Z
- url: https://github.com/can1357/oh-my-pi/releases/tag/v19.4.2

## @oh-my-pi/pi-agent-core

### Breaking Changes

- Tool calls in the same assistant message now start concurrently. `AgentTool.concurrency` and `resolveToolConcurrency` have been removed. Tools that depend on earlier calls should replace `ctx.toolCall.earlierEffectsSettled` with `ctx.toolCall.earlierSettled(matches)`. It waits for all matching earlier calls to finish, never rejects, and returns `undefined` if none match.
- Speculative execution now runs only through tool stream sessions. `ToolSpeculationPolicy.finalized` has been removed, and `ToolSpeculationPolicy.stream` is required. `SpeculativeOperationCoordinator` now takes only the config; `close` and `discardForMessage` no longer accept an outcome, and `close` replaces `discardAll`. Its `admitFinalized`, `admit`, `claim`, `finalizeAdmissions`, `settleAdmissions`, `directExecutionArgsFor`, `discardChildren`, `ineligible`, `register`, `isRunning`, `onIdle`, `size`, and `maxInFlight` members have been removed.
- `SpeculativeExecutionHost` and `SpeculativeLaunchAuthorizer` (formerly `SpeculativeOperationSink`) now require only `authorizeLaunch`. The host no longer exposes `authorize`, `captureEvidence`, `validate`, `commit`, `discard`, or `close`, and `SpeculativeToolExecutionConfig` no longer accepts `maxInFlight` or `onTelemetry`. `ToolSpeculationAssessmentContext` has been renamed to `ToolSpeculationFinalizeContext`.
- Removed speculation exports `normalizeSpeculationEffect`, `createExecutionFingerprint`, `SPECULATIVE_STREAM_SESSION`, `SpeculativeRawOutcome`, `CoerceToolResult`, `SpeculativeResourceAccess`, `ToolSpeculationEffect`, `ToolSpeculationAssessment`, `ToolSpeculationExecutionContext`, `ToolSpeculationCommitContext`, `ToolSpeculationDiscardContext`, `SpeculativePhysicalOutcome`, `SpeculativeOperationContext`, `SpeculativeCommitContext`, `SpeculativeDiscardContext`, `SpeculativeCommitDecision`, `SpeculativeChildDefinition`, `SpeculativeChildHandle`, and `SpeculativeToolTelemetry`. Also removed `ToolCallContext.hasActiveSpeculation`, `ToolSpeculationStreamSession.contextIndependent`, and `SpeculativeAuthorization.deferBeforeToolCall`.

### Added

- Tools can declare a `read`, `write`, or `exec` effect through `AgentTool.effect`. Use `resolveToolEffect(tool, args)` to resolve the effect from that declaration or the approval tier for the supplied arguments. If neither provides an effect, it defaults to `exec`; if the approval check throws, it uses `write`. The `earlierSettled` predicate receives `EarlierToolCall` records with `id`, `name`, and `effect`, so tools can wait only for calls they depend on.

### Fixed

- Queued peer IRC messages now raise `ToolCallContext.steeringSignal` for running tools even with `interruptMode: "wait"`. The mode still controls when steering takes effect.
- Context estimates now include replayed GitHub Copilot reasoning summaries but exclude encrypted reasoning state ([#19989](https://github.com/can1357/oh-my-pi/pull/19989) by [@ashtacore](https://github.com/ashtacore)).

## @oh-my-pi/pi-ai

### Breaking Changes

- Replace the MCP concurrency classifier in `CursorExecHandlers` with `mcpEffect(call)`. Return the call’s `ToolEffect`, or `undefined` if the call does not execute anything.
- `withThinkingLoopGuard` now takes the request `context`, and its dispatch receives `(context, options)`; `guardThinkingLoopStream` was removed.
- `complete` and `completeSimple` no longer re-sample a request that ends in a thinking-loop error, and `completeSimple` no longer takes `onAttempt`. Pass `onAttempt` to `retryTransientCompletion` to see every attempt, including failed ones it retries.
- OpenAI-compatible requests omit `top_k` unless the route advertises it or `compat.samplingParameters` explicitly includes it.

### Added

- The `chat-template` thinking format now sends `thinking` and `enable_thinking` together in `chat_template_kwargs` (both `false` to turn thinking off), so DeepSeek- and Qwen-style templates on vLLM/SGLang read the same switch; the template `reasoning_effort` is skipped when the model omits effort.
- Thinking-off requests for chat-completions models marked `thinking.dialectUnverified` probe the off encodings concurrently: the resolved one, `reasoning_effort: "none"`, `chat_template_kwargs` `thinking`/`enable_thinking` false, top-level `enable_thinking: false`, and `reasoning: { enabled: false }`. The first encoding that is accepted without reasoning is cached and sent. Effort requests probe the on format within the model's known levels. Requests with `forceReasoningOff` never probe and use only cached results.
- Export `ToolEffect` and `effectWaitsFor` so callers can determine which earlier tool calls in the same message must finish before a call can run.
- `usage.reports()` now estimates quota status for providers without a usage endpoint. Accounts that hit a usage limit are shown as exhausted until the provider’s stated reset time; other accounts are shown at 0% used while a sibling account is blocked.

### Changed

- Cursor now schedules tool calls like local execution: reads can run alongside other reads, shell calls can run alongside other shell calls, reads wait for earlier shell calls, and file writes run exclusively in call order.
- A detected thinking loop no longer fails the request: the reasoning is cut where the repetition began and the turn continues from it in a follow-up request with the same options, so the prompt cache still applies. The request fails only if the follow-up loops too.
- A repetition stop reported by the provider is continued the same way, as a fresh follow-up with the same notice.
- Gemini reasoning that writes 64 consecutive planning headers without a tool call is cut and continued with a reminder to call a tool, keeping the reasoning. Turn this off with `loopGuard.toolCallReminder: false`.

### Fixed

- Unverified models no longer repeat all reasoning-effort checks before every turn when one tier fails temporarily. Verified tiers are remembered for 30 minutes ([#21457](https://github.com/can1357/oh-my-pi/issues/21457)).
- Codex and OpenAI Responses now count cache-write tokens correctly when the provider reports them only in per-TTL breakdowns ([#20952](https://github.com/can1357/oh-my-pi/issues/20952), [#20955](https://github.com/can1357/oh-my-pi/pull/20955) by [@koeria](https://github.com/koeria)).
- Tool-call arguments now appear as they stream on OpenAI-compatible Chat Completions hosts, so tool cards update live and speculative subagent launches can start sooner ([#17551](https://github.com/can1357/oh-my-pi/issues/17551), [#19960](https://github.com/can1357/oh-my-pi/pull/19960) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Claude usage polling now checks each account only once per cycle, regardless of API URL format. A rate-limit response pauses polling for all accounts on that endpoint across sessions for the server’s `Retry-After` interval ([#16950](https://github.com/can1357/oh-my-pi/issues/16950)).
- Fixed request validation errors when setting reasoning effort on Kiro GPT models ([#21332](https://github.com/can1357/oh-my-pi/issues/21332)).
- API-key sessions on providers that rank accounts by usage now keep their key until a usage limit or authentication failure, rather than switching as usage reports change. Subagents start with their parent’s key, and Anthropic sessions still re-rank accounts after an hour of inactivity ([#12034](https://github.com/can1357/oh-my-pi/issues/12034), [#19974](https://github.com/can1357/oh-my-pi/pull/19974) by [@JamieJ5926](https://github.com/JamieJ5926)).
- GitHub Copilot’s Gemini models now preserve reasoning state across tool calls ([#19989](https://github.com/can1357/oh-my-pi/pull/19989) by [@ashtacore](https://github.com/ashtacore)).
- Responses requests routed through Bedrock gateways now recover from encrypted reasoning account or provider mismatches by retrying once without the rejected reasoning ([#21372](https://github.com/can1357/oh-my-pi/pull/21372) by [@nick-maderight](https://github.com/nick-maderight)).
- `auth.accountPolicies[].reservePct` now protects Extra Usage on usage-billed Anthropic Enterprise and Team seats. Sessions switch to a sibling account when the reserve threshold is reached and skip accounts with exhausted Extra Usage before sending a request ([#21384](https://github.com/can1357/oh-my-pi/pull/21384) by [@thiefjim](https://github.com/thiefjim)).
- With an updated auth broker, a failed OAuth refresh no longer disables an account whose credentials another session has already rotated, even if the client hasn’t received the update. Older brokers still disable the account in this case ([#21428](https://github.com/can1357/oh-my-pi/pull/21428) by [@H4vC](https://github.com/H4vC)).
- Workers AI System One decision models such as Clef no longer require `CLOUDFLARE_ACCOUNT_ID` when the configured base URL has no `<account>` placeholder, and can read unwrapped System One responses from proxies ([#21462](https://github.com/can1357/oh-my-pi/pull/21462) by [@asuffield](https://github.com/asuffield)).
- Antigravity CLI sessions now keep the active conversation when stale or uneventful tool results are pruned, preventing history replay from truncating the latest prompt ([#21491](https://github.com/can1357/oh-my-pi/issues/21491)).
- Requests rejected by Google Vertex’s 30 MB size limit now trigger context compaction instead of ending the session, including when OpenRouter relays the error.
- A failed request whose error carries no message (an Anthropic `error` frame without a payload, an error with an empty message, a thrown `undefined`) now reports a cause, naming the provider, HTTP status and error code, instead of an empty error ([#21436](https://github.com/can1357/oh-my-pi/pull/21436) by [@Xytronix](https://github.com/Xytronix))

## @oh-my-pi/browser-relay

### Added

- Track Chrome downloads started in popups and new tabs, and wait for a specific file by name. The extension now requests Chrome’s `contentSettings` permission so a site can download multiple files without prompting.

### Fixed

- Tabs that open a PDF or another extension’s page no longer stay hidden until their URL changes. Once the page loads, omp reports the tab’s destination to the agent.

## @oh-my-pi/pi-catalog

### Breaking Changes

- `ThinkingCapability` now holds both directions: `{ enable?, disable? }`. The former shape is now `ThinkingEnableCapability`. `ThinkingDisableCapability` records a learned off switch and its probe evidence. `writeThinkingCapability` merges the given half into the stored row. Rows saved in the former shape still load as `enable`.

### Added

- Added `thinking.dialectUnverified` for reasoning `openai-completions` models whose host dialect is not established by an endpoint type, catalog provider, known host, or a `thinkingFormat`/`reasoningDisableMode` rule or setting (loopback hosts included). `applyThinkingCapability` and `withThinkingCapability` now apply learned controls to these models too, narrowing a known ladder to the accepted levels and applying a learned off switch as `reasoningDisableMode`.
- Added `sglang` serving-engine rules: a custom provider with `providerType: "sglang"` (or `"vllm"`) sends thinking and effort through `chat_template_kwargs` (`thinking` and `enable_thinking` together, plus `reasoning_effort`) instead of a top-level `reasoning_effort`, so thinking off actually turns thinking off. Qwen 3.8 effort tiers now apply on SGLang too; GPT-OSS keeps top-level `reasoning_effort`.
- Added serving-engine rules for TensorRT-LLM (`tensorrt-llm`), NVIDIA Dynamo (`dynamo`), LMDeploy (`lmdeploy`), MLX LM (`mlx-lm`), mistral.rs (`mistral.rs`), TabbyAPI (`tabbyapi`), KoboldCpp (`koboldcpp`), LocalAI (`localai`) and Xinference (`xinference`). Each sends thinking on/off and effort the way that engine reads them: template kwargs for Dynamo, LMDeploy, MLX LM, TabbyAPI and LocalAI; a top-level `reasoning_effort` (`none` to turn thinking off) for TensorRT-LLM, mistral.rs and KoboldCpp; and a top-level `enable_thinking` switch for Xinference. MLX LM requests omit `tool_choice`, which its server ignores, and mistral.rs requests do not ask for streamed usage.
- Added `@oh-my-pi/pi-catalog/compat/endpoint-detection`, which identifies the serving engine or gateway behind a provider endpoint from GET requests only (`/models` plus a few engine-specific routes; no inference requests). It uses the `detect` rules in each provider's rules file and caches the result per provider and base URL: 7 days when an engine was detected, 1 day otherwise.
- Added `endpointTypes()` to `@oh-my-pi/pi-catalog/compat/providers`: the engine and gateway ids a custom provider can name as its endpoint type, declared by `endpoint-type` in each provider's rules file, and `endpointTypeAliases()` for other engine names that serve the same wire (`aphrodite` → `vllm`).
- Added GitHub Copilot’s long-context (`-1m`) models with published per-token pricing. The corresponding base models now use Copilot’s default-tier prompt limits ([#21320](https://github.com/can1357/oh-my-pi/pull/21320) by [@eggpeat](https://github.com/eggpeat)).
- Added GigaAM Multilingual v2 (`local/gigaam-multilingual-v2`), a local dictation model that supports 21 languages ([#21425](https://github.com/can1357/oh-my-pi/pull/21425) by [@CherkaSSH](https://github.com/CherkaSSH)).

### Changed

- Set `gemini-4-neon` as the default model for the `google` and `google-vertex` providers.
- Renamed the Google authentication option to “Gemini API key” and used the same label for connected accounts.

### Fixed

- Muse Spark 1.3, Muse Wonder, and Muse Ember on OpenRouter now omit the oldest images as needed to stay within Google Vertex’s 30 MB request limit instead of failing.
- Fixed GitHub Copilot model discovery to honor cache-read and cache-write pricing, batch sizes, limited-time discounts, supported API endpoints, and reasoning capabilities and effort levels. Also corrected cache-write pricing, output limits, and reasoning effort levels for bundled models, including Kimi K3, MAI Code 1.1 Flash, MAI Code 2, and Gemini 4 ([#21320](https://github.com/can1357/oh-my-pi/pull/21320) by [@eggpeat](https://github.com/eggpeat)).
- ai& models now display their upstream model names, with descriptions shown separately in model details.
- Fixed `400 unsupported_model` errors for Command Code’s Tencent Hy4 Flash by routing requests to its chat completions endpoint ([#21374](https://github.com/can1357/oh-my-pi/issues/21374)).
- GLM-5.3 and GLM-5.4 on the Zhipu coding plan now stream tool calls and support the full 131,072-token output limit, matching GLM-5.2 ([#21390](https://github.com/can1357/oh-my-pi/pull/21390) by [@abilliontokens](https://github.com/abilliontokens)); Z.AI `glm-5.3-flash` also uses GLM-5.2's reasoning-effort dialect ([#21500](https://github.com/can1357/oh-my-pi/pull/21500) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Corrected long-context pricing for `gpt-6.2-sol-healthcare`, `gpt-6.2-astra-healthcare`, and `gpt-6.1-sol-healthcare`: above 272,000 input tokens, input and cache rates are doubled and output rates are 1.5×. Removed the unsupported long-context cache-write charge for `gpt-6-astra-healthcare`.
- Web searches from `gpt-6.2-sol-healthcare`, `gpt-6.2-astra-healthcare`, `gpt-6.1-sol-healthcare`, and `gpt-6-astra-healthcare` now use the healthcare models’ dedicated clinical index instead of searching the general web through `gpt-6-luna`.

## @oh-my-pi/pi-coding-agent

### Breaking Changes

- `/slow` now toggles slow mode without arguments and accepts `on` or `off`. Use `/session info` to check slow mode and the fast tier; `/slow status` was removed.
- Replace `images.autoResize: false` with `images.noAutoResize: true` to keep attachments at their original size. Images resize by default, and the old setting is not migrated ([#18196](https://github.com/can1357/oh-my-pi/issues/18196), [#20432](https://github.com/can1357/oh-my-pi/pull/20432) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Browser `select()` now returns the selected option as `{value, label, index}`, `null` when none is selected, or an array of option objects for a multi-select, instead of an array of values.
- RPC `switch_session` now takes `sessionId` instead of `sessionPath`, using the same ID lookup as `--resume <id>`.

### Added

- An opt-in `input.confirmExit` gate (off by default) for the exit chord on an empty editor: `double` asks for a second `Ctrl+D` within a short window (like double `Ctrl+C`), and `confirm` shows a yes/no dialog whose default keeps the session ([#21378](https://github.com/can1357/oh-my-pi/issues/21378), [#21465](https://github.com/can1357/oh-my-pi/pull/21465) by [@koeria](https://github.com/koeria))
- Pasted credentials become lock chips before entering the draft. Save them by name for `@s:` autocomplete, or leave the name blank for a session-only secret. Manage saved IDs with `/secrets` or `omp secrets`. `secrets.enabled: on` also scans configured and credential-shaped values; `off` disables protection.
- Images, videos, pasted text, model tags, skills, mentions, and secrets keep their chips through the editor, queue, transcript, and RichText clipboard in omp and Tern. Numbered chips show the icon before `#N` and stay colored inside inline code.
- Replies can cite attachments, pasted blocks, and tagged models as `$$IMG1$$`, `$$VID1$$`, `$$ATT1$$`, or `$$MDL1$$`; they render as chips whose hover card previews the image, block, or model in Tern. Short pastes collapsed while drafting now send as plain text.
- Set a provider's `type` in `models.yml` to a serving engine (`vllm`, `sglang`, `tensorrt-llm`, `dynamo`, `lmdeploy`, `mlx-lm`, `mistral.rs`, `tabbyapi`, `koboldcpp`, `localai`, `xinference`, `llama.cpp`, `lm-studio`, or `ollama`) or gateway (`litellm` or `openrouter`) to give a custom-named endpoint that engine's or gateway's model rules, such as how thinking is turned off; `api` then defaults to `openai-completions`. Custom-named `ollama` and `lm-studio` discovery providers now get their engine's rules too, and a provider named after an engine (`vllm-fast`, `acme-sglang`) gets its rules without `type`. An unknown `type` or `compat.reasoningDisableMode` maps to the closest known value with a warning (`vLLM` → `vllm`, `aphrodite` → `vllm`, `none` → `none-effort`) instead of failing the file. `compat.thinkingFormat` now accepts `kimi` and `chat-template`.
- Custom OpenAI-compatible providers without a `type` now have their serving engine or gateway detected. Detection uses only GET requests with the provider's own credentials: `/models`, plus a few engine-specific routes when the model list doesn't identify the server. The provider then follows that engine's rules, as if `type` were set. Results are cached per provider and base URL for 7 days, or 1 day when nothing matched. Set `type` to skip detection or override its result.
- Reasoning models on custom OpenAI-compatible providers with no type, detected engine, or known host now learn their thinking controls from the server. The first request with thinking off sends 5 small probes at once (one per off encoding) and uses the first one that actually stops reasoning. The first request with a thinking level checks the model's own levels in the format the catalog resolved. Each direction is probed once per endpoint and model and cached in `models.db` for 30 days. To skip probing, set `type`, `compat.thinkingFormat`, or `compat.reasoningDisableMode`.
- Use `/sampling temperature|top_p|top_k <value>` to set a sampling override saved with the current session. `/sampling` shows all three values; use `default` to clear an override.
- `omp wm-bench` estimates models' reliable working-memory span by filtering and sorting progressively larger shuffled lists of up to 6,000 Korean and Chinese names, bisecting the cutoff and anchoring against measured open models.
- `omp size-bench` estimates model parameter count, dense/MoE equivalents, refusal deflation, and frequency-tier recall using incompressible Wikidata founding years and Project Gutenberg next-word memorization, calibrated on 30 open-weight models.
- Windows release executables and native addons now carry timestamped Authenticode signatures. GitHub release binaries can be verified against an attested checksum manifest with a detached signature (`SHA256SUMS.txt.p7s`).
- Eligible text changes made through Bash and eval now appear as Edit or Write cards and are preselected by `/commit` and `commit.draft()` in the destination Git worktree, including sibling worktrees and Git-backed ovnfs checkouts. This covers new files and writes by any program on Linux, and by Python, Node or Bun elsewhere. Ignored files, sensitive paths, binaries and files over 4 MiB are skipped. `ovnfs apply`, `land` and `pull` also record net text changes with a compatible ovnfs daemon.
- Use `/model` or `/switch` to change the session model, or `--model` to choose it at startup. All three accept service-tier suffixes such as `opus:fast` alongside thinking levels. The TUI commands share a picker with tier and thinking controls and still complete role aliases. `@model` and `^model` mentions can set a subagent's tier, including `:std` to override `/fast`; unsupported tiers are rejected for startup and left as plain text in mentions.
- Browser `tab.form(selector?)` summarizes form fields, labels, current values, choices and submit buttons without raw HTML and masks passwords. Browser `fill` and `type` also verify submitted values for custom controls such as date pickers and warn when the values remain unchanged.
- Browser clicks and double-clicks can wait for overlays to clear with `waitUnobscured`, including frame and element-handle clicks. Blocked clicks and inputs identify the covering element or dialog when possible.
- Browser calls report in-page dialogs as they appear. Use `tab.pageDialogs()` to list open dialogs or `tab.onDialog(fn)` inside `tab.run` to handle new ones. On macOS, browser calls also report native Chrome prompts with their text and buttons; use `browser.chromeDialogs()` to list them and `browser.answerChromeDialog()` to answer or dismiss them.
- `tab.act` opens hover menus as needed and accepts parent-qualified targets. `tab.observe()` provides paths for menu items and duplicate names so you can target the right element.
- `tab.waitForDownload()` accepts a destination folder and filename, and `tab.fetchFile()` saves a URL using the page's session. Download results report filenames, final URLs, MIME types, and completion, interruption or blocking details. PDFs opened in Chrome's viewer are saved as downloads, and downloads without an active wait report where they were saved. In relay mode, `browser.allowDownloads(origin)` permits multiple downloads for a site; download waits request that permission automatically and report when Chrome still blocks it.
- `omp stats --predictions` reports how often you accepted composer alternatives in saved sessions.
- The `usage` status segment shows how many accounts for the active model are quota-limited and when they reset. `/usage` lists the affected accounts as exhausted until reset.
- `completion(model="@<role>")` runs a configured model role: the first available model it lists answers; `retry.fallbackChains` entries are tried on failure ([#21263](https://github.com/can1357/oh-my-pi/issues/21263), [#21497](https://github.com/can1357/oh-my-pi/pull/21497) by [@JamieJ5926](https://github.com/JamieJ5926))
- SDK sessions using `restrictToolNames` can opt in to tools from their bound extensions with `allowRestrictedExtensionTools: true`, including same-name overrides and restricted subagents. These tools start active only when listed in `toolNames` ([#20291](https://github.com/can1357/oh-my-pi/issues/20291)).
- The prompt editor now supports redo outside Vim mode. The default shortcut is `Ctrl+^`, configurable with `tui.editor.redo` ([#20587](https://github.com/can1357/oh-my-pi/issues/20587), [#20712](https://github.com/can1357/oh-my-pi/pull/20712) by [@softsock](https://github.com/softsock)).
- Launchers can supply their own session UUID with `--session-id` or RPC `open_session` to open an existing session or create it if missing. The CLI also accepts the ID with `--fork` and `--no-session`, and RPC `new_session` accepts a caller-supplied `sessionId`.
- Set `providers.openaiExternalWebAccess: false` to limit OpenAI API web search to cached results without live page fetches. Healthcare models then search only their clinical index.
- MCP elicitation forms display server-provided choice labels and render Markdown emphasis and code in messages ([#21195](https://github.com/can1357/oh-my-pi/pull/21195) by [@akainth015](https://github.com/akainth015)).
- Added `local/gigaam-multilingual-v2` for local dictation in 21 languages, including Russian, Kazakh, Uzbek and Tatar, with punctuation ([#21425](https://github.com/can1357/oh-my-pi/pull/21425) by [@CherkaSSH](https://github.com/CherkaSSH)).
- `/resume` shows the provider and model of each session's last reply when available and lets you search by either ([#20513](https://github.com/can1357/oh-my-pi/pull/20513) by [@thekitaev](https://github.com/thekitaev)).
- Native frontends distinguish queued steering messages from messages waiting for the turn to yield with send and clock icons ([#21442](https://github.com/can1357/oh-my-pi/pull/21442) by [@Xytronix](https://github.com/Xytronix)).
- Native frontends preview images when you hover over their read rows, even when the image gallery is collapsed.
- ACP `tool_call` updates carry the call's intent label as `_meta.intent` (live and on session load), so clients can show it beside command and eval titles that otherwise hide it ([#21517](https://github.com/can1357/oh-my-pi/pull/21517) by [@aiguy110](https://github.com/aiguy110)).
- `prewalk.escalateTimeoutMs` (default 1000) sets how long `prewalk.auto: escalate` waits for the judge, so a judge slower than a second can still move tasks to the planning model ([#21432](https://github.com/can1357/oh-my-pi/pull/21432) by [@akhosravian](https://github.com/akhosravian))

### Changed

- A turn that loops in its reasoning is now recovered within the model request. If it still fails, the session retries the unchanged turn without adding a hidden redirect message.
- When Gemini plans for 64 headers without calling a tool, the reasoning is now kept and the turn continues within the same model request. It is no longer discarded and restarted, and no "Interrupted … planning headers" notice is shown.
- Independent tool calls in the same model reply now run in parallel. Calls that depend on earlier work still wait for it, so searches see earlier shell and file edits while unrelated tools can proceed.
- The shell's `find` walks large directory trees up to 1.8× faster.
- The eval commit helper can amend any commit that was `HEAD` when the draft was made, including your own commits. It refuses to amend if `HEAD` has since moved.
- The model switcher lists display names and shows exact `provider/id` identifiers in tooltips and in the highlighted model's thinking bar.
- Native frontends show filenames in multi-file read and edit headers instead of just a file count.
- Background Bash and eval jobs use readable IDs such as `cargo-build` and `eval-py`, with numeric suffixes for repeats.
- The all-projects `/resume` view ranks sessions by recency or search relevance rather than grouping them by folder. Each result still names its folder, and compatible Tern clients can scroll large session lists more quickly.
- Bash `pgrep`, `pkill` and `pidwait` treat unquoted pattern words as a single phrase rather than matching each word separately.
- Grouped providers in `/login` now show whether any of their sign-in methods is connected.

### Fixed

- Edits now preview and apply the final patch even when the provider skips or revises streamed arguments, instead of failing with “Missing file target” or writing a stale edit.
- The TUI no longer crashes when `read` displays a semicolon-separated path list starting with a URL or a URL result with non-URL details ([#21579](https://github.com/can1357/oh-my-pi/issues/21579)).
- Mid-prompt skill autocomplete, including after `/queue`, now uses command history to break ties between equally good matches ([#21578](https://github.com/can1357/oh-my-pi/issues/21578)).
- The full-screen `/btw` history view keeps the keys when a question or approval opens behind it, so Esc still closes it and the prompt takes the keys afterwards instead of the TUI appearing frozen ([#21573](https://github.com/can1357/oh-my-pi/issues/21573)).
- The usage status-line segment shows the Claude subscription plan (e.g. `Max 20x`) when the plan is only in the report metadata ([#21537](https://github.com/can1357/oh-my-pi/issues/21537), [#21549](https://github.com/can1357/oh-my-pi/pull/21549) by [@JamieJ5926](https://github.com/JamieJ5926))
- A `skill://` read of a name no loaded skill owns no longer rebuilds the base system prompt, so rule and context file edits made on disk no longer invalidate the prompt cache ([#21526](https://github.com/can1357/oh-my-pi/issues/21526), [#21535](https://github.com/can1357/oh-my-pi/pull/21535) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Thinking off now stops reasoning for models such as DeepSeek V4.1 Flash on a hosted SGLang app whose engine cannot be detected. These models no longer keep reasoning because they were sent `reasoning_effort: "low"`.
- `omp if-bench` no longer aborts a turn solely because the model reuses reasoning vocabulary; exact repetition still trips the loop guard.
- `/dirs` shows the workspace directories in a "Workspace Directories" report that stays visible and can be copied, instead of a status toast that expired ([#21536](https://github.com/can1357/oh-my-pi/issues/21536)).
- Repeated `/restart` on Windows no longer leaves old OMP processes holding memory. The terminal stays attached until you quit ([#21544](https://github.com/can1357/oh-my-pi/issues/21544)).
- Esc closes `/settings` and returns input to the waiting prompt even if a question or selector opened behind it ([#21522](https://github.com/can1357/oh-my-pi/issues/21522)).
- Incoming IRC messages reach busy agents immediately in `interruptMode: wait` by moving running Bash or eval work to the background.
- `fd --prune` lists matching directories and skips only their contents.
- Chrome relay download helpers now find downloads started in popups or new tabs and report what they saw on timeout instead of hanging or returning an empty list.
- Printing browser tab, frame or element handles in JavaScript eval shows a short identifier instead of listing every helper method.
- Browser calls that exceed their time budget now raise a catchable eval error identifying the call and its time limit instead of hanging the cell.
- Interrupting JavaScript eval during a host call now preserves JavaScript globals. Eval reports which call was interrupted and whether state survived. On Windows, cancelling or timing out a Python cell now interrupts it without immediately discarding the kernel and its variables ([#20716](https://github.com/can1357/oh-my-pi/issues/20716)).
- Chrome relay tabs stay attached to the session when they visit PDF viewers, browser pages or other extension pages. Errors identify the current destination, navigation helpers still work, and normal browser control resumes on a supported page.
- Reopening a named browser tab reports its current URL and title, and `browser.targets()` lists each Chrome tab only once across relays.
- `omp browser-relay install --profile <dir>` installs into the requested profile even if the extension is already installed in another profile ([#21456](https://github.com/can1357/oh-my-pi/issues/21456)).
- Nerd Font symbols are restored after startup in Tern and after the icon handshake in Glyph Protocol terminals such as Rio.
- Stale hashline edits show where anchored lines moved or changed and reject edits aimed at an old line number that now points to unrelated text ([#17874](https://github.com/can1357/oh-my-pi/issues/17874)).
- Local multilingual Whisper detects the spoken language when `stt.language` is unset instead of defaulting to English ([#17409](https://github.com/can1357/oh-my-pi/issues/17409)).
- Approving a plan with too little context to compact now runs it on the intended execution model. Manual compaction and compact-first model switching report “Nothing to compact” as a warning rather than a failure ([#21409](https://github.com/can1357/oh-my-pi/issues/21409)).
- `omp models` and `omp models find` no longer execute `!command` credentials or headers while listing models. `omp models refresh` still executes them ([#21217](https://github.com/can1357/oh-my-pi/pull/21217) by [@dev-dami](https://github.com/dev-dami)).
- Mounted tool output reaches pipes and redirects in full, and reading spilled logs preserves long single-line output without requiring `:raw` ([#21396](https://github.com/can1357/oh-my-pi/issues/21396), [#13947](https://github.com/can1357/oh-my-pi/pull/13947) by [@pedropaulovc](https://github.com/pedropaulovc)).
- Python installed through proto now works in `omp setup python --check` and Python eval ([#21364](https://github.com/can1357/oh-my-pi/issues/21364), [#21418](https://github.com/can1357/oh-my-pi/pull/21418) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- ACP prompts return a JSON-RPC error when the final provider request fails instead of reporting a successful turn ([#11644](https://github.com/can1357/oh-my-pi/issues/11644), [#21417](https://github.com/can1357/oh-my-pi/pull/21417) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- The Bash tool advertises its effective timeout ceiling so the model can request valid timeouts ([#21328](https://github.com/can1357/oh-my-pi/issues/21328), [#21381](https://github.com/can1357/oh-my-pi/pull/21381) by [@koeria](https://github.com/koeria)).
- Advisors paused by quota limits resume queued reviews without losing their conversation when credentials become available. Advisor configuration also warns about unavailable models and preserves the existing selection until you replace it ([#20551](https://github.com/can1357/oh-my-pi/issues/20551), [#21145](https://github.com/can1357/oh-my-pi/pull/21145) by [@J4ck1e2000](https://github.com/J4ck1e2000), [#21144](https://github.com/can1357/oh-my-pi/pull/21144) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- Background job notices show deadlines without implying jobs have stopped, and the transcript distinguishes failed and cancelled jobs from successful ones ([#21227](https://github.com/can1357/oh-my-pi/issues/21227), [#21250](https://github.com/can1357/oh-my-pi/pull/21250) by [@Bensonluo](https://github.com/Bensonluo), [#21357](https://github.com/can1357/oh-my-pi/issues/21357)).
- TTSR rules inspect the replacement text in batch edits, so removing blocked text no longer triggers a rule and multiline replacements are checked correctly ([#21261](https://github.com/can1357/oh-my-pi/pull/21261) by [@eggpeat](https://github.com/eggpeat)).
- Automatic context compaction respects provider retry settings and quota reset waits on the final fallback without compounding retries ([#21137](https://github.com/can1357/oh-my-pi/pull/21137) by [@Maziar123](https://github.com/Maziar123)).
- Typing in the `/marketplace` plugin picker filters the plugin list to the names you type, including plugins below the first page ([#21395](https://github.com/can1357/oh-my-pi/issues/21395), [#21494](https://github.com/can1357/oh-my-pi/pull/21494) by [@JamieJ5926](https://github.com/JamieJ5926))
- ACP keeps plan mode active if the client cannot show approval forms. When the client supports them, approval waits as long as needed without opening duplicate dialogs ([#11686](https://github.com/can1357/oh-my-pi/issues/11686), [#20424](https://github.com/can1357/oh-my-pi/pull/20424) by [@JamieJ5926](https://github.com/JamieJ5926), [#21296](https://github.com/can1357/oh-my-pi/issues/21296)).
- Hindsight no longer injects memories mid-session after a failed first-turn recall, and it retains unsaved turns when the session ends, including sessions shorter than the auto-retain interval ([#21424](https://github.com/can1357/oh-my-pi/issues/21424), [#21426](https://github.com/can1357/oh-my-pi/pull/21426) by [@pedropaulovc](https://github.com/pedropaulovc), [#21290](https://github.com/can1357/oh-my-pi/pull/21290) by [@enieuwy](https://github.com/enieuwy)).
- `wait` returns promptly when a background job finishes or the wait is cancelled, even if the background service is still connecting ([#16303](https://github.com/can1357/oh-my-pi/issues/16303)).
- ACP tool permission requests emit `tool_approval_requested` and `tool_approval_resolved` so extensions can track pending approvals ([#18637](https://github.com/can1357/oh-my-pi/issues/18637)).
- Steering a vibe worker as it yields no longer stops it, and `/pause` reports readiness when only paused workers remain ([#16490](https://github.com/can1357/oh-my-pi/issues/16490), [#17381](https://github.com/can1357/oh-my-pi/issues/17381), [#21143](https://github.com/can1357/oh-my-pi/pull/21143) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- Linux headless browsers configured to present as Windows now report x86 and Windows 11 consistently in client hints ([#15979](https://github.com/can1357/oh-my-pi/issues/15979)).
- Chromium input helpers report when a field or checkable control does not retain the requested value ([#16356](https://github.com/can1357/oh-my-pi/issues/16356), [#21141](https://github.com/can1357/oh-my-pi/pull/21141) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- `tab.run` preserves the original error if cleanup fails, stops pending navigation that would stall cleanup, and reports meaningful messages for non-`Error` failures without killing the tab worker. A custom `page.on("dialog")` listener can handle a dialog before the default handler ([#16617](https://github.com/can1357/oh-my-pi/issues/16617)).
- `find` searches a single named file in full and reports an error if it is too large to search, rather than returning misleading partial results or no matches ([#16027](https://github.com/can1357/oh-my-pi/issues/16027), [#16114](https://github.com/can1357/oh-my-pi/pull/16114) by [@yuzu-octopus](https://github.com/yuzu-octopus)).
- Prompt-cache warming no longer incurs unnecessary requests after context rewrites or after a resumed subagent finishes ([#20898](https://github.com/can1357/oh-my-pi/issues/20898), [#21385](https://github.com/can1357/oh-my-pi/issues/21385)).
- When XDG directories are enabled, configuration migration and task caching respect them, preserving completed migration reviews ([#21388](https://github.com/can1357/oh-my-pi/pull/21388) by [@Parsifa1](https://github.com/Parsifa1)).
- The first snapcompact run no longer freezes the TUI, and switching a snapcompacted session to a text-only model preserves your recent instructions ([#21366](https://github.com/can1357/oh-my-pi/issues/21366), [#8792](https://github.com/can1357/oh-my-pi/issues/8792), [#21146](https://github.com/can1357/oh-my-pi/pull/21146) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Sessions without an agent ID no longer see other agents' evicted background-job records ([#21268](https://github.com/can1357/oh-my-pi/pull/21268) by [@eggpeat](https://github.com/eggpeat)).
- Bash still refuses the broad `pkill -f .` pattern when zombie processes or empty command lines are present ([#21318](https://github.com/can1357/oh-my-pi/pull/21318) by [@sjawhar](https://github.com/sjawhar)).
- Marketplace plugins load their dependencies after install or upgrade. `omp plugin doctor` reports missing marketplace dependencies, and `--fix` installs them ([#16602](https://github.com/can1357/oh-my-pi/issues/16602), [#19977](https://github.com/can1357/oh-my-pi/pull/19977) by [@JamieJ5926](https://github.com/JamieJ5926)).
- `browser.open` tolerates slow Chromium startup and reports when Chrome exits before it can connect ([#21292](https://github.com/can1357/oh-my-pi/issues/21292)).
- Extensions that preserve the base system prompt no longer cause the first request to repeat the full tool inventory ([#21168](https://github.com/can1357/oh-my-pi/issues/21168)).
- ACP clients receive progress and results on the original `task` call when a completed background agent is messaged and starts another run ([#21169](https://github.com/can1357/oh-my-pi/issues/21169)).
- Home and End in `/resume` jump to the first and last session.
- Skill descriptions reach the system prompt in full so truncation does not remove trigger phrases ([#15598](https://github.com/can1357/oh-my-pi/issues/15598), [#21105](https://github.com/can1357/oh-my-pi/pull/21105) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Edits to files over 4 MB no longer stall on syntax analysis. The editor also accepts quoted `Replace Block` patches and handles CRLF patch payloads without writing stray carriage returns ([#21323](https://github.com/can1357/oh-my-pi/issues/21323), [#21251](https://github.com/can1357/oh-my-pi/pull/21251) by [@eggpeat](https://github.com/eggpeat)).
- Model selection hides Claude on Vertex models when the project or location needed to build their request URL is missing. Vertex Gemini models are unaffected ([#21158](https://github.com/can1357/oh-my-pi/pull/21158) by [@sjawhar](https://github.com/sjawhar)).
- `/restart` and OSC 7577 session restore preserve the active working directory instead of reusing a stale startup path ([#21257](https://github.com/can1357/oh-my-pi/pull/21257) by [@eggpeat](https://github.com/eggpeat)).
- With `images.describeForTextModels` enabled, new prompt images are described in the current turn instead of being replaced with omission placeholders ([#21280](https://github.com/can1357/oh-my-pi/issues/21280)).
- Reading an `arxiv.org/pdf/<id>` URL returns the full paper text again ([#21297](https://github.com/can1357/oh-my-pi/pull/21297) by [@Xytronix](https://github.com/Xytronix)).
- The prompt composer keeps attachment chips, borders and the status line visible when space is tight. Spellcheck and autocorrect no longer affect skill, mention or attachment chips ([#21288](https://github.com/can1357/oh-my-pi/issues/21288), [#21377](https://github.com/can1357/oh-my-pi/pull/21377) by [@aleister1102](https://github.com/aleister1102)).
- `ast_edit` calls with a JSON-encoded `paths` value no longer crash the transcript or prevent sessions from resuming ([#21343](https://github.com/can1357/oh-my-pi/issues/21343)).
- New Hindsight seed mental models get a full refresh every Sunday at 03:00 UTC to limit growth from incremental updates. This requires Hindsight 1.1 or later; existing models keep their schedules ([#21353](https://github.com/can1357/oh-my-pi/pull/21353) by [@enieuwy](https://github.com/enieuwy)).
- Clearing the artifact cache from `/debug` removes only artifact directories from sessions unused for 30 days and preserves session transcripts ([#21361](https://github.com/can1357/oh-my-pi/issues/21361)).
- Persistent headless and WebKit tabs can close when idle after you leave their session. Forks and branches retain them, and Chrome relay tabs stay open ([#21359](https://github.com/can1357/oh-my-pi/issues/21359), [#21386](https://github.com/can1357/oh-my-pi/pull/21386) by [@joesphan](https://github.com/joesphan)).
- A subagent or `/tan` clone named after a session folder entry (`local`, `mcp`, …), a Windows device name, or another agent in different letter case now gets a numbered id such as `local-2`, so a failed `/tan` start no longer deletes the session's `local://` files ([#21518](https://github.com/can1357/oh-my-pi/pull/21518) by [@sjawhar](https://github.com/sjawhar))
- Subagent ids are cleaned to letters, digits, `-` and `_` (a task named `my task` gets the id `mytask`), and a nested subagent no longer reuses the id of an earlier child of its parent ([#21518](https://github.com/can1357/oh-my-pi/pull/21518) by [@sjawhar](https://github.com/sjawhar))
- The agent no longer re-reads an image file you attached just to look at it ([#21458](https://github.com/can1357/oh-my-pi/pull/21458) by [@koeria](https://github.com/koeria))
- `models.yml` `discovery:` providers and extension providers now refetch their model list once it is 2 hours old, like built-in providers, so a model they start serving reaches new sessions and the model picker within hours instead of staying hidden for up to a day ([#21441](https://github.com/can1357/oh-my-pi/pull/21441) by [@Xytronix](https://github.com/Xytronix))
- A failure to list the processes a session's bash calls left running no longer ends the run without its `session_stop` hooks and the other end-of-run steps; the leftover reminder and session-end cleanup are skipped with a warning instead ([#21435](https://github.com/can1357/oh-my-pi/pull/21435) by [@Xytronix](https://github.com/Xytronix))
- The push-to-talk microphone glyph shows again in the prompt while recording, also with the hardware cursor (`showHardwareCursor`, the default) and in Vim normal mode, and the hardware cursor stays hidden meanwhile ([#21422](https://github.com/can1357/oh-my-pi/pull/21422) by [@kml93](https://github.com/kml93))
- The plugin settings detail shortens a marketplace plugin's install path from the OS home directory, so native Windows shows `~/.omp/...` instead of a full `C:\Users\...` path ([#21397](https://github.com/can1357/oh-my-pi/pull/21397) by [@jchanghong023](https://github.com/jchanghong023))
- Python discovery on Windows skips the Microsoft Store `python.exe`/`python3.exe` execution aliases, so venv setup no longer fails and Eval no longer selects an interpreter that opens the Store ([#21401](https://github.com/can1357/oh-my-pi/pull/21401) by [@jchanghong023](https://github.com/jchanghong023))
- On Windows, a redirected file's stream label no longer mixes `\` and `/` in its path, showing the file with the host's separators ([#21403](https://github.com/can1357/oh-my-pi/pull/21403) by [@jchanghong023](https://github.com/jchanghong023))
- `/fast` and `/ultrafast` TUI autocomplete again show whether Fast or Ultrafast is on, instead of only the static description ([#21404](https://github.com/can1357/oh-my-pi/pull/21404) by [@jchanghong023](https://github.com/jchanghong023))
- `omp mv` no longer fails on a stale or partially written session draft marker left by a crashed session, and no longer reads dead sessions' markers ([#21398](https://github.com/can1357/oh-my-pi/pull/21398) by [@jchanghong023](https://github.com/jchanghong023))
- The status line's active-time meter and spinner stop when the session reports idle, even if no `agent_end` reaches the UI, instead of counting up for the rest of the session ([#21399](https://github.com/can1357/oh-my-pi/pull/21399) by [@jchanghong023](https://github.com/jchanghong023))

## @oh-my-pi/pi-mnemopi

### Fixed

- Fixed an issue where a single memory rejected by a hosted embedding provider could prevent other memories in the batch from being embedded and block switching embedding models. Rejected memories remain searchable by keyword and are retried only when their text or the embedding model changes ([#21162](https://github.com/can1357/oh-my-pi/issues/21162)).

## @oh-my-pi/pi-natives

### Breaking Changes

- `TouchOwner` now receives file reports directly from `TouchSession`. `reportTouch()` and the JSON touch socket protocol have been removed.
- `TouchSession` and `ShellFilesystem.onFileChange` now use the destination Git worktree’s ignore rules rather than the launch directory’s and skip writes outside Git worktrees. `resolveTouchScope()` and `TouchScope` have been removed; hosts can supply `FileChangePrivacy` to protect relocated state and session files.
- `resolveSnapcompactFont()` now returns a promise. Font lookup no longer blocks the caller, and the first lookup reads less font data ([#21366](https://github.com/can1357/oh-my-pi/issues/21366)).

### Added

- Windows native addons for x64 and ARM64, including the addon embedded in standalone `omp.exe`, now carry timestamped Authenticode signatures from Stencil Labs, Inc.
- `PI_DISABLE_TIMEOUT_BUILTIN` makes the shell's `timeout` run the system binary instead of the built-in, like `PI_DISABLE_NOHUP_BUILTIN` does for `nohup` ([#21503](https://github.com/can1357/oh-my-pi/pull/21503) by [@koeria](https://github.com/koeria))
- Hosts can pass a `ShellDeadline` as the `deadline` option to `Shell.run` and pause or resume it without counting paused time against the run.
- `ShellFilesystem.onFileChange` now reports file changes made by programs launched from the shell: the entire process tree on Linux when seccomp tracking is available, and Python, Node.js, and Bun processes on other platforms via `PI_TOUCH_SOCK`. Hosts can use `TouchSession` to receive reports and `hasSeccompTracking()` to check availability.

### Changed

- Unlabeled edges in Mermaid flowcharts and state diagrams now take a straighter route when one is available at the same length ([#21131](https://github.com/can1357/oh-my-pi/pull/21131) by [@loishi](https://github.com/loishi)).

### Fixed

- Fixed SIXEL table charts and other images with a transparent top edge appearing blank in Zellij ([#21524](https://github.com/can1357/oh-my-pi/issues/21524)).
- The commit helper now honors `GIT_CONFIG_GLOBAL` for commit identity and hook configuration and runs hooks with the same `GIT_EXEC_PATH` and Git executable search order as `git commit`. This prevents affected formatter hooks from staging unselected files during selective commits ([#19819](https://github.com/can1357/oh-my-pi/issues/19819), [#20214](https://github.com/can1357/oh-my-pi/pull/20214) by [@JamieJ5926](https://github.com/JamieJ5926), [#21464](https://github.com/can1357/oh-my-pi/issues/21464)).
- Fixed crashes and corrupted superscripts or subscripts after emphasized punctuation in `renderHtml` and `Reader` ([#21265](https://github.com/can1357/oh-my-pi/pull/21265) by [@eggpeat](https://github.com/eggpeat)).
- The built-in `sed` now treats escaped dollar signs and carets in regular expressions as literal characters rather than anchors ([#21351](https://github.com/can1357/oh-my-pi/issues/21351)).
- For background jobs launched as `env VAR=… program &`, `$!` now returns the program’s OS process ID so it can be passed to tools such as `o2ctl services add`. Other `env` forms and `xargs` or `find -exec` jobs still return virtual process IDs ([#21161](https://github.com/can1357/oh-my-pi/issues/21161), [#21235](https://github.com/can1357/oh-my-pi/pull/21235) by [@koeria](https://github.com/koeria)).
- On Windows, `press()` no longer incorrectly returns `BackgroundUnavailable` for items in open WPF context menus or submenus when the app is already in the foreground ([#20177](https://github.com/can1357/oh-my-pi/pull/20177) by [@will-bogusz](https://github.com/will-bogusz)).
- `FileLock.release()` frees the lock at once on Unix, also while a child process forked meanwhile has not started its program yet, instead of leaving it held until then ([#21514](https://github.com/can1357/oh-my-pi/pull/21514) by [@sjawhar](https://github.com/sjawhar))

## @oh-my-pi/omptype

### Changed

- JSON Schema exports group literals without descriptions into a single `enum` in both mixed and all-literal unions. Literals with descriptions retain their own `const` branches ([#21311](https://github.com/can1357/oh-my-pi/pull/21311) by [@Xytronix](https://github.com/Xytronix)).

### Fixed

- Draft-07 JSON Schema exports now preserve property names and default values that contain schema keywords ([#21400](https://github.com/can1357/oh-my-pi/pull/21400) by [@yyydddkkk](https://github.com/yyydddkkk)).

## @oh-my-pi/snapcompact

### Breaking Changes

- `scanRenderability()`, `resolveShapeAndScan()`, and `frames()` now return promises because installed-font lookup no longer blocks the event loop. Update callers to await the results ([#21366](https://github.com/can1357/oh-my-pi/issues/21366)).

## @oh-my-pi/pi-tui

### Breaking Changes

- Moved `TerminalIdentity.glyphs` to `TerminalCapabilities.glyphs`. Glyph Protocol confirmations now notify `onCapabilities` listeners.

### Changed

- Improved terminal rendering speed and responsiveness, especially when scrolling or displaying Markdown, diffs, and full-screen transcripts ([#21365](https://github.com/can1357/oh-my-pi/pull/21365) by [@asuffield](https://github.com/asuffield)).

### Fixed

- Fixed multiline pastes in tmux with `extended-keys` enabled so they preserve line breaks without inserting stray characters or corrupting the display ([#21159](https://github.com/can1357/oh-my-pi/issues/21159)).
- Reactive values and effects now stop immediately if disposed during a refresh, such as when a `For` or `Index` list entry is removed ([#21248](https://github.com/can1357/oh-my-pi/pull/21248) by [@eggpeat](https://github.com/eggpeat)).
- Rex now shows desktop notification text instead of ringing the terminal bell and marks typos with colored wavy underlines ([#21313](https://github.com/can1357/oh-my-pi/pull/21313) by [@paulodearaujo](https://github.com/paulodearaujo)).
- Fixed inline images in Warp appearing as compressed strips by using the iTerm2 image protocol ([#21109](https://github.com/can1357/oh-my-pi/issues/21109), [#21238](https://github.com/can1357/oh-my-pi/pull/21238) by [@koeria](https://github.com/koeria)).

## @oh-my-pi/pi-utils

### Added

- Added `getForeignConfigReviewedPath()` and `getTaskAgentsCachePath()` to locate the migration review marker and task-agent cache, respectively, in their XDG directories ([#21388](https://github.com/can1357/oh-my-pi/pull/21388) by [@Parsifa1](https://github.com/Parsifa1)).

### Fixed

- A rate limit stated as hours and minutes ("will reset in 9 hours 45 minutes", as Devin words its per-model limits) now blocks the model or login, and sets the retry wait, for the minutes too instead of only the whole hours ([#21471](https://github.com/can1357/oh-my-pi/pull/21471) by [@will-bogusz](https://github.com/will-bogusz))


## What's Changed
* feat(coding-agent): classified bash output with a hand-weighted model in the shell by @H4vC in https://github.com/can1357/oh-my-pi/pull/21299
* feat(coding-agent): highlighted file contents and records in user bash runs by @JustasMasiulis in https://github.com/can1357/oh-my-pi/pull/21067
* feat(coding-agent): highlighted bash tool output by the execution that wrote it by @JustasMasiulis in https://github.com/can1357/oh-my-pi/pull/21068
* fix(kiro): stopped sending reasoning.mode with gpt effort by @roboomp in https://github.com/can1357/oh-my-pi/pull/21333
* feat(natives): straightened Mermaid flowchart edge staircases by @loishi in https://github.com/can1357/oh-my-pi/pull/21131
* fix(tui): decoded tmux re-encoded control bytes in bracketed paste by @roboomp in https://github.com/can1357/oh-my-pi/pull/21160
* fix(mnemopi): isolated embedding inputs a hosted provider refuses by @roboomp in https://github.com/can1357/oh-my-pi/pull/21170
* fix(task): report revived agent runs on the task call that spawned them by @roboomp in https://github.com/can1357/oh-my-pi/pull/21181
* fix(session): kept mount notice deduped under appending prompt overrides by @roboomp in https://github.com/can1357/oh-my-pi/pull/21182
* fix(mcp): label elicited enum choices with enumNames, and draw the message's Markdown by @akainth015 in https://github.com/can1357/oh-my-pi/pull/21195
* fix(coding-agent): respect owner filters when reading evicted jobs by @eggpeat in https://github.com/can1357/oh-my-pi/pull/21268
* docs(provider-quirks): fixed "overrideable" spelling by @Rinai-R in https://github.com/can1357/oh-my-pi/pull/21275
* test(stats): cover dashboard queries against a pre-aiu_nano schema by @koeria in https://github.com/can1357/oh-my-pi/pull/21277
* fix(browser): waited for a fresh shared chromium devtools endpoint by @roboomp in https://github.com/can1357/oh-my-pi/pull/21295
* fix(bash): kept plan proposals in the foreground until the user answers by @roboomp in https://github.com/can1357/oh-my-pi/pull/21298
* test(shell): stopped three tests from depending on their host by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21307
* test(natives): started the walk-drop test on a handshake, not a sleep by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21308
* test(builtins): made rsync's ownership tests hold as root by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21310
* feat(omptype): collapse a mixed union's literal members into one enum branch by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21311
* test(builtins): made rsync's timing and port tests hold on a busy host by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21316
* fix(builtins): stopped zombies and empty command lines from sparing pkill's guard by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21318
* test(builtins): gave builtins_test the library's crate features by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21321
* test(builtins): gave the unrelated-process test a child of its own by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21324
* fix(coding-agent): route startup artifacts through XDG by @Parsifa1 in https://github.com/can1357/oh-my-pi/pull/21388
* fix(ai): keep API-key sessions on their pinned key by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/19974
* fix(coding-agent): install marketplace plugin dependencies before publishing by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/19977
* Fix/copilot reasoning opaque by @ashtacore in https://github.com/can1357/oh-my-pi/pull/19989
* fix(vcs): honor GIT_CONFIG_GLOBAL in the commit helper's identity and hooks by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/20214
* fix(coding-agent): keep skill descriptions in the system prompt in full by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21105
* fix(browser): detect refused Chromium input actions by @J4ck1e2000 in https://github.com/can1357/oh-my-pi/pull/21141
* fix(coding-agent): settle pause while vibe waits on paused workers by @J4ck1e2000 in https://github.com/can1357/oh-my-pi/pull/21143
* fix(snapcompact): resolved installed fonts on a worker thread by @roboomp in https://github.com/can1357/oh-my-pi/pull/21367
* fix(find): verify a whole explicitly named file instead of its sketch by @yuzu-octopus in https://github.com/can1357/oh-my-pi/pull/16114
* fix(ai): publish streamed tool-call arguments on openai-completions by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/19960
* feat(coding-agent): add redo to the prompt editor by @softsock in https://github.com/can1357/oh-my-pi/pull/20712
* fix(coding-agent): keep text-only prompt images for vision description by @koeria in https://github.com/can1357/oh-my-pi/pull/21285
* fix(tui): enable Rex notifications and styled underlines by @paulodearaujo in https://github.com/can1357/oh-my-pi/pull/21313
* fix(hindsight): gave seeded mental models a weekly full refresh by @enieuwy in https://github.com/can1357/oh-my-pi/pull/21353
* fix(builtins): sed reads escaped \$ and \^ as literals in plain patterns by @roboomp in https://github.com/can1357/oh-my-pi/pull/21354
* fix(coding-agent): marked failed background jobs as failed in the transcript by @roboomp in https://github.com/can1357/oh-my-pi/pull/21360
* fix(coding-agent): kept transcripts when clearing the artifact cache by @roboomp in https://github.com/can1357/oh-my-pi/pull/21363
* fix(session): release compaction-count memo when clearing entries by @milkyway0308 in https://github.com/can1357/oh-my-pi/pull/21369
* fix(ai): retried the different-account encrypted reasoning refusal by @nick-maderight in https://github.com/can1357/oh-my-pi/pull/21372
* fix(catalog): routed command code hy4-flash to chat completions by @roboomp in https://github.com/can1357/oh-my-pi/pull/21375
* fix(tui): skip chips in composer spelling checks by @aleister1102 in https://github.com/can1357/oh-my-pi/pull/21377
* fix(ai): count Claude Extra Usage when it is an account's only quota by @thiefjim in https://github.com/can1357/oh-my-pi/pull/21384
* fix(catalog): give GLM-5.3/5.4 the Z.AI tool-streaming dialect and full output cap by @abilliontokens in https://github.com/can1357/oh-my-pi/pull/21390
* fix(coding-agent): guard unresolved advisor model selections by @J4ck1e2000 in https://github.com/can1357/oh-my-pi/pull/21144
* fix(coding-agent): keep the retained prompt beside a frameless snapcompact archive by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21146
* fix(agent-identity): keep no name-colour entry for a removed subagent by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21154
* fix(coding-agent): a model whose address omp cannot form is not offered by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21158
* fix(shell): env-wrapped background programs get their OS pid for $! by @koeria in https://github.com/can1357/oh-my-pi/pull/21235
* fix(tui): use iTerm2 image protocol in Warp by @koeria in https://github.com/can1357/oh-my-pi/pull/21238
* fix(tui): stop CHECK refreshes after computation disposal by @eggpeat in https://github.com/can1357/oh-my-pi/pull/21248
* fix(edit): normalize CRLF before parsing apply_patch and patch payloads by @eggpeat in https://github.com/can1357/oh-my-pi/pull/21251
* fix(coding-agent): forward active working directory on /restart by @eggpeat in https://github.com/can1357/oh-my-pi/pull/21257
* fix(web): render <sup> and <sub> after emphasized punctuation by @eggpeat in https://github.com/can1357/oh-my-pi/pull/21265
* fix(eval): interrupted windows python cells without killing the kernel by @roboomp in https://github.com/can1357/oh-my-pi/pull/21281
* fix(hindsight): retained the turns since the last auto-retain when a session ends by @enieuwy in https://github.com/can1357/oh-my-pi/pull/21290
* fix(web): read arxiv.org/pdf/ URLs as the paper's full text by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21297
* fix(ui): guarded ast_edit presenter against non-array args by @roboomp in https://github.com/can1357/oh-my-pi/pull/21350
* fix(acp): refuse plan approval when the client has no elicitation form by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/20424
* feat(coding-agent): show the last-used model on /resume rows by @thekitaev in https://github.com/can1357/oh-my-pi/pull/20513
* fix(ai): attribute codex cache writes from cache_write_tokens_details by @koeria in https://github.com/can1357/oh-my-pi/pull/20955
* fix(coding-agent): resume quota-paused advisors when credentials recover by @J4ck1e2000 in https://github.com/can1357/oh-my-pi/pull/21145
* fix(coding-agent): stop omp models listing from running !command credentials by @dev-dami in https://github.com/can1357/oh-my-pi/pull/21217
* fix(coding-agent): name the deadline in the background notice instead of a kill by @Bensonluo in https://github.com/can1357/oh-my-pi/pull/21250
* fix(edit): inspect batch replace edits for matcher text by @eggpeat in https://github.com/can1357/oh-my-pi/pull/21261
* fix(omptype): preserve user data in draft-07 schema exports by @yyydddkkk in https://github.com/can1357/oh-my-pi/pull/21400
* fix(coding-agent): name DCR clients omp, not Codex by @prasta1 in https://github.com/can1357/oh-my-pi/pull/21406
* fix(tools): kept mounted tool command stdout whole for pipes and redirects by @roboomp in https://github.com/can1357/oh-my-pi/pull/21408
* test(coding-agent): rejected pre-aborted signal in vision timeout stub by @roboomp in https://github.com/can1357/oh-my-pi/pull/21413
* fix(coding-agent): switched model after a no-op plan compaction by @roboomp in https://github.com/can1357/oh-my-pi/pull/21414
* fix(robomp): bound recovery of interrupted deliveries by @J4ck1e2000 in https://github.com/can1357/oh-my-pi/pull/21416
* fix(acp): report terminal provider failures by @J4ck1e2000 in https://github.com/can1357/oh-my-pi/pull/21417
* fix(eval): preserve PROTO_HOME for Python interpreters by @J4ck1e2000 in https://github.com/can1357/oh-my-pi/pull/21418
* fix(coding-agent): honour images.autoResize for attached images by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/20432
* fix(compaction): recovered summaries across reconnects by @Maziar123 in https://github.com/can1357/oh-my-pi/pull/21137
* fix(ai): honor compare-and-set in remote store credential disable by @H4vC in https://github.com/can1357/oh-my-pi/pull/21428
* refactor(coding-agent): remove dead code and duplicate helpers by @H4vC in https://github.com/can1357/oh-my-pi/pull/21427
* perf(tui): eliminate blocking TTY writes, redundant row bytes, and O(N) transcript/diff/markdown hot paths by @asuffield in https://github.com/can1357/oh-my-pi/pull/21365
* feat(tui): showed distinct icons for steering and after-yield queued messages by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21442
* fix(catalog): complete GitHub Copilot models, long-context tiers, and API pricing by @eggpeat in https://github.com/can1357/oh-my-pi/pull/21320
* feat(stt): add GigaAM Multilingual v2 local dictation model by @CherkaSSH in https://github.com/can1357/oh-my-pi/pull/21425
* fix(ai): cached partial thinking probes for a short retry window by @roboomp in https://github.com/can1357/oh-my-pi/pull/21459
* fix(vcs): exported git exec path to helper-run commit hooks by @roboomp in https://github.com/can1357/oh-my-pi/pull/21466
* docs: corrected cursor CURSOR_API_KEY alias claim by @roboomp in https://github.com/can1357/oh-my-pi/pull/21506
* fix(natives): gave an empty first sixel band an explicit width by @roboomp in https://github.com/can1357/oh-my-pi/pull/21527
* test(coding-agent): avoid stale parse from same-tick ctime in discovery cache test by @koeria in https://github.com/can1357/oh-my-pi/pull/21451
* test(builtins): gave rsync's foreign-owner tests their own Bazel target by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21453
* fix(coding-agent): image-attachment notice no longer tells the model to read an already-attached image by @koeria in https://github.com/can1357/oh-my-pi/pull/21458
* fix(utils): count the minutes when a rate limit resets in hours and minutes by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21471
* fix(coding-agent): filter the /marketplace plugin picker as you type by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21494
* feat(coding-agent): resolve @role model roles in completion() by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21497
* test(coding-agent): count only shared-quota rows, not the Gemini provider header by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21499
* test(ai): reset Copilot billing-mode state around the credits test by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21501
* feat(shell): let PI_DISABLE_TIMEOUT_BUILTIN hand timeout to the system binary by @koeria in https://github.com/can1357/oh-my-pi/pull/21503
* feat(acp): expose tool intents as _meta.intent on tool_call updates by @aiguy110 in https://github.com/can1357/oh-my-pi/pull/21517
* fix(coding-agent): reserved the session folder's entry names and folded the letter case of agent ids by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21518
* fix(coding-agent): keep the base prompt when a skill miss finds no new skills by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21535
* fix(coding-agent): show Claude subscription plan in the usage status segment by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21549
* fix(tui): shorten the marketplace install path from the OS home directory by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21397
* fix(session): skipped stale draft markers before reading them by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21398
* fix(tui): stopped the status clock when a run settles without agent_end by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21399
* fix(eval): skip Microsoft Store Python aliases during Python discovery by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21401
* fix(shell): report a redirected file's path with the host's separators by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21403
* fix(coding-agent): restore fast mode status in slash autocomplete by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21404
* fix(coding-agent): show the push-to-talk mic glyph with the hardware cursor by @kml93 in https://github.com/can1357/oh-my-pi/pull/21422
* feat(coding-agent): add prewalk.escalateTimeoutMs for judges slower than a second by @akhosravian in https://github.com/can1357/oh-my-pi/pull/21432
* fix(coding-agent): ran end-of-run hooks when listing leftover processes fails by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21435
* fix(ai): name the cause when a provider failure carries no message by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21436
* fix(coding-agent): refetch configured and extension model catalogs after 2 hours by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21441
* feat(input): opt-in confirmation before Ctrl+D exits omp by @koeria in https://github.com/can1357/oh-my-pi/pull/21465
* fix(catalog): re-bake Z.AI GLM-5.3+ compat values from the KDL rules by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21500
* fix(natives): unlocked FileLock before closing it on Unix by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21514
* fix(tui): kept btw history keys while a prompt opens behind it by @roboomp in https://github.com/can1357/oh-my-pi/pull/21575

## New Contributors
* @akainth015 made their first contribution in https://github.com/can1357/oh-my-pi/pull/21195
* @Rinai-R made their first contribution in https://github.com/can1357/oh-my-pi/pull/21275
* @ashtacore made their first contribution in https://github.com/can1357/oh-my-pi/pull/19989
* @paulodearaujo made their first contribution in https://github.com/can1357/oh-my-pi/pull/21313
* @milkyway0308 made their first contribution in https://github.com/can1357/oh-my-pi/pull/21369
* @thiefjim made their first contribution in https://github.com/can1357/oh-my-pi/pull/21384
* @dev-dami made their first contribution in https://github.com/can1357/oh-my-pi/pull/21217
* @prasta1 made their first contribution in https://github.com/can1357/oh-my-pi/pull/21406
* @aiguy110 made their first contribution in https://github.com/can1357/oh-my-pi/pull/21517

**Full Changelog**: https://github.com/can1357/oh-my-pi/compare/v19.4.1...v19.4.2

## v19.4.3

- published_at: 2026-12-04T01:50:21Z
- url: https://github.com/can1357/oh-my-pi/releases/tag/v19.4.3

## @oh-my-pi/pi-ai

### Added

- Capture `output_tokens_details.thinking_tokens` (and `reasoning_tokens`) from Anthropic-compatible usage payloads such as MiniMax into `usage.reasoningTokens`, and omit `tools`/`tool_choice` for `toolChoice: "none"` on Anthropic endpoints that declare `supportsNoneToolChoice: false` ([#21592](https://github.com/can1357/oh-my-pi/pull/21592) by [@eggpeat](https://github.com/eggpeat)).

### Changed

- Anthropic subscription (OAuth) requests now match Claude Code 2.1.336: its version, beta list and order, per-request attribution headers, prompt and turn fields in the billing header, `diagnostics`, and `metadata.user_id` key order. The usage probe sends only the OAuth beta, as Claude Code does.

### Fixed

- Preserve `clear_at: "next_user_message"` on string-content Anthropic developer turns combined with effort or tool-change controls by splitting the turn-scoped text into its own system message ([#21592](https://github.com/can1357/oh-my-pi/pull/21592) by [@eggpeat](https://github.com/eggpeat)).
- Anthropic subscription replies that the server pauses (output limit, time limit, or `pause_turn`) and marks resumable now continue in the same message instead of stopping.
- `thinkingProgressUpdates` stream option: on Claude models that write progress updates between tool calls, show those instead of thinking summaries.
- `anthropicCacheKeepalive` stream option: keeps a Claude subscription session's 1-hour prompt cache warm while the session is active, where Anthropic offers it.
- The Anthropic connection warm-up now probes `/api/hello` like Claude Code instead of the API root, so warm-ups no longer log a `cowork transport rejected` 404.

## @oh-my-pi/pi-catalog

### Added

- Added `MiniMax-M4` across `minimax`, `minimax-cn`, `minimax-code`, and `minimax-code-cn` with official pricing ($0.80 input, $3.10 output, $0.05 cache read; China PAYG equivalent on `minimax-cn` and `minimax-code-cn`), 1M context window, 262,144-token output cap, native image input, `low`–`max` adaptive thinking effort (defaulting to `max`), and MiniMax tokenizer support ([#21592](https://github.com/can1357/oh-my-pi/pull/21592) by [@eggpeat](https://github.com/eggpeat)).
- Added `MINIMAX_CN_API_KEY` environment-key resolution, default model (`MiniMax-M4`), `api.minimax.cn` official endpoint host, and auth policy for `minimax-cn` ([#21592](https://github.com/can1357/oh-my-pi/pull/21592) by [@eggpeat](https://github.com/eggpeat)).

### Changed

- Set `MiniMax-M4` as the default model for `minimax`, `minimax-cn`, `minimax-code`, and `minimax-code-cn`, and updated Token Plan key validation probes from `MiniMax-M3` to `MiniMax-M3.1-Flash` ([#21592](https://github.com/can1357/oh-my-pi/pull/21592) by [@eggpeat](https://github.com/eggpeat)).

### Fixed

- Enabled the semantic thinking-loop guard across MiniMax's own endpoints and tightened MiniMax Anthropic endpoint handling (`supports-context-management #false`, `supports-forced-tool-choice #false`, `supports-none-tool-choice #false` omitting `tools`/`tool_choice` when opting out, 10 MB per-image cap, 200-image official-endpoint budget, and 120 MB inline-image / 128 MB request-body clamp) ([#21592](https://github.com/can1357/oh-my-pi/pull/21592) by [@eggpeat](https://github.com/eggpeat)).

## @oh-my-pi/pi-coding-agent

### Added

- Added the `compat.supportsNoneToolChoice` boolean option to the `models.yml` schema for Anthropic-compatible endpoints that ignore `tool_choice: { type: "none" }` ([#21592](https://github.com/can1357/oh-my-pi/pull/21592) by [@eggpeat](https://github.com/eggpeat)).
- "Progress updates instead of summaries" setting (Model → Thinking): Claude Fable 5, Mythos 5.1+, Opus 5.5 and Sonnet 5.5 show short notes between tool calls in place of thinking summaries.
- "Anthropic Cache Keepalive" setting (Model → Retry & Fallback): keeps a Claude subscription session's prompt cache warm while you are active, where Anthropic offers it.
- Added `tools.approvalKeys: strict` so approval prompts ignore Enter and the arrow keys and answer only to a click, the approve key (Ctrl+Enter) or Esc ([#21419](https://github.com/can1357/oh-my-pi/issues/21419))
- Added `agent://peers` details (cwd, session file and ID, last activity) and `agent://peers?json` ([#21567](https://github.com/can1357/oh-my-pi/issues/21567))
- Added `--agent-name <name>` to set the agent name that rule `agents` scoping matches in `--mode rpc` / `-p` sessions ([#21415](https://github.com/can1357/oh-my-pi/issues/21415))
- Added a per-pool `freshAgents` option to eval `workpool()` (Python `fresh_agents`) that overrides `eval.workpool.freshAgents` ([#16699](https://github.com/can1357/oh-my-pi/issues/16699))
- Added `eval.envPassthrough.names` and `eval.envPassthrough.prefixes` to pass extra environment variables to Python eval kernels; provider API keys stay blocked ([#14960](https://github.com/can1357/oh-my-pi/issues/14960))
- Added an `inject` option to the RPC `btw` command; the completed `btw_record` frame carries the parsed `<inject>` prompt ([#21389](https://github.com/can1357/oh-my-pi/issues/21389))
- Added `/session unpin` to drop an account pinned with `/session pin` ([#21368](https://github.com/can1357/oh-my-pi/issues/21368))
- Added opt-in `input.confirmClear` (`off` / `double` / `confirm`) so Ctrl+C asks before clearing a non-empty prompt ([#21547](https://github.com/can1357/oh-my-pi/issues/21547))
- Added opt-in `input.confirmInterrupt` so Esc asks before stopping a running main-agent turn ([#21229](https://github.com/can1357/oh-my-pi/issues/21229))
- Added a `platforms` field to MCP server entries; servers for other operating systems are skipped and listed under "Other platforms" in `/mcp list` ([#20909](https://github.com/can1357/oh-my-pi/issues/20909))
- Added `--only-mcp <names>` and `mcp.allowedServers` to limit a session to named MCP servers ([#19573](https://github.com/can1357/oh-my-pi/issues/19573))
- Added `lsp.projectConfig`, `lsp.localBinaries` and `lsp.workspaceDiagnostics` (user config only) to stop a project from supplying LSP config, server binaries, or workspace diagnostic commands ([#18204](https://github.com/can1357/oh-my-pi/issues/18204))
- Added `task.maxEffortByModel` to cap subagent thinking effort per model, including retry fallbacks ([#16728](https://github.com/can1357/oh-my-pi/issues/16728))
- The AutoQA consent prompt now shows the report it would send before you allow sharing ([#17217](https://github.com/can1357/oh-my-pi/issues/17217))
- Added agent frontmatter `memory: false` to run a subagent without memory recall, memory tools, or auto-learn ([#19785](https://github.com/can1357/oh-my-pi/issues/19785))
- Added `task.peerMessaging`; set it to `false` to stop subagents messaging peers and the main agent ([#20963](https://github.com/can1357/oh-my-pi/issues/20963))
- Added `live.sleepPrevention` (`off`/`idle`/`display`) to keep the machine awake for a connected `/live` call ([#21221](https://github.com/can1357/oh-my-pi/issues/21221))
- Added `tui.titlePrefix` to put a marker (e.g. a per-profile emoji) in front of the live terminal title ([#20839](https://github.com/can1357/oh-my-pi/issues/20839))
- Added `launch.ownerNotifications`; set it to `false` so bash services stay in `proc://` without sending exit or notify events to a session ([#21015](https://github.com/can1357/oh-my-pi/issues/21015))
- Added `mcp.acpServers` to load named on-disk MCP servers into ACP sessions alongside the host's `mcpServers` ([#16783](https://github.com/can1357/oh-my-pi/issues/16783))
- Extensions can hide skills from the `<skills>` listing with `ctx.hideSkill(name)` / `ctx.unhideSkill(name)` and read `ctx.skills`; hidden skills stay loadable ([#21279](https://github.com/can1357/oh-my-pi/issues/21279))
- Extensions can read the composer's Vim mode, pending command and Visual selection through `ctx.ui.composer.vimState()` and `onVimChange()` ([#20861](https://github.com/can1357/oh-my-pi/issues/20861))
- Extensions can answer tool approvals on the user's behalf, for example from another device; the first answer wins and the terminal dialog closes with a notice ([#21356](https://github.com/can1357/oh-my-pi/pull/21356) by [@Rinai-R](https://github.com/Rinai-R))

### Fixed

- On Windows the bash tool resolves paths the way Git Bash does: `test -x`, `ls`, `stat` and running `dir/java` find `dir/java.exe`, so Gradle, `gradlew` and Maven accept `JAVA_HOME`; `/usr/bin`, `/bin` and `/etc` reach Git's install, so `/usr/bin/env` and `#!/usr/bin/env` scripts run; and `/tmp` is the temp directory in shell builtins as in the utilities ([#18937](https://github.com/can1357/oh-my-pi/issues/18937))
- Fixed `tui.autoGraph` chart category names running into the bars, and bold group names into their members, when the chart sets in DejaVu Sans ([#16623](https://github.com/can1357/oh-my-pi/issues/16623))
- Plan Review's `a` annotates the plan line the cursor is on, so after End it reaches the plan's final lines and every line of a plan taller than the screen can be annotated ([#21394](https://github.com/can1357/oh-my-pi/issues/21394), [#21496](https://github.com/can1357/oh-my-pi/pull/21496) by [@JamieJ5926](https://github.com/JamieJ5926))
- `/login` shows the sign-in link under the dialog box without borders, so selecting it in the terminal copies only the URL ([#21550](https://github.com/can1357/oh-my-pi/issues/21550))
- Resumed sessions reuse the memory block from their first request, so a lesson learned in another session no longer rewrites the prompt cache ([#15704](https://github.com/can1357/oh-my-pi/issues/15704), [#21557](https://github.com/can1357/oh-my-pi/pull/21557) by [@JamieJ5926](https://github.com/JamieJ5926))
- Fixed subagents in the parent's working directory editing the wrong checkout: they are told where relative paths resolve and to use absolute paths for another checkout ([#13370](https://github.com/can1357/oh-my-pi/issues/13370))
- Fixed attached sessions launching redundant daemons during an in-place daemon upgrade or after a daemon exit ([#21595](https://github.com/can1357/oh-my-pi/issues/21595))
- Fixed browser `tab.type()` refusing a field whose focus handler opens a picker with its own input; the keys now go to the picker's input, as a user's would
- Fixed relay `tab.waitForDownload()` returning a download that finished before the wait without letting the site start more downloads, so Chrome's "download multiple files" prompt could still appear
- Fixed an ACP client disconnecting right after `session/new` causing an unhandled error when omp sent the session's first updates
- Fixed `/fork pane` and `/fork tab` in Herdr desktop app terminals reporting that no multiplexer was detected; they now open the fork as a pane of the current tab or a new tab of the current space ([#21387](https://github.com/can1357/oh-my-pi/issues/21387))
- Fixed thinking, replies and tool-call previews arriving only once each block finished while secret redaction is on; they stream again, holding back only text that may still be part of a secret
- Fixed the raw SSE debug view staying empty while secret redaction is on; provider frames are now shown with secrets masked
- Fixed Bash and eval file-change previews freezing the terminal on large edits; changes that exceed the preview limit are still listed
- Fixed terminal pauses when loading Git tags in repositories with many tags
- Fixed todo "Task not found" errors to explain tasks are named by exact text and list open task labels ([#20822](https://github.com/can1357/oh-my-pi/issues/20822))
- Fixed omp crashing on startup on Windows when a junction-linked plugin is refused (e.g. inside Tern or over SSH); the plugin is now skipped with a warning ([#14315](https://github.com/can1357/oh-my-pi/issues/14315))
- Fixed Cursor sessions growing by megabytes per turn: server records are stored once in the session blob store ([#15816](https://github.com/can1357/oh-my-pi/issues/15816))
- Fixed the RPC backpressure spool growing to tens of GB by merging streaming deltas while the host lags ([#16139](https://github.com/can1357/oh-my-pi/issues/16139))
- Fixed browsers launched through `app.path` running forever after their tabs closed without `kill`; they now end with the session that opened them ([#15953](https://github.com/can1357/oh-my-pi/issues/15953))
- Fixed `/usage` showing pooled quota as available when an account's exhausted longer window blocks its shorter ones ([#20085](https://github.com/can1357/oh-my-pi/issues/20085))
- Stopped warning when default local model servers aren't running. Sessions share a one-minute retry window; manual refresh still probes immediately.
- Fixed `glob` returning nothing for names with spaces or literal braces, and explained when a path was split into several entries ([#12179](https://github.com/can1357/oh-my-pi/issues/12179))
- Fixed block edits anchored at the first `///` or `/** */` doc comment of a C#, C++, TypeScript or Java declaration being refused as a single-line block ([#16360](https://github.com/can1357/oh-my-pi/issues/16360))
- Fixed read-only task subagents arming prewalk and getting nudges they cannot act on ([#16385](https://github.com/can1357/oh-my-pi/issues/16385))
- Fixed the daemon client respawning a daemon on every dial when it cannot bind its endpoint, writing one fatal log per attempt; start failures now back off and log once ([#19628](https://github.com/can1357/oh-my-pi/issues/19628))
- Fixed `lsp diagnostics` reporting OK while a language server is still indexing; `lsp status` shows the open progress ([#17716](https://github.com/can1357/oh-my-pi/issues/17716))
- Fixed the shared LSP daemon not saying why one server split into several identities; `lsp status` names the differing inputs ([#21540](https://github.com/can1357/oh-my-pi/issues/21540))
- Fixed terminal pauses when preparing shell command visualizations and replay
- Fixed bash results storing the whole shell trace in session files; the saved trace keeps only its newest replay records ([#21490](https://github.com/can1357/oh-my-pi/issues/21490))
- Fixed saved bash traces keeping expanded arguments and assignment values ([#18709](https://github.com/can1357/oh-my-pi/issues/18709))
- Fixed bash runs silently losing their output tail when the native output stream stopped early; the result now carries an `[output incomplete …]` notice ([#18250](https://github.com/can1357/oh-my-pi/issues/18250))
- Fixed `lsp` reporting "no pyproject.toml … in the file's directory or its parents" for files in a project outside the session directory; a root marker above the file now starts that server from PATH (never from the other project's `.venv` or `node_modules`) ([#21604](https://github.com/can1357/oh-my-pi/issues/21604))
- In a Tern pane, Stencil services (Spotlight, `omp stream`, `omp clip`, `omp skill`) use the Stencil account Tern is signed in to when omp has no Stencil `/login` or `STENCIL_API_KEY`; Tern keeps the refresh token and hands omp short-lived access tokens.
- Tool approvals answered in an ACP client are now saved in the session file like terminal approvals, so `omp stats` and session observers can see them and tell when a session is waiting on the client's permission dialog
- Pasting a file name or readable slug such as `PrayStation_POEM_6_DOME_v2.mp4` no longer triggers "Secret detected (High-entropy token)" ([#21586](https://github.com/can1357/oh-my-pi/issues/21586))
- A project's `AGENTS.md` or `CLAUDE.md` now loads when the repository root (or the working directory, outside a repository) has a name starting with `.`, such as a dotfiles repository cloned to `~/.dotfiles` ([#21590](https://github.com/can1357/oh-my-pi/issues/21590))

## @oh-my-pi/pi-natives

### Breaking Changes

- Removed `TtyWriter`; nothing used it since the TUI writes terminal output through its own sink

### Added

- Added `ShellRunResult.outputIncomplete`, set when the output callback stopped receiving output before the command's output ended ([#18250](https://github.com/can1357/oh-my-pi/issues/18250))

### Fixed

- Fixed glob patterns treating a comma-less `{name}` as a brace group instead of literal braces ([#12179](https://github.com/can1357/oh-my-pi/issues/12179))
- Fixed Windows desktop input refusals for targets with an unreadable integrity token to name the failing call and OS error and suggest an accessibility action ([#21393](https://github.com/can1357/oh-my-pi/issues/21393))

## @oh-my-pi/pi-tui

### Fixed

- Fixed resizes in Herdr desktop app terminals erasing their scrollback and replaying the whole transcript; they now repaint in place ([#21099](https://github.com/can1357/oh-my-pi/issues/21099), [#21569](https://github.com/can1357/oh-my-pi/pull/21569) by [@JamieJ5926](https://github.com/JamieJ5926))
- Fixed streamed thinking, tool output and edits sometimes never appearing in Tern: when Tern loses an update, the transcript is sent again in place
- Fixed output from other programs writing to the same terminal corrupting omp's escape sequences mid-write: large writes now end only between sequences
- Fixed stray program output (a library's `console.log`, native diagnostics, inherited child processes) appearing on screen or corrupting the display while omp runs; it now goes to the omp log until omp hands the terminal back
- Fixed the mouse wheel not scrolling full-screen pages without mouse reporting (`/changelog`, `/tools` and other long reports) in iTerm2, which only sends wheel arrow keys on the alternate screen once the app enables alternate scroll (DEC 1007)

## @oh-my-pi/pi-utils

### Breaking Changes

- Replaced the stderr guard (`suppressTerminalStderr`, `restoreTerminalStderr`, `setStderrRedirectTarget`, `isTerminalStderrSuppressed`) with the terminal output guard (`guardTerminalOutput`, `releaseTerminalOutput`, `setTerminalOutputRedirectTarget`, `isTerminalOutputGuarded`, `terminalOutputFd`), which can also keep stdout off the terminal


## What's Changed
* feat(extensions): let extensions answer tool approvals by @Rinai-R in https://github.com/can1357/oh-my-pi/pull/21356
* fix: sweep of 29 open issues across coding-agent, natives and tooling by @H4vC in https://github.com/can1357/oh-my-pi/pull/21580
* feat(catalog,ai): add MiniMax-M4 and tighten MiniMax Anthropic handling by @eggpeat in https://github.com/can1357/oh-my-pi/pull/21592
* fix: repaint in place and place /fork pane|tab in Herdr desktop terminals by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21569
* fix: sweep of 11 open issues (settings, subagents, daemon, extensions) by @H4vC in https://github.com/can1357/oh-my-pi/pull/21609
* fix(coding-agent): sized chart labels for dejavu sans advances by @roboomp in https://github.com/can1357/oh-my-pi/pull/21622
* fix(coding-agent): stopped flagging pasted file names as secrets by @roboomp in https://github.com/can1357/oh-my-pi/pull/21587
* fix(coding-agent): loaded context files at a dot-named project root by @roboomp in https://github.com/can1357/oh-my-pi/pull/21593
* fix(lsp): found root markers for files outside the session cwd by @roboomp in https://github.com/can1357/oh-my-pi/pull/21605
* fix: merge batch of p2 fixes (secrets, lsp, context files, plan review, login, memory, charts) by @H4vC in https://github.com/can1357/oh-my-pi/pull/21624
* fix(ci): restore main's checks and the native/unit tests PR runners fail by @H4vC in https://github.com/can1357/oh-my-pi/pull/21618
* style(ast): rustfmt is_doc_comment by @H4vC in https://github.com/can1357/oh-my-pi/pull/21645


**Full Changelog**: https://github.com/can1357/oh-my-pi/compare/v19.4.2...v19.4.3

## v19.4.4

- published_at: 2026-12-04T19:07:14Z
- url: https://github.com/can1357/oh-my-pi/releases/tag/v19.4.4

## @oh-my-pi/pi-agent-core

### Added

- `AgentLoopConfig.getPruneToolDescriptions` resolves description pruning for each provider call ([#21651](https://github.com/can1357/oh-my-pi/pull/21651) by [@akhosravian](https://github.com/akhosravian))

### Fixed

- Setting `Agent.pruneToolDescriptions` during a run applies to the next provider call, so a mid-run model switch sends that model's tool descriptions ([#21651](https://github.com/can1357/oh-my-pi/pull/21651) by [@akhosravian](https://github.com/akhosravian))

## @oh-my-pi/pi-ai

### Changed

- OpenCode Zen's free-tier error now uses its new name, OpenCode Console

### Fixed

- Fixed requests through OpenAI-compatible relays that crash with HTTP 500 on reasoning fields: the thinking probe now settles on plain requests when only the plain check succeeds ([#21656](https://github.com/can1357/oh-my-pi/issues/21656))
- Classify `EPROTO` and TLS handshake failures as transient transport errors so provider streams and OAuth refreshes retry instead of failing immediately ([#21689](https://github.com/can1357/oh-my-pi/pull/21689) by [@adao-max](https://github.com/adao-max)).
- `/login openai-codex` no longer fails when port 1455 is in use: it binds the second callback port OpenAI registers for this client, 1457, the same fallback the Codex CLI uses. `auth-broker login --via` stays on the one port it tunnels. Auth rules declare such a port with `fallback-port` on `callback` ([#21434](https://github.com/can1357/oh-my-pi/pull/21434) by [@Xytronix](https://github.com/Xytronix))
- Claude Code-mode requests to a custom Anthropic `baseUrl` no longer send the top-level `diagnostics` field that strict gateways reject with 400 "Extra inputs are not permitted" ([#21756](https://github.com/can1357/oh-my-pi/issues/21756))

## @oh-my-pi/pi-catalog

### Added

- Auth rules can declare a second registered OAuth callback port with `fallback-port` on `callback`, tried when `port` is in use; `openai-codex` sets 1457 ([#21434](https://github.com/can1357/oh-my-pi/pull/21434) by [@Xytronix](https://github.com/Xytronix))

### Changed

- Yolo-Auto turns off on 2026-12-18 (service shutdown): it leaves `/login` and its keys stop resolving
- Inception turns off after 2026-12-28, when its Mercury API shuts down
- OpenCode Zen is now listed as OpenCode Console (its new name), and its requests go to the current `https://opencode.ai/inference` endpoint instead of the legacy `/zen` one
- Umans is now listed as Umans AI: its flat Coding Plans ended and keys are pay-per-token
- GitHub Copilot defaults to GPT-6.1 Sol; GPT-5.5 was retired from Copilot
- Meta Model API defaults to Muse Spark 1.3, which Meta recommends for new work

### Fixed

- Grok and Xiaomi MiMo get their reasoning-effort handling on every host, custom gateways included: Grok models without an effort dial (grok-4, grok-4-fast, grok-4.1-fast, grok-4.20, grok-code-fast, grok-build) no longer send `reasoning_effort`, and `minimal`/`xhigh` map to the levels each model serves
- Venice's `xiaomi-mimo-*` models are recognized as MiMo
- Fixed LiteLLM models whose metadata does not list `supported_openai_params` sending no `reasoning_effort` when another provider's bundled row for the same model does not take it ([#21664](https://github.com/can1357/oh-my-pi/pull/21664) by [@byhow](https://github.com/byhow))
- Added `from="<instant>"` to the auth `disabled "<reason>"` rule: a provider can be scheduled to turn off at a set time (for announced shutdowns), including in sessions already running

### Removed

- Removed models their providers retired from the bundled catalog: GitHub Copilot's GPT-5.5, GPT-5.4, GPT-5.4 mini, GPT-5 mini, GPT-5.6 Terra, Grok 4.5, Claude Opus 5, Claude Opus 4.7, Gemini 3.5/3.6/3.7 Flash and Kimi K2.7 Code; eight Workers AI models on Cloudflare AI Gateway (stopped 2026-11-20); Xiaomi MiMo-V2.5 and MiMo-V2.5-Pro

## @oh-my-pi/pi-coding-agent

### Added

- The model hub (Alt+M) shows the price vs intelligence chart atop the All models screen's side column when the terminal is wide enough

### Changed

- `/settings` now explains that turning off Todo Reminders also turns off Mid-Run Todo Nudges ([#21649](https://github.com/can1357/oh-my-pi/pull/21649) by [@freeformz](https://github.com/freeformz))
- `--help` lists OpenCode Zen and Umans AI Coding Plan under their new names, OpenCode Console and Umans AI
- Model frontier charts color models assigned to a role as their own "Assigned" group and name the roles on hover; the smartest/cheapest/fastest labels are gone

### Fixed

- Fixed hashline edits that repeat a file's `[path]` header writing the second section's first rows into the first section's last edit (follow-up to [#21606](https://github.com/can1357/oh-my-pi/pull/21606))
- Fixed the hashline "never displayed" rejection not saying when to re-read with `:raw` (follow-up to [#21606](https://github.com/can1357/oh-my-pi/pull/21606))
- Bash and eval no longer wait for daemon startup when the operating system denies access to the daemon socket ([#21720](https://github.com/can1357/oh-my-pi/pull/21720) by [@mrcfps](https://github.com/mrcfps)).
- Fixed `ask` dialogs (extension `askDialog`, `/ratchet` approvals) cutting a long question to four rows with no visible way to read the rest: a `Ctrl+O expand`/`collapse` hint now shows under the cut text ([#21743](https://github.com/can1357/oh-my-pi/issues/21743))
- Fixed `bun run dev` on Windows failing with `ENOENT … Could not change directory to "packages/coding-agent"`
- Fixed the `computer` tool guide not saying that `windows()` record ids are strings, so agents compared them with numbers (`w.id === 39452`) and never matched ([#21677](https://github.com/can1357/oh-my-pi/pull/21677) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed fuzzy replace-all hanging on empty files or trailing blank lines ([#21620](https://github.com/can1357/oh-my-pi/pull/21620) by [@dogac-fal](https://github.com/dogac-fal))
- In Tern, turning the Agents tray off and back on now updates the cards of agents that finished meanwhile, and the HUD pills count agents while the tray is off ([#21582](https://github.com/can1357/oh-my-pi/pull/21582) by [@Xytronix](https://github.com/Xytronix))
- Extensions that handle `session.compacting` now merge their `context` and `preserveData` instead of the last handler discarding the others ([#20004](https://github.com/can1357/oh-my-pi/issues/20004), [#21546](https://github.com/can1357/oh-my-pi/pull/21546) by [@JamieJ5926](https://github.com/JamieJ5926))
- Fixed browser `tab.extract({format: "text"})`, and Python `tab.extract(format="text")`, failing with "produced empty [object Object] content": an options object passed alone is read as the options, and an unknown format such as `"outline"` is refused with the valid ones named ([#21658](https://github.com/can1357/oh-my-pi/pull/21658) by [@will-bogusz](https://github.com/will-bogusz))
- A selective commit no longer adopts a staged rename when more than one source or destination matches, so a file staged independently is left as is with a note instead of being overwritten (follow-up to [#20298](https://github.com/can1357/oh-my-pi/issues/20298), [#21693](https://github.com/can1357/oh-my-pi/pull/21693) by [@jchanghong023](https://github.com/jchanghong023))
- Legacy Streamable HTTP MCP servers that send notifications without event ids, or that close their notification stream after each event, keep delivering notifications: omp reopens the stream instead of going silent ([#21699](https://github.com/can1357/oh-my-pi/pull/21699) by [@jchanghong023](https://github.com/jchanghong023))
- A `*** Paste` after a rejected `*** Cut` reports that nothing is cut instead of moving the block of an earlier cut ([#21692](https://github.com/can1357/oh-my-pi/pull/21692) by [@jchanghong023](https://github.com/jchanghong023))
- A bash script read from standard input no longer runs a half-parsed command or here-document when a line exceeds the input limit ([#21691](https://github.com/can1357/oh-my-pi/pull/21691) by [@jchanghong023](https://github.com/jchanghong023))
- A subagent that `omp --restore` revives and that answers with `yield` reaches its parent once, as its job, instead of a second time as `<id>-2` ([#21739](https://github.com/can1357/oh-my-pi/pull/21739) by [@AdamDureyAtWillship](https://github.com/AdamDureyAtWillship))
- Fixed models found by `openai-models-list`, `proxy` or `litellm` discovery sending no `reasoning_effort` when another provider's bundled row for the same model does not take it, which showed once `compat.thinkingFormat`, `compat.reasoningDisableMode` or `type` stopped thinking probes ([#21664](https://github.com/can1357/oh-my-pi/pull/21664) by [@byhow](https://github.com/byhow))
- Fixed models found by `openai-models-list` discovery sending the `reasoning_effort` values another provider's bundled row for the same model uses (for example `high` in place of `xhigh`) instead of the levels you picked ([#21664](https://github.com/can1357/oh-my-pi/pull/21664) by [@byhow](https://github.com/byhow))
- Pasting several image paths or Finder file URLs and pressing Enter immediately now submits with every attachment in the draft instead of a partial batch, and a pasted video whose preview fails keeps its original path in the same submission ([#21701](https://github.com/can1357/oh-my-pi/pull/21701) by [@jchanghong023](https://github.com/jchanghong023)). Esc or Ctrl+C cancels a paste that is still loading, keeping its unloaded paths as text, and a video preview gives up after 30 seconds
- Fixed the browser relay's "No local omp browser relay found" error sending agents to open Chrome when it was already open; it now lists each repair, including re-registering the native host without restarting Chrome, and flags a native host launcher that cannot run ([#21663](https://github.com/can1357/oh-my-pi/pull/21663) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp browser-relay install` leaving a native host launcher that had lost its execute permission, so Chrome still could not start the relay ([#21663](https://github.com/can1357/oh-my-pi/pull/21663) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.extract()` failing with "found no readable content" on pages with little article text, such as a sign-in form; it now returns the page's text in every browser backend ([#21657](https://github.com/can1357/oh-my-pi/pull/21657) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `request(id)` returning GraphQL (`application/graphql`) and NDJSON (`application/x-ndjson`) response bodies as `{ base64 }` instead of text ([#21666](https://github.com/can1357/oh-my-pi/pull/21666) by [@will-bogusz](https://github.com/will-bogusz))
- A tool call whose arguments have the wrong types (for example `edit` with `edits` as a string) shows the generic tool card instead of crashing omp
- In Tern with Fold work on, background-job notices and late diagnostics fold into the work run around them instead of splitting it
- A memory embedding model load that times out no longer leaves the stuck worker leased: the next load starts on a fresh worker, and the daemon stops a worker that never finishes starting
- The Transformers and speech-to-text runtimes reinstall when an earlier install left their native packages missing, instead of failing every load
- LSP rename in a workspace reached through a symlink or junction names files as the language server opened them, so the renamed file's open document is closed instead of left stale
- Models listed by hand in `models.json` for a custom provider no longer take another provider's `reasoning_effort` settings for the same model, so the thinking level you pick is sent
- A retry that ends because the retry budget ran out, a refusal, or a hard error now also names the fallback models skipped because their context window could not hold the conversation
- Browser `tab.extract()` text no longer includes hidden content (closed `<details>`, `hidden`, `display:none`, `aria-hidden`), matching its markdown, and a selection holding only hidden content returns nothing
- With symlinked ancestors, LSP rename reports that the link itself moved rather than its target, and a dangling final symlink is moved instead of being reported missing ([#21698](https://github.com/can1357/oh-my-pi/pull/21698) by [@jchanghong023](https://github.com/jchanghong023))
- Parallel `web_search` and URL reading use Parallel's GA `/v1/search` and `/v1/extract` endpoints and its new MCP host instead of the beta endpoints ([#21601](https://github.com/can1357/oh-my-pi/pull/21601) by [@RowanAldean](https://github.com/RowanAldean))
- A browser relay chat whose Chrome service worker died without disconnecting no longer leaves its `omp --mode rpc` process running: the native host stops it after 5 minutes without a heartbeat ([#21726](https://github.com/can1357/oh-my-pi/issues/21726), [#21741](https://github.com/can1357/oh-my-pi/pull/21741) by [@koeria](https://github.com/koeria))
- Fixed parked task subagents keeping their disposed session and tool output in memory when spawned with a per-call `model` or under `models.offline` ([#21723](https://github.com/can1357/oh-my-pi/issues/21723))
- Fixed the Agent Hub hiding a running security scan's coordinator and reviewers; the scan's spend now counts toward the session's subagent spend ([#21715](https://github.com/can1357/oh-my-pi/issues/21715))
- Fixed stdio MCP servers of both protocol eras built on the TypeScript SDK v2 (e.g. `@upstash/context7-mcp`) being recorded as handshake-era and started once per session instead of shared ([#21673](https://github.com/can1357/oh-my-pi/issues/21673))
- A prewalk handoff off Gemini sends the next model its tool descriptions, so Bedrock no longer rejects the first request after the handoff ([#21651](https://github.com/can1357/oh-my-pi/pull/21651) by [@akhosravian](https://github.com/akhosravian))
- OSC 7577 session restore and `/restart` name the launcher you started omp through (e.g. mise's `latest/omp`, Homebrew's `bin/omp`) instead of its versioned install path, so terminals can still resume the session after the old version is pruned ([#21641](https://github.com/can1357/oh-my-pi/issues/21641))
- Fixed unseen-line edit rejections to ask for the exact range to anchor, with `:raw` when a line was truncated ([#21606](https://github.com/can1357/oh-my-pi/pull/21606) by [@Xytronix](https://github.com/Xytronix))
- Fixed a malformed op header at the top of a section (`PUT 184*=192:`) being reported as a body row with no hunk header; it is now reported as a malformed header with the valid op shapes ([#21606](https://github.com/can1357/oh-my-pi/pull/21606) by [@Xytronix](https://github.com/Xytronix))
- Fixed prompt history failing every write ("Prompt history could not be saved"), across restarts too, once its full-text index was damaged: the failing write now quarantines the store, copies its readable prompts into a fresh one and retries ([#21611](https://github.com/can1357/oh-my-pi/pull/21611) by [@Xytronix](https://github.com/Xytronix))
- Fixed notebook edits saving new cells without IDs and rounding some unchanged metadata decimals to the wrong value ([#21621](https://github.com/can1357/oh-my-pi/pull/21621) by [@dogac-fal](https://github.com/dogac-fal)).
- Fixed files that Git checks out through Bash or eval (`git worktree add`, `clone`, `checkout`, `switch`, `reset`) appearing as Write or Edit cards and being recorded for `/commit`. A file is skipped only when it changed exactly as Git's latest checkout, reset, merge or pull changed it; discarding uncommitted work, or writing and committing in one command, still shows ([#21612](https://github.com/can1357/oh-my-pi/issues/21612))
- `/debug` → Clear: artifact cache removes only saved tool outputs from sessions unused for 30 days. It keeps transcripts, subagent transcripts, drafts, `/btw` conversations, and all other files. The confirmation counts saved tool outputs ([#21361](https://github.com/can1357/oh-my-pi/issues/21361), [#21475](https://github.com/can1357/oh-my-pi/pull/21475) by [@sjawhar](https://github.com/sjawhar)).
- An approved plan tells the agent to track its steps with `todo` again when the `todo` tool is enabled ([#21583](https://github.com/can1357/oh-my-pi/pull/21583) by [@Xytronix](https://github.com/Xytronix))
- The leftover-process reminder no longer suggests `o2ctl services add` when `launch.enabled` is off, where that command always fails ([#21583](https://github.com/can1357/oh-my-pi/pull/21583) by [@Xytronix](https://github.com/Xytronix))
- The edit, `recall`, `memory_edit`, `security_scan`, autoresearch and output-shaping prompts no longer state tool names, error messages, fields and thresholds the code does not have ([#21583](https://github.com/can1357/oh-my-pi/pull/21583) by [@Xytronix](https://github.com/Xytronix))
- `openai-models-list`, proxy, and LiteLLM fallback discovery now read a row's flat `context_window`, so a gateway model whose id is absent from the bundled catalog no longer shows the 128K discovery default when it advertises a larger window ([#21581](https://github.com/can1357/oh-my-pi/pull/21581) by [@rmagur1203](https://github.com/rmagur1203)).
- Find previews no longer crash OMP when `grep_keywords` is not an array of strings ([#21566](https://github.com/can1357/oh-my-pi/pull/21566) by [@sauerdaniel](https://github.com/sauerdaniel)).
- In Tern with Fold work on, an IRC message (a parent agent's message, an incoming DM, an auto-reply, relayed or pool traffic) no longer splits the work run around it into separate `Worked for` rows: it folds into the run as a note ([#21508](https://github.com/can1357/oh-my-pi/pull/21508) by [@Xytronix](https://github.com/Xytronix))
- Antigravity CLI login over RPC now directs users to the terminal UI for masked authorization codes instead of telling them to retry ([#21554](https://github.com/can1357/oh-my-pi/issues/21554)).
- When a rate-limit wait ends a retry and every fallback model was skipped because its context window could not hold the conversation, the error now names those fallbacks ([#21531](https://github.com/can1357/oh-my-pi/issues/21531), [#21568](https://github.com/can1357/oh-my-pi/pull/21568) by [@JamieJ5926](https://github.com/JamieJ5926)).
- The ask card stays within a one- or two-row dock instead of drawing past the terminal, leaving the composer on screen ([#12398](https://github.com/can1357/oh-my-pi/issues/12398), [#21486](https://github.com/can1357/oh-my-pi/pull/21486) by [@JamieJ5926](https://github.com/JamieJ5926))
- Memory recall and shutdown no longer hang indefinitely when the local embedding worker never finishes starting; the load fails after 15 minutes instead ([#12276](https://github.com/can1357/oh-my-pi/issues/12276), [#21552](https://github.com/can1357/oh-my-pi/pull/21552) by [@JamieJ5926](https://github.com/JamieJ5926)).
- In RPC mode, a client that stops reading stdout can no longer fill the disk or keep the process from exiting: the output spool holds at most 128 MiB of undelivered output, and shutdown gives up on pending output after 30 seconds without progress, exiting with code `1` ([#21437](https://github.com/can1357/oh-my-pi/pull/21437) by [@Xytronix](https://github.com/Xytronix))

## @oh-my-pi/pi-mnemopi

### Fixed

- Fixed the on-demand fastembed runtime install failing permanently on Linux x64 when the onnxruntime-node CUDA postinstall download 404s: the fastembed runtime install now skips the CUDA download unless explicitly opted in, detects an incomplete install via a missing `onnxruntime-node` and retries it, and reports runtime-install failures at warn level (#21731) ([#21740](https://github.com/can1357/oh-my-pi/pull/21740) by [@koeria](https://github.com/koeria)).

## @oh-my-pi/pi-natives

### Fixed

- Fixed a background `type` into a macOS Screen Sharing window quoting the characters that need Shift or Option, part of a typed password included; the refusal no longer describes the text ([#21671](https://github.com/can1357/oh-my-pi/pull/21671) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `apps.open` by name missing apps whose display name carries an invisible direction mark, such as WhatsApp on macOS ([#21655](https://github.com/can1357/oh-my-pi/pull/21655) by [@will-bogusz](https://github.com/will-bogusz))
- Upgrading omp no longer removes extracted native addons still in use by older sessions. Idle caches are reclaimed on a later startup ([#21596](https://github.com/can1357/oh-my-pi/issues/21596)).

## @oh-my-pi/pi-tui

### Fixed

- A terminal started from Kitty (Zed, VS Code, iTerm2) is no longer detected as Kitty, and terminals omp does not recognize by name (Hyper, Apple Terminal, Tabby, mintty) no longer take the identity of the terminal they were launched from
- Fixed inline images showing as empty rows in Zed's terminal when Zed was launched from a Ghostty shell ([#21733](https://github.com/can1357/oh-my-pi/pull/21733) by [@Adrastopoulos](https://github.com/Adrastopoulos))
- Fixed iTerm2 images turning into blank placeholder blocks past `tui.maxInlineImages`; iTerm2 images now stay drawn and are no longer capped ([#13675](https://github.com/can1357/oh-my-pi/issues/13675), [#21565](https://github.com/can1357/oh-my-pi/pull/21565) by [@JamieJ5926](https://github.com/JamieJ5926)).

## @oh-my-pi/pi-utils

### Fixed

- Recognize `EPROTO`, TLS handshake failures, and standard POSIX transport errnos (`ECONNRESET`, `ETIMEDOUT`, etc.) in `isRetryableError` so `fetchWithRetry` retries transient socket and TLS drops ([#21689](https://github.com/can1357/oh-my-pi/pull/21689) by [@adao-max](https://github.com/adao-max)).
- Fixed oversized JSON reads hanging while source cancellation settles ([#21625](https://github.com/can1357/oh-my-pi/pull/21625) by [@dogac-fal](https://github.com/dogac-fal)).
- A SQLite quarantine that cannot move a damaged store aside (Windows refusing the unlink while another process holds it) no longer leaves its full copy of the store behind ([#21611](https://github.com/can1357/oh-my-pi/pull/21611) by [@Xytronix](https://github.com/Xytronix))
- Fixed runtime installs being trusted as complete when only the first dependency exists: a `bun install` that failed partway (e.g. a trusted postinstall erroring) is now detected and retried on the next use (#21731), and concurrent waiters re-probe under the install lock instead of rerunning `bun install` on an already-complete tree ([#21740](https://github.com/can1357/oh-my-pi/pull/21740) by [@koeria](https://github.com/koeria)).

## @oh-my-pi/pi-wire

### Added

- Added `chatPart` to every node's common props: the part a block of `main` plays in a transcript (`note`, `notice`, `reply` and the rest of Tern's chat parts) ([#21508](https://github.com/can1357/oh-my-pi/pull/21508) by [@Xytronix](https://github.com/Xytronix))


## What's Changed
* docs(coding-agent): say computer window ids are strings by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21677
* fix(sdk-python): send booldeck booleans as-is in send_ui_data by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21694
* test(coding-agent): kept the legacy /tan fork test's sessions in its temp dir by @nick-maderight in https://github.com/can1357/oh-my-pi/pull/21719
* fix(coding-agent): rebuild the tray when Tern adds its tray feature back by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21582
* fix(edit): stop fuzzy replace-all from hanging at EOF by @dogac-fal in https://github.com/can1357/oh-my-pi/pull/21620
* fix(natives): open an app by name when its display name hides a direction mark by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21655
* fix(coding-agent): accept an options-only tab.extract argument and refuse unknown formats by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21658
* fix(natives): stop quoting typed characters in the Screen Sharing modifier refusal by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21671
* fix(catalog): keep namespace-referenced Cursor codecs on protocol regen by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21696
* fix(coding-agent): don't pass bun's --cwd to the Windows restart supervisor's child by @H4vC in https://github.com/can1357/oh-my-pi/pull/21754
* feat(coding-agent): frontier chart in the model hub's side column by @H4vC in https://github.com/can1357/oh-my-pi/pull/21753
* chore(catalog): retire stale provider models, sunset Inception, rename OpenCode Zen and Umans by @H4vC in https://github.com/can1357/oh-my-pi/pull/21776
* fix(coding-agent): capped the RPC output spool and bounded close delivery by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21437
* fix(coding-agent): keep the ask card within a one- or two-row dock by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21486
* fix(coding-agent): merge session.compacting results across extension handlers by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21546
* fix(coding-agent): bound mnemopi embed worker init wait by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21552
* fix(rpc): preserved masked oauth input errors by @roboomp in https://github.com/can1357/oh-my-pi/pull/21556
* fix(tui): keep iTerm2 images drawn past tui.maxInlineImages by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21565
* fix(tui): prevent Find preview crashes on malformed keywords by @sauerdaniel in https://github.com/can1357/oh-my-pi/pull/21566
* fix(coding-agent): name context-fit fallback skips when the retry delay cap ends the saga (#21531) by @JamieJ5926 in https://github.com/can1357/oh-my-pi/pull/21568
* fix(discovery): read a flat context_window from /v1/models rows by @rmagur1203 in https://github.com/can1357/oh-my-pi/pull/21581
* fix(coding-agent): correct wrong facts in shipped prompts by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21583
* fix(coding-agent): migrate Parallel integration to GA endpoints by @RowanAldean in https://github.com/can1357/oh-my-pi/pull/21601
* fix(edit): report malformed op headers at the top of a section by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21606
* fix(coding-agent): repair a damaged prompt history store when a write finds it by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21611
* fix(natives): skipped git checkouts matching head in change cards by @roboomp in https://github.com/can1357/oh-my-pi/pull/21614
* fix(edit): assign fresh notebook cell IDs and correct decimal parsing by @dogac-fal in https://github.com/can1357/oh-my-pi/pull/21621
* fix(utils): report oversized JSON without waiting for cancellation by @dogac-fal in https://github.com/can1357/oh-my-pi/pull/21625
* fix(coding-agent): named the stable launcher in the osc 7577 resume command by @roboomp in https://github.com/can1357/oh-my-pi/pull/21646
* docs(coding-agent): document that todo.reminders gates mid-run todo nudges by @freeformz in https://github.com/can1357/oh-my-pi/pull/21649
* fix(agent): re-read tool description pruning on every provider call by @akhosravian in https://github.com/can1357/oh-my-pi/pull/21651
* fix(coding-agent): return page text from tab.extract when Readability finds no article by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21657
* fix(coding-agent): don't borrow another provider's reasoning-effort pin in discovery by @byhow in https://github.com/can1357/oh-my-pi/pull/21664
* fix(coding-agent): read GraphQL and NDJSON browser response bodies as text by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21666
* fix(mcp): probed dual-era stdio servers with a discover-first process by @roboomp in https://github.com/can1357/oh-my-pi/pull/21674
* fix(ai,utils): classify EPROTO and TLS handshake failures as transient by @adao-max in https://github.com/can1357/oh-my-pi/pull/21689
* fix(shell): discard pending commands when script input hits the limit by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21691
* fix(edit): drop a cut superseded by a rejected later cut by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21692
* fix(vcs): keep independently staged rename targets during selective commit by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21693
* fix(lsp): rename the directory entry when ancestors are symlinked by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21698
* fix(mcp): reopen established GET listener without an event id by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21699
* fix(coding-agent): keep all attachments in a batch paste's submission by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21701
* fix(coding-agent): listed security scan agents in the agent hub by @roboomp in https://github.com/can1357/oh-my-pi/pull/21716
* fix(discovery): defer catalog-known reasoning dial to a silent gateway's advertised surface by @koeria in https://github.com/can1357/oh-my-pi/pull/21718
* fix(coding-agent): fail fast when daemon socket access is denied by @mrcfps in https://github.com/can1357/oh-my-pi/pull/21720
* fix(task): stopped parked subagents pinning their disposed session by @roboomp in https://github.com/can1357/oh-my-pi/pull/21728
* fix(tui): let TERM_PROGRAM outrank leaked terminal markers by @Adrastopoulos in https://github.com/can1357/oh-my-pi/pull/21733
* fix(task): delivered a restored subagent's yield to its parent once by @AdamDureyAtWillship in https://github.com/can1357/oh-my-pi/pull/21739
* mnemopi: retry incomplete fastembed runtime installs and skip the onnxruntime-node CUDA download by @koeria in https://github.com/can1357/oh-my-pi/pull/21740
* fix(browser-relay): stop orphaned rpc children with an extension heartbeat watchdog by @koeria in https://github.com/can1357/oh-my-pi/pull/21741
* fix(coding-agent): showed ctrl+o expand hint under cut ask questions by @roboomp in https://github.com/can1357/oh-my-pi/pull/21744
* fix(ai): codex login falls back to the registered 1457 callback port by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21434
* fix(coding-agent): cleared only saved tool outputs from the artifact cache by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21475
* fix(coding-agent): fold incoming IRC cards into the surrounding Tern work run by @Xytronix in https://github.com/can1357/oh-my-pi/pull/21508
* fix(natives): kept addons in use by older sessions by @roboomp in https://github.com/can1357/oh-my-pi/pull/21598
* fix(coding-agent): say why no browser relay was found by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21663

## New Contributors
* @dogac-fal made their first contribution in https://github.com/can1357/oh-my-pi/pull/21620
* @sauerdaniel made their first contribution in https://github.com/can1357/oh-my-pi/pull/21566
* @rmagur1203 made their first contribution in https://github.com/can1357/oh-my-pi/pull/21581
* @RowanAldean made their first contribution in https://github.com/can1357/oh-my-pi/pull/21601
* @freeformz made their first contribution in https://github.com/can1357/oh-my-pi/pull/21649
* @adao-max made their first contribution in https://github.com/can1357/oh-my-pi/pull/21689
* @mrcfps made their first contribution in https://github.com/can1357/oh-my-pi/pull/21720
* @Adrastopoulos made their first contribution in https://github.com/can1357/oh-my-pi/pull/21733

**Full Changelog**: https://github.com/can1357/oh-my-pi/compare/v19.4.3...v19.4.4

## v19.4.5

- published_at: 2026-12-05T20:09:08Z
- url: https://github.com/can1357/oh-my-pi/releases/tag/v19.4.5

## @oh-my-pi/pi-ai

### Added

- Added `AuthStorage.usage.setRefreshInterval()`: sets how long fetched usage reports stay fresh, or turns background usage polling off with `null` ([#21208](https://github.com/can1357/oh-my-pi/issues/21208), [#20812](https://github.com/can1357/oh-my-pi/issues/20812))
- Added version exchange between auth-broker clients and the broker: clients log a warning when the broker runs a different omp version, and the broker logs each client's version and records it per client ([#19592](https://github.com/can1357/oh-my-pi/pull/19592) by [@will-bogusz](https://github.com/will-bogusz))

### Fixed

- Fixed account selection skipping a Claude or Codex account after a saved reset was spent on it when the follow-up usage refresh failed: the pre-reset quota no longer gates the recovered account ([#21839](https://github.com/can1357/oh-my-pi/issues/21839))

## @oh-my-pi/browser-relay

### Fixed

- Fixed a relay tab keeping a password manager's frame visible when its page finished loading after omp emptied it

## @oh-my-pi/pi-catalog

### Added

- Added the `snapcompact-frame-size` catalog rule and moved snapcompact's remaining per-model frame shapes into `snapcompact-variant` and `snapcompact-frame-size` rules, so a model line or host sets its frames in KDL ([#19880](https://github.com/can1357/oh-my-pi/pull/19880) by [@will-bogusz](https://github.com/will-bogusz))
- Added the opt-in `snapcompact-text-archive` rule, set for DeepSeek V4.1 Flash on every host: it reads its snapcompact archive as text instead of image frames whose 8px glyphs it can barely read ([#21647](https://github.com/can1357/oh-my-pi/pull/21647) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- Devin's Gemini 4 Carbon and Hydrogen now get 1568px snapcompact frames instead of Gemini's 2048px, which they read back more exactly ([#21623](https://github.com/can1357/oh-my-pi/pull/21623) by [@will-bogusz](https://github.com/will-bogusz))

### Fixed

- Explicitly dated model IDs no longer inherit intelligence or speed scores from a different dated snapshot ([#21816](https://github.com/can1357/oh-my-pi/pull/21816) by [@yyydddkkk](https://github.com/yyydddkkk))
- Grok and Xiaomi MiMo get their reasoning-effort handling on every host, custom gateways included: Grok models without an effort dial (grok-4, grok-4-fast, grok-4.1-fast, grok-4.20, grok-code-fast, grok-build) no longer send `reasoning_effort`, and `minimal`/`xhigh` map to the levels each model serves
- Venice's `xiaomi-mimo-*` models are recognized as MiMo
- Models listed under a bare id (e.g. OpenCode Go's `deepseek-v4.1-flash`) show the intelligence score of their dated snapshot (`deepseek-v4.1-flash-1017`) when it is the only snapshot of that model
- Fixed LiteLLM models whose metadata does not list `supported_openai_params` sending no `reasoning_effort` when another provider's bundled row for the same model does not take it ([#21664](https://github.com/can1357/oh-my-pi/pull/21664) by [@byhow](https://github.com/byhow))
- Added `from="<instant>"` to the auth `disabled "<reason>"` rule: a provider can be scheduled to turn off at a set time (for announced shutdowns), including in sessions already running

## @oh-my-pi/pi-coding-agent

### Added

- Every saved-reset spend attempt, automatic or from `/usage reset` and `omp usage reset`, is now recorded in the omp log, so it shows which process spent an account's reset and why ([#19626](https://github.com/can1357/oh-my-pi/pull/19626) by [@will-bogusz](https://github.com/will-bogusz))
- Added the local omp version to `omp auth-broker status`, flagging a broker that runs a different version ([#19592](https://github.com/can1357/oh-my-pi/pull/19592) by [@will-bogusz](https://github.com/will-bogusz))
- Added `usage.refreshInterval` (`30s`, `1m`, `5m`, `off`): how often omp polls provider usage endpoints for the status-line quota and account ranking; `off` stops background polls ([#21208](https://github.com/can1357/oh-my-pi/issues/21208), [#20812](https://github.com/can1357/oh-my-pi/issues/20812))
- Added `fallbackImageCountBudget` to `models.yml`: the per-request image limit for models no catalog rule or `imageCountBudget` covers (default 5), or `off` to send every image ([#20477](https://github.com/can1357/oh-my-pi/issues/20477))
- `/resume` folds a conversation's rewinds, edits and retries into one row that resumes its newest branch ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))
- `/tree` has a Branches graph of where the session's branches part and end, and opens on it once a session has branched; Alt+B (`app.tree.graph`) swaps between it and the entry list, keeping the selection, and Tern shows the graph beside every tab ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))
- In Tern, `/rewind` docks a clickable map of the current branch's split points, each counting the branches (and forked sessions) that leave it; fork columns count the branches under them ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))
- Alt+E in `/resume` unfolds a conversation into its tree: the prompt each branch split after, and each resumable branch named by what it asked next ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))

### Changed

- `/` command autocomplete ranks commands by frecency: recent uses count more than old ones, so commands you have stopped using drift down

### Fixed

- Fixed the browser's in-page dialog watcher renewing the page's user activation twice a second during runs, which let pages open popups and pass other activation checks no one made
- Fixed a PDF a link opened in a relay tab not being saved as the tab's download when Chrome's viewer took longer than 1.5s to show it
- Fixed `pty` commands and services ended by a signal exiting before the programs they ended were gone
- Fixed eval cells on a slow machine dropping file changes from their result while the change tracker was still starting
- Fixed pasting a Chinese or other non-Latin sentence with an English word in it (`为什么我的Docker容器启动之后马上就退出了`) opening the "Secret detected" dialog as a high-entropy token ([#21845](https://github.com/can1357/oh-my-pi/issues/21845))
- Fixed folded `ask` questions highlighting the options you did not pick; the picked option now carries the highlight ([#21602](https://github.com/can1357/oh-my-pi/issues/21602))
- Fixed the browser `tab.frame()` miss listing a malformed iframe URL with its raw control characters, and log redaction keeping credentials in an unparseable URL whose password holds `/` or `@`
- Fixed a saved reset the provider applied being recorded and reported as an error when omp then failed to write its reset marker
- Fixed isolated runs outside Git rejecting their own patch when a file's timestamp changed but its contents did not ([#21818](https://github.com/can1357/oh-my-pi/pull/21818) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed two Evals starting together on Windows failing or hanging while both set up the touch hook ([#21819](https://github.com/can1357/oh-my-pi/pull/21819) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed ACP `session/new`, `session/load` and `session/resume` failing on Windows when the client passes a `\\?\`-prefixed cwd ([#21783](https://github.com/can1357/oh-my-pi/issues/21783), [#21788](https://github.com/can1357/oh-my-pi/pull/21788) by [@koeria](https://github.com/koeria))
- Bash utility builtins (`touch`, `cp`, `mkdir`, …) keep non-UTF-8 file name operands as the bytes the shell expanded instead of replacing them with U+FFFD ([#21785](https://github.com/can1357/oh-my-pi/issues/21785), [#21786](https://github.com/can1357/oh-my-pi/pull/21786) by [@zhaob1n](https://github.com/zhaob1n))
- Sessions launched with flags are resumed again after a Rex restart: the OSC 7577 resume report puts `--restore` right after the command ([#21769](https://github.com/can1357/oh-my-pi/issues/21769), [#21787](https://github.com/can1357/oh-my-pi/pull/21787) by [@koeria](https://github.com/koeria))
- A kept-alive subagent restarted by an advisor now delivers its revised result to the parent when it consumed a parent steer ([#21768](https://github.com/can1357/oh-my-pi/issues/21768), [#21806](https://github.com/can1357/oh-my-pi/pull/21806) by [@koeria](https://github.com/koeria))
- A new session whose memory context reset fails (Mnemopi, Hindsight) keeps answering prompts instead of going silent ([#21762](https://github.com/can1357/oh-my-pi/pull/21762) by [@sjawhar](https://github.com/sjawhar))
- Fixed a background job or subagent's status chip appearing inside longer words in replies (a job named `run` chipped "running"), and inside code, paths and links
- Fixed macOS background drags reporting success when their slider or scroll bar did not move; a web slider finished by a press at the release has its value named in the drag's output ([#19195](https://github.com/can1357/oh-my-pi/pull/19195) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `computer` results repeating the macOS secure-input note on every run while a password field kept focus; it now comes in full with the first run after secure input turns on or its holder changes, and later runs while it holds carry a one-line reminder ([#21667](https://github.com/can1357/oh-my-pi/pull/21667) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `eval` results leaving out the cell's `log()` lines, which reached only the user's status display, so a cell that only logged read as `(no output)` to the model; the result now carries them after the printed text, in Python and JavaScript ([#21678](https://github.com/can1357/oh-my-pi/pull/21678) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.waitFor` and `tab.waitForSelector` (and their frame versions) given a `timeout` waiting it out on a selector Chromium cannot parse; they fail at once, as without one ([#21662](https://github.com/can1357/oh-my-pi/pull/21662) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the browser tool's `tab.frame()` refusing a miss without saying which frames exist on Chromium, WebKit and Tern tabs: the refusal lists the page's child frames by name and URL, without each URL's query or fragment, and names the `iframe[src*="…"]` selector that picks a frame by part of its `src` ([#21795](https://github.com/can1357/oh-my-pi/pull/21795) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed DeepSeek V4.1 Flash getting its snapcompact archive as image frames whose 8px glyphs it can barely read: it now reads the archive's text, as a model without image input does, and its own snapcompact compaction sizes the archive by that text. Screenshots and other images it is sent still go as images ([#21647](https://github.com/can1357/oh-my-pi/pull/21647) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the compaction check before a resumed session's first request, and the fit check for a retry or switch onto a model on another compaction boundary, counting a snapcompact archive's frames for a model that reads its text instead (a model without image input, or DeepSeek V4.1 Flash) ([#21647](https://github.com/can1357/oh-my-pi/pull/21647) by [@will-bogusz](https://github.com/will-bogusz))
- A snapcompact archive is now re-rendered in the frame shape of the model reading it after a model switch, from its kept text, instead of sending the frames drawn for the model that compacted: a Gemini model after GPT gets Gemini's 2048 px frames, and a model given its own `snapcompactShape` gets that shape. Switching back sends the original frames. When no installed font can draw that model's frames, it reads the archive as text within its share of the window, as compaction falls back to text ([#19620](https://github.com/can1357/oh-my-pi/pull/19620) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a subagent's `browser.open` taking over a tab another agent opened under the same name: it drove the other agent's page, or, on another browser, was told to close it. The open is now refused and names the agent that holds the tab; a subagent can still reuse a tab its parent opened, as it is ([#21676](https://github.com/can1357/oh-my-pi/pull/21676) by [@will-bogusz](https://github.com/will-bogusz))
- The `computer` tool's guidance now says `UserIntervened` also comes from Windows takeovers, which wait for you to pause before they start ([#20019](https://github.com/can1357/oh-my-pi/pull/20019) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed quitting printing the "Resume this session with" hint before omp finished handing the terminal back, so the last screen update and terminal resets landed after the hint; `/restart` likewise waits for the hand-back before starting the new process ([#21829](https://github.com/can1357/oh-my-pi/pull/21829) by [@oshinop](https://github.com/oshinop))
- Fixed Auto-Learn capture running indefinitely in the background: each capture stops after `autolearn.maxTurns` model requests (default 10), or earlier when it keeps repeating a tool call, and shows a notice saying why ([#21828](https://github.com/can1357/oh-my-pi/issues/21828))
- Fixed Node and Bun programs run from the bash tool in an interactive Windows session reporting `process.connected` as `true`, because they inherited omp's restart-supervisor IPC channel ([#21748](https://github.com/can1357/oh-my-pi/issues/21748))

## @oh-my-pi/pi-natives

### Breaking Changes

- `DesktopCapabilities.displayCount` is now `displayCount?: number`, absent while the backend cannot tell how many displays it can use; it was always a number ([#19618](https://github.com/can1357/oh-my-pi/pull/19618) by [@will-bogusz](https://github.com/will-bogusz))

### Fixed

- Fixed macOS background drags reporting success when their slider or scroll bar did not move; a Chrome or Electron slider the drag left short is finished with a press at the release, and one that still cannot be confirmed throws `InputFailed` ([#19195](https://github.com/can1357/oh-my-pi/pull/19195) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed stale native addon caches never being reclaimed on Linux hosts running a systemd user session, such as most desktops and WSL
- Fixed Wayland `capabilities()` reporting zero displays before the first capture; the count is now absent until known ([#19618](https://github.com/can1357/oh-my-pi/pull/19618) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Windows `computer` takeovers starting while you type, so your keys went into the target: a takeover now waits until the session has had no input for 5 s (pointer moves included) and you hold no mouse button or modifier, and returns `UserIntervened` with nothing sent if that does not come before the call's deadline; once started, a takeover still runs to the end if you type ([#20019](https://github.com/can1357/oh-my-pi/pull/20019) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Wayland window screenshots on Hyprland and wlroots cropping the wrong pixels after a monitor was moved or rescaled while the screen share stayed open, and a coordinate check there swapping in a new share that could time out the next still-screen screenshot
- Fixed Wayland screenshots of a still screen failing after 5 s with `PipeWire frame timed out` on Hyprland and the wlroots compositors sway, river, labwc and wayfire: on those compositors the screen share now stays open between screenshots and closes after 120 s without a screenshot or coordinate input. Other compositors, GNOME and KDE included, still open and close a share for each screenshot ([#19615](https://github.com/can1357/oh-my-pi/pull/19615) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Windows `setValue` to set a WPF slider to a number in its range (at most 15 significant digits) or a combo box/list to the exact name of an exposed item, then read it back. The app must already be in front; these writes are refused behind other windows ([#20178](https://github.com/can1357/oh-my-pi/pull/20178) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Windows WPF `scroll` silently dropping posted wheel input: a WPF window in front with no Chromium/WebView2 child window scrolls the UI Automation scroll container under the point; other WPF scrolls throw `BackgroundUnavailable` with nothing sent, which the default background fallback reruns in takeover; a sent step whose movement cannot be read back throws `AxUnconfirmed`, and one that left the content in place throws `InputFailed` ([#19870](https://github.com/can1357/oh-my-pi/pull/19870) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed non-finite desktop scroll deltas reaching platform input; WPF UI Automation scrolls now refuse requests outside the posted wheel's signed 16-bit range before sending any input ([#19870](https://github.com/can1357/oh-my-pi/pull/19870) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Windows `computer` `press()` on a WPF button or check box behind other windows being refused: it now requests the control's default action without bringing the window forward; a check box changes state without running its `Click` handler ([#20179](https://github.com/can1357/oh-my-pi/pull/20179) by [@will-bogusz](https://github.com/will-bogusz))

## @oh-my-pi/snapcompact

### Added

- Added `setFallbackProviderImageBudget()`: overrides the 5-image budget for deployments no catalog rule names, or lifts it with `"off"` ([#20477](https://github.com/can1357/oh-my-pi/issues/20477))
- Added `readerTakesArchiveText()`: whether a model reads an archive's kept text in place of its frames (catalog `snapcompact-text-archive`) ([#21647](https://github.com/can1357/oh-my-pi/pull/21647) by [@will-bogusz](https://github.com/will-bogusz))
- Added `archiveInShape()`, which tells whether an archive's frames are drawn in a given shape ([#19620](https://github.com/can1357/oh-my-pi/pull/19620) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- Snapcompact frame shapes now follow the catalog's classification of the reading model instead of matching its id: a custom model gets its lineage's (one classified as Gemini gets Gemini's 2048px frames), and OpenAI o-series models on Anthropic and Bedrock wires and Abliteration's GLM models now get their lineage's grid instead of their wire's ([#19880](https://github.com/can1357/oh-my-pi/pull/19880) by [@will-bogusz](https://github.com/will-bogusz))

## @oh-my-pi/pi-tui

### Added

- Native surfaces send program stylesheets registered with `installNativeStylesheet` to terminals with the `styles` feature, for the `el` nodes components describe; `nativeFeature(name)` reports a native terminal's features

### Fixed

- Fixed closing the terminal producing a spurious "Cleanup callback failed: setRawMode failed" error on exit ([#21755](https://github.com/can1357/oh-my-pi/issues/21755), [#21774](https://github.com/can1357/oh-my-pi/pull/21774) by [@koeria](https://github.com/koeria))

## @oh-my-pi/pi-wire

### Added

- `el` node kind (`TspElProps`: plain HTML elements styled by program stylesheets) and the `s` stylesheet verb (`TspStylesheet`)


## What's Changed
* fix(natives): stop macOS background drags reporting moves that did not happen by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/19195
* fix(cli): kept the restart supervisor's ipc env out of child processes by @roboomp in https://github.com/can1357/oh-my-pi/pull/21750
* feat(ai,coding-agent): exchanged omp versions between auth-broker clients and the broker by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/19592
* fix(natives): keep the Wayland ScreenCast stream open between screenshots on Hyprland and wlroots by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/19615
* fix(natives): report the Wayland display count as unknown before the first capture by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/19618
* fix(snapcompact,coding-agent): re-render a snapcompact archive in the frame shape of the model reading it by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/19620
* feat(coding-agent): log every saved-reset spend attempt at info by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/19626
* fix(natives): scroll WPF windows through UI Automation and report a scroll that moved nothing by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/19870
* fix(natives): wait for the user to pause before a Windows takeover by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/20019
* fix(natives): set WPF sliders and combo boxes through RangeValue and SelectionItem by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/20178
* fix(natives): press WPF controls behind other windows through their default action by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/20179
* fix(browser): refuse an unparseable selector at once when a wait is given a timeout by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21662
* fix(coding-agent): send the macOS secure-input note in full once per holder, then one line per computer run by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21667
* fix(browser): refuse opening a tab name another agent holds by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21676
* fix(coding-agent): show a cell's log() lines in eval results by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21678
* fix(coding-agent): list the page's frames when tab.frame() finds none by @will-bogusz in https://github.com/can1357/oh-my-pi/pull/21795
* fix(coding-agent): await in-flight Shell.stop() before exiting or restarting by @oshinop in https://github.com/can1357/oh-my-pi/pull/21829
* fix(tui): tolerate Bun's codeless setRawMode errno error on closed terminals by @koeria in https://github.com/can1357/oh-my-pi/pull/21774
* fix(builtins): preserve non-UTF-8 operand bytes in utility builtins by @zhaob1n in https://github.com/can1357/oh-my-pi/pull/21786
* fix(coding-agent): put --restore before launch flags in OSC 7577 resume report by @koeria in https://github.com/can1357/oh-my-pi/pull/21787
* fix(coding-agent): strip Windows extended-length cwd prefix for session dirs by @koeria in https://github.com/can1357/oh-my-pi/pull/21788
* fix(coding-agent): observe agent-initiated continuation turns on kept-alive subagents by @koeria in https://github.com/can1357/oh-my-pi/pull/21806
* fix(catalog): keep dated snapshot metrics separate by @yyydddkkk in https://github.com/can1357/oh-my-pi/pull/21816
* fix(iso): skip unchanged text entries in isolation diffs by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21818
* fix(eval): reuse an already published touch-hook script on Windows by @jchanghong023 in https://github.com/can1357/oh-my-pi/pull/21819
* fix(coding-agent): kept a new session answering when its memory context reset fails by @sjawhar in https://github.com/can1357/oh-my-pi/pull/21762
* feat(coding-agent): fold rewind families in /resume with a fork graph by @H4vC in https://github.com/can1357/oh-my-pi/pull/21835
* fix(coding-agent): stopped flagging non-ascii pasted prose as secrets by @roboomp in https://github.com/can1357/oh-my-pi/pull/21846
* fix(ai): dropped restored limits from a reset account's cached usage report by @roboomp in https://github.com/can1357/oh-my-pi/pull/21843
* fix(autolearn): bounded the capture turn by @roboomp in https://github.com/can1357/oh-my-pi/pull/21830
* fix(mnemopi): shared the recall word pattern and pinned the coverage ordering of query-centered previews by @itskaism in https://github.com/can1357/oh-my-pi/pull/21851
* feat(coding-agent): rank slash-command autocomplete by frecency by @H4vC in https://github.com/can1357/oh-my-pi/pull/21877
* feat(coding-agent): conversation tree in /tree and /rewind by @H4vC in https://github.com/can1357/oh-my-pi/pull/21876
* fix(coding-agent): fix the races behind CI timing flakes by @H4vC in https://github.com/can1357/oh-my-pi/pull/21884

## New Contributors
* @zhaob1n made their first contribution in https://github.com/can1357/oh-my-pi/pull/21786

**Full Changelog**: https://github.com/can1357/oh-my-pi/compare/v19.4.4...v19.4.5

