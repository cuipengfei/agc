# AI 时代新锐人物全量书单与非书学习载体清单

> Sources: 跨 2024–2026 年 63 位新时代一线代表人物公开访谈、博客、GitHub 仓库与官方工程指南（The Pragmatic Engineer、Lenny's Podcast 原始节目页、Sequoia Training Data、Dwarkesh Podcast、SuperDataScience、Baseten Books、Latent Space、Anthropic Engineering、OpenAI、Cognition、HumanLayer、Amp、LMSYS、Hugging Face、Stencil Labs、UMD、Stanford、arXiv）；各出版社与书目页核验（2026-12-20）
> Raw: [AI 时代新锐人物全量书目与非书学习载体核验摘录](../../raw/software-fundamentals-reading/2026-12-20-new-era-books-and-nonbook-catalog.md); [AI 时代新锐人物 63 位样本一手立场、双轴口径、反证与归因纠正摘录](../../raw/software-fundamentals-reading/2026-12-20-new-era-builders-63-figures-and-stances.md)
> Updated: 2026-12-20

## Overview

本文是面向 2024–2026 年 AI 编码与大模型一线新锐人物整理的全量待挑学习选材池，与面向前 AI 时代资深权威整理的 [AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md) 互为独立对照专题。为方便按当下需求直接挑选精读，本文零删减保留全部五组书目对照（原 95 本之外的新增明确外部推荐技术书 7 本、历史外部推荐与主题延伸技术书 9 本、单列的新时代作者自著与厂商在线教材 5 本、高频跨界非工程书与科幻参考 17 本、与原 95 本旧时代书单重合或分裂对照 11 本）以及四类 18 项非书学习载体。63 位具名人物的完整名单、双轴 MECE 立场定位、无人审码与 vibe coding 复盘及数据源纠正见姊妹篇 [AI 时代新锐人物的基本功立场：63 位样本双轴对照、反方实证与归因纠正](new-era-builders-fundamentals-stances-and-counterevidence.md)。

## 归因纪律与挑选入口

- **严格区分推荐层级**：个人明确推荐他人技术书（2A）、早年历史推荐或主题延伸/团队购读（2B）、作者自著或厂商在线教材（2C）、跨界非工程书与科幻参考（2D）分开建表，互不混算。
- **全称书名与中文对照**：全部书目保留完整英文书名与经出版社、图书馆或主流书目页核验的中文书名，不使用书名缩写；无主流简体纸书译本者如实注明繁体译名或「暂无主流简体译名」。
- **排除误归因条目**：Windsurf 在 Lenny 节目中的创业书、Claude Code（Fiona Fung）节目中的《格鲁夫给经理人的第一课》均由主持人引出或作类比，未计作嘉宾独立推荐；Dexter Horthy 访谈页参考区列及 *Clean Code* 与 *The Pragmatic Programmer*，但已取第一方字幕仅保留《重构：改善既有代码的设计》，另两本暂不升格为本人明确推荐；OpenAI Hanson Wang 推荐 Richard Sutton 作品并点名文章 *The Bitter Lesson*，未点名教材书名，归入非书载体。
- **按当下瓶颈挑读**：
  - 补计算机底层原理、RAG 检索基础、经典机器学习或 GPU 训推性能：直接从 **2A（N1–N7）** 挑书，配合本仓 `.agents/skills/read-book/` 精读。
  - 想看跨两代依然在榜的软件工程基石：优先看 **2E** 中被两代人重复印证的条目，同时留意《人月神话》的跨代际分歧。
  - 想紧贴 2025–2026 代理循环、上下文管理、推理引擎与评测实操：优先从文末 **四类 18 项非书学习载体** 选小型可读源码、官方工程指南或论文清单入手。

---

## 2A. 原 95 本之外：新时代人物明确外部推荐技术书（7 本）

| 编号 | 完整英文书名 | 中文书名 | 作者与核验出版日期 | 推荐人 | 归因层级与核心用途 |
|---:|---|---|---|---|---|
| N1 | *Code: The Hidden Language of Computer Hardware and Software* | 《编码：隐匿在计算机软硬件背后的语言》 | Charles Petzold（1999 / 2版 2022，简体2版 2025） | Mario Zechner（Pi） | 2026-04-29 访谈本人明确推荐；从电路、二进制到计算机系统的底层原理 |
| N2 | *Introduction to Information Retrieval* | 《信息检索导论》 | Christopher D. Manning, Prabhakar Raghavan, Hinrich Schütze（2008） | Chip Huyen；Latent Space | 两方独立明确推荐；理解 RAG 背后的信息检索骨架与 BM25 基础技术 |
| N3 | *Artificial Intelligence: A Modern Approach* | 《人工智能：现代方法》 | Stuart Russell, Peter Norvig（1995 / 4版 2020） | Chip Huyen；Hamel Husain | Chip 指向代理规划与搜索章节；Hamel 节目书目标注此书（转录口述「Norvig algorithms」） |
| N4 | *Machine Learning* | 《机器学习》 | Tom M. Mitchell（1997） | Hamel Husain | 2025-09-25 访谈本人明确推荐；内化奥卡姆剃刀与简洁方法的泛化能力 |
| N5 | *Machine Learning: A Probabilistic Perspective* | 《机器学习：概率视角》（暂无主流简体纸书译名） | Kevin P. Murphy（2012） | Chip Huyen | 本人资源表明确推荐；全面但较难的概率机器学习理论基础 |
| N6 | *AI Systems Performance Engineering: Optimizing Model Training and Inference Workloads with GPUs, CUDA, and PyTorch* | 《AI 系统性能工程》（暂无主流简体译名） | Chris Fregly（O'Reilly Media，电子版 2025-11-11 / 纸书 2025-12-16） | Philip Kiely（Baseten） | 2026-02 *Inference Engineering* Appendix B 外部首选三本之一；GPU、CUDA 与 PyTorch 训推性能优化 |
| N7 | *The Site Reliability Workbook: Practical Ways to Implement SRE*（仅限 Monitoring 章节） | 《站点可靠性工作手册》（暂无主流简体纸书译名，社区常译此名） | Betsy Beyer, Niall Richard Murphy, David K. Rensin, Kent Kawahara, Stephen Thorne（2018-07） | Chip Huyen | 本人资源表仅指定 Monitoring 监控章节作为 AI 应用反馈延伸，不扩大为整本强推 |

---

## 2B. 原 95 本之外：历史外部推荐与主题延伸技术书（9 本）

以下 9 本分别出自早年学习路线或主题延伸目录与团队购读记录，保留在待挑池内并单独分档，不与 2A 的 2025–2026 明确首选推荐混排：

| 编号 | 完整英文书名 | 中文书名 | 作者与核验出版日期 | 来源与降档边界 |
|---:|---|---|---|---|
| E1 | *The Elements of Statistical Learning: Data Mining, Inference, and Prediction* | 《统计学习基础：数据挖掘、推理与预测》 | Trevor Hastie, Robert Tibshirani, Jerome Friedman（2001 / 2版 2009） | Sebastian Raschka 早年 ML 学习路线 FAQ 历史推荐（非 2026 新推） |
| E2 | *Pattern Recognition and Machine Learning* | 《模式识别与机器学习》 | Christopher M. Bishop（2006） | Sebastian Raschka 早年 FAQ 历史推荐，与 E1、E3 并列为深化理论选项 |
| E3 | *Pattern Classification* | 《模式分类》 | Richard O. Duda, Peter E. Hart, David G. Stork（2版 2000） | Sebastian Raschka 早年 FAQ 历史推荐 |
| E4 | *Introduction to Data Mining* | 《数据挖掘导论》 | Pang-Ning Tan, Michael Steinbach, Anuj Karpatne, Vipin Kumar（2005 / 2版 2018） | Sebastian Raschka 早年 FAQ 历史推荐，聚焦数据理解与机器学习之外的解法 |
| E5 | *Deep Learning with PyTorch* | 《PyTorch 深度学习实战》 | Eli Stevens, Luca Antiga, Thomas Viehmann（2020） | Sebastian Raschka 2021 独立书评明确推荐（本人声明无利益关联、未获赠书） |
| E6 | *Interpretable Machine Learning: A Guide for Making Black Box Models Explainable* | 《可解释机器学习》（在线开源书，暂无主流统一简体纸书译名） | Christoph Molnar（2019 / 2版 2022） | Sebastian Raschka 2020 独立书评明确推荐，面向表格数据与可解释性 |
| E7 | *Programming Massively Parallel Processors: A Hands-on Approach* | 《大规模并行处理器编程实战》 | Wen-mei W. Hwu, David B. Kirk, Izzat El Hajj（4版 2022-05-28 / 2022-08-04，官方商店已列更新版本） | Philip Kiely *Inference Engineering* Appendix B 主题延伸书目 |
| E8 | *CUDA by Example: An Introduction to General-Purpose GPU Programming* | 《GPU 高性能编程 CUDA 实战》 | Jason Sanders, Edward Kandrot（2010） | Philip Kiely Appendix B 主题延伸书目 |
| E9 | *Professional CUDA C Programming* | 《CUDA C 编程权威指南》 | John Cheng, Max Grossman, Ty McKercher（2014） | Modal GPU Glossary 团队实际购读记录，属于团队使用参考而非个人公开推荐 |

---

## 2C. 原 95 本之外：单列的新时代作者自著与厂商在线教材（5 本）

以下 5 本均带有作者自荐、收费课程协同或厂商内容营销属性，单独列档供按需查用，不计入独立外部口碑：

| 编号 | 完整英文书名 | 中文书名 | 作者 / 出版方与年份 | 利益与归属标注 |
|---:|---|---|---|---|
| S1 | *Build a Reasoning Model (From Scratch)* | 《从零构建推理模型》（暂无主流简体译名） | Sebastian Raschka（Manning，2026-06） | 作者本人书页明确自荐，购买链接含联盟推广参数 |
| S2 | *Evals for AI Engineers* | 《面向 AI 工程师的评测》（暂无主流简体译名） | Shreya Shankar, Hamel Husain（2026；O'Reilly 书页 403，以合著者主页状态为准） | 合著者自有书，与 Maven US$4,500 付费课程协同推广 |
| S3 | *Inference Engineering* | 《推理工程》（暂无主流简体译名） | Philip Kiely（Baseten Books，2026-02，免费开源） | 推理云厂商自有免费教材，兼具教育与品牌推广作用 |
| S4 | *The Ultra-Scale Playbook: Training LLMs on GPU Clusters* | 《超大规模训练手册》（暂无主流简体译名） | Hugging Face 训练团队（2025，免费在线长篇教材） | 开源平台按书籍体例发布的自有在线教材，配套 `Picotron` 与 `Nanotron` 实现 |
| S5 | *The Smol Training Playbook* | 《Smol 训练手册》（暂无主流简体译名） | Hugging Face 训练团队（2025-10-30，免费在线长篇教材） | 开源平台自有在线教材，聚焦失败、调试、消融与基础设施 |

---

## 2D. 原 95 本之外：新时代高频跨界非工程书与科幻参考（17 本）

多数头部 AI Coding 商业产品与开源代理主创在访谈中极少点名传统软件工程教材，高频推荐的是风险不对称、复杂系统缩放、科技研发史、组织管理与科幻作品。本表单独成栏，反映这代人的心智模型关注点，不混入工程教材书单：

| 分组 | 完整英文书名 | 中文书名 | 作者与核验出版年 | 新时代推荐人 |
|---|---|---|---|---|
| 风险与复杂系统 | *The Black Swan: The Impact of the Highly Improbable* | 《黑天鹅：如何应对不可预知的未来》 | Nassim Nicholas Taleb（2007 / 2版 2010） | Dax Raad（OpenCode）；Harjot Gill（CodeRabbit）双重独立推荐 |
| 风险与复杂系统 | *Skin in the Game: Hidden Asymmetries in Daily Life* | 《非对称风险：风险共担，应对现实世界中的不确定性》 | Nassim Nicholas Taleb（2018，简体版 2019） | Dax Raad（OpenCode，2026-05-27 明确推荐） |
| 风险与复杂系统 | *Scale: The Universal Laws of Growth, Innovation, Sustainability, and the Pace of Life in Organisms, Cities, Economies, and Companies* | 《规模：复杂世界的简单法则》 | Geoffrey West（2017） | Andrej Karpathy（2025-10-17 Dwarkesh 访谈明确推荐） |
| 风险与复杂系统 | *Complex Adaptive Systems: An Introduction to Computational Models of Social Life* | 《复杂适应系统：社会生活计算模型导论》 | John H. Miller, Scott E. Page（2007） | Chip Huyen（2025-02-05 访谈明确推荐） |
| 风险与复杂系统 | *The Selfish Gene* | 《自私的基因》 | Richard Dawkins（1976） | Chip Huyen（2025-02-05 与 2025-10-23 两次明确推荐） |
| 科技史与产业 | *The Idea Factory: Bell Labs and the Great Age of American Innovation* | 《创意工厂：贝尔实验室与美国创新的伟大时代》 | Jon Gertner（2012-03-15） | Varun Mohan（Windsurf，2025-05-07 访谈明确推荐；同场提及读过 *Show Stopper!*） |
| 科技史与产业 | *Apple in China: The Capture of the World's Greatest Company* | 暂无主流简体译名（台版：《苹果在中国》） | Patrick McGee（2025-05；繁体版 2025-12-04） | Chip Huyen、Sherwin Wu、Shreya Shankar（表示正在读并正面推荐） |
| 科技史与产业 | *How Asia Works: Success and Failure in the World's Most Dynamic Region* | 《亚洲大趋势》 | Joe Studwell（2013） | Cat Wu（Claude Code，2026-04-23 明确推荐） |
| 科技史与产业 | *The Technology Trap: Capital, Labor, and Power in the Age of Automation* | 《技术陷阱：从工业革命到 AI 时代，技术创新下的资本、劳动与权力》 | Carl Benedikt Frey（2019） | Cat Wu（Claude Code，2026-04-23 明确推荐） |
| 科技史与产业 | *Paved Paradise: How Parking Explains the World* | 暂无主流简体译名 | Henry Grabar（2023） | Chip Huyen（2026-06-09 访谈明确推荐，城市系统视角） |
| 管理与组织 | *High Output Management* | 《格鲁夫给经理人的第一课》 / 《高产出管理》 | Andrew S. Grove（1983） | Lauren Tan（`poteto`，2026-11-30 X 原帖明确推荐用于管理代理）；Nick Turley（OpenAI） |
| 管理与组织 | *The Goal: A Process of Ongoing Improvement* | 《目标：简单而有效的常识管理》 | Eliyahu M. Goldratt, Jeff Cox（1984） | Mike Krieger（Anthropic）；Dexter Horthy 论述引用 |
| 心智与意识 | *I Am a Strange Loop* | 《我是个怪圈》 | Douglas R. Hofstadter（2007） | Amjad Masad（Replit，2025-05-03 谈最深影响，并提及《哥德尔、埃舍尔、巴赫：集异璧之大成》） |
| 科幻高频共识 | *The Culture* 系列 | 《文明》系列 | Iain M. Banks（1987 起） | Alexander Embiricos（OpenAI Codex 两次首推，未限定单册） |
| 科幻高频共识 | *A Fire Upon the Deep* | 《深渊上的火》 | Vernor Vinge（1992） | Boris Cherny、Alexander Embiricos、Nick Turley 三人独立推荐 |
| 科幻高频共识 | *Neuromancer* | 《神经漫游者》 | William Gibson（1984） | Tibo Sottiaux（OpenAI，2026-10-04 唯一推荐书） |
| 科幻高频共识 | *Stories of Your Life and Others* / *Exhalation* | 《你一生的故事》 / 《呼吸》 | Ted Chiang（2002 / 2019） | Andrej Karpathy（个人书页标 "Required reading"）；Emmanuel Ameisen（推荐前一本） |

---

## 2E. 与原 95 本旧时代书单重合或出现分裂的条目（11 本）

以下 11 本已收录于 [AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md)，此处列清它们在新时代 63 位样本中的复现形态与分歧，避免两单重复编号：

| 原 95 本编号 | 完整英文书名 | 中文书名 | 本轮新时代复现或分裂情况 |
|---:|---|---|---|
| #2 | *Refactoring: Improving the Design of Existing Code* | 《重构：改善既有代码的设计》 | Dexter Horthy（HumanLayer，2026-07-15）明确推荐 |
| #4 | *The Pragmatic Programmer* | 《程序员修炼之道》 | Emmanuel Goossaert 直接引用 tracer bullets 概念 |
| #5 | *Designing Data-Intensive Applications* | 《数据密集型应用系统设计》 | Philip Kiely Appendix B 主题延伸书目（上轮 Simon Willison 已计入） |
| #19 | *The Mythical Man-Month: Essays on Software Engineering* | 《人月神话》 | **跨代际正面分裂**：OpenAI Sherwin Wu（2026-02-12）明确推荐；Claude Code Thariq Shihipar（2026-07-21）公开反对其中「绝不重写」信条 |
| #23 | *Site Reliability Engineering: How Google Runs Production Systems* | 《SRE：Google 运维解密》 | Philip Kiely Appendix B 主题延伸书目；Dexter Horthy 论述引用 |
| #27 | *Functional Programming in Scala* | 《Scala 函数式编程》 | Boris Cherny（Claude Code，2026-02-19 与 2026-03-04 访谈均确认推荐） |
| #40 | *AI Engineering: Building Applications with Foundation Models* | 《AI 工程：大模型应用开发实战》 | Philip Kiely 2026 附录外部首选三本之一 |
| #46 | *Structure and Interpretation of Computer Programs* | 《计算机程序的构造和解释》 | OpenAI Sherwin Wu（2026-02-12）明确推荐，跨代际延续至前沿模型实验室 |
| #56 | *Build a Large Language Model (From Scratch)* | 《从零构建大语言模型》 | Philip Kiely 2026 附录外部首选三本之一 |
| #57 | *Deep Learning* | 《深度学习（花书）》 | Sebastian Raschka 历史推荐；Philip Kiely Appendix B 主题延伸书目 |
| #69 | *The Design of Everyday Things* | 《设计心理学》 | OpenAI Nick Turley、Ian Silber、Peter Deng 三人独立明确推荐 |

> **Status: Disputed**
> 《人月神话》（*The Mythical Man-Month: Essays on Software Engineering*）在 AI 时代的适用性存在实质分歧。支持方（[AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md) 中 Martin Fowler、Matt Pocock、Titus Winters、Will Larson 与本轮 OpenAI Sherwin Wu 2026-02-12）仍看重其系统复杂度、沟通成本与概念完整性论述；反对方 Claude Code 核心成员 Thariq Shihipar（2026-07-21 Simon Willison 访谈）明确挑战「绝不重写」经验，主张代码库本身就是规格，只要具备完善的测试套件，重写反而倒逼团队建好测试，并以 Anthropic 内部用 Rust 重写 Bun 上线为例。对照见 [基本功重排的实证依据、核心矛盾与边界](evidence-contradictions-and-limits.md)。

---

## 三、四类 18 项非书学习载体全表

大量主张打牢基本功的新时代构建者（如 Mitchell Hashimoto、Can Bölük、Paul Gauthier、Saoud Rizwan、Nik Pash、John Yang、Lianmin Zheng）在已查公开材料中未开个人书单，日常学习与经验传承主要通过以下四类非书载体完成：

### 1. 小型可读源码与实验闭环（5 项）

| # | 名称 | 作者 / 发布方与时间 | 核心内容与精确主来源 |
|---:|---|---|---|
| 1 | `micrograd` / `nanochat` / `autoresearch` | Andrej Karpathy（2020–2026） | 用极小真实实现理解神经网络与训练机制，以自动指标闭环保留或丢弃改动；https://github.com/karpathy/autoresearch |
| 2 | `Mini-SGLang` | LMSYS（Ziyi Xu、Lianmin Zheng，2025-12-17） | 约 5,000 行教学级工业推理引擎源码，降低大型推理代码库的学习与实验门槛；https://www.lmsys.org/blog/2025-12-17-minisgl/ |
| 3 | `Picotron` / `Nanotron` | Hugging Face 训练团队（2025） | 分布式训练的教育实现与生产实现对照，附可复现训练效率测量；https://huggingface.co/spaces/nanotron/ultrascale-playbook/raw/main/src/index.html |
| 4 | *How to Build an Agent* | Thorsten Ball（Sourcegraph Amp，2025-04-15） | 从零手写编码代理的直接实操教程；https://ampcode.com/notes/how-to-build-an-agent |
| 5 | *The Harness Playbook*（含 *Elastic Speculative Slots* TLA+ 规约） | Can Bölük（Stencil Labs / OMP，2026-09-02） | 将代理 harness 当作系统软件设计，并附带完整 TLA+ 状态机与安全性定理；https://stencil.so/blog/harness-playbook |

### 2. 一线工程指南与模型卡（5 项）

| # | 名称 | 作者 / 发布方与时间 | 核心内容与精确主来源 |
|---:|---|---|---|
| 6 | *Building Effective Agents* / *Effective Context Engineering for AI Agents* / *Demystifying Evals for AI Agents* | Anthropic Engineering（2024–2026） | 代理架构模式、上下文预算、压缩策略与评测闭环指南；https://www.anthropic.com/research/building-effective-agents |
| 7 | Claude 3.5 Sonnet Model Card Addendum | Anthropic（2024） | Cline 联合创始人 Saoud Rizwan 在 2025-07-31 访谈证实该模型卡附录直接启发其造出 Cline；https://latent.space/p/cline/ |
| 8 | *Harness Engineering* | OpenAI（Ryan Lopopolo，2026-02-11） | 仓库即记录系统、代理可读约束与代理互审实践；https://openai.com/index/harness-engineering/ |
| 9 | *Don't Build Multi-Agents* 与 *Multi-Agents: What's Actually Working* | Cognition（Walden Yan，2025-06-12 / 2026-04-22） | 前后演化的上下文共享与隐含决策一致性工程原则；https://cognition.com/blog/dont-build-multi-agents 与 https://cognition.com/blog/multi-agents-working |
| 10 | *12-Factor Agents* 与 *Advanced Context Engineering for Coding Agents* | HumanLayer（Dexter Horthy，2025-04-03 / 2025-08-29） | 确定性控制流、显式状态、刻意上下文压缩与高杠杆人工检查点；https://www.humanlayer.com/blog/12-factor-agents |

### 3. 经典短文、实验室模型报告与分期论文参考列表（5 项）

| # | 名称 | 作者 / 发布方与时间 | 核心内容与精确主来源 |
|---:|---|---|---|
| 11 | *The Bitter Lesson* | Richard Sutton（2019） | OpenAI Codex 研究员 Hanson Wang 明确点名并笑称团队每天重读的缩放哲学短文；http://www.incompleteideas.net/IncIdeas/BitterLesson.html |
| 12 | Gopher / InstructGPT / Llama 3 实验室技术报告与 LoRA 论文 | DeepMind / OpenAI / Meta / Microsoft | Chip Huyen 资源表明确挑出的三篇必读模型训练报告与 LoRA；https://github.com/chiphuyen/aie-book/blob/main/resources.md |
| 13 | *The 2025 AI Engineer Reading List* | Latent Space（2024-12-27 首发，含 2025 持续增补） | 约 50 个混合阅读单元覆盖十个领域（2026-01-23 自承前沿细节减少公开后逐渐滞后）；https://latent.space/p/2025-papers/ |
| 14 | 2025–2026 分期 LLM 研究论文参考列表 | Sebastian Raschka（2025-07-01 至 2026-06-06） | 按半年沉淀的 200+ 篇工作参考索引（2026-06-06 挑 Nemotron 3 Super 报告为该节重点）；https://magazine.sebastianraschka.com/p/llm-research-papers-2026-part1 |
| 15 | *Language Modeling Reading List*（51 项） | Eugene Yan（2024-01-07 首发） | 源自每周基础论文讨论小组的 51 项清单（另含 Graham Neubig 8 篇 Agent 论文）；https://eugeneyan.com/writing/llm-reading-list.md |

### 4. 真实错误分析、评测工具与高校学术校准（3 项）

| # | 名称 | 作者 / 发布方与时间 | 核心内容与精确主来源 |
|---:|---|---|---|
| 16 | *Field Guide to Rapidly Improving AI Products* 与 Evals Skills | Hamel Husain & Shreya Shankar（2025–2026） | 先看真实 traces 做错误分析，再校准评测器并封装为编码代理可执行技能；https://hamel.dev/blog/posts/field-guide/ 与 https://hamel.dev/blog/posts/evals-skills/ |
| 17 | Aider tree-sitter lint 与推理/编辑分离系列实验 | Paul Gauthier（2024-05-22 / 2024-09-26） | 语法反馈循环与受控编辑基准实证；https://paulg.info/2024/05/22/linting/ 与 https://paulg.info/2024/09/26/architect/ |
| 18 | 高校讲稿、形式证明评测与长程软件工程论文 | Bill Pugh / Stanford / John Yang / Fuggetta / Treude（2024–2026） | UMD Fall 2026 讲稿（审计生成代码与意图债）、Stanford 形式证明评测、SWE-agent / CodeClash、`arXiv:2610.10226` 与 `arXiv:2611.04383`；https://www.cs.umd.edu/class/fall2026/cmsc389A/slides/bill-pugh-gesu-lecture.pdf 与 https://arxiv.org/abs/2611.04383 |

---

## See Also

- [软件工程基本功选材全量分类索引（224 条主记录，覆盖全部 222 项）](classified-master-reading-index.md) — 跨全部三批书单与非书载体的统一主题、技术层次与年份总索引
- [中文原创技术书与 Thoughtworks 相关书目全量清单](cn-native-and-thoughtworks-book-catalog.md) — 中文原创与 Thoughtworks 相关新增 55 项
- [Thoughtworks 与中文社区的非书学习载体及 AI 时代立场](non-book-materials-and-thoughtworks-ai-era-stances.md) — 另 16 项非书条目（P1–P16）
- [AI 时代新锐人物的基本功立场：63 位样本双轴对照、反方实证与归因纠正](new-era-builders-fundamentals-stances-and-counterevidence.md) — 本文对应的 63 位人物完整名单、双轴 MECE 分类、无人审码与 vibe coding 复盘及数据源纠正
- [AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md) — 前 AI 时代资深权威基线的 95 本全量选书池
- [基本功重排的实证依据、核心矛盾与边界](evidence-contradictions-and-limits.md) — 8 篇旧基线实证论文、Ousterhout vs. Uncle Bob 辩论与商业激励审计
- [AI 辅助读书：重度读者做法与认知实证边界](ai-assisted-book-reading-practices-and-evidence.md) — 精读这些书单时的上下文形态与四项认知研究边界
- [read-book 技能的设计依据与验证边界](read-book-skill-design-rationale.md) — 使用 `.agents/skills/read-book/` 消化所选书目的操作闭环
