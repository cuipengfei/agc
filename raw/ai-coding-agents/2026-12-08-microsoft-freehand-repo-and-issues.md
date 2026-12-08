# microsoft/FreeHand 仓库源码、文档、Changelog 与公开 Issue 摘录

> Source: https://github.com/microsoft/FreeHand ; https://microsoft.github.io/FreeHand/
> Collected: 2026-12-08
> Published: 2026-12-06

## 仓库元信息（2026-12-08 GitHub API 快照）

- Repository: `microsoft/FreeHand`
- Stars: 7171 | Forks: 493 | Primary language: Python | License: MIT
- Updated: `2026-12-08T12:25:05Z`
- Current release version in `src/freehand/runtime/agent.py` and `CHANGELOG.md`: `0.1.3` (`2026-12-06`)
- Package on PyPI: `freehand-ai` (`Python 3.10+`; `install.sh` installs Python 3.12 via `uv`)
- Directory layout: `src/freehand/` has 41 entries (`runtime/`, `integrations/`, `web/`, plus CLI/session/workbench/snapshot/mcp/acp/stats modules); `docs/` has 14 entries (`acp.md`, `benchmarks.md`, `ci.md`, `config.md`, `container.md`, `copilot.md`, `gateway.md`, `releasing.md`, `security.md`, `usage.md`, `web-ui.md`, `workbench.md`, `assets/`, `releases/`).

## README 核心定位与支持矩阵

> **An agent harness that leaves the decisions to the model.**
>
> Freehand gives a frontier model a runtime description of about 200 words, one `bash` tool, and control over its own context. Against Codex, Claude Code, Gemini CLI, OpenCode, Pi and DeepSeek Harness, on five benchmarks with three model families, it scored highest and cost least in every setting we ran, and it was fastest on average.
>
> **Use it with a frontier model.** Freehand leaves the decisions to the model, so it pays off when the model can make them well: with weaker models, traditional harnesses still do better.
>
> Alpha. **Freehand has no sandbox:** the model's commands run with your permissions and nothing asks first. Use a container or VM for code you do not trust (`docs/container.md`), and read the `docs/security.md`.

- Supported platforms: **macOS and Linux** (CLI and web interface also run in Linux under WSL2; **Native Windows: coming soon**).
- Desktop app (beta): unsigned preview installers on GitHub Releases (macOS Apple Silicon `.dmg`/`.zip`, Linux `.AppImage`, `.deb`, `.rpm`; macOS requires `xattr -cr /Applications/Freehand.app`).
- Static prefix before task begins: ~0.35K tokens and one tool (`bash`).
- Automatic compaction: adapted from `pi` (`badlogic/pi-mono`), **off by default** (`Settings -> Context` or `config.json`).
- Providers supported: OpenAI (`freehand login` with ChatGPT Plus/Pro or API key), Anthropic, GitHub Copilot (experimental, optional `microsoft-copilot-sdk==2.0.6`), Amazon Bedrock (`bedrock`, `bedrock-openai`), Azure OpenAI / Claude in Microsoft Foundry (`azure`, `azure-claude`), Google Vertex AI (`vertex`, `vertex-claude`, optional `freehand-ai[vertex]`), OpenAI-compatible Chat Completions (`openai-chat`), LiteLLM gateways.

## 系统提示词全文 (`src/freehand/prompt.md`)

```text
You are a coding agent. You run inside a minimal framework: one loop that sends this conversation to you, executes the tools you call, and appends their results. Nothing else is decided for you. How you approach the task, how you use your context, and so on are all yours to manage. We do not restrict how you complete the task; your goal is to complete it as efficiently and accurately as possible, giving it your best effort.

Tool: bash.

Your editable context is stored in {transcript_path}. The framework writes it after every turn. You can edit it to remove, shorten or reorganize anything; if the file changes, your version is what gets sent next. Good context management should reduce overhead and remove irrelevant information from the context so you can stay more focused and do better work. To view an image, add it as {image_part} to {transcript_path}; you will see it on the next turn.

After each turn the framework appends one line with the turn number, the current context size, tokens and cost so far, and elapsed time. When the task is done, reply without calling a tool: that reply ends the task, so say what was produced and where.
```

## 核心源码机制摘录（一手源码直读）

### 1. 运行时循环、可编辑 `transcript.json` 与自愈恢复 (`src/freehand/runtime/agent.py`, 1877 lines)

- Runtime stdlib boundary (`AGENTS.md` & `agent.py:19-20`): `Standard library only, Python 3.9+: the runtime is copied into task containers that only have a system python3.` (`src/freehand/integrations/harbor.py` copies runtime into benchmark containers).
- `load_transcript_if_edited` (`agent.py:1006-1044`) & `transcript.last_good.json` (`agent.py:1003-1004, 1084-1085, 1728-1738`):
  - Writes `transcript.json` after turns; preserves `.state/transcript.last_good.json` when valid and unedited.
  - Detects edits via SHA-256; appends current turn's tail; re-estimates tokens; calls `viewed_images(old, items)` (`agent.py:479-482`) to distinguish image-only viewing edits from general context trimming.
  - On JSON parse failure or API rejection (`HTTP 400/422` or stream validation while `self.edited_pending`), restores `.state/transcript.last_good.json` and injects `[harness] the API rejected your edited transcript ... the last accepted transcript was restored`.
- Image poison-pill recovery (`agent.py:1741-1754` & `providers.py:171-185, 1339-1365`):
  - `image_mime` sniffs leading magic bytes (PNG/JPEG/GIF/WEBP) rather than trusting file extensions (rejecting HTML error pages or truncated downloads saved as `.png`).
  - `Anthropic.materialize_images` resolves local image blocks on the wire only so bad attachments do not poison later turns.
  - On `400/422` image errors or `200` stream `image_input_error`, replaces image items in history with text placeholders and retries.
- Cross-API switching & encrypted reasoning recovery (`agent.py:924-950, 1755-1763`):
  - `switch_api` converts `transcript.json` across `openai-responses`, `anthropic`, and `openai-chat` formats when switching models mid-session, stripping earlier reasoning blocks (since reasoning signatures only verify for the originating model).
  - If an API rejects encrypted reasoning / thinking signature verification (`HTTP 400`), strips earlier reasoning blocks and retries.
- Crash recovery & incomplete stream continuation:
  - `repair_tool_pairs` (`agent.py:962-971, 1619, 1739`): fills unpaired `tool_call` entries after mid-turn crashes or `400 UNPAIRED` errors with error `tool_result` entries.
  - Incomplete output check (`agent.py:1850-1852`): `if not calls and resp.get("status") != "incomplete": return ...` — replies truncated by `max_output_tokens` continue the loop instead of stopping.
- Gateway error unwrapping (`_innermost`, `agent.py:642-656`): recursively extracts nested JSON error messages inside proxy wrappers (e.g., LiteLLM).

### 2. Provider 适配、历史前缀缓存断点与 WebSocket `response.steer` (`src/freehand/runtime/providers.py`, 1790 lines & `wsclient.py`)

- `Anthropic.cache_points` (`providers.py:1209-1236`):
  - Places explicit `cache_control: {"type": "ephemeral"}` breakpoints where each of the last three requests ended (`request_ends`).
  - Reason documented in source: `The top-level automatic breakpoint caches every request whole, but a read only finds an entry written at an earlier breakpoint within about 20 blocks. When the transcript is edited near its end (the model swapping images in and out through transcript.json), the last request's entry no longer matches and the edit is usually further back than that, so the whole prefix would be written again at the cache-write price.`
- `wsclient.py` & `providers.py:360-482`:
  - Pure stdlib RFC 6455 WebSocket client (supports HTTP `CONNECT` proxy tunnels and IPv6).
  - Sends user mid-turn messages as `{"type": "response.steer", "previous_response_id": ..., "input": text}` on OpenAI GPT-6 Responses WebSocket mode (`mid_turn_steering`: `"auto"`, `true`, or `false`).

### 3. 带外内容寻址审计日志 (`src/freehand/runtime/calltrace.py`)

- `trace_dir(root)`: `$FREEHAND_HOME/sessions/<id>` writes traces to `$FREEHAND_HOME/trace/<id>` (per `calltrace.py` docstring, kept outside the session directory the model reads or edits; per `docs/security.md`, `bash` runs with the user's permissions without a sandbox, so `bash` can still access this path).
- `blobs.jsonl` stores each distinct JSON value once keyed by SHA-256 (`{"h": ..., "v": ...}`); `requests.jsonl` logs each request with `frame`, `keep` (prefix count reused from previous request), `add` (new hashes), `sha` (SHA-256 of serialized HTTP bytes), `bytes`, and optional `cache_points` (items are stored unmarked in blobs so moving breakpoints do not mutate item hashes; `Reader.body(n)` re-applies breakpoints and `Reader.check(n)` verifies exact HTTP byte SHA-256).

### 4. 零 Schema 注入的 MCP CLI 下沉与 ACP 会话墓碑 (`src/freehand/mcp.py` & `acp_mcp.py`)

- `mcp.py`: MCP servers configured in `~/.freehand/config.json` (never from a repository) are listed only by name with `freehand mcp tools <server>` and `freehand mcp call <server> <tool>` in the first message; zero tool schemas are placed in the model `tools` array (only `bash` exists). Supports `0600` Unix socket persistent daemon (`DAEMON_IDLE_S = 300.0`).
- `acp_mcp.py`: `freehand acp` accepts up to 64 session-scoped MCP servers over private pipes without writing credentials to disk (`_literal: True`). Records `acp_mcp_names` in `session.json` and `.state/acp-mcp.json` tombstones (`_acp_removed`) so disconnected client servers fail closed and never silently fall back to global servers of the same name.

### 5. 借用对象库的回合级三路合并撤销 (`src/freehand/snapshots.py`)

- Creates one private Git repository per worked folder under `~/.freehand/snapshots/`.
- In an existing Git repo, writes project `.git/objects` path into `objects/info/alternates` (zero-copy borrowing; never writes to project repo, index, or branches; excludes `.gitignore` files and files over 1 MB or dependency folders).
- Turn boundaries: async pre-turn `checkpoint()` gated by `Agent.tools_gate` (`snapshots.py:2851-2853`, `agent.py:1491-1493`), plus turn-end snapshot.
- `/undo` and `restore_to`: runs `git merge-file -p` across `(current, turn-end, turn-start)` so edits made by the user in other lines are marked `kept` and preserved; same-line overlap raises `SnapshotConflict` unless `force=True` (saving `overwritten` for recovery); refuses one-click undo if another conversation overlapped in the same folder.

### 6. 跨工具本地账本统计 (`src/freehand/stats.py`)

- Scans Freehand sessions plus `~/.codex/sessions/**/rollout-*.jsonl` and `~/.claude/projects/*/*.jsonl` (deduplicated by `message.id` and `requestId`), estimating API list cost with Freehand's `PRICING` table side-by-side.

## 安全边界与产品工作台文档摘录 (`docs/security.md`, `docs/workbench.md`, `docs/web-ui.md`, `AGENTS.md`)

- **Zero repo-level config**: No `.freehand/config.json` exists; repositories cannot set `api_base`, add hooks (`src/freehand/hooks.py` reads `~/.freehand/config.json` only), or register MCP servers. Untrusted folders do not load `AGENTS.md` (`CLAUDE.md`) or project skills. Git invocations disable external fsmonitor hooks.
- **No sandbox / no approval prompts**: Commands run with the user's permissions in terminal, browser (`127.0.0.1` token-gated `freehand web`), headless (`freehand -p`), and `freehand acp`. Optional `pre_bash` hook and `shell_environment_policy` (`ignore_default_excludes: false` strips `*KEY*`, `*SECRET*`, `*TOKEN*`) live in user `~/.freehand/config.json`.
- **Workbench & Desktop**: Shared browser/Electron UI (`src/freehand/workbench.py`, `server.py`, `web/`, `desktop/`) with Cmd/Ctrl-K command palette, Files/Changes/Git/Preview side panel, integrated PTY terminal (`Cmd/Ctrl-J`, 3,000-line scrollback), worktrees under `~/.freehand/worktrees/`, SQLite draft storage (`~/.freehand/workbench.sqlite3`, mode `0600`, 96 MB cap), English and Simplified Chinese UI labels, live `response.steer` on Enter and queued follow-up on Cmd/Ctrl-Enter.

## 近期 Changelog 与 2026-12-08 公开 Issue 动态

- `CHANGELOG.md` `[0.1.3]` (2026-12-06) & `[Unreleased]`: added Amazon Bedrock, Azure, Google Vertex AI presets, ChatGPT plan limit readout via Codex CLI, per-connection model lists, per-line 3-way `/undo` merge protection (#197, fixed in Unreleased), and Arch/Omarchy AppImage CA lookup fix (#277).
- Open issues observed on `2026-12-08`:
  - `#350`: ACP: expose session model and reasoning effort via Session Config Options
  - `#349`: Use a Claude subscription through the Claude Agent SDK (like OpenCode's Claude Agent provider)
  - `#344` (`bug`): login copilot device-code flow can never complete: mode `"empty"` disables keytar and the bridge drops the plaintext-consent step
  - `#342` (`enhancement`): Amazon Bedrock with an AWS access key when no Bedrock API key is available
  - `#341`: ACP: `session/load` silently exits with code 0 when replaying >128 history notifications
  - `#335`: Anthropic provider: option for the 1-hour prompt cache TTL
  - `#334`: Claude Opus 5.5 on Bedrock: transcript edits rejected (thinking blocks bound to the conversation prefix)
  - `#332`: List Freehand in the ACP Registry
