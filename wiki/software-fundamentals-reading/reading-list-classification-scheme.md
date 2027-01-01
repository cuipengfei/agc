# 读书选材分类方案：浅目录、分面与按需视图

> Sources: Glushko（*The Discipline of Organizing*，第四专业版）；Nielsen Norman Group（*Taxonomy 101*）；Usman 等（2017）；Diátaxis 官方；Thoughtworks Technology Radar FAQ 与第 34 期；Raspberry Pi Foundation；Adler、Van Doren；Bergman 等；Civan 等；Toby Ord；Christian Tietze（核验日期 2026-12-21）；个人待读池毕业增补核验记录（2026-12-27）；Software Architecture Metrics（W17）书目核验记录（2026-12-30）；Moral Mazes（W18）书目核验记录（2027-01-01）
> Raw: [读书选材分类方案、非书学习载体与 Thoughtworks 社区 AI 时代观点核验记录](../../raw/software-fundamentals-reading/2026-12-21-reading-taxonomy-design-and-ai-era-commentary.md); [个人待读池（wishlist）16 本专著毕业入主书架核验记录（W1–W16）](../../raw/software-fundamentals-reading/2026-12-27-wishlist-books-graduation-bibliography.md); [Software Architecture Metrics（W17）书目核验与 Architecture as Code ISBN 载体对照](../../raw/software-fundamentals-reading/2026-12-30-software-architecture-metrics-and-aac-isbn-bibliography.md); [Moral Mazes（W18）书目核验记录](../../raw/software-fundamentals-reading/2027-01-01-moral-mazes-bibliography.md)
> Updated: 2027-01-01

## Overview

选书池现涵盖英文老派、AI 时代新锐、中文原创、Thoughtworks 社区以及个人增补书目（共 206 个书目编目项与 34 个非书学习载体，合计 240 项；按一作品一主记录展开 `C5` 与 `C28` 后共 242 条主记录），混着纸书、在线书、专栏、文章和源码仓库。本库采纳 **8 个浅主题目录 + 5 个分面标签 + 年份元数据 + 按需视图** 方案，并以 **出版／发布时间（旧 ↔ 新） × 技术层次（底层 ↔ 上层）** 作为挑书四象限的默认坐标轴；四象限与雷达仅作候选选书视图，不当作全量目录。分面增加检索入口的同时也增加维护成本，各项上限均为试用设定，未在本库实测。[likely] 推断。

## 为什么不只用四象限或雷达

- 读书雷达自己改过三次分类：编者说旧四象限"已经很难再覆盖新的选择"，又承认有书被"牵强置于"不合适的分类，见 [读书雷达历史](thoughtworks-reading-radar-history-and-books.md)。
- Technology Radar 不是全量目录：FAQ 规定条目默认只出现一版，除非环位变化；2017 年制作文章提到目标"约 100 个"，但第 34 期已列到第 118 项，所以 100 不是硬上限。
- 环位会把争议压成一个等级，雷达也不表达依赖和替代关系。

## 四种方案对照

| 方案 | 150–250 条规模 | 选书速度 | 维护成本 | 非书资源 | 依赖、替代与争议 |
|---|---|---|---|---|---|
| 二维四象限 | 可概览，但格内逐渐拥挤 | 已知两轴时快 | 低；边界判定需讨论 | 可放入，但轴未必适配 | 不直接表达；争议需另记 |
| 雷达：象限＋环 | 适合精选快照，不适合代替全量档案 | 快速看优先级 | 中；环位要复评 | 可以纳入，需自定义含义 | 不直接表达；环位会压缩争议 |
| 单一主题目录树 | 规模可用 | 熟悉目录时快，跨主题需搜索 | 初期低；跨主题归属有摩擦 | 可以纳入 | 要靠附加链接或文字 |
| 浅目录＋分面＋视图 | 适合异构集合，字段过多会反噬 | 组合筛选方便；未证明实际更快 | 中，取决于字段和治理 | 以"载体"区分即可 | 须额外记录关系与争议，分面本身不会生成它们 |

这些是结构能力和使用情境的比较，不是速度基准。反证很重要：Bergman 等在 Gmail 和 Windows 7 场景中发现参与者更偏好文件夹，受控检索任务中标签的成功率和速度较差；Civan 等则报告两种方式各有优劣。不能预设标签一定更快。

## 支撑证据与边界

- **分面分类**：Glushko 主编的 *The Discipline of Organizing* 第四专业版第 54 章指出，可按任意顺序组合属性，也可省略不适用的分面，适合异构资源；NN/g 区分了后台分类、可见导航和内容模型，并提醒分类需要持续治理。[verified]
- **软件工程分类研究**：Usman 等 2017 年研究了 270 项原始研究；摘要称许多分类的设计决策描述不足、后续扩展或修订较少。它支持"记录用途并定期检验"，不证明分面一定优于目录树。[single-source]，全文被访问限制。
- **Diátaxis** 区分教程、操作指南、参考、解释四种文档需求；官方明确说它是指南，不必先建立四个空目录。一本书同时讲概念和实践时，强制只选一格会丢信息。[single-source]
- **学习路径与阅读方式是另外两层**：Raspberry Pi Foundation 的学习图以概念和技能为节点，区分必要前置与有帮助但非必要的连接；Adler 和 Van Doren 的《如何阅读一本书》区分基础、检视、分析和主题阅读。[single-source]
- Lindy 效应只适用于某些类别，不能凭出版年龄给单本书保证未来价值。[single-source]

## 最小可行设计

1. **主书架与去重口径**：按 8 个浅主题目录归位（最多两层），每部独立作品只建一条主记录并放进最核心的一格，不复制。同一作品的不同版次、改名版或译本挂在对应主记录下（例如把 `C5` 赵炯系列、`C28` 李航系列分开立为独立作品主记录时，各版本分别挂在对应作品下）。前缀编号（`#`、`B`、`N`、`E`、`S`、`C`、`T`、`R`、`G`、`P`、`W`）只负责定位与检索，单靠编号不保证去重。
2. **5 个分面标签**：
   - **主题**：1–3 个，处理跨领域条目。
   - **技术层次（`layer`）**：`底层（bottom）`、`中层（middle）`、`上层（top）`、`不适用`。只按讨论内容处于计算机与软件系统的哪一抽象层次划分（硬件／内核／网络协议／编译／存储为底层，软件设计／中间件／应用架构为中层，工程流程／测试交付／团队组织／代理工作流为上层），**不代表内容难易或讲解深浅**；跨层条目允许多选（如 DDIA 同时挂底层与中层），非软件或非计算系统层次的跨界读物（心理、历史、系统论通识、管理通识、科幻、纪实、机械手册、建筑哲学与产业经济学）如实标为 `不适用`。
   - **载体形式**：纸书、在线书、付费专栏、文章、源码与仓库。
   - **阅读进度**：想读、在读（建议压在 1–3 项）、读完、搁置。
   - **阅读方式**：检视速览、逐章精读、当字典查、多本对照读（允许多选或留空，随任务变化）。
3. **出版／发布时间（新 vs 旧）作为元数据，不写成固定标签**：每条记录保存“首版年份 + 最新版／目标阅读版年份”（非书材料保存发布与最近更新年份）。按时间新旧筛选时直接切年份区间（当前 2026 视角可参考 2015 前、2015–2022、2023–2026），多版书按准备阅读的那一版算新旧，避免过两年回头手动把“新”改“旧”。标题、作者、语言、来源、核验等级和最后核验日期同样作为普通元数据。
4. **三个按需视图**：
   - **默认挑书四象限**：以“出版／发布时间（旧 ↔ 新）”为横轴、“技术层次（底层 ↔ 上层）”为纵轴，只放当前候选的十几项，选完即走。
   - **学习路径**：只为正在学的 1 个专题画少量边，区分“必要前置”和“建议先读”，替代关系另记适用条件。
   - **阅读方式**：按“需要整块时间精读”与“碎片时间翻查或速览”排期。
5. **争议、时效与防过度整理**：条目标注“待核验／有争议”及一句原因、来源或日期；源码剖析类写明所分析的软件版本。在读队列控制在 1–3 项；新增分面先回答“下次要用它筛选什么”，答不上来就不加；每月只检查重复标签和失效链接，不用的分面直接删掉。收藏者谬误是作者提出的实践警告，不是这套队列数字的实验依据。

## 主书架 8 大主题与代表样例

全部 240 个编目项（按独立作品展开 `C5` 与 `C28` 后共 242 条主记录，含个人增补 `W1`–`W18`）的逐项清单见 [软件工程基本功选材全量分类索引](classified-master-reading-index.md)。以下列出 8 个主目录的定位与少量代表样例（每行一条完整作品名）：

### 1. 系统底层、硬件与操作系统（13 条，常见技术层次：底层）

- `#28` *Computer Systems: A Programmer's Perspective* / 《深入理解计算机系统》（2003 / 3版 2015）
- `N1` *Code: The Hidden Language of Computer Hardware and Software* / 《编码：隐匿在计算机软硬件背后的语言》（1999 / 2版 2022）
- `C1` 《程序员的自我修养：链接、装载与库》（2009）

### 2. Linux、网络、编译与编程语言（27 条，常见技术层次：底层 / 中层）

- `#32` *Crafting Interpreters* / 《打造解释器》（2021）
- `C8` 《深入理解Linux网络：修炼底层内功，掌握高性能原理》（2022）
- `C10` 《深入理解Java虚拟机：JVM高级特性与最佳实践》（2011 / 3版 2019）
- `P2` 《编译原理之美》（2019，付费专栏）

### 3. 数据库、存储与分布式系统（11 条，常见技术层次：底层 / 中层）

- `#5` *Designing Data-Intensive Applications* / 《数据密集型应用系统设计》（2017 / 2版 2026）
- `#30` *Database Internals* / 《数据库内部原理》（2019）
- `C17` 《MySQL是怎样运行的：从根儿上理解MySQL》（2020）

### 4. 软件设计、代码结构与系统架构（50 条，常见技术层次：中层）

- `#1` *A Philosophy of Software Design* / 《软件设计哲学》（2018 / 2版 2021）
- `#2` *Refactoring: Improving the Design of Existing Code* / 《重构：改善既有代码的设计》（1999 / 2版 2018）
- `#9` *Fundamentals of Software Architecture* / 《软件架构：架构模式、特征及实践指南》（2020 / 2版 2025）
- `C19` 《凤凰架构：构建可靠的大型分布式系统》（2021）

### 5. 测试、调试、交付与生产可靠（18 条，常见技术层次：中层 / 上层）

- `#3` *Test-Driven Development: By Example* / 《测试驱动开发》（2002）
- `#11` *Continuous Delivery* / 《持续交付》（2010）
- `#16` *Observability Engineering* / 《可观测性工程》（2022 / 2版 2026）
- `P10` *TDD inside the agent loop - theater or actual value?*（2026，文章）

### 6. AI 原理、机器学习与推理系统（39 条，常见技术层次：底层 / 中层）

- `#40` *AI Engineering* / 《AI 工程：大模型应用开发实战》（2024 电子 / 2025 纸书）
- `N6` *AI Systems Performance Engineering: Optimizing Model Training and Inference Workloads with GPUs, CUDA, and PyTorch* / 《AI 系统性能工程》（2025）
- `C30` 《大规模语言模型：从理论到实践》（2024 / 2版 2025）
- `P1` 《设计机器学习应用系统》（2026 进行中，在线书）

### 7. AI 时代研发流程、代理 Harness 与工程组织（46 条，常见技术层次：上层）

- `#10` *Software Engineering at Google* / 《Google 软件工程》（2020）
- `#19` *The Mythical Man-Month* / 《人月神话》（1975 / 20周年版 1995）
- `P9` *Harness engineering for coding agent users*（2026，文章）
- 新时代非书 `#5` *The Harness Playbook*（2026，文章）

### 8. 思维模型、复杂系统与跨界读物（37 条，技术层次：不适用）

- `#36` *Thinking in Systems* / 《系统之美》（2008）
- `C25` 《暗时间：思维改变生活》（2011 / 2版 2022）
- 新时代跨界 `#1` *The Black Swan: The Impact of the Highly Improbable* / 《黑天鹅：如何应对不可预知的未来》（2007 / 2版 2010）

## 默认挑书四象限：出版／发布时间 × 技术层次

每次只拿候选的十几项放进四象限挑书，选完即走：

### 旧 × 底层（变动慢的计算地基，适合整块时间精读）

- `#28` *Computer Systems: A Programmer's Perspective* / 《深入理解计算机系统》（2003 / 3版 2015）
- `N1` *Code: The Hidden Language of Computer Hardware and Software* / 《编码：隐匿在计算机软硬件背后的语言》（1999 / 2版 2022）
- `C1` 《程序员的自我修养：链接、装载与库》（2009）

### 新 × 底层（新一代底层基建与模型底层机制）

- `N6` *AI Systems Performance Engineering: Optimizing Model Training and Inference Workloads with GPUs, CUDA, and PyTorch* / 《AI 系统性能工程》（2025）
- `#56` *Build a Large Language Model (From Scratch)* / 《从零构建大语言模型》（2024）
- `S3` *Inference Engineering* / 《推理工程》（2026）
- 新时代非书 `#2` `Mini-SGLang`（2025，源码与仓库）

### 旧 × 上层（经典工程方法与组织规律，拿来与 AI 时代对照）

- `#19` *The Mythical Man-Month* / 《人月神话》（1975 / 20周年版 1995）
- `#3` *Test-Driven Development: By Example* / 《测试驱动开发》（2002）
- `#11` *Continuous Delivery* / 《持续交付》（2010）
- `#53` *Team Topologies* / 《团队拓扑》（2019）

### 新 × 上层（AI 时代研发流程与代理 harness 实践，变化最快、宜速览加实测）

- `P9` *Harness engineering for coding agent users*（2026）
- `P10` *TDD inside the agent loop - theater or actual value?*（2026）
- `#72` *Frictionless* / 《无摩擦开发体验》（2025）
- 新时代非书 `#5` *The Harness Playbook*（2026）

中层作品（如 *A Philosophy of Software Design*、*Designing Data-Intensive Applications*、*Fundamentals of Software Architecture*、《凤凰架构：构建可靠的大型分布式系统》）摆放在中轴附近，不强行挤入四角；跨界标为 `不适用` 的 37 条不进入技术层次四象限。

## 在本库里的对应

- **全量分类索引已建成并扩展**：全部 240 个编目项（含原三批 222 项与个人增补 `W1`–`W18` 共 18 本专著）已逐项归入 [软件工程基本功选材全量分类索引](classified-master-reading-index.md)（按一作品一主记录将 `C5` 与 `C28` 各展开为 2 条后共 242 条主记录，其中书目 208 条、非书 34 条），逐条标注主主题目录、辅助主题、技术层次（含 `不适用`）、载体形式、出版／发布年份（含 14 条未知／待核／未正式出版标记）及原清单位置。
- **交互筛选与队列已接入**：上述索引与个人队列 `reading/queue.md`（并合并 `reading/*/map.md` 进度）已由 `.agents/skills/read-book/scripts/render_shelf.py` 接入，设计与验证见 [read-book 技能的设计依据与验证边界](read-book-skill-design-rationale.md)。
- 原四份按批次存放的明细清单继续保留为核验与归因档案（`ai-era-fundamentals-book-list.md`、`new-era-builders-reading-and-learning-catalog.md`、`cn-native-and-thoughtworks-book-catalog.md`、`non-book-materials-and-thoughtworks-ai-era-stances.md`），跨清单重合条目只补充信息、不重复计数。

## 验证边界

未实测本知识库的检索时间或维护成本；建议字段数和队列上限需按实际使用调整。无法直读的论文全文已标明。

## See Also

- [软件工程基本功选材全量分类索引（242 条主记录，覆盖全部 240 项）](classified-master-reading-index.md)
- [Thoughtworks 中国《读书雷达》历史、点名书目与全球书籍](thoughtworks-reading-radar-history-and-books.md)
- [中文原创技术书与 Thoughtworks 相关书目全量清单](cn-native-and-thoughtworks-book-catalog.md)
- [read-book 技能的设计依据与验证边界](read-book-skill-design-rationale.md)
- [Technology Radar 的结构、留存规则与 Vol 33–35 Adopt 清单](../technology-radar/radar-structure-and-adopt-lists.md)
