# can1357/oh-my-pi v19.6.0 Release Notes 摘录

- Source: https://github.com/can1357/oh-my-pi/releases/tag/v19.6.0 (via `.agents/skills/info-tracker/state/runs/20261213T034050.533703Z.json`)
- Collected: 2026-12-13
- Published: 2026-12-13

## @oh-my-pi/pi-agent-core

### Added

- `ThinkingLevel.Persistent` selects long-running reasoning on models that offer it.

### Fixed

- Shake no longer rewrites tool-call arguments with placeholders or compacted excerpts, which models copied into new calls; an oversized call input is reclaimed by collapsing its whole exchange into an emptied call plus a note in its result.
- Fixed asides being lost and the original error being masked when a queued follow-up or aside failed with a value that cannot be converted to a string (#22598).
- Fixed output-token fitting skipping the earlier conversation when the last response billed tokens but reported zero context occupancy (#22573).

## @oh-my-pi/pi-ai

### Added

- Codex requests and the OpenAI-compatible gateway now accept `persistent` reasoning on supported models such as GPT-6.3 Astra.
- Native judges answer through GitHub Copilot decision models with the stored Copilot login, on each credential's own plan or enterprise host, honoring `COPILOT_INTEGRATION_ID` (#22722).

### Changed

- Google AI Ultra usage now reports one shared monthly allowance per account, with each model's share of usage.
- `resolveModelServiceTier` degrades an `ultrafast` family selection to `priority` on a model that cannot send Ultrafast but realizes Fast.
- With `cacheRetention: "none"`, side requests now keep their own session route on every provider (Codex, OpenCode, `x-session-id` gateways) instead of routing to the parent conversation (#22717).

### Fixed

- Auth-gateway judgment routes now send the routed model's configured headers, including `models.yml` header overrides.
- Fixed OpenRouter side requests (composer predictions, idle recaps) missing the conversation's prompt cache: they now send the parent conversation's `session_id`, so sticky routing reaches the cache-warm provider (#22582).
- Fixed side requests (composer predictions, titles, recaps) to OpenAI and OpenAI-compatible gateways missing the conversation's prompt cache: they now send the parent conversation's `session-id`, so gateways that route by it reach the cache-warm backend (#22717).
- Fixed Antigravity CLI token counts and cost leaving out requests that were interrupted because a tool ran longer than the hold limit or a message arrived mid-turn (#22573).

## @oh-my-pi/pi-catalog

### Added

- Added Muse Ember 1.1 to Muse Code (#22576).
- Added GPT-6.3 Astra to the bundled `openai`, `openai-codex`, `opencode-zen`, `openrouter`, and `vercel-ai-gateway` models with its long-context pricing above 272K input, plus Codex pricing, 922K max input, and paid-plan gating.
- Added opt-in `persistent` thinking for Codex GPT-6.3 Astra and other Codex models that advertise it.
- Added GitHub Copilot decision models (`github-copilot/gpt-6-luna-decisions`, `github-copilot/microsoft-decision-1-1`) as judges, discovered from the account's model list (#22722).

### Changed

- Gemini 4 Hydrogen now draws snapcompact frames at 1568px on every provider, recovering recall it lost at 2048px (#22549).
- Gemini 4 cache writes on the Gemini API (and Neon and Hydrogen on Vertex) are priced at 1.25x input from 2027-01-12; recorded usage costs still exclude this premium because Google reports no cache-write token count (#22670).

### Fixed

- GPT-6.3 Astra can now reuse cached system prompts through third-party Responses proxies (#22716).
- Snapcompact keeps more history on Codex GPT-6.3 Astra, GPT-6.2 Astra and GPT-6.2 Sol when the available context limits the archive (#22642).

## @oh-my-pi/pi-coding-agent

### Added

- Toggle `/precise` mode (exclusive with `/plan`, `/vibe`, and `/goal`) to automatically continue turns when Jev detects cut corners, up to 3 corrections before marking the session done.
- Choose `/effort persistent` or `--thinking persistent` on supported Codex models such as GPT-6.3 Astra for long-running work with a renewable task deadline.
- Read a file or directory at a Git revision with `git://show/<rev>:<path>`, without checking it out.
- Set `compat.uncachedInstructions: false` in `models.yml` for an OpenAI Responses proxy that rejects `developer` messages; GPT-6.2 and later then send system prompts in `instructions` (#22716).
- See each turn's time, tokens and cost under the answer that ends it in the terminal UI too (`4.0s · 3K tok · $0.02 this turn`), the same line Tern shows.
- Pick what usage lines show with `display.usage.items`: turn time, tokens and cost under a turn's last answer (the default), and each request's time, Δ, duration, input, output, cache, time to first token, speed and cost under it. Turn them all off with `display.usage.enabled`.

### Changed

- `display.usage.items` replaces `display.showTokenUsage` and `display.showTurnTime`; your existing values carry over. Usage Items is hidden in settings while Usage Lines is off.
- In Tern, `/tan` shows its card as soon as you send it, with animated dots until the tangent is named, instead of "Naming background tan…" and "Dispatched background tan …" lines in chat.
- `omp usage` and `/usage` now show one Google AI Ultra monthly allowance and list each model's share below it. The status line shows the account total.
- Switching models with `/switch` or Alt+P now applies immediately, even when the context exceeds the new model's window. Compaction runs before your next message, starting with spotlight → shake (even below the idle compaction threshold when the new model would compact anyway), and you can dismiss it from the composer. Cancelling compaction no longer cancels the switch.

### Fixed

- Shake no longer leaves `[shaken ~N tokens …]` placeholders inside past tool calls, which led models to repeat those calls with the placeholder as their input. A large tool input is now dropped together with its output, and sessions shaken by earlier versions show those inputs intact again.
- A bash result saved to the session file no longer keeps the arguments of the programs the command started, so a token passed as `curl -H "Authorization: Bearer $(secret-tool lookup …)"` stays out of it, as other expanded values already did (#22555).
- Closing one session under a supervisor that kills its process tree (such as Paseo) no longer takes down the shared omp daemon that other sessions use (#22618).
- Removed `KEY=value` environment-assignment guessing from pasted secret detection; pasting now flags only known credential patterns, connection-URL passwords, and standalone high-entropy tokens.
- `/ultrafast` and a configured `ultrafast` tier now fall back to Fast on models such as GPT-6.3 Astra.

### Removed

- Removed the `read` tool's `rev` parameter; read files at a revision with `git://show/<rev>:<path>` instead.

## @oh-my-pi/pi-tui

### Changed

- Persistent thinking now uses a single infinity symbol in the Unicode and Nerd Font presets.

### Fixed

- Fixed long sessions in Tern losing recent prompts and replies while keeping old tool cards (#22592).
