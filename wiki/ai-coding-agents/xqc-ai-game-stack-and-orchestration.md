# xQc AI 游戏栈与跨会话编排

> Sources: Dexerto, 2026-12-11; Stella, 2026-12-11; Virtual Uncle, 2026-12-12（2026-12-13 更新）; Stream Centric, 2026-12-13; The AI Spotlight, 2026-12-12; StudyTech / Vibe Coder, 2026-12-15; ElevenLabs, 2026-12-16; xQc 直播转录, 2026-12-09 至 2026-12-17; Claude Code 与 Codex 官方文档, 2026-12-18
> Raw: [Claude Code 跨会话与 Codex thread 编排官方文档摘录](../../raw/ai-coding-agents/2026-12-18-claude-code-cross-session-and-codex-thread-orchestration.md); [xQc AI 游戏直播：工具栈、模型与跨会话编排摘录](../../raw/ai-coding-agents/2026-12-18-xqc-ai-game-stack-and-orchestration.md)
> Updated: 2026-12-18

## Overview

2026 年 12 月，xQc（Félix Lengyel）在直播中用 AI 制作 Roblox 游戏 Rot Run：12 月 8 日起使用 Claude Code，随后接入 OpenAI Codex 与 GPT-6.3 Astra，并把主 orchestrator 从 Claude 迁到 Astra，之后两边并行。xQc 嘴里的 boss agent 不是自建跨进程调度器，而是主聊天 session 通过 Claude Code 的跨会话消息，或 Codex 的 thread 工具，给其他独立聊天/线程发纯文本任务；具体工作再由 Roblox Studio MCP、Blender MCP、ElevenLabs MCP 和 Git 完成。

## 实际使用的栈

| 层 | 内容 | 证据 |
|---|---|---|
| 主要界面 | Claude Code in the Claude desktop app（Code tab）；ChatGPT/Codex 桌面应用的语音模式；后台 Codex CLI worker | Stella 明确写 desktop app；Virtual Uncle 写 fired up ChatGPT's voice mode with Codex；The AI Spotlight 写 Astra 在后台通过 Codex on the command line 运行 |
| 编码 agent | Anthropic Claude Code（Claude Ultra 套餐）；OpenAI Codex | Dexerto 与 Virtual Uncle；StudyTech 写 12 月 12 日的视频把 GPT-6.3 Astra 放上主位 |
| 模型 | Claude Fable 5.2 主会话（fast mode）；Opus 子 agent；GPT-6.3 Astra | Stella 写 Fable 5.2 on Claude Ultra 且 Fable hands tasks to Opus；Virtual Uncle 的模型表写 Opus 5.5 与 ChatGPT Astra 6.3；Opus 版本号是报道口径，Stella 未写版本 |
| 工具 / MCP | Roblox Studio 内置 MCP server；Blender MCP；ElevenLabs MCP；Git / GitHub | The AI Spotlight 列 Roblox Studio MCP 能力；ElevenLabs 博客写 agent 在 Codex 注册 ElevenLabs MCP；直播转录多次说 do the git thing |
| 其他工具 | Magnific 与 Astra 盲测后 Magnific 被 bench；Claude 的 HANDOVER 文件；语音助手 Maple / Astra voice lady | The AI Spotlight 盲测；Stream Centric 写 Maple 是 xQc 给语音助手的名字；xQc 直播转录写 HANDOVER 交接 |

## 跨会话 / 跨进程编排怎么发生

**Claude 阶段（12 月 8 日起）**

- 主聊天是 boss。xQc 在 12 月 10 日说主 guy 用 Fable 5.2 协调，其他 agent 用 Opus swarms；同时他说 `create other chats`、`tell the other chats to communicate with them`。
- 「swarm」是在同一 session 内开 subagent；「other chats」是他另开的独立 Claude Code session（例如 cars、island、graphics、gameplay 分开，Dexerto 记录）。主 session 通过 Claude Code 桌面版的 Work across sessions / cross-session messaging（`ListAgents` + `SendMessage`）给这些 session 发消息；桌面版默认只能看到最近活跃的 20 个 Code tab session，且看不到 cloud、terminal CLI 或 VS Code session。
- xQc 在 12 月 13 日把它描述成 `main coordinator` / `main chat`：`under this chat... all the other chats, the other swarm subagents... you distribute the tasks`，并说 `like a hive mind core`；12 月 16 日又要求新建聊天并把进度 `send the progress back to the main chat`。
- 12 月 9 日他说 `open another chat... tell him to stand by`；12 月 11 日 `Make the other chat do this and swarm it hard`。这些是自然语言指令；Claude 自己决定目标 session 和消息内容。

**切换到 Codex / Astra（12 月 11–12 日）**

- xQc 说要 `migrate my orchestration from this to Astra`，让 Claude `fire yourself and give your job to her`；Claude 写 HANDOVER，Astra 回复 `I've read the handover. Claude is keeping your current jobs running. I'm accountable for what happens next.`（xQc AI Academy 转录）。
- Codex 侧的 worker 是 Codex 的 subagent / agent thread。12 月 11 日语音助手说 `The workers are Codex AI sub agents. There's no person involved.`；工作分布在 Codex Recents 的两个 chat（`Roblox handover from Claude to Maple` 和 `Titan Studio - Storm Armor and Textures`）。
- Codex 文档说 orchestration 包括 spawning、routing follow-up instructions、waiting for results、closing agent threads；`/subagents` 用于查看和切换。配置项 `agents.max_concurrent_threads_per_session` 控制排除 primary 后的并发 spawned-agent threads 数量。直播转录里 heckler 提示默认每个 chat 只有 3 个 subagent、可把 `max concurrent threads per session` 设到 100（这是转录中的提示，不是官方默认值）。
- Tibo 在 12 月 14 日建议最多允许 128 个 subagents 并开启 persistent mode，同时警告 `This will destroy your usage.`；128 这个数字来自 Tibo 的建议，不是 Claude/Codex 文档里的默认值。
- 独立顶层 Codex session 之间没有内置 P2P 消息（OpenAI codex Discussion #69040）；能跨 chat 通信的是 Codex 管理的 subagent / parent-child threads，或者外部 MCP、共享文件、`codex app-server` 编排。

## 工具侧与硬件边界

- Roblox Studio 的内置 MCP server 允许 AI 客户端读写脚本、运行 Luau、启停 playtest、读输出、截图/录视频、模拟键鼠、生成 mesh/materials/animations/avatars，并运行 playtest sub-agent；这是 agent 能“操作游戏”的主要接口。
- Blender 与多个 Roblox Studio 实例在本机运行，会消耗 CPU/GPU/内存；xQc 直播中因 Blender render 与多个 Studio 实例导致 PC 崩溃，之后要求 agent 最多保留四个 Studio 实例（The AI Spotlight）。
- ElevenLabs MCP 由 agent 在 Codex 中安装并打开登录窗口；用于旁白、音效和配乐（ElevenLabs 博客）。
- Magnific 与 Astra 各自生成五个 crate 模型，去掉标签后让 xQc 盲评；他喜欢的都是 Astra 的，随后 Magnific 被放 bench、Astra 被 promoted。

## Project Hivemind 与粉丝复刻

- 12 月 11 日 xQc 展示 `Project Hivemind`：用 $100,000 credits 让多个 agent 同时做多款游戏；xQc Daily 的原话是 `The swarm will not rest!`。
- 12 月 12 日到 12 月 13 日的直播里，xQc 画过组织图：Owner X → Coordinator LAG → Overlords A–E → Departments G/F/A → Studios F/A/V，旁边是 EYES 审计者及其 P（Power）/ M（Money）。这些名字和层级来自粉丝复刻项目 `nicolavalenti/xqc-hivemind-project` 的 README。
- 该复刻项目是一个 Claude Code harness：用嵌套 subagent 实现三层树（默认最多三层），用 `scripts/gate.py` 在派发前拦截不在图上的边，用 `scripts/ledger.py` 从每个 agent 的 transcript 计价并记账；README 明说是 unofficial fan build，与 xQc 无关。
- 嵌套 subagent 属于同一个 session 内的委派，不是跨进程消息。公开直播记录没有显示 xQc 实际运行了这套完整 35 个 agent 的 Hivemind 系统；它和 xQc 在直播里的 main chat + 其他 chats 是两套东西。

## Poteto 的 rageprompt 与 /reframe

- 12 月 11 日 Poteto 称 xQc 为 `generational prompter`；12 月 12 日发 rageprompt 帖并说 `we should rename prompts to “op spells”`。
- 12 月 14 日 Poteto 说 `/reframe and /sharpen are good for improving your prompts`，并贴出 pstack skills 链接；Grok 的转发说明她分享的是 `/reframe`（和 `/sharpen`）。
- `/reframe` 的机制已收录在 [pstack 近期新增能力（0.15.43–0.15.51）](pstack-0-15-51-additions-and-prompt-prep-trio.md)：从用户文件和描述出发，给 8 到 12 个排序术语，找 2 到 3 个邻近领域的类比与失效点，指出遗漏，再用新词重写描述。

## 证据边界

- 直播转录由机器生成，可能误听人名、数字、模型名，或混淆 xQc、chat/TTS 和 agent 语音；转录中的原话只能证明他说过这句话，不能单独证明 agent 实际执行了某个工具调用。
- 费用与额度数字来自屏幕读数或粉丝报道：Stream Centric 记录 Claude usage meter 显示 `$8,215.37` extra spend 对 `$10,000` limit；Virtual Uncle 明说费用数字未获 xQc 确认。
- xQc 自己操作的是桌面 app（Claude Desktop Code tab 与 ChatGPT/Codex app 语音），不是终端 TUI；但 Codex 一侧有后台 CLI worker（The AI Spotlight）。
- 语音助手具体 app 身份未确认（Virtual Uncle 的整理称 nobody has confirmed）；xqc.academy 是 fan-made 站点，lesson text 按 xQc 口吻重写；没有官方 xQc GitHub。

## See Also

- [跨 Harness 编排：workflowz 与 orchestrate 的对应物](cross-harness-orchestration.md) — subagent / cross-session / agent teams / Codex thread 边界对照
- [pstack 近期新增能力（0.15.43–0.15.51）：Antigravity 适配、/no-prose、/reframe 与开工前三件套](pstack-0-15-51-additions-and-prompt-prep-trio.md) — `/reframe` 与 `/sharpen` 的完整机制
