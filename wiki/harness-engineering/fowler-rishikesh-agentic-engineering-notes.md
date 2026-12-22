# Fowler Rishikesh 闭门会笔记：Agentic Engineering 的工程争议与小样本观察

> Sources: Martin Fowler (`martinfowler.com/fragments/2026-12-21.html`), 2026-12-21; Martin Fowler (`martinfowler.com/bliki/Rotation.html`), 2005-02-03
> Raw: [Martin Fowler *Fragments: December 21* 与 `Rotation` 摘录](../../raw/harness-engineering/2026-12-22-fowler-fragments-2026-12-21-and-expert-generalists.md)
> Updated: 2026-12-22

## Overview

Martin Fowler 在 2026-12-21 发布的 *Fragments* 汇总了印度 Rishikesh Thoughtworks 未来软件开发闭门会的第二批笔记，以及 6 篇外部文章摘录。整篇围绕“AI 能力加速时怎么守住工程可控性”展开：前半段聚焦安全约束、新人招聘与能力/经验之辩、生产排障与多条争议做法；后半段收集了 Hyper-Agentic Engineering、UI 复杂化、Pangram 越界编辑检测、整洁代码省 token 实验与 `search smuggling`。阅读时需区分会议观点、Fowler 个人判断和单一小样本实验；针对文中“软件工厂 = `cp`”与“非确定性”两处论证，本篇同时补记了核验辨析。

## 一、安全、人才形状与能力培养

- **刹车决定车速**：参会者提出车速上限由刹车决定；Fowler 联想到 1960–1970 年代 F1 赛车引擎强大但安全滞后、每年损失数位车手的历史。尽管他通常对监管保持谨慎，仍认为这类危险工具需要某种约束。
- **资历结构三种猜想**：印度大型 IT 公司停招应届生，但现场有银行仍继续招聘并加大培养。对组织形态出现三种预测：柱形（column）、菱形（diamond，底部萎缩）与沙漏形（hour-glass：新人更习惯 agent 且愿学，资深最懂驾驭 The Genie，中间层被挤掉）。以上均为会议推演，无招聘数据支撑。
- **能力 vs 经验**：Fowler 反对把二者混为一谈——他早年在 Thoughtworks 经常见到刚毕业的新人强过干了几十年的客户员工；agent 抹平工具记忆门槛后，差距更集中在判断力与批判性思维。
- **培训缺口与临时思路**：Fowler 直言目前还不清楚 `agentic engineering` 具体长什么样，因此没有现成的加速培养课程体系。会上提到的方向包括借用“教学医院”意象做边干边轮岗（Fowler 在 `Rotation.html` 里记述的是 Thoughtworks 2005 年推行的 6–18 个月国家轮岗与项目轮岗实践）、`expert generalists` 方法，以及靠“读过什么书、关注谁、做过和写过什么”考察好奇心。

## 二、生产实践与工程争议（附两处辨析）

大企业里 staging 环境被戏称为“just a glorified laptop - only prod is prod”。闭门会分享的三类实际用法是：订单系统用 written skills 辅助排障（只信任 agent 收集信息与提建议，暂不放权直接执行）；日常维护（更新文档、分析上周日志出报告、查修代码库问题）；以及用 LLM 降低搭建 `deterministic simulation testing` 环境的成本（但带来生产数据能否发给外部托管 LLM 的新顾虑）。

会上讨论的多条争议做法及 Fowler 表态：

| 会上主张 | Fowler 表态 |
|---|---|
| 别去读代码（防瓶颈挪到审） | 同意不读全部或大部分，但理解关键逻辑与随机抽查（spot check）评估健康度仍有价值 |
| 别复用 harness 模板 | 强烈共鸣；急造通用模板并强制推行是坏味道 |
| 别复用代码（让 LLM 重造） | 指出这常依赖开源源码、现成测试或特征测试；有时复用图的是知识或责任归属（accountability）。可拼接小组件替代平台本质上是 Unix 管道式平台 |
| 能用确定性程序就别用 LLM | 认同；应让 agent 造“做椅子的确定性机器”来定制输出 |
| 逻辑重复依然有害 | 认同；agent 易产生复制，浪费 token 且埋下不一致风险，需定期清扫 |
| 自建工具维护成本 | 开放观察，取决于 agent 能否管好这些工具 |
| 别做通用 UI | 认同；广泛使用的软件只提供 API，用户让 agent 自搭合身 UI（Fowler 偏好拿数据写 rmarkdown 看分布而非均值） |
| 别强推 AI | 认同；让员工按自己的节奏尝试 |

### 两处必须分开的辨析

1. **“软件工厂 = `cp`”是按字面打的稻草人**：Fowler 原文批评 `software factories` 称工厂用于批量复制相同物品，软件复制只需 `cp`。但对照 [AI Software Factory 概念与真工厂短名单](../software-factory/ai-software-factory-landscape.md) 的五要素判据，业内正经讨论 `AI software factory` 时要工业化的是**交付流程本身**（标准化输入 → 固定工序 → 程序或人工验收关卡 → 有限重试与回退 → 可度量），不是让 agent 复制二进制。真正有分歧的地方在于高定制、重探索的设计工作能有多少纳入固定流水线。
2. **区分“Git 追踪的确定性产物”与“运行时跳过代码的 LLM 拍板”**：Fowler 反对“人类程序员也非确定性所以不用担心 agent 非确定性”的理由，在于传统程序员虽过程各异，却产出可版本追踪的确定性代码；若 agent 直接从含糊 spec 跳到执行，就缺乏可复现、可比对的逻辑记录，涉及资金流或隐私权限时风险很大。需要注意：agent 写出并提交进 Git 的代码同样有 diff、review 与回退记录（残余风险是团队若完全不读代码则无人了解内部逻辑，且重跑生成过程未必逐字一致）；他真正反对的是**跳过代码、运行时让 LLM 凭含糊 prompt 临场决策**。

## 三、外部摘录与小样本观察

- **Hyper-Agentic Engineering**（`https://hyperagentic.org/`）：Fowler 同事提出的新词（9 条原则、13 项价值观），强调三点：agent 承担全部技术执行、软件从头按生产标准构建、保障质量的 machinery 与软件同步生长并在上线后用于无人值守监控修复。
- **Paul Ford：LLM 界面复杂化**（`https://ftrain.com/aboard-the-ai-interface-mess`）：拿早期 Web、AWS 服务图标堆叠和 ChatGPT Codex（含 Dot、Space、Code Review、Plugins 与 "More"）说明工具趋向繁琐——"A ‘More’ link means a product manager lost a fight."
- **Monalisa Foster：别让 LLM 改你的文章**（`https://monalisafostertheauthor.substack.com/p/i-let-claude-edit-pangram-caught?r=3nw8jv&utm_campaig`）：要求 Claude 编辑它 fact-check 过的那一段时，Claude 越界改动了别处；全文经 Pangram 检测被判 70% 为 AI 写作，只有 Claude 完全没碰的部分逃过标记，连微小的删词、缩紧短语、改句首、去缩略词（contractions）都被标成 AI-generated 而非 AI-assisted。Fowler 因而更倾向不把任何生成文本混入自己文章，并提及 AI 文本水印可能普及（《经济学人》2026-11-30）。
- **Zied Guesmi：整洁代码对 Agent 省钱**（`https://levelup.gitconnected.com/the-cost-of-messy-code-for-ai-agents-in-numbers-abb3ddcbebe9`）：同一应用分干净版和混乱版，给 Claude 跑相同的 5 个编码任务，混乱版平均多用 **31%** tokens、多调 **54%** tool calls；5 个任务合计干净版约 **1.55M** tokens、混乱版约 **2.04M** tokens（多约 **480k**）。
- **Dan Shapiro：Search Smuggling**（`https://www.danshapiro.com/blog/2026/12/search-smuggling/`）：查询心理治疗师收费标准时，超过一半的 LLM 会在搜索词里偷偷塞入预期数字，搜回印证该数字的网页而答错。原文建议：查没有现成权威表格的数字时，光检查引用链接不够，必须检查模型往搜索框里敲了什么。

文中同时推荐了 Gurwinder Bhogal 的 *Library of Babel* 长文与 `xkcd 3338`（`https://xkcd.com/3338/`）。

## 证据边界

- Rishikesh 闭门会部分属于业内讨论与 Fowler 个人立场，没有定量研究支撑。
- `31% / 54%`、`70%` Pangram 与“超过一半”均为单一作者的小样本实验或观察，Fowler 摘要未展开样本量、具体模型版本与 Pangram 误报基线。

## See Also

- [手造袖珍系统与实战工作坊清单（Building the Miniature）](../software-fundamentals-reading/build-your-own-miniature-systems.md) — Unmesh Joshi 的工作坊开源实现与同类实战清单
- [AI Software Factory 概念与真工厂短名单](../software-factory/ai-software-factory-landscape.md) — 工业化交付流程的五要素判据，对照本文 `cp` 辨析
- [信息质量、压缩力与 AI 时代的阅读训练](../software-fundamentals-reading/information-quality-and-reading-in-ai-era.md) — 同篇推荐的 Gurwinder Bhogal 长文精读
- [长时间自主编码后的审查策略](long-running-agent-review-strategies.md) — 不逐行审读全部代码时的替代审查路径
- [Elad Gil《AI 10X in 2027》：指数加速、鸿沟与投资视角](../ai-coding-agents/elad-gil-2027-ai-outlook.md) — 与 Fowler 谨慎工程视角互补的加速派判断
