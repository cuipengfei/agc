# OMP 19.8.7–19.8.9 版本综述：Claude 5.6、Grok Voice 3.0、Model Instructions 与多路修复

> Sources: `can1357/oh-my-pi` GitHub Releases (`v19.8.7`、`v19.8.8`、`v19.8.9`) via `info-tracker`, 2026-12-22
> Raw: [OMP v19.8.7–v19.8.9 发布变更摘录](../../raw/omp/2026-12-22-omp-release-19-8-7-to-19-8-9.md)
> Updated: 2026-12-22

## Overview

`can1357/oh-my-pi` 在 `2026-12-21` 至 `2026-12-22` 连续发布 `v19.8.7`、`v19.8.8`、`v19.8.9`，主要涵盖五条主线：全面接入 **Claude Opus 5.6 与 Sonnet 5.6** 并修复其思考/压缩/schema 边界；扩充 **Stencil 语音与生图**（`Grok Voice 3.0`、Grok Imagine Image 2.0、Gemini Decision 2）及 **Sarvam / Neuralwatt** 两家新 provider；新增按模型匹配的 `model-instructions/`、`thinkingTitles`、`task.capEffortAtParent` 与 `app.btw.fold`；解决 OpenAI Responses 长对话 `audio_too_large` 的 `decoded-audio-byte-budget` 驱逐机制；以及三项面向无模型 Agent、协作访客隔离与 `mcp__` 前缀保留的破坏性变更。

## 破坏性变更（`v19.8.7`）

- **无模型 Agent 生命周期**：`Agent` 允许在未配置模型状态下启动，`Agent.setModel(undefined)` 可清空当前模型；读取 `AgentState.model` 须处理 `undefined`，或改用 `Agent.requireModel()`（未配置模型时抛出 `No model configured`）（`#23675`）。
- **Collab Guest 执行权收紧**：Guest 不再独立运行 turn；host transcript 中的定时 prompt、`/btw` 以及 continue/retry 动作全部改在 host 侧执行，避免 guest 凭据接触 host 模型端点。
- **保留 `mcp__` 工具名前缀**：`set_host_tools` 拒绝以 `mcp__` 开头的宿主工具名（`#23058`）。

## 模型、Provider 与路由变更

- **Claude Opus 5.6 与 Sonnet 5.6 接入与适配**：
  - `v19.8.7` 开放 Anthropic API key、Anthropic OAuth 与 Stencil Cloud 通道；`v19.8.9` 补齐 OpenCode Console（Opus 5.6）与 Command Code（Opus/Sonnet 5.6，默认 Sonnet 5.6），并将 Anthropic、Cursor、Kilo、Vercel AI Gateway、OpenCode Console、LiteLLM 与 Bifrost 默认模型切至 Opus 5.6（`slow` 角色优先尝试 Opus 5.6，再回退 Opus 5.5）。
  - 专项修复（`v19.8.8`–`v19.8.9`）：标记两款模型不可关闭 thinking（TUI 移除 `Off` 选项，选时自动应用最低 effort）；Anthropic 服务端 compaction 在 `xhigh`/`max` 下预留更大输出空间；`schema_enforcement_failed` 视为失败并重试；strict tools 放宽可选与 union 参数限制，schema 校验失败的 turn 最多丢弃重试 3 次；允许被拒请求重试使用 Anthropic fallback credit（Sonnet 5.6 回退 Sonnet 5）；修复长思考超时、Cursor `$0` 标价错误与 Kilo 图片输入支持。
- **Stencil Cloud 扩充（`v19.8.9`）**：
  - `/live` 实时语音支持 `xai/grok-voice-3.0`（通话中按 `m` 或点击 Tern 模型名与 GPT-Live 互切，通话使用本机麦克风与扬声器；`pi-natives` 新增带回声消除、降噪与自动增益的 `LiveSocketAudio`）。
  - 仅 Stencil 登录即可使用 `generate_image`，无其他生图 provider 时兜底走 `xai/grok-imagine-image-2.0` 与 `xai/grok-imagine-image`（最多 5 张参考图）。
  - Stencil Cloud 新增 `Gemini Decision 2` judge 模型，单次请求上限 1,000 题。
- **新 Provider**：
  - **Sarvam Token Factory**（`v19.8.7`，`#22986`）：含 Sarvam 105B 与 7 个 serverless 开源对话模型，支持 `/login sarvam` 或 `SARVAM_API_KEY`。
  - **Neuralwatt**（`v19.8.9`，`#23831`）：支持 `/login neuralwatt` 或 `NEURALWATT_API_KEY`，`/usage` 与 `omp usage` 展示每日免费能量及 14 天历史、订阅能量、API credits 与本月按量费用。
- **其他 Provider 与路由修复**：
  - OpenAI 兼容 Chat Completions、Responses 与 Azure 在 `Retry-After` 超过 `retry.maxDelayMs` 时立刻返回 HTTP 429 交由 fallback 接管（`#23550`）；环形 `retry.fallbackChains` 报错终止防死循环（`#23537`）。
  - SubQ 加密推理轨迹在 auth gateway 流式/非流式均以不透明 `thinking_blocks` 保留，自定义 `models.yml` 支持 `encryptedReasoningTrace`（`#23704`）。
  - Antigravity CLI 工具结果压缩后就地续聊（`#23782`）并加速长会话 checkpoint 哈希检查（`#23008`）；移除 OpenCode Zen / Go 对话列表中的非对话模型（`#23523`）；Go 长限额期间保留免费模型在 `retry.fallbackChains`（`#23359`）；Claude prompt-cache keepalive 在关停、切换、abort、流失败或停滞 1 小时后停止（`#23608`）；移除 Claude OAuth 账号时不再污染健康账号配额与 Fast 状态（`#23578`）。

## 音频预算、交互体验与工程加固

- **Decoded Audio 预算与驱逐（`v19.8.9`，`#23115`、`#23848`）**：OpenAI Responses 模型声明 `60 MiB`（`48,000 bytes/sec`）的 `decoded-audio-byte-budget` 上限，解决 GPT-6.3 Astra 长会话累积超 `64 MiB` 报 `audio_too_large` 的故障，自动移除最早录音并附来源笔记；带音频的 steering 消息推迟到下一次请求计入预算。
- **新增定制与交互面**：
  - `~/.omp/agent/model-instructions/` 与 `.omp/model-instructions/` 支持按 frontmatter glob 为特定模型注入命名系统提示段落（`#23546`）。
  - 新增 `thinkingTitles`（Claude 4+ 实时短工作标题）、`task.capEffortAtParent`（默认开启，可关闭）、`modelRoleStorage: session`、`tools.agentCursorStyle` 与 `Alt+S`（`app.btw.fold`）。
  - 并发 `omp` 会话默认共享 stdio MCP 进程；Spotlight 遇 HTTP 402 停用后在订阅 1 分钟内自动恢复；`/switch` 与 `/models` 流式刷新并在 5 分钟过期后重拉；RPC 补齐 `dictation_levels`（每秒最多 10 次）、`todo_updated`、`/loop`（无 reset 模式）与 `/goal` / `/guided-goal`。
- **关键修复**：修复 Bun 1.5 下 legacy Pi 兼容层或 `@oh-my-pi/pi-natives` 扩展启动失败（`#23748`）；修复 MCP schema `pattern` 含 `\p{L}` Unicode 转义被拒（`#23838`、`#23845`）；Spotlight 不再改写程序化 `read`/`bash`/`eval` 输出（`#23491`）；Eval `agent()` 句柄与后台 shell `local://` 输出在作业退出列表后仍可读（`#23788`、`#23781`）；`write` 汇报 format-on-write 落盘变化（`#23776`）；SQLite `?q=`/`?where=` 保留字面 `+`（`#23774`）；禁用项目 MCP 时不泄露项目 Exa key（`#23768`）；`grep` 不重拆 `;` 路径表（`#23568`）；`lsp diagnostics *` 无 `tsc` 时直接跳过（`#23729`）。

## See Also

- [OMP 19.8.9 配置与交互面变化（相对 19.8.6）](../omp-config/release-config-changes-19-8-9.md)
- [OMP 19.8.3–19.8.6 版本综述](release-19-8-3-to-19-8-6.md)
