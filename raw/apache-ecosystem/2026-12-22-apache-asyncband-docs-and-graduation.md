# Apache Asyncband: Repository Docs, Website Data, Migration Guide, and Graduation Notes

> Source: https://github.com/apache/asyncband (`README.md`, `DESIGN.md`, `asyncband/Cargo.toml`, `SECURITY-THREAT-MODEL.md`); https://github.com/apache/asyncband-site (`src/components/landing/data.ts`, `blog/2026-10-15-tokio-field-map.md`, `blog/2026-10-14-choosing-the-right-primitive.md`, `src/pages/community/maturity.md`); https://incubator.apache.org/projects/asyncband.html; https://www.tisonkun.io/posts/apache-asyncband-graduation/; https://github.com/fast/fastpool
> Collected: 2026-12-22
> Published: 2026-12-15 (ASF graduation) / 2026-11-30 (v0.8.1 release)

## Repository & Release Snapshot (2026-12-22)

- Repository: `apache/asyncband` (Rust, Apache-2.0, 338 stars, 69 forks, 25 open issues, updated 2026-12-22)
- Website: `https://asyncband.apache.org/` (`apache/asyncband-site`)
- Crate: `asyncband` on crates.io, version `0.8.1` (released `2026-11-30`), MSRV `1.86.0` (patch releases preserve MSRV; increases happen only in minor or major updates)
- Predecessor repositories:
  - `fast/mea`: started in October 2024 by Zili Chen (`tison`) while writing server startup and shutdown logic for ScopeDB; initial release had `WaitGroup`, `Latch`, and `Semaphore`. Renamed to Asyncband during ASF Incubator proposal review because `mea` has an awkward slang meaning in Spanish.
  - `fast/fastpool`: archived (`DEPRECATED: use asyncband::pool for runtime-agnostic async object pools.`, 40 stars).
- Incubation & Graduation timeline (`https://incubator.apache.org/projects/asyncband.html`):
  - `2026-08-16`: VP, Brand approved the Apache Asyncband name (`PODLINGNAMESEARCH-257`).
  - `2026-08-18`: Project enters ASF Incubator.
  - Releases during incubation: `0.7.2` (`2026-09-11`, RM Zili Chen / `tison`), `0.7.3` (`2026-09-29`, RM Haixu Ouyang / `orthur`), `0.7.4` (`2026-10-25`, RM Bohao Zhang / `iqwqi`), `0.8.0` (`2026-11-16`, RM Yijun Zhao / `ariesdevil`), `0.8.1` (`2026-11-30`, RM Zili Chen / `tison`).
  - `2026-11-27`: Community graduation vote passed.
  - `2026-12-07`: IPMC graduation vote passed.
  - `2026-12-15`: ASF Board unanimously passed the resolution graduating Apache Asyncband to an Apache Top-Level Project (TLP).
- Governance & downloads (from tison's graduation post `https://www.tisonkun.io/posts/apache-asyncband-graduation/`):
  - 10-person PMC with a 1:1 PMC-to-Committer ratio across independent companies, universities, and individual contributors.
  - Adopted Apache Trusted Releases (ATR) alongside crates.io Trusted Publishing, and checked the release runbook into `.agents/skills/release/SKILL.md`.
  - Downloads on crates.io: `asyncband` passed `6.7 million` downloads on its own; combined with historical `mea` downloads, total is over `18.2 million`.

## Scope, Architecture, and Cargo Features (`README.md`, `DESIGN.md`, `asyncband/Cargo.toml`)

- Overview: "Apache Asyncband™ is a focused collection of composable, runtime-agnostic concurrency building blocks for async Rust. It provides synchronization, initialization, task coordination, channels, resource reuse, and workload control without choosing an executor for the application."
- Built strictly on standard Rust `core::future::Future` and `core::task::Waker` contracts without binding to a concrete executor, I/O reactor, or OS timer driver; does not spawn tasks, own worker threads, or install timers. Works on Tokio, async-std, smol, or custom executors.
- Design maxim: "Mechanism in the library. Policy in your code."
- Cargo features (`asyncband/Cargo.toml`):
  - `default = []` (0 default features).
  - 26 composable APIs across 6 families and 24 opt-in features:
    - Locks and conditions (4): `Mutex` (`mutex`), `RwLock` (`rwlock`), `UpgradableRwLock` (`rwlock`), `Condvar` (`condvar` -> `mutex`).
    - Coordination (8): `Semaphore` (`semaphore`), `Barrier` (`barrier`), `ManualResetEvent` (`event`), `AutoResetEvent` (`event`), `Latch` (`latch`), `Phaser` (`phaser`), `WaitGroup` (`waitgroup`), `Shutdown` (`shutdown` -> `latch`, `waitgroup`).
    - Work coalescing (5): `Once` (`once`), `OnceCell` (`once-cell`), `LazyCell` (`lazy-cell`), `OnceMap` (`once-map` -> `dep:hashbrown`, `once-cell`), `singleflight::Group` (`singleflight` -> `dep:hashbrown`, `once-cell`).
    - Communication (7): `Completion` (`completion`), `oneshot` (`oneshot`), `mpmc` (`mpmc`), `mpsc` (`mpsc`), `spmc` (`spmc`), `broadcast` (`broadcast`), `watch` (`watch`).
    - Object reuse (1): `pool` (`pool` -> `semaphore`).
    - Sync interop (1): `blocking::FutureExt` (`blocking`).
  - Dependencies: only `hashbrown` (optional, used only by `once-map` and `singleflight`); the remaining 22 features have zero third-party runtime dependencies.
- Architectural & security invariants (`DESIGN.md`, `SECURITY-THREAT-MODEL.md`):
  - Cancellation at any suspension point is ordinary control flow; dropping an in-flight future preserves resource accounting, ordering guarantees, and liveness.
  - Safe code leaking values via `mem::forget` can prevent progress but must not cause memory-safety violations.
  - Do not poison shared state on panic by default; reserve poisoning for single-use initialization that consumes an unrepeatable closure.
  - Wake tasks and drop replaced/cancelled wakers outside internal locks; run user code and destructors outside internal locks by default.
  - Types implement `Send` and `Sync` conditionally when inner values satisfy the bounds.
  - `blocking` module is a single-future thread-parking boundary adapter, not a general-purpose executor; `wait_timeout` drops the future on timeout; blocking an executor thread can cause starvation or deadlocks.
  - Security reporting: private disclosure to `security@apache.org` with "Asyncband" in subject.

## Comparison with `tokio::sync` and Ecosystem Alternatives (`2026-10-15-tokio-field-map.md`, Graduation Post)

- Applications can keep the Tokio runtime while switching synchronization primitives to Asyncband.
- Specific semantic differences vs `tokio::sync`:
  - `broadcast::mpmc::bounded`: keeps each message until every subscribed receiver reads or unsubscribes, applying sender backpressure (`send().await` waits when full), whereas `tokio::sync::broadcast` evicts the oldest message and returns `RecvError::Lagged` to slow receivers.
  - `Semaphore`: `acquire` takes `usize` and has no closed state (`tokio::sync::Semaphore` uses `u32` for `acquire_many`, has a hard permit cap, and `close()` causes `AcquireError`). Asyncband provides `reduce_permits(n)` to shrink logical capacity even when all permits are checked out (retiring the deficit as guards drop), vs `drain_permits(n)` which only removes currently available permits. Permits assign in FIFO order.
  - `Completion` vs `tokio::sync::SetOnce`: separates `Completer` and cloneable `Completion`; dropping `Completer` without publishing yields `Abandoned` to observers, whereas `tokio::sync::SetOnce` waiters wait indefinitely.
  - `ManualResetEvent` / `AutoResetEvent` / `Shutdown`: avoids missed wakeups on shutdown paths seen with `tokio::sync::Notify`.
  - Primitives absent from `tokio::sync`: `Shutdown`, `WaitGroup`, `Latch`, `Phaser`, `UpgradableRwLock`, `Condvar`, `LazyCell`, `OnceMap`, `singleflight::Group`, `mpmc`, `spmc`, and `pool`.
- Ecosystem fragmentation replaced: runtime-agnostic Rust projects previously stitched together separate crates such as `flume`, `async-channel`, `async-lock`, `event-listener`, `async-once-cell`, `bb8`, or `deadpool` (e.g., `apache/iggy` mixes channel libraries, `astral-sh/uv` maintains `uv-once-map`).

## Verified Production Adoption & Honest Limitations

- Featured adopters (`apache/asyncband-site/src/components/landing/data.ts` and graduation post):
  - **ScopeDB** (cloud database): `Semaphore`, `pool`, `WaitGroup`, `Shutdown` for query/ingestion admission budgets, backend connection pooling, and graceful node drain.
  - **Apache OpenDAL™** (data access layer): `Semaphore` (`ConcurrentLimitLayer`, moving `OwnedSemaphorePermit` into HTTP response body stream) and `singleflight::Group` (coalescing concurrent remote directory creation) without coupling backends to one executor.
  - **Apache Reqsign™** (cloud request signing): `singleflight::Group` to deduplicate overlapping cloud credential and delegation-key refreshes while keeping signing crates runtime-neutral.
  - **prek** (Git hook runner, `j178/prek`): shared `Semaphore` across workspace project runs to bound parallel hook execution.
  - **polymorph-components/polymorph-webcrypto** (Wasmtime Component Model host WebCrypto implementation, currently on `mea`): fair FIFO memory admission semaphore after a hand-written queue hit three classic bugs (waking parked waiter outside lock for re-entrant wakers, checking whether head waiter fits after release, unwinding cancelled waiter).
  - Active repositories still depending on `mea` pending migration: `getgat-dev/gat`, `OrbitInfra/OrbitKV`, `novitalabs/pegaflow`.
- Limitations & roadmap stated by tison (`https://www.tisonkun.io/posts/apache-asyncband-graduation/`):
  - Pre-1.0 (`0.8.1`): disciplined API review ahead of `1.0`.
  - Channels: "On raw throughput, Asyncband's channels still trail the fastest specialized crate in some workloads, though they win clearly on breadth and completeness."
  - Boundaries on `io_uring` and thread-per-core runtimes like `compio` remain to be mapped and tested.
  - Does not provide time-based rate limiting (QPS) or background timer maintenance inside `pool`; callers compose runtime timers around Asyncband primitives.
