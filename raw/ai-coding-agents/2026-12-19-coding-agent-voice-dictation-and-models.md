# Coding Agent 语音输入市场、主流入口模型与 Wispr Flow / Win+H 对比摘录

> Source: https://menlovc.com/perspective/the-keyboard-is-dying-on-schedule-the-text-box-is-next/
> Source: https://techcrunch.com/2025/11/20/as-its-voice-dectation-app-takes-off-wispr-secures-25m-from-notable-capital/
> Source: https://fortune.com/2026/12/16/openai-skydive-voice-computing-earbuds-headphone/
> Source: https://code.claude.com/docs/en/voice-dictation
> Source: https://superwhisper.com/docs/get-started/coding-agents
> Source: https://superwhisper.com/voice-coding
> Source: https://github.com/xiaohuaxi/agent-voice-input
> Source: https://openwhisperer.com/dictation-for-codex-cli
> Source: https://github.com/openai/codex/blob/main/codex-rs/core/src/realtime_conversation.rs
> Source: https://github.com/openai/codex/blob/main/codex-rs/tui/src/app_server_session/realtime.rs
> Source: https://github.com/openai/codex/blob/main/codex-rs/backend-client/src/client.rs
> Source: https://github.com/openai/codex/issues/20668
> Source: https://github.com/openai/codex/issues/40140
> Source: https://learn.chatgpt.com/docs/features/voice
> Source: https://help.openai.com/en/articles/12168547-voice-dictation-faq
> Source: https://openai.com/index/introducing-gpt-live-1-2/
> Source: https://developers.openai.com/api/reference/resources/live/index.md
> Source: https://antigravity.google/docs/voice-mode/
> Source: https://antigravity.google/docs/cli/commands/voice/
> Source: https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5-transcribe/
> Source: https://www.aihero.dev/plan-mode-introduction
> Source: https://unhandledexceptionpodcast.com/posts/0088-mattpocock/
> Source: https://wisprflow.ai/pricing
> Source: https://docs.wisprflow.ai/articles/9559327591-flow-plans-and-what-s-included
> Source: https://docs.wisprflow.ai/articles/6434410694-use-flow-with-cursor-vs-code-and-other-ides
> Collected: 2026-12-19
> Published: 2025-11-20 (TechCrunch); 2026-01 (AI Hero); 2026-07-31 (Unhandled Exception Podcast Ep. 88); 2026-12-15 (Wispr Flow plans); 2026-12-16 (Fortune); 2026-12-18 (GPT-Live-1.2); 其他页面日期 Unknown

## 一、市场动因与厂商/投资方口径

- Menlo Ventures（`the-keyboard-is-dying-on-schedule-the-text-box-is-next`）：称人说话比打字快 4 到 5 倍；模型能力提升后瓶颈移向输入界面；免费听写存在十年却少有人用，因为听写后需要大量编辑，AI 听写的核心变化是把「听到的」整理为「想说的」。
- Superwhisper（`voice-coding`）：以说话速度约为打字 3 倍作为卖点，并把 2025 年 2 月 Andrej Karpathy 提出「vibe coding」时用 Superwhisper 对 Cursor 口述需求作为标志场景。
- TechCrunch（2025-11-20）与 Menlo 披露（均为厂商/投资方口径，未经独立审计）：
  - Wispr Flow 2025 年 11 月披露：使用三个月后平均用户超过一半字符通过该应用输入，覆盖 270 家 Fortune 500 公司，月增长 40%，12 个月留存 70%。
  - 2026 年 8 月 Wispr 完成 2.8 亿美元 B 轮融资、估值 20 亿美元；Menlo 称其收入同比增长超过 30 倍、覆盖 162 个国家和 100 多种语言、拥有数万家付费企业。
- Fortune（2026-12-16）援引 Menlo 2026 年 7 月调研：19% 的 AI 用户把语音当作主要交互方式，另有 27% 混合使用语音和打字。

## 二、三层工具形态与代表项目

1. **Agent 自带语音**：Claude Code `/voice` 与语音通话、Codex CLI `/voice`（F8）、ChatGPT 应用 Dictate 与 Voice、Antigravity 听写与 voice mode、OMP 原生听写与 `/live`。
   - Claude Code `/voice`（`code.claude.com/docs/en/voice-dictation`）：支持按住空格说话或点按开关、自动提交、20 种语言，识别时注入当前项目名与 git 分支名，针对 `regex`、`OAuth`、`JSON`、`localhost` 等术语调优，转写不计入用量额度；60 秒无识别词或满 10 分钟停止。音频发往 Anthropic 服务器，需 Claude.ai 账号登录，不支持 API key 或第三方云平台，SSH 与云会话不可用，WSL 需 WSLg。2026 年 12 月 15 日起桌面端与网页端新增语音通话。
   - 本机 `omp/agent/config.yml` 2026-12-19 核查：`modelRoles.dictation: local/fluid-speech-pro`、`stt.enabled: false`、`stt.language: en`、`stt.submitTrigger: never`（默认模型仅支持英文，中文须换 `local/whisper-large-v3-turbo` 或云端模型）。
2. **全局通用 AI 听写软件**：Wispr Flow、Superwhisper、Handy（MIT 开源免费离线，支持 macOS/Windows/Linux，可选 Whisper 或 Parakeet）、Willow、Typeless、Aqua、Invoke、Spokenly、VoiceInk。
   - Superwhisper（`superwhisper.com/docs/get-started/coding-agents`）：可选本地或云模型；Super Mode 读取屏幕内容按代码语境整理；coding-agent 插件目前仅限 macOS，支持 Claude Code、OpenCode、Codex、Cursor、Pi、Grok、DeepSeek，在 agent 提问或完成任务时弹出，支持语音回答、语音批准/拒绝工具调用及完成通知。
3. **终端与 Agent 专用工具**：
   - `xiaohuaxi/agent-voice-input`：开源两级流程（ASR + 上下文 LLM 改写），把当前会话、`git status` 与工作区文件名送入改写，带静音裁剪、热词表、最长 10 分钟录音，支持 WSL 2、tmux 和远程 SSH，粘贴回输入区供检查、不自动回车。
   - Open Whisperer（`openwhisperer.com/dictation-for-codex-cli`）：macOS 上为 Codex CLI、Claude Code、Antigravity、Pi 提供本机 Whisper 听写与 MCP `speak` 工具朗读摘要。

## 三、五大 Agent 语音入口的模型与 API 通道

| 入口 | 模型 | API 与通道 |
|---|---|---|
| Codex CLI `/voice`（F8） | GPT-Live 系列。`openai/codex` `realtime_conversation.rs` 中 v3（FramelessBidi）默认 `gpt-live-1.1-codex`，旧版 v1/v2 默认 `gpt-realtime-1.5`；OpenAI 2026-12-18 公告称 `GPT-Live-1.2` 也为 Codex 语音提供支持 | ChatGPT 登录走 WebRTC（TUI 持有连接，见 `realtime.rs`），语音模型负责对话，编码与工具调用委派当前会话 Codex 模型；WebSocket 通道要求 API key 认证（`realtime conversation requires API key auth`） |
| ChatGPT 应用 Dictate（含 Codex Desktop 听写） | 具体型号未公开；帮助中心称发给自有模型转写，2026 年 6 月发布说明称全量换用新听写模型。公开 API 等价模型为 `gpt-transcribe`（旧款 `gpt-4o-transcribe`） | `POST https://chatgpt.com/backend-api/transcribe`（multipart 上传，见 `client.rs`），需 ChatGPT 登录；API key 调用返回 401（issue #20668） |
| ChatGPT 应用 Voice | GPT-Live；2026-12-18 起 Plus/Pro/Business/Enterprise 默认 `GPT-Live-1.2`，Free/Go 默认 `GPT-Live-1.2 Quip` | 消费端走 ChatGPT 内部语音服务；公开等价为 OpenAI Live API：`POST /v1/live/sessions`（WebRTC/SIP）或 `wss://api.openai.com/v1/live/sessions`（WebSocket），模型 `gpt-live-1.2` / `gpt-live-1.1`，通过 delegation 交给 Responses 或 Codex 模型 |
| Antigravity 听写（`/voice dictate`、F5、Ctrl+M） | `Gemini 3.5 Transcribe`（Google 发布公告明确指出 Antigravity 上会结合屏幕上下文与聊天历史） | 公开接口为 Gemini Live API 流式转写 `gemini-3.5-transcribe-live` 及 Interactions API `gemini-3.5-transcribe`；SSH 下通过 `agy mic-serve` 转发本机麦克风；Antigravity 内部调用细节未公开 |
| Antigravity voice mode（`/voice live`、F6） | `Gemini Live`（文档写 `enabled by Gemini Live` / `runs on the Gemini Live model`，未公开具体 checkpoint） | 音频流直发 Google 服务器，由 Gemini Live 直接语音对话，跳过文字转写。公开等价为 Gemini Live API（WebSocket `BidiGenerateContent` 或 Live Interactions WebRTC/WebSocket，可选 `gemini-live-1`、`gemini-live-duplex-1`、`gemini-4-live` 等） |

## 四、Matt Pocock 公开选型出处

- AI Hero《Plan Mode Introduction》（2026-01，`https://www.aihero.dev/plan-mode-introduction`）：Matt Pocock 写明自己在 Windows 上主力使用 **Wispr Flow**，Mac 上推荐 **Superwhisper**，理由是给 AI 写提示词不要求语法工整，口述想法比打字快，agent 会自行整理。
- The Unhandled Exception Podcast 第 88 期（2026-07-31，`https://unhandledexceptionpodcast.com/posts/0088-mattpocock/`）：节目笔记注明主持人和 Matt 均使用 Wispr Flow（含手机端散步口述）；节目中提到的开源离线工具 **Handy** 为主持人 Dan 试用。截至 2026-12 公开渠道未见 Matt 宣布更换。

## 五、Wispr Flow（Windows）定价与相对 `Win+H` 对比

### 定价与套餐（`wisprflow.ai/pricing` 与 2026-12-15 官方套餐说明）

- 纯订阅制、无买断；Windows、Mac、Linux 和手机端共用同一份订阅。
- **Free（$0，无需绑卡）**：任意应用听写（100+ 语言）、个人词典、会议笔记（保留 30 天），每周有字数限额（客户端显示余量，第三方在桌面端观测常见约 2,000 词/周；临近上限降速提醒，用满暂停至下周重置）。
- **Pro 个人版（无限听写；新账号默认 14 天试用，邀请链接 30 天）**：月付 **$15 / 月**，年付 **$144 / 年**（折合 **$12 / 月**，省 20%），不含税；含多设备同步、无限期会议笔记、Command Mode 与 MCP 连接。
- **折扣与团队版**：`.edu` 学生邮箱送 3 个月 Pro，之后 **$6 / 月**（5 折），教师 6 折；团队 Growth 版 $23–$33/人/月（年付 $18–$26/月）。
- 地区定价覆盖 24 种本地货币；桌面端刷卡订阅的个人 Pro 取消需联系客服，取消后用到当期结束。

### 相对 Windows 11 `Win+H` 的对比要点

- **共同点**：均需联网走云端，可在 Windows 绝大多数输入框直接输入；Copilot+ PC 上 `Win+H` 的 Fluid Dictation 在英语下也能本地清理口头禅和语法。
- **Wispr Flow 相对 `Win+H` 的 5 项独有优势**：
  1. 自动删口头禅、识别中途改口并保留最终意图、自动排编号列表、按应用切换语气风格（风格切换仅支持英文桌面端）。
  2. 个人词典（记住手动修正词）、语音短语（snippets 展开）与屏幕上下文读取。
  3. 代码感知：识别编辑器可见变量名与函数名，保留 `camelCase`、`snake_case` 与命令行格式；在 **Cursor / Windsurf** 聊天框念文件名转为 `@文件` 标签（标准 VS Code 含 Copilot 与 VS Code Insiders 不支持此项 `@` 标签）。
  4. Command Mode（Pro 专属）：Windows 下按住 `Ctrl + Win + Alt` 对选中文本语音下指令原地改写；`Win+H` 仅支持删除上一句、撤销等基础命令。
  5. 自定义按住说话（push-to-talk）、不因短停顿自动断麦、保留历史并支持 `Shift+Alt+Z` 重贴上一段（WSL/远程 SSH 下需靠此快捷键粘贴）、轻声耳语与跨端同步。
- **Windows 端代价与局限**：高频用需付费（$12–$15/月）；上下文依赖读屏幕，关闭 Context Awareness 后准确度下降，Windows 下 Google Docs 读不到文本框上下文；多篇评测反馈 Windows 版稳定度与后台资源占用逊于 Mac 版；对纯英文最成熟，官方建议手动指定语言，单次听写内中英混说仍是短板。
