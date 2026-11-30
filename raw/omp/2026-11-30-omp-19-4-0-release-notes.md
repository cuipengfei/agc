# OMP v19.4.0 发布说明摘录

> Source: https://github.com/can1357/oh-my-pi/releases/tag/v19.4.0
> Collected: 2026-11-30
> Published: 2026-11-30

## 发布信息

```text
title:	v19.4.0
tag:	v19.4.0
draft:	false
prerelease:	false
author:	github-actions[bot]
created:	2026-11-30T14:09:34Z
published:	2026-11-30T14:24:48Z
url:	https://github.com/can1357/oh-my-pi/releases/tag/v19.4.0
```

本机 `omp --version` 输出 `omp/19.4.0`，与该发布对应。

## @oh-my-pi/pi-coding-agent — Breaking Changes

> - System prompt overrides and command templates now use Jinja-style syntax. Plain `{{ variable }}` placeholders and `$1` arguments still work. To migrate Handlebars blocks and helpers, see the system prompt customization guide.
> - Subagents no longer start their own subagents by default because `task.maxRecursionDepth` now defaults to `1`. To allow nesting again, set it to `2` or higher, or to `-1` for no limit.

## Added

> - Spotlight can rank through an auth gateway: set `spotlight.url` to `<gateway>/v1/spotlight` and `STENCIL_API_KEY` to the gateway token. `omp auth-gateway stdio` serves the route on the CLI's own Stencil login.
> - Added `o2ctl mcp` shell commands so agents can mount, inspect, reconnect, and unmount MCP servers at runtime; a server that needs OAuth opens its login page in Tern or your browser
> - Added `/schedule <when> <prompt>` to send a prompt later: after a duration (`2h30m`), at a clock time (`14:05`), or when your provider's usage limit resets (`reset`). `/schedule` lists scheduled prompts, `/schedule cancel <id>|all` cancels them, and the status line counts down to the next one. Scheduled prompts are kept when you quit and resume.
> - Added `omp mv <source> <destination>` to move a folder on the same filesystem along with its sessions, saved prompts and recaps. Close sessions in the folder before moving it.
> - `omp toks` now counts tokens for Gemma 3, Gemma 4 E4B, Qwen 2 / Xiaomi MiMo, MiniMax and Llama 4 / Meta Muse, and adds an offline Gemini 4 count.
> - Added `omp debug profile|report|memory <pid>` to debug a running session from another terminal. `profile` captures the main thread and all subagent workers over the same window (`--seconds`, default 10). Results are saved to `~/.omp/reports`. Setting `OMP_JITDUMP=1` makes the dev launcher write a JavaScriptCore jitdump so native profilers can name JIT frames.
> - `o2ctl services` now shows service status and recent logs, restarts services with their saved launch commands, and can unregister adopted services without stopping their processes.
> - Python `eval` kernels now reclaim memory after five unused turns when usage is above 2 GB, and prompt the agent to reset the kernel at 4 GB. On macOS, freed memory is returned to the system by default.
> - Tern agent and job management: tray cards are sorted by urgency, show failure reasons and offer Retry/Re-run actions. Live details can be expanded in the conversation. Finished background agents leave a receipt showing time, cost and lines changed. The card menu adds Steer…, Stop turn and Kill. A new Tape view (`/hub`) shows a timeline of all agents and jobs.
> - A draft that starts with an `@agent` chip is sent to that agent without switching views. In Tern, the composer shows the addressed agent and its state, and Esc clears the address.
> - Added `tab.act(intent)`/`tab.expect(condition)` for browser tabs and `win.act`/`win.expect` for computer-use windows, so the judge model can run multi-step navigation in one loop. These are controlled by `act.enabled` (default `auto`). Eval `judge()` also supports `box` questions that locate a target in an image.
> - `ask` can show quick yes/no questions as a swipeable deck of cards (`<booldeck>`) with images, SVG or Mermaid diagrams, plus skip and undo. `ask` forms also render Mermaid diagrams, and the terminal now displays `<img>` pictures.
> - Added the `tui.codeFrame` setting (off by default), which draws terminal code blocks between dashed lines labeled with the language ([#20913](https://github.com/can1357/oh-my-pi/pull/20913) by [@wapenshaw](https://github.com/wapenshaw)).
> - In Tern, the `/model` hub can assign an icon to a provider that has no logo. The icon is saved under `providerIcons` in `models.yml`. The model switcher also shows a Frontier chart that plots models by price against intelligence.

## Changed

> - `/restart` now cuts off running work the way a crash does, so the relaunch picks up the interrupted turn and every running subagent, foreground or background, exactly like `omp --restore`.
> - MCP servers that connect, reconnect with new instructions, or disconnect mid-conversation no longer rewrite the system prompt; the agent learns of the change from a hidden notice before its next request, even mid-turn, so the prompt cache survives.
> - When a retry fallback can't read the primary model's server compaction, compaction uses the next configured method instead, so switching back no longer re-reads the full history ([#21114](https://github.com/can1357/oh-my-pi/pull/21114) by [@Mannan-Goyal](https://github.com/Mannan-Goyal)).
> - After a fork or branch, the status line's cost starts from zero and shows the session's earlier spend in brackets, such as `$0.42 [$3.10]`.
> - The agent no longer refuses related work as out of scope, removes old aliases only when replacing code, and tests every edge case the request names before finishing.
> - `/resume` shows compact results with highlighted matches, opens large histories faster, ranks matches better, and can group sessions by folder.
> - Improved `@` completion: Tab picks the highlighted row, folder completion lists every entry, and the list no longer flickers while you type.
> - `timeout` in the bash tool now also kills processes left running by its command, except `nohup` programs, self-detaching daemons and `timeout --foreground`.

## Fixed（本会话讨论到的部分）

> - Fixed session persistence: large sessions no longer make unnecessary temporary transcript copies, SQL- and Redis-backed sessions stay writable during rewrites, and starting several `omp` processes on one database no longer fails ([#21102](https://github.com/can1357/oh-my-pi/pull/21102) by [@joshuaswarren](https://github.com/joshuaswarren), [#20740](https://github.com/can1357/oh-my-pi/pull/20740) by [@sjawhar](https://github.com/sjawhar), [#20743](https://github.com/can1357/oh-my-pi/pull/20743) by [@sjawhar](https://github.com/sjawhar), [#17968](https://github.com/can1357/oh-my-pi/pull/17968) by [@sjawhar](https://github.com/sjawhar)).
> - Saving settings no longer strips comments and formatting from a hand-edited `config.yml` ([#11477](https://github.com/can1357/oh-my-pi/issues/11477), [#21119](https://github.com/can1357/oh-my-pi/pull/21119) by [@XYZ1024-alt](https://github.com/XYZ1024-alt)).
> - An HTTP MCP server that answers `resources/templates/list` (or another resource/prompt listing) with 401/403 no longer puts omp into an endless OAuth refresh and re-attach loop; after one refresh the listing is logged and skipped, and the server stays connected ([#21130](https://github.com/can1357/oh-my-pi/issues/21130)).
> - Fixed MCP issues: connections to legacy Streamable HTTP servers and servers with empty GET listeners now work, and tool results keep images inline and save other binary content to files ([#21053](https://github.com/can1357/oh-my-pi/pull/21053) by [@ThaddeusJiang](https://github.com/ThaddeusJiang), [#21079](https://github.com/can1357/oh-my-pi/issues/21079), [#14598](https://github.com/can1357/oh-my-pi/issues/14598)).

## @oh-my-pi/pi-ai 与 pi-agent-core 摘录

> - Fixed OpenAI remote compaction failing when reused conversation history contained images or results from an earlier compaction, including on Azure ([#20903](https://github.com/can1357/oh-my-pi/issues/20903), [#20906](https://github.com/can1357/oh-my-pi/pull/20906) by [@koeria](https://github.com/koeria), [#20617](https://github.com/can1357/oh-my-pi/pull/20617) by [@sjawhar](https://github.com/sjawhar)).
> - Fixed compaction dropping turns the model could still see when an earlier compaction had kept turns from before `/clear` ([#20993](https://github.com/can1357/oh-my-pi/pull/20993) by [@sjawhar](https://github.com/sjawhar)).
> - Anthropic requests now use `HTTPS_PROXY`, `https_proxy`, and `ALL_PROXY` without requiring `PI_PROXY` ([#21006](https://github.com/can1357/oh-my-pi/issues/21006)).
> - Anthropic sessions no longer rebuild the whole prompt cache when a tool-heavy turn follows a pause of more than about 4.5 minutes ([#20606](https://github.com/can1357/oh-my-pi/pull/20606) by [@Phantasma98](https://github.com/Phantasma98)).
> - Requests now switch to another account or a fallback model when a provider rejects them for insufficient credit ([#20403](https://github.com/can1357/oh-my-pi/pull/20403) by [@JamieJ5926](https://github.com/JamieJ5926)).
> - Context-window overflow errors now trigger compaction and a retry whenever the provider's error code identifies the overflow, even if the error message wording is unfamiliar ([#20401](https://github.com/can1357/oh-my-pi/pull/20401) by [@JamieJ5926](https://github.com/JamieJ5926)).
> - A Devin per-model rate limit now blocks only that model until its stated reset, instead of marking every Devin model as out of usage while the account still has quota ([#21057](https://github.com/can1357/oh-my-pi/pull/21057) by [@Xytronix](https://github.com/Xytronix)).
> - Devin sessions now switch to another stored login when the current one has used up its weekly quota and has no on-demand balance ([#20524](https://github.com/can1357/oh-my-pi/pull/20524) by [@will-bogusz](https://github.com/will-bogusz)).
> - Fixed OpenAI Chat Completions losing declared tool calls and their results when replaying history ([#20633](https://github.com/can1357/oh-my-pi/pull/20633) by [@joshuaswarren](https://github.com/joshuaswarren)).

## Builtin shell 与 TUI 修复摘录

> - The built-in `grep` now matches GNU grep more closely. Context separators appear between match groups across inputs, even with zero lines of context. With `-z`, counts, filenames and separators end with a NUL byte. In `-P` mode, `\d` matches only ASCII digits. In UTF-8 locales, POSIX classes recognize Unicode letters. If any locale named in the environment cannot be loaded, `grep` stays in the C locale.
> - The built-in `rg --null-data` now uses NUL terminators consistently and finds matches anchored at the end of a record.
> - Fixed Nerd Font icons in terminal output and session titles forcing snapcompact to fall back to text compaction ([#20999](https://github.com/can1357/oh-my-pi/issues/20999)).
> - Fixed snapcompact rejecting an entire transcript when no single installed font covers every character, such as a mostly CJK transcript that also has a few Arabic, Hebrew, icon or symbol glyphs. Characters missing from the chosen font now show as `?`, starting with the rarest, if they make up no more than 5% of the visible characters ([#21004](https://github.com/can1357/oh-my-pi/pull/21004) by [@Shizuku-Yume](https://github.com/Shizuku-Yume)).
> - On Linux, `PowerAssertion.start()` and desktop application listing and launching no longer leave one idle thread per CPU behind the first time they are used ([#20385](https://github.com/can1357/oh-my-pi/pull/20385) by [@iliaal](https://github.com/iliaal)).
> - Fixed browser tool issues: query strings are hidden from relay status, sensitive headers are redacted in `request(id)`, pages from multiple Chrome profiles are listed, named tabs attach correctly over `app.cdp_url`, `ariaSnapshot({ diff: true })` returns diffs, and `tab.requests` accepts `*` globs.
