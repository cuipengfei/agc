# OMP 19.6.0 七面交互清单实际抽取

> Source: 本机 OMP 19.6.0 源码注册表，经 `omp-configs` 的 `dump-settings.mjs` 抽取（2026-12-13）
> Collected: 2026-12-13
> Published: Unknown

## 汇总

| 面 | 条目数 | 来源 |
|---|---:|---|
| 配置项 | 698 | `config/all-settings.ts` |
| 斜杠命令 | 95 | `slash-commands/builtin-registry.ts` |
| 快捷键 | 102（app 68 / tui 34） | `config/keybindings/{app-keybindings,tui-keybindings}.ts` |
| `@` 引用 | 9（7 scope + 2 prelude） | `autocomplete/mentions/index.ts`、`eval/mentionable-preludes.ts` |
| 魔法词 | 5 | `modes/magic-keywords.ts` |
| 内部协议 | 20 | `internal-urls/index.ts` |
| CLI 子命令 | 58 | `cli/command-help.ts` |

快捷键中 `keybindingsCustomized = 0`：本机 `~/.omp/agent/keybindings.json` 没有自定义项。102 项里有 16 项默认未绑键。

## 斜杠命令（95）

按模块计数：Mode 24、Collaboration 11、Session 23、Lifecycle 26、Commit 1、Marketplace 3、Skills 1、Control 6，合计 95。其中 30 条带子命令。

带子命令的命令与子命令：

| 命令 | 子命令数 | 子命令 |
|---|---:|---|
| `/advisor` | 5 | on, off, status, dump, configure |
| `/browser` | 2 | headless, visible |
| `/changelog` | 2 | full, last |
| `/collab` | 4 | view, list, status, stop |
| `/compact` | 7 | remote, snapcompact, handoff, spotlight, shake, smolscan, soft |
| `/debug` | 14 | open-artifacts, performance, work, dump, memory, logs, system, terminal, protocols, request, raw-sse, remote-debugger, transcript, clear-cache |
| `/dump` | 2 | all, anon |
| `/effort` | 9 | off, minimal, low, medium, high, xhigh, max, persistent, auto |
| `/extended-context` | 3 | on, off, status |
| `/fork` | 3 | pane, window, tab |
| `/goal` | 6 | set, show, pause, resume, drop, budget |
| `/jobs` | 2 | full, kill |
| `/marketplace` | 10 | add, remove, update, list, discover, install, uninstall, installed, upgrade, help |
| `/mcp` | 14 | add, list, remove, test, reauth, unauth, enable, disable, reconnect, reload, resources, prompts, notifications, help |
| `/memory` | 16 | view, stats, diagnose, queue, sync, clear, reset, enqueue, rebuild, mm list, mm show, mm refresh, mm history, mm seed, mm delete, mm reload |
| `/modelpreset` | 4 | list, save, switch, delete |
| `/plugins` | 3 | list, enable, disable |
| `/prewalk` | 2 | restart, off |
| `/sampling` | 3 | temperature, top_p, top_k |
| `/schedule` | 2 | list, cancel |
| `/secrets` | 3 | list, add, rm |
| `/security` | 11 | plan, scan, status, cancel, scans, show, import, export, validate, compare, disposition |
| `/session` | 4 | info, delete, pin, unpin |
| `/setup` | 1 | providers |
| `/shake` | 3 | elide, images, thinking |
| `/skillful` | 3 | on, off, status |
| `/skills` | 6 | search, install, installed, update, learned, forget |
| `/ssh` | 4 | add, list, remove, help |
| `/todo` | 11 | edit, copy, expand, collapse, export, import, append, start, done, drop, rm |
| `/usage` | 2 | show, reset |

有别名或特殊形态的命令：`/branch`（别名 `rewind`）、`/fork`、`/hub`（别名 `subagents`）、`/model`（别名 `models`）、`/move`（别名 `cd`）、`/plugins`（别名 `plugin`）、`/quit`（别名 `q`）、`/setup`（别名 `providers`）、`/switch`、`/wt`（别名 `worktree`）、`/extensions`（别名 `status`）、`/force`。

现有 wiki 全表未收录的 9 个命令名：`commit`、`delete`、`forget-approvals`、`local`、`perf`、`precise`、`record`、`ultrafast`、`unpin`。其中 `/precise` 与 `/ultrafast` 是 19.6.0 新增。

`/marketplace` 的 10 个子命令说明原文（`builtin-marketplace.ts`）：`add` Add a marketplace source、`remove` Remove a marketplace source、`update` Update marketplace catalog(s)、`list` List configured marketplaces、`discover` Browse available plugins、`install` Install a plugin、`uninstall` Uninstall a plugin、`installed` List installed marketplace plugins、`upgrade` Upgrade outdated plugins、`help` Show usage guide。快速开始为 `/marketplace add anthropics/claude-plugins-official`。

## 快捷键（102）

app 68 项：

| 动作 | 默认键 |
|---|---|
| `app.agents.hub` | alt+a |
| `app.approval.approve` | ctrl+enter,ctrl+q |
| `app.ask.hide` | alt+h |
| `app.ask.note` | n,alt+n |
| `app.btw.inject` | alt+i |
| `app.clear` | ctrl+c |
| `app.clipboard.copyLine` | alt+shift+l |
| `app.clipboard.copyPrompt` | alt+shift+c |
| `app.clipboard.pasteImage` | ctrl+v |
| `app.clipboard.pasteTextRaw` | ctrl+shift+v,alt+shift+v |
| `app.display.reset` | alt+l |
| `app.editor.external` | ctrl+g |
| `app.exit` | ctrl+d |
| `app.history.search` | ctrl+r |
| `app.interrupt` | escape |
| `app.links.hint` | alt+o |
| `app.live.toggle` | ctrl+l |
| `app.local.open` | alt+g |
| `app.message.dequeue` | alt+up,shift+up |
| `app.message.followUp` | ctrl+q,ctrl+enter |
| `app.model.cycleBackward` | shift+ctrl+p |
| `app.model.cycleForward` | ctrl+p |
| `app.model.select` | alt+m |
| `app.model.selectTemporary` | alt+p |
| `app.plan.toggle` | alt+shift+p |
| `app.retry` | f5,alt+r |
| `app.session.delete` | backspace,delete |
| `app.session.deleteNoninvasive` | ctrl+backspace |
| `app.session.family` | alt+e |
| `app.session.fork` | 未绑定 |
| `app.session.new` | 未绑定 |
| `app.session.observe` | ctrl+s |
| `app.session.pin` | alt+k |
| `app.session.rename` | ctrl+r |
| `app.session.resume` | 未绑定 |
| `app.session.togglePath` | ctrl+p |
| `app.session.toggleSort` | ctrl+s |
| `app.session.tree` | 未绑定 |
| `app.session.unpin` | alt+shift+k |
| `app.stt.pushToTalk` | space |
| `app.stt.toggle` | 未绑定 |
| `app.suspend` | ctrl+z |
| `app.thinking.cycle` | shift+tab |
| `app.thinking.toggle` | ctrl+t |
| `app.tools.expand` | ctrl+o |
| `app.tools.toggleVisibility` | ctrl+shift+o |
| `app.transcript.bottom` | ctrl+end |
| `app.transcript.clearSelection` | 未绑定 |
| `app.transcript.copySelection` | alt+c,ctrl+shift+c,super+c |
| `app.transcript.halfPageDown` | 未绑定 |
| `app.transcript.halfPageUp` | 未绑定 |
| `app.transcript.lineDown` | ctrl+shift+down,ctrl+down |
| `app.transcript.lineUp` | ctrl+shift+up,ctrl+up |
| `app.transcript.nextPrompt` | alt+pageDown |
| `app.transcript.pageDown` | pageDown |
| `app.transcript.pageUp` | pageUp |
| `app.transcript.previousPrompt` | alt+pageUp |
| `app.transcript.search` | alt+/ |
| `app.transcript.selectDown` | 未绑定 |
| `app.transcript.selectLeft` | 未绑定 |
| `app.transcript.selectLineEnd` | 未绑定 |
| `app.transcript.selectLineStart` | 未绑定 |
| `app.transcript.selectRight` | 未绑定 |
| `app.transcript.selectUp` | 未绑定 |
| `app.transcript.top` | ctrl+home |
| `app.tree.graph` | alt+b |
| `app.tree.nextBranch` | 未绑定 |
| `app.tree.previousBranch` | 未绑定 |

tui 34 项：

| 动作 | 默认键 |
|---|---|
| `tui.editor.cursorDown` | down |
| `tui.editor.cursorLeft` | left,ctrl+b |
| `tui.editor.cursorLineEnd` | end,ctrl+e |
| `tui.editor.cursorLineStart` | home,ctrl+a |
| `tui.editor.cursorRight` | right,ctrl+f |
| `tui.editor.cursorUp` | up |
| `tui.editor.cursorWordLeft` | alt+left,ctrl+left,alt+b |
| `tui.editor.cursorWordRight` | alt+right,ctrl+right,alt+f |
| `tui.editor.deleteCharBackward` | backspace |
| `tui.editor.deleteCharForward` | delete,ctrl+d |
| `tui.editor.deleteToLineEnd` | ctrl+k |
| `tui.editor.deleteToLineStart` | ctrl+u |
| `tui.editor.deleteWordBackward` | ctrl+w,alt+backspace,ctrl+backspace,super+alt+backspace |
| `tui.editor.deleteWordForward` | alt+delete,alt+d,ctrl+delete,super+alt+delete,super+alt+d |
| `tui.editor.jumpBackward` | ctrl+alt+] |
| `tui.editor.jumpForward` | ctrl+] |
| `tui.editor.pageDown` | pageDown |
| `tui.editor.pageUp` | pageUp |
| `tui.editor.redo` | ctrl+^,ctrl+shift+6 |
| `tui.editor.selectAll` | super+a |
| `tui.editor.spellingSuggestions` | ctrl+. |
| `tui.editor.undo` | ctrl+-,ctrl+_ |
| `tui.editor.yank` | ctrl+y |
| `tui.editor.yankPop` | alt+y |
| `tui.input.copy` | ctrl+c |
| `tui.input.newLine` | shift+enter,ctrl+j |
| `tui.input.submit` | enter |
| `tui.input.tab` | tab |
| `tui.select.cancel` | escape,ctrl+c |
| `tui.select.confirm` | enter |
| `tui.select.down` | down |
| `tui.select.pageDown` | pageDown |
| `tui.select.pageUp` | pageUp |
| `tui.select.up` | up |

## `@` 引用（9）

| id | kind | namespace | 关联设置 |
|---|---|---|---|
| `scope:files` | scope | - | - |
| `scope:models` | scope | m | - |
| `scope:chat` | scope | chat | - |
| `scope:git` | scope | git | - |
| `scope:integrations` | scope | int | - |
| `scope:ssh` | scope | ssh | - |
| `scope:secrets` | scope | s | - |
| `prelude:browser` | prelude | int | `browser.enabled` |
| `prelude:computer` | prelude | int | `computer.enabled` |

## 魔法词（5）

| word | 设置键 |
|---|---|
| `ultrathink` | `magicKeywords.ultrathink` |
| `chillax` | `magicKeywords.chillax` |
| `orchestrate` | `magicKeywords.orchestrate` |
| `jevify` | `magicKeywords.jevify` |
| `workflowz` | `magicKeywords.workflow` |

## 内部协议（20）

`agent://`、`attachment://`、`cfg://`、`conflict://`、`git://`、`help://`、`history://`、`issue://`、`local://`、`mcp://`、`memory://`、`omp://`、`out://`、`pr://`、`rule://`、`security://`、`session://`、`skill://`、`ssh://`、`vault://`。

对应 handler：AgentProtocolHandler、AttachmentProtocolHandler、CfgProtocolHandler、ConflictProtocolHandler、GitProtocolHandler、HelpProtocolHandler、HistoryProtocolHandler、IssueProtocolHandler、LocalProtocolHandler、McpProtocolHandler、MemoryProtocolHandler、OmpProtocolHandler、OutProtocolHandler、PrProtocolHandler、RuleProtocolHandler、SecurityProtocolHandler、SessionProtocolHandler、SkillProtocolHandler、SshProtocolHandler、VaultProtocolHandler。

## CLI 子命令（58）

名称全表：acp、agents、anonymize、auth、auth-broker、auth-gateway、bench、browser-relay、cleanse、clip、collab、commit、completions、compress、config、debug、dry-balance、find、gallery、gc、git、grep、grievances、if-bench、images、install、join、login、models、mv、play、plugin、predict、ps、read、render、render-system、say、search、secrets、session、setup、share、shell、size-bench、skill、spot、ssh、stats、stream、tiny-models、token、toks、ttsr、update、usage、wm-bench、worktree。

代表条目的 `description` 原文：

- `render-system`: Print the system prompt a fresh session in the current directory sends: settings, skills, rules, context files, extensions and MCP tools included
- `read`: Show what the read tool will return for a path, URL, or internal URI
- `search`: Test web search providers
- `ttsr`: Inspect and test Time-Traveling Stream Rules (TTSR)
- `debug`: Profile, dump a report bundle, or collect memory stats of a running omp from another terminal (SIGUSR2; results in ~/.omp/reports)
- `render`: Draw a session's entire thread through the production transcript pipeline (with repaint timing)
- `toks`: Count a file or text with every embedded offline tokenizer (OpenAI, Claude, Qwen, …)
- `spot`: Print the first 1 MiB of a file (or stdin) heat-tinted, ranking its nonblank lines together with Stencil Spotlight
- `bench`: Benchmark models: TTFT/prefill vs decode throughput with p50/p95, across chat, prefill, generation, and prompt-cache workloads, or single-user vs parallel load (--detailed)
- `if-bench`: Benchmark instruction following and working memory
- `wm-bench`: Estimate reliable working-memory span: filter and numerically sort progressively larger shuffled lists of Korean and Chinese names
- `size-bench`: Estimate model parameter count and memory profile using incompressible Wikidata facts and public-domain text memorization
- `anonymize`: Write a shareable copy of a session and its subagents: turn contents redacted, metadata kept, paths and literals replaced by consistent mock tokens
- `compress`: Rewrite a text file into the dense prompt register, reporting what it drops
- `auth-gateway`: Run an auth-gateway: an HTTP forward proxy backed by the configured broker, or JSON lines on stdio with your own credentials
- `browser-relay`: Install or sync the omp Chrome extension (its native host serves the browser relay), or restart Chrome without its debugging infobar
- `grievances`: View, clean, or push reported tool issues (auto-QA grievances)
- `predict`: Type a prompt and compare every word-completion engine's ghost text live
- `compress`: 见上
- `play`: Replay a /record session recording in the terminal (space pauses, q quits)
- `clip`: Upload a /record recording to live.omp.sh as a public clip and print its URL
- `stream`: Broadcast local omp session screens and chat to your public live channel
- `say`: Synthesize text with the local TTS engine and play it through the speakers
- `completions`: Print a shell completion script (bash, zsh, or fish)
- `install`: Install or link an extension package (alias of `plugin install`/`plugin link`)
