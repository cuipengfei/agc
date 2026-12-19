# Skydive WebRTC 逆向与第三方分析摘录

> Source: https://github.com/TKasperczyk/jarvis-arc/blob/main/skydive-research/README.md
> Source: https://github.com/colonelpanic8/freefall/blob/main/docs/protocol.md
> Source: https://openskydive.ai/how-it-works/
> Collected: 2026-12-19
> Published: Unknown (jarvis-arc 探测记录日期 2026-12-15); Unknown (freefall protocol notes); Unknown (OpenSkydive、Approximate Labs)

## jarvis-arc `skydive-research/README.md`

> Research notes, live WebRTC probe tooling, and a full 1-to-1 Linux harness replication specification for **OpenAI Skydive** (released December 14, 2026).

> Skydive is OpenAI's real-time desktop computer-use mode inside the ChatGPT macOS app. It is not a new base model - it runs **GPT-6.1 Terra** in a continuous, full-duplex streaming loop instead of request-response screenshot polling, paired with a native Swift/macOS client (`Skydive.app`), an optimized inference stack, and synchronous in-path safety checks.

> - **Old computer-use loop:** `request screenshot -> wait -> decide -> execute action -> request next screenshot`.
> - **Skydive loop:** Streams live H.264 desktop video (continuing even while actions execute) and 48 kHz Opus microphone audio (fed into Terra as native audio tokens) over WebRTC, while receiving UI commands back over the WebRTC data channel. Perception, reasoning, and action overlap, so the model sees click effects without requesting a new capture and can start acting before the user finishes speaking.

### Benchmarks (OpenAI Reported)

| Benchmark | Prior ChatGPT Computer Use (GPT-6.1 Terra, Fast tier) | Skydive Default | Skydive Fastest (Pro 500) |
|---|---:|---:|---:|
| Moving-target see-and-click mean latency | 4,656 ms | 276 ms (17x) | 178 ms (26x, >300 clicks/min) |
| OSWorld 2.1 end-to-end desktop tasks | ~11 min/task | ~2 min/task (~5.5x, similar accuracy) | Not broken out separately |

> - **Fastest** is a Pro 500 **model-speed** setting, separate from the client's **Action speed** slider (`Deliberate` / `Balanced` / `Fast`). OpenAI's estimated weekly Pro 500 allowance is **25 h on Default vs. 2.7 h on Fastest** (~9x compute burn).

### Analyzed macOS Build

> - **Skydive binary:** `Skydive.app/Contents/MacOS/Skydive` (`com.openai.sky.dive`, `26.1213.1002518`, build `1002518`, commit `8669f6d18f21afd95f8c96c3555a3cce6f89c687`, `LSMinimumSystemVersion` `26.0`, unsandboxed arm64 Mach-O)
> - **Bundled third-party library:** `LiveKitWebRTC.framework` (only bundled third-party framework)

### Backend Endpoints & HTTP Headers

> ### 1. WebRTC Signaling & Session Creation - `POST https://chatgpt.com/realtime/sd`
>
> - Internally configured with custom scheme `https+skydive-v1://chatgpt.com/realtime/sd` (converted to `https://` before sending).
> - **Response:** `HTTP/2 201` JSON containing `{"session": {"id": "rtc_..."}, "transport": {"type": "webrtc", "sdp": "<SDP answer>"}}`

> ```json
> {
>   "session": {
>     "type": "skydive",
>     "computer": {
>       "platform": "macos",
>       "reasoning_effort": "high",
>       "timing": {
>         "sleep_mode": "relative",
>         "client_monotonic": true,
>         "client_action_freshness": true
>       }
>     },
>     "dot_id": "<optional aeon_id from tbo/primary>"
>   },
>   "transport": {
>     "type": "webrtc",
>     "dcid": 0,
>     "sdp": "<local WebRTC SDP offer>",
>     "instant_connect": true
>   }
> }
> ```

### WebRTC, Media, and `SkydiveEvents/1` Data Channel

> - **Video:** Apple `ScreenCaptureKit` -> `VideoToolbox` hardware H.264 encoder ...
> - **Audio:** `CoreAudio` -> custom `DirectAudioDevice` (`LKRTCAudioDevice`) requiring **48 kHz stereo PCM**, encoded as **Opus**.
> - **Data channel (`0x100bd5cc0..0x100bd5d04`):** Pre-negotiated SCTP channel (`LKRTCDataChannelConfiguration`: `isNegotiated = true`, `channelId = 0`, label `""`), paired with `"dcid": 0` in `POST /realtime/sd`.

> - **Size limits:** single data-channel event max `65,536` bytes; user input max `8,192` bytes; application context max `32,768` bytes; task snapshot max `7 MiB`; bootstrap session max `8 MiB`; total offer max `10 MiB`.

### Live Probe Results (2026-12-15)

> 3. **`POST https://chatgpt.com/realtime/sd`** with `transport.type = "sdp"` -> **HTTP/2 400**
>    ```json
>    {
>      "error": {
>        "message": "Only the webrtc transport is supported.",
>        "type": "invalid_request_error",
>        "code": "invalid_value",
>        "param": "transport.type"
>      }
>    }
>    ```
> 4. **`POST https://chatgpt.com/realtime/sd`** with `transport.type = "webrtc"`, `transport.dcid = 0`, and an Opus + H.264 + SCTP SDP offer -> **HTTP/2 201**
>    - Returned `session.id` (`rtc_<session_id>`) and a live `a=ice-lite` / `a=setup:active` SDP answer (`BUNDLE 0 1 2`):
>      - `mid:0` audio: `sendrecv`, `opus/48000/2` (`cname:realtimeapi`)
>      - `mid:1` video: `recvonly`, `H264/90000` (`profile-level-id=42e01f`)
>      - `mid:2` application: `sendrecv`, `UDP/DTLS/SCTP webrtc-datachannel` (`sctp-port:5000`)
>      - ICE candidates: 4 UDP host candidates on port `3478` plus 2 passive TCP host candidates on port `443` (`tcptype passive`).
>    - HTTP signaling validates `transport` only and forwards `session` asynchronously to the backend app server.
> 5. **Live WebRTC + `SkydiveEvents/1` handshake over SOCKS5 UDP (`aiortc`, pre-negotiated DC `id=0`, `label=""`):**
>    - Full ICE, DTLS, SCTP, and data-channel open completed in ~1.6 s (~141 ms ICE RTT).

> 6. **Closed-loop vision, input, `platform: "windows"`, and custom `session.tools` over SOCKS5 UDP ...:**
>    - Streaming single-slice, no-SEI H.264 video (`1280x720`, ...) plus `input.text.append` (`event_id` mandatory) produced `input.accepted` in ~145 ms and pixel-exact `computer.move`, `computer.click`, `computer.text`, and `computer.hold`/`computer.press`/`computer.release` batches within ~380-700 ms.

> - **Model slugs, Statsig configs & H.264 SEI:** `session.model` is the only model field (no speed-tier wire field exists; explicit Codex/Terra slugs return `model_not_found` on this account). Live Statsig `POST https://ab.chatgpt.com/v1/initialize` ... returned all 10 Skydive dynamic configs (`skydive-fps-cap = {"fps": 30}`, `skydive-guardian = {"mode": "confession", "thresholds": {"guardian_external:deny": 0.2308}}`, `skydive-instant-typing = true`), with `skydive-models` evaluating to `{}` (`passed: false`) on the tested account.

## freefall `docs/protocol.md`

> These notes describe what freefall has exercised against the undocumented service. The initial reference was the macOS Skydive client build `26.1213.1002518`. Treat payloads and capabilities as version-dependent.

> The Rust controller reads the signed-in Codex account, posts JSON to `https://chatgpt.com/realtime/sd` with bearer authentication and the ChatGPT account ID, and passes the answer SDP to the peer. It does not follow redirects.

### Media and command channel

| Stream | Client behavior |
| --- | --- |
| Video | Send-only H.264 at 90 kHz, packetization mode 1. The native worker encodes with OpenH264. Chrome uses a canvas stream. |
| Audio | Send/receive Opus negotiated as `opus/48000/2`. The Rust source sends 20 ms frames from mono PCM, an input WAV or silence. |
| Commands | A pre-negotiated ordered SCTP channel with ID 0 and an empty label, matching `transport.dcid`. Messages are UTF-8 JSON. |

> Every outbound event carries a unique `event_id` and a `type`. A mid-session typed request uses `input.text.append` with `text`, `source: "typed"` and a `submission_id`. The `input.accepted` event references the original event ID in `client_event_id`. It acknowledges submission only.

> `computer.commands` carries `batch_seq` and `updates`. Only execute updates whose `op` is `ready`. A `begin` or `delta` can arrive in a separate batch.

> A remote audio track and `sendrecv` SDP do not establish that speech was sent. The live voice tests received ink responses with zero incoming audio packets.

## OpenSkydive《How live computer use works》

Author: Approximate Labs.

> OpenAI’s Skydive streams continuous H.264 desktop video and full-duplex Opus audio over WebRTC. A low-latency channel carries mouse and keyboard commands and temporary ink marks you can click through. Move your physical mouse or press Escape and Skydive stops immediately.

> Independent testers ran GPT-6.1 Terra on both interfaces. On a puzzle that waited between moves, both finished 170 moves in about 4 minutes 50 seconds. Given 30 seconds to click 12 moving targets, **turn-based Computer Use scored 0 hits and Skydive scored 7 hits.** Live control lets the agent adjust while the screen changes and the model is still thinking.

> Independent telemetry testing also showed how eager that loop is. Skydive never requests a screenshot: frames stream into a running model that outputs nothing most of the time and executes commands 31 ms after arrival. Saying “Click A. No, wait, click B” clicked A first 15 times out of 15, and the model reacts to spoken loudness rather than a text transcript. Rebuilding a streaming loop on the public API with the same model cut typed-command latency from 2.9–3.5 s to 0.56–0.62 s, though feeding frames directly into a running model still avoids roughly 200 ms of per-request overhead, and always-on cloud streaming burns through roughly 5 hours a week on OpenAI’s Pro 100 plan.
