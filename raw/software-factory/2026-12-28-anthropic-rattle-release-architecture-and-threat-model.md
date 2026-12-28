# Anthropic Rattle: Repository README, Threat Model & External Technical Audits

> Source: https://github.com/anthropics/rattle ; https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md ; https://github.com/anthropics/rattle/issues/221 ; https://alex-ber.medium.com/anthropics-rattle-language-code-with-a-mathematical-proof-5f45cf1b93df
> Collected: 2026-12-28
> Published: 2026-12-17

## Repository Snapshot & README (https://github.com/anthropics/rattle, snapshot 2026-12-28)

- Repository: `anthropics/rattle`, Apache License 2.0 (`Copyright 2026 Anthropic PBC`).
- Snapshot metrics (2026-12-28): `33.9k` stars, `2.9k` forks, `466` open issues, `1` commit (`3237c14`, `Initial release` by `@antsujay` / Sujay Jayakar), `0` published releases.
- Maintenance status: "Research preview. Not maintained and not accepting contributions."
- Security warning: "Rattle is not security audited, so it should not be used for deployment or verification of untrusted or malicious code."
- Stated goals:
  - Correctness: "Rattle enables end-to-end verification of general-purpose programs, all the way down to their executable's bytes running on the target processor. It includes memory safety by default but scales up to functional correctness proofs of large systems, and it clearly states its assumptions on its environment."
  - Fast compilation (goal, not measured baseline): "Rattle aims for 10x faster debug builds than Rust and fast incremental builds, with less than 100ms from an edit to a binary in incremental mode."
  - Fast binaries: "Rattle is as expressive as Rust and is suitable for low-level systems programming, from OS kernels and drivers to language runtimes to distributed systems. It has a fully verified, self-hosted O3 backend that is competitive with LLVM O3."
  - Design thesis for AI-generated code: "Our design of Rattle is intended to scale to large codebases and with increasing model intelligence, where smarter models can assist with mechanizing the proofs for increasingly complex implementations. We believe formal verification of programs is a critical technology for enabling the correct and secure development of software when LLMs write most code."
- Top-level artifacts:
  - `rattle/`: "The Rattle language: its compiler, program logic, standard library and examples"
  - `antt/`: "AnTT, the dependent type theory and proof assistant in which contracts and proofs are written"
  - `x86-model/`: "A formal model of x86 processors and Linux processes, in both Lean and AnTT"
  - `skills/`: two Agent Skills files for coding agents (one for Rattle, one for AnTT).
- Language & MIR verification pipeline:
  - Functions are annotated with `requires` and `ensures` contracts expressed in AnTT; `#[total]` marks functions that must terminate without panicking.
  - README `Vec::at` example: `#[total] pub fn at(&self, index: usize) -> &T requires { index < length self.now } ensures { specs.IsAt self.now index result.now } { unsafe { &*self.buffer.as_ptr().add(index) } }` — removes runtime bounds checks because callers prove `index < length self.now` at compile time.
  - "Rattle has fully defined formal semantics on its MIR, the compiler's intermediate representation, and a function's contracts are lifted into proof obligations over its MIR. The compiler then lowers MIR into an x86 Linux executable via its verified backends, and each backend has to prove that it preserves the original program's semantics. Because the surface language does not currently have defined semantics, the frontend's compilation of Rattle source to MIR is trusted."
  - "The compiler itself is bootstrapped directly from AnTT."
- Demonstrations included in repository:
  - Verified expression-language compiler emitting x86 Linux executables, specified by an interpreter.
  - Verified `zlib`: "decompresses whole files about 1.5x as fast as libdeflate, the fastest unverified library in our preliminary benchmark. Three implementations meet the same 500-line specification, and even the inline AVX-512 assembly is proved."
  - Verified ray tracer: proved from physics over real numbers down to floating point, SIMD, and threads; preliminary performance competitive with industry ray tracers on millions of shapes.
  - AnTT Mathlib port: "Nearly all of Lean's Mathlib, as an AnTT library: over 230,000 theorems, translated and checked."
  - AnTT research math stress test: "An existing Lean proof of the Generalized Riemann Hypothesis, based on Levent Alpöge's proof with Claude, and translated into 1.4 GB of AnTT proof terms and checked. ... Note that this proof has not been peer-reviewed yet."
  - Formal x86 processor & Linux model: "Linux boots on the model, from reset to a shell on four processors. It can also boot a second Linux inside a virtual machine. ... Full user-space applications, such as GCC, Python, Java with its JIT, nginx and Doom run. Even Lean runs on the model, where it checks a proof about the model while running on the model."
- Notable platform & ecosystem limits (from README Open Questions & Security Considerations):
  - Target support: "We currently only support x86-64 Linux with no glibc."
  - Build & packaging: "Rattle currently assumes a monorepo-like setup driven by Bazel and doesn't provide any package registry."
  - Effects & contract legibility remain open questions: "Can we unify these with an effect system in the surface language?" and "How can we make contracts legible to human readers that aren't familiar with AnTT?"
  - Abort-freedom / resource bounds, liveness, constant-time / side channels, and FFI composition remain open problems.
  - Technical foundations acknowledged: Rust syntax/type system/MIR/Polonius borrow checker, Iris/RustBelt/RefinedRust, MiniRust/Miri/Interaction Trees, CompCert/Concurrent CompCert, Cartesian cubical type theory (AnTT), and x86-TSO memory model.

## Threat Model Summary (https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md, snapshot 2026-12-28)

- Guarantees (assuming trusted base is correct): no undefined behavior for any input/thread schedule; meets `main`'s contract including never panicking if specified; terminates if `main` is `total`, no thread is starved, and Linux answers runtime calls (a `total` program does no IO).
- Resource exhaustion / vacuous satisfaction caveat: "A verified program can still abort by running out of a resource, such as stack, heap or threads, and the backend's theorem allows a stack overflow at any call. This means that a program that overflows its stack immediately satisfies any contract, so you still need to run it to know that it makes progress."
- Unproved builds: "Rattle makes no guarantees for a program that's built without proofs, where even safe code can corrupt memory."
- Seven trusted components (TCB — not mathematically proved):
  1. `AnTT`: "We trust AnTT's kernel, elaborator and cache, along with our interface to them. Its kernel and elaborator are new, and no person has read the kernel line by line."
  2. `The front end`: "Proofs are about MIR, so a bug in lowering source to MIR or in reading a contract means that we verify the wrong program or statement."
  3. `The definitions`: MIR semantics, program logic definitions, theorem statements (including backend), and standard library contracts.
  4. `The machine model`: models of x86 and Linux (Lean version is tested, often on an emulated processor, not proven to match real systems; AnTT version assumed equivalent).
  5. `The driver`: code invoking AnTT, acting on its answer, and writing the executable.
  6. `The rattle executable`: "The backend's source is verified, but the executable that you run is not, so we also trust its bootstrap and the AnTT and musl libraries it links."
  7. `The build`: Bazel, build rules, caches, and SHA-256.
- Non-trusted components: "The borrow checker and proof generator are not trusted, since AnTT checks their output."
- Machine assumptions (unchecked at runtime): `x86-64-v3` processor, kernel behaving as `Linux 6.18` intends, no debugger attached, no `/proc` memory writes, FDs `0`, `1`, and `2` open at startup, no blocking seccomp filters.
- Foreign code (FFI): "Each foreign function's contract becomes an axiom, and one false axiom voids every guarantee, including memory safety. ... These programs are only verified down to MIR, so we also trust the backend's handling of them, the linker, libc and everything else in the executable."
- Known holes documented in `THREAT_MODEL.md`:
  - Stale AnTT caches: "AnTT has accepted false statements because of stale files" (reproduced by running prover steps by hand).
  - Custom axioms in AnTT: inferred parts of custom axioms can depend on library build order (reproduced under Bazel to verify a false contract).
  - Editing during a build.
  - Misleading contracts: e.g., `Some LIMIT` in a pattern binds a new variable and matches any `Some` without warning.
  - Unlinked libraries: may contain unproved modules; only rely on contracts from a verified whole program.
- Known frontend bugs: "The front end's correctness is best effort, and it silently miscompiles some programs, for example by picking a different method than you would expect. These programs can still be verified, since the proof describes the MIR that the front end produced rather than the source as you read it."
- Internal testing note: AI agents audited nearly all of `rattle/` (excluding AnTT and the machine model), found no miscompilations in the verified backend for programs without foreign code, but found "dozens of bugs in the front end, foreign code support and contracts. Some are still open and unlisted".

## External Technical Audits & Reality Checks (2026-12-19)

- Issue `#221` (`https://github.com/anthropics/rattle/issues/221`, `2026-12-19`, citing internal repo files `antt/docs/kernel/proved.md`, `soundness-record.md`, and `bootstrap.sh`):
  - Notes that the advertised verified secondary kernel (`kernels/proved` via Charon + Aeneas in Lean) does not include its proof or translator patches in the published repo (quoting `antt/docs/overview.md`: "Neither the proof nor our patches of the translators are published, so you have our word for it.").
  - Cites `soundness-record.md`: main kernel `kernels/judge` (`17,238` code lines including embedded bytecode compiler and VM) had `4` closed proofs of False (`J2`, `J3`, `J4`, `J5`) on Dec 11–14 before release; across AnTT since Aug 31, the log lists `591` "wrong yeses" including `31` accepted false statements with `8` still open at release (`E291`, `C116`, `C93`, `E280`, `E273`, `C104`, `C117`, `C125`), plus `139` elaborator bugs (`R1` to `R139`).
  - Notes `bootstrap.sh` builds with `--unproved` and prints "The compiler is build/rattle, and no theorem covers it", statically linking ~`500k` LOC of unverified Rust (AnTT, allocator, LLVM `memory.rs`, musl) across ~`140` FFI axioms; `12` modules in `core`/`alloc`/`std` are marked `unproved`.
  - Repository composition reported in issue `#221`: `13.27M` total lines, of which `6.59M` lines are auto-translated Mathlib + TSV tables, plus `195` third-party directories (`160` in `rattle/third_party/`, `31` in `antt/third_party/`, `4` in `x86-model/third_party/`).
- Alex Ber technical analysis (`https://alex-ber.medium.com/anthropics-rattle-language-code-with-a-mathematical-proof-5f45cf1b93df`, `2026-12-19`):
  - Clarifies that "10x faster debug builds" and "under 100 ms" incremental rebuilds are stated long-term design goals rather than measured results; a full initial build of the compiler takes `4` to `6 hours` on a `12`-core machine.
  - Clarifies that the `1.5x` `zlib` speedup over `libdeflate` comes from preliminary warm-state whole-file decompression on AMD Zen 5 CPUs without streaming mode or preset dictionaries; on fresh `4 KB` blocks, the same code runs `3x` to `5x` slower than `libdeflate`.
  - Notes Anthropic's December 2026 AI-assisted audit uncovered roughly `40` bugs in the unverified frontend.
