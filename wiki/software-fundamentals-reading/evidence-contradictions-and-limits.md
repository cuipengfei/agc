# 基本功重排的实证依据、核心矛盾与边界

> Sources: arXiv 8 篇软件工程实证论文（2024–2026）；John Ousterhout & Robert C. Martin（GitHub 书面辩论，2024–2025）；Justin Holt（2026-09-24）；Casey Muratori（2026-08-26）；Matt Pocock（aihero.dev，2026）；本机 15 轮受控对照记录（2026-12-19）
> Raw: [实证论文、作者原辩论与反例摘录](../../raw/software-fundamentals-reading/2026-12-20-empirical-papers-and-debates.md); [本机 15 轮小样本对照实验记录与方法论复盘](../../raw/software-fundamentals-reading/2026-12-20-local-benchmark-and-limits.md); [业界人物一手出处与 95 本书目核验记录](../../raw/software-fundamentals-reading/2026-12-20-industry-figures-and-95-books-catalog.md); [AI 时代新锐人物全量书目与非书学习载体核验摘录](../../raw/software-fundamentals-reading/2026-12-20-new-era-books-and-nonbook-catalog.md); [架构约束的表达、执行与裁决：一手原文摘录与会话质疑记录](../../raw/software-architecture/2026-12-31-architecture-constraints-execution-boundaries.md)
> Updated: 2026-12-31

## Overview

AI 编码工具把初稿代码生产成本压低后，行业人物纷纷呼吁回归基本功，但不同派系开出的药方彼此冲突。本文汇总 2024–2026 年 8 篇同行评审与预印本软件工程实证论文、John Ousterhout 与 Uncle Bob 的书面辩论、一线反例与商业激励审计，以及本会话 15 轮本机小样本对照实验的有限观察与方法论教训，用来支撑 [AI 时代软件工程基本功书单](ai-era-fundamentals-book-list.md) 的排序依据。

## 8 篇实证论文的核心数据与约束边界

| 论文与时间 | 样本与任务条件 | 关键实测数字 | 对选书排序的直接含义与边界 |
|---|---|---|---|
| `SlopCodeBench`（2026-05） | 15 个 coding agents、36 题、196 个 checkpoint，对比 473 个真实人类 Python 仓库 | 最优仅过 14.8%、无一跑通全程；77% 轨迹结构侵蚀上升、75.5% 冗长度上升；最终 2.0x 侵蚀与 2.3x 冗长，单 checkpoint 退化速度 5.0x 与 6.6x；加质量提示词最多压低 1/3 初始冗长，但成本 +12.1%、正确率 -2.3 pp | 光靠 prompt 喊「写好代码」挡不住多轮退化，必须靠人识别结构腐化并用工具门禁收口（抬高重构、遗留改造与演进式架构类书籍） |
| `CodeTaste`（2026-06） | 指定重构赛道 vs 开放自主发现重构（Open Track） | 指定意图对齐度最高 70%；Open Track 自主发现重构点低于 8% | AI 能干「按明确意图重构」的体力活，但发现哪里该重构的判断力仍在人手里（抬高 *Refactoring* 与 *Refactoring at Scale*） |
| `TDFlow`（2026-01） | 向 agent 提供 SWE-Bench 原隐藏人工测试 vs agent 自行生成测试 | 提供人工测试时 Lite 88.8%、Verified 94.3%（7/800 test hacking）；自生成测试时 Verified 69.8% | **边界**：测的是「已有高质量人工测试时的修复率」，未对比测试先行（TDD）与后补测试的流程优劣；说明高质量行为测试极值钱，同时须防范测试作弊 |
| `Cohesion & Coupling`（2025-12） | 内聚与耦合分级测试（验证 / 引导生成 / 开放任务） | DeepSeek-R1 70B 理想条件下耦合判断 F1 为 0.899，噪声或开放任务下暴跌至 0.27（降幅超 50%，cognitive shortcutting） | 仓库上下文一复杂，模型极易在跨模块耦合上抄近道（抬高 *Balancing Coupling* 与 *A Philosophy of Software Design*） |
| `Mining Type Constructs`（MSR '26，2026-04） | TypeScript PR（原始 33,596 AI 对 5,080 人类，过滤后 545 对 269） | AI 高级类型特性均值 5.50 至 6.74，同时引入 `any` 均值 2.16 对 0.24 / PR（9 倍，p = 2.33e-7）；合并率 45.8% 对 25.3%（1.8 倍） | 强类型本身挡不住 AI 塞 `any` 逃生口且这类 PR 更易被放行，必须配静态 lint 门禁（制约纯类型思维书单的排位） |
| `Does the Agent's Map Match the Territory?`（2026-11） | 3,346 个开源仓库、3,602 份 context files、41,090 条路径声明、184 条依赖规则 | 路径声明真实错误约 2.2%（README 为 3.5%），移动后 61% 被修复；依赖规则 18%（33/184）写下当天即被违反且持续未修 | 写在 Markdown 里的架构依赖规则极易漂移，必须转成可执行架构校验（抬高 *Fundamentals of Software Architecture* 与 *Architecture as Code*） |
| `Do Code LLMs Understand Design Patterns?`（2025-01） | 经典设计模式分类与函数生成 | 最佳分类准确率 38.81%，普遍过度预测 Singleton 与 Factory；点名设计模式使 GPT-4o 代码相似度从 53.71% 降至 32.93% | 直接套经典 GoF 设计模式名称反而容易误导模型过度封装（下调 *Design Patterns* 至第四梯队词典位） |
| `Revisiting Modularity for Code Generation`（2024-11） | APPS 与 CodeContests 单文件 NL2Code 基准（TMC 对人工去模块化 TSC） | 单文件整块代码常优于高度模块化代码，控制变量下未见模块化带来稳定准确率收益 | **边界**：单文件算法竞赛题的结论适用范围窄，与多文件长生命周期仓库维护面临的耦合成本不同，但也提醒不要盲目把简单单文件逻辑过度切分 |

## 三组核心路线分歧

1. **深模块（Ousterhout）vs 极短函数（Uncle Bob）**
   - 双方在 2024-09 至 2025-02 通过 `johnousterhout/aposd-vs-clean-code` 围绕方法长度、注释与 TDD 做了完整书面交锋，各自重写了 `PrimeGenerator` 样本。
   - Uncle Bob 主张 2–4 行极短方法并用命名取代大部分注释；Ousterhout 主张窄接口深模块，指出过度切分会制造大量浅层封装与跨处跳转负担，并保留解释设计意图与不变量的接口注释。Casey Muratori（2026-08-26）则从 CPU 缓存与虚函数开销角度给出了教条式 Clean Code 的性能反例。
   - 辩论结局上，Uncle Bob 认可 *A Philosophy of Software Design* 对 AI 时代有益，并将辩论全文收入 *Clean Code* 第 2 版（2025-10-08）。在代理编程语境下，窄接口深模块能直接减少跨文件跳转与浅封装噪音，因此排在榜首，而 *Clean Code* 下调至第四梯队。

2. **先写测试（TDD）vs 先做整体设计**
   - Ousterhout 质疑把测试放在最前会把设计挤到末尾变成渐进修补（"Humans consider things that come first to be important and things that come at the end to be less important and somehow optional"）；Uncle Bob 回应 TDD 是编码纪律，设计依然发生在编码前，只是需要接受实现现实的校准。
   - 结合 `TDFlow` 数据，AI 时代最立竿见影的收益来自「独立于内部实现细节的高质量行为验收测试」；至于测试是在写代码前还是后动笔，目前 8 篇论文中并无受控对照实验裁定胜负，实操上先想清模块边界与接口不变量、再立行为测试是兼顾两端的做法。

3. **教条 DRY vs 可控局部重复（RYAN）**
   - Justin Holt（2026-09-24）提出 RYAN（Repeat Yourself As Needed）：在代理编程时代，为了消除三五处长相相近的代码而强行抽离共享 helper，会放大 agent 改一处坏多处的连带半径；*The Pragmatic Programmer* 原意是「同一条业务知识只留一份权威来源」，并非代码外观去重。

> **Status: Disputed**
> 在新时代一线构建者对照中，旧时代书单高频经典 *The Mythical Man-Month: Essays on Software Engineering*（《人月神话》）也出现了跨代际分歧：OpenAI Sherwin Wu（2026-02-12）仍明确推荐该书，而 Claude Code 核心成员 Thariq Shihipar（2026-07-21）公开反对其中「绝不重写」信条，主张在具备完善测试套件的前提下赞成重写并以 Anthropic 内部用 Rust 重写 Bun 上线为例。详见 [AI 时代新锐人物全量书单与非书学习载体清单](new-era-builders-reading-and-learning-catalog.md)。

## 推荐者路径依赖与商业激励审计

- **作者自推与怀旧路径依赖**：多位大师开出的药方与其毕生代表作高度重合（如 Uncle Bob 推 Clean 系列、Kent Beck 推 TDD 与 Tidy First、Dave Farley 推持续交付与现代软件工程）。引用时应把「方法论本身被独立实证复现的部分」与「个人职业立场」分开看待。
- **内容与付费课程的商业协同**：Matt Pocock 在 `aihero.dev` 公开传播 deep modules、tracer bullets 与 agent skills 指南，同时运营付费训练营（`software-factories-for-real-engineers-xdy1m`）。其推荐的具体概念经得起检验，但诸如把某本书排「第一」的主观位次不宜直接照搬。
- **节目页 `References` 混杂边界**：播客文字稿底部的参考链接常混入嘉宾口头顺带一提的书名与编辑补充链接（如 Sam Newman 访谈页），入库归因须严格区分「本人明确推荐」与「节目参考列及」。

## 本机 15 轮小样本对照记录与过设计复盘

本会话曾在 `/tmp/se-fundamentals-bench/` 用固定模型 `deepseek-v4.1-flash-fast`（`opencode-go`）、无头模式 `omp -p` 各跑每组 `n = 3` 共 15 轮受控对照（此前首轮实验 1 因 `deep_module` 样本误留 4 条剧透注释与独有 5 步 docstring 而整批作废，清理并对齐条件后重跑）：

- **实验 1（约 200 行计费模块修复与扩展，hidden total = 12）**：`clean_code`（8 文件）与 `deep_module`（3 文件）均 3/3 达成 12/12 全过；`deep_module` 的 `read` 均值（8.67 对 12.00）与总 token 均值（263,299.7 对 307,314.3）更低，但墙钟耗时均值更长（156.66 s 对 114.54 s），且因 `cacheRead` 均值更低（189,269.3 对 244,266.7）导致费用均值略高（0.02992 对 0.02675 USD）。
- **实验 2（全新限流器实现，hidden total = 16）**：`baseline`、`plain_english` 与 `leading_words`（塞入模式行话）三组均 3/3 达成 16/16 全过；相对 `baseline`，`leading_words` 的总 token 增幅 +36%（210,451.3 对 154,399.0）、输出 token +53%（15,908.3 对 10,421.0）、墙钟耗时 +77%（106.28 s 对 60.02 s）、费用 +52%（0.03118 对 0.02051 USD），函数总数均值也略多（9.67 对 8.67 与 7.33）。
- **边界与方法论教训**：单模型、200 行自写小样本、每组 `n = 3` 仅能说明「正确率持平、过程导航与提示词行话开销存在差异」，不足以对宽泛的软件工程方法论做方向性定论。在已有大样本跨仓库实证论文的前提下，临时手写小基准极易引入样例信息泄露且投入产出比低；后续评估工程原则应优先核查大样本一手实证文献，避免用微型自测替代论文证据。

## 未核查边界

- 3 段 YouTube 视频（Matt Pocock 演讲、Uncle Bob 直播等）因无登录态触发反机器人拦截，未拉取原始逐字字幕，相关书目与观点均已回退至第一方博客、官网、播客文字稿与 GitHub 原文核对。
- Neal Ford 与 Mark Richards 的 *Architecture as Code* 目前仅核到 2026 O'Reilly 文章与培训主题，正式成书出版日待后续补核。

> **Status: Outdated** (2026-12-31)
> 已核实该书由 Neal Ford、Mark Richards、Jonathan Johnson 合著，完整书名为 *Architecture as Code: Specifying Architecture for Humans and Agents*，O'Reilly Media 现已上线 Early Release（计划 2027-03，在线预览版 ISBN `979-8341640368`，平装预售 ISBN `979-8-3416-4038-2`）。另需区分规则表达形式与执行机制：把 Markdown 里的架构依赖规则改写成 DSL 交给 LLM 阅读，不会自动带来确定性校验保证，真正提供确定性反馈的是独立于模型的计算型检查程序；书内 ADL 由确定性工具执行与由 Agent 解释的具体比例仍待正式定稿后核验。详见 [架构约束的表达、执行与裁决：LLM、确定性程序与人的分工](../software-architecture/architecture-constraints-and-execution-boundaries.md)。

## See Also

- [《A Philosophy of Software Design》精读：深模块、设计取舍与事实核查](../software-architecture/aposd-critical-synthesis-and-fact-checks.md)
- [架构约束的表达、执行与裁决：LLM、确定性程序与人的分工](../software-architecture/architecture-constraints-and-execution-boundaries.md) — 自然语言、DSL、可执行规则与人工裁决的边界拆解
- [AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md) — 完整 95 本选书池与出版社核验日期
- [AI 时代新锐人物全量书单与非书学习载体清单](new-era-builders-reading-and-learning-catalog.md) — 新时代全量书目差集、跨界读物与四类 18 项非书学习载体
- [AI 时代新锐人物的基本功立场：63 位样本双轴对照、反方实证与归因纠正](new-era-builders-fundamentals-stances-and-counterevidence.md) — 63 位新时代人物双轴 MECE 定位、无人审码与 vibe coding 复盘及数据源纠正
- [交付提速的组织上限：认知债、3X 错配与文化天花板](../software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md) — Fowler & Beck 怀旧路径依赖边界与 DX 企业实证
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](../software-factory/software-factory-slop-and-verification-limits.md) — SlopCodeBench 演讲补充、Anti-Slop Manifesto 与自动化验证边界
- [范围控制与验证纪律](../agent-tooling/scope-control-and-verification-discipline.md) — 证据口径与避免过度实验的通用纪律对照
- [AI 辅助读书：重度读者做法与认知实证边界](ai-assisted-book-reading-practices-and-evidence.md) — 读这些书时的人机分工与四项认知实证依据
- [read-book 技能的设计依据与验证边界](read-book-skill-design-rationale.md) — `.agents/skills/read-book/` 的设计决策与验证边界
