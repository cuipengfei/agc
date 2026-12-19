# WebRTC 分层、WebAssembly 与 Zoom 网页端案例

> Sources: MDN Web Docs, Unknown; webrtcHacks, 2019-09-08; Zoom, Unknown; jarvis-arc, Unknown
> Raw: [WebRTC 分层、WebAssembly 与 Zoom 网页端案例摘录](../../raw/openai-api/2026-12-19-webrtc-and-zoom-web-client.md); [Skydive WebRTC 逆向与第三方分析摘录](../../raw/openai-api/2026-12-19-skydive-webrtc-reverse-engineering.md)
> Updated: 2026-12-19

## Overview

WebRTC（Web Real-Time Communication）是面向实时音视频与任意数据传输的一套浏览器和原生客户端标准。它的信令可以借 HTTP/WebSocket 完成，但媒体和数据通道不走 HTTP 请求-响应；WebAssembly 是可编译到浏览器运行的指令格式，与 WebRTC 分属不同层，不互斥。Zoom 网页端是常见误解的案例：它长期用 WebSocket 加 WebAssembly 绕开 WebRTC 媒体链路，后来改用 WebRTC DataChannel，直到 Video SDK 网页版 2.1.0 才加入标准 WebRTC 音视频。

## WebRTC 的协议分层

- **用途**（MDN）：在浏览器之间采集并传输音频、视频，交换任意数据；支持音视频会议、文件交换、屏幕共享、身份管理和与电话系统互通。
- **连接与协商**：`RTCPeerConnection` 管理连接；连接建立依靠 ICE 候选（`RTCIceCandidate`）和 SDP 的 offer/answer（`RTCSessionDescription`）；信令本身由应用自行传输，MDN 的示例用 WebSocket 做 WebRTC 信令。
- **媒体**：`MediaStream` 与 `MediaStreamTrack` 承载音频和视频；RTP 是 RFC 3550 定义的实时传输协议。
- **数据通道**：`RTCDataChannel` 传输任意二进制数据；底层是 SCTP，跑在 DTLS 之上（`RTCSctpTransport` 同时暴露 SCTP 与其下的 DTLS 传输）。
- **Skydive 的实例**：信令走 `POST https://chatgpt.com/realtime/sd`（HTTP/2），媒体与命令走 WebRTC 的 Opus、H.264 轨道与 `UDP/DTLS/SCTP webrtc-datachannel` 数据通道；ICE 候选包含 UDP `3478` 和被动 TCP `443`。

## 与 HTTP 流式传输的差别

SSE 与普通 WebSocket 建在 HTTP/TCP 上，适合传输事件流或消息帧；WebRTC 把媒体与数据通道放在 ICE/DTLS/SRTP/SCTP 这套实时传输上，并自带连接探测、拥塞反馈和音视频打包。对需要持续推视频和语音、同时收低延迟命令的应用，WebRTC 避免了每轮 HTTP 请求的往返。反过来说，若应用只需要单向事件流，用 SSE 或 WebSocket 更简单。

## WebAssembly 与 WebRTC 不互斥

- MDN 对 WebAssembly 的定义：面向 Web 的底层类汇编语言，可作为 C/C++、C#、Rust 等语言的编译目标，让高性能代码直接在浏览器运行，并设计为与 JavaScript 并行配合。
- 两者层次不同：WebRTC 管实时音视频与数据的传输，WebAssembly 管一段程序在浏览器里以何速度运行。可以在同一条 WebRTC 连接上用 WebAssembly 跑自定义编解码器、滤镜或处理逻辑；MDN 的 WebRTC Encoded Transforms 也提供在 worker 中处理编码帧的接口。
- Zoom 的选择不是两者互斥，而是选择由浏览器内置的 WebRTC 媒体链路还是 Zoom 自己的 WebAssembly 媒体引擎承担采集与编解码：Zoom Video SDK 2.1.0 文档写明默认根据设备能力在 WebRTC 与 WebAssembly 之间自动选择，且不同用户可以在同一会话里分别使用两者。

## Zoom 网页端案例

**2018–2019 年的做法**（webrtcHacks）：

- 网页端用 WebSocket 传媒体，用 WebAssembly 跑与 Zoom 原生客户端相同的编解码器，媒体负载是带 RTP 头的 H.264；`chrome://webrtc-internals` 里只有 `getUserMedia`，没有 `RTCPeerConnection`。
- 该文将这种设计类比为 WebRTC 里的 TURN/TCP：能过更严格的防火墙，但长连接在丢包时的质量表现更差。

**2019 年后的 WebRTC DataChannel**：

- Zoom 改用 WebRTC DataChannel 传媒体，建立两个 `RTCPeerConnection`，分别创建不可靠数据通道 `ZoomWebclientAudioDataChannel` 与 `ZoomWebclientVideoDataChannel`。
- 配置里 `iceServers` 为空数组，不使用 STUN 或 TURN；UDP 被阻断时回退到 WebSocket，并每十秒重试建立 `RTCPeerConnection`。
- 服务端端口 `8801` 与 Zoom 原生客户端相同；作者指出它虽然用了 WebRTC，仍「continues to avoid using the WebRTC media stack」。

**Video SDK 网页版 2.1.0**：

- 宣布把 WebRTC 加入 Zoom 网页实时媒体链路，新增 WebRTC 音视频支持；默认自动检测 WebRTC 或 WebAssembly。
- 已知限制包括 WebAssembly 支持 1080p 发送、WebRTC 不支持；WebRTC 接收端当时不支持音视频同步。

## See Also

- [Skydive：实时计算机使用的模型、WebRTC 链路与 Copilot 边界](../openai-api/skydive-realtime-computer-use.md)
- [Responses API WebSocket 模式](../openai-api/responses-websocket-mode.md)
- [OMP 原生语音架构与 Windows 对照](../omp/native-voice-and-windows-comparison.md)
