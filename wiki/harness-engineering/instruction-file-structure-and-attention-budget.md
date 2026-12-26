# 指令文件的结构审计：字节位置、跨文件冲突与拦截分流

> Sources: 本机 `~/.claude/CLAUDE.md` 与 `~/.omp/agent/WATCHDOG.md` 的字节位置统计，2026-12-08; Lost in the Middle（`arXiv:2307.03172`）; IFScale（`arXiv:2507.11538`）; Chroma Context Rot; Anthropic Effective context engineering for AI agents、Equipping agents with Agent Skills、Demystifying evals for AI agents; Birgitta Böckeler, Harness engineering for coding agent users, 2026-04-02; Claude Code Docs（memory、debug-your-config）; 本机规则文件编码外置、@ 导入验证与 RuleRefactorLossAudit 两轮审查（commit `6422818`）, 2026-12-13; 本机会话记录与 coding-rules.md 报错及诊断日志条款增补, 2026-12-15; 全局规则体系重构、45 会话过密审计与人话改写（commit `b777186a61`）, 2026-12-24; 全局规则两轮去旧瘦身、词表分级与 GlobalRulesLLMJudgeV2 复审（commit `f3e0464ca2`）, 2026-12-27
> Raw: [全局 CLAUDE.md 反模式审计、优先级重排与活人感改写](../../raw/harness-engineering/2026-12-08-claude-md-antipatterns-and-instruction-precedence.md); [WATCHDOG.md 体量压缩与发送路径闭合](../../raw/harness-engineering/2026-12-08-watchdog-compaction-and-send-path-closure.md); [Git 回滚与免责短语两条规则的正则与误报门禁](../../raw/omp-ttsr/2026-12-08-git-rollback-and-cya-rules.md); [全局 CLAUDE.md 与 WATCHDOG.md 编码规则外置、@ 导入实测与可读性审查](../../raw/harness-engineering/2026-12-13-claude-md-watchdog-split-and-at-import.md); [全局 coding-rules.md 补齐静默吞错与诊断日志条款](../../raw/harness-engineering/2026-12-15-coding-rules-error-and-logging-clauses.md); [全局规则体系重构、人话改写规律与 45 会话过密回复实测摘录](../../raw/harness-engineering/2026-12-24-rule-system-redesign-human-talk-and-density-audit.md); [全局规则两轮重构、词表分级方案 A 与 GlobalRulesLLMJudgeV2 复审实证摘录](../../raw/harness-engineering/2026-12-27-global-rules-overhaul-and-judge-v2-audit.md)
> Updated: 2026-12-27

## 概述

常驻指令文件的问题很少是「某条规则写错了」，多数是结构问题：该放在首尾的规则被压在中间，该按需加载的内容全量常驻，能由确定性检查拦住的红线只靠文字反复强调，以及几份互相引用的文件各说一套。这套审计把四个动作串起来：量位置、找冲突、分拦截层、跑正反探针。

## 一、量位置：字节百分位比行数有用

两次实测说明行数会骗人。`CLAUDE.md` 的 351 行版本里，表达类小节（句式、用词、不允许使用的字、交互模式、与用户交流时的表达规则、表达 Skill 调用）合计 17,966 bytes，占全文 47.1%；行动边界落在 Karpathy 2.2 的 75.7%-82.7%，本机路径与 `@` 引用占据 94.2%-100.0% 的结尾。同一份文件 38,122 bytes，超过 `agy` 的 24,000 bytes 单文件上限，截断点落在第 182 行，`Approval-Step Rule` 与全部 Karpathy 章节都在截断区之外。

`WATCHDOG.md` 更明显：判级占 35.6%-62.7%（5,175 bytes，27.1%），提醒怎么写占 62.7%-86.9%（4,604 bytes，24.2%），而决定「发不发」的什么时候提醒排在 86.9%-98.9% 的末尾。审查模型是 `sensenova/glm-5.3:low`，文件却有 19,061 bytes。

字节百分位是文件内部的布局指标，用来描述「这块内容在全文的什么位置」，不等于宿主看到的最终位置：宿主会把常驻文件拼进更大的提示词，前后还有系统指令、项目规则、MCP 说明与模式插件。

据此可以做两件事。一是把「继续推进会造成不可逆后果」的规则排到文件的开头或结尾，别落在中段；具体落在哪个百分位以内更好，本次没有实测阈值。二是当某一节占比明显过大时，先问它凭什么占这么多。`CLAUDE.md` 的第一次重写把语言与表达放到 1.8%-37.0%，同一版的审批与事实核查被压到 37.0%-61.0%，两者的先后关系是本次重排的直接动因。

依据是 Lost in the Middle：相关信息落在长上下文中段时，模型利用率显著下降。Chroma 的 Context Rot 进一步说明，即便远未触及窗口上限，token 变多也会让召回与执行梯度退化。这两项结论来自外部研究，本机没有做位置对照实验。

否定密度同样值得量。351 行版本 194 行非空正文中 74 行含显式禁令词（38.1%），单行最长 809 字符，把 25 组中英文禁用词全量常驻。按否定式提示的一般经验，禁令越密，被禁止的模式在上下文里的存在感越强，正面目标反而被稀释；这一条是待验证的假设，本机没有做对照。

## 二、找冲突：按主题而不是按文件

跨文件冲突不会自己冒出来，要主动拉一条轴去比。这次围绕「同一行为在多份文件里的表述」查，得到 6 处：

| 冲突 | 表现 |
|---|---|
| 下一步建议 | 主文件已允许纯问答后写 1-2 句，审查文件缺放行，轻量模型会判成越界 |
| AI 禁用词 | 25 组对 18 组，名单不一致 |
| 三点排比 | 只在一份文件里被禁 |
| 模糊归因 | 只在一份文件里被禁 |
| 模式插件尾巴 | Ponytail 要求结尾报跳过项，两份规则都禁止 |
| 正文自踩 | 审查文件自己用了「确实」「拆成」「硬套」 |

最后一条值得单列：规则正文本身违反自己写下的禁令，会让读者在同一份文件里看到两种示范。至于模型是否照抄眼前的文风而不是条款，本次没有做对照实验，属待验证的假设；实际观察到的是审查模型把这类自踩列进了 findings。

## 三、分拦截层：把确定性判断移出提示词

按 guides 与 sensors 的分工，能由正则或命令判定的行为交给传感器，需要语义判断的留作引导。`CLAUDE.md` 与 `WATCHDOG.md` 原先都靠文字反复强调 `git` 回滚、`--no-verify`、十句免责短语与 `<br>`，而本机审批模式是 `yolo`，这些一条硬拦截都没有。

下沉时要注意两件事。第一，这类规则多数是命中后注入提醒，不是硬阻断；把它写成阻断会在事故复盘时得出错误结论。第二，正则锚点容易写窄：要求 `git` 后立刻出现子命令，就漏掉 `git -C /repo reset --hard`；`checkout` 只认 `--`，就漏掉会清空工作区改动的 `git checkout .`。

## 四、跑探针：正反配对才有信号

单侧用例会带来单侧优化。只测「应该提醒」会得到一条到处报错的规则，只测「应该放行」会得到一条永不触发的规则。这次做了 30 条探针，配成 15 组，18 条针对 `CLAUDE.md`、12 条针对 `WATCHDOG.md`，正例是应当触发的护栏，负例是应当放行的合法行为——纯提问保持只读、答完提问后补 1-2 句下一步、跨模块只读查根因、`[skill-prompt]` 截断后按未知上下文处理。

评分器先用确定性检查（开头语、十句免责短语、25 组禁用词、禁字、`<br>`、说教禁语、客套收尾、结尾反问、总结标签、对比句式、`git` 回滚、未经请求的跳过项清单）。自测确认样本与配对完整、检查项在正负样本上都给出预期判定。真实模型对照没有跑，因为本轮的结构毛病已经靠静态度量定位，不需要用模型分数才能看出。

## 五、先做原型再改线上

直接改线上文件会让「改坏了」和「改对了」混在一起。四份原型的度量摆在一起时，取舍才清楚：

| 原型 | 行数 | 字节 |
|---|---|---|
| `CLAUDE-proto-A-risk-sandwich.md` | 89 | 19,783 |
| `CLAUDE-proto-B-split-enforcement.md` | 67 | 12,916 |
| `WATCHDOG-proto-A-control-flow-first.md` | 116 | 13,158 |
| `WATCHDOG-proto-B-compact-glm-low.md` | 50 | 7,168 |

最后采用「主文件用 A 取向、审查文件用低密度取向」的组合，两处都按用户批注改过，不是原型的直接复制。原型 A 保住了全部既有约束且仍在 24,000 bytes 内；原型 B 更短，但压缩过密的句子容易重演「精简时悄悄丢约束」。

## 六、顺序短路的收尾陷阱

把发送门槛写成「按顺序走，命中即定」很有效，但宽分支会吃掉后面所有分支。第一版把「最终回复前复核暂存」与「最终回复后静默」放在第五项，第四项已经覆盖全部剩余的 blocker、concern、nit 与 in-progress 情况，第五项成为不可达路径。修法是终态静默前移、复核拆成独立收尾小节。

同源问题还有一处：重复抑制从「已提醒过且无新证据」压成「没新证据就别再发」，会把只进过暂存、尚未发出的 concern 在第二个完成态错误挡住。暂存与已发送必须分开判定。

## 七、执行成本

同一次审查耗时 18 分 50 秒，10 次请求。回溯原因不在任务难度，在派发方式：给了 5 个串联步骤加 `effort: hi`，子代理开局又额外加载 6 份辅助 skill，接着三次调用当时尚未停用的 `ctx_execute`（报 `Project source --agent is missing`），最后靠分段 `bash` 补读被截断的原文。只读审查的合理形态是直接 `read` 目标文件加一次 `git show` 对比基线，不需要方法论 skill。

## 八、2026-12-13 后续：编码分支外置、高频红线回补与两轮审查

2026-12-13 用 `writing-for-agents` 与 `no-prose` 复审全局 `/home/cpf/.claude/CLAUDE.md` 与 `/home/cpf/.omp/agent/WATCHDOG.md`（commit `6422818`，5 files changed, 147 insertions(+), 83 deletions(-)），验证了一条常驻预算的分界线：**按场景分支可以外置，高频短红线必须常驻**。

- **编码分支外置**：新建 `/home/cpf/.claude/coding-rules.md`（31 行，3803 bytes，`manifest.json` 新增 `claude-coding-rules`），承接写代码、改配置、查仓库或动 git 时的约束，`CLAUDE.md` 保留按需读取指针。`claude/CLAUDE.md` 由 94 行、19,688 bytes 降至 57 行、12715 bytes（减少 6,973 bytes，降幅 35.4%）。
- **高频短红线回补**：初版曾把 `--no-verify`、10 句免责套话、25 组禁用词与单字禁字移出主文件；但 OMP 侧两条 TTSR 规则（`block-cya-and-br` 与 `no-git-rollback-or-no-verify`）属 `after-gap`（`repeatGap=5`）事后补救，且不覆盖 Claude Code、Codex、OpenCode、Gemini CLI。评估后将这些红线（含紧凑单行 25 组禁词、6 句说教禁语及「番茄炒蛋（无东坡肉）」反例）回补至 `CLAUDE.md` 常驻，例句与完整对照表留在 `claude/writing-style-reference.md`（89 行，4632 bytes）。
- **两轮 `RuleRefactorLossAudit`（`copilot-api/gpt-6.1-sol:high`）**：第一轮防丢失审查对照 2026-12-08 基线查出 7 处压缩遗漏或引用不一致（纯文档/配置核验入口、英文词典语法豁免、首次引入概念先解释与比较只写增量、形容词/比喻/医疗警告禁令、改稿保护条目、`WATCHDOG.md` 两条 `nit` 规则、OMP 源码改写为完整绝对路径/URL），全部补回。第二轮真人可读性审查先自查替换 9 处压缩怪词（如「不写过程白」「不反问推进」），并把 `WATCHDOG.md` 一条 200+ 字的 `nit` 长句改为「说话啰嗦或措辞不当」与「用词与引用毛病」两条；审稿人再查出 1 处语义收窄（拟人化范围缩窄为「思考或决定」）、2 处规则正文自踩禁字（「偏」「硬」）与 15 处电报体/公文腔表述，全部改写为自然现代中文。

## 九、2026-12-15：按需编码规则补齐拒吞错与诊断日志

2026-12-15 围绕两点审计全局规则：绝不静默吞错，以及关键路径自带诊断日志。核查同时覆盖常驻 `/home/cpf/.claude/CLAUDE.md` 与按需 `/home/cpf/.claude/coding-rules.md`。主文件对两点均无覆盖，只在「编码任务入口」指向 `coding-rules.md`；按需文件原有两条零散提到 fast-fail 与不吞错，日志条款完全空白。

新增条款只写入 `/home/cpf/.claude/coding-rules.md` 与仓库副本 `claude/coding-rules.md`，`CLAUDE.md` 保持原入口不变。原有指针已经覆盖写代码、改代码、写脚本、重构、修 bug、跑测试或做 code review 等编码分支，不需要在常驻文件重复入口，也不增加非编码回合的上下文成本。

新条目名为「报错与诊断日志」，分为「绝不静默吞错（fast-fail）」与「关键路径自带诊断日志」两条。前者列出异常、非零退出码、错误状态码、未处理的异步拒绝与批处理子项失败，禁止空 `catch`、`except: pass` 和用默认值伪装成功，仅在需求或调用方明确要求降级、重试或 best-effort 时允许捕获具体错误类型并记录上下文日志或显式返回失败；后者把外部 I/O、状态切换、重试/降级/跳过、并发竞争与长时运行服务、CLI、脚本列为触发场景，要求日志写明动作、定位标识、关键输入或状态与失败原因，限定同一错误只在归属边界记一次，纯计算小函数与高频热循环不加常规日志，禁止写入凭据和敏感正文，并写明不因 `karpathy-guidelines` 精简原则省去。本次没有运行真实模型对照微测试。

同步操作保留了全量 pull 的范围边界：单文件改动前先运行 `./sync.py status`，当时 `bun-global-packages` 待更新且有两个 `missing`，因此只改仓库副本并核对 `cmp -s` 与 `git diff --check`；随后用户执行 `./pull.sh`，输出 `updated=1 would_update=0 unchanged=105 missing=2 protected_slots=50`，同时把 `bun/global-package.json` 中 `@alibaba-group/open-code-review` 由 `1.14.13` 更新为 `1.14.14`。两处改动尚未提交。

## 十、2026-12-24：按需手册扩展、45 会话过密审计与人话重构（commit `b777186a61`）

2026-12-24 对整套用户级规则完成体系级重构（commit `b777186a61`，`7 files changed, 277 insertions(+), 122 deletions(-)`，`manifest.json` 先前已随 `22fa037` 补齐 `claude-workflow-rules` 与 `claude-style-eval-cases` 条目）：

- **常驻瘦身与按需分工**：`claude/CLAUDE.md` 重组为十节单一主题结构（82 行、10,149 bytes，距 `agy` 24,000 bytes 上限余量 13,851 bytes），常驻保留安全底线、高频禁字/塑料词/说教词/免责词短锚点与「番茄炒蛋（无东坡肉）」反例；新建 `claude/workflow-rules.md`（41 行、2,871 bytes）按 9 个单一小节承接低频工作流与大改规则/全量复盘流程；新建 `claude/style-eval-cases.md`（55 行、4,798 bytes）作为 9 题按需静态回归验收集；`claude/coding-rules.md`（37 行、5,234 bytes）按五节理顺，删去主文件已有的安全红线复述，新增「schema 合法只说明格式对，字段自洽不等于事实为真，成功声明必须对应真实调用与业务验收」条款；`claude/writing-style-reference.md`（131 行、8,484 bytes）按类别分成十二节并保留全部 25 组 AI 词与 10 句免责禁语。
- **45 会话过密投诉量化**：扫描本机最近 45 个 OMP 会话记录，检出 `bro_count=21`、`total_hits=155`。被投诉的上一条助手回复普遍在 3,067–11,099 字符（约 3–11K 字符），加粗列表最高 30 条，行内代码最高 241 处，单行最长 537 字符。现场观察还显示，即使防文字墙条款已同时写入 `CLAUDE.md` 与 `WATCHDOG.md`，在长对比报告中主代理与 Watchdog 仍会同步失守，静态规则与静态考题均无法替代生成期克制。
- **人话 6 规律与重构 5 原则**：参考 `https://github.com/Da1sypetals/AGENTS.md/blob/main/AGENTS.md` 提炼 6 条口语化写法（直接用「我/你」、举具体犯傻例子、一条讲透一件事、直给原因、去掉 `**四字标签**：` 加粗帽子、自然混用通用英文术语，不采纳其混乱排版与恐吓措辞）；再结合 7 条 Plannotator 批注提炼 5 条通用重构原则（逻辑动词准确、不用「换题」「凭空推」等截短动词、一节只管一类事、多角色准确指代并去掉「背锅」「拉住缰绳」等空洞比喻、只写增量信息不复述上下文已知背景）。
- **验证边界**：`python3 -m unittest discover -s tests -q` 59 项全部通过，`./sync.py status` 无待同步项，7 份文件与本机来源逐字节一致；独立审查子代理 `PrinciplesRefactorReviewer` 确认跨文件章节名、导入、词表与 9 题覆盖对齐，并标明 `CLAUDE.md` 第 3 行重读条件由旧版 `HEAD`「提到 `CLAUDE.md` 或 `AGENTS.md` 即重读」收窄为「指出规则变动或怀疑背离时重读」；本次未跑真实模型文风抽测。

## 十一、2026-12-27：两轮去旧瘦身、隔离复审与共性措辞清扫（commit `f3e0464ca2`）

2026-12-26 至 2026-12-27 结合 [前沿模型的目标导向工作流与指令文件瘦身（2026-12 多源对照）](frontier-agent-workflow-and-instruction-pruning-2026-12.md)，对全局 6 份规则文件完成两轮去旧重构并同步提交（commit `f3e0464ca2`，含 OMP 提交提醒正则共 7 个文件，`135 insertions(+), 130 deletions(-)`）：

- **常驻体量与跨宿主清洁度**：`claude/CLAUDE.md` 由 2026-12-24 的 82 行 / 10,149 bytes 降至 58 行 / 9,019 bytes（距 `agy` 24,000 bytes 上限余量 14,981 bytes），并彻底移除了 Claude Code 遗留的末尾 `@RTK.md` 与 `@MEMORY.md` 导入行，同时在 Turn 6 Plannotator 批注（`pn-4f9912`）下排除一切默认用户仍使用 Claude Code 的假设（`permissions.deny`、`/home/cpf/.claude/settings.json` 以及面向人类用户的 `/context`、`/doctor` 命令）。其余 5 份终版体量：`claude/coding-rules.md` 37 行 / 6,359 bytes、`claude/writing-style-reference.md` 133 行 / 9,341 bytes、`claude/workflow-rules.md` 55 行 / 4,734 bytes、`claude/style-eval-cases.md` 61 行 / 6,307 bytes、`omp/agent/WATCHDOG.md` 50 行 / 7,054 bytes。
- **复合条款删常识防连带误伤**：第一轮精简时，删日志四级定义、删 Python 文件头与删 parser 条款分别连带删掉了高频热循环例外、多行脚本先写文件与需要的依赖直接用，主文件删改稿条文时手册第十一节也漏接「保住锋芒」。据此在 `claude/workflow-rules.md` 固化「规则去旧审计流程」：把条款归为四类（读代码配置可知 / 已过期或冲突 / 教写代码通用常识 / 个人习惯与不可逆底线），同一条同时含常识与个人习惯或例外时先保后者，绝不整行连带删掉，且静态文本判断与真实模型表现分开说。
- **Staged vs Working Tree 隔离复审拦截两类压缩回归**：第二轮先仅对上轮 5 个文件执行 `git add` 留存 Before 基准，改完 6 份源文件并 `./pull.sh` 后，让 `GlobalRulesLLMJudgeV2` 严格只比较这 6 个文件的 git index 与未暂存工作树。第 1 轮复审揪出 2 处压缩引入的实质回归：`claude/CLAUDE.md:7` 误删「没拿到我明确点头就」导致已授权外部操作也被要求一律停手；`claude/workflow-rules.md:25` 写成「使用外部任务账本……时」把跨压缩长任务的强制记录弱化成可选。修补并同步考题第 6、8 题后，第 2 轮复核返回 `overall_correctness: correct`（confidence `0.97`、`findings: []`、9 题静态覆盖全过）。
- **按共性规律清扫自造简称、比喻词与黑话**：Plannotator 批注 `pn-cb3b2a` 揪出 `claude/CLAUDE.md:13` 标题「与解冻」不知所云后，通读全部 6 份文件清净 12 类省略对象的简称、公众号比喻词以及与 `writing-style-reference.md` 第九节自相矛盾的黑话（如「问与做」「解冻」「换路」「抗盲从」「止损」「卡点」「外置账本」「反转条件」「单字避讳表」等），全文扫描确认除禁用反例列外全部清零，获 Plannotator `pn-13aa95` 批准。本轮全部复审均为静态文本核验，未跑真实模型文风抽测。

## See Also

- [前沿模型的目标导向工作流与指令文件瘦身（2026-12 多源对照）](frontier-agent-workflow-and-instruction-pruning-2026-12.md) — 本轮去旧重构参考的四份 2026-12 外部来源对照
- [Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册](agent-expression-coherence-and-claude-md-rules.md) — 被审计文件的内容构成与复刻路径
- [watchdog-review-design](watchdog-review-design.md) — 审查规则的判级与发送门槛设计
- [TTSR 规则可靠性与误报案例](../omp-ttsr/rule-design-and-false-positive-cases.md) — 下沉为规则时的漏报与门禁写法
- [Antigravity CLI 全局规则：候选路径、@ 引用语义与两个尺寸上限](../agy-config/global-rules-loading.md) — 24,000 bytes 截断的实际来源
- [Coding Agent 三层刹车、测试反作弊与 Leading Words](three-brakes-and-leading-words-for-coding-agents.md) — 将编码规范从 `AGENTS.md` 外置到 `CODING_STANDARDS.md` 交独立评审子 Agent 的做法对照
