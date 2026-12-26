# 专家级 AI 协作、介入规律与问题专用 Harness

> Sources: Martin Fowler (Fragments), 2026-12-05; 刘小排（转述 OpenAI《Science at the Frontier: How Scientists Use ChatGPT》）, Collected 2026-12-06
> Raw: [Martin Fowler Fragments (2026-12-05): Engineering Excerpts](../../raw/harness-engineering/2026-12-05-martin-fowler-fragments-engineering-excerpts.md); [OpenAI《Science at the Frontier》解读摘录（二手转述）](../../raw/harness-engineering/2026-12-06-openai-science-at-the-frontier-summary.md)
> Updated: 2026-12-06

## Overview

在前沿科研与复杂软件工程中，专家使用 AI 的高频模式集中在概念理解、分段核验与两阶段主导权交接。基于 OpenAI 对 1,819 位理工科学者的实证统计（本文引用自二手转述）以及 Martin Fowler 摘录的工程观点，端到端全自动在实际高门槛任务中占比极低，决定系统长期可演进性的因素是问题专用 harness、模型相干性维护以及屏幕之外的验证与资源瓶颈。

## 高门槛科研中的 AI 使用数据（二手转述）

刘小排文章转述了 OpenAI 76 页论文《Science at the Frontier: How Scientists Use ChatGPT》的观测口径：覆盖 1,819 位通过高校身份核验并在 arXiv、bioRxiv 或 ChemRxiv 发表过论文的理工科教授与博士后（横跨七大领域），追踪 34 天内的 580,186 条科研消息与 251 份深度问卷。

| 维度 | 核心指标 | 论文数值 |
| --- | --- | --- |
| 高频工作流 | 阅读学习 / 写作交流消息占比 | 27.7% / 26.9% |
| 单项任务第一 | 解释科学概念使用率 / 户均消息占比 | 89.7% / 18.8% |
| 端到端全自动 | 尝鲜率（数学家最高）/ 实际消息占比 / 问卷认可度 | 15.3%（28.0%）/ 0.4% / 2.2% |
| 人工介入纠正 | 125,947 条初始请求 7 天内平均介入率 | 31.8% |
| 介入前三环节 | 写作（要求重写占比）/ 科学分析 / 写代码 | 38.0%（71.8%）/ 34.4% / 33.7% |
| 介入诱因对照 | 前沿专家门槛（32 项中 28 项上升，87.5%）/ 耗时 1 小时增至 4 小时以上 | 平均高出 6.5 个百分点 / 差距 2.6 个百分点 |
| 提速表现 | 预期加速占比 / 8 工作流用时与提速相关性 / 写代码平均提速 | 97.6% / 0.96 / 2.83 倍 |
| 屏幕外主要瓶颈 | 时间与人手 / 经费 / 验证复现 / 设备算力 / 一手数据 | 51.8% / 43.8% / 25.5% / 24.3% / 20.3% |

1. **概念问答排第一**：在 10 个工作流中阅读学习与写作交流占比过半，40 项细分任务中“解释科学概念”高居首位。论文援引 Ben Jones 的“知识负担”概念说明，学者跨出本分支半步就需要快速理解相邻领域，模型充当了全天候私教。
2. **端到端全自动留存极低**：第一周尝试过端到端全自动科研的学者，到第三周有七成以上彻底弃用。驱动高频人工介入的主因在于专业门槛，而非单纯任务时长：单步请求就有近三分之一需要人工拦下澄清、核查或重写，多步无人看管串联会导致误差迅速累积。论文同时引用 Terence Tao 观点，指出即使模型给出逻辑完全正确的数学证明，学者仍需弄明白每一步直觉并接入现有理论体系。
3. **构思期两阶段交接**：在 28,319 条构思类对话中，前期宽范围探索由模型主导提案——扫描文献空白占 85.1%、从实验观察找切入点占 72.7%、头脑风暴新方向占 69.3%。进入后期定题与立假设后，主导权迅速回到人手里：提出核心假设时 72.6% 由科学家自带具体想法进场（模型直接出主意跌至 21.7%）；界定研究问题、模型与方法时，39.4% 自己定题、48.1% 带雏形让模型收窄和挑刺，完全交由模型出题仅剩 8.8%。数学家在两端表现最极端：头脑风暴大方向时自带想法比例全科第一（15.1%），定方向后放手让模型提模型与证明路线的比例同样全科第一（13.2%）。
4. **屏幕外瓶颈决定总产出**：问卷中 45.4% 的科学家表示最耗精力的是核查和修改输出，时间与人手、经费、实验复现、设备算力和一手数据采集构成了屏幕之外的主要卡点。

## 软件退相干、专用 Harness 与领域语言

Martin Fowler 在 2026-12-05 的 Fragments 中汇总了四组互补的工程观察：

- **Interrogatory LLM 与 Ubiquitous Language**：推荐 Matt Pocock 的功能开发演示，重点在于前期通过 `grill-with-docs` 以追问式 LLM 敲定精确术语与词汇表（Ubiquitous Language），后期除代码审查外执行复盘以改进软件设计与协作流程；同时把 agent 堆砌的冗余注释比作掩盖代码异味的除臭剂。
- **测试安全网与改进意愿**：引述 Ajey Gore 观点——缺乏测试时团队退守 “if it ain’t broke, don’t touch it”，拥有测试护栏后才转向 “if it ain’t broke then it can be improved”。
- **软件退相干（decoherence）与 RL 局限**：引述 Jimmy Breck-McKye 与 Kristen Maevyn，将 decoherence 定义为“the accumulation of locally valid but mutually incompatible or redundant models within a system, such that the cost of change is dominated by translating among those models and preventing unintended side-effects.”。强化学习依赖易自动验证的目标，适合象棋与围棋，而软件的终极检验在于帮人完成真实任务，反馈回路远慢于棋类对弈；系统若只优化局部结果目标而不维护整体相干性，每次增强尝试都会加速滑向 big ball of mud。
- **问题专用 Harness 胜过通用软件工厂**：引述 Chris Ford 观察——业界讨论多围绕通用软件工厂，而实际跑通高比例自主开发的团队靠的是针对自身场景建模质量指标、转化为 agent 可读反馈（agent-legible feedback）的专用 harness。Fowler 指出团队应按自身处境定制 harness，避免照搬网上通用技能包，折中路径可参考 harness templates。

## 对 Coding Agent 开发者的实践映射

综合上述实证数据与工程观察，终端或工作台 coding agent 协作可归纳为五条操作原则：

1. **先问清概念再改代码**：进入陌生模块、协议或业务域前，先借 agent 梳理术语、数据流与词汇表，再发起修改。
2. **按专业门槛划分自动化边界**：样板脚本、机械清理、定时巡检等低门槛外围事务可交由 agent 自动完成；高门槛核心业务切分为小步，每步审查 Diff 并验证。
3. **探索发散与定型拍板两阶段交接**：前期放手让 agent 并行调研路线和隐患，进入架构、接口与合入标准定型期后由开发者收回主导权。
4. **把精力投向验证护栏与系统相干性**：代码生成提速后，交付瓶颈转移到测试护栏、可读反馈信号与问题定义；对核心实现保持逐行理解并定期复盘，遏制退相干。
5. **顺手构建以前排不上期的专用小工具**：借助写代码提速红利，把长期因缺人手搁置的诊断脚本、日志分析器与压测工具对话式补齐。

## 证据边界

- OpenAI《Science at the Frontier: How Scientists Use ChatGPT》的全部统计数值来自刘小排公众号文章的二手转述，尚未直接读取 76 页原论文 PDF 核验图表。
- Martin Fowler 2026-12-05 条目为一手网页直读；其中 Maevyn 的退相干仿真与 Chris Ford 的观察属于个人工程经验总结，无跨团队统计实验。

## See Also

- [文档、测验与 AI 代码库的认知债务](documentation-and-cognitive-debt.md) — 文档作为思考过滤器在 AI 时代的失效案例与测验补救。
- [AI Software Factory 概念与真工厂短名单](../software-factory/ai-software-factory-landscape.md) — 通用软件工厂的五要素判据与部署形态。
- [Coding Agent 三层刹车、测试反作弊与 Leading Words](three-brakes-and-leading-words-for-coding-agents.md) — Matt Pocock 的三层刹车、规范分离与专业术语引导实践。
