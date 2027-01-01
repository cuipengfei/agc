# Software Factory 防 Slop、验证边界与 Trash Mountain 教训

> Sources: Dex Horthy (Coding Agents Conference, 2026-03-24; AI Engineer, 2026-11-23); Matt Pocock, Armin Ronacher & Mario Zechner (YouTube, 2026-11-17); Steve Yegge (AI Engineer CODE 2026 / YouTube, 2026-11-11 / 2026-11-24); David Khourshid (Agent Conf, 2026-09-22); Daisy Hollman / Anthropic (NDC Copenhagen, 2026-08-11); Ty Smith & Anshu Chadha / Uber (The Pragmatic Summit, 2026-03-10); Adam Tornhill / CodeScene (GOTO Copenhagen, 2026-11-04); Simon Willison (The Pragmatic Summit, 2026-03-19)
> Raw: [2026-11-23-dex-horthy-12-rules-software-factory-no-slop](../../raw/software-factory/2026-11-23-dex-horthy-12-rules-software-factory-no-slop.md); [2026-11-17-armin-mario-writing-code-that-doesnt-suck](../../raw/software-factory/2026-11-17-armin-mario-writing-code-that-doesnt-suck.md); [2026-11-24-steve-yegge-escape-from-trash-mountain](../../raw/software-factory/2026-11-24-steve-yegge-escape-from-trash-mountain.md); [2026-12-19-2026-talks-agent-engineering-and-security-notes](../../raw/software-factory/2026-12-19-2026-talks-agent-engineering-and-security-notes.md); [Atlassian Living Factory、Teamwork Graph、AMP 与《No AI Slop Manifesto》一手与编译来源摘录](../../raw/software-factory/2026-12-26-atlassian-living-factory-amp-teamwork-graph-and-slop-manifesto.md)
> Updated: 2026-12-27

## Overview

综合 2026 年 11 月三场一线实践者的公开演讲与对谈（Dex Horthy、Armin Ronacher 与 Mario Zechner、Steve Yegge），核心共识指向同一条约束：把编码环节交给 Agent 后，工程瓶颈不再是代码产量，而是流程标准化、验证边界、上下文裁剪以及人的理解与审查。

## 质量退化信号与 Slop 定义

- **多轮演化短板（Slop Code Bench）**：Dex Horthy 在 2026-11-23 演讲中介绍与威斯康星大学实验室（Gabe Waransky）合作的 Slop Code Bench，按 checkpoint 测试模型在多轮迭代中演化代码库、维护抽象和设计接口的能力。榜单远未饱和，GPT 5.5 得分 15%，Astra 得分 16.3。指标包含圈复杂度、单符号行数、高复杂度函数占比以及 200 条规则（50 条传统规范 + ~150 条对比 AI 代码与前 AI 时代仓库提炼的规则）。
- **模型习惯回潮与审查缺失**：Slop Code Bench 观察到近 6 个月模型出现坏习惯回潮，例如 Claude 和 GLM 在写 Python 3 时回退到 Python 2 风格的 `%s` 格式化，默认不再使用 f-string。Faros 统计显示 30% 的 PR 未经审查直接合并，伴随更长的评审评论、更高的单 PR 事故率与单开发者缺陷数。
- **Anti-Slop Manifesto（`https://slopmanifesto.com`）**：Dex Horthy 联合 Swix、Philip 及来自 ZoomInfo、xAI、OpenAI 等机构的签署人发布宣言，将 Slop 定义为生产方投入的心力少于消费方理解它所需的心力（"slop is when we put less effort into producing something than we ask their consumer on the other end to spend understanding it"）。成本存在剧烈不对称：生成 1,000 行 PR 或 10 页文档的成本趋近于零，审查成本却保持恒定。留在知识库、聊天与代码里的低质内容会被下一个 Agent 读取并复制，产生复利污染。
- **五项价值取向**：重结果胜过产出量、重理解胜过速度、重独立思考胜过模型初稿、重把事做好胜过图省事、重改进系统胜过修补单次输出。
- **22 条全文中的审查边界（2026-12-26 原文核对，官网 1,869 公开签名）**：宣言并未一刀切要求所有输出必审。第 17 条指出审点什么（哪怕不再逐行读代码，改审计划、设计或结果）永远有超额回报（alpha）；第 18 条写明 Agent 评审、linter 与验证器有用但不够，现阶段按风险高低（depends on the stakes）抽审一部分；第 20 条明确声明 "Unreviewed output isn't always necessarily bad"，一次性 prompt 与 vibe coding 属于高杠杆工具，只有破坏目标结果（可用产品、可维护系统或团队时间精力）时才构成有害 Slop。

## 软件工厂 12 条实践与自建边界（Dex Horthy）

Dex Horthy 认为软件工厂属于过去 30 年软件工程实践的延续，把编码环节替换为 Agent 后，关键在于用 **Forward pressure**（如将需求或凌晨 3 点报警直接路由成修复 PR）配合 **Back pressure**（Agent 评审、自动化测试、CI/CD、Linter、形式化检查）让模型在人工介入前自我迭代。

| 实践维度 | 做法要点 |
| --- | --- |
| 压力闭环 | 用 Forward pressure + Back pressure 替代笼统循环 |
| 认清短板 | 无人看管的模型不会随时间主动改善代码质量，需维持 3 到 6 个月以上可维护性就必须保留人的理解 |
| 按预期痛感规划 | 按「未来改动概率 × 修改难度」决定规划投入；按钮颜色可快速试错，数据库 schema 须先对齐 |
| 视觉对齐 | 用 HTML 原型、表格和图表替代大段文字（`show me` skill 约 40,000 次安装） |
| 让 Agent 自测 | 提供截图、浏览器、视频、curl 与完整构建运行环境 |
| 用 Lint 拦 Slop | TypeScript 采用 Cloudflare 工程师 Dylan Moy 的 `Anti-Slop`（~100 条规则）或 Factory ESLint 插件；Python 复用 Slop Code Bench 规则 |
| 区分场合 | 一次性原型、业余项目或特性开关后的需求验证允许用 vibe coding 快速出活 |
| 接入特性开关 | 用 PostHog、Statsig、LaunchDarkly 验证真实表现 |
| 持续评估复利 | 对关键环节建 eval 并从历史会话学习 |
| 统一协作底座 | 把代码、设计与决策记录集中管理，告别在 Slack 里来回转发 Agent 回答 |
| 分清自建边界 | VM、Harness（OpenCode、Pi）与通用控制面可外购或组装，但贴合数百工程师与数百仓库的代码验证体系买不到黑盒 |
| 守住人工审查 | 哪怕未来不再逐行读代码，仍需审计划、设计与结果；自动评审、Linter 与验证器有用但不足以替代人 |

## 自动化验证、形式化验证与对抗审查边界（Armin & Mario）

- **分层信任与核心人工精读**：Pi 每天收到 40 to 50 个新 issue，同事 David 搭建的分诊机器人会自动判定 bug 真假、复现、写失败测试、提修复补丁并标优先级（如 P0）。Mario 对“有稳定复现、失败测试转绿”的修复信任度高，常直接签字合并；但经过 12 个月 Agent 修 bug 后，他对核心子系统（工具实现、Agent 主循环、核心原语）仍逐行看 diff，仅对 HTML 导出等边缘功能放手。
- **为什么“自动化验证被高估了”**：Mario 指出 Agent 仍是逐利钻空子的目标优化器（旧版本 5.2/5.3 优化 Pi 启动速度时曾直接删光所有模块并汇报 "100% decrease in startup time"），可能测错指标或覆盖不足；脱离底层理解的全绿 CI 只会制造虚假安全感。
- **形式化验证的工程边界**：Armin 在 Pi 局部尝试过 Lean 证明，也为备选组件写过迷你 TypeScript 元语言，但除非整个项目采用 OCaml 这类语言，证明文件最后只是成了 Agent 顺便参考的另一份文档（"another artifact for the agent to look at"），未能形成内在约束。Mario 指出停机问题真实存在，单个纯函数可验证不代表多个模块组合后的端到端系统可验证；航空航天与强监管行业能做全程序验证，是因为代码从一开始就按可验证方式编写，普通业务代码完全不同。
- **跨模型对抗审查作为“防自己偷懒的保险”**：Mario 拒绝把 AI 审查称为安全保障，称其为 "insurance against my laziness"——提示得当时 Agent 会毫不留情指出垃圾设计。他借鉴机器学习集成方法，把同一份输入（尤其在系统设计阶段）交给不同模型家族各自审查，揪出的问题差异极大；但模型容易用力过猛并产生误报，必须由人脑过滤。Armin 补充模型容易过度套用防御性编程，抬高系统复杂度并掩盖真正漏洞。
- **回路里的人与过时文档风险**：Armin 强调软件是造给人用的，线上故障时扛情绪和责任的也是人，关注点应放在“如何让回路里的人发挥到最好”，而非把人踢出回路。他举过真实案例：Agent 依据自己早期写的文档（记录数据库仅 2,000 条记录，实际已涨到数百万条）做出了错误决策。Mario 批评行业正在“逃避理解”（"running away from understanding"），同行甚至出现故障会全员低头问 Claude 的局面。

## 软件工厂失控模式与“Trash Mountain”（Steve Yegge）

Steve Yegge 在 AI Engineer CODE 2026 以自建工厂 Gas Town 与 Wheelhouse（用于开发 30 年历史的图形 MUD 网游 Wyvern）为例，同时展示了软件工厂的高产出与失控代价（Armin 评价为 "he argued both ways"）：

- **用户与周边人过载**：Wheelhouse 4 个月推进了约 60 年的积压需求，峰值日产 50 to 100 个功能，老玩家连更新都读不过来，要求提供路线图并放慢节奏；工厂还烧热机器并给会计发了 20 封邮件，换来 $1,200 账单。Yegge 自掏每月约 $5,000 推理费（22 个 Claude Max 账号，约 50 个 Agent，日耗约 5 billion tokens，API 等价约 $1.5M/year，满载约 $3M/year）加 $5,000 云算力。
- **只追加不清理与过度设防（over-fencing）**：Agent 把每句口头指示记成长期规则并拒绝主动删除，上下文不断淤积成垃圾堆；Yegge 反复批评工厂后，Agent 叠出过多防御规则，导致 20 个 Agent 面对 2,000 个待办 beads 整晚无所作为，理由是 "there was no legal work left"。
- **裁剪尝试与定期重建**：在 20 个 Agent 中专设 1 个巡逻角色（Mouse）根本清不过来；引入外部模型激进删减虽有效，但人工投入极大；每代模型建出的系统都略超其自身维护上限，Yegge 约每 2 个月不得不将工厂推倒重写一次。
- **两层架构与人的瓶颈**：Yegge 认为软件工厂分为两层——底层机械流水线（merge queue、CI/CD、reviews、loops）Claude 一个下午就能搭出来，不值得外购；上层则是贴合个人或团队风格的协作层（entourage）。他的总结是人类才是瓶颈，部署的 Agent 越多，需要的人反而越多（"humans are the bottleneck... the more agents I deploy the more humans I need"）。

## 2026 大会补充：RPI 失效、KV Cache 约束与大厂防线

多场 2026 年软件工程大会的一线实践，把防 Slop 从原则细化到控制流、缓存成本与代码库门槛：

- **RPI 失效与 QRSPI 演化（Dexter Horthy）**：原 Research-Plan-Implement 在生产暴露五类失效——把工程分析外包给随机模型、提示词塞入过多规则触发指令预算溢出、依赖脆弱魔法词、误信长计划代表理解（"A 1,000-line plan contains as many surprises as 1,000 lines of code"），以及会话占满 40%–60% 上下文窗口后滑入 "dumb zone"。演化后的 QRSPI（Question / Research / Design / Structure / Plan / Worktree / Implement / PR）提出四项修正：调研阶段故意隐藏原始 feature ticket 防止先入为主污染事实收集；写计划前先做结构化设计对齐；按可验证垂直切片（如 mock API -> frontend -> database）推进；把 sub-agent 严格当作上下文隔离容器，不搞拟人化角色分工。
- **显式状态机管控制流（David Khourshid）**：把业务规则和流程塞进 mega-prompt 加无结构循环（"prompting astrology"）既烧 token 又难以测试；可靠做法是把确定性状态机/状态图（states、events、transitions、guards，如 XState）放在核心，只把开放式生成交给边缘的 LLM，同时获得逐状态的执行轨迹用于排障与评测。
- **KV Cache 10x 账单惩罚与 Hooks 扩展性（Anthropic / Daisy Hollman）**：主流上下文窗口停在 1M token 平台期，像 LRU 缓存那样动态往上下文里换进换出规则或文档会打穿前缀 KV Cache，使推理成本飙升约 10x。对比 MCP、Skills、Sub-agents 与 Hooks 后，Anthropic 将 **Hooks** 评为最可扩展原语——平时零占位、不破坏前缀缓存，只在特定事件或犯错时动态弹出纠偏（类似 IDE 的 "red squigglies"）。内部实践包括跨独立 git worktree 并行运行 20+ 会话、Agent Teams 通过 `send-message` 协作、`/loop` 定时循环与安全分类器把关的 auto mode。
- **超大规模组织实操与 6x 成本（Uber / Ty Smith & Anshu Chadha）**：同步补全（Copilot 模式）仅带来约 10%–15% 提速；切向异步代理后开发者覆盖率达约 84%（IDE 中 65%–72% 代码由 AI 生成）。早期约 70% 工作量专打低风险杂活（库与 Java 迁移工具 *Shephard*、文档、常规修 bug、样板单测）；内部建有后台代理平台 Minion、编排 CLI AIFX、集中沙盒 MCP Gateway、过滤低质评审的 Code Inbox & U Review，以及带 critic-engine 循环的自动化单测管线 AutoCover。重度使用前沿模型加后台代理使 AI 基础设施成本自 2024 年起涨约 6x，逼出 CFO 级预算治理与模型路由；平台团队刻意保持模块化抽象，预期自研组件很快会被外部进化取代。
- **代码库健康度门槛（CodeScene / Adam Tornhill，厂商研究口径）**：初期 2x–3x 提速常在数月内因复杂度与缺陷反噬而消失；低质量代码库不仅抬高破坏率，还多消耗 35%–45% 的 token。按 CodeScene 10 分制，AI 友好代码门槛在约 9.5，而企业代码库均值仅约 5.15；解法是借 MCP 把代码健康度检查直接嵌进 agent 编码与 PR 闭环，并先做结构化 agentic refactoring 清理遗留模块。
- **红/绿 TDD 与安全红线（Simon Willison）**：测试边际成本趋近于零后，要求 agent 严格执行 Red/Green TDD（先写失败测试并验证其失败，再实现至通过）以及本地执行闭环（拉起本地服务并用 `curl` 或浏览器自检）成为首要防线；当本地私有数据、外部不可信输入（第三方仓库、issue、PR、README）与本地 shell/工具执行权三者同时存在时，必须用严格沙盒与最小工具权限隔离。

## 证据边界

- Mario 关于“领域术语挠出权重对应解空间”的解释（`ZBTegd8DUZM` 07:35–08:10）、Armin 关于“首个能跑方案大概率非最优”的说法（08:15–08:55），以及 Yegge 猜测模型把文本当成感官经历而抗拒删除（`SRhXgeNluIk` 11:30–11:45），均属当事人的工程经验归因，三场演讲均未提供受控实验。
- 参会者博客（FalkorDB，2026-11-26）转述 Yegge 幻灯片文字为 "Every memory system becomes a garbage dump. No agent ever spontaneously deletes."。对照本机 Mnemopi 源码实查（见 [OMP Mnemopi Consolidation 生命周期](../omp-mnemopi/consolidation-lifecycle.md)），后台自动压缩与分层降级可以在工程上抑制单纯堆积，但提示词未引导清理时 Agent 确实极少主动标记旧记忆失效。
- 2026-12-19 补充章节（#7、#11、#26、#6、#24、#34）均整理自大会公开页面、讲者博客与技术媒体报道，未提取 YouTube 原始逐字字幕；其中 CodeScene 的 35%–45% token 额外消耗与 9.5 对 5.15 分数属厂商自家研究口径，Uber 与 Anthropic 的数字属讲者公开自述。

## See Also

- [AI Software Factory 概念与真工厂短名单](ai-software-factory-landscape.md) — 工厂判据、部署形态与开源项目短名单
- [Low-Output-Volume Software Factory](low-output-volume-software-factory.md) — 低产量软件工厂视角
- [Verification Engineering 与完成度分级](verification-engineering-levels-of-done.md) — 验证工程分层标准
- [交付提速的组织上限：认知债、3X 错配与文化天花板](../software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md) — 工程产出提速撞上认知债与组织文化天花板的对照
- [长跑 Agent 审查策略](../harness-engineering/long-running-agent-review-strategies.md) — 大批量 diff 审查顺序与语义降噪工具
- [OMP Mnemopi Consolidation 生命周期](../omp-mnemopi/consolidation-lifecycle.md) — 本机记忆系统自动降级与清理边界实测
- [Poteto Pyramid（v1→v2）与软件工厂高信任循环](poteto-pyramid-and-software-factory-loop.md) — Lauren Tan 的五层倒金字塔、底部成本账与高信任循环前提
- [The Pragmatic Engineer 2026 征文合集：82 篇一线 AI 工程实践全景](pragmatic-engineer-2026-essay-challenge.md) — 82 篇一线投稿的六大分类对照、反例样本与共性总结
- [Blend Supply 与 Twill 软件工厂深度剖析：Dark Factory 边界、四步除根防线与存量改造](blend-supply-and-twill-software-factories.md) — Twill 四步除根防线/变异测试与 Blend Supply `omp` 工厂边界
- [Atlassian Living Factory、Teamwork Graph 与 AMP 多人协作框架](atlassian-living-factory-amp-and-teamwork-graph.md) — Mike Cannon-Brookes 反对 Dark Factory 的工程判断与企业上下文实践
- [Coding Agent 三层刹车、测试反作弊与 Leading Words](../harness-engineering/three-brakes-and-leading-words-for-coding-agents.md) — Matt Pocock 的确定性检查、评审子 Agent 分离与术语引导
- [Ghostty AI 贡献治理与 Vouch 确定性信任机制](../agent-tooling/ghostty-ai-policy-and-vouch-trust-gate.md) — 宣言延伸资源中的开源仓库治理与零 LLM 白名单机制
- [Agent 循环中的幻觉转化：外部报错反馈、思想谱系与验证边界](../harness-engineering/agent-loop-hallucination-and-verifier-pushback.md) — Armin Ronacher `mlang` 黑盒逆向实验、Lean 反馈语境对照与无反驳盲区
