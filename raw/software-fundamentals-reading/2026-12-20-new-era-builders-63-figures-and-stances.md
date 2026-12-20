# AI 时代新锐人物 63 位样本一手立场、双轴口径、反证与归因纠正摘录

> Source: 无预设人名宽发现与五轨道一手取证汇总（The Pragmatic Engineer、Lenny's Podcast 36 个原始节目页及 `lennysbooks.com` 公开 API、Sequoia Training Data、Lex Fridman、Developing Dev、Dwarkesh Podcast、Latent Space、Changelog、Practical AI、Open Source Security、Stack Overflow Blog、Turing Post、Y Combinator、Anthropic、OpenAI、Cursor、Cognition、Lovable、Amp、Stencil Labs、Can.ac、LMSYS、Hugging Face、UMD、Stanford、arXiv、Hacker News 与 GitHub）
> Collected: 2026-12-20
> Published: 2024–2026（跨多篇原始公开来源）

## 一、双轴 MECE 分类标准

因单一三维列表存在不互斥与不穷尽问题，采样立场按两条正交单一标准轴记录：

- **轴 A｜知识门槛立场（人是否仍须掌握计算机与工程基础）**：
  - `A1` 通用必学：核心计算机、系统架构或工程约束仍是所有开发者的必备基础。
  - `A2` 按问题域分层：基础设施、高可靠与安全边界必须懂底层；普通应用或原型构建者可跳过传统编码课程。
  - `A3` 学科重心转移：不以传统软件工程手册为起点，把基本功主体放在概率统计、机器学习、信息检索、硬件性能或真实数据错误分析上。
  - `A4` 未公开表态：已查一手材料没有直接回答这一问题。
- **轴 B｜代码审查与留存立场（代码产出后人工逐行审码处于什么位置）**：
  - `B1` 核心坚持人工审：关键子系统或生产主干仍保留人工逐行阅读和审查。
  - `B2` 按风险分层审查：核心模块由 owner 人工审，外围或低风险改动交给模型自动审查或允许重新生成。
  - `B3` 取消逐条 PR 人工审：把人工关口挪到方案、架构或整批发布验收，代码层交由形式化验证、确定性模拟、本地自测闭环或自动门禁托底。
  - `B4` 一次性丢弃：限定在临时脚本、原型或一次性工具，跑完即弃，不进入长期维护。
  - `B5` 未公开表态：已查一手材料未说明人工审码政策。

## 二、63 位具名新时代人物全量一手核验记录

### 组 1：头部商业 AI Coding 产品与前沿实验室（19 位）

1. **Michael Truell**（Cursor / Anysphere 联合创始人 & CEO；A1 × B2）：
   - 2024-10-06 Lex Fridman #447（02:18:19）："a lot of the best engineering … involves tons of tiny micro decisions … and … really hard trade-offs between speed and cost"；（02:21:49）："people's taste and creative ideas will be magnified"；https://lexfridman.com/cursor-team-transcript/
   - 2025-09-03 YC 访谈："There's also lots of practical skills that comes from studying computer science right now." "I don't think that's changed with AI." https://www.ycombinator.com/library/Ms-michael-truell-building-cursor-at-23-taking-on-github-copilot-advice-to-engineering-students
   - Cursor 官方文章 *Third Era*："Agents write almost 100% of their code." 同时保留问题分解、产物审查与反馈；https://cursor.com/blog/third-era ；另 2026-04-30 工程文 https://cursor.com/blog/continually-improving-agent-harness 记录移除早期静态脚手架。
   - 2025-05-01 Lenny 公开节目页无荐书栏；https://www.lennysnewsletter.com/p/the-rise-of-cursor-michael-truell
2. **Scott Wu**（Cognition / Devin 联合创始人 & CEO；A4 × B5）：
   - 2025-05-04 Lenny 节目页推荐人际、风投史与小说（*How to Win Friends & Influence People*、*The Power Law*、*The Great Gatsby*），无工程教材；https://www.lennysnewsletter.com/p/inside-devin-scott-wu
3. **Walden Yan**（Cognition 联合创始人 & CPO；A1 × B1）：
   - 2026-05-28 Latent Space（43:55）披露内部试过 "auto merge, no code review at all"，约两周后出现难以维护的重复实现并决定 "Let's actually try to do code review at the same time." 同场外部嘉宾 Cole Murray 提出更尖锐的“代码库退化到最差工程师水平”，不归到 Walden 名下；https://latent.space/p/cognition/
4. **Varun Mohan**（Windsurf / Codeium 联合创始人 & CEO；A2 × B5）：
   - 2025-05-07 The Pragmatic Engineer（01:17:29–01:18:45）：优秀开发者能 "peel back layers of abstraction to get to ground truth"，谈及操作系统、网络协议层、数据库与 C++ 目标码后明言 "If the developer didn't understand the sort of fundamentals, they would be much worse at our company"，同时允许部分应用停留在较高抽象层；01:26:28 明推 *The Idea Factory*；https://newsletter.pragmaticengineer.com/p/building-windsurf-with-varun-mohan
5. **Cat Wu**（Anthropic Claude Code 产品负责人；A2 × B2）：
   - 2026-07-21 Simon Willison 访谈指出产品研发工程师需提升商业感觉与产品品味，基础设施层仍严控底层细节；"For the most critical changes … there is always a code owner and they do manually review all the changes." 外围改动越来越多交给 Claude 自动审查；https://simonwillison.net/2026/Jul/21/cat-and-thariq/
   - 2026-04-23 Lenny 原页推荐 *How Asia Works*、*The Technology Trap*、*The Paper Menagerie and Other Stories*；https://www.lennysnewsletter.com/p/how-anthropics-product-team-moves
6. **Fiona Fung**（Anthropic Claude Code / Cowork 工程与产品管理负责人；A1 × B2）：
   - 2026-06-21 Lenny（15:02–15:47）指出需要深度领域知识的重要区域仍需 "make sure we have the proper … humans still reviewing"，并要求把规格与质量标准写进仓库保持一致；01:27:18–01:29:34 推荐作家 Margaret Atwood、Haruki Murakami 及《小王子》，电影环节提《风之谷》；https://www.lennysnewsletter.com/p/building-the-most-ai-pilled-engineering
7. **Thariq Shihipar**（Anthropic Claude Code 核心成员；A2 × B2）：
   - 2026-07-21 Simon Willison 访谈："All the Mythical Man-Month stuff — never rewrite — I'm pro-rewriting now. If you have a good test suite — and I think the rewrite actually forces you to make sure you have a good test suite"，并举 Anthropic 内部用 Rust 重写 Bun 上线为例；审查 bot 覆盖每个 PR；https://simonwillison.net/2026/Jul/21/cat-and-thariq/
8. **Boris Cherny**（Anthropic Claude Code 作者，旧基线已录；A1 × B3）：
   - 2026-02-19 Lenny 节目发布者直接引用其原话："100% of my code is written by Claude Code. I have not edited a single line by hand since November." 原页推荐《Scala 函数式编程》、自著 *Programming TypeScript* 及五部科幻；https://www.lennysnewsletter.com/p/head-of-claude-code-what-happens ；https://www.linkedin.com/posts/lennyrachitsky_head-of-claude-code-boris-cherny-a-100-activity-7430668952420302850-gXL2
9. **Alexander Embiricos**（OpenAI Codex 产品负责人；A1 × B2）：
   - 原期 2025-06-10 Sequoia Training Data："using typed languages is really helpful"，强调小模块与好测试；推荐 *The Culture* 科幻系列；https://sequoiacap.com/podcast/training-data-openai-codex ；2025-12-14 Lenny 同推 *The Culture* 系列、*A Fire Upon the Deep* 与 *Radical Candor*；https://www.lennysnewsletter.com/p/why-humans-are-ais-biggest-bottleneck
10. **Hanson Wang**（OpenAI `codex-1` 研究员；A1 × B2）：
    - 原期 2025-06-10 Sequoia Training Data 指出好测试和好文档同时帮助人与代理；推荐读物环节答 "anything by Richard Sutton"，点名 *The Bitter Lesson*（笑称团队每天重读）；https://sequoiacap.com/podcast/training-data-openai-codex
11. **Tibo Sottiaux（Thibault Sottiaux）**（OpenAI Codex 工程负责人；A1 × B3）：
    - 2026-09-09 The Pragmatic Engineer（01:09:41–01:10:09）建议培养 "a deep, deep curiosity for how things work" 与快速理解系统的能力；同时提醒依赖升级与重架构变快的前提仍是代码质量、良好抽象与完善测试套件；认为正确性与安全检查会由 AI 自动化，意图讨论应前置到写代码前；https://newsletter.pragmaticengineer.com/p/building-codex-with-tibo-sottiaux
    - 2026-10-04 Lenny 原页唯一推荐书为《神经漫游者》；https://www.lennysnewsletter.com/p/openais-head-of-chatgpt-were-entering
12. **Ryan Lopopolo**（OpenAI *Harness Engineering* 署名作者；A1 × B3）：
    - 2026-02-11 官方文章写明 "Humans may review pull requests, but aren't required to." 将架构、团队品味与清理规则转为代理可读反馈，大部分审查在代理间完成；https://openai.com/index/harness-engineering/
13. **Sherwin Wu**（OpenAI 工程负责人；A1 × B5）：
    - 2026-02-12 Lenny 原页明确推荐《计算机程序的构造和解释》《人月神话》及非虚构书籍；https://www.lennysnewsletter.com/p/engineers-are-becoming-sorcerers
14. **Quinn Slack**（Sourcegraph CEO / Amp；A1 × B3）：
    - 2026-10-20 官方播客（Season 2 Episode 6）："there is no mandatory pull request, code review by another human." 同时说明 "you can look at the code yourself. You can review the agent's code"，并依赖 CI、小改动、特性开关、生产日志与回滚；https://ampcode.com/podcast/season-02/episode-06
15. **Thorsten Ball**（Sourcegraph Amp 核心作者；A2 × B3）：
    - 2026-09-19 本人博客："Code review will die. I mean: it's already dead." "Unit tests might die too." "The craft of writing code will disappear." "There's no proof that 'good code' will matter in the future." 同文紧接："The craft of building software will be more important than ever." https://thorstenball.com/blog/2026/09/19/what-i-believe-about-the-future-of-software-development/
    - 2024-12-18 博客限定 "The code of these tiny programs and scripts is write-only." 适用条件为 "self-contained … a single, temporary job"；https://registerspill.thorstenball.com/p/surely-not-all-codes-worth-it
    - 2026-10-20 要求代理给出 "irrefutable proof that this works end-to-end"；2025-04-15 推亲手实现代理教程 https://ampcode.com/notes/how-to-build-an-agent
16. **Amjad Masad**（Replit 创始人 & CEO；A2 × B5）：
    - 2024-11-21 Lenny（47:38、49:56）说教 AI-native coding 可 "skip so much of computer science and the basic tools"，仍保留读代码与调试；https://www.lennysnewsletter.com/p/behind-the-product-replit-amjad-masad
    - 2025-03-27 本人 X 帖更新立场："I no longer think you should learn to code." 同页补充 "obvious domain exceptions"；https://x.com/amasad/status/1905103640089825788
    - 2025-05-03 Turing Post 明确边界：需要精确性与可证明性的工程及走计算机科学路线的人仍需写代码；谈最深影响书籍点名《我是个怪圈》并提及《哥德尔、埃舍尔、巴赫》；https://www.turingpost.com/p/amjad
17. **Guillermo Rauch**（Vercel CEO / v0；A2 × B4）：
    - 2025-04-13 Lenny（24:42、30:14）重 "the fundamental logic behind things"、数学与理解 AI 生成代码在高层做什么，认为抽象学编码不适合所有人；https://www.lennysnewsletter.com/p/everyones-an-engineer-now-guillermo-rauch
    - Sequoia 访谈称 "I think I've always fought the idea that an app is a permanent thing."（https://sequoiacap.com/podcast/training-data-guillermo-rauch ），但在 2026-08-09 本人 LinkedIn 帖划定边界：完全不读代码（既不直接读也不通过代理询问）只对应原型、一次性软件、基础问题或主动承担债务与风险，模型尚未达到完全自治；https://www.linkedin.com/posts/rauchg_if-youre-not-reading-the-code-whether-explicitly-activity-7492281174875193344-diDL
18. **Eno Reyes**（Factory CTO；A1 × B3）：
    - 2026-02-04 Stack Overflow 问答："Any developer or organization can take advantage of linters and static type checkers." 与 "You can't code review a hundred engineers, right? You need something else." 主张用测试、linter、静态类型与安全扫描把质量信号自动化；https://stackoverflow.blog/2026/02/04/code-smells-for-ai-agents-q-and-a-with-eno-reyes-of-factory/
19. **Anton Osika**（Lovable 创始人 & CEO；A2 × B2）：
    - 2025-03-09 Lenny（01:05:33–01:06:31）建议花一整周用 AI 完成真实产出，进入会用 AI 工具的前 1%；https://www.lennysnewsletter.com/p/building-lovable-anton-osika
    - 2026-11-04 官方回顾坦承早期给代理过多自由反而不可靠，团队删掉几乎全部代理代码退回更可控工具链，直到补齐保留状态的沙盒与快速编辑—校验—纠错闭环才再次扩大自治；https://lovable.dev/blog/how-we-built-lovable-and-why-we-keep-rebuilding-it

补充计次（不计入 19 位商业工程主创）：OpenAI 侧 **Nick Turley**（2025-08-09）、**Ian Silber**（2026-08-16）、**Peter Deng**（2025-06-22）三人各自独立在 Lenny 原页推荐《设计心理学》，Nick Turley 同时推荐《格鲁夫给经理人的第一课》。

### 组 2：开源 Coding Agent / Harness 与一线构建者（21 位）

20. **Can Bölük（`can1357`）**（OMP / Stencil Labs 作者；A1 × B5）：
    - 2026-09-02 *The Harness Playbook* 明言 "An agent harness is systems software—not a while loop around a fetch." 并附带 *Elastic Speculative Slots* 完整 TLA+ 形式化规约与安全性定理；提到写 Rust 时模型倾向抄近路分配拷贝而不处理复杂借用，仍需频繁引导；https://stencil.so/blog/harness-playbook
    - 2026-08-03 *The Minutiae of Tool-calling* 明确指出 "why the minimal harness is not what you want"，与极简派形成直接对照；https://blog.can.ac/2026/08/03/the-minutiae-of-tool-calling/ ；另见 2026-02-12 *The Harness Problem* http://blog.can.ac/2026/02/12/the-harness-problem
    - 在 `can.ac`、`blog.can.ac` 与 *The Harness Playbook* 未查到个人推荐书单。
21. **Lauren Tan（`poteto`）**（`pstack` 作者；A1 × B2）：
    - 本地仓库已录 `pstack` 原则强调先弄对核心类型与数据结构、最小改动、非法状态不可构造、把机械检查固化成 CLI/lint/类型与结构关卡且原则通过 eval 收录；审码由逐 PR 肉眼全审转向抽检、判决与改环境（见本仓 `wiki/ai-coding-agents/pstack-skill-map-and-behaviors.md`）。
    - 2026-11-30 本人 X 原帖明确推荐《格鲁夫给经理人的第一课》："you can learn a lot about managing agents by reading High Output Management"；https://x.com/poteto/status/2127525487660683349
22. **Dax Raad**（OpenCode / SST 联合创始人；A1 × B1）：
    - 2026-05-27 The Pragmatic Engineer（49:04–52:57、73:03–74:54）指出代理隐藏了写 hack 的愧疚感并堆积技术债，DDD 与过去嫌手打啰嗦的老派企业模式正因代理类似大量初级开发者而回潮；77:25 坦言当下不常读书，78:04 随后明确推荐 Taleb 的《非对称风险》与《黑天鹅》；https://newsletter.pragmaticengineer.com/p/opencode
23. **Saoud Rizwan**（Cline 联合创始人；A1 × B1）：
    - 2025-07-31 Latent Space（05:37、35:21、46:33）说明读 Anthropic Claude 3.5 Sonnet 模型卡附录触发产品构想，强调早期架构、方向与品味仍依赖人；未查到个人书单；https://latent.space/p/cline/
24. **Nik Pash**（Cline 核心成员；A1 × B1）：
    - 同上访谈（36:49、40:07）及 2025-05-23 文章主张让代理通过仓库结构、导入关系与工程师工具探索代码，而非把 RAG 当万能解；未查到个人书单；https://pashpashpash.substack.com/p/why-i-no-longer-recommend-rag-for
25. **Paul Gauthier**（Aider 创始人；A4 × B5）：
    - UC Santa Barbara 机构页锚定身份 https://iee.ucsb.edu/people/directors-council/paul-gauthier ；2024-05-22 与 2024-09-26 博客记录 tree-sitter lint 反馈与推理/编辑分离基准实验；未查到个人书单或公开长访谈；https://paulg.info/2024/05/22/linting/ ；https://paulg.info/2024/09/26/architect/
26. **Robert Brennan**（OpenHands / All Hands AI 联合创始人 & CEO；A1 × B1）：
    - 2025-04-17 Practical AI #310（11:30–12:25）要求保留甚至加强原有代码质量控制，由熟悉仓库的人审码防重复函数与代码腐化；未查到个人书单；https://practicalai.show/310/transcript
27. **Graham Neubig**（OpenHands 联合创始人，CMU；A3 × B5）：
    - 2024-09-26 主张慎重评估多代理复杂度与维护成本 https://www.openhands.dev/blog/dont-sleep-on-single-agent-systems ；2024-12-25 Latent Space 分享 8 篇必读 Agent 论文 https://latent.space/p/2024-agents/ ；未查到个人书单。
28. **Xingyao Wang**（OpenHands 联合创始人；A3 × B5）：
    - 2024-10-17 强调开源研究可复现、亲手运行源码并核查错误；未查到个人书单；https://www.openhands.dev/blog/openhands-from-readme-to-open-source-movement
29. **John Yang**（SWE-bench & SWE-agent 共同主创，Stanford；A3 × B2）：
    - 2025-12-31 Latent Space（03:24–04:24、13:39–14:28）指出单测作为唯一验证手段不足以衡量持续维护能力，转向考察多轮历史决策影响的 CodeClash，不主张移除人类；未查到个人书单；https://latent.space/p/state-of-code-evals-after-swe-bench/
30. **Dexter Horthy**（HumanLayer 创始人；A1 × B1）：
    - 2026-07-15 The Pragmatic Engineer（57:42–60:07、88:19–88:47、90:28）：披露 2025 年 7 月无人审读上线四个月后线上故障、模型找不到主键错传、团队花三周重读并弃用旧系统；招聘看重 CS、OS 与分布式系统基础；明确推荐《重构》；https://newsletter.pragmaticengineer.com/p/context-engineering-with-dex-horthy
31. **Mario Zechner**（Pi 编码代理作者；A1 × B1）：
    - 2026-03-25 主张减速、限制生成量、在核心架构与 API 上保留人的思考摩擦 https://mariozechner.at/posts/2026-03-25-thoughts-on-slowing-the-fuck-down/ ；2026-04-29 访谈（91:05）明确推荐《编码：隐匿在计算机软硬件背后的语言》；https://newsletter.pragmaticengineer.com/p/building-pi-and-what-makes-self-modifying
32. **Armin Ronacher**（Pi 深度协作者，Flask 作者，跨代际构建者；A1 × B1）：
    - 同场 2026-04-29 访谈（16:29–19:19、91:20）反思审查负担与吞错引入的额外状态复杂度，近期阅读提及 *Breakneck*，未推工程老书。
33. **Brad Axen**（Block / Goose 作者；A1 × B2）：
    - 2026-02-23 Open Source Security（12:57–17:11、25:29–27:43）类比物理学习与 Mathematica，认为学习阶段仍须掌握基本功以便检验结果；核心循环与安全代码由人审，同时探索将低风险文件标为可随时重新生成与自动审查；未查到个人书单；https://opensourcesecurity.io/2026/2026-02-goose-aaif-brad-axen/
34. **Peter Steinberger**（OpenClaw / Clawd 创始人；A1 × B3）：
    - 2026-01-28 The Pragmatic Engineer 单月提交 6,600 余次，主张“I ship code I don't read”、以架构讨论取代常规代码审阅，同时重度依赖方案反复推演与本地编译/lint/测试闭环；2025-06-25 博客主张用代理辅助理解新代码库；未查到个人书单；https://newsletter.pragmaticengineer.com/p/the-creator-of-clawd-i-ship-code ；https://steipete.me/posts/2025/understanding-codebases-with-ai-gemini-workflow
35. **Harjot Gill**（CodeRabbit CEO；A1 × B3）：
    - 2026-11 The Pragmatic Engineer 单月用代理发 5,000+ PR（AI 月开销约 $250,000），主张逐条 PR 人工审查终结、改审计划与版本发布，靠 **TLA+、Lean 形式化模型**（抓出人工审码漏掉的竞态条件）与**本地确定性并发模拟**自检；招聘看重主动性、经验广度与系统思维；本人明确推荐《黑天鹅》；https://newsletter.pragmaticengineer.com/p/software-factories-and-code-reviews
36. **Mitchell Hashimoto**（Ghostty 作者，跨代际一线；A1 × B2）：
    - 2026-12-14 Developing Dev 完整公开转录（12:14、16:24–17:39、1:09:35–1:10:02）：明确倡议理解计算机、网络与操作系统的第一性原理，同时把 AI 代理用熟，区分可放手与须深读的代码；全文未点名任何具体书名；https://www.developing.dev/p/e079-mitchell-hashimoto
37. **Matt Rubens**（Roo Code 联合发起人；A4 × B3）：
    - 公开声明转向更自主的云端代理与结果验证；未查到个人书单；https://x.com/mattrubens/status/2046636598859559114
38. **Taylor Mullen**（Gemini CLI 作者；A4 × B5）：
    - 2025-09 第一方访谈回顾转述其模仿工程师查文件、追引用、迭代的原则与开源透明；未查到个人书单；https://cloud.google.com/blog/topics/developers-practitioners/agent-factory-recap-deep-dive-into-gemini-cli-with-taylor-mullen
39. **Justin Halsall**（Kilo Code 早期核心作者；A4 × B5）：
    - 2025-06-05 复盘复用上游、解决合并冲突与可持续开源；未查到个人书单；https://blog.kilo.ai/p/3-months-of-kilo-code-from-zero-to
40. **Ty Dunn**（Continue 联合创始人；A4 × B5）：
    - 2025-02-04 节目简介重开发者控制权、模块化与可定制工作流；未查到个人书单；https://hugobowne.substack.com/p/episode-44-the-future-of-ai-coding-ddd

### 组 3：AI 工程、推理系统与评测代表（15 位）

41. **Chip Huyen**（*AI Engineering* 作者；A3 × B5）：主张系统思考比具体工具教程更持久，“编程不等于软件工程”，项目与结构学习结合；README 写明 "Tools become outdated quickly, but fundamentals should last longer." 外部推荐 N2、N3、N5、N7（监控章）及 4 本跨界非虚构，自著 2 本；https://github.com/chiphuyen/aie-book/blob/main/resources.md ；https://newsletter.pragmaticengineer.com/p/ai-engineering-with-chip-huyen ；https://www.superdatascience.com/podcast/sds-999-whats-left-to-build-when-software-is-free-with-chip-huyen
42. **Shawn "swyx" Wang**（Latent Space / AI Engineer 发起人；A3 × B5）：明推《信息检索导论》，主推 50 单元混合阅读表与实践指南；https://latent.space/p/2025-papers/ ；https://latent.space/p/2026/
43. **Andrej Karpathy**（Software 3.0 与 Vibe Coding 提出者；A3 × B4）：2025-10-17 Dwarkesh 访谈（2:14:58、2:23:20）明推《规模》，主张按需深挖与领域广度交替、通过向他人解释暴露理解缺口，以 `micrograd` 示范小型实现；2025-11-17 X 帖说明三遍读书法（手动读→LLM 解释→问答）；2025-12-19 X 长文记录在 `nanochat` 中直接 vibe code Rust BPE tokenizer，"code is suddenly free, ephemeral, malleable, discardable after single use." 另有 2025 帖倡议把教材习题改造成可交互训练环境；https://www.dwarkesh.com/p/andrej-karpathy ；https://x.com/karpathy/article/2002118205729562949 ；https://x.com/karpathy/status/1960805995313291488
44. **Sebastian Raschka**（*Build a Large Language Model (From Scratch)* 作者；A3 × B5）：主张从零实现检验理解；早年 FAQ 与 2020–2021 书评推 E1–E6 与花书，2025–2026 维护分期论文参考列表，自著 3 本；https://sebastianraschka.com/books/ ；https://magazine.sebastianraschka.com/p/llm-research-papers-2026-part1
45. **Hamel Husain**（AI Evals 代表实践者；A3 × B5）：2025-09-25 Lenny 明推《机器学习》（Mitchell）与《人工智能：现代方法》；主张先看真实 traces 做错误分析，运营 Maven US$4,500 付费课程并合著新书，2025-10-05 公开声明 "You can learn this on your own, or you can take a guided path with us. Both are valid." https://hamel.dev/blog/posts/field-guide/ ；https://www.linkedin.com/posts/hamelhusain_a-question-i-get-asked-a-lot-is-hamel-activity-7380670617517420545-JkVT
46. **Shreya Shankar**（AI Evals 代表实践者；A3 × B5）：2025-09-25 Lenny 推荐 *Pachinko* 与正在读的《苹果在中国》；2025-09-05 原文承认后训练充分覆盖或具备持续 dogfood 的团队可降低评测流程严谨度；https://www.sh-reya.com/blog/in-defense-ai-evals/
47. **Eugene Yan**（*Applied LLMs* 合著者；A3 × B5）：维护 51 项基础论文清单与 2025 AI Reading Club；未查到 2025–2026 新技术书单；https://eugeneyan.com/writing/llm-reading-list.md ；https://eugeneyan.com/writing/aireadingclub.md
48. **Jason Liu**（RAG 与结构化输出实践者；A3 × B5）：个人书页为哲学、文学与咨询商业书（To Read 不计读后推荐）；主张先做传统检索 precision/recall 再扩展测量；https://jxnl.co/books/ ；https://jxnl.co/writing/2025/05/19/there-are-only-6-rag-evals/
49. **Philip Kiely**（Baseten *Inference Engineering* 作者；A3 × B5）：2026-02 附录明确外部推荐 3 本 AI 新书（#40、#56、N6），另附 6 本主题延伸书，自著免费推理教材；https://www.baseten.co/inference-engineering/book/appendix-b-recommended-reading/
50. **Lianmin Zheng**（SGLang / LMSYS 核心作者；A3 × B5）：明确推荐约 5,000 行 `Mini-SGLang` 降低工业推理系统学习门槛；未查到个人书单；https://x.com/lm_zheng/status/2001422266769510435
51. **Ziyi Xu**（Mini-SGLang 发布作者；A3 × B5）：2025-12-17 发布文定位为教学与实验友好实现；https://www.lmsys.org/blog/2025-12-17-minisgl/
52. **Woosuk Kwon**（vLLM 核心作者；A1 × B5）：2026-03-27 访谈谈及借操作系统分页思想解 KV-cache 内存管理；2024 节目页未公开书单具体书名；https://augmented-mind.github.io/episodes/ep03
53. **Clémentine Fourrier**（Hugging Face 评测指南核心作者；A3 × B5）：主张功能正确性测试与真实助手任务，提醒静态榜单饱和；https://github.com/huggingface/evaluation-guidebook/blob/main/yearly_dives/2025-evaluations-for-useful-models.md
54. **Amir Haghighat**（Baseten 联合代表；A3 × B5）：2025-01-18 Latent Space 访谈指出推理扩容是基础设施问题而非单纯框架选择；未查到个人书单；https://latent.space/p/baseten/
55. **Yineng Zhang**（SGLang / 生产推理核心代表；A3 × B5）：同场访谈；未查到个人书单。

团队级补充：Hugging Face *Smol Training Playbook* 与 *Ultra-Scale Playbook* 联合训练团队及 Modal GPU Glossary 团队。

### 组 4：反方样本、生产踩坑复盘与高校教育校准（8 位）

56. **Matthew Diakonov**（Fazm 作者；A2 × B5）：2026-03-17 博客直言 "AI moves too fast for books." 称先读一个月代理架构是弯路，主张先做最小代理运行纠错（具自家产品推广利益）；https://fazm.ai/blog/skip-ai-books-just-build-something
57. **Duyet**（独立工程博主；A4 × B3）：2026-09-26 博客称 "reading code makes no sense anymore." 但同文仍描述手动发现语言切换设计问题并指挥重构，未反传统书籍；https://blog.duyet.net/2026/09/i-dont-read-code-anymore
58. **Denis Perov**（独立开发者；A2 × B4）：2026-06-13 为代理生成 OAuth 脚本后删除，"The most efficient code is the code you do not have to keep." 限定于小型一次性任务；https://www.majus.org/blog/zen-of-disposables/
59. **Julia Díez**（Black Ice 独立作者；A1 × B1）：2026-04-22 复盘上线前补做一周以上审计，发现 INSERT 仅验登录不验行归属及租户隔离与 webhook 漏洞，"Vibe coding didn't make the audit unnecessary. It made the audit more necessary." https://juliadiez.substack.com/p/i-built-black-ice-by-vibing-then
60. **Woliveiras**（资深接手工程师；A1 × B1）：2026-05-08（2026-12-13 更新）接手已上线 vibe-coded 医疗平台，修复 RLS 循环引用、跨租户鉴权漏调用与缺失迁移，"The split was always the same: I diagnosed, AI executed." https://woliveiras.com/posts/what-a-senior-engineer-found-in-a-vibecoded-app/
61. **Ashwat**（YTMetrix 创始人；A1 × B5）：2026-03-15 复盘五个月产出约五万行、127 次迁移、五个 beta 用户与零付费客户，"vibecoding makes it dangerously easy to build the wrong thing." 最终大删复杂架构；https://ashwat.me/blog/mistakes-i-made-vibecoding-ytmetrix-saas-and-why-im-open-sourcing-it
62. **Bill Pugh**（UMD Fall 2026 CMSC389A 2026-09-29 客座讲稿作者，主讲教授为 Anwar Mamat；A1 × B1）："Fundamentals change over decades. Effective use of AI tools changes in months." 主张削减入门语法背诵，前置生成代码审计、不变量、内存与压力行为、API/schema 与意图债；https://www.cs.umd.edu/class/fall2026/cmsc389A/slides/bill-pugh-gesu-lecture.pdf
63. **Christoph Treude**（`arXiv:2611.04383`，2026-11-03；A1 × B2）：论文 *Disposable Implementations: What Is Software Engineering For?* 指出实现代码或许可替换，但需求、测试、架构约束、运行记录与失败后的隐性防护必须延续；https://arxiv.org/abs/2611.04383

补充匿名与学术证据：
- **YC X25 匿名创始人转录**（2025-04-25，https://www.ycombinator.com/library/MN-how-to-get-the-most-out-of-vibe-coding ）：Founder 4 手写测试用例再让模型生成实现；Tom Blomfield 总结最佳技巧与专业软件工程师一致。
- **HN 编程书讨论**（2026-05-25，312 分、351 条评论，https://news.ycombinator.com/item?id=48273030 ）：代表观点反对纸质过时手册而非反对结构化知识。
- **Alfonso Fuggetta**（`arXiv:2610.10226`，2026-10-07 / 2026-10-11，https://arxiv.org/abs/2610.10226 ）：指出大模型概率生成、不可知与语义无状态形成结构性真空，软件工程方法论、领域知识与设计判断不可或缺。
- **Stanford 形式证明评测论文**（https://cs.stanford.edu/~daneshva/publications/ai-coding-benchmarks-need-proofs-not-just-tests.pdf ）：主张在测试之外引入形式规约与机器证明，同时说明主实验 confirmed-false-positive 为零，证明不替代测试且只相对于所写规约成立。

## 三、`lennysbooks.com` 审计与商业筛选核查

- `lennysbooks.com` 为第三方非官方抓站，公开接口 `/api/episodes` 含 **375 条节目记录**，`/api/books` 含 **749 条书目记录**；追查 **36 个** Lenny 原始节目页面（35 个发表于 2025–2026，1 个为 Replit 2024-11-21），发现 5 类系统性抓取误差：
  1. 漏记推荐：Windsurf 原页明列创业书但聚合站挂零；OpenAI Sherwin Wu 原页有《计算机程序的构造和解释》但聚合站漏链。
  2. 把非书当书：Ian Silber 的音乐剧与电影、Tibo Sottiaux 的 *Her* 与 *Star Trek*、Simon Willison 的 *Oxide and Friends* 播客被录成书目。
  3. 错分类：Alexander Embiricos 的 *The Culture* 科幻系列被归入商业文化类。
  4. 主持人发言混入嘉宾推荐（Windsurf 创业书、Fiona Fung 节目《格鲁夫给经理人的第一课》类比）。
  5. 4 个公开页无荐书栏（Michael Truell、Karina Nguyen、Simon Willison 2026-04-02、Amjad Masad 2024-11-21），属于节目未设栏而非嘉宾反书。
- **商业激励核查**：
  - Hamel Husain & Shreya Shankar 的 Maven 课程实读页面标价 **Live Cohort：US$4,500**（https://maven.com/parlance-labs/evals ），但本人公开允许独立自修。
  - Sebastian Raschka 书页与 *Ahead of AI* 存在自著推广链与订阅支持；Chip Huyen 书仓 README 含 O'Reilly 推广链。
  - Nir Diamant 的开源仓 `agents-towards-production` 已合并 **PR #55**（https://github.com/NirDiamant/agents-towards-production/pull/55 ）直接记录以 Amazon 联盟佣金链接及「避开与自家 RAG 书直接竞争」原则筛选 5 本推荐书目。
- **二手同源去重**：Taeho Kim 关于 Dax Raad 的文章（https://taeho.io/en/reading/building-opencode-with-dax-raad_22008 ）标明使用 `gemini-2.5-flash` 整理自同一期 Pragmatic Engineer 视频，计作同源不重复计票。

## 四、关键反方查询日志与访问受限清单

返回数为工具当次返回条目数，非全网总数：

- `web_search(exa)`：`"Thorsten Ball" "disposable" OR "throwaway" OR "programming is dead" after:2024-01-01 before:2027-01-01` → 返回 5 条；核实 2026-09-19 激进预测文与 2024 临时脚本边界。
- `web_search(parallel)`：`"Michael Truell" OR "Scott Wu" OR "Varun Mohan" "software engineering books" "obsolete" OR "dead" after:2024-01-01 before:2027-01-01` → 返回 4 条；反书帖来自第三方作者，目标创始人未见经典书籍整体过时声明。
- `web_search(exa)`：`("Dax Raad" OR "Mario Zechner" OR "Paul Gauthier" OR "Saoud Rizwan" OR "Dex Horthy" OR "Graham Neubig" OR "Brad Axen") ("Clean Code" OR "Design Patterns" OR "DDD" OR "TDD") criticize OR obsolete OR useless OR hate OR skip 2024 2025 2026` → 返回 8 条；反证核实 Dax Raad 认为 DDD 与老派模式回潮。
- `web_search(parallel)`：`"AI" "stop reading" "books" programming`（返回 8 条）与 `web_search(exa)`：`"programming books" "obsolete" "AI"`（返回 10 条）→ 核实 HN 反纸质过时手册、个人做中学表态；未查到已具名 2025–2026 YC AI 创始人号召废弃基本功书。
- `web_search(exa)`：`"AI engineering" "don't read books" "papers"`（返回 4 条）与 `"Skip the AI Books and Just Build Something"`（返回 4 条）→ 核实 Fazm 作者反先囤 AI 书立场（有产品利益）；对 Karpathy、Lianmin Zheng、vLLM、Baseten、Hamel 定向反查未见弃书声明。
- `web_search(exa)`：`2025 2026 vibe coding failure rewrite learn fundamentals database security founder postmortem` → 返回 8 条；核实 Julia Díez、Woliveiras、Ashwat 生产踩坑复盘。
- `web_search(exa)`：`AI engineering influencers paid courses own books commercial incentives Hamel Shreya Raschka Chip Huyen`（返回 6 条）与 `"Sebastian Raschka" "book" "affiliate"`（返回 4 条）→ 核实 Maven 课程价、自著推广链及 Nir Diamant PR #55。
- **访问受限与工具限制**：Tavily 返回 432 配额超限，OpenAI 搜索返回 504 超时；Replit Frontier 两篇工程文、O'Reilly *Evals for AI Engineers* 书页与 Lenny 付费全文返回 403 或受限；Karpathy 两篇 Bear Blog 页面返回 404（已用其 X 长文与 Dwarkesh 访谈替代）。未绕过付费墙，未用索引摘要冒充原文。
