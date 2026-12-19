# Skydive：实时计算机使用的模型、WebRTC 链路与 Copilot 边界

> Sources: OpenAI, 2026-12-14; OpenAI Deployment Safety, 2026-10-26; TechCrunch, 2026-12-14; jarvis-arc, Unknown; freefall, Unknown; Approximate Labs, Unknown; GitHub, 2026-12-15; Microsoft VS Code, 2026-10-15
> Raw: [OpenAI Skydive 发布页、系统卡与媒体引述](../../raw/openai-api/2026-12-19-skydive-official-launch-and-system-card.md); [Skydive WebRTC 逆向与第三方分析摘录](../../raw/openai-api/2026-12-19-skydive-webrtc-reverse-engineering.md); [GitHub Copilot computer use 与 VS Code Voice Mode 摘录](../../raw/ai-coding-agents/2026-12-19-copilot-computer-use-and-voice-mode.md)
> Updated: 2026-12-19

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

数据通道承载鼠标键盘命令、确认、标注和会话事件；事件大小上限有 `65,536` 字节等约束。

## 与 GitHub Copilot 的边界

- GitHub Copilot 在 2026-12-15 上线自己的 computer use（公开预览），可用本地 macOS、Windows、Linux 会话与云端 Linux 沙箱；官方描述是读取可访问性内容和视觉上下文、点击、输入、按键、滚动、拖动；云会话可分享截图和视频供回看。官方未公布它使用的模型和传输协议，没有提到 Skydive 或实时音视频流。
- Copilot 提供 GPT 系列模型不等于开放 OpenAI 的 Skydive 会话协议；模型经 Copilot 自己的后端调用，Skydive 绑定 ChatGPT 桌面应用与 OpenAI 自己的实时链路。
- VS Code Voice Mode 有一条明确的 WebRTC 路径：配置自己的 OpenAI API key 与 OpenAI Live 模型（例如 `gpt-live-1`）时，PR #339150 写明「Connect directly to OpenAI over WebRTC」。这属于 BYOK，费用与账号走 OpenAI；语音模型只处理口语对话，编码仍用会话所选模型。不配置 BYOK 时走 GitHub 托管的 Voice Mode，文档未写其传输方式。

## 证据边界与未确认项

- 「Skydive 使用 WebRTC」来自客户端逆向和社区实测，不是 OpenAI 官方命名；协议细节随客户端版本可能变化。
- 官方未公布绝对延迟的完整方法学，17 倍与 26 倍是相对旧 computer use 的反应时间。
- Copilot computer use 的底层模型与传输方式、托管 Voice Mode 的传输方式，公开文档均未说明。
- 独立复现依赖逆向脚本与有效账号，本仓库未执行真机复验。

## See Also

- [Responses API WebSocket 模式](responses-websocket-mode.md)
- [WebRTC 分层、WebAssembly 与 Zoom 网页端案例](../realtime-transport/webrtc-layers-and-zoom-case.md)
