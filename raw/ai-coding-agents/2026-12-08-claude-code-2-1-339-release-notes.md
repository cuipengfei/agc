# Claude Code v2.1.339 发布说明摘录

> Source: `https://github.com/anthropics/claude-code/releases/tag/v2.1.339`（via `info-tracker` `20261208T121059.296530Z.json`）
> Collected: 2026-12-08
> Published: 2026-12-07

## Added & Core Changes

- Added Haiku 5.5 to `/model` on Bedrock, Vertex and Foundry.
- Added a prompt in the terminal before a conversation continues on a different account or organization than it started on (exit, change login, or continue in a copy), plus a "don't ask again" choice and `CLAUDE_CODE_DISABLE_ACCOUNT_DIALOG=1` (`anthropics/claude-code#113656`).
- Added Remote Control, `/background`, `/fork`, and live command output viewing to Code Mode / Remote Control sessions.
- Added warnings that auto mode's built-in safety check is ending (and what changes for hooks editing tool input afterwards) in sessions connecting directly to Anthropic or through a gateway without the server-side check.
- Mods: Added messages, tools, and a `from` option to `$.model.complete` and `$.model.stream` (continuing from a cached prefix); changed a mod's own code to run without a JIT.
- Changed binaries for every platform to be compiled ahead of time: they ignore `BUN_INSPECT` and most `BUN_OPTIONS` flags, and on Linux and macOS need a stack limit of at least 540 KB.
- Linux: May fail to start with `vm.overcommit_memory=2`, at some `ulimit -d` values under 7 GB, or as x64 under Rosetta with its cache on.
- Changed permission prompts and questions to wait while an unsent message exists (send, clear, or stash with Ctrl+S to answer).
- Changed Remote Control to ask in the terminal before turning on by default (`remoteControlAtStartup` in MDM or `managed-settings.json` overrides; remove `disableRemoteControl: true` to re-enable where turned off).
- Changed auto mode to ask rather than refuse in more cases when its safety check cannot run; removed auto mode's one-time question before its first read outside working directories (`permissions.blockReadsOutsideWorkingDirectories` still blocks).
- Changed `/plugin install <name>@<marketplace>` to install at user scope right away, and open sessions load newly installed plugins without `/reload-plugins`.
- Changed HTTP hooks behind a company proxy with Bash sandbox on: list each hook's host in `sandbox.network.allowedDomains`.
- macOS: Computer use requires macOS 14 or later and refuses apps on the Claude desktop app's denied apps list.
- Windows: Temp paths use long names where `%TEMP%` has a short (8.3) name; worktrees in VS Code now use main checkout trust, auto memory, and MCP servers.

## Self-hosted Runner (Breaking & Operational Changes)

- Changed (breaking) `--trust-workspace false`: put allow rules, full-path folders, sandbox hosts, and model in the host's `settings.json` before updating.
- Changed (breaking) read-only Kubernetes ConfigMap/Secret config handling: review settings, rules, hooks, and `env` before updating; hook scripts need `defaultMode: 0755`; link/copy steps should add only absent files.
- Changed required wrapper script variables to include `SESSION_INGRESS_URL`, `CLAUDE_RUNNER_API_BASE_URL`, and `CLAUDE_CODE_RUNNER_FORWARDER_ORIGIN`.
- Fixed running sessions ending when tokens could not be renewed for a few minutes, and fixed SHA-256 git repository failures.

## Fixes, VSCode & Web Highlights

- Fixed `/btw` after a break following `promptCacheTtl` rather than `subagentPromptCacheTtl`.
- Fixed numeric env vars dropping units (`64k` = 64000; durations like `60s` ignored as plain 60), `~` expansion in `--settings=~/...` flags, CJK input at permission prompts, and double Ctrl+C/Ctrl+D cancellation in prompts/forms.
- VSCode: New installs start in the new look (`claudeCode.newLook` disables); added suggested follow-up tasks, Ctrl+F/Cmd+F find in chat, session rename, MCP forms, and navigation commands; rewinding in the new look continues in the same tab with an archived copy; Up keeps unsent draft.
- Remote Control & Claude on the web: Added folder picker at `claude.ai/code` (requires v2.1.334+) and Copy session ID; fixed SHA-256 repo startup and deleted start-branch reopening.
