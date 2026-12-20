# AI 时代新锐人物的基本功立场：63 位样本双轴对照、反方实证与归因纠正

> Sources: 无预设人名宽发现与五轨道一手取证（The Pragmatic Engineer、Lenny's Podcast 36 个原始节目页及 `lennysbooks.com` 公开 API、Sequoia Training Data、Lex Fridman、Developing Dev、Dwarkesh Podcast、Latent Space、Practical AI、Open Source Security、Stack Overflow Blog、Turing Post、Y Combinator、Anthropic、OpenAI、Cursor、Cognition、Lovable、Amp、Stencil Labs、Can.ac、LMSYS、Hugging Face、UMD、Stanford、arXiv、Hacker News 与 GitHub，2024–2026）
> Raw: [AI 时代新锐人物 63 位样本一手立场、双轴口径、反证与归因纠正摘录](../../raw/software-fundamentals-reading/2026-12-20-new-era-builders-63-figures-and-stances.md); [AI 时代新锐人物全量书目与非书学习载体核验摘录](../../raw/software-fundamentals-reading/2026-12-20-new-era-books-and-nonbook-catalog.md)
> Updated: 2026-12-20

## Overview

前 AI 时代资深权威普遍呼吁回归传统软件工程基本功，但他们本身以这些方法论立身，单听这一代声音容易混入职业路径依赖。本文记录一轮不预设人名清单的开放采样，从商业 AI Coding 产品、开源 coding agent 与 harness、AI 工程与推理/评测、反方复盘与高校改革四条通道反向发现并核验 **63 位具名新时代人物**（含 OMP 作者 Can Bölük 与 `pstack` 作者 Lauren Tan），用「知识门槛 × 代码审查与留存」两条正交 MECE 轴定位每人立场，并核查无人审码翻车案例、vibe coding 生产复盘、`lennysbooks.com` 抓取误差与商业筛选激励。完整书目差集与非书载体见姊妹篇 [AI 时代新锐人物全量书单与非书学习载体清单](new-era-builders-reading-and-learning-catalog.md)。

## 双轴 MECE 分类标准

把人是否仍须懂底层知识与代码产出后是否由人逐行审 PR 混在一条线里会产生严重重叠（例如同时依赖形式化验证又取消人工逐条 PR 审查的构建者）。本专题改为两条彼此正交、各自采用单一标准的 MECE 分类轴，每位人物在两条轴上各占唯一一格：

- **轴 A｜知识门槛立场（单一标准：人是否仍须掌握计算机与工程基础）**
  - **A1 通用必学**：核心计算机、系统架构或工程约束仍是所有开发者的必备基础。
  - **A2 按问题域分层**：基础设施、高可靠与安全边界必须懂底层；普通应用或原型构建者可跳过传统编码课程。
  - **A3 学科重心转移**：不以传统软件工程手册为起点，把基本功主体放在概率统计、机器学习、信息检索、硬件性能或真实数据错误分析上。
  - **A4 未公开表态**：已查一手材料没有直接回答这一问题。
- **轴 B｜代码审查与留存立场（单一标准：代码产出后人工逐行审码处于什么位置）**
  - **B1 核心坚持人工审**：关键子系统或生产主干仍保留人工逐行阅读和审查。
  - **B2 按风险分层审查**：核心模块由 owner 人工审，外围或低风险改动交给模型自动审查或允许重新生成。
  - **B3 取消逐条 PR 人工审**：把人工关口挪到方案、架构或整批发布验收，代码层交由形式化验证、确定性模拟、本地自测闭环或自动门禁托底。
  - **B4 一次性丢弃**：限定在临时脚本、原型或一次性工具，跑完即弃，不进入长期维护。
  - **B5 未公开表态**：已查一手材料未说明人工审码政策。

## 63 位具名新时代人物全量定位表

### 1. 头部商业 AI Coding 产品与前沿实验室（19 位）

| # | 人物 | 新时代代表身份 | 轴 A | 轴 B | 一手立场要点与书籍情况 |
|---:|---|---|---|---|---|
| 1 | Michael Truell | Cursor / Anysphere 联合创始人 & CEO | A1 | B2 | 计算机科学实用技能未因 AI 改变，好工程取决于速度与成本微观权衡；代理写近 100% 代码，人保留分解与审查；Lenny 页无荐书栏 |
| 2 | Scott Wu | Cognition / Devin 联合创始人 & CEO | A4 | B5 | 2025-05-04 Lenny 页仅推荐人际、风投史与小说 |
| 3 | Walden Yan | Cognition 联合创始人 & CPO | A1 | B1 | 2026-05-28 披露内部零审查自动合并两周出现难以维护的重复代码后重启审查；未查到个人书单 |
| 4 | Varun Mohan | Windsurf / Codeium 联合创始人 & CEO | A2 | B5 | 2025-05-07 称好工程师须能穿透抽象直达 OS、网络协议层、数据库与 C++ 目标码，同时允许部分应用停留在较高抽象层；明推《创意工厂》 |
| 5 | Cat Wu | Anthropic Claude Code 产品负责人 | A2 | B2 | 产品工程更重商业感觉与产品品味，基础设施严控细节；核心层 code owner 人工审，外围交给 Claude 自动审；仅推非工程书 |
| 6 | Fiona Fung | Anthropic Claude Code / Cowork 工程与产品管理负责人 | A1 | B2 | 深度领域区域保留人工审，把规格与质量标准写进仓库；仅推荐作家与文学 |
| 7 | Thariq Shihipar | Anthropic Claude Code 核心成员 | A2 | B2 | 2026-07-21 反对《人月神话》「绝不重写」信条，主张具备好测试套件时赞成重写；审查 bot 覆盖每个 PR |
| 8 | Boris Cherny | Anthropic Claude Code 作者（旧基线已录） | A1 | B3 | 2026-02-19 访谈发布者引述其代码 100% 由 Claude Code 编写且自 11 月未手改；明推《Scala 函数式编程》及五部科幻 |
| 9 | Alexander Embiricos | OpenAI Codex 产品负责人 | A1 | B2 | 强类型语言、小模块与好测试帮代理更顺手；两次首推《文明》科幻系列 |
| 10 | Hanson Wang | OpenAI `codex-1` 研究员 | A1 | B2 | 好测试和好文档同时帮人与代理；明推 Richard Sutton 作品及文章 *The Bitter Lesson* |
| 11 | Tibo Sottiaux | OpenAI Codex 工程负责人 | A1 | B3 | 重系统好奇心与快速理解能力，提醒重构变快前提仍是代码质量、抽象与测试；正确性与安全检查趋向自动化；仅推《神经漫游者》 |
| 12 | Ryan Lopopolo | OpenAI *Harness Engineering* 署名作者 | A1 | B3 | 仓库即记录系统，人工审 PR 非必须、多数审查在代理间完成（工程机制见 [用控制论评估 Agent 系统](../harness-engineering/evaluating-agent-systems-with-cybernetics.md)）；未查到个人书单 |
| 13 | Sherwin Wu | OpenAI 工程负责人 | A1 | B5 | 2026-02-12 Lenny 原页明确推荐《计算机程序的构造和解释》《人月神话》及非虚构 |
| 14 | Quinn Slack | Sourcegraph CEO / Amp | A1 | B3 | 取消强制同事人工审批 PR，但允许自审，依赖端到端运行证据、CI、小改动、特性开关与回滚；未查到个人书单 |
| 15 | Thorsten Ball | Sourcegraph Amp 核心作者 | A2 | B3 | 2026-09-19 预测逐行审码、部分单测与手写代码工艺消退，同时称软件构建工艺更关键；2024 限定 write-only 代码于临时脚本；推手写代理教程 |
| 16 | Amjad Masad | Replit 创始人 & CEO | A2 | B5 | 2025-03-27 宣布不再建议普通应用构建者学写代码，2025-05-03 明确精确性、可证明性与 CS 例外；谈最深影响书籍点名《我是个怪圈》 |
| 17 | Guillermo Rauch | Vercel CEO / v0 | A2 | B4 | 重底层逻辑与数学，支持短生命周期应用，2026-08-09 明确把不读代码限定在原型、一次性软件或主动担责场景；未查到 2024–2026 新书单 |
| 18 | Eno Reyes | Factory CTO | A1 | B3 | 代理相当于一百名实习生，人力审不过来，必须用 linter、静态类型、测试与安全扫描接管质量信号；未查到个人书单 |
| 19 | Anton Osika | Lovable 创始人 & CEO | A2 | B2 | 主张花一整周做中学，2026-11-04 回顾早期给代理过高自由度不可靠而删码退回，补齐状态沙盒与快速校验闭环后再放权；未查到个人书单 |

补充计次（不计入 19 位商业工程主创）：OpenAI 侧 Nick Turley、Ian Silber、Peter Deng 三人各自独立在 Lenny 原页推荐《设计心理学》，Nick Turley 同时推荐《格鲁夫给经理人的第一课》。

### 2. 开源 Coding Agent / Harness 与一线构建者（21 位）

| # | 人物 | 新时代代表身份 | 轴 A | 轴 B | 一手立场要点与书籍情况 |
|---:|---|---|---|---|---|
| 20 | Can Bölük（`can1357`） | OMP / Stencil Labs 作者 | A1 | B5 | 2026-09-02 明言 harness 是系统软件并附完整 TLA+ 规约；2026-08-03 反对过分极简的最小 harness，写 Rust 仍须频繁引导（载体实验见 [Harness 的编辑格式与上下文载体](../harness-engineering/harness-formats-and-context-carriers.md)）；未查到个人书单 |
| 21 | Lauren Tan（`poteto`） | `pstack` 作者 | A1 | B2 | `pstack` 重核心类型、数据结构、非法状态不可构造与 eval 关卡，审码转向抽检、判决与改环境（详情见 [pstack 技能图谱与行为](../ai-coding-agents/pstack-skill-map-and-behaviors.md)）；2026-11-30 X 原帖明推《格鲁夫给经理人的第一课》 |
| 22 | Dax Raad | OpenCode / SST 联合创始人 | A1 | B1 | 指出代理隐藏写 hack 的愧疚感，领域驱动设计与老派企业模式正因代理类似初级工程师而回潮；当下少读书，明推《非对称风险》《黑天鹅》 |
| 23 | Saoud Rizwan | Cline 联合创始人 | A1 | B1 | 受 Claude 3.5 Sonnet 模型卡附录启发；早期架构、方向与品味仍依赖人；未查到个人书单 |
| 24 | Nik Pash | Cline 核心成员 | A1 | B1 | 主张让代理用文件结构、导入关系与工程师工具探索代码库；未查到个人书单 |
| 25 | Paul Gauthier | Aider 创始人 | A4 | B5 | 靠 tree-sitter lint 反馈与推理/编辑分离基准实验迭代；未查到个人书单 |
| 26 | Robert Brennan | OpenHands 联合创始人 & CEO | A1 | B1 | 要求保留甚至加强代码质量控制，由熟悉仓库的人审码防代码腐化；未查到个人书单 |
| 27 | Graham Neubig | OpenHands 联合创始人 | A3 | B5 | 警惕无必要多代理复杂度；公开 8 篇必读 Agent 论文；未查到个人书单 |
| 28 | Xingyao Wang | OpenHands 联合创始人 | A3 | B5 | 重开源研究可复现、亲手运行源码并核查错误；未查到个人书单 |
| 29 | John Yang | SWE-bench & SWE-agent 共同主创 | A3 | B2 | 单测不足以代表持续维护能力，提出长程维护基准 CodeClash，不主张移除人类；未查到个人书单 |
| 30 | Dexter Horthy | HumanLayer 创始人 | A1 | B1 | 2025 无人审读上线四个月翻车后回归人工审设计与关键提交；招聘重 CS、OS 与分布式基础（防 slop 详情见 [Software Factory 防 Slop](../software-factory/software-factory-slop-and-verification-limits.md)）；明推《重构》 |
| 31 | Mario Zechner | Pi 编码代理作者 | A1 | B1 | 呼吁减速、限制生成量、核心架构与 API 保留人工摩擦（同见防 Slop 文）；2026-04-29 明推《编码：隐匿在计算机软硬件背后的语言》 |
| 32 | Armin Ronacher | Pi 深度协作者（跨代际） | A1 | B1 | 警惕审码负担与吞错引入的额外状态复杂度；近期阅读提及 *Breakneck*，未推传统工程老书 |
| 33 | Brad Axen | Block / Goose 作者 | A1 | B2 | 学习阶段不可因代理跳过基本功；核心循环与安全代码由人审，同时探索低风险文件可随时重新生成；未查到个人书单 |
| 34 | Peter Steinberger | OpenClaw / Clawd 创始人 | A1 | B3 | 单月 6,600 余次提交，不读常规数据搬运代码，把精力放在架构讨论、方案推演与本地自测闭环；未查到个人书单 |
| 35 | Harjot Gill | CodeRabbit CEO | A1 | B3 | 单月 5,000+ PR（AI 月开销约 $250,000），取消单条 PR 人工审、改审计划与发布，用 TLA+/Lean 形式化建模与确定性并发模拟验错；明推《黑天鹅》 |
| 36 | Mitchell Hashimoto | Ghostty 作者（跨代际） | A1 | B2 | 2026-12-14 访谈明推计算机、网络与操作系统第一性原理并区分可放手与须深读代码；全文未具名任何书籍 |
| 37 | Matt Rubens | Roo Code 联合发起人 | A4 | B3 | 转向更自主云端代理与结果验证；未查到个人书单 |
| 38 | Taylor Mullen | Gemini CLI 作者 | A4 | B5 | 模仿工程师查文件、追引用与迭代，重开源透明；未查到个人书单 |
| 39 | Justin Halsall | Kilo Code 早期核心作者 | A4 | B5 | 关注上游复用、合并冲突与可持续开源；未查到个人书单 |
| 40 | Ty Dunn | Continue 联合创始人 | A4 | B5 | 重开发者控制权、模块化与可定制工作流；未查到个人书单 |

### 3. AI 工程、推理系统与评测代表（15 位）

| # | 人物 | 新时代代表身份 | 轴 A | 轴 B | 一手立场要点与书籍情况 |
|---:|---|---|---|---|---|
| 41 | Chip Huyen | *AI Engineering* 作者 | A3 | B5 | 工具过时快而基础更持久，系统思考优先，项目与结构学习结合；外部明推 3 本经典教材 + 1 章监控延伸 + 4 本跨界非虚构，自著 2 本 |
| 42 | Shawn "swyx" Wang | Latent Space / AI Engineer 发起人 | A3 | B5 | 明推《信息检索导论》；主推 50 单元混合阅读表与实践指南 |
| 43 | Andrej Karpathy | Software 3.0 与 Vibe Coding 提出者 | A3 | B4 | 明推《规模》与 Ted Chiang 科幻；三遍读书法 + 小型实现（`micrograd` / `autoresearch`）；临时组件如 Rust tokenizer 可一次性生成 |
| 44 | Sebastian Raschka | *Build a Large Language Model (From Scratch)* 作者 | A3 | B5 | 以从零实现检验理解；早年历史推荐 7 本 ML/统计书，2025–2026 维护分期论文列表，自著 3 本 |
| 45 | Hamel Husain | AI Evals 代表实践者 | A3 | B5 | 明推《机器学习》（Mitchell）与《人工智能：现代方法》；先看真实 traces 做错误分析，运营 US$4,500 付费课程并声明自修同样可行 |
| 46 | Shreya Shankar | AI Evals 代表实践者 | A3 | B5 | 仅推非工程书（*Pachinko*、《苹果在中国》）；承认后训练充分覆盖或持续 dogfood 团队可降低评测流程严谨度；合著新书 |
| 47 | Eugene Yan | *Applied LLMs* 合著者 | A3 | B5 | 维护 51 项基础论文清单与 2025 AI Reading Club；未查到 2025–2026 新技术书单 |
| 48 | Jason Liu | RAG 与结构化输出实践者 | A3 | B5 | 个人书页为哲学、文学与咨询商业书；先做传统检索 precision/recall 再扩展测量 |
| 49 | Philip Kiely | Baseten *Inference Engineering* 作者 | A3 | B5 | 外部明推 3 本 2024–2025 AI 新书，另附 6 本主题延伸书，自著免费推理教材 |
| 50 | Lianmin Zheng | SGLang / LMSYS 核心作者 | A3 | B5 | 主推约 5,000 行教学级源码 `Mini-SGLang` 降低学习门槛；未查到个人书单 |
| 51 | Ziyi Xu | Mini-SGLang 发布作者 | A3 | B5 | 将精简可读源码明确作为教学与实验入口；未查到个人书单 |
| 52 | Woosuk Kwon | vLLM 核心作者 | A1 | B5 | 借操作系统分页思想解 KV-cache 内存问题；未查到公开具名书单 |
| 53 | Clémentine Fourrier | Hugging Face 评测指南核心作者 | A3 | B5 | 主推功能正确性测试与真实助手任务，警示静态榜单饱和；未查到个人书单 |
| 54 | Amir Haghighat | Baseten 推理工程联合代表 | A3 | B5 | 指出生产推理扩容是基础设施问题而非单纯框架选择；未查到个人书单 |
| 55 | Yineng Zhang | SGLang / 生产推理核心代表 | A3 | B5 | 同场访谈强调生产三层基础设施；未查到个人书单 |

团队级补充：Hugging Face *Smol Training Playbook* 与 *Ultra-Scale Playbook* 联合训练团队及 Modal GPU Glossary 团队。

### 4. 反方样本、生产踩坑复盘与高校教育校准（8 位）

| # | 人物 | 角色与立场摘要 | 轴 A | 轴 B | 一手证据要点 |
|---:|---|---|---|---|---|
| 56 | Matthew Diakonov | Fazm 作者（具自家产品利益） | A2 | B5 | 2026-03-17 直言 "AI moves too fast for books." 反对先囤迅速过时的 AI 架构书，主张先做最小代理 |
| 57 | Duyet | 独立工程博主（2026-09-26） | A4 | B3 | 称 "reading code makes no sense anymore." 但文中仍手动发现语言切换设计问题并指挥重构 |
| 58 | Denis Perov | 独立开发者（2026-06-13） | A2 | B4 | 一次性 OAuth 脚本用完即删，明确限定于临时小任务 |
| 59 | Julia Díez | Black Ice 独立产品作者（2026-04-22） | A1 | B1 | 上线前审计一周以上查出数据库 INSERT 权限与租户隔离漏洞，称 vibe coding 更需人工审计 |
| 60 | Woliveiras | 资深接手工程师（2026-05-08） | A1 | B1 | 接手已上线医疗平台清理 RLS 循环依赖、跨租户鉴权漏调用与缺失迁移："I diagnosed, AI executed." |
| 61 | Ashwat | YTMetrix 创始人（2026-03-15） | A1 | B5 | 五个月五万行、127 次迁移、零付费用户，复盘称过度生成放大错误方向并大删架构 |
| 62 | Bill Pugh | UMD Fall 2026 CMSC389A 客座讲稿作者（2026-09-29） | A1 | B1 | 削减语法背诵，把数据结构、系统与软件工程课前置到审计生成代码、不变量、内存压力与意图债 |
| 63 | Christoph Treude | `arXiv:2611.04383` 作者（2026-11-03） | A1 | B2 | 实现代码或许可替换，但需求、测试、架构约束、运行记录与失败后的隐性防护必须延续 |

## 核心张力与双向实证校准

- **无人审码在真实团队中的反向校准**：Cognition（Walden Yan）的自动合并实验两周即因重复实现失控而重启审查；HumanLayer（Dexter Horthy）无人审读上线四个月后线上故障且模型定位不了主键错传，最终花三周重读并放弃旧系统；Lovable（Anton Osika）早期放开代理自由度反而不可靠，删掉几乎全部代理代码退回受控工具链，直到补齐状态沙盒与快速验证闭环才重新放权。
- **反书与一次性代码的适用边界**：明确反对先读 AI 书的声音（如 Matthew Diakonov、HN 2026-05-25 含 312 分 351 条评论的讨论帖）主要指向更新过快的框架手册或纸质参考书；一次性代码（Thorsten Ball 2024-12-18、Karpathy 2025-12-19、Denis Perov 2026-06-13、Guillermo Rauch 2026-08-09）则普遍限定于自包含脚本、原型或可丢弃组件。在跨越演示期进入多租户生产后，Julia Díez、Woliveiras 与 Ashwat 的复盘共同验证安全边界、数据建模与诊断能力仍须有人托底。
- **高校与 2026 学术论文校准**：UMD Fall 2026 客座讲稿（主讲教授为 Anwar Mamat，Bill Pugh 为 2026-09-29 客座嘉宾）概括为 "Fundamentals change over decades. Effective use of AI tools changes in months."；Stanford *AI Coding Benchmarks Need Proofs, Not Just Tests* 提倡在测试之外增加形式规约与机器证明（同时指出主实验 confirmed-false-positive 为零，证明不替代测试且只相对于所写规约成立）；Alfonso Fuggetta（`arXiv:2610.10226`）与 Christoph Treude（`arXiv:2611.04383`）从模型概率特性与维护延续性两端说明软件工程判断与持久资产不可省。

## 数据源纠正、商业利益核查与反方查询记录

### 1. `lennysbooks.com` 第三方聚合站 5 类误差

`lennysbooks.com` 是第三方非官方抓站，自动抓取播客 Lenny's Podcast 每期文字页末尾推荐书目（直读公开 API 得 375 条节目记录、749 条书目记录）。逐篇追查 36 个 Lenny 原始节目页（35 个为 2025–2026，1 个为 Replit 2024-11-21）后，纠正 5 类误差，所有书目归因全部回退至原始节目页与逐字稿：

1. **漏记推荐**：Windsurf 原页明列创业书但聚合站挂零；OpenAI Sherwin Wu 原页推荐《计算机程序的构造和解释》但聚合站未关联。
2. **把非书当书**：Ian Silber 的音乐剧与电影、Tibo Sottiaux 的 *Her* 与 *Star Trek*、Simon Willison 的 *Oxide and Friends* 播客被误录为书目。
3. **错分类**：Alexander Embiricos 推荐的 *The Culture* 科幻系列被标成企业文化书。
4. **主持人发言误归嘉宾**：Windsurf 节目创业书、Fiona Fung 节目《格鲁夫给经理人的第一课》类比均出自主持人；Cognition 访谈“退化到最差工程师水平”出自外部嘉宾 Cole Murray。
5. **二手同源去重**：Taeho Kim 关于 Dax Raad 的页面标明使用 `gemini-2.5-flash` 整理自同一期 Pragmatic Engineer 视频，计作同源不重复计票。

### 2. 商业利益与筛选机制审计

- **课程与自著协同**：Hamel Husain & Shreya Shankar 的 Maven 课程实读页面标价 US$4,500（本人同时公开承认自修同样可行）；Sebastian Raschka 书页与 Chip Huyen 仓库均含自著推广链；Baseten 免费推理教材兼具品牌内容营销属性。
- **佣金与避竞争筛选实例**：Nir Diamant 的开源仓 `agents-towards-production` 已合并 PR #55 明确记录为 5 本推荐书配置 Amazon 联盟佣金链接，且选书刻意避开与自己 RAG 书直接竞争的主题。该条记录仅针对该仓库本身，说明开源推荐清单存在商业筛选因素。

### 3. 反方查询摘要与访问边界

本轮跨 Exa、Parallel、Firecrawl 与直连 HTTP 执行了多组显式反方查询（完整 query 与工具返回条数见 raw 摘录）：

- 针对商业主创宣称逐行审码/手写代码淘汰：核实 Thorsten Ball 2026-09-19 激进预测文与 2024 临时脚本边界、Amjad Masad 2025-03-27 声明及领域例外。
- 针对商业主创与开源代理作者是否宣称经典软件工程书整体过时：定向检索未查到目标人物的一手整体弃书声明，反书帖子多出自第三方作者；对开源代理作者反 Clean Code / DDD / TDD 的检索反而核实 Dax Raad 认为 DDD 与老派模式回潮。
- 针对开发者反编程书与 AI 书过时论：核实 Fazm 作者“AI 变化太快不适合先囤书”立场及 HN 312 分讨论帖（主要反纸质过时手册）；未查到已具名 2025–2026 YC AI 创始人号召废弃基本功书（匿名 YC X25 创始人反而强调手写测试用例）。
- **工具与访问限制**：Tavily 返回 432 配额超限，OpenAI 搜索返回 504 超时，改由 Exa、Parallel、Firecrawl 与直连 HTTP 完成核验；Replit Frontier 两篇工程文、O'Reilly *Evals for AI Engineers* 书页与 Lenny 付费全文返回 403 或受限，Karpathy 两篇 Bear Blog 页面返回 404（已用其 X 长文与 Dwarkesh 访谈替代），所有效率提升与 PR 数量数字均保留为厂商或个人自述，未做独立复现。

## See Also

- [AI 时代新锐人物全量书单与非书学习载体清单](new-era-builders-reading-and-learning-catalog.md) — 配套全量书籍差集（全称中英文）与四类 18 项非书学习载体
- [AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md) — 旧时代资深权威基线 95 本全量书单
- [基本功重排的实证依据、核心矛盾与边界](evidence-contradictions-and-limits.md) — 旧基线 8 篇实证论文、Ousterhout vs. Uncle Bob 辩论与方法论教训
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](../software-factory/software-factory-slop-and-verification-limits.md) — Dexter Horthy、Mario Zechner、Armin Ronacher 与 Steve Yegge 的工程防线详情
- [pstack 技能图谱与行为](../ai-coding-agents/pstack-skill-map-and-behaviors.md) — Lauren Tan（`poteto`）`pstack` 原则与验证关卡细节
- [Harness 的编辑格式与上下文载体](../harness-engineering/harness-formats-and-context-carriers.md) — Can Bölük（`can1357`）Hashline 与 Snapcompact 对照实验详情
- [用控制论评估 Agent 系统](../harness-engineering/evaluating-agent-systems-with-cybernetics.md) — OpenAI Ryan Lopopolo *Harness Engineering* 与控制论分析
