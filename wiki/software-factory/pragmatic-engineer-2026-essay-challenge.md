# The Pragmatic Engineer 2026 征文合集：82 篇一线 AI 工程实践全景

> Sources: Gergely Orosz, Jessica Salmon & Ivan Klaric (The Pragmatic Engineer Part 1), 2026-11-24; Gergely Orosz (The Pragmatic Engineer Part 2), 2026-12-22
> Raw: [2026-12-22-pragmatic-engineer-essay-challenge-part1-and-part2](../../raw/software-factory/2026-12-22-pragmatic-engineer-essay-challenge-part1-and-part2.md)
> Updated: 2026-12-23

## Overview

为庆祝 *The Pragmatic Engineer* 创刊五周年，Gergely Orosz 在 2026 年 9 月发起征文，收集一线软件工程师记录自 2024 年前后起 AI 工具如何改变研发与组织协作。大赛收到近 100 篇投稿，除 Neil Kakkar 的 $10,000 总冠军外，Part 1（2026-11-24，43 篇）与 Part 2（2026-12-22，39 篇）共展示了来自 27 个国家的 82 篇投稿与 6 位分类冠军（各 $2,500），且大赛强制实行 “no AI” writing rule（文章本身须由人类撰写）。

这批一线样本集中指向同一个阶段转移：在 2025 年底 Opus 4.5 与 GPT-5.2 发布后，代码生成本身不再稀缺，新的核心瓶颈移向质量防线（`guardrail`）、验证与审查吞吐、以及工程师的决策疲劳。

## 六大分类冠军全景对照

| 期数 | 分类主题 | 冠军与角色 | 核心实践与关键数字（作者自述/援引） | 暴露的新代价或边界 |
| --- | --- | --- | --- | --- |
| Part 1 | AI 写全部代码 | Anton Zaides（HoneyBook EM，带 7 名资深工程师） | 后端改可选 review 后从 2 人懂代码掉到 0 人；EM 回归一线从每周 1 PR 升至 20+ PR，居家日开 6-8 个并行会话 | 失去 review 同侪压力后代码库堆满 bug；设计师曾提 10k-line 带假数据的 PR |
| Part 1 | 独立与微型团队 | David Veszelovszki（Cmdr 独狼，前 Sourcegraph 工程师） | 10 个月产出 1.4M LoC 代码（+800k 翻译/文档）、1,674 条 changelog、12,003 次提交、67 个发布；单日关 42 个 issue；自估比无 AI 快 80–100x | 明确指出多人团队无法复制（需同步心智模型与 review）；易成瘾且睡眠显得太贵 |
| Part 1 | 对 AI 的反思 | Jacob Bartlett（Granola 工程师） | 按月适应模型更迭；跨多 git checkout 并行、设计 iOS 验证步骤、与 agent 共同规划，20% 时间做出 Meeting Bar | 工程价值未贬值，但核心本事转向验证设计与多线协调 |
| Part 2 | 搭建软件工厂 | Cate Huston（Twill CTO，2 名工程师 + 6 周实习生） | 4 个月脱离无代码平台；约 1/3 产出投向 guardrail，9 月 CI 费超 AI 费；援引路透社 Meta 数据（内部变更 +220%、触达用户 +36%、重大事故 +40%、救火 +70%） | AI 会无限次重犯同类错，单个小 bug 常衍生 5+ 个后续防线 |
| Part 2 | 组织内部变化 | Brittany Ellich（Bluesky 产品工程师，前 GitHub 30 人计费组） | 零背景借 AI 扛起 Trust & Safety；认为大团队已成阻力、缩编两位数比例在现实中成立；希望岗位总量不减少、推测巨头减少而小公司增多 | 深度使用 AI 令人精疲力竭（频换环境、多线切换、永远在线），通才路线也有押错风险 |
| Part 2 | 资深工程师反思 | Adam Tornhill（CodeScene 创始人，10 人团队） | 2025 年 9 月起停手写代码，平均提速 2-3x；放弃 25 年 TDD，把 90%+ 人工审查集中于高层测试，底层靠确定性工具 | 高频拍板带来决策疲劳，通常撑不过一两小时；个人上限为 1 后台维护 + 1 焦点主任务 |

## 关键实践分歧与反例对照

- **团队规模与提速幅度呈明显反差**：单人无协作摩擦的 David Veszelovszki（Cmdr）与 1 名内部开发者的 Blend Supply（部署从每月 1 次变为最高每天 50 次）速度最极端；4 人团队 Aarden（全公司 12 人）月产 300+ PR、Plasmidsaurus（21 名工程师）97% 代码由 AI 编写。但进入多人与存量场景后，提速收窄至 2-3x（CodeScene）或出现瓶颈转移：
  - **Review 与 QA 反成新瓶颈**：Framer（Jacob Groß）2025 年因 PR 增多冻结招聘，结果 PR 更复杂、周转时间反而拉长；德国 70 人公司 Broadwise（Pavlo Honcharenko）因 Copilot agents 交付过快导致测试跟不上，被迫扩招 QA；EffortlessMetrics 在每周 2,000 PR 规模下遭遇 CI 瓶颈；Monaco 在全 AI 生成代码后年初连续出事故，转而主动给流程加摩擦。
  - **存量仓库仍保留人工审阅**：Dolby OptiView（成熟跨平台视频播放器 SDK）采取 2 个 agent 各写方案、工程师继续审阅并批准全部改动的保守策略；Headstart（自 2024 年起超 90% 代码由 AI 生成）联合创始人仍坚持 AI 做 code review 不如人类。
- **角色定位的分化**：
  - **机械加工师与掌舵者**：PostHog 的 Paul D’Ambra 将角色变化概括为从「裁缝」转为造工具、抽检样本的「software machinists」；XEO360 的 Bruno Felix 概括为从专注写码的「rowing」转为管多线与做判断的「steering」；Coralogix 内部调研 40 名工程师中一半承认对 agent 上瘾。
  - **人际沟通与新手成长边界**：F-Secure 22 岁工程师 Max Oliinyk 把代码、Jira、PR 与文档全交 Claude Code，唯独坚持亲手写人类沟通；Imprint 5 年经验工程师 Fawziyah A 反驳「AI 废掉初级工程师」，认为接触更多样项目反而加快了对业务和系统设计的理解；Google Waze 的 Sara Spagnoletto 在 PR 增至 3x 后强调 “Outsource the Work, Not the Thinking”。
  - **自上而下的少数强推样本**：250 人自筹公司 Devolutions（CTO Marc-André Moreau）宣布全面转向 “Devolutions 2.0” 并给不愿加入者提供自愿离职补偿，Windows 与 Linux 原估约 3 年迁移在不到 1 年完成，AI 年支出涨至 $2M；dbt Labs 创始人 2026 年 1 月下令新系统禁止手写代码，一线坦言过渡粗糙。

## Gergely Orosz 汇总的 7 条共性观察

基于 Part 1 与 Part 2 全部 82 篇投稿，Gergely 归纳出 7 条共同动向：

1. 2026 年主线是摸索 agent 用法，绝大多数作者从 2025 年底或 2026 年初才认真投入。
2. 非科技公司野心上升，过去依赖外包代理机构的内部软件开始由 1 名内部资深工程师配 AI 承接。
3. 触发大量职业流动（离职做独立项目、因 AI 观念不合跳槽），工程管理者普遍回归一线动手。
4. “Writing is thinking”：PRD、RFC 等文档编写和维护量不减反增，因为 agent 生成快且高度依赖精准文档。
5. 变更吞吐全面上升，团队开始清理长期积压的框架迁移与技术债重构。
6. 职能边界模糊：PM 自建原型、工程师自画 UI mockup，成员先靠 AI 自我疏通。
7. 投稿中极少提到自上而下的强制使用令（Gergely 特别提示这可能部分源于 self-selection：主动投稿的人本来更爱尝鲜）。

## 证据边界

- **口径来源区分**：Meta 的 220% / 36% / 40% / 70% 数据出自路透社 2026-08-26 特别报道；其余倍数、PR 数量与百分比（包括 Cmdr 80–100x、Qin Yinglan 自称 33-fold 迁移提速、Twill 1/3 比例、CodeScene 2-3x）均为各作者基于自家团队口径的自述，缺乏统一基准复验。
- **样本筛选边界**：82 篇投稿主要来自初创与中小团队及主动参与征文的实践者，反映的是这批样本的集中动向，不宜直接外推为全行业已定型的普遍现状。
- **页面图表与勘误**：原文内嵌的 Weave、Coralogix、Cmdr、Twill 与 DSI 图表未附原始数据表；Part 2 分类 3 中 Tom Hombergs 篇末 `[Read the full essay]` 按钮原文误链至 MEQ 文章，标题处 `reflectoring.io` 链接才是正确地址。

## See Also

- [Blend Supply 与 Twill 软件工厂深度剖析：Dark Factory 边界、四步除根防线与存量改造](blend-supply-and-twill-software-factories.md) — 本次征文中最具操作细节的两篇全文精析与外部核查
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](software-factory-slop-and-verification-limits.md) — 演讲视角的防 slop 实践、Uber 6x 成本与 CodeScene 健康分阈值
- [AI Software Factory 概念与真工厂短名单](ai-software-factory-landscape.md) — 工厂五要素判据与开源/自托管平台短名单
- [CodeHealth MCP](../agent-tooling/code-health-mcp.md) — Adam Tornhill 提及的 CodeScene 本地代码健康度检查工具
- [文档驱动开发与认知债](../harness-engineering/documentation-and-cognitive-debt.md) — Amazon 写作文化松动（AI;DR）与本次征文「文档变多」现象的对照
- [读书选材分类、非书载体与 Thoughtworks AI 时代观点](../software-fundamentals-reading/non-book-materials-and-thoughtworks-ai-era-stances.md) — 收录 Adam Tornhill 放弃传统 TDD 的短评
