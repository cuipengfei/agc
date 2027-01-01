# 软件工程基本功选材全量分类索引（242 条主记录，覆盖全部 240 项）

> Sources: 本库全部三批书单与非书学习载体核验记录、本仓采纳的分类体系口径及个人增补书目核验记录（核验日期 2026-12-20 至 2027-01-01）
> Raw: [业界人物一手出处与 95 本书目核验记录](../../raw/software-fundamentals-reading/2026-12-20-industry-figures-and-95-books-catalog.md); [AI 时代新锐人物全量书目与非书学习载体核验摘录](../../raw/software-fundamentals-reading/2026-12-20-new-era-books-and-nonbook-catalog.md); [中文原创技术书与 Thoughtworks 中国社区作者书目核验记录](../../raw/software-fundamentals-reading/2026-12-21-cn-native-tech-books-bibliography.md); [Thoughtworks 中国《读书雷达》各期结构、点名书目与 Thoughtworks 全球书籍核验记录](../../raw/software-fundamentals-reading/2026-12-21-thoughtworks-reading-radar-and-global-books.md); [读书选材分类方案、非书学习载体与 Thoughtworks 社区 AI 时代观点核验记录](../../raw/software-fundamentals-reading/2026-12-21-reading-taxonomy-design-and-ai-era-commentary.md); [分类索引可读性整改与全量归类核对记录](../../raw/software-fundamentals-reading/2026-12-21-classification-landing-and-readability-rule.md); [黑板模式（Blackboard Pattern）历史溯源与 POSA 丛书五卷书目核验](../../raw/software-architecture/2026-12-26-blackboard-pattern-and-posa-series-bibliography.md); [个人待读池（wishlist）16 本专著毕业入主书架核验记录（W1–W16）](../../raw/software-fundamentals-reading/2026-12-27-wishlist-books-graduation-bibliography.md); [Software Architecture Metrics（W17）书目核验与 Architecture as Code ISBN 载体对照](../../raw/software-fundamentals-reading/2026-12-30-software-architecture-metrics-and-aac-isbn-bibliography.md); [Moral Mazes（W18）书目核验记录](../../raw/software-fundamentals-reading/2027-01-01-moral-mazes-bibliography.md)
> Updated: 2027-01-01

## Overview

本文按 [读书选材分类方案](reading-list-classification-scheme.md) 的规则，把本库三批来源清单中的全部 **222 个原编目项**（188 个书目条目 + 34 个非书学习载体）以及个人增补的 **18 本专著**（2026-12-27 个人待读池毕业 `W1`–`W16`、2026-12-30 个人增补 `W17` 与 2027-01-01 个人增补 `W18`），合计 **240 个编目项**，一次性归入 **8 个浅主题目录**，逐项标注辅助主题、技术层次、载体形式、出版／发布年份与原清单位置，全部使用完整书名与完整来源名称，不使用自造简称。

- **覆盖与展开口径**：遵循一作品一主记录、版本下挂原则，原中文清单中合并计项的 `C5`（赵炯 Linux 内核系列）展开为 `C5a/b`（0.11 内核注释）与 `C5c/d/e`（0.12 内核剖析）两条主记录，`C28`（李航系列）展开为 `C28a`（《统计学习方法》）与 `C28b/c`（《机器学习方法》）两条主记录。2026-12-27 由 `reading/wishlist.md` 毕业增补 `W1`–`W16`（16 条）、2026-12-30 个人增补 `W17`（1 条）及 2027-01-01 个人增补 `W18`（1 条）后，全表共 **242 条主记录**（208 条书目主记录 + 34 条非书记录），与全部 **240 个编目项** 逐项完全对应，零遗漏、零重复。
- **重合条目处理**：新时代书单 2E 的 11 项重合对照与中文与 Thoughtworks 书目清单第五节的 15 项重合补充均保留在原 95 本主记录上，不重复建行；`#22` *Architecture as Code* 已按更正后的 Early Release（计划 2027-03）状态记录。
- **技术层次口径**：`底层`、`中层`、`上层` 只表示内容在计算机与软件系统中的抽象层次，不表示讲解难易；非软件工程或非计算系统层次的跨界读物（心理、历史、系统论通识、管理通识、组织社会学、科幻、纪实、机械手册、建筑哲学与产业经济学，共 38 条）如实标为 `不适用`。
- **时间与未知标记**：年份列保留首版与最新版（或最近更新／提交年）；含未知、待核、未单列、进行中或未正式出版状态的 14 条均在对应行如实写明，不作补全猜测。

## 全量分布统计

### 按主主题目录（合计 242 条主记录）

| 主主题目录 | 条数 | 定位说明 |
|---|---:|---|
| 1. 系统底层、硬件与操作系统 | 13 | 硬件电路、CPU 体系结构、GPU 并行、OS 内核、链接装载与底层调试 |
| 2. Linux、网络、编译与编程语言 | 27 | 网络协议与服务端、编译与解释器、语言运行时、类型系统与算法基础 |
| 3. 数据库、存储与分布式系统 | 11 | 存储引擎、关系型与内存数据库、数据建模与分布式共识容错 |
| 4. 软件设计、代码结构与系统架构 | 50 | 模块与耦合、重构、领域建模、单机与分布式应用架构及架构适应度 |
| 5. 测试、调试、交付与生产可靠 | 18 | 测试与验收、排障、CI/CD、可观测性、SRE、网络安全与形式化逻辑 |
| 6. AI 原理、机器学习与推理系统 | 39 | 机器学习与深度学习、LLM 原理、GPU 训推系统、AI 应用工程与评测 |
| 7. AI 时代研发流程、代理 Harness 与工程组织 | 46 | 代理循环与 harness、软件工程方法、研发度量、团队拓扑与工程管理 |
| 8. 思维模型、复杂系统与跨界读物 | 38 | 系统论、风险不对称、认知心理、科技史、跨界管理、组织社会学、科幻与建筑／产业演化心智模型（技术层次均为不适用） |

### 按技术层次与载体（合计 242 条主记录）

| 维度 | 分类 | 条数 |
|---|---|---:|
| 技术层次 | 底层 | 41 |
| 技术层次 | 底层 / 中层 | 35 |
| 技术层次 | 中层 | 58 |
| 技术层次 | 中层 / 上层 | 25 |
| 技术层次 | 上层 | 45 |
| 技术层次 | 不适用 | 38 |
| 载体形式 | 纸书 | 193 |
| 载体形式 | 纸书 / 在线书 | 8 |
| 载体形式 | 在线书 | 8 |
| 载体形式 | 预览书 | 1 |
| 载体形式 | 付费专栏 | 4 |
| 载体形式 | 文章 | 24 |
| 载体形式 | 源码与仓库 | 4 |

### 按最新已核实参考年份区间（合计 242 条主记录）

| 参考年份区间（按最新版／中译／更新或提交年） | 条数 | 备注 |
|---|---:|---|
| 2014 及以前 | 92 | 老经典与历史基础教材（含 2000–2014 年版次） |
| 2015–2022 | 82 | 近十年主流工程、架构与系统书目（含 `R6`、`R11`、`C12`、`C29`、`P6` 等含部分待核／未知字段条目） |
| 2023–2026 | 66 | AI 时代近作与 2023–2026 年新版（含 `C31`、`P1`、`P5` 等在线或进行中条目） |
| 未正式出版（Early Release） | 1 | `#22` *Architecture as Code*（计划 2027-03，未正式出版） |
| 年份未单列／未知 | 1 | 新时代非书 #12（实验室技术报告与 LoRA 多篇合集，原清单未逐篇单列年份） |

含有未知、待核、未单列、进行中或未正式出版年份说明的 14 条记录为：`#22`、`#28`、`E3`、`E7`、新时代非书 `#12`、`C12`、`C23`、`C29`、`C31`、`R6`、`R11`、`P1`、`P5`、`P6`，均在下文各表原样标注。

---

## 1. 系统底层、硬件与操作系统（13 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `C1` | 《程序员的自我修养：链接、装载与库》 | 编译链接、运行时装载 | 底层 | 纸书 | 2009 | 中文与 Thoughtworks 书目清单 C1 |
| `E8` | *CUDA by Example: An Introduction to General-Purpose GPU Programming* / 《GPU 高性能编程 CUDA 实战》 | GPU 编程入门 | 底层 | 纸书 | 2010 | 新时代书单 2B E8 |
| `E9` | *Professional CUDA C Programming* / 《CUDA C 编程权威指南》 | CUDA 并行性能优化 | 底层 | 纸书 | 2014 | 新时代书单 2B E9 |
| `#28` | *Computer Systems: A Programmer's Perspective* / 《深入理解计算机系统》 | 内存、链接、并发性能 | 底层 | 纸书 | 2003 / 3版 2015（初版 2002/2003 待版权页消歧） | 老派 95 本书单 #28 |
| `#44` | *Computer Architecture: A Quantitative Approach* / 《计算机体系结构：量化研究方法》 | 硬件性能、CPU 与内存体系 | 底层 | 纸书 | 1989 / 6版 2017 | 老派 95 本书单 #44 |
| `#29` | *Operating Systems: Three Easy Pieces* / 《操作系统导论》 | 并发、存储虚拟化 | 底层 | 纸书 / 在线书 | 2018 | 老派 95 本书单 #29 |
| `C3` | 《汇编语言》（第4版） | 底层指令与机器结构 | 底层 | 纸书 | 2003 / 4版 2019 | 中文与 Thoughtworks 书目清单 C3 |
| `C4` | 《软件调试》 | 底层调试、系统排障 | 底层 | 纸书 | 2008 / 2版 2018–2020 | 中文与 Thoughtworks 书目清单 C4 |
| `N1` | *Code: The Hidden Language of Computer Hardware and Software* / 《编码：隐匿在计算机软硬件背后的语言》 | 电路、二进制与计算机原理 | 底层 | 纸书 | 1999 / 2版 2022 | 新时代书单 2A N1 |
| `E7` | *Programming Massively Parallel Processors: A Hands-on Approach* / 《大规模并行处理器编程实战》 | GPU 并行架构、AI 算力底层 | 底层 | 纸书 | 4版 2022（初版未单列） | 新时代书单 2B E7 |
| `C2` | 《操作系统：原理与实现》（旧名《现代操作系统：原理与实现》） | 操作系统内核与实验 | 底层 | 纸书 | 2020 / 2023 改名新版 | 中文与 Thoughtworks 书目清单 C2 |
| `C5a/b` | 《Linux内核完全注释》（0.11 内核，含初版与 20 周年版） | 操作系统内核源码注释 | 底层 | 纸书 | 2004 / 20周年版 2024 | 中文与 Thoughtworks 书目清单 C5a–C5b（原编目项 C5 之一） |
| `C5c/d/e` | 《Linux内核完全剖析：基于0.12内核》（含初版、15 周年版与 V5.0 电子稿） | 操作系统内核源码剖析 | 底层 | 纸书 / 在线书 | 2009 / 15周年版 2024（电子稿 2019） | 中文与 Thoughtworks 书目清单 C5c–C5e（原编目项 C5 之二） |

## 2. Linux、网络、编译与编程语言（27 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `#81` | *Structured Programming* / 《结构化编程》 | 编程语言与控制流源头 | 底层 / 中层 | 纸书 | 1972 | 老派 95 本书单 #81 |
| `#33` | *Algorithms + Data Structures = Programs* / 《算法+数据结构=程序》 | 数据结构、算法思维 | 底层 / 中层 | 纸书 | 1976 | 老派 95 本书单 #33 |
| `#46` | *Structure and Interpretation of Computer Programs* / 《计算机程序的构造和解释》 | 计算抽象、解释器 | 底层 / 中层 | 纸书 | 1985 / 2版 1996 | 老派 95 本书单 #46 |
| `#82` | *The Art of Computer Programming, Vol. 1* / 《计算机程序设计艺术 第 1 卷》 | 算法、汇编与数学基础 | 底层 | 纸书 | 1968 / 3版 1997 | 老派 95 本书单 #82 |
| `#45` | *Programming Pearls* / 《编程珠玑》 | 算法与问题界定、性能估算 | 底层 / 中层 | 纸书 | 1986 / 2版 1999 | 老派 95 本书单 #45 |
| `C9` | 《程序设计语言——编译原理》 | 编译原理教材 | 底层 | 纸书 | 1984 起 / 3版 2000 | 中文与 Thoughtworks 书目清单 C9 |
| `W5` | *Pattern-Oriented Software Architecture, Volume 2: Patterns for Concurrent and Networked Objects* / 《面向模式的软件架构 第2卷：并发和联网对象模式》 | 高并发网络、事件处理与同步模式 | 底层 / 中层 | 纸书 | 2000 | 个人待读毕业增补 W5 |
| `C13` | 《STL源码剖析》 | C++ 标准库数据结构与源码 | 底层 / 中层 | 纸书 | 2002 | 中文与 Thoughtworks 书目清单 C13 |
| `C24` | 《编程之美：微软技术面试心得》 | 算法问题集 | 底层 / 中层 | 纸书 | 2008 | 中文与 Thoughtworks 书目清单 C24 |
| `C6` | 《Linux 多线程服务端编程：使用 muduo C++ 网络库》 | 高并发网络、C++ 服务端 | 底层 / 中层 | 纸书 | 2013 | 中文与 Thoughtworks 书目清单 C6 |
| `C7` | 《Linux高性能服务器编程》 | Linux 网络编程与服务端 | 底层 / 中层 | 纸书 | 2013 | 中文与 Thoughtworks 书目清单 C7 |
| `C23` | 《算法竞赛入门经典》 | 算法与数据结构训练 | 底层 | 纸书 | 2009 / 2版 2014（3版纸书未知） | 中文与 Thoughtworks 书目清单 C23 |
| `W1` | *Type-Driven Development with Idris*（暂无主流简体译名） | 依赖类型、类型约束规避非法状态 | 中层 | 纸书 | 2017 | 个人待读毕业增补 W1 |
| `C12` | 《Go 语言原本》 | Go 语言底层实现 | 底层 / 中层 | 在线书 | 在线 2018 起 / 纸书未知 | 中文与 Thoughtworks 书目清单 C12 |
| `C10` | 《深入理解Java虚拟机：JVM高级特性与最佳实践》 | 虚拟机运行时、内存管理 | 底层 / 中层 | 纸书 | 2011 / 3版 2019 | 中文与 Thoughtworks 书目清单 C10 |
| `#58` | *Programming TypeScript* / 《TypeScript 编程》 | 静态类型系统 | 中层 | 纸书 | 2019 | 老派 95 本书单 #58 |
| `C14` | 《Rust编程之道》 | Rust 类型系统与内存安全 | 底层 / 中层 | 纸书 | 2019 | 中文与 Thoughtworks 书目清单 C14 |
| `P2` | 《编译原理之美》 | 编译原理课程 | 底层 | 付费专栏 | 2019 | 中文与 Thoughtworks 非书清单 P2 |
| `#91` | *Learn to Program* / 《学会编程》 | Ruby 编程入门 | 中层 | 纸书 | 2005 / 3版 2021 | 老派 95 本书单 #91 |
| `#32` | *Crafting Interpreters* / 《打造解释器》 | 编译与解释、软件设计 | 底层 / 中层 | 纸书 / 在线书 | 2021 | 老派 95 本书单 #32 |
| `C11` | 《Go语言设计与实现》 | 语言运行时与编译器 | 底层 / 中层 | 纸书 / 在线书 | 2021 | 中文与 Thoughtworks 书目清单 C11 |
| `P6` | 《µGo语言实现——从头开发一个迷你语言编译器》 | 手写编译器实战 | 底层 | 在线书 | 首版上线日未知（2021-11-03 初始提交） | 中文与 Thoughtworks 非书清单 P6 |
| `#76` | *Introduction to Algorithms* / 《算法导论》 | 算法与数据结构百科 | 底层 | 纸书 | 1990 / 4版 2022 | 老派 95 本书单 #76 |
| `C8` | 《深入理解Linux网络：修炼底层内功，掌握高性能原理》 | Linux 内核网络协议与性能 | 底层 | 纸书 | 2022 | 中文与 Thoughtworks 书目清单 C8 |
| `W2` | *Real World OCaml: Functional Programming for the Masses* / 《Real World OCaml（中文版）》（1版中译，2版暂无简体译本） | 代数数据类型、ML 函数式工程 | 底层 / 中层 | 纸书 / 在线书 | 2013（版权年 2014）/ 2版 2022 | 个人待读毕业增补 W2 |
| `#27` | *Functional Programming in Scala* / 《Scala 函数式编程》 | 类型系统、软件设计 | 中层 | 纸书 | 2014 / 2版 2023 | 老派 95 本书单 #27 |
| `P5` | Linux 网络编程培养计划 | Linux 网络编程练习与项目 | 底层 | 源码与仓库 | 创建日未知（页面 2025-02-28 更新） | 中文与 Thoughtworks 非书清单 P5 |

## 3. 数据库、存储与分布式系统（11 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `#26` | *Data and Reality* / 《数据与现实》（暂无主流简体新版） | 领域建模 | 中层 | 纸书 | 1978 | 老派 95 本书单 #26 |
| `W7` | *Pattern-Oriented Software Architecture, Volume 4: A Pattern Language for Distributed Computing* / 《面向模式的软件架构 卷4：分布式计算的模式语言》 | 分布式系统架构、模式语言 | 中层 | 纸书 | 2007 | 个人待读毕业增补 W7 |
| `C16` | 《MySQL技术内幕：InnoDB存储引擎》 | 关系型数据库存储引擎 | 底层 | 纸书 | 2010 / 2版 2013 | 中文与 Thoughtworks 书目清单 C16 |
| `C18` | 《大规模分布式存储系统：原理解析与架构实战》 | 分布式存储、OceanBase 案例 | 底层 / 中层 | 纸书 | 2013 | 中文与 Thoughtworks 书目清单 C18 |
| `C15` | 《Redis设计与实现》 | 内存数据库底层数据结构 | 底层 | 纸书 | 2013（网络）/ 2014（纸书） | 中文与 Thoughtworks 书目清单 C15 |
| `P3` | 《MySQL实战45讲》 | 关系型数据库实战与内核 | 底层 / 中层 | 付费专栏 | 2018 | 中文与 Thoughtworks 非书清单 P3 |
| `#30` | *Database Internals* / 《数据库内部原理》 | 存储引擎、分布式共识 | 底层 | 纸书 | 2019 | 老派 95 本书单 #30 |
| `C17` | 《MySQL是怎样运行的：从根儿上理解MySQL》 | 数据库索引、事务与锁 | 底层 | 纸书 | 2020 | 中文与 Thoughtworks 书目清单 C17 |
| `#43` | *Patterns of Distributed Systems* / 《分布式系统模式》 | 存储与共识实现模式 | 底层 / 中层 | 纸书 | 2023（出版社另记 2023-11-14） | 老派 95 本书单 #43 |
| `#5` | *Designing Data-Intensive Applications* / 《数据密集型应用系统设计》 | 系统架构 | 底层 / 中层 | 纸书 | 2017 / 2版 2026 | 老派 95 本书单 #5 |
| `#20` | *Building Resilient Distributed Systems* / 《构建弹性分布式系统》 | 系统架构、生产可靠 | 中层 | 纸书 | 2026 | 老派 95 本书单 #20 |

## 4. 软件设计、代码结构与系统架构（50 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `#74` | *Structured Design* / 《结构化设计》 | 内聚与耦合源头 | 中层 | 纸书 | 1975 / 1978 | 老派 95 本书单 #74 |
| `#80` | *Structured Analysis and System Specification* / 《结构化分析与系统规格说明》 | 系统规格、数据流分析 | 中层 / 上层 | 纸书 | 1978 | 老派 95 本书单 #80 |
| `W9` | *Designing Object-Oriented Software* / 《面向对象软件设计经典》 | 责任驱动设计（RDD）、对象职责建模 | 中层 | 纸书 | 1990 | 个人待读毕业增补 W9 |
| `#67` | *Design Patterns: Elements of Reusable Object-Oriented Software* / 《设计模式》 | 面向对象模式目录 | 中层 | 纸书 | 1994 | 老派 95 本书单 #67 |
| `#79` | *Analysis Patterns* / 《分析模式》 | 领域对象建模 | 中层 | 纸书 | 1996 | 老派 95 本书单 #79 |
| `W4` | *Pattern-Oriented Software Architecture, Volume 1: A System of Patterns* / 《面向模式的软件架构 第1卷：模式系统》 | 架构模式总纲、Layers 与 Blackboard | 中层 | 纸书 | 1996 | 个人待读毕业增补 W4 |
| `W10` | *Software Architecture: Perspectives on an Emerging Discipline* / 《软件体系结构》 | 架构风格、组件连接与学科奠基 | 中层 | 纸书 | 1996 | 个人待读毕业增补 W10 |
| `#83` | *Object-Oriented Software Construction* / 《面向对象软件构造》 | 前置后置条件、面向对象 | 中层 | 纸书 | 1988 / 2版 1997 | 老派 95 本书单 #83 |
| `#31` | *The Practice of Programming* / 《程序设计实践》 | 接口设计、调试、性能 | 底层 / 中层 | 纸书 | 1999 | 老派 95 本书单 #31 |
| `#41` | *Software Fundamentals: Collected Papers by David L. Parnas* / 《软件基础：David Parnas 论文集》（无主流简体全译本） | 信息隐藏、模块化源头 | 中层 | 纸书 | 2001 | 老派 95 本书单 #41 |
| `#78` | *Patterns of Enterprise Application Architecture* / 《企业应用架构模式》 | 企业应用模式 | 中层 | 纸书 | 2002 | 老派 95 本书单 #78 |
| `W11` | *Object Design: Roles, Responsibilities, and Collaborations* / 《对象设计：角色、责任和协作》 | 角色职责协作建模、防贫血模型 | 中层 | 纸书 | 2002（作者页记 2003） | 个人待读毕业增补 W11 |
| `#8` | *Domain-Driven Design* / 《领域驱动设计》 | 业务建模 | 中层 / 上层 | 纸书 | 2003 | 老派 95 本书单 #8 |
| `G1` | *Enterprise Integration Patterns* | 消息集成、分布式架构模式 | 中层 | 纸书 | 2003 | 中文与 Thoughtworks 书目清单 G1 |
| `#12` | *Code Complete* / 《代码大全》 | 编程实践、调试 | 中层 | 纸书 | 1993 / 2版 2004 | 老派 95 本书单 #12 |
| `W6` | *Pattern-Oriented Software Architecture, Volume 3: Patterns for Resource Management* / 《面向模式的软件架构，卷3：资源管理模式》 | 资源管理、池化、缓存与租约模式 | 底层 / 中层 | 纸书 | 2004（作者页旧记 2003） | 个人待读毕业增补 W6 |
| `W8` | *Pattern-Oriented Software Architecture, Volume 5: On Patterns and Pattern Languages* / 《面向模式的软件架构 卷5：模式与模式语言》 | 模式方法论、模式复合与语言组织 | 中层 | 纸书 | 2007 | 个人待读毕业增补 W8 |
| `#25` | *Just Enough Software Architecture* / 《恰如其分的软件架构》 | 风险驱动设计 | 中层 | 纸书 | 2010 | 老派 95 本书单 #25 |
| `#48` | *The Design of Design* / 《设计原本》 | 工程设计权衡 | 上层 | 纸书 | 2010 | 老派 95 本书单 #48 |
| `R8` | 《实现领域驱动设计》 | 领域建模工程实现 | 中层 | 纸书 | 2013（中译 2014） | 中文与 Thoughtworks 书目清单 R8 |
| `T5` | 《驯服烂代码：在编程操练中悟道》 | 代码重构、编程操练 | 中层 | 纸书 | 2014 | 中文与 Thoughtworks 书目清单 T5 |
| `P13` | *Monolith First* | 单体优先、微服务成本权衡 | 中层 | 文章 | 2015 | 中文与 Thoughtworks 非书清单 P13 |
| `#65` | *Clean Architecture* / 《架构整洁之道》 | 依赖方向规则 | 中层 | 纸书 | 2017 | 老派 95 本书单 #65 |
| `T2` | 《全栈应用开发：精益实践》 | 端到端应用开发与精益交付 | 中层 / 上层 | 纸书 | 2017 | 中文与 Thoughtworks 书目清单 T2 |
| `#2` | *Refactoring: Improving the Design of Existing Code* / 《重构：改善既有代码的设计》 | 代码质量、测试安全网 | 中层 | 纸书 | 1999 / 2版 2018 | 老派 95 本书单 #2 |
| `#49` | *Practical Object-Oriented Design* / 《面向对象设计实践指南》 | 代码重构、抽象边界 | 中层 | 纸书 | 2012 / 2版 2018 | 老派 95 本书单 #49 |
| `C20` | 《从零开始学架构：照着做，你也能成为架构师》 | 应用架构方法论 | 中层 | 纸书 | 2018 | 中文与 Thoughtworks 书目清单 C20 |
| `W3` | *Domain Modeling Made Functional: Tackle Software Complexity with Domain-Driven Design and F#*（暂无主流简体译名） | 类型驱动设计、代数数据类型、领域驱动设计 | 中层 | 纸书 | 2018 | 个人待读毕业增补 W3 |
| `W12` | *Microservices Patterns: With examples in Java* / 《微服务架构设计模式》 | 微服务模式语言、Saga、Transactional Outbox、CQRS | 中层 | 纸书 | 2018 | 个人待读毕业增补 W12 |
| `#4` | *The Pragmatic Programmer* / 《程序员修炼之道》 | 工程手艺、研发流程 | 中层 / 上层 | 纸书 | 1999 / 20周年版 2019 | 老派 95 本书单 #4 |
| `P4` | 《许式伟的架构课》 | 系统架构课程 | 中层 | 付费专栏 | 2019 | 中文与 Thoughtworks 非书清单 P4 |
| `T3` | 《前端架构：从入门到微前端》 | 前端工程与微前端架构 | 中层 | 纸书 | 2019 | 中文与 Thoughtworks 书目清单 T3 |
| `R11` | 《云原生模式》 | 云原生与分布式应用架构 | 中层 | 纸书 | 原作年份未核 / 中译 2020 | 中文与 Thoughtworks 书目清单 R11 |
| `#47` | *Building Microservices* / 《微服务设计》 | 分布式服务边界 | 中层 | 纸书 | 2015 / 2版 2021 | 老派 95 本书单 #47 |
| `#85` | *99 Bottles of OOP* / 《99 瓶面向对象编程》（暂无主流简体译名） | 面向对象重构练习 | 中层 | 纸书 | 2016 / 2版 2021 | 老派 95 本书单 #85 |
| `#1` | *A Philosophy of Software Design* / 《软件设计哲学》 | 模块化、复杂性控制 | 中层 | 纸书 | 2018 / 2版 2021 | 老派 95 本书单 #1 |
| `#17` | *Refactoring at Scale* / 《大规模重构》 | 大仓库迁移、工程组织 | 中层 / 上层 | 纸书 | 2021 | 老派 95 本书单 #17 |
| `#24` | *Learning Domain-Driven Design* / 《领域驱动设计入门与实践》 | 业务建模、架构边界 | 中层 / 上层 | 纸书 | 2021 | 老派 95 本书单 #24 |
| `C19` | 《凤凰架构：构建可靠的大型分布式系统》 | 分布式系统、演进架构 | 中层 | 纸书 / 在线书 | 2021（含持续维护在线版） | 中文与 Thoughtworks 书目清单 C19 |
| `P8` | 《8x Flow 业务建模法（一）：你能分清业务和领域吗？》 | 业务建模、领域驱动反思 | 中层 / 上层 | 文章 | 2021 | 中文与 Thoughtworks 非书清单 P8 |
| `T1` | 《解构领域驱动设计》 | 领域建模、架构过程 | 中层 / 上层 | 纸书 | 2021 | 中文与 Thoughtworks 书目清单 T1 |
| `B1` | *Building Evolutionary Architectures* / 《演进式架构》 | 架构适应度检查、交付护栏 | 中层 | 纸书 | 2017 / 2版 2022 | 老派 95 本书单 B1 |
| `W17` | *Software Architecture Metrics: Case Studies to Improve the Quality of Your Architecture* / 《软件架构指标：度量软件系统的性能和架构质量》 | 架构度量、适应度函数、模块化成熟度指数（MMI） | 中层 | 纸书 | 2022 | 个人增补 W17 |
| `#18` | *Tidy First?* / 《先整理？》（台版：《先整理一下？》） | 代码结构、研发节奏 | 中层 | 纸书 | 2023 | 老派 95 本书单 #18 |
| `#7` | *Balancing Coupling in Software Design* / 《软件设计中的耦合平衡》（暂无主流简体译名） | 架构演进、模块化 | 中层 | 纸书 | 2024 | 老派 95 本书单 #7 |
| `B4` | *Head First Software Architecture* / 《深入浅出软件架构》 | 软件架构入门 | 中层 | 纸书 | 2024 | 老派 95 本书单 B4 |
| `#66` | *Clean Code* / 《代码整洁之道》 | 命名与代码风格（存在争议） | 中层 | 纸书 | 2008 / 2版 2025 | 老派 95 本书单 #66 |
| `#9` | *Fundamentals of Software Architecture* / 《软件架构：架构模式、特征及实践指南》 | 架构适应度、分布式 | 中层 | 纸书 | 2020 / 2版 2025 | 老派 95 本书单 #9 |
| `G4` | *Software Architecture Patterns, Antipatterns, and Pitfalls: Understanding Trade-Offs* | 架构模式与反模式权衡 | 中层 | 纸书 | 2026 | 中文与 Thoughtworks 书目清单 G4 |
| `#22` | *Architecture as Code: Specifying Architecture for Humans and Agents* / 《架构即代码》（暂无主流简体译名） | 自动化架构检查 | 中层 | 预览书 | Early Release（计划 2027-03，未正式出版） | 老派 95 本书单 #22（出版状态更正见中文与 Thoughtworks 书目清单第五节） |

## 5. 测试、调试、交付与生产可靠（18 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `#14` | *Debugging: The 9 Indispensable Rules* / 《调试九法：软硬件错误的排查之道》 | 系统排障 | 底层 / 中层 | 纸书 | 2002 | 老派 95 本书单 #14 |
| `#3` | *Test-Driven Development: By Example* / 《测试驱动开发》 | 软件设计 | 中层 / 上层 | 纸书 | 2002 | 老派 95 本书单 #3 |
| `#6` | *Working Effectively with Legacy Code* / 《修改代码的艺术》 | 代码重构、遗留系统 | 中层 | 纸书 | 2004 | 老派 95 本书单 #6 |
| `#54` | *xUnit Test Patterns* / 《xUnit 测试模式》 | 测试替身、防脆测试 | 中层 | 纸书 | 2007 | 老派 95 本书单 #54 |
| `#13` | *Growing Object-Oriented Software, Guided by Tests* / 《测试驱动的面向对象软件开发》 | 面向对象设计 | 中层 | 纸书 | 2009 | 老派 95 本书单 #13 |
| `#11` | *Continuous Delivery* / 《持续交付》 | 研发流程、自动化部署 | 上层 | 纸书 | 2010 | 老派 95 本书单 #11 |
| `#35` | *Engineering a Safer World* / 《构建更安全的世界》（暂无主流简体新版） | 系统安全、控制回路 | 上层 | 纸书 | 2011 | 老派 95 本书单 #35 |
| `#23` | *Site Reliability Engineering* / 《SRE：Google 运维解密》 | 生产运维、工程组织 | 中层 / 上层 | 纸书 | 2016 | 老派 95 本书单 #23 |
| `#15` | *Release It!* / 《发布！设计与部署稳定的分布式系统》 | 分布式容错、系统架构 | 中层 | 纸书 | 2007 / 2版 2018 | 老派 95 本书单 #15 |
| `N7` | *The Site Reliability Workbook: Practical Ways to Implement SRE*（仅限 Monitoring 章节） / 《站点可靠性工作手册》（暂无主流简体纸书译名，社区常译此名） | 线上监控、AI 应用反馈 | 中层 / 上层 | 纸书 | 2018 | 新时代书单 2A N7 |
| `R10` | 《零信任网络：在不可信网络中构建安全系统》 | 网络安全架构 | 中层 | 纸书 | 2017（中译 2019） | 中文与 Thoughtworks 书目清单 R10 |
| `R3` | 《全程软件测试（第3版）》 | 软件测试体系 | 中层 / 上层 | 纸书 | 3版 2019（另有 2020 说法） | 中文与 Thoughtworks 书目清单 R3 |
| `B2` | *Your Code as a Crime Scene* / 《代码之殇》 | 代码重构、变更热点分析 | 中层 / 上层 | 纸书 | 2015 / 2版 2024 | 老派 95 本书单 B2 |
| `#16` | *Observability Engineering* / 《可观测性工程》 | 生产监控、分布式排障 | 中层 / 上层 | 纸书 | 2022 / 2版 2026 | 老派 95 本书单 #16 |
| `#34` | *Logic for Programmers* / 《程序员的逻辑》（暂无主流简体译名） | 形式化规约、TLA+、属性测试 | 中层 | 纸书 | 2026 | 老派 95 本书单 #34 |
| `P10` | *TDD inside the agent loop - theater or actual value?* | 智能体循环内 TDD 实验与反思 | 上层 | 文章 | 2026 | 中文与 Thoughtworks 非书清单 P10 |
| `P11` | *Where does the rigor go?* | 人类先写测试与 AI 实现实践 | 上层 | 文章 | 2026 | 中文与 Thoughtworks 非书清单 P11 |
| `P12` | *Practices I Abandoned with Agents: An Ode to Test-Driven Development* | 智能体时代高层验收测试 | 上层 | 文章 | 2026 | 中文与 Thoughtworks 非书清单 P12 |

## 6. AI 原理、机器学习与推理系统（39 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `#75` | *Paradigms of Artificial Intelligence Programming* / 《人工智能编程范式》 | 符号 AI、Common Lisp | 中层 | 纸书 | 1991 | 老派 95 本书单 #75 |
| `N4` | *Machine Learning* / 《机器学习》 | 经典机器学习基础 | 底层 | 纸书 | 1997 | 新时代书单 2A N4 |
| `E3` | *Pattern Classification* / 《模式分类》 | 经典模式分类 | 底层 | 纸书 | 初版未单列 / 2版 2000 | 新时代书单 2B E3 |
| `E2` | *Pattern Recognition and Machine Learning* / 《模式识别与机器学习》 | 贝叶斯与模式识别 | 底层 | 纸书 | 2006 | 新时代书单 2B E2 |
| `N2` | *Introduction to Information Retrieval* / 《信息检索导论》 | 搜索与 RAG 底层检索 | 底层 / 中层 | 纸书 | 2008 | 新时代书单 2A N2 |
| `E1` | *The Elements of Statistical Learning: Data Mining, Inference, and Prediction* / 《统计学习基础：数据挖掘、推理与预测》 | 统计学习理论 | 底层 | 纸书 | 2001 / 2版 2009 | 新时代书单 2B E1 |
| `N5` | *Machine Learning: A Probabilistic Perspective* / 《机器学习：概率视角》（暂无主流简体纸书译名） | 概率机器学习理论 | 底层 | 纸书 | 2012 | 新时代书单 2A N5 |
| `#57` | *Deep Learning* / 《深度学习》（花书） | 神经网络数学理论 | 底层 | 纸书 | 2016 | 老派 95 本书单 #57 |
| `C27` | 《机器学习》 | 机器学习基础教材 | 底层 | 纸书 | 2016 | 中文与 Thoughtworks 书目清单 C27 |
| `E4` | *Introduction to Data Mining* / 《数据挖掘导论》 | 数据理解与挖掘 | 底层 / 中层 | 纸书 | 2005 / 2版 2018 | 新时代书单 2B E4 |
| `C28a` | 《统计学习方法》（李航） | 统计学习理论与算法 | 底层 | 纸书 | 2012 / 2版 2019 | 中文与 Thoughtworks 书目清单 C28a（原编目项 C28 之一） |
| `新时代非书 #11` | *The Bitter Lesson* | AI 缩放哲学短文 | 上层 | 文章 | 2019 | 新时代书单非书载体 #11 |
| `N3` | *Artificial Intelligence: A Modern Approach* / 《人工智能：现代方法》 | 代理规划与搜索算法 | 底层 / 中层 | 纸书 | 1995 / 4版 2020 | 新时代书单 2A N3 |
| `C29` | 《神经网络与深度学习》 | 深度学习基础教材 | 底层 | 纸书 / 在线书 | 2020（2版纸书未知） | 中文与 Thoughtworks 书目清单 C29 |
| `E5` | *Deep Learning with PyTorch* / 《PyTorch 深度学习实战》 | 深度学习框架实践 | 中层 | 纸书 | 2020 | 新时代书单 2B E5 |
| `E6` | *Interpretable Machine Learning: A Guide for Making Black Box Models Explainable* / 《可解释机器学习》（在线开源书，暂无主流统一简体纸书译名） | 模型可解释性 | 中层 | 在线书 | 2019 / 2版 2022 | 新时代书单 2B E6 |
| `C33` | 《动手学深度学习》（双语合作例外） | 深度学习代码实战 | 底层 / 中层 | 纸书 / 在线书 | 2019 / 2版 2023 | 中文与 Thoughtworks 书目清单 C33 |
| `#56` | *Build a Large Language Model (From Scratch)* / 《从零构建大语言模型》 | PyTorch 实现、Transformer | 底层 / 中层 | 纸书 | 2024 | 老派 95 本书单 #56 |
| `C31` | 《大模型基础》 | 大语言模型基础教材 | 底层 / 中层 | 在线书 | 在线 2024 起 / 纸书未知 | 中文与 Thoughtworks 书目清单 C31 |
| `C32` | 《大语言模型》 | 大语言模型系统教材 | 底层 / 中层 | 纸书 | 2024 | 中文与 Thoughtworks 书目清单 C32 |
| `新时代非书 #15` | *Language Modeling Reading List*（51 项） | 语言模型与代理基础论文清单 | 底层 / 中层 | 文章 | 2024 | 新时代书单非书载体 #15 |
| `新时代非书 #7` | Claude 3.5 Sonnet Model Card Addendum | 前沿模型能力报告、代理启发 | 上层 | 文章 | 2024 | 新时代书单非书载体 #7 |
| `C28b/c` | 《机器学习方法》（李航，含第 1 版与第 2 版） | 统计与机器学习扩展新版 | 底层 | 纸书 | 2022 / 2版 2025 | 中文与 Thoughtworks 书目清单 C28b–C28c（原编目项 C28 之二） |
| `#40` | *AI Engineering: Building Applications with Foundation Models* / 《AI 工程：大模型应用开发实战》 | 大模型应用、评测、系统架构 | 中层 | 纸书 | 2024（电子）/ 2025（纸书） | 老派 95 本书单 #40 |
| `C30` | 《大规模语言模型：从理论到实践》 | 大模型预训练、对齐与推理 | 底层 / 中层 | 纸书 | 2024 / 2版 2025 | 中文与 Thoughtworks 书目清单 C30 |
| `新时代非书 #13` | *The 2025 AI Engineer Reading List* | AI 工程论文与主题索引 | 中层 / 上层 | 文章 | 2024（2025 增补） | 新时代书单非书载体 #13 |
| `新时代非书 #2` | `Mini-SGLang` | 教学级推理引擎源码 | 底层 | 源码与仓库 | 2025 | 新时代书单非书载体 #2 |
| `新时代非书 #3` | `Picotron` / `Nanotron` | 分布式训练源码实现 | 底层 | 源码与仓库 | 2025 | 新时代书单非书载体 #3 |
| `N6` | *AI Systems Performance Engineering: Optimizing Model Training and Inference Workloads with GPUs, CUDA, and PyTorch* / 《AI 系统性能工程》（暂无主流简体译名） | GPU、CUDA、PyTorch 训推性能 | 底层 | 纸书 | 2025 | 新时代书单 2A N6 |
| `S4` | *The Ultra-Scale Playbook: Training LLMs on GPU Clusters* / 《超大规模训练手册》（暂无主流简体译名） | 分布式训练、GPU 集群 | 底层 | 在线书 | 2025 | 新时代书单 2C S4 |
| `S5` | *The Smol Training Playbook* / 《Smol 训练手册》（暂无主流简体译名） | 训练调试、消融与基础设施 | 底层 / 中层 | 在线书 | 2025 | 新时代书单 2C S5 |
| `新时代非书 #1` | `micrograd` / `nanochat` / `autoresearch` | 神经网络极小源码、自动实验闭环 | 底层 | 源码与仓库 | 2020–2026 | 新时代书单非书载体 #1 |
| `新时代非书 #14` | 2025–2026 分期 LLM 研究论文参考列表 | LLM 前沿研究论文索引 | 底层 / 中层 | 文章 | 2025–2026 | 新时代书单非书载体 #14 |
| `新时代非书 #16` | *Field Guide to Rapidly Improving AI Products* 与 Evals Skills | 错误分析、评测器校准 | 上层 | 文章 | 2025–2026 | 新时代书单非书载体 #16 |
| `P1` | 《设计机器学习应用系统》 | AI 应用架构、工程设计 | 中层 / 上层 | 在线书 | 2026（进行中，写作与上线日未知） | 中文与 Thoughtworks 非书清单 P1 |
| `S1` | *Build a Reasoning Model (From Scratch)* / 《从零构建推理模型》（暂无主流简体译名） | 推理模型手写实现 | 底层 / 中层 | 纸书 | 2026 | 新时代书单 2C S1 |
| `S2` | *Evals for AI Engineers* / 《面向 AI 工程师的评测》（暂无主流简体译名） | 评测闭环、质量验证 | 中层 / 上层 | 纸书 | 2026 | 新时代书单 2C S2 |
| `S3` | *Inference Engineering* / 《推理工程》（暂无主流简体译名） | 大模型推理系统、GPU 性能 | 底层 / 中层 | 在线书 | 2026 | 新时代书单 2C S3 |
| `新时代非书 #12` | Gopher / InstructGPT / Llama 3 实验室技术报告与 LoRA 论文 | 大模型训练与微调论文 | 底层 | 文章 | 多篇合集（年份未单列） | 新时代书单非书载体 #12 |

## 7. AI 时代研发流程、代理 Harness 与工程组织（46 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `#84` | *Object-Oriented Software Engineering* / 《面向对象软件工程》 | 用例驱动历史教材 | 上层 | 纸书 | 1992 | 老派 95 本书单 #84 |
| `#19` | *The Mythical Man-Month* / 《人月神话》 | 概念完整性、软件项目管理 | 上层 | 纸书 | 1975 / 20周年版 1995 | 老派 95 本书单 #19 |
| `#77` | *Rapid Development* / 《快速软件开发》 | 项目排期与风险管理 | 上层 | 纸书 | 1996 | 老派 95 本书单 #77 |
| `#55` | *Extreme Programming Explained* / 《解析极限编程》 | 敏捷实践、测试与交付 | 上层 | 纸书 | 1999 / 2版 2004 | 老派 95 本书单 #55 |
| `G2` | *The ThoughtWorks Anthology: Essays on Software Technology and Innovation*（第 1 卷） | 软件工程与设计文集 | 中层 / 上层 | 纸书 | 2008 | 中文与 Thoughtworks 书目清单 G2 |
| `R9` | 《管理3.0》 | 敏捷组织与管理 | 上层 | 纸书 | 2010（中译 2012） | 中文与 Thoughtworks 书目清单 R9 |
| `G3` | *The ThoughtWorks Anthology, Volume 2: More Essays on Software Technology and Innovation* | 软件工程与创新文集 | 中层 / 上层 | 纸书 | 2012 | 中文与 Thoughtworks 书目清单 G3 |
| `#64` | *The Phoenix Project* / 《凤凰项目》 | DevOps、交付瓶颈 | 上层 | 纸书 | 2013 | 老派 95 本书单 #64 |
| `T6` | 《精益软件度量：实践者的观察与思考》 | 研发度量、交付管理 | 上层 | 纸书 | 2013 | 中文与 Thoughtworks 书目清单 T6 |
| `T7` | 《软件开发践行录：ThoughtWorks中国区文集》 | 软件工程、集成测试文集 | 中层 / 上层 | 纸书 | 2014 | 中文与 Thoughtworks 书目清单 T7 |
| `R7` | 《成为技术领导者》 | 技术领导力 | 上层 | 纸书 | 1986（中译 2015） | 中文与 Thoughtworks 书目清单 R7 |
| `#63` | *The Manager's Path* / 《技术管理之巅 / 管理者之路》 | 工程管理 | 上层 | 纸书 | 2017 | 老派 95 本书单 #63 |
| `#42` | *Accelerate* / 《加速：精益软件和 DevOps 的科学》 | 交付度量、组织效能 | 上层 | 纸书 | 2018 | 老派 95 本书单 #42 |
| `#53` | *Team Topologies* / 《团队拓扑》 | 组织边界、认知负荷 | 上层 | 纸书 | 2019 | 老派 95 本书单 #53 |
| `#61` | *An Elegant Puzzle* / 《优雅的谜题 / 一道优雅的难题》 | 研发管理、组织系统 | 上层 | 纸书 | 2019 | 老派 95 本书单 #61 |
| `T4` | 《深入核心的敏捷开发：ThoughtWorks五大关键实践》 | 敏捷实践、持续集成、测试 | 上层 | 纸书 | 2019 | 中文与 Thoughtworks 书目清单 T4 |
| `#10` | *Software Engineering at Google* / 《Google 软件工程》 | 测试、代码评审、大规模工程 | 上层 | 纸书 | 2020 | 老派 95 本书单 #10 |
| `#52` | *The Software Architect Elevator* / 《架构师电梯》 | 企业架构治理、组织沟通 | 上层 | 纸书 | 2020 | 老派 95 本书单 #52 |
| `R2` | 《数字化转型的道与术》 | 企业数字化与组织转型 | 上层 | 纸书 | 2020 | 中文与 Thoughtworks 书目清单 R2 |
| `#21` | *Modern Software Engineering* / 《现代软件工程》 | 测试与反馈、模块化 | 上层 | 纸书 | 2021 | 老派 95 本书单 #21 |
| `#51` | *Staff Engineer: Leadership Beyond the Management Track* / 《高级工程师：管理路线以外的技术领导力》 | 技术领导力 | 上层 | 纸书 | 2021 | 老派 95 本书单 #51 |
| `#59` | *The Missing README* / 《程序员的 README》 | 职场工程基础 | 上层 | 纸书 | 2021 | 老派 95 本书单 #59 |
| `R6` | 《适应：企业数字化业务管理行动指南》 | 企业数字化与组织管理 | 上层 | 纸书 | 2021 或 2022（待核） | 中文与 Thoughtworks 书目清单 R6 |
| `#50` | *The Staff Engineer's Path* / 《Staff 工程师之路》 | 技术路线、跨团队协作 | 上层 | 纸书 | 2022 | 老派 95 本书单 #50 |
| `#60` | *The Software Engineer's Guidebook* / 《软件工程师指南》 | 工程评审与职业成长 | 上层 | 纸书 | 2023 | 老派 95 本书单 #60 |
| `C26` | 《左耳听风：传奇程序员练级攻略》 | 工程师成长与架构选集 | 上层 | 纸书 | 2023（豆瓣另记 2024-01） | 中文与 Thoughtworks 书目清单 C26 |
| `C22` | 《软件工程：经典、现代和前沿》 | 现代软件工程教材 | 上层 | 纸书 | 2024 | 中文与 Thoughtworks 书目清单 C22 |
| `新时代非书 #17` | Aider tree-sitter lint 与推理/编辑分离系列实验 | 编码代理语法反馈与编辑基准 | 中层 | 文章 | 2024 | 新时代书单非书载体 #17 |
| `P7` | 《徐昊 · AI时代的软件工程》 | AI 研发流程、上下文与测试策略 | 上层 | 付费专栏 | 2024 | 中文与 Thoughtworks 非书清单 P7 |
| `#62` | *Crafting Engineering Strategy* / 《打造工程策略 / 工程战略的制定》 | 技术战略 | 上层 | 纸书 | 2025 | 老派 95 本书单 #62 |
| `#72` | *Frictionless* / 《无摩擦开发体验》（暂译） | AI 时代开发者体验与效能 | 上层 | 纸书 | 2025 | 老派 95 本书单 #72 |
| `#73` | *Beyond Vibe Coding* / 《超越氛围编程》（暂无主流简体译名） | AI 编码工具实践 | 上层 | 纸书 | 2025 | 老派 95 本书单 #73 |
| `#90` | *Vibe Coding* / 《氛围编程》（暂无主流简体译名） | AI 辅助开发流程 | 上层 | 纸书 | 2025 | 老派 95 本书单 #90 |
| `新时代非书 #10` | *12-Factor Agents* 与 *Advanced Context Engineering for Coding Agents* | 确定性控制流、上下文压缩 | 中层 / 上层 | 文章 | 2025 | 新时代书单非书载体 #10 |
| `新时代非书 #4` | *How to Build an Agent* | 手写编码代理循环 | 中层 | 文章 | 2025 | 新时代书单非书载体 #4 |
| `P14` | *Perspectives* #36：*AI-first software engineering: Development, evolved* | AI 优先软件工程、增量反馈 | 上层 | 文章 | 2025 | 中文与 Thoughtworks 非书清单 P14 |
| `P16` | 《AI 辅助研发的 2024 年的 6 个实践感受与思考》 | AI 辅助研发实践、治理与审查 | 上层 | 文章 | 2025 | 中文与 Thoughtworks 非书清单 P16 |
| `C21` | 《构建之法——现代软件工程》 | 软件工程教学与团队实践 | 上层 | 纸书 | 2014 / 4版 2026 | 中文与 Thoughtworks 书目清单 C21 |
| `新时代非书 #18` | 高校讲稿、形式证明评测与长程软件工程论文 | 生成代码审计、形式验证与评测 | 中层 / 上层 | 文章 | 2024–2026 | 新时代书单非书载体 #18 |
| `新时代非书 #6` | *Building Effective Agents* / *Effective Context Engineering for AI Agents* / *Demystifying Evals for AI Agents* | 代理架构、上下文管理、评测 | 中层 / 上层 | 文章 | 2024–2026 | 新时代书单非书载体 #6 |
| `新时代非书 #9` | *Don't Build Multi-Agents* 与 *Multi-Agents: What's Actually Working* | 多代理架构与上下文一致性 | 中层 / 上层 | 文章 | 2025 / 2026 | 新时代书单非书载体 #9 |
| `#71` | *The Psychology of Software Teams* / 《软件团队的心理学》（暂译） | 组织心理学、研发效能 | 上层 | 纸书 | 2026 | 老派 95 本书单 #71 |
| `新时代非书 #5` | *The Harness Playbook*（含 *Elastic Speculative Slots* TLA+ 规约） | 代理 harness 系统设计、形式化验证 | 中层 / 上层 | 文章 | 2026 | 新时代书单非书载体 #5 |
| `新时代非书 #8` | *Harness Engineering* | 仓库约束、代理互审 | 上层 | 文章 | 2026 | 新时代书单非书载体 #8 |
| `P15` | *AI killed the Agile Manifesto* | 敏捷宣言反思、代理上下文边界 | 上层 | 文章 | 2026 | 中文与 Thoughtworks 非书清单 P15 |
| `P9` | *Harness engineering for coding agent users* | 代理 harness 事前指引与反馈传感器 | 上层 | 文章 | 2026 | 中文与 Thoughtworks 非书清单 P9 |

## 8. 思维模型、复杂系统与跨界读物（38 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `B3` | *An Introduction to Cybernetics* / 《控制论导论》 | 控制论、规约复杂度理论 | 不适用 | 纸书 | 1956 | 老派 95 本书单 B3 |
| `新时代跨界 #5` | *The Selfish Gene* / 《自私的基因》 | 演化视角 | 不适用 | 纸书 | 1976 | 新时代书单 2D 第 5 项 |
| `#38` | *Systemantics*（后改名 *The Systems Bible*） / 《系统论》（无主流简体新版） | 复杂系统失效规律 | 不适用 | 纸书 | 1975（私印）/ 1977（正式） | 老派 95 本书单 #38 |
| `W13` | *A Pattern Language: Towns, Buildings, Construction* / 《建筑模式语言：城镇·建筑·构造》 | 建筑模式语言源头、整体性与空间关系 | 不适用 | 纸书 | 1977 | 个人待读毕业增补 W13 |
| `W14` | *The Timeless Way of Building* / 《建筑的永恒之道》 | 模式语言哲学总纲、设计生成过程 | 不适用 | 纸书 | 1979 | 个人待读毕业增补 W14 |
| `#86` | *The Soul of a New Machine* / 《新机器的灵魂》 | 计算机工程纪实文学 | 不适用 | 纸书 | 1981 | 老派 95 本书单 #86 |
| `新时代跨界 #11` | *High Output Management* / 《格鲁夫给经理人的第一课》 / 《高产出管理》 | 管理与组织（跨界单列） | 不适用 | 纸书 | 1983 | 新时代书单 2D 第 11 项 |
| `新时代跨界 #12` | *The Goal: A Process of Ongoing Improvement* / 《目标：简单而有效的常识管理》 | 瓶颈理论、流程管理（跨界单列） | 不适用 | 纸书 | 1984 | 新时代书单 2D 第 12 项 |
| `新时代跨界 #16` | *Neuromancer* / 《神经漫游者》 | 科幻心智模型 | 不适用 | 纸书 | 1984 | 新时代书单 2D 第 16 项 |
| `#68` | *The Society of Mind* / 《心智社会》 | 认知科学、多智能体思想源头 | 不适用 | 纸书 | 1986 | 老派 95 本书单 #68 |
| `新时代跨界 #14` | *The Culture* 系列 / 《文明》系列 | 科幻心智模型 | 不适用 | 纸书 | 1987 起 | 新时代书单 2D 第 14 项 |
| `#69` | *The Design of Everyday Things* / 《设计心理学》 | 人因与交互设计 | 不适用 | 纸书 | 1988 | 老派 95 本书单 #69 |
| `新时代跨界 #15` | *A Fire Upon the Deep* / 《深渊上的火》 | 科幻心智模型 | 不适用 | 纸书 | 1992 | 新时代书单 2D 第 15 项 |
| `#37` | *The Sciences of the Artificial* / 《人工科学》 | 复杂系统、设计科学 | 不适用 | 纸书 | 1969 / 3版 1996 | 老派 95 本书单 #37 |
| `#70` | *Seeing Like a State* / 《国家的视角》 | 政治社会学、平台治理隐喻 | 不适用 | 纸书 | 1998 | 老派 95 本书单 #70 |
| `W15` | *The Evolution of New Markets*（暂无主流简体译名） | 产业经济学、技术轨迹与主导设计 | 不适用 | 纸书 | 2003 | 个人待读毕业增补 W15 |
| `#87` | *Expert Political Judgment* / 《专家的政治判断》 | 预测校准、思维方法 | 不适用 | 纸书 | 2005 | 老派 95 本书单 #87 |
| `W16` | *The Nature of Order: An Essay on the Art of Building and the Nature of the Universe*（Volumes I–IV） / 《秩序的本质：建造的艺术与宇宙的本质》（中译 2025 起出第 1 卷） | 复杂整体结构（wholeness）与活的生成过程 | 不适用 | 纸书 | 2002–2005 | 个人待读毕业增补 W16 |
| `新时代跨界 #13` | *I Am a Strange Loop* / 《我是个怪圈》 | 心智与自指哲学 | 不适用 | 纸书 | 2007 | 新时代书单 2D 第 13 项 |
| `新时代跨界 #4` | *Complex Adaptive Systems: An Introduction to Computational Models of Social Life* / 《复杂适应系统：社会生活计算模型导论》 | 复杂系统建模 | 不适用 | 纸书 | 2007 | 新时代书单 2D 第 4 项 |
| `#36` | *Thinking in Systems* / 《系统之美》 | 系统论、反馈回路 | 不适用 | 纸书 | 2008 | 老派 95 本书单 #36 |
| `#89` | *The Annotated Turing* / 《图灵的秘密》 | 计算理论科普导读 | 不适用 | 纸书 | 2008 | 老派 95 本书单 #89 |
| `W18` | *Moral Mazes: The World of Corporate Managers* / 《道德迷宫》（已出简体版译作《道德困境》） | 组织社会学、官僚制激励与职场伦理 | 不适用 | 纸书 | 1988 / 20周年版 2009 | 个人增补 W18 |
| `新时代跨界 #1` | *The Black Swan: The Impact of the Highly Improbable* / 《黑天鹅：如何应对不可预知的未来》 | 风险与复杂系统 | 不适用 | 纸书 | 2007 / 2版 2010 | 新时代书单 2D 第 1 项 |
| `#39` | *Thinking, Fast and Slow* / 《思考，快与慢》 | 认知心理、概率判断 | 不适用 | 纸书 | 2011 | 老派 95 本书单 #39 |
| `新时代跨界 #6` | *The Idea Factory: Bell Labs and the Great Age of American Innovation* / 《创意工厂：贝尔实验室与美国创新的伟大时代》 | 科技研发史 | 不适用 | 纸书 | 2012 | 新时代书单 2D 第 6 项 |
| `新时代跨界 #8` | *How Asia Works: Success and Failure in the World's Most Dynamic Region* / 《亚洲大趋势》 | 经济与产业史 | 不适用 | 纸书 | 2013 | 新时代书单 2D 第 8 项 |
| `#88` | *The First Snap-Fit Handbook* / 《第一本卡扣设计手册》（无中译本） | 机械工程类比参考 | 不适用 | 纸书 | 2000 / 2版 2016 | 老派 95 本书单 #88 |
| `新时代跨界 #3` | *Scale: The Universal Laws of Growth, Innovation, Sustainability, and the Pace of Life in Organisms, Cities, Economies, and Companies* / 《规模：复杂世界的简单法则》 | 复杂系统缩放规律 | 不适用 | 纸书 | 2017 | 新时代书单 2D 第 3 项 |
| `新时代跨界 #2` | *Skin in the Game: Hidden Asymmetries in Daily Life* / 《非对称风险：风险共担，应对现实世界中的不确定性》 | 风险与激励机制 | 不适用 | 纸书 | 2018 | 新时代书单 2D 第 2 项 |
| `R1` | 《升维：争夺产品认知高地的战争》 | 产品思维与商业认知 | 不适用 | 纸书 | 2018 | 中文与 Thoughtworks 书目清单 R1 |
| `新时代跨界 #17` | *Stories of Your Life and Others* / *Exhalation* / 《你一生的故事》 / 《呼吸》 | 科幻心智模型 | 不适用 | 纸书 | 2002 / 2019 | 新时代书单 2D 第 17 项 |
| `新时代跨界 #9` | *The Technology Trap: Capital, Labor, and Power in the Age of Automation* / 《技术陷阱：从工业革命到 AI 时代，技术创新下的资本、劳动与权力》 | 技术变革与劳动力史 | 不适用 | 纸书 | 2019 | 新时代书单 2D 第 9 项 |
| `R4` | 《智能时代：大数据与智能革命重新定义未来》 | 大数据与技术通识 | 不适用 | 纸书 | 2016（另有 2020 新版） | 中文与 Thoughtworks 书目清单 R4 |
| `R5` | 《信息传：决定我们未来发展的方法论》 | 信息技术史与通识 | 不适用 | 纸书 | 2020 | 中文与 Thoughtworks 书目清单 R5 |
| `C25` | 《暗时间：思维改变生活》 | 学习与思维方法随笔 | 不适用 | 纸书 | 2011 / 2版 2022 | 中文与 Thoughtworks 书目清单 C25 |
| `新时代跨界 #10` | *Paved Paradise: How Parking Explains the World*（暂无主流简体译名） | 城市与公共系统分析 | 不适用 | 纸书 | 2023 | 新时代书单 2D 第 10 项 |
| `新时代跨界 #7` | *Apple in China: The Capture of the World's Greatest Company*（暂无主流简体译名（台版：《苹果在中国》）） | 科技产业与供应链史 | 不适用 | 纸书 | 2025 | 新时代书单 2D 第 7 项 |

## 原清单链接

- 老派 95 本书单：[AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md)
- 新时代书单：[AI 时代新锐人物全量书单与非书学习载体清单](new-era-builders-reading-and-learning-catalog.md)
- 中文与 Thoughtworks 书目清单：[中文原创技术书与 Thoughtworks 相关书目全量清单](cn-native-and-thoughtworks-book-catalog.md)
- 中文与 Thoughtworks 非书清单：[Thoughtworks 与中文社区的非书学习载体及 AI 时代立场](non-book-materials-and-thoughtworks-ai-era-stances.md)

## See Also

- [读书选材分类方案：浅目录、分面与按需视图](reading-list-classification-scheme.md)
- [AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md)
- [AI 时代新锐人物全量书单与非书学习载体清单](new-era-builders-reading-and-learning-catalog.md)
- [中文原创技术书与 Thoughtworks 相关书目全量清单](cn-native-and-thoughtworks-book-catalog.md)
- [Thoughtworks 与中文社区的非书学习载体及 AI 时代立场](non-book-materials-and-thoughtworks-ai-era-stances.md)
