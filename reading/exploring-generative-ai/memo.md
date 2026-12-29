# Exploring Generative AI — Session Memo

## Ch 01–05: 工具链基线、中位数案例、行内辅助利弊与结对编程 (2026-12-28)

- **澄清盲区**：2023 年 Copilot 拼接上下文并非向量语义 RAG，而是基于已打开同语言文件的滑动窗口词法相似度启发式；今日 agent 改为全仓工具检索，但按相似性捞旧代码的惯性未变。
- **核心争论**：相比 2023 年小步手审，如今测试与实现多由 AI 同步生成、大改动无法逐行读；用户主张把资深经验压到「极左（事前边界与规范）+ 极右（事后验证）」两端，旧模式迁移按规模与排期量化后用 Strangler Fig 渐进替换。
- **带去下一章的未决问题**：把精力只放在极左与极右两端、跳过中间逐行阅读时，靠什么机制防止同源生成的测试与实现共享同一业务盲区？

## Ch 06–08: TDD 反馈环、抽象距离与应对助手不可靠 (2026-12-28)

- **澄清盲区**：MDD 是以元模型（形式语法 schema）+ 确定性代码生成器为核心的旧范式（含外部/图形 DSL，语言工作台如 MPS/Xtext 专做造 DSL 底座），因工具与维护成本高仅在嵌入式等稳定领域存活；`pass@1` 为单次生成直接跑通测试的概率；CSP（Content-Security-Policy）是浏览器资源白名单 HTTP 响应头；D&D 高 INT 低 WIS（番茄段子）指 LLM 读过海量文本（含公开事故复盘）却缺乏当前仓库私有上下文与现场情境判断；`touch the hot stove` 在英语中有马克·吐温热炉盖典故，德语也有近似的 *heiße Herdplatte* / *gebranntes Kind* 意象，意在吃亏练出手感而非因噎废食。
- **核心争论与查证**：外部研究支持 06 篇「单元测试反馈比小时级评审/易过时文档更快更准」的限定前提，但 06 篇把人按在每步红绿中间与用户「极左 + 极右」主张存在张力；针对 AI 测试有效性，补充了测试结果参照物／测试预言（Test Oracle）、Meta ACH 定向变异测试，以及 PBT、蜕变测试、差分测试与 Contract/Stateful PBT 工具箱（详见 `takeaways.md`）；用户确认测试与变异测试主要管行为正确性，拦不住坏模式与高耦合架构。
- **带去下一章的未决问题**：在不逐行读中间代码的前提下，极右端行为测试（含变异测试）挡不住 AI 悄悄引入并复制扩散的坏架构模式，需要怎样的自动化静态结构 `guardrail` 把架构与设计约束也搬进快速反馈环？

## Ch 09–11: 遗留仓上手、早期迁移代理与多文件编辑 (2026-12-28)

- **澄清盲区与查证**：2024-08 跨仓提问缺口指多仓微服务/插件体系下 IDE 工具仅见单仓、难以跨仓定位工单对应仓库；Ch 10 公开 Gist 实证 Birgitta 使用 `pyautogen`（非裸调 HTTP）配 `gpt-4`，未挂载 AutoGen 0.2 的可选 `TransformMessages` 截断能力，且 `modify_code` 采用脆弱行号硬切片；核实了 Function Calling（2023-06-13）、Anthropic Tool Use GA（2024-05-30）、Copilot Edits（2024-10-29）、Windsurf/Cursor Agent（2024-11）、Copilot Agent Mode（2025-02-06）、Claude Code（2025-02-24）、Codex CLI（2025-04-16）、Codex 云端（2025-05-16）、OpenCode（2025-05-14）、OMO（2025-12-04）与 OMP（2026-01-02，分叉自 pi-mono）的一手发布时间线。
- **核心争论**：SWE-Bench Pro（前沿模型从 Verified >70% 掉至 ~23%）提示万能解题器仍受限于复杂仓库与反馈质量；用户提出两大边界修正——① 环境卡点只在「真值不可达」时才成立（可达 `.m2/settings.xml` 与私仓/JAR 可由终端 agent 自查）；② 人负责圈定边界，确定性工具与验证脚手架也可让 AI 自己搭建，但业务真值（Test Oracle）与规则底线须由人把守，防止 AI 放松规则骗过检查。此外辨析了 Ch 11「先聊方案再选文件」属低抽象层的 Plan-then-Execute，而非高抽象层 Spec-Driven。
- **带去下一章的未决问题**：工具动作空间（magic/sloppy/hashline/AST/LSP）、格式 linter 与多层行为测试已能拦住语法、风格和部分行为回归，且可让 AI 协助搭建；但面对「行为测试全绿、格式合规、却悄悄破坏架构边界或复制坏模式」的改动，需要怎样的自动化静态结构 `guardrail` 与架构审查机制？

---

## 第 12–14 篇: 推理边界、代理式编码影响半径与人工引导成本 (2026-12-28)

### 盲区与背景澄清

- 第 12 篇的「模式匹配」指大模型依据统计规律预测下一词的概率拟合，不同于 Scala 或 SML 的编译期确定性语法匹配。

- 第 13 篇的「二阶后果」指改动合入主干后拖慢团队协作流的连锁代价（如拆碎启动命令、破坏热重载）；「手作编程（artisanal coding）」是同事对关掉 AI 亲手写码的戏称。

- 本仓知识库已收录第 13 篇提及的监控工具与本机复盘工具对应关系，见[大泥球审查工具目录](../../wiki/agent-tooling/ai-era-big-ball-of-mud-review-tools-catalog.md)、[CodeHealth MCP 对照](../../wiki/agent-tooling/code-health-mcp.md)与[两族技能选型](../../wiki/ai-coding-agents/pstack-vs-matt-skill-selection.md)。

### 核心争论与查证

- 2025 年初推理中途无法调用工具源于后训练未覆盖交错调用与旧版无状态 API 限制；随后 [OpenAI Responses API](https://openai.com/index/new-tools-and-features-in-the-responses-api/)（2025-04-16 `o3`）、[Claude 4 交错思考](https://www.anthropic.com/news/claude-4)（2025-05-22）与 [DeepSeek-V3.2 工具文档](https://api-docs.deepseek.com/guides/tool_calls/)（[R1-0528 公告](https://deepseek.com/news/r1-0528) 时尚不支持 thinking 中调工具）相继补齐。

- 2026 年底 SOTA 旗舰已合流为可调强度的混合推理架构，[Thinking Inertia 研究](https://arxiv.org/html/2610.11765v2) 实测关掉思考开关后开放题仍有 99.9% 保留显式推理；[多框架对照研究](https://arxiv.org/html/2610.04433v2) 显示复杂编排未稳胜极简循环，主要差距落在续跑与反馈底座。

- 长会话退化除中段遗忘外，更受失败日志累积引发的上下文污染与指令稀释影响；误诊钻死胡同偏自回归锚定（宜清上下文重开），暴力压报错偏局部奖励捷径（可用硬规则禁止改松阈值）。

- 核对第 13 篇影射的 2025-03 [Dario Amodei 发言](https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic)、[Redwood Research 估算](https://blog.redwoodresearch.org/p/is-90-of-code-at-anthropic-being)与 [METR 随机对照实验](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)：头部团队 AI 辅助写码占比确已逼近 80%–90%，但全自主生产交付尚未实现，人类仍卡在审码与架构兜底环节。

- 针对第 14 篇达成共识：逐类多轮人工微调在当下已失去经济可行性，且 `ponytail` 等散文指令会随长会话衰减，须以静态规则、并发测试与核心代码分级精审替代。

### 带去下一章的问题

静态结构规则只能拦住已写成条文的已知坏模式；当代码出现尚未规则化的新型设计腐化、人类又读不过来全量 diff 时，确定性检查与低成本 AI 架构审查之间该如何划线？

---

## 第 15–18 篇: 胶水原型、供应链攻击面、概念建模与后台代理实录 (2026-12-28)

### 盲区与背景澄清

- `D3.js` 负责将数据绑定到 2D DOM / SVG / Canvas（适合 492 块带悬停编号的平面六边形镜片），`Three.js` 封装 WebGL / WebGPU 3D 渲染管线（场景、相机、光照、网格）。

- 「宜居性（Habitability）」出自 Richard Gabriel《[Patterns of Software](https://www.dreamsongs.com/Files/PatternsOfSoftware.pdf)》，指代码能否让后续接手者快速找路、读懂业务意图并安全做局部修改，比单纯「格式整洁、过 lint」更深一层。

- 本仓知识库已收录对应一手专题，见[Agent 凭据隔离](../../wiki/agent-auth-boundary/agent-key-isolation.md)、[三层刹车](../../wiki/harness-engineering/three-brakes-and-leading-words-for-coding-agents.md)、[Software Factory 防 Slop 与 Trash Mountain](../../wiki/software-factory/software-factory-slop-and-verification-limits.md)及[Blend Supply 与 Twill 软件工厂剖析](../../wiki/software-factory/blend-supply-and-twill-software-factories.md)。

### 核心争论与查证

- 核查 API 角色分层为何挡不住投毒：[Instruction Hierarchy](https://arxiv.org/abs/2404.13208) 与 [EMNLP 2026 跨通道研究](https://aclanthology.org/2026.emnlp-main.1757.pdf) 证实模型可感知通道层级，但 rules 文件与 MCP 工具描述常落入高权通道（[Invariant Labs 2025-04 披露](https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks)），且分层属概率倾向（EMNLP 2026 跨通道研究在 [MCPTox](https://arxiv.org/html/2508.14925v2) 题集上仍测出 1.8%–20.8% 攻击成功率，自建高显著集达 16%–73%），叠加合法权限内的有毒流（`CVE-2025-55284`、`CVE-2026-21852`）即可外带凭据。

- 对第 16 篇五条安全建议运行 `da-fo-ye-detector`，定性为「窄前提真货」：仅沙箱隔离与凭据外置属硬边界，其余条文只在平台团队自建托管网关的大组织净收益转正，一般团队宜剥离官僚外壳。

- 核查第 18 篇 `grep` 争议出处：[Latent Space 2025-05-07](https://bpr.ken.solar/2025-05-07_latent-space_boris-cherny-x-cat-wu_claude-code-unix-utility.html)、[HN 原话摘录](https://vadim.blog/claude-code-no-indexing/) 与 [The Pragmatic Engineer 2026-03-04](https://pod.wave.co/podcast/the-pragmatic-engineer/building-claude-code-with-boris-cherny) 证实 Boris Cherny 放弃本地向量库改用 agentic search（`glob` + `grep`），“grep is all you need”系社区衍生标签。

- 将第 18 篇的沉没成本担忧延伸至 2026 年 Dark Factory（Level 5）：对照 Steve Yegge 的 Trash Mountain 失控教训与 Blend Supply 的商业套件窄前提，确认 Dev Container 环境保真度与独立上下文 merge queue 是必要底座。

- 检验上轮 `Carry-forward` 问题，确立「确定性检查 → 干净上下文 AI 定向审查 → 人类定领域边界并向上游固化」三层划线标准。

### 带去下一章的问题

面对一份「能跑但结构别扭」的 AI 产出，在「整包留着修」与「整包扔掉重来」之间，还存在「保留测试与探路认知、只换实现」以及「按代码寿命与影响半径分层容忍」等中间档位——这套分级处置边界该如何划定，才能既避免沉没成本谬误，又不浪费已有的探索成果？

---

## 第 19–22 篇: 推断器风险滑尺、保产弃码与确定性代码迁移 (2026-12-28)

### 盲区与背景澄清

- **Matteo Vaccari**（第 20 篇作者）：Thoughtworks Italia 技术首席顾问（Technical Principal，2015 年至今），1998 年获形式化方法博士学位，长期专攻 XP、TDD 与遗留系统现代化（[个人主页](https://matteo.vaccari.name/about/)）。

- **PoEAA**：Martin Fowler 2002 年著作《[Patterns of Enterprise Application Architecture](https://martinfowler.com/books/eaa.html)》；第 20 篇用到其中三个模式——Transaction Script（SQL 与业务规则混写的请求级大函数）、Domain Model（纯内存封装业务规则的领域对象/纯函数）和 Repository（只管数据存取的薄适配层）。

- **第二天性（second nature）**：指经反复练习内化为肌肉记忆的条件反射（如同老司机变道不再默念检查表），第 21 篇借此强调三维风险评估应练成直觉而非官僚打分表。

- **确定性 codemod 工具谱系**：[OpenRewrite](https://docs.openrewrite.org/) 基于带完整类型信息且无损保排版的 LST（无损语义树），覆盖 Java/JVM 并扩展至 JS/TS/YAML/Terraform；JS/TS 常用 `jscodeshift` 与带类型 API 的 `ts-morph`；多语言轻量结构改写用 `ast-grep`（本机 OMP 已内置 `ast_grep` / `ast_edit`）与 Semgrep；Python/Go 另有 LibCST 与 `go fix`。

### 核心争论与查证

- 追踪 Birgitta 从 2023（第 4/8 篇）到 2025-07（第 19 篇）的立场退守：从盯紧每处生成代码退至「底线至少看紧测试代码，其余按三维滑尺分层」。

- 核查第 19 篇遗留系统「整体平移（lift and shift）」迁移的验证手段：第 21 篇同源案例证实旧系统无测试且缺后端源码，团队用多次重跑抽查方差、反编译二进制包、拉 SME 评审、自建 `feature parity comparison tests` 与分批灰度发布兜底；底层是否用 Golden Master、差分测试、PBT 或变异测试未见公开披露。

- 核对第 21 篇时间锚点（2025-09-23）与 [Claude Opus 4.5 官方发布日](https://www.anthropic.com/news/claude-opus-4-5)（2025-11-24）相差两个月；结合本仓[Elad Gil 2027 展望](../../wiki/ai-coding-agents/elad-gil-2027-ai-outlook.md)校准概率左移后的风险权重。

- 核对第 20 篇能否用本机 `pstack` 的 `poteto-mode` + `arena` 完成：结合[poteto 提示词与 pstack 映射](../../wiki/ai-coding-agents/poteto-prompt-plays-and-pstack-mapping.md)与[pstack 技能地图](../../wiki/ai-coding-agents/pstack-skill-map-and-behaviors.md)，任务具备硬 benchmark 与回归测试套，适配 `perf-issue` + `benchmark-checklist` + `arena`，前提是锁死测试预言不被改松。

- 核查第 22 篇引用的[pushing-ai-autonomy.html](https://martinfowler.com/articles/pushing-ai-autonomy.html)（2025-08-05）：属 Martin Fowler 站内独立长文，不在本系列 34 篇内；第三方公开履历（[Crunchbase](https://www.crunchbase.com/person/birgitta-boeckeler)、[RocketReach](https://rocketreach.co/birgitta-boeckeler-email_58485287)）显示 Birgitta 于 1998–2000 读曼海姆大学商科、2001–2005 读柏林 BHT 计算机系，据此推断其纸笔考 Java 约在 2001–2002 年。

- 收口上轮 `Carry-forward`，确立「直接放行 → 留码/codemod 微修 → 保产弃码 → 整包丢弃重开」四档连续处置边界。

### 带去下一章的问题

既然前置规格（SDD）和散文式上下文调优本质上依赖手感且会随模型换代反复漂移，在把重心全面押注到「跨版本保值的确定性代码检查器与可执行测试」的路线下，前置规格与上下文工程到底还剩哪一小块是确定性代码替代不了、真正值得留存的硬价值？

---

## 第 23–25 篇: 规格驱动边界、内部质量退化与上下文工程收窄 (2026-12-29)

### 盲区与背景澄清

- **PRD（产品需求文档）**：传统团队里产品经理写给人类研发的行为说明书，默认读者有业务常识并会主动反问澄清；SDD 的规格试图直接喂给模型当生成图纸，留白易引发脑补，写死又退化为散文写代码。

- **语义扩散（Semantic Diffusion）**：Martin Fowler 于 2006-12-14 在[同名短文](https://martinfowler.com/bliki/SemanticDiffusion.html)提出的现象，指热门概念流行后被各方套用到无关实践上，最终原义被稀释、失去区分度（如 Agile、DevOps 与当下的 SDD）。

- **人物与出处核实**：「写代码像园艺（gardening）」出自 Andy Hunt 与 Dave Thomas 的《程序员修炼之道》及 [2003 年 Artima 专访](https://www.artima.com/articles/programming-is-gardening-not-engineering)，与第 24 篇作者无关；Erik Doernenburg 曾任 Thoughtworks 欧洲区 CTO 与德国 DigitalService CTO，自 2007 年起维护开源 Swift macOS 构建监控工具 [CCMenu](https://github.com/ccmenu/ccmenu2)。

### 核心争论与查证

- **第 24 篇模型选用与时间线**：一手发布日志显示 [Claude Sonnet 4.5](https://techcrunch.com/2025/09/29/anthropic-launches-claude-sonnet-4-5-its-best-ai-model-for-coding) 发于 2025-09-29，[Claude Opus 4.5](https://www.anthropic.com/news/claude-opus-4-5) 发于 2025-11-24，Pro 订阅用户至 2025-12-03 左右才[开放选用 Opus 4.5](https://x.com/claudeai/status/1996310793017594124)且默认仍为 Sonnet 4.5；[ccmenu/ccmenu2](https://github.com/ccmenu/ccmenu2) 的 GitLab 首批提交落在 2025-07-13 至 07-18，测试与重构提交落在 2026-01-28，正文未交代第二轮实验精确日期及未选 Opus 4.5 的原因。

- **Instructions vs Guidance 查证**：[Claude Code 官方总览](https://code.claude.com/docs/en/features-overview)与[术语表](https://code.claude.com/docs/en/glossary)均把 `CLAUDE.md`、`.claude/rules/` 与 `Skill` 统一归为 instructions，底层按加载时机、文件作用域与触发方式切分，且 Skills 已取代旧 commands；本仓 OMP 虽将常驻/触发护栏与按需 Skill 分位存放，正文内容层依然高度交织，且尚无官方实证表明按该二分拆分能提升遵从率。

- **Subagents 发布时间线**：各家子代理一手上线日期依次为 [Roo Code Custom Modes](https://docs.roocode.com/update-notes/v3.2)（2025-02-27）、[Claude Code Subagents](https://lukaszpodgorski.pl/claude-code/timeline)（2025-07-24，`v1.0.60`）、[GitHub Copilot Custom Agents](https://blog.github.com/changelog/2025-10-28-custom-agents-for-github-copilot)（2025-10-28）与 [Cursor Subagents](https://cursor.com/changelog/2-4)（2026-01-22，`2.4`），第 25 篇发表距 Cursor 上线仅两周。

- **散文硬核收窄结论**：对照 Matt Pocock 的 `.scratch/` 轻量规格流程（[to-spec.md](https://github.com/mattpocock/skills/blob/main/docs/engineering/to-spec.md)），剔除可由锁文件推导的包管理器、可由钩子拦截的安全红线与可模式化的代码坏味道后，确定性工具真正替代不了的仅剩两块——未落入代码的 Why 与策略偏好（如放弃向后兼容），以及首次出现、尚未沉淀为规则的多余复杂度与领域误判。

### 代码与配置对照

- `spec-kit` 强绑定流程的多文件模板与本仓 `omo` 的 `prometheus` 战略规划器在中小任务上同样易产生八股文审阅税，差异在于 OMO 允许按问题规模跳过规划角色。

- 区分 Claude Code Hooks 与 OMP TTSR：与 Hooks 同层的是本仓 `omp/agent/extensions/` 下的 TypeScript 生命周期扩展（如拦截读取敏感文件或数据库的 `tool_call` 守卫与上报会话状态的浮窗扩展），看结构化事件并确定性执行；OMP TTSR 盯模型输出文本流（或结束后 judge 判定），靠中断回卷重试纠偏，二者分属不同防线层。

- 本仓 `agc` 作为个人跨工具单向备份，因分享者与接收者同一而避开了陌生人互抄配置的水土不服，但仍需主动应对跨工具规则膨胀与模型升级后的旧补丁清理问题。

### 带去下一章的问题

在「极薄的 Why 散文 + 确定性检查器、强类型与生命周期扩展」的收窄模型下，后续进入系统化治理与可维护性传感器时，哪些确定性检查器属于跨模型版本保值且低误报的必配底座，又有哪些必须依赖模型做主观判断的检查真正值得花成本去养？

---

## 第 26–27 篇: Harness 2×2 框架、环境可供性与人在环上 (2026-12-29)

### 盲区与背景澄清

- **「往狗肚子里套挽具」**：英文 `harness` 本义是套在狗/马体外的牵引背带，有人调侃把厂商内置 harness 与用户外围 outer harness 套成同心圆违背物理常识，Birgitta 借此承认隐喻有局限但仍沿用以区分配置归属。

- **结构测试（Structural tests）**：校验代码依赖与模块分层规矩（如禁止 UI 层直连 DB 层）的自动化断言，代表工具为 Java ArchUnit 与 JS/TS `dependency-cruiser`。

- **调速器（governor）与控制论**：源自瓦特蒸汽机离心飞球，比喻 Harness 借前馈 + 反馈把代码库稳态拉回目标；阿什比必要多样性定律指出控制器只能管住自己内部建了模型的对象，因此「锁定服务拓扑（统一技术栈、目录骨架与中间件模板）」本质上是用降维换取可驾驭性。

- **环境可供性（Ambient affordances）**：借用工业设计概念，指代码库、语言类型系统与框架自身长得足够规整，不写散文提示词也能让代理看得懂、找得到、改不错。

- **古德哈特定律（Goodhart's Law）**：一旦某个指标成为考核目标，它就不再是好指标（例如硬卡函数行数上限会诱使代理拆出大量透传小函数刷绿灯）。

- **「保值」隐喻**：指投入到确定性检查器、强类型与核心测试的工程资产在换代更强模型后依然有用、无需推倒清理；相反，替旧模型打补丁的散文规则随模型升级迅速贬值成上下文负担。

- **CUPID（待回访书签）**：Dan North 于 2022 年提出的「好代码五项特质」替代教条化 SOLID——Composable（可组合）、Unix philosophy（只做好一件事）、Predictable（可预测）、Idiomatic（地道惯用）、Domain-based（贴近业务领域），原文待回访：[CUPID: for joyful coding](https://dannorth.net/blog/cupid-for-joyful-coding/)。

- **「漂浮于沸腾海洋之上的数据中心」**：Kief Morris 对「放任代码写成意大利面条、全靠集群代理暴力死循环试错」观点的黑色幽默讽刺。

### 核心争论与查证

- **早期笔记与 `Relocating Rigor`**：直读第 26 篇取代的 2026-02-17 初版笔记 [Harness Engineering - first thoughts](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering-memo.html)，确属本系列且文末明确引用 Chad Fowler 的 [Relocating Rigor](https://aicoding.leaflet.pub/3mbrvhyye4k2e)（严谨性从手写代码迁往不变量、边界与测试预言机）。

- **术语谱系与徐昊课程血缘**：`harness engineering` 总词由 [Mitchell Hashimoto（2026-02-05）](https://mitchellh.com/writing/my-ai-adoption-journey)提出并经 OpenAI（2026-02-11）扩散；`outer harness` 与 `Guides/Sensors × Computational/Inferential` 2×2 框架由 Birgitta 在 2026-04-02 本文系统定型。本仓 `raw/geekbang-agent-harness/2026-09-30-course-concepts.md` 证实徐昊 2026-09 极客时间课程直接沿用了这套术语体系并口头归因给 Martin Fowler（注：徐昊 2021 年自有方法论为 `8x Flow`）。

- **`Approved Fixtures` 正式名称**：原链接已正式重定向为 Ivett Ördög 的 [Approved Scenarios](https://lexler.github.io/augmented-coding-patterns/patterns/approved-scenarios/)（别名 `Approved Fixtures`），属软件测试谱系里的 Approval / Golden Master / Snapshot Testing 在 AI 编码中的可读样本化实践。

- **人物与「修机器不修产品」出处**：Kief Morris 是 Thoughtworks 杰出工程师及 O'Reilly *Infrastructure as Code* 作者；「修机器不修产品 / 在环上而非环内」的三条经典源头分别为 Elon Musk（`"the machine that builds the machine"`，2013–2016）、Michael E. Gerber（`"Work on your business, not in it"`，《The E-Myth Revisited》）与 W. Edwards Deming（`"A bad system will beat a good person every time"`）及 Aaron Swartz（*Fix the machine, not the person*）。

- **静态工具查跨文件语义重复的真实边界（RTFM 纠偏）**：[SonarQube Server 10.7/10.8 文档](https://docs.sonarsource.com/sonarqube-server/10.7/user-guide/code-metrics/metrics-definition)证实其纯按连续 token/语句匹配（非 Java 至少 100 token 跨 10 行），不含 Type-4 语义克隆；`kucherenko/jscpd` `v5`（`README.md` 与 `docs/rust.md`）靠 Rabin-Karp 与标准化 AST 子树覆盖 Type-1/2/3，Type-4 语义克隆（`--semantic`）明确标为 `experimental` 且依赖本地向量嵌入模型（默认 `CodeRankEmbed` 548 MB），本机尚未实跑评估其误报率。

- **静态工具查多余抽象层的真实边界（RTFM 纠偏）**：结合本仓 `wiki/agent-tooling/aposd-structure-metrics-and-human-review-tools.md` 实测，Python AST 探针与 `deslop-please v0.3.0` 等确定性工具能找出纯转发方法、浅模块或单实现接口候选，但无法仅靠 AST 判定某薄包装是过度设计（Middle Man）还是合理防腐边界。

- **为何有了 Spring 还会冒出 Blood 与 Rattle**：结合本仓 `wiki/software-factory/blood-and-rattle-agent-era-systems-languages.md`，Spring 是在旧语言上靠框架提供业务层前馈约定，而 Blood（0.2s 增量检查、编译期 `needs/provide`、内置 PBT `std.Tape` 与确定性时钟）与 Rattle（MIR 级形式化证明）试图把低延迟反馈环与强验证直接烤进语言/编译器底座（两者在 2026 年底均未达生产成熟度）。

### 代码与配置对照

- **编码代理可定制性梯度**（据本仓 `wiki/ai-coding-agents/4-agent-comparison.md`）：内核组件整块可替换看 DeepSeek Harness（DSH，Cordis 插件树）；成熟日用框架里外围生命周期拦截面最宽且带流式中断重试闭环（TTSR）的是当前主力 OMP；多模型社区编排看 OpenCode + OMO；行业配置标准参考闭源 Claude Code。

- **第 27 篇飞轮与循环机制在本机的对应**：代理复盘改进 Harness 对应 `/retro` 与 `/reflect`；原始 Ralph Wiggum 死循环在 OMP 中已演化为 `/loop --until`（退出码硬验收）、`/green`（盯 CI）与 `/goal` / `/guided-goal`（带预算与明确验收条件的自主目标模式）。

### 带去下一章的问题

进入全系列最长篇第 28 篇实测可维护性传感器时，ESLint 自定义报错提示、`dependency-cruiser`、代码耦合指标、AI 模块性审查与增量变异测试各自在真实代码库里会产生怎样的误报、冲突（如函数行数上限诱发属性链膨胀）与投入产出比，哪些值得直接迁进日常仓的确定性底座？

---

## 第 28 篇: 可维护性传感器实测、指标反噬与工具取舍 (2026-12-29)

### 盲区与背景澄清

- **增量变异测试（Incremental mutation testing）**：变异测试通过向业务代码自动注入微小改动（变异体）检验测试套件能否报红；增量模式（如 [StrykerJS 6.2+ `--incremental`](https://stryker-mutator.io/docs/stryker-js/incremental)）将上次每个变异体的生死状态缓存进本地 JSON，下次运行只重跑本次源码或测试 diff 波及的子集，把十余分钟全量扫描压到秒/分钟级。局限是不感知配置文件与外部环境改动，完整复核需加 `--force`。

- **模糊测试（Fuzz testing）与 PBT 的区分**：两者在现代工具链里并非绝对割裂，而是侧重点不同、可结合的连续谱——**PBT 侧重以显式业务/数学性质（property）作预言机**（常配结构化生成器，但如 Hypothesis 也支持任意字节流并可用 HypoFuzz 做覆盖率引导）；**Fuzzing 侧重覆盖率/反馈引导的高通量自动输入探索**（默认最省事的预言机是不崩溃、不挂死、不越界，但如 Go fuzz 同样支持编写业务断言并自动缩小反例）。

- **经人确认的场景（Approved Scenarios）**：结合 [Matteo Vaccari（2025-09-26）](https://matteo.vaccari.name/posts/acceptance-tests-for-ai-assisted-development/)与 [Martin Fowler *Tests as data*](https://martinfowler.com/articles/tests-as-data.html)，人只严审一次测试执行底座，日常将业务场景与预期输出保存为可读审批文件、按 Git diff 批准变更，避免逐行审海量 AI 单元测试。

- **合理的高导入量「枢纽」**：被全仓大量文件导入（高扇入）但职责单一且极其稳定的基础设施（如前后端共享 `zod` schema、统一日志器、依赖组装工厂）；纯导入统计无法将其与上帝类区分，需结合代码语义与变更频率放行。

- **Vlad Khononov 的 `Modularity Skills` 与书架状态**：[`vladikk/modularity`](https://github.com/vladikk/modularity)（726 star，CC BY-NC-SA 4.0，推荐 Opus 4.5+）基于 **Balanced Coupling（平衡耦合）** 三维模型——集成强度（Integration Strength）、距离（Distance）、变动频率（Volatility）——提供 `/modularity:review` 与 `/modularity:design`。原著 *Balancing Coupling in Software Design*（2024，主书单编号 `#7`）已加入 `reading/queue.md` 待读队列。

### 核心争论与查证

- **`dependency-cruiser` 语言边界与跨语言对照**：直读 [`sverweij/dependency-cruiser`](https://github.com/sverweij/dependency-cruiser) 确认仅支持 JS/TS/CoffeeScript/LiveScript；结合仓内 `wiki/agent-tooling/ai-era-big-ball-of-mud-review-tools-catalog.md` 核对跨语言确定性依赖门禁——Python 用 `tach` 或 `import-linter`（Birgitta 自有 Python 仓即用 `.importlinter`），Java 用 `ArchUnit`，.NET 用 `ArchUnitNET`/`NetArchTest`，Go 用 `depguard`/`go-arch-lint`，Rust 靠 Workspace Crates + `cargo-deny`，多语言通用参考本机实测的 `ast-metrics v0.45.0`。

- **Uncle Bob 教条式指标的反噬**：第 28 篇中 `max-lines` 与 `max-lines-per-function` 实测触发 React 组件过细拆分与 `props drilling`，印证了 APOSD 对 *Clean Code* 机械短函数教条的批评，进一步确认此类规则仅宜作防爆兜底上限。

- **`birgitta410/sensors-cli` 源码核实**：直读 [`birgitta410/sensors-cli`](https://github.com/birgitta410/sensors-cli)（Python，28 star，Unix domain sockets，仅测过 macOS）与 `.sensors/sensors-cli.sensors.yaml` 确认其靠定时轮询跑检查并在 TS 仓引发明显 CPU/风扇负载；作者自述依靠 `AGENTS.md` 提醒模型调用极不可靠，且尚未解决沙箱内运行问题。

### 代码与配置对照

- 本机 WSL2 已有事件驱动的 OMP TypeScript 生命周期扩展（`omp/agent/extensions/`）与 `.pre-commit-config.yaml`（`gitleaks` + 本地检查脚本），拦截稳定性高于靠散文提醒代理查询 sidecar；仅需按需在高频报错命令外包一层极简自纠文案（参考 `sensors-cli` 的 `ruff_guidance.py` 思路），并偶尔统计检查命中率以清理僵尸规则。

### 带去下一章的问题

接下来第 29–30 篇转向本地小模型可行性与实测，随后第 31、32、34 篇回到重构经济学、Agent 环内 TDD 与 Harness 成本效益反证：当编码主力从前沿模型降级到更便宜或本地模型时，第 28 篇这套可维护性传感器能否扛住审码负担上升？巨型文件重构省下的 token 与整套 Harness 维护税在真实对照实验里究竟划不划算？

---

## 第 29–31 篇: 本地模型可行性边界与重构经济收益实测 (2026-12-29)

### 盲区与背景澄清

- **第 31 篇作者与私有应用轮廓**：作者 Giles Edwards-Alexander 为 Thoughtworks 欧洲、中东与印度区 CTO；核查[原文页面](https://martinfowler.com/articles/exploring-gen-ai/refactoring-economic-benefit.html)与作者在 [Hacker News 讨论串](https://news.ycombinator.com/item?id=49111176)的回复，均未公开项目名与仓库，仅可由附录步骤 9 的 17 个存储 trait 确认其为对接 Salesforce 的内部业务与文献辅助系统（约 15 万行，主体 Rust + Firestore）。

- **第 31 篇「先提纯、再分家」两段机理**：前 6 步留在单文件内抽离 HTTP 传输、JSON 构造、关联查询与内存测试替身，总行数仅减约 686 行、读取量走平；后 9 步将查询、接口、编解码、测试替身与按领域划分的存储实现迁至 19 个文件，借目录边界缩小读取半径。

- **第 29 篇 MoE 内存表述误区**：原文将 35B MoE 误述为比 35B 稠密模型明显更省内存，并猜测 64GB 机器质量更高源于加载了更多专家；实际推理时 MoE 全部权重均须驻留内存，活跃参数只节省内存带宽与计算量，且每次激活的专家数由架构固定，不随主机内存动态变化。

### 核心争论与查证

- **第 30 篇四款模型一手基准对照**：查证 [Qwen3.6-35B-A3B 官方博文](https://qwen.ai/blog?id=qwen3.6-35b-a3b)、[Qwen3-Coder-Next 技术报告](https://arxiv.org/html/2603.00729v1) 与 [Google DeepMind Gemma 4 页面](https://deepmind.google/models/gemma/gemma-4/)，四款模型代理修仓能力断层显著（SWE-bench Verified：`Qwen3.6-35B-A3B` 73.4%、`Qwen3-Coder-Next` 70.6%–71.3%、`Gemma 4 31B` 52.0%、`Gemma 4 26B-A4B` 17.4%），且 `Qwen3-Coder-Next` 崩盘直接源于 45GB Q4 权重加 KV cache 突破 64GB 内存；结论定格为「不适合替代云端旗舰做主力代理，仅限离线合规或预规划小任务」。

- **第 31 篇实验测量缺口与耗时反常**：核对结果表确认存在三组全列相同行（步骤 5/6、8/9、12/13），且单次改动耗时由 342 秒升至 454 秒；结合 [The Cargo Book 构建性能指南](https://doc.rust-lang.org/cargo/guide/build-performance.html) 与 [matklad《Fast Rust Builds》](https://matklad.github.io/2021/09/04/fast-rust-builds.html) 说明 `target/` 增量产物与 debuginfo 膨胀拖慢 `cargo test` 的机理。

- **第 31 篇 500 万 token 上限查证**：对照 [Claude API 用量统计说明](https://fastero.com/blog/claude-api-usage)、[Claude Code 成本机制分析](https://www.morphllm.com/claude-code-api-cost) 与 [Claude 官方定价页](https://platform.claude.com/docs/en/about-claude/pricing)，确认 `input_tokens` 字段不含 `cache_read_input_tokens`，推测 500 万上限排除了缓存读取；按 500 万乐观口径与每次省 132,204 输入 token 估算，约需 38 次同类改动才赚回 token 成本。

### 带去下一章的问题

第 29–30 篇已显示主力降级到本地小模型后，上下文空间受内存挤压且人工审码负担回升；第 31 篇证实职责清晰的模块化可大幅压低读取半径，但未能闭合重构净收益账。进入最后三篇（第 32–34 篇）时，重点回测代理循环内强推 TDD 与直接押注结果传感器的差别，以及不同档位模型下整套行为型 harness 的成本效益边界。

---

## 第 32–34 篇: 代理环内 TDD、黑板协作与行为型 Harness 成本边界 (2026-12-29)

### 盲区与背景澄清

- **米勒 `7±2` 工作记忆上限**：指人类不靠外部记录时，同一时刻最多能同时端住约 5–9 样东西；Uncle Bob 借此说明逐行 TDD 与极短函数是迁就人类工作记忆的脚手架，AI 不受该上限约束。

- **Ivett Ördög 与 [`habit-hooks/habit-hooks`](https://github.com/habit-hooks/habit-hooks/)**：拥有 35 年编码经验的独立技术教练（[个人主页](https://ivettordog.com/)），[*Augmented Coding Patterns*](https://ai-coding-patterns.dev/patterns/approved-scenarios/) 核心作者；其开源工具 `Habit Hooks` 用 24 个统一坏味道键（18 强制 + 6 建议）归一化多种 linter 报错并替换为重构教练卡片（Python `ruff.jq` 仅映射 7 条规则 ID、TypeScript `eslint.cjs` 仅映射 16 条，`generic` 插件覆盖 16 份通用文案，词表外规则直接透传），附带 `snooze` 棘轮管理旧仓存量债。

- **第 34 篇术语与双循环澄清**：原文「行为型 harness」指挂在 Codex CLI 之外、专盯外部 HTTP/Kafka 接口行为的 OpenAPI/AsyncAPI 契约 + 下游 Mock + Specmatic 套件（不管内部代码质量）；「内循环」供 harnessed 组开发期自检，「外循环」则是两组交卷后共用的 178 项隐藏评测；原文 `unharnessed` 实为裸跑 Codex CLI，而非裸调 HTTP API。

### 核心争论与查证

- **Uncle Bob 2026 年一手原话核实**：查证 2026-02-15 X 原帖（[原帖整理](https://androidmalin.com/2026/08/05/uncle-bob-ai/)）、2026 年 4 月 [Morning Bathrobe Rant: CRAP](https://www.24vids.com/video/morning-bathrobe-rant-crap-p-tw-2047661738456121506) 与 2026-08-19 Matt Pocock 访谈（[访谈提炼](https://www.akafred.com/knowledge/docs/extract-uncle-bob-software-fundamentals-age-of-ai.html)），确切原话围绕 `greater cognition`（超 `7±2`）与 `big short term memory`，核心原则为 `impose values, not disciplines`；同时确认社区以「防需求误读和自洽测试」反驳 Uncle Bob 在无人代理环内同样不成立（代理环内 TDD 照样同源误读）。

- **Habit Hooks 防钻空子独立实证**：据其 README 援引的 [Liina Suoniemi 预注册评测](https://github.com/LiinaSuoniemi/prompt-vs-metric-eval)（18 个真实 Python 函数、每组 90 次试验），裸指标下 `Sonnet 4.6` 真修率仅 5.6%（低于 `Haiku 4.5` 的 28.9%），换成教练文案后两者均达 83.3%。

- **黑板系统与 `Talwrn` 进展**：确认黑板／元组空间底层即共享全局状态，依赖原子原语与调度器防冲突；查证 Giles 博客 [*Talwrn: Laying the foundation*](https://overwatering.org/blog/2026/08/talwrn-laying-the-foundation/)（2026 年 8 月）确认其正尝试把黑板从 Git 抽离为独立协调工具。

- **第 34 篇利益相关与成本边界**：查证 [Specmatic 官方信息](https://linkedin.com/company/specmatic)与[作者背景](https://github.com/steveash/hitchhikers-guide-to-ai-native-engineering/blob/main/source-notes/blog-fowler-jain-are-harnesses-worth-the-cost.md)，确认 Naresh Jain 为 Specmatic 创始人；其实验为单绿地强契约 BFF 样本，账面 `$0.273` 对 `$0.406` 为作者自述排除前期契约编写维护工时与失败返修后的纯生成开销，且未计入多出的约 28 分钟等待延迟。

### 收官与后续追踪

全系列 34 篇精读至此完结（34/34）。下一专项行动：延续《软件设计哲学（APOSD）》与本系列主线，回扫 34 篇中出现的所有作者与提及人名，定向挖掘三类可实用工具、指标或模式库——给代理提供小步及时反馈的机制、防止代码库滑向大泥球的量化度量、帮助人类审阅增量改动与全局依赖／整体架构的审码工具。
