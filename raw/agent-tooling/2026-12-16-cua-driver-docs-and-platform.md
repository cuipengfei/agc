# Cua Driver 官方文档、平台支持与仓库材料摘录

> Source: https://cua.ai/docs/cua-driver/what-is-computer-use; https://cua.ai/docs/cua-driver/concepts/how-cua-driver-works; https://cua.ai/docs/cua-driver/concepts/platform-support; https://cua.ai/docs/cua-driver/guides/permissions; https://cua.ai/docs/cua-driver/quickstart; https://cua.ai/docs/cua-driver/guides/connect-your-agent; https://cua.ai/docs/cua-driver/reference; https://github.com/trycua/cua README 与 libs/cua-driver/README.md; GitHub API repos/trycua/cua
> Collected: 2026-12-16
> Published: Unknown

## 仓库快照（GitHub API / README，2026-12-16）

- GitHub API：`full_name` = `trycua/cua`；`default_branch` = `main`；`license` = `MIT`；`stargazers_count` = `36016`；`updated_at` = `2026-12-16T14:13:53Z`；description = “Scale computer-use 2.0 with open-source drivers, cross-OS sandboxes, and benchmarks for training, evaluation, and data generation.”
- Cua Driver README 定位原文： “Background computer-use driver for any agents. Speaks MCP over stdio; drives native macOS apps without stealing focus.”
- README “Get Cua Driver” 原文： “Cua Driver is a standalone product: it needs no Cua Spaces, no VM and no sandbox. It runs on macOS 14 or later, Windows and Linux, and works on the real desktop of the computer it is installed on.”
- README “Integration surfaces” 原文： “MCP-capable agents connect directly to `cua-driver mcp`; shell-oriented agents and automation can use `cua-driver call`. No generated Cua language client is required.” “Python applications import `cua_driver`; TypeScript applications import `@trycua/cua-driver`. Both package roots call the same in-process native runtime through generated UniFFI bindings.”
- README “Permission modes” 原文： “`standard` is the promptless default for normal automation. `bounded` admits only the tools and resources in a reviewed manifest. `unrestricted` requires `--dangerously-bypass-approvals`.” “The mode belongs to the process that owns the runtime and is fixed at launch”.
- README “Optional visual perception” 原文： “The default MIT-licensed Driver works without model artifacts. An explicitly installed `cua-perception` extension can parse one retained native window or desktop screenshot into model-neutral text and icon regions.” “The extension is not MIT licensed. Its OmniParser icon detector is AGPL-3.0-only. Installing the extension does not change the Driver's MIT license. However, redistributing the extension, or offering it to users over a network, can require you to provide the AGPL corresponding source.”
- README 工具说明原文： “There is no standalone `screenshot` tool. Use `get_window_state` for a window tree plus screenshot, `get_desktop_state` for a full-display screenshot, and `zoom` for a cropped region.”
- README “Text-only models” 原文： “Start the server with `--text-only` for those models... The MCP process then sends every tool that accepts `include_screenshot` a `false` value and replaces any image the driver still returns (for example from `zoom` or `get_desktop_state`) with a text note.”

## What is computer use

原文：

> Cua Driver is the tool layer in that chain. It does not choose or run a model.

> An agent can read a computer in two ways, and the best results use both:
>
> - **The accessibility tree.** Operating systems describe every window to assistive software such as screen readers: each button, field and menu, with its role and label. This tells the agent what can be acted on, and it is compact text.
> - **Screenshots.** A picture shows what the tree leaves out or gets wrong: a canvas, a video, an app that labels nothing. It also lets a vision model check that the result looks right.
>
> In Cua Driver, one call (`get_window_state`) returns the tree and a screenshot of a window together. Each element in the tree gets a token the agent can act on, so it does not have to guess pixel coordinates.

> A good tool layer prefers the most exact route: act on a named element through the accessibility API, and fall back to pixel coordinates only for things the tree does not expose.

> **Background** control sends input to the target app without moving the cursor or bringing its window to the front. You keep working in another app while the agent works in this one. Cua Driver acts in the background by default on macOS, Windows and Linux.

## How Cua Driver works

架构：

```text
model -> agent harness -> Cua Driver (MCP, CLI, or SDK) -> OS accessibility + input -> apps
```

### Observe: tree and pixels together

> `get_window_state(pid, window_id)` returns the window's accessibility tree and a screenshot in one call. The tree says what is actionable (roles, labels, an `element_token` per element); the screenshot says which one, and shows what the tree omits or gets wrong. Pass `include_screenshot: false` to skip the image when you only need to re-index. `get_desktop_state` captures the whole primary display.

### Act: one exact target per call

> Every input tool (`click`, `type_text`, `press_key`, `hotkey`, `scroll`, `drag`, `move_cursor`) names its target:

| Target | Coordinates | Delivery |
| --- | --- | --- |
| `{kind: "window", pid, window_id}` | Elements from that window's snapshot, or pixels in its screenshot | `background` (default) or `foreground` |
| `{kind: "desktop", display_id: "primary"}` | Screen pixels from `get_desktop_state` | Foreground only |

> The target is chosen per call; nothing is locked into a session. A malformed or ambiguous target fails before anything is sent.

The action ladder 原文：

> 1. **Element, background.** Act by `element_token`: UI Automation Invoke on Windows, `AXPerformAction` on macOS, AT-SPI actions on Linux. This is the only rung the driver can verify itself.
> 2. **Pixel, background.** Act by `x, y` read from the same screenshot. For keyboard tools, `x, y` first clicks to give the field renderer focus, which is how to type into Chromium and Electron inputs.
> 3. **Page.** For browser tabs, switch to the browser tools, which act on the DOM over CDP without focus.
> 4. **Foreground.** Retry only that action with `delivery_mode: "foreground"`: the window is raised, the input lands, and the previous app is restored. Needed for games, canvas apps such as Blender, and focus-polling apps.

Each response fields 原文：

| Field | Values |
| --- | --- |
| `effect` | `confirmed` (read back through accessibility), `unverifiable`, `suspected_noop`, `partial`, `refused` |
| `escalation` | `{recommended: "px" \| "page" \| "foreground", reason}` when a next rung exists |
| `verified` | `true` only for accessibility read-back |

> A delivered event is not an applied change: Electron, Catalyst, and web content can echo a write they did not apply, so the driver reports those as `unverifiable` and recommends the next rung. After anything short of `confirmed`, observe again and check. Refusals carry a `code` and a recovery hint; `stale_element_token` means snapshot again, not that the element route is broken.

### Platform mechanisms

| | Semantic route | Background input and capture | Main limit |
| --- | --- | --- | --- |
| macOS | Accessibility API | Scoped CoreGraphics and SkyLight events; ScreenCaptureKit per window | Off-Space SwiftUI windows lose their tree; needs TCC grants |
| Windows | UI Automation | Window messages to the target HWND | The daemon must run in the interactive session, not Session 0 |
| Linux X11 | AT-SPI | Window-addressed X11 input and capture | Some toolkits reject synthetic background events |
| Linux Wayland | AT-SPI | Compositor-specific; no general raw input to other windows | Raw background keys refuse; use AT-SPI, XWayland, or foreground |

> On Wayland, knowing where a window is does not change which window the compositor's seat sends input to, so the driver refuses rather than risk typing into the wrong app. A structured `background_unavailable` is part of the contract, not a failure to hide.

### Runtime ownership, sessions, and permissions

> An agent reaches Cua Driver in one of two ways: an MCP client launches `cua-driver mcp`, or a skill teaches a shell-capable agent to run `cua-driver call <tool>`. The harness owns the model and the loop; Cua Driver never calls a model API.

Runtime 归属原文：

| You are building | Use | Runtime owner |
| --- | --- | --- |
| An agent or harness (Claude Code, Codex, Cursor, …) | MCP: `cua-driver mcp` | The MCP process; on macOS, the `CuaDriver.app` daemon |
| An agent that can only run shell commands | CLI: `cua-driver call <tool>` | The `cua-driver serve` daemon |
| An app with built-in computer use | SDK: `CuaDriver.create()` | On macOS, the `CuaDriver.app` daemon; elsewhere your app process |
| Several clients sharing one desktop | `cua-driver serve --socket <path>` plus `cua-driver mcp --socket <path>` | The daemon |

> The daemon exists for identity. On macOS, Accessibility and Screen Recording grants belong to `CuaDriver.app` (`com.trycua.driver`), not to whatever terminal spawned a `cua-driver` process. On Windows, an SSH process in Session 0 cannot see the desktop, so a daemon in the user's session does the work.

> All sessions still share one screen, keyboard, and focus, and native input is admitted one action at a time.

> CLI, MCP, SDK, and daemon calls all pass the same authorization check inside the runtime. The launcher fixes the mode, manifest, and grants at startup; an agent cannot widen them.

### The optional perception extension

> Canvas apps, custom-drawn views, games, remote desktops, and some web pages have no useful accessibility tree or page structure, so an agent has nothing to address by role or label. The optional `cua-perception` extension gives those screens a structure: it parses one screenshot into labelled regions (text, icons, controls) on your own machine, without sending the screenshot to a remote model. Cua Driver then acts on exactly the region the agent chose.

> It never replaces the tree and never captures on its own. Without it installed, `parse_visual_regions` returns `not_installed`, and agents continue with the accessibility tree or page structure.

> Agents receive region bounds and text, never screenshot bytes, and Cua Driver keeps the authority to capture and to act. A stale or reused screen is refused instead of guessed at.

| Situation | Result |
| --- | --- |
| The click carries the `capture_id` of the screenshot the region came from | Delivered |
| The same capture is reused for another action | Refused with `capture_not_found` |
| The capture is older than 60 seconds | Refused with `capture_expired` |

| Component | Role | License |
| --- | --- | --- |
| OmniParser icon detector | Finds icons and controls | AGPL-3.0-only |
| PP-OCR detector and recognizer | Finds and reads on-screen text | Apache-2.0 |
| ONNX Runtime (CPU) | Runs the models locally | Shipped with its own notices |

> Parsing runs on the CPU. Measured per screenshot on the canonical harnesses: about 2 to 2.5 seconds on macOS, 3.5 to 4 seconds on Linux, and 8 to 9 seconds on Windows. Prefer accessibility or page targets when they exist, and keep perception for surfaces that expose nothing addressable.

### How it is validated

> A tool returning `ok` is not evidence. Each supported behavior is a cell in one Rust catalog (action × element/pixel × background/foreground × window/desktop × surface), run against source-built fixture apps in a real desktop session. A cell passes only when state the app or desktop owns changed, and, for background cells, when focus, z-order, the real cursor, and the foreground app stayed untouched. An exact refusal also passes; a silent success does not.

## Platform support

> A capability counts as supported only when a Rust harness test observes the result in application- or desktop-owned state. Unsupported routes return a structured refusal.

| Platform | APIs | State |
| --- | --- | --- |
| Windows | Win32, UI Automation, native input, window messages | Supported. Coverage: Electron, Tauri, WPF, WinUI 3, WebView2. Some background Chromium gestures and elevated-integrity targets refuse or are unproven. |
| macOS | AppKit, Accessibility, Quartz/HID, ScreenCaptureKit | Supported. Coverage: Electron, Tauri, AppKit, SwiftUI, WKWebView. Needs Accessibility and Screen Recording. Some background scroll and drag shapes refuse. |
| Linux X11 | X11/EWMH, XTest, AT-SPI | Supported with toolkit limits. Toolkits that reject synthetic background events get an explicit refusal. |
| Linux Wayland | AT-SPI plus compositor-specific discovery, capture, activation, and portal input | Supported with compositor limits. Semantic background actions work where the app exposes them; raw input to an occluded window generally does not. |

> Native Wayland is opt-in with `CUA_DRIVER_RS_ENABLE_WAYLAND=1`; without it, Wayland sessions use XWayland routes where the app has a real X11 window.

Linux 窗口系统状态摘录：

| Environment | State |
| --- | --- |
| X11/Xorg | Supported |
| Sway (wlroots) | Supported with limits |
| niri | Supported with limits |
| GNOME/Mutter | Supported with limits |
| KDE/KWin | Experimental |
| Hyprland / Omarchy | Experimental |
| XWayland | Supported with limits |

Browser routes 摘录：

> Browser mutation always starts from an exact native `(pid, window_id)` binding.

| Surface | Proven | Limit |
| --- | --- | --- |
| Chrome and Edge on Windows | Snapshot, navigate, type, trusted background click, DOM pointer actions, dialogs, file assignment, downloads, frames, multi-tab | Elevated-integrity targets refuse. |
| Chrome on macOS | The same | Trusted pointer input stays in the background, including inactive tabs. |
| Chrome and Edge on Linux X11 | The same, except trusted pointer input | Trusted pointer returns `browser_input_trust_unavailable`; dialogs need foreground. |
| Chrome on Sway | Exact binding when compositor identity and geometry agree | Generic GNOME or KDE Wayland is read-only. |
| Electron (Windows, macOS, X11, Sway) | Typed mutation while one native window maps to one page | A second page or window invalidates the route. |
| Brave, Vivaldi, Opera, Arc | Detected, not release-accepted | Use at your own risk. |
| Tauri, WKWebView, WebKitGTK, split-process WebView2, Safari, Firefox | Browser identity and a clean refusal | Use native accessibility and pixel actions. |

> These are operating-system boundaries, not bugs; the driver refuses instead of working around them:
>
> - **Windows integrity levels:** a lower-integrity process cannot inject input into a higher-integrity (elevated) app.
> - **Standard Wayland:** an ordinary client cannot send raw input to an unfocused, occluded window. AT-SPI actions still work in the background.
> - **macOS:** off-Space SwiftUI trees, keyboard commits to minimized windows, and apps that accept only HID-tap input.

## Set permissions

> Every call, from the CLI, MCP, the SDK, or a daemon, passes the same authorization check inside the runtime before it touches the desktop. The trusted launcher configures it at startup; an agent cannot change it from a tool call, and a running daemon cannot be reconfigured (restart it).

> Every call must pass all of these layers, and each can only narrow:
>
> 1. Hard invariants, such as self-targeting and protected-host checks.
> 2. The built-in tool and risk map.
> 3. Administrator policy, `CUA_DRIVER_MANAGED_POLICY_FILE`.
> 4. User policy, `CUA_DRIVER_POLICY_FILE`.
> 5. The permission mode.
> 6. The capability manifest, when configured.
> 7. A launch grant or host decision for a residual boundary.

| Mode | Use it for | Behavior |
| --- | --- | --- |
| `standard` (default) | Local CLI and MCP use | Observation, input, isolated browsers, recording, and validated file transfer run without prompts. Attaching to a logged-in browser profile still needs a grant. |
| `bounded` | Unattended agents, gateways, embedded apps | A capability manifest is required. In-scope work is silent; everything else is denied. |
| `unrestricted` | Disposable or fully trusted machines | Cua approval checks are bypassed. No protection against prompt injection. |

> The default, `standard`, allows input to every app.（Connect your agent 文档）

> `--permission-mode unrestricted` alone fails closed. Add the two manifest flags to `standard` or `unrestricted` to narrow them too.

What `standard` allows 摘录：

| Operation | Standard |
| --- | --- |
| Observe windows, apps, and the desktop; click, type, scroll, drag | Allow |
| Driver-owned isolated browser; read page content | Allow |
| Upload, download, screenshot, record to validated paths | Allow |
| Terminate a process this runtime launched | Allow (fingerprint rechecked) |
| Attach to a logged-in Chromium profile | Needs `--grant existing-profile` or host approval |
| Terminate a foreign process; raise an OS permission prompt from a tool; legacy page mutations; unknown risky operations | Deny |

> Input that would land on a macOS security or consent prompt (an administrator password sheet, a privacy "would like to access" alert, an Accessibility or Gatekeeper warning) is refused with `security_prompt_protected` in `standard` and `bounded` mode; answering it is the user's call. Reading the prompt stays allowed. Only `unrestricted` mode lets input reach it, for disposable machines such as a VM being prepared unattended.

> A manifest is deny by default: a tool must be in `allow.tools` and every resource it touches must match. It narrows any mode and never widens one.

Manifest 资源类型摘录：

- Apps: `bundle_id` on macOS, an absolute `executable` on Windows and Linux; fields include `launch`, `windows`, `terminate`.
- Files: `read` / `write` roots, with `recursive`; `deny` absolute path prefixes win over grants and cover their whole subtree.
- Clipboard: `content_kind` takes `text`, `types`, `image`, and `file_url`.
- Desktop: `display: true` allows full-display capture and screen-coordinate input; keep `false` unless needed.
- Browser: `profiles` (`kind: isolated` or `existing_profile`) and `origins`.
- `expires_after` and `idle_timeout` are optional, but required in `bounded`.

> Test it before unattended use: an allowed call succeeds silently, the same tool against another app, origin, or path returns `bounded_resource_outside_manifest`, and an unlisted tool returns `permission_denied`.

> `cua-driver revoke --session research-1` / `cua-driver revoke --all`: Ending a session removes its grants, browser bindings, recordings, and cursor; its label stays retired until `start_session` declares it again. `revoke --all` suspends the whole runtime (calls return `authorization_suspended`) until you restart it.

## Quickstart 与接入

> - macOS 14+, Windows 10/11, or a 64-bit Linux desktop (x86_64 or ARM64) (X11 or XWayland, with AT-SPI 2)
> - An agent that supports MCP or skills, such as Claude Code or Codex
> - A desktop calculator app. On Linux, use your distribution's, such as GNOME Calculator.
>
> Run every step in the desktop session you want the agent to drive.

安装与权限命令：

```bash
# macOS / Linux
/bin/bash -c "$(curl -fsSL https://cua.ai/driver/install.sh)"
cua-driver permissions grant
```

```powershell
# Windows
irm https://cua.ai/driver/install.ps1 | iex
cua-driver autostart kick
```

> This installs Cua Driver by itself, with no Cua Spaces, no VM and no sandbox. It works on macOS 14 or later, Windows and Linux. No administrator access is needed.

> Switch on both **Accessibility** and **Screen & System Audio Recording**. If you choose **Deny**, the driver cannot see or drive your desktop. ... The driver only picks up a changed grant after a full relaunch.

检查和连接命令原文：

```bash
cua-driver status
cua-driver doctor
cua-driver call list_apps
```

> `cua-driver connect` finds Claude Code, Codex, Cursor and Factory Droid on the computer, connects each one to Cua Driver (the server name is `cua-driver`) and installs the agent skill for the ones that have a skills folder.

> For any other agent, or to see the exact setup, use `mcp-config` below.

Connect guide 摘录：

> An agent reaches Cua Driver in one of two ways: an MCP client launches `cua-driver mcp`, or a skill teaches a shell-capable agent to run `cua-driver call <tool>`. The harness owns the model and the loop; Cua Driver never calls a model API.

- 注册 MCP 的标准形状：

```json
{
  "mcpServers": {
    "cua-driver": {
      "command": "cua-driver",
      "args": ["mcp"]
    }
  }
}
```

- 客户端包括 Claude Code、Codex、Cursor、Antigravity CLI（Gemini）、OpenClaw、Hermes、Prime Agent、Factory Droid、OpenCode、ZCode、DeepSeek Harness、Qwen Code、Pi、Kimi Code、GitHub Copilot CLI、Muse Code、T3 Code 等，各有 `mcp-config` 预设或接入说明。
- 注册客户端不选择权限模式：macOS 上 `cua-driver mcp` 代理到 `CuaDriver.app` daemon，由其启动参数决定；Windows 和 Linux 由进程自身持有运行时，用环境变量或 `serve` 配置。

## Reference 工具分组

| Command group | Description |
| --- | --- |
| Apps, windows and screen | Apps and windows, window state and screenshots, the screen, and lifecycle sessions. 21 tools. |
| Click and type | Clicks, typing, keys and shortcuts, element values and the clipboard. 9 tools. |
| Pointer, cursor and browser | Drag, scroll and move the pointer; the agent cursor; web pages and browser input. 24 tools. |
| Batch, recording and settings | Run several actions in one call, record and replay trajectories, and configuration and maintenance. 14 tools. |
