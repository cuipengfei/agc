# Skydive WebRTC 载荷、数据通道事件与无回传音频观测摘录

> Source: https://github.com/TKasperczyk/jarvis-arc/blob/main/skydive-research/README.md
> Source: https://github.com/colonelpanic8/freefall/blob/main/docs/protocol.md
> Collected: 2026-12-19
> Published: Unknown (jarvis-arc 探测记录日期 2026-12-15); Unknown (freefall protocol notes)

## jarvis-arc `skydive-research/README.md`（载荷与事件补摘）

### `SkydiveEvents/1` Data-Channel Protocol (Static String Map)

> - **Lifecycle / control events:**
>   - `session.created` (must match WebRTC answer)
>   - `computer.commands`, `computer.command.results`, `computer.input.nack`
>   - `computer.safety.started`, `computer.safety.finished`
>   - `{"type":"audio_clear"}`
>   - `memory.history.request`, `memory.history.page`
>   - `memory.attachment.request`, `memory.attachment.chunk`, `memory.attachment.unavailable`
>   - `annotations.clear`
> - **Command verbs found in binary (`0x100ecc06b..0x100ecc145` & `0x100ecbee2..0x100ecbf3f`):**
>   - Pointer & keyboard: `click`, `drag`, `move`, `down`, `lift`, `hold`, `scroll`, `type`, `press`, `hotkey`, `paste`, `copy`, `cut`
>   - Navigation & session: `launch`, `spotlight`, `space_left`, `space_right`, `sleep`, `wait`, `stop`, `hangup`, `release`, `inspect`, `screenshot`
>   - Safety / confirmation: `confirm` (takes positive `ms` duration + `x,y`), `confirm.cancel`
>   - Overlay / drawing: `canvas`, `canvas.list`, `ink`, `stroke`, `pen3`, `pen5`, `pen7`, `eraser`, `box`, `fill`, `line`, `arc`, `polyline`, `angle`
>   - Task state: `task.activate`, `task.dismiss`, `task.finish`
> - **Local macOS input paths:** Quartz events (including app-targeted), IOKit HID events, and macOS Accessibility actions.

### Live Probe Results：自定义工具、实时语音方向与绘图/安全事件（2026-12-15）

> - Custom function tools passed in `session.tools` are accepted, echoed in `session.created`, invoked via `tool.call`, and resumed seamlessly after `tool.result.submit` -> `input.accepted`.
> - **Live voice input & audio direction:** Streaming 48 kHz Opus speech (no DataChannel text at all) triggers live desktop actions (including mid-sentence overlap, e.g. `computer.text "banana"` arriving ~60 ms before the sentence finished, 0% RTP loss and ~0.6 ms jitter concurrently with H.264 video + SCTP in stock `aiortc`). Skydive has **no** return audio output (0 inbound audio RTP packets across 37 sessions; macOS binary has no audio playout stubs).
> - **Live drawing, previews, inspect, and safety:** Live-captured `box`, `line`, `arc`, `platter`, `label`, `sleep`, `scroll` (`dy < 0` down), `drag` (press-at-cursor + moves + release), `inspect`/`inspect.started`, streaming `op: begin|delta|ready` previews, `computer.safety.started`/`finished`, and interactive `computer.confirm`. Drawing and confirm coordinates use `[x, y]` arrays (not `{x, y}` objects); `drawing.style_profile` accepts only `"original"` and `"ink"`; `drawing.supported: []` falls back to default drawing rather than disabling it.

## freefall `docs/protocol.md`（视觉回复、命令回报与确认补摘）

### 语音方向与本地合成边界

> A remote audio track and `sendrecv` SDP do not establish that speech was sent. The live voice tests received ink responses with zero incoming audio packets. A local loopback test independently verifies decoding and playback. `--speak-labels` is optional local synthesis.

### 输入与屏幕视觉回复（`computer.text` vs `computer.ink`）

> ```json
> [
>   {"type":"computer.ink","tool":"text1","points":["450,190"],"color":"blue","size":32,"text":"Saturn"},
>   {"type":"computer.ink","tool":"pen","points":["684,475","991,475","991,602","684,602","684,475"],"color":"cyan","size":6},
>   {"type":"computer.ink","tool":"eraser","points":["680,450","806,450"],"size":50}
> ]
> ```
>
> `computer.text` types into the focused app. `computer.ink` with `tool: "text1"` draws a reply at an image-pixel position. Consecutive lines can share a rounded card. Pen strokes can cover any part of a reply, and erasing a stroke through a card also clears the part of the card underneath. Labels attached to shapes are separate from erasable ink.

### 命令执行回报、安全状态与人工确认

> Return one result for each completed command, preserving the IDs and order. Timestamps are integer microseconds since the client's monotonic start.
>
> ```json
> {
>   "event_id": "evt_example",
>   "type": "computer.command.results",
>   "results": [
>     {"command_id":"cmd_a","status":"succeeded","timestamp":2060000},
>     {"command_id":"cmd_b","status":"failed","code":"execution_failed","timestamp":2060320}
>   ],
>   "held_modifiers": []
> }
> ```
>
> - `computer.move` uses absolute or relative image coordinates. `computer.drag` can start a held button followed by moves and a release. Negative vertical scroll moves down in the tested apps.
> - `computer.hold`, `computer.press`, `computer.text` and `computer.release` handle keyboard actions.
> - `computer.safety.started`, `computer.safety.finished` and `computer.label.updated` supply status information. `computer.hangup` is acknowledged before disconnecting.
> - `computer.confirm` requests human confirmation before proceeding and `computer.confirm.cancel` clears an in-flight prompt. In interactive frontends (`--bar`, `--interactive`, and Chrome `--ui`), Freefall shows an Allow / Deny prompt (and overlay warning status when available), returning `status: "succeeded"` only when explicitly approved and `status: "failed"` (`code: "execution_failed"`) on denial, cancellation, or timeout while keeping incoming channel events and video frames flowing. Non-interactive and headless runs fail closed immediately.
