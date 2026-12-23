# The Pragmatic Engineer 2026 年度回顾与 11 篇精选摘录（6 篇私藏 + 年度最热前五）

> Source: https://newsletter.pragmaticengineer.com/p/the-pragmatic-engineer-in-2026 及文内链接的 11 篇 *The Pragmatic Engineer* 文章（规范 URL，已剥离邮件跳转参数）
> Collected: 2026-12-23
> Published: 2026-01-06 至 2026-12-23

## 0. 年度回顾主文：The Pragmatic Engineer in 2026

- URL: https://newsletter.pragmaticengineer.com/p/the-pragmatic-engineer-in-2026
- Author: Gergely Orosz | Published: 2026-12-23 | Audience: everyone（免费全文，2,975 词，无付费墙截断）
- 核心叙事起点：2026 年 1 月初 Gergely 在伦敦与 Peter Steinberger 共进晚餐，Peter 演示接入 WhatsApp、邮件和电脑的个人 agent “Clawd”，并预感会爆火，因为从没用过 AI 的朋友几天内刷光 $200 Max 订阅。数日后爆发 “Claw-mania”，Peter 加入 OpenAI，项目更名为 “OpenClaw”。作者总结 2026 年主线：agents 能力超出此前多数人预测；年末多数软件工程师不再手写代码，code review 越来越可选，团队搭建覆盖生成、验证、修 bug、部署与监控的 software factories，但行业尚未形成成熟 best practices。
- 2026 年科技行业六条主线（源自 *The Pulse* 周报索引）：
  1. 高能力 agents 改写工程实践：1 月企业试点 long-running agents；夏季起 AI 驱动迁移加速（Bun 从 Zig 快速重写为 Rust，及 Asana、Airbnb、Uber 迁移）；12 月 Ramp 与 Stripe 让非工程师搭内部工具，工程组织建设 software factories。
  2. AI 成本失控与转向开源模型：4 月出现短命的 “tokenmaxxing” 风潮；token 花销击穿预算引发 CFO 焦虑；5 月多家公司削减 token 支出；9 月多家科技公司迁向开源模型以压低 AI 支出。
  3. 岗位结构分化：Forward Deployed Engineer（FDE）在招岗位数同比增长至四倍（increased fourfold year-on-year，3 月报道），同时资深工程师常对其翻白眼；专职原生 iOS、Android 和前端岗位需求全年持续下滑，AI 让工程师更容易覆盖 full stack。
  4. 政治介入 AI 与开源模型：6 月美国政府发布出口管制令，事实上叫停 Anthropic 的 Fable 模型；年底 Anthropic 与 Microsoft 游说封禁开源模型，美国国会推进 TRACE 和 SAFE AI 法案；原文另称美国政府似乎介入了 NVIDIA CEO Jensen Huang 的辞职及随后复职（原文措辞 “It also seems”）。
  5. 云基建假设动摇：3 月无人机袭击打瘫 AWS 迪拜与巴林区域，引发 Vercel 及部分银行短暂全球中断；9 月 AWS 通知客户仅存于巴林区域（me-south-1）的数据永久丢失，为 AWS 历史首次；云厂商存在 GPU 短缺，近期亦出现 CPU 短缺。
  6. 软件安全升级为主要隐患：1 月开源维护者被 AI 生成的安全报告淹没；10 月安全入侵频发促使行业重思软件安全；年内发生 Railway 详尽复盘的安全事件、Perplexity 遭两周大规模攻击、IBM/HashiCorp 因安全入侵宕机一周。
- 五周年里程碑与 2027 规划：2026 年 2 月旧金山首届 The Pragmatic Summit（单日 500 人），2027 年 2 月同规模回归，计划 2027 年秋在伦敦办同等峰会；年初 TPE AI 调研超 900 名读者参与；征文大赛超 100 名读者参与，发表来自 27 个国家工程师的 82 篇文章；新增软件工程师兼行业研究员 Jessica（Jessica Salmon）和 Ivan（Ivan Klaric）。

---

## 1. 私藏 1：What’s a “software factory” anyway?

- URL: https://newsletter.pragmaticengineer.com/p/what-is-a-software-factory
- Author: Gergely Orosz | Published: 2026-12-08 | Audience: only_paid | Visible/Total: 3,112 / 5,442 词
- 付费墙截断位置：止于第 4 节 “Vendors start selling software factories” 首句 “The question of how real or otherwise ‘software factories’ are is complicated by the fact that vendors have started selling products with the name.” 墙后未见目录：第 4 节剩余（Factory、Warp 等厂商售卖 software factory）、第 5 节（Lauren Tan 与 Grok Bot 达到 10,000 PR）、第 6 节（是否该建 software factory 及 dark loops）、第 7 节（忽略 factory 专注好工程）。
- 可见正文核心事实：
  - 1968 年两个源头：Bob Bemer 提出在计算机控制的统一环境中构建、检查与使用程序，并采集生产率、质量与历史数据改进管理与估算，因 General Electric 1970 年退出计算机业务未实现；同年 Douglas McIlroy 提出批量生产可复用模块，受限于当年硬件绑定的 Assembly 代码与抽象缺失。
  - 日立（Hitachi）与美国 SDC：Hitachi 项目延期率从 1970 年的 74% 降至 1974 年的 7%，1976–1985 年保持在 13%–19%（口径为延期项目占比，非生产率增幅），作者认为早期收益主要来自培训与统一实践而非大规模自动化。美国 System Development Corporation（SDC）的 Software Factory 建于 1976–1978 年，约 200 名程序员，10 个项目中 9 个按期完成；第 10 个 LAPD 警务系统因缺乏领域知识、需求膨胀，仅需求分析耗两年，SDC 最终退回专职项目团队。（原文内部日期出入：导语写“首个 Software Factory 1976 年建成并被放弃”，正文称 Hitachi 最早、SDC 建于 1976–1978 年。）
  - 2018 年美国国防部报告已将开发工具、自动构建、测试与协作合称 software factory，但当时科技行业极少这么称呼 CI/CD。
  - 2026 年初 Ralph loop：Geoffrey Huntley 于 2025 年中介绍，让 agent 按目标与成功标准循环执行检查，必要时开启新 context window 重试；2026 年初模型变强后流行，随后 Codex、Claude Code 等 harness 内置循环能力，“loop engineering” 热度退潮。
  - Dark factory vs dark loop（Dex Horthy）：dark factory 指无人参与的全自动软件生产；dark loop 仅指局部自动循环（如 review agent 提问题交回 builder agent 修复）。Dex 称自己尝试的全自动系统运转几个月后代码复杂到无法理解与修复，最终弃用，主张保留人的判断。
  - 2026 年中以来 OpenAI、Ramp、Stripe、Uber、Monzo 建设各自 cloud coding harness、AI code review、生产监控与 AI SRE；代码生成提速推高 review 负担，促使行业重新关注 formal verification。

---

## 2. 私藏 2：The state of the tech industry in 2026

- URL: https://newsletter.pragmaticengineer.com/p/the-state-of-the-tech-industry-in
- Author: Gergely Orosz | Published: 2026-10-06 | Audience: everyone（免费全文，5,062 词，提取 5,187 词，整理自纽约 LDX3 主题演讲）
- 样本限定：聚焦 AI labs、VC 支持初创与 Big Tech，辅以 GitHub、Linear、Factory AI 数据，非全行业随机抽样。开篇援引 Martin Fowler 确认本轮变化规模与速度前所未见。
- 16 项变化与核心数字：
  - 并行 agents 个人样本（非行业均值）：Boris Cherny（5 个本地终端标签 + 5–10 个 Claude Web）、Peter Mattis（5–10 个 agent sessions）、Dima Zaytsev（5–10 个本地 worktrees）。
  - GitHub PR：图注称 agent-authored PR 在 8 个月内增长 9 倍；正文称 2026 年 8 月 agent-authored PR 超过 human-authored PR；作者另估算 2026 年 10 月纯 AI 生成 PR 可能超过 7,500 万，对比 2023 年 12 月人类 2,500 万（约 3 倍；7,500 万系作者估算）。
  - Linear issues：图注称自 2026 年 7 月起 agent 创建 issues 超过人类（限 Linear 平台）。
  - Factory AI skills：图注称 83% 的 Factory AI 用户使用 skills，较 2 月高 2.5 倍（限 Factory AI 用户）。
  - 入口与组织：IDE 地位走弱（作者判断在演变而非消失）；OpenAI、Anthropic、Linear 越来越多开发任务从 Slack 发起；自研 harness、software factory 与 agentic infra 成为独立学科；团队缩小、原生 iOS/Android/前端专职需求下滑、应届生与实习生求职更难。
  - 五起大型迁移案例（对照工期多为各公司估算，非受控实验）：Anthropic/Bun 将 Zig 重写为 Rust 用 11 天（估算人工 1.5 engineering years）；OpenAI API 层 Python 迁 Rust 约 5 个月（无 AI 预计数年，写作时仍在进行）；Airbnb 将 3,500 个 E2E 测试文件从 Enzyme 迁至 React Testing Library 用 6 周；Asana 迁移 4,000 个同类测试文件用 2 周（原计划跨 5 年）；Uber 在 1,500 万行代码中迁移 60 万个 JUnit 4 测试至 JUnit 5 用 4 个月。
  - Uber AI 成本：token 用量上升，但每 token 成本下降超过 50%，使总支出自 5 月起持平。
- 破损项与高管离职潮：旧代码量/频率假设失效；人工 code review 沦为直接 LGTM，Linear 图注显示 AI-only PR review 上升；质量与可靠性下降（Mario Zechner 戏称 “98% uptime” 为个人吐槽）；算力基建紧张；Dima Zaytsev 反映频繁上下文切换比以前更累；一批 CTO、Heads of Engineering、VPs of Engineering 无下家裸辞或从管理转回 IC（匿名 CTO 原话称这代工具让 builder 想重新亲手造东西、以更小团队提高 talent density）。
- 保持不变的底线：Anthropic 的 Katelyn Lesse 反驳 “two humans and a bunch of agents” 取代团队，称单项目常由不超过 2 名工程师推进，但负责软件迭代与 oncall 的仍是 two-pizza team；复杂项目仍需长规划，Jarred Sumner 称 Bun 团队写测试耗时仍大致与写代码相当；受访公司中没有 PM、设计师或非技术人员自行决定向生产环境发布代码的例子，发布决定权仍归工程师。
- 未来预测：cloud coding agents、agentic infra 与重构迁移继续增长；工程师将更少逐行读代码（Charity Majors 提出如何在不逐行读懂的情况下有把握发布）。

---

## 3. 私藏 3：How software engineering is changing: a tale of two eras

- URL: https://newsletter.pragmaticengineer.com/p/how-software-engineering-is-changing
- Author: Neil Kakkar 执笔正文，Gergely Orosz 导语与点评（页面署名含 Gergely Orosz、Jessica Salmon、Ivan Klaric）| Published: 2026-11-03 | Audience: everyone（免费全文，5,921 词，提取 6,108 词）
- 背景：The Pragmatic Engineer 征文大赛总冠军（共收到 125 篇投稿，总奖金 $10,000）。Neil 对比 Bloomberg（约 20,000 人）、PostHog（加入时约 10 人、写作时约 200 人，取 AI agents 普及前基线）与 AI-native 初创 Tano（首位工程师，写作时约 10 人）的亲身数据。
- 关键数字与工作法：
  - PR 产出口径：此前在 PostHog 每月合并 8–20 个 PR（已是 Bloomberg 时期的 2.4 倍），在 Tano 每月合并 200+ 个 PR，为 PostHog 时期的 11 倍。Neil 思想实验估算：若仅自己带现代 AI 回到仍需同事逐条 review 的旧 PostHog，个人提速仅约 1–2 倍。
  - 日常流程：使用 Claude Code Desktop（未使用 cloud agent），并行推进 3–5 项任务；先讨论计划，由 agent 提 PR、处理评论，再读 agent 生成的 HTML 摘要；完整功能含验证截图常耗 1–2 小时。熟悉代码库后人工 review 变为可选（Neil 用 3 周，他人最长约 8 周），由 CI 内自建 review agent 审查每个 PR，高风险触发更深 agent，同时自查并审查新人代码。
  - 三次真实线上事故：① 货币精度事故：agent 未复用已有货币库，统一按 100 倍换算，但 1 巴林第纳尔等于 1,000 fulūs，上线后报表不一致，1 小时内修复；② Postgres 锁表事故：约 25 GB、600 万行的 posts 表执行阻塞式索引迁移致写入卡住、采集停止、部署超时连环失败，事后强制并发建索引，并把大表名单和禁阻塞迁移规则写入 review agent；③ 重复打款事故：PostHog 的 person-on-events 迁移 200 亿+ 条事件耗 1 年，Tano 两次 agent 架构迁移各耗数周，但第二次漏 guardrail 导致部分创作者被重复付款。
  - Revert 率陷阱：Tano 的 PR revert 率低 6 倍，主因之一是团队习惯直接向前修而非 revert，因此不能等同于更少故障。
  - 新约束：thrashing（顺手交小活给 agent 致不断切换，靠限并行与先干主线缓解）；共享上下文流失与 bus factor = 1（团队日均合并约 30 个 PR，尝试沉淀至 AGENTS.md，文中尚无验证结果）；节奏耗竭（核心工时 9:00–18:00，早期 15:00 即精疲力尽，后来下班留笔记本在办公室让本地 agent 续跑；个人 9:00–11:00 开 PR 占比 Tano 18% vs PostHog 9%）；成本与设计趋同（全员 20x Claude Max 订阅，按 API 牌价推算其个人月耗超 $8,000，非公司实际账单；AI 生成 neo-brutalist 风格趋同）。
- 结论与点评：Neil 认为 AI 是速度乘数，瓶颈不断转移（举 Anthropic 自动 review 后遇 CI 瓶颈、再遇源码管理瓶颈）；Gergely 点评提醒 PR 数量与迭代速度必须结合 product-market fit、收入和 unit economics 衡量。

---

## 4. 私藏 4：Inference engineering for software engineers

- URL: https://newsletter.pragmaticengineer.com/p/inference-engineering-for-software-engineers
- Author: Gergely Orosz、Ivan Klaric | Published: 2026-11-17 | Audience: only_paid | Visible/Total: 3,545 / 8,272 词
- 付费墙截断位置：止于第 4 节 “Caching issues: cost and latency” 末尾 “Here’s an example to illustrate the problems that stateless APIs cause: an app with user’s inputs, LLM prompts, and the agentic context layer:”。墙后未见目录：第 4 节缓存示例本身、第 5 节（多租户 API 见顶信号）、第 6 节（专用 GPU 节点配置）、第 7 节（speculative decoding）。
- 可见正文核心事实：
  - 降本案例（各公司单独披露，非统一实验）：Uber 每 token 成本降约 50%、Pinterest 降 90%、AT&T 降 56%。自跑开放模型两条路：bare metal（如 Revolut 自运维 56 块 NVIDIA B200）或 inference provider。
  - 三家受访服务商（作者声明无关联无收费，定位含厂商自述）：Modal（Richard Gong，可编程 SDK 与上游开源贡献）、Fireworks AI（Dmytro Dzhulgakov，专用部署、fine-tuning 与延迟保障；2026 年 9 月基于 Kimi K3 做 post-training 的 Ember-1，厂商宣称同等质量少用 40% reasoning tokens）、Baseten（Philip Kiely，一体化 agent 平台含 sandbox/governance/自助 post-training）。
  - 可用性对照：当时状态页自报 Anthropic 99.5%、OpenAI API 99.97%、ChatGPT 99.2%，作者将其与传统云服务常见 99.99% 以上目标对照，指出性能降级常不计停机，团队用 LLM gateway 跨服务商做 fallback。
  - 切换三大动机：成本（smart router 按难度路由，Uber 降 ~50% 与此相关）、延迟与模型稳定性控制、定制质量（post-training 适配法律/医疗等，Modal 约 10% 客户走到此步）。
  - 三步选型顺序：先模型（Satya Nadella 强调 private evals，或内部 A/B 试用；Artificial Analysis 示例 Sonnet 5.5 平均每任务 $5.46 vs Kimi K3 $2.00 便宜约 60%，口径为每任务非每 token）→ 再服务商（受 quantization、默认 context length、temperature 影响，Artificial Analysis 测 Kimi K3 各服务商 endpoint accuracy 为 93%–102%，100% 为自托管参考版，带 95% 置信区间）→ 后部署形态（frontier lab API → inference provider 多租户 API → 专用 GPU，因 GPU 紧张专用节点常需长期预算承诺）。
  - 多租户阶段痛点（常用开放模型例举 DeepSeek 4.1 Flash、GLM 5.3、Kimi K3.1 Pro）：关注 TTFT（time-to-first-token）的 p50、p95、p99，区分服务商 inference time 与含网络/TLS handshake 的客户端实测延迟（可用 connection pooling）。TTFT 波动三大来源：noisy neighbour（同 batch 挤入重请求）、cold start（扩容起新副本排队）、cold cache（命中无对应 KV cache 副本或过期，需冷存拷贝或重算）。Dmytro 指出无状态 REST API 与有状态 agent 应用间的张力把分布式缓存命中甩给服务商。

---

## 5. 私藏 5：Software engineering at a proprietary trading company: Optiver

- URL: https://newsletter.pragmaticengineer.com/p/optiver
- Author: Gergely Orosz、Ivan Klaric、Jesse Spevack | Published: 2026-08-11 | Audience: only_paid | Visible/Total: 4,511 / 10,470 词
- 付费墙截断位置：止于第 4 节标题 “Hardware engineering, FPGAs and Silicon”（标题后无正文）。墙后未见目录：第 4 节（定制硬件/FPGA/AMD 合作）、第 5 节（网络与物理基建）、第 6 节（工程实践）、第 7 节（AI 在 Optiver 的使用）、第 8 节（招聘、职级与文化）。
- 可见正文核心事实（访谈美国 CTO Alex Itkin、全球平台负责人 Pat Cooney、Options 技术负责人 David Gross）：
  - 公司规模与财务：自有资金自营交易兼 market maker 与 HFT；1986 年起步，2026 年 3 月满 40 年；约 2,200 名员工（约 950 名工程师、约 1,000 名交易员和研究员）；11 个办公室（阿姆斯特丹总部、芝加哥美国总部、奥斯汀、2025 年新设纽约、伦敦、悉尼、上海、香港、新加坡、台北、孟买）；日均超 1,000 万笔交易，覆盖 100 家交易所；2025 年交易收入 45 亿欧元（约 51 亿美元），利润 17 亿欧元（约 19.5 亿美元）。
  - 演进与建模重心：从 1990 年代前大厅/电话到电子化、自动化再到 2015 年起数据驱动与 ML。最快交易系统已达亚纳秒级（测量噪声已成问题，未交代完整往返边界），单靠更低延迟已难建护城河，Optiver 在更好模型上的投入显著高于继续压低延迟；模型分两路：借快速触发器发信号的慢模型与网络边缘实时决策的快模型，同时期权定价仍依赖 Black–Scholes 等数学模型。AI 实验室近年频繁从交易行业挖人。
  - 组织与 build and own：2020 年起由地区自治转向全球平台（2023 年提速，2025 年重建统一 CI）；约 30%–40% 的 950 名工程师在平台工程（作者对照大型科技公司常见 15%–20%），平台启动 AI gateway 与 MCP hosting platform。交易员/研究员/工程师跨界协作，团队分 horizontal team 与 vertical team，顶层为 partnership。无独立 QA，实行 build and own（日均数百次生产变更），新人第一天领真实项目；开篇以 Knight Capital 因 HFT 代码 bug 损失 $440M（4.4 亿美元）濒临破产为风险警示。
  - Options retreat system：一笔期权成交后须立刻重算关联 option surface（标普期权可达数千份期权）并撤旧报价，十年前需数秒，经多层优化降至纳秒级。
  - 三层软件架构与工具：Signals（行情与定价/ML 计算）→ Strategy（多策略并行 + 独立风控熔断）→ Execution（纯下单隔离）；部分纳秒级做市链路预计算后直接跑在单个 FPGA 或 ASIC 内。语言：C++ 主扛低延迟、Python 用于建模与工具（optiver-asyncpg、vulcan-py、opti-napalm）、Rust 扩大用于研究工具与编排、C# 写交易员 GUI、VHDL/SystemVerilog 写 FPGA。CI/CD 跑在定制硬件与 OS 调优的 bare metal 上（GitHub Actions + webhook 自建 observability，AI coding 推高日均构建次数加剧容量规划难度）。数据层使用 Kafka、Postgres、Databricks，定制 Postgres 的 timestamp9（纳秒级表示精度，不等同时钟绝对精度）及基于 WAL 的 PG Feed（向延迟敏感客户端高扇出推送定价与配置，绕开 Kafka 额外磁盘读写）。

---

## 6. 私藏 6：What is happening with code reviews?

- URL: https://newsletter.pragmaticengineer.com/p/what-is-happening-with-code-reviews
- Author: Gergely Orosz | Published: 2026-09-08 | Audience: only_paid | Visible/Total: 1,719 / 3,895 词
- 付费墙截断位置：止于第 4 节标题 “Produce less code”（标题后无正文）。墙后未见目录：第 4 节（缩小 PR 体积）、第 5 节（坚持全人工审查）、第 6 节（真的取消人工 review 吗）、第 7 节（为什么做 code review）。
- 可见正文核心事实：
  - 压力来源：引用 GitHub 约三年变化图注称打开的 PR 数量增长 5 倍，且自 2025 年底以来 PR 和 commit 数量接近翻倍。
  - 做法 1（人审 AI review）：Weaviate CTO Etienne Dilocker 四步循环（批判型 agent 审 → 人判范围 → agent 实施 → 人定继续或结束，自评约 90% 交 agent）。噪声是主要障碍：WeTravel 因噪声弃用，6 月重评仍未采纳；Uber 自建 uReview 让多 bot 出意见后打分、剔除低置信度项、合并分类过滤不重要内容（未披露准确率/漏报率）。
  - 做法 2（按影响半径分流）：低风险走 AI review、高风险走人工 review（OpenAI 与 Anthropic 均采纳）；Anthropic 的 Jarred Sumner 补充目前哪怕低风险变更仍由人执行 merge，由另一 Claude 实例自动 merge 为未来目标。
    - Duckbill 案例：15 人公司（CEO Mike Julian），5 人团队曾积压 60 个未关闭 PR（估光审需 2 天），改用 shell script 给 5 类高危改动（公共 API/MCP、身份认证、design system、非纯新增数据库 schema、agent skills）自动打 GitHub label 强制人工 review，同时强化 E2E/监控/lint/type checking 并将 unit test coverage 下限提至 85%。改动前后自报数据：合并 PR 353 → 684；每周合并 PR 80 → 154（约 +94%）；1 小时内合并占比 28% → 45%；24 小时内合并占比 76% → 80%；经人工 review PR 中位合并耗时 26 小时，未经人工 review 为 1 小时。Uber 另建 Code Review Inbox 突出高影响变更。
  - 做法 3（审计划、测试或数据库 schema）：审计划（Matt Pocock `/grill-me` skill；Musixmatch 首席工程师 Andrea Francesco Speziale 投入 3 小时细化计划以求一次生成不再 review）；审测试（TDD/测试充分性，擅长守业务逻辑但不擅长判 UI 观感）；审数据库 schema（Sigil CEO Jackie Luo 认为 schema 难改且暴露高危变更；Gergely 限定其适合找 PMF 的初创公司，有存量客户后仍需测试保护业务逻辑）。

---

## 7. 最热 1：When AI writes almost all code, what happens to software engineering?

- URL: https://newsletter.pragmaticengineer.com/p/when-ai-writes-almost-all-code-what
- Author: Gergely Orosz | Published: 2026-01-06（2026-09-24 于 DHH 9 月 23 日 Rails World 宣布 37signals “pencils down” 后撤墙）| Audience: everyone（免费全文，6,843 词，提取 6,831 词）
- 推演前提：假定 2026 年许多团队能让 AI 生成 90%+ 代码（最先出现在找 PMF 的初创和 greenfield 项目，非所有存量大型组织）。
- 核心事实与案例：
  - 2025 年底模型拐点：正文列 Gemini 3（2025-11-17）、Opus 4.5（2025-11-24）、GPT-5.2（2025-12-11）。原文内部日期出入：转引 Simon Willison 处出现 “GPT-5.2 and Opus 4.5 in November”，与正文 12 月 11 日表述不一致。
  - 个人样本（非受控实验）：Google Jaana Dogan 称 Claude Code 1 小时搭出类似团队此前 1 年做的 distributed agent orchestrator（不完美、仍迭代）；Vercel CTO Malte Ubl 假期借 Opus 4.5 做两个大型开源项目；Andrej Karpathy 于 12 月 26 日称驾驭 agent/context/memory/tools 可能带来 10X 个人增益（个人猜想）；Boris Cherny 称上月约 200 个 PR 每一行由 Opus 4.5 写出（闭源难外部核验）；DHH、Adam Wathan、Thorsten Ball 均谈对手写代码态度变化。
  - 技能价值重排：原型、多语言熟练度与单一前端/后端分工溢价缩小；Cursor 团队将 Linear ticket 自动交 Cursor 实现；Peter Steinberger 在 greenfield 项目不细读多数生成代码但掌控结构（成熟系统仍需读测审）。援引 Atlassian《State of Developer Experience 2025》（3,500 名受访者）称开发者每周平均 16% 工时用于 coding；更值钱的五项能力为定义需求与非功能需求、建立自动化反馈闭环、产品意识（WorkOS 约 1 PM 对 80 工程师、Linear 早期无 PM）、架构与技术债决策、承担生产质量。
  - 风险与隐忧：Michael Novati 用 AI 后 2025 年 PR 翻倍，提交 1,500+ 新功能与 800+ bugfix（月均 400–600 commits、日均 15–25）；Cortex 2026 Benchmark Report（50+ 工程负责人）称导致 outage 或 rollback 的 change failure rate 上升 30%（相对增幅，非 30 个百分点）；前 Datadog 工程师 Donovan Dicks 担忧远程/手机工作流破坏下班边界；初级工程师成长路径断层。PM 与工程师趋于交叉而非合并（Linear 联创 Karri Saarinen 称被压缩的是手工把意图译成代码的“中间工作”）；作者预测 5 年后软件专业人才需求高于发文时。

---

## 8. 最热 2：Why is Meta destroying its engineering organization?

- URL: https://newsletter.pragmaticengineer.com/p/why-is-meta-destroying-its-engineering
- Author: Gergely Orosz | Published: 2026-06-16 | Audience: everyone（免费全文，5,448 词，提取 5,452 词）
- 核心事实与信源边界（综合现职/离职员工信源、Reuters、WIRED、The Information 及作者强烈推断）：
  - 旧文化对照：早期约 70 页 Little Red Book 推崇 “move fast and break things”，后转向 “move fast with stable infra”（Instagram 基建撑起 Threads 首周 1 亿用户），以工程师自主权和 6 周 bootcamp 选组著称（作者称选组约 2024 年起收窄），但自动化测试与文档历来较少。
  - AI 战略与键鼠采集：原文列 Llama 1（2023-02）、Llama 2（2023-06）、Llama 3（2024-04）、Llama 4（2025-04，作者评令人失望）；称 Meta 于 2025 年 6 月斥资 $14.8B（148 亿美元）获 Scale AI 49% 股权并引入 Alexandr Wang。2026 年 4 月下旬 Meta 通知工程师采集按键与鼠标操作生成 AI 训练数据，最初无退出项；员工反弹后据 Reuters 改为允许每次暂停最多 30 分钟及申请豁免，受访员工称英国因数据保护法规未推行。
  - 强制转岗 ADO：4 月下旬起核心产品、infra 和安全团队被指令抽调 30%–50% 工程师进入 Agent Data Optimisation（ADO），从事任务设计、写验证测试、用 Harbor framework 打 Docker container 及审阅反馈 AI 代码（类似外部岗位报酬超每小时 $100）。作者估算 ADO 约 6,500 人（其中约 4,000–5,000 名软件工程师，占 Meta 约 25,000 名工程师的 1/5–1/6；后文另提 4,500+；WIRED 另称约 6,500 人的 Applied AI 单位）。
  - 裁员预告、PSC 与 tokenmaxxing：Reuters 4 月 20 日报 Meta 拟一个月后裁员 10%，Meta 证实；叠加竞争激烈的 PSC 绩效与内部 token 排行榜，员工担忧低用量影响评级。The Information 报 Meta 员工 30 天消耗 60.2 万亿 AI tokens（按文中 Anthropic 标价估约 $900M，作者估打折后仍可能超 $100M，均为估算非实付账单）。interviewing.io 图注称 5 月 Meta 面试辅导注册量同比激增（无具体数值）。
  - Instagram 账号接管与高管反应：5 月 30 日爆发含 Obama White House 在内的账号接管漏洞（安全工程师 Siddharth Sundharam 指账号恢复鉴权严重缺陷），6 月 1 日修复，6 月 2 日 CISO Guy Rosen 宣布离任。作者据内部信源称 Instagram Trust and Safety 流失约一半人手、近两月纯 AI 生成加 AI-only review 常见且涉事改动疑似其一、监测团队混乱（截至发文未出公开 postmortem，归因与 CISO 离任关联均为作者基于内部信源推断）。6 月 12 日 FB/IG 再发 SEV0（未证实根因）。原文日期出入：正文称 2026 年 6 月 1 日为周一，又将同年 6 月 12 日记为周六（相隔 11 天应为周五）。WIRED 报千人会员工公开不满，CPO Chris Cox 称过去数月艰难残酷（Instagram 服务约 20 亿用户），CTO Andrew Bosworth 承认 AI 重组处理差。
  - 行业警示：HashiCorp 创始人、Ghostty 作者 Mitchell Hashimoto 以情绪化说法 “AI psychosis” 批评迷信“agent 能很快修复”而降低预防标准——局部指标与短 MTTR 替代不了系统韧性与语义理解。

---

## 9. 最热 3：Inside OpenAI’s agentic software factory

- URL: https://newsletter.pragmaticengineer.com/p/openai-software-factory
- Author: Gergely Orosz | Published: 2026-09-15 | Audience: only_paid | Visible/Total: 3,438 / 7,686 词
- 付费墙截断位置：止于第 4 节 “How engineering tooling & practices are changing” 引言末句 “Here’s what I gathered from talking with folks at OpenAI.”。墙后未见目录：第 4 节具体内容（内部工具与调试演变）、第 5 节（十亿用户基建扩展）、第 6 节（API 性能与 CPU 瓶颈）、第 7 节（工程师岗位变化）。
- 可见正文核心事实（访谈 Venkat Venkataramani、Sulman Choudhry、Andrew Ambrosino、Joe Gershenson、Akshay Nathan、Ahmed Ibrahim、Steve Coffey 共七人；作者注明内部 Codex 接入几乎全部内部系统，远超公开版）：
  - 非工程采用爆发：2026 年 1 月起 Codex（2 月 Mac app、3 月 Windows app）与 7 月发布的 ChatGPT Work 成为中枢；金融、招聘、法务等非工程部门 4 个月内从约 0% 升至 90%（2–4 月界面仍露代码时即近 40%，4–5 月由 60% 升至 90%）。支持 `/goal` 跑数天长任务及多 agent 调度，各团队打成 skills/plugins 分发；Akshay 称同事口耳相传释放了 “awareness overhang”。
  - IDE 下滑与系统承压：1 月以来内部 IDE 用量下降（Codex app 6 月补文件编辑）；Venkat 称部分系统负载在约 6 个月内增长约 10 倍（多数公司需 2–3 年）；Sulman 指出原生 iOS/Android 仍卡在数小时至数天的应用商店审核。
  - OpenAI agentic software factory 九个环节：① 人定目标与预期；② Codex 抓上下文（文档迁入源码，直连 Git、GitHub、Slack、Notion、Databricks、Datadog、日志与内部 skills）；③ Codex 实现与自验；④ 构建、测试与 CI（含 perf harness 交 Synthetics A/B 评测性能）；⑤ 分域 agentic code review（高风险加审或人工审查，特定区域允许自动批准低风险 PR）；⑥ agentic deploy（人类批准进入生产后，指派 agent 跟随代码或 feature flag 变更、选信号建 dashboard，长期目标接近每变更一自主 SRE agent）；⑦ 按每次部署变更动态生成生产 dashboard（结合 logs/metrics/traces/wide events）；⑧ Perf Factory（聚合去重告警与面板，识别 latency regression 追根因提修复）；⑨ Sevbot 事故响应（收集上下文、Slack 答疑、提缓解方案，但不会擅自执行，须人指示触发；文中明言 oncall 远未消失）。

---

## 10. 最热 4：Are AI agents actually slowing us down?

- URL: https://newsletter.pragmaticengineer.com/p/are-ai-agents-actually-slowing-us
- Author: Gergely Orosz | Published: 2026-03-17 | Audience: only_paid | Visible/Total: 2,197 / 5,373 词
- 付费墙截断位置：止于第 4 节 “OpenCode: ‘more time spent cleaning up’” 末尾 “Dax wrote this note to the OpenCode team (emphasis mine):”（Dax 原话未见）。墙后未见目录：第 4 节剩余、第 5 节（初创 CTO 观察到的长期降速）、第 6 节（实证研究结果）、第 7 节（解法）。
- 可见正文核心事实：
  - Uber PR 指标质疑：Uber 定义每月至少 20 天用 AI agents 的工程师为 power users，其 PR 产出比少用者多 52%，但该指标不衡质量、真实影响或因果。
  - Anthropic 官网体验故障：Claude 官网先现输入框，输入约 1 秒后订阅信息加载完毕重置输入框清空文字；作者吐槽后产品经理 Robert Bye 介入，3 天后修复。作者称 Anthropic 约 80% 代码由 Claude Code 生成（未证实此 bug 出自 AI），并对比 Claude Cowork 10 天建成 vs Microsoft Copilot Cowork 耗时 2–3 个月，判断先抢时间窗再修瑕疵对 Anthropic 有商业考量。
  - Amazon 故障与 Kiro 13 小时事故：转引《金融时报》，Amazon 零售部门多起高影响故障内部材料将 Gen-AI 辅助变更及防护不足列为因素，要求初/中级工程师 AI 变更须资深签核；AWS 至少两起相关事故，含 2025 年 12 月中旬 Kiro 获准改环境后执行“删除并重建环境”，致面向客户的成本计算器中断 13 小时（作者推测权限过宽）。
  - 考核异化风险：Meta 现职工程经理证实 token 用量是绩效校准的多个数据点之一；Uber CEO Dara Khosrowshahi 称约 90% 工程师用 AI、约 30% 节奏极快，并设想约 5 年后可能更愿增购 GPU 与 agent 而非扩招人数。作者警告将用量/PR 数绑定绩效会诱导刷量。

---

## 11. 最热 5：How Codex is built

- URL: https://newsletter.pragmaticengineer.com/p/how-codex-is-built
- Author: Gergely Orosz | Published: 2026-02-17 | Audience: only_paid | Visible/Total: 2,802 / 6,053 词
- 付费墙截断位置：止于第 4 节 “Research” 末尾 “So, what is ‘research’ like at OpenAI? SQ’s take:”（回答未见）。墙后未见目录：第 4 节（SQ Mah 谈研究）、第 5 节（OpenAI 其他团队用法，含数据团队两月建成 data agent）、第 6 节（30/70 法则与岗位变化）、第 7 节（GPT-5.2 跃升与下一步）。
- 可见正文核心事实（访谈 Codex 负责人 Thibault Sottiaux / Tibo、模型研究员 Shao-Qian Mah / SQ、数据基建负责人 Emma Tang；配图另有 Tibo 与 OpenAI Applications CTO Vijaye Raji 在旧金山首届 Pragmatic Summit 同台）：
  - 起源与规模：2024 年秋 Greg Brockman 与 Sam Altman 受 o1-preview 启发，将 aSWE（Autonomous Software Engineer）列为 2025 年头号目标之一；Codex Web（云端异步）与 Codex CLI（本地迭代）双线并进，2025 年 4 月推 CLI、5 月在 ChatGPT 推出 Codex（早期核心成员 Michael Bolin、Gabriel Peal、Fouad Matin）。2026 年 2 月初发 macOS desktop app，数日后发 GPT-5.3-Codex（宣称参与自身创建）；发文时周活开发者超 100 万，用量较 1 月初涨 5 倍。
  - 技术选型与五步 state machine：比较 TypeScript、Go、Rust 后选 Rust（开源在 github.com/openai/codex），看重性能、强类型/内存安全、精简可审阅依赖及未来嵌入式扩展。核心 agent loop 五步：① Prompt assembly（拼用户输入、系统指令、MCP 等工具清单、图片/文件、AGENTS.md、本地环境）；② Inference（流式输出）；③ 工具执行与报错回传自诊断；④ 多轮工具循环；⑤ 最终答复。长对话通过专用 Responses API 端点做 compaction 控上下文与推理开销（未披露阈值）。安全默认在限制网络与文件系统的 sandbox 运行（可配置关闭）；发布频率内部每天最多 3–4 次，外部隔数天经 Homebrew/npm 发版。
  - 自举开发与分级审查：团队估 Codex app 超 90% 代码由 Codex 自写（员工无 LLM 用量上限）；典型工程师并行 4–8 个 agents，团队沉淀 100+ skills（如安全检查补丁、Yeet 自动建 draft PR、Datadog 告警修复）。专训低噪声 code review 模型由 GitHub webhook 在转 in-review 时触发，Tibo 自报约 10 条评论中 9 条指向有效问题（评论有效率，非漏报率）；非关键代码 AI review 后当事工程师自决合并，核心 agent 与开源组件仍强制人工 review。仓库靠 AGENTS.md、清晰模块边界与测试/lint 支撑 20–30 分钟至 1 小时的连续任务，夜间巡检准备次日修复提案，新人入职当天即可观察后上线生产。
