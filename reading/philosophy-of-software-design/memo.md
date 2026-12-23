# A Philosophy of Software Design — Session Memo

## 01: 前言 (2026-12-22)

- **澄清盲区**：`local/reading/philosophy-of-software-design/chapters/01-前言.md:11`「这里描述的工作」指斯坦福 CS 190 课程与本书；`01-前言.md:23`「哲学上的边界」对应原文 `border on the philosophical`（原则较抽象、接近哲学层面），`01-前言.md:31`「通用线程」系 `common threads`（共同脉络）误译（本地 01-前言.md 译文已回填修正）。Parnas（1971 报告 / 1972 CACM）用 KWIC 索引对照「按处理流程切分」与「隐藏存储表示的信息隐藏模块」；Geoff Colvin《人才被高估》以刻意练习解释 CS 190 的「编码-严审-重写」机制，本书为该课教材而非与课程等价；致谢名单横跨斯坦福、其他高校（含写过反驳书评的 James Koppel）、作者两位女儿与工业界；`https://groups.google.com/g/software-design-book` 截至 2026-12 仍活跃（245 主题，作者 2026-12-09 仍有回复）。
- **核心争论**：用户质疑作者把软件设计说成无人问津的新话题且称高校不教设计。核对 `01-前言.md:5-11` 原文后，作者认可敏捷、OOP、模式与 Parnas 1971 的既有讨论，写的是自己「没找到以问题分解为中心的课程」；对照初版前课表，MIT 6.005（2016 秋，`https://web.mit.edu/6.005/www/fa16/`）与 CMU 15-214（2017 秋，`https://www.cs.cmu.edu/~charlie/courses/15-214/2017-fall/`）均系统讲授接口、信息隐藏与职责分配，故「只教循环和 OOP」说窄了高校教学面，而「45 年未超越 Parnas」与「几乎没人研究顶尖程序员为何更强」（`:13-15`，未核实实证文献）亦缺文献支撑；作者自述履历里 Medusa、Sprite、LFS、Zebra、RAMCloud、Tcl/Tk、`pmake`、Caesar/Magic、`mx`/`tx` 已在公开页核实，其余项目与 CS 190 学生名单未核实。
- **带去下一章的未决问题**：作者把「降低复杂性」置于全书所有原则之上（`01-前言.md:53`），进入 `02-第-1-章-介绍.md` 后检验他如何把复杂性、增量设计与 Red Flags 串成具体判断标准。

## 02: 第 1 章 介绍 (2026-12-22)

- **澄清盲区**：`02-第-1-章-介绍.md:8` 现实不存在的行为指无损撤回、时间分叉、状态快照等脱离物理定律的机制；`:12` 微妙依赖不仅来自全局可写状态或共享可变缓存，哪怕缓存完全归单模块私有、没有全局写状态，跨组件的隐含假设（如 `user_id` 唯一性范围、返回顺序、报错文案或编码规则）失效同样会触发；`:74` 模块化思想可跨类与网络服务迁移，但跨进程边界的延迟、部分失败与部署代价明显高于类内调用；`:80-82` 末尾「解决复杂性的方法」两行系译者增补，英文原版无此段。
- **核心争论**：用户对多处全称断言提出质疑并查证文献脉络——(1) 复杂性必增对应 Lehman 第二定律（E-type 演化系统，带「除非主动治理」前提）；(2) 软件较物理系统更复杂须加 Brooks（1986）同规模与缺少重复部件的限定；(3) 瀑布难以一次预见全部后果见 Royce（1970）与 Parnas & Clements（1986）；(4) 软件与建桥对比及演进设计由 Jack Reeves（1992）、Fowler（2000）与 Neal Ford（2010 演讲 / 2017 书）在前，Red Flags 承接 Kent Beck / Fowler（1999）的 Code Smells；(5) 模块化延续前言对 Parnas（1971/1972）的讨论，通用模块划分因多重目标拉扯暂无保底配方。
- **带去下一章的未决问题**：作者在第 1 章提出要界定什么是「不必要的复杂性」，进入第 2 章后检验他的界定与分析框架是否比 Brooks（本质/偶然复杂性）给出更可操作的判据。

## 03: 第 2 章 复杂性的本质 (2026-12-23)

- **澄清盲区**：`03-第-2-章-复杂性的本质.md:39`「隔离复杂性几乎等同于消除」依托加权式 $C = \sum_p c_p t_p$，前提是高复杂模块 $t_p \approx 0$ 且无运行时抽象泄漏，遇安全漏洞或依赖升级时 $t_p$ 突变会放大未知风险；`:57`「同一模块负责分配与释放」指 C 语言所有权闭环（内存池/arena、调用方自备缓冲区或 RAII），并非必须依赖 GC；`:61` 行数多反而认知负荷更低的典型对照是显式路由/权限装配对比隐式注解魔法；`:79` 的 `obvious` 指向局部代码自明，与 Ruby on Rails 的 Convention over Configuration（`https://rubyonrails.org/doctrine`）在陌生人视角下存在冲突（隐式约定会制造晦涩）；`:119` 渐进累积对应「勿以善小而不为，勿以恶小而为之」（《三国志·先主传》注引刘备遗诏）。
- **核心争论**：用户查证与质疑集中在四点——(1) `:11`「识别简单比创造简单容易」无书内实证，Palomba 等（ICSME 2014，`https://people.lu.usi.ch/bavotg/papers/icsme2014_smells.pdf`）与 Sousa 等（SBES 2017，`https://eprints.lancs.ac.uk/id/eprint/88729/1/SBES_2017.pdf`）显示复杂性识别率显著受经验、系统熟悉度与异味类型影响；(2) `:21` 对应谱系中，Ralph Johnson 原话（引于 Martin Fowler 2003，`https://martinfowler.com/ieeeSoftware/whoNeedsArchitect.pdf`）把难改归因于复杂性与重复，Fowler 用 `hard to change` 中性界定架构，用 `cruft`（`https://martinfowler.com/architecture/`）指低于理想状态的内部质量缺陷、用 `Technical Debt`（`https://martinfowler.com/bliki/TechnicalDebt.html`）作其经济后果比喻，均与本章覆盖全部结构阻力的 `Complexity` 不等价；(3) `:29` 对比 Dave Snowden 的 Cynefin 框架（HBR 2007，`https://hbr.org/2007/11/a-leaders-framework-for-decision-making`；`https://cynefin.io/wiki/Cynefin_Domains`），Cynefin 按因果可预测性区分 Clear/Complicated/Complex/Chaotic/Confused，本章混用 complicated 与 complex，仅按修改阻力对照 `sophisticated`；(4) `:43`「他人觉得复杂即复杂」缺阅读者能力基线前提，须结合卡点是否属代码特有隐含前提判断；回测第 1 章未决问题，本章三症状两原因比 Brooks（1986）更便于日常排障，但绕开了「必要 vs 不必要复杂性」的直接判据，改靠对比更简单替代方案事后检验。
- **带去下一章的未决问题**：作者从复杂性渐进累积直接推导出「零容忍」理念（`03-第-2-章-复杂性的本质.md:119`），进入第 3 章后检验他如何解决「对微小瑕疵零容忍」与现实交付节奏、PR 范围控制之间的成本冲突。
