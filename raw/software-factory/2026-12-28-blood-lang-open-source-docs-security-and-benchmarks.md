# Blood Language: Open-Source README, Security Policy, Packages & Benchmark Audits

> Source: https://github.com/anomalyco/blood ; https://github.com/anomalyco/blood/security ; https://hol.org/blog/blood-packages ; https://nexuain.com/blog/blood-comparativas-rendimiento ; https://github.com/anomalyco/hex/issues
> Collected: 2026-12-28
> Published: 2026-12-27

## Repository Snapshot & README (https://github.com/anomalyco/blood, snapshot 2026-12-28)

- Repository: `anomalyco/blood` ("A stupidly fast language for building anything."), website `blood-lang.org`, MIT license.
- Snapshot metrics (2026-12-28): `17.8k` stars, `732` forks, `5,288` commits, `7` tags/releases, latest release `v0.0.25` (published `2026-12-27`), `15` contributors including `@kitlangton` and `@thdxr`.
- Issues and contribution policy: "Bug reports and ideas are welcome in issues. We're not taking outside pull requests. Report security problems privately."
- Top-level warning: "Blood is early pre-alpha and will change a lot, with no backward compatibility before 1.0. The ownership checker has known gaps. The cryptography and TLS are unaudited. Do not use them in production."
- Core description: "Blood is a systems programming language. It compiles to native code and WebAssembly."
- Incremental checks: "blood check reuses earlier results, and blood test skips tests whose results can't have changed. In Blood's own 3.6 million lines, checking a one-line change to a compiler function took about 0.2 seconds."
- Easy to test / typed effects: "Functions list the services they use, such as the file system or the clock, so tests can replace them. The compiler resolves service calls at compile time. Property-based testing runs a test with generated input and shrinks failures to small examples. Model checking tests a condition in every reachable state of a finite model, using the verify library."
- Memory safety: "Blood checks ownership at compile time, with no garbage collector and no lifetime parameters."
- Structured concurrency: "Tasks can race, run in parallel or have a time limit. A scope waits for all of its tasks before it returns."
- Compile-time code generation: "@derive generates JSON, command-line and HTTP code."
- Small WebAssembly: "Our benchmark module is 25% to 27% smaller than the Rust version after gzip compression."
- Platforms:
  - macOS 15+ on Apple Silicon (needs Xcode Command Line Tools)
  - Linux x86-64 (needs glibc 2.27+, Clang 16+, Intel Haswell or AMD Zen CPU or newer)
  - Linux arm64 (needs glibc 2.27+, Clang 16+, AWS Graviton2 or Raspberry Pi 5 CPU or newer)
  - Windows 10/11 x86-64 (Experimental throughout `0.x`)
  - Older CPUs: `BLOOD_CPU=generic`; WebAssembly builds need `wasm-ld`.
- Cache & toolchain pinning: "On macOS and Linux, blood update installs the latest release, and Blood downloads the compiler version a project pins if you don't have it. On Windows, run the installer again. Blood sends no usage data and never checks for updates by itself. Starting in v0.0.23, Blood keeps its cache outside your projects, in ~/.cache/blood (%LOCALAPPDATA%\blood\cache on Windows)."
- CLI tools & editors: "The blood command builds, checks, lints, tests, benchmarks and profiles code. It also manages packages and includes a language server. Editor support covers VS Code, Zed, Neovim and Sublime Text."
- Repository layout: `examples/` (small programs), `apps/` (applications including `bgrep`, `bfd`, `bjq`; earlier 2026-12-21 README also listed `bdu`, `bawk`), `std/` (standard library), `pkg/` (first-party packages), `editors/`, `compiler/` (self-hosting compiler), `bench/wasm/`, `skills/blood/` (instructions for coding agents), `package.blood`, `workspace.blood`.
- First-party libraries in `pkg/` (and `std.compress`):
  - Apps and terminals: `ui`, `tui`, `terminal`, `vt`, `motion` (browser apps use `ui.web`)
  - Databases: `sql`, `bsqlite` (SQLite implementation written in Blood), `pg` (PostgreSQL client), `redis`, `kv`
  - Networking and monitoring: `http` (with `@derive(http.Api)` generating router + client and `http.Call.Loopback` in tests), `grpc`, `jsonrpc`, `otel`, `metrics`
  - Data formats: `toml`, `yaml`, `csv`, `cbor`, `msgpack`, `proto`, `md`
  - Compression and archives: `std.compress` (`deflate`, `gzip`, `zstd`), `lz4`, `xz`, `snappy`, `zip`, `tar`
  - Text: `regex`, `diff`, `fuzzy`, `syntax`
  - Images, audio and math: `image`, `audio`, `color`, `math`
- Official README code examples:
  - Service replacement in tests: `fn page_size() -> u64 needs { std.sys.Fs }` tested with `provide { std.sys.MemFs }` and `std.sys.write_text("page_size.txt", "50\n")?`.
  - Property-based testing with shrinking: `fn page_count(rows: u64) -> u64 { rows / 25 }` with `test "all rows fit on the pages" (seed: u64, mut random: std.Tape)` using `let rows = random.pick(1000)` and `assert page_count(rows) * 25 >= rows`. README note: "With seed 0, blood test shrinks the input from 535 rows to 1 row. Running the printed --replay command shows assertion_failed: 0 < 1."
  - Structured concurrency with deterministic scheduler: `provide { std.tasks.Tasks.Deterministic }` with `race` between `std.time.millis(40)` and `std.time.millis(10)`.

## Security Policy & Advisories (https://github.com/anomalyco/blood/security, `.github/SECURITY.md`, snapshot 2026-12-28)

- Memory safety & `std.Unsafe`: "Memory safety: unsafe memory operations need std.Unsafe. Only std, the compiler and local packages that declare ffi can use it. Packages you download can't, even with allow_ffi, so their Blood code can't create or dereference arbitrary raw pointers. Safety also depends on the compiler, the runtime, std, LLVM and any native code you link."
- Ownership checker gaps: "Known gaps: the ownership checker is early pre-alpha and still accepts some unsafe programs."
- Package capabilities & FFI: "Native code is trusted: the compiler refuses a package you download if it needs a host service, such as files or the network, or native code that you haven't granted. In your own workspace, caps limits a package only if that package's own package.blood sets it, and it doesn't limit services that a caller passes in. allow_ffi: true lets a package run native code with all of your program's privileges. It is not a sandbox."
- Runtime contracts (not proofs): "Contracts: requires and ensures are checked while the program runs. They are not proofs."
- Hash map default: "Hash maps: use std.SecureMap for untrusted keys. std.Map has a predictable hash."
- Unaudited cryptography and TLS: `std.crypto`, `BLAKE3` in `std.hash`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`, `pkg/tls`, `pkg/tls/io`, `pkg/http/tls`. "For a production server, handle TLS in front of Blood with Caddy, nginx, HAProxy or Cloudflare, or link an audited native library. blood update downloads with curl or gh, not pkg/tls." CI constant-time test gaps: `arm64` has no dynamic constant-time test, `--dev` builds have no constant-time tests, Argon2 is outside these checks.
- Seven published GitHub Security Advisories by `kitlangton` (published ~15 hours before 2026-12-28 snapshot, i.e., `2026-12-27`):
  - High: `GHSA-hx98-jqvw-jc2w` (`blood check` in a cloned repo can write through a planted link into the user's own files)
  - High: `GHSA-jg86-mxm3-g2xj` (Building a cloned repo can run its author's code through an `@rpath` linker file)
  - High: `GHSA-6hgx-547f-566m` (A fetched package can replace trusted runtime helpers and corrupt unrelated application memory)
  - Moderate: `GHSA-6hmg-c4g4-8mvr` (With native compile-time code turned on, `blood check` runs code from the checkout)
  - Moderate: `GHSA-xmp2-4vp4-q4ch` (A Git dependency pinned to a commit can get another commit's files)
  - Moderate: `GHSA-rwhq-j9vj-42q8` (A package named `objc` can share unsynchronized memory between threads)
  - Moderate: `GHSA-fpr7-g92f-9774` (When `main` fails, Blood prints private fields and `std.Redacted` values)

## Packaging Ecosystem (https://hol.org/blog/blood-packages, 2026-12-27)

- Manifest files: one `package.blood` per package, with `workspace.blood` grouping members; lock file tracks resolved versions.
- Community directory: `hol.org/blood-lang`, run by HOL, with scores from a nightly scanner (index/directory, not a central hosted package registry).
- Blood package guide covers manifest, sources, `caps`, `grants`, `blood pkg`, publishing, and toolchain pinning; `v0.0.25` published `2026-12-27`.

## Benchmark Review & Third-Party Replication (https://nexuain.com/blog/blood-comparativas-rendimiento, 2026-12-24; YouTube breakdown of JP Caparas / Sulat, 2026-12-25)

- Build times (`bench/receipts/build.json`, `2026-12-17`, BLOOD `0.0.5`): cold `cargo build --release` took `96.38 s`; incremental `cargo build --release` took `52.27 s`.
- BVR-41 runtime receipt (`0.0.5`, marked by the project as a dated historical record pending rerun): geometric mean `0.894×`, BLOOD wins `26 of 41` cases against tuned Rust libraries with `mimalloc` (`529.73 ms` for BLOOD vs `570.92 ms` baseline). Largest loss: `u64_to_str` (`75.03 ms` for BLOOD vs `47.03 ms` for mimalloc baseline, `1.595×` slower).
- CSV benchmark (`2026-12-17`, BLOOD `0.0.5`, single core Linux x86-64, `251.7 MB` CSV across `5` workloads, `pkg/csv` with no unsafe code vs Rust parsers compiled with `x86-64-v3`): `8.54×` faster than naive Rust (`Vec<String>` + UTF-8 validation, `1,560.87 ms`), down to `1.17×` against a Rust implementation using the same algorithm; `bcsv --no-headers` count tool `4.94×` faster than `rust_csv_cli` (`106.29 ms` vs `524.90 ms`).
- WebAssembly size receipt: `52,093 bytes` vs `71,464 bytes` (`wasm-opt -Oz`), `25%` to `27%` smaller compressed across `6` workloads (receipt notes: "This compares these six workloads, not every program").
- Third-party B-tree replication by JP Caparas / Sulat (`2026-12-23`, BLOOD `0.0.19`, `4`-core `16 GB` RAM Ubuntu 24 cloud VM): six AI models ported Rust `bbtree` to Blood within a `40`-minute limit; `2` of `6` Blood versions beat the original Rust implementation. When Sulat had those two winning designs faithfully ported back to Rust, Opus's tree ran at similar speed in both languages, while Astra's split by key type (Blood roughly `15%` faster on numeric keys, Rust `1.8` times faster on text keys). Sulat also measured `bjq` at `1.2×` vs `jq` (compared to `3.9×` attributed to Anomaly) and noted `bgrep` homepage numbers came from an Apple M5 Max without published methodology.

## Real-World Dogfooding: Blood Hex Public Beta (https://github.com/anomalyco/hex/issues, snapshot 2026-12-28)

- Active user bug reports on `anomalyco/hex` confirm Blood Hex (`4.0.0-beta.8`, `4.0.0-beta.9`) is running in public beta across macOS, Linux (KDE Plasma Wayland / X11 / Vulkan), and Windows.
