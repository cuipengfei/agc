# Programming Languages, Runtimes & Ecosystems Time-Travel Charter and 2014 Timeline Sources (2014-03-18 to 2014-12-10)

> Source: https://adtmag.com/articles/2014/03/18/java-8-arrives.aspx ; https://en.wikipedia.org/wiki/Java_version_history ; https://neobyte.in/10-part-1-foundations-of-computing/05-programming-compilers-runtimes/07-bytecode-and-the-jvm/ ; https://www.azul.com/blog/jdk-15-release-64-new-features-and-apis/ ; https://whichjava.com/java-version-history ; https://devblogs.microsoft.com/typescript/announcing-typescript-1-0/ ; https://en.wikipedia.org/wiki/TypeScript ; https://devblogs.microsoft.com/cesardelatorre/net-compiler-platform-roslyn-preview-heading-to-net-and-visual-studio-vnext/ ; https://www.haskell.org/pipermail/haskell/2014-April/024137.html ; https://www.haskell.org/ghc/download_ghc_7_8_1 ; https://typeclasses.com/timeline/ghc-7.8.1 ; https://www.haskell.org/communities/11-2013/html/report.html ; https://www.reddit.com/r/haskell/comments/22jdjp/ghc_781_release_has_been_cut/ ; https://www.erlang.org/news/44 ; https://www.erlang.org/patches/otp-17.0 ; https://peps.python.org/pep-0373/ ; https://www.reddit.com/r/rust/comments/27m1nw/state_of_cargo/ ; https://www.scala-lang.org/news/2.11.0/ ; https://go.dev/doc/go1.3 ; https://go.dev/blog/go1.3 ; https://albertbf.com/articles/go-1-3/ ; https://devblogs.microsoft.com/typescript/new-compiler-and-moving-to-github/ ; https://releases.llvm.org/ ; https://releases.llvm.org/3.5.0/docs/ReleaseNotes.html ; https://www.freebsd.org/status/report-2014-10-2014-12.html ; https://elixir-lang.org/blog/2014/09/18/elixir-v1-0-0-released/ ; https://adtmag.com/articles/2014/04/22/akka-reactive-streams-spec.aspx ; https://www.reactivemanifesto.org/ ; https://github.com/brson/my-rust-lists/blob/master/rust-timeline.md ; https://babeljs.io/blog/2016/12/07/the-state-of-babel ; https://en.wikipedia.org/wiki/Babel_(transcompiler) ; https://peps.python.org/pep-0484/ ; https://devblogs.microsoft.com/dotnet/net-core-is-open-source/ ; https://github.com/rust-lang/rfcs/pull/230 ; https://rust-lang.github.io/rfcs/0230-remove-runtime.html ; https://github.com/rust-lang/rust/pull/18967 ; https://github.com/rust-lang/rust/issues/17325 ; https://github.com/rust-lang/rust/pull/17673 ; https://go.dev/doc/go1.4 ; http://go.dev/blog/go1.4 ; http://go.dev/blog/generate ; https://golang.design/under-the-hood/en/part1overview/ch03life/bootstrap/ ; https://www.infoq.com/news/2014/12/iojs/ ; https://anatomyit.dev/development/backend/nodejs ; https://devblogs.microsoft.com/typescript/typescript-1-4-sneak-peek-union-types-type-guards-and-more/ ; https://denoland.medium.com/a-brief-history-of-javascript-db2101bac096
> Collected: 2026-12-29
> Published: 2014-03-18 to 2020-09

## Project Charter & Time-Travel Protocol (User-Defined Scope, 2026-12-29)

- Starting anchor: Java SE 8 release date (`2014-03-18`).
- Initial 3-stop baseline: `2014-03-18` to `2014-12-10` (`15` main events and `6` side notes). Amended on `2026-12-29` after late-December and full-year audit; see `2026-12-29-2014-audit-supplement-and-candidate-backlog-sources.md` for the amended candidate-list protocol and remaining `2014` milestones.
- Tracked objects (18 total): Java, JVM, GraalVM, C#, CLR, Scala, Kotlin, Python, JavaScript (including runtimes), TypeScript, Go, Rust, Elixir / BEAM, WebAssembly (Wasm), Standard ML (SML), Haskell, Scheme, LLVM.
- Four observation dimensions per stop:
  1. Language design & syntactic sugar.
  2. Compiler.
  3. Runtime.
  4. Major ecosystem and paradigm shifts still relevant today (faded trends noted briefly).
- Initial 3-stop pacing rule (superseded on `2026-12-29`): originally planned to resume from `2014-12-10` into `2015`; superseded by the candidate-list protocol in `2026-12-29-2014-audit-supplement-and-candidate-backlog-sources.md` (complete the `2014` supplement queue before entering `2015`).

## Stop 1: 2014-03-18 to 2014-04-09

### 1. Java SE 8 / JDK 8 (2014-03-18)

- Source tier: News coverage (`https://adtmag.com/articles/2014/03/18/java-8-arrives.aspx`) plus secondary reference summaries (`https://en.wikipedia.org/wiki/Java_version_history`, `https://neobyte.in/10-part-1-foundations-of-computing/05-programming-compilers-runtimes/07-bytecode-and-the-jvm/`, `https://www.azul.com/blog/jdk-15-release-64-new-features-and-apis/`, `https://whichjava.com/java-version-history`).
- Core language & API features: `JSR 337`; Lambda expressions (`JSR 335`); virtual extension methods (interface default methods); new Date/Time API (`JSR 310`); Type Annotations (`JSR 308` / `JEP 104`); Stream API integrated with Collections; compact profiles; Nashorn JavaScript engine.
- JVM runtime & compilation mechanics:
  - `JEP 122`: Remove PermGen; replaced by Metaspace in native memory outside the Java heap.
  - Lambdas compile via `invokedynamic` pointing to `LambdaMetafactory`, a bytecode translation strategy later reused by JDK 9 `JEP 280` string concatenation, records, and pattern switch.
- Subsequent fate of faded trend: Nashorn was removed in Java 15 (September 2020) via `JEP 372` (Remove the Nashorn JavaScript Engine).

### 2. TypeScript 1.0 (2014-04-02)

- Source tier: Primary official blog (`https://devblogs.microsoft.com/typescript/announcing-typescript-1-0/`); secondary encyclopedia (`https://en.wikipedia.org/wiki/TypeScript`).
- Key facts: Announced April 2, 2014 (`2014-04-02`) at Build 2014; first-class support in Visual Studio 2013 and Eclipse; began accepting community pull requests for the compiler and language service; `.d.ts` community ecosystem; strict superset of JavaScript with static/structural typing, generics, and interfaces.
- Date note: The official Microsoft TypeScript blog announcement is dated `2014-04-02` (April 2nd, 2014), whereas the Wikipedia release table lists `12 April 2014` (`2014-04-12`). Official blog date takes precedence.

### 3. Roslyn (.NET Compiler Platform) Open Source & .NET Foundation (2014-04-03)

- Source tier: Primary Microsoft blog (`https://devblogs.microsoft.com/cesardelatorre/net-compiler-platform-roslyn-preview-heading-to-net-and-visual-studio-vnext/`).
- Key facts: Announced April 3, 2014 (`2014-04-03`, day 2 of Build 2014). C# and VB compilers renamed `.NET Compiler Platform`, open sourced, and exposed public compiler APIs. The `.NET Foundation` was created alongside, hosting Roslyn, ASP.NET MVC, Entity Framework, and Xamarin projects.

### 4. Haskell GHC 7.8.1 (2014-04-09)

- Source tier: Primary release announcement and download page (`https://www.haskell.org/pipermail/haskell/2014-April/024137.html`, `https://www.haskell.org/ghc/download_ghc_7_8_1`); secondary community summaries (`https://typeclasses.com/timeline/ghc-7.8.1`, `https://www.haskell.org/communities/11-2013/html/report.html`, `https://www.reddit.com/r/haskell/comments/22jdjp/ghc_781_release_has_been_cut/`).
- Key facts: Released April 9, 2014 (`2014-04-09`) with `base-4.7.0.0`. Language and type system additions: Closed Type Families, Pattern Synonyms, Type Holes (concept borrowed from Agda), `Coercible` class and Roles for safe zero-cost `GeneralizedNewtypeDeriving`, `AllowAmbiguousTypes`, `EmptyCase`, `MINIMAL` pragma.
- Compiler, GHCi & runtime changes: GHCi disables the monomorphism restriction by default; dynamic linking enabled by default in GHCi; rewritten STG-to-Cmm new code generator enabled by default; automatic unboxing of small strict fields (less than or equal to machine word size).

### 5. Erlang/OTP 17.0 / BEAM (2014-04-09)

- Source tier: Primary release announcement and patch notes (`https://www.erlang.org/news/44`, `https://www.erlang.org/patches/otp-17.0`).
- Key facts: Released April 9, 2014 (`2014-04-09`; build date `2014-04-07`). Added experimental Maps dictionary data type, experimental dirty schedulers, `{active, N}` socket option (TCP/UDP/SCTP), named funs, optional scheduler utilization balancing, memory carrier migration enabled by default, increased GC tenure rate, Unicode enhancements, and new integer OTP version scheme.

### Stop 1 Side Notes

- Python `PEP 373` (April 2014 update; primary: `https://peps.python.org/pep-0373/`): Python `2.7` EOL moved five years into the future to `2020` (no Python `2.8` per `PEP 404`; final `2.7.18` released `2020-04-20`).
- Rust Cargo (March 2014; secondary community reference: `https://www.reddit.com/r/rust/comments/27m1nw/state_of_cargo/`): Yehuda Katz announced work on the Cargo package manager.

## Stop 2: 2014-04-10 to 2014-09-18

### 6. Scala 2.11.0 (2014-04-21)

- Source tier: Primary official release notes (`https://www.scala-lang.org/news/2.11.0/`).
- Modularization: Core `scala-library` jar shed `20%` of its bytecode; `xml`, `parsing`, `swing`, and unsupported `continuations` were split out; the compiler was internally split (presentation compiler, scaladoc, REPL).
- Backend, performance & ecosystem: Experimental `GenBCode` backend; experimental `-Ydelambdafy:method` compiling closures to private methods plus a small delegating class in preparation for Java 8 lambdas; sbt `0.13.2` `withNameHashing(true)` for faster incremental compilation; faster immutable `HashMap` / `HashSet` structural sharing; mutable `LongMap` / `AnyRefMap` (up to `4x` / `2x`); REPL `:kind` and `:javap`; independent experimental Scala.js JavaScript backend targeting 2.11.

### 7. Go 1.3 (2014-06-18)

- Source tier: Primary release notes and blog (`https://go.dev/doc/go1.3`, `https://go.dev/blog/go1.3`); secondary technical analysis (`https://albertbf.com/articles/go-1-3/`).
- Key facts: Zero language changes; focused on runtime overhaul.
- Stack model: Replaced `8KB` segmented stacks with contiguous stacks (copying to a `2x` stack on overflow and halving at GC when less than `1/4` full), eliminating the "hot split" problem.
- GC & standard library: Upgraded stack scanning from conservative to precise using pointer maps and tightened `uintptr` rules; introduced a concurrent sweep GC algorithm; added new standard library type `sync.Pool`.

### 8. TypeScript New Compiler & Move to GitHub (2014-07-21)

- Source tier: Primary official blog (`https://devblogs.microsoft.com/typescript/new-compiler-and-moving-to-github/`); secondary encyclopedia (`https://en.wikipedia.org/wiki/TypeScript`).
- Key facts: Announced new rewritten compiler (feature parity for parser, type checker, language service, and emitter; followed by TypeScript `1.1` CTP on `2014-10-06`; Wikipedia notes an asserted `5x` speed increase) and full migration from CodePlex to GitHub (source code, issues, and wiki).

### 9. LLVM 3.5.0 (2014-09-03)

- Source tier: Primary release index and release notes (`https://releases.llvm.org/`, `https://releases.llvm.org/3.5.0/docs/ReleaseNotes.html`); secondary confirmation (`https://www.freebsd.org/status/report-2014-10-2014-12.html`).
- Key facts: Official release date `2014-09-03` (`03 Sep 2014`). First LLVM release requiring `C++11` to build. All backends switched to MC asm printer (non-MC removed); CMake `LLVMConfig.cmake` export improvements; merged ARM64 and old AArch64 into a unified `AArch64` backend with FastISel (`-O0` speedup) and iOS `arm64-apple-ios7.0` support; PowerPC64LE `ELFv2` ABI became default.

### 10. Elixir 1.0.0 (2014-09-18)

- Source tier: Primary official announcement (`https://elixir-lang.org/blog/2014/09/18/elixir-v1-0-0-released/`).
- Key facts: Announced by José Valim after `8,005` commits by `189` contributors since the initial commit on `2011-01-09`. Committed to Semantic Versioning and backwards compatibility across the `v1` branch; shipped `6` core applications including Elixir, Mix, EEx, and Logger; accompanied by the Hex package manager and full Erlang ecosystem interoperability on BEAM.

### Stop 2 Side Notes

- `2014-04-16` / `2014-04-17` (corrected from `2014-04-22` media report date): Maven Central `akka-stream-experimental_2.10` `0.2` artifacts carry timestamp `2014-04-16 17:17`, and Norman Maurer announced Reactive Streams leaving stealth mode on `2014-04-17`; ADTmag published press coverage on `2014-04-22` (`https://adtmag.com/articles/2014/04/22/akka-reactive-streams-spec.aspx`). See `2026-12-29-2014-audit-supplement-and-candidate-backlog-sources.md` for primary links.
- `2014-09-16`: The Reactive Manifesto (`2.0`) published (Responsive, Resilient, Elastic, Message-Driven). Primary: `https://www.reactivemanifesto.org/`.
- `2014-07-02`: Rust `0.11.0` released (`Box<T>` transition). Secondary timeline: `https://github.com/brson/my-rust-lists/blob/master/rust-timeline.md`.

## Stop 3: 2014-09-19 to 2014-12-10

### 11. 6to5 / Babel Initial Release (2014-09-28)

- Source tier: Project blog (`https://babeljs.io/blog/2016/12/07/the-state-of-babel`) and secondary encyclopedia (`https://en.wikipedia.org/wiki/Babel_(transcompiler)`).
- Key facts: Created by Sebastian McKenzie in September 2014 (Wikipedia records `2014-09-28` / September 28, 2014) to transpile `ES6+` to `ES5` (paired with `core-js` polyfills); later renamed Babel and evolved into a plugin-based AST compiler platform supporting TC39 staged proposals, JSX, and codemods.

### 12. Python PEP 484 - Type Hints (2014-09-29)

- Source tier: Primary PEP document (`https://peps.python.org/pep-0484/`).
- Key facts: Created `2014-09-29` (`29-Sep-2014`) by Guido van Rossum, Jukka Lehtosalo, and Łukasz Langa; target Python `3.5`. Inspired by `mypy`; reuses `PEP 3107` annotations with bracket generics (`Sequence[int]`), pure-Python `typing` module, `.pyi` stub files, and Typeshed. Explicitly states that Python remains dynamically typed, type hints will never be mandatory, and runtime performance optimization is out of scope.

### 13. Microsoft Announces Open-Source .NET Core (2014-11-12)

- Source tier: Primary official blog (`https://devblogs.microsoft.com/dotnet/net-core-is-open-source/`).
- Key facts: Announced `2014-11-12` open-sourcing the modular `.NET Core` stack (runtime `CoreCLR` plus framework libraries `CoreFX`) on GitHub under the `.NET Foundation` to establish cross-platform `.NET` beyond Windows and Mono. Initial `dotnet/corefx` repository published the same day; `CoreCLR` open-source plan scheduled to follow (by Build 2015).

### 14. Rust Removes Runtime System & `libgreen` (RFC 0230 merged 2014-09-16; PR #18967 merged 2014-11-20)

- Source tier: Primary Rust RFC, PRs, and tracking issue (`https://github.com/rust-lang/rfcs/pull/230`, `https://rust-lang.github.io/rfcs/0230-remove-runtime.html`, `https://github.com/rust-lang/rust/pull/18967`, `https://github.com/rust-lang/rust/issues/17325`, `https://github.com/rust-lang/rust/pull/17673`).
- Key facts: `RFC #230` (RFC `0230`) was created by `aturon` on `2014-09-09` and merged `2014-09-16`. `PR #17673` dismantled `librustuv`. `PR #18967` ("Finish runtime removal", closing tracking issue `#17325`) auto-merged `2014-11-20` (some timezones report `2014-11-21`), removing the `Runtime` trait, `librustrt`, `libgreen`, and `libnative`, and welding `libstd` directly to OS native threads.

### 15. Go 1.4 (2014-12-10)

- Source tier: Primary release notes and blogs (`https://go.dev/doc/go1.4`, `http://go.dev/blog/go1.4`, `http://go.dev/blog/generate`); secondary reference (`https://golang.design/under-the-hood/en/part1overview/ch03life/bootstrap/`).
- Key facts: Released `2014-12-10`. Last Go release whose compiler, assembler, and linker were written in Plan 9 C. Large portions of the runtime (GC, concurrency, interfaces, maps, slices, strings) were rewritten from C to Go.
- Runtime & GC: Enabled fully precise GC across stacks and heap (reducing heap size by `10%–30%` versus Go 1.3); contiguous stacks cut initial goroutine stack size from `8,192` bytes (`8 KB`) to `2,048` bytes (`2 KB`); added heap write barriers paving the way for Go `1.5` concurrent GC; pointer-only interface data words shrank `reflect.Value` from `4` to `3` words.
- Engineering tooling: Introduced `internal` packages visibility enforcement and the `go generate` command.

### Stop 3 Side Notes & Holiday Gap Check (2014-12-11 to 2014-12-31)

- `io.js` fork (early December 2014; secondary: `https://www.infoq.com/news/2014/12/iojs/`, `https://anatomyit.dev/development/backend/nodejs`): Core Node.js contributors (Fedor Indutny, Trevor Norris, Isaac Z. Schlueter, Mikeal Rogers) forked Node.js after `23` months between `0.10` and `0.12` to obtain open governance and faster V8 updates; later forced the Node.js Foundation (February 2015) and convergence in Node `4.0` (`2015-09-08`), establishing the LTS release schedule.
- TypeScript `1.3` (`2014-11-12`: `protected`, tuples) and `1.4` sneak peek (`2014-11-18`: union types, type guards); primary: `https://devblogs.microsoft.com/typescript/typescript-1-4-sneak-peek-union-types-type-guards-and-more/`.
- Facebook launched Flow in `2014`; secondary: `https://denoland.medium.com/a-brief-history-of-javascript-db2101bac096`.
- Late-December 2014 correction (`2014-12-11` to `2014-12-31`): Subsequent audit verified `6` concrete nodes in this window (`2014-12-12` Rust `1.0` train schedule, `2014-12-17` Kotlin M10, `2014-12-18` Apache Spark `1.2.0`, `2014-12-23` GHC `7.10.1 RC1` and Akka Streams `1.0-M2`, `2014-12-24` SML/NJ `110.78`); full primary excerpts are recorded in `2026-12-29-2014-audit-supplement-and-candidate-backlog-sources.md`.
