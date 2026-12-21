# 读书选材分类方案、非书学习载体与 Thoughtworks 社区 AI 时代观点核验记录

> Source: 本会话核验 agent 的报告汇编（TaxonomyAndCategorization 分类方案对比；TwGlobalAndCnCommunity 社区观点与反方；GapNonBookAndOthers 非书载体与文章日期），各条证据 URL 见正文
> Collected: 2026-12-21
> Published: Unknown

标记：`[verified]` 多个独立来源支持；`[likely]` 有依据但不足以普遍化；`[single-source]` 单一来源；`[unknown]` 尚未证实。设计数字均为针对本库的判断或建议，未实测。

## 一、分类方案对比（TaxonomyAndCategorization 报告）

结论：推荐"浅主题目录 + 少量分面 + 按需视图"，把四象限和雷达当作选书视图，不当作知识库的唯一目录。理由是这批资源既跨主题，也跨书、论文、源码和工具；但分面增加检索入口的同时，也增加录入和维护成本。[likely] 推断。

### 一手证据与边界

- 分面分类：Glushko 主编的 *The Discipline of Organizing* 第四专业版第 54 章指出，可按任意顺序组合属性，也可省略不适用的分面；它因此适合异构资源。NN/g 区分了后台分类、可见导航和内容模型，并提醒分类需要持续治理。[verified] 一手直读。
- 软件工程分类研究：Usman 等的 *Taxonomies in Software Engineering: A Systematic Mapping Study and a Revised Taxonomy Development Method*（2017）研究了 270 项原始研究；摘要称许多分类的设计决策描述不足、后续扩展或修订较少。它支持"记录用途并定期检验"，不证明分面一定优于目录树。[single-source] 出版方摘要搜索摘录；全文被访问限制。
- Diátaxis 区分教程、操作指南、参考、解释四种文档需求；官方明确说它是指南，不必先建立四个空目录。对一本同时讲概念和实践的书，强制只选一格会丢信息。[single-source]
- Thoughtworks 雷达不是全量目录：当前 FAQ 说，条目默认只出现一版，除非环位变化或有理由保留；空间拥挤也会促使删选。2017 年制作文章提到目标"约 100 个"，但这不是硬上限：2026 年第 34 期列到第 118 项。Themes 是讨论中浮现的跨条目主题，不是已经证实严格正交的元数据字段。[verified] 一手直读。
- 学习路径与阅读方式是另外两层：Raspberry Pi Foundation 的学习图以概念和技能为节点，区分必要前置与有帮助但非必要的连接；Adler 和 Van Doren 的《如何阅读一本书》（*How to Read a Book*）区分基础、检视、分析和主题阅读，后者涉及围绕同一主题比较多本书。[single-source]

### 四种方案对照

| 方案 | 150–250 条规模 | 选书速度 | 维护成本 | 非书资源 | 依赖、替代与争议 |
|---|---|---|---|---|---|
| 二维四象限 | 可概览，但格内逐渐拥挤 | 已知两轴时快 | 低；边界判定需讨论 | 可放入，但轴未必适配 | 不直接表达；争议需另记 |
| 雷达：象限＋环 | 适合精选快照，不适合代替全量档案 | 快速看优先级 | 中；环位要复评 | 可以纳入，需自定义含义 | 不直接表达；环位会压缩争议 |
| 单一主题目录树 | 规模可用 | 熟悉目录时快，跨主题需搜索 | 初期低；跨主题归属有摩擦 | 可以纳入 | 要靠附加链接或文字 |
| 浅目录＋分面＋视图 | 适合异构集合，字段过多会反噬 | 组合筛选方便；未证明实际更快 | 中，取决于字段和治理 | 以"载体"区分即可 | 须额外记录关系与争议，分面本身不会生成它们 |

这些是结构能力和使用情境的比较，不是速度基准。[likely] 推断。反证：Bergman 等在 Gmail 和 Windows 7 场景中发现参与者更偏好文件夹，受控检索任务中标签的成功率和速度较差；Civan 等则报告两种方式各有优劣。不能预设标签一定更快。[single-source] 论文摘要。

### 最小可行设计

以下数量是试用上限，不是文献标准：[likely] 推断。

1. 主骨架：保留现有浅主题目录，最多约两层；同一资源只存一条记录，跨主题靠筛选或链接，不复制。
2. 先设 4 个分面：主题、载体、阅读状态、阅读方式。主题每项建议最多 3 个；阅读方式允许多选或留空。标题、链接、作者、语言、来源和最后核验日期作为普通元数据，不急于都做成分面。
3. 三个按需视图：选书四象限（自定义两条明确的连续尺度，只展示当前候选）；学习路径（只为正在学的主题画少量边，区分"必要前置"和"建议先读"，替代关系另记适用条件）；阅读方式（检视、精读、对照或查阅，一本资源可随任务改变方式）。
4. 争议和时效单独记录：条目标注"待核验／有争议"及一句原因、来源或日期；旧书不自动等于可靠。Lindy 效应只适用于某些类别，不能凭出版年龄给单本书保证未来价值。[single-source] 论文摘要。
5. 防止整理替代阅读：当前阅读队列建议控制在 1–3 项；新分面先回答"下次要用它筛选什么"，答不上来就不加。每月只检查是否出现重复标签或失效链接；若实际更常用目录和全文搜索，就删掉不用的分面。收藏者谬误是作者提出的实践警告，不是这套队列数字的实验依据。[single-source]

### 显式反向查询记录

命中数为工具返回的结果条数，不是互联网总结果数。

| 工具 | 完整 query | 命中数 | 结论 |
|---|---|---:|---|
| web_search / exa | `2026 faceted search disadvantages navigation complexity findability hierarchy outperforms faceted usability study` | 8 | 找到界面复杂度和任务差异研究；不能断言分面普遍更快 |
| web_search / parallel | `2026 personal knowledge management tagging unnecessary full text search better than tags folder` | 8 | 找到文件夹偏好研究及搜索替代方案；支持保留简单目录和搜索 |
| web_search / exa | `2026 taxonomy faceted hierarchy not necessary few items flat list simpler search personal information retrieval study` | 8 | 找到文件夹与标签各有优劣的研究；没有证明本库必须使用复杂分类 |
| web_search / exa | `2026 collector's fallacy personal knowledge management collecting information instead of reading original` | 8 | 找到原始观点：收藏不等于学习；属于实践警告，非量化实验 |
| web_search / exa | `2026 Thoughtworks radar "100" blips "limit" previous radar unchanged removed exception` | 8 | 找到保留例外和第 34 期报告；推翻"100 是硬上限" |
| web_search / exa | `Lindy effect criticism conditional survival selection bias old books longevity future survival predictions 2026` | 8 | 找到数学分析与反例：效应取决于类别和条件，不宜按书龄直接评分 |

### 关键来源

- S1 Glushko，*The Discipline of Organizing*，第四专业版，第 54 章：https://berkeley.pressbooks.pub/tdo4p/chapter/faceted-classification/
- S2 NN/g，*Taxonomy 101*：https://www.nngroup.com/articles/taxonomy-101/
- S3 Usman 等，2017，期刊第 85 卷，43–59 页：https://www.sciencedirect.com/science/article/pii/S0950584917300472
- S4 Diátaxis 官方工作方法：https://diataxis.fr/how-to-use-diataxis/
- S5 Thoughtworks 雷达 FAQ：https://www.thoughtworks.com/radar/faq
- S6 Thoughtworks，2017 年制作过程：https://www.thoughtworks.com/en-es/insights/blog/how-we-create-technology-radar
- S7 Thoughtworks Technology Radar 第 34 期：https://www.thoughtworks.com/content/dam/thoughtworks/documents/radar/2026/04/tr_technology_radar_vol_34_en.pdf
- S8 Raspberry Pi Foundation，学习图：https://s3.eu-west-2.amazonaws.com/static.raspberrypi.org/files/curriculum/quickreads/28-Pedagogy_Summary_Learning_Graphs.pdf
- S9 Adler、Van Doren，1972 年版《如何阅读一本书》：https://andymatuschak.org/files/papers/Adler,%20van%20Doren%20-%201972%20-%20How%20to%20Read%20a%20Book.pdf
- S10 Bergman 等，文件夹与标签偏好：https://doi.org/10.1002/asi.22906
- S11 Civan 等，文件夹与标签比较：https://doi.org/10.1002/meet.2008.1450450214
- S12 Toby Ord，*The Lindy Effect*：https://arxiv.org/abs/2308.09045
- S13 Christian Tietze，*The Collector's Fallacy*：https://zettelkasten.de/posts/collectors-fallacy/

验证边界：未实测本知识库的检索时间或维护成本；建议字段数和队列上限需按实际使用调整。

## 二、非书学习载体（中文与在线）

| ID | 作品 | 作者／平台 | 日期 | 标记 | 证据与备注 |
|---|---|---|---|---|---|
| P1 | 《设计机器学习应用系统》 | 周志明／ai.icyfenix.cn | 2026-03-24 仓库初始提交；介绍页 2026-07-24 更新 | [single-source] | [作者页](https://ai.icyfenix.cn/introduction/about-me.html)、[初始提交](https://github.com/fenixsoft/dmla/commit/70f92d9a262b2c1710a4699432479a1221558747)、[介绍页](https://ai.icyfenix.cn/introduction/about-dmla.html)；写作开始日、网站上线日均 [unknown]；仓库初始提交不能等同于这两个日期；进行中，不当作已完成书籍 |
| P2 | 《编译原理之美》 | 宫文学／极客时间 | 2019-08-14 上线 | [likely] | [课程期中考试](https://time.geekbang.org/column/article/143135)搜索摘录写明上线日期；[作者同期文章](https://www.infoq.cn/article/t184yfyd_vmev0dihprd)标注年份；直读遇 HTTP 451；付费专栏／课程，不是纸书 |
| P3 | 《MySQL实战45讲》 | 林晓斌（网名丁奇）／极客时间 | 2018-11-12 开篇发布 | [likely] | [官方开篇](https://time.geekbang.org/column/article/67888)；[带日期的转载](https://doc.caolu.xin/v/gj1jpo.html)与[作者微博转述备份](https://gist.github.com/kele1997/059d390a4bf45f138744f5316cf28f86)时间一致；日期未从官方页直读；付费专栏，不要直接计入图书数 |
| P4 | 《许式伟的架构课》 | 许式伟／极客时间 | 2019-04 | [single-source] | [官方课程迭代说明](https://time.geekbang.org/column/article/330338)确认到月；具体上线日 [unknown]；[课程目录](https://time.geekbang.org/column/intro/100025201/catalog)；付费专栏 |
| P5 | Linux 网络编程培养计划 | 西邮 Linux 兴趣小组；页面署名 yegetables、adlternative、Y7n05h | 2025-02-28 页面更新 | [single-source] | [原页面](https://plan.xiyoulinux.com/preparation/linux-network-programming)；日期是该页面更新日，不是整个计划的创建日期；课程、项目和自检任务 |
| P6 | 《µGo语言实现——从头开发一个迷你语言编译器》 | 柴树杉（chai2010）／凹语言、GitHub Pages | 2021-11-03 初始提交 | [likely] | [电子书版权页](https://wa-lang.github.io/ugo-compiler-book/)、[初始提交](https://github.com/wa-lang/ugo-compiler-book/commit/515e65eb5af9b682fdb9898f1eb758001210a84e)、[作者公开介绍](https://www.v2ex.com/t/816869)；首次正式发布日 [unknown]；提交不等于上线 |
| P7 | 《徐昊 · AI时代的软件工程》 | 徐昊／极客时间 | 2024-03-11 开篇发布 | [single-source] | [官方开篇分享页](https://time.geekbang.org/column/article/86434a069874fc315792f3714cad196f/share?code=oynweHN2vX0v-oZIY0btClapLeRJ1junsPGcEyk2K3g%3D&source=app_share)的搜索摘录显示日期；直读返回 HTTP 451；正式上线或预售日期 [unknown]；强调把业务知识、架构决策和测试策略提供给模型，并讨论任务拆分及测试驱动的 AI 开发（[课程页一](https://time.geekbang.org/column/article/757007)、[课程页二](https://time.geekbang.org/column/article/766281)，观点来自搜索索引，未能完整直读课程）[likely] |
| P8 | 《8x Flow 业务建模法（一）：你能分清业务和领域吗？》 | 胡皓／个人博客 | 2021-03-31 发布 | [single-source] | [原文](https://huhao.dev/posts/2932e594/)；文章作者是胡皓，8x Flow 方法由徐昊研究设计；胡皓经徐昊许可解释，不等同徐昊原文；同时质疑"微服务必用领域驱动设计、必做事件风暴"的套路化 |

## 三、AI 时代的文章与观点

| ID | 文章 | 作者 | 日期 | 标记 | 证据与观点要点 |
|---|---|---|---|---|---|
| P9 | *Harness engineering for coding agent users* | Birgitta Böckeler | 2026-04-02 | [single-source] | [原文](https://martinfowler.com/articles/harness-engineering.html)；把工程严谨性转为给智能体的事前指引和事后反馈传感器；前者包括约束与上下文，后者包括测试、类型检查、结构分析和人工审查；功能行为是否正确仍不能只靠 AI 自己生成的测试套件解决；较早的 [*Harness Engineering - first thoughts*](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering-memo.html) 发表于 2026-02-17 |
| P10 | *TDD inside the agent loop - theater or actual value?* | Birgitta Böckeler | 2026-08-10 | [single-source] | [原文](https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html)；日期见[系列目录](https://martinfowler.com/articles/exploring-gen-ai.html)；小规模探索中让智能体使用或不使用 TDD，模型评审和变异测试未显示出明确优势，她因此个人停止强制智能体测试先行，但继续重视回归测试和重构；样本小、任务是较小的全新业务逻辑、质量主要由另一个模型评审，不证明人类 TDD 无效 |
| P11 | *Where does the rigor go?* | Ken Mugrage | 2026-02-20 | [single-source] | [Thoughtworks 原文](https://www.thoughtworks.com/insights/blog/agile-engineering-practices/where-does-the-rigor-go)；报道有人类先写测试、AI 再实现的实践者获得较好结果；与 P10 并非同一实验条件，也没有足够证据推出普遍胜负 |
| P12 | *Practices I Abandoned with Agents: An Ode to Test-Driven Development* | Adam Tornhill | 2026-09-03 | [single-source] | [Substack 原文](https://adamtornhill.substack.com/p/practices-i-abandoned-with-agents)；放弃让智能体逐个执行传统 TDD 小步，转而强调高层验收测试；并未放弃测试 |
| P13 | *Monolith First* | Martin Fowler | 2015-06-03 | [single-source] | [原文](https://martinfowler.com/bliki/MonolithFirst.html)；主张许多新系统先从单体开始，理由是微服务有额外成本、初期边界不稳定 |
| P14 | *Perspectives* #36：*AI-first software engineering: Development, evolved* | Birgitta Boeckeler、Alessio Ferri、Martin Fowler | 2025-05；具体日 [unknown] | [single-source] | [Thoughtworks 原文](https://www.thoughtworks.com/perspectives/edition36-ai-first-software-engineering/article)将三人列为 contributors，未称共同执笔作者；Fowler 仍强调小步增量、业务与用户反馈、模块边界和良好代码；AI 可以加速整个反馈环，也可能放大已有坏代码；Böckeler 对测试驱动开发的未来明确提出问题，而非断言它必然更好 |
| P15 | *AI killed the Agile Manifesto* | Steve Jones | 2026-01-22 | [single-source] | [Medium 原文](https://blog.metamirror.io/ai-killed-the-agile-manifesto-805ad9a639db)页面显示此日期；抓取元数据另出现 1 月 26 日，含义未确认；认为智能体时代需要更明确的工具、上下文、文档与边界，质疑《敏捷宣言》的优先次序，但仍认同技术卓越、简单性和反馈；这是立场，不是"敏捷已死"的实证证明 |
| P16 | 《AI 辅助研发的 2024 年的 6 个实践感受与思考》 | 黄峰达（Phodal） | 2025-03-18 | [single-source] | [掘金原文](https://juejin.cn/post/7482715623181778971)；2025 年发表、回顾 2024 年的总结，是否为所指文章 [unknown]；AI 输出需要可验证的测试数据、代码审查和架构治理；业务知识、内部流程和工程能力仍是落地瓶颈；效率数字是个人及团队经验，不是可推广的独立实验结论 |

黄峰达另有两篇个人博客的 2025 年度总结：[个人回顾](https://www.phodal.com/blog/node-2025/)发表于 2025-12-29；[AI 编程总结](https://www.phodal.com/blog/ai-coding-2025-summary/)发表于 2025-12-30；未确认对应的掘金页面，不将其冒充为掘金原文。

### 反方与利益关系（TwGlobalAndCnCommunity 报告）

- Fowler 早在 2015 年即主张许多新系统先从单体开始（P13）；中国社区的胡皓也明确反对领域驱动设计与事件风暴的银弹化（P8）。因此"Thoughtworks 一律鼓吹微服务"不成立。
- Ben Morris 明确批评技术雷达有时也像咨询营销工具（https://www.ben-morris.com/building-your-own-in-house-technology-radar/）。[likely] 推断。没有找到证据证明这些书专为导流而刻意隐藏关键知识，不能把一般利益冲突升级成对特定作者的不当动机指控。

| 工具 / 完整 query | 返回数 | 结论 |
|---|---:|---|
| `web_search(exa)` / `2025 2026 AI coding makes test driven development unnecessary developers criticism TDD evidence` | 10 | 找到 Böckeler 的小样本反例及外部质疑；不能推出测试无用 |
| `web_search(exa)` / `2026 AI coding eliminates need for agile software engineering design tests experienced developers critique` | 10 | 找到敏捷是否过时的争论；对立双方仍强调反馈或验证 |
| `web_search(exa)` / `2025 Thoughtworks Martin Fowler microservices overengineering criticism monolith complexity agile consulting dogma` | 10 | 找到 Fowler 本人的单体优先及微服务成本论述 |
| `web_search(exa)` / `"domain driven design" "too complex" "overengineering" consultant software 2025` | 8 | 找到领域驱动设计过度设计的反例；是否适用取决于问题复杂度 |
| `web_search(exa)` / `2026 Thoughtworks technology radar consulting marketing biased self promotion books criticism consulting vendor` | 10 | 找到咨询偏向及企业营销疑虑；未证实具体书籍刻意隐瞒内容 |
| `web_search(exa)` / `2026 "Architecture as Code" "Neal Ford" "published" 2026 O'Reilly not early release` | 8 | 旧图书馆目录出现 2026；作者和出版社当前明确为预览版、计划 2027 出版 |
| `web_search(exa)` / `2026 "Software Architecture Patterns, Antipatterns, and Pitfalls" "Richards" "not published" early release` | 8 | 搜到旧预览章节，但出版社完整目录和作者近期公告支持 2026 已出版 |
| `web_search(exa)` / `"张逸" "解构领域驱动设计" "没有" "ThoughtWorks" 工作` | 8 | 未发现有效否证；作者和书目均支持其曾在 Thoughtworks 工作 |

## 四、本会话汇总口径

- 本轮核验后，本库此前书池（原 95 本加新时代新增 38 项，合计 133 项）之外的新增书目为：中文原创 33 项（C1–C33）、Thoughtworks 中国社区作者 7 项（T1–T7）、雷达点名新增 11 项（R1–R11）、Thoughtworks 全球新增 4 项（G1–G4），共 55 项；合计 133 + 55 = 188 项。
- 雷达点名与全球书目中与既有书池重合的 15 项不重复计数，仅补充中文版与核验日期：领域驱动设计、持续交付、计算机程序的构造和解释、数据密集型应用系统设计、深入理解计算机系统、软件架构（Fundamentals of Software Architecture）、代码整洁之道、凤凰项目、分析模式、Team Topologies、Refactoring、xUnit Test Patterns、Patterns of Distributed Systems、Head First Software Architecture、Architecture as Code。
- 非书学习载体新增 16 项（P1–P16），此前为 18 项，合计 18 + 16 = 34 项。
- 本节数字是本会话整理时的汇总，不来自单一外部来源。

## 五、本仓采纳的分类体系口径（2026-12-21 用户确认）

- 本节记录用户在本会话拍板采纳的分类规则，属于本库设计约定，不是外部文献实证。
- **主书架（8 个浅主题目录）与去重口径**：不同独立作品各自建立一条主记录并归入单一最核心的主题目录，同一作品的不同版次、改名版或译本挂在对应主记录下；现有前缀编号（`#`、`N`、`E`、`S`、`C`、`T`、`R`、`G`、`P`）仅用于定位与检索，单靠编号不保证去重。
- **5 个分面标签**：1. 主题（1–3 个）；2. 技术层次（`底层 / bottom`、`中层 / middle`、`上层 / top`、`不适用`——按讨论内容在计算机与软件系统中的抽象层次划分，不代表内容难易或深浅；跨层条目可多选，非软件或非计算系统层次的跨界读物如实标为 `不适用`）；3. 载体形式（纸书、在线书、付费专栏、文章、源码与仓库）；4. 阅读进度（想读、在读 1–3 项、读完、搁置）；5. 阅读方式（检视速览、逐章精读、当字典查、多本对照读）。
- **全量归类汇总口径**：全部 222 个原清单编目项（188 个书目项 + 34 个非书项）已逐项归入 [软件工程基本功选材全量分类索引](../../wiki/software-fundamentals-reading/classified-master-reading-index.md)；其中 `C5` 与 `C28` 按独立作品各自展开为 2 条主记录，全表共 224 条主记录（190 条书目主记录 + 34 条非书记录），技术层次分布为底层 41、底层/中层 32、中层 48、中层/上层 25、上层 45、不适用 33；14 条含未知、待核、未单列、进行中或未正式出版年份说明（`#22`、`#28`、`E3`、`E7`、新时代非书 `#12`、`C12`、`C23`、`C29`、`C31`、`R6`、`R11`、`P1`、`P5`、`P6`）均原样标注。
- **时间维度（新 vs 旧）**：不设固定不变的“新／旧”标签，改为在普通元数据里记录“首版年份 + 最新版／目标阅读版年份”（非书材料记录发布与最近更新年份），按目标阅读版年份切分新旧区间（当前 2026 视角可参考 2015 前、2015–2022、2023–2026，随时间顺延）。
- **默认挑书四象限**：以“出版／发布时间（旧 ↔ 新）”为横轴、“技术层次（底层 ↔ 上层）”为纵轴，仅放入当前候选条目（约十几项），不作为 222 项全量目录（188 个书目条目 + 34 个非书学习载体）。
- **8 大主题目录与跨三批书池的代表样例**（编号与年份引自本库既有已核验书单）：
  1. 系统底层、硬件与操作系统：`#28` *Computer Systems: A Programmer's Perspective*（CS:APP，2003 / 3版 2015）、`#29` *Operating Systems: Three Easy Pieces*（OSTEP，2018）、`N1` *Code*《编码》（1999 / 2版 2022）、`C1`《程序员的自我修养》（2009）、`C5` 赵炯 Linux 内核系列（0.11/0.12，2004–2024）。
  2. Linux、网络、编译与编程语言：`#27` *Functional Programming in Scala*（2014 / 2版 2023）、`#32` *Crafting Interpreters*（2021）、`C6`《Linux 多线程服务端编程》（2013）、`C8`《深入理解Linux网络》（2022）、`C10`《深入理解Java虚拟机》（2011 / 3版 2019）、`C11`《Go语言设计与实现》（2021）、`P2`《编译原理之美》（2019）。
  3. 数据库、存储与分布式系统：`#5` *Designing Data-Intensive Applications*（DDIA，2017 / 2版 2026）、`#20` *Building Resilient Distributed Systems*（2026）、`#30` *Database Internals*（2019）、`#43` *Patterns of Distributed Systems*（2023）、`C15`《Redis设计与实现》（2014）、`C17`《MySQL是怎样运行的》（2020）、`P3`《MySQL实战45讲》（2018）。
  4. 软件设计、代码结构与系统架构：`#1` *A Philosophy of Software Design*（APOSD，2018 / 2版 2021）、`#2` *Refactoring*（1999 / 2版 2018）、`#7` *Balancing Coupling in Software Design*（2024）、`#8` *Domain-Driven Design*（2003）、`#9` *Fundamentals of Software Architecture*（2020 / 2版 2025）、`C19`《凤凰架构》（2021）、`T1`《解构领域驱动设计》（2021）。
  5. 测试、调试、交付与生产可靠：`#3` *Test-Driven Development: By Example*（2002）、`#6` *Working Effectively with Legacy Code*（2004）、`#11` *Continuous Delivery*（2010）、`#14` *Debugging*（2002）、`#15` *Release It!*（2007 / 2版 2018）、`#16` *Observability Engineering*（2022 / 2版 2026）、`#34` *Logic for Programmers*（2026）、`P10` *TDD inside the agent loop*（2026）、`P12` *Practices I Abandoned with Agents*（2026）。
  6. AI 原理、机器学习与推理系统：`#40` *AI Engineering* / 《AI 工程：大模型应用开发实战》（2024 电子 / 2025 纸书）、`#56` *Build a Large Language Model (From Scratch)* / 《从零构建大语言模型》（2024）、`N6` *AI Systems Performance Engineering: Optimizing Model Training and Inference Workloads with GPUs, CUDA, and PyTorch* / 《AI 系统性能工程》（2025）、`S3` *Inference Engineering* / 《推理工程》（2026）、`C27`《机器学习》（周志华，2016）、`C28a`/`C28b/c` 李航《统计学习方法》与《机器学习方法》（2012–2025）、`C30`《大规模语言模型：从理论到实践》（2024 / 2版 2025）、`C33`《动手学深度学习》（2019 / 2版 2023）、`P1`《设计机器学习应用系统》（2026 进行中）、新时代非书 `#2` `Mini-SGLang`（2025）。
  7. AI 时代研发流程、代理 Harness 与工程组织：`#10` *Software Engineering at Google* / 《Google 软件工程》（2020）、`#19` *The Mythical Man-Month* / 《人月神话》（1975 / 20周年版 1995）、`#53` *Team Topologies* / 《团队拓扑》（2019）、`#72` *Frictionless* / 《无摩擦开发体验》（2025）、`C21`《构建之法》（2014 / 4版 2026）、`T4`《深入核心的敏捷开发》（2019）、`P9` *Harness engineering for coding agent users*（2026）、`P15` *AI killed the Agile Manifesto*（2026）、新时代非书 `#5` *The Harness Playbook*（2026）、新时代非书 `#8` *Harness Engineering*（2026）。
  8. 思维模型、复杂系统与跨界读物：`#36` *Thinking in Systems*《系统之美》（2008）、`#39` *Thinking, Fast and Slow*《思考，快与慢》（2011）、`C25`《暗时间》（2011 / 2版 2022）、*The Black Swan*《黑天鹅》（2007 / 2版 2010）、*Scale*《规模》（2017）、*The Idea Factory*《创意工厂》（2012）、*A Fire Upon the Deep*《深渊上的火》（1992）。
