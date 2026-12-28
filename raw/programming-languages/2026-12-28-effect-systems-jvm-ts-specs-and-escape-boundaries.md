# Effect Systems & Direct-Style JVM/TS Boundaries: Primary Specs (KEEP-0367, Kotlin 2.4.0, Arrow Raise, JEP 506/533/543, Scala 3 Capture Checking)

> Source: https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0367-context-parameters.md ; https://kotlinlang.org/docs/whatsnew24.html ; https://blog.jetbrains.com/kotlin/2026/06/kotlin-2-4-0-released/ ; https://apidocs.arrow-kt.io/arrow-core/arrow.core.raise/index.html ; https://github.com/arrow-kt/arrow/issues/3391 ; https://github.com/arrow-kt/arrow/commit/4bd8694146be ; https://github.com/arrow-kt/arrow/blob/main/arrow-libs/core/arrow-core/src/commonMain/kotlin/arrow/core/raise/Fold.kt ; https://rockthejvm.com/articles/functional-error-handling-in-kotlin-part-3-the-raise-dsl ; https://openjdk.org/jeps/506 ; https://openjdk.org/jeps/533 ; https://openjdk.org/jeps/543 ; https://www.happycoders.eu/java/scoped-values/ ; https://nightly.scala-lang.org/docs/reference/experimental/capture-checking/ ; https://scala-lang.org/api/3.6.4/docs/docs/reference/experimental/cc.html
> Collected: 2026-12-28
> Published: 2026-11-24

## Kotlin Context Parameters: KEEP-0367 & Kotlin 2.4.0

- Proposal: `KEEP-0367` (`https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0367-context-parameters.md`).
- Summary of design changes from legacy context receivers:
  - Introduces named context parameters (`context(name: Type)`) and unnamed `_` (participates in context resolution without binding a name).
  - Context receivers are dropped; `this@Type` syntax is removed in favor of `contextOf<A>()`.
  - Constructors may not declare context parameters; context-in-classes are dropped.
  - Properties declare context parameters for the property "as a whole"; it is not possible to declare context parameters solely for the getter or setter.
  - Override and overloading: context parameters are part of the signature (type and order must coincide).
  - Callable references resolve their context arguments eagerly: the required context parameters must be resolved where the reference is created, and the resulting type does not mention context.
  - Semantics: context parameters are implicitly supplied value parameters, not borrowed references with compiler-enforced lifetime or escape checking.
- Kotlin `2.4.0` release dates and stabilization scope:
  - JetBrains Blog announcement (`https://blog.jetbrains.com/kotlin/2026/06/kotlin-2-4-0-released/`): published `2026-06-03` ("The Kotlin 2.4.0 release is out! Language: Stable context parameters, explicit backing fields, and multiple features for annotation use-site targets.").
  - Official Kotlin docs (`https://kotlinlang.org/docs/whatsnew24.html`, last modified `2026-11-24`): lists `Released: July 14, 2026` (`2026-07-14`).
  - Exact stabilization boundary in `whatsnew24.html`: "Context parameters, except for context arguments and callable references" graduated to Stable in Kotlin `2.4.0` (previously Experimental in Kotlin `2.2.0` and `2.3.0`).
  - Explicit context arguments remain Experimental in Kotlin `2.4.0` behind `-Xexplicit-context-arguments` (added to resolve overload ambiguities introduced by `2.3.20` overload resolution changes).

## Arrow Raise (Kotlin Typed Errors): Mechanism & Escape Guards

- API docs (`https://apidocs.arrow-kt.io/arrow-core/arrow.core.raise/index.html`):
  - `@DelicateRaiseApi expect sealed class RaiseCancellationException : CancellationException` — "RaiseCancellationException is a delicate api, and should be used with care. It drives the short-circuiting behavior of Raise."
  - `@JvmInline value class Trace(exception: CancellationException)` — "Allows to inspect the traces from where raise was called."
  - `catch`: "Allows safely catching exceptions without capturing CancellationException, or fatal exceptions like OutOfMemoryError or VirtualMachineError on the JVM."
  - `fold` executes a `Raise<Error>` computation and dispatches to `catch`, `recover`, or `transform`.
- Escape & leak guards (`https://rockthejvm.com/articles/functional-error-handling-in-kotlin-part-3-the-raise-dsl`, `2023-09-20`; `https://github.com/arrow-kt/arrow/issues/3391`, `2024-03-04` to `2024-04-03`; commit `4bd8694146be`, `2024-03-18`; `Fold.kt` on `main`, latest Arrow release `2.4.0` published `2026-12-16`):
  - Arrow `1.2.3` briefly added a runtime return-value check in `fold` (`if (it is Function<*> || it is Lazy<*> || it is Sequence<*>)`) throwing `IllegalStateException` (with `foldUnsafe` as an escape hatch). Issue `arrow-kt/arrow#3391` demonstrated false positives on valid code returning independent functions (e.g., a validator closure opening its own `either` scope without leaking the outer `Raise`), and maintainers agreed to revert rather than break valid code.
  - Commit `4bd8694146be` (`2024-03-18`, `Revert foldUnsafe`) removed both the `Function<*>`/`Lazy<*>`/`Sequence<*>` runtime check and `foldUnsafe`; the revert shipped in Arrow `1.2.4` (closed `2024-04-03`).
  - On Arrow `2.x` and current `main` (`Fold.kt`, latest release `2.4.0` on `2026-12-16`), `fold` / `foldTraced` contain no `Function<*>`/`Lazy<*>`/`Sequence<*>` return-type check. Runtime escape protection relies solely on: (1) `DefaultRaise` tracking `isActive = AtomicBoolean(true)` via `complete(): Boolean = isActive.getAndSet(false)` and throwing `RaiseLeakedException : IllegalStateException` when `raise` is called after `complete()`, and (2) `CancellationException.raisedOrRethrow(raise: DefaultRaise)` checking `this is RaiseCancellationException && this.raise === raise` and rethrowing any `CancellationException` from another scope.

## Java Scoped Values (JEP 506, Final in JDK 25)

- Primary spec: `JEP 506: Scoped Values` (`https://openjdk.org/jeps/506`, Status `Closed / Delivered`, Release `25`, Created `2025-03-24`, Updated `2025-06-06`).
- Evolution: incubated in JDK `20` (JEP 429), previewed in JDK `21`–`24` (JEPs 446, 464, 481, 487), finalized in JDK `25` with `ScopedValue.orElse` no longer accepting `null`.
- Core semantics:
  - "Unlike a thread-local variable, a scoped value is written once, and is available only for a bounded period during execution of the thread."
  - Dynamic scope via `ScopedValue.where(NAME, value).run(...)` or `.call(...)`; nested `where(...).run(...)` rebinds only for the inner scope and automatically restores the outer binding on exit.
  - "It is not a goal to change the Java programming language." Consequently, `ScopedValue` bindings do not appear in Java method signatures.
  - Unbound read behavior (`https://www.happycoders.eu/java/scoped-values/`, `2026-09-30`): calling `get()` when a `ScopedValue` is not bound in the current thread throws `NoSuchElementException`; callers use `isBound()`, `orElse(...)`, or `orElseThrow(...)`. Each thread keeps a `16`-entry cache for bound values.
- Inheritance & thread-pool escape boundary (verbatim from JEP 506):
  - "Scoped values in the parent thread are automatically inherited by child threads created with StructuredTaskScope. ... Unlike with thread-local variables, there is no copying of a parent thread's scoped value bindings to the child thread."
  - "Legacy thread management classes such as ForkJoinPool do not support inheritance of scoped values because they cannot guarantee that a child thread forked from some parent thread scope will exit before the parent leaves that scope."
  - Likewise, threads started via `ExecutorService`, `CompletableFuture`, or standalone `Thread.ofVirtual().start(...)` do not automatically inherit bindings (`happycoders.eu`, `2026-09-30`); crossing custom executors requires explicit capture and rebinding (e.g., via a `TaskDecorator`).

## Java Structured Concurrency (JEP 533 in JDK 27; JEP 543 Final in JDK 28)

- Primary specs:
  - `JEP 533: Structured Concurrency (Seventh Preview)` (`https://openjdk.org/jeps/533`, Status `Closed / Delivered`, Release `27`, Created `2025-12-12`, Updated `2026-08-19`).
  - `JEP 543: Structured Concurrency` (`https://openjdk.org/jeps/543`, Status `Integrated`, Release `28`, Created `2026-08-05`, Updated `2026-10-17`): "We here propose to finalize Structured Concurrency in JDK 28, without further change."
- API & exception changes introduced in JEP 533 (carried unchanged into JEP 543):
  - `public sealed interface StructuredTaskScope<T, R, R_X extends Throwable> extends AutoCloseable` adds a third type parameter `R_X` for the exception thrown by `join()`.
  - Default `open()`, `allSuccessfulOrThrow()`, `anySuccessfulOrThrow()`, and `awaitAllSuccessfulOrThrow()` cause `join()` to throw checked `ExecutionException` (replacing unchecked `FailedException` from previews through JDK `26`).
  - Timeout: `Joiner.timeout()` replaces `onTimeout()`; if timeout expires, the scope is cancelled and `join()` throws `ExecutionException` with `CancelledByTimeoutException` as the cause.
  - `Joiner.awaitAll()` was removed; `open(UnaryOperator)` allows configuring timeout/name/thread factory with the default fail-fast policy.
- Cancellation, blocking SDKs & inheritance (verbatim from JEP 533 / JEP 543):
  - Non-goal: "It is not a goal to replace the existing thread interruption mechanism with a new thread cancellation mechanism."
  - Blocking / interruption trap: "To allow for cancellation, subtasks must be coded so that they finish as soon as possible when interrupted. Subtasks that do not respond to interrupts because, e.g., they block on methods that are not interruptible, may delay the closing of a scope indefinitely. The close method always waits for threads executing subtasks to finish, even if the scope is cancelled. Execution cannot continue beyond the close method until the interrupted threads finish."
  - ScopedValue link: "Subtasks forked in a scope inherit ScopedValue bindings (JEP 506)."
  - Runtime enforcement: calling `fork` from a non-owner thread or breaking `try`-with-resources nesting throws `StructureViolationException`.
  - Observability: `jcmd <pid> Thread.dump_to_file -format=json <file>` records parent-child scope hierarchy.

## Scala 3 Capture Checking (Static Capability Escape Reference)

- Primary docs: `https://nightly.scala-lang.org/docs/reference/experimental/capture-checking/` (Copyright `2002-2026`, LAMP/EPFL) and `https://scala-lang.org/api/3.6.4/docs/docs/reference/experimental/cc.html`.
- Status: enabled via `import language.experimental.captureChecking`; explicitly described as "a research project that modifies the Scala type system to track references to capabilities in values" and "still highly experimental and unstable, and it evolves quickly."
- Mechanism & contrast with JVM runtime guards:
  - Marking a parameter as a tracked capability (`FileOutputStream^`) causes closures referencing it to carry a capture set in their type (e.g., `() ->{f} Unit` or `String ->{fs} Unit`).
  - Statically distinguishes eager safe consumption (`List(1, 2, 3).map { x => f.write(x); x * x }`) from escaping lazy consumption (`LazyList(1, 2, 3).map { x => f.write(x); x * x }`), rejecting the escaping closure at compile time rather than waiting for a runtime exception.
  - Integrates with checked exceptions by declaring `CanThrow[E]` as a `Capability` and preventing `try` results from capturing the universal capability `cap`.
