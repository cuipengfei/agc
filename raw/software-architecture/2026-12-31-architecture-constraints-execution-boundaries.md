# 架构约束的表达、执行与裁决：一手原文摘录与会话质疑记录

> Source: Neal Ford & Mark Richards, *Architecture as Code to Teach Humans and Agents About Architecture* (O'Reilly Radar, https://www.oreilly.com/radar/architecture-as-code-to-teach-humans-and-agents-about-architecture/) ; Neal Ford, *Architecture as Code* 书目与预览目录页 (https://nealford.com/books/aac.html) ; O'Reilly Media *Architecture as Code* Early Release 页面 (https://www.oreilly.com/library/view/architecture-as-code/9798341640368/) ; 本仓 `reading/GLOSSARY.md` 与 2026-12-31 会话讨论记录
> Collected: 2026-12-31
> Published: 2026-04-09（O'Reilly Radar 文章）；Early Release 计划 2027-03（书籍）

本文件汇集关于「架构约束由谁消费、由谁执行、由谁裁决」的一手原文摘录、预览版目录事实及本仓词表对应口径。

## 一、会话质疑原话（2026-12-31）

针对「把 `AGENTS.md` 中自然语言描述的架构约束进一步变成机器可读、可执行的架构描述」这一表述，用户提出核心区分：

> 把 AGENTS.md 中自然语言描述的架构约束，进一步变成某种机器可读、可执行的架构描述？
> you mean readable by llm? or readable by deterministic checker code? arch unit, yes, i know, in java
> but turning agents md into some dsl? i doubt if that will help, llm is not executor of dsl, it is just token machine, right?

## 二、O'Reilly Radar 一手原文摘录（2026-04-09）

- **文章**：*Architecture as Code to Teach Humans and Agents About Architecture*
- **作者**：Neal Ford and Mark Richards
- **发布日期**：April 9, 2026（3 minute read）
- **URL**：https://www.oreilly.com/radar/architecture-as-code-to-teach-humans-and-agents-about-architecture/

关键原文摘录：

> We started with the concept of describing all the ways that software architecture intersects with other parts of the software development ecosystem: data, engineering practices, team topologies, and more—nine in total—in code, as a way of creating a fast feedback loop for architects to react to changes in architecture. In other words, we’re documenting the architecture through code, defining the structure and constraints we want to guide the implementation through.

> By defining the components in code (with verifications), the architect can both illustrate and get feedback on the design. However, we recognize that architects don’t have a crystal ball, and design should sometimes change to reflect implementation. When a developer adds a new component, it isn’t necessarily an error but rather feedback that an architect needs to know. This isn’t a testing framework; it’s a feedback framework. When a new component appears, the architect should know so that they can assess: Should the component be there? Perhaps it was missed in the design. If so, how does that affect other components? Having the structure of your architect defined as code allows deterministic feedback on structural integrity.

> Agentic AI shows new capabilities in software architecture, including the ability to work toward a solution as long as deterministic constraints exist. Suddenly, developers and architects are trying to build ways for agents to determine success, which requires a deterministic method of defining these important constraints: Architecture as Code.

> An increasingly common practice in agentic AI is separating foundational constraints from desired behavior. For example, part of the context or guardrails developers use for code generation can include concrete architectural constraints around code structure, complexity, coupling, cohesion, and a host of other measurable things. As architects can objectively define what an acceptable architecture is, they can build inviolate rules for agents to adhere to. For example, a problem that is gradually improving is the tendency of LLMs to use brute force to solve problems. If you ask for an algorithm that touches all 50 US states, it might build a 50-stage switch statement. However, if one of the architect’s foundational rules for code generation puts a limit on cyclomatic complexity, then the agent will have to find a way to generate code within that constraint.

> This capability exists for all nine of the intersections we cover in *Architecture as Code*: implementation, engineering practices, infrastructure, generative AI, team topologies, business concerns, enterprise architect, data, and integration architecture.

## 三、*Architecture as Code* 预览版元数据与公开目录摘录

- **来源 1**：Neal Ford 个人书目页 `https://nealford.com/books/aac.html`（Collected 2026-12-30 / 2026-12-31）
  - 完整书名：*Architecture as Code: Specifying Architecture for Humans and Agents*
  - 作者：Neal Ford, Mark Richards, Jonathan Johnson
  - 出版社：O'Reilly Media
  - 计划出版：March 2027（2027-03；页眉标 `Early release; the contents are not yet final.`）
  - ISBN：`979-8341640368`（O'Reilly 在线预览版；另据 2026-12-30 核验记录，平装纸书预售 ISBN 为 `979-8-3416-4038-2`，Amazon ASIN 为 `B0GTYK6FRT`）
  - 定位摘录：
    > The book is organized around the intersections of architecture with the rest of the software world—implementation, data, engineering practices, team topologies, infrastructure, integration, the enterprise, and the business—showing for each how to describe it in ADL and how to govern it with AI agents.
  - 公开目录结构（十个部分 + Appendix A）：
    - I. Architecture and Generative AI（含 Merging Software Development with Generative AI）
    - II. Architecture and Implementation（含 The Relationship Between Architecture and Source Code、Describing Architecture Using ADL、Governing Architecture Using ADL and AI Agents）
    - III. Architecture and Data（含 Describing Data Using ADL、Governing Data Using ADL and AI Agents、Validating Data Architecture Using AI Agents and Fitness Functions）
    - IV. Architecture and Engineering Practices（Testing、Architecture and Code-Level Metrics、Architecture and Version Control、Deployment Cadence、Versioning Viability、Feature Branches and Toggles）
    - V. Architecture and System Integration（Architecture Quantum、Normalized Distance from the Quantum Main Sequence (NDQMS)、Static/Dynamic/Atomic Coupling、The Scope of Agentic Code (Re)generation）
    - VI. Architecture and Team Topologies（Describing Teams Using ADL、Governing Teams Using ADL and Agents）
    - VII. Architecture and Infrastructure（Dynamic Infrastructure、Nexus Mesh: Who Executes Fitness Functions?、Fitness-Function-Driven Architecture）
    - VIII. Architecture and the Enterprise（Enterprise Architecture Governance、Agents in the Enterprise）
    - IX. Architecture and the Business（Describing Business Concerns Using ADL）
    - X. Summary（Lessons and Principles、Setting Up Your Own Sysops Squad Sandbox、Putting It All Together）
    - Appendix A. ADL Reference Guide
- **来源 2**：O'Reilly Media Early Release 目录摘录（`https://www.oreilly.com/library/view/architecture-as-code/9798341640368/`）
  - 第 1 章 *The Intersections of Architecture* 包含：Architectural Fitness Functions、The Purpose of Architecture as Code（A consistent communication medium between intersections / A feedback framework, not a testing framework / Protection for the inevitable negative trade-offs）。
  - 第 3 章 *Describing Architecture Using ADL* 包含：Defining Domains / Component Interactions / Constraints / Teaching Agents About The Architecture / Specifying Implementation Details in ADL。
  - **公开资料未证实边界**：上述公开文章与目录尚未披露书内 ADL（Architecture Description Language）具体有多少语义由专用确定性解析器或检查器执行，又有多少仍交由 AI Agent 解释；也尚未提供与直接维护 ArchUnit 等现有架构测试框架的实证维护成本对比。

## 四、本仓词表对应定位（`reading/GLOSSARY.md`）

本仓 `reading/GLOSSARY.md`（沿用 Birgitta Böckeler *Harness Engineering for Coding Agent Users*）已将控制件拆为三个可独立组合的维度：

- **Feedforward（前馈）** vs **Feedback（反馈）**：相对于哪次行动起作用（行动前引导，或将已发生行动的结果回传给代理或人）。
- **Computational（计算型）** vs **Inferential（推断型）**：判断如何产生（依据显式算法、形式规则或可执行条件，或依赖模型对上下文与语义的推断）。
- **Hard（硬门禁）** vs **Soft（软信号）**：结果能否阻断流程（条件不满足时直接阻止后续动作，或仅发出信息与告警由接收者决定）。
- **Human Review（人工审阅）** 与 **Steering（掌舵）**：人对具体变更的裁决，以及根据观察到的问题调整控制系。
