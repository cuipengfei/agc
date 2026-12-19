# WebRTC 分层、WebAssembly 与 Zoom 网页端案例摘录

> Source: https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API
> Source: https://developer.mozilla.org/en-US/docs/WebAssembly
> Source: https://webrtchacks.com/zoom-avoids-using-webrtc/
> Source: https://developers.zoom.us/changelog/video-sdk/web/2.1.0
> Collected: 2026-12-19
> Published: 2019-09-08 (webrtcHacks); 其他页面日期 Unknown

## MDN《WebRTC API》

> WebRTC (Web Real-Time Communication) is a technology that enables Web applications and sites to capture and optionally stream audio and/or video media, as well as to exchange arbitrary data between browsers without requiring an intermediary. The set of standards that comprise WebRTC makes it possible to share data and perform teleconferencing peer-to-peer, without requiring that the user install plug-ins or any other third-party software.

> WebRTC serves multiple purposes; together with the Media Capture and Streams API, they provide powerful multimedia capabilities to the Web, including support for audio and video conferencing, file exchange, screen sharing, identity management, and interfacing with legacy telephone systems including support for sending DTMF (touch-tone dialing) signals.

> Connections between two peers are represented by the `RTCPeerConnection` interface. Once a connection has been established and opened using `RTCPeerConnection`, media streams (`MediaStream`s) and/or data channels (`RTCDataChannel`s) can be added to the connection.

> You can also use the connection between two peers to exchange arbitrary binary data using the `RTCDataChannel` interface.

> **`RTCSctpTransport`**: Provides information which describes a Stream Control Transmission Protocol (**SCTP**) transport and also provides a way to access the underlying Datagram Transport Layer Security (**DTLS**) transport over which SCTP packets for all of an `RTCPeerConnection`'s data channels are sent and received.

> **`RTCIceCandidate`**: Represents a candidate Interactive Connectivity Establishment (ICE) configuration for establishing an `RTCPeerConnection`.

> **`RTCSessionDescription`**: Represents the parameters of a session. Each `RTCSessionDescription` consists of a description `type` indicating which part of the offer/answer negotiation process it describes and of the SDP descriptor of the session.

> **[Introduction to the Real-time Transport Protocol (RTP)]**: The Real-time Transport Protocol (RTP), defined in RFC 3550, is an IETF standard protocol to enable real-time connectivity for exchanging data that needs real-time priority.

> **[Introduction to WebRTC protocols]**: This article introduces the protocols on top of which the WebRTC API is built.

> **[Signaling and two-way video calling]**: A tutorial and example which turns a WebSocket-based chat system created for a previous example and adds support for opening video calls among participants. The chat server's WebSocket connection is used for WebRTC signaling.

> **[Using WebRTC data channels]**: This guide covers how you can use a peer connection and an associated `RTCDataChannel` to exchange arbitrary data between two peers.

> **[Using WebRTC Encoded Transforms]**: This guide shows how a web application can modify incoming and outgoing WebRTC encoded video and audio frames, using a `TransformStream` running into a worker.

## MDN《WebAssembly》

> WebAssembly (Wasm) is a low-level assembly-like language that brings near-native performance to the web. It serves as a compilation target for languages like C/C++, C#, and Rust, allowing high-performance code to run directly in the browser.

> WebAssembly is designed to complement and run alongside JavaScript.

## webrtcHacks《How Zoom's web client avoids using WebRTC (DataChannel Update)》

Author: Philipp Hancke, September 8, 2019.

> Editor’s Note: This post was originally published on October 23, 2018.

> Zoom has a web client that allows a participant to join meetings without downloading their app.

> Opening `chrome://webrtc-internals` showed only getUserMedia being used for accessing camera and microphone but no `RTCPeerConnection` like a WebRTC call should have.

> Chromes network developer tools quickly showed two things:
>
> - WebSockets are used for data transfer
> - there are workers loading WebAssembly (wasm) files

> The overall design is quite interesting. It uses WebSockets to transfer the media which is certainly not an optimal choice. It is similar to using TURN/TCP in WebRTC — it has a quality impact and will not work well in quite a number of cases.

> Data received on the WebSockets goes into a WebAssembly (WASM) based decoder. Audio is fed to an AudioWorklet in browsers that support that.

> The WASM files seem to contain the same encoders and decoders as Zooms native client, meaning the gateway doesn’t have to do transcoding.

> Delivering the media engine as WebAssembly is quite interesting, it allows for supporting codecs not supported by Chrome/WebRTC.

> Delivering the encoded bytes via WebSockets allowed inspecting their content using Chrome’s excellent debugging tools and showed a H264 payload with an RTP header and some framing

| Feature | Zoom Web client | WebRTC/RTCWeb Specifications |
| --- | --- | --- |
| Encryption | plain RTP over secure Websocket | DTLS-SRTP |
| data channels | n/a? | SCTP-based |
| ICE | n/a for Websockets | RFC 5245 (RFC 8445) |
| Audio codec | unknown (yet) | Opus |
| Multiple streams | not observed (yet) | Chrome implements the spec finally |
| Simulcast | not observed in the web client | extension spec |

### Update September 2019: WebRTC DataChannel

> As Mozilla’s Nils Ohlmeier pointed out, Zoom switched to using WebRTC DataChannels for transferring media

> Looking at the RTCPeerConnection configuration the most notable thing is that iceServers is configured as an empty array which means no STUN or TURN servers are used

> This makes sense as TCP fallback is most still likely provided by the previous WebSocket implementation and no TURN infrastructure is required just for the web client. Indeed, when UDP is blocked the client falls back to WebSockets and is trying to establish a new RTCPeerConnection every ten seconds.

> There are two PeerConnections, each of which creates an unreliable DataChannel, one labelled ZoomWebclientAudioDataChannel, the other labelled ZoomWebclientVideoDataChannel.

> Quite noticeable is that we see the same server-side port 8801 both in Nils screenshot as well as the dump we gathered. No coincidence, Zoom’s native client runs on the same port.

> While the client is now using WebRTC, it continues to avoid using the WebRTC media stack.

## Zoom Video SDK for Web Changelog《Version 2.1.0》

> The Video SDK for web version 2.1.0 adds WebRTC to Zoom's real-time media stack to support an even wider range of devices and use cases.
>
> By default, Zoom will automatically detect whether to use WebRTC or WebAssembly (Wasm) for desktop browsers based on device capabilities. This ensures optimal performance across various devices and browsers.

> ## Added
> - Support for WebRTC video and audio.

> ### Can you use WebRTC and Wasm in the same session?
>
> Different users can use WebRTC and WebAssembly in the same session. For example, if User A is using WebRTC, User B is using Wasm, and User C is using a native client like the Video SDK for iOS, they can all communicate successfully in the same session.

> ## Known issues
>
> - 1080p video (send) - supported by WebAssembly on high performance machines, not supported by WebRTC.
> - When `originalRatio` set to `false` - WebAssembly video supports cropping to 16/9; WebRTC does not.
> - Configurable max video FPS - WebAssembly video supports configuring the max capture FPS; WebRTC does not.
> - A/V sync - On WebRTC receiver side, audio/video synchronization is currently not supported.
