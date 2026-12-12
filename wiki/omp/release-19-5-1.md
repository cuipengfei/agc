# OMP 19.5.1：按使用行为看变化

> Sources: can1357/oh-my-pi v19.5.1 发布说明与本机 `CHANGELOG.md`, 2026-12-11; 本机安装包 `src/` 与 `dist/cli.js` 源码核查, 2026-12-12
> Raw: [OMP 19.5.1 发布变化、技能首轮召回修复与 handoff 文件附接机制摘录](../../raw/omp/2026-12-12-omp-19-5-1-release-and-handoff-attach.md); [OMP v19.5.0 发布说明摘录](../../raw/omp/2026-12-11-omp-19-5-0-release-notes.md)
> Updated: 2026-12-12

## Overview

19.5.1 是 19.5.0 之后的补丁版，没有破坏性变更。日常能感知到的变化分三组：新增 headless schema 输出与几个入口（订阅 provider、`git://` 读 Git 修订、JS eval 单调用取消）；修复响应流停滞、缓存命中率口径与首轮记忆召回；`/handoff --local` 产出的简报文件有了明确的附接方式——在新会话首条消息用 `@绝对路径` 引用即可自动读入。

## 新增入口

- `omp -p --output-schema <json|path>` 让 headless 运行返回合乎 schema 的结果，配合 `--no-tools` 也生效；严格校验默认开启，`--output-schema-mode permissive` 可退出；无有效结果以退出码 4 结束（#22397）。
- `coralbricks-subscription` 订阅 provider 覆盖 DeepSeek V4.1 Flash Value、DeepSeek V4.1 Flash Abliterated 与 Amazon Ergo 1.0 Value；单凭据默认 1 并发，跨 omp 进程共享，slot broker 不可用时为 best-effort（#22493）。
- `read` 新增 `rev` 参数，可直接读取 Git 修订中的文件或目录，不必 checkout；`git://status`、`git://log`、`git://` diff 范围 `..` 与 `...`、`?stat=1` 与 `?path=` 同时补齐（#22495、#22497）。超过 64 KiB 的 `git://diff` / `git://commit` patch 写入 `local://<N>.log`（#22496）。
- Turn 尚未产生任何输出前按 Escape 可撤回，把提示还原到编辑器，不留空的中断记录。
- JS eval cell 可对单次工具调用传 `{ signal }` 取消，包含中止运行中的 shell 命令（#22369）。

## 变化与修复

- Hashline 编辑错误现在给出可立即重试的邻近行；空编辑头列出合法操作形式。
- 响应流停滞恢复时保留已显示文本，丢弃未完成的工具调用（#22511）。
- 状态栏 `cache_hit` 只统计最近一次压缩或重置以来主 agent 的 assistant 回合，排除辅助与子 agent 调用（#22366）。
- 会话中改设置导致工具参数变化时，system prompt 工具目录同步更新，包括 Gemini 默认配置（#22509）。
- 长工具循环切到 fallback 后，主模型冷却结束会在下一轮自动切回，无需新提示（#22363）。
- `browser.enabled` 关闭时 URL 读取不再启动 headless 浏览器（#22403、#22427）；`history://current` 与 `history://current/full` 支持 `?detail=`、`?budget=`、`?turns=`（#22441）；隐藏 thinking 的设置也在流式输出期间生效（#22414）。
- 首轮记忆自动召回（Hindsight、Mnemopi）改为搜索 `/skill:<name>` 后用户实际输入的文本，不再搜索注入的 skill 正文（#22543）。
- headless `-p --wait-async` 现在等待有限超时的后台 shell 任务，无该标志时作业只观察；保存的 `wait` 结果不再包含 live bash widget（#22556）。

## 首轮技能召回为什么容易跑偏

`session/agent-session.ts:11149-11150` 的注释直接写明原因：skill prompt 的正文主要是注入的 skill 内容。修复前首轮 `beforeAgentStartPrompt` 用整条展开后的消息检索记忆，长篇通用步骤会压过用户真正输入的几个字。19.5.1 先调用 `titleTextFromSkillPrompt(message)` 取出紧凑输入，再交给 `buildSystemPromptForAgentStart`。

`session/transcript/skill-title-input.ts:1-39` 的 `titleTextFromSkillPrompt` 只在 `role === "custom"`、`customType === "skill-prompt"`、`attribution === "user"` 时返回文本；`skillPromptTitleInput` 的优先顺序是 `queueChipText` → `prompt` → `/skill:<name> <args>` → `args`，不包含展开的 `SKILL.md` 正文。例如输入 `/skill:diagnosing-bugs 帮我查一下 4140 端口超时`，召回只围绕诊断技能名与用户描述，不带技能全文。

## `/handoff --local` 的文件怎么附到新会话

`/handoff --local` 不调模型，只从当前分支导出 JSON 简报，打印 `Local handoff: <path>` 与附接提示。`/new` 命令本身不收附件参数。做法是在同一工作区先 `/new`，再把简报路径以 `@` 前缀写进新会话的第一条消息：

```text
@/home/cpf/.omp/agent/sessions/-code-inside-agc/.../local/27.log 继续接着这个交接记录往下做
```

机制来自 OMP 的 `@` 文件提及：`dist/cli.js` 的 `utils/file-mentions` 模块用 `Zkp=/@(?:"([^"]+)"|'([^']+)'|([^\s@]+))/g` 抽路径，`hGo` 按 cwd 解析并读取；文本自动读取上限为 5242880 bytes（5 MiB），生成 `role:"fileMention"` 消息附入上下文，不依赖模型再次调 `read`。`@` 前面要有行首或空白，路径含空格时用引号；裸路径不会触发自动预读。CLI 侧 `processFileArguments` 对 `omp @/path ...` 做同样的事，大小上限为 5242880 与 26214400 bytes。

简报本身包含 `cwd`、`requests`、`imagesToReattach`、`pathsNamedByCalls` 与 `toolActivity`（`calls`、`ok`、`errors`、`notExecuted`、`unknown`），剔除 assistant 推理与原始工具输出。图片只记数量，不会随简报转移，需要在新会话重新贴图。

## See Also

- [OMP 19.5.0：按使用行为看变化](release-19-5-0.md)
- [OMP 19.4.11 → 19.5.0 配置增量、源码消费与本机应用](../omp-config/release-config-changes-19-5-0.md)
- [OMP 配置增量 19.5.1、TUI 可见性与 Mnemopi 向量阈值](../omp-config/release-config-changes-19-5-1.md)
- [OMP Mnemopi Auto-Recall 注入机制](../omp-mnemopi/auto-recall-injection.md)
