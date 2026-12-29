# 效应系统三类谱系与直接风格在 JVM/TS 生态的逃逸边界

> Sources: Kotlin `KEEP-0367` & Kotlin `2.4.0` 发布公告/官方文档, 2026-06-03 / 2026-07-14（修订 2026-11-24）; Arrow Core `Raise` API 文档、`Fold.kt`（`main` / `2.4.0`）、Rock the JVM 与 `arrow-kt/arrow#3391` / commit `4bd8694146be`, 2023–2026; OpenJDK `JEP 506`（JDK 25）、`JEP 533`（JDK 27）、`JEP 543`（JDK 28）与 HappyCoders 实证说明, 2025–2026; Scala 3 `experimental.captureChecking` 官方文档, 2026; Anomaly Blood README, 2026-12-27
> Raw: [效应系统与直接风格 JVM/TS 边界一手规范](../../raw/programming-languages/2026-12-28-effect-systems-jvm-ts-specs-and-escape-boundaries.md); [Blood 开源文档、安全公告与基准复测](../../raw/software-factory/2026-12-28-blood-lang-open-source-docs-security-and-benchmarks.md)
> Updated: 2026-12-28

## 概览

「效应系统（Effect System）」在工程讨论中常被混用来指代三种底层机制截然不同的方案：一是以 ZIO、Effect-TS 为代表的单子蓝图（Monadic Blueprint），把依赖、类型化错误与并发全装进惰性描述值；二是以 Blood `needs`/`provide`、Kotlin `context parameters` + Arrow `Raise` 与 Java `ScopedValue` + `StructuredTaskScope` 为代表的直接风格（Direct-Style）能力传递加单次退出；三是以 OCaml 5、Koka 为代表的可恢复代数效应（Resumable Algebraic Effects）。在主流 JVM 生态中，直接风格大幅降低了调用链染色与心智负担，但 Kotlin 与 Java 均未在类型系统中加入静态生命周期或捕获集合追踪，因此所有「能力是否逃逸出作用域」的保护只能依赖运行时守卫（`RaiseLeakedException`、`NoSuchElementException`、`StructureViolationException`），直到 Scala 3 仍在实验阶段的 Capture Checking 才在 JVM 上给出静态拦截逃逸闭包的参照解。

## 三类效应谱系与主流范式对照

以下分类基于各语言机制与公开规范归纳（架构归类与横向对比属机制综合，后文各节逐项锚定一手规范原文）：

| 谱系 | 代表实现 | 依赖/错误声明方式 | 控制流与恢复能力 | 能力逃逸防线 |
|------|----------|-------------------|------------------|--------------|
| 单子蓝图（Monadic Blueprint） | ZIO（Scala）、Effect-TS（TypeScript） | 编码进返回类型参数（如 `Effect<A, E, R>`） | 运行时解释器统一调度并发、取消、重试与资源回收 | 蓝图需显式提供环境才能执行，但会传染调用栈并抬高生态接入成本 |
| 直接风格：静态能力 + 单次退出 | Blood `needs`/`provide`；Kotlin `context parameters` + Arrow `Raise` | 能力写入函数签名（Blood 编译期解析；Kotlin 隐式值参数） | 普通同步/挂起调用；错误处理通过单次短路退出（Arrow 靠内部异常） | Blood 由编译期所有权与能力规则约束；Kotlin/Arrow 无静态逃逸检查，靠运行时异常兜底 |
| 直接风格：动态作用域 + 结构化并发 | Java `ScopedValue`（JEP 506）+ `StructuredTaskScope`（JEP 533/543） | 绑定不进入方法签名；并发错误通过 `join()` 抛出受检 `ExecutionException` | 虚拟线程直接阻塞写法 + `try`-with-resources 约束子任务生命周期 | 运行时绑定检查与线程继承边界；无编译期签名约束 |
| 可恢复代数效应（Resumable Algebraic Effects） | OCaml 5、Koka | 效应行类型或运行时 handler 捕获 | 支持保存并多次或单次恢复 continuation（可实现自定义调度器、协程、回溯） | 取决于语言是否配套静态效应行检查（Koka 静态、OCaml 5 核心态未内置静态效应类型） |

### 与 Java 受检异常及响应式编程的分界

- **相较 Java 受检异常（Checked Exceptions）**：受检异常只表达失败路径，且在 Lambda / Stream 高阶函数组合中因函数式接口签名刚性而高频受阻，容易迫使业务代码包装成非受检异常；效应系统把「依赖/环境注入、类型化失败与作用域生命周期」收拢到同一组设计中，其中直接风格能力参数试图保留普通控制流并缓解高阶函数签名摩擦。
- **相较响应式编程（Reactive，如 Reactor / RxJava）**：响应式框架通过发布订阅算子链避免阻塞操作系统线程，但调试栈破碎且全链路算子化；Java 虚拟线程配 `StructuredTaskScope` 与 Kotlin 协程配 `context parameters` 恢复了直接风格的顺序阅读与调用栈，把并发与背压的复杂性从业务算子移回运行时调度层。

## Kotlin Context Parameters 与 Arrow Raise：签名可见但无静态逃逸检查

### 1. `KEEP-0367` 语义与 Kotlin `2.4.0` 稳定边界

- **核心变化（`KEEP-0367`）**：用具名上下文参数 `context(name: Type)` 和匿名占位 `_` 替代旧版 context receivers，移除 `this@Type` 写法改用 `contextOf<A>()`。上下文参数计入函数签名（覆写与重载要求类型与顺序一致）。
- **明确的语言边界（`KEEP-0367`）**：构造函数不允许声明上下文参数（取消类级 context）；属性只能对整个属性统一声明上下文参数，不能单独为 getter 或 setter 声明；可调用引用（callable references）在创建点急切解析所需上下文参数，生成引用类型不再包含上下文。
- **本质是隐式值参数**：`KEEP-0367` 中的上下文参数在语义上属于编译器隐式传递的值参数，编译器不对其施加借用生命周期或逃逸检查。
- **Kotlin `2.4.0` 稳定范围**：此前在 Kotlin `2.2.0` 与 `2.3.0` 处于 Experimental；在 Kotlin `2.4.0` 中，官方 `whatsnew24.html` 精确界定稳定范围为 `"Context parameters, except for context arguments and callable references"`。用于化解 `2.3.20` 重载解析变更歧义的显式上下文实参（explicit context arguments）仍为 Experimental，需启用 `-Xexplicit-context-arguments`。

> **Status: Disputed**（发布日期双口径）
> JetBrains 官方博客（`blog.jetbrains.com/kotlin/2026/06/kotlin-2-4-0-released/`）标注 Kotlin `2.4.0` 发布日期为 `2026-06-03`，而 Kotlin 官方文档 `whatsnew24.html`（最后修改 `2026-11-24`）页面顶部标注为 `Released: July 14, 2026`（`2026-07-14`）。引用具体日期时需标明出处。

### 2. Arrow `Raise` 的短路机制与运行时防逃逸陷阱

- **内部靠 `CancellationException` 短路**：Arrow Core 文档将 `@DelicateRaiseApi expect sealed class RaiseCancellationException : CancellationException` 定义为驱动 `Raise` 短路行为的内部机制，并配合 `@JvmInline value class Trace(exception: CancellationException)` 检查 `raise` 调用栈。
- **宽泛 `catch (Exception)` 陷阱**：因为短路依赖异常抛出，业务代码若直接写宽泛 `try { ... } catch (e: Exception)` 会把 `RaiseCancellationException` 一并吞掉，破坏类型化错误传播与协程取消语义。Arrow 提供专用 `arrow.core.raise.catch` 避开 `CancellationException` 以及 JVM 致命错误（`OutOfMemoryError`、`VirtualMachineError`）。
- **能力逃逸只靠调用时运行时兜底（`1.2.3` 返回类型检查已回退）**：由于 Kotlin 编译器不检查 `context(raise: Raise<E>)` 是否被闭包捕获后带出作用域，Arrow `1.2.3` 曾短暂在 `fold` 中运行时拦截 `Function<*>`、`Lazy<*>`、`Sequence<*>` 返回值并抛出 `IllegalStateException`（另附 `foldUnsafe` 绕过）。但 `arrow-kt/arrow#3391`（2024-03-04 至 2024-04-03）指出该检查会误杀合法返回独立闭包的代码，维护者随即在 commit `4bd8694146be`（2024-03-18，`Revert foldUnsafe`）删除该检查与 `foldUnsafe` 并随 Arrow `1.2.4` 回退。在 Arrow `2.x` 与当前 `main`（截至 `2026-12-16` 最新版 `2.4.0`）的 `Fold.kt` 中，`fold` / `foldTraced` 已无返回类型拦截，逃逸保护完全依赖两处运行时检查：`DefaultRaise` 在作用域结束执行 `complete()`（`isActive.getAndSet(false)`）后，若延迟闭包再调用 `raise` 便抛出 `RaiseLeakedException`（继承自 `IllegalStateException`）；同时 `CancellationException.raisedOrRethrow` 通过 `this is RaiseCancellationException && this.raise === raise` 重抛不属于当前作用域的 `CancellationException`。

## Java `ScopedValue` 与 `StructuredTaskScope`：运行时作用域与阻塞中断陷阱

### 1. `JEP 506`（JDK `25` 正式定稿）：无签名侵入的动态作用域

- **演进与定稿**：`ScopedValue` 经 JDK `20` 孵化（JEP 429）与 JDK `21`–`24` 四轮预览（JEPs 446、464、481、487），于 JDK `25` 通过 `JEP 506` 定稿（`ScopedValue.orElse` 不再接受 `null`）。
- **核心语义**：值一次写入，在 `ScopedValue.where(NAME, value).run(...)` 或 `.call(...)` 划定的动态作用域内只读可见，嵌套重绑定在离开内层作用域时自动恢复外层绑定。每个线程维护 `16` 项缓存（HappyCoders 2026-09-30 说明）。
- **刻意不进方法签名**：`JEP 506` 明确申明 `"It is not a goal to change the Java programming language."`。这意味着调用方无法从方法签名看出被调函数依赖哪些 `ScopedValue`；若在未绑定线程上直接调用 `get()`，会在运行时抛出 `NoSuchElementException`（需用 `isBound()`、`orElse(...)` 或 `orElseThrow(...)` 防御）。
- **跨线程池继承断崖**：`JEP 506` 原文规定，通过 `StructuredTaskScope` 派生的子线程会以引用方式零拷贝自动继承父线程的 `ScopedValue` 绑定；但 `ForkJoinPool` 等传统线程管理类因无法保证子线程在父作用域退出前结束，**不支持自动继承**。同样，直接交给 `ExecutorService`、`CompletableFuture` 或独立 `Thread.ofVirtual().start(...)` 的任务不会继承绑定，跨自定义执行器必须手工捕获并重新绑定（例如通过 `TaskDecorator`）。

### 2. `JEP 533`（JDK `27`）与 `JEP 543`（JDK `28` 定稿）：结构化并发的 API 变更与不可中断阻塞

- **定稿状态与 API 形态**：`JEP 533`（JDK `27` 第七轮预览）重塑 API 后，`JEP 543`（JDK `28` Integrated，2026-10-17）原样定稿（`"without further change"`）。核心接口变为三类型参数的 `public sealed interface StructuredTaskScope<T, R, R_X extends Throwable> extends AutoCloseable`，其中 `R_X` 指定 `join()` 抛出的异常类型。
- **异常与超时口径变化**：默认 `open()`、`allSuccessfulOrThrow()`、`anySuccessfulOrThrow()` 与 `awaitAllSuccessfulOrThrow()` 使 `join()` 抛出受检 `ExecutionException`（取代 JDK `26` 及更早预览版的非受检 `FailedException`）；超时机制改用 `Joiner.timeout()` 替代 `onTimeout()`，超时取消作用域后 `join()` 抛出以 `CancelledByTimeoutException` 为原因的 `ExecutionException`；`Joiner.awaitAll()` 被移除，`open(UnaryOperator)` 用于在默认 fail-fast 策略上配置超时、名称或线程工厂。
- **不可中断阻塞 SDK 卡死 `close()` 陷阱**：`JEP 533` / `JEP 543` 明确不引入新线程取消机制，沿用标准线程中断（`interrupt()`），并给出明确警告：
  > Subtasks that do not respond to interrupts because, e.g., they block on methods that are not interruptible, may delay the closing of a scope indefinitely. The close method always waits for threads executing subtasks to finish, even if the scope is cancelled. Execution cannot continue beyond the close method until the interrupted threads finish.
- **结构违约与诊断**：在非拥有者线程上调用 `fork` 或破坏 `try`-with-resources 嵌套会抛出运行时 `StructureViolationException`；可用 `jcmd <pid> Thread.dump_to_file -format=json <file>` 导出带父子作用域层级的线程转储。

## 静态防逃逸参照：Scala 3 Capture Checking 与 Blood `needs` 对照

如果希望把「能力逃逸」和「隐式依赖」都前移到编译期拦截，目前 JVM 与新系统语言里有两种互补参照：

- **Scala 3 Capture Checking（静态捕获集合）**：通过 `import language.experimental.captureChecking` 开启，把受追踪能力标为 `FileOutputStream^`，使捕获该能力的闭包类型显式携带捕获集合（如 `() ->{f} Unit`、`String ->{fs} Unit`）。编译器能静态区分急切安全消费 `List(1, 2, 3).map { x => f.write(x); x * x }` 与逃逸惰性消费 `LazyList(1, 2, 3).map { x => f.write(x); x * x }`，在编译期直接拒绝后者；同时将 `CanThrow[E]` 纳入 `Capability` 并禁止 `try` 结果捕获通用能力 `cap`。官方明确将其定位为研究项目且 `"still highly experimental and unstable, and it evolves quickly."`，尚未具备主流生产稳定性。
- **Blood `needs`/`provide`（编译期静态服务解析）**：函数通过 `needs { std.sys.Fs }` 声明依赖，调用点或测试用 `provide { std.sys.MemFs }` 或 `provide { std.tasks.Tasks.Deterministic }` 注入，由编译器静态解析服务调用。它把签名可见性、零运行时虚表替换与确定性测试结合得相当紧凑，但自身仍受限于 pre-alpha 所有权检查缺口，且工作区内 `caps` 并不限制调用方主动传入的服务（详见 Blood 与 Rattle 专文）。

## 工程选型与迁移判断（机制推断）

基于上述一手规范可得出以下工程判断（`best guess`）：

1. **JVM 团队无需等完美代数效应，但必须守住三条防线**：使用 Kotlin `2.4.0` `context parameters` + Arrow `Raise` 时，须通过静态 lint 或代码审查禁用裸 `catch (Exception)` 吞异常，并避免把 `Raise` 上下文捕获进跨作用域回调或惰性序列；使用 Java `ScopedValue` + `StructuredTaskScope` 时，须明确审计所有异步线程池边界（`ExecutorService` / `CompletableFuture` 不会自动透传）以及第三方 JDBC/HTTP/本地 JNI 阻塞调用是否响应 `interrupt()`。
2. **类型签名可见性与接入摩擦的权衡**：Java `ScopedValue` 保持方法签名零污染，适合跨多层框架透传请求上下文（如租户、追踪 ID），但不适合充当必须静态核验的业务能力契约；Kotlin `context parameters` 把能力显式写进签名，更接近 Blood `needs` 的显式依赖风格，但仍缺少静态捕获检查来兜底高阶闭包逃逸。
3. **TypeScript / Scala 存量重度异步栈**：若团队已重度投入 Effect-TS 或 ZIO，单子蓝图在统一取消、资源终结器与可组合错误通道上的完备度仍高于直接风格运行库组合，代价则是语法染色与新人上手曲线。

## 证据边界与未验证缺口

- **可查证一手规范**：`KEEP-0367` 设计边界、Kotlin `2.4.0` 稳定范围及博客/文档双发布日期差异、Arrow `RaiseCancellationException` / `arrow.core.raise.catch` / `RaiseLeakedException` / `raisedOrRethrow`、`arrow-kt/arrow#3391` 与 commit `4bd8694146be`（`1.2.4` 回退）及 `main` `Fold.kt`（`2.4.0`）、OpenJDK `JEP 506` / `JEP 533` / `JEP 543` 原文与 HappyCoders `16`-entry 缓存及非结构化线程池不继承说明、Scala 3 `experimental.captureChecking` 文档示例与实验状态声明、Blood `needs`/`provide` README 原文。
- **机制推断（`best guess`）**：三类效应谱系归纳、与受检异常/响应式编程的边界对照，以及面向工程团队的三条选型与防线建议。
- **未验证缺口**：本轮未在本机编译运行 Kotlin `2.4.0`、Arrow `Raise`、JDK `25`–`28` 或 Scala 3 Capture Checking 原型代码，未反编译核对具体 JVM 字节码开销，也未执行任何 JMH 微基准对比。

## See Also

- [Blood 与 Rattle：AI 时代两门新系统语言的工程验证与形式化证明路线](../software-factory/blood-and-rattle-agent-era-systems-languages.md)
- [面向 Agent 的语言演化与人类代码审美分裂](../software-factory/agent-native-languages-and-human-code-schism.md)
- [JVM 响应式栈的兴起与收缩](../pl-runtime-history/jvm-reactive-rise-and-contraction.md)
- [编程语言、运行时与生态演进史：总控、追踪清单与游标](../pl-runtime-history/overview-and-cursor.md)
