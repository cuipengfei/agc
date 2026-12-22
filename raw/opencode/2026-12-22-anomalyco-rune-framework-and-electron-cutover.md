# Anomaly Rune: Native GPU Rust UI Framework, Headless Agent Verification, and OpenCode Electron Cutover

> Source: https://github.com/anomalyco/rune (`README.md`, `PLAN.md`, `ELECTRON.md`, `crates/rune/README.md`, `crates/rune-kit/README.md`); https://github.com/anomalyco/opencode-rune; https://github.com/anomalyco/opencode/pull/70567
> Collected: 2026-12-22
> Published: 2026-10-22 (repo created) / 2026-12-13 (OpenCode PR #70567 merged)

## Repository Snapshot (2026-12-22)

- Repository: `anomalyco/rune` (Rust, MIT License, default branch `dev`, created `2026-10-22`, `13,918` stars, `619` forks, `221` open issues, updated `2026-12-22`).
- Companion desktop client: `anomalyco/opencode-rune` (created `2026-11-04`, `2,947` stars, `189` forks, MIT).
- OpenCode cutover: `anomalyco/opencode#70567` ("delete electron and welcome opencode rune", authored by Hona, merged `2026-12-13`, `+1324927 -709476` lines across `8062` files).
- Distribution & maturity: pre-release; supported installation pins a git `rev` of `dev` (`dev` is never rewritten), zero vendored crates and no `[patch.crates-io]` entries required. Maintainers also publish 30-crate `0.0.0-dev.N` snapshots under `rune-ui` on crates.io.
- Contributing model (`README.md`): "We don't take pull requests. Have your agent open an issue describing the bug or idea, and our agents usually turn it around fast."

## What Rune Is & Architecture (`README.md`, `PLAN.md`, `crates/rune/README.md`)

- Overview: Native GPU-rendered Rust UI framework (Rust 2024) targeting `6` platforms — **macOS, Windows, Linux, iOS, Android, and Web** — with its own renderer, text pipeline, layout store, state model, analytic springs, and native platform bridges, built for `120 Hz` feel and headless agent authoring/verification.
- Design direction: "Native behaviour, unified look." Apps define token-driven visuals (`rune-kit` components + brand-free semantic tokens, with `themes/opencode` as reference theme) rather than imitating per-OS widgets, while preserving native IME, accessibility, windowing, clipboard, menus, trays, and scroll momentum.
- Technical stack & current vs Target status (`PLAN.md`):
  - **GPU & Renderer**: Native Apple Metal backend (`metal-backend`, `objc2-metal` via `wgpu::custom`) by default on macOS; `wgpu` on Windows, Linux, web, Android, and default iOS. Single instanced 128-byte uber-quad SDF pass + R8 glyph atlas + GPU outline text (`Windfoil`, `Slug`, `Lcd`); inline soft-edge clips; optional Apple `NSGlassEffectView` / Windows Mica / Wayland blur underlays. **Target (not yet built)**: `vello_gpu` sparse strips for complex vector art.
  - **Text & Editing**: First-party `rune-text` + HarfRust + skrifa with two-tier shape/rewrap cache (`FontSmoothing::On` CoreGraphics port on macOS/Mac web, `WindfoilChromium` elsewhere); `TextEdit` (`rune-edit`: rich marks, blocks, pills, multi-caret, undo) + native IME bridges across macOS, Windows, Wayland, Android `InputConnection`, iOS `UITextInput`, web `<textarea>`. **Target**: rope/`sum_tree` backing, iOS magnifying loupe UI, Writing Tools.
  - **Layout & State**: Taffy (flex, grid, block) + `virtual_rows` virtualization; plain Rust state `S`, keyed retained `El` tree (no view macros), queued `&mut S` handlers, `Live<T>` bindings, explicit `rune::machine` state machines.
  - **Animation**: Analytic spring tracks (`Spring::new(duration, bounce)`) sampled on the UI thread by default today (plus opt-in `El::retained_layer` worker presentation); **Target**: general dedicated display-link render thread over a command channel.
  - **Accessibility & Headless Agent Loop**: AccessKit (NSAccessibility, UI Automation, AT-SPI, Android TalkBack, iOS VoiceOver) + web DOM mirror, shared with headless agent `--tree` inspection. Every app runs headless (`--snap` needs no display server) to render PNGs, dump the element tree, advance a virtual clock, and run scripted input; scalar CPU reference renderer (`crates/rune-ref`) and CoreText/Storybook diffs validate GPU shaders and text pipelines.
  - **CLI & Hot Reload**: `rune-cli` (`rune new`, `rune dev`, `rune bundle`, `rune check`, `rune doctor`); desktop hot reload via `subsecond::HotFn` and `rune-psychoscript`. **Target**: `<= 100 ms` live token/literal reload without recompile and iPhone split-process dev mode.
- Motivation (`PLAN.md`, citing `research/01-gpui-zed-warp.md` and `02-rust-ui-ecosystem.md`): existing Rust UI stacks hit four ceilings — lack of isolated group opacity / pyramid backdrop blur / synced native glass underlays; main-thread view re-execution stalling 120 Hz animation; weak overlay/HUD/launcher shell control; uncalibrated grayscale glyphs and uncached reshaping.

## Replacing Electron (`ELECTRON.md`)

- Single native process replaces Electron's Node main process + Chromium renderer processes, eliminating `ipcMain`/`ipcRenderer`/`contextBridge`/preload serialization boundaries. UI handlers mutate `&mut S` directly; blocking I/O runs on `rune::task::spawn` or `rune::Latest` and pushes updates via `AppHandle::update`.
- Feature coverage verified against `dev`:
  - **Exists**: multi-window (shared or independent state), frameless/custom titlebars, window geometry persistence, quit/reopen lifecycle, system tray, OS notifications, jump lists, global shortcuts, rich clipboard + expiring secret copy, inbound/outbound file drag-and-drop, native file/message dialogs, shell open/reveal, native theme, power events & keep-awake, login items, OS credential storage (Keychain / Credential Manager / Secret Service), printing + PDF 1.4 encoding, cross-OS atomic self-updater (`rune-update` with Ed25519 manifest signing and binary deltas), signed packaging/notarization (`rune bundle` producing macOS `.app`/`.dmg`, Windows MSIX/zip, Linux `.deb`/AppImage).
  - **Partial / gaps**: native application menus and context menus unsupported on Linux and web (tracked in `#5273`); runtime URL scheme registration unsupported on Linux/unbundled macOS; Windows `open-file` forwarding & macOS Dock `TaskbarProgress` tracked in `#5273`; `El::native_view` (hosting app-owned `WKWebView`/WebView2) lacks a Linux backend (`#412`); panic recovery exists (`App::recover_panics`), but native crash minidump capture/upload is not built in (`#5273`).
- Measured memory footprint on Windows 11 (`examples/hello-floor`, one window with text, private working set read after 8 seconds):
  - `RUNE_CPU_FIRST=only` (CPU painter only, no D3D12 device): `9.5 MB` (Intel Iris Xe) / `9.7 MB` (NVIDIA RTX 3080 Ti).
  - Default GPU window (Direct3D 12): `22.2 MB` (Intel Iris Xe) / `69.6 MB` (RTX 3080 Ti); bare frameworkless D3D12 frame takes `5.4 MB` (Intel) / `60.2 MB` (RTX), making Rune's own share `~9.4–16.8 MB`.
- Linux packaging note (`crates/rune/README.md`): dynamically loads `libxkbcommon.so.0` and `libwayland-client.so.0` via `dlopen`; falls back to `CpuPainter` when no Vulkan driver is present.
