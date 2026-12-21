# Thoughtworks 与中文社区的非书学习载体及 AI 时代立场

> Sources: 周志明（ai.icyfenix.cn，2026）；宫文学、林晓斌、许式伟（极客时间）；西邮 Linux 兴趣小组；柴树杉（chai2010）；徐昊；胡皓（2021-03-31）；Birgitta Böckeler（2026-02-17、2026-04-02、2026-08-10）；Ken Mugrage（2026-02-20）；Adam Tornhill（2026-09-03）；Martin Fowler（2015-06-03）；Thoughtworks Perspectives #36（2025-05）；Steve Jones（2026-01-22）；黄峰达（2025-03-18）；Ben Morris（核验日期 2026-12-21）
> Raw: [读书选材分类方案、非书学习载体与 Thoughtworks 社区 AI 时代观点核验记录](../../raw/software-fundamentals-reading/2026-12-21-reading-taxonomy-design-and-ai-era-commentary.md); [中文原创技术书与 Thoughtworks 中国社区作者书目核验记录](../../raw/software-fundamentals-reading/2026-12-21-cn-native-tech-books-bibliography.md)
> Updated: 2026-12-21

## Overview

本文收录这一轮发现的 16 个非书条目（P1–P16）：8 个中文课程、专栏和在线书（P1–P8），8 篇 AI 时代的文章（P9–P16）。它们不应混入图书数量。Thoughtworks 社区在 AI 时代的公开看法不是一套统一教义：Böckeler、Mugrage、Tornhill 对"智能体是否应逐步做 TDD"给出了不同实验和立场，共同点是都保留测试，分歧在测试由谁写、写在哪一层。对应的书目见 [全量清单](cn-native-and-thoughtworks-book-catalog.md)。

## 一、中文课程、专栏与在线书（P1–P8）

| ID | 作品 | 作者／平台 | 日期 | 标记与说明 |
|---|---|---|---|---|
| P1 | 《设计机器学习应用系统》 | 周志明／ai.icyfenix.cn | 2026-03-24 仓库初始提交；介绍页 2026-07-24 更新 | [single-source]；写作开始日、网站上线日均 [unknown]；进行中，不当作已完成书籍 |
| P2 | 《编译原理之美》 | 宫文学／极客时间 | 2019-08-14 上线 | [likely]；日期依据搜索摘录，直读遇 HTTP 451；付费专栏／课程，不是纸书 |
| P3 | 《MySQL实战45讲》 | 林晓斌（网名丁奇）／极客时间 | 2018-11-12 开篇发布 | [likely]；日期未从官方页直读；付费专栏，不要直接计入图书数 |
| P4 | 《许式伟的架构课》 | 许式伟／极客时间 | 2019-04 | [single-source]；确认到月，具体上线日 [unknown]；付费专栏 |
| P5 | Linux 网络编程培养计划 | 西邮 Linux 兴趣小组 | 2025-02-28 页面更新 | [single-source]；日期是该页面更新日，不是整个计划的创建日期；课程、项目和自检任务 |
| P6 | 《µGo语言实现——从头开发一个迷你语言编译器》 | 柴树杉（chai2010）／凹语言、GitHub Pages | 2021-11-03 初始提交 | [likely]；首次正式发布日 [unknown]，提交不等于上线 |
| P7 | 《徐昊 · AI时代的软件工程》 | 徐昊／极客时间 | 2024-03-11 开篇发布 | [single-source]；直读返回 HTTP 451，正式上线日 [unknown]；强调把业务知识、架构决策和测试策略提供给模型 |
| P8 | 《8x Flow 业务建模法（一）：你能分清业务和领域吗？》 | 胡皓／个人博客 | 2021-03-31 发布 | [single-source]；文章作者是胡皓，方法由徐昊研究设计，不等同徐昊原文；质疑"微服务必用领域驱动设计、必做事件风暴"的套路化 |

## 二、AI 时代文章（P9–P16）

| ID | 文章 | 作者 | 日期 | 观点要点与边界 |
|---|---|---|---|---|
| P9 | *Harness engineering for coding agent users* | Birgitta Böckeler | 2026-04-02 | 把工程严谨性转为给智能体的事前指引和事后反馈传感器；功能行为是否正确仍不能只靠 AI 自己生成的测试套件解决；较早的 *Harness Engineering - first thoughts* 发表于 2026-02-17 |
| P10 | *TDD inside the agent loop - theater or actual value?* | Birgitta Böckeler | 2026-08-10 | 小规模探索中让智能体使用或不使用 TDD，模型评审和变异测试未显示出明确优势，她个人停止强制智能体测试先行，但继续重视回归测试和重构；样本小、任务是较小的全新业务逻辑，质量主要由另一个模型评审，不证明人类 TDD 无效 |
| P11 | *Where does the rigor go?* | Ken Mugrage | 2026-02-20 | 报道有人类先写测试、AI 再实现的实践者获得较好结果；与 P10 并非同一实验条件，没有足够证据推出普遍胜负 |
| P12 | *Practices I Abandoned with Agents: An Ode to Test-Driven Development* | Adam Tornhill | 2026-09-03 | 放弃让智能体逐个执行传统 TDD 小步，转而强调高层验收测试；并未放弃测试 |
| P13 | *Monolith First* | Martin Fowler | 2015-06-03 | 主张许多新系统先从单体开始：微服务有额外成本、初期边界不稳定 |
| P14 | *Perspectives* #36：*AI-first software engineering: Development, evolved* | Birgitta Boeckeler、Alessio Ferri、Martin Fowler | 2025-05；具体日 [unknown] | 三人列为 contributors，未称共同执笔作者；Fowler 仍强调小步增量、业务与用户反馈、模块边界和良好代码，AI 可以加速反馈环，也可能放大已有坏代码 |
| P15 | *AI killed the Agile Manifesto* | Steve Jones | 2026-01-22 | 认为智能体时代需要更明确的工具、上下文、文档与边界，质疑《敏捷宣言》的优先次序，但仍认同技术卓越、简单性和反馈；这是立场，不是"敏捷已死"的实证证明；抓取元数据另出现 1 月 26 日，含义未确认 |
| P16 | 《AI 辅助研发的 2024 年的 6 个实践感受与思考》 | 黄峰达（Phodal） | 2025-03-18 | AI 输出需要可验证的测试数据、代码审查和架构治理；业务知识、内部流程和工程能力仍是落地瓶颈；效率数字是个人及团队经验，不是可推广的独立实验结论；2025 年发表、回顾 2024 年的总结，是否为所指文章 [unknown] |

黄峰达另有两篇个人博客的 2025 年度总结（2025-12-29、2025-12-30），未确认对应的掘金页面，不将其冒充为掘金原文。

## 三、立场对照与反方

- **P10、P11、P12 三篇不能直接比胜负**：Böckeler 测的是智能体在循环内自己做 TDD；Mugrage 报道的是人先写测试、AI 再实现；Tornhill 放弃逐步 TDD 但保留高层验收测试。实验条件不同，共同点是都没有放弃测试。
- **"Thoughtworks 一律鼓吹微服务"不成立**：Fowler 早在 2015 年（P13）即主张许多新系统先从单体开始；中国社区的胡皓也明确反对领域驱动设计与事件风暴的银弹化（P8）。
- **利益关系**：Ben Morris 明确批评技术雷达有时也像咨询营销工具。[likely] 推断。没有找到证据证明这些书专为导流而刻意隐藏关键知识，一般利益冲突不能升级成对特定作者的不当动机指控。
- **中文作者的 AI 立场**：周志明 2026 认为并非每个程序员都需要推导注意力或反向传播，其开放文档面向希望从"会使用"走向"理解机制并能设计系统"的工程师；邹欣 2026 主张读正文建立框架，再独立练习、讨论并应用；复旦大学彭鑫 2026 鼓励用 AI，但要求解释并手工修改代码，这是教学者观察，不是受控实验结论。均为 [single-source]。
- **8 组反向查询**（TDD 不再必要的批评、敏捷是否过时、单体优先、领域驱动设计过度设计、咨询偏向、两本书的出版状态、张逸履历）均已记录在 raw 的反向查询表中，没有找到推翻上述表述的材料。

## 四、验证边界

- 徐昊课程页直读返回 HTTP 451，观点来自搜索索引，未能完整直读课程；极客时间部分页面直读被 HTTP 451 阻挡，Tavily 搜索因额度限制不可用。
- 未查到的正式发布或写作开始日未作推定。

## See Also

- [软件工程基本功选材全量分类索引（224 条主记录，覆盖全部 222 项）](classified-master-reading-index.md) — 跨全部三批书单与非书载体的统一主题、技术层次与年份总索引
- [中文原创技术书与 Thoughtworks 相关书目全量清单](cn-native-and-thoughtworks-book-catalog.md)
- [Thoughtworks 中国《读书雷达》历史、点名书目与全球书籍](thoughtworks-reading-radar-history-and-books.md)
- [读书选材分类方案：浅目录、分面与按需视图](reading-list-classification-scheme.md)
- [AI 时代新锐人物全量书单与非书学习载体清单](new-era-builders-reading-and-learning-catalog.md)
