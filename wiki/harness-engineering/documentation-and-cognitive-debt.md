# 文档、测验与 AI 代码库的认知债务

> Sources: VONNG, 2026-08-29; Martin Alderson, 2026-08-31; Gergely Orosz / Steve Huynh (The Pragmatic Engineer), 2026-12-03
> Raw: [文档驱动 AI 软件工程](../../raw/harness-engineering/2026-08-29-document-driven-ai-engineering.md); [代码库认知债务测验](../../raw/harness-engineering/2026-08-31-codebase-cognitive-debt-quizzes.md); [The Pulse: Is Amazon’s writing culture collapsing because of AI?](../../raw/harness-engineering/2026-12-03-pragmatic-engineer-amazon-writing-culture-ai.md); [轨迹审计、证据包、奖励作弊与理解债：论文与实证摘录](../../raw/harness-engineering/2026-12-11-trajectory-evidence-and-comprehension-debt.md)
> Updated: 2026-12-12

## Overview

Coding Agent 提高了代码产出速度，却不会自动提高团队对系统的理解。文档负责保存需求、决策和验收依据；测验负责暴露开发者理解与代码现实之间的偏差。两者结合，才是在降低认知债务，而不是单纯增加文字。

## 文档应处在工作流内部

文档驱动不是完工后补 README，而是在三个阶段提供不同约束：

- 开发前：PRD、用户故事与验收边界约束“做什么”。
- 开发中：Session Log 保存完整过程，`AGENTS.md` 或 `CLAUDE.md` 保存可检索索引和稳定规则。
- 交付时：教程或操作手册成为人工验收路径，检查“是否交付了用户真正需要的东西”。

代码擅长保存 What 与 How，却很难独立保存 Why。被否决的方案、隐含约束和失败路径若不记录，下一位 Agent 很可能重新走一遍。

## Quiz 是认知差异探针

让 Agent 单向解释代码，容易制造“听懂了”的错觉。让 Agent 反过来提问，则先固定开发者当前的理解，再把错误答案与实际代码对照。

一个轻量做法是要求 Agent：

1. 提出 5 个难度递增的问题。
2. 等用户回答完再判卷。
3. 对错误答案指出“你以为是什么”和“代码实际是什么”。
4. 继续追问真正影响修改或验收的误区。

Quiz 也可用于复杂重构计划、文档集或 PR，但它只负责发现认知缺口。

## 三种保护不能互相替代

- 文档保存意图和决策。
- Quiz 检测人的理解。
- 测试与运行结果验证系统行为。

Agent 可能误读代码，因此不能让它既出题、判卷，又成为唯一事实来源。高价值问题应能回到源码、测试、运行结果或设计记录。

## 实用闭环

```text
PRD / design note
→ Agent 实现与记录 Session Log
→ 测试锁定行为
→ Agent 针对关键设计出题
→ 人解释系统并完成教程式验收
→ 将新决策回写稳定文档
```

## 文档由 AI 生成时的过滤器失效（Amazon 六页纸与 AI;DR）

当文档本身从“人写、人读”退化为“AI 写、AI 读”，文档驱动工作流原有的思考过滤作用会反向失效。Gergely Orosz 在 2026-12-03 的 *The Pragmatic Engineer* 中引述在职 18 年的前 Amazon Principal Engineer Steve Huynh 的观察：Amazon 传统的六页纸（six-pager）会议以半小时静默阅读批注开场，逼迫作者把想法写到足够连贯才开会；该文化撑过了疫情的线上化转型，却在 AI 生成文本普及后出现松动。

据 Huynh 从社区听到的反馈，一旦模型能生成近似人工撰写的六页纸，不少人便不再亲自动笔；有资深工程师开始给这类文档打上 **“AI;DR”（AI; Didn’t Read）** 标签，理由是 “If a model wrote it, a model can summarize it.”。Huynh 归结出三项后果：

- **决策草率（Sloppy decision-making）**：写作过程原本在动笔阶段就能暴露薄弱想法的漏洞，而 AI 能把糟糕点子包装成看似严密的六页纸。
- **同事信任流失（Loss of trust among colleagues）**：文档不再代表作者投入了真实心血与思考时间。
- **批判性思考外包（Outsourced thinking）**：写与读两端都交给模型，团队的独立推敲能力随之萎缩。

Gergely Orosz 同时给出反面评估：Amazon 现为成熟巨头，自 Bezos 离任专注 Blue Origin 后，1997 年股东信代表的 “Day 1 culture” 已转向追求稳健的 “Day 2 culture”。在强制保留流程但不再依赖激进豪赌的成熟组织里，六页纸掺入 AI 对日常运转的实际业务冲击未必剧烈。

**证据边界**：Amazon 内部 “AI;DR” 与六页纸由 AI 生成的描述出自前员工 Steve Huynh 基于个人社区听闻的二手转述，无公司级统计；Day 2 文化下影响有限属于 Gergely Orosz 的个人推断。

## 2026-12-12 补：理解债的实证与轨迹视图

Anthropic 的 52 人实验中，使用 AI 组的理解测验均分为 50%，对照组为 67%，相差约 17 个百分点（Cohen's *d*=0.738，*p*=0.01）。这提示任务完成不等于开发者理解了实现；实验对象为聊天式助手的短期新知识学习。

Karlstad 大学研究分析了 207 名学生的 621 篇项目日记，归结出黑盒接受、上下文错配、依赖弱化、验证绕过四类理解债模式；同时观察到把 AI 当成理解支架、在集成前用来解释和核对代码的正面对照。

微软研究院的轨迹论文发现，提供原始轨迹时，表现从 23.03% 到 25.87%；提炼后的轨迹视图则提高 4.05 到 7.32 个百分点。轨迹需要经过筛选和组织才能帮助审查，而不是越长越好。TypeBack 使用 `Reviewed-by-human` 标记人工审查；标记记录的是审查状态，实际阅读和验证仍由人完成。上述轨迹论文的结果未在真实仓库复现，外推到生产审查需另行验证。

## See Also

- [专家级 AI 协作、介入规律与问题专用 Harness](expert-ai-collaboration-and-intervention-patterns.md) — 高门槛工作中的人工介入率、两阶段交接与软件退相干。
- [Harness 格式与上下文载体](harness-formats-and-context-carriers.md) — 长会话中如何保存和压缩上下文。
- [Better Harness](../better-harness/better-harness.md) — 从会话与配置中诊断工作流缺口。
- [四 AI Coding Agent 对比](../ai-coding-agents/4-agent-comparison.md) — 不同 harness 如何分配规划、执行与审查职责。
- [长时间自主编码后的审查策略](long-running-agent-review-strategies.md)
- [交付提速的组织上限：认知债、3X 错配与文化天花板](../software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md) — Fowler & Beck 认知债、eBay Velocity 与 DX 企业实证
- [多 Agent 黑板交接、反编排论点与基础软件信任瓶颈](blackboard-handover-and-verification-bottleneck.md) — 冯若航 Mimus Spec-Anchored 黑板实践、经典黑板模式溯源与基础软件验证信任瓶颈
