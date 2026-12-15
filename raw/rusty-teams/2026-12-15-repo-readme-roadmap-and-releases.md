# Rusty Teams Repository Metadata, README, ROADMAP, and Releases

> Source: https://github.com/danieldaeschle/rusty-teams (GitHub API repo view, README.md, ROADMAP.md, Releases v0.9.0 / v0.10.0-nightly.202612141742)
> Collected: 2026-12-15
> Published: 2026-12-15

## Repository Metadata (gh repo view, 2026-12-15)

- Repository: `danieldaeschle/rusty-teams`
- Homepage: `https://danieldaeschle.github.io/rusty-teams/`
- Description: A fast, native Microsoft Teams chat client.
- Primary language: Rust
- License: MIT License
- Topics: `artcraft`, `gpui`, `ms-teams`, `rust`
- Created: `2026-10-07T16:00:48Z` (2026-10-07)
- Pushed: `2026-12-15T12:04:05Z` (2026-12-15)
- Stars: 1435
- Forks: 174
- Archived: false

## README Excerpts

- Tagline: A native Microsoft Teams client, written in Rust. Runs on Windows, Linux and macOS. Just sign in.
- UI framework: GPUI (`https://www.gpui.rs/`), Rust 2024 edition.
- Disclaimer: Unofficial, not affiliated with Microsoft. It uses the same web APIs as the Teams web app, which can change at any time.
- Install & sign-in:
  - Works in company tenants: just sign in with your work account. Nothing to register, it uses the Teams web app your account may already use.
  - Starts from a local cache, then syncs live over the Teams realtime socket.
  - Never sees your password. The Microsoft session stays in the sign-in browser profile; Google Calendar refresh tokens go to the OS keyring.
  - Nightly builds of `main` are pre-releases tagged `v<next version>-nightly.<date>`.
- Architecture & how it works:
  - Rusty Teams signs in through a hidden Teams web page (`teams.cloud.microsoft`) with its own profile (WebView2 on Windows, headless Chrome/Chromium or Firefox-family browser via CDP / WebDriver BiDi on Linux and macOS) and borrows that page's MSAL tokens for its API calls.
  - `crates/session/assets/fetch.js` picks the matching token from the page's MSAL cache and refreshes it when needed.
  - Rust sends requests directly and keeps access tokens in memory only, never logged. The Microsoft session persists in the sign-in browser profile: its MSAL cache is on disk and its cache-key cookie is kept for 90 days (`crates/session/src/msal_key.rs`). `TEAMS_PAGE_FETCH=1` sends everything through the page instead.
  - The Trouter socket is opened from Rust too, so the page can stay parked during a call.
  - Data flow: UI renders from SQLite cache at startup; `core` fetches chats and channels from Microsoft Graph with delta queries, pins and folders from the chat service (`ic3`); `chatsvc` keeps the Trouter socket open; local FTS5 index searches cached messages; `calling` handles native calls with Teams signaling, SDP translation, and `libwebrtc` audio and video; `mcp` provides an optional local MCP server (off by default, default port 40615) that lets coding agents read allowed chats and propose replies/reactions without auto-sending.

### Platforms Table (from README.md)

| Dimension | Windows | Linux | macOS |
|---|---|---|---|
| Download | `.exe` (x64, ARM64) | `.tar.gz`, AppImage, deb, rpm, Arch package, Flatpak | `.app` (Apple Silicon, macOS 14+) |
| Sign-in | Embedded WebView2 | Your browser, headless | Your browser, headless |
| Tray | Yes | StatusNotifierItem | Menu bar |
| Updates | Download in the background, restart when idle | Asks, when installed under `~/.local`. Flatpak does not check | Opens the release page |

- Linux details:
  - On first start the app offers to install itself to `~/.local/share/rusty-teams/teams` and add a menu entry.
  - Tray works with any StatusNotifierItem host (KDE Plasma natively, GNOME with the AppIndicator extension, Quickshell bar on Hyprland), including Flatpak.
  - Screen sharing on Wayland uses the desktop ScreenCast portal (KDE, GNOME, Hyprland).
  - On Linux, an identity broker on the session bus (Intune broker or Himmelblau) provides SSO for Chromium browsers.
- Build from source notes: `scripts/build-macos.sh` supports Apple Silicon and Intel Macs (`MACOS_TARGET=x86_64-apple-darwin`) with Xcode CLT.

## Releases (v0.9.0 and latest nightly)

- Latest stable release: `v0.9.0`, published `2026-12-14T07:34:23Z` (2026-12-14).
- Latest nightly pre-release observed: `v0.10.0-nightly.202612141742`, published `2026-12-14T18:10:03Z`.
- `v0.9.0` assets:
  - Linux: `rusty-teams-0.9.0-linux-amd64`, `rusty-teams-0.9.0-linux-amd64.sig`, `rusty-teams-0.9.0-linux-amd64.tar.gz`, `rusty-teams-0.9.0-linux-x86_64.AppImage`, `rusty-teams-0.9.0-linux-x86_64.AppImage.zsync`, `rusty-teams-0.9.0-linux-x86_64.deb`, `rusty-teams-0.9.0-linux-x86_64.flatpak`, `rusty-teams-0.9.0-linux-x86_64.pkg.tar.zst`, `rusty-teams-0.9.0-linux-x86_64.rpm`
  - macOS: `rusty-teams-0.9.0-macos-arm64.zip` (Apple Silicon only; no Intel macOS prebuilt asset)
  - Windows: `rusty-teams-0.9.0-windows-amd64.exe`, `rusty-teams-0.9.0-windows-amd64.exe.sig`, `rusty-teams-0.9.0-windows-arm64.exe`, `rusty-teams-0.9.0-windows-arm64.exe.sig`

## ROADMAP.md Excerpts (Feature Parity)

- Overall parity: 87 % (103 done, 23 partial, 6 missing of 132). Partial counts half.

| Area | Parity | Done | Partial | Missing |
|---|---|---|---|---|
| Sign-in and app | 94 % | 7 | 1 | 0 |
| Chat list | 100 % | 10 | 0 | 0 |
| Reading | 98 % | 19 | 1 | 0 |
| Writing | 100 % | 15 | 0 | 0 |
| Message actions | 100 % | 5 | 0 | 0 |
| Channels | 100 % | 7 | 0 | 0 |
| Notifications | 100 % | 9 | 0 | 0 |
| Search and navigation | 100 % | 6 | 0 | 0 |
| Presence and people | 100 % | 4 | 0 | 0 |
| Look and settings | 100 % | 5 | 0 | 0 |
| Calls and meetings | 63 % | 17 | 20 | 6 |

- The 6 Missing features (all in Calls and meetings):
  1. Give and take control
  2. Breakout rooms (organizer)
  3. Merge calls
  4. Dial-in numbers in meeting info
  5. Hide my name in captions
  6. End-to-end encrypted 1:1 calls
- Notable Partial caveats:
  - Incoming call (ring, accept, decline) and 1:1 / group calls: built, not yet rung or tried live with a second person.
  - Backgrounds (on-device MediaPipe selfie segmentation) and Camera effects: checked with still photo / synthetic frames / unit tests, not yet checked on a real camera.
  - Google Calendar accounts, Calendar view, Schedule a meeting, Pre-join screen, Guest orgs background toast, Sign out live flow, Firefox BiDi full Teams sign-in: marked Partial with live verification still pending on one or more platforms.
- Out of scope (explicitly excluded from roadmap):
  - Personal apps in the app bar
  - Copilot in meetings, intelligent recap, AI notes, Facilitator, Interpreter
  - Teams Premium features (translated captions, watermark, E2EE meetings, templates, branding)
  - Phone system: dial pad, park, forwarding, voicemail, delegation, queues
  - PowerPoint Live, annotation, polls, Q&A, Whiteboard editing, Live Share, meeting apps
  - Together mode, speaker coach, avatars
  - Webinars, town halls
