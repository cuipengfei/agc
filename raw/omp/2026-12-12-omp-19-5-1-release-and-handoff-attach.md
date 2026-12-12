# OMP 19.5.1 发布变化、技能首轮召回修复与 handoff 文件附接机制摘录

> Source: 本机 `@oh-my-pi/pi-coding-agent` 19.5.1 `CHANGELOG.md` 与 `src/`、`dist/cli.js` 源码核查，2026-12-12
> Collected: 2026-12-12
> Published: 2026-12-11

## 1. CHANGELOG 19.5.1 原文要点

本文摘录与源码核查于 2026-12-12 完成。

`## [19.5.1] - 2026-12-11`。

### Added

- 新增 `coralbricks-subscription` 订阅 provider，覆盖 DeepSeek V4.1 Flash Value、DeepSeek V4.1 Flash Abliterated 与 Amazon Ergo 1.0 Value；单凭据默认 1 并发，跨 omp 进程共享，slot broker 不可用时为 best-effort（#22493）。
- `omp -p --output-schema <json|path>` 使 headless 运行返回 schema-valid 结果，`--no-tools` 下同样生效，文本模式只输出 JSON；严格校验默认开启，`--output-schema-mode permissive` 可退出严格；无有效结果以退出码 4 结束（#22397）。
- Turn 尚未产生输出前按 Escape 可撤回该回合并把提示还原到编辑器，不留空的中断记录。
- Google AI Ultra Gemini 4 Carbon 在 `snapcompact.toolResults` 开启时，对 Google Interactions 端点的大体积 `read` 结果使用 Snapcompact 帧（#22401）。
- 设置 `mnemopi.denseMinCosine` 控制纯向量召回的最小余弦相似度，覆盖 `MNEMOPI_DENSE_MIN_COSINE` 与模型默认（#21805）。
- JS eval cell 用 `tool.<name>(args, { signal })` 单独取消工具调用，包含中止运行中的 shell 命令（#22369）。
- `git://status`、`git://log`、`git://` diff 范围 `..` 与 `...`、`?stat=1` 与 `?path=`；`read` 的 `rev` 可直接读 Git 修订（#22495、#22497）。

### Changed

- Max In-Flight Requests 编辑器显示 provider 套餐限额、拒绝超过限额的值，清空用户上限时保留套餐上限；步骤摘要同样跳过受套餐约束的 provider（#22493）。
- Hashline 编辑错误显示可直接重试的邻近行；空编辑头列出合法操作形式。
- `git://diff` 与 `git://commit` 保留大文件 patch，超过 64 KiB 的 patch 写入 `local://<N>.log`（#22496）。

### Fixed

- 自动思考标记与解析出的思考等级图标分开显示（#22512）。
- 纠正环境变量文档：`PI_NO_SYNC_OUTPUT` 仅在设为 `1` 时关闭同步终端输出（#22538）。
- 响应流停滞恢复保留已显示文本、丢弃未完成的工具调用（#22511）。
- macOS 上 omp 发起的 Homebrew 升级保留旧版本以保护活跃会话（#22529）。
- 状态栏 `cache_hit` 只统计最近一次压缩或重置以来主 agent 的 assistant 回合，排除辅助与子 agent 调用（#22366）。
- headless `-p --wait-async` 等待有限超时的 shell 任务，无该标志时后台作业只观察。
- 观察型后台作业不再使子 agent 已完成 `yield` 失效（#22457）。
- 隐藏 thinking 的设置也在流式输出期间生效（#22414）。
- 会话标题若由泄漏的模型控制 tokens 生成则丢弃并在下轮重生成（#22502）。
- `browser.enabled` 关闭时 URL 读取不再启动 headless 浏览器（#22403、#22427）。
- `history://current` 与 `history://current/full` 支持 `?detail=`、`?budget=`、`?turns=`（#22441）。
- 实验性 context rollover 在保留的对话中保留原始请求与后续用户更正、取消（#22429）。
- 会话中改设置导致工具参数变化时，system prompt 的工具目录同步更新，包括 Gemini 默认配置（#22509）。
- ACP 在 plan mode 关闭的会话重开时恢复进入 plan mode 前使用的模型与 effort（#22426）。
- task 工具的 agent 列表显示配置的模型覆盖或 frontmatter 模型，包括按顺序的 fallback（#22485）。
- 模型 frontier 图不再把 TEE 与 Vertex AI MaaS 路由画为重复模型（#22431）。
- 失败的 ACP `session/prompt` 请求包含 provider 错误消息（#22407）。
- 批准 plan 与压缩上下文时使用「continue with」下选中的模型（#22392）。
- RPC `select` 工具审批提示带 `approval: true`（#22046、#22406）。
- Hindsight 在会话于记忆写入中结束时保留最终 turns，下次启动重试保存（#22024）。
- 长工具循环中切到 fallback 的会话在主模型冷却结束后的下一轮自动切回主模型，无需新提示（#22363）。
- Tern 中按两次 Escape 打开 rewind 并选中最新项（快速第三次 Escape 仍保留）。
- 保存的 `wait` 结果不再包含 live bash widget（#22556）。
- 首轮记忆自动召回（Hindsight、Mnemopi）改为搜索 `/skill:<name>` 后用户实际输入的文本，不再搜索注入的 skill 正文（#22543）。

## 2. #22543 首轮召回修复的源码

`~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/session/agent-session.ts:11149-11150`：

```ts
// Memory recall searches what the user typed; a skill prompt's text is mostly the injected skill body.
const recallText = (message.role === "custom" && titleTextFromSkillPrompt(message)) || prompt;
```

随后 `buildSystemPromptForAgentStart(recallText, isCurrent, signal)` 把 `recallText` 传给记忆后端。

`src/session/transcript/skill-title-input.ts:1-39` 的 `titleTextFromSkillPrompt(message)` 只在 `role === "custom"`、`customType === "skill-prompt"`、`attribution === "user"` 时返回文本；`skillPromptTitleInput` 优先级为 `queueChipText` → `prompt` → `/skill:<name> <args>` → `args`，绝不包含展开的 `SKILL.md` 正文。

## 3. `/handoff --local` 文件附接机制

`dist/cli.js` 中 `saveLocalHandoff()` 打印原文：`Local handoff: <path>` / `Review it, then use /new in the same workspace and attach that file. No model was called; the original session is unchanged.`

`/new` slash 命令在 `dist/cli.js` 注册为 `{name:"new", icon:"plus", description:"Start a new session", handleTui: ... handleNewCommand()}`，本身不接收附件参数。

`@` 文件提及的解析在 `utils/file-mentions` 模块：`Zkp=/@(?:"([^"]+)"|'([^']+)'|([^\s@]+))/g`，`nRp=/[\s([{<"'`]/`，`eRp=/^[`"'([{<]+/`，`tRp=/[)\]}>.,;:!?"'`]+$/`。`mGo` 从文本中抽路径，`hGo` 调 `xl()`/`sRp()` 按当前 cwd 解析并读取；目录会枚举，普通文本上限 `rRp=5242880` bytes（5 MiB），大文件记为 `skipped auto-read: too large`。生成 `role:"fileMention"` 消息附入上下文，不依赖模型再次调 `read`。裸路径没有 `@` 前缀时不会触发自动预读。

CLI 侧 `processFileArguments` 用 `qbr.resolve(await xl(i, Ut()))` 解析 `@file` 参数，`PLf=5242880`、`MLf=26214400` 两个文本与二进制大小上限；`omp @/path/prompt ...` 等价地把文件内容直接放入首条消息。

`/handoff --local` 简报本身包含五项：`cwd`、`requests`、`imagesToReattach`、`pathsNamedByCalls`（`read` 与 `writeOrEdit`）、`toolActivity`（`calls`/`ok`/`errors`/`notExecuted`/`unknown`）；刻意剔除 assistant 推理与原始工具输出。图片只记数量，需在新会话重新贴图。
