# 多 Agent 黑板交接、反编排论点与基础软件信任瓶颈

> Sources: 冯若航（Vonng）, 2026-12-24 & 2026-12-25; H. Penny Nii (AI Magazine), 1986; Frank Buschmann et al. (POSA1, Wiley), 1996; Wiley / O'Reilly / ACCU / Douglas C. Schmidt POSA 书目核验, 2026-12-26
> Raw: [冯若航两篇 AI 软件工程实战文摘录：反重度编排器、黑板模式与基础软件信任瓶颈](../../raw/harness-engineering/2026-12-24-vonng-orca-overkill-and-pray-to-ai.md); [黑板模式（Blackboard Pattern）历史溯源与 POSA 丛书五卷书目核验](../../raw/software-architecture/2026-12-26-blackboard-pattern-and-posa-series-bibliography.md)
> Updated: 2026-12-26

## Overview

围绕多 Coding Agent 协作与软件工程能力边界，冯若航在 2026-12-24 与 2026-12-25 连发两篇实战长文，把讨论重心从「选哪款编排外壳」和「模型是否替代敲代码」拉回到上下文治理、验证开销与长期生产信任。结合黑板模式（Blackboard Pattern）在传统 AI 与软件架构文献中的原始定义，可以清晰标出「共享文档黑板替代重度编排器」的成立条件、被简化掉的调度层，以及轻验证应用软件与核心基础设施在 AI 时代的成本分化。

## 一、反重度编排器：1→100 与 100→110 的两笔账

冯若航在 2026-12-24 的《其实没必要上 T3 Code 和 Orca》中记录，自己在真实项目里安装并试用 T3 Code 与 Orca 一段时间后全部卸载，退回原生的 Codex、Claude Code 和 Antigravity。他的核心理由分为收益与成本两面：

- **收益边界**：编排器瞄准的是开发者已经把原生 CLI 用熟后的窄场景——自动包 `git worktree`、多终端分屏、多路赛马、集中审阅 Diff 与 Handover。作者用「100 倍推到 110 倍」（微调 10%）形容这一层增量，指出决定胜负的 **1 倍到 100 倍**跃迁全在编排工具之外，依赖五项基本功：SDD（规格/文档驱动开发）、异构模型对抗式 Review、高密度自动化测试、周期性重构治理架构复杂度，以及在稳固护栏下派发大颗粒度目标。
- **成本边界（放弃 Orca 的直接原因）**：原生 CLI 底层抽象同构且透明（目录上下文 + `AGENTS.md` + 读/写/跑命令验证循环）；重度编排器为省少量操作引入大量 Hook 与包装私货上下文，污染工作区和会话环境，且多仓库联合工程踩中单仓库 `git worktree` 模式最别扭的场景。
- **保留的适用门槛**：作者未全盘否定编排器——当项目上下文已治理清晰、并发 Agent 多到人工当「总线」忙不过来时，编排器适合抠 100 到 110 的增量，且前期沉淀的文档可直接充当编排器 Spec。

## 二、黑板模式（Blackboard Pattern）溯源与 Mimus 简化版对照

冯若航将每个 Coding Agent 视作「患有失忆症的顶级天才」，反对寄望编排器或自动摘要框架隐式同步记忆，主张以根目录 `AGENTS.md`（项目宪法）锚定 **Spec-Anchored** 规则，配合可索引的伴生文档站保存四类外置记忆（Idea 可行性评估、ADR 架构决策及淘汰原因、疑难 Bug 排查闭环、测试计划与验收结论），并称其为计算机科学经典的黑板模式。

### 经典黑板模式的原始三组件（1971–1996）

核查一手文献确认，黑板模式确属传统 AI 与软件架构的正统经典模式：

1. **起源（HEARSAY-II）**：H. Penny Nii 在 1986 年 *AI Magazine* 综述中记载，首个黑板系统是卡内基梅隆大学 1971 年至 1976 年研制的语音理解系统 HEARSAY-II（Erman et al, 1980），用于解决无确定性单步解法的问题——声学、音节、词汇、短语等独立模块在分层公共区域不断贴出并细化假设。
2. **标准三件套（Nii 1986）**：**Blackboard**（分层的全局共享求解数据结构）、**Knowledge Sources**（彼此独立、互不直连、只读写黑板的专业模块）、**Control**（监听黑板变化并按机会主义推理策略动态调度下一知识源的控制组件）。
3. **进入架构经典教材（1996）**：Frank Buschmann 等人在 *Pattern-Oriented Software Architecture, Volume 1: A System of Patterns*（POSA1，Wiley，1996 年 8 月）第 2 章仅收录了 8 个架构模式，Blackboard 位列其中（其余为 Layers、Pipes and Filters、Broker、MVC、PAC、Microkernel、Reflection）；同年 Mary Shaw 与 David Garlan 等文献亦将其归入 Repository（共享仓库）风格的子类。

### 经典定义与 Mimus 工作流的异同

在多仓库 PostgreSQL 19.x 分支项目 **Mimus**（`~/mimus`）中，冯若航在顶层布置 `AGENTS.md`（第 43 行声明 `spec-anchored` 模式）、对外 `docs/`、内部 `spec/`（`core`/`idea`/`spec`/`arch`/`adr`/`ops` 六栏，截图实时追踪 72 条 SPEC，含 `IDEA-0001` 至 `IDEA-0017`、`SPEC-001` 至 `SPEC-032` 与只追加不改写的 `ADR-0001` 至 `ADR-0020`），并列 `mimus/`、`patch/`、`pg_tde/`、`pg_mysql/`、`babelfish/`、`spock/` 六个代码/补丁目录，借助本地 `hugo serve`（Oink 主题，原生 Markdown 加自动 `llms.txt`）实时监工，让 Codex 与 Claude Code / Antigravity 围绕黑板接力或做对抗式 Review。

与经典黑板模式对照可见两点边界：

- **吻合部分**：多个异构知识源（不同 Coding Agent）彼此不建立进程通信，完全经由共享持久状态（代码库 + `spec/` 文档站）协作求解大型开放式工程问题。
- **被省去的部分**：经典模式中的自动化 **Control 调度器**在 Mimus 中并未程序化，而是由**开发者本人**看本地文档站手动触发与切棒。因此该做法实质上是「人工充当调度器的简化版黑板 / 共享仓库交接」。

### 附：POSA 丛书五卷书目核验（Wiley，1996–2007）

POSA 全系列共 5 卷（无第 6 卷），全套合计约 2,600 页；核对 Wiley、O'Reilly、Google Books、Open Library、Hillside、ACCU 精装书评与 Douglas C. Schmidt 系列页发现两处常见口径差异（POSA3 出版年与 POSA2 电子版页数）：

| 卷号 | 书名与作者 | 出版时间 | 页数与版本口径 | 核心内容 |
|---|---|---|---|---|
| POSA1 | *A System of Patterns*（Buschmann 等） | 1996 年 8 月 | Wiley 标 496 页；Hillside 标 476 页；Open Library 正文 457 页 | 全系列总纲，跨架构模式、设计模式与惯用法，第 2 章收 Blackboard |
| POSA2 | *Patterns for Concurrent and Networked Objects*（Schmidt 等） | 2000 年 9 月 | O'Reilly 含前置页 666 页；ACCU 精装书评正文 633 页；Wiley 2013 重排电子版条目另标 450 页 | 17 个并发与网络模式（服务访问配置、事件处理、同步、并发） |
| POSA3 | *Patterns for Resource Management*（Kircher、Jain） | 2004 年 6 月（Schmidt 个人页旧记 2003） | Wiley 精装与电子版一致标 320 页 | 系统资源的获取、协调与释放全生命周期模式 |
| POSA4 | *A Pattern Language for Distributed Computing*（Buschmann 等） | 2007 年 4 月 | Wiley 与 Google Books 标 640 页 | 串联前几卷与既有文献数百模式的分布式计算模式语言 |
| POSA5 | *On Patterns and Pattern Languages*（Buschmann 等） | 2007 年 4 月至 5 月 | Wiley、Google Books 与 O'Reilly 一致标 490 页 | 模式方法论与模式语言组织方式 |

## 三、编码退场、软工隐性本能与基础软件信任瓶颈

2026-12-23，VictoriaMetrics 作者兼 CTO Aliaksandr Valialkin（`@valyala`）发帖称若因觉得 AI 写代码比自己好而交由 AI 生成代码，就已失去代码控制并迅速变废，该帖获得超过 200 万浏览与大规模嘲讽（尽管 VictoriaMetrics 官方贡献指南的 AI Policy 实际允许 AI 写代码与测试、只要求提交者理解并负责）。冯若航在 2026-12-25 的《跪着向 AI 之神许愿，出不了下一个 VictoriaMetrics》中指出 Valialkin 首句存在逻辑跳跃，但认为借此群嘲基础软件作者忽略了三项硬现实：

### 1. 「知道自己在干什么」本身就是内化的软件工程能力

- **Theo 的反证时间线**：嘲讽 Valialkin 的 Theo 在开喷前 6 小时（2026-12-24）刚复盘将 T3 Code 重度用户（样本为本人）的 SQLite 空间占用压减约 80%。他自述 Opus、Astra、Neon 最多只压到 ~30% 且伴随妥协、模型还在数据能否删除之间反复摇摆；最终达成 80% 靠的是亲自分析空间占用、埋点监控、亲自读代码、提假设、建测试环境并用真实负载验证。
- **冯若航维护 SILO 的开销结构**：其接手的 MinIO 分支 SILO 官网截图标示累计 19,163,203 次 Docker 拉取（近两月月均超 800 万）、5,123 个 Star、57 个版本与 852 个公开引用项目。作者自述一行源码未看、全靠 Codex 与 Claude 生成，但执行更严格的设计文档、ADR 与差分测试，消耗的 Token 有 **80%** 砸在测试与验证上，仍占去其约 **五分之一（20%）** 的工作时间。
- **代际追问**：如汪源评论所述，资深工程师的软件工程判断已内化为本能，难以体验没有软工的结果；老一代靠十几年事故攒下的品味（Taste）与判断力（Judgment）驾驭 AI，若新人从第一天起将思考、调试与验证全外包，下一代扛事工程师的判断力来源尚未解决。

### 2. 单机跑分与生产级替代之间的鸿沟

- 冯若航口述探探时期约 5,000 万条时间序列从 12 台 64 核 256GB 物理机跑 Prometheus 迁到 3 节点 VictoriaMetrics，内存与磁盘降至 1/4、查询性能提升至 4 倍。
- 对照案例 **EsMetrics**（2026 年 7 月，Claude 为主力贡献者，用 Rust 重写 VictoriaMetrics 核心结构与算法）：项目方单机自测宣称写入吞吐从 373 万/秒提至 500 万/秒、峰值内存从 751 MiB 压至 179 MiB、10 类 TSBS 查询延迟全线下降；但仓库现实仅有 2 个 Star、1 个 Fork、5 次提交且 5 个月未更新。实验室单点跑分远不等于存储格式兼容、集群分片稳定、海量边缘查询与十年生产兜底。

### 3. 两类软件的成本分化与验证增速剪刀差

| 软件类别 | 典型例子 | AI 时代成本结构变化 |
|---|---|---|
| 轻验证应用软件 | 小工具、展示页、独立游戏、一次性内部系统 | 肉眼即可验收、崩溃可次日热修；总成本大幅压缩，供给爆发 |
| 基础设施与核心系统 | 数据库、存储引擎、操作系统、时序库、支付清算 | 代码生成与单次验证降本，但长期兜底、极端故障抗性与信任成本仍占生命周期绝对大头 |

AI 降低了单次验证成本，但代码生成增速扩张得更快（从过去「十天写码两天验证」变成「十分钟吐出过去一年的代码量」），使验证与长期信任反而成为卡死交付的头号瓶颈。

## 证据边界

- 冯若航两篇文章属基于个人多仓库基础软件工作流的经验复盘与观点评论，不含受控对照实验；「1→100」与「100→110」为量级比喻，SILO 的 80% 验证 token 占比与五分之一工时、探探时期 12 台换 3 节点均为作者口述与自报比例。
- EsMetrics 跑分来自其仓库 README 单方自测，未经独立复测；仓库活跃度来自文章配图快照。
- 对 Mimus 工作流「省去自动 Control 调度器、属人工调度版黑板」的归类，是基于 Nii（1986）与 POSA1（1996）定义与原文描述的机制比对推断。
- 冯若航对 Orca/T3 Code 的负收益评价对应多仓库底层基础设施场景，与单人前端/全栈本地视觉调试台场景的取舍不同。

## See Also

- [文档、测验与 AI 代码库的认知债务](documentation-and-cognitive-debt.md) — 文档、测验与轨迹视图治理理解债的早期框架与实证
- [Markdown 到 HTML 的两条渲染路线（OINK 与 answer-me-with-html）](../agent-tooling/markdown-to-html-renderers-oink-vs-amwth.md) — OINK 渲染器定位与冯若航早期外挂记忆观点
- [Herdr、Orca 与 Multica：定位、用户画像与开箱真实功能差距](../agent-development-environments/herdr-orca-multica-comparison.md) — 单人视觉工作台 Orca 与终端/团队工作台的实测能力边界
- [交付提速的组织上限：认知债、3X 错配与文化天花板](../software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md) — 欧美企业遥测、认知债与评审瓶颈对照
- [System Design 与 Software Architecture 的界线及代表流派](../software-architecture/system-design-vs-software-architecture.md) — 经典软件架构流派与系统约束坐标系
- [VictoriaMetrics、VictoriaStack 与可观测性常见组合](../database-storage/victoriametrics-and-observability-stacks.md) — VictoriaMetrics 与 VictoriaStack 的架构、采集器分工与部署形态
