# 手造袖珍系统、实战工作坊与课程清单摘录（Building the Miniature）

> Source: https://github.com/unmeshjoshi/ds-patterns-workshop (README); https://martinfowler.com/articles/expert-generalist.html; https://www.coursera.org/learn/scala-akka-reactive; https://fly.io/blog/gossip-glomers/; https://pdos.csail.mit.edu/6.824/; https://app.codecrafters.io/courses/redis/overview; https://github.com/cmu-db/bustub; https://cstack.github.io/db_tutorial/; https://github.com/talent-plan/tinysql; https://github.com/tokio-rs/mini-redis/; https://protohackers.com/; https://sadservers.com/scenarios; https://www.craftinginterpreters.com/; https://karpathy.ai/zero-to-hero.html; https://github.com/codecrafters-io/build-your-own-x; https://pdos.csail.mit.edu/6.1810/2026/; https://mit-pdos.github.io/xv6-riscv-book/; https://pages.cs.wisc.edu/~remzi/OSTEP/
> Collected: 2026-12-22
> Published: Unknown（各来源日期见分节）

## 1. Unmesh Joshi：`ds-patterns-workshop`（README 摘录）

来源：`https://github.com/unmeshjoshi/ds-patterns-workshop`（基于著作 *Patterns of Distributed Systems*，`https://martinfowler.com/books/patterns-distributed.html`）。

> Small, runnable models of the systems covered in the workshop. Every demo shown on screen is in this repo and runs locally in seconds.
>
> This checkout holds: Cassandra, Delta Lake, Kafka, kafkalite-kraft, MinIO, Parquet, Spark and Kubernetes

- 运行命令：`make demos`、`make demo-2.2`（"Two controllers at once"）、`make test`。
- 依赖：JDK 21，以及包含 `kubelite` 时需 Go 1.23；无需 Docker、集群或云账号，ZooKeeper 与 etcd 内嵌在进程内运行。
- 目录对应真实系统：`cassandralite`、`deltalite`、`kafkalite`、`kafkalite-kraft`、`objectstorelite`、`parquetlite`、`sparklite`、`kubelite`。
- 设计两条原则：
  - **Fidelity**：类名、包布局和职责镜像上游源码，每个系统配 `MAPPING.md` 映射到上游并列出刻意差异。
  - **Everything runs**：没有 stub 或未完成练习，以成对测试演示故障与修复：

```java
@Test void withoutEpochFencing_staleControllerOverwritesAssignments() { … }
@Test void withEpochFencing_staleControllerIsRejected()               { … }
```

- 推荐阅读顺序：从最小的 `cassandralite`（约 16 个文件，覆盖 gossip 与故障检测）开始，`kafkalite` 最大且与上游对应最直接，每个模块都小到能在一个下午读完。
- 提示：两个依赖墙钟时间跑真实内嵌 ZooKeeper / etcd 的测试（`Demo_6_1_HighWatermark` 与 `kubelite` 中的 `TestListWatch_RetryBehavior`）偶发波动时可重跑。

## 2. Martin Fowler / Unmesh Joshi / Gitanjali Venkatraman：`Expert Generalists`（2025-07-02）

来源：`https://martinfowler.com/articles/expert-generalist.html`（发布日 2025-07-02）。

- **Building the miniature** 工作坊方法：通过写几百行代码实现旗舰系统的袖珍版，把学员从 "a user" 切换到 "a builder"；使用目标产品的语言、镜像其文件与方法名、依赖真实基础设施（ZooKeeper / etcd、落盘日志、真实 socket）。
- 三个工作坊：
  - **Build Your Own Kafka**（Java）：ZooKeeper 成员管理、单节点 append-only log 与 fsync 取舍、partition leader election、quorum acknowledgements、in-sync replica list、high-water-mark。
  - **Kubernetes from the Inside Out**：controller 监听 etcd 中的 JSON 文档，执行 `reconcile()` 直到本地 Docker daemon 收敛到期望状态，区分 `spec` 与 `status`，处理容器退出与持久化卷。
  - **ACID on Object Storage — A miniature Delta Lake**：Parquet 文件目录配事务日志、对象存储上的 key-value 写入、乐观锁重试、每 N 个事务输出 checkpoint 文件，以及由此自然得到的 time-travel 查询。
- 与 LLM 的关系：Expert Generalist 倾向让 LLM 生成问题、解释机制、给出例子与探索工具，而非只索取“最终答案”。

## 3. EPFL：`Programming Reactive Systems`（Coursera）

来源：`https://www.coursera.org/learn/scala-akka-reactive`（另有 Scala 2 版本 `https://www.coursera.org/learn/scala2-akka-reactive`；前身为 Martin Odersky、Roland Kuhn、Erik Meijer 联合主讲的 *Principles of Reactive Programming*）。

- 讲师：Roland Kuhn、Konrad Malawski、Martin Odersky 等 4 位；共 7 个模块，建议每周 10 小时、5 周完成。
- 核心编程作业：
  - Module 1：Programming with Futures
  - Module 2：Binary Trees（旧版为 `actorbintree`，基于 Actor 消息传递的二叉树集合）
  - Module 3：Replicated Key-Value Store（`kvstore`，主从复制、故障处理与持久化 Actor 状态）
  - Module 4：Distributed Computing（无作业，含最终一致性、可扩展性、响应性）
  - Module 5：Transactor（Akka Typed Actor 与 protocols）
  - Module 6：Streaming assignment（Reactive Streams 语义、Akka Streams 与 back-pressure）
  - Module 7：Reactive followers（有状态流操作、fan-in/fan-out、流与 Typed Actor 集成）

## 4. Fly.io × Jepsen：`Gossip Glomers`

来源：`https://fly.io/blog/gossip-glomers/`（挑战入口 `https://fly.io/dist-sys/`）。

- 与 Jepsen 作者 Kyle Kingsbury 合作，基于构建在 Jepsen 之上的 `Maelstrom` 工具在笔记本上跑模拟网络，注入分区和延迟并校验一致性与可用性约束。
- 6 个递增挑战：Echo、Totally-available unique ID generator、Broadcast（分区容错与减少消息数）、Grow-only counter（`g-counter`，基于顺序一致 KV）、Kafka-like replicated logs（基于线性一致 KV）、Totally-available transactions（多一致性级别事务数据库）。
- 背景：最初用作 Fly.io 的 staff engineer 招聘工作样本题，受 `Cryptopals` 启发。

## 5. MIT `6.5840`（原 `6.824`）：Distributed Systems（Spring 2026）

来源：`https://pdos.csail.mit.edu/6.824/`。

- 12 学分研究生核心课，主题涵盖 fault tolerance、replication、consistency、分布式系统论文案例讨论与 Go 语言实验（前序页面注明要求 Go 1.22+）。
- Spring 2026 列出 5 个实验：`lab-mr.html`（1）、`lab-kvsrv1.html`（2）、`lab-raft1.html`（3）、`lab-kvraft1.html`（4）、`lab-shard1.html`（5）。

## 6. CodeCrafters：`Build your own Redis`

来源：`https://app.codecrafters.io/courses/redis/overview`（总目录 `https://codecrafters.io/`）。

- 难度 Medium，共 124 stages、12 extensions，支持 Rust、Go、C 及其他 19 种语言（合计 22 种），通过 `git push` 获得实时测试反馈。
- 页面明确标注："Build your own Redis is free this December. The core challenge experience is completely free this month."（2026 年 12 月免费；进阶功能如 turbo tests、无限代码示例需会员）。
- 平台全部 14 个挑战列表：BYO Git、BYO Grep、BYO Redis、BYO Shell、BYO Kafka、BYO SQLite、BYO Firewall、BYO Tokenizer、BYO BitTorrent、BYO DNS Server、BYO HTTP Server、BYO Interpreter、BYO Claude Code、BYO Inference Engine。

## 7. 数据库、协议、网络与运维（直读与检索摘录）

- **Crafting Interpreters**（`https://www.craftinginterpreters.com/`，Robert Nystrom，© 2015–2021）：在线全文免费；从 `main()` 起手实现一门含词法作用域、闭包、类、继承、字节码表示与垃圾回收的脚本语言（印刷版 640 页，网页版含全部章节与插图）。
- **Neural Networks: Zero to Hero**（`https://karpathy.ai/zero-to-hero.html`，Andrej Karpathy）：8 讲视频大纲（持续更新中），从 `micrograd`（2h25m，反向传播）、`makemore`（bigram 1h57m / MLP 1h15m / Activations & BatchNorm 1h55m / Backprop Ninja 1h55m / WaveNet 56m）一路讲到 `Let's build GPT: from scratch`（1h56m）与 `Let's build the GPT Tokenizer`（2h13m，BPE 编码）。
- **Protohackers**（`https://protohackers.com/`）：服务器编程闯关，不限语言；提供详细协议规范，部署后提交地址由系统自动测试，覆盖 TCP、UDP、JSON 与分布式应用，从 `Smoke Test`（problem 0）起步。
- **SadServers**（`https://sadservers.com/scenarios`）：Linux、DevOps 与 SRE 故障排查实验，主题涵盖 Linux & Bash、Web Servers（Nginx/Apache/HAProxy/Caddy 等）、Databases（PostgreSQL/MySQL/SQLite/Redis/ClickHouse/MongoDB/etcd）、Data Processing、Docker、Kubernetes、IaC、Observability、Tooling/Applications、Hacking、Languages。
- **MIT `6.1810`（Fall 2026：`Operating System Engineering`）与 `xv6`**（`https://pdos.csail.mit.edu/6.1810/2026/`；教材 `https://mit-pdos.github.io/xv6-riscv-book/`；源码 `https://github.com/mit-pdos/xv6-riscv`）：本科操作系统工程课，列出 9 个 lab（`util`、`syscall`、`pgtbl`、`traps`、`cow`、`lock`、`net`、`fs`、`mmap`）。配套教材 *xv6: a simple, Unix-like teaching operating system*（Russ Cox、Frans Kaashoek、Robert Morris 著，共 13 章）基于 Unix Version 6 用 ANSI C 实现于多核 RISC-V。
- **Operating Systems: Three Easy Pieces (OSTEP)**（`https://pages.cs.wisc.edu/~remzi/OSTEP/`）：Remzi H. Arpaci-Dusseau 与 Andrea C. Arpaci-Dusseau 著（另含 Peter Reiher 编写的 Security 章节），Version 1.10（November, 2023），分章 PDF 永久免费在线阅读；围绕三大核心主题 **virtualization**、**concurrency**、**persistence**（另附安全章节与 `xv6 Labs` 等附录），并链接配套代码仓 `https://github.com/remzi-arpacidusseau/ostep-code` 与项目仓 `https://github.com/remzi-arpacidusseau/ostep-projects`。
- 以下项目本轮来自搜索结果摘录（未逐一打开仓库正文核对版本细节）：
  - `https://github.com/cmu-db/bustub`：CMU 15-445/645 教学用关系型数据库（C++）。
  - `https://cstack.github.io/db_tutorial/`：`Let's Build a Simple Database`，用 C 写 SQLite 克隆，页面注明已停止积极开发。
  - `https://github.com/talent-plan/tinysql`（隶属 `https://github.com/pingcap/talent-plan`）：Go 实现的简化版 TiDB 分布式关系型数据库课程。
  - `https://github.com/tokio-rs/mini-redis/`：Tokio 官方用 Rust 编写的精简、地道异步 Redis 客户端与服务端示例。
  - `https://github.com/codecrafters-io/build-your-own-x`：从零重建各类技术的分步指南总索引。
