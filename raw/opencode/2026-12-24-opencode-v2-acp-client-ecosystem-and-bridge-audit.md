# OpenCode v2 ACP Client Ecosystem, External Bridge, and Provider Plugins Audit

> Source: GitHub API & source files of `anomalyco/opencode`, `pi-is314/opencode-acp-client`, `armedi/opencode-acp-provider`, `noonomyen/opencode-acp-provider`, `Jibbarth/opencode-acp-provider`, `spequer/opencode-acp-gui`, and related repositories; npm registry; local `opencode --version`
> Collected: 2026-12-24
> Published: 2026-12-24

## Local CLI Snapshot

- `opencode --version`: `opencode v2.6.7`

## Upstream OpenCode ACP Status

### `anomalyco/opencode` `services/site/src/docs/content/cli/acp.mdx` (lines 1-45)

```mdx
1: ---
2: title: "ACP"
3: description: "Use OpenCode with an Agent Client Protocol client."
4: ---
5: 
6: `opencode acp` runs OpenCode as an [Agent Client Protocol](https://agentclientprotocol.com) agent, so you can use it
7: from an ACP client such as Zed. This example adds OpenCode to Zed:
8: 
9: ```json title="~/.config/zed/settings.json"
10: {
11:   "agent_servers": {
12:     "OpenCode": {
13:       "command": "opencode",
14:       "args": ["acp"]
15:     }
16:   }
17: }
18: ```
19: 
20: Other ACP clients use the same command and `acp` argument, but their configuration file and field names may differ. If
21: a graphical client can't find `opencode`, set `command` to the absolute path that `which opencode` prints.
22: 
23: ## Authentication
24: 
25: OpenCode uses the provider credentials it already has. Sign in from a terminal before you start the ACP client:
26: 
27: ```bash
28: opencode auth login
29: ```
30: 
31: OpenCode offers one auth method, `opencode-login`. By default it's an agent auth method. The `authenticate` request
32: accepts only that method and doesn't collect credentials. If a prompt fails because a provider needs authentication,
33: OpenCode returns ACP's `auth_required` error.
34: 
35: If the client sets `clientCapabilities.auth.terminal` to `true`, the auth method is a terminal auth method:
36: 
37: ```json
38: {
39:   "id": "opencode-login",
40:   "name": "Login with opencode",
41:   "description": "Run `opencode auth login` in the terminal",
42:   "type": "terminal",
43:   "args": ["--login"]
44: }
45: ```
```

### Feature Issue `#66354` & External PR `#68406`

- Issue `#66354`: url=`https://github.com/anomalyco/opencode/issues/66354`, state=`open`, title=`[FEATURE]: ACP client mode — drive external ACP agents from OpenCode`, created_at=`2026-11-25T11:34:15Z`, updated_at=`2026-12-17T13:40:13Z`
- PR `#68406`: url=`https://github.com/anomalyco/opencode/pull/68406`, state=`open`, draft=`False`, author=`40960`, title=`feat(core): support external ACP agents as turn backends, starting with Antigravity`, created_at=`2026-12-05T01:22:12Z`, updated_at=`2026-12-15T02:08:28Z`, additions=`10499`, deletions=`284`, changed_files=`112`, labels=`[]`, merged=`False`

## GitHub Repository Metadata Snapshot (2026-12-24)

### Primary & Adjacent Repositories

```json
[
  {
    "repo": "pi-is314/opencode-acp-client",
    "url": "https://github.com/pi-is314/opencode-acp-client",
    "description": "opencode v2 tui connect to any acp agent",
    "license": "Apache-2.0",
    "stars": 7,
    "forks": 3,
    "archived": false,
    "created_at": "2026-11-21T03:28:54Z",
    "pushed_at": "2026-12-23T04:20:52Z"
  },
  {
    "repo": "armedi/opencode-acp-provider",
    "url": "https://github.com/armedi/opencode-acp-provider",
    "description": "",
    "license": "MIT",
    "stars": 0,
    "forks": 1,
    "archived": false,
    "created_at": "2026-11-16T08:21:36Z",
    "pushed_at": "2026-12-05T05:13:15Z"
  },
  {
    "repo": "noonomyen/opencode-acp-provider",
    "url": "https://github.com/noonomyen/opencode-acp-provider",
    "description": "Connect any Agent Client Protocol (ACP) CLI agent as a native OpenCode provider.",
    "license": "None",
    "stars": 0,
    "forks": 0,
    "archived": false,
    "created_at": "2026-12-05T21:04:07Z",
    "pushed_at": "2026-12-06T06:28:09Z"
  },
  {
    "repo": "Jibbarth/opencode-acp-provider",
    "url": "https://github.com/Jibbarth/opencode-acp-provider",
    "description": "Expose an ACP (Agent Client Protocol) agent as an OpenCode model provider",
    "license": "MIT",
    "stars": 2,
    "forks": 2,
    "archived": false,
    "created_at": "2026-10-04T18:25:31Z",
    "pushed_at": "2026-11-22T21:48:56Z"
  },
  {
    "repo": "spequer/opencode-acp-gui",
    "url": "https://github.com/spequer/opencode-acp-gui",
    "description": "OpenCode 2.6 Desktop status pill and controls for ACP agent sessions (opencode-antigravity-plugin, opencode-acp-provider)",
    "license": "None",
    "stars": 0,
    "forks": 0,
    "archived": false,
    "created_at": "2026-12-18T09:50:35Z",
    "pushed_at": "2026-12-18T09:53:06Z"
  },
  {
    "repo": "system1970/opencode-antigravity-acp",
    "url": "https://github.com/system1970/opencode-antigravity-acp",
    "description": "Use your Antigravity subscription models in OpenCode via the official agy acp protocol, with Code Mode, MCP tools, skills, AGENTS.md, and cross-model context handoff.",
    "license": "MIT",
    "stars": 89,
    "forks": 35,
    "archived": false,
    "created_at": "2026-11-19T20:57:27Z",
    "pushed_at": "2026-12-07T12:34:23Z"
  },
  {
    "repo": "bukanpeneliti/opencode-agy-client",
    "url": "https://github.com/bukanpeneliti/opencode-agy-client",
    "description": "Antigravity (agy acp) thin-client provider for OpenCode v2 with quota UI, Code Mode, skills, worktrees, and subagents",
    "license": "MIT",
    "stars": 2,
    "forks": 2,
    "archived": false,
    "created_at": "2026-12-07T11:17:41Z",
    "pushed_at": "2026-12-23T08:43:44Z"
  },
  {
    "repo": "Vdimitrov73/vibe-acp-client",
    "url": "https://github.com/Vdimitrov73/vibe-acp-client",
    "description": "Vibe ACP client for Mistral Vibe and Opencode Plugin Provider for Vibe models",
    "license": "MIT",
    "stars": 5,
    "forks": 1,
    "archived": false,
    "created_at": "2026-12-14T21:19:10Z",
    "pushed_at": "2026-12-22T04:52:36Z"
  },
  {
    "repo": "lavinhoque33/omp-deck",
    "url": "https://github.com/lavinhoque33/omp-deck",
    "description": "Native desktop app (Linux + Windows) for the omp coding agent: persistent session tabs, split view, agents dashboard, session tree, git review, and a phone companion over a self-hosted end-to-end encrypted relay.",
    "license": "Apache-2.0",
    "stars": 29,
    "forks": 4,
    "archived": false,
    "created_at": "2026-10-22T02:59:59Z",
    "pushed_at": "2026-12-23T12:54:42Z"
  }
]
```

### Disambiguated Reverse-Direction / Unrelated Repositories

```json
[
  {
    "repo": "gaojunran/opencode-acp-bridge",
    "url": "https://github.com/gaojunran/opencode-acp-bridge",
    "description": "ACP (Agent Client Protocol) bridge for opencode — share one opencode serve across every Zed window",
    "license": "MIT",
    "stars": 3,
    "forks": 2,
    "archived": false,
    "created_at": "2026-10-02T14:28:17Z",
    "pushed_at": "2026-10-13T17:20:57Z"
  },
  {
    "repo": "josephschmitt/opencode-acp",
    "url": "https://github.com/josephschmitt/opencode-acp",
    "description": "",
    "license": "None",
    "stars": 26,
    "forks": 0,
    "archived": false,
    "created_at": "2025-09-04T16:03:25Z",
    "pushed_at": "2025-09-04T16:24:58Z"
  },
  {
    "repo": "atlantech/opencode-acp-client",
    "url": "https://github.com/atlantech/opencode-acp-client",
    "description": "",
    "license": "None",
    "stars": 0,
    "forks": 0,
    "archived": false,
    "created_at": "2026-04-14T22:54:33Z",
    "pushed_at": "2026-04-17T11:07:14Z"
  },
  {
    "repo": "ranxianglei/opencode-acp",
    "url": "https://github.com/ranxianglei/opencode-acp",
    "description": "稳定可用Active Context Pruning — model-driven context management for OpenCode ，200K tokens is enough. ，主动压缩上下文，20w token足以",
    "license": "NOASSERTION",
    "stars": 287,
    "forks": 20,
    "archived": false,
    "created_at": "2026-05-18T09:34:57Z",
    "pushed_at": "2026-11-23T15:49:12Z"
  }
]
```

### npm Registry Snapshot

```json
[
  {
    "pkg": "opencode-acp-client",
    "data": {
      "version": "0.4.0-rc.0",
      "time.modified": "2026-12-15T03:54:11.399Z",
      "engines": {
        "node": ">=20"
      }
    }
  },
  {
    "pkg": "opencode-acp-provider",
    "data": {
      "version": "1.1.5",
      "time.modified": "2026-12-03T10:49:22.837Z",
      "engines": {
        "node": ">=24"
      }
    }
  }
]
```

## 1. External Bridge Server: `pi-is314/opencode-acp-client`

- Repo license: Apache-2.0; declared opencodeVersion: >=2.0.0
- PR `#42`: url=`https://github.com/pi-is314/opencode-acp-client/pull/42`, title=`fix(tui): register bridge URL in isolated opencode service.json for v2.6+`, state=`closed`, merged_at=`2026-12-22T13:36:25Z`, merge_commit_sha=`ac40fc7a8041ea4352c2fa97668c70d77232c641`

### `package.json`

```json
{
  "name": "opencode-acp-client",
  "version": "0.4.0-rc.0",
  "license": "Apache-2.0",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/pi-is314/opencode-acp-client.git"
  },
  "homepage": "https://github.com/pi-is314/opencode-acp-client#readme",
  "bugs": {
    "url": "https://github.com/pi-is314/opencode-acp-client/issues"
  },
  "type": "module",
  "description": "A terminal ACP client whose interface is the opencode v2 TUI: it launches the TUI and connects it to any ACP agent over stdio.",
  "keywords": [
    "acp",
    "agent-client-protocol",
    "opencode",
    "tui",
    "cli",
    "agent"
  ],
  "bin": {
    "opencode-acp-client": "./dist/index.js",
    "oc-acp-client": "./dist/index.js"
  },
  "publishConfig": {
    "access": "public"
  },
  "scripts": {
    "build": "node scripts/build.mjs",
    "typecheck": "tsc -p tsconfig.json --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "dev": "node --experimental-strip-types src/index.ts",
    "verify": "bash scripts/verify.sh",
    "verify:version": "bash scripts/check-opencode-version.sh",
    "watch:opencode": "bash scripts/watch-opencode-releases.sh --once",
    "e2e": "bash scripts/e2e-smoke.sh",
    "e2e:entry": "bash scripts/e2e-entry.sh",
    "e2e:service": "node scripts/e2e-service.mjs",
    "e2e:agent": "bash scripts/e2e-real-agent.sh",
    "e2e:tui": "bash scripts/e2e-real-tui.sh",
    "e2e:epilogue": "bash scripts/e2e-epilogue.sh",
    "e2e:dsh-acp": "bash scripts/e2e-dsh-acp.sh",
    "prepack": "pnpm build",
    "prepare": "node scripts/prepare.mjs",
    "e2e:protocol": "node scripts/e2e-protocol.mjs",
    "e2e:desktop": "node scripts/e2e-desktop.mjs",
    "e2e:todo:win": "node scripts/e2e-todo-windows.mjs",
    "e2e:restore-tab:win": "node scripts/e2e-restore-tab-windows.mjs",
    "e2e:permission:win": "node scripts/e2e-permission-windows.mjs",
    "e2e:cancel:win": "node scripts/e2e-cancel-windows.mjs",
    "e2e:matrix": "node scripts/e2e-matrix-real.mjs",
    "e2e:conversation": "node scripts/e2e-real-conversation.mjs",
    "verify:win": "node scripts/verify-windows.mjs",
    "e2e:web": "node scripts/e2e-web.mjs",
    "e2e:capabilities": "bash scripts/e2e-capabilities.sh",
    "verify:provision": "bash scripts/verify-provision.sh",
    "verify:private": "bash scripts/verify-run.sh",
    "verify:all": "bash scripts/verify-all.sh",
    "verify:fresh": "bash scripts/verify-fresh.sh",
    "verify:real": "bash scripts/verify-real-agents.sh",
    "watch:agents": "bash scripts/check-agent-releases.sh all"
  },
  "engines": {
    "node": ">=20"
  },
  "devDependencies": {
    "@types/node": "^22.10.2",
    "ajv": "^8.20.0",
    "esbuild": "0.21.5",
    "typescript": "^5.7.2",
    "vitest": "^2.1.8"
  },
  "files": [
    "dist"
  ],
  "opencodeVersion": {
    "range": ">=2.0.0",
    "tested": [
      "2.0.28",
      "2.0.27",
      "2.0.22"
    ],
    "note": "The client's HTTP/SSE surface is what this bridge serves; v1 speaks a different event vocabulary and is rejected by src/opencode-bin.ts."
  },
  "dependencies": {
    "@agentclientprotocol/sdk": "^2.8.0",
    "@effect/platform-node": "4.1.0",
    "@opencode/client": "2.5.0",
    "@opencode/protocol": "2.5.0",
    "@opencode/schema": "2.5.0",
    "@opencode/util": "2.5.0",
    "@opentunnel/client": "0.4.0",
    "effect": "^4.1.0",
    "zod": "^4.6.7"
  }
}
```

### `docs/ARCHITECTURE.md` (lines 1-95)

```markdown
1: # Architecture
2: 
3: > 中文版：[ARCHITECTURE.zh.md](ARCHITECTURE.zh.md)
4: 
5: ## Process model
6: 
7: One bridge process. Inside it:
8: 
9: ```
10:                  ┌───────────────────────────────── oc-acp-client ──────────────────────────────────┐
11: opencode v2 client │                                                                         │
12:    │ HTTP/SSE    │  src/server.ts      routes + lifecycle                                    │
13:    ├────────────▶│    │                                                                      │
14:    │             │    ├── src/sse.ts        SseHub: fan-out + bounded replay ring            │
15:    │             │    ├── src/state.ts      sessions / messages / parts (in-memory)          │
16:    │             │    └── src/translate/    ACP session/update → opencode v2 events          │
17:    │             │          ▲                                                                 │
18:    │             │          │                                                                 │
19:    │             │  src/acp/client.ts   JSON-RPC over stdio, request correlation, timeouts    │
20:    │             │          │                                                                 │
21:    │             └──────────┼─────────────────────────────────────────────────────────────────┘
22:    │                        │ ACP stdio
23:    │                        ▼
24:    │                    one ACP connection per agent program (sessions multiplexed)
25: ```
26: 
27: **One ACP connection per agent program, sessions multiplexed.** One process per
28: `(command, args)`; every session is a `session/new` on it. Each session still has its
29: own catalog (`AcpClient` tracks config per session id) and its own translator, and
30: **only the process is shared**. The cost is real: an agent crash or exit takes every
31: session on that connection with it.
32: 
33: **Tabs are hydrated lazily, on purpose.** The native opencode v2 TUI prefetches every
34: remembered tab (metadata immediately, then each transcript 300 ms later) — cheap
35: there, because one server process reads SQLite. Here a transcript read that has to
36: be loaded is a whole agent process doing `session/load`/`session/resume`, and a
37: backend with a workspace lock (dsh) refuses the second load. So `session/load` is
38: **single-flight**: one at a time, and a concurrent read for another unloaded tab
39: waits its turn and then loads its own transcript.
40: 
41: ★ It must not be answered from what the bridge has instead. The client's
42: `createSync()` treats any HTTP 200 as final and caches it (`session.message:<id>`
43: = `true`) with whatever came back — an empty list included — for the life of the
44: TUI and beyond, because the cache is keyed by session id. Answering a
45: not-yet-loaded tab `200 []` therefore blanked it permanently, which is what the
46: old "lazy" path did. Serialising costs one load per tab the client asks for;
47: answering early costs the tab.
48: 
49: ## A turn, end to end
50: 
51: ```
52: client                     bridge                          agent
53:   │ POST /api/session/:id/prompt
54:   ├─────────────────────────▶
55:   │                          │ append user message, emit message.* for it
56:   │ ◀── 200 placeholder ─────┤ (response returns immediately; the turn runs on)
57:   │                          │
58:   │                          │ spawn agent (lazily) → initialize → session/new
59:   │                          ├───────────────────────────────▶
60:   │                          │ ◀──────────── sessionId ────────
61:   │                          │ emit turn.wait + session.status(busy)
62:   │                          ├── session/prompt ─────────────▶
63:   │                          │                                │
64:   │ ◀── message.part.delta ──┤ ◀── session/update(chunk) ──────┤
65:   │ ◀── message.part.updated─┤
66:   │ ◀── permission.asked ────┤ ◀── request_permission ─────────┤
67:   │ POST …/permission/:id/reply
68:   ├─────────────────────────▶ ├── result(selected) ──────────▶
69:   │ ◀── permission.replied ──┤
70:   │                          │ ◀── prompt resolves(stopReason)─┤
71:   │ ◀── session.idle ────────┤ emit turn.idle + session.status(idle)
72:   │ ◀── turn.idle ───────────┤
73: ```
74: 
75: Two things that are easy to get wrong and are deliberate here:
76: 
77: - **The HTTP response is a placeholder.** Awaiting the whole turn would block the
78:   request for minutes and the client would time out. The real content arrives on
79:   `/api/event`.
80: - **Every open part is closed at turn end.** A `reasoning` part that never gets
81:   an `end` is a spinner that never stops — most visible when a turn is
82:   interrupted and no final message ever arrives.
83: 
84: ## Modules
85: 
86: | File | Responsibility |
87: |---|---|
88: | `src/index.ts` | CLI parsing; prints the ready line |
89: | `src/server.ts` | routes, session verbs, the prompt/turn lifecycle |
90: | `src/sse.ts` | `/api/event`: fan-out, `server.connected` handshake, bounded replay for `Last-Event-ID` |
91: | `src/state.ts` | sessions, messages, parts |
92: | `src/contract.ts` | the opencode v2 surface we implement (observed, not invented) |
93: | `src/acp/client.ts` | spawn, JSON-RPC, correlation, timeouts, callback answering |
94: | `src/acp/capabilities.ts` | negotiate + degrade |
95: | `src/translate/events.ts` | the ACP→opencode v2 mapping |
```

### `docs/COMPAT-OPENCODE.md` (lines 1-110)

```markdown
1: # opencode v2 compatibility
2: 
3: > 中文版：[COMPAT-OPENCODE.zh.md](COMPAT-OPENCODE.zh.md)
4: 
5: ## The policy
6: 
7: **opencode >= 2.0.0.** Declared in `package.json` (`opencodeVersion`), enforced by
8: `src/opencode-bin.ts` (`MIN_MAJOR_VERSION`), asserted by
9: `tests/version-policy.test.ts`, and held to a real binary by
10: `scripts/check-opencode-version.sh`.
11: 
12: The gate is a **major** check, and only that: within v2 the surface we serve has
13: been additive so far, and a minor-version whitelist would reject new releases for
14: no measured reason. What it does catch is v1, which speaks an entirely different
15: event vocabulary — the failure mode there is a silent, empty TUI, so a released
16: minor is a much better trade than a silent one.
17: 
18: | | |
19: |---|---|
20: | Declared range | `>=2.0.0` |
21: | Rejected | v1 (different event vocabulary), and anything unparseable |
22: | CLI surface | `opencode --server <url>` (v2). v1's `opencode attach` is *not* what this drives |
23: | Enforced fatally | when we launch the TUI ourselves (the default) |
24: | Enforced as advice | with `serve` (see [DEVELOPMENT.md](DEVELOPMENT.md)): the TUI may be started separately, so a missing or v1 binary is a warning, not a failure |
25: 
26: ## Versions verified
27: 
28: | opencode v2 | Date | What was run |
29: |---|---|---|
30: | **`v0.3.0` release run** | 2026-11-27 | The release gate on all three platforms against `main` at `921b60c`: **480 unit tests 0 skipped**, `verify` passed on macOS and Debian 12, `verify:windows` passed on Windows 11. The real-agent matrix grew to **5 builds × 8 agents** (`opencode acp`, `pi` via `pi-acp`, `claude`, `codex`, `qwen`, `dsh`, `agy`, `gemini`): **40/40 PASS on Linux**, 39 PASS + 1 UNKNOWN on Windows, and on macOS every cell passed except one gemini UNKNOWN. **The matrix itself was the thing that needed fixing most of the time**, and each finding looked like an agent bug first: a turn-1 prompt ("In one short sentence: what is a protocol?") was read as a session-title instruction about a quarter of the time; a recall check accepted only `repeat` while turn 1 asked for `PROTOCOL`, so a model that kept the first word was graded a memory failure; `pi-acp` passes while quoting 27 SKILL.md paths unless `quietStartup: true`; `pi` needs `defaultProvider` and `defaultModel` as separate fields, or the ACP model option stays on `anthropic/claude-opus-5-5` and every cell dies in four seconds. `agy` reads only the environment (not `~/.gemini/.env`), which the harness now states. Two environment faults were real: the local proxy gateway stopped answering, which broke `claude` (it proxies Anthropic through that port), and macOS `pi` was missing the provider fields Linux had. ★ Recorded because it cost an hour: a cell that fails intermittently and passes after an unrelated change is a signal about the test — read the ACP frames before blaming the transport. |
31: | **`v0.2.0` release run** | 2026-11-26 | The release gate, run on all three platforms against `main` at `9cabeb7`: **445 unit tests 0 skipped**, `verify` EXIT=0 on macOS and on Debian 12, `verify:win` passed on a Windows 11 VM, and the real-agent matrix at **5 builds × 7 agents** — `30 passed / 5 blocked / 0 failed` on Linux and Windows, `34 / 1 / 0` on macOS. The matrix covers **opencode v2.0.32, v2.1.4, v2.2.7, v2.3.2 and v2.4.1**, and every `opencode acp` cell passed on every platform. **Two defects in the suite itself surfaced only here**, both Windows: two assertions compared a raw path against `JSON.stringify(content)` and could never match a `C:\\` spelling, and merging the Windows-fixes branch left an empty `describe {}` that makes vitest fail a whole FILE ("No test found in suite") while every individual test still reports green. Both fixed before the release. ★ Two of the earlier Windows failures were **not** Windows bugs at all: `--help` lost its forwarded-flag section because opencode answers with CRLF *and* because npm installs it as a `.cmd` that `execFileSync` cannot launch without a shell. |
32: | **2.0.0 / 2.1.0 / 2.2.7** | 2026-11-13 | The boundary matrix, run end to end by `scripts/compat-matrix.sh` on macOS: **3 cells, 0 failed**. The point was not to re-prove HTTP (the per-release rows above do that) but to find assertions that only hold on the newest release. It found four, all ours, plus two differences that are the client's own: v2.0.0 does not group a lone `websearch` (only grep/glob count as exploration), and v2.0.0's `/timeline` **kills the TUI** (v2.2.7 moved that view into a plugin). |
33: | `v2.4.6` | 2026-12-08 | `pnpm verify:version 2.4.6` (private prefix, macOS): **785 unit tests / 60 files / 0 skipped**, 203 doc links, spec conformance 59 probes **38 pass / 21 note / 0 fail**, smoke 20 scenarios, entry, service **17/0**, commands **21/0**, web UI **17/0**, **23 real-TUI modes all ✓ on 2.4.6's own screens** (the set has since grown to 25 with `service-restart` and `standalone`) (`GATE=0`, and the artifact names carry `tui-opencode_v2.4.6-`). The same tree also ran green on Linux (opencode 2.4.2) and Windows (2.3.2). HTTP surface against the pinned spec: **+5 paths, 0 removed** (all experimental — `automation/{id}/run`, `machine/file/{list,read,ticket}`, `machine/{name}/update`); schemas +9/−1, the removal being `Model.Speed`, which this bridge never emitted. `/usage` (OpenCode Go allowance windows) renders on our `data: null` answer — the honest "no workspace signed in" screen; upstream's removal of `model_speeds` / `/speed` / `/fast` touches nothing we referenced; a bare `--server` host now infers its scheme upstream (loopback → `http`, else `https`) and the CLI mirrors that rule. ACP: `session_info_update` gained `_meta["opencode/goal"]` (plus compaction/retry markers); we already translate that update for titles and ignore the metadata — the v2 TUI has no goal surface. |
34: | `v2.4.4` | 2026-12-03 | The whole gate against the release (`pnpm verify:version 2.4.4`, private prefix): **604 unit tests 0 skipped**, spec conformance 52 probes **31 pass / 21 note / 0 fail**, smoke 20 scenarios, service 17/17, web UI 15/15, **19 real-TUI modes + the epilogue** all ✓, `GATE=0`, and the owner's state directory byte-identical before and after. One upstream fix adopted: `775010069b` ("correctly identify localhost loopback URLs") replaced our hand-written localhost list with the same predicate (`isLoopbackHost`: `localhost`, `*.localhost`, a trailing dot, `::1`, `[::1]`, and any `127.*` IPv4), because the password boundary is drawn on it. One upstream fix deliberately NOT copied: `e702df9e74` ("refuse to overwrite an invalid service.json") — our `service.json` is a registration only and must stay replaceable after a crash, or a half-written file would block every start until someone deleted it by hand. New machine/workerd routes are new surface, answered as unknown routes; nothing removed that the bridge serves. |
35: | `v2.4.1` | 2026-11-24 | The whole gate plus the real-agent matrix on **all three platforms** (macOS, Debian 12, Windows): 436 unit tests 0 skipped, `verify` EXIT=0 on macOS and Linux, `e2e-protocol` 8/8 and `MODE=todo` 7/7 on Windows, and the matrix **5 builds × 5 agents PASS on every platform**. HTTP surface diffed against v2.3.2 (taken from the tag, `packages/protocol/openapi.json`): 142 → 146 routes, 518 → 528 schemas, **nothing removed** — the four new routes are experimental (`/api/experimental/machine`, `/machine/link`, `/machine/{name}`, `/job/{id}/cancel`) and the new schemas are their own plus `Model.Speed`, which `Model.Info` does not reference. The events the bridge emits (`session.execution.*`, `session.tool.*`, `session.step.*`, `SessionStatus`) are byte-identical between the two releases. **One behaviour change the gate tripped over**, again the client's own: the release-highlights screen is now a first-class setting (`highlights`, default on, `app.tsx` opens `DialogHighlights` on an idle home screen and waits for Enter), on top of the composer, so every mode waiting for input timed out with "the TUI never became ready". The harness writes `highlights: false` beside its verbosity pin. The TUI's own work is presentation only (composer tabs, a scripts tab, group-view); it makes no new API calls. |
36: | `v2.3.0` | 2026-11-14 | 139 → 139 routes, 498 → 500 schemas, **nothing removed**: `experimental.mcp.event` (we do not implement MCP) and `session.step.first-token`, which neither `packages/tui/src` nor `packages/app/src` consumes — it is a server-side timing event, so not emitting it changes nothing on screen. **Two behaviour changes the gate tripped over, both deliberate on the client's side:** a *What's new in this release* dialog on the first launch of a version (`dialog-highlights.tsx`, Enter clears it) held the composer, so every mode waiting for input timed out; and `session.verbosity` now defaults to `low`, which collapses a run of tool calls into one activity row (`dialog-config.tsx: default: "low"`), so tool-card assertions cannot read the row. The harness dismisses the dialog inside its wait and pins `session.verbosity: "high"` through `OPENCODE_CONFIG_DIR` — note the file is `cli.json` as of this release; `tui.json` is read only to migrate. Manifest moved to 140 routes afterwards. |
37: | `v2.2.7` | 2026-11-11 | The whole gate, run on macOS via `--path` against the v2 installer's binary. No route diff was taken (the surface is unchanged from 2.2.6 as far as this run could see: every route the bridge serves still answered, `check-openapi.py` reported the same 32 pass / 20 note / 0 fail). **What the run did find was ours**: the rendering mode's `send_prompt` helper typed the prompt, slept 1.6s and pressed Enter, which under load sometimes landed before the composer took keystrokes — the turn never started, and the failure looked like a translation-layer regression ("every layer is missing", no session id in the log, while the bridge had in fact served session/model/agent/command). The helper waits for its own text on screen now. Fixed, then the full gate passed. |
38: | `v2.2.6` | 2026-11-07 | 138 → 139 routes: one experimental addition, `GET /api/experimental/job?sessionID=&kind=` listing background work (`Job.Info = Job.Shell \| Job.Subagent \| Job.Image`). Nothing removed. The rest of the diff is schema-shape churn from the generator — the `location`/`types` query parameters went from `{anyOf: […]}` to an equivalent `{type: object, properties: …}`, and the ~100 "new" schemas are the v2 events getting modelled (`Event.ID`, `session.*`, `Job.*`) where they used to be bare enum strings. **`/api/event`'s `types` enum is 96 → 96: not one event type added or removed.** None of the eight schemas the bridge consumes changed, so no code change was needed. Worth knowing: the TUI gained transcript jumps inside subagent sessions (#60817) — that is its own native-session feature, not something the ACP path can reach. |
39: | `v2.2.5` | 2026-10-31 | No route change since v2.2.4 (138 routes); the only addition is the `Config.Compaction.Percent` schema. Nothing the bridge serves or consumes changed. |
40: | `v2.2.4` | 2026-10-31 | 134 → 138 routes: four experimental `artifacts` routes (`/api/experimental/artifacts`, `/providers`, `/{artifactID}`, `/{artifactID}/view/*`) with a pluggable-provider artifact store. Nothing removed. `/api/event`'s `types` enum grew by two (`artifact.updated`, `persistent-pty.updated`) — the bridge ignores `types`, so it is unaffected. None of the eight schemas it consumes changed. Verified end to end: **`pnpm verify:version 2.2.3` passes the whole gate** (16 real-TUI modes + epilogue green). |
41: | `v2.2.2` | 2026-10-30 | Same 134 routes — nothing added, nothing removed; the removed schema names are inline-variant renames (`*_1`/`*_2` → `Native`). Three widenings we already tolerate: the `types` query on `/api/model` and `/api/event` now also accepts `null`, and `/api/shell`'s `timeout` gained a maximum. Two new **optional** fields to know about: `Session.Info.time.busy` (start of the most recent execution; `idle` keeps the previous execution's end while one runs) and `PromptInput.FileAttachment.source`. The bridge sends neither — `busy` is optional and behaviour is driven by `session.execution.*` events, and attachments travel as `uri` — so no change was needed; full gate green. |
42: | `v2.2.1` | 2026-10-29 | Diffed against v2.2.0: the HTTP surface only **grows** — 4 experimental `schedule` routes added, nothing removed, and no `session/update` variant added or dropped. The one schema change is `Model.Variant.settings` narrowing to the new `Model.VariantSettings` (with `compaction` and `encoding` added), which stays open (`additionalProperties: {}`) and still accepts the `{id}` variants the bridge publishes. `fix(tui): show execution failures that happen before any step` makes the client render an `idle` message's `error`, which the bridge already sets, so a pre-step failure now shows a row instead of nothing. No code change was needed. |
43: | `v2.2.0` | 2026-10-27 | HTTP surface diffed against v2.1.4: 7 routes added (`/api/experimental/usage/limits`, `/api/plugin/gui`, `/api/experimental/media/{hash}`, the `generate/*` family, `fs/watch`), 1 experimental voice route dropped, 16 schemas changed additively. The TUI now asks for usage limits on startup and v2.2 typed models (`Model.Type`, `chat` by default), so the bridge answers `/api/experimental/usage/limits` with the declared `data: null`, names every model `chat`, and honours `?types=` on `GET /api/model`. The first full run of the real v2.2 TUI then found two regressions the HTTP surface cannot show: `!command` rendered nothing (its events must carry the `evt_` prefix both client generations strip) and any failed tool crashed the TUI (a tool part's `state.error` is `{type, message}`, not a string). Both fixed and screen-verified. |
44: | `v2.1.0` | 2026-10-20 | Added **todo lists** (tool `todowrite` behind `experimental.todo`) and **long-request** reliability; `/api/mcp` is now read during startup. v2.1 also fixed the ACP `usage_update.used` regression: it now reports `state.usage.last`, not the turn total. Real-TUI startup on this machine exceeded the old 60/120s ceilings; raised to 180/240s. |
45: | `v2.0.32` | 2026-10-17 | The client auto-updated again mid-week and the gate caught it twice: once as a real failure (the single-entry mode timed out — v2.0.32 performs one more full round of server reads before the composer renders, so the e2e wait went 60s → 120s) and once as the version gate. Full `verify` green, 157 checks; `CLIENT_VERSION_HINT` raised here |
46: | `v2.0.31` | 2026-10-17 | The gate detected the new release the day it shipped (the TUI auto-updates itself and warned: "Server at … has version 2.0.30; this client is 2.0.31"). Full `verify` against a temp-prefix install: 156 checks passed — typecheck, 231 unit tests, 53-probe spec conformance, smoke/entry, all real-TUI modes. `CLIENT_VERSION_HINT` bumped here, so the mismatch warning is gone |
47: | `v2.0.30` | 2026-10-16 | The version most of this repository's week was measured on: the form-dismiss DELETE fix, the CLI three-class contract, the resume/continue rework, fs/find + image attachments — every real-TUI probe ran against it. `pnpm verify` green at 157 checks |
48: | `v2.0.28` | 2026-10-13 | The version the gate caught on its own: this machine's client updated to it mid-review, the real-TUI step failed because a fixed `sleep 8` typed the prompt before the composer was ready, and the step now waits for markers instead of durations. Passing: typecheck, 118 unit tests, the 43-probe spec check, the smoke and entry suites, and both real-TUI phases (per-layer screen assertions on the live and reloaded screens; Escape twice → `session.interrupt` → `200`) |
49: | `v2.0.27` | 2026-10-13 | `pnpm verify` against the installed binary: typecheck, 118 unit tests, the published-spec conformance check (43 probes), the 7-scenario smoke suite, the entry-point suite, and the real-TUI acceptance in tmux (session reload renders history; `Escape` twice sends `session.interrupt` and gets `200 {interrupted}`) |
50: | `v2.0.22` | 2026-10-13 | The same gate against a release **six versions older** than the one this repository was developed on (npm-installed into a temp prefix; the client on this machine was untouched). Everything passed: typecheck, 118 unit tests, the 43-probe spec check, the smoke and entry suites, and **both real-TUI phases** — per-layer screen assertions on the live and the reloaded screen, and Escape twice → `session.interrupt` → `200`. That is what makes this a version gate rather than a regression suite for one build |
51: | `v2.0.0` | 2026-10-18 | The declared floor, run in full on **macOS** and on **Linux** (Alpine/musl in Docker). It is what found the `/pair` crash: v2.0.0's screen dereferences `urls` from `GET /api/server`, which the bridge did not serve; with the route added, the whole gate is green on both platforms |
52: 
53: A green row means the whole gate passed against that exact binary — not that the
54: version is "supported in principle". Adding a row is the output of the command
55: below.
56: 
57: **Platforms.** The whole gate — typecheck, unit tests, the 52-probe OpenAPI check and
58: every real-TUI mode in tmux — has run on **macOS** (darwin-x64) and on **Debian 12**
59: (glibc, x86_64):
60: 
61: | version | macOS | Debian 12 |
62: |---|---|---|
63: | v2.0.0 | ✓ | ✓ |
64: | v2.1.0 | ✓ | ✓ |
65: | v2.2.0 | ✓ | ✓ |
66: | v2.3.0 | ✓ | ✓ |
67: | v2.4.0 / v2.4.1 | ✓ | ✓ |
68: 
69: macOS carries additional point releases (v2.2.7 and others) recorded per version above.
70: An earlier Linux run used **Alpine/musl** in Docker at v2.0.0; the matrix above is glibc.
71: On Debian the unit suite also passes when launched from **PowerShell 7.4** (`pwsh`).
72: Windows runs typecheck and the unit suite on `windows-latest`; its TUI is not
73: measured (see [Windows](#windows)).
74: 
75: ## v2.4.1 → v2.4.4: what moved on the surface, and what we do about it
76: 
77: Measured by diffing the upstream protocol/schema/client packages between the two tags. Nothing here
78: broke us; the list exists so the next reader does not have to re-derive it.
79: 
80: **Twenty new HTTP endpoints, all under `/api/experimental/`.** `blob.*` (list/create/get/content/
81: update/remove — `blob.get` was also renamed from `:id` to `:blobID`), the `push.*` group (devices,
82: per-session bells, "pause all notifications"), `machine.*` (list/add/remove/update — a remote
83: machine's self-update), `space.*` (write/sync/subscribe/unsubscribe/reset), `experimental.flag.get`
84: and `skill.file`. **The TUI and the client's solid store reference none of them** (checked by grep:
85: zero hits), so they are features of opencode's own new surfaces (phone push, shared spaces, blob
86: dedup, multi-machine management) and are deliberately **not implemented** here. Our unknown-route
87: answer is a well-shaped empty envelope, so an accidental call cannot crash a client.
88: 
89: **One new event the client handles: `location.shutdown`** (`packages/schema/src/location-event.ts` —
90: an ephemeral event with an empty schema, broadcast when a server shuts down gracefully). We do not
91: emit it: a client on our bridge notices a stop as a closed stream and reconnects. That is a UX
92: difference, not a break — worth emitting if a "server stopped" state ever matters.
93: 
94: **`session.synthetic` is real** and now emitted for a slow/queued `session/load` (see
95: [docs/WEB-UI.md](WEB-UI.md) for the store's `message.sync` replacement rule).
96: 
97: **`session.revert.stage` / `session.revert.commit`** (the "undo when interrupting before the model
98: answers" gesture) have **no ACP counterpart** — ACP has no revert/undo method — so `/undo` keeps
99: failing through the declared unsupported-verb path rather than pretending.
100: 
101: **`Form.Info.metadata.kind`** is load-bearing for the web UI: its request tree only accepts
102: `question`, `websearch.provider` or `mcp-elicitation` (`session-request-tree.ts`), so an elicitation
103: form without `kind: 'mcp-elicitation'` is received by the store and never shown. We emit it now.
104: ## Verifying a version
105: 
106: ```bash
107: # what you already have, without installing anything
108: bash scripts/check-opencode-version.sh --path ~/.opencode/bin/opencode
109: 
110: # a specific release: installs it under a temporary HOME (your ~/.opencode is
```

### `docs/KNOWN-ISSUES.md` (lines 1-125)

```markdown
1: # Known issues and limits
2: 
3: > 中文版：[KNOWN-ISSUES.zh.md](KNOWN-ISSUES.zh.md)
4: 
5: > This page keeps only what is **still open** — unresolved problems and known limits. Fixed
6: > defects are not recorded in this repository; they live in a local, version-control-excluded
7: > document together with their reproductions and causes.
8: 
9: 
10: ## The web UI and the desktop are not supported yet (v0.4.0-alpha.0)
11: 
12: Status: **not supported in this release.** The bridge serves the conversation API they need and can
13: serve the compiled web page, but the surfaces they have and the TUI does not (file tree, git/diff
14: panels, terminal tab, settings/account screens) are incomplete — 89 of the published 161 routes are
15: not matched. Do not treat these clients as supported for any work until [ROADMAP.md](ROADMAP.md) §4
16: is done; this page will name them as supported only when that is true.
17: ## A round of messages disappears while you type 🟡 (observed, not reproduced, not located)
18: 
19: **Symptom.** While typing in the composer, the **most recent completed exchange** (the last user
20: message plus its reply) vanishes from the transcript.
21: 
22: **Status.** Not seen again recently, **not located and not ruled out**. This is not "fixed" —
23: nothing was changed for it.
24: 
25: **If it happens again**, run with the probe; it splits the single question "did the bridge hand over the newest
26: message":
27: 
28: ```bash
29: OPENCODE_ACP_CLIENT_MESSAGE_PROBE=1 oc-acp-client -- <agent>
30: ```
31: 
32: **Adjacent facts** (independent conclusions, none of them the cause):
33: 
34: - An idle SSE stream is reaped by the HTTP stack after roughly 45 s, and the client then
35:   reconnects and re-runs its whole bootstrap. **That part is handled**: `/api/event` emits a
36:   `: keepalive` comment frame every 15 s.
37: - The client's protection only covers "the user row + an unacknowledged send". The mechanism
38:   exists; the trigger is unknown.
39: 
40: ## Known limit: after a restart, `!` commands are not in the session history (same as upstream — **not a bug**)
41: 
42: **Reported**: `!ls` works immediately; quit, relaunch, and reopen the session from a tab or the
43: session list — **the conversation is all there, the shell command is not**.
44: 
45: ### Why: a `!` command never goes through an ACP agent
46: 
47: Three pieces of evidence, read from the v2.0.28 source:
48: 
49: 1. **The TUI uses a separate HTTP route** for shell, in parallel with the conversation:
50: 
51:    ```ts
52:    // packages/tui/src/component/prompt/index.tsx:1306
53:    if (currentMode === "shell") {
54:      const send = () => client.api.session.shell({ sessionID: target, command: inputText })
55:    ```
56: 
57:    The conversation goes through `session.prompt` (the agent records it); shell goes through
58:    `session.shell` (the agent is not involved).
59: 
60: 2. **Upstream's shell service says it keeps no session/message state**:
61: 
62:    ```text
63:    packages/core/src/shell.ts:57-59
64:      * Each `create` spawns one shell command, captures combined stdout/stderr to a
65:      * file-backed output by cursor. No session, message, or permission state lives here.
66:    ```
67: 
68: 3. **All three shell events are `ephemeral`**, while `session.message.*` is `durable`:
69: 
70:    ```ts
71:    // packages/schema/src/shell.ts:58-61
72:    const Created = ephemeral({ type: "shell.created", ... })
73:    const Exited  = ephemeral({ type: "shell.exited",  ... })
74:    const Deleted = ephemeral({ type: "shell.deleted", ... })
75:    ```
76: 
77: This bridge is the same: `startShell` makes **zero ACP calls**, it spawns directly. And ACP has
78: no "run a shell" method at all — its `terminal/*` runs the other way (the agent asks the client to
79: run a command), and this bridge deliberately does not announce that capability (rule 1).
80: 
81: ### Conclusion
82: 
83: ```text
84: conversation → through ACP → the agent records it → session/load replays it after a restart
85: !shell       → not through ACP → nobody records it → nothing to replay after a restart
86: ```
87: 
88: **Upstream opencode v2 behaves identically** — its shell is not in the history after a restart
89: either. So this is a known limit that matches upstream, not a defect here.
90: 
91: Regression evidence: the real-TUI `MODE=shell-history` assertions (`scripts/e2e-real-tui.sh`), which run in `pnpm verify`.
92: 
93: ---
94: 
95: # Resuming a session: the conclusions
96: 
97: Measured with `dsh --profile acp` (the built-in ACP profile). Three
98: complaints: the title does not change, "resume" does not seem to work, and the exit line becomes
99: the native `opencode -s …`. Each was traced to the end; the conclusions follow.
100: 
101: ## Open / undecided (none of these is a one-sided fix)
102: 
103: 1. **Some agents have no title surface** (`@deepseek-ai/dsh-acp` contains **zero** occurrences of
104:    `session_info_update`, and its `session/list` entries carry no title). The answer is a
105:    **deterministic fallback title** (first input, one line, at most 48 characters, `…` if longer;
106:    `derivedTitle()`). Priority: agent title > user rename > fallback > directory name/marker;
107:    `SessionRecord.titleFrom*` records the source, so the fallback never overwrites something
108:    better. The fallback is **not written to the session map** (that map holds ids, not message
109:    text).
110: 2. **Starting with N tabs spawns N agent processes** (`/message`, `/api/model` and
111:    `/api/command` all start one along the way; two tabs measured two loads). Under the built-in
112:    `acp` profile those loads **get no history at all** — pure waste, and single-writer backends
113:    step on each other. The fix (lazy loading) depends on the TUI's internal read order, which is
114:    medium-high risk and needs its own round of verification.
115: 3. **The fallback when a resume fails**: today it starts a new session and says so. The stricter
116:    alternative is to create nothing, leave the tab empty, and create on the next input. Both are
117:    honest; they differ in the cost of failure (one extra empty session in the agent's store)
118:    against availability.
119: 4. A fresh launch pre-creates an empty shell session and eagerly starts an agent, while the TUI
120:    itself does **not** open a session (measured: with no input at all, one session and one agent
121:    for the whole run — the `empty` scenario in `scripts/e2e-epilogue.sh`). But **the first submit
122:    POSTs the TUI's own session**, so there end up being two sessions and two agents, and the
123:    pre-created one stays empty forever. (`GET /api/model`'s pending path can also start the
124:    catalog, so whether the pre-create step is still needed deserves its own measurement.)
125: 
```

### `docs/AGENT-CAPABILITIES.md` (lines 1-100)

```markdown
1: # What each agent's missing capabilities cost you here
2: 
3: > 中文版：[AGENT-CAPABILITIES.zh.md](AGENT-CAPABILITIES.zh.md)
4: 
5: > This page records **measured agent capabilities** and the **user-visible consequences** they
6: > have in this project. The general degradation rules are in [ACP-COMPAT.md](ACP-COMPAT.md); the
7: > protocol method list is in [ACP-MATRIX.md](ACP-MATRIX.md); the session machinery (two ids,
8: > resume paths, and the "a failed load never creates" rule) is in [SESSION-LIFECYCLE.md](SESSION-LIFECYCLE.md).
9: 
10: ## 0. How to read it (evidence levels)
11: 
12: | Level | Meaning |
13: |---|---|
14: | **①** | **Measured here**: the agent was started on this machine, `initialize` was sent, and `agentCapabilities` was read back |
15: | **②** | **Published source**: the agent's published source was read (a checkout or unpacked package on this machine) |
16: | **③** | **A survey says so**: only external research claims it; **not re-checked here** |
17: 
18: A cell with no level is **①**. **Capabilities are negotiated, not constant** — an agent upgrade changes them, so re-measure after one.
19: 
20: ## 0.5 Identify an agent by `agentInfo`, not by its profile name
21: 
22: dsh's ACP entry point is the built-in ACP app (`@deepseek-ai/dsh-acp-app`), `dsh --profile acp` on
23: the command line. A profile name can be renamed, deleted, or pointed at another implementation.
24: **The identity is the `agentInfo` (name + version) and `agentCapabilities` that `initialize`
25: returns**, not the profile name on the command line.
26: 
27: | agent (identity) | Package / source | `agentInfo` | End-to-end coverage |
28: |---|---|---|---|
29: | dsh built-in ACP | `@deepseek-ai/dsh-acp-app` | whatever the agent reports in `initialize` | ✅ full `e2e:dsh-acp` run, repeatedly |
30: | opencode | the official `opencode acp` subcommand | `OpenCode 2.0.32` | 🟡 initialize, TUI probes, frames; real-model turn pending |
31: | claude | `@agentclientprotocol/claude-agent-acp` | `0.93.0` (title: Claude Agent) | ⬜ **initialize only** |
32: | codex | `@agentclientprotocol/codex-acp` | `2.2.2` (title: Codex) | ⬜ **initialize only** |
33: 
34: ## 1. The capability table
35: 
36: ### 1.0 The thirteen agents covered
37: 
38: | agent | command | who ran it | depth |
39: |---|---|---|---|
40: | dsh built-in ACP | `dsh --profile acp` | `e2e:dsh-acp` + `e2e:matrix` | ✅ full flow, repeatedly |
41: | opencode | `opencode acp` | `e2e:matrix`, `e2e-agent-matrix` | ✅ end to end, across TUI versions |
42: | agy (Antigravity) | `agy acp` | `e2e:matrix` | ✅ macOS; Linux blocked inside the agent |
43: | qwen-code | `qwen --acp` | `e2e:matrix`, `e2e-agent-matrix` | ✅ end to end, 3 platforms |
44: | codex | `@agentclientprotocol/codex-acp` | `e2e:matrix`, `e2e-agent-matrix` | ✅ end to end |
45: | claude | `@agentclientprotocol/claude-agent-acp` | `e2e:matrix`, `e2e-agent-matrix` | ✅ end to end |
46: | pi | `pi-acp` | `e2e:matrix` | ✅ all three platforms |
47: | gemini | `gemini --acp` | `e2e:matrix`, `e2e-agent-matrix` | ✅ end to end (needs a settings file) |
48: | copilot | `copilot --acp` | `e2e:matrix` | ✅ end to end |
49: | qoder (CN) | `qoderclicn --acp` | `e2e:matrix` | ✅ end to end |
50: | kimi | `kimi acp` | `e2e:matrix` | ✅ end to end (upstream turn bug, see 2.11) |
51: | Hermes Agent | `hermes acp` | `e2e:matrix`, `e2e-agent-matrix` | ✅ 3-turn conversation (2026-12-02) |
52: | Kiro CLI | `kiro-cli acp` | `e2e:matrix`, `e2e-agent-matrix` | ✅ 3-turn conversation (2026-12-02) |
53: 
54: The table below covers only the **four whose `initialize` reply was read field by field**. For the
55: other nine the raw reply was never recorded that way, so **their cells are left empty** rather than
56: turning "it ran" into "every capability was checked".
57: 
58: ### 1.1 Capabilities
59: 
60: | capability | dsh built-in ACP | opencode acp | claude-acp | codex-acp |
61: |---|---|---|---|---|
62: | `loadSession` (replay history on resume) | **✗** | ✓ | ✓ (①, e2e pending) | ✓ (①, e2e pending) |
63: | `sessionCapabilities.resume` | ✓ | ✓ | ✓ | ✓ |
64: | `sessionCapabilities.list` (discover old sessions / titles) | ✓ | ✓ | ✓ | ✓ |
65: | `sessionCapabilities.close` | ✓ | ✓ | ✓ | ✓ |
66: | `sessionCapabilities.delete` | **✗** | ✓ | ✓ | ✓ |
67: | `sessionCapabilities.fork` | ✗ | ✓ | ✓ | ✓ |
68: | `sessionCapabilities.additionalDirectories` | ✗ | ✓ | ✓ | ✓ |
69: | `promptCapabilities.image` | **✗ (explicitly false)** | ✓ | ✓ | ✓ |
70: | `promptCapabilities.embeddedContext` | **✗ (explicitly false)** | ✓ | ✓ | ✓ |
71: | `session/set_config_option` (switch model) | ✓ | ✓ | ✓ | ✓ |
72: | `session_info_update` (agent renames a session) | **✗ (0 times measured)** | **✗ (② source)** | ✓ (③) | ✓ (③) |
73: | `session/list` entries carry `title` | **✗ (no title)** | ✓ (② `withTimestampedFallback`) | unconfirmed | unconfirmed |
74: | auth methods | none (`authMethods: []`) | `opencode auth login` | `auth.logout` (login is its own channel) | `api-key` / `chat-gpt` |
75: 
76: In one sentence: **dsh's built-in ACP lacks the three big ones (`loadSession`, images, titles)**;
77: opencode v2 has the fullest surface. claude and codex have had their **initialize** read back, but
78: end-to-end (a real turn, the TUI, resume) is not yet verified.
79: 
80: ## 2. Agent by agent: what you lose here
81: 
82: ### 2.1 dsh built-in ACP (`@deepseek-ai/dsh-acp-app`)
83: 
84: ```bash
85: oc-acp-client -- dsh --profile acp      # the profile name is a local example
86: ```
87: 
88: | Missing capability | What it costs you here |
89: |---|---|
90: | `loadSession` | **The resume works but shows no history**: `-s` takes `session/resume` (reconnect the same session, no replay), the tab **keeps the real name** (no marker), and the transcript gains a `◈ Notice`: **`Resumed without showing history: this agent "<agent command>" has no session/load capability`**. Whether the context survived is **not guaranteed** — measured both ways on one profile (remembered once after a model switch, not the next time). |
91: | Titles | It pushes no `session_info_update`, and its `session/list` entries carry no `title` → the title can only be **derived from the first prompt** (which is written to the map, so a resume still shows the real name; a session with no prompt gets the directory name). |
92: | `promptCapabilities.image` / `embeddedContext` | Image and embedded-context blocks are **dropped and logged**; the text is still sent. |
93: | `sessionCapabilities.delete` | Deleting in the TUI only removes the local side (map entry + tab); **the agent's session stays**. The bridge tries one `session/delete` in the background; this agent may not even answer, and the timeout logs `agent could not release <id>`. |
94: | fork / additionalDirectories | Absent; the bridge does not announce them either, so nothing is lost on screen. |
95: 
96: 
97: ### 2.2 opencode acp
98: 
99: ```bash
100: oc-acp-client -- opencode acp
```

### `src/acp/client.ts` (elicitation & `mcpServers: []` excerpts)

```ts
374:       // The SDK's generated `CreateElicitationResponse` is a stricter nominal type than the
375:       // protocol needs; ours carries exactly the same two fields (`action`, `content`) and
376:       // is what the rest of this repo speaks, so the cast is at the boundary and nowhere else.
377:       .onRequest('elicitation/create', async (context) =>
378:         (await this.answerElicitation((context.params ?? {}) as ElicitationRequest)) as never,
379:       )
380:       // ★ Iron rule 3 ("never degrade silently") needs a catch-all: the SDK dispatches
514: 
515:   async newSession(cwd: string): Promise<SessionNewResponse> {
516:     this.pendingNewSessionCount += 1;
517:     try {
518:       const result = await this.request<SessionNewResponse>('session/new', { cwd, mcpServers: [] });
519:       // Keep buffering updates for this id until BridgeServer binds `record.acpSessionId`
520:       // and calls `takeEarlyUpdates(result.sessionId)` on the resumption microtask.
521:       this.claimedNewSessionIds.add(result.sessionId);
522:       this.applySessionResponseCatalog(result.sessionId, result);
780:     this.knownSessionIds.add(sessionId);
781:     const result = await this.request<SessionNewResponse>('session/load', {
782:       sessionId,
783:       cwd,
784:       mcpServers: [],
785:     });
786:     // A replay carries the session's config options too, and that is where a
787:     // resumed session's model list comes from - `session/new` never runs for it.
788:     // `?? []` and not `?? this.sessionConfig`... except agents that send the config
789:     // as a `config_option_update` *notification* before the response (the fixture does;
1381:   /**
1382:    * `elicitation/create`. Only `mode: "form"` is advertised, and the spec forbids
1383:    * answering a `url` request with a form — so that is refused rather than faked.
1384:    */
1385:   private async answerElicitation(req: ElicitationRequest): Promise<ElicitationResponse> {
1386:     if (req.mode !== 'form') {
1387:       // ★ A `RequestError`, not our own `AcpError`: the SDK turns an unrecognised throw from a
1388:       // handler into `-32603 Internal error` and buries the original inside
1389:       // `data.details`. The spec wants `-32602 Invalid params` here, and the shipped client
1390:       // (and this repo's smoke test) branch on the code — so the error has to be the type the
1391:       // SDK understands. Measured: the first attempt answered -32603 and scenario 6 failed.
1392:       throw RequestError.invalidParams(
1393:         undefined,
1394:         `only form elicitation is supported (mode=${req.mode === undefined ? 'undefined' : String(req.mode)})`,
1395:       );
1396:     }
1397:     if (!this.elicitationHandler) return { action: 'cancel' };
1398:     return this.elicitationHandler(req);
1399:   }
```

### `src/server.ts` (`/api/command` & `available_commands_update` excerpts)

```ts
1820:     // Each skill is a directory with SKILL.md (frontmatter: name, description).
1821:     // `GET /api/command` — the palette's command list. The agent's own slash commands
1822:     // (its ACP `available_commands_update`, dsh's being mostly skill runners) are stored
1823:     // per session as the agent reports them; serve this location's sessions' union. The
1824:     // agent is lazy, so a location whose session exists but has not started yet is
1825:     // started here — the palette opens at startup, before any prompt.
1826:     if (path === '/api/command') {
1827:       const directory = envelopeDirectory;
1828:       const records = this.state
1829:         .all()
1830:         .filter((candidate) => (candidate.directory ?? this.options.directory) === directory);
1831:       if (records.length > 0 && !records.some((candidate) => candidate.commands)) {
1832:         // Only start one session to discover the agent's commands — starting every remembered
1833:         // session in the directory would replay dozens of historical sessions and race `/api/model`.
1834:         const starter =
1835:           records.find((candidate) => this.agents.has(candidate.session.id)) ??
1836:           records.find((candidate) => !candidate.acpSessionId) ??
1837:           records[0]!;
1838:         try {
1839:           await this.ensureAgent(starter);
1840:         } catch (err) {
1841:           this.log(`[bridge] could not start the agent for its commands: ${String(err)}`);
1842:         }
1843:         // The agent sends `available_commands_update` right after `session/new` answers,
1844:         // which can still be in flight when ensureAgent resolves. Give it a moment.
1845:         const deadline = Date.now() + 2000;
1846:         while (Date.now() < deadline && !records.some((candidate) => candidate.commands)) {
1847:           await delay(100);
1848:         }
1849:       }
2632: 
2633:     // `POST /api/session/:id/command` — a palette command the user picked (an agent
2634:     // slash command listed by GET /api/command, or one of the built-ins).
2635:     //
2636:     // The ACP slash-commands contract (agentclientprotocol.com/protocol/v1/slash-commands):
2637:     // "Commands are included as regular user messages in prompt requests … The Agent
2638:     // recognizes the command prefix and processes it accordingly." So this is exactly
2639:     // the prompt path with `/<name> <args>` as the text — same turn lifecycle, same
2640:     // events, same transcript — which is also how the agent's own web UI triggers them.
2641:     if (rest === '/command' && method === 'POST') {
2642:       if (record.readOnlyTap) {
2643:         json(
2644:           {
2645:             _tag: 'InvalidRequestError',
2646:             message: 'subagent sessions are read-only; run commands in the parent session',
2647:           },
2648:           400,
2649:         );
2650:         return;
2651:       }
6276:     }
6277:     // The agent's slash commands (dsh advertises ~45, most of them skill runners).
6278:     // Store them per session and tell the client to re-read `GET /api/command`: its
6279:     // store has a dedicated `command.updated` case that invalidates and re-syncs
6280:     // exactly that route, which is how these reach the palette — previously they were
6281:     // logged and dropped, so the agent's own commands (its skill runners) could never be triggered from
6282:     // this TUI while the same agent's own web UI runs them fine.
6283:     if (update.sessionUpdate === UPDATE.availableCommandsUpdate) {
6284:       const raw = update['availableCommands'] as
6285:         | Array<{ name?: unknown; description?: unknown; input?: { hint?: unknown } }>
6286:         | undefined;
6287:       const commands = (raw ?? [])
6288:         .filter((cmd): cmd is { name: string; description?: string; input?: { hint?: string } } =>
6289:           typeof cmd?.name === 'string' && cmd.name.length > 0)
6290:         .map((cmd) => ({
6291:           name: cmd.name,
6292:           ...(typeof cmd.description === 'string' ? { description: cmd.description } : {}),
6293:           ...(typeof cmd.input?.hint === 'string' ? { input: { hint: cmd.input.hint } } : {}),
6294:         }));
6295:       record.commands = commands;
6296:       const directory = record.directory ?? this.options.directory;
6297:       const fingerprint = JSON.stringify(this.commandListForDirectory(directory));
```

## 2. Native OpenCode v2 Plugin (Agent-Executed Tools): `armedi/opencode-acp-provider`

### `package.json`

```json
{
  "name": "opencode-acp-provider",
  "version": "1.1.5",
  "description": "OpenCode plugin that acts as an Agent Client Protocol (ACP) client and exposes registered ACP agents as model providers.",
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "files": [
    "src",
    "README.md",
    "LICENSE"
  ],
  "repository": {
    "type": "git",
    "url": "git+https://github.com/armedi/opencode-acp-provider.git"
  },
  "homepage": "https://github.com/armedi/opencode-acp-provider#readme",
  "bugs": {
    "url": "https://github.com/armedi/opencode-acp-provider/issues"
  },
  "author": "Armedi",
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "bun test"
  },
  "engines": {
    "node": ">=24"
  },
  "dependencies": {
    "@opencode/plugin": "latest",
    "effect": "4.1.0"
  },
  "devDependencies": {
    "@types/node": "^26.0.0",
    "typescript": "^5.9.3"
  },
  "keywords": [
    "opencode",
    "acp",
    "agent-client-protocol"
  ],
  "license": "MIT"
}
```

### `README.md` (lines 1-45 and 330-382)

```markdown
1: # opencode-acp-provider
2: 
3: An OpenCode plugin that makes OpenCode an **Agent Client Protocol (ACP) client**. It starts ACP
4: agents such as Antigravity (`agy acp`) over stdio and registers each as a provider, so selecting one
5: of its models routes the turn to that agent, which runs with its own harness and tools while
6: OpenCode provides the session, history, and UI.
7: 
8: ```text
9: OpenCode session ──▶ ACP language model ──▶ chat shim ──▶ ACP client (JSON-RPC/stdio) ──▶ agy acp
10: ```
11: 
12: ## Install
13: 
14: ```sh
15: opencode plugin add opencode-acp-provider
16: ```
17: 
18: Or configure it directly:
19: 
20: ```jsonc
21: {
22:   "$schema": "https://opencode.ai/config.json",
23:   "plugins": [
24:     {
25:       "package": "opencode-acp-provider",
26:       "options": {
27:         "logLevel": "info",
28:         "servers": [
29:           {
30:             "id": "agy",
31:             "name": "Antigravity (ACP)",
32:             "command": ["agy", "acp", "--process-per-session"]
33:           }
34:         ]
35:       }
36:     }
37:   ]
38: }
39: ```
40: 
41: `opencode reload`, then `opencode models | grep '^acp-'` should list `acp-agy/<model>` entries. Run
42: a turn with `opencode run -m acp-agy/<model> "..."`; add `#high` to pick a reasoning effort.
43: 
44: ## setup
45: 
...
330: | `mode` | `string` | ACP session mode applied to pooled sessions, e.g. `accept-edits`, `auto`, or `plan`. |
331: | `meta` | `object` | ACP `_meta` passed to `session/new`. |
332: | `autoApprove` | `boolean` | Auto-approve `session/request_permission` requests. Defaults to `true`. When `false`, each request goes through OpenCode's permission prompt (action `acp_tool`) and requests without an OpenCode session are denied. A question encoded as a permission request is never auto-approved and is declined instead. |
333: | `skills` | `boolean` | Expose OpenCode's skills through this agent's native skill discovery. Defaults to `true`. See [Skills](#skills). |
334: | `disabled` | `boolean` | Skip the server without deleting its configuration. |
335: 
336: ## Plugin options
337: 
338: | Option | Meaning |
339: | --- | --- |
340: | `logLevel` | `debug`, `info` (default), `warn`, or `error`. Debug logs also go to `$OPENCODE_ACP_PROVIDER_LOG` (default `opencode-acp-provider-<uid>.log` in the OS temp directory, truncated at 10 MB). |
341: | `includeSystem` | Include OpenCode's system message in the ACP prompt. Defaults to `false`; the agent uses its own instructions. Either way, the `<system-*>` blocks OpenCode puts in user messages (such as `<system-reminder>` and `<system-update>`) are always removed before the prompt reaches the agent. |
342: | `historyTurns` | Turns of history replayed into a brand new ACP session. Defaults to `16`. |
343: | `historyChars` | Characters of history replayed into a brand new ACP session. Defaults to `8192`. Also caps the recent conversation a `/compact` summary keeps. |
344: | `maxSessions` | Pooled ACP sessions per location, including opening ones. Defaults to `32`. At capacity the least recently used idle session closes; if none is idle, a new conversation retries after a turn finishes. |
345: | `sessionIdleMs` | Idle time before a reused session closes. Defaults to `1800000` (30 minutes); `0` disables the sweep. |
346: | `allowPathsOutsideCwd` | Allow the agent's `fs/read_text_file` and `fs/write_text_file` outside the session directory. Defaults to `false`. |
347: | `maxFileBytes` | Largest file the client reads for the agent. Defaults to `16777216` (16 MB). |
348: | `maxBodyBytes` | Largest chat-completions body the shim accepts. Defaults to `33554432` (32 MB). |
349: | `outputLimit` | Output limit advertised for ACP models. Defaults to `32000`. |
350: | `initTimeoutMs` | How long one agent may take to initialize. Defaults to `20000`; a failed server is retried in the background under the same bound. |
351: | `requestTimeoutMs` | Timeout for the ACP handshake and control calls such as `session/new`. Defaults to `15000`; raise it for agents that start slowly. |
352: | `promptTimeoutMs` | How long one ACP turn may run, and how long a session stays busy waiting for a command the agent left running in the background. Defaults to `1800000` (30 minutes); `0` disables the cap. |
353: | `toolCallDisplay` | `inline` (default) shows finished ACP tool calls as transcript lines on the fallback chat-completions route when OpenCode cannot render native tool cards; `off` hides them. |
354: | `mcp` | Expose OpenCode tools to ACP agents through the MCP bridge. Defaults to `true`. |
355: | `commands` | Register the agents' own slash commands as namespaced OpenCode commands. Defaults to `true`. See [Commands](#commands). |
356: | `skills` | Mirror OpenCode's skills into the agents' native skill discovery. Defaults to `true`; `false` disables it, and an array such as `["opencode"]` is an allowlist. |
357: | `mcpTransport` | `stdio` (default) or `http`. Use `http` only for an agent that accepts injected HTTP MCP servers. |
358: | `mcpRuntime` | Runtime that executes the stdio bridge, e.g. `bun`. Defaults to `node` from `PATH`. |
359: 
360: ## Sign-ins and external MCP servers
361: 
362: Each agent signs in on its own; the plugin holds no credentials for it. To pass an agent a key, set
363: it in that server's `env`.
364: 
365: In `session/new`, the plugin only supplies its own `opencode` MCP bridge; it does not forward
366: OpenCode's external MCP servers. Configure any additional MCP servers directly in the agent's own
367: MCP configuration (for example, `agy mcp add` / `~/.gemini/config/mcp_config.json`) so the agent
368: handles its own credentials and tool loading (such as Antigravity's native lazy loading).
369: 
370: ## Limits
371: 
372: - Text-only prompt content; images and resource blocks are not forwarded yet.
373: - ACP's `authenticate` method (OAuth-style sign-in) is unsupported, so an agent must be signed in
374:   before OpenCode starts it (e.g. its own `--login`, or a key in `env`).
375: - MCP subagents are bounded by OpenCode's `experimental.subagent_depth` (default `1`); raise it for
376:   deeper delegation.
377: - `session_context` returns up to roughly 60k characters; `session_wait` defaults to 45s and caps at
378:   120s.
379: - ACP models advertise an unknown context window, so OpenCode never auto-compacts them; each agent
380:   compacts its own reused session. A manual `/compact` never runs OpenCode's summary turn.
381: - No token usage is reported and models register with an empty cost list, so OpenCode shows no
382:   pricing or spend for them.
```

### `src/language-model.ts` (lines 20-95)

```ts
20: /**
21:  * The AI SDK side of the bridge. OpenCode sees a normal language model; the
22:  * model turns one ACP turn into AI SDK stream parts, including the agent's own
23:  * tool calls flagged `providerExecuted` so OpenCode records them as native
24:  * tool parts instead of running anything itself.
25:  */
26: export function createAcpLanguageModel(options: AcpLanguageModelOptions) {
27:   const limits = historyLimits(options)
28:   const model = {
29:     specificationVersion: "v3" as const,
30:     provider: "acp",
31:     modelId: options.model,
32:     supportedUrls: {},
33: 
34:     async doStream(call: CallOptions) {
35:       const sessionID = header(call.headers, "x-opencode-session-id")
36:       const requestKind = header(call.headers, "x-acp-request-kind")
37:       const continuation = header(call.headers, "x-acp-continuation")
38:       options.log?.(
39:         "debug",
40:         `acp language model ${options.server}/${options.model} session=${sessionID ?? "-"} kind=${requestKind ?? "primary"} messages=${call.prompt?.length ?? 0}`,
41:       )
42:       const response = await post(
43:         `${options.url}/chat/completions`,
44:         {
45:           method: "POST",
46:           headers: {
47:             "content-type": "application/json",
48:             // Ask the shim for structured tool events instead of inline markers.
49:             "x-acp-tool-events": "1",
50:             ...(options.token ? { authorization: `Bearer ${options.token}` } : {}),
51:             ...(sessionID ? { "x-opencode-session-id": sessionID } : {}),
52:             ...(requestKind ? { "x-acp-request-kind": requestKind } : {}),
53:             ...(continuation ? { "x-acp-continuation": continuation } : {}),
54:           },
55:           body: JSON.stringify({
56:             model: `${options.server}::${options.model}`,
57:             stream: true,
58:             messages: boundedMessages(
59:               call.prompt ?? [], limits, options.includeSystem === true || isAuxiliaryRequest(requestKind),
60:             ).map(({ message, text }) => ({ role: message.role, content: text })),
61:             reasoning_effort: effortOf(call.providerOptions),
62:           }),
63:           signal: call.abortSignal ?? undefined,
64:         },
65:         options.log,
66:       )
67:       if (!response.ok || !response.body) {
68:         const detail = await response.text().catch(() => "")
69:         throw new Error(`ACP shim responded ${response.status}${detail ? `: ${detail.slice(0, 300)}` : ""}`)
70:       }
71:       return { stream: translate(response.body, options.log) }
72:     },
73: 
74:     async doGenerate(call: CallOptions) {
75:       const { stream } = await this.doStream(call)
76:       const content: any[] = []
77:       let finishReason = "stop"
78:       let usage: any = unknownUsage()
79:       for await (const part of readAll(stream)) {
80:         if (part.type === "text-delta") content.push({ type: "text", text: part.delta })
81:         else if (part.type === "reasoning-delta") content.push({ type: "reasoning", text: part.delta })
82:         else if (part.type === "tool-call")
83:           content.push({
84:             type: "tool-call",
85:             toolCallId: part.toolCallId,
86:             toolName: part.toolName,
87:             input: part.input,
88:             providerExecuted: true,
89:           })
90:         else if (part.type === "tool-result")
91:           content.push({
92:             type: "tool-result",
93:             toolCallId: part.toolCallId,
94:             toolName: part.toolName,
95:             result: part.result,
```

### `src/acp-tools.ts` (lines 23-42) & `src/acp-tools/fallback.ts` (lines 17-82)

```ts
23: /**
24:  * ACP agents run their own tools and report the call through the protocol.
25:  * OpenCode can only draw a native tool card if the tool is named like one of
26:  * its own tools and carries the matching input shape, so each agent's resolver
27:  * translates the ACP call into that shape. Anything unknown stays a generic card.
28:  */
29: export interface AcpToolState {
30:   readonly id: string
31:   name: string
32:   kind?: string
33:   title?: string
34:   input: Record<string, unknown>
35:   status: string
36:   output?: string
37:   isError: boolean
38:   done: boolean
39:   /** Internal calls (for example a "think" tool) that should not become cards. */
40:   hidden?: boolean
41: }
42: 
---
17: /**
18:  * Last resort for agents without a dedicated mapping. It still builds the
19:  * strict input shape OpenCode's native cards expect, never a generic "tool".
20:  */
21: export function resolveFallback(ctx: ToolContext): ResolvedTool {
22:   const raw = ctx.raw
23:   const title = ctx.title
24:   const path = firstText(raw?.path, raw?.file_path, raw?.filePath, raw?.file) ?? ctx.locationPath
25: 
26:   if (ctx.kind === "execute") {
27:     const command = commandOf(raw?.command) ?? firstText(raw?.cmd, raw?.shell_command)
28:     if (command || raw === undefined) {
29:       return {
30:         agent: "fallback",
31:         name: "shell",
32:         input: shellInput({
33:           command,
34:           workdir: firstText(raw?.workdir, raw?.cwd, raw?.working_directory),
35:           timeout: finiteNumber(raw?.timeout),
36:           background: booleanOf(raw?.run_in_background),
37:         }),
38:       }
39:     }
40:   }
41:   if (ctx.kind === "read") {
42:     return {
43:       agent: "fallback",
44:       name: "read",
45:       input: readInput({ path, offset: finiteNumber(raw?.offset), limit: finiteNumber(raw?.limit) }),
46:     }
47:   }
48:   if (ctx.kind === "edit") {
49:     if (title && /write|create/i.test(title)) {
50:       return { agent: "fallback", name: "write", input: writeInput({ path, content: literal(raw?.content) }) }
51:     }
52:     return {
53:       agent: "fallback",
54:       name: "edit",
55:       input: editInput({
56:         path,
57:         oldString: literal(raw?.oldString) ?? literal(raw?.old_string),
58:         newString: literal(raw?.newString) ?? literal(raw?.new_string),
59:         replaceAll: booleanOf(raw?.replaceAll) ?? booleanOf(raw?.replace_all),
60:       }),
61:     }
62:   }
63:   if (ctx.kind === "search") {
64:     if (title && /glob/i.test(title)) {
65:       return {
66:         agent: "fallback",
67:         name: "glob",
68:         input: globInput({
69:           pattern: firstText(raw?.pattern, raw?.glob),
70:           path: firstText(raw?.path) ?? ctx.locationPath,
71:           limit: finiteNumber(raw?.limit),
72:         }),
73:       }
74:     }
75:     return {
76:       agent: "fallback",
77:       name: "grep",
78:       input: grepInput({
79:         pattern: firstText(raw?.pattern, raw?.query),
80:         path: firstText(raw?.path) ?? ctx.locationPath,
81:       }),
82:     }
```

## 3. Native OpenCode v2 Plugin (Agent-Executed Tools): `noonomyen/opencode-acp-provider`

### `package.json`

```json
{
  "name": "opencode-acp-provider",
  "version": "0.1.0",
  "description": "Generic OpenCode v2 provider plugin for Agent Client Protocol (ACP) agents",
  "type": "module",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/noonomyen/opencode-acp-provider.git"
  },
  "main": "./src/index.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "bun": "./src/index.ts",
      "import": "./dist/index.js",
      "default": "./src/index.ts"
    }
  },
  "files": [
    "dist",
    "src",
    "README.md"
  ],
  "scripts": {
    "lint": "biome check --error-on-warnings . && bun run scripts/lint.ts",
    "typecheck": "tsc --noEmit",
    "test": "bun test test/",
    "bundle": "bun build src/index.ts --outdir dist --target bun --format esm --external @opencode/plugin --external effect --external @ai-sdk/provider --external @agentclientprotocol/sdk && tsc -p tsconfig.build.json --emitDeclarationOnly",
    "check": "bun run lint && bun run typecheck && bun test && bun run bundle",
    "test:docker": "bun run bundle && bun run scripts/test-docker.ts"
  },
  "dependencies": {
    "@agentclientprotocol/sdk": "^2.12.1",
    "@ai-sdk/provider": "^3.0.19"
  },
  "peerDependencies": {
    "@opencode/plugin": "^2.4.4",
    "effect": "^4.1.0"
  },
  "devDependencies": {
    "@biomejs/biome": "^2.6.10",
    "@opencode/plugin": "^2.4.4",
    "@types/bun": "^1.4.3",
    "effect": "^4.1.0",
    "typescript": "^5.8.0"
  }
}
```

### `README.md` (lines 1-70)

```markdown
1: # opencode-acp-provider
2: 
3: OpenCode v2 provider plugin that exposes Agent Client Protocol (ACP) CLI agents as OpenCode providers backed by `@agentclientprotocol/sdk` and `LanguageModelV3`.
4: 
5: ## Install
6: 
7: Install directly from a Git repository with OpenCode v2:
8: 
9: ```sh
10: opencode plugin add git+https://github.com/noonomyen/opencode-acp-provider.git
11: ```
12: 
13: Or install dependencies locally with Bun and run checks/bundle:
14: 
15: ```sh
16: bun install
17: bun run typecheck
18: bun run bundle
19: ```
20: 
21: ## Configure OpenCode
22: 
23: Add `opencode-acp-provider` under `plugins` in `opencode.jsonc` (using the installed package name or a `git+https://` / local `file://` path):
24: 
25: ```jsonc
26: {
27: 	"plugins": [
28: 		{
29: 			"package": "git+https://github.com/noonomyen/opencode-acp-provider.git",
30: 			"options": {
31: 				"defaultStripEnv": ["MISTRAL_API_KEY"],
32: 				"servers": {
33: 					"vibe-acp": {
34: 						"command": "vibe-acp",
35: 						"args": [],
36: 						"name": "Mistral Vibe",
37: 						"stripEnv": ["MISTRAL_API_KEY"]
38: 					},
39: 					"agy": {
40: 						"command": "agy",
41: 						"args": ["acp"],
42: 						"name": "Antigravity"
43: 					},
44: 					"codex-acp": {
45: 						"command": "bunx",
46: 						"args": ["-g", "@agentclientprotocol/codex-acp"],
47: 						"name": "Codex ACP"
48: 					}
49: 				}
50: 			}
51: 		}
52: 	]
53: }
54: ```
55: 
56: Shorthand entries work too:
57: 
58: ```jsonc
59: {
60: 	"servers": {
61: 		"vibe-acp": "vibe-acp",
62: 		"agy": ["agy", "acp"],
63: 		"codex-acp": ["bunx", "-g", "@agentclientprotocol/codex-acp"]
64: 	}
65: }
66: ```
67: 
68: Each server registers as provider `acp:<server-id>` unless `providerId` is set.
69: 
70: ## Vibe Plan and `stripEnv`
```

### `src/aisdk/stream-mapper.ts` (schema & `providerExecuted: true` excerpts)

```ts
40: const ToolCallContentItemSchema = Schema.Union([
41:   Schema.Struct({
42:     type: Schema.Literal("content"),
43:     content: ContentBlockSchema,
44:   }),
45:   Schema.Struct({
46:     type: Schema.Literal("diff"),
47:     path: Schema.String,
48:     newText: Schema.optional(Schema.String),
49:     oldText: Schema.optional(Schema.NullOr(Schema.String)),
50:   }),
51:   Schema.Struct({
52:     type: Schema.Literal("terminal"),
53:     terminalId: Schema.String,
54:   }),
55:   Schema.Struct({
56:     type: Schema.Literal("session"),
57:     sessionId: Schema.String,
58:   }),
59:   Schema.Struct({
60:     type: Schema.String,
61:   }),
62: ])
63: 
64: const AgentMessageChunkSchema = Schema.Struct({
65:   sessionUpdate: Schema.Literal("agent_message_chunk"),
66:   content: ContentBlockSchema,
67: })
68: 
69: const AgentThoughtChunkSchema = Schema.Struct({
70:   sessionUpdate: Schema.Literal("agent_thought_chunk"),
71:   content: ContentBlockSchema,
72: })
73: 
74: const ToolCallStatusSchema = Schema.Literals(["pending", "in_progress", "completed", "failed"])
75: 
76: const ToolCallUpdateEventSchema = Schema.Struct({
77:   sessionUpdate: Schema.Union([Schema.Literal("tool_call"), Schema.Literal("tool_call_update")]),
78:   toolCallId: Schema.String,
79:   title: Schema.optional(Schema.NullOr(Schema.String)),
80:   kind: Schema.optional(Schema.NullOr(Schema.String)),
81:   status: Schema.optional(Schema.NullOr(ToolCallStatusSchema)),
82:   content: Schema.optional(Schema.NullOr(Schema.Array(ToolCallContentItemSchema))),
83:   rawInput: Schema.optional(Schema.Unknown),
84:   rawOutput: Schema.optional(Schema.Unknown),
85:   _meta: Schema.optional(Schema.NullOr(Schema.Record(Schema.String, Schema.Unknown))),
86: })
87: 
88: const UsageUpdateSchema = Schema.Struct({
89:   sessionUpdate: Schema.Literal("usage_update"),
90:   used: Schema.optional(Schema.NullOr(Schema.Number)),
91:   size: Schema.optional(Schema.NullOr(Schema.Number)),
92:   inputTokens: Schema.optional(Schema.NullOr(Schema.Number)),
93:   outputTokens: Schema.optional(Schema.NullOr(Schema.Number)),
94:   cachedReadTokens: Schema.optional(Schema.NullOr(Schema.Number)),
95:   cachedWriteTokens: Schema.optional(Schema.NullOr(Schema.Number)),
96:   thoughtTokens: Schema.optional(Schema.NullOr(Schema.Number)),
97:   totalTokens: Schema.optional(Schema.NullOr(Schema.Number)),
98: })
99: 
100: const SubagentStateSchema = Schema.Struct({
101:   state: Schema.String,
615:           type: "tool-call",
619:           providerExecuted: true,
695:       type: "tool-result",
775:       type: "tool-result",
832:         providerExecuted: true,
845:         type: "tool-call",
849:         providerExecuted: true,
1042:         providerExecuted: true,
1064:         type: "tool-call",
1068:         providerExecuted: true,
1076:         type: "tool-result",
```

## 4. Native OpenCode v2 Plugin (OpenCode-Executed Tools): `Jibbarth/opencode-acp-provider`

### `package.json`

```json
{
  "name": "@barth/opencode-acp-provider",
  "version": "0.1.0",
  "description": "Expose an ACP (Agent Client Protocol) agent as an OpenCode model provider",
  "license": "MIT",
  "type": "module",
  "private": false,
  "keywords": [
    "opencode",
    "opencode-plugin",
    "acp",
    "agent-client-protocol"
  ],
  "files": [
    "index.ts",
    "src",
    "LICENSE",
    "README.md",
    "docs"
  ],
  "exports": {
    ".": "./index.ts",
    "./plugin": "./src/plugin.ts",
    "./provider": "./src/index.ts",
    "./core": "./src/core/types.ts",
    "./core/models": "./src/core/models.ts",
    "./core/prompt": "./src/core/prompt.ts",
    "./core/session-key": "./src/core/session-key.ts",
    "./core/session-pool": "./src/core/session-pool.ts",
    "./acp": "./src/acp/agent.ts",
    "./settings": "./src/settings.ts",
    "./opencode-transport": "./src/adapters/opencode-transport.ts",
    "./opencode-protocol": "./src/adapters/opencode-protocol.ts",
    "./cli": "./src/adapters/cli.ts"
  },
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "bun test",
    "acp-run": "bun run src/adapters/cli.ts",
    "verify:real": "bun run verify-real.ts",
    "verify:agent": "bun run verify-agent.ts",
    "verify:resume": "bun run verify-resume.ts",
    "verify:sessions": "bun run verify-sessions.ts",
    "verify:package": "node scripts/verify-package.mjs",
    "prepack": "npm run typecheck && npm run verify:package"
  },
  "dependencies": {
    "@agentclientprotocol/sdk": "^1.7.0",
    "@opencode/ai": "~2.2.6",
    "@opencode/plugin": "~2.2.6",
    "@opencode/schema": "~2.2.6",
    "effect": "4.1.0",
    "zod": "^4.6.5"
  },
  "devDependencies": {
    "@types/bun": "1.4.0",
    "@types/node": "24.10.1",
    "typescript": "5.8.2"
  },
  "engines": {
    "node": ">=20"
  }
}
```

### `README.md` (lines 1-47 and 80-105)

```markdown
1: # opencode-acp-provider
2: 
3: Expose an **ACP** agent ([Agent Client Protocol](https://agentclientprotocol.com))
4: as an **OpenCode model provider**. The agent's models show up in `/model` as
5: `acp/<model>`, and every turn goes through ACP over stdio.
6: 
7: ## Install
8: 
9: ```bash
10: opencode plugin add github:Jibbarth/opencode-acp-provider
11: ```
12: 
13: ## Add an agent
14: 
15: Fastest path, no config file: in OpenCode, open `/connect`, pick **ACP**,
16: and fill the form:
17: 
18: - **Name** — the provider will be `acp-<name>` (e.g. `copilot`)
19: - **Command** — what starts the agent in ACP mode (e.g. `copilot --acp`)
20: - **API key** — type anything (e.g. `none`). OpenCode requires it for this
21:   kind of entry, the plugin never reads it: the agent authenticates itself.
22: 
23: The provider shows up in `/model` within seconds, no restart. Edit or remove
24: the connection any time from `/connect`; the catalogue follows. `/connect`
25: can hold several saved ACP connections: each becomes its own provider, even
26: when another connection is selected as active. Give each agent a distinct name.
27: 
28: Prefer a file? Declare agents under `plugins[].options` instead (or mix both
29: sources — they merge, `/connect` first):
30: 
31: ```jsonc
32: // opencode.jsonc
33: {
34:   "$schema": "https://opencode.ai/config.json",
35:   "plugins": [
36:     {
37:       "package": "@barth/opencode-acp-provider",
38:       "options": { "agents": [{ "command": "copilot", "args": ["--acp"] }] },
39:     },
40:   ],
41: }
42: ```
43: 
44: No build step: OpenCode loads the TypeScript sources directly. `plugin check`
45: and `plugin update` follow the pinned git revision like any other package
46: plugin.
47: 
...
80: [docs/configuration.md](docs/configuration.md).
81: 
82: ## Use
83: 
84: Pick `acp/<model>` in `/model`. Effort levels appear as model variants; with
85: none selected the agent applies its own default. `session: "reuse"` keeps one
86: ACP session per conversation (faster, see [docs/sessions.md](docs/sessions.md));
87: the default `"fresh"` opens one per turn.
88: 
89: ## Docs
90: 
91: - [configuration](docs/configuration.md) — full options reference
92: - [sessions](docs/sessions.md) — fresh vs reuse, token counting, cancellation, recovery
93: - [portability](docs/portability.md) — supported agents, ACP → OpenCode mapping
94: - [troubleshooting](docs/troubleshooting.md) — silent plugin, missing models, known limits
95: - [development](docs/development.md) — tests, probes, versions, no-build policy
96: 
97: ## Requirements
98: 
99: - OpenCode `2.2.6` or newer in the `2.2.x` line (`@opencode/plugin` must match the CLI)
100: - Bun (tests, dev), Node ≥ 20 also works for install and `verify:package`
101: - The ACP agent installed and authenticated (`copilot`, `opencode`, …)
102: 
103: ## License
104: 
105: MIT — see [LICENSE](LICENSE).
```

### `src/core/prompt.ts` (lines 1-60) & `src/core/publish.ts` (lines 112-134)

```ts
1: /**
2:  * ACP prompt construction.
3:  *
4:  * This module imports **only local code**, so any other transport can reuse
5:  * `renderRequest` and `parseAgentOutput` without dragging the ACP SDK - and
6:  * therefore `zod` and the generated types - into its dependency graph. That is
7:  * why the function lives here and not in `acp/agent.ts`: this is prompt
8:  * construction, not protocol.
9:  *
10:  * The whole value of the project lives in this file. The agent is not left to
11:  * act: it is **given** OpenCode's tool catalogue and a strict JSON output
12:  * contract, its answer is then read back (`core/parse.ts`) and a `tool-call` is
13:  * emitted for **OpenCode** to execute. Without that contract the agent answers
14:  * in prose and the OpenCode loop never sees a tool call.
15:  *
16:  * Note: the section order is not cosmetic. The output contract comes **last**,
17:  * hence closest to generation. OpenCode's system prompt (AGENTS.md, skills,
18:  * operator instructions) comes **after** the role and therefore before the
19:  * catalogue - it must never end up "drowned" under a formatting instruction.
20:  */
21: 
22: import { isJsonObject } from "./parse.js"
23: import type { NormalizedMessage, NormalizedRequest, NormalizedTool } from "./types.js"
24: 
25: // ─────────────────────────────────────────────────────────────────────────────
26: // Fixed sections
27: // ─────────────────────────────────────────────────────────────────────────────
28: 
29: /**
30:  * Role - who the model is and what is expected of it.
31:  *
32:  * Note: the "you have no tool" sentence is a safety net. It does not replace
33:  * the permission refusal, but it stops an agent from spending its turn trying
34:  * to call its native tools instead of answering the contract.
35:  */
36: const ROLE = [
37:   "## Role",
38:   "",
39:   "You are the reasoning engine of a code editor. You have **no tool**: you can neither",
40:   "read a file, nor run a command, nor write anything. Your only power is to produce the",
41:   "answer the editor expects, and you produce it only by respecting the format described",
42:   "at the very end of this message.",
43:   "",
44:   "The tools listed below are not yours: the editor is what runs them, and only if you",
45:   "ask for it in your answer. You must therefore never try to run them yourself.",
46: ].join("\n")
47: 
48: const SYSTEM_HEADER = "## System instructions"
49: 
50: const TOOLS_HEADER = "## Available tools"
51: 
52: const TOOLS_RULE = [
53:   "These tools belong to the editor, not to you. The name you return must reproduce",
54:   "**exactly** one of those listed below, character for character: that exact name is",
55:   "what the editor will use to run the call.",
56: ].join("\n")
57: 
58: /** Honest message when the request carries no tool: never imply there are some. */
59: const NO_TOOLS = "(no tool is available for this request)"
60: 
---
112: /** What the transport can actually render on input and output. */
113: export interface RawCapabilities {
114:   readonly tools: boolean
115:   readonly input: readonly string[]
116:   readonly output: readonly string[]
117: }
118: 
119: /**
120:  * Note: `input: ["text"]` even though `copilot --acp` declares
121:  * `promptCapabilities.image` and `embeddedContext: true` is a deliberate choice,
122:  * not an oversight. The reducer (`adapters/opencode-protocol.ts`) can only
123:  * render text - an image announced here would make OpenCode believe it can send
124:  * one, and the agent would receive an empty message. Lying here produces a
125:  * **silent** failure; announcing `["text"]` produces a refusal, in the right
126:  * place.
127:  *
128:  * `tools: true` is exact: the agent proposes, OpenCode executes.
129:  */
130: export const DEFAULT_CAPABILITIES: RawCapabilities = { tools: true, input: ["text"], output: ["text"] }
131: 
132: // ─────────────────────────────────────────────────────────────────────────────
133: // Published raw shapes
134: // ─────────────────────────────────────────────────────────────────────────────
```

### `docs/troubleshooting.md` (lines 27-50)

```markdown
27: ## Behaviour worth knowing
28: 
29: - **The `/connect` API key is decor.** Only the `key` method type carries a
30:   form, so OpenCode asks for a key it will never use — the plugin reads the
31:   form answers, never the key (locked by test). Type anything.
32: 
33: - **`auto` model filtered out.** It is a pseudo-value (the agent picks per
34:   turn without saying so); a `Model.Info` for it would lie about limits.
35: - **`default` effort level filtered out**, same reason: OpenCode rewrites that
36:   variant id into "no variant" and would never apply its settings.
37: - **Text inputs only.** The reducer cannot render images, so capabilities
38:   announce `input: ["text"]` rather than accepting images and losing them.
39: - **Declared limits, not measured.** ACP publishes no capabilities; defaults
40:   are `200000` / `32000`, tunable per agent via `limits`. An oversized context
41:   limit only delays compaction.
42: - **Refresh is triggered, not continuous.** Inventory re-reads happen at most
43:   once per `refreshMs` (default 60 s) after a finished turn (`session.idle`).
44: - **Discovery spawns its own process.** A second agent process per agent exists
45:   briefly at startup/refresh, distinct from the transport's. Sharing the
46:   transport cache at load time would pull the whole `effect` stack into the
47:   plugin process.
48: - **Namespaced tools are flattened** as `namespace_name` in the prompt; the
49:   emitted `tool-call` also carries the original `namespace` so OpenCode's
50:   registry finds the tool.
```

## Supplementary Primary Evidence

### `pi-is314/opencode-acp-client` PR `#42` Body & Commits

- `05c07b7d` (2026-12-19T02:42:39Z): fix(tui): register bridge URL in isolated opencode service.json for v2.6+
- `e15a8fbc` (2026-12-22T06:06:57Z): fix(tui): record real bridge pid and clear stale service.json on --server

```markdown
## Summary

### User-visible impact

1. **Agent launches on OpenCode v2.6.0+ (`oc-acp-client -- <agent>` / `--standalone`)**: **Before:** OpenCode's `ServiceConfig.storageKey` saw no matching `<XDG_STATE_HOME>/opencode/service.json` for `--server`, so it switched from `tabs.json` to `tabs-<sha256(url)>.json` and lost open tabs whenever the bridge restarted on a new port or ran standalone. **Now:** `prepareTuiEnv()` atomically writes the normalized bridge URL and `pid` to `<XDG_STATE_HOME>/opencode/service.json` (or `service-<channel>.json`) inside the agent's isolated state root, so OpenCode keeps using `tabs.json` and `session-terminal-selection.json`.
2. **Explicit `--server` launches and `OPENCODE_ACP_CLIENT_SHARED_STATE=1`**: **Before/Now:** Unchanged — neither writes `service.json` (even when `-s`/`-c` backfills `agentCommand`), preserving OpenCode's native per-server scoping and leaving the user's shared `~/.local/state/opencode/` untouched.

```diff
 launchClient (src/index.ts)
-  isolatedTuiRoots({ command: args.agentCommand ?? binary.path, args: args.agentArgs })
+  prepareTuiEnv(args, binary.path, url)
+    ├── isolatedTuiRoots(..., env)
+    └── if args.serverUrl === undefined && args.agentCommand !== undefined:
+          writeTuiServiceRegistration(isolated.XDG_STATE_HOME, url, env)
+            └── atomic write+rename -> <stateHome>/opencode/service[-<channel>].json
```

## Evidence

- **Before:** Launching OpenCode v2.6.4 TUI via `--server <bridge-url>` under an isolated `XDG_STATE_HOME` without `service.json` falls back to `tabs-<sha256(url)>.json`.
- **After:**
  - `pnpm build` and `pnpm typecheck` (`0` errors) passed locally.
  - `pnpm test` passed locally (`69` test files, `865` tests passed, `0` skipped), including new unit coverage in `tests/client-args.test.ts` for `writeTuiServiceRegistration()` (URL normalization, `0o600` mode, in-place updates, `OPENCODE_TUI_CHANNEL` sanitization including empty string) and `prepareTuiEnv()` (agent launch vs. explicit `--server`, backfilled `agentCommand` with `serverUrl`, and `OPENCODE_ACP_CLIENT_SHARED_STATE=1`); tree verified unchanged across final squash (`git diff --quiet 89ec032 05c07b7`).
  - Fork Windows CI (`windows.yml`, run `50433263968` on `05c07b7`): `pnpm typecheck` + `pnpm test` passed on `windows-latest`.

## Merge Danger

**Door:** two-way

**Blast Radius:** low

Scoped to `src/index.ts` (`prepareTuiEnv`, `writeTuiServiceRegistration`, `isolatedTuiRoots` `env` threading) and `tests/client-args.test.ts`; writes only inside the bridge's already-isolated per-agent `XDG_STATE_HOME` and leaves `--server` and shared-state modes untouched.

```

### `armedi/opencode-acp-provider` `src/index.ts` (lines 1-95)

```ts
1: import { Model, Plugin, Provider } from "@opencode/plugin"
2: import { createHash, randomUUID } from "node:crypto"
3: import { readFile } from "node:fs/promises"
4: import { homedir } from "node:os"
5: import { join } from "node:path"
6: import {
7:   AcpServerManager,
8:   type AcpCompactResult,
9:   type AcpModelInfo,
10:   type AcpServerConfig,
11:   type AcpServerState,
12:   type AcpSessionStore,
13:   type AcpUnsolicitedTurnInfo,
14: } from "./server-manager.ts"
15: import { sharedAgentPool } from "./agent-pool.ts"
16: import { createShim } from "./shim.ts"
17: import { boundedMessages, historyLimits, recentConversation, textOf } from "./prompt.ts"
18: import { createAcpLanguageModel } from "./language-model.ts"
19: import { createMcpServer } from "./mcp-server.ts"
20: import { createBackgroundHold } from "./background-hold.ts"
21: import { createSteering, type LocalService } from "./steering.ts"
22: import { createSkillMirror } from "./skills.ts"
23: import { createCommandBridge } from "./commands.ts"
24: import { effortLevels, readInventory, writeInventory, type AcpInventory } from "./inventory.ts"
25: import { debugLog } from "./debug.ts"
26: import { agentName, errorMessage } from "./util.ts"
27: 
28: type LogLevel = "debug" | "info" | "warn" | "error"
29: 
30: /** What a compaction did, in the agent's own words where it gave any. */
31: function compactionOutcome(agent: string, result: AcpCompactResult) {
32:   if (result.status === "no-session") return `${agent} has no open session for this conversation, so nothing was compacted.`
33:   if (result.status === "unsupported")
34:     return `${agent} can't compact on request. It compacts its own context when it fills up, so nothing was compacted.`
35:   const sizes = result.tokens
36:     ? ` from ${result.tokens.before.toLocaleString("en-US")} to ${result.tokens.after.toLocaleString("en-US")} tokens`
37:     : ""
38:   const said = result.text ? `\n\n${agent}: ${result.text}` : ""
39:   return `${agent} ran its own /compact${sizes}.${said}`
40: }
41: 
42: interface AcpPluginOptions {
43:   servers?: AcpServerConfig[]
44:   includeSystem?: boolean
45:   logLevel?: LogLevel
46:   /** Turns of history replayed into a brand new ACP session. Defaults to 16. */
47:   historyTurns?: number
48:   /** Characters of history replayed into a brand new ACP session. Defaults to 8192. */
49:   historyChars?: number
50:   /** Most reused ACP sessions kept alive per plugin instance. Defaults to 32. */
51:   maxSessions?: number
52:   /** Idle time before a reusable ACP session is closed. Defaults to 30 minutes. */
53:   sessionIdleMs?: number
54:   /** Let ACP agents read and write outside the session directory. Defaults to false. */
55:   allowPathsOutsideCwd?: boolean
56:   /** Largest file the ACP client will read on the agent's behalf. Defaults to 16 MB. */
57:   maxFileBytes?: number
58:   /** Largest chat-completions body accepted by the shim. Defaults to 32 MB. */
59:   maxBodyBytes?: number
60:   /** Output limit advertised for ACP models. Defaults to 32000. */
61:   outputLimit?: number
62:   /** How long to wait for one agent to initialize. Defaults to 20 seconds. */
63:   initTimeoutMs?: number
64:   /** Timeout for ACP handshake and control calls such as `session/new`. Defaults to 15 seconds. */
65:   requestTimeoutMs?: number
66:   /** How long one ACP turn may run. Defaults to 30 minutes. */
67:   promptTimeoutMs?: number
68:   /** Show ACP tool calls as inline transcript lines when the server cannot render native tool cards. Defaults to "inline"; "off" hides them. */
69:   toolCallDisplay?: "off" | "inline"
70:   /** Expose OpenCode tools to ACP agents through an MCP bridge. Defaults to true. */
71:   mcp?: boolean
72:   /** Expose the agents' own slash commands as namespaced OpenCode commands. Defaults to true. */
73:   commands?: boolean
74:   /** Make OpenCode's skills available to ACP agents through their own discovery. `false` disables it; an array is an allowlist of skill IDs. Defaults to true. */
75:   skills?: boolean | string[]
76:   /** MCP transport handed to ACP agents. Defaults to "stdio". */
77:   mcpTransport?: "stdio" | "http"
78:   /** Runtime that can execute a JavaScript file for the stdio bridge, e.g. "node". */
79:   mcpRuntime?: string
80: }
81: 
82: const RETRY_DELAYS = [2_000, 5_000, 15_000, 30_000, 60_000]
83: 
84: function providerIDFor(id: string) {
85:   return `acp-${id.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "server"}`
86: }
87: 
88: /** Storage key for one pooled ACP session; the manager's key is an opaque tuple. */
89: function storedSessionKey(poolKey: string) {
90:   return `acp-session/${createHash("sha256").update(poolKey).digest("hex")}`
91: }
92: 
93: /**
94:  * Resolve an ACP continuation token when OpenCode is running a turn prompted by
95:  * a background-completion synthetic message rather than a new user prompt.
```

### `spequer/opencode-acp-gui` `README.md` (lines 1-45)

```markdown
1: # opencode-acp-gui
2: 
3: A composer status pill and controls popover for ACP agent sessions in OpenCode 2.6 Desktop. It is a Psychoscript
4: GUI plugin (`gui/plugin.toml` + `gui/init.js`, no build step) and works with two ACP providers.
5: 
6: ## opencode-antigravity-plugin (`antigravity-acp/*` models)
7: 
8: Works with the published [opencode-antigravity-plugin](https://github.com/AnotiaWang/opencode-antigravity-acp).
9: That plugin ships its Desktop GUI as a legacy Electron `.cjs` bundle, which OpenCode 2.6 refuses to load
10: ("legacy Electron .cjs GUI bundle is no longer supported"). This plugin brings the GUI back over the plugin's own
11: `antigravity-acp` RPC.
12: 
13: - **Pill:** `ACP · <mode> · Connected / Running · ctx% / Starting... / Cooldown / Error`. Showing it starts agy
14:   for the session ahead of the first turn.
15: - **Popover:** context window bar, approval mode, Pure ACP / + Code Mode, MCP passthrough mode and per-server
16:   selection, 5h / weekly quota bars with reset countdowns, Reset session, Reload models.
17: - **Palette commands:** `Antigravity ACP: Reset Session`, `Antigravity ACP: Reload Models`.
18: 
19: ```jsonc
20: "plugins": [
21:   { "package": "opencode-antigravity-plugin" },
22:   { "package": "github:spequer/opencode-acp-gui" }
23: ]
24: ```
25: 
26: ## opencode-acp-provider (`acp-*/*` models: Claude Code, Codex, Grok, ...)
27: 
28: Needs the `acp-provider` RPC, which is not in a published opencode-acp-provider release yet. It is proposed
29: upstream in [armedi/opencode-acp-provider#5](https://github.com/armedi/opencode-acp-provider/pull/5); until it lands,
30: install the provider from the `local` branch of the fork, which also carries image/PDF attachments, token usage
31: reporting and session modes:
32: 
33: ```jsonc
34: "plugins": [
35:   { "package": "github:spequer/opencode-acp-provider#local", "options": { "reportUsage": true, "servers": [ /* ... */ ] } },
36:   { "package": "github:spequer/opencode-acp-gui" }
37: ]
38: ```
39: 
40: - **Pill:** `<agent> · <mode> · Running · ctx`, for example `Claude Code · Plan Mode · 42k/200k (21%)`.
41: - **Popover:** context window bar and the agent's session modes. Picking a mode switches the live ACP session and
42:   keeps it for sessions the conversation opens later; `/<server>:mode` does the same from the prompt.
43: 
44: With a provider build that lacks the RPC, the pill for `acp-*` sessions stays at `ACP`; the antigravity part is
45: unaffected.
```

### Disambiguated Repositories README Excerpts (lines 1-25 each)

#### `gaojunran/opencode-acp-bridge`
```markdown
1: # opencode-acp-bridge
2: 
3: A Rust [ACP](https://agentclientprotocol.com) agent that connects Zed (or any
4: ACP v1 client) to one **shared** opencode server over its HTTP API — instead
5: of letting each editor window spawn its own private `opencode serve`.
6: 
7: - **One shared server** — every window attaches to the same `opencode serve`:
8:   the same sessions, the same state, and turns started anywhere (TUI included)
9:   stream live into every open thread
10: - **Small and fast** — a single tokio + reqwest binary (~10–20 MB RSS per
11:   window, millisecond startup) instead of a ~255 MB private server with ~8 s
12:   cold start per window
13:   ([opencode PR #52075](https://github.com/anomalyco/opencode/pull/52075))
14: - **Built for Zed's thread UI** — native diff cards with "Go to File",
15:   subagent cards with embedded transcripts, permission previews, form cards,
16:   tool-kind icons, and a context-usage ring
17: - **Wire-faithful** — the opencode 2.0.21/2.0.22 HTTP/SSE contract is
18:   captured in [`docs/opencode-api.md`](docs/opencode-api.md) and drives the
19:   mapping layer
20: 
21: ## Install
22: 
23: With [mise](https://mise.jdx.dev):
24: 
25: ```sh
```

#### `josephschmitt/opencode-acp`
```markdown
1: # OpenCode ACP Adapter
2: 
3: Bridge any ACP-compatible client (like Zed) to the OpenCode engine. This adapter mirrors the shape of Zed’s [ Claude adapter ](https://github.com/zed-industries/claude-code-acp) but drives sessions through OpenCode.
4: 
5: ## Features
6: 
7: - Plug‑and‑play ACP agent: expose `stdio` via the Agent Client Protocol
8: - Per‑session OpenCode server rooted at the project `cwd`
9: - Streams assistant text and reasoning to the client in real time
10: - File edits and shell commands flow through ACP permissions (via a local MCP bridge)
11: - Cancel support maps to OpenCode’s session abort
12: - Connect to an existing OpenCode server or let the adapter spawn one per session
13: 
14: ## Requirements
15: 
16: - Node.js 18+
17: - OpenCode CLI installed (`opencode` on PATH) or set `OPENCODE_BIN`
18: 
19: ## Install
20: 
21: ```bash
22: git clone https://github.com/josephschmitt/opencode-acp
23: cd opencode-acp
24: npm install
25: npm run build
```

#### `atlantech/opencode-acp-client`
```markdown
1: # opencode-acp-client
2: 
3: JSON-RPC over stdio client for [opencode](https://github.com/opencode-ai/opencode), enabling agent-driven coding sessions with multi-turn support, auto-approve, and permission handling.
4: 
5: > **Note:** This repo was created as a workaround for OpenClaw's ACP communication with opencode.
6: 
7: ## Features
8: 
9: - **Multi-turn conversations** — reuse sessions via `--session-id`, powered by opencode's `session/load`
10: - **Auto-approve policies** — `all`, `safe` (reads only), or `none`
11: - **Permission/question handling** — surface tool approval requests and agent questions via files
12: - **Streaming response chunks** — agent thoughts, messages, tool calls, and usage stats
13: - **Session tracking** — files touched, tools used, token consumption
14: 
15: ## Requirements
16: 
17: - Python 3.10+
18: - [opencode](https://github.com/opencode-ai/opencode) installed at `~/.opencode/bin/opencode`
19: 
20: ## Usage
21: 
22: ### Single turn
23: 
24: ```bash
25: python3 acp_run.py /path/to/repo --task "implement user authentication"
```

#### `ranxianglei/opencode-acp`
```markdown
1: [English](./README.md) | [中文](./README.zh-CN.md)
2: 
3: <p align="center">
4: <strong>Active Context Pruning</strong> for <a href="https://opencode.ai">OpenCode</a>
5: <br />
6: The model decides <em>when</em> and <em>what</em> to compress — not a hard limit.
7: <br />
8: <strong>200K tokens is enough.</strong>
9: </p>
10: 
11: ---
12: 
13: ## Community
14: 
15: QQ Group:
16: 1056132097 (full)
17: 1108730198 (open)
18: 
19: ---
20: 
21: > ⚠️ **Using OpenCode 2.x?** This extension uses the OpenCode **V1** plugin
22: > API and does **not** load on OpenCode 2.x. For OpenCode 2.x the recommended
23: > context manager is [billion-context](https://github.com/ranxianglei/billion-context):
24: > `bili opencode` (launcher) or `bili plugin install opencode` (native plugin,
25: > no launcher). This extension remains fully supported on OpenCode **1.x**.
```

### Additional `armedi/opencode-acp-provider` README Sections

#### `armedi/opencode-acp-provider` `README.md` lines 266-285
```markdown
266: ## Skills
267: 
268: OpenCode registers skills in its own registry, out of reach of the ACP agent. Rather than bridging
269: OpenCode's `skill` tool, the plugin copies the usable skills into a temp directory and passes it to
270: the agent in `session/new`'s `additionalDirectories`, so the agent reads them with its own loader:
271: 
272: ```text
273: <tmp>/opencode-acp-provider-skills-*/
274: └── .agents/skills/<id>/SKILL.md   # Antigravity and other .agents-compatible agents
275: ```
276: 
277: Skills already living in `.agents/skills` belong to the agent and stay put.
278: Skipped: no description, `opencode/autoinvoke: false`, or an ID not portable lowercase kebab-case.
279: `"skills": false` on a server entry opts that server out; `"skills": ["opencode"]` at the plugin level allowlists specific skill IDs.
280: 
281: Native delivery runs no per-agent `skill` permission check, so a skill OpenCode hides from the current
282: agent can still reach the ACP agent: use `permissions` on the agent, `"skills": false`, or
283: `autoinvoke: false` where that matters. The mirror is rebuilt on plugin setup, so skills edited while
284: OpenCode stays open reach the agent after a reload.
285: 
```

#### `armedi/opencode-acp-provider` `README.md` lines 286-302
```markdown
286: ## Commands
287: 
288: Agents advertise slash commands via `session/update → available_commands_update`; the plugin registers
289: them in OpenCode's palette namespaced by server id, because a command belongs to the agent, not to one
290: of its models:
291: 
292: ```text
293: /agy:compact          Compact the conversation now (summarize history to free up the context window)
294: ```
295: 
296: Arguments pass through verbatim: `/agy:compact focus on the migration` sends
297: `/compact focus on the migration` as the turn's prompt. Skills are skipped, since agents raise their
298: own skills as commands and forwarding them would duplicate every OpenCode skill. A command list is
299: per location, not per model, so all agents' commands are visible at once; running one on the wrong
300: provider fails with a message naming the agent to switch to. Set `"commands": false` to turn this
301: off.
302: 
```

#### `armedi/opencode-acp-provider` `README.md` lines 316-335
```markdown
316: ## Server options
317: 
318: | Option | Type | Meaning |
319: | --- | --- | --- |
320: | `id` | `string` | Required. Stable id. Becomes the provider id `acp-<id>`. |
321: | `name` | `string` | Provider display name. Defaults to `<id> (ACP)`. |
322: | `command` | `string \| string[]` | Required. Command that starts the ACP agent, e.g. `["agy", "acp", "--process-per-session"]`. |
323: | `setup` | `string` | Shell command run once before the agent is first spawned. See [setup](#setup). |
324: | `cwd` | `string` | Working directory for the agent process and its sessions. When unset, sessions use the OpenCode location, and the process starts in the home directory if it is shared across directories (else in the OpenCode location). |
325: | `env` | `object` | Extra environment variables for the agent process, including any API key the agent reads. |
326: | `share` | `boolean` | Share one agent process across OpenCode directories. Defaults to `true`. Set `false` for an agent that serves one directory per process. See [Agent processes](#agent-processes). |
327: | `models` | `string[]` | Optional allowlist of model ids to expose. An agent without a model selector only exposes `default`. |
328: | `model` | `string` | Default ACP model for the server. If the agent has no ACP model selector, omit this or use `default`. |
329: | `effort` | `string` | Default ACP reasoning effort for sessions without a `#variant`, e.g. `low`, `medium`, or `high`. Per-model variants override this. |
330: | `mode` | `string` | ACP session mode applied to pooled sessions, e.g. `accept-edits`, `auto`, or `plan`. |
331: | `meta` | `object` | ACP `_meta` passed to `session/new`. |
332: | `autoApprove` | `boolean` | Auto-approve `session/request_permission` requests. Defaults to `true`. When `false`, each request goes through OpenCode's permission prompt (action `acp_tool`) and requests without an OpenCode session are denied. A question encoded as a permission request is never auto-approved and is declined instead. |
333: | `skills` | `boolean` | Expose OpenCode's skills through this agent's native skill discovery. Defaults to `true`. See [Skills](#skills). |
334: | `disabled` | `boolean` | Skip the server without deleting its configuration. |
335: 
```

#### `armedi/opencode-acp-provider` `README.md` lines 336-359
```markdown
336: ## Plugin options
337: 
338: | Option | Meaning |
339: | --- | --- |
340: | `logLevel` | `debug`, `info` (default), `warn`, or `error`. Debug logs also go to `$OPENCODE_ACP_PROVIDER_LOG` (default `opencode-acp-provider-<uid>.log` in the OS temp directory, truncated at 10 MB). |
341: | `includeSystem` | Include OpenCode's system message in the ACP prompt. Defaults to `false`; the agent uses its own instructions. Either way, the `<system-*>` blocks OpenCode puts in user messages (such as `<system-reminder>` and `<system-update>`) are always removed before the prompt reaches the agent. |
342: | `historyTurns` | Turns of history replayed into a brand new ACP session. Defaults to `16`. |
343: | `historyChars` | Characters of history replayed into a brand new ACP session. Defaults to `8192`. Also caps the recent conversation a `/compact` summary keeps. |
344: | `maxSessions` | Pooled ACP sessions per location, including opening ones. Defaults to `32`. At capacity the least recently used idle session closes; if none is idle, a new conversation retries after a turn finishes. |
345: | `sessionIdleMs` | Idle time before a reused session closes. Defaults to `1800000` (30 minutes); `0` disables the sweep. |
346: | `allowPathsOutsideCwd` | Allow the agent's `fs/read_text_file` and `fs/write_text_file` outside the session directory. Defaults to `false`. |
347: | `maxFileBytes` | Largest file the client reads for the agent. Defaults to `16777216` (16 MB). |
348: | `maxBodyBytes` | Largest chat-completions body the shim accepts. Defaults to `33554432` (32 MB). |
349: | `outputLimit` | Output limit advertised for ACP models. Defaults to `32000`. |
350: | `initTimeoutMs` | How long one agent may take to initialize. Defaults to `20000`; a failed server is retried in the background under the same bound. |
351: | `requestTimeoutMs` | Timeout for the ACP handshake and control calls such as `session/new`. Defaults to `15000`; raise it for agents that start slowly. |
352: | `promptTimeoutMs` | How long one ACP turn may run, and how long a session stays busy waiting for a command the agent left running in the background. Defaults to `1800000` (30 minutes); `0` disables the cap. |
353: | `toolCallDisplay` | `inline` (default) shows finished ACP tool calls as transcript lines on the fallback chat-completions route when OpenCode cannot render native tool cards; `off` hides them. |
354: | `mcp` | Expose OpenCode tools to ACP agents through the MCP bridge. Defaults to `true`. |
355: | `commands` | Register the agents' own slash commands as namespaced OpenCode commands. Defaults to `true`. See [Commands](#commands). |
356: | `skills` | Mirror OpenCode's skills into the agents' native skill discovery. Defaults to `true`; `false` disables it, and an array such as `["opencode"]` is an allowlist. |
357: | `mcpTransport` | `stdio` (default) or `http`. Use `http` only for an agent that accepts injected HTTP MCP servers. |
358: | `mcpRuntime` | Runtime that executes the stdio bridge, e.g. `bun`. Defaults to `node` from `PATH`. |
359: 
```

#### `armedi/opencode-acp-provider` `README.md` lines 360-369
```markdown
360: ## Sign-ins and external MCP servers
361: 
362: Each agent signs in on its own; the plugin holds no credentials for it. To pass an agent a key, set
363: it in that server's `env`.
364: 
365: In `session/new`, the plugin only supplies its own `opencode` MCP bridge; it does not forward
366: OpenCode's external MCP servers. Configure any additional MCP servers directly in the agent's own
367: MCP configuration (for example, `agy mcp add` / `~/.gemini/config/mcp_config.json`) so the agent
368: handles its own credentials and tool loading (such as Antigravity's native lazy loading).
369: 
```

#### `armedi/opencode-acp-provider` `README.md` lines 370-382
```markdown
370: ## Limits
371: 
372: - Text-only prompt content; images and resource blocks are not forwarded yet.
373: - ACP's `authenticate` method (OAuth-style sign-in) is unsupported, so an agent must be signed in
374:   before OpenCode starts it (e.g. its own `--login`, or a key in `env`).
375: - MCP subagents are bounded by OpenCode's `experimental.subagent_depth` (default `1`); raise it for
376:   deeper delegation.
377: - `session_context` returns up to roughly 60k characters; `session_wait` defaults to 45s and caps at
378:   120s.
379: - ACP models advertise an unknown context window, so OpenCode never auto-compacts them; each agent
380:   compacts its own reused session. A manual `/compact` never runs OpenCode's summary turn.
381: - No token usage is reported and models register with an empty cost list, so OpenCode shows no
382:   pricing or spend for them.
```
