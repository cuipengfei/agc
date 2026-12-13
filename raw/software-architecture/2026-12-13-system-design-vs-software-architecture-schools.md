# System Design 与 Software Architecture 的界线及代表流派考证

> Source: 会话调研与一级出处核验（Martin Fowler, Robert C. Martin, Neal Ford & Mark Richards, Philippe Kruchten, CMU SEI, Martin Kleppmann, John Ousterhout, David L. Parnas, Simon Brown, Matthew Skelton & Manuel Pais, Gregor Hohpe, Fred Brooks）
> Collected: 2026-12-13
> Published: Unknown

## 一、敏捷与企业软件架构脉络（三位核心作者）

### 1. Martin Fowler

- 来源 1：*Software Architecture Guide*（2019-08-01），https://martinfowler.com/architecture/
- 来源 2：*Who Needs an Architect?*（IEEE Software，2003-07/08），https://martinfowler.com/ieeeSoftware/whoNeedsArchitect.pdf
- 原文要点：
  - 反对把 architecture 与 programming 割裂，主张 "good architecture is something that supports its own evolution, and is deeply intertwined with programming"。
  - 引用 Ralph Johnson 的两句界定：
    - "the shared understanding that the expert developers have of the system design"（并补充 "This understanding includes how the system is divided into components and how the components interact"）。
    - "the decisions you wish you could get right early in a project"，并总结为 "Architecture is about the important stuff. Whatever that is."。
  - 在该语境下，system design 是整个系统的设计本身，architecture 是其中最关键、改动代价最高的决策集合，两者是包含与聚焦关系，而非两门独立学科。

### 2. Robert C. Martin（Uncle Bob）

- 来源：*Clean Architecture: A Craftsman's Guide to Software Structure and Design*，Chapter 1 "What Is Design and Architecture?"，https://www.oreilly.com/library/view/clean-architecture-a/9780134494272/ch1.xhtml
- 原文要点：
  - 明确否认 design 与 architecture 的割裂："I'll assert that there is no difference between them. None at all."。
  - 指出常见误用："The word 'architecture' is often used in the context of something at a high level that is divorced from the lower-level details, whereas 'design' more often seems to imply structures and decisions at a lower level."。
  - 以建筑师为例说明低层细节（门、开关、插座）支撑高层决策，两者共同构成完整设计；软件架构的目标是降低构建和维护系统所需的人力成本。

### 3. Neal Ford & Mark Richards

- 来源 1：*Fundamentals of Software Architecture*, 2nd Edition（O'Reilly，2025），https://www.oreilly.com/library/view/fundamentals-of-software/9781492043447/
- 来源 2：*Head First Software Architecture*（与 Raju Gandhi 合著，Thoughtworks 节选，2024-03-28），https://www.thoughtworks.com/content/dam/thoughtworks/documents/books/head-first-software-architecture_excerpt.pdf
- 原文要点：
  - 软件架构的四个维度（four dimensions）：
    1. Architecture Style（架构风格，如分层、事件驱动、微服务、空间架构等拓扑）
    2. Architecture Characteristics（架构特性，即扩展性、可用性、性能、安全性、可维护性等非功能需求）
    3. Logical Components（逻辑组件，承载业务职责的模块单元）
    4. Architecture Decisions（架构决策，"define the rules for how a system should be constructed"）
  - 软件架构两定律：
    - First Law："Everything in Software Architecture is a trade-off"
    - Second Law："Why is more important than the how."
  - 区分 Architecture 与 Design 的三条连续谱标尺：
    1. Strategic versus tactical decisions（战略性影响长期与其他决策，战术性偏短期与局部）
    2. Level of effort（构建和修改所需投入成本高低）
    3. Significance of trade-offs（权衡取舍的份量轻重）
  - 分布式架构、数据库分区、缓存、网络八大谬误等常被归入 System Design 的主题，均被直接纳入 Software Architecture 体系。

## 二、补全视角的四个其他流派（9 份一级出处）

### 4. Philippe Kruchten（1995）— 4+1 View Model

- 来源：*Architectural Blueprints—The "4+1" View Model of Software Architecture*，IEEE Software Vol. 12, Iss. 6, pp. 42-50，1995-11，https://www.cs.ubc.ca/~gregor/teaching/papers/4+1view-architecture.pdf
- 要点：用 logical、development、process、physical 四套并行视图加 scenarios（+1）描述同一软件密集型系统，分别回应最终用户、开发者、系统工程师和项目经理等不同干系人的关注面。

### 5. Simon Brown — C4 Model

- 来源：*The C4 model for visualising software architecture*，https://c4model.com/
- 要点：按 Context（Software System）、Container（可独立部署的进程或数据存储）、Component、Code 四层缩放表达同一系统；前两层贴近 System Design 的部署与进程视角，后两层贴近 Software Architecture 的代码组织视角。

### 6. David L. Parnas（1971）— Information Hiding

- 来源：*On the Criteria To Be Used in Decomposing Systems into Modules*（CMU-CS-71-101，1971-08），https://prl.khoury.northeastern.edu/img/p-tr-1971.pdf
- 要点：将 module 视为职责与工作分配单元（responsibility / work assignment unit），主张按「可能变化或困难的设计决策」划分模块并隐藏数据结构与表示细节，反对按执行流程图步骤切分模块。

### 7. John Ousterhout — Deep Modules

- 来源：*A Philosophy of Software Design*（第 2 版节选），https://web.stanford.edu/~ouster/cgi-bin/aposd2ndEdExtract.pdf
- 要点：复杂度是让软件难以理解或难以修改的一切因素；主张设计「深模块」（deep modules），用简洁接口隐藏大量内部复杂度与信息，降低调用方认知负荷，直接反对为了函数短小而切出大量浅模块。

### 8. Martin Kleppmann — Data-Intensive Guarantees

- 来源：*Designing Data-Intensive Applications*，https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/
- 要点：围绕可靠性（reliability）、可扩展性（scalability）和可维护性（maintainability）三条主线，系统分析复制、分区、事务隔离与一致性保障，是现代互联网语境下 System Design 的分布式数据核心脉络。

### 9. CMU SEI（1998）— ATAM

- 来源：Rick Kazman 等，*The Architecture Tradeoff Analysis Method (CMU/SEI-98-TR-008)*，1998，https://www.sei.cmu.edu/library/the-architecture-tradeoff-analysis-method/
- 要点：把性能、可用性、可修改性、安全性写成可量化场景，在编码前系统识别架构中的风险点、敏感点（sensitivity points）与权衡点（tradeoff points）。

### 10. Matthew Skelton & Manuel Pais — Team Topologies

- 来源：*Team Topologies*，https://teamtopologies.com/
- 要点：以团队认知负荷（team cognitive load）为约束，通过四种团队形态与三种协作模式把组织边界与软件交付流一起设计。

### 11. Gregor Hohpe — The Architect Elevator

- 来源：*The Architect Elevator*，https://architectelevator.com/
- 要点：架构师连接业务高层决策与一线工程实现，通过清晰的决策纪律和多维权衡框架协助各方拍板。

### 12. Fred Brooks（1986）— No Silver Bullet

- 来源：*No Silver Bullet: Essence and Accidents of Software Engineering*（1986），https://www.cs.unc.edu/techreports/86-020.pdf
- 要点：区分问题本身固有的本质复杂度（essential complexity）与工具和工程方案额外引入的偶然复杂度（accidental complexity）。

## 三、会话机制归纳与现实约束（非单一出处引文）

- **阻力来源分化**：两者底层都在划边界、管依赖、做取舍；但在语境分化后，Software Architecture 主要对抗代码变化成本与长期理解负担，System Design 主要对抗网络超时、磁盘吞吐、机器故障等物理限制与运行时失效。进程内调用与跨网络调用的失败模式差异显著。
- **三项常被漏掉的取舍维度**：
  1. 数据重力与状态迁移（Data Gravity & State Migration）：在线迁移海量数据与分区键的成本往往远高于代码重构。
  2. 团队所有权与交付节奏（Ownership & Delivery Cadence）：单队自治与跨多队协作对应的合理边界不同。
  3. 可观测性与故障恢复半径（Observability & Blast Radius）：系统设计需覆盖超时、重试风暴下的监控、降级与止损。
- **三个同形邻近领域**：
  1. 系统工程（Systems Engineering）：需求分解、接口控制文档（Interface Control Document）、失效模式与影响分析（Failure Mode and Effects Analysis）；差异在于硬件规格需前置冻结，软件持续演化。
  2. 建筑分层演化（Stewart Brand 的 Shearing Layers）：按变化速率隔离慢变化层与快变化层；差异在于软件缺乏物理空间直观性且变更压力更高。
  3. 组织设计（Organizational Design）：控制跨度（Span of Control）与协调成本（Coordination Cost），在自治速度与跨组复用间权衡；差异在于人的激励与沟通损耗不能机械等同于代码调用。
