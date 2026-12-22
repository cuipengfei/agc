# Martin Fowler *Fragments: December 21* 与 `Rotation` 摘录

> Source: https://martinfowler.com/fragments/2026-12-21.html; https://martinfowler.com/bliki/Rotation.html
> Collected: 2026-12-22
> Published: 2026-12-21（`Rotation.html` 为 2005-02-03）

## 1. Rishikesh 闭门会笔记（`2026-12-21.html`）

出处：Thoughtworks Future of Software Development Retreat（印度 Rishikesh）的第二批随笔。

### 刹车与安全
- 参会者比喻："the limit on how fast you can make a car go is its brakes."
- Fowler 联想 1960–1970 年代 F1：引擎强大但安全未跟上，每年死几位车手直到补齐安全体系；虽然他通常对监管谨慎，但认为面对这类危险工具仍需某种约束。

### 应届生招聘、资历形状与能力 vs 经验
- 印度大型 IT 公司宣布停招应届生，但现场反应不一，有银行仍招新人并增加培养投入。
- 三种资历形状猜想：column（柱形）、diamond（菱形，底部萎缩）、hour-glass（沙漏形：新人更习惯 agent 且愿学，资深最懂驾驭 The Genie，中间层被挤掉）。
- Fowler 反驳混淆 **ability** 与 **experience**：早年 Thoughtworks 刚毕业的新人常强过干了几十年的客户员工；agent 会放大差距，更看重引导 agent 所需的判断力与批判性思维。
- 培训缺口原文："Since we don’t yet understand what agentic engineering really looks like, we don’t know how to train people to speed up their acquisition of these abilities."
- 思路：teaching hospital model + thoughtful rotation plan（结合 `https://martinfowler.com/bliki/Rotation.html` 中 2005 年记述的国家轮岗 6–18 个月与项目轮岗理念——这里 Fowler 是借教学医院的意象讨论边做边轮换）；以及 `expert generalists` 路径；有参会者通过问读过什么书、网上关注谁、做过和写过什么来评估好奇心。

### 生产环境
- 引语："just a glorified laptop - only prod is prod"（链接 `https://x.com/mipsytipsy/status/1822877010894758096`）。
- 订单管理系统排障：用 written skills 引导 agent，目前只信任它收集信息与提建议，不让它直接执行操作。
- 日常维护（housecleaning）：更新文档、分析上周日志出问题报告、审查并修复代码库问题。
- 分布式系统：LLM 降低了搭建 `deterministic simulation testing` 环境的成本，同时引出“能否将生产数据共享给外部托管 LLM”的问题。

### 争议与反模式讨论（Fowler 逐条回应）
- **不要试着读代码**：只把瓶颈从写挪到审，转向测试和形式化方法。Fowler 同意不读全部或大部分，但理解关键逻辑及随机抽查（spot check）评估代码健康度仍有价值。
- **不要复用 harness**：最好紧贴当前问题；急着造模板并强制推行是坏味道。Fowler 共鸣，他一贯警惕宣称 "The One Methodology or The One Architecture"。
- **不要复用代码**：让 The Genie 按需重造无冗余功能的库。讽刺在于常需开源源码、现成测试或特征测试；且有时复用图的是其中的知识或责任归属（accountability）。有人提出用可拼接的小组件替代平台，Fowler 认为这听起来像 Unix 管道模型，在他看来那本来就是一种平台。
- **能用确定性计算系统就别用 LLM**：计算系统更快更省钱；应该让 agent 造确定性的“做椅子机器”来为客人定制椅子。Fowler 对软件工厂比喻的批评原文："The fundamental problem with the metaphor of software factories is that factories are built to create many copies of the same thing. But in the digital world we don’t need agents for that, we just use `cp`."
- **重复逻辑**：agent 易产生大量复制，浪费 token 且潜藏细微不一致风险，需定期清扫。
- **非确定性**：有人说人类程序员也非确定性；Fowler 引同事 Birgitta 的话称 LLM 把抽象 "sideways into non-determinism"，并明确反对：

> Yes programmers are non-deterministic, but they produce a controlled product (code) that is deterministic, and with versioning, we can track its changes. If agents go directly from ambiguous specs to execution, we don’t have a reproducible record of what logic ran, and how it might subtly change. If that affects our user-experience workflow, that may not be a problem. But if it changes how money flows through accounts, or who can access private information, it could easily turn into one.

- **大量自建工程工具的维护成本**：取决于 agent 能否管好这些工具（Fowler 提到自己喜欢 internally reprogrammable 系统）。
- **不提供通用 UI**：广泛使用的软件只提供数据和服务 API，用户让 agent 自搭合身 UI（Fowler 偏好拿数据写 rmarkdown 看分布而非均值）。
- **不要强推 AI**：让员工按自己的节奏尝试。

## 2. 外部摘录（`2026-12-21.html`）

- **Hyper-Agentic Engineering**（`https://hyperagentic.org/`）：Fowler 同事新造术语，含 9 条原则、13 项价值观；三点差别是 agent 做全部技术执行、软件从头按生产标准构建、保障质量的 machinery 与软件同步构建并在上线后用于无人值守监控和修复。
- **Paul Ford：LLM 界面复杂化**（`https://ftrain.com/aboard-the-ai-interface-mess`）：拿早期 Web、AWS 图标和 ChatGPT Codex（含 Dot、Space、Code Review、Plugins 与 "More"）举例；原话："A ‘More’ link means a product manager lost a fight."
- **Monalisa Foster：别让 LLM 改你的文章**（`https://monalisafostertheauthor.substack.com/p/i-let-claude-edit-pangram-caught?r=3nw8jv&utm_campaig`）：要求 Claude 编辑它 fact-check 过的那一段时，Claude 越界改了其他地方；全文跑检测工具 Pangram 被判 70% 为 AI 写作，仅 Claude 未碰的部分免于标记；哪怕微小的缩紧短语、删词、改句首、去缩略词（contractions）都被标成 AI-generated 而非 AI-assisted。Fowler 因而更倾向不让任何生成文本混入自己的文章，并提及 AI 文本水印可能普及（《经济学人》2026-11-30）。
- **Zied Guesmi：整洁代码对 Agent 省钱**（`https://levelup.gitconnected.com/the-cost-of-messy-code-for-ai-agents-in-numbers-abb3ddcbebe9`）：同一应用分干净版与混乱版，给 Claude 跑同样的 5 个编码任务。混乱版平均多用 **31%** tokens、多调 **54%** tool calls；5 个任务全跑完，干净版约 **1.55M** tokens、混乱版约 **2.04M** tokens（多约 **480k**）。
- **Dan Shapiro：Search Smuggling**（`https://www.danshapiro.com/blog/2026/12/search-smuggling/`）：问 LLM 心理治疗师收费标准时，超过一半的 LLM 在搜索词里塞入预期数字，返回刚好印证该数字的网页而答错；原话："If you’re relying on an agent to research a number that isn’t already neatly published, checking its sources won’t save you. Check what it typed into the search box."
- **Gurwinder Bhogal**：推荐 `https://www.gurwinder.blog/p/the-most-enlightening-words-youll`（近 9,000 字，独立摘录见 `raw/software-fundamentals-reading/2026-12-22-gurwinder-most-enlightening-words-babel.md`）。
- **xkcd 3338**：`https://xkcd.com/3338/`。
