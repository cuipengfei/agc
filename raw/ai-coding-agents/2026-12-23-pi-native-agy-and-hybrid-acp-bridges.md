# `pi-native-agy` 源码审计、Pi 生态 Antigravity 桥接方案与贡献者公开记录摘录

> Source: GitHub 仓库 `DeprecatedLuke/pi-native-agy`、`nszceta/omp-antigravity` 与 `can1357/oh-my-pi` PR/Issue（GitHub API 与源码直读）；Pi 包目录页面 `https://pi.dev/packages/pi-acp-antigravity`、`https://pi.dev/packages/@estebanforge/pi-antigravity-bridge`、`https://pi.dev/packages/agy-acp-pi`
> Collected: 2026-12-23
> Published: Unknown

## 1. `DeprecatedLuke/pi-native-agy` 仓库元数据与 README 原文

GitHub API 元数据：`created_at=2026-12-22T00:09:59Z, stargazers_count=0, forks_count=1, pushed_at=2026-12-23T15:14:33Z, default_branch=main`（抓取时点快照）。
`compare/main...nszceta:pi-native-agy:main` 结果：`ahead_by=0, behind_by=6`（`nszceta` 的 fork 相对上游 `ahead_by=0`，无自有提交）。

README（`https://github.com/DeprecatedLuke/pi-native-agy/blob/main/README.md`）原文行（对应 `2026-12-23T15:14:33Z` 推送版本）：

```text
1: # pi-native-agy
3: Use Antigravity CLI from omp with the existing `antigravity-cli/<model>` selectors. The [omp plugin](plugin/) loads the [Rust engine](src/) directly into Bun through a [Node-API addon](native/). **No gateway process, HTTP listener or gateway token is required.** The engine runs `agy acp` for login and conversation state. A small `pi-native-agy-mcp` stdio helper connects agy to the tools that omp validates and executes.
15: `task link` installs the plugin dependencies, builds `target/release/pi-native-agy.node` and its `pi-native-agy-mcp` helper, and runs `omp plugin link ./plugin`. Keep the checkout in place and restart omp. If you previously linked the repository root, run `task link` again. Unset `PI_NATIVE_AGY_URL` and `PI_NATIVE_AGY_PROXY` to switch an existing installation to native mode.
31: These commands load [plugin/index.ts](plugin/index.ts) explicitly with other extensions disabled and use a debug build. `task run` reads your Antigravity prompt template from `~/.omp/agent/prompts/antigravity.md`. Set `PI_NATIVE_AGY_PROMPT` to an absolute path if yours lives elsewhere. The template is not bundled. The linked plugin leaves normal omp prompt settings alone.
35: The model sees `mcp_ide-tools_` names. omp receives its own tool names and arguments, validates the call and returns the result to the original MCP request.
48: agy can emit text and thoughts from an attempt it later discards. The engine buffers each response until the next client tool call or the end of the turn, then checks it against agy's local `transcript_full.jsonl` before sending any content to omp. If it cannot verify the response, the request fails. Usage includes the discarded attempts.
50: The parent and each subagent have separate conversations. For direct pi-native calls, keep `options.sessionId` stable (`options.promptCacheKey` is the fallback). Reuse also requires the same model, effort, instructions, effective tools and matching history. Set `PI_NATIVE_AGY_STATE_DIR` to resume completed conversations after idle eviction or restart.
52: The engine keeps up to **24 idle workers**. Completed conversations expire after 10 minutes. Scoped conversations can wait up to 30 minutes for a tool result: the engine holds the ACP permission request so agy's three-minute MCP timeout hasn't started yet. Calls already authorized by agy and anonymous waits expire after 155 seconds. Waiting and completed conversations can borrow unused slots from each other's 12-slot share. Anonymous waits are evicted first, and active parents take priority over children parked on terminal `yield` calls.
56: - **Tool results:** Up to 8 KiB of text goes inline. Through 46 KiB, the engine sends a UTF-8 head and tail, an omitted-byte count and a host path to the full text.
```

README 工具名映射表原文：

| Model suffix | omp tool |
| --- | --- |
| `read_file`, `list_dir`, `read_url_content` | `read` |
| `grep_search`, `find_by_name` | `grep`, `glob` |
| `edit_file`, `write_file` | `edit`, `write` |
| `run_command`, `search_web` | `bash`, `web_search` |

README 同时注明仍兼容可选 HTTP 模式（第 15 行提到 `PI_NATIVE_AGY_URL` 与 `PI_NATIVE_AGY_PROXY`；`plugin/index.ts` 中 `PI_NATIVE_AGY_URL` 仅允许 `http://127.0.0.1:PORT` 并需配 `PI_NATIVE_AGY_TOKEN`）。

## 2. `pi-native-agy` 源码关键行原文

`src/mcp.rs:103-105`（生成 `pi-native-agy` agent 定义字符串）：

```rust
103:         let mut agent = String::from(
104:             "---\nname: pi-native-agy\ndescription: Workspace agent for the pi-native client\nmainAgent: true\nsubagent: false\ntools: []\nexcludeDefaultComponents: true\ninheritCustomizations: false\n",
105:         );
```

`src/acp.rs:144-154`（启动 `agy acp` 命令参数）：

```rust
144:         cmd.arg("acp")
145:             .arg("--include-default-customizations=false")
146:             .env_remove("PI_NATIVE_AGY_TOKEN")
...
152:         if bridge.is_some() {
153:             cmd.args(["--agent", "pi-native-agy"]);
154:         }
```

`src/acp.rs:178-182`（沙箱错误提示）：

```rust
178:         let mut process = cmd.spawn().context(if sandboxed {
179:             "Cannot start agy in the bwrap sandbox"
180:         } else {
181:             "Cannot start agy acp; install agy or set PI_NATIVE_AGY_BIN"
182:         })?;
```

`src/acp.rs:275-281`（系统提示词通过 ACP `_meta.antigravity.systemPrompt.append` 原样下发）：

```rust
275:         if !self.instructions.is_empty() {
276:             ensure!(
277:                 init["agentCapabilities"]["_meta"]["antigravity"]["systemPrompt"]["append"] == true,
278:                 "This agy build does not support ACP prompt extensions"
279:             );
280:             params["_meta"] = json!({"antigravity":{"systemPrompt":{"append":std::mem::take(&mut self.instructions)}}});
281:         }
```

`src/agent.rs:703-709`（HTTP `pi-native` 请求中的 `systemInstruction` 被直接拼成 `instructions`）：

```rust
703:     let instructions = body["systemInstruction"]["parts"]
704:         .as_array()
705:         .into_iter()
706:         .flatten()
707:         .filter_map(|p| p["text"].as_str())
708:         .collect::<Vec<_>>()
709:         .join("\n\n");
```

全仓文件清单：`README.md`、`models.json`、`Taskfile.yml`、`plugin/`（`assets.d.ts`、`bun.lock`、`catalog.ts`、`client.ts`、`index.ts`、`package.json`、`plugin.test.ts`、`tsconfig.json`）、`serve` 脚本、`src/`（`acp.rs`、`agent.rs`、`attempts.rs`、`checkpoint.rs`、`conversation.rs`、`generation.rs`、`main.rs`、`mcp.rs`、`prompt.rs`、`request.rs`、`sandbox.rs`、`stream.rs`、`tools.rs`、`upstream.rs`、`usage.rs`）与 `tests/`（`agent.rs`、`wire.rs`）。全仓检索未发现针对 `systemPrompt` 的提示词 cloak 改写逻辑（无 `trusted coding` 替换或 `namespace functions` 删除代码；测试 `plugin.test.ts` 断言传入的 `context.systemPrompt` 保持不变）。

## 3. 5 位贡献者与相关作者公开仓库/PR 记录

`nszceta/omp-antigravity` 仓库 description 原文：
`EXPERIMENTAL omp extension: Google Antigravity OAuth provider. Likely to get the Google account banned; prefer omp's official antigravity-cli (agy over ACP).`

`nszceta` 的公开仓库还包括 `pi-native-agy`（fork `DeprecatedLuke/pi-native-agy`）、`omp-watchdog`、`omp-plugins`、`omp-sub-burndown-indicator`、`omp-muse-bridge`、`omp-firefox-relay`。`@nszceta` 于 `2026-12-22` 在 OMP `#23932` 贴出 `84/84` 分叉会话缓存统计（详见 `raw/omp-auth/2026-12-23-omp-antigravity-cli-tos-timeline-and-19-8-11.md`）。

5 位贡献者在 `can1357/oh-my-pi` 的代表性 `antigravity-cli` PR（GitHub API 实时状态）：

| PR 编号 | 作者 | 状态 | 标题 |
| --- | --- | --- | --- |
| #23782 | @eggpeat | closed (merged=True) | fix(ai): keep antigravity-cli live across compacted tool results |
| #23796 | @eggpeat | open (merged=False) | fix(antigravity-cli): fork conversation for mid-tool-loop side requests |
| #23802 | @eggpeat | open (merged=False) | fix(session): check Antigravity CLI replay limit before model switches |
| #22573 | @itskaism | closed (merged=True) | fix(antigravity-cli): counted Antigravity CLI usage of prompts interrupted by a detached tool call or a steering message |
| #22615 | @itskaism | open (merged=False) | fix(antigravity-cli): allow compaction after oversized history replays |
| #22689 | @itskaism | open (merged=False) | fix(agent): keep Antigravity CLI compaction prompts within the replay limit |
| #23008 | @itskaism | closed (merged=True) | perf(antigravity-cli): hash checkpoint prefixes in one pass |
| #20409 | @koeria | closed (merged=False) | fix(ai): restore antigravity-cli login and keychain isolation with agy >= 1.5.13 |
| #21784 | @koeria | closed (merged=True) | fix(antigravity): recycle idle ACP subprocesses and evict stale session hosts |
| #23238 | @koeria | closed (merged=True) | fix(antigravity-cli): give steering its own timeout instead of failing after 5s |

补充公开仓库观察：
- `eggpeat` 公开仓库列表主要是其他项目（如 `tern-jobs`），其 `antigravity-cli` 贡献体现为 OMP PR；同时给 `fireworks-nexus`（OMP PR `#23851`）等供应商提 PR。
- `itskaism` 除 `#23629`（`stream-json` 原生 `antigravity` provider 提案）外还给 OMP 其他功能写 PR。
- `koeria` 公开 fork/仓库含 `Antigravity-Manager`（简介：`Professional Antigravity Account Manager & Switcher...多账号切换`）、`cockpit-tools`、`oh-my-pi-fix22221`。
- `@H4vC` 为 OMP 协作者，负责合入与实现（如 `#23932` 中的 `16477072716` 实现）；个人日常主用通道在公开仓库无明确记录。

## 4. Pi 包目录三款包原文摘录

### 4.1 `pi-acp-antigravity`（`https://pi.dev/packages/pi-acp-antigravity`）

元数据：`Version: 0.2.8`、`Published: 3 days ago`（相对抓取时点）、`downloads / month: 3K`（页面显示 `3K`）、`Author: shrimpsoftware`（源码仓库 `https://github.com/ShrimpSoftware/pi-acp-antigravity`）、`License: MIT`、`Dependencies: 0 · 3 peer`、安装命令 `pi install npm:pi-acp-antigravity`。

README / 页面要点原文：

- 自述定位：`Zero-dependency, ToS-compliant Hybrid ACP bridge connecting Pi (terminal TUI and RPC UIs) to Google Antigravity (agy) with native mirror tool rendering, buffered MCP bridging, and zero thinking-stream pollution.`（注：作者自称 ToS-compliant 是其自述，非 Google 官方背书。）
- 工具模式（`Pi-Native Tooling by Default (toolMode: "pi")`）原文：`Reads, writes, edits, shell commands, searches, subagents, and every extension tool ... are offered to Antigravity over a per-session loopback Streamable HTTP MCP server and execute inside your Pi session ... Antigravity still runs its own agent loop and keeps its built-in tools as a fallback. Switch with toolMode (pi, hybrid, native).`
- `Strict ToS & 1x Quota Compliance` 原文：`Spawns only the unmodified official agy CLI (agy acp --process-per-session). Never touches or stores OAuth tokens, never rotates or pools accounts ... Pi's conversation history and system prompt are never replayed. Tool guidance rides on _meta.antigravity.systemPrompt.append ... --agent and excludeDefaultComponents are still avoided - permitted, but --agent costs ~4x quota and stripping default components is not needed.`（注：`~4x quota` 是该 README 自述，其他 README 如 estebanforge 提到 `agy 1.5.17` 曾上线 4× 后于 `2026-11-30` 服务端撤回；本仓不把 4× 作为现行事实。）
- 上下文与压缩原文：`Pi's base prompt and tool documentation are never included.`；`every summary request is answered by a separate non-Antigravity model you choose once (/agy setup)`。
- 前置依赖（Prerequisites）原文：`Node.js >= 22.0.0 (or Bun) and Pi (@earendil-works/pi-coding-agent >= 1.6.0)`，安装方式 `pi install npm:pi-acp-antigravity`，配置路径示例 `~/.pi/agent/antigravity-bridge.json`。

### 4.2 `@estebanforge/pi-antigravity-bridge`（`https://pi.dev/packages/@estebanforge/pi-antigravity-bridge`）

元数据：`Version: 1.24.1`、源码仓库 `https://github.com/EstebanForge/pi-extensions`、安装命令 `pi install npm:@estebanforge/pi-antigravity-bridge`；同时提供 `antigravity/gemini-*` 模型 provider 和 `AskAntigravity` 委派工具（`AskAntigravity` 委派调用单独运行一次 `agy -p` 进程：`Delegation always spawns a one-shot agy -p process`）。

README / 页面原文摘录：

- 默认引擎与循环归属：`built on the official agy CLI: agy acp by default, with the stream-json CLI engine kept as the fallback.`；`agy runs its own closed tool loop (read_file, write_file, edit_file, run_command) against --add-dir.`（可读的只读步骤在 Pi 重跑以渲染卡片，修改类步骤不直接在 Pi 执行；可选 MCP tool bridge 把 Pi 工具暴露给 `agy`。）
- Terms of Service notice 原文：
  - `pi-antigravity-bridge practical risk is low, near zero. But not zero: the "abuse, harm, interfere with, or disrupt" wording is broad, and Google can suspend accounts at its discretion regardless of whether a breach is provable. Grey area. Safe for now.`
  - `Use against your own Antigravity account at your own risk`
- `acp.leanAgentOptIn` 配置行原文：`Opt-in via config file or AGY_ACP_LEAN_AGENT_OPT_IN only - no UI surface, on purpose.` 默认值 `false`。
- Lean agent mode 小节标题与正文原文：
  - 小节标题：`### Lean agent mode (opt-in, at your own risk)`
  - 机制原文：`Lean agent mode spawns the ACP engine with a staged custom agent that excludes agy's default components: the model's only tool is the generic call_mcp_tool wrapper reaching the bridge MCP server`（正文说明 `excludeDefaultComponents: true` 会跳过自有 agents、rules 和 customizations；首轮输入从 `~19.3k` 降到 `~0.6-0.9k` tokens）。
  - 灰区原文：`Lean agent mode carries its own, narrower gray area`；`A Google reviewer judging by effect rather than mechanism could read this as the §6 repurposing case.`
  - 开启方式原文：`"acp": { "leanAgentOptIn": true }`（路径 `~/.pi/agent/antigravity-bridge/config.json`）或 `AGY_ACP_LEAN_AGENT_OPT_IN=1`。

### 4.3 `agy-acp-pi`（`https://pi.dev/packages/agy-acp-pi`）

元数据：`Version: 0.1.3`、`Published: 5 days ago`、`769 downloads / month`（`769 this week`）、`Author: ke4989`（仓库 `https://github.com/ke4989/agy-acp-pi`）、`Kind: Extension, Skill`、`Dependencies: 3 · 3 peer`、安装命令 `pi install npm:agy-acp-pi`。

README / 页面原文摘录：

- 定位：`Google Antigravity delegation for Pi through the official Agent Client Protocol (ACP)`。提供 `/agy` 控制面板和工具 `agy_delegate`、`agy_usage`（`agy_delegate accepts task, model, effort, newSession, proxyPort or proxy, timeoutMs, permissionMode, and approvalMethod`）。
- 要求原文：`An official, unmodified agy CLI installed and authenticated by the user.`；默认权限模式（首次安装无配置时）为 `Preauthorize + Agent`（先出任务白名单再由 Approval Agent 审批未覆盖操作）；支持权限模式 `always-proceed`、`request-review`、`strict`、`preauth` / `preauthorize`、`sandbox`。
- 任务性质原文：`The first delegated task must be self-contained: include the goal, background, allowed read/write paths and deliverable criteria. AGY has its own context.`（后续任务可复用会话或 `newSession: true`。）
- 依赖与加载方式原文（Runtime dependencies 节）：`Runtime dependencies are ACP SDK, cross-spawn and zod. Pi supplies its host modules at runtime; they are declared as peer dependencies. The extension loads directly from TypeScript through Pi.` 配置存放于 `~/.pi/agent`（或 `PI_CODING_AGENT_DIR`）下的 `agy-acp.json`。

## 5. OMP 可用性核查说明（非源材料原文）

- OMP 内直接可用的合规 `agy` 路径为任务级委派工具或 skill：本机已装 `agy-delegate` skill（`amElnagdy/delegate-skills`）与 `agy_web_search` 扩展。
- `pi-acp-antigravity` 与 `@estebanforge/pi-antigravity-bridge` 均以 Pi 包形式发布（`pi install npm:...`），README 声明依赖 Pi 宿主模块、`@earendil-works/pi-coding-agent` 或 Pi 专属 API（如 Pi mirror tools、`renderDiff`、`/agy` 命令与 `PI_CODING_AGENT_DIR` 目录约定），且要求 Node 包或 TS 源码经 Pi 加载；未在 OMP 中实际安装或测试加载，是否需改写适配才能在 OMP 扩展系统运行属于推断（`[likely]` 不能直接免改加载，需移植适配）。`agy-acp-pi` 同为 Pi 包（依赖 Pi 提供的 peer host modules 与 `~/.pi/agent` 配置目录）。
