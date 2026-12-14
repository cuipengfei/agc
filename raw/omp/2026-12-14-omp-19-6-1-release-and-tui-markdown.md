# OMP v19.6.1 Release Notes、`wait.watchdog` 缺码考证与 `pi-tui` Markdown 指令/标题源码摘录

> Source: `can1357/oh-my-pi` v19.6.1 Release Notes（`https://github.com/can1357/oh-my-pi/releases/tag/v19.6.1`）、本机 `@oh-my-pi/*` 19.6.1 包内 `CHANGELOG.md` 与 `pi-tui` 源码、GitHub 提交历史（`08aa633891`、`a0302eb355`、`v19.6.0...v19.6.1`、`main` `0bc4fde`）
> Collected: 2026-12-14
> Published: 2026-12-14

## 1. `@oh-my-pi/pi-coding-agent` 19.6.1 Changelog（`CHANGELOG.md:1-50`）

发布时间：2026-12-14T07:13Z（`omp/19.6.1`）。

### Breaking Changes

- `/modelpreset switch` now sets `modelPreset`, the default preset for new sessions, instead of rewriting `modelRoles`. Sessions remember their preset by name, so saved preset edits apply when they resume. Presets override only the roles they specify: omitted roles fall back to `modelRoles`, `null` unsets a role, and `--config` takes precedence. Changes to preset-controlled roles or `defaultThinkingLevel` stay local to the session until you run `/modelpreset save`; config saves report these as unsaved preset edits, and resuming, forking, or rewinding warns about them (#22741 by @JustasMasiulis).

### Added

- Use `/modelpreset clear` or choose “no preset” in the picker to return to the configured role models and start new sessions without a preset (#22741 by @JustasMasiulis).
- Replies now support callouts, collapsible details, tabs, columns, card grids, timelines, stat tiles, and trees. Inference markers stand out, file-and-line references are clickable, and diff blocks highlight changes line by line.
- `/precise` now follows up on suspected anomalies with measurements or diagnosis, checking whether a proposed action would affect running sessions, services, user data, or version history before proceeding.
- Click a pasted-text label in a sent Tern message to open the full text in the editor.
- Enable `wait.watchdog: true` to interrupt long waits when a background job or subagent goes quiet, no update reaches you, or completed results are waiting to be processed.
- Extensions can use `ctx.ui.searchSelect` to fetch options as users type and page through results. The `searchSelect` helper falls back to dialogs on RPC and ACP.

### Changed

- Subagents now edit a shared working tree. The main agent acts on each result as it arrives and builds and validates once per wave instead of having each subagent build separately.
- File moves and renames from Bash commands or eval cells now appear as a single move rather than a deletion and a write.
- Consecutive waits interrupted by background job output now appear in one card with all reported lines and the total wait time.
- Long sessions fork faster through `/fork`, `--fork`, and Tern. Resuming long sessions in the terminal is also faster, especially on Windows.
- The pull and merge request picker in `/review` and `/annotate code-review` now searches all open requests as you type, lets you load more results, and opens request numbers or pasted links directly (#22760).

### Fixed

- Old Homebrew kegs on macOS are now cleaned up during updates when `lsof` only reports stat warnings for other mounts, such as an unreachable Time Machine share, instead of being kept because of those unrelated warnings; a keg is still kept when `lsof` warns about the mount that actually holds it.
- SVG images embedded in replies stay sharp when zoomed in Tern.
- `/clear` now prevents earlier history from resurfacing during exit recovery, manual retries, or checkpoint restoration (#22812 by @JustasMasiulis).
- Tern stays responsive as transcripts grow, including while tool output streams.
- Forking or navigating into a batch of tool calls now uses the active branch’s recorded results without pulling in answers from sibling branches. Outside the active branch, it uses the newest answer (#22813 by @JustasMasiulis).
- Rewinding or branching a prompt now restores its original attachment sources in the draft without carrying over old notices. `/tree` summaries include the rewound prompt, even at the root, and `history://` cutoffs keep attachment notices with their originating prompt (#22814 by @JustasMasiulis).
- Messages queued after a model switch now use the compaction shown in the composer before sending. Over-limit requests no longer attempt server-side compaction or retry with inlined images before compaction can recover.
- Approving a session-only `cfg://modelRoles` change no longer approves untouched roles assigned by project config or a project-defined preset.
- SDK sessions created without explicit settings no longer share preset changes. An SDK settings overlay bound to its own preset no longer inherits omitted roles from its parent session’s preset.
- Binary output from Bash commands no longer produces spurious image attachments (#22744).
- Pasting code with angle-bracketed types no longer triggers a false secret warning.
- Viewing a `/tan` tangent no longer shows the tangent’s own card at the end of its transcript.
- Composer predictions, `/btw`, recaps, handoff, auto-learn, and native compaction now preserve the conversation settings and context needed to reuse its prompt cache, including in Persistent mode and with External Thinking enabled. Persistent-mode forks and tangents also reuse the cache on their first request (#22767).
- Replanning todos no longer replaces the session title with an example title from the title-generation prompt.
- With `memory.backend: mnemopi`, the first `omp -p` or RPC prompt after startup now includes automatically recalled memories, and `recall` works on that first turn (#22729).

### Removed

- Removed the `out://` mid-turn reply channel and its `out.enabled` setting. The agent now replies in its final message.

## 2. 同版本其他四个 `@oh-my-pi/*` 包 Changelog（2026-12-14）

- **`@oh-my-pi/pi-tui`**（`CHANGELOG.md:5-22`）：
  - Added：Markdown replies now render callouts (including GitHub-style alerts), expanded details, tab panels, columns, numbered steps with status indicators, before-and-after stats, trees, cards, and an inference badge. Columns and cards appear side by side when the terminal is wide enough. File references such as `src/foo.ts:42` appear as compact labels and link to the file when it exists. Diff blocks highlight additions, deletions, and hunk headers and show the changed file’s path.
  - Changed：Markdown headings at levels 3–6 now use distinct styles instead of displaying hash marks.
  - Fixed：Tern no longer resends unchanged transcript content when forking or rebuilding long sessions, or reuploads images it already has when resuming a session. Fixed stray text at startup and images appearing as rows of boxes in terminals launched from a Tern shell, including editor terminals that use xterm.js.
- **`@oh-my-pi/pi-ai`**（`CHANGELOG.md:5-10`）：Fixed transient errors marked with `x-should-retry: false` so they skip retries on the same model and proceed directly to the fallback chain, or end the turn if no fallback is available (#22735).
- **`@oh-my-pi/pi-catalog`**（`CHANGELOG.md:5-11`）：Fixed `omp stats` and other model views showing Gemini 4 Argon, Carbon, Hydrogen, and Neon as a single unclassified family instead of labeling each family by name. Fixed the `ollama-cloud` model picker listing retired models that returned HTTP 410 errors (#22825).
- **`@oh-my-pi/pi-agent-core`**（`CHANGELOG.md:5-10`）：Fixed append-only context syncing so requests no longer reuse stale conversation content and tool definitions are resent when their `deferLoading` or `native` settings change (#22811 by @JustasMasiulis).

## 3. `wait.watchdog` 缺码考证与现有等待机制

- 早期 `CHANGELOG.md`（commit `08aa633891`，2026-12-14 05:20 UTC，`https://github.com/can1357/oh-my-pi/blob/08aa633891/packages/coding-agent/CHANGELOG.md` 第 11 行）原文：
  - `Opt in with wait.watchdog: true to stop the main agent sitting in a long wait while you hear nothing: after 3 minutes of only waiting, the wait ends and tells the agent to act when a job has printed nothing for 5 minutes, a subagent has made no request for 5 minutes, you have heard nothing for 10 minutes, or finished results are being held back`
- 随后 2026-12-14 05:23 UTC 的 commit `a0302eb355`（chore: rewrite changelog）将该条目改写为无具体阈值的表述。
- 缺码核对结果：
  - 本机安装包 `omp/19.6.1` 全包检索 `wait.watchdog`，仅命中 `pi-coding-agent/CHANGELOG.md:17` 和 `pi-coding-agent/dist/CHANGELOG-r5dznafn.md:17`；`src/tools/wait.ts`、`src/tools/settings.ts` 与 `dist/cli.js` 中无该键或对应逻辑。
  - GitHub `v19.6.1` tag 的 `packages/coding-agent/src/tools/wait.ts` 与 `src/tools/settings.ts` 中均无 `watchdog`；`main`（HEAD `0bc4fde`）代码搜索同样仅命中 changelog。
  - `v19.6.0...v19.6.1` 之间共 74 个提交，无实现 `wait.watchdog` 的提交；`wait.ts` 最近一次修改在 2026-12-09，`tools/settings.ts` 在 2026-12-13 仅涉及 `out://` 移除。
- 现有实际生效的等待相关机制：
  - `wait.idleTimeout`（`src/tools/wait.ts:57-62`，默认 `ladder`：首窗 5 秒、顶窗 4 分钟起，随 prompt cache 最长 30 分钟，也可设为固定时长或 `none`）。
  - 后台 job 的 `notify` 匹配行可唤醒 `wait`。
  - `src/session/stalled-waiters.ts` 在 turn 即将结束且仍有等待方受阻时发出提醒。

## 4. `pi-tui` Markdown 指令（callout / GitHub alert）与 H3–H6 标题源码摘录

### 4.1 `pi-tui/src/text/markdown/directives.ts`

- 6 种 callout 类型（`directives.ts:59-65`）：
  - `note`（label `Note`，tone `accent`）
  - `tip`（label `Tip`，tone `success`）
  - `important`（label `Important`，tone `violet`）
  - `warning`（label `Warning`，tone `warning`）
  - `caution`（label `Caution`，tone `error`）
  - `insight`（label `Insight`，tone `teal`）
- 其余块指令（`directives.ts:66-75`）：`details`、`tabs`/`tab`、`columns`/`column`、`steps`、`stats`、`tree`、`cards`/`card`。
- 别名映射（`directives.ts:79-91`，ASCII 不区分大小写）：`info` → `note`、`hint` → `tip`、`warn` → `warning`、`danger` → `caution`、`error` → `caution`、`fold` → `details`、`timeline` → `steps`、`metrics` → `stats`、`grid` → `cards`。
- 围栏语法正则（`directives.ts:135-137`）：
  - 起始行 `^ {0,3}(:{3,})[ \t]*([A-Za-z][A-Za-z0-9-]*)(?![A-Za-z0-9-])(?=[ \t[]|$)(.*)$`（行首最多 3 空格，3 个及以上冒号紧跟指令名，同行余下文本为可选标题）。
  - 结束行 `^ {0,3}(:{3,})[ \t]*$`（嵌套时结束行冒号数须与对应外层一致）。
- GitHub 风格 alert（`directives.ts:350-372`）：
  - 首行匹配 `^ {0,3}>[ \t]*\[!([A-Za-z][A-Za-z0-9-]*)\]([^\n]*)`，`[!KIND]` 不区分大小写，支持 6 种 callout 名及其别名（GitHub 原生为 `NOTE`/`TIP`/`IMPORTANT`/`WARNING`/`CAUTION`，OMP 额外接受 `INSIGHT` 及别名）；`]` 后同行文本为可选标题，后续 `>` 行为正文，空行结束块。
- OMP 仅在会绘制指令块的界面向模型暴露指令语法（`pi-coding-agent/src/sdk.ts:5071`、`src/system-prompt.ts:632-633`）。

### 4.2 `pi-tui/src/text/markdown/render.ts` 与 `styles.ts`

- 标题渲染分支（`render.ts:274-292`）：
  - H1：`color(styles.bold(styles.underline(inner)))`
  - H2：`color(styles.bold(inner))`
  - H3：`color(styles.bold(styles.italic(inner)))`（加粗斜体，无 `#` 前缀）
  - H4：`color(styles.italic(inner))`（斜体，无 `#` 前缀）
  - H5：`styles.faint(color(styles.bold(inner)))`（淡色加粗，无 `#` 前缀）
  - H6 及更深：`styles.faint(color(styles.italic(inner)))`（淡色斜体，无 `#` 前缀）
- 标题色相（`styles.ts:16-20,104-113`）：`HEADING_SLOTS = [MAGENTA, YELLOW, BLUE]`，开启 `colorful` 时 H1 品红、H2 黄色、H3 及更深蓝色；关闭时统一用 `theme.fg("mdHeading", text)`。
- Callout 渲染（`render.ts:325-334`）：整块左侧绘制按类型着色的竖条（默认主题 `┃`），首行为图标加加粗标题/类型名，换行正文保持在竖条内。
