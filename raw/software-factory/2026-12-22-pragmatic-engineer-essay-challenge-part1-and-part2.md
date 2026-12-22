# The Pragmatic Engineer 2026 Essay Challenge (Part 1 & Part 2) 核心摘录

> Source: https://newsletter.pragmaticengineer.com/p/the-pragmatic-engineer-essay-challenge (Part 1); https://newsletter.pragmaticengineer.com/p/essay-challenge-part-2 (Part 2)
> Collected: 2026-12-23
> Published: 2026-11-24 (Part 1); 2026-12-22 (Part 2)

## 大赛背景与基本口径

- 作者：Part 1 由 Gergely Orosz、Jessica Salmon、Ivan Klaric 署名；Part 2 由 Gergely Orosz 署名。
- 缘起：庆祝 The Pragmatic Engineer 创刊五周年（9 月启动征文），征集一线软件工程师记录自 2024 年前后起 AI 工具如何改变日常工作与行业实践。
- 投稿与奖项：收到近 100 篇投稿；总冠军（$10,000 现金奖）为 Neil Kakkar 的 *How software engineering changed: a tale of two eras*；另设 6 个分类奖（各 $2,500），所有参赛者均获纪念品。
- 规模汇总：Part 1 展示前 3 个分类冠军 + 40 篇入围与推荐（共 43 篇）；Part 2 展示后 3 个分类冠军 + 36 篇入围与推荐（共 39 篇）。上下两篇合计收录来自 27 个国家的 82 篇投稿。
- 写作约束（Part 1 Takeaways）：大赛设有 “no AI” writing rule，要求投稿文章必须由人类撰写，不用 AI 代写。
- 原文内嵌图表说明：Part 1 与 Part 2 正文中嵌入了多张配图（包括 HoneyBook/Weave 输出图、Coralogix 调研图、Cmdr 提交图、Twill PR 与 guardrail 趋势图、DSI 五年文件变更趋势图），网页文本本身未附图表原始数值表格。

## Part 1（2026-11-24）：前三个分类

### 1. What happens when AI writes all the code?

拐点定位：2025 年底 Opus 4.5 与 GPT-5.2 发布后，AI 编码能力显著跨台阶，开始能稳定写完大多数乃至几乎全部代码。

- **分类冠军**：Anton Zaides（HoneyBook Engineering Manager，manager.dev 作者）—— *An engineering manager’s crazy year*（`https://www.manager.dev/newsletter/an-engineering-manager-s-crazy-year`）
  - 背景：2025 年 10 月加入 HoneyBook（13 年历史、融资约 $500M 的创业公司），带领 7 名资深工程师负责财务产品。
  - 导火索事件：2026 年 6 月，团队设计师提交了一个 10k 行（10k-line）PR，希望直接合并到生产环境，内含大量 hacky 实现（包括滥用 useEffect）并在应调用后端处塞入假数据（dummy data）。
  - Code review 崩塌（Code review collapse）：工作分布于 3 个仓库——共享的 ai-workflows（至少 2 人彻底 review，含作者）、前端薄层 atlas-vibe（几乎无 PR，vibe code）、后端仓库（可选 code review）。后端仓库因为「不提 review 就能立刻上线」让人上瘾，数月内从「2 人 review 并理解代码」掉到「0 人真正懂代码」。Anton 复盘认为 code review 带有同侪压力（peer pressure），一旦知道没人看，作者自己也会偷懒不读。结果代码库迅速堆满 bug、重复与低质量模式。
  - 工程经理重返一线：2025 年 10 月至 2026 年 3 月他平均每周 1 个 PR，后来升至每周 20+ PR；5 月开始做 MyCo 时感到站在流程外部无法有效参与质量争论。每周二、四在家不开会，把并行会话从 2-3 个提到 6-8 个，一天可发多个大功能，同时保持管理者在场感。
- **代表性 Runners-up 与 Shout outs**：
  - Paul D’Ambra（PostHog 工程师）—— *Machinists, not tailors*（`https://pauldambra.dev/2026/10/machinists-not-tailors.html`）：软件工程师正在从手工定制的「裁缝」转为「机械加工师（software machinists）」——造工具、抽检样本、大批量生产；预测 CI 和 review 将是下一批剧变环节（安全关键或高性能系统变化较小）。
  - Kira Howe（Seeq Staff Engineer）—— *Enjoying software engineering in the age of AI*（`https://kirahowe.com/2026/oct/20/enjoying-software-engineering-in-the-age-of-ai`）：早期对 ChatGPT 持怀疑态度，后来认定抗拒普及是徒劳且令人痛苦的，选择学会用好 AI。
  - Marc-André Moreau（Devolutions CTO，250 人加拿大自筹资金公司）—— *Development evolutions at Devolutions*（`https://devolutions.net/blog/development-evolutions-at-devolutions/`）：2025 年 10 月 Claude Sonnet 4.5 发布时全员接受 Mindstone AI 培训，CEO 明确宣布公司全面转向 AI-native（“Devolutions 2.0”），不愿加入的提供自愿离职补偿包（voluntary departure package）；原本各平台预估约 3 年的大迁移，Windows 和 Linux 端在不到 1 年内完成；涉及 1,500 个界面的复杂应用，内部黑客松产出 60 个实用 skill，公司 AI 支出涨到每年 $2M。
  - Carlo Beschi（Treatwell Lead Agile Coach，700 人公司）—— *The Earth is not flat*（`https://treatwell.engineering/the-heart-is-not-flat-39ac9a8ce036`）：列出 16 项变化，包括加速还技术债、全员用 Claude Design 做原型、80/20 法则（80% 易由 AI 完成，最后 20% 需人）、岗位边界模糊与工程师悼念手艺（mourning the craft）。
  - Bruno Felix（XEO360 CTO，8 人全远程公司）—— *From rowing to steering*（`https://www.xeo360.com/blog/from-rowing-to-steering-one-year-of-ai-assisted-engineering`）：软件工程师的主要活动正从「划船（rowing，专注一件事写出好代码）」转为「掌舵（steering，管多条工作流、全天切换上下文、全程做判断）」，精神负荷大。
  - Krzysztof Maliszewski（Coralogix 工程师）—— *10x what?*（`https://kmaliszewski9.github.io/ai/2026/10/21/10x-what.html`）：调研公司内 40 名工程师，其中一半承认对 agent 上瘾。

### 2. Stories from solo builders and tiny teams

- **分类冠军**：David Veszelovszki（前 Sourcegraph 工程师，Cmdr 文件管理器作者，30+ 年编程资历）—— *I’m a 100x engineer now!*（`https://veszelovszki.com/a/tpe/`）
  - 产出对比（个人自述）：2022–2025 年在 Sourcegraph 配合 GitHub Copilot 时，有提交记录的工作日均产出 194 LoC/day，折合自然日约 100 LoC/day。单干 Cmdr 10 个月已达 1.4M LoC 实际代码（另加 800k 行翻译与文档），含周末日均新增 4,500+ LoC，近 30 天达 12,000 LoC/day；即使扣除 33% AI 膨胀，自估仍比仅用 Copilot 时快 60x、比无 AI 时快 80–100x。
  - 非行数指标：10 个月内累计 1,674 条 changelog（从 1–2 月约 40/月升至 8–10 月 230–350/月）、12,003 次提交（日均从 1 月约 15 次升至 10 月约 160 次）、67 个版本发布（每月 7–10 次，约每周 2 次）。2026-10-01 当天一边给儿童房刷墙，一边让 Claude 分 4 轮关掉 42 个 GitHub issues；两天刷墙期间用 50k LoC 做完带 7 家供应商全套测试的 S3 连接功能。
  - 工作流配置：终端运行 Claude Code（Opus 5.5 medium，单个 20x Max plan），几句话 prompt、不写 spec、无 skill、几乎无规则文件、不做 code review、最后人工 QA；自述「Grasping 100% of the product level, 0% of the code level」。
  - 边界与代价：明确承认多人组织无法达到日均 10k 行，因为团队必须协调、同步共同心智模型和 review 代码，单人没有协调开销；代价是「睡觉显得太贵」（引用 Steve Yegge 的 *The AI Vampire*），极易成瘾。
- **代表性 Runners-up**：
  - Mayhul Arora（Heartbeat 创始人，4 人公司，月付费预订超 $1M）—— *State of engineering 2026*（`https://mayhul.com/posts/state-of-engineering-2026/`）：已无手写 PR；推测未来团队形态可能是 2-3 人维护核心 agentic 工厂与软件平台（数据获取模式、CI、design system、定时 agent、开发环境），其余人驻在 planning mode 打造面向客户的功能。
  - Joshua Warren（Blend Supply 唯一人类开发者）—— *How software engineering is changing*（`https://joshuawarren.com/blog/how-software-engineering-is-changing/`）：在 1946 年创立的家族航空涂料企业基于 Oh My Pi（omp）搭建软件工厂，agent 旁听含销售/客服的周会，部署频率从每月 1 次变为每天 50+ 次。Gergely 评论称 Blend Supply 用一名工程师取代了多家外包代理机构（replaced several agencies with a single engineer）。

### 3. Reflections on AI

- **分类冠军**：Jacob Bartlett（Granola 工程师）—— *The new core skills: agentic engineering at Granola*（`https://blog.jacobstechtavern.com/p/the-new-core-skills`）
  - 逐月记录 2025 年 12 月至 2026 年 10 月的新模型发布如何按月改写日常工作流（Dec 2025 GPT-5.2 & Opus 4.5 → Feb 2026 GPT-5.3 & Opus 4.6 → Mar GPT-5.4 → Apr GPT-5.5 & Opus 4.7 → May Opus 4.8 → Jun Fable 5 → Jul GPT-5.6 Sol, Opus 5, Fable 5 → Sep GPT-6 Astra, Fable 5.1, Opus 5.5）。
  - 核心技能转移：跨多个 git checkout 并行推进、设计 iOS 验证步骤、与 agent 共同规划、多线切换；在 20% 业余时间借助后台 agent 给 Granola iOS 应用做出了 Meeting Bar 功能。结论：“While software engineering has been revolutionised, this doesn’t make engineering skills less valuable.”
- **代表性 Runners-up 与 Shout outs**：
  - Daniel Silva（Coverflex Staff Engineer，[原文](https://www.dfilipes.dev/posts/how-software-engineering-is-changing/)）：不认为软件工程注定消亡，AI 仍需人类品味与巧思，预计更多软件被造出来反而需要更多工程师。
  - Ben Cohen（Substack 工程师，[原文](https://bencohen.substack.com/p/a-fountain-of-slop)）：不亲手写代码依然是软件工程，与当年告别打孔卡、转向编译器和云计算一致。
  - Max Oliinyk（F-Secure 22 岁平台工程师，[原文](https://oliinyk.dev/blog/how-software-engineering-is-changing-at-f-secure/)）：Jira、代码、PR、文档和调研全用 Claude Code，唯独坚持亲手写人类沟通，认为在消息或 review 里回一段 AI 长文很不礼貌。
  - Fawziyah A（Imprint 5 年经验工程师，[原文](https://fawziyahcodes.com/essays/ai-dead/)）：反驳「AI 让初级工程师去技能化」，通过接触更多样项目反而比一年前更快学会业务问题、优先级与系统设计。
  - Sara Spagnoletto（Google Waze 工程师，[原文](https://docs.google.com/document/d/1njy8qEX57V3ExOzG4lLO1aIbvQx6m9pnX4I6c6ll13Y/edit?tab=t.0#heading=h.it8xo6kmx37b)）：多用 Antigravity 后 PR 数量增至 3x，原则是 “Outsource the Work, Not the Thinking”。

## Part 2（2026-12-22）：后三个分类与全合集总结

### 4. Building the software factory

- **分类冠军**：Cate Huston（Twill CTO）—— *Escaping the no-code platform by building a software factory*（`https://cate.blog/2026/10/27/escaping-the-no-code-platform-by-building-a-software-factory/`；全文另存独立 raw）。
  - 援引路透社 2026-08-26 特别报道（Katie Paul & Jeff Horwitz，Meta 内部数据）：内部平台与基础设施代码变更增加 220%，但触达用户的变更仅增加 36%，重大事故增加 40%，救火时间增加 70%。
  - 定义 guardrail：“A guardrail is a way to prevent problems.” 人类很少重犯同类错，AI 会无限次重复，一个小 bug 常带出 5+ 个后续防线。
  - Twill（2 名工程师，7、8 月另有 1 名实习生）9 月修复与打磨类 PR 超总合并数 1/3；约 1/3 产出投向 guardrail；9 月 CI 费用高于 AI 费用（Max 订阅 + 夜间周末跑工厂）；8 月首个完整上线月里不含 Claude 的 velocity cost 约为 base cost 的一半。
- **代表性 Runners-up 与 Shout outs**：
  - Jasper Croome（Aarden 联合创始人/CTO，12 人团队含 4 名软件工程师，[原文](https://www.aarden.com/blog/speed-without-the-scale)）：月均交付 300+ PR，涵括 monorepo、IaaS、agentic code review。
  - Swizec Teller（Plasmidsaurus 工程师，21 名工程师，[原文](https://swizec.com/blog/when-code-is-cheap-judgement-becomes-the-job)）：AI 写 97% 代码，持续建自动 review 和自动 merge 工具，称 “we all work like staff+ engineers now.”
  - Daniel Dallos（Dolby OptiView EM，[原文](https://l1minal.substack.com/p/brownfield-engineering-with-ai-agents)）：成熟跨平台视频播放器 SDK 的存量（brownfield）实践——两个 agent 写两份方案，工程师继续 review 并批准全部改动。
  - Ankit Jain（Aviator 联合创始人/CEO，5 人公司，[原文](https://www.aviator.co/blog/dev-productivity-tools-ai/)）：自建软件工厂及失败的 spec 驱动多人协作框架 Runbooks 复盘。
  - Nicole Hedley（Headstart 联合创始人，[原文](https://substack.com/home/post/p-222190218)）：2024 年起超 90% 代码由 AI 编写，仍坚持 AI 做 code review 不如人类。
  - Adilet Gaparov（Orbito AI 创始工程师，17 人公司，[原文](https://adilet.fyi/blog/software-changes)）：100% AI 写代码，介绍工厂 Ada 与自建工单系统。
  - Shout outs 亮点：EffortlessMetrics 每周 2,000 PR 时 CI 成瓶颈；DocuSign 设计师在 Fix-it day 用内部云端 coding agent 提交 80 个 PR；Miro 非工程师写 Claude Code Skills；Gradient Labs 在受监管行业无强制令自发采用；Vasil Manolov 约 $30/月低预算工具链；Bosch Digital 强调确定性是缺失环节。

### 5. Organizational change from the inside

- **分类冠军**：Brittany Ellich（Bluesky 产品工程师，曾在 GitHub 计费团队工作 4 年、2026 年 5 月离职加入 Bluesky）—— *Working with clay*（`https://brittany-ellich.offprint.app/a/3mypjxxufes23-working-with-clay`）
  - 多技能与通才化：不要押注单一易被 AI 替代的技能，需延伸至基础设施、产品、市场或销售。零社交媒体与信任安全（Trust & Safety, T&S）背景的她，靠 AI 学习、造测试数据与验证方案扛起 T&S 工作；认为专家评估风险仍重要，但未来通才数量可能远多于专家。
  - 对大团队的质疑与展望：离开 GitHub（30 人计费组）时认为大团队在 AI 时代已失去合理性甚至成为阻力，虽不愿替裁员背书但认为「靠 AI 缩减两位数比例人手」在现实中成立。同时她**希望**软件岗位总量不减少（“I’m still hopeful that the overall number of software jobs is not going to reduce”），并**推测**可能出现巨头大厂减少、更多人去小公司工作的格局（“there may be fewer giant mega-corporations, and more folks working at smaller companies”）。
  - 消耗感：深度用 AI（AI-pilled）令人精疲力竭——不停折腾开发环境、多线切换上下文、兼顾功能规划/沟通/用户访谈/产品支持、学习隔离测试环境与安全 guardrail，陷入永远在线文化，也坦承「走通才路线」只是猜测、可能押错。
- **代表性 Runners-up 与 Shout outs**：
  - Jacob Groß（Framer Staff Performance Engineer，[原文](https://kurtextrem.de/posts/engineering-at-framer)）：2025 年 Framer 因 AI 拉高 PR 数冻结招聘，结果 PR 更复杂、周转时间反而上升（写得快，review 没变快），论证「更多 AI 不等于更少工程师」。
  - Paulo Aragao（Mercedes-Benz 高级工程师，[原文](https://paulo-aragao.com/post/ai-software-engineering-mercedes-benz/)）：手写代码淡出，伴随 FOMO、孤立感与文档过载。
  - Arthur Shi（Monaco 创始工程师，[原文](https://arthurshi.bearblog.dev/the-game-hasnt-changed-even-if-the-way-we-play-has/)）：几乎全 AI 生成代码后年初遭遇一连串事故，反过来主张在 AI 原生初创公司刻意增加摩擦。
  - Junaid Rahim（dbt Labs 工程师，[原文](https://junaid.foo/posts/good-days-work)）：2026 年 1 月创始人下令新系统禁止手写代码，过渡过程相当粗糙。
  - Dipti Gautam（machtfit 工程师，7 人团队最后一个接受 agentic coding，[原文](https://medium.com/@diptigautam/how-software-engineering-is-changing-at-machtfit-e1f804ecbcc5)）：怀疑论者视角盘点得失。
  - Shout outs 亮点：Andrew Hartnett 从带近 100 人的工程 VP 转为带领 4 人 AI 原生初创公司；日本系统集成商工程师 Qin Yinglan 自述将原估近 3 年的 C# 支付模块迁 Java 在 1 个月内完成（自称 33-fold 提速）；VistaPrint 通过 8 周训练营与 200+ 共享 skill 推动 650 名工程师进入 agentic 时代；Tryp.com 强调 AI 在 AI 原生公司也非银弹。

### 6. Reflections from veteran engineers

- **分类冠军**：Adam Tornhill（CodeScene 创始人，《Your Code as a Crime Scene》作者，即将迎来编程第 40 年）—— *Tales of an old programmer in a changing software field*（`https://adamtornhill.substack.com/p/tales-of-an-old-programmer-in-a-changing`）
  - 停手写代码与提速：2025 年 9 月写下最后一行手写代码；CodeScene 仅 10 名工程师，兼顾 10 年老引擎（存量）与新产品（增量），agentic coding 平均带来 2-3x 提速。
  - 告别 25 年 TDD：agent 必须迈更大步子才能换来实质提速，一次迭代涵盖过去几十轮红-绿-重构循环，传统 TDD 退场。
  - 审查重心上移（“enforce what you don’t inspect”）：不再逐行读 AI 代码，以**高层测试**划出人机抽象边界，把 90% 以上人工审查时间投入高层测试；底层可维护性交由 linter、CodeScene MCP 代码健康检查与领域定制规则等确定性工具兜底（“we don’t want to bet the future of our codebase on Claude having a good day”）。
  - 按任务不确定性分工：修 bug（低不确定性）保留 TDD 的「复式记账」——先让 agent 写复现失败测试再验收证据，不看业务代码（多次遇到 AI 删测试或改断言迁就错误代码）；清晰新功能由人定验收标准、agent 一次驱动；研究驱动创新（高不确定性）必须人留在循环中，看 LLM 摘要学不会，曾多次浪费一天以上抢救没人理解的方案最终整条分支作废。
  - 决策疲劳（decision fatigue）：agent 压缩了手写代码自带的节奏缓冲，持续高频拍板比老办法更累，通常撑不过一两小时就需长休。个人上限纪律：最多 1 个不用盯的后台长时维护 agent + 1 个需要专注的主任务。结论：agentic coding 不会减少工程，而是更高抽象层、更宽技能面的更多工程。
- **代表性 Runners-up 与 Shout outs**：
  - Pavlo Honcharenko（Broadwise，德国 70 人公司，[原文](https://docs.google.com/document/d/1VOyqjmzdD5Zub0IWyjhBCSB1z6h50mQWiposC0Vk7EM/edit?usp=sharing)）：采用 GitHub Copilot agents 后开发过快导致 QA 验证跟不上，被迫同时加速 QA 自动化并扩招 QA 工程师。
  - Tom Hombergs（Atlassian Principal Engineer，[原文](https://reflectoring.io/two-years-of-ai-changed-20-years-of-habits/)）：2 年 AI 改变 20 年习惯，包括归档全部旧 runbook 重起炉灶。（注：Gergely 原文该条末尾的 `[Read the full essay]` 按钮误链到了下一篇 MEQ 文章，标题处为正确链接。）
  - Ryan Cogswell（DSI，5 人研发团队，30+ 年老兵，[原文](https://docs.google.com/document/d/1_1OW7naRpTyTEDm8myfnuXtZFh8lDpS_uCm9-fxcLY0/edit?usp=sharing)）：同一团队产出翻倍，五年平稳的改动文件数在 2026 年明显上升。
  - Shout outs 亮点：MEQ（澳大利亚 60 人公司，Helsa Chan）建新服务从几周缩到几小时，传统 code review 消退且工作更孤立；Vext Lab 的 Leo Guinan 称工程师工作在于建系统验证 AI 输出；Etsy 的 Jordan Terry（*The death of a specialist*）写 LLM 减少了工程师间知识共享与沟通。

### 7. Gergely Orosz 对全部 82 篇投稿的 7 条共性总结（Part 2 Takeaways）

1. **2026 年主线是摸索如何用好 AI agents**：绝大多数作者在 2025 年底或 2026 年初才认真投入。
2. **非科技公司野心明显增大**：过去雇外部代理机构做内部软件，现在 1 名内部资深工程师配 AI 工具即可承接原本外包团队的工作。
3. **触发大量职业变动**：离职做个人项目、因对 AI 观点不合跳槽，管理者普遍回归一线动手。
4. **“Writing is thinking”**：文档编写和维护量上升，因为 agent 生成快且高度依赖精准文档（如 PRD、RFC）。
5. **变更规模与速度空前**：PR、代码量、每日构建与 Jira 结案量上涨，团队开始处理长期积压的框架迁移与技术债重构。
6. **组织角色边界模糊**：PM 自建原型、工程师自画 UI mockup，团队成员借助 AI 自我疏通、减少互相等待。
7. **自上而下的强制令出人意料地少**：投稿中极少提到管理层强制要求工程师使用 AI（Gergely 注明这可能部分源于 self-selection：主动写文投稿的人本来就更爱尝鲜）。
