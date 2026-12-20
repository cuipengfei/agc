# AI 时代软件工程基本功书单：业界人物一手出处与 95 本书目核验记录

> Source: 公开访谈、博客、官网与出版社书目页汇总（The Pragmatic Engineer 19 篇、aihero.dev、martinfowler.com、nealford.com、cleancoder.com、allthingsdistributed.com、Oxide & Friends、fromthegreats.com、InformIT / Pearson / O'Reilly / PragProg / IT Revolution / ACM DL / Google Books）
> Collected: 2026-12-20
> Published: 2024–2026（跨多篇原始公开来源）

## 一、业界代表人物公开出处与归因边界

- **Matt Pocock**：AI Engineer 演讲与 *The Pragmatic Engineer*（2026-09-17）、第一方博客 `https://www.aihero.dev/skills-writing-for-agents`、`https://www.aihero.dev/ways-ai-coding-has-rewired-my-brain`、`https://www.aihero.dev/tracer-bullets`；推崇 *The Pragmatic Programmer*（列首推，tracer bullets）、*A Philosophy of Software Design*（deep modules）、*Domain-Driven Design*（仅推前三章与领域词汇）、*Working Effectively with Legacy Code*、*The Mythical Man-Month*、*The Design of Design*。商业背景：`https://www.aihero.dev/cohorts/software-factories-for-real-engineers-xdy1m` 售卖付费训练营，公开文章与课程定位存在商业协同。YouTube 原始视频字幕（`t34UuBxB2YQ` 等）受反机器人校验未拉取，以第一方文字稿与访谈为准。
- **Martin Fowler**：`https://martinfowler.com`（2025-08、2026-02-13、2026-05-05 重读 *The Mythical Man-Month*）、*The Pragmatic Engineer*（2025-11）；提及或推荐 *Refactoring*、*Continuous Delivery*、*The Mythical Man-Month*、*Thinking, Fast and Slow*（2025-11 明确推荐以理解 LLM 概率特性）、*Patterns of Distributed Systems*、*xUnit Test Patterns*、*Patterns of Enterprise Application Architecture*。
- **Neal Ford**：O'Reilly Radar（2026-04）、`https://nealford.com/training/`、`https://nealford.com/books/bea2e.html`；代表与推荐 *Fundamentals of Software Architecture*（2nd ed., 2025-03-12）、*Architecture as Code*（2026 文章与培训主题，成书日未定）、*Building Evolutionary Architectures*（2nd ed., 2022-11，本仓对应 `skill://evolutionary-architecture`）、*Head First Software Architecture*（2024-03-28，见本仓 `wiki/software-architecture/system-design-vs-software-architecture.md`）。
- **Robert C. Martin（Uncle Bob）**：`https://cleancoder.com/books`、与 John Ousterhout 书面辩论 `https://github.com/johnousterhout/aposd-vs-clean-code/blob/main/README.md`（2024-09 至 2025-02）；辩论后认可 *A Philosophy of Software Design* 对 AI 时代有益并将辩论全文收入 *Clean Code* 第 2 版（2025-10-08）；长期推荐 *Clean Code*、*Clean Architecture*、*Refactoring*、*Test-Driven Development: By Example*、*The Pragmatic Programmer*、*Working Effectively with Legacy Code*、*Domain-Driven Design*、*Tidy First?*、*Extreme Programming Explained*、*Design Patterns*、*SICP*、*Analysis Patterns*、*Structured Analysis and System Specification*、*Structured Programming*、*The Art of Computer Programming, Vol. 1*、*Object-Oriented Software Construction*、*Object-Oriented Software Engineering*、*The Annotated Turing*。YouTube 直播 `zcLPGC-tvgk` 未拉取原始字幕。
- **John K. Ousterhout**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/the-philosophy-of-software-design`，2025-04-09）及与 Uncle Bob 书面辩论；主张 deep modules、信息隐藏与先设计后编码，反对机械追求极短函数与盲目先写测试。
- **Sam Newman**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/building-resilient-systems-with-sam`，2026-10-07）。**严格归因边界**：访谈正文明确推荐的仅有 2 本书（*Fundamentals of Software Architecture*、*Balancing Coupling in Software Design*）与 2 篇论文（David Parnas 1972 模块划分论文、George Fairbanks 2010 论文），另携新书 *Building Resilient Distributed Systems*（2026-10-07）并称微服务应为「最后手段」（*Building Microservices*）；*Growing Object-Oriented Software, Guided by Tests*、*Learning Domain-Driven Design*、*Just Enough Software Architecture* 与 *Software Fundamentals: Collected Papers by David L. Parnas* 仅出现在节目页 `References` 区块，不属于本人点名推荐。
- **Martin Kleppmann**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/designing-data-intensive-applications`，2026-04-22）；与 Chris Riccomini 合著 *Designing Data-Intensive Applications* 第 2 版（2026-03），节目中亦提及 *The Missing README*。
- **Simon Willison**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/ai-tools-for-software-engineers-simon-willison`，2024-09-25）及 2026 公开分享；指向 *Designing Data-Intensive Applications* 与红绿测试纪律。
- **Kent Beck**：公开写作与峰会演讲；代表作 *Test-Driven Development: By Example*、*Tidy First?*、*Extreme Programming Explained*。
- **Dave Farley**：Aviator 访谈（2026-02-12）；强调 *Continuous Delivery*、*Test-Driven Development: By Example*、*Modern Software Engineering*。
- **Steve McConnell**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/code-complete-with-steve-mcconnell`，2025-09-10）；代表作 *Code Complete*、*Rapid Development*，节目认可 *A Philosophy of Software Design* 并提及 *Structured Design*。
- **Titus Winters**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/software-engineering-at-google-and`，2026-10-29）；代表作 *Software Engineering at Google*，提及 *Site Reliability Engineering*、*The Mythical Man-Month*、*The Psychology of Software Teams*。
- **Charity Majors**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/stop-being-skeptical-about-ai-for`，2026-08-12）；与 Gergely Orosz 共同看重 *Observability Engineering* 第 2 版（2026-06）。
- **Maude Lemaire**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/scaling-slack-and-github-with-maude`，2026-11-05）；代表作 *Refactoring at Scale*，节目提及 *The Manager's Path*。
- **Anders Hejlsberg**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/typescript-c-and-turbo-pascal-with`，2026-05-13）；明确推荐 Niklaus Wirth 的 *Algorithms + Data Structures = Programs*（1976-02）。
- **Hillel Wayne**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/formal-methods-with-hillel-wayne`，2026-07-29）；代表作 *Logic for Programmers*（2026-07-23 纸书 / 2026-07-29 发售），访谈提及 *Debugging: The 9 Indispensable Rules*、*Data and Reality*、*Engineering a Safer World*、*The Design of Everyday Things*、*The First Snap-Fit Handbook*。
- **Boris Cherny**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny`，2026-03-04）；一手访谈确认推荐 *Functional Programming in Scala*，同时提及自著 *Programming TypeScript*。
- **Grady Booch**：*The Pragmatic Engineer*（2026-02-04）与 Oxide & Friends（2026-02-07）；推荐 *Refactoring*、*The Mythical Man-Month*、*The Sciences of the Artificial*、*Systemantics*、*The Society of Mind*。
- **Will Larson**：*The Pragmatic Engineer*（`https://newsletter.pragmaticengineer.com/p/the-revised-rules-of-engineering`，2026-10-21）；代表作 *Staff Engineer*、*An Elegant Puzzle*、*Crafting Engineering Strategy*（2025-10），访谈提及 *Thinking in Systems*、*The Mythical Man-Month*、*Site Reliability Engineering*、*The Phoenix Project*、*Seeing Like a State*。
- **Gergely Orosz**：*The Pragmatic Engineer AMA*（`https://newsletter.pragmaticengineer.com/p/the-pragmatic-engineer-ama`，2026-07-08）及多期访谈；自著 *The Software Engineer's Guidebook*，推荐 *A Philosophy of Software Design*、*Tidy First?*（2026-07 称最爱）、*Observability Engineering* 第 2 版、*AI Engineering*、*The Staff Engineer's Path*、*Staff Engineer*、*An Elegant Puzzle*、*Frictionless*。
- **Addy Osmani**：公开写作与 *Beyond Vibe Coding*（2025-08-18 电子 / 2025-09-23 纸书）；推荐 *Software Engineering at Google*、*AI Engineering*、*The Software Engineer's Guidebook*。
- **DHH**：公开推文提及入门书 *Learn to Program*。
- **Werner Vogels**：`https://www.allthingsdistributed.com/2025/02/thinking-like-a-fox-a-reading-list-for-the-future.html`（2025-02-06）；推荐 *Expert Political Judgment*（其余科幻/非工程读物未纳入技术书单）。
- **Bryan Cantrill**：`https://fromthegreats.com/people/bryan-cantrill` 与 Oxide & Friends；推崇 *The Soul of a New Machine*（喻为计算界的《奥德赛》）。
- **明确不推工程老书或未推荐技术书的一线代表**：Casey Muratori（`https://newsletter.pragmaticengineer.com/p/why-performant-code-matters-but-gets`，2026-08-26，主张少信老口号、直接读论文与理解硬件性能）；Satya Nadella（`https://newsletter.pragmaticengineer.com/p/software-engineering-after-code-becomes`，2026-11-16，主张多动手验证）；Mitchell Hashimoto（`https://newsletter.pragmaticengineer.com/p/mitchell-hashimoto`，2026-02-25，谈 AI 工程纪律但只推小说未推技术老书）；Armin Ronacher（`https://newsletter.pragmaticengineer.com/p/python-go-rust-typescript-and-ai`，2025-10-08，谈语言与 AI 协作未推老书）；Kelsey Hightower（`https://newsletter.pragmaticengineer.com/p/kubernetes-and-retiring-at-the-top`，2026-06-03，谈基础原理但未列具体书单）。

## 二、91 本全量书目与出版社核验出版日期

说明：核验过程中已弃用 Open Library 模糊匹配导致的错值（如 1922、2000、1999、1982 等异常记录），下列精确到日或月的日期均来自 InformIT、Pearson、O'Reilly、Pragmatic Bookshelf、IT Revolution、ACM DL、Google Books 或作者公告；未统一到单日或仅核到年份的条目按实记录。

| # | 英文名 | 中文名 | 作者 | 核验出版日期 | 归因来源 |
|---:|---|---|---|---|---|
| 1 | A Philosophy of Software Design | 软件设计哲学 | John K. Ousterhout | 2018-04-06 / 2版 2021-07-26 | Matt Pocock、Gergely Orosz、Steve McConnell、Uncle Bob 辩论后认可 |
| 2 | Refactoring: Improving the Design of Existing Code | 重构：改善既有代码的设计 | Martin Fowler | 1999 / 2版 2018-11-20 | Martin Fowler、Grady Booch、Uncle Bob |
| 3 | Test-Driven Development: By Example | 测试驱动开发 | Kent Beck | 2002-11-08 | Kent Beck、Dave Farley、Uncle Bob |
| 4 | The Pragmatic Programmer | 程序员修炼之道 | David Thomas, Andrew Hunt | 1999 / 20周年版 2019-09-13 | Matt Pocock（列首推）、Uncle Bob |
| 5 | Designing Data-Intensive Applications | 数据密集型应用系统设计 | Martin Kleppmann（2版合著 Chris Riccomini） | 2017-03 / 2版 2026-03 | Martin Kleppmann、Simon Willison、多份 2026 书单 |
| 6 | Working Effectively with Legacy Code | 修改代码的艺术 | Michael C. Feathers | 2004-09-22 | Uncle Bob、Matt Pocock |
| 7 | Balancing Coupling in Software Design | 软件设计中的耦合平衡（暂无主流简体译名） | Vlad Khononov | 2024-10 | Sam Newman（2026-10 明确推荐） |
| 8 | Domain-Driven Design | 领域驱动设计 | Eric Evans | 2003-08-20 | Matt Pocock（仅推前三章）、Uncle Bob |
| 9 | Fundamentals of Software Architecture | 软件架构：架构模式、特征及实践指南 | Mark Richards, Neal Ford | 2020 / 2版 2025-03-12 | Sam Newman（2026-10 明确推荐）、Neal Ford、Book Overflow 提及榜首 |
| 10 | Software Engineering at Google | Google 软件工程 | Titus Winters, Tom Manshreck, Hyrum Wright | 2020-03 | Titus Winters（2026-10）、Addy Osmani |
| 11 | Continuous Delivery | 持续交付 | Jez Humble, David Farley | 2010-07-27 | Martin Fowler、Dave Farley |
| 12 | Code Complete | 代码大全 | Steve McConnell | 1993 / 2版 2004-06 | Steve McConnell、Peter Seibel、HN 常青榜 |
| 13 | Growing Object-Oriented Software, Guided by Tests | 测试驱动的面向对象软件开发 | Steve Freeman, Nat Pryce | 2009-10-12 | Sam Newman 节目 References 列及、现代测试学习路径 |
| 14 | Debugging: The 9 Indispensable Rules | 调试九法：软硬件错误的排查之道 | David J. Agans | 2002-09 | Hillel Wayne（2026-07 提及） |
| 15 | Release It! | 发布！设计与部署稳定的分布式系统 | Michael T. Nygard | 2007 / 2版 2018-01（目录表另记 2018-01-05） | 多份 2026 生产工程书单 |
| 16 | Observability Engineering | 可观测性工程 | Charity Majors, Liz Fong-Jones, George Miranda | 2022 / 2版 2026-06 | Charity Majors、Gergely Orosz（2026-08 推二版） |
| 17 | Refactoring at Scale | 大规模重构 | Maude Lemaire | 2021 | Maude Lemaire（2026-11，Slack/GitHub/Cursor 首席工程师） |
| 18 | Tidy First? | 先整理？（台版：先整理一下？） | Kent Beck | 2023-10-17（电子）/ 2023-11-03（纸书） | Kent Beck、Uncle Bob、Gergely Orosz（2026-07 最爱） |
| 19 | The Mythical Man-Month | 人月神话 | Frederick P. Brooks, Jr. | 1975 / 20周年版 1995-08-02 | Martin Fowler（2026-05 重读）、Grady Booch、Matt Pocock、Titus Winters、Will Larson |
| 20 | Building Resilient Distributed Systems | 构建弹性分布式系统 | Sam Newman | 2026-10-07 | Sam Newman（2026-10 新书） |
| 21 | Modern Software Engineering | 现代软件工程 | David Farley | 2021-12 | Dave Farley |
| 22 | Architecture as Code | 架构即代码（暂无主流简体译名） | Neal Ford, Mark Richards | 2026（O'Reilly 文章与培训主题，成书日待核） | Neal Ford（2026-04） |
| 23 | Site Reliability Engineering | SRE：Google 运维解密 | Betsy Beyer, Chris Jones, Jennifer Petoff, Niall Richard Murphy | 2016 | Titus Winters、Will Larson |
| 24 | Learning Domain-Driven Design | 领域驱动设计入门与实践 | Vlad Khononov | 2021-10-08 | Sam Newman 节目 References 列及 |
| 25 | Just Enough Software Architecture | 恰如其分的软件架构 | George Fairbanks | 2010 | Sam Newman 节目 References 列及（正文明推作者 2010 论文） |
| 26 | Data and Reality | 数据与现实（暂无主流简体新版） | William Kent | 1978 | Hillel Wayne（2026-07 提及） |
| 27 | Functional Programming in Scala | Scala 函数式编程 | Paul Chiusano, Rúnar Bjarnason（2版合著 Michael Pilquist） | 2014 / 2版 2023 | Boris Cherny（Claude Code 作者，2026-03 一手确认） |
| 28 | Computer Systems: A Programmer's Perspective (CS:APP) | 深入理解计算机系统 | Randal E. Bryant, David R. O'Hallaron | 2003 / 3版 2015 | 多份 2026 系统与 AI 基础书单、OSSU |
| 29 | Operating Systems: Three Easy Pieces (OSTEP) | 操作系统导论 | Remzi H. Arpaci-Dusseau, Andrea C. Arpaci-Dusseau | 2018 | 多份 2026 系统清单 |
| 30 | Database Internals | 数据库内部原理 | Alex Petrov | 2019 | Vikas Mishra 等 2026 基础设施书单 |
| 31 | The Practice of Programming | 程序设计实践 | Brian W. Kernighan, Rob Pike | 1999-02-04 | 多份 2026 经典书单 |
| 32 | Crafting Interpreters | 打造解释器 | Robert Nystrom | 2021 | HN 高票、2026 CS 基础书单 |
| 33 | Algorithms + Data Structures = Programs | 算法+数据结构=程序 | Niklaus Wirth | 1976-02 | Anders Hejlsberg（TypeScript 之父，2026-05 明确推荐） |
| 34 | Logic for Programmers | 程序员的逻辑（暂无主流简体译名） | Hillel Wayne | 2026-07-23（纸书）/ 2026-07-29（发售） | Hillel Wayne（2026-07 访谈） |
| 35 | Engineering a Safer World | 构建更安全的世界（暂无主流简体新版） | Nancy G. Leveson | 2011 | Hillel Wayne（2026-07 提及） |
| 36 | Thinking in Systems | 系统之美 | Donella H. Meadows | 2008 | Will Larson（2026-10 提及） |
| 37 | The Sciences of the Artificial | 人工科学 | Herbert A. Simon | 1969 / 3版 1996 | Grady Booch（2026-02 推荐） |
| 38 | Systemantics（后改名 The Systems Bible） | 系统论（无主流简体新版） | John Gall | 1975（私印）/ 1977（Quadrangle 正式发行） | Grady Booch（2026-02 推荐） |
| 39 | Thinking, Fast and Slow | 思考，快与慢 | Daniel Kahneman | 2011 | Martin Fowler（2025-11 明确推荐） |
| 40 | AI Engineering | AI 工程：大模型应用开发实战 | Chip Huyen | 2024-12-04（电子）/ 2025-01-07（纸书） | Addy Osmani、Gergely Orosz（2025–2026 力推） |
| 41 | Software Fundamentals: Collected Papers by David L. Parnas | 软件基础：David Parnas 论文集（无主流简体全译本） | David L. Parnas（编 Daniel M. Hoffman, David M. Weiss） | 2001-04-09 | Sam Newman 节目 References 列及（正文明推 1972 单篇论文） |
| 42 | Accelerate | 加速：精益软件和 DevOps 的科学 | Nicole Forsgren, Jez Humble, Gene Kim | 2018 | Nicole Forsgren、多份 2026 书单 |
| 43 | Patterns of Distributed Systems | 分布式系统模式 | Unmesh Joshi | 2023-09-25 | Martin Fowler |
| 44 | Computer Architecture: A Quantitative Approach | 计算机体系结构：量化研究方法 | John L. Hennessy, David A. Patterson | 1989 / 6版 2017 | John Carmack |
| 45 | Programming Pearls | 编程珠玑 | Jon Bentley | 1986 / 2版 1999 | 多份 2026 经典书单 |
| 46 | Structure and Interpretation of Computer Programs (SICP) | 计算机程序的构造和解释 | Harold Abelson, Gerald Jay Sussman, Julie Sussman | 1985 / 2版 1996 | Uncle Bob、John Carmack、Patrick Collison、Paul Graham |
| 47 | Building Microservices | 微服务设计 | Sam Newman | 2015 / 2版 2021 | Sam Newman（2026-10） |
| 48 | The Design of Design | 设计原本 | Frederick P. Brooks, Jr. | 2010 | Matt Pocock |
| 49 | Practical Object-Oriented Design (POODR) | 面向对象设计实践指南 | Sandi Metz | 2012 / 2版 2018 | DevBooks 等经典书单 |
| 50 | The Staff Engineer's Path | Staff 工程师之路 | Tanya Reilly | 2022 | Gergely Orosz 明确推荐 |
| 51 | Staff Engineer: Leadership Beyond the Management Track | 高级工程师：管理路线以外的技术领导力 | Will Larson | 2021-01-31 | Gergely Orosz、Will Larson |
| 52 | The Software Architect Elevator | 架构师电梯 | Gregor Hohpe | 2020 | EA Field Notes 2026、Awesome CTO |
| 53 | Team Topologies | 团队拓扑 | Matthew Skelton, Manuel Pais | 2019 | Judgment at Scale 2026 |
| 54 | xUnit Test Patterns | xUnit 测试模式 | Gerard Meszaros | 2007 | Martin Fowler |
| 55 | Extreme Programming Explained | 解析极限编程 | Kent Beck（2版合著 Cynthia Andres） | 1999 / 2版 2004 | Kent Beck、Uncle Bob |
| 56 | Build a Large Language Model (From Scratch) | 从零构建大语言模型 | Sebastian Raschka | 2024-09-30 | Lex Fridman #490（2026-01） |
| 57 | Deep Learning | 深度学习（花书） | Ian Goodfellow, Yoshua Bengio, Aaron Courville | 2016 | Andrej Karpathy、Sebastian Raschka |
| 58 | Programming TypeScript | TypeScript 编程 | Boris Cherny | 2019-05-23 | Boris Cherny（2026-03 提及） |
| 59 | The Missing README | 程序员的 README | Chris Riccomini, Dmitriy Ryaboy | 2021-08 | Martin Kleppmann 节目提及 |
| 60 | The Software Engineer's Guidebook | 软件工程师指南 | Gergely Orosz | 2023-11-07 | Addy Osmani、Gergely Orosz |
| 61 | An Elegant Puzzle | 优雅的谜题 / 一道优雅的难题 | Will Larson | 2019-05-20 | Gergely Orosz、Will Larson |
| 62 | Crafting Engineering Strategy | 打造工程策略 / 工程战略的制定 | Will Larson | 2025-10 | Will Larson（2026-10 访谈） |
| 63 | The Manager's Path | 技术管理之巅 / 管理者之路 | Camille Fournier | 2017 | Maude Lemaire 节目提及 |
| 64 | The Phoenix Project | 凤凰项目 | Gene Kim, Kevin Behr, George Spafford | 2013 | Will Larson 节目提及 |
| 65 | Clean Architecture | 架构整洁之道 | Robert C. Martin | 2017-09-12 | Uncle Bob |
| 66 | Clean Code | 代码整洁之道 | Robert C. Martin | 2008-07 / 2版 2025-10-08 | Uncle Bob；遭 Ousterhout 与 Casey Muratori 批评 |
| 67 | Design Patterns: Elements of Reusable Object-Oriented Software | 设计模式 | Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides | 1994-10-31 | Uncle Bob |
| 68 | The Society of Mind | 心智社会 | Marvin Minsky | 1986 | Grady Booch（2026-02 推荐） |
| 69 | The Design of Everyday Things | 设计心理学 | Don Norman | 1988 | Hillel Wayne 节目提及 |
| 70 | Seeing Like a State | 国家的视角 | James C. Scott | 1998 | Will Larson 节目提及 |
| 71 | The Psychology of Software Teams | 软件团队的心理学（暂译） | Cat Hicks | 2026-07-14 | Titus Winters（2026-10 提及） |
| 72 | Frictionless | 无摩擦开发体验（暂译） | Nicole Forsgren, Abi Noda | 2025-11-12 | Gergely Orosz |
| 73 | Beyond Vibe Coding | 超越氛围编程（暂无主流简体译名） | Addy Osmani | 2025-08-18（电子）/ 2025-09-23（纸书） | Addy Osmani |
| 74 | Structured Design | 结构化设计 | Edward Yourdon, Larry L. Constantine | 1975 / 1978-06 | Steve McConnell 节目提及 |
| 75 | Paradigms of Artificial Intelligence Programming (PAIP) | 人工智能编程范式 | Peter Norvig | 1991 | Patrick Collison、Paul Graham |
| 76 | Introduction to Algorithms (CLRS) | 算法导论 | Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein | 1990 / 4版 2022 | Ryan Peterman |
| 77 | Rapid Development | 快速软件开发 | Steve McConnell | 1996 | Steve McConnell 节目提及 |
| 78 | Patterns of Enterprise Application Architecture | 企业应用架构模式 | Martin Fowler | 2002 | Martin Fowler |
| 79 | Analysis Patterns | 分析模式 | Martin Fowler | 1996 | Uncle Bob |
| 80 | Structured Analysis and System Specification | 结构化分析与系统规格说明 | Tom DeMarco | 1978 | Uncle Bob |
| 81 | Structured Programming | 结构化编程 | Ole-Johan Dahl, Edsger W. Dijkstra, C. A. R. Hoare | 1972 | Uncle Bob |
| 82 | The Art of Computer Programming, Vol. 1 | 计算机程序设计艺术 第 1 卷 | Donald E. Knuth | 1968 / 3版 1997 | Uncle Bob |
| 83 | Object-Oriented Software Construction | 面向对象软件构造 | Bertrand Meyer | 1988 / 2版 1997 | Uncle Bob |
| 84 | Object-Oriented Software Engineering | 面向对象软件工程 | Ivar Jacobson, Magnus Christerson, Patrik Jonsson, Gunnar Övergaard | 1992 | Uncle Bob |
| 85 | 99 Bottles of OOP | 99 瓶面向对象编程（暂无主流简体译名） | Sandi Metz, Katrina Owen, TJ Stankus | 2016 / 2版 2021 | Book Overflow 播客（明确提到读一半弃坑） |
| 86 | The Soul of a New Machine | 新机器的灵魂 | Tracy Kidder | 1981 | Bryan Cantrill（称它为计算界的奥德赛） |
| 87 | Expert Political Judgment | 专家的政治判断 | Philip E. Tetlock | 2005 | Werner Vogels（2025-02 书单） |
| 88 | The First Snap-Fit Handbook | 第一本卡扣设计手册（无中译本） | Paul R. Bonenberger | 2000 / 2版 2016 | Hillel Wayne（2026-07 提及） |
| 89 | The Annotated Turing | 图灵的秘密（图灵 1936 年论文导读） | Charles Petzold | 2008-05-19 | Uncle Bob |
| 90 | Vibe Coding | 氛围编程（暂无主流简体译名） | Gene Kim, Steve Yegge | 2025-02-19（早期）/ 2025-10 | 2025 公开书单 |
| 91 | Learn to Program | 学会编程 | Chris Pine | 2005 / 3版 2021 | DHH |

## 三、本仓既有 `wiki/` 与 Skill 线索补录（+4 本，全单共 95 本）

以下 4 本书核验自本仓库既有 `wiki/` 正文、本机已装 skill 与出版社页面，作为补充条目并入个人挑书池，并注明各自来源边界：

| 补录编号 | 英文名 | 中文名 | 作者 | 核验出版日期 | 出版社与本仓出处 |
|---:|---|---|---|---|---|
| B1 | Building Evolutionary Architectures | 演进式架构 | Neal Ford, Rebecca Parsons, Patrick Kua, Pramod Sadalage | 2017 / 2版 2022-11（纸书 2022-12-06） | O'Reilly（`https://www.oreilly.com/library/view/building-evolutionary-architectures/9781492097532/`、`https://nealford.com/books/bea2e.html`、Blackwell's）；本机已装 `skill://evolutionary-architecture` 基于本书第 2 版 |
| B2 | Your Code as a Crime Scene | 代码之殇 | Adam Tornhill | 2015 / 2版 2024-02-01（纸书公告 2024-02-02） | Pragmatic Bookshelf（`https://pragprog.com/titles/atcrime2/your-code-as-a-crime-scene-second-edition/`、`https://partners.pragprog.com/catalog`、`https://pragprog.com/news/your-code-as-a-crime-scene-second-edition-in-print/`）；本仓 `wiki/software-factory/software-factory-slop-and-verification-limits.md` 引用了 Adam Tornhill / CodeScene 的代码健康度门槛研究（原文未写书名） |
| B3 | An Introduction to Cybernetics | 控制论导论 | W. Ross Ashby | 1956 | Chapman & Hall；本仓 `wiki/harness-engineering/evaluating-agent-systems-with-cybernetics.md` 直接引用本书及必需变异度定律（Law of Requisite Variety） |
| B4 | Head First Software Architecture | 深入浅出软件架构 | Raju Gandhi, Mark Richards, Neal Ford | 2024-03-28 | O'Reilly；本仓 `wiki/software-architecture/system-design-vs-software-architecture.md` 直接引用本书并与 *Fundamentals of Software Architecture* 并列 |

说明：本仓 `wiki/ai-coding-agents/poteto-prompt-plays-and-pstack-mapping.md` 中还出现过创业思维类图书 *10x Is Easier Than 2x*（Dan Sullivan & Benjamin Hardy，2023），属非工程通用畅销书，未并入软件工程主书单。此外本仓 `wiki/` 正文里直接引用过的 *A Philosophy of Software Design*、*Designing Data-Intensive Applications*、*Fundamentals of Software Architecture*、*The Software Architect Elevator*、*Team Topologies*、*Clean Architecture* 6 本书均已包含在上方 #1–#91 中。
