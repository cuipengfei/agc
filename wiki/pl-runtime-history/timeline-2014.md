# 2014 编年史（2014-03-18 至 2014-12-24）：完整年度主线、起点背景与收官格局

> Sources: Oracle Java 8 并发文档 & ADTmag, 2014–2020; Microsoft TypeScript / .NET / Roslyn / RyuJIT 官方博客, 2014; Spring Boot 1.0 官方博客与参考手册, 2014; Haskell GHC 7.8.1 / 7.10.1 RC1 / Facebook Haxl & ICFP '14, 2014; SML/NJ 110.78 发布说明, 2014; Erlang/OTP 17.0 & Elixir 0.13.0/1.0.0 发布公告, 2014; Scalaz Stream 0.4 & FS2 演进记录, 2014–2016; Apache Spark 1.0.0 / 1.2.0 & RxJava 1.0.0 发布说明, 2014–2015; Kotlin M9 / M10 官方博客, 2014; LLVM 博客 WebKit FTL JIT / LLVM 3.5.0 / V8 commit a1383e2250dc & 10-years, 2014–2018; Truffle PPPJ '14 论文 & Chibi-Scheme 0.7 & React Flux, 2014; Scala 2.11.0 / Go 1.3 & 1.4 & Context 博客, 2014; Python 3.4.0 / 2.7.9 / PEP 373 / PEP 484 / PEP 479, 2014–2020; Rust RFC 0230 / PR #18967 / Cargo crates.io / Stability / 1.0 Timeline 博客, 2014; Babel 博客与 InfoQ io.js 报道, 2014–2016
> Raw: [时间线章程与 2014 源材料摘录](../../raw/pl-runtime-history/2026-12-29-time-travel-charter-and-2014-timeline-sources.md); [2014 全年补录、纠错与候选队列源材料](../../raw/pl-runtime-history/2026-12-29-2014-audit-supplement-and-candidate-backlog-sources.md)
> Updated: 2026-12-29

## 概览

本页完整记录 `2014` 年已完成讲解的全部主线事件与侧记：包含原第 `1`–`3` 站（`2014-03-18` 至 `2014-12-10` 共 `15` 条主线与 `6` 条侧记）、起点前背景（Python `3.4.0`）、**2014 补录第 1 站**（`2014-03-18` 至 `2014-04-29`，`5` 条主线 + `2` 条侧记）、**2014 补录第 2 站**（`2014-05-30` 至 `2014-11-18`，`5` 条主线 + `6` 条侧记），以及**2014 补录第 3 站 / 收官站**（`2014-11-20` 至 `2014-12-24`，`4` 条主线 + `3` 条侧记）。

至此 `2014` 年候选队列已全部出清，当前时间游标停在 `2014-12-24`（暂不进入 `2015`），续写状态见 [总控与游标页](overview-and-cursor.md)。

## 起点前背景：Python 3.4.0（2014-03-16）

Java SE 8 发布前两天，Python 官方发布 `Python 3.4.0`（官方页面正文记 `2014-03-16`，页头元数据记 `2014-03-17`；最终版 `3.4.10`，`2019-03-18` 停止维护）。该版本虽落在 `2014-03-18` 起点锚点之前，但直接奠定了此后十年 Python 异步 I/O 与标准库工程化的基础：

- **异步与标准库核心**：通过 `PEP 3156` 引入 `asyncio` 异步 I/O 框架，`PEP 428` 引入 `pathlib`，`PEP 435` 引入 `enum`，`PEP 443` 引入单分派泛型函数。
- **运行时与工具链**：通过 `PEP 442` 改进对象终结语义，`PEP 445` 新增自定义内存分配器 C API，`PEP 453` 内置 `pip` 安装器，`PEP 454` 引入 `tracemalloc` 内存分配追踪，`PEP 446` 默认阻止子进程继承文件描述符。

## 第一站：2014-03-18 至 2014-04-09

| 日期 | 事件 | 核心维度与关键事实 | 源层级 |
|------|------|--------------------|--------|
| `2014-03-18` | Java SE 8 / JDK 8 | `JSR 335` Lambda、接口默认方法、`JSR 310` 日期 API、Stream；`JEP 122` 用 Metaspace 替换 PermGen；`invokedynamic` + `LambdaMetafactory` | 新闻 + 二手参考 |
| `2014-04-02` | TypeScript `1.0` | Build `2014` 发布，进入 Visual Studio `2013` 与 Eclipse，开放社区 PR 与 `.d.ts` 生态（Wikipedia 表格记 `2014-04-12`，以官方博客为准） | 一手官方博客 |
| `2014-04-03` | Roslyn 开源与 `.NET Foundation` | C# / VB 编译器改称 `.NET Compiler Platform` 并开源公开 API；成立 `.NET Foundation` 托管 Roslyn、ASP.NET MVC、Entity Framework、Xamarin | 一手官方博客 |
| `2014-04-09` | Haskell GHC `7.8.1` | `base-4.7.0.0`；Closed Type Families、Pattern Synonyms、Type Holes、`Coercible` 与 Roles；STG-to-Cmm 新代码生成器默认启用、小严格字段自动拆箱 | 一手公告 + 社区汇总 |
| `2014-04-09` | Erlang/OTP `17.0` / BEAM | 实验性 Maps 与 dirty schedulers、`{active, N}` socket、named funs、默认启用 memory carrier migration、改用整数 OTP 版本体系 | 一手发布公告 |

### 第一站补充细节与侧记

- **Java 8 编译机制与退潮结局**：`invokedynamic` 指向 `LambdaMetafactory` 的编译策略后续被 JDK `9` `JEP 280` 字符串拼接、records 与 pattern switch 复用；同期引入的 Nashorn JavaScript 引擎于 Java `15`（September `2020`）经 `JEP 372` 移除。
- **GHC `7.8.1` 交互与类型细节**：Type Holes 概念借鉴自 Agda；`Coercible` 与 Roles 修复了 `GeneralizedNewtypeDeriving` 的类型安全边界；GHCi 默认关闭 monomorphism restriction 并默认采用动态链接，同时加入 `AllowAmbiguousTypes`、`EmptyCase` 与 `MINIMAL` pragma。
- **侧记 — Python `PEP 373`（April `2014` 更新）**：Python `2.7` 生命周期终止时间延后五年至 `2020`（`PEP 404` 确认无 Python `2.8`，终版 `2.7.18` 发布于 `2020-04-20`）。
- **侧记 — Rust Cargo（March `2014`）**：Yehuda Katz 宣布启动 Cargo 包管理器开发。

## 第二站：2014-04-10 至 2014-09-18

| 日期 | 事件 | 核心维度与关键事实 | 源层级 |
|------|------|--------------------|--------|
| `2014-04-21` | Scala `2.11.0` | 核心 `scala-library` jar 字节码削减 `20%`；拆出 `xml`/`parsing`/`swing`/`continuations`；实验性 `GenBCode` 与 `-Ydelambdafy:method`；实验性 Scala.js | 一手发布说明 |
| `2014-06-18` | Go `1.3` | 零语言改动；`8KB` 分段栈改为连续栈（溢出扩至 `2x`，GC 低于 `1/4` 缩半）消除 "hot split"；精确栈扫描；并发清扫 GC；新增 `sync.Pool` | 一手发布说明 |
| `2014-07-21` | TypeScript 新编译器与迁往 GitHub | 公布重写编译器（覆盖 parser/checker/language service/emitter），源码、issue 与 wiki 从 CodePlex 迁往 GitHub | 一手官方博客 |
| `2014-09-03` | LLVM `3.5.0` | 首个要求 `C++11` 构建的版本；全后端切换至 MC asm printer；合并 ARM64 与旧 AArch64 为统一 `AArch64`（含 FastISel 与 iOS 支持） | 一手发布说明 |
| `2014-09-18` | Elixir `1.0.0` | 自 `2011-01-09` 累计 `8,005` 次提交、`189` 位贡献者；承诺 SemVer 与 `v1` 兼容；`6` 个核心应用、Hex 包管理器、BEAM 互操作 | 一手官方公告 |

### 第二站补充细节与侧记

- **Scala `2.11.0` 工具链与集合提速**：编译器内部拆分为 presentation compiler、scaladoc 与 REPL；sbt `0.13.2` 的 `withNameHashing(true)` 改善增量编译；不可变 `HashMap` / `HashSet` 结构共享提速，可变 `LongMap` / `AnyRefMap` 分别最高提速 `4x` / `2x`；REPL 新增 `:kind` 与 `:javap`。
- **TypeScript 编译器重写后续**：重写后的编译器于 `2014-10-06` 随 TypeScript `1.1` CTP 发布；二手资料 Wikipedia 记述官方宣称编译速度提升 `5x`。
- **LLVM `3.5.0` 平台细节**：移除全部非 MC 汇编输出路径，改进 CMake `LLVMConfig.cmake` 导出，支持 `arm64-apple-ios7.0`，并将 PowerPC64LE 默认 ABI 切至 `ELFv2`。
- **侧记 — JVM 响应式起势**：Maven Central 记录显示 Akka Streams `0.2` 于 `2014-04-16` 发布，Norman Maurer 于 `2014-04-17` 公布 Reactive Streams 脱离隐身模式（ADTmag 于 `2014-04-22` 刊发媒体报道）；`2014-09-16` The Reactive Manifesto (`2.0`) 正式发布，详见 [JVM 响应式栈的兴起与收缩（2014–2026）](jvm-reactive-rise-and-contraction.md)。
- **侧记 — Rust `0.11.0`（`2014-07-02`）**：推进 `Box<T>` 指针模型过渡。

## 第三站：2014-09-19 至 2014-12-10

| 日期 | 事件 | 核心维度与关键事实 | 源层级 |
|------|------|--------------------|--------|
| `2014-09-28` | `6to5` / Babel 初始发布 | Sebastian McKenzie 创建，将 `ES6+` 转译至 `ES5`（配 `core-js`）；后更名 Babel，演进为插件化 AST 平台支持 TC39 提案、JSX 与 codemods | 项目博客 + 二手百科 |
| `2014-09-29` | Python `PEP 484`（Type Hints） | 目标 Python `3.5`；复用 `PEP 3107` 注解与方括号泛型、`typing` 模块、`.pyi` 与 Typeshed；明确保留动态类型且不做运行时提速 | 一手 PEP 规范 |
| `2014-11-12` | 微软宣布开源 `.NET Core` | 在 `.NET Foundation` 下于 GitHub 开源模块化 `CoreCLR` + `CoreFX`；当日上线 `dotnet/corefx`，`CoreCLR` 计划于 Build `2015` 前开源 | 一手官方博客 |
| `2014-11-20` | Rust 移除运行时与 `libgreen` | `RFC #230`（`2014-09-16` 合并）与 `PR #18967`（关闭 `#17325`）移除 `Runtime` trait、`librustrt`、`libgreen`、`libnative`，`libstd` 绑定 OS 原生线程 | 一手 RFC 与 PR |
| `2014-12-10` | Go `1.4` | 最后一版 Plan 9 C 工具链；运行时大部改用 Go 重写；全精确 GC 降堆 `10%–30%`；初始栈 `8 KB` 降至 `2 KB`；加入写屏障、`internal` 包与 `go generate` | 一手发布说明 |

### 第三站补充细节与侧记

- **Rust 运行时拆除链路**：`aturon` 于 `2014-09-09` 提交 `RFC #230`（`2014-09-16` 合并），`PR #17673` 拆解 `librustuv`，`PR #18967`（"Finish runtime removal"）于 `2014-11-20` 自动合并（部分时区显示 `2014-11-21`）。
- **Go `1.4` 底层数据变动**：初始 goroutine 栈由 `8,192` 字节（`8 KB`）减至 `2,048` 字节（`2 KB`）；接口数据字改为仅存指针，使 `reflect.Value` 从 `4` 字缩至 `3` 字；堆写屏障为 Go `1.5` 并发 GC 奠定基础。
- **侧记 — `io.js` 分叉（`2014` 年 `12` 月初）**：Node.js 在 `0.10` 与 `0.12` 间停滞 `23` 个月后，Fedor Indutny、Trevor Norris、Isaac Z. Schlueter、Mikeal Rogers 等核心贡献者发起 `io.js` 分叉以推进开放治理与 V8 跟进；此举促成 February `2015` 成立 Node.js Foundation 并于 `2015-09-08` 合并为 Node `4.0`，确立 LTS 周期。
- **侧记 — 前端静态类型加速**：TypeScript `1.3`（`2014-11-12`，`protected`、tuples）与 `1.4` 预览（`2014-11-18`，union types、type guards）紧随新编译器推进；Facebook 亦于 `2014` 年推出 Flow。
- **年末节点去向（`2014-12-11` 至 `2014-12-24`）**：`12` 月中下旬存在 `6` 个明确核验节点（Rust `1.0` 发布排期、Kotlin M10、Spark `1.2.0`、GHC `7.10.1 RC1`、Akka Streams `1.0-M2`、SML/NJ `110.78`），已纳入 [候选队列](overview-and-cursor.md) 待补录第 `3` 站展开（其中 Akka Streams `1.0-M2` 已入 JVM 响应式专题）。

## 2014 补录第 1 站：2014-03-18 至 2014-04-29（最早 5 件主线事件）

按修订后的候选清单规则，对 `2014` 年漏项跨全部 `18` 个对象排定日期后，先截取最早的 `5` 件主线事件补齐并发抽象、函数式流处理、生态交付与 JIT 编译器底座四条脉络：

| 日期 | 事件 | 核心维度与关键事实 | 源层级 |
|------|------|--------------------|--------|
| `2014-03-18` | Java 8 `CompletableFuture` 与并发原语 | `CompletionStage<T>` 与 `CompletableFuture<T>` 引入可组合异步计算；配套 `ConcurrentHashMap` `30+` 新方法、`LongAdder`、`ForkJoinPool.commonPool()`、`StampedLock` | 一手官方文档 |
| `2014-04-01` | Spring Boot `1.0` (`1.0.0.RELEASE`) GA | 历时 `18` 个月（`SPR-9888`）、`1,720` 次提交、`54` 位贡献者；约定优于配置、内嵌容器、`java -jar` 可执行 JAR、无 XML 与代码生成、Actuator 监控端点 | 一手公告与手册 |
| `2014-04-07` | 微软 RyuJIT SIMD 预览 | `RyuJIT` 预览配合 `Microsoft.Bcl.Simd`；`Vector<T>` 作为 JIT intrinsics 将 MSIL 向量运算降维至 `128`-bit SSE2 或 AVX 指令 | 一手官方博客 |
| `2014-04-16` | Scalaz Stream `0.4` | 发布于 `scalaz` 邮件组（适配 Scalaz `7.0.6` 与 `7.1.0-M6`）；以 `Process[F[_], X]` 表达带效应且资源安全的纯函数式流，后演进为 FS2 | 一手公告 + 工程文档 |
| `2014-04-29` | WebKit FTL JIT 主干默认启用 | `r167958` 在 LLInt / Baseline / DFG 之上默认启用第四级 LLVM JIT；驱动 LLVM 引入 Patch Points、Stack Maps 与 `anyregcc` 支持去优化与内联缓存 | 一手 LLVM 博客 |

### 补录第 1 站补充细节与窗内侧记

- **Java 8 并发组合全景**：与 Java 8 同日发布的 `java.util.concurrent` 更新新增 `2` 个接口（`CompletionStage<T>`、`CompletableFuture.AsynchronousCompletionTask`）和 `4` 个类（`CompletableFuture<T>`、`ConcurrentHashMap.KeySetView<K,V>`、`CountedCompleter<T>`、`CompletionException`）；`StampedLock` 提供写锁、读锁与乐观读 `3` 种模式，`LongAdder`/`DoubleAdder` 通过降低竞争显著提升多线程计数吞吐。
- **Spring Boot `1.0` 部署与生态转折**：兼容 Java `1.6`+，通过 Starter POMs、`@EnableAutoConfiguration`、`spring-boot-maven-plugin` / `spring-boot-gradle-plugin` 与 `start.spring.io` 将 Java Web 服务从传统外部 Servlet 容器 WAR 部署推向轻量独立进程（`1.0.1` 安全补丁于 `2014-04-07` 跟进）。
- **RyuJIT SIMD 设计边界**：Immo Landwerth 公告指出，该设计保持 MSIL 与具体 CPU 指令集解耦，由 CLR JIT 在运行时映射硬件指令（Mandelbrot 基准宣称 SSE2 提速 `2`–`3`x、AVX 提速 `4`–`5`x），无 SIMD 硬件或旧 JIT 环境下仍可正常回退运行。
- **Scalaz Stream `0.4` 与纯函数式流**：`0.4` 发布公告同时预告了 `0.5` 对 `Process` 内部表示的性能与资源安全改进；相较朴素惰性 `Stream`，`Process[F[_], X]`（常取 `F` 为 `Task`）严格分离效应构造与执行——调用 `Process.run` / `runLast` / `runLog` 只把流规约为 `Task[Unit]` 等纯值描述，真正触发副作用与资源释放要等外层调用 `Task.run`（即 `process.run.run` / `process.runLast.run`），从而保持引用透明。
- **WebKit FTL 对 LLVM 的反向推动**：LLVM 官方博客（`2014-07-16`）指出这是 LLVM 首次在生产级动态语言 JIT 中支持自修改代码与 profile-guided 信息；DFG SSA 前端降维为带 `tbaa` 与分支权重元数据的 LLVM IR，经 LLVM 优化管线与 `MCJIT` 生成机器码，Patch Points + Stack Maps 让运行时可在去优化时重建低层级栈帧。
- **窗内侧记 — Elixir `0.13.0`（`2014-04-21`，与 Scala `2.11.0` 同日）**：要求 Erlang `R17`；引入支持模式匹配的 `maps` 与替代 records 的 `structs`，新增基于 `Enumerable`/`Collectable` 协议的推导式语法，并正式公布 `hex.pm` 包管理器与首届 `ElixirConf`（`2014` 年 `7` 月 `25`–`26` 日，奥斯汀）。
- **窗内侧记 — Firefox `29` `asm.js` 优化（`2014-04-29` 发布，Mozilla Hacks `2014-05-05` 评测报道）**：Firefox `29` 向正式版用户交付 `float32` 优化（约慢原生 C/C++ `1.5x`）与 AOT 提前编译及缓存，并通过 Unity + Emscripten WebGL 演示（`Dead Trigger 2`、`Angry Bots`）展示 WebAssembly 出现前的浏览器近原生执行路线。

## 2014 补录第 2 站：2014-05-30 至 2014-11-18（次早 5 件主线事件）

从 `2014` 候选队列顺延截取次早的 `5` 件主线事件，补齐 Scala 数据处理、Haskell 声明式并发、V8 新一代编译器底座、Kotlin Java 空安全互操作与 JVM 响应式生产稳定版：

| 日期 | 事件 | 核心维度与关键事实 | 源层级 |
|------|------|--------------------|--------|
| `2014-05-30` | Apache Spark `1.0.0` | `117` 位开发者贡献；确立 `1.X` 核心 API 稳定性；引入 alpha `Spark SQL` 与 `Catalyst` 优化器（支持 Hive/Parquet 谓词下推）；新增 `spark-submit`、YARN 安全集成与 Java `8` lambda 支持 | 一手发布说明 |
| `2014-06-10` | Facebook 开源 Haxl（配套 `2014-09` ICFP '14 论文） | Simon Marlow 与 Jon Purdy 等打造 Haskell EDSL 取代 Sigma 中的 `FXL`（超 `200,000` 行规则）；借助 `Applicative` `<*>` 自动并发、合并同源批量请求并缓存 | 一手博客与论文 |
| `2014-07-30` | V8 TurboFan 初版合入 | 提交 `a1383e2250dc`（"Land the Fan (disabled)"，`323` 文件、`+71,289`/`-1,719` 行）；新一代优化编译器进入 V8 主干，后于 `2016`–`2017` 与 Ignition 配合替代 Crankshaft 与 Full-codegen | 一手提交与官方回顾 |
| `2014-10-15` | Kotlin M9 | 引入 Platform Types（`String!` 等）放宽来自 Java 值的空安全检查并在赋给非空类型时插入字节码断言；新增 `platformStatic`、`inline` 非局部返回与实验性增量构建 | 一手官方博客 |
| `2014-11-18` | RxJava `1.0.0` | 历时 `2+` 年、`3,600+` 提交、`97` 位贡献者；坐标迁至 `io.reactivex:rxjava:1.0.0` 并拆分语言适配子仓；`1.x` 经 `RxJavaReactiveStreams` 桥接并通过 TCK，`2.x` 直接实现 Reactive Streams | 一手发布说明与 Wiki |

### 补录第 2 站补充细节与窗内侧记

- **Apache Spark `1.0.0` 多维扩张**：除 `Spark SQL` 与 `Catalyst` 外，MLlib 补充稀疏向量、决策树、SVD、PCA 与 L-BFGS，GraphX 与 Streaming 同步改进，成为 Scala 与 JVM 大数据生态的重要稳定基线。
- **Haxl 的 `Applicative` 隐式并发**：ICFP '14 论文（`2014` 年 `9` 月 `1`–`6` 日）指出，其借助 `Applicative` `<*>`（并支持部分单子写法自动转译为 Applicative）在不要求业务作者显式写并发原语的前提下提取并发、批处理与去重缓存；论文报告生产回放中关闭自动并发时典型延迟高出 `51%`。
- **V8 TurboFan 长期演进伏笔**：`2014-07-30T13:54:45Z` 由 `danno@chromium.org` 以关闭状态合入主干；V8 十周年回顾（`2018-09-11`）确认该管线在 `2016`–`2017` 与 Ignition 解释器共同默认启用，使团队得以删除 Crankshaft（`130,380` 行）与 Full-codegen。
- **Kotlin M9 破解互操作摩擦**：早先依赖外部注解与 KAnnotator 给 Java API 补空值信息过于繁琐；M9 用不可显式书写的 Platform Types（IDE 显示 `String!`、`ArrayList<Int!>!`）把选择权交给调用点，同时在 M9 中取消局部命名 `object`、统一单例字段为 `INSTANCE$`/`OBJECT$`。
- **RxJava `1.0.0` 生态切分**：将 `RxAndroid`、`RxScala`、`RxKotlin`、`RxJavaReactiveStreams` 等全部拆出独立维护；`1.x` 为不破坏公开 API 不直接实现 Reactive Streams 接口，但语义遵循响应式拉取背压，通过 `RxReactiveStreams.toPublisher` / `toObservable` 与规范互操作。
- **窗内侧记 — Facebook 公布 Flux（`2014-05-06`）**：Bill Fisher 与 Jing Chen 在 React 博客发布单向数据流架构（`Views` -> `Actions` -> 单例 `Dispatcher` -> `Stores` -> `Views`），规避双向数据绑定带来的级联更新问题。
- **窗内侧记 — Chibi-Scheme `0.7` "nitrogen"（`2014-06-29`）**：Alex Shinn 发布不向后兼容更新，将默认语言切换为 `R7RS`（`-x chibi`/`-q` 切回旧语言），引入初始 `Snow2` 包管理器、未定义变量导入提示与更快的 bignum 运算。
- **窗内侧记 — Go Concurrency Patterns: Context（`2014-07-29`）**：Sameer Ajmani 在 Go 官方博客公开 Google 内部 `context` 包（`Context` 接口：`Done()`、`Err()`、`Deadline()`、`Value()`；通过 `Background()`、`WithCancel`、`WithTimeout` 派生取消树），当时仍为外部包，尚未进入标准库。
- **窗内侧记 — Truffle Object Storage Model 论文（`2014-09-23` 至 `26`）**：Andreas Wöß、Christian Wirth、Daniele Bonetta、Chris Seaton、Christian Humer 与 Hanspeter Mössenböck 在 PPPJ '14（克拉科夫）发表纯 Java 跨语言动态对象存储模型（`OSM`），以 `Shape` 元数据支撑 Truffle Ruby 与 JavaScript 共享内联缓存与对象表示，构成 GraalVM 前身关键底座。
- **窗内侧记 — Rust `Stability as a Deliverable`（`2014-10-30`）**：Aaron Turon 与 Niko Matsakis 确立 `6` 周发布列车与 `nightly`/`beta`/`stable` 三通道，强制规定不稳定特性门控仅限 `nightly` 启用，`1.0` 稳定宏与 glob 导入而继续门控编译器内部语法扩展。
- **窗内侧记 — Python `PEP 479`（`2014-11-15` 创建，`2014-11-22` 接受）**：Chris Angelico 与 Guido van Rossum 提议把生成器栈帧内冒泡出的 `StopIteration` 改为 `RuntimeError`（在 Python `3.5` 先经 `__future__` 引入），消除尤其配合 `PEP 380` `yield from` 时的静默提前终止缺陷。

## 2014 补录第 3 站（收官站）：2014-11-20 至 2014-12-24（余下 4 件主线事件）

收尾 `2014` 候选队列余下的 `4` 件主线事件与 `3` 条年末侧记，覆盖 Rust 包仓库与 `1.0` 列车排期、Kotlin M10 类型系统升级、Apache Spark `1.2.0` 引擎换代，以及 Python `2.7` 安全加固与 SML/Haskell 编译器年末进展：

| 日期 | 事件 | 核心维度与关键事实 | 源层级 |
|------|------|--------------------|--------|
| `2014-11-20` | Rust `crates.io` 正式上线 | 与 `PR #18967` 同日；Alex Crichton 宣布 Cargo 中央永久包仓库上线，配套 SemVer 版本范围、`Cargo.lock` 可复现构建、并行编译、文档测试与 `--target` 交叉编译 | 一手官方博客 |
| `2014-12-12` | Rust `1.0: Scheduling the trains` | Aaron Turon 公布 `6` 周发布列车具体切换日期：`1.0.0-alpha`（`2015-01-09`）、`1.0.0-beta1`（`2015-02-16` 当周起正式启用三通道）与 `1.0.0` 正式版路线 | 一手官方博客 |
| `2014-12-17` | Kotlin M10 | 为 `inline` 函数新增 `reified` 类型参数；强制声明处型变检查（`in`/`out`）；改进使用处型变投影推导；`vararg` 译为 `Array<out T>`；为 JS 互操作引入 `dynamic` 类型 | 一手官方博客 |
| `2014-12-18` | Apache Spark `1.2.0` | `172` 位来自 `60+` 机构的开发者、`1,000+` 提交；支持 Scala `2.11`；默认切至 `sort` shuffle 与 `netty` 块传输；预览 `spark.ml` 流水线、Spark SQL 外部数据源与 Streaming Python/WAL；GraphX 毕业 | 一手发布说明 |

### 补录第 3 站补充细节与窗内侧记

- **Rust `crates.io` 与 `1.0` 稳定列车衔接**：`crates.io`（`2014-11-20`）为 Carl Lerche 与 Yehuda Katz 设计的 Cargo 补齐中央永久存储、依赖版本解析与编译前 build scripts；三周后的 `1.0` 列车排期（`2014-12-12`）明确自 `1.0.0-alpha` 开启 `#[unstable]` 警告，并预计在 `beta1` 通过编译的代码无需改动即可在 `1.0` 正式版通过。
- **Kotlin M10 补齐泛型与型变关键拼图**：`inline` 函数的 `reified` 类型参数让调用方在 JVM 上直接做 `!is T` 与 `javaClass()` 而不必手传 `Class` 令牌；声明处型变检查以破坏性变更拦下类体对 `in`/`out` 参数的误用；使用处型变推导借鉴 Ross Tate 的 Mixed-Site Variance 论文。
- **Apache Spark `1.2.0` 核心引擎加固**：保持与 `1.0`、`1.1` 二进制兼容，同时把默认 shuffle 管理器由 `hash` 切换为 `sort`（`SPARK-3280`）、块传输由 `nio` 切换为 `netty`（`SPARK-2468`），在 YARN 上加入动态弹性伸缩（`SPARK-3174`）；`spark.ml` 以 `SchemaRDD` 衔接 Spark SQL 并补充随机森林与梯度提升树；Spark SQL 新增外部数据源 API（`SPARK-3247`），Streaming 新增 Python API（`SPARK-2377`）与 WAL 驱动高可用（`SPARK-3129`）。
- **窗内侧记 — Python `2.7.9`（`2014-12-10`，与 Go `1.4` 同日）**：在 bugfix 版本中罕见回移整套 Python `3.4` `ssl` 模块（`PEP 466`），默认启用 HTTPS 证书校验（`PEP 476`），因 POODLE 攻击默认禁用 SSLv3，并回移 `ensurepip`（`PEP 477`）。
- **窗内侧记 — GHC `7.10.1 RC1`（`2014-12-23`）**：Austin Seipp 于 `ghc-devs` 邮件列表发布 GHC `7.10.1` 首个候选版，目标 `2015` 年 `2` 月正式发布。
- **窗内侧记 — Standard ML of New Jersey `110.78`（`2014-12-24`）**：大规模重写运算符与字面量重载解析机制，用统一的 `OVLD` 类型变量取代 `SCHEME` 与 `LITERAL`（改动 `23` 个文件，修复 bug `#52`）；运行时在 `x86-linux` 增加 `-D_FILE_OFFSET_BITS=64` 避免超 `2^32` inode 大文件系统报错；另更新 `ListMergeSort` 并为 `ml-antlr` 新增 `%value` 指令。

## 跨事件综合判断（机制推断）

以下六条归类属于跨事件的机制归纳，区别于上文单源一手事实：

1. **并发运行时的三条路线在 `2014` 年正式分道**：Rust 通过拆除 `libgreen` 选择零运行时开销与 OS 原生线程；Go 在 `1.3` 与 `1.4` 连续解决分段栈热点、栈缩容与全精确 GC，把用户态绿色线程做成语言内核卖点；BEAM 在保持隔离进程模型的同时，靠 OTP `17.0` dirty schedulers 缓解原生阻塞，并由 Elixir `0.13.0` 与 `1.0.0` 扩大开发者入口。
2. **动态语言生态转向「编译期类型 + AST 基础设施」**：TypeScript `1.0` 及编译器重写、Python `PEP 484`、Flow 与 `6to5`/Babel 在同一年内先后成形，使静态类型检查和语法降级编译脱离浏览器或解释器版本瓶颈，成为现代工程的常设中间层。
3. **微软编译器与运行时进入开源跨平台轨道**：从 `2014-04-03` Roslyn 与 `.NET Foundation`、`2014-04-07` RyuJIT SIMD 预览、`2014-07-21` TypeScript 迁往 GitHub，到 `2014-11-12` 宣布开源 `.NET Core`（当日开放 `CoreFX`、`CoreCLR` 计划于 Build `2015` 前开源），微软在同年内确立并启动了从编译器到运行时的跨平台开源路线。
4. **JVM 并发抽象与底层 JIT 在 `2014` 春季同步进入深水区**：`2014` 年 `3`–`4` 月间，Java 标准库（`CompletableFuture`）、响应式流规范（Reactive Streams / Akka Streams）与纯函数式流（Scalaz Stream `Process[F[_], X]`）已形成三条并行路线；而在运行时底层，CLR 的 RyuJIT SIMD 与 WebKit 的 FTL LLVM JIT 分别把硬件向量化与静态编译器后端引入托管/动态语言 JIT。
5. **夏秋节点集中体现「隐式抽象」与「务实互操作」两条工程策略**：Haxl 用 `Applicative` 把并发与批处理藏进类型抽象，Spark SQL / Catalyst 把声明式查询优化嫁接到 RDD；另一侧，Kotlin M9 用 Platform Types 避免 Java 互操作被空检查拖死，RxJava `1.0` 用 `RxJavaReactiveStreams` 桥接而非强破公开 API，V8 TurboFan 则以关闭状态先行合入主干、为多年渐进换代留出缓冲。
6. **年末收官凸显「生态稳态化」与「存量底座维护」并进**：Rust 在两个月内串联三通道承诺、`crates.io` 与 `1.0` 列车排期，Kotlin M9/M10 接连补齐空安全互操作、`reified` 与型变检查，Spark `1.2.0` 切换 `sort` shuffle 与 `netty` 加固大规模计算稳定性；同时 Python `2.7.9` 回移现代 TLS 安全栈、SML/NJ `110.78` 持续重写重载解析，表明语言标准稳定并不等同于编译器与运维生态停滞。

## See Also

- [编程语言、运行时与生态演进史（2014 起）：总控、追踪清单与游标](overview-and-cursor.md)
- [JVM 响应式栈的兴起与收缩（2014–2026）](jvm-reactive-rise-and-contraction.md)
- [效应系统三类谱系与直接风格在 JVM/TS 生态的逃逸边界](../programming-languages/effect-systems-taxonomy-and-jvm-ts-boundaries.md)
