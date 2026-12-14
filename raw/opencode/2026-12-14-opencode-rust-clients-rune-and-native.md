# OpenCode Rust Client Transition (opencode-rune, opencode-native) & Anomaly/Blood Context

- Sources:
  - https://github.com/anomalyco/opencode/releases
  - https://github.com/anomalyco/opencode-rune
  - https://github.com/kitlangton
  - https://www.ycombinator.com/companies/opencode
  - https://effect.website/podcast/episodes/effectifying-opencode-with-kit-langton
  - https://note.com/noptium/n/ne56c3a66f038?hl=en
  - https://thenewstack.io/opencode-browse-rust-rewrite/
  - https://www.reddit.com/r/opencode/comments/1yiw7wh/is_opencode_written_in_ts/
- Published: 2026-11-07 to 2026-12-12
- Collected: 2026-12-14

## Anomaly Team & Blood Attribution

- Anomaly (`github.com/anomalyco`) is the company behind OpenCode, SST (`sst.dev`), OpenNext, OpenAuth, and `models.dev`. Founders include Jay V (CEO), Frank Wang (CTO), Dax Raad (`@thdxr`), and Adam Elmore.
- Kit Langton (`@kitlangton` on GitHub and X) is a software engineer at Anomaly working on OpenCode (featured on the Effect podcast on 2026-06-19 discussing "Effectifying OpenCode"; quoted as "Kit Langton, Software Engineer, OpenCode" on Google AI Studio's 2026-12-09 page; pins `anomalyco/opencode` on GitHub).
- On 2026-11-07, Kit Langton announced the programming language `blood` (`blood-lang.org`) on X, stating: "My goal is for most of anomaly's software to be rewritten in blood within 6 months time." Described design goals include faster than Rust, effect systems, metaprogramming, zero-cost worktrees, semantic merging, and SQLite-stored content-addressable code (website listed "Soon" at announcement time; no public release yet).

## OpenCode Language Split: TS Server + Rust Clients

- OpenCode was originally written in Go, then rewritten in TypeScript to use Vercel's AI SDK for provider integration; the core background server remains TypeScript.
- In late November to December 2026, Anomaly accelerated Rust rewrites across clients and tooling:
  1. **Desktop client (`anomalyco/opencode-rune`)**: OpenCode Desktop rewritten from scratch in Rust on the native GPU-rendered UI framework `Rune` (macOS, Windows, Linux, and browser via WebGPU; Windfoil GPU text, lazy CEF sidecar, Ghostty-VT terminal tabs, Psychoscript JS plugins hot-reloaded via `--plugin-hot`).
  2. **Terminal TUI preview (`opencode-native` / `cli-rs`)**: Separate preview releases in `anomalyco/opencode/releases` (e.g., `cli-rs-v0.1.0-preview.3`, Dec 9–12, 2026). Release notes state:
     - "opencode-native is a new terminal client for OpenCode, written in Rust. It looks and works like the opencode TUI and uses the same server, which is included in the download."
     - "This is a preview. We have run it on Linux x64."
     - "Keep the two programs together. The folder also holds a program called opencode, the server this client needs. Leave it there, and link only opencode-native. Do not copy the files into the folder of an OpenCode you already have: that would replace your opencode."
     - "First update your opencode to v2.5.1 or later, and close any OpenCode windows you opened before that. This download includes opencode 2.5.1."
     - "You can use both. They share your sessions, settings and background server, so you can switch between them at any time."
  3. **Browser tool**: In November 2026 (reported 2026-11-16 on The New Stack), Dax Raad rewrote OpenCode's `Browse` automation tool in Rust.
- Because the Rust client crates in `anomalyco/opencode` grew large by byte count, GitHub's repository language indicator now displays `Rust` for `anomalyco/opencode` (233k stars) even though the core server remains TypeScript.

## Local Machine Check (2026-12-14)

- Command output:
  - `where opencode` → `/home/cpf/.bun/bin/opencode`
  - `opencode --version` → `opencode v2.5.1`
- Status: standard Bun-installed TypeScript OpenCode v2.5.1, not the separate `opencode-native` Rust TUI preview; meets the `v2.5.1 or later` prerequisite for running `opencode-native` side by side.
