# AI 时代软件工程基本功书单（全量 95 本重排）

> Sources: The Pragmatic Engineer（19 篇一手访谈，2024–2026）；Matt Pocock（aihero.dev，2026）；Martin Fowler（martinfowler.com，2025–2026）；Neal Ford（O'Reilly Radar / nealford.com，2026）；John Ousterhout & Robert C. Martin（GitHub 书面辩论，2024–2025）；Werner Vogels（2025-02-06）；Bryan Cantrill；8 篇 arXiv 软件工程实证论文（2024–2026）；各出版社书目页核验（2026-12-20）
> Raw: [业界人物一手出处与 95 本书目核验记录](../../raw/software-fundamentals-reading/2026-12-20-industry-figures-and-95-books-catalog.md); [实证论文、作者原辩论与反例摘录](../../raw/software-fundamentals-reading/2026-12-20-empirical-papers-and-debates.md); [架构约束的表达、执行与裁决：一手原文摘录与会话质疑记录](../../raw/software-architecture/2026-12-31-architecture-constraints-execution-boundaries.md)
> Updated: 2026-12-31

## Overview

本文是面向 AI 辅助与代理编程时代的完整软件工程基本功选书池，共收录 **95 本**书籍（含跨 20 余位业界一线人物公开记录汇集的 **91 本**全量重排书单，以及来自本仓库既有 `wiki/` 与本机已装 skill 线索补录的 **4 本**高相关专著）。所有上榜与降权条目全部保留、零删减，每条均附经出版社或书目页核验的作者与出版日期、准确归因及排名理由，便于按当下瓶颈直接挑书精读。重排背后的 8 篇实证论文、核心路线分歧与证据边界见姊妹篇 [基本功重排的实证依据、核心矛盾与边界](evidence-contradictions-and-limits.md)。

## 归因口径与挑书方法

- **区分「本人明确推荐」与「节目参考提及」**：Sam Newman 访谈（2026-10-07）正文明推的仅有 2 本书（*Fundamentals of Software Architecture*、*Balancing Coupling in Software Design*）与 2 篇论文（Parnas 1972、Fairbanks 2010），*GOOS*、*Learning DDD*、*Just Enough Software Architecture* 与 Parnas 论文集仅出现在节目页 `References` 列表中；Claude Code 作者 Boris Cherny 在 2026-03-04 一手访谈中明确推荐的是 *Functional Programming in Scala*。
- **不推工程老书的一线声音**：Casey Muratori（2026-08-26）主张少信老口号、直接读论文与理解硬件性能；Satya Nadella（2026-11-16）主张少听多动手；Mitchell Hashimoto、Armin Ronacher 与 Kelsey Hightower 均在访谈中讨论 AI 工程纪律与验证防线，但未列软件工程老书清单（纯小说与非工程传记未混入下表）。
- **测试排第 3 的实证口径**：`TDFlow`（2026-01）测出的 94.3%（对比自生成测试 69.8%），是向 agent 预先提供 SWE-Bench 原隐藏人工测试后的修复率，说明高质量人工测试能显著拉高修复成功率，本身并未把先写测试与其他编写顺序做对照。
- **出版日期核验口径**：具体到日的条目核自 InformIT、Pearson、O'Reilly、Pragmatic Bookshelf、IT Revolution、ACM DL、Google Books 或作者发布公告；仅标年份或年月的条目为公开书目未统一到单日或印次有别，按实保留。

## 第一梯队：最值得先看（#1 – #10）

优先解决 AI 编码时代最突出的五处短板：模块切碎与上下文跳转、多轮演进结构腐化、可执行验收与安全网、分布式数据状态坑、可执行的架构与耦合边界。

| 排名 | 英文名 | 中文名 | 作者 | 出版日期 | 谁提的 | 理由 |
|---:|---|---|---|---|---|---|
| 1 | *A Philosophy of Software Design* | 《软件设计哲学》 | John K. Ousterhout | 2018-04-06 / 2版 2021-07-26 | Matt Pocock、Gergely Orosz、Steve McConnell、Uncle Bob 辩论后认可 | 把复杂逻辑关在窄接口大模块里，专治 AI 爱把代码切碎成浅层套娃；书里反对先写测试一节存在争议。 |
| 2 | *Refactoring: Improving the Design of Existing Code* | 《重构：改善既有代码的设计》 | Martin Fowler | 1999 / 2版 2018-11-20 | Martin Fowler、Grady Booch、Uncle Bob | `CodeTaste` 测出 AI 按指令重构对齐度达 70%，自主发现重构点低于 8%；`SlopCodeBench` 显示单 checkpoint 结构退化速度达人类 5.0x，靠本书练重构眼力。 |
| 3 | *Test-Driven Development: By Example* | 《测试驱动开发》 | Kent Beck | 2002-11-08 | Kent Beck、Dave Farley、Uncle Bob | `TDFlow` 测出提供现成人工测试时修复率达 94.3%（自生成测试为 69.8%）；重点学如何定清晰行为验收测试，避开绑定内部小函数的脆弱单测。 |
| 4 | *The Pragmatic Programmer* | 《程序员修炼之道》 | David Thomas, Andrew Hunt | 1999 / 20周年版 2019-09-13 | Matt Pocock（列首推）、Uncle Bob | 先打通最小端到端路径（tracer bullets）与「业务知识只留一份」契合 AI 迭代；别把 DRY 误用成代码长得像就强行合并。 |
| 5 | *Designing Data-Intensive Applications* | 《数据密集型应用系统设计》 | Martin Kleppmann（2版合著 Chris Riccomini） | 2017-03 / 2版 2026-03 | Martin Kleppmann、Simon Willison、多份 2026 书单 | AI 写普通业务很快，但在数据库事务、复制容错、缓存与消息流里极易踩坑；2026-03 已出第二版。 |
| 6 | *Working Effectively with Legacy Code* | 《修改代码的艺术》 | Michael C. Feathers | 2004-09-22 | Uncle Bob、Matt Pocock | 工程日常多半是在老仓库改动，教你先给缺测试的老代码围出特征测试与安全网，再交给 AI 动手。 |
| 7 | *Balancing Coupling in Software Design* | 《软件设计中的耦合平衡》（暂无主流简体译名） | Vlad Khononov | 2024-10 | Sam Newman（2026-10 明确推荐） | 把模块耦合强度、距离与改动频率讲透，补上 AI 跨文件修改最容易改坏的理论盲区。 |
| 8 | *Domain-Driven Design* | 《领域驱动设计》 | Eric Evans | 2003-08-20 | Matt Pocock（仅推前三章）、Uncle Bob | 精读前三章与业务边界划分，统一领域词汇防止 AI 乱起别名；后半本重型面向对象套路跳过。 |
| 9 | *Fundamentals of Software Architecture* | 《软件架构：架构模式、特征及实践指南》 | Mark Richards, Neal Ford | 2020 / 2版 2025-03-12 | Sam Newman（2026-10 明确推荐）、Neal Ford、Book Overflow 提及榜首 | 讲清架构权衡与自动化架构适应度检查（fitness functions），适合用来给 AI 设可执行架构红线。 |
| 10 | *Software Engineering at Google* | 《Google 软件工程》 | Titus Winters, Tom Manshreck, Hyrum Wright | 2020-03 | Titus Winters（2026-10）、Addy Osmani | 界定软件工程是「放长时间维度看编程」：强制测试、可读性评审与大规模安全升级，应对 AI 留下的维护债。 |

## 第二梯队：生产可靠、调试与架构护栏（#11 – #26）

聚焦交付流水线、排障纪律、线上容错、大规模迁移与现代架构约束。

| 排名 | 英文名 | 中文名 | 作者 | 出版日期 | 谁提的 | 理由 |
|---:|---|---|---|---|---|---|
| 11 | *Continuous Delivery* | 《持续交付》 | Jez Humble, David Farley | 2010-07-27 | Martin Fowler、Dave Farley | 自动测试门禁、CI 流水线与小步发布，是兜住 AI 高速产出的安全底座。 |
| 12 | *Code Complete* | 《代码大全》 | Steve McConnell | 1993 / 2版 2004-06 | Steve McConnell、Peter Seibel、HN 常青榜 | 编程实践大百科，防御性设计、评审与调试章节均很可靠，按需挑章节查阅。 |
| 13 | *Growing Object-Oriented Software, Guided by Tests* | 《测试驱动的面向对象软件开发》 | Steve Freeman, Nat Pryce | 2009-10-12 | Sam Newman 节目 References 列及、现代测试学习路径 | 从外向内先跑通最小骨架再立验收测试，比孤立单测更适合约束 AI 完成整条功能。 |
| 14 | *Debugging: The 9 Indispensable Rules* | 《调试九法：软硬件错误的排查之道》 | David J. Agans | 2002-09 | Hillel Wayne（2026-07 提及） | 篇幅轻巧，专教先看证据不瞎猜、稳定复现失败、一次只改一处，排查 AI 暗坑极顺手。 |
| 15 | *Release It!* | 《发布！设计与部署稳定的分布式系统》 | Michael T. Nygard | 2007 / 2版 2018-01（目录表另记 2018-01-05） | 多份 2026 生产工程书单 | 拿真实线上事故讲超时、熔断与故障隔离，补上 AI 生成代码常漏的生产防护。 |
| 16 | *Observability Engineering* | 《可观测性工程》 | Charity Majors, Liz Fong-Jones, George Miranda | 2022 / 2版 2026-06 | Charity Majors、Gergely Orosz（2026-08 推二版） | 人不再逐行审完 AI 写的代码时，线上可观测性是兜底验真的最后防线。 |
| 17 | *Refactoring at Scale* | 《大规模重构》 | Maude Lemaire | 2021 | Maude Lemaire（2026-11，Slack/GitHub/Cursor 首席工程师） | 讲大仓库不停服分步迁移与度量，补上《重构》缺少的大规模工程操作视角。 |
| 18 | *Tidy First?* | 《先整理？》（台版：《先整理一下？》） | Kent Beck | 2023-10-17（电子）/ 2023-11-03（纸书） | Kent Beck、Uncle Bob、Gergely Orosz（2026-07 最爱） | 把「整理结构」与「改功能」分成两笔提交，克制 AI 改需求时顺手乱动半个文件的习性。 |
| 19 | *The Mythical Man-Month* | 《人月神话》 | Frederick P. Brooks, Jr. | 1975 / 20周年版 1995-08-02 | Martin Fowler（2026-05 重读）、Grady Booch、Matt Pocock、Titus Winters、Will Larson | 多 AI 并行写代码最易拼出缝合产物，书中的「概念完整性」反而更稀缺；旧项目管理细节可跳过。 |
| 20 | *Building Resilient Distributed Systems* | 《构建弹性分布式系统》 | Sam Newman | 2026-10-07 | Sam Newman（2026-10 新书） | 把分布式难题凝练为延迟、失联、资源耗尽三条现实约束与幂等回弹设计，面向现代云与 AI 系统。 |
| 21 | *Modern Software Engineering* | 《现代软件工程》 | David Farley | 2021-12 | Dave Farley | 现代总纲，把小步实验、低耦合与快速反馈串成一体，没空啃多本老书时优先看这本。 |
| 22 | *Architecture as Code: Specifying Architecture for Humans and Agents* | 《架构即代码》（暂无主流简体译名） | Neal Ford, Mark Richards, Jonathan Johnson | Early Release（计划 2027-03，未正式出版） | Neal Ford（2026-04） | 用代码化架构描述与确定性结构反馈约束人与代理；需区分确定性检查器执行与 LLM 解释的边界。 |
| 23 | *Site Reliability Engineering* | 《SRE：Google 运维解密》 | Betsy Beyer, Chris Jones, Jennifer Petoff, Niall Richard Murphy | 2016 | Titus Winters、Will Larson | 错误预算、无指责复盘与自动化运维，帮助团队接住 AI 提速后随之增加的线上风险。 |
| 24 | *Learning Domain-Driven Design* | 《领域驱动设计入门与实践》 | Vlad Khononov | 2021-10-08 | Sam Newman 节目 References 列及 | 比 Eric Evans 原版蓝书轻快得多、少了老面向对象包袱，想快速上手业务建模更省力。 |
| 25 | *Just Enough Software Architecture* | 《恰如其分的软件架构》 | George Fairbanks | 2010 | Sam Newman 节目 References 列及（正文明推作者 2010 论文） | 按风险投入架构设计、让代码结构直接显露架构意图，既防过度设计也便于 AI 读懂分层。 |
| 26 | *Data and Reality* | 《数据与现实》（暂无主流简体新版） | William Kent | 1978 | Hillel Wayne（2026-07 提及） | 1978 年数据建模经典，提醒不要把混乱的现实业务强行塞进脆弱的数据表结构。 |

## 第三梯队：计算机底层、类型思维与系统论（#27 – #46）

强化底层性能判断、类型与形式化规约、系统安全与复杂系统直觉。

| 排名 | 英文名 | 中文名 | 作者 | 出版日期 | 谁提的 | 理由 |
|---:|---|---|---|---|---|---|
| 27 | *Functional Programming in Scala* | 《Scala 函数式编程》 | Paul Chiusano, Rúnar Bjarnason（2版合著 Michael Pilquist） | 2014 / 2版 2023 | Boris Cherny（Claude Code 作者，2026-03 一手确认） | 训练按类型签名与纯函数组合思考；配合 AI 时仍须加 lint 禁 `any`，防其绕过类型检查。 |
| 28 | *Computer Systems: A Programmer's Perspective* (CS:APP) | 《深入理解计算机系统》 | Randal E. Bryant, David R. O'Hallaron | 2003 / 3版 2015 | 多份 2026 系统与 AI 基础书单、OSSU | 打通内存、CPU 缓存、链接与并发，一眼看穿 AI 生成的低效代码与底层隐患。 |
| 29 | *Operating Systems: Three Easy Pieces* (OSTEP) | 《操作系统导论》 | Remzi H. Arpaci-Dusseau, Andrea C. Arpaci-Dusseau | 2018 | 多份 2026 系统清单 | 免费易读的操作系统教材，把虚拟化、并发锁与存储讲透，理解容器与沙盒很有帮助。 |
| 30 | *Database Internals* | 《数据库内部原理》 | Alex Petrov | 2019 | Vikas Mishra 等 2026 基础设施书单 | 专讲 B-Tree、LSM-Tree、WAL 与共识实现，读完 DDIA 后继续钻研存储底层的首选。 |
| 31 | *The Practice of Programming* | 《程序设计实践》 | Brian W. Kernighan, Rob Pike | 1999-02-04 | 多份 2026 经典书单 | 篇幅紧凑的编程手艺读本（接口、调试、测试、性能），几乎没有水分。 |
| 32 | *Crafting Interpreters* | 《打造解释器》 | Robert Nystrom | 2021 | HN 高票、2026 CS 基础书单 | 从零手写两个解释器，很管用的中大型系统结构与抽象训练。 |
| 33 | *Algorithms + Data Structures = Programs* | 《算法+数据结构=程序》 | Niklaus Wirth | 1976-02 | Anders Hejlsberg（TypeScript 之父，2026-05 明确推荐） | 讲透数据结构如何决定程序形态的老经典；示例用 Pascal，重点吸收思维方式。 |
| 34 | *Logic for Programmers* | 《程序员的逻辑》（暂无主流简体译名） | Hillel Wayne | 2026-07-23（纸书）/ 2026-07-29（发售） | Hillel Wayne（2026-07 访谈） | 面向工程人员讲逻辑、TLA+ 与属性测试，做高可靠状态机与并发控制很有价值。 |
| 35 | *Engineering a Safer World* | 《构建更安全的世界》（暂无主流简体新版） | Nancy G. Leveson | 2011 | Hillel Wayne（2026-07 提及） | MIT 系统安全工程名著，把安全当作控制回路来设计，对约束高权限 AI agent 很有启发。 |
| 36 | *Thinking in Systems* | 《系统之美》 | Donella H. Meadows | 2008 | Will Larson（2026-10 提及） | 讲存量、流量、反馈回路与延迟，帮助看清为什么局部提速反而拖垮全局。 |
| 37 | *The Sciences of the Artificial* | 《人工科学》 | Herbert A. Simon | 1969 / 3版 1996 | Grady Booch（2026-02 推荐） | 讲复杂系统分层与满意解，抬高架构与智能体设计的顶层视角。 |
| 38 | *Systemantics*（后改名 *The Systems Bible*） | 《系统论》（无主流简体新版） | John Gall | 1975（私印）/ 1977（Quadrangle 正式发行） | Grady Booch（2026-02 推荐） | 总结复杂系统如何意外失效（复杂有效系统必由简单有效系统演进），防止盲目堆叠多代理。 |
| 39 | *Thinking, Fast and Slow* | 《思考，快与慢》 | Daniel Kahneman | 2011 | Martin Fowler（2025-11 明确推荐） | 非编程书，Fowler 借它帮工程师适应 LLM 带有概率与非确定性的输出特性。 |
| 40 | *AI Engineering* | 《AI 工程：大模型应用开发实战》 | Chip Huyen | 2024-12-04（电子）/ 2025-01-07（纸书） | Addy Osmani、Gergely Orosz（2025–2026 力推） | 当下最成体系的 AI 应用与评测工程教材，侧重构建 AI 产品本身。 |
| 41 | *Software Fundamentals: Collected Papers by David L. Parnas* | 《软件基础：David Parnas 论文集》（无主流简体全译本） | David L. Parnas（编 Daniel M. Hoffman, David M. Weiss） | 2001-04-09 | Sam Newman 节目 References 列及（正文明推 1972 单篇论文） | 信息隐藏与模块划分的理论源头，学术味较浓，先直接读 1972 年那篇短论文即可。 |
| 42 | *Accelerate* | 《加速：精益软件和 DevOps 的科学》 | Nicole Forsgren, Jez Humble, Gene Kim | 2018 | Nicole Forsgren、多份 2026 书单 | 用 DORA 四项指标度量交付速度与故障率，检验 AI 投入是否带来真实提效。 |
| 43 | *Patterns of Distributed Systems* | 《分布式系统模式》 | Unmesh Joshi | 2023-09-25 | Martin Fowler | WAL、租约、心跳、仲裁等分布式实现套路手册，写中间件与存储系统时顺手。 |
| 44 | *Computer Architecture: A Quantitative Approach* | 《计算机体系结构：量化研究方法》 | John L. Hennessy, David A. Patterson | 1989 / 6版 2017 | John Carmack | 体系结构经典教材，做底层性能优化、编译器或推理加速必看，普通业务门槛较高。 |
| 45 | *Programming Pearls* | 《编程珠玑》 | Jon Bentley | 1986 / 2版 1999 | 多份 2026 经典书单 | 训练写代码前先重新界定问题与做量级估算的经典薄书。 |
| 46 | *Structure and Interpretation of Computer Programs* (SICP) | 《计算机程序的构造和解释》 | Harold Abelson, Gerald Jay Sussman, Julie Sussman | 1985 / 2版 1996 | Uncle Bob、John Carmack、Patrick Collison、Paul Graham | 训练抽象思维的 CS 经典，通读耗时大，离日常带 AI 写业务工程稍远。 |

## 第四梯队：专项架构、职级管理、AI 原理与有争议经典（#47 – #72）

按角色与需求选读；其中 #65–#67 存在经实证或辩论暴露的适用边界，应带批判眼光翻阅。

| 排名 | 英文名 | 中文名 | 作者 | 出版日期 | 谁提的 | 理由 |
|---:|---|---|---|---|---|---|
| 47 | *Building Microservices* | 《微服务设计》 | Sam Newman | 2015 / 2版 2021 | Sam Newman（2026-10） | 服务边界与演进权衡；作者本人现也称微服务是「最后手段」，切忌一上来盲目切分服务。 |
| 48 | *The Design of Design* | 《设计原本》 | Frederick P. Brooks, Jr. | 2010 | Matt Pocock | 《人月神话》姊妹篇，延续设计权衡主题，与前者有内容重叠。 |
| 49 | *Practical Object-Oriented Design* (POODR) | 《面向对象设计实践指南》 | Sandi Metz | 2012 / 2版 2018 | DevBooks 等经典书单 | 阐述「宁可重复也别用错抽象」的面向对象重构经典，Ruby 语境但原则通用。 |
| 50 | *The Staff Engineer's Path* | 《Staff 工程师之路》 | Tanya Reilly | 2022 | Gergely Orosz 明确推荐 | 高级个人贡献者看全局、定技术路线与跨团队推进的实战书，不讲编码细节。 |
| 51 | *Staff Engineer: Leadership Beyond the Management Track* | 《高级工程师：管理路线以外的技术领导力》 | Will Larson | 2021-01-31 | Gergely Orosz、Will Larson | 归类四种 Staff 工程师角色并附 14 份一线访谈，侧重职级与影响力建设。 |
| 52 | *The Software Architect Elevator* | 《架构师电梯》 | Gregor Hohpe | 2020 | EA Field Notes 2026、Awesome CTO | 教架构师在底层技术细节与商业决策之间沟通，侧重企业架构治理。 |
| 53 | *Team Topologies* | 《团队拓扑》 | Matthew Skelton, Manuel Pais | 2019 | Judgment at Scale 2026 | 按认知负荷划定团队与系统边界，小团队配多 agent 协作时仍有参考价值。 |
| 54 | *xUnit Test Patterns* | 《xUnit 测试模式》 | Gerard Meszaros | 2007 | Martin Fowler | 测试大词典，拿来查 Stub / Mock / Fake 与防脆测试手法，不宜通读。 |
| 55 | *Extreme Programming Explained* | 《解析极限编程》 | Kent Beck（2版合著 Cynthia Andres） | 1999 / 2版 2004 | Kent Beck、Uncle Bob | 敏捷源头书，核心实践已被第 2、3、11 名吸收，部分团队仪式在人机时代已变形。 |
| 56 | *Build a Large Language Model (From Scratch)* | 《从零构建大语言模型》 | Sebastian Raschka | 2024-09-30 | Lex Fridman #490（2026-01） | 用 PyTorch 手写一个 GPT，帮助工程师看懂大模型内部运作，属 AI 原理动手书。 |
| 57 | *Deep Learning* | 《深度学习》（花书） | Ian Goodfellow, Yoshua Bengio, Aaron Courville | 2016 | Andrej Karpathy、Sebastian Raschka | 深度学习数学理论教材，想补机器学习底层再读，离软件工程实战较远。 |
| 58 | *Programming TypeScript* | 《TypeScript 编程》 | Boris Cherny | 2019-05-23 | Boris Cherny（2026-03 提及） | 把 TypeScript 类型系统讲透，局限在 TS 生态内。 |
| 59 | *The Missing README* | 《程序员的 README》 | Chris Riccomini, Dmitriy Ryaboy | 2021-08 | Martin Kleppmann 节目提及 | 给入行 0–3 年新人补学校不教的职场工程常识，资深开发者可略过。 |
| 60 | *The Software Engineer's Guidebook* | 《软件工程师指南》 | Gergely Orosz | 2023-11-07 | Addy Osmani、Gergely Orosz | 职场成长、评审与协作通识手册，不属于代码设计基本功专著。 |
| 61 | *An Elegant Puzzle* | 《优雅的谜题 / 一道优雅的难题》 | Will Larson | 2019-05-20 | Gergely Orosz、Will Larson | 把研发管理当系统来调参，面向工程管理者。 |
| 62 | *Crafting Engineering Strategy* | 《打造工程策略 / 工程战略的制定》 | Will Larson | 2025-10 | Will Larson（2026-10 访谈） | 教如何在商业约束下写可执行的技术战略，面向 Staff+ 与 CTO。 |
| 63 | *The Manager's Path* | 《技术管理之巅 / 管理者之路》 | Camille Fournier | 2017 | Maude Lemaire 节目提及 | 从带新人到 CTO 的管理路线图，非编码技术书。 |
| 64 | *The Phoenix Project* | 《凤凰项目》 | Gene Kim, Kevin Behr, George Spafford | 2013 | Will Larson 节目提及 | 小说体讲 DevOps 与交付瓶颈，入门好读但深度不及《加速》与《持续交付》。 |
| 65 | *Clean Architecture* | 《架构整洁之道》 | Robert C. Martin | 2017-09-12 | Uncle Bob | 依赖方向规则配合静态脚本管 AI 有用，但照书生搬四五层同心圆目录只会拉高文件跳转成本。 |
| 66 | *Clean Code* | 《代码整洁之道》 | Robert C. Martin | 2008-07 / 2版 2025-10-08 | Uncle Bob；遭 Ousterhout 与 Casey Muratori 批评 | 命名规范有参考价值（二版已收入与 Ousterhout 的辩论），但「2–4 行极短函数、少写注释」对 AI 副作用明显。 |
| 67 | *Design Patterns: Elements of Reusable Object-Oriented Software* | 《设计模式》 | Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides | 1994-10-31 | Uncle Bob | 论文测出模型分类最高仅 38.81%、爱滥用 Singleton 与 Factory，点名模式甚至令 GPT-4o 相似度从 53.71% 降至 32.93%；现代语言多已内置，当词典查。 |
| 68 | *The Society of Mind* | 《心智社会》 | Marvin Minsky | 1986 | Grady Booch（2026-02 推荐） | 认知科学与多代理思想先驱，启发视角用，不教具体工程做法。 |
| 69 | *The Design of Everyday Things* | 《设计心理学》 | Don Norman | 1988 | Hillel Wayne 节目提及 | 人因与交互经典，对 API 易用性有启发，非软件工程基础书。 |
| 70 | *Seeing Like a State* | 《国家的视角》 | James C. Scott | 1998 | Will Larson 节目提及 | 政治社会学名著，警惕自上而下一刀切抹杀一线真实上下文，做平台治理很有共鸣。 |
| 71 | *The Psychology of Software Teams* | 《软件团队的心理学》（暂译） | Cat Hicks | 2026-07-14 | Titus Winters（2026-10 提及） | 关注团队心理安全感与研发效能，属组织心理学范畴。 |
| 72 | *Frictionless* | 《无摩擦开发体验》（暂译） | Nicole Forsgren, Abi Noda | 2025-11-12 | Gergely Orosz | 讲 AI 时代降低工具摩擦与提升开发者体验，侧重研发效能管理。 |

## 第五梯队：时效型新书、历史老教材、百科大部头与延伸读物（#73 – #91）

完整保留不删减，标明排后原因以便按需避坑或仅作延伸阅读。

| 排名 | 英文名 | 中文名 | 作者 | 出版日期 | 谁提的 | 排后理由 |
|---:|---|---|---|---|---|---|
| 73 | *Beyond Vibe Coding* | 《超越氛围编程》（暂无主流简体译名） | Addy Osmani | 2025-08-18（电子）/ 2025-09-23（纸书） | Addy Osmani | 针对当下 AI 工具的避坑指南，工具迭代快、内容折旧快，不算长期打底书。 |
| 74 | *Structured Design* | 《结构化设计》 | Edward Yourdon, Larry L. Constantine | 1975 / 1978-06 | Steve McConnell 节目提及 | 内聚与耦合概念的历史源头，思想已被《软件设计哲学》与《耦合平衡》用现代语境讲完。 |
| 75 | *Paradigms of Artificial Intelligence Programming* (PAIP) | 《人工智能编程范式》 | Peter Norvig | 1991 | Patrick Collison、Paul Graham | 用 Common Lisp 写经典符号 AI 的名著，门槛极高，离现代软件工程与 LLM 均较远。 |
| 76 | *Introduction to Algorithms* (CLRS) | 《算法导论》 | Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein | 1990 / 4版 2022 | Ryan Peterman | 算法百科全书，适合补基础或查证明，不直接解决 AI 仓库维护痛点。 |
| 77 | *Rapid Development* | 《快速软件开发》 | Steve McConnell | 1996 | Steve McConnell 节目提及 | 1990 年代项目排期与风险管理书，年代背景已远。 |
| 78 | *Patterns of Enterprise Application Architecture* | 《企业应用架构模式》 | Martin Fowler | 2002 | Martin Fowler | 2002 年经典目录，ORM、MVC 等模式早已融进现代框架常识。 |
| 79 | *Analysis Patterns* | 《分析模式》 | Martin Fowler | 1996 | Uncle Bob | 1996 年对象建模案例集，历史参考意义大于当下干活价值。 |
| 80 | *Structured Analysis and System Specification* | 《结构化分析与系统规格说明》 | Tom DeMarco | 1978 | Uncle Bob | 1978 年数据流分析老书，核心边界思想已被现代架构书吸收。 |
| 81 | *Structured Programming* | 《结构化编程》 | Ole-Johan Dahl, Edsger W. Dijkstra, C. A. R. Hoare | 1972 | Uncle Bob | 1972 年历史奠基文集，结构化控制流已是现代程序员日常常识。 |
| 82 | *The Art of Computer Programming, Vol. 1* | 《计算机程序设计艺术 第 1 卷》 | Donald E. Knuth | 1968 / 3版 1997 | Uncle Bob | 汇编加高深数学的算法大百科，适合当词典查，不作日常工程打底书。 |
| 83 | *Object-Oriented Software Construction* | 《面向对象软件构造》 | Bertrand Meyer | 1988 / 2版 1997 | Uncle Bob | Eiffel 语言巨著，前置与后置条件思想看短文或借强类型系统学更省事。 |
| 84 | *Object-Oriented Software Engineering* | 《面向对象软件工程》 | Ivar Jacobson, Magnus Christerson, Patrik Jonsson, Gunnar Övergaard | 1992 | Uncle Bob | 1992 年用例驱动老教材，已被现代迭代实践取代。 |
| 85 | *99 Bottles of OOP* | 《99 瓶面向对象编程》（暂无主流简体译名） | Sandi Metz, Katrina Owen, TJ Stankus | 2016 / 2版 2021 | Book Overflow 播客（明确提到读一半弃坑） | 围着一个小例子切分步骤过慢，不如直接读《重构》或 POODR。 |
| 86 | *The Soul of a New Machine* | 《新机器的灵魂》 | Tracy Kidder | 1981 | Bryan Cantrill（称它为计算界的奥德赛） | 普利策奖工程纪实文学，可读性高且提气，但不教具体工程方法。 |
| 87 | *Expert Political Judgment* | 《专家的政治判断》 | Philip E. Tetlock | 2005 | Werner Vogels（2025-02 书单） | 讲单一视角专家为何常预测失准、需要多视角校准，属思维拓展读物。 |
| 88 | *The First Snap-Fit Handbook* | 《第一本卡扣设计手册》（无中译本） | Paul R. Bonenberger | 2000 / 2版 2016 | Hillel Wayne（2026-07 提及） | 塑料卡扣机械工程手册，Hillel 借它对比软件业缺少工程基础手册，非软件书。 |
| 89 | *The Annotated Turing* | 《图灵的秘密》 | Charles Petzold | 2008-05-19 | Uncle Bob | 图灵 1936 年论文科普导读，精彩但与日常工程编码无直接关联。 |
| 90 | *Vibe Coding* | 《氛围编程》（暂无主流简体译名） | Gene Kim, Steve Yegge | 2025-02-19（早期）/ 2025-10 | 2025 公开书单 | 2025 热点书，多篇书评认为主体是老敏捷与工程常识换皮，且工具迭代快。 |
| 91 | *Learn to Program* | 《学会编程》 | Chris Pine | 2005 / 3版 2021 | DHH | 面向零基础新手的 Ruby 入门书，不适合已有经验的工程师补基本功。 |

## 本仓既有线索补录（+4 本，全单共 95 本）

以下 4 本书未出现在原 91 本跨访谈检索中，来自本仓库既有 `wiki/` 文章与本机已装 skill 的交叉盘点；保持原 #1–#91 编号不变，单列补录区以便统一挑书：

| 补录编号 | 建议档位 | 英文名 | 中文名 | 作者 | 出版日期 | 本仓来源与补录理由 |
|---:|---|---|---|---|---|---|
| B1 | 第二梯队 | *Building Evolutionary Architectures* | 《演进式架构》 | Neal Ford, Rebecca Parsons, Patrick Kua, Pramod Sadalage | 2017 / 2版 2022-11（纸书 2022-12-06） | 本机已装 `skill://evolutionary-architecture` 基于本书第 2 版；系统讲自动化架构适应度函数（fitness functions），把 #9 *Fundamentals* 的原则变成 agent 时代可自动运行的架构检查。 |
| B2 | 第二/三梯队 | *Your Code as a Crime Scene* | 《代码之殇》 | Adam Tornhill | 2015 / 2版 2024-02-01（纸书公告 2024-02-02） | 本仓 `wiki/software-factory/software-factory-slop-and-verification-limits.md` 引用了 Adam Tornhill / CodeScene 的代码健康度门槛研究（原文未写书名）；用 git 变更热点结合复杂度定位腐化代码，直击 AI 产码后的历史债治理。 |
| B3 | 第三梯队 | *An Introduction to Cybernetics* | 《控制论导论》 | W. Ross Ashby | 1956 | 本仓 `wiki/harness-engineering/evaluating-agent-systems-with-cybernetics.md` 直接引用本书与必需变异度定律（Law of Requisite Variety），阐明规约复杂度的理论下界与 rigor 向 spec、测试、类型的迁移。 |
| B4 | 第四梯队 | *Head First Software Architecture* | 《深入浅出软件架构》 | Raju Gandhi, Mark Richards, Neal Ford | 2024-03-28 | 本仓 `wiki/software-architecture/system-design-vs-software-architecture.md` 直接引用本书；与 #9 同源的视觉化轻量入门版，若直接读 #9 可不必重复买两本。 |

## See Also

- [软件工程基本功选材全量分类索引](classified-master-reading-index.md) — 跨全部批次书单与非书载体的统一主题、技术层次与年份总索引
- [基本功重排的实证依据、核心矛盾与边界](evidence-contradictions-and-limits.md) — 8 篇实证论文数据、Ousterhout vs. Uncle Bob 辩论、三组核心分歧与 15 轮本机小样本复盘
- [中文原创技术书与 Thoughtworks 相关书目全量清单](cn-native-and-thoughtworks-book-catalog.md) — 新增 55 项（中文原创 33、Thoughtworks 中国社区 7、读书雷达点名 11、Thoughtworks 全球 4），含作者、出版社与出版日期，以及与本书单重合 15 项的中文版信息；#22《Architecture as Code》的出版状态更正见该文第五节
- [读书选材分类方案：浅目录、分面与按需视图](reading-list-classification-scheme.md) — 四象限、雷达与分面的对照
- [System Design 与 Software Architecture 的界线及代表流派](../software-architecture/system-design-vs-software-architecture.md) — 架构边界及本仓既有对 APOSD、DDIA、Fundamentals 2e、Team Topologies、The Architect Elevator、Clean Architecture 的引用
- [交付提速的组织上限：认知债、3X 错配与文化天花板](../software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md) — Fowler & Beck 认知债与 3X 模型、DX 企业遥测与组织文化天花板
- [架构约束的表达、执行与裁决：LLM、确定性程序与人的分工](../software-architecture/architecture-constraints-and-execution-boundaries.md) — `#22` 相关的自然语言、DSL、可执行规则与人工裁决分工边界
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](../software-factory/software-factory-slop-and-verification-limits.md) — SlopCodeBench、CodeScene 健康度门槛与大厂工程防线
- [用控制论评估 Agent 系统](../harness-engineering/evaluating-agent-systems-with-cybernetics.md) — Ashby 必需变异度定律与规约下界
- [中文社区转述的 poteto 提示词与 pstack 技能映射](../ai-coding-agents/poteto-prompt-plays-and-pstack-mapping.md) — 本仓另一处提及的非工程畅销书 *10x Is Easier Than 2x*（未并入主书单）
- [AI 时代新锐人物全量书单与非书学习载体清单](new-era-builders-reading-and-learning-catalog.md) — 新时代一线代表人物的全量书目差集、跨界读物与四类非书学习载体对照
- [AI 时代新锐人物的基本功立场：63 位样本双轴对照、反方实证与归因纠正](new-era-builders-fundamentals-stances-and-counterevidence.md) — 新时代代表人物的双轴 MECE 立场定位、无人审码与 vibe coding 复盘及数据源纠正
- [AI 辅助读书：重度读者做法与认知实证边界](ai-assisted-book-reading-practices-and-evidence.md) — 消化本书单时避免摘要替读与讨好陷阱的做法与四项实证
- [read-book 技能的设计依据与验证边界](read-book-skill-design-rationale.md) — 本仓库 `.agents/skills/read-book/` 的设计决策、规则映射与验证边界
