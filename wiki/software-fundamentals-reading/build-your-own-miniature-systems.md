# 手造袖珍系统与实战工作坊清单（Building the Miniature）

> Sources: Unmesh Joshi (`ds-patterns-workshop` README), 2026-12-22 采集; Martin Fowler / Unmesh Joshi / Gitanjali Venkatraman (`expert-generalist.html`), 2025-07-02; EPFL Coursera (`scala-akka-reactive`), 2026-12-22 采集; Fly.io × Jepsen (`gossip-glomers`), 2026-12-22 采集; MIT `6.5840` (Spring 2026), 2026-12-22 采集; CodeCrafters (`Build your own Redis`), 2026-12-22 采集; Robert Nystrom (`craftinginterpreters.com`), 2021; Andrej Karpathy (`zero-to-hero.html`), 2026-12-22 采集; Protohackers、SadServers 与开源项目检索摘录, 2026-12-22 采集; MIT 6.1810 / xv6 (`pdos.csail.mit.edu/6.1810/2026/`, `mit-pdos.github.io/xv6-riscv-book/`), 2026-12-22 采集; OSTEP (`pages.cs.wisc.edu/~remzi/OSTEP/`, v1.10 2023-11), 2026-12-22 采集
> Raw: [手造袖珍系统、实战工作坊与课程清单摘录](../../raw/software-fundamentals-reading/2026-12-22-build-your-own-miniature-systems-and-workshops.md)
> Updated: 2026-12-22

## Overview

在 AI 工具替人补全语法与 API 细节的时代，理解底层原理最有效的训练方式之一，是用几百到几千行可运行的真实代码手造旗舰系统的袖珍版（*Building the miniature*）。这种做法把开发者从“工具使用者”切回“系统构造者”，并用成对的故障/修复测试或网络分区模拟器验证机制直觉。本文汇总该路线的开源标杆（`unmeshjoshi/ds-patterns-workshop` 与 EPFL *Programming Reactive Systems*），以及按分布式系统、数据库/协议、网络/运维、语言/LLM 四个方向精选的实战项目清单。

## 源头标杆：两个最具代表性的范式

### 1. Thoughtworks / Unmesh Joshi：`ds-patterns-workshop`

仓库 `https://github.com/unmeshjoshi/ds-patterns-workshop` 是著作 *Patterns of Distributed Systems* 与 `expert-generalist.html`（2025-07-02）中“造袖珍版旗舰系统”工作坊的官方伴随开源代码。核心设计原则有两条：

- **Fidelity（忠实度）**：类名、包布局与职责镜像上游源码，每个模块都带 `MAPPING.md` 对照上游代码并列出刻意差异。
- **Everything runs（全部可运行）**：没有 stub 或未完成练习，在本地几秒钟跑完，无需 Docker、集群或云账号（ZooKeeper 与 etcd 内嵌进程内运行）；用成对测试主动触发并修复故障，例如 `withoutEpochFencing_staleControllerOverwritesAssignments()` 对照 `withEpochFencing_staleControllerIsRejected()`。

仓内含 8 个袖珍系统：`cassandralite`（约 16 个文件，覆盖 gossip 与故障检测，建议最先阅读）、`deltalite`（Delta Lake，事务日志 + 乐观锁 + checkpoint）、`kafkalite`（最大、与上游对应最直接）与 `kafkalite-kraft`、`objectstorelite`（MinIO）、`parquetlite`、`sparklite`、`kubelite`（Kubernetes `reconcile()` 循环）。运行需 JDK 21，涉及 `kubelite` 另需 Go 1.23。

其中两个依赖墙钟时间跑真实内嵌 ZooKeeper / etcd 的测试（`Demo_6_1_HighWatermark`、`TestListWatch_RetryBehavior`）若偶发失败，按 README 说明直接重跑即可。

### 2. EPFL：`Programming Reactive Systems`（Coursera）

课程地址 `https://www.coursera.org/learn/scala-akka-reactive`（另有 Scala 2 版本 `https://www.coursera.org/learn/scala2-akka-reactive`；前身为 Martin Odersky、Roland Kuhn、Erik Meijer 联合主讲的 *Principles of Reactive Programming*）。现行版由 Roland Kuhn、Konrad Malawski、Martin Odersky 等 4 位讲师讲授，共 7 个模块（建议每周 10 小时、5 周完成），用 Scala 和 Akka 把异步消息传递、故障恢复与流控压进一系列手写小系统：

- Module 2：**Binary Trees**（旧版 `actorbintree`，基于 Actor 消息传递的二叉树集合）
- Module 3：**Replicated Key-Value Store**（`kvstore`，主从复制、故障处理与持久化 Actor 状态）
- Module 5：**Transactor**（Akka Typed Actor 与 protocols）
- Module 6–7：**Streaming assignment** 与 **Reactive followers**（Reactive Streams、back-pressure、fan-in/fan-out、流与 Typed Actor 集成）

## 精选实战项目矩阵

### 分布式系统

| 项目 | 核心内容与验证机制 | 语言与入口 |
|---|---|---|
| [`unmeshjoshi/ds-patterns-workshop`](https://github.com/unmeshjoshi/ds-patterns-workshop) | 8 个袖珍分布式系统，内置模拟时钟、`MAPPING.md` 与成对故障测试 | JDK 21（`kubelite` 需 Go 1.23）；`make demos` / `make test` |
| [Gossip Glomers（Fly.io × Jepsen）](https://fly.io/blog/gossip-glomers/) | 6 关递增挑战（Echo、唯一 ID、Broadcast、`g-counter`、Kafka 风格复制日志、高可用事务），由 Jepsen 作者的 `Maelstrom` 注入网络分区与延迟并校验一致性 | 不限语言；挑战入口 `https://fly.io/dist-sys/` |
| [MIT `6.5840`（原 `6.824`）](https://pdos.csail.mit.edu/6.824/) | Spring 2026 研究生核心课，含 5 个实验（`lab-mr`、`lab-kvsrv1`、`lab-raft1`、`lab-kvraft1`、`lab-shard1`）与论文讨论 | Go（前序说明要求 Go 1.22+） |

### 数据库、存储与网络协议

| 项目 | 核心内容与特点 | 备注与入口 |
|---|---|---|
| [CodeCrafters `Build your own Redis`](https://app.codecrafters.io/courses/redis/overview) | 124 stages、12 extensions，难度 Medium，经 `git push` 实时判题，覆盖 TCP 服务、Redis 协议与 RDB 文件读取；平台共有 14 个挑战（含 BYO Git / Grep / Shell / Kafka / SQLite / Firewall / Tokenizer / BitTorrent / DNS / HTTP / Interpreter / Claude Code / Inference Engine） | 支持 Rust、Go、C 及其他 19 种语言（共 22 种）；页面标注 2026 年 12 月免费（不含 turbo tests 等会员特性） |
| [`cmu-db/bustub`](https://github.com/cmu-db/bustub) | CMU 15-445/645 教学用关系型数据库 | C++；搜索摘录核对 |
| [`cstack/db_tutorial`](https://cstack.github.io/db_tutorial/) | *Let's Build a Simple Database*，从零写 SQLite 克隆 | C；页面注明已停止积极开发 |
| [`talent-plan/tinysql`](https://github.com/talent-plan/tinysql) | 简化版 TiDB 分布式关系型数据库课程（隶属 [`pingcap/talent-plan`](https://github.com/pingcap/talent-plan)） | Go；搜索摘录核对 |
| [`tokio-rs/mini-redis`](https://github.com/tokio-rs/mini-redis/) | Tokio 官方精简异步 Redis 客户端与服务端示例 | Rust；搜索摘录核对 |

### 网络、线上排障与操作系统

- **[Protohackers](https://protohackers.com/)**：不限语言的服务器编程闯关，给出详细协议规范，部署后提交地址由系统自动测试，覆盖 TCP、UDP、JSON 与分布式应用（从 problem 0 `Smoke Test` 开始）。
- **[SadServers](https://sadservers.com/scenarios)**：Linux、DevOps 与 SRE 真实故障排查实验，涵盖 Linux & Bash、Web Servers（Nginx/Apache/HAProxy/Caddy 等）、Databases（PostgreSQL/MySQL/SQLite/Redis/ClickHouse/MongoDB/etcd）、Docker、Kubernetes、IaC 与 Observability。
- **[MIT `6.1810`（`xv6`）](https://pdos.csail.mit.edu/6.1810/2026/) + [*OSTEP*](https://pages.cs.wisc.edu/~remzi/OSTEP/)**：`6.1810`（Fall 2026 页面）列出 9 个教学内核实验（`util`、`syscall`、`pgtbl`、`traps`、`cow`、`lock`、`net`、`fs`、`mmap`），配套开源教材 [*xv6: a simple, Unix-like teaching operating system*](https://mit-pdos.github.io/xv6-riscv-book/)（Russ Cox 等著，13 章）基于 Unix v6 用 ANSI C 实现于多核 RISC-V；可搭配 *Operating Systems: Three Easy Pieces*（v1.10，2023-11，分章 PDF 免费，聚焦 `virtualization`、`concurrency`、`persistence`，附 [`ostep-code`](https://github.com/remzi-arpacidusseau/ostep-code) 与 [`ostep-projects`](https://github.com/remzi-arpacidusseau/ostep-projects)）系统补齐操作系统原理与实战。

### 编译器与 LLM 底层

- **[Crafting Interpreters](https://www.craftinginterpreters.com/)**：Robert Nystrom 著（© 2015–2021，印刷版 640 页，Web 全文免费），从 `main()` 写起，涵盖词法作用域、闭包、类、继承、字节码表示与垃圾回收。
- **[Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html)**：Andrej Karpathy 的 8 讲视频课程，从 `micrograd`（2h25m 反向传播）、`makemore` 5 讲（bigram / MLP / BatchNorm / 手写反传 / WaveNet）一路写到 `Let's build GPT: from scratch`（1h56m）与 `Let's build the GPT Tokenizer`（2h13m，BPE）。

### 总索引

- **[`codecrafters-io/build-your-own-x`](https://github.com/codecrafters-io/build-your-own-x)**：从零重建各类技术的分步指南总索引；适合按主题补找口味，但质量不一，优先挑上面经过验证的项目。

## 推荐上手顺序

- **呼应工作坊路线**：先 clone `unmeshjoshi/ds-patterns-workshop`，从最小的 `cassandralite`（约 16 个文件）开始一下午读完跑通。
- **动手写代码闯关**：趁 2026 年 12 月免费窗口先跑 CodeCrafters 的 `Build your own Redis`。

## 证据边界

- `ds-patterns-workshop`、`expert-generalist.html`、`scala-akka-reactive`、`gossip-glomers`、`6.824`、`codecrafters` Redis、`craftinginterpreters`、`zero-to-hero`、`protohackers`、`sadservers`、`6.1810`、`xv6-riscv-book`、`OSTEP` 均为 2026-12-22 直读官方页面。
- `bustub`、`cstack/db_tutorial`、`tinysql`、`mini-redis` 与 `build-your-own-x` 本轮依据搜索结果摘录登记，尚未逐仓直读源码结构。
- 这些项目训练的是跨工具不变的基础工程原理；针对 `agentic engineering` 本身，Martin Fowler 在 2026-12-21 *Fragments* 中明确表示目前尚无成熟的加速培养课程体系。

## See Also

- [Deterministic Simulation Testing（确定性模拟测试）：单线程 Tick 驱动与故障重放](../software-testing/deterministic-simulation-testing.md) — 同出 Unmesh Joshi 之手的 Tickloom 确定性模拟方法
- [Fowler Rishikesh 闭门会笔记：Agentic Engineering 的工程争议与小样本观察](../harness-engineering/fowler-rishikesh-agentic-engineering-notes.md) — 引出“不靠大量手写代码如何练判断力”的上下文
- [AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md) — 图书维度对应收录 *Crafting Interpreters* 与 *Patterns of Distributed Systems*
- [Thoughtworks 与中文社区的非书学习载体及 AI 时代立场](non-book-materials-and-thoughtworks-ai-era-stances.md) — 中文课程、专栏与观点文章对照
