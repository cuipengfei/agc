# Coding Agent 语音输入生态、主流入口模型与 Windows 听写选型

> Sources: Menlo Ventures, Unknown; TechCrunch, 2025-11-20; Fortune, 2026-12-16; Claude Code Docs, Unknown; Superwhisper Docs, Unknown; OpenAI Codex Source & Issues, Unknown; OpenAI, 2026-12-18; Google, Unknown; Antigravity Docs, Unknown; AI Hero, 2026-01; Unhandled Exception Podcast, 2026-07-31; Wispr Flow Pricing & Docs, 2026-12-15; Artificial Analysis / Speko, 2026-10 至 2026-12; 本机实测与日志, 2026-12-19
> Raw: [Coding Agent 语音输入市场、主流入口模型与 Wispr Flow / Win+H 对比摘录](../../raw/ai-coding-agents/2026-12-19-coding-agent-voice-dictation-and-models.md); [falcon-caas 第三方生态、中英文环回实测与 MAI 语音模型榜单摘录](../../raw/copilot-gateway/2026-12-19-mai-voice-third-party-and-benchmarks.md)
> Updated: 2026-12-19

## Overview

给 coding agent 用的语音输入已分成三层：agent 自带听写与通话、全局通用 AI 听写软件、终端专用工具。它们的核心增量不是「能转写」，而是把口语整理成可直接给 agent 的指令，并能读取项目上下文、自定义词典与参与 agent 审批和播报。开源本地方案与付费云端工具（Wispr Flow、Superwhisper）各自解决不同问题；在 Windows 写代码的实际选择上，纯英文长 prompt 与中英混说代码指令会导向不同的工具。

## 一、市场为什么变大（厂商与投资方口径）

- Menlo Ventures 称人说话比打字快 4 到 5 倍；模型能力上来后瓶颈移到输入界面。免费听写存在十年却少人用，原因是听写后仍需大量编辑；AI 听写的价值在于把「听到的」变成「想说的」。
- Superwhisper 以说话速度约为打字 3 倍作卖点，并把 2025 年 2 月 Andrej Karpathy 用 Superwhisper 对 Cursor 口述需求视为这股趋势的标志场景。
- 厂商/投资方口径数字（未经独立审计）：Wispr Flow 2025-11-20 披露使用三个月后平均用户超过一半字符通过该应用输入、覆盖 270 家 Fortune 500 公司、月增长 40%、12 个月留存 70%；2026 年 8 月完成 2.8 亿美元 B 轮、估值 20 亿美元；Fortune（2026-12-16）援引 Menlo 2026 年 7 月调研：19% AI 用户以语音为主要交互方式，另有 27% 混合使用。

## 二、三层工具格局

| 类别 | 代表工具 | 工作方式 |
|---|---|---|
| agent 自带语音 | Claude Code `/voice` 与语音通话、Codex CLI `/voice`（F8）、ChatGPT 应用 Dictate 与 Voice、Antigravity 听写与 voice mode、OMP 原生听写与 `/live` | 在 agent 输入框按住或点按说话，或直接语音对话 |
| 通用 AI 听写软件 | Wispr Flow、Superwhisper、Handy、Willow、Typeless、Aqua、Invoke、Spokenly、VoiceInk | 全局快捷键，把整理后的文字注入任意应用（含终端与 IDE） |
| 终端与 agent 专用工具 | `xiaohuaxi/agent-voice-input`、Open Whisperer、Superwhisper coding-agent 插件 | 读取仓库/会话上下文，或参与 agent 问答、审批与摘要播报 |

- **Claude Code `/voice`**：支持按住空格说话或点按开关、自动提交、20 种语言；识别时注入当前项目名和 git 分支名，针对 `regex`、`OAuth`、`JSON`、`localhost` 调优，转写不计入用量额度；60 秒无识别词或满 10 分钟停止。音频发往 Anthropic 服务器，需 Claude.ai 账号登录，不支持 API key 或第三方云平台，SSH 与云会话不可用，WSL 需 WSLg。2026-12-15 起桌面端与网页端新增语音通话。
- **`xiaohuaxi/agent-voice-input`**：开源两级流程（ASR + 上下文 LLM 改写），把当前会话、`git status` 与工作区文件名送入改写；带静音裁剪、热词表、最长 10 分钟录音；支持 WSL 2、tmux 和远程 SSH，粘贴回输入区供检查、不自动回车。
- **Open Whisperer**：macOS 上为 Codex CLI、Claude Code、Antigravity、Pi 提供本机 Whisper 听写，并用 MCP `speak` 工具朗读 agent 回复摘要。
- **Superwhisper**：可选本地或云模型；Super Mode 读屏幕按代码语境整理；coding-agent 插件目前仅限 macOS（支持 Claude Code、OpenCode、Codex、Cursor、Pi、Grok、DeepSeek），支持语音回答 agent 提问、语音批准/拒绝工具调用及完成通知。
- **Handy**：MIT 开源免费离线听写，支持 macOS/Windows/Linux，可选 Whisper 或 Parakeet 模型。

## 三、五大 Agent 语音入口的模型与 API

| 入口 | 模型 | API 与通道 |
|---|---|---|
| Codex CLI `/voice`（F8） | GPT-Live 系列；开源源码 v3（FramelessBidi）默认 `gpt-live-1.1-codex`，旧版 v1/v2 默认 `gpt-realtime-1.5`；OpenAI 2026-12-18 公告称 `GPT-Live-1.2` 也支持 Codex 语音 | ChatGPT 登录走 WebRTC（TUI 持有连接）；语音模型负责对话，编码与工具调用委派当前会话 Codex 模型；WebSocket 通道要求 API key 认证 |
| ChatGPT 应用 Dictate（含 Codex Desktop 听写） | 具体型号未公开；公开 API 等价模型为 `gpt-transcribe`（旧款 `gpt-4o-transcribe`） | `POST https://chatgpt.com/backend-api/transcribe`（multipart 上传），需 ChatGPT 登录；API key 调用返回 401（issue #20668） |
| ChatGPT 应用 Voice | GPT-Live；2026-12-18 起 Plus/Pro/Business/Enterprise 默认 `GPT-Live-1.2`，Free/Go 默认 `GPT-Live-1.2 Quip` | 消费端走内部语音服务；公开等价为 OpenAI Live API：`POST /v1/live/sessions`（WebRTC/SIP）或 `wss://api.openai.com/v1/live/sessions`（WebSocket），模型 `gpt-live-1.2` / `gpt-live-1.1` |
| Antigravity 听写（`/voice dictate`、F5、Ctrl+M） | `Gemini 3.5 Transcribe`（发布公告写明 Antigravity 上结合屏幕上下文与聊天历史） | 公开接口为 `gemini-3.5-transcribe-live`（Gemini Live API 流式）与 `gemini-3.5-transcribe`（Interactions API）；SSH 下通过 `agy mic-serve` 转发麦克风；内部调用细节未公开 |
| Antigravity voice mode（`/voice live`、F6） | `Gemini Live`（文档写 `enabled by Gemini Live`，未公开具体 checkpoint） | 音频流直发 Google 服务器，跳过文字转写；公开等价为 Gemini Live API（`BidiGenerateContent` 或 Live Interactions WebRTC/WebSocket） |

- **听写与语音对话是两套东西**：Dictate 只用 ASR 转文字，模型不参与理解任务；Voice、Voice mode 和 Codex `/voice` 用全双工语音模型直接对话，再通过 delegation 或 handoff 把任务交给 agent 模型。
- **GitHub Copilot 模型目录不含任何上述语音模型**：Copilot 的官方模型目录与本机 `copilot-api` 网关目录均为文本、代码、图像、embedding 与决策模型。Copilot 自己的语音入口另走一条通道，详见 [VS Code 托管语音的 MAI 端点与 Copilot 边界](../copilot-gateway/vscode-mai-voice-endpoints-and-copilot-boundaries.md)。

## 四、语音模型横向参照（Artificial Analysis / Speko，2026-10 至 2026-12）

`WER` 为词错率（越低越准）；商用 Foundry 模型分数仅作同族参照，不等于 VS Code 端点实测。

### 语音输入（ASR）

| 模型 | AA 非流式 WER / 速度 / 价格（每千分钟） | Speko 批处理 WER | 备注 |
|---|---|---|---|
| Microsoft `MAI-Transcribe-2.5` | 1.88%（第 3）/ 287.8x / $1.67 | 2.21% | 65 种语言，称支持混说与 10,000 热词 |
| Microsoft `MAI-Transcribe-2 / 2-Streaming` | 1.97% / 348.2x / $1.67 | 2.3% | 流式版 2026-10-01 AA 流式榜第 1，WER 2.5%，语末到终态 0.13s，$0.54/小时 |
| ElevenLabs Scribe v3 / v3 Live | 1.87%（第 2）/ 95.2x / $3.33 | 2.26% | 英语口语流式最佳 10.41%；上代 Scribe v2 Realtime 中英混说报错率高达 75% |
| Google Gemini Transcribe 1 / 3.5 Transcribe | 2.14% / 2.54%；148.3x（$3.20）/ 115.6x（$5.00） | 2.73% | 3.5 Transcribe Live 流式 13.1%，Finalize 1.28s |
| OpenAI GPT Transcribe / GPT-4o Transcribe | 3.25%；53.7x / $4.50 | 2.5% / 2.3% | GPT Live Transcribe 4.72% / 1.72s，$0.017/分钟 |
| NVIDIA Nemotron 3.5 Transcribe | 3.36% / 123.0x / $2.00 | 3.89% | VS Code 桌面听写本地默认同源 |
| Whisper Large v3 / v3 Turbo | 3.93%–6.29% / 4.48% | — | Groq 230x–347x，$0.67–$1.85 |
| NVIDIA Parakeet TDT 0.6B V3 | 4.48% / 571.4x / $1.50 | — | CPU 极快，Handy 常用离线模型 |
| Deepgram Nova-3 | 5.10% / 653.8x / $4.30 | 11.96% | 极快（Finalize 189ms），准度中下游 |

### 语音输出（TTS）与实时对话（S2S）

- AA Provider Voice Arena 前排：`Qwen-Audio-3.1-TTS-Plus` Elo 1360（$19.31）、`Eleven v4 Turbo` 1345（$40）、`Fish Audio S3 Pro` 1342（$15）、`Eleven v4` 1342（$80）、`StepAudio 3 TTS` 1310（$14）、`Cartesia Sonic 3.6` 1296（$49）、`Gemini 3.8 Flash TTS` 1287（$16.49）。
- Speko TTS 延迟与 Robustness：`Fish Audio S3 Pro` 112ms / 1.00；`ElevenLabs v4 Turbo` 203ms / 0.90；`Cartesia Sonic 3.6` 130ms / 0.21；`Gemini 3.8 Flash-Lite TTS` 481ms / 0.73；`OpenAI gpt-4o-mini-tts` 518ms / 0.44。
- 微软 `MAI-Voice-2.1`（23 种语言含中文，$22/百万字符）与 `Flash`（$15/百万字符，自报 45ms 推理延迟、约 150ms 端到端）尚未入独立榜；唯一入榜的微软模型为上一代 `MAI-Voice-1`（Elo 1028，第 91 名）。AA 榜上的 `Falcon 2` / `Falcon 2.1`（Elo 1157 / 1150）属 Murf AI，与微软 MAI 无关。
- 微软 `MAI-Realtime-1`（2026-11-17 发布，限定预览）自报 Big Bench Audio 98.9%、P50 首音频 880ms、音频 $0.01/分钟，未入 AA S2S 或 Speko S2S 榜。
- S2S 独立参照：Google `Gemini Live` AA 综合 87–91（Elo 1106），首音频 0.41–0.58s；OpenAI `GPT-Live` Speko S2S 0.91 / 0.90（确认前误操作 0%），`GPT-Live-1.2` AA 综合 88、任务成功率 91.3%、首音频 1.40s；Meta `Muse Realtime Voice` / `Grok Voice 3.0` AA 87 / 86。

## 五、Matt Pocock 的选型、Wispr Flow 与 Windows 听写

### Matt Pocock 与 Wispr Flow 定价

- Matt Pocock 公开表示在 Windows 与手机端主力用 **Wispr Flow**，Mac 上推荐 **Superwhisper**（AI Hero 2026-01；The Unhandled Exception Podcast 第 88 期 2026-07-31）。同节目提到的 **Handy** 为主持人 Dan 试用；截至 2026-12 未见 Matt 宣布更换。
- Wispr Flow（2026-12-15 官方套餐说明）：纯订阅制、无买断，Windows/Mac/Linux/手机共用订阅。
  - Free：`$0`，无需绑卡；100+ 语言、个人词典、会议笔记保留 30 天；每周字数限额（第三方桌面观测约 2,000 词/周），用满暂停至下周重置。
  - Pro：月付 `$15/月`，年付 `$144/年`（折合 `$12/月`，不含税）；新账号默认 14 天试用、邀请链接 30 天；含 Command Mode、MCP 连接与跨端同步。
  - 学生 `.edu` 送 3 个月 Pro 后 `$6/月`（5 折）；教师 6 折；团队 Growth 版 `$23–$33/人/月`（年付 `$18–$26/月`）；地区定价覆盖 24 种本地货币；桌面刷卡 Pro 取消需联系客服。

### Wispr Flow 相对 Windows 11 `Win+H` 的独有优势与代价

- 共同点：均需联网走云端，可在 Windows 绝大多数输入框直接输入；Copilot+ PC 的 `Win+H` Fluid Dictation 在英语下也能本地清口头禅和改语法。
- **Wispr Flow 多出来的 5 项**：
  1. 自动删口头禅、识别中途改口并保留最终意图、自动排编号列表、按应用切换语气（风格切换仅英文桌面端）。
  2. 个人词典（记住手动修正词）、语音短语 snippets、读取屏幕上下文。
  3. 代码感知：识别编辑器变量/函数名，保留 `camelCase`、`snake_case` 与命令行格式；在 Cursor / Windsurf 聊天框念文件名转 `@文件`（标准 VS Code 与 Insiders 不支持）。
  4. Command Mode（Pro）：Windows 下按住 `Ctrl + Win + Alt` 对选中文本语音下指令原地改写。
  5. 自定义按住说话、不因短停顿断麦、保留历史并支持 `Shift+Alt+Z` 重贴上一段（WSL/远程 SSH 依赖此键）、轻声耳语、跨端同步。
- **代价与局限**：高频用需 `$12–$15/月`；上下文依赖读屏幕（关 Context Awareness 后准确度下降，Windows 下 Google Docs 读不到文本框上下文）；Windows 稳定度与后台占用逊于 Mac 版；对纯英文最成熟，官方建议手动指定语言，单次听写内中英混说仍是短板。

### 选型结论（Windows + WSL2 写代码）

- **纯英文长 prompt、每天高频口述、愿意付费**：Wispr Flow 省下的主要是后期改错和排版时间；Matt Pocock 的纯英文工作流套 Wispr Flow 成立。
- **中英混说代码听写、要免费**：Wispr Flow 单次混说受限且需付费，反而是实测中英混说全对且不扣 Copilot 额度的 `falcon-caas` `/realtime/transcription`（终态延迟 1.1–1.4 秒，需接受驼峰词不分词与接口无热词的短板）或零云依赖的本地离线方案更对口。
- **完全离线**：Handy 或 OMP 本地听写；中文须换 `local/whisper-large-v3-turbo` 或改用 Windows 11 Voice Access（普通 `Win+H` 默认 Azure 在线识别，无自定义词典入口）。
- **`Win+H`**：留给随手短句与 Slack 消息；写代码术语和长 prompt 时短板明显。

## 证据边界与未确认项

- 市场增长数字多来自厂商或投资方口径，未经独立审计；Wispr Flow Windows 版稳定度与资源占用来自多方评测反馈，未在本机实测。
- 本会话只做了公开资料核查与对 `falcon-caas` 的合成语音环回探测，没有安装或实测 Wispr Flow、Superwhisper、Handy 或 `Win+H`。
- 服务端模型版本随时更新，源码里的默认值与线上实际生效版本可能不同。

## See Also

- [浏览器终端链路的剪贴板路径](../terminal-multiplexers/browser-terminal-clipboard-paths.md) — Wispr Flow 听写完成但文字没进入 WSL 浏览器终端时，先查 sip Worker engine 如何转发按键。
- [VS Code 托管语音的 MAI 端点与 Copilot 边界](../copilot-gateway/vscode-mai-voice-endpoints-and-copilot-boundaries.md) — `falcon-caas` 双端点协议、鉴权计费实测与中英文环回表现
- [OMP 原生语音架构、模型评测与 Windows Voice Access 对照](../omp/native-voice-and-windows-comparison.md) — OMP 本地/云端 STT 清单与离线 Windows Voice Access 对照
- [OMP 语音输出与本地中文 TTS](../omp/voice-output-local-chinese-tts.md) — 本地中文播报路径
