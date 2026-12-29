# 2014 Audit Supplement, Corrections & 18-Object Candidate Backlog Sources (2014-03-16 to 2014-12-24)

> Source: https://docs.oracle.com/javase/8/docs/technotes/guides/concurrency/changes8.html ; https://spring.io/blog/2014/04/01/spring-boot-1-0-ga-released/ ; https://docs.spring.io/spring-boot/docs/1.0.0.RELEASE/reference/htmlsingle/ ; https://devblogs.microsoft.com/dotnet/the-jit-finally-proposed-jit-and-simd-are-getting-married/ ; https://groups.google.com/g/scalaz/c/Li1uWmxSLlM/m/tOZF5eIDm6UJ ; https://www.chrisstucchio.com/blog/2014/scalaz_streaming_tutorial.html ; https://blog.lunatech.com/posts/2016-11-14-functional-io-with-fs2-streams ; https://blog.llvm.org/2014/07/ftl-webkits-llvm-based-jit.html ; https://www.python.org/downloads/release/python-340/ ; https://elixir-lang.org/blog/2014/04/21/elixir-v0-13-0-released/ ; https://repo.maven.apache.org/maven2/com/typesafe/akka/akka-stream-experimental_2.10/0.2/ ; https://normanmaurer.me/blog/2014/04/17/Reactive-Streams/ ; https://spark.apache.org/releases/spark-release-1-0-0.html ; https://spark.apache.org/news/ ; https://engineering.fb.com/2014/06/10/web/open-sourcing-haxl-a-library-for-haskell/ ; https://simonmar.github.io/bib/papers/haxl-icfp14.pdf ; https://github.com/v8/v8/commit/a1383e2250dc5b56b777f2057f1600537f02023e ; https://v8.dev/blog/10-years ; https://blog.jetbrains.com/kotlin/2014/10/m9-is-here/ ; https://github.com/ReactiveX/RxJava/releases/tag/v1.0.0 ; https://github.com/ReactiveX/RxJava/wiki/Reactive-Streams ; https://blog.rust-lang.org/2014/11/20/Cargo/ ; https://blog.rust-lang.org/2014/12/12/1.0-Timeline/ ; https://blog.jetbrains.com/kotlin/2014/12/m10-is-out/ ; https://spark.apache.org/releases/spark-release-1-2-0.html ; https://hacks.mozilla.org/2014/05/asm-js-performance-improvements-in-the-latest-version-of-firefox-make-games-fly/ ; https://legacy.reactjs.org/blog/2014/05/06/flux.html ; https://groups.google.com/g/chibi-scheme/c/DokvRz4Xiss ; https://go.dev/blog/context ; https://chrisseaton.com/rubytruffle/pppj14-om/pppj14-om.pdf ; https://blog.rust-lang.org/2014/10/30/Stability/ ; https://peps.python.org/pep-0479/ ; https://www.python.org/downloads/release/python-279/ ; https://mail.haskell.org/pipermail/ghc-devs/2014-December/007781.html ; https://repo.maven.apache.org/maven2/com/typesafe/akka/akka-stream-experimental_2.10/1.0-M2/ ; https://www.smlnj.org/dist/working/110.78/110.78-README.html
> Collected: 2026-12-29
> Published: 2014-03-16 to 2018-09-11

## Amended Charter & Candidate-List Execution Protocol (User-Approved 2026-12-29, Plannotator `pn-93e2cb`)

- Pacing vs. retrieval separation: `3`–`5` main events per stop is a reading-load limit, NOT a retrieval limit.
- Candidate-list procedure: Before selecting events for a stop, build a candidate list across all `18` tracked objects, sort chronologically by date, and pick the earliest `3`–`5` main events to explain in depth.
- Retention rule: All remaining candidates — including other events occurring on the same date as the last chosen event — stay in the candidate backlog for subsequent stops instead of being skipped.
- Audit trail rule (`show-me-your-work`): Record retrieval, candidate sorting, selection, wiki edits, and verification checkpoints in a working-area append-only TSV log (`.audit/pl-runtime-history.tsv`, left out of git), audited against the session transcript and reviewed by a cross-vendor model before handoff.
- 2014 completion mandate: Complete the verified 2014 missed milestones and corrections before crossing into `2015`.

## Verified Corrections to Prior 2014 Wiki Entries

### Akka Streams `0.2` & Reactive Streams Launch Date Correction

- Primary Maven Central directory timestamp (`https://repo.maven.apache.org/maven2/com/typesafe/akka/akka-stream-experimental_2.10/0.2/`): `akka-stream-experimental_2.10-0.2.jar` and associated POM/checksum artifacts carry timestamp `2014-04-16 17:17`.
- Primary participant blog (`https://normanmaurer.me/blog/2014/04/17/Reactive-Streams/`, published `2014-04-17` by Norman Maurer): States "today Reactive Streams was announced and left stealth-mode", describing a unified asynchronous stream SPI/API with built-in backpressure across `Vert.x`, `Akka`, `RxJava`, and `Reactor`, crediting Typesafe and Red Hat.
- Media coverage date clarification: The previously cited ADTmag article dated `2014-04-22` is secondary press coverage published `5`–`6` days after the Maven Central `0.2` upload (`2014-04-16`) and public announcement (`2014-04-17`).

### Late-December 2014 (`2014-12-11` to `2014-12-31`) Non-Empty Verification

- Direct verification across the `18` tracked objects found `6` concrete nodes in `2014-12-11` to `2014-12-31`: Rust `1.0` train schedule (`2014-12-12`), Kotlin M10 (`2014-12-17`), Apache Spark `1.2.0` (`2014-12-18`), GHC `7.10.1 RC1` (`2014-12-23`), Akka Streams `1.0-M2` (`2014-12-23`), and SML/NJ `110.78` (`2014-12-24`). Therefore the earlier claim that late December `2014` had no milestones requiring further 2014 coverage is withdrawn.

## Pre-Anchor Context: Python 3.4.0 (`2014-03-16` / header `2014-03-17`)

- Primary release page (`https://www.python.org/downloads/release/python-340/`): Release metadata header prints `Release date: March 17, 2014`, while the release body text prints `Python 3.4.0 was released on March 16th, 2014.` Reached EOL `2019-03-18` (final release `3.4.10`).
- Major features introduced:
  - `PEP 3156`: new `asyncio` module for asynchronous I/O.
  - `PEP 428`: `pathlib` object-oriented filesystem paths.
  - `PEP 435`: standardized `enum` module.
  - `PEP 442`: improved object finalization semantics.
  - `PEP 443`: single-dispatch generic functions.
  - `PEP 445`: C API for custom memory allocators.
  - `PEP 446`: file descriptors not inherited by default in subprocesses.
  - `PEP 450`: `statistics` module; `PEP 451`: standardized module import metadata; `PEP 453`: bundled installer for `pip` (`ensurepip`); `PEP 454`: `tracemalloc` memory allocation tracer; `PEP 456`: new string/binary hash algorithm; `PEP 3154`: new pickle protocol.

## 2014 Supplement Stop 1 (`2014-03-18` to `2014-04-29`, Earliest 5 Main Events + 2 Window Side Notes)

### S1. Java SE 8 `CompletableFuture` & Concurrency Utilities (`2014-03-18`, same day as Java SE 8)

- Primary Oracle documentation (`https://docs.oracle.com/javase/8/docs/technotes/guides/concurrency/changes8.html`):
  - `java.util.concurrent` adds `2` new interfaces (`CompletableFuture.AsynchronousCompletionTask`, `CompletionStage<T>`) and `4` new classes (`CompletableFuture<T>`, `ConcurrentHashMap.KeySetView<K,V>`, `CountedCompleter<T>`, `CompletionException`).
  - `CompletionStage<T>` represents a stage of a possibly asynchronous computation performing actions or computing values when another stage completes; `CompletableFuture<T>` is a `Future` that can be explicitly completed and acts as a `CompletionStage` supporting dependent functions and actions.
  - `ConcurrentHashMap` adds over `30` new methods (`forEach`, `search`, `reduce` families, `mappingCount`, `newKeySet`, compute-if-absent style cache operations).
  - `java.util.concurrent.atomic` adds contention-reducing scalable accumulators (`LongAdder`, `DoubleAdder`, `LongAccumulator`, `DoubleAccumulator`).
  - `ForkJoinPool` adds static `commonPool()` and `getCommonPoolParallelism()`.
  - `java.util.concurrent.locks.StampedLock` adds a capability-based lock with `3` modes (writing, reading, optimistic reading) and conditional mode conversion.

### S2. Spring Boot `1.0` (`1.0.0.RELEASE`) GA (`2014-04-01`)

- Primary announcement (`https://spring.io/blog/2014/04/01/spring-boot-1-0-ga-released/`, by Phil Webb, April 01, 2014) and Reference Guide (`https://docs.spring.io/spring-boot/docs/1.0.0.RELEASE/reference/htmlsingle/`, version `1.0.0.RELEASE`):
  - Released `18` months after `SPR-9888` ("improve containerless web application architectures"); reached `1,720` commits, `54` contributors, `549` closed issues, and `398` forks at `v1.0.0.RELEASE` (security patch `1.0.1` followed `2014-04-07`).
  - Primary design goals in Reference Guide section 8: radically faster getting-started experience; opinionated defaults out of the box that get out of the way when requirements diverge; production-ready non-functional features (embedded servers, security, metrics, health checks, externalized configuration, HTTP/JMX/SSH management endpoints); zero code generation and no XML configuration requirement.
  - Packaging and tooling: stand-alone executable JARs started via `java -jar` (`spring-boot-maven-plugin` / `spring-boot-gradle-plugin`), Starter POMs (`spring-boot-starter-web`), `@EnableAutoConfiguration`, Spring Boot CLI (Groovy-compiled scripts), `start.spring.io` initializer, and compatibility with Java `1.6` or higher.

### S3. Microsoft RyuJIT SIMD Preview (`2014-04-07`)

- Primary Microsoft .NET Blog (`https://devblogs.microsoft.com/dotnet/the-jit-finally-proposed-jit-and-simd-are-getting-married/`, by Immo Landwerth, April 7th, 2014):
  - Announced a preview of `RyuJIT` with CPU SIMD support alongside the `Microsoft.Bcl.Simd` preview NuGet package.
  - Exposes vector types such as `Vector<float>` as JIT intrinsics: MSIL stays processor-independent while the JIT lowers vector operations (`values + increment`) into CPU vector instructions (e.g. `128`-bit SSE2 or AVX).
  - Blog notes Mandelbrot rendering speedup of `2`–`3`x on SSE2-capable hardware and `4`–`5`x on AVX-capable hardware, and states all vector types still work gracefully on hardware without SIMD or runtimes without this RyuJIT preview.

### S4. Scalaz Stream `0.4` (`2014-04-16`)

- Primary release post (`https://groups.google.com/g/scalaz/c/Li1uWmxSLlM/m/tOZF5eIDm6UJ`, Paul Chiusano, `2014-04-16`): Released `org.scalaz.stream %% scalaz-stream` `0.4` (against Scalaz `7.0.6`) and `0.4a` (against Scalaz `7.1.0-M6`), noting mostly source-compatible changes and upcoming `0.5` work by Pavel on the internal representation of `Process` for performance and subtle resource safety issues.
- Contemporary technical tutorial (`https://www.chrisstucchio.com/blog/2014/scalaz_streaming_tutorial.html`, `2014-09-15`): Documents the core abstraction `Process[F[_], X]` — a stream of values of type `X` parameterized by an effect system `F[_]` (typically `Task[_]`). In the section "What's with `process.run.run`?", explicitly distinguishes two steps: `Process.run` (and `runLast` / `runLog`, requiring `Monad[F]`) folds the `Process[Task, _]` into a pure `Task[Unit]` (or `Task[Option[_]]` / `Task[IndexedSeq[_]]`) without executing effects yet; calling `Task.run` on the returned `Task` (e.g. `process.run.run`, `process.runLast.run`, `process.runLog.run`) actually runs the side effects.
- Lineage confirmation (`https://blog.lunatech.com/posts/2016-11-14-functional-io-with-fs2-streams`, `2016-11-14`): Explicitly notes `FS2 (previously known as Scalaz-Stream)` and explains that `Process[F[_], O]` solves resource-safety (guaranteed file/resource closing) and referential transparency (deferred execution until run) compared to naive lazy Scala `Stream`.

### S5. WebKit FTL (Fourth Tier LLVM) JIT Enabled by Default on Trunk (`2014-04-29`)

- Primary LLVM Project Blog (`https://blog.llvm.org/2014/07/ftl-webkits-llvm-based-jit.html`, Andrew Trick, published `2014-07-16`):
  - States that on `2014-04-29` (April 29, 2014), the WebKit team enabled the Fourth Tier LLVM (`FTL`) JIT by default on trunk in `r167958` (referencing Filip Pizlo's Surfin' Safari post).
  - Tiered pipeline: Tier 1 low-level interpreter (`LLInt`), Tier 2 Baseline JIT, Tier 3 Data Flow Graph (`DFG`) JIT, Tier 4 `FTL` JIT reusing DFG SSA frontend to lower DFG IR to LLVM IR, running LLVM optimization passes and `MCJIT` code generation.
  - LLVM compiler breakthroughs: First time LLVM supported self-modifying code and profile-guided information inside the LLVM JIT; introduced experimental **Patch Points** + **Stack Maps** intrinsics and the `anyregcc` calling convention to support deoptimization, polymorphic inline caches, and code invalidation points, plus `tbaa` metadata, branch weight metadata, and `llvm.sadd.with.overflow`.

### Supplement Stop 1 Window Side Notes (`2014-04-21` and `2014-04-29`)

- **`2014-04-21` — Elixir `0.13.0`** (same day as Scala `2.11.0`; primary release blog `https://elixir-lang.org/blog/2014/04/21/elixir-v0-13-0-released/`, José Valim, April 21, 2014):
  - Requires Erlang `R17` (OTP `17.0`); adds pattern-matchable `maps` (`%{"hello" => :world}`, atom-key syntax `%{name: "john"}`) and `structs` as a more flexible, polymorphic alternative to records while keeping compile-time guarantees.
  - Adds new comprehension syntax working over any `Enumerable` with output extensible via `Collectable`; rewrites Getting Started guide (`7` -> `20` chapters); announces the `hex.pm` package manager and the first `ElixirConf` (July `25`–`26`, `2014`, Austin, TX).

- **`2014-04-29` — Firefox `29` `asm.js` optimizations** (same release date as WebKit FTL JIT; Mozilla Hacks benchmark post published `2014-05-05` by Robert Nyman, `https://hacks.mozilla.org/2014/05/asm-js-performance-improvements-in-the-latest-version-of-firefox-make-games-fly/`, linking the `2014-04-29` Firefox `29` launch announcement `https://blog.mozilla.org/blog/2014/04/29/mozilla-introduces-the-most-customizable-firefox-ever-with-an-elegant-new-design/`):
  - Ships `float32` optimizations (~`1.5x` slower than native C/C++) plus ahead-of-time (`AOT`) compilation and caching for faster startup to release Firefox `29` users; showcases Unity + Emscripten WebGL demos (`Dead Trigger 2`, `Angry Bots`).

## Queued 2014 Candidate Backlog — Remaining 9 Main Events (`2014-05-30` to `2014-12-18`)

### Q6. Apache Spark `1.0.0` (`2014-05-30`)

- Primary news archive & release notes (`https://spark.apache.org/news/`, `https://spark.apache.org/releases/spark-release-1-0-0.html`): Released May 30, 2014 (`2014-05-30`) with contributions from `117` developers; establishes `1.X` core API stability; introduces alpha `Spark SQL` backed by the `Catalyst` optimizer (with Hive/Parquet support and predicate pushdown); adds `spark-submit`, YARN security integration, Java `8` lambda syntax support, MLlib sparse vectors / decision trees / SVD / PCA / L-BFGS, and GraphX/Streaming improvements.

### Q7. Facebook Open-Sources Haxl (`2014-06-10`) & ICFP 2014 Paper (`2014-09`)

- Primary Engineering blog (`https://engineering.fb.com/2014/06/10/web/open-sourcing-haxl-a-library-for-haskell/`, Simon Marlow & Jon Purdy, June 10, 2014) and ICFP '14 paper (`https://simonmar.github.io/bib/papers/haxl-icfp14.pdf`, September 1–6, 2014, Simon Marlow, Louis Brandy, Jonathan Coens, Jon Purdy):
  - Haskell EDSL replacing Facebook's `FXL` scripting language in the `Sigma` content-classification service (over `200,000` lines of business logic; paper reports typical latencies `51%` longer without automatic concurrency).
  - Extracts implicit concurrency from `Applicative` `<*>` (and automatic monad-to-applicative translation), automatically batching requests to the same data source, fetching across multiple data sources concurrently, and caching/memoizing repeated fetches for performance and consistency.

### Q8. V8 TurboFan Initial Landing (`2014-07-30`)

- Primary commit (`https://github.com/v8/v8/commit/a1383e2250dc5b56b777f2057f1600537f02023e`, verified via GitHub API) and V8 10-year retrospective (`https://v8.dev/blog/10-years`, published `2018-09-11`):
  - Commit `a1383e2250dc` ("Land the Fan (disabled)"), authored and committed `2014-07-30T13:54:45Z` by `danno@chromium.org`, changed `323` files (`+71,289` / `-1,719` lines).
  - Landed the initial disabled version of V8's new optimizing compiler `TurboFan`, which later paired with `Ignition` (`2016`–`2017`) to replace `Crankshaft` (`130,380` deleted lines) and `Full-codegen`.

### Q9. Kotlin M9 (`2014-10-15`)

- Primary JetBrains blog (`https://blog.jetbrains.com/kotlin/2014/10/m9-is-here/`, October 15, 2014):
  - Introduces **Platform Types** (`String!`, `ArrayList<Int!>!`, `(Mutable)Collection<Foo!>!`) relaxing null-safety for values originating from Java while emitting bytecode null-check assertions when assigned to non-null Kotlin types; explicitly states that platform types cannot be mentioned explicitly in Kotlin code (distinguished with `!` only in IDE/compiler type display).
  - Adds `platformStatic` annotation for Java static interop, non-local returns inside higher-order `inline` functions, removes local named object declarations, changes singleton access to `INSTANCE$` / `OBJECT$`, and introduces experimental incremental builds in IntelliJ IDEA.

### Q10. RxJava `1.0.0` (`2014-11-18`)

- Primary GitHub release (`https://github.com/ReactiveX/RxJava/releases/tag/v1.0.0`, published `2014-11-18T14:21:30Z` by `benjchristensen`, commit `3dc4a31`) and RxJava Reactive Streams wiki (`https://github.com/ReactiveX/RxJava/wiki/Reactive-Streams`):
  - Shipped after `2+` years of development, `3,600+` commits, `100+` releases, and `97` contributors; moved coordinates from `com.netflix.rxjava:rxjava-core` to `io.reactivex:rxjava:1.0.0`; split JVM language adaptors and modules (`RxAndroid`, `RxScala`, `RxKotlin`, `RxJavaReactiveStreams`, etc.) into separate repositories.
  - RxJava `1.x` does not directly implement Reactive Streams interfaces to avoid breaking public APIs, but complies semantically with reactive pull backpressure and interoperates via `RxJavaReactiveStreams` (`RxReactiveStreams.toPublisher` / `toObservable`), passing the Reactive Streams TCK; `RxJava 2.x` targets Reactive Streams directly.

### Q11. Rust `crates.io` Launch (`2014-11-20`, same day as `PR #18967` runtime removal)

- Primary Rust Blog (`https://blog.rust-lang.org/2014/11/20/Cargo/`, Alex Crichton, Nov. 20, 2014):
  - Announces `crates.io` online as Rust's central permanent crate registry paired with Cargo (designed by Carl Lerche and Yehuda Katz).
  - Supports Semantic Versioning ranges, `Cargo.lock` reproducible builds, parallel crate compilation, built-in unit/integration/documentation tests, pre-compile build scripts, and `--target` cross-compilation.

### Q12. Rust `1.0: Scheduling the trains` (`2014-12-12`)

- Primary Rust Blog (`https://blog.rust-lang.org/2014/12/12/1.0-Timeline/`, Aaron Turon, Dec. 12, 2014):
  - Sets concrete transition dates to the `6`-week train model: `Rust 1.0.0-alpha` on Friday `2015-01-09` (language feature-complete, warnings for `#[unstable]` on by default), `Rust 1.0.0-beta1` week of `2015-02-16` (enforcing Nightly/Beta/Stable release channels; code working on `beta1` expected to work on `1.0` final), and `Rust 1.0.0` final one or more `6`-week cycles later.

### Q13. Kotlin M10 (`2014-12-17`)

- Primary JetBrains blog (`https://blog.jetbrains.com/kotlin/2014/12/m10-is-out/`, December 17, 2014):
  - Adds `reified` type parameters for `inline` functions (allowing runtime type checks like `!is T` and `javaClass()` without explicit `Class` tokens or reflection overhead on JVM).
  - Enforces declaration-site variance checks (`in`/`out`, breaking change catching unsafe variance misuse), improves type inference for use-site variance projections (citing Ross Tate's Mixed-Site Variance paper), compiles `vararg` of `T` to projected `Array<out T>`, and introduces `dynamic` types for JavaScript interop.

### Q14. Apache Spark `1.2.0` (`2014-12-18`)

- Primary news archive & release notes (`https://spark.apache.org/news/`, `https://spark.apache.org/releases/spark-release-1-2-0.html`):
  - Released December 18, 2014 (`2014-12-18`); `172` developers from `60+` institutions, `1,000+` commits/patches; binary compatible with `1.0` and `1.1`.
  - Adds Scala `2.11` build support; changes default shuffle manager from `hash` to `sort` (`SPARK-3280`) and block transfer service from `nio` to `netty` (`SPARK-2468`); adds dynamic elastic scaling on YARN (`SPARK-3174`); previews `spark.ml` pipelines on `SchemaRDD` (`SPARK-3530`) plus random forests and gradient-boosted trees; adds Spark SQL external data sources API (`SPARK-3247`); adds Spark Streaming Python API (`SPARK-2377`) and WAL driver H/A (`SPARK-3129`); graduates GraphX from alpha.

## Queued 2014 Candidate Backlog — Remaining 9 Side Notes & 1 Reactive Milestone (`2014-05-06` to `2014-12-24`)

- `2014-05-06` — **Facebook announces Flux** (React Blog, Bill Fisher & Jing Chen, `https://legacy.reactjs.org/blog/2014/05/06/flux.html`): Unidirectional data flow architecture (`Views` -> `Actions` -> singleton `Dispatcher` -> `Stores` -> `Views`) designed to avoid cascading updates from two-way data bindings.
- `2014-06-29` — **Chibi-Scheme `0.7` ("nitrogen")** (Alex Shinn on `chibi-scheme` Google Group, `https://groups.google.com/g/chibi-scheme/c/DokvRz4Xiss`): Backwards-incompatible switch making `R7RS` the default language (`-x chibi` / `-q` for internal language); adds initial `Snow2` R7RS package manager, import suggestions on undefined variables, and faster bignum arithmetic.
- `2014-07-29` — **Go Concurrency Patterns: Context** (The Go Blog, Sameer Ajmani, `https://go.dev/blog/context`): Introduces Google's `context` package (`Context` interface: `Done()`, `Err()`, `Deadline()`, `Value()`; tree derivation via `Background()`, `WithCancel`, `WithTimeout`) propagating cancellation, deadlines, and request-scoped values across API boundaries before its later move into the Go standard library.
- `2014-09-23` to `2014-09-26` — **Truffle Object Storage Model paper (PPPJ '14)** (Cracow, Poland; Andreas Wöß, Christian Wirth, Daniele Bonetta, Chris Seaton, Christian Humer, Hanspeter Mössenböck; `https://chrisseaton.com/rubytruffle/pppj14-om/pppj14-om.pdf`): Introduces a generic, extensible, language-agnostic Object Storage Model (`OSM`) using `Shape` metadata in pure Java for Truffle AST interpreters, enabling Truffle Ruby and JavaScript runtimes to share the same type specialization and inline caching mechanisms.
- `2014-10-30` — **Rust `Stability as a Deliverable`** (Rust Blog, Aaron Turon & Niko Matsakis, `https://blog.rust-lang.org/2014/10/30/Stability/`): Establishes the `6`-week train model and `3` release channels (`nightly`, `beta`, `stable`) with strict enforcement that unstable feature gates are available only on `nightly`, stabilizing macros and globs for `1.0` while keeping compiler-internal syntax extensions gated.
- `2014-11-15` — **Python `PEP 479`** (Chris Angelico & Guido van Rossum, created `15-Nov-2014`, accepted `2014-11-22`, target Python `3.5`; `https://peps.python.org/pep-0479/`): Replaces `StopIteration` bubbling out of a generator frame with `RuntimeError` (initially via `__future__`), eliminating silent early termination bugs especially with `PEP 380` `yield from`.
- `2014-12-10` — **Python `2.7.9`** (same day as Go `1.4`; `https://www.python.org/downloads/release/python-279/`): Unprecedented bugfix release backporting Python `3.4`'s `ssl` module (`PEP 466`), enabling HTTPS certificate verification by default (`PEP 476`), disabling SSLv3 by default for POODLE, and backporting `ensurepip` (`PEP 477`).
- `2014-12-23` — **GHC `7.10.1 RC1`** (Austin Seipp on `ghc-devs`, `2014-12-23T14:36:16Z`; `https://mail.haskell.org/pipermail/ghc-devs/2014-December/007781.html`): First release candidate for GHC `7.10.1`, targeting final release in February `2015`.
- `2014-12-23` — **Akka Streams `1.0-M2`** (Maven Central, `https://repo.maven.apache.org/maven2/com/typesafe/akka/akka-stream-experimental_2.10/1.0-M2/`, timestamp `2014-12-23 11:28`): Milestone 2 of `akka-stream-experimental`, tracked in the JVM reactive topic article.
- `2014-12-24` — **Standard ML of New Jersey `110.78`** (`https://www.smlnj.org/dist/working/110.78/110.78-README.html`, December 24, 2014): Major compiler revision rewriting overloading resolution for operators and literals into a unified `OVLD` tyvar representation (replacing `SCHEME` and `LITERAL`, fixing bug `#52`), updating `23` files; runtime adds `-D_FILE_OFFSET_BITS=64` to `x86-linux` makefile for large Linux filesystems (>2^32 inodes); new `ListMergeSort` and `ml-antlr` `%value` directive.
