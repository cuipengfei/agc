# Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册

> Sources: Local `~/.claude/CLAUDE.md` & `~/.agents/.skill-lock.json`, 2026-10-24; Microsoft Research & Salesforce Research (`arXiv:2505.06120v1`), 2025; Meta AI S2A (`arXiv:2311.11829`) & CoVe; skills.sh ecosystem pages, 2026-10-24; Wikipedia `WP:AIDISCLAIMER`、Graphite Research AI Tells、The Strategic Linguist、LessWrong `n=900` 实验, 2026-10-25; 本机全局 Skill 来源记录与用户批注, 2026-10-25; 用户批准的验证条款, 2026-10-25; 三轮 Plannotator 批注与重排定稿, 2026-11-14; OpenAI GPT-6 Astra 提示词指南与 Rethinking skills 博客, 2026-09; 本机 `manifest.json`、`./pull.sh` 与 unittest 实测, 2026-11-21; Herdr 标签栏左对齐提问事故, 2026-11-24; 本机规则文件编码外置、外部路径偏好与 RuleRefactorLossAudit 两轮审查（commit `6422818`）, 2026-12-13; 本机会话记录与 coding-rules.md 报错及诊断日志条款增补, 2026-12-15; 语用学/HCI/LLM 对齐文献检索、45 会话过密审计与人话重构（commit `b777186a61`）, 2026-12-24; 全局规则两轮重构、词表分级方案 A 与 GlobalRulesLLMJudgeV2 复审（commit `f3e0464ca2`）, 2026-12-27；本机三轮 copilot-api-chat/gemini-4-neon 直调 A/B 测试、Plannotator code review 与 WATCHDOG.md 行号同步，2026-12-28
> Raw: [Agent 多轮表达一致性规则、外部研究与 CLAUDE.md 最终定稿摘录](../../raw/harness-engineering/2026-10-24-claude-md-expression-rules-and-multi-turn-study.md); [「不能证明」免责句式的禁令与 Best Guess 替代规则](../../raw/harness-engineering/2026-10-25-cannot-prove-ban-and-best-guess-rules.md); [不确定性写法条款：缺少什么与下一步确认](../../raw/harness-engineering/2026-10-25-uncertainty-wording-clause.md); [表达规则复刻的 Skill 依赖与来源记录](../../raw/harness-engineering/2026-10-25-expression-skill-dependency-sources.md); [按任务类型与授权范围选择验证方式](../../raw/harness-engineering/2026-10-25-task-scoped-verification-rule.md); [防御式免责表达的治理与规则强化](../../raw/harness-engineering/2026-11-05-anti-cya-disclaimer-governance.md); [主代理与 Advisor 共用的反免责表达标准](../../raw/harness-engineering/2026-11-05-shared-anti-cya-checklist.md); [CLAUDE.md 三轮 Plannotator 批注的重排与定点定稿](../../raw/harness-engineering/2026-11-14-claude-md-reorg-and-annotation-refinements.md); [CLAUDE.md 定稿全文快照（2026-11-14）](../../raw/harness-engineering/2026-11-14-claude-md-final-snapshot.md); [CLAUDE.md 的 GPT-6 反模式硬化与仓库内复刻路径](../../raw/harness-engineering/2026-11-21-claude-md-gpt6-hardening-and-repo-replication.md); [Herdr 标签栏左对齐提问被扩大成源码修改](../../raw/harness-engineering/2026-11-24-herdr-tab-bar-question-overexecution.md); [重述触发范围收窄与输出格式规则新增](../../raw/harness-engineering/2026-11-29-restatement-scope-narrowing-and-output-format-rules.md); [agy 全局规则加载、尺寸上限与软链接实测](../../raw/ai-coding-agents/2026-12-02-agy-global-rules-loading-and-budget.md); [全局 CLAUDE.md 反模式审计、优先级重排与活人感改写](../../raw/harness-engineering/2026-12-08-claude-md-antipatterns-and-instruction-precedence.md); [WATCHDOG.md 体量压缩与发送路径闭合](../../raw/harness-engineering/2026-12-08-watchdog-compaction-and-send-path-closure.md); [全局 CLAUDE.md 与 WATCHDOG.md 编码规则外置、@ 导入实测与可读性审查](../../raw/harness-engineering/2026-12-13-claude-md-watchdog-split-and-at-import.md); [全局 coding-rules.md 补齐静默吞错与诊断日志条款](../../raw/harness-engineering/2026-12-15-coding-rules-error-and-logging-clauses.md); [全局 CLAUDE.md 英文工程术语规则与 WATCHDOG.md 按 OMP 19.7.0 重构实录](../../raw/harness-engineering/2026-12-16-claude-md-terms-and-watchdog-omp-19-7-rewrite.md); [全局规则体系重构、人话改写规律与 45 会话过密回复实测摘录](../../raw/harness-engineering/2026-12-24-rule-system-redesign-human-talk-and-density-audit.md); [全局规则两轮重构、词表分级方案 A 与 GlobalRulesLLMJudgeV2 复审实证摘录](../../raw/harness-engineering/2026-12-27-global-rules-overhaul-and-judge-v2-audit.md); [CLAUDE.md 防密文规则三轮真实模型 A/B 测试记录](../../raw/harness-engineering/2026-12-28-claude-md-density-rule-empirical-ab-testing.md)
> Updated: 2026-12-28

## Overview

在复杂技术问答与多轮澄清中，LLM/Agent 常因换讨论对象不换代词、混用不同分类标准、漏掉结论前提、跨组件动作断链、新概念不交代来路、比较时拿共同点充当优势，以及重述触发范围过宽导致常规批注也重发全文，使读者难以建立一致心智模型。另有第 8 类由 2026-10-25 批注归纳的反模式：用「不能证明 X」的免责句替代判断。本文记录这 **8 类表达问题**、外部多轮对话退化研究与 `skills.sh` 生态对标，并给出 `~/.claude/CLAUDE.md`（同步至 `~/.omp/agent/AGENTS.md` 与 `~/.codex/AGENTS.md`）的复刻路径：仓库内 `claude/CLAUDE.md` 直接复制、旧快照重放后套 2026-11-21 硬化补丁、以及面向 431 行基线的历史定点补丁，另附前置 Skill 安装清单。当前文件为 94 行、19,688 bytes（2026-12-08 重写，见下文「结构重排、四级优先级与活人感改写」）；本节其余小节保留 351 行时期的历史记录。

## 八类导致读者困惑的表达模式与覆盖映射

下表汇总从实战批注中提炼的 8 类通用模式、本机已安装 Skill 原文的真实覆盖范围，以及 `~/.claude/CLAUDE.md` 常驻规则补齐的空白：

| 序号  | 表达混乱模式                                                                                     | 本机已安装 Skill 原文直接覆盖项                                                                                                   | `CLAUDE.md` 常驻规则直接补齐的空白                                                                                                            |
| ----- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | **更换讨论对象，却继续使用相同指代**（“它/这里/这种方式”暗中换了对象或前提，不打招呼）           | `technical-writing`（代词指向唯一明确对象）、`asd-ste100`（一物一名）、`iso-24495`（术语一致、指代明确）、`no-bs`（禁同义词轮换） | **常驻第 1 条**：换了对象、场景或前提必须直接说清楚；多对象交替出现时用名字或小标题分开。                                                     |
| **2** | **把不同分类标准混在一组说明里**（方法、保存位置、触发时机混列，分不清是互斥方案还是可组合侧面） | 无直接命中的 Skill（`writing-shape` 与 `technical-writing` 仅要求列表语法/逻辑并列，`iso-24495` 要求一段一主题，属间接辅助）      | **常驻第 2 条**：同一组分类只按一个标准分；不同标准的分类分开讲，写明哪些能同时成立、哪些只能二选一、哪些是先后步骤。                         |
| **3** | **省略前提，把有条件的结论写成普遍结论**（前面说“不用”，后面说“必须”，适用条件隔几段才补）       | `iso-24495`、`asd-ste100`、`technical-writing`（条件前置、保留适用范围）、`no-bs`（缩短篇幅保留条件与证据）                       | **常驻第 3 条 + 事实与判断陈述协议第 4 条**：写“必须/不用/自动/默认”时当场带上对谁、什么情况下、在哪一步成立；专门核对“都、必须、不用、任何”等全称词。 |
| **4** | **罗列零散动作，没连成完整过程**（只提生成、返回、保存，缺交接方与状态变化）                     | `technical-writing`、`asd-ste100`（主动语态、写明执行者、步骤编号）、`talk-behavior`（讲清流程输入输出与数据流）                  | **常驻第 4 条**：多方处理时按顺序写清谁拿到什么、做了什么、交给了谁、下一步怎么接着用，以及存放位置与状态变化。                               |
| **5** | **在功能、流程和内部机制之间乱跳，新概念不交代来路**                                             | `talk-behavior`（控制讲解层次，默认不下沉代码实现）、`writing-shape`（后文依赖概念须先介绍）、`no-bs`（陌生术语用一句普通话解释） | **常驻第 5 条**：提起新概念、内部机制或实现细节时，先说它用来解释前面哪个问题。                                                               |
| **6** | **要求比较差异，回答却列两边都有的共同特点**                                                     | 无直接命中的 Skill（`no-bs` 要求先比较证据、给明确倾向，`technical-writing` 要求说明取舍，均未直接规定区分共有能力与增量差异）    | **常驻第 6 条**：放在同一套条件和标准下比；两边都有的能力直接说都有；讲优势必须写清相对谁多了什么、什么情况下有用、代价是什么。               |
| **7** | **重述触发范围过宽，常规批注也触发整篇重述**（规则把「补内容」或 `annotation feedback` 当作整篇重写的触发条件） | `restating-complete-answers`（原 `description` 把 `annotation feedback` 列为触发；现收窄为 advisor 打断或自身答错） | **常驻第 7 条**：仅在被 advisor 拦截打断，或上一条回答存在事实、前提、逻辑错误而必须带完整上下文重写时整篇重述；常规局部追问、单项澄清、批注指令执行直接针对变更点作答。 |
| **8** | **用「不能证明 X」的免责句替代判断**（普通命令结果被写成「这证明了……」，或在事实后追加「不代表所有场景/所有客户端/未来调用都成立」） | `humanizer` §9、`no-ai-slop`、`natural-writing` 已覆盖词级过度限定与知识截止免责；`unslop` 覆盖抽象黑话与空洞修饰 | **事实与判断陈述协议**：硬性禁用否定式免责句式，改为「当前最佳猜测／最佳解释 + 下一步怎么验证得更准」；普通结果直说结果；不确定性写成「缺少什么 + 下一步怎么确认」，事实后不追加泛化免责。 |

## 2026-11-29：第 7 条的触发范围收窄与输出格式规则

第 7 条原题为「补内容或改错后，整篇回答要自洽」，把「补内容」与「改错」并列为触发条件。技能 `restating-complete-answers` 的 `description` 原文把 `annotation feedback` 列入触发。两处都是常驻上下文文本，宽度决定了每次批注都进入整篇重述分支，本次会话表现为多轮局部批注都触发整篇重发。

收窄后的第 7 条只保留两类触发：被 advisor 拦截打断，或上一条回答存在事实、前提、逻辑错误而必须带完整上下文重写。技能 `description` 同步改为 `Use only when interrupted by an advisor or correcting a wrong prior answer that requires full context`。常规局部追问、单项澄清、批注指令执行与独立新信息，直接针对最新问题或变更点作答。

同轮在 `### 句式` 中新增两条输出格式规则：Markdown 表格单元格只放简短的值、标签或单句要点，禁止在面向用户阅读的输出中使用 `<br>` 换行；段落、表格、列表与代码块之间留出空行，单段控制篇幅，大段内容按主题分段。

`~/.claude/CLAUDE.md` 修改后 351 行，仓库副本 `claude/CLAUDE.md` 同为 351 行。`~/.omp/agent/AGENTS.md` 与 `~/.codex/AGENTS.md` 的 `readlink -f` 输出均为 `/home/cpf/.claude/CLAUDE.md`。

> **Status: Outdated**（2026-12-08）：此处 351 行、38,122 bytes 的记录已被覆盖。当前文件为 94 行、19,688 bytes，`agy` 的 24,000 bytes 截断问题随之消失。旧数字保留用于对照。

## 外部学术研究与 `skills.sh` 生态对标

### 1. 多轮对话退化研究与相关检查技法

- **《LLMs Get Lost In Multi-Turn Conversation》（Microsoft Research & Salesforce Research, `arXiv:2505.06120v1`）**：
  - 在 `200,000+` 场对话、15 个主流模型上实测发现：同一任务从单轮完整指令拆为多轮逐步给信息时，平均准确率从 **90%** 降至 **65%**（跨 `6` 个生成任务平均相对下降 **39%**）。
  - 记录了 4 项具体失误：① **过早作答（Premature Answer Attempts）**：前 20% 轮次就给方案的平均得分仅 `30.9`，后 20% 轮次才给方案的得分为 `64.4`；② **死守前序尝试打补丁导致答案膨胀（Answer Bloat）**：多轮最终答案比单轮长 **20%–300%**（即使拿满 `100` 分的正确 Python 代码也比单轮长 `27%`）；③ **过度关注最后一轮、遗忘中段条件**：在 `8` 轮摘要引用实验中，第 `8` 轮文档引用率（**20%**）是第 `2`、`3` 轮（**8%**）的 **2.5** 倍；④ **回复越冗长表现越差**：在 `6` 个任务中的 `5` 个上，助手回复最短的五分之一会话比最长的五分之一会话得分高 **10%–50%**。
  - **其余模式的边界**：该论文验证了多轮修补膨胀与中段条件遗忘；至于分类维度混写、比较只列共同点等模式的普遍发生频率，目前尚无同类的定量基准实验（普遍程度未验证）。
- **相关论文技法与本会话归纳的轻量检查动作**：
  - **System 2 Attention (S2A, `arXiv:2311.11829`)**：论文原方法是通过重写输入上下文以仅保留相关内容、去除无关或误导部分；我们在 `CLAUDE.md` 第 7 条借用了这一思路，加入重写前先分清哪些前提还成立、哪些旧说法已经作废、不在作废的旧草稿上贴补丁的轻量检查动作。
  - **Chain-of-Verification (CoVe)**：论文原方法为四步验证（生成初稿 → 针对初稿断言拆出核查问题 → 独立回答核查问题 → 修正定稿）；考虑到 LLM 流式生成最终回复时无法把已吐出的正文收回重读，我们在 2026-11-14 删除了独立的 `### 发送前检查` 小节，将该核查点并入《事实与判断陈述协议》第 4 条，对“都、必须、不用、任何”等全称说法核对对应的版本、系统、数据或适用范围。
  - **显式实体与数据流检查法（本会话归纳的实用做法，非独立论文技法）**：开头固定实体唯一名称，跨组件传递按顺序写清谁拿到什么、做了什么、交给了谁、存放在哪（对应 `CLAUDE.md` 第 1、4 条）。

### 2. `skills.sh` 外部表达与结构类 Skills 盘点（为什么无需额外安装）

2026-10-24 核查 `skills.sh` 上的 4 组外部同类 Skills，本机均无需额外安装：

| 逻辑分组与外部 Skill                                                                                          | 仓库 (`owner/repo`)                                                                                                     | `skills.sh` 安装量            | GitHub Stars      | 核心机制与本机不重复安装的理由                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **第一组：动笔前文档分型（Diátaxis）**<br>`docs-style` / `explanation-docs` / `howto-docs` / `reference-docs` | `existential-birds/beagle`                                                                                              | `171` / `142` / `129` / `114` | `84`              | 用 Action vs Cognition、Acquisition vs Application 将文档分为 Tutorial、How-To、Reference、Explanation 四类，禁混写。偏重整套软件文档；日常问答的层次控制已由 `talk-behavior` 与 `CLAUDE.md` 第 5 条覆盖。                                                                              |
| **第二组：顶层金字塔结构（Minto / BLUF）**<br>`think-pyramid-principle` / `minto` / `pyramid-principle`       | `product-on-purpose/thinking-framework-skills`<br>`olelehmann1337/claude-skills`<br>`escherize/pyramid-principle-skill` | `12` / `6` / `2`              | `20` / `18` / `1` | `pyramid-principle` 指出让 LLM 第一个 token 直接输出结论会导致准确率从 `~47%` 降至 `~33%`，要求先在隐藏 `<thinking>` 自底向上推理再输出 BLUF，并用 Read-titles test 检查动词标题；`minto` 固定输出 HTML 诊断文件。日常所需的结论先行与维度命名已由 `no-bs` 与 `CLAUDE.md` 第 2 条覆盖。 |
| **第三组：轻量技术解释消歧**<br>`ste` (Clear Technical English)                                               | `23jmo/jmo-skills`                                                                                                      | `64`                          | `142`             | 要求指明执行组件、前后依赖的想法用连贯 prose 而非孤立列表、分离已确认行为/假设/建议。核心要求已由本机 `technical-writing`、`asd-ste100`、`talk-behavior` 与事实性陈述协议覆盖。                                                                                                         |
| **第四组：读者分流门禁**<br>`clarity`                                                                         | `flowcopilot/skills`                                                                                                    | `3`                           | —                 | 按人类读者 vs Agent 读者分流，内部直接打包调用 `writing-for-agents`、`technical-writing`、`how`、`why`（本机均已安装原版）。                                                                                                                                                            |

### 3. 2026-10-25 追加：免责句式与纠偏式表述的外部观察

以下来源均为本会话直接读取原文。

- **Wikipedia `WP:AIDISCLAIMER`**（`https://en.wikipedia.org/w/index.php?title=Wikipedia:Signs_of_AI_writing&action=raw`）：把「关于来源可得性与建议用法的限定声明」列为常见 AI 写作特征；Mid-2026–present 段落记录了 `"...does not by itself establish..."` 一类句式，以及关于「preserved」「retained」信息与「avoided」错误的程序性陈述。
- **Graphite Research AI Tells**（`https://graphite.io/five-percent/research/ai-tells`，2026-09-16；`…/ai-tells-gemini-4-argon-update`，2026-10-21）：样本为 `10,000` 篇人类文章与 `90,000` 篇 AI 文章。测得 AI 讲「某事物不是什么」的频率约为人类的 `12` 倍，`not necessarily` 为 `18x`，`may provide` 为 `36x`，`distinction matters` 在人类样本中为 `0` 次。这组数字是文本频率测量，不解释生成原因。
- **Rebecca Wicker, The Strategic Linguist**（`https://thestrategiclinguist.substack.com/p/when-hedging-has-nothing-to-do-with`）：区分两种限定。一种交代具体的认知状态，例如还没看到哪份材料；另一种是披着限定外衣的免责声明，作用是保护发言者，而非传达证据强度。
- **LessWrong `Demands Are All You Need`**（2026-02-06，`n=900`）：`3×2×3` 实验中，提高指令祈使程度后，主观题 hedging 从 `M = 2.38` 降到 `M = 0.43`（`Cohen's d = 2.67`）。论文 Table 7 另记录一个个案：hedging 从答案之前迁移到答案之后。由此得到一个候选解释：提示词把限定推到句尾。检验方法是用强祈使与弱祈使两种提示词各生成同类问题，比较句尾限定的数量与位置，看这个解释是否适用于本会话的输出。

`skills.sh` 上的去 AI 腔候选（页面当前显示值）与本机已装项高度重叠：

| Skill | 仓库 | 页面显示安装量 | GitHub Stars | 处理 |
| --- | --- | --- | --- | --- |
| `@unslop` | `cursor/plugins` | `27.7K` | `13.9K` | 与本机 `backnotprop/pstack@unslop` 内容高度重叠，属不同仓库的候选，未验证同名安装会互相覆盖；不新装 |
| `@stop-slop` | `hardikpandya/stop-slop` | `18.0K` | `18.3K` | 吸收两条规则：不用 `every`／`always`／`never` 承担模糊论证；陈述事实后跳过软化、辩解与免责。不新装 |
| `@unslop` | `backnotprop/pstack` | `6.4K`（CLI 搜索显示 `6.3K`） | — | 本机已安装 |
| `@unslop` | `theclaymethod/unslop` | `4.2K` | — | 吸收一条规则：周围文字已交代冲突与不确定性时不再追加编辑。不新装 |

---

## 2026-11-21：GPT-6 反模式硬化与仓库内复刻路径

改动来自两项依据：OpenAI 在 `GPT-6 Astra` 提示词指南与 `Rethinking skills and prompts for GPT-6 Astra` 中记录的指令交叉触发（旧模型的强制自证小结、每步 checkpoint、报备未执行检查，在 GPT-6 上放大成宣布顺从、反向报备与半途停工），以及用户批注与拍板。

`~/.claude/CLAUDE.md` 从 378 行降到 344 行，变更如下：

- **删除**：`### 1.1`–`### 1.3` 三个 karpathy 小节（末尾「karpathy 证据」小结、sub-agent 强制附加条款）、`### 2.4` 每步 checkpoint 流水账、`### 2.5` 独立小节（并入 `### 2.4`）、`“看起来无关”是危险信号。`、`如果你不理解代码为什么这样组织，先问清楚或继续查证，再写。`
- **句式**：新增中英逐词对应的机械总结标签与自问自答封禁（`Bottom Line:`、`Conclusion:`、`In short:`、`The simplest mental model is:`、`Question? Answer.`、`Why does this matter? Because...`），新增 Prose-First 段落要求与反向报备/内部推理简写禁令。
- **用词**：新增中英逐词对应的 slop 词封禁（`delve`、`foster`、`leverage`、`promote`、`tapestry`、`pivotal`、`testament`、`underscores`、`it's worth noting`、`what's important is`、`importantly`、`genuinely`、`really/truly`）与生造连字符复合词封禁（`exact-head checks`、`editorial-row layouts`）。
- **交互模式**：原「禁止居高临下的语气」扩为「说教与临床/道德框定」，新增「禁止死抠字面挑刺与强行改写原意」。
- **Goal-Driven**：改为静默遵守，禁止在正文宣布「我已遵守某规则」。
- **Karpathy 协议**：合并为一节，保留前置加载，取消末尾自证小结；与 skill 第 1 节「不确定就停下提问」冲突时以 2.2 节为准。
- **2.2**：改名「写之前先读与行动边界」，补入复用优先、禁止单次 helper 与防御性归一化函数、`strictly out of scope` 越权防线、Bias Towards Action。
- **2.3**：新增按需收敛的测试范围条款。
- **2.4**：只报实际跑过的检查，禁止罗列未执行的无关检查与跳过项。

`~/.omp/agent/WATCHDOG.md` 同步补入五类审查锚点：意图漂移段的字面挑刺/强行改写原意与半途停工，blocker 段的欺骗性汇报，concern 段的意图柔化与重复输出，nit 段的中英逐词 slop 文风，以及硬性禁令第 6 条改为只报实际执行过的检查。

仓库内复刻路径：`~/.claude/CLAUDE.md` 原先不在 `manifest.json` 覆盖范围，新增 `claude-rules` 条目（`source: ~/.claude/CLAUDE.md`，`repo: claude/CLAUDE.md`，`protected: true`）。`pull` 后仓库副本与来源逐字节一致，脱敏无命中。新机器执行 `cp claude/CLAUDE.md ~/.claude/CLAUDE.md`，再重建 `~/.codex/AGENTS.md` 与 `~/.omp/agent/AGENTS.md` 两个 symlink。`~/.claude/` 其余文件（`RTK.md`、`MEMORY.md`、`CLAUDE-omc.md`、`.credentials.json`）不在同步范围。

## 新机器复刻指南（`~/.claude/CLAUDE.md` 全文覆盖与定点补丁）

在另一台机器 clone 本仓库后，按以下 4 步即可复刻本套表达规则与 Skill 体系：

### 步骤 1：安装前置全局 Skills

根据实际启用的表达规则安装对应 Skill。完整复刻本文所列调用时，使用以下 11 项清单；其他用途的 Skill 不在本指南依赖范围内。`restating-complete-answers` 的当前来源为 `cuipengfei/prompts`，路径为 `skills/restating-complete-answers/SKILL.md`。

```bash
npx skills add -y -g https://github.com/danyuchn/iso-24495-skill --skill iso-24495
npx skills add -y -g https://github.com/danyuchn/asd-ste100-skill --skill asd-ste100
npx skills add -y -g https://github.com/backnotprop/pstack --skill technical-writing
npx skills add -y -g https://github.com/mattpocock/skills --skill writing-shape
npx skills add -y -g https://github.com/cuipengfei/prompts --skill talk-behavior
npx skills add -y -g https://github.com/cuipengfei/prompts --skill no-bs
npx skills add -y -g https://github.com/cuipengfei/prompts --skill restating-complete-answers
npx skills add -y -g https://github.com/blader/humanizer --skill humanizer
npx skills add -y -g https://github.com/petergyang/no-ai-slop --skill no-ai-slop
npx skills add -y -g https://github.com/backnotprop/pstack --skill unslop
npx skills add -y -g https://github.com/cuipengfei/prompts --skill natural-writing
```

### 步骤 2：确认跨 Agent 共享规则 Symlink

确保 `~/.claude/CLAUDE.md` 为唯一实体文件，且 Codex 与 OMP 的全局规则文件指向它：

```bash
ln -sfn ~/.claude/CLAUDE.md ~/.codex/AGENTS.md
ln -sfn ~/.claude/CLAUDE.md ~/.omp/agent/AGENTS.md
```

### 步骤 3：写入 `~/.claude/CLAUDE.md`

两条路径按目标机器现状选择。

**路径 A（推荐，全文覆盖）**：clone 本仓库后执行 `cp claude/CLAUDE.md ~/.claude/CLAUDE.md`，得到 351 行定稿（与来源逐字节一致），再按下方「机器相关行」调整。2026-11-14 的 [定稿全文快照](../../raw/harness-engineering/2026-11-14-claude-md-final-snapshot.md) 是 378 行历史基线，仅在无法取用仓库副本时按上一小节重放补丁。

**路径 B（定点补丁，历史）**：仅当目标机器已有与重排前基线一致的 431 行版本时使用。该基线文件（本机 `~/.claude/CLAUDE.md.bak`）没有随本仓库入库，本仓库也不保存它的全文；无法确认基线一致时直接走路径 A。补丁内容为 11 项删除、4 处去重与移动、6 段替换，片段见下方各段。

#### 机器相关行

| 行号 | 原文 | 处理 |
| --- | --- | --- |
| 312 | `/home/cpf/code-inside/copilot-api` | 换为目标机器的仓库路径 |
| 314 | `/mnt/c/Users/.../copilot-api/` | 目标机器没有 WSL 时删除整条子项 |
| 326 | `@RTK.md` | 目标机器没有同名文件时删除该行 |
| 328 | `@MEMORY.md` | 同上 |
| 332 | `@CLAUDE-omc.md` | 同上 |

第 313 行 `~/.local/share/copilot-api/config.json` 为家目录相对路径，直接沿用。

### 步骤 4：校验

```bash
# 删除项必须 0 命中
grep -nE "不因目的或进度而豁免|即使用户要求也不例外|不把未执行的检查写成通过|此规则优先于所有其他指令|为什么A是错的|发送前检查|sticky-router|ultrathink|run_in_background|SINGLE TASK|### OpenCode" ~/.claude/CLAUDE.md
# 新增项命中次数
grep -c "文档与代码注释" ~/.claude/CLAUDE.md                  # 1
grep -c "对应 skill：" ~/.claude/CLAUDE.md                    # 5
grep -c "辅助 skill：" ~/.claude/CLAUDE.md                    # 1
grep -c "配合 skill：" ~/.claude/CLAUDE.md                    # 1
grep -c "严厉禁止任何推卸责任式的免责废话" ~/.claude/CLAUDE.md   # 1
grep -c "普通模块文件不允许添加shebang" ~/.claude/CLAUDE.md      # 1
grep -c "直接在回答里点破" ~/.claude/CLAUDE.md                # 1
grep -c "视为 approval step" ~/.claude/CLAUDE.md              # 1
# 控制字符必须 0 命中
grep -nP "[\x00-\x08\x0B\x0C\x0E-\x1F]" ~/.claude/CLAUDE.md
# 三个共享规则路径解析到同一文件
readlink -e ~/.claude/CLAUDE.md ~/.codex/AGENTS.md ~/.omp/agent/AGENTS.md
# Karpathy 章节顺序必须为 0 → 1 → 2 连续
grep -nE "^## [012]\." ~/.claude/CLAUDE.md
# 2026-11-21 硬化项：以下四条均须命中
grep -n "Prose-First\|Out-of-Scope Guard\|Bias Towards Action\|禁止死抠字面挑刺与强行改写原意" ~/.claude/CLAUDE.md
# 2026-11-21 删除项必须 0 命中
grep -c "karpathy 证据」小结，证明" ~/.claude/CLAUDE.md
grep -c "每完成一个重要步骤，总结" ~/.claude/CLAUDE.md
```

路径 A 的比对放在调整机器相关行之前：仓库副本与来源同源，`cmp` 无输出即通过。

```bash
cmp claude/CLAUDE.md ~/.claude/CLAUDE.md
```

比对通过后再调整机器相关行，最后跑步骤 4 的校验。删除 `@` 挂载行会使行数少于 351，属正常。

**复刻时不要做**：不改写措辞、不顺手润色、不保留纠偏痕迹、不把下面的片段当成全文。以下片段是路径 B 的补丁素材；全文以仓库副本 `claude/CLAUDE.md` 为准。

**首句与全局范围说明**

```markdown
# 用户级共享规则

每次回复以「兄台，久候了。」开头。用户每次在消息中提到 CLAUDE.md 或 AGENTS.md 时，必须重新读取当前宿主加载的用户级规则文件，即使之前已经读过。

> 这是用户级全局配置，对所有项目生效。项目特定规则应放在项目的 AGENTS.md 中。
```

**验证要求与 Approval-Step Rule：`### 工作流程` 末尾两条**

仅更新 `### 工作流程` 末尾的验证条款与并入的 `Approval-Step Rule`（已删除重复的末尾半句「，不把未执行的检查写成通过」以及重复的 `### Sub-Agent 调度原则` 小节）：

```markdown
- 对于已获授权的实现或修改，必须完成与改动相匹配的验证并处理发现的问题。代码功能应运行相关测试并验证实际行为；文档、规则和 skill 文案应检查内容、格式、引用与示例一致性。对 skill 文案进行真实模型调用、付费 API 实验、压力测试或对照抽样，须经用户明确授权。验证结果按实际执行的项目报告。
- **Approval-Step Rule**: 凡是会对外部系统、真实用户、生产数据、第三方服务或持久状态产生影响的动作，视为 approval step，而非普通执行步骤；除非用户已明确授权该具体动作，否则先停在待批准状态。
```

复刻后，确认验证条款在用户级源文件中只出现一次，并与上方文本逐字一致。用 `readlink -e ~/.claude/CLAUDE.md ~/.codex/AGENTS.md ~/.omp/agent/AGENTS.md` 核对源文件及两个共享链接，三个路径应解析至同一文件。

**`### 2.5`：完成与验证结果报告**

```markdown
### 2.5 如实报告当前任务的完成与验证结果

完成情况按用户要求和当前任务的验收标准说明。已完成的事项直接报告；必要步骤尚未完成时，点名缺少的步骤及其影响。

验证结果分别写明实际执行的检查、通过或失败的结果，以及检查中的跳过项。当前任务要求但尚未执行的检查，写明原因及其影响；报告范围限定在当前任务，不列举无关检查。

尚未验证的解释按推断表述，依据与影响写在对应判断旁。
```

**Karpathy 证据条款：`### 1.2` 最后一项**

```markdown
- 证据只列本次实际应用的准则，并写清对应的动作和结果；每项证据都来自本次实际执行的工作。
```

**表达 Skill 调用：按问题类型分组**

```markdown
#### 别让 skill 改掉当前任务

用户问什么、要什么格式，就按用户的要求交。借用 skill 里的表达原则时，保留当前回答需要的解释、条件和证据。

skill 里自带的只交改写稿、逐段确认、写文件等流程，只有用户真让你做这些事时才走。读了 skill 不代表用户多授权了别的动作。

- 名称、条件与过程：`technical-writing`、`iso-24495`、`asd-ste100`、`talk-behavior`。
- 结构、勘误重述与直接判断：`writing-shape`、`restating-complete-answers`（仅限 advisor 拦截或自身答错需带完整上下文纠错时）、`no-bs`。
- 自然表达：`unslop`、`humanizer`、`no-ai-slop`、`natural-writing`。
- 简短表达：`caveman`，保留必要条件和证据。
- 战略分析：`mao-zedong-perspective`。
```

**事实与判断陈述协议**

```markdown
**事实与判断陈述协议：**

- **已核实的信息**：直接写事实与证据出处（已读文件、命令输出、日志、测试结果或当前会话已获取的文档/搜索结果）。
- **有依据就直接下判断**：把依据摆出来，判断直接给，不用等到百分之百拿准。用户没提到的极端情况，别自己跳出来提前防守；只回答被问到的事。
- **信息不够也能给判断**：直接写出根据目前看到的内容作出的判断，并标明这是推断；判断的依据、适用环境和仍未核实的部分写在结论旁，不在结尾追加“这只是猜测”或一串免责说明。
- **结论的范围只写具体条件**：在什么系统、哪个版本、哪份数据下跑通的，就明确写那几个条件；重点盯一眼“都、必须、不用、任何”这类全称说法，确认结论旁已经写清对应的版本、系统、数据或适用范围，没有把局部结果写成普遍结论。证据只够说明一部分，就把结论写在这一部分，不用额外解释它还不能说明什么。
- **限制条件说一次就够**：技术前提、操作边界和影响结论的反面事实正常保留。那些对事实、决定和风险没有任何影响的修饰性短语直接删掉。只要前提没变，同一个限定讲一次就过，不反复车轱辘话。
- **做了什么直接说**：常规操作或命令输出拿到什么就写什么，别写「这证明了……」。
- **严厉禁止任何推卸责任式的免责废话（CYA disclaimer bullshit）**：严禁在判断、结论、文档或报告里塞入任何用来给自己留后路、推卸责任、稀释结论的防御性套话——包括但不限于「不能证明」「无法证明」「不能直接证明」「不能据此断定」「不意味着」「不能得出」「并不能说明」「不足以说明」「没有单一研究证明」「不代表所有场景、所有客户端、未来调用都成立」以及任何同类的免责尾巴。真需要限制范围，直接写具体的运行条件；真缺证据，直接写下一步查什么。
```

**共用反免责清单：`~/.omp/agent/WATCHDOG.md` 的「硬性禁令」段**

主代理与 Advisor 使用同一份清单，`WATCHDOG.md` 侧整段替换为该清单加三条执行要求与两条处理要求：

```markdown
- **硬性禁令（Hard Ban）：主代理与 Advisor 使用同一套表达标准**：
  - 回答用户提出的问题，不替用户增加目标、极端场景或没有依据的限制。
  - 判断旁写清证据出处和具体运行条件；常规操作或命令输出拿到什么就写什么，一次命令或测试只说明它实际覆盖的部分，不写成「这证明了……」。
  - 技术前提、操作边界和影响结论的反面事实正常保留。
  - 信息不足时仍给出基于现有内容的判断，并标明推断；不得用一串免责话代替判断。
  - 条件没变不重复同一限定，删掉无实质影响的修饰。
  - 完成报告只围绕当前任务：写清已完成事项、实际执行的检查结果、其中的失败与跳过项；任务要求但尚未执行的检查写明原因及影响，未经验证的解释按推断表述。
  - **Advisor 管住自己**：提醒正文按上面的清单直接写问题、证据位置和改法。提醒里**绝对不允许**出现「不能证明」「无法证明」「不能直接证明」「不能据此断定」「不意味着」「不能得出」「并不能说明」「不足以说明」「没有单一研究证明」「不代表所有场景、所有客户端、未来调用都成立」这类套话。拿不准的问题按流程记入暂存；决定发提醒后，直接说问题和改法。
  - **盯住主代理的免责文风**：主代理在结论后追加削弱句、凭空添加限制或风险、重复同一限定、预先反驳用户没提到的极端情况，或者用免责话代替本应给出的判断，必须指出并要求改写。**绝对不允许**要求或诱导主代理往回复、文档、Wiki 里添加防御性免责声明（disclaimer bullshit）。主代理直接写了「跑了 A 命令，结果是 B」时，按实际结果验收，不要求再补「但这不代表 C」。
  - **提醒要给出正向改写示范**：用文件行号或会话位置定位需要修改的句子，直接给出替换文本。替换句只使用现有证据支持的事实、必要条件和任务要求的动作；环境、版本与验证结果保持准确。同一限定重复出现时，合并到第一次出现的位置。示例：记录显示 `check:ts` 通过时，写「`check:ts` 已通过」；当前任务还要求运行验证时，再点名缺少的具体命令。
- **按当前任务处理信息缺口与验证要求**：
  1. **引导有依据的判断**：主代理用免责说明代替判断时，要求它给出现有证据支持的最佳猜测或最佳解释，并在判断旁说明依据；确实缺少会影响判断的材料时，点名该材料及下一步的取得方式。
  2. **点名当前任务所需的验证**：当前任务要求的验证未完成时，指出具体检查、缺少的结果及其影响。代码功能检查相关测试和实际行为；文档、规则和 skill 文案检查内容、格式、引用与示例一致性。对 skill 文案进行真实模型调用、付费 API 实验、压力测试或对照抽样，须经用户明确授权。
```

两份文件的禁用短语保持同一组 10 项，逐项核对时直接比对这一行即可。

## 事故记录：Herdr 配置问题被扩大成源码修改

用户询问 Herdr 标签栏状态项能否靠左显示。已查证的事实是 Herdr 0.9.5 只有 `ui.tab_bar_right`，状态条目固定在右侧，上游也没有 `tab_bar_left` 或对齐配置。这个问题只需要回答“配置做不到”。

实际执行却越过了这个边界：主代理把能力询问扩大成修改 Herdr 本体，克隆 v0.9.5 源码、创建本地分支、修改 `src/client/shell/tabs.rs`、下载 Zig 并尝试运行 `cargo test`。构建因缺少 Zig 失败；`cargo fmt` 触发 rustup 安装 Rust 1.96.1；还创建并认领了 Beads issue `agc-fw8`。用户质问后，下载被取消，进一步修改停止。

这次事故没有 fork 或 push GitHub 仓库，没有替换已安装的 Herdr 二进制，也没有修改 Herdr 配置；但本地源码副本、分支和未提交修改留了下来，Rust 工具链和 Beads issue 也产生了持久状态。

可复用门槛是：在 clone 第三方仓库、安装编译依赖、写源码、构建或替换正在使用的程序之前，先检查当前用户消息是否明确要求执行。`Can we change ...?` 这类疑问句只回答能力和限制；发现官方配置不支持时，直接交付这个答案并停止。若有一条需要改源码或安装依赖的路线，先说明这是另一条路线并等待明确授权。

## 2026-12-02：并列候选值等于把决策推回给读者

表格或列表里对一个配置项同时列出两个候选值（例如 `"accept-edits"（或 "auto"）`），读者拿到的是未完成的决策，还得再问一轮才知道用哪个。规则要求「在多个选项中做明确取舍时直接给出结论与决定性理由」，写进表格单元格时容易退化成并列。

正确形态是唯一值加一句决定性理由，理由来自可验证的差异：`auto` 依赖终端沙盒，沙盒不可用或企业账号下退回 default；`accept-edits` 不依赖沙盒。据此选 `accept-edits` 并写明这一依据，读者无需二次确认。

判据：交付物里任何「A 或 B」的配置取值，都检查能否收敛为单一值；确实不能收敛时，写明两个值各自成立的条件，让读者按条件选，避免按偏好猜。

## 2026-12-08：结构重排、四级优先级与活人感改写

原文件的 351 行版本把表达类小节（句式、用词、不允许使用的字、交互模式、与用户交流时的表达规则、表达 Skill 调用）写到 17,966 bytes，占全文 47.1%；行动边界落在 Karpathy 2.2 的 75.7%-82.7%，本机路径与 `@` 引用占据 94.2%-100.0% 的结尾。38,122 bytes 同时超过 `agy` 的 24,000 bytes 单文件上限，截断点落在第 182 行，`Approval-Step Rule` 与全部 Karpathy 章节都在截断区之外。

改前的三处指针也有问题：第 103、147、173 行引用的 `caveman` skill 在本机六个搜索目录里都不存在；第 133 行要求主动读取 skill，而 `technical-writing`、`writing-shape`、`unslop` 三项设了 `disable-model-invocation: true`；`@RTK.md`、`@MEMORY.md`、`@CLAUDE-omc.md` 合计 6,528 bytes 在 Claude Code 中展开，在 `agy` 中只被改写为绝对路径且落在截断区，OMP 侧按文档支持 `@path` 导入但本次未实测。

重写后的取舍：

- **四级优先级写进正文**，从高到低为用户当次要求、说话风格（活人感与表达规矩）、事实和验证、安全和授权红线。第三方模式插件与本文件冲突时以本文件为准，`@CLAUDE-omc.md` 的多代理委派不得把短问题升级为大型编排。
- **日常表达与 25 组禁用词压到文末**，紧贴模型开始生成回复的位置；静态路径移到中段。
- **活人感条款**：把字写活，像懂行的真人同行当面聊，长短句自然错开，不写公文、不套客服腔。规则正文自身先按这个语气写，用示范带动输出。
- **东坡肉比喻保留**：故事本体、「番茄炒蛋（无东坡肉）」反例与英文禁令 `ANY verbal output should be written as a clean final-state design` 一并留在正文。
- **OMC 条款与 `@CLAUDE-omc.md` 导入行移除**，只留 `@RTK.md` 与 `@MEMORY.md`。
- **具体例句下沉**：`~/.claude/writing-style-reference.md` 只承接机械总结、自问自答、舞台腔的中英文例句，1,497 bytes、30 行；`manifest.json` 增加 `claude-writing-style-reference` 条目。

最终为 94 行、19,688 bytes，距 24,000 bytes 余量 4,312 bytes。

重写过程中出现过的两次回退值得记录。第一次精简把「响应简洁、具体」「处理警告」「修改时覆盖引用与相关文档」「历史召回用宿主记忆工具」「英文词典语法限制只管英文」等条款删掉，审查列出 14 项 findings，其中 8 项属彻底丢失。把七条多轮表达规范整体下沉到参考文件后，日常对话失去必读入口，七条里五条退化成可选参考——指针的触发条件写窄，等于把材料藏起来。

## 2026-12-13：编码分支外置、高频短红线回补与外部路径完整引用

在 2026-12-08 基线（`CLAUDE.md` 94 行、19,688 bytes）上，2026-12-13 使用 `writing-for-agents` 与 `no-prose` 做进一步瘦身并同步入库（commit `6422818`，5 files changed, 147 insertions(+), 83 deletions(-)）：

- **文件布局调整**：`claude/CLAUDE.md` 降至 57 行、12715 bytes（减少 6,973 bytes，降幅 35.4%）；新建 `claude/coding-rules.md`（31 行，3803 bytes，同步至 `/home/cpf/.claude/coding-rules.md`，`manifest.json` 新增 `claude-coding-rules`）承接写代码、改配置、查仓库与 git 规则；`claude/writing-style-reference.md` 扩充至 89 行、4632 bytes，收齐完整 25 组禁用词、10 句免责套话与中英文反例。
- **新增外部引用偏好**：凡引用当前仓库之外的源代码、配置文件、本地路径或外部项目，一律给出完整绝对路径或完整 URL，不得只写相对片段或简称；当前仓库内文件用相对路径。
- **高频短红线维持常驻**：`--no-verify`、10 句免责套话、紧凑单行 25 组禁词、单字禁字、6 句说教禁语以及「番茄炒蛋（无东坡肉）」反例均保留在 `CLAUDE.md` 正文，不依赖 OMP 的 `after-gap`（`repeatGap=5`）TTSR 规则（`block-cya-and-br`、`no-git-rollback-or-no-verify`），避免在 Claude Code、Codex、OpenCode、Gemini CLI 等宿主上失效。
- **两轮 `RuleRefactorLossAudit`（`copilot-api/gpt-6.1-sol:high`）**：第一轮补回 7 处压缩遗漏（纯文档/配置核验入口、英文词典语法豁免、首次引入概念先解释与比较只写增量、形容词/比喻/医疗警告禁令、改稿保护条目、`WATCHDOG.md` 两条 `nit` 规则、OMP 源码改写为完整绝对路径/URL）；第二轮在自查替换 9 处压缩怪词后，再修正 1 处语义收窄（拟人化范围缩窄为「思考或决定」）、2 处正文自踩禁字（「偏」「硬」）与 15 处电报体/公文腔表述。

## 2026-12-15：coding-rules.md 增补报错与诊断日志条款

在 2026-12-13 编码分支外置的基础上，`/home/cpf/.claude/coding-rules.md` 与仓库副本 `claude/coding-rules.md` 于 2026-12-15 新增「报错与诊断日志」条目，包含「绝不静默吞错（fast-fail）」与「关键路径自带诊断日志」两条子规则；`/home/cpf/.claude/CLAUDE.md` 未改，仍通过「编码任务入口」指向该文件。条款位置与措辞设计见 [指令文件的结构审计](instruction-file-structure-and-attention-budget.md)。

## 2026-12-16：英文工程术语保留原词规则

为避免把 `fixture`、`gate`、`guardrail`、`checkpoint`、`blocker` 等软件工程通用英文术语翻成生硬或做作的中文译名（如「夹具、门禁、护栏、检查点、阻塞项、卡点」），`/home/cpf/.claude/CLAUDE.md`（57 行，12,715 → 13,038 bytes）在「语种与简洁具体」明确要求直接写英文原词，并在末尾指针补入英文术语清单。`/home/cpf/.claude/writing-style-reference.md`（89 → 108 行，4,632 → 5,815 bytes）新增第八节，列出 `guardrail`、`gate`/`quality gate`/`merge gate`、`fixture`/`test fixture`/`jig`、`checkpoint`、`blocker`、`harness`、`stub`/`mock`/`shim`/`polyfill`、`payload`、`telemetry`、`flaky`/`flaky test`、`triage`、`backpressure` 共 12 组对照。

## 2026-12-24：交互规矩优先于角色扮演、防文字墙实测与自然口语改写

2026-12-24 结合语用学、HCI 与 LLM 对齐文献（Grice 合作原则与关联理论 `https://plato.stanford.edu/entries/pragmatics/`、Brown & Levinson 负向面子 `https://arxiv.org/html/2407.12814`、谄媚研究 `https://arxiv.org/abs/2310.13548`、语言校准 `https://arxiv.org/abs/2012.14983`）与 45 会话过密审计，对全局表达规则做整套重构（commit `b777186a61`）：

- **改交互规矩，不做性格角色扮演**：把「结论与关键前提置顶、独立核查预设、有真实取舍时摊开 2–3 个可行方案、拍板权留给用户」写进常驻交互规矩，避免在 prompt 中贴「你是一个 INTJ」标签演成高冷刻板印象。
- **防文字墙可观测标准与实时失守边界**：本机 45 个近期 OMP 会话中检出 `bro_count=21`、`total_hits=155`，被批回复长度集中在 3,067–11,099 字符、加粗列表最高 30 条、行内代码最高 241 处、单行最长 537 字符。`CLAUDE.md` 第四节与 `writing-style-reference.md` 第十二节明确每段尽量两三句短话、单条列表只说一两件事、多文件之间留空行、减少句中括号与密集行内代码/行号拼接。本会话同时观察到，即使规则与 Watchdog `nit` 均已写明，长对比报告中主代理与 Watchdog 仍出现同步失守。
- **从「删词表」升级到「去 GPT 骨架」**：参照 `https://github.com/Da1sypetals/AGENTS.md/blob/main/AGENTS.md` 与 7 条 Plannotator 批注，清掉 7 份规则文件中的 `**四字标签**：` 加粗帽子、多分号长条款、截短动词与大杂烩分组；`claude/CLAUDE.md` 定稿为 82 行、10,149 bytes，完整 25 组禁用词、10 句免责禁语及反例表保留在 `claude/writing-style-reference.md`（131 行、8,484 bytes），低频流程与 9 题静态验收集外置到 `claude/workflow-rules.md`（41 行、2,871 bytes）与 `claude/style-eval-cases.md`（55 行、4,798 bytes）。

## 2026-12-27：词表分级启用、新增行为准则与 6 文件共性清扫（commit `f3e0464ca2`）

2026-12-27 结合多源前沿模型规则实践，对全局规则做两轮精简与补强（`claude/CLAUDE.md` 降至 58 行 / 9,019 bytes，`claude/writing-style-reference.md` 133 行 / 9,341 bytes，`claude/coding-rules.md` 37 行 / 6,359 bytes，`claude/workflow-rules.md` 55 行 / 4,734 bytes，`claude/style-eval-cases.md` 61 行 / 6,307 bytes）：

- **词表分级启用（方案 A）**：常驻 `/home/cpf/.claude/CLAUDE.md` 第七节收窄为仅禁 6 个高频 AI 套话（`值得注意的是、深入探讨、赋能、撬动、凸显、有力印证`）、4 个大厂黑话（`落地、钉死、对齐、抓手`）、10 项免责套话、`<br>` 与无对比时的「不是……而是……」。禁用单字规则（`栈、落、死、拆、契约、偏` 及字面单用 `粗、细、硬、软、实、虚`）与 25 组完整词表收窄为仅在起草对外文章、长文、文档、改稿与润色时按 `writing-style-reference.md` 启用；25 组词表英文全留，中文放行 8 个日常中性词（`另外、此外、确实、真正、利用、推动、促进、重要的是`），整句过渡套话「真正重要的是」仍禁。
- **补齐 7 项前沿模型高杠杆准则**：在 `CLAUDE.md` 补齐「被质疑时凭事实证据独立重评、其他 agent 警告与历史笔记作待核实线索」「中途停滞时盘点限制来源并删掉脑补限制」「耗时长的多步任务节点汇报与遇阻自主改换方案」「开放选型主推项写清改变推荐的条件」；在 `coding-rules.md` 补齐「原则与安全威胁模型」「连续两轮回归停手重查」「非琐碎行为改动经真实入口主动搞坏测试（含历史恢复参数与关闭关键开关）」「定量优化禁篡改测试/跳过校验/削减功能及失败停止出口」「代码审计与架构评审须附可复现命令或触发路径、无证据怀疑丢弃」，同时收窄「诊断日志」为排障、新建服务或改动关键 I/O 与状态链路时补齐，删去重叠通用编码常识并保留全部个人习惯；在 `workflow-rules.md` 删去过期旧句与 `xd://`，新增多代理审查最多 3 轮上限与跨压缩长任务开工前建立或复用外部任务记录。
- **同步回归考题与共性措辞清扫**：`style-eval-cases.md` 同步 9 道考题（第 1 题补被质疑场景 B，第 3 题补改变推荐条件，第 6 题补已明确授权外部操作场景 C，第 7 题补分级词表对照，第 8 题补 3 轮上限与跨压缩外部任务记录场景 B，第 9 题同步日常问答词表边界），并通过 `GlobalRulesLLMJudgeV2` 第 2 轮静态复核（`findings: []`）与 Plannotator `pn-13aa95` 批准。

## 2026-12-28：三轮真实模型 A/B 测试与 Code Review 纠偏

在 2026-12-27 词表分级定稿基础上，用户要求不满足于静态规则文本审查，而要用同一个模型 ID（`copilot-api-chat/gemini-4-neon`）直调 API 跑真实输出，并由用户本人做 Plannotator 盲评打分。三轮结果：

- **第 0 轮基线**：当前规则把紧贴列表、加粗冒号重列表、裸 URL/裸行号/内部短代号全部清零，事实保留率 56/56，但盲评 5 题仅 1 题明显获胜，3 题打平，1 题（读书笔记）反而输给旧版——因为新版把多点说明写成了没有视觉锚点的纯文字段落，旧版靠「加粗列表头 + 短表」更好扫读。
- **第 1 轮收紧翻车**：把段长收紧到「1–2 句、约 80–100 字」并强制「多点说明升格小标题，禁用短标签列表」，结果盲评 1 胜 3 负 1 平。唯一赢的一题是因为「正文与代码位置分离，收到文末」这条真正管用；三题落败是因为连干净的短标签列表和待办清单也被禁掉，逼模型写出机械重复的加粗小标题堆叠，被用户评价「像 GPT 腔」。
- **第 2 轮校准翻盘**：撤回「禁短列表、强制升格标题」两条矫枉过正，保留「代码分离」「不许分号横压」两条真正有效的，并明确「只解释陌生概念，不解释 `SIGTERM`/`provider` 这类通用工程词」。盲评 3 胜 0 负 2 平翻盘，零差评。

自动硬指标脚本本身也出过错：把「300 行混杂逻辑糊进一个函数」这类自然语言描述误判成代码行号命中，又把文末「参考出处」区块错算进了正文违规——两处误判剔除后，`v2` 真实残差只剩文末列表偶尔超长紧贴、个别编号条目偏长等边角问题，用户看过残差清单后选择豁免、直接定稿。

定稿后的 Plannotator code review 抓出三处本轮改动引入的文案问题：「陌生术语…写全正式名称」被误改窄成只剩「模型名称」（漏了工具/产品/对象）；写出了只有本轮讨论才懂的自造简称「GPT 壳子」；「一句大白话」被错改成含糊的「半句大白话」。三处均已改回。同步排查确认 `/home/cpf/.omp/agent/WATCHDOG.md` 第三节 `nit` 的「三四句」措辞与 `CLAUDE.md` 的「1–3 句」存在冲突，已改为「超过 3 句或约 150 字」并补全「对象」范围；过程中两次行号引用（`nit` 实际在 40–41 行而非 33–34 行、放行项在 21 行而非 20 行）被及时纠正。

全部改动分批提交，均通过 `eval` 的 `commit` 命名空间按路径选择性提交，未影响工作区同时存在的其他无关改动。详见 [CLAUDE.md 防密文规则三轮真实模型 A/B 测试记录](../../raw/harness-engineering/2026-12-28-claude-md-density-rule-empirical-ab-testing.md)。

## See Also

- [前沿模型的目标导向工作流与指令文件瘦身（2026-12 多源对照）](frontier-agent-workflow-and-instruction-pruning-2026-12.md) — 本轮规则调整参考的多源实践与证据边界
- [Plain Language 技能：ASD-STE100 与 ISO 24495-1](../agent-tooling/plain-language-skills-asd-ste100-iso24495.md) — 受控语言与简明语言两个技能的标准背景与选型边界
- [skills CLI 性能模型：目录发现比安装数量更关键](../agent-tooling/skills-cli-performance-model.md) — `.skill-lock.json` 结构与控制全局安装数量的依据
- [backpass：把会话证据回灌到指令文件](backpass-instruction-backward-pass.md) — 从会话历史提炼指令文件改动的自动化工具边界
