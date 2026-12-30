# 架构约束的表达、执行与裁决：LLM、确定性程序与人的分工

> Sources: Neal Ford & Mark Richards（O'Reilly Radar，2026-04-09）；Neal Ford 书目页与 O'Reilly Media Early Release 目录（计划 2027-03）；本仓 `reading/GLOSSARY.md` 与 2026-12-31 会话讨论记录
> Raw: [架构约束的表达、执行与裁决：一手原文摘录与会话质疑记录](../../raw/software-architecture/2026-12-31-architecture-constraints-execution-boundaries.md)
> Updated: 2026-12-31

## Overview

在编码代理参与日常开发的仓库里，常会讨论把 `AGENTS.md` 等自然语言架构约束进一步改写为机器可读的 DSL 或「架构即代码」（Architecture as Code）。本文区分规则的表达形式、执行机制与裁决主体，明确 LLM、确定性检查程序与人各自能承担什么职责，并梳理 Neal Ford 与 Mark Richards 相关论述中已证实与待验证的边界。

核心判断：**规则的表达形式、判断机制与强制能力是三个可以独立变化的维度。** 将自然语言改写为自定义 DSL，如果消费者仍然是 LLM，本身不会把概率性遵循变成确定性执行。

## 一、谁消费架构描述？

同样一条架构约束（例如「领域层不得直接依赖基础设施层」），因消费者与执行链条不同，生效机制截然不同：

| 表达方式 | 消费者 | 判断机制（对照词表） | 生效方式 |
|---|---|---|---|
| `AGENTS.md` 中的自然语言 | LLM | Inferential（推断型） | 模型理解上下文并尝试遵守，作为 Feedforward（前馈）引导 |
| 直接放进上下文的自定义 DSL | LLM | Inferential（推断型） | 仍由模型按 token 概率解释并尝试遵守，无解释器级执行保证 |
| ArchUnit 等可执行架构测试 | 确定性检查程序 | Computational（计算型） | 静态或测试期分析实际依赖关系，输出确定性违规结果 |
| DSL + 专用解析器与检查器 | 确定性检查程序 | Computational（计算型） | 解析形式化规则并对代码或运行态做可重复校验 |
| DSL + 规则代码生成器 | 生成器与测试框架 | Computational（计算型） | 从统一定义生成可执行检查代码，由测试或构建链运行 |

把 `AGENTS.md` 改写成 DSL 却仍交由 LLM 阅读，顶多可能影响上下文长度或表述歧义（实际收益还需测量），并不会获得形式语言解释器的执行语义。真正产生确定性约束的环节，是后端存在独立于模型的计算型检查程序。

## 二、谁发现架构偏移？

Neal Ford 与 Mark Richards 在 2026-04-09 发表的 O'Reilly Radar 文章中，明确将 *Architecture as Code* 定位为获取确定性结构反馈的手段：

> Having the structure of your architect defined as code allows deterministic feedback on structural integrity.

文章同时提到，在代理编程里越来越常见的做法是将基础约束（foundational constraints）与期望功能行为分离：把代码结构、复杂度、耦合与内聚等可度量约束客观定义为规则后，代理必须在约束边界内求解。例如对圈复杂度设限后，模型处理涉及 50 个州的算法时就无法靠 50 分支的 `switch` 暴力过关，而必须寻找满足复杂度上限的实现。

按执行阶段与覆盖面划分，不同偏移发现机制各有边界：

1. **静态分析与架构测试（如 ArchUnit、复杂度阈值、依赖规则检查）**：以计算型方式稳定捕获分层越界、循环依赖与复杂度超标，可放进本地改码当下（In-Loop）或 CI。
2. **运行时观测与遥测**：捕获静态依赖图看不见的动态耦合、超时级联、性能退化与流量异常。
3. **推断型审查（LLM Review）**：覆盖难以写成形式规则的语义一致性、命名意图与局部可读性，结果具概率性，适合作为软信号而非唯一防线。

## 三、谁决定是否放行？

「发现架构偏移」与「阻断变更」需要拆开设计。Neal Ford 与 Mark Richards 在 2026-04-09 原文中强调：

> This isn’t a testing framework; it’s a feedback framework.

他们举了一个具体场景：当开发者新增了一个原架构设计中未列出的组件时，这未必是实现错误，也可能是原设计遗漏了真实需求。确定性检查的价值在于第一时间把这种结构偏离报告出来，而不是无条件将其判为失败。

这一区分与本仓 `reading/GLOSSARY.md`（沿用 Birgitta Böckeler *Harness Engineering for Coding Agent Users*）的三轴正交模型直接吻合：

- **Feedforward（前馈）** 与 **Feedback（反馈）**：区分规则在行动前引导，还是在行动后回报结果。
- **Computational（计算型）** 与 **Inferential（推断型）**：区分判断由显式规则计算得出，还是由模型推断得出。
- **Hard（硬门禁）** 与 **Soft（软信号）**：区分越界后直接阻断流程，还是仅发出信号交由接收者决定。

因此，同一套确定性架构检查可以按风险分层配置：明确不可违反的底线（如禁止核心领域层直接访问数据库驱动、圈复杂度硬上限）设为 **Computational + Hard**，让代理在循环内自行修正；而新组件出现、模块边界扩展等需要上下文权衡的变化设为 **Computational + Soft**，触发人工审阅。

## 四、谁修改架构意图？

当确定性检查报告偏离、且该偏离并非简单违规时，裁决权必须回到人：由人做 **Human Review（人工审阅）** 与 **Steering（掌舵）**，判断究竟应当修正实现以贴合原设计，还是原有架构意图已不适应新业务，需要更新架构定义并评估它对其他组件的影响。

```mermaid
flowchart TD
    A["人定义架构意图"] --> B["自然语言：设计动机与取舍背景"]
    A --> C["可执行规则：可度量的结构与依赖约束"]
    B --> D["Coding Agent 生成与修改代码"]
    C --> E["确定性检查程序"]
    D --> E
    E -->|"硬门禁违规（Hard）"| D
    E -->|"软信号偏离（Soft）"| F["人工审阅（Human Review）"]
    F -->|"修正设计并更新约束（Steering）"| A
```

## 五、事实与待验证边界

*Architecture as Code: Specifying Architecture for Humans and Agents*（Neal Ford、Mark Richards、Jonathan Johnson，O'Reilly Media，Early Release，计划 2027-03，在线预览版 ISBN `979-8341640368`，平装预售 ISBN `979-8-3416-4038-2`）目前公布的目录包含九个架构交叉面（实现、数据、工程实践、系统集成、团队拓扑、基础设施、企业治理、业务关注点及生成式 AI）与附录 `Appendix A. ADL Reference Guide`，展示如何用 ADL（Architecture Description Language）描述架构并与 AI Agent 协同治理。

| 项目 | 当前证据状态 | 说明 |
|---|---|---|
| 作者追求架构结构的确定性反馈与可度量硬约束 | 已核实（一手原文） | 见 2026-04-09 O'Reilly Radar 文章关于结构完整性反馈与圈复杂度约束的论述 |
| 新增组件应先作为反馈交人评估，未必直接阻断 | 已核实（一手原文） | 见同篇原文「feedback framework」案例 |
| 预览版目录包含 ADL 描述、Agent 治理与代码再生范围 | 已核实（作者与出版社目录） | 见 `nealford.com/books/aac.html` 与 O'Reilly Early Release 目录；标注内容尚未定稿 |
| 将自然语言换成 DSL 交给 LLM 不会自动获得确定性执行保证 | 机制推断 | 基于 LLM 概率推理与形式解释器执行语义的差异 |
| 书内 ADL 究竟有多少规则由专用确定性程序执行、多少交由 Agent 解释 | 未知（待核） | 公开文章与目录尚未披露工具链执行细节 |
| 引入统一 ADL 相对直接维护 ArchUnit 等现有架构测试是否更划算 | 待实践验证 | 仅当单份 ADL 能同时驱动校验、图表与上下文并减少漂移时才成立；若仍需并行维护 DSL、测试与文档，反而增加漂移面 |

## See Also

- [System Design 与 Software Architecture 的界线及代表流派](system-design-vs-software-architecture.md) — 架构边界与多视图流派对照
- [基本功重排的实证依据、核心矛盾与边界](../software-fundamentals-reading/evidence-contradictions-and-limits.md) — Markdown 架构依赖规则漂移实证与本书出版状态更正
- [AI 时代软件工程基本功书单（全量 95 本重排）](../software-fundamentals-reading/ai-era-fundamentals-book-list.md) — `#22` *Architecture as Code* 书目定位
- [AI 时代防 Big Ball of Mud 的 26 个检查与架构工具盘点](../agent-tooling/ai-era-big-ball-of-mud-review-tools-catalog.md) — 现有可执行架构检查与静态分析工具清单
- [可维护性传感器、Agent TDD、重构经济学与本地模型边界](../harness-engineering/sensors-agent-tdd-refactoring-and-local-models.md) — 传感器与前馈/反馈控制件在代理工程中的分工
