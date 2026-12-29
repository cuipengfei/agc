# JVM 响应式栈的兴起与收缩（2014–2026）：从宣言标准到虚拟线程边界

> Sources: Maven Central Akka Streams 0.2/1.0-M2 时间戳 & Norman Maurer 博客, 2014-04-16/17 & 2014-12-23; ADTmag 报道, 2014-04-22; Scalaz Stream 0.4 公告 & FS2 演进记录, 2014–2016; The Reactive Manifesto 2.0, 2014-09-16; RxJava 1.0.0 发布与 Reactive Streams Wiki, 2014–2015; LINE Engineering Armeria 博客, 2017+; Lightbend Akka 许可变更公告, 2022-09-07; Play Framework 3.0 文档, SoftwareMill & Lunatech 生态分析, 2023; JavaPro / Medium / Stack Overflow 虚拟线程与响应式边界评估, 2024–2026
> Raw: [JVM 响应式兴衰 2014–2026 源材料摘录](../../raw/pl-runtime-history/2026-12-29-jvm-reactive-2014-2026-sources.md); [2014 全年补录、纠错与候选队列源材料](../../raw/pl-runtime-history/2026-12-29-2014-audit-supplement-and-candidate-backlog-sources.md)
> Updated: 2026-12-29

## 概览

`2014` 年在 JVM 与 Scala 生态中并非只有单一响应式框架，而是同时并行推进着三条异步流路线：事件流组合（RxJava）、异步背压互操作规范（Reactive Streams / Akka Streams）以及纯函数式带效应流处理（Scalaz Stream，后演进为 FS2）。

其中 Reactive Streams 规范于 `2017` 年进入 Java `9` `Flow` API；随着 `2022` 年 Lightbend 对 Akka 变更协议以及 Java `21` 引入 Virtual Threads，近年工程实践评估将其适用重心重新界定在持续流与端到端背压专用场景（下文区分可核验发布事实与跨期结构判断）。

## 2014 年 JVM / Scala 异步流三条并行路线

| 路线 | 2014 代表项目 | 解决的核心问题 | 与 Reactive Streams 的关系 |
|------|---------------|----------------|----------------------------|
| 响应式事件流 | RxJava (`1.0.0`) | 组合随时间到达的异步事件序列 | `1.x` 通过 `RxJavaReactiveStreams` 桥接并通过 TCK，`2.x` 直接实现规范接口 |
| 响应式流背压规范 | Reactive Streams、Akka Streams (`0.2` / `1.0-M2`) | 跨异步框架统一背压传播与速度协调 SPI | 规范发起方与首个实验实现 |
| 纯函数式流处理 | Scalaz Stream (`0.4`，后演进为 FS2) | 用类型 `Process[F[_], X]` 表达带效应、资源安全且引用透明的流 | 独立于 Akka 的纯函数式谱系，早在 `2014` 年并行成形 |

## 关键演进时间线（源材料事实）

| 时间 | 里程碑 | 核心事实与生态影响 |
|------|--------|--------------------|
| `2014-04-16` | Akka Streams `0.2` & Scalaz Stream `0.4` | Maven Central 于 `2014-04-16 17:17` 发布 `akka-stream-experimental` `0.2`；同日 Paul Chiusano 发布 Scalaz Stream `0.4` |
| `2014-04-17` | Reactive Streams 公开亮相 | Norman Maurer 公布 Reactive Streams 脱离隐身模式（Vert.x、Akka、RxJava、Reactor 等参与；ADTmag 于 `2014-04-22` 刊发媒体报道） |
| `2014-09-16` | The Reactive Manifesto (`2.0`) | 确立 Responsive、Resilient、Elastic、Message-Driven 四项核心特质 |
| `2014-11-18` | RxJava `1.0.0` | 发布稳定生产 API（`io.reactivex:rxjava:1.0.0`），拆分 `RxAndroid`/`RxScala`/`RxJavaReactiveStreams` 等独立子仓 |
| `2014-12-23` | Akka Streams `1.0-M2` | Maven Central 发布 `akka-stream-experimental` `1.0-M2`（`2014-12-23 11:28`） |
| `2015-04` | Reactive Streams `1.0.0` | JVM 版异步背压流规范正式发布 |
| `2017-09` | Java `9` `Flow` API | Reactive Streams 语义被吸纳进 JDK 标准接口 |
| `2022-09-07` | Akka 切换 `BSL v1.1` | 自 Akka `2.7` 与 Akka HTTP `10.4` 起放弃 Apache `2.0`，引发社区分叉 |
| `2023-10-19` | Akka `2.6.x` EOL | 最后一个 Apache `2.0` 分支停止维护，社区迁移分析讨论向 Pekko / Cats Effect / ZIO 迁移路径 |
| `2023–2026` | Java `21` Virtual Threads 工程评估 | Spring Boot `3.2+` 支持虚拟线程配置，工程评测认为常规阻塞 I/O 场景可回归直接命令式模型 |

## 协议震荡：2022 年 Akka `BSL v1.1` 转向与生态分裂

`2022-09-07`，Lightbend 宣布从 Akka `2.7` 与 Akka HTTP `10.4` 起将开源协议由 Apache `2.0` 更改为 Business Source License（`BSL`）`v1.1`。

依据官方公告与社区分析，`BSL v1.1` 保持源码可见（source-available），要求营收超过 `$25M` 门槛的生产环境购买商业许可，并在 `3` 年后将对应版本代码转回 Apache `2.0`；最后一个 Apache `2.0` 分支 Akka `2.6.x` 于 `2023-10-19` 终止维护。

此次协议变更直接重塑了 JVM 响应式与 Scala 生态的版图：

- **社区分叉 Apache Pekko**：为维持纯开源延续性，社区基于 Akka `2.6.x` 发起 Apache Pekko 分叉。
- **Play `3.0` 切换底座**：Play `3.0` 正式从 Akka 与 Akka HTTP 迁移至 Apache Pekko 与 Pekko HTTP。
- **向纯函数式效应运行时的迁移路径**：Scala 纯函数式流处理早在 `2014` 年已随 Scalaz Stream（后演进为 FS2）并行发展；SoftwareMill 与 Lunatech 的社区迁移分析指出，`2022` 年协议变更促使部分既有 Akka 团队在迁移评估中把 Cats Effect（及 FS2）与 ZIO 纳入替代选项。

## 范式再校准：Java 21 Virtual Threads 后的适用边界

`2023` 至 `2026` 年间的工程实践评估显示，Java `21` Virtual Threads 改变了 JVM 后端采用响应式编程的成本收益比：

| 负载类型 | 推荐主力模型 | 关键工程考量 |
|----------|--------------|--------------|
| 高并发请求-响应阻塞 I/O（REST、gRPC、JDBC） | Java `21` Virtual Threads | 保留命令式写法与可读调用栈；Spring Boot `3.2+` 通过 `spring.threads.virtual.enabled=true` 即可启用 |
| 持续流式数据、SSE / WebSocket、Kafka 流水线 | Reactive Streams / Project Reactor / WebFlux | 需要显式端到端背压（backpressure）传递与异步流算子编排 |
| 混合服务架构 | Virtual Threads + Reactive 组合 | 在边界层处理流与背压，在业务 I/O 层回归直接命令式调用 |

## 机制归纳与边界判断（跨期推断）

以下判断基于上述时间线与机制演变归纳而成，属于工程结构推断，区别于上文可逐条核验的发布事实：

1. **收缩的本质是「手段与场景分离」**：早年大量常规 CRUD 服务引入 Reactor / WebFlux，主要驱动力在于突破每请求一 OS 线程的扩展上限；当 JVM 运行时通过 Virtual Threads 廉价承载阻塞 I/O 后，纯粹为了省线程而承受响应式链式调用栈与心智负担的动机大幅减弱。
2. **商业许可冲击叠加运行时迭代形成双杀**：Akka 在 `2022` 年的协议转向动摇了治理信任，紧接着 Java `21` 虚拟线程又削弱了通用场景的技术必要性，使原本扩张到全栈的响应式路线回归其真正擅长的背压流处理窄域。
3. **与效应系统谱系的交汇**：Scala 生态从 `2014` 年 Scalaz Stream 起就持续探索基于单子与效应类型的流计算，并在 Akka 协议震荡后进一步向 Cats Effect / ZIO 聚拢；Java 与 Kotlin 生态则在虚拟线程与直接风格上走得更远，两条演进脉络在 [效应系统三类谱系与直接风格在 JVM/TS 生态的逃逸边界](../programming-languages/effect-systems-taxonomy-and-jvm-ts-boundaries.md) 中形成了当下 JVM 并发与效应抽象的对照格局。

## See Also

- [编程语言、运行时与生态演进史（2014 起）：总控、追踪清单与游标](overview-and-cursor.md)
- [2014 编年史（2014-03-18 至 2014-12-24）](timeline-2014.md)
- [效应系统三类谱系与直接风格在 JVM/TS 生态的逃逸边界](../programming-languages/effect-systems-taxonomy-and-jvm-ts-boundaries.md)
