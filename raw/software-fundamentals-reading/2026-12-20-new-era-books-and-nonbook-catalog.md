# AI 时代新锐人物全量书目与非书学习载体核验摘录

> Source: 跨 2024–2026 一手访谈、博客、GitHub 仓库、出版社与书目页汇总（The Pragmatic Engineer、Lenny's Podcast 原始节目页、Sequoia Training Data、Dwarkesh Podcast、SuperDataScience、Baseten Books、Latent Space、Anthropic Engineering、OpenAI、Cognition、HumanLayer、Amp、LMSYS、Hugging Face、Stencil Labs、O'Reilly、Manning、Cambridge University Press、MIT Press、Pearson、McGraw-Hill、Penguin Random House、豆瓣读书与天珑网络书店）
> Collected: 2026-12-20
> Published: 2024–2026（跨多篇原始公开来源与出版目录）

## 一、归因口径与书名全称纪律

- 严格区分五种关系：本人明确推荐他人的技术书（2A）、早年历史推荐或主题延伸/团队购读技术书（2B）、作者自著或厂商自有在线教材（2C）、高频跨界非工程书与科幻参考（2D）、与本仓既有 95 本旧时代书单重合或出现正面分裂的条目（2E）。
- 所有书目均保留完整英文书名与经出版社、图书馆或主流书目页核验的中文书名（无主流简体纸书译本者如实注明繁体译名或「暂无主流简体译名」），不使用简称或缩写。
- 排除误归因记录：
  - Windsurf 在 Lenny's Podcast（2025-04-20，约 12:52）出现的 *Fall in Love with the Problem, Not the Solution* 由主持人 Lenny Rachitsky 引出介绍，并非 Varun Mohan 独立推荐。
  - Claude Code 的 Fiona Fung 在 Lenny's Podcast（2026-06-21，约 01:30:16）谈及的 *High Output Management* 由主持人用作管理书类比，嘉宾附和，不计作她独立推荐。
  - Dexter Horthy 在 The Pragmatic Engineer（2026-07-15）节目参考区列及 *Clean Code* 与 *The Pragmatic Programmer*，但已获取的第一方字幕（约 90:28）仅出现 *Refactoring: Improving the Design of Existing Code*，另两本暂不升格为本人明确推荐；他在 Heavybit 访谈中谈及 *Design Patterns: Elements of Reusable Object-Oriented Software* 属「当年读完过」并伴随反思，不计作推荐。
  - Hanson Wang 在 Sequoia Training Data（原期 2025-06-10）推荐「anything by Richard Sutton」并明确点名文章 *The Bitter Lesson*（2019），并未点名强化学习教材书名，因此归入非书载体而非书单。
  - Alexander Embiricos 在 Lenny 与 Sequoia 两次推荐 Iain M. Banks 的 *The Culture* 科幻系列，未限定单册，不擅自指定某一本。

## 二、2A：原 95 本之外的新增明确外部推荐技术书（7 本，N1–N7）

| 编号 | 完整英文书名 | 中文书名 | 作者与核验出版日期 | 推荐人 | 一手出处与推荐用途 |
|---:|---|---|---|---|---|
| N1 | *Code: The Hidden Language of Computer Hardware and Software* | 《编码：隐匿在计算机软硬件背后的语言》 | Charles Petzold（1999 / 2版 2022，电子工业出版社简体2版 2025） | Mario Zechner（Pi） | 2026-04-29 The Pragmatic Engineer（约 91:05 明确推荐，称其为别人问起工作内容时首推书）；https://newsletter.pragmaticengineer.com/p/building-pi-and-what-makes-self-modifying ；作者官网 https://charlespetzold.com/code/ 与 https://www.charlespetzold.com/blog/2022/06/Announcing-Code-2nd-Edition.html ；豆瓣 https://book.douban.com/subject/4822685 |
| N2 | *Introduction to Information Retrieval* | 《信息检索导论》 | Christopher D. Manning, Prabhakar Raghavan, Hinrich Schütze（Cambridge University Press，2008） | Chip Huyen；Latent Space | 两方独立明确推荐，强调 RAG 是有数十年积累的信息检索问题，BM25 等基础检索技术仍须掌握；Chip 资源表 https://github.com/chiphuyen/aie-book/blob/main/resources.md ；Latent Space https://latent.space/p/2025-papers/ ；官网 https://nlp.stanford.edu/IR-book |
| N3 | *Artificial Intelligence: A Modern Approach* | 《人工智能：现代方法》 | Stuart Russell, Peter Norvig（1995 / 4版 2020，Pearson） | Chip Huyen；Hamel Husain | 两方独立推荐；Chip 指向代理规划与搜索章节（`resources.md`）；Hamel 在 2025-09-25 Lenny's Podcast（约 1:39:35）推荐第二本经典教材，口述转录写作「Norvig algorithms」，节目书目标注此书；https://www.lennysnewsletter.com/p/why-ai-evals-are-the-hottest-new-skill ；官网 https://aima.cs.berkeley.edu/ 与 https://aima.eecs.berkeley.edu/translations.html |
| N4 | *Machine Learning* | 《机器学习》 | Tom M. Mitchell（McGraw-Hill，1997） | Hamel Husain | 2025-09-25 Lenny's Podcast（约 1:39:01 明确推荐），理由是简洁方法更能泛化并内化奥卡姆剃刀；https://www.lennysnewsletter.com/p/why-ai-evals-are-the-hottest-new-skill ；作者教材页 http://www.cs.cmu.edu/~tom/mlbook.html |
| N5 | *Machine Learning: A Probabilistic Perspective* | 《机器学习：概率视角》（暂无主流简体纸书译名） | Kevin P. Murphy（The MIT Press，2012） | Chip Huyen | 本人资源表明确推荐，说明其全面但较难，曾是朋友准备研究岗理论面试的常用参考；https://github.com/chiphuyen/aie-book/blob/main/resources.md |
| N6 | *AI Systems Performance Engineering: Optimizing Model Training and Inference Workloads with GPUs, CUDA, and PyTorch* | 《AI 系统性能工程》（暂无主流简体译名） | Chris Fregly（O'Reilly Media，电子版 2025-11-11 / 纸书 2025-12-16，1062 页） | Philip Kiely（Baseten） | 2026-02 *Inference Engineering* Appendix B 开头明确选出的三本外部继续学习推荐之一，聚焦 GPU、CUDA 与 PyTorch 训推性能优化；https://www.baseten.co/inference-engineering/book/appendix-b-recommended-reading/ ；O'Reilly https://www.oreilly.com/library/view/ai-systems-performance/9798341627772/ |
| N7 | *The Site Reliability Workbook: Practical Ways to Implement SRE*（仅限 Monitoring 章节） | 《站点可靠性工作手册》（暂无主流简体纸书译名，社区常译此名） | Betsy Beyer, Niall Richard Murphy, David K. Rensin, Kent Kawahara, Stephen Thorne（O'Reilly Media，2018-07） | Chip Huyen | 本人资源表仅指定 Monitoring 监控章节作为 AI 应用架构与反馈的延伸阅读，不扩大为整本强推；https://github.com/chiphuyen/aie-book/blob/main/resources.md ；O'Reilly https://www.oreilly.com/library/view/the-site-reliability/9781492029496 |

## 三、2B：原 95 本之外的历史外部推荐与主题延伸技术书（9 本，E1–E9）

| 编号 | 完整英文书名 | 中文书名 | 作者与核验出版日期 | 归因来源与层级边界 |
|---:|---|---|---|---|
| E1 | *The Elements of Statistical Learning: Data Mining, Inference, and Prediction* | 《统计学习基础：数据挖掘、推理与预测》 | Trevor Hastie, Robert Tibshirani, Jerome Friedman（2001 / 2版 2009） | Sebastian Raschka 早年 ML 学习路线 FAQ 历史推荐（页面仍提及花书将于 2016 出版，非 2026 新推）；https://sebastianraschka.com/faq/docs/ml-curriculum.html |
| E2 | *Pattern Recognition and Machine Learning* | 《模式识别与机器学习》 | Christopher M. Bishop（2006） | Sebastian Raschka 早年 FAQ 历史推荐，与 E1、E3 并列为深化理论选项；https://sebastianraschka.com/faq/docs/ml-curriculum.html |
| E3 | *Pattern Classification* | 《模式分类》 | Richard O. Duda, Peter E. Hart, David G. Stork（2版 2000） | Sebastian Raschka 早年 FAQ 历史推荐；https://sebastianraschka.com/faq/docs/ml-curriculum.html |
| E4 | *Introduction to Data Mining* | 《数据挖掘导论》 | Pang-Ning Tan, Michael Steinbach, Anuj Karpatne, Vipin Kumar（2005 / 2版 2018） | Sebastian Raschka 早年 FAQ 历史推荐，强调数据处理与机器学习之外的解法；https://sebastianraschka.com/faq/docs/ml-curriculum.html |
| E5 | *Deep Learning with PyTorch* | 《PyTorch 深度学习实战》 | Eli Stevens, Luca Antiga, Thomas Viehmann（Manning，2020） | Sebastian Raschka 2021 独立书评明确推荐给初学者（本人声明无利益关联、未获赠书）；https://sebastianraschka.com/blog/2021/pytorch-deeplearning-review.html ；豆瓣阅读 https://read.douban.com/ebook/411969803 |
| E6 | *Interpretable Machine Learning: A Guide for Making Black Box Models Explainable* | 《可解释机器学习》（在线开源书，暂无主流统一简体纸书译名） | Christoph Molnar（2019 / 2版 2022） | Sebastian Raschka 2020 独立书评明确推荐，聚焦表格数据、监督学习与可解释性；https://sebastianraschka.com/blog/2020/interpretable-ml-1.html |
| E7 | *Programming Massively Parallel Processors: A Hands-on Approach* | 《大规模并行处理器编程实战》 | Wen-mei W. Hwu, David B. Kirk, Izzat El Hajj（Elsevier，4版 2022-05-28 / 2022-08-04，官方商店已列更新版本） | Philip Kiely *Inference Engineering* Appendix B 主题延伸书目（非开头三本首选）；https://www.baseten.co/inference-engineering/book/appendix-b-recommended-reading/ ；Elsevier https://shop.elsevier.com/books/programming-massively-parallel-processors/hwu/978-0-323-91231-0 |
| E8 | *CUDA by Example: An Introduction to General-Purpose GPU Programming* | 《GPU 高性能编程 CUDA 实战》 | Jason Sanders, Edward Kandrot（2010） | Philip Kiely *Inference Engineering* Appendix B 主题延伸书目；https://www.baseten.co/inference-engineering/book/appendix-b-recommended-reading/ |
| E9 | *Professional CUDA C Programming* | 《CUDA C 编程权威指南》 | John Cheng, Max Grossman, Ty McKercher（2014） | Modal GPU Glossary 团队在 README 中说明为连接硬件与性能知识而实际购读，属于团队使用记录，非个人公开推荐；https://modal.com/gpu-glossary/readme |

## 四、2C：原 95 本之外的新时代作者自著与厂商在线教材（5 本，S1–S5，单列标注利益归属）

| 编号 | 完整英文书名 | 中文书名 | 作者 / 出版方与年份 | 利益与归属核验 |
|---:|---|---|---|---|
| S1 | *Build a Reasoning Model (From Scratch)* | 《从零构建推理模型》（暂无主流简体译名） | Sebastian Raschka（Manning，2026-06） | 作者本人书页明确自荐，购买链接含联盟推广参数；https://sebastianraschka.com/books/ ；Manning https://www.manning.com/books/build-a-reasoning-model-from-scratch |
| S2 | *Evals for AI Engineers* | 《面向 AI 工程师的评测》（暂无主流简体译名） | Shreya Shankar, Hamel Husain（2026；O'Reilly 书页 403，以合著者主页状态为准） | 合著者自有书，与 Maven US$4,500 付费课程协同推广；https://www.sh-reya.com/ ；https://maven.com/parlance-labs/evals |
| S3 | *Inference Engineering* | 《推理工程》（暂无主流简体译名） | Philip Kiely（Baseten Books，2026-02，免费开源） | 推理云厂商出版的自有免费教材，兼具教育与品牌推广作用；https://www.baseten.co/inference-engineering/ |
| S4 | *The Ultra-Scale Playbook: Training LLMs on GPU Clusters* | 《超大规模训练手册》（暂无主流简体译名） | Hugging Face 训练团队（2025，免费在线长篇教材） | 作者按书籍体例组织的开源平台自有在线书，配套 `Picotron` 教育实现与 `Nanotron` 生产实现；https://huggingface.co/spaces/nanotron/ultrascale-playbook/raw/main/src/index.html |
| S5 | *The Smol Training Playbook* | 《Smol 训练手册》（暂无主流简体译名） | Hugging Face 训练团队（Loubna Ben Allal、Lewis Tunstall、Nouamane Tazi、Elie Bakouch、Clémentine Fourrier、Leandro von Werra、Thomas Wolf 等，2025-10-30，免费在线长篇教材） | 开源平台自有在线书，聚焦公开论文常隐去的失败、调试、消融与基础设施；https://huggingfacetb-smol-training-playbook.hf.space/ |

## 五、2D：新时代高频跨界非工程书与科幻参考（17 本，独立专栏，不混入技术书单）

| 分组 | 完整英文书名 | 中文书名 | 作者与核验出版年 | 新时代推荐人与一手出处 |
|---|---|---|---|---|
| 风险与复杂系统 | *The Black Swan: The Impact of the Highly Improbable* | 《黑天鹅：如何应对不可预知的未来》 | Nassim Nicholas Taleb（2007 / 2版 2010） | Dax Raad（OpenCode，2026-05-27，https://newsletter.pragmaticengineer.com/p/opencode ）；Harjot Gill（CodeRabbit，2026-11，https://newsletter.pragmaticengineer.com/p/software-factories-and-code-reviews ）双重独立推荐；出版社 https://www.penguinrandomhouse.com/books/176226/the-black-swan-second-edition-by-nassim-nicholas-taleb/ |
| 风险与复杂系统 | *Skin in the Game: Hidden Asymmetries in Daily Life* | 《非对称风险：风险共担，应对现实世界中的不确定性》 | Nassim Nicholas Taleb（2018，中信出版社简体版 2019） | Dax Raad（OpenCode，2026-05-27 字幕约 78:04 明确推荐，谈其对涌现与由下而上系统理解的影响）；https://newsletter.pragmaticengineer.com/p/opencode ；豆瓣 https://book.douban.com/subject/30417612 |
| 风险与复杂系统 | *Scale: The Universal Laws of Growth, Innovation, Sustainability, and the Pace of Life in Organisms, Cities, Economies, and Companies* | 《规模：复杂世界的简单法则》 | Geoffrey West（2017） | Andrej Karpathy（2025-10-17 Dwarkesh 访谈约 2:14:58 明确推荐，联系物理建模与抓一阶项）；https://www.dwarkesh.com/p/andrej-karpathy |
| 风险与复杂系统 | *Complex Adaptive Systems: An Introduction to Computational Models of Social Life* | 《复杂适应系统：社会生活计算模型导论》 | John H. Miller, Scott E. Page（Princeton University Press，2007） | Chip Huyen（2025-02-05 The Pragmatic Engineer 约 1:10:02 明确推荐，帮助思考系统与社会动态）；https://newsletter.pragmaticengineer.com/p/ai-engineering-with-chip-huyen |
| 风险与复杂系统 | *The Selfish Gene* | 《自私的基因》 | Richard Dawkins（1976） | Chip Huyen（2025-02-05 与 2025-10-23 两次访谈均明确推荐）；https://newsletter.pragmaticengineer.com/p/ai-engineering-with-chip-huyen ；https://www.lennysnewsletter.com/p/al-engineering-101-with-chip-huyen |
| 科技史与产业 | *The Idea Factory: Bell Labs and the Great Age of American Innovation* | 《创意工厂：贝尔实验室与美国创新的伟大时代》 | Jon Gertner（Penguin，2012-03-15） | Varun Mohan（Windsurf，2025-05-07 The Pragmatic Engineer 约 01:26:28 回答推荐书问题时本人明确推荐；同场 13:41 提及读过 *Show Stopper!*）；https://newsletter.pragmaticengineer.com/p/building-windsurf-with-varun-mohan |
| 科技史与产业 | *Apple in China: The Capture of the World's Greatest Company* | 暂无主流简体译名（台版：《苹果在中国》） | Patrick McGee（Simon & Schuster，2025-05；台湾商业周刊繁体版 2025-12-04） | Chip Huyen（2026-06-09 SuperDataScience 明确推荐）、Sherwin Wu（2026-02-12 Lenny 原页）、Shreya Shankar（2025-09-25 约 1:38:30 表示正在读并正面推荐）；https://www.superdatascience.com/podcast/sds-999-whats-left-to-build-when-software-is-free-with-chip-huyen ；https://www.tenlong.com.tw/products/9786267678817 |
| 科技史与产业 | *How Asia Works: Success and Failure in the World's Most Dynamic Region* | 《亚洲大趋势》 | Joe Studwell（Grove Press，2013） | Cat Wu（Claude Code，2026-04-23 Lenny 约 01:15:34 本人直接推荐）；https://www.lennysnewsletter.com/p/how-anthropics-product-team-moves |
| 科技史与产业 | *The Technology Trap: Capital, Labor, and Power in the Age of Automation* | 《技术陷阱：从工业革命到 AI 时代，技术创新下的资本、劳动与权力》 | Carl Benedikt Frey（Princeton University Press，2019） | Cat Wu（Claude Code，2026-04-23 Lenny 本人直接推荐）；https://www.lennysnewsletter.com/p/how-anthropics-product-team-moves |
| 科技史与产业 | *Paved Paradise: How Parking Explains the World* | 暂无主流简体译名 | Henry Grabar（2023） | Chip Huyen（2026-06-09 SuperDataScience 约 1:05:17–1:07:26 明确推荐，以停车与自动驾驶把城市当作系统理解）；https://www.superdatascience.com/podcast/sds-999-whats-left-to-build-when-software-is-free-with-chip-huyen |
| 管理与组织 | *High Output Management* | 《格鲁夫给经理人的第一课》 / 《高产出管理》 | Andrew S. Grove（1983） | Lauren Tan（`poteto`，2026-11-30 X 原帖明确推荐用于管理多代理："you can learn a lot about managing agents by reading High Output Management"，https://x.com/poteto/status/2127525487660683349 ）；Nick Turley（OpenAI，2025-08-09 Lenny 原页，https://www.lennysnewsletter.com/p/inside-chatgpt-nick-turley ） |
| 管理与组织 | *The Goal: A Process of Ongoing Improvement* | 《目标：简单而有效的常识管理》 | Eliyahu M. Goldratt, Jeff Cox（1984） | Mike Krieger（Anthropic CPO，2025-06-05 Lenny 原页明确推荐，https://www.lennysnewsletter.com/p/anthropics-cpo-heres-what-comes-next ）；Dexter Horthy 在 2026-07-15 访谈中论述引用 |
| 心智与意识 | *I Am a Strange Loop* | 《我是个怪圈》 | Douglas R. Hofstadter（2007） | Amjad Masad（Replit，2025-05-03 Turing Post 回答影响最深的书时点名，并提及 *Gödel, Escher, Bach: An Eternal Golden Braid*《哥德尔、埃舍尔、巴赫：集异璧之大成》）；https://www.turingpost.com/p/amjad |
| 科幻高频共识 | *The Culture* 系列 | 《文明》系列 | Iain M. Banks（1987 起） | Alexander Embiricos（OpenAI Codex，2025-06-10 Sequoia 与 2025-12-14 Lenny 两次首推，未限定单册）；https://sequoiacap.com/podcast/training-data-openai-codex ；https://www.lennysnewsletter.com/p/why-humans-are-ais-biggest-bottleneck |
| 科幻高频共识 | *A Fire Upon the Deep* | 《深渊上的火》 | Vernor Vinge（1992） | Boris Cherny（2026-02-19）、Alexander Embiricos（2025-12-14）、Nick Turley（2025-08-09）三人独立推荐 |
| 科幻高频共识 | *Neuromancer* | 《神经漫游者》 | William Gibson（1984） | Tibo Sottiaux（OpenAI，2026-10-04 Lenny 原页唯一推荐书）；https://www.lennysnewsletter.com/p/openais-head-of-chatgpt-were-entering |
| 科幻高频共识 | *Stories of Your Life and Others* / *Exhalation* | 《你一生的故事》 / 《呼吸》 | Ted Chiang（2002 / 2019） | Andrej Karpathy 个人科幻书页将两本标为 "Required reading"（https://karpathy.ai/books.html ，未标推荐日期）；Emmanuel Ameisen（Anthropic，2026-10-18 Lenny）推荐前一本 |

## 六、2E：与本仓既有 95 本旧时代书单重合或出现分裂的条目（11 本）

对应基线文件：`wiki/software-fundamentals-reading/ai-era-fundamentals-book-list.md`

1. **#2 *Refactoring: Improving the Design of Existing Code*（《重构：改善既有代码的设计》）**：Dexter Horthy（HumanLayer，2026-07-15 字幕约 90:28）明确推荐；https://newsletter.pragmaticengineer.com/p/context-engineering-with-dex-horthy ；作者官网 https://martinfowler.com/books/refactoring.html
2. **#4 *The Pragmatic Programmer*（《程序员修炼之道》）**：Emmanuel Goossaert（2026-10-29 本仓 raw）明确引用 tracer bullets 概念。
3. **#5 *Designing Data-Intensive Applications*（《数据密集型应用系统设计》）**：Philip Kiely *Inference Engineering* Appendix B 主题延伸书目（上轮 Simon Willison 已计入）。
4. **#19 *The Mythical Man-Month: Essays on Software Engineering*（《人月神话》）**：**跨代际正面分裂**——OpenAI Sherwin Wu（2026-02-12 Lenny 原页 https://www.lennysnewsletter.com/p/engineers-are-becoming-sorcerers ）明确推荐；Claude Code Thariq Shihipar（2026-07-21 Simon Willison 访谈 https://simonwillison.net/2026/Jul/21/cat-and-thariq/ ）则直接反对「绝不重写」信条："All the Mythical Man-Month stuff — never rewrite — I'm pro-rewriting now. If you have a good test suite — and I think the rewrite actually forces you to make sure you have a good test suite"，并举 Anthropic 内部用 Rust 重写 Bun 上线为例。
5. **#23 *Site Reliability Engineering: How Google Runs Production Systems*（《SRE：Google 运维解密》）**：Philip Kiely Appendix B 主题延伸书目；Dexter Horthy 论述引用。
6. **#27 *Functional Programming in Scala*（《Scala 函数式编程》）**：Boris Cherny（Claude Code，2026-02-19 Lenny 原页与 2026-03-04 The Pragmatic Engineer 均确认推荐，上轮已录）。
7. **#40 *AI Engineering: Building Applications with Foundation Models*（《AI 工程：大模型应用开发实战》）**：Philip Kiely（Baseten，2026-02 Appendix B）作为外部三本首选推荐之一（上轮由 Addy Osmani 与 Gergely Orosz 推荐）。
8. **#46 *Structure and Interpretation of Computer Programs*（《计算机程序的构造和解释》）**：OpenAI Sherwin Wu（2026-02-12 Lenny 原页）明确推荐（`lennysbooks.com` 漏录，已由原始节目页核实）。
9. **#56 *Build a Large Language Model (From Scratch)*（《从零构建大语言模型》）**：Philip Kiely（Baseten，2026-02 Appendix B）作为外部三本首选推荐之一。
10. **#57 *Deep Learning*（《深度学习（花书）》）**：Sebastian Raschka 历史推荐；Philip Kiely Appendix B 主题延伸书目。
11. **#69 *The Design of Everyday Things*（《设计心理学》）**：OpenAI Nick Turley（2025-08-09）、Ian Silber（2026-08-16，原页唯一推荐书）、Peter Deng（2025-06-22）三人独立明确推荐（上轮仅 Hillel Wayne 提及）。

## 七、4 类 18 项非书学习载体核验摘录

### 1. 小型可读源码与实验闭环（5 项）

1. **`micrograd` / `nanochat` / `autoresearch`** — Andrej Karpathy（2020–2026）：在 Dwarkesh 2025-10-17 访谈与 2026 `autoresearch` 仓库中以极小真实实现与自动验证闭环理解核心机制；https://github.com/karpathy/autoresearch ；https://www.dwarkesh.com/p/andrej-karpathy
2. **`Mini-SGLang`** — LMSYS（Ziyi Xu、Lianmin Zheng，2025-12-17）：约 5,000 行教学级推理引擎实现，Lianmin Zheng 明确说明工业推理引擎太复杂妨碍学习与实验，推出精简实现供探索；https://www.lmsys.org/blog/2025-12-17-minisgl/ ；https://x.com/lm_zheng/status/2001422266769510435 ；https://github.com/sgl-project/mini-sglang
3. **`Picotron` / `Nanotron`** — Hugging Face 训练团队（2025）：分别作为分布式训练的教育实现与生产实现，配可复现训练效率测量；https://huggingface.co/spaces/nanotron/ultrascale-playbook/raw/main/src/index.html
4. ***How to Build an Agent*** — Thorsten Ball（Sourcegraph Amp，2025-04-15）：直接动手从零写编码代理的实战教程；https://ampcode.com/notes/how-to-build-an-agent
5. ***The Harness Playbook*（含 *Elastic Speculative Slots* TLA+ 规约）** — Can Bölük（Stencil Labs / OMP，2026-09-02）：以系统软件视角设计代理 harness 并附完整 TLA+ 状态机与安全性定理；https://stencil.so/blog/harness-playbook

### 2. 一线工程指南与模型卡（5 项）

6. ***Building Effective Agents* / *Effective Context Engineering for AI Agents* / *Demystifying Evals for AI Agents*** — Anthropic Engineering（2024–2026）：代理设计模式、上下文预算与评测指南（注意原文提示部分工具例证在 2024 后有更新）；https://www.anthropic.com/research/building-effective-agents ；https://www.anthropic.com/research/effective-context-engineering-for-ai-agents ；https://www.anthropic.com/research/demystifying-evals-for-ai-agents
7. **Claude 3.5 Sonnet Model Card Addendum** — Anthropic（2024）：Cline 联合创始人 Saoud Rizwan 在 2025-07-31 Latent Space 访谈（05:37）证实是阅读该模型卡附录中的 agentic coding 部分直接触发最初产品构想；https://latent.space/p/cline/
8. ***Harness Engineering*** — OpenAI（Ryan Lopopolo，2026-02-11）：把仓库作为记录系统、建立代理可读反馈与架构约束、试验代理互审；https://openai.com/index/harness-engineering/
9. ***Don't Build Multi-Agents* 与 *Multi-Agents: What's Actually Working*** — Cognition（Walden Yan，2025-06-12 与 2026-04-22）：前后演化的上下文与隐含决策一致性工程原则；https://cognition.com/blog/dont-build-multi-agents ；https://cognition.com/blog/multi-agents-working
10. ***12-Factor Agents* 与 *Advanced Context Engineering for Coding Agents*** — HumanLayer（Dexter Horthy，2025-04-03 与 2025-08-29）：主张可靠代理本质是常规软件加受控状态、上下文与人工检查点；https://www.humanlayer.com/blog/12-factor-agents ；https://www.humanlayer.dev/blog/advanced-context-engineering

### 3. 经典短文、实验室模型报告与分期论文参考列表（5 项）

11. ***The Bitter Lesson*** — Richard Sutton（2019）：OpenAI Codex 研究员 Hanson Wang（Sequoia 2025-06-10）明确点名并笑称团队每天重读；http://www.incompleteideas.net/IncIdeas/BitterLesson.html ；https://sequoiacap.com/podcast/training-data-openai-codex
12. **Gopher / InstructGPT / Llama 3 实验室技术报告与 LoRA 论文** — DeepMind / OpenAI / Meta / Microsoft：Chip Huyen 资源表明确选出的三篇模型训练报告与必读论文；https://github.com/chiphuyen/aie-book/blob/main/resources.md ；InstructGPT https://arxiv.org/abs/2203.02155 ；The Instruction Hierarchy https://arxiv.org/abs/2404.13208
13. ***The 2025 AI Engineer Reading List*** — Latent Space（2024-12-27 首发，含 2025 持续增补）：约 50 个阅读单元，混放论文组、模型报告、实战教程与书籍，覆盖十个领域；2026-01-23 *Scaling without Slop* 说明仍在维护但前沿细节减少公开导致列表渐滞后；https://latent.space/p/2025-papers/ ；https://latent.space/p/2026/
14. **2025–2026 分期 LLM 研究论文参考列表** — Sebastian Raschka（2025-07-01 上半年 200+ 篇、2025 下半年、2026-06-06 1–5 月列表）：作者声明是为写作、代码与课程沉淀的工作参考库，只详读其中一部分，2026 公开部分挑 Nemotron 3 Super 报告为该节重点；https://magazine.sebastianraschka.com/p/llm-research-papers-2025-list-one ；https://magazine.sebastianraschka.com/p/llm-research-papers-2026-part1
15. ***Language Modeling Reading List*（51 项）** — Eugene Yan（2024-01-07 首发，持续维护）：源自每周基础论文讨论小组，附一句要点说明；https://eugeneyan.com/writing/llm-reading-list.md ；另含 Graham Neubig 2024-12-25 演讲中 8 篇必读 Agent 论文（https://latent.space/p/2024-agents/ ）

### 4. 真实错误分析、评测工具与高校学术校准（3 项）

16. ***Field Guide to Rapidly Improving AI Products* 与 Evals Skills** — Hamel Husain & Shreya Shankar（2025–2026）：先看真实 traces、做错误分析与人工标注，再校准评测器，并将方法封装成编码代理可执行技能；https://hamel.dev/blog/posts/field-guide/ ；https://hamel.dev/blog/posts/evals-skills/
17. **Aider tree-sitter lint 与推理/编辑分离系列实验** — Paul Gauthier（2024-05-22 与 2024-09-26）：用语法树 lint 错误反馈与受控基准量化编辑策略；https://paulg.info/2024/05/22/linting/ ；https://paulg.info/2024/09/26/architect/
18. **高校课程讲稿、形式证明评测与长程软件工程论文** — UMD Fall 2026 CMSC389A 客座讲稿（Bill Pugh，2026-09-29，主讲教授 Anwar Mamat，https://www.cs.umd.edu/class/fall2026/cmsc389A/slides/bill-pugh-gesu-lecture.pdf ）、Stanford *AI Coding Benchmarks Need Proofs, Not Just Tests*（https://cs.stanford.edu/~daneshva/publications/ai-coding-benchmarks-need-proofs-not-just-tests.pdf ）、SWE-agent 论文（https://arxiv.org/abs/2405.15793 ）与 John Yang CodeClash 访谈（2025-12-31，https://latent.space/p/state-of-code-evals-after-swe-bench/ ）、Alfonso Fuggetta `arXiv:2610.10226`（2026-10-07 / 2026-10-11）与 Christoph Treude `arXiv:2611.04383`（2026-11-03，https://arxiv.org/abs/2611.04383 ）
