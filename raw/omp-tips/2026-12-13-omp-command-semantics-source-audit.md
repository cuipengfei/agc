# OMP 19.6.0 命令语义与等价关系源码取证

> Source: `@oh-my-pi/pi-coding-agent` 19.6.0 随包源码与内嵌文档，本机直读（2026-12-13）
> Collected: 2026-12-13
> Published: Unknown

## `omp://`：内嵌文档

`dist/docs-index.generated.txt` 首行为文件名 JSON 数组，计 136 个文件；第二行为 base64 gzip 的正文。构建期经 `PI_DOCS_EMBED` 注入，未嵌入时回落到 npm 包内 `dist/docs-index.generated.txt`。

提示词 `prompts/internal-urls/omp.md` 全文一行：

```
omp://: harness docs, AVOID unless asked.
```

文档分组示例：配置类（`settings.md`、`keybindings.md`、`cli-reference.md`、`environment-variables.md`、`magic-keywords.md`、`mcp-config.md`、`lsp-config.md`、`marketplace.md`、`skills.md`、`vibe-mode.md`）、工具类（`tools/read.md`、`tools/edit.md`、`tools/bash.md`、`tools/eval.md`、`tools/browser.md`、`tools/computer.md`、`tools/task.md`、`tools/security_scan.md` 等）、扩展与二次开发（`extensions.md`、`hooks.md`、`custom-tools.md`、`sdk.md`、`rpc.md`、`skills/authoring-*.md`）、实现与 Provider 差异（`compaction.md`、`memory.md`、`provider-quirks.md`、`provider-streaming-internals.md`、`toolconv/*`、`natives-*`、`tui-*`、`ERRATA-GPT5-HARMONY.md`）。

`omp://` 列出全部文档，`omp://<file>.md` 读单篇，支持行号选择器。

## `vault://`：Obsidian 读写

提示词 `prompts/internal-urls/vault.md` 全文一行：

```
vault://<vault>/<path>: Obsidian read/edit; bare lists vaults, vault://_/ active; ?op= queries.
```

开关定义 `tools/settings.ts`：`id: "vault.enabled"`，`type: "boolean"`，`default: false`。

Obsidian CLI 解析：macOS 优先 `/Applications/Obsidian.app/Contents/MacOS/obsidian`，否则查 `PATH`；默认超时 `DEFAULT_OBSIDIAN_TIMEOUT_MS = 30_000`。

操作集合（`vault-protocol.ts`）：

- 文件级 `FILE_OPS` 9 种：`outline`、`backlinks`、`links`、`tags`、`properties`、`tasks`、`wordcount`、`history`、`base`。
- Vault 级 `VAULT_OPS` 16 种：`search`、`daily`、`daily-path`、`tags`、`tag`、`tasks`、`orphans`、`unresolved`、`deadends`、`bases`、`bookmarks`、`recents`、`templates`、`aliases`、`properties`、`property`。
- 写入走 `write: { via: "file", payload: "text", scope: "workspace" }`。

## `/fast`、`/ultrafast`、`/slow`：服务档位

`config/service-tier.ts`：`MODEL_SPEED_TIERS` 把速度档映射为各 family 的服务档位。各 family 支持值：

- OpenAI：`none`、`auto`、`default`、`flex`、`scale`、`priority`、`ultrafast`
- Anthropic：`none`、`priority`
- Google：`none`、`flex`、`priority`
- Devin：`none`、`priority`

`slash-commands/builtin-modes.ts` 的 `speedToggle`：`/fast` 与 `/ultrafast` 各自切换自己的档位；旧写法 `/fast ultra` 等价于启用 Ultrafast。`/ultrafast` 在 OpenAI 原生支持；在其他支持 `priority` 的模型上会回退到 Fast 并提示 `Ultrafast is unavailable on <model>; fell back to Fast.`。不支持时返回 `<tier> is unavailable for <model>.`。

`/slow` 的源码注释：`the flex service tier on OpenAI/Google, subscription low priority (providers.anthropic.slowMode auto/off) on Anthropic`。

`/fast` 只改 Provider 服务档位，不换模型、不改采样参数。单次请求也可经 `:speed` 选择器覆盖（`/switch`、`/model`）。

## `/branch` 与双击 `Esc`

`builtin-session.ts`：`/branch`（别名 `rewind`）描述为 `Rewind to a previous message, keeping the old path as a branch`，TUI 处理器直接调用 `showUserMessageSelector()`。

`modes/settings.ts` 的 `cfgDoubleEscapeAction`：

```
id: "doubleEscapeAction"
type: "enum"
values: ["rewind", "tree", "none"]
default: "rewind"
```

描述原文：`What pressing escape twice with an empty editor does: open the transcript rewind selector, open the session tree, or nothing`。

`input-controller.ts` 双击判定：仅在主会话、编辑器文本为空、无流式输出、无 bash/eval 运行、无待处理 ask 时比较 `lastEscapeTime` 与 `ESCAPE_GESTURE_MS`；`rewind` 打开 `showUserMessageSelector()`，`tree` 打开 `showTreeSelector()`，`none` 跳过。聚焦子代理时双击 Esc 只清空输入或退回主会话，注释为 `double-escape backtrack (/tree, /branch) stays main-only`。

结论：默认配置下双击 Esc 与 `/branch` 打开同一选择器；`/branch` 不受空闲与空输入框限制。

## `/fresh`、`/retry`、`F5`

`/fresh` 描述：`Reset provider stream state without changing the local transcript`。`AgentSession.freshSession()`：

```
if (this.isStreaming) return undefined;
const closedProviderSessions = this.#providerSessionState.size;
this.#closeAllProviderSessions("fresh session");
this.#maintenance.cancelSpeculation();
this.#freshProviderSessionId = Bun.randomUUIDv7();
this.#syncAgentSessionId();
```

不发送任何消息，只清理 Provider 服务端会话状态并轮换服务端 session id；流式期间不可用。

`/retry` 描述：`Retry the last failed agent turn`。处理器在流式期间提示等待，否则调用 `runtime.session.retry()`；无可重试轮次时输出 `Nothing to retry`。

`app.retry` 默认 `f5,alt+r`。`InputController.handleRetry()`：

```
if (this.ctx.viewSession.requests.live) { this.restartRequest(); return; }
const didRetry = await this.ctx.viewSession.retry();
```

`restartRequest()` 把在途请求按 stream stall 失败，触发会话自动重试。

结论：空闲时 `F5` 等价 `/retry`；请求在途时 `F5` 额外具备中断并重发能力；`/fresh` 不重发消息。

## `/queue` 与直接回车

`/queue` 描述：`Queue a message for after the agent yields`。

`InputController.handleFollowUp()` 注释：`Send editor text as a follow-up message (queued behind current stream).`

普通 Enter 在流式期间走 `streamingBehavior: "steer"`（`input-controller.ts` 约 1961 行）：在下一次工具边界注入当前 turn。`/queue` 与 `app.message.followUp` 走 follow-up 队列：等当前轮结束、agent 让出后再作为下一轮输入。

空闲时两者都立刻开始新一轮。

## `/add-dir`、`/dirs`：多根工作区

`workspace.additionalDirectories` 的描述：`Extra workspace directories added to every session as additional roots (multi-root workspace). Managed live via /add-dir and /remove-dir. Paths resolve relative to cwd; absolute paths recommended. The agent is told these roots exist and can read/grep/glob them.`

`/add-dir` 与 `/remove-dir` 调用 `sessionManager.addWorkspaceDirectory/removeWorkspaceDirectory`，随后 `session.refreshBaseSystemPrompt()`。会话工作区模型为 `cwd` 加非空有序 `directories`（`cwd` 恒在首位，去重）。

`tools/registry.ts` 的 `additionalDirectories` 注释：`Additional workspace directories beyond cwd (multi-root), forwarded to subagents.`；`sdk.ts` 以 getter 读取 `sessionManager.getAdditionalDirectories()`。

结论：与「模型本来就能读任意绝对路径」不同，这批目录进入系统提示并随会话与子代理透传。

## `/marketplace`

`builtin-marketplace.ts` 子命令表：`add`、`remove`、`update`、`list`、`discover`、`install`、`uninstall`、`installed`、`upgrade`、`help`，共 10 个。快速开始常量：`/marketplace add anthropics/claude-plugins-official`。

不带参数（或 `/marketplace install` 无参）在 TUI 打开插件浏览器；`uninstall` 无参打开卸载选择器；ACP/文本模式要求显式 `name@marketplace`。

`/reload-plugins` 的 `reloadTuiPluginState` 会刷新 skill、文件型 slash 命令、task agents 与 MCP，并重置 capability 缓存；扩展 hook、工具与模块在会话创建时绑定，改动需重启 omp。

## 语料边界

- `workflowz` 的注入体量本次未量化，只能确认它注入五阶段编排指令并指向 `workpool()`。
- `/fast` 档位的实际计费单价未在本轮核验；源码只证明档位映射与可用性判定。
