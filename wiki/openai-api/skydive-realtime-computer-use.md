# Skydive：实时计算机使用的模型、WebRTC 链路与 Copilot 边界

> Sources: OpenAI, 2026-12-14; OpenAI Deployment Safety, 2026-10-26; TechCrunch, 2026-12-14; jarvis-arc, Unknown; freefall, Unknown; Approximate Labs, Unknown; GitHub, 2026-12-15; Microsoft VS Code, 2026-10-15; Microsoft VS Code 源码与 falcon-caas 实测, 2026-12-19
> Raw: [OpenAI Skydive 发布页、系统卡与媒体引述](../../raw/openai-api/2026-12-19-skydive-official-launch-and-system-card.md); [Skydive WebRTC 逆向与第三方分析摘录](../../raw/openai-api/2026-12-19-skydive-webrtc-reverse-engineering.md); [GitHub Copilot computer use 与 VS Code Voice Mode 摘录](../../raw/ai-coding-agents/2026-12-19-copilot-computer-use-and-voice-mode.md); [Skydive WebRTC 载荷、事件与无回传音频观测](../../raw/openai-api/2026-12-19-skydive-webrtc-payload-and-events.md); [GitHub Copilot 语音模型目录、VS Code MAI 源码链路与 falcon-caas 实测摘录](../../raw/copilot-gateway/2026-12-19-vscode-mai-voice-source-and-live-probe.md)
> Updated: 2026-12-22

## Overview

Skydive 是 OpenAI 于 2026-12-14 推出的桌面 computer use 功能，官方称其速度超过 ChatGPT 既有 computer use 的 10 倍。它仍由 GPT-6.1 Terra 驱动，提速来自把回合制的「截图—请求—动作」循环换成持续直播桌面视频和音频、送入常驻运行的模型，并重做连接软件与安全体系。官方发布页没有点名传输协议；客户端逆向与实测显示它走 WebRTC 信令、媒体轨道和 SCTP 数据通道，而不是 Responses API 的 SSE/WebSocket。GitHub Copilot 虽然提供同系列 GPT 模型，但它的 computer use 是另一套实现。

## 模型与速度档位

- 系统卡写明 Skydive「powered by GPT-6.1 Terra」；官方博客把对比基准写作「同一模型」（GPT-6.1 Terra 在既有 computer use 中的 Fast 档）。
- Pro 500 专属的 Fastest 是模型速度档位，不是另一个模型。按官方套餐估算，Pro 100 为 5 hours/week，Pro 200 为 10 hours/week，Pro 500 Default 为 25 hours/week，Fastest 为 2.7 hours/week，Business Premium 为 5 hours/week。
- 逆向结果显示协议里只有 `session.model` 一个模型字段，没有速度档位的线上字段；显式传 Codex/Terra 模型名返回 `model_not_found`；测试账号上的 Statsig `skydive-models` 为空对象。这说明模型与速度档位由服务端决定，客户端不直接选模型。

## 速度来源

**官方口径**

- 旧的 computer use 循环是请求截图、发回模型、执行动作、再请求截图；Skydive 改为持续发送整个桌面的直播视频，动作执行期间画面也不停；说话时音频以 token 流直接进入模型。
- 官方称重做了整条 computer use 实现，优化推理侧把实时音频和图像尽快送入模型，并重做连接模型与电脑的软件。
- 安全体系改为同步检查：能实时拦截即将说的话或即将执行的动作；TechCrunch 报道其包含检查内部激活的探针，以及第二道低延迟推理复核。
- 反应时间口径：Default 档比既有 computer use 快 17 倍，Fastest 档快 26 倍（对比 GPT-6.1 Terra 的 Fast 档）；TechCrunch 引述 Fastest 模式每分钟可点击 300 次。OSWorld 2.1 上约 2 分钟完成一个任务，对比之前的 11 分钟，准确率相近。

**逆向与第三方观测**

- 逆向项目测得的平均值：移动目标「看到即点击」延迟从 4,656 ms 降到 276 ms（17 倍）与 178 ms（26 倍）；OSWorld 约 11 分钟降到约 2 分钟。
- OpenSkydive 的第三方测试称 Skydive 不再主动请求截图，帧进入常驻模型，命令在到达后 31 ms 执行；用公开 API 加同一模型自建流式循环，把打字指令延迟从 2.9–3.5 s 降到 0.56–0.62 s，但直接喂给常驻模型仍省掉每轮约 200 ms 的请求开销。
- 26 倍里同时包含 Fastest 档位的模型加速与架构变化，二者贡献无法从公开材料分开。

## 传输层与协议证据

**官方表述**：只说持续发送桌面的直播视频、语音 token 直入模型、重做客户端连接软件，没有给出协议名。

**客户端逆向（macOS 构建 `26.1213.1002518`）**：

| 项目 | 观测结果 |
|---|---|
| 会话建立 | `POST https://chatgpt.com/realtime/sd` 发送 SDP offer，`HTTP/2 201` 返回 session 与 SDP answer；`transport.type = "sdp"` 返回 400，错误为 `Only the webrtc transport is supported.` |
| 传输类型 | `transport.type = "webrtc"`，`dcid = 0`；打包的第三方框架为 `LiveKitWebRTC.framework` |
| 媒体 | 视频为 H.264（90 kHz，ScreenCaptureKit 采集），音频为 48 kHz Opus；SDP 中 `mid:0` 为 `opus/48000/2`，`mid:1` 为 `H264/90000`，`mid:2` 为 `UDP/DTLS/SCTP webrtc-datachannel` |
| 连接 | `a=ice-lite` 应答；ICE 候选包含 4 个 UDP 端口 `3478` 和 2 个被动 TCP 端口 `443`；完整 ICE、DTLS、SCTP 与数据通道打开约 `~1.6 s`（ICE RTT 约 `~141 ms`） |
| 数据通道 | 预协商 SCTP stream 0（空标签），承载 JSON 事件，协议名 `SkydiveEvents/1`；`input.text.append` 到 `input.accepted` 约 `~145 ms`，动作批次约 `~380-700 ms` 内完成 |

事件大小上限有 `65,536` 字节（单条数据通道事件）、`8,192` 字节（用户输入）等约束。

### 双向流量承载内容与事件分工

| 方向 | 通道 | 承载内容（逆向与探测观测） |
| --- | --- | --- |
| 客户端 → 服务端 | 视频轨（H.264） | 整个桌面的直播视频（Statsig `skydive-fps-cap` 为 `30`），动作执行期间持续发送 |
| 客户端 → 服务端 | 音频轨（48 kHz Opus） | 麦克风语音直入模型；仅发语音不发数据通道文字也可触发操作，且可出现话未说完即先发动作的重叠（例如 `computer.text "banana"` 在句子结束前约 `~60 ms` 到达） |
| 客户端 → 服务端 | SCTP 数据通道（JSON） | 打字输入 `input.text.append`（`source: "typed"`）、动作执行回报 `computer.command.results`（`succeeded`/`failed`）、自定义工具回传 `tool.result.submit`、`audio_clear`、会话上下文与历史/附件相关消息 |
| 服务端 → 客户端 | SCTP 数据通道（JSON） | 键鼠操作（`computer.move`、`computer.click`、`computer.drag`、`scroll`、`computer.hold`/`press`/`release`、`computer.text`）、屏幕文字回复与墨迹标注（`computer.ink` 的 `text1`/`pen`/`eraser`，以及 `box`/`line`/`arc`/`platter`/`label`）、流式命令预览（`op: begin|delta|ready`）、安全状态与人工确认（`computer.safety.started`/`finished`、`computer.confirm`/`computer.confirm.cancel`）、自定义函数工具调用（`tool.call`）、记忆与清理事件（`memory.history.request`/`page`、`annotations.clear`、`computer.hangup`） |

- **`computer.text` 与 `computer.ink` 分工**：`freefall` 记录 `computer.text` 是向当前聚焦应用打字输入；模型在屏幕上显示文字回复走的是 `computer.ink`（`tool: "text1"`），配合 `pen` 与 `eraser` 绘制或擦除屏幕标注。
- **自定义工具调用闭环**：`jarvis-arc` 探测到会话可通过 `session.tools` 声明自定义函数工具，服务端在 `session.created` 回显，通过 `tool.call` 调用，客户端提交 `tool.result.submit` 并收到 `input.accepted` 后继续。
- **模型无语音输出**：尽管音频轨 SDP 协商为 `sendrecv`，`jarvis-arc` 在 `37` 个会话中测得入站音频 RTP 包为 `0`，且 macOS 二进制里没有音频播放桩；`freefall` 的语音测试同样只收到屏幕墨迹回复而无入站音频包（`--speak-labels` 属客户端可选的本地语音合成）。
- **媒体不存储边界**：OpenAI 官方声明使用 Skydive 期间不保存屏幕图像、视频与麦克风音频；仅在安全检查标记风险时，可能保留提示或口述文本记录、屏幕内容的文本摘要与动作记录。

## 与 GitHub Copilot 的边界

- GitHub Copilot 在 2026-12-15 上线自己的 computer use（公开预览），可用本地 macOS、Windows、Linux 会话与云端 Linux 沙箱；官方描述是读取可访问性内容和视觉上下文、点击、输入、按键、滚动、拖动；云会话可分享截图和视频供回看。官方未公布它使用的模型和传输协议，没有提到 Skydive 或实时音视频流。
- Copilot 提供 GPT 系列模型不等于开放 OpenAI 的 Skydive 会话协议；模型经 Copilot 自己的后端调用，Skydive 绑定 ChatGPT 桌面应用与 OpenAI 自己的实时链路。
- VS Code Voice Mode 有一条明确的 WebRTC 路径：配置自己的 OpenAI API key 与 OpenAI Live 模型（例如 `gpt-live-1`）时，PR #339150 写明「Connect directly to OpenAI over WebRTC」。这属于 BYOK，费用与账号走 OpenAI；语音模型只处理口语对话，编码仍用会话所选模型。不配置 BYOK 时，托管 Voice Mode 使用 GitHub OAuth token 认证，连接 Microsoft AI WebSocket 服务 `wss://falcon-caas.mai.microsoft.com/voice-code/api/v1/realtime/voice`；详见 [VS Code MAI Voice 端点与 Copilot 边界](../copilot-gateway/vscode-mai-voice-endpoints-and-copilot-boundaries.md)。

## 证据边界与未确认项

- 「Skydive 使用 WebRTC」来自客户端逆向和社区实测，不是 OpenAI 官方命名；协议细节随客户端版本可能变化。
- 官方未公布绝对延迟的完整方法学，17 倍与 26 倍是相对旧 computer use 的反应时间。
- Copilot computer use 的底层模型与传输协议仍未公开。
- 托管 Voice Mode 的传输方式已由 microsoft/vscode 源码与 2026-12-19 实测确认：通过 falcon-caas WebSocket 连接；具体模型 checkpoint 仍未公开。
- 独立复现依赖逆向脚本与有效账号，本仓库未执行真机复验。

## See Also

- [VS Code MAI Voice 端点与 Copilot 边界](../copilot-gateway/vscode-mai-voice-endpoints-and-copilot-boundaries.md)
- [OpenAI Responses API 原生 `computer` Tool、Codex `@Computer` 与客户端生态](responses-native-computer-tool-and-clients.md)
- [Responses API WebSocket 模式](responses-websocket-mode.md)
- [WebRTC 分层、WebAssembly 与 Zoom 网页端案例](../realtime-transport/webrtc-layers-and-zoom-case.md)
- [NVIDIA NOCA：安全隔离多机 Computer Use 及与 OMP、Skydive 对照](../agent-tooling/nvidia-noca-vs-omp-and-skydive.md)
