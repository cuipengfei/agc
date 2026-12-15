# Rusty Teams Performance Issues, PR #635, and Official Teams RAM Baseline

> Source: https://github.com/danieldaeschle/rusty-teams/issues/428; https://github.com/danieldaeschle/rusty-teams/pull/635; https://github.com/danieldaeschle/rusty-teams/issues/75; https://github.com/danieldaeschle/rusty-teams/issues/359; https://github.com/danieldaeschle/rusty-teams/issues/628; https://www.windowslatest.com/2026/06/11/microsoft-claims-ms-teams-is-more-responsive-now-but-it-still-eats-your-pcs-ram-doing-nothing/
> Collected: 2026-12-15
> Published: 2026-12-15

## Issue #428: Headless Browser RAM Consumption on Linux and macOS

- URL: `https://github.com/danieldaeschle/rusty-teams/issues/428`
- State: OPEN (updated 2026-12-15)
- Title: `Bug: Headless browser (firefox or chrome) is kept running even after successful sign-in consuming lot of RAM`

### Codebase Analysis (contributor `bpresles`, `main` at `117bd5e9`)

- Reported symptom: the headless browser stays running at 700 MB – 1 GB+ RAM on macOS and Linux.
- Three compounding causes identified:
  1. **Full Teams SPA reloaded after sign-in**: `crates/app/src/linux_browser.rs` (`hide_after_login`) stops the visible login window and launches a fresh headless browser directly on `https://teams.cloud.microsoft/`.
  2. **Tab parking (`robots.txt`) only runs on Linux + Chromium**: `linux_park::spawn` is guarded by `cfg!(target_os = "linux") && browser.bidi().is_none() && !personal` (ADR 0022).
     - On **macOS** (Chromium & Firefox) and **Linux + Firefox (BiDi)**, the tab is never parked, so the full Teams SPA stays resident in RAM indefinitely.
     - On **Linux + Chromium**, parking drops memory to ~200–350 MB (without sending `Memory.simulatePressureNotification` like Windows does) and never exits the browser processes.
  3. **No idle "Sleep" mode on Linux/macOS (unlike Windows WebView2)**:
     - Windows has a two-stage `Park (60 s)` -> `Sleep (180 s)` lifecycle (`crates/webview/src/sleep.rs`, `host.rs`) that closes the WebView2 controllers/environment completely (**0 MB**) and recreates them on `robots.txt` on demand.
     - On Linux/macOS, `Watchdog` keeps `wanted = true`, polls every 500 ms, and immediately restarts the browser if it exits.
- Browser-dependent calls remaining in Work mode:
  - Cookie-less calls still routed through page fetch (e.g., AMS image download/upload in `crates/chatsvc/src/ams.rs`, `NativeTrouter::token`, Trouter host discovery, `SkypeTokenTransport`, `body_tokens`, `/trap/tokens`, `/fabric/`, and Copilot on explicit user action).
  - Hourly access-token refreshes (`crates/session/assets/fetch.js`).
  - 24-hour silent session renewal / CAE / MFA / Linux broker SSO requiring `ESTS` cookies.

### Contributor Measurement on macOS (`vasanth064`)

- Environment: macOS 27.2, Brave as the managed browser, work account.
- **Unparked on `0.9.0` after 16 h**: app + browser **1,311 MB** footprint, **695 MB** of it the Teams renderer.
- **With the Linux park loop turned on for macOS**: **379–454 MB** over 76 minutes; connection stayed Online the whole time with no log errors.

## PR #635: Enable Tab Parking on macOS

- URL: `https://github.com/danieldaeschle/rusty-teams/pull/635`
- Title: `perf(browser): the hidden Teams page unloads when idle on macOS`
- State: MERGED (`2026-12-15T08:24:20Z` / 2026-12-15)
- Scope: lifts the `cfg!(target_os = "linux")` guard for Chromium Work browsers on macOS (ADR 0042 extends ADR 0022). Merged after `v0.9.0` (2026-12-14) and after `v0.10.0-nightly.202612141742` (2026-12-14T18:10:03Z). Does not touch Firefox, Personal (`teams.live.com`), cookie-less calls, or browser sleep.

## Other Performance Issues

- **Issue #75** (`https://github.com/danieldaeschle/rusty-teams/issues/75`, CLOSED, `status: changes requested`, `platform: macos`): `Performance: Extremely slow on video calls and screen sharing` — reported "Your network is slow" on fast Ethernet and MacBook Air slowing down and throttling during screen sharing on macOS.
- **Issue #359** (`https://github.com/danieldaeschle/rusty-teams/issues/359`, OPEN, `platform: linux`): `Feature: run camera background compositing on the GPU on Linux` — indicates camera background compositing runs on CPU on Linux.
- **Issue #628** (`https://github.com/danieldaeschle/rusty-teams/issues/628`, OPEN, `status: accepted`): `perf(sidebar): loading older chats from the API is very slow` — scrolling to the bottom of cached chats (beyond ~50 conversations) triggers `/v1/users/ME/conversations?pageSize=50` and takes several seconds with a spinner.

## Official Microsoft Teams Desktop RAM Baseline

- Source: Windows Latest (`https://www.windowslatest.com/2026/06/11/microsoft-claims-ms-teams-is-more-responsive-now-but-it-still-eats-your-pcs-ram-doing-nothing/`, published 2026-06-11) and IT之家 summary (`https://www.ithome.com/0/962/827.htm`, 2026-06-11).
- Test setup: fresh Microsoft Teams from Microsoft Store on a 32GB RAM Windows PC, signed in with a new Microsoft account with no pending notifications or conversations.
- Measured results:
  - Idle: **963 MB** across **8** WebView2-related processes (described in headlines as up to ~1GB doing nothing).
  - Active call: climbs up to **2 GB**.
