# watchdog-review-design

> Sources: raw/harness-engineering/2026-09-20-watchdog-review-design.md, 2026-09-20; 本会话 WATCHDOG.md 重构记录, 2026-09-26; WATCHDOG.md 免责句式禁令与共用反免责清单, 2026-10-25, 2026-11-05; 表达与审查规则改动, 2026-11-22; WATCHDOG.md 体量压缩与发送路径闭合, 2026-12-08; OMP watchdog.ts/at-imports.ts 源码核验、expandAtImports 测试与 RuleRefactorLossAudit 两轮审查（commit `6422818`）, 2026-12-13; WATCHDOG.md 主代理捧哏定位、取消自动展开与去冗余重构（commit `b777186a61`）, 2026-12-24; 全局规则词表分级与 WATCHDOG.md 联动同步（commit `f3e0464ca2`）, 2026-12-27
> Raw: [watchdog 审查设计笔记摘录](../../raw/harness-engineering/2026-09-20-watchdog-review-design.md); [WATCHDOG.md 重构与 jevify 盘点](../../raw/harness-engineering/2026-09-26-watchdog-md-restructure.md); [「不能证明」免责句式的禁令与 Best Guess 替代规则](../../raw/harness-engineering/2026-10-25-cannot-prove-ban-and-best-guess-rules.md); [防御式免责表达的治理与规则强化](../../raw/harness-engineering/2026-11-05-anti-cya-disclaimer-governance.md); [主代理与 Advisor 共用的反免责表达标准](../../raw/harness-engineering/2026-11-05-shared-anti-cya-checklist.md); [表达与 Watchdog 审查规则改动](../../raw/harness-engineering/2026-11-22-writing-and-watchdog-config-changes.md); [WATCHDOG.md 体量压缩、发送路径闭合与跨文件冲突矩阵](../../raw/harness-engineering/2026-12-08-watchdog-compaction-and-send-path-closure.md); [全局 CLAUDE.md 与 WATCHDOG.md 编码规则外置、@ 导入实测与可读性审查](../../raw/harness-engineering/2026-12-13-claude-md-watchdog-split-and-at-import.md); [全局 CLAUDE.md 英文工程术语规则与 WATCHDOG.md 按 OMP 19.7.0 重构实录](../../raw/harness-engineering/2026-12-16-claude-md-terms-and-watchdog-omp-19-7-rewrite.md); [全局规则体系重构、人话改写规律与 45 会话过密回复实测摘录](../../raw/harness-engineering/2026-12-24-rule-system-redesign-human-talk-and-density-audit.md); [block-cya-and-br.md 事后提醒机制、正则放宽与本机 judge 配置实测](../../raw/omp-ttsr/2026-12-24-block-cya-regex-fix-and-judge-model-config.md); [全局规则两轮重构、词表分级方案 A 与 GlobalRulesLLMJudgeV2 复审实证摘录](../../raw/harness-engineering/2026-12-27-global-rules-overhaul-and-judge-v2-audit.md)
> Updated: 2026-12-27

Advisor 自审需要结构化框架，以便区分可观测的会话数据、Advisor 的明确断言，以及缺少可核对证据的部分。

## 设计依据

来自会话调查（2026-09-20），Advisor 的输出常将证据与结论混合（“这是错误的”、“那是个 bug”）而不指向具体的 JSONL 行或会话状态。为有效审查，审查者应先陈述：

- 会话数据本身说了什么？
- Advisor 声称了什么？
- Advisor 的说法里，哪些部分能对上具体的 JSONL 行或会话状态？

## 三桶审查思路

根据 `watchdog-improvement-input.md`（2026-09-19）第 135 行：“三桶是结构化、可审计的 inferential step，不是软件意义上的 deterministic check；自然语言抽取仍可能出错。” 这一原则提醒审查者在评估 Advisor 时应区分三类信息，尽管具体桶名未在源文件给出，我们在此仅保留其结构化思路的启示。

## 证据链

- `unified-timeline.md` 第 3 行明确“时间为 JSONL 中的 UTC”；跨时区关联以 UTC 为准。
- `advisory-correlation.json`（2026-09-20）把 Advisor 的 `advise` 工具调用（共 21 次，包含 advisorLine/advisorEntryId/advisorTime）映射到主会话线（mainLine）。
- 有界 transcript 中的 `[shaken ~N tokens — recover: artifact://…]` 标记表示原文可回收（如 advisor-bounded.md:3373 的 ~163 tokens 示例），而非内容不存在。

这些证据把原始会话数据与审查结论连接起来，避免对单行进行孤立解读。

## 发送条件有序散文列表（2026-09-26 重构）

WATCHDOG.md 原有发送时机规则散在三处（重复提醒限制、系统标记语义、完成轮发送时机），判级与时机混在一起。重构后合并为唯一「发送条件」有序散文列表，按顺序逐条评估，先命中的生效。

规则形式选散文短句而非表格：读者是 LLM，表格/决策树伪装的可执行逻辑不增加遵从度。次序仍写清（先命中生效），防止宽规则吞掉升级路径。

重构过程中两条漏网分支被逮到：advisor 连抓两次「非高危 blocker 在完成态没有发送路径」（原表只有高危和 concern/nit 行，blocker 掉进缝隙）；jevify 54 块盘点逮到「用户直接呼叫」在发送条件里没有去处。两条都补进了列表。

## jevify 盘点作为重构验证方法（2026-09-26）

用 jevify 对 WATCHDOG.md 全文 54 个内容块做逐块盘点：冻结 rubric（四项改动作为 framing），每个块判定去处（keep / rewrite_facts / consolidate_send / consolidate_highrisk / prune / mixed / other）。

升级规则：top_p < 0.75、mixed、error、send_timing=true 但 dest 非 consolidate_send/highrisk/keep 的块触发人工复核。32 块触发升级，人工推翻 8 处、拆分 2 处、逮漏网 1 处。

双通道验证：同一批 54 个 state 同时用 judge() 循环和 judgeBatch 跑了一遍，dest 判定 53/54 一致。唯一差异块正是人工已裁定进发送条件的那块。

## 禁止「不能证明」式提醒与共用反免责清单

Advisor 的提醒曾反复使用「X 不能证明 Y」这类句式，并把同样的话术传导给主代理，要求它在回给用户的正文里补「但这不代表所有场景/客户端/未来调用都成立」。为此，`~/.omp/agent/WATCHDOG.md` 与 `~/.claude/CLAUDE.md` 对齐为同一份 6 条正面清单与 10 项禁用短语：

- 推断与省略判级：主代理基于现有信息给出当前最佳猜测或最佳解释（best guess / best interpretation）属正常且受鼓励的行为，推断在对应判断处说明；上下文有省略标记且读不到原文时，点名缺哪一段与下一步读什么，其余判断照常给。把推断写成已核实事实、编造执行结果，或给出与现有证据冲突的判断时，按具体问题检查和判级。
- 命令覆盖范围改写为「已确认 X；要确认 Y，下一步需运行 Z」：只跑 `check:ts` 已确认类型检查通过；`bun test … | tail` 未开 `pipefail` 时，`⇒ ok` 只确认 `tail` 成功；测试未走管道且显示 `⇒ ok` 才确认测试通过。
- 共用 6 条正面清单（同时约束主代理与 Advisor）：① 回答用户提出的问题，不替用户增加目标、极端场景或没有依据的限制；② 判断旁写清证据出处和具体运行条件，常规操作或命令输出拿到什么就写什么，一次命令或测试只说明它实际覆盖的部分，不写成「这证明了……」；③ 技术前提、操作边界和影响结论的反面事实正常保留；④ 信息不足时仍给出基于现有内容的判断并标明推断，不得用一串免责话代替判断；⑤ 条件没变不重复同一限定，删掉无实质影响的修饰；⑥ 完成报告只围绕当前任务，写清已完成事项、实际执行的检查结果、其中的失败与跳过项；任务要求但尚未执行的检查写明原因及影响，未经验证的解释按推断表述。
- 10 项禁用短语与判级钩子：提醒正文禁止出现「不能证明」「无法证明」「不能直接证明」「不能据此断定」「不意味着」「不能得出」「并不能说明」「不足以说明」「没有单一研究证明」「不代表所有场景、所有客户端、未来调用都成立」这类套话。
- 判级与改写示范：主代理反复追加免责尾巴、用免责话代替当前判断，或缺少当前任务要求的验证结果、把失败与跳过写成通过，判 `concern`；把常规操作写成「这证明了……」、在同一前提下重复同一限定或偶发免责口癖判 `nit`。提醒用文件行号或会话位置定位原句，给出只使用现有证据的替换文本。

信息不完整或验证未完成时，Advisor 只保留两种提法：要求主代理给出有证据支持的最佳猜测或最佳解释，把依据和仍缺部分写在判断旁；点名当前任务所需的验证，写清具体检查、缺少的结果及其影响，代码功能检查相关测试和实际行为，文档与 skill 文案检查内容、格式、引用和示例一致性。对 skill 文案做真实模型调用、付费 API 实验、压力测试或对照抽样，须经用户明确授权。

规则在 `~/.omp/agent/WATCHDOG.md` 生效，通过 `./pull.sh` 同步到本仓库 `omp/agent/WATCHDOG.md`。

2026-11-22 补充了两类审查：`concern` 检查无具体出处的「社区普遍反映」「很多用户提到」等归因，以及把猜测写成事实空白填补；`nit` 增加开场铺垫、指挥读者反应的旁白、无生命对象使用人的心理动词与强行凑三点排比。`CLAUDE.md` 同步要求保留真实语气、具体人名、数字和日期。

> **Status: Outdated**（2026-12-08）：其中「强行凑三点排比」一条已从 `WATCHDOG.md` 移除。技术说明列三点属常见写法，且 `CLAUDE.md` 从未设该禁令，属单侧规则。其余旁白与拟人化检查保留。

## 体量压缩与发送路径闭合（2026-12-08）

`WATCHDOG.md` 从 205 行、19,061 bytes 压到 59 行、9,239 bytes。压缩的依据是位置度量：判级占 35.6%-62.7%（5,175 bytes，27.1%），提醒怎么写占 62.7%-86.9%（4,604 bytes，24.2%），而决定「发不发」的什么时候提醒排在 86.9%-98.9% 的末尾。本机 `~/.omp/agent/config.yml` 第 91 行把审查模型配成 `sensenova/glm-5.3:low`，属轻量档位，文件却比被审查方的 `CLAUDE.md` 还大。

四项结构动作：

1. **发送门槛提到最前**，按用户直接点名、高危直通、最终回复后静默、没达标或已提醒过就闭嘴、按状态与严重度卡门槛的顺序短路执行。
2. **收尾动作单列**。顺序短路的结构里，宽分支会吃掉后面所有分支。第一版把「最终回复前复核暂存」与「最终回复后静默」放在第五项，而第四项已经覆盖全部剩余的 blocker、concern、nit 与 in-progress 情况，第五项变成不可达路径。审查指出后，终态静默前移到第三项，复核拆成独立收尾小节。
3. **暂存与已提醒分开判定**。旧版重复抑制针对「同一问题已提醒过、没有新证据」；压缩时删掉「已提醒过」，变成「同一个问题没新证据就别再发」，会把只进过暂存、尚未发出的 concern 在第二个完成态错误挡住。修复后明确：只进过暂存的问题不算已提醒。
4. **跨文件对齐**。十句免责禁语与 25 组 AI 禁用词与 `CLAUDE.md` 拉齐，删掉单侧的「三点排比」，明文放行主代理答完纯提问后用 1-2 句陈述句写下一步。加这条放行的理由是：`CLAUDE.md` 已允许该行为，审查文件若不写，审查方缺少对应豁免。至于 `glm-5.3:low` 是否真会把这个合规行为判成越界，本次没有实测。

压缩前查到的六处跨文件冲突：下一步建议新口径未同步到 Advisor；AI 禁用词 25 组对 18 组；「三点排比」单侧存在；模糊归因约束单侧存在；Ponytail 要求结尾报跳过项，而 `CLAUDE.md` 与 `WATCHDOG.md` 都禁止；`WATCHDOG.md` 正文自己踩到「确实」「拆成」「硬套」。

同一轮核查发现硬拦截的缺口：本机审批模式为 `yolo`，既有 5 条 OMP 规则没覆盖 `git` 回滚、`--no-verify`、十句免责短语与 `<br>`；Claude Code 的 `permissions.ask` 覆盖 `git reset --hard`、`git checkout --`、`git clean`，缺 `git restore`、`git revert` 与 `--no-verify`。为此新增两条 TTSR 规则，详见 [TTSR 规则可靠性与误报案例](../omp-ttsr/rule-design-and-false-positive-cases.md)。这类规则是命中后注入提醒，不是硬阻断。

## @ 导入机制核验与可读性改写（2026-12-13）

2026-12-13 重构（commit `6422818`）解决了 `WATCHDOG.md` 引用共享写作清单时的加载语义问题：

- **源码核验**：`/home/cpf/.omp/agent/WATCHDOG.yml` 虽授予 Watchdog `read` 工具，但未配置启动必读触发条件。核查 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/advisor/watchdog.ts` 与 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/discovery/at-imports.ts`（以及 `session-advisors.ts`、`advise-tool.ts`）确认：`discoverWatchdogFiles` 会调用 `expandAtImports` 自动展开独立的 `@path` 导入，但不会展开反引号包裹的普通文件路径。
- **`expandAtImports` 展开验证**：在 `omp/agent/WATCHDOG.md`（64 行，9021 bytes）末尾接入 `@/home/cpf/.claude/writing-style-reference.md` 后，用 `bun` 直接调用 `expandAtImports` 测试 `/home/cpf/.omp/agent/WATCHDOG.md`，原文件从 9,021 bytes 展开为 13,608 bytes（增长 4,587 bytes），展开内容包含完整 25 组禁用词与 10 句免责话。
- **审查补齐与可读性改写**：两轮 `RuleRefactorLossAudit`（`copilot-api/gpt-6.1-sol:high`）补回压缩时遗漏的 2 条 `nit` 规则，把一条 200+ 字的 `nit` 长句分为「说话啰嗦或措辞不当」与「用词与引用毛病」两条，并清除了电报体、公文腔与自踩禁字（「偏」「硬」）。

## 2026-12-16：脱离 GPT-6 Luna、对齐 OMP 19.7.0 源码与轻快搭档设定

旧版 `WATCHDOG.md`（64 行，9,058 bytes）是按 `gpt-6-luna` 当 advisor 编写的，迁就其只看当前步、字面抠条件与易过度升级的特征。随着本机 `/home/cpf/.omp/agent/config.yml` 将主 advisor 切为 `sensenova/glm-5.3:max`（fallback 为 `gemini-4-hydrogen` 与 `gpt-6.1-terra`），对照本机 OMP `19.7.0` 源码核查出 6 处协议漂移并完成重写：

- **去掉过时手工状态机与旧 ack**：`src/advisor/emission-guard.ts` 与 `src/advisor/advise-tool.ts` 已在代码层接管 `#deferredNotes` 延迟队列、去重与预算上限；旧 ack `"Recorded."` / `"Duplicate advice ignored."` 已不存在，现为 `"Delivered."`、`"Queued for the end of the turn. Do not re-raise."` 与 `"Dropped: already raised."` 等。
- **修正系统标记语义**：`src/advisor/runtime.ts` 将 `[in progress — more steps follow]` 移至消息末尾 `---` 下方；`src/session/session-history-format.ts` 已修复 issue `#19164`，将 `[skill-prompt]` 改为 `[skill:<name>]` 并分配 500 字符预算（`SKILL_PROMPT_ARGS_MAX`）；`(unchanged — still in effect)` 仅表示重复注入的 custom context 未变化。
- **轻快搭档设定与终态唤醒边界**：保留单个 `default` advisor，在开头明确开口频率与语气优先于 OMP 内置 `system.md` / `advise-tool.md` 的默认静默要求；附和与点评一律用 `severity: "nit"` 且只在主代理完成当前回复后发，利用 `continueSeverity: concern` 保证只留卡片不唤醒主代理，实质错漏照常按 `concern` / `blocker` 发出。重写后 `WATCHDOG.md` 为 42 行 / 5,445 bytes，经 `expandAtImports` 展开共享清单后为 11,215 bytes。

## 2026-12-24：主代理捧哏定位、取消 `@` 自动展开与删去重复背景（commit `b777186a61`）

本机 `/home/cpf/.omp/agent/config.yml` 当前 `modelRoles.advisor` 为 `sensenova/deepseek-v4.1-flash:max`（回退链为 `aistudio-local/gemini-helium`、`copilot-api/gpt-6.1-terra`）。2026-12-24 对 `omp/agent/WATCHDOG.md` 做整套人话重构与去冗余（最终 50 行、6,754 bytes）：

- **角色对象修正**：明确 Watchdog 是「主代理的捧哏搭档（就像于谦给郭德纲捧哏）」，只做配角，不抢话头重写主答案；平淡答复真没角度可补就安静待着，遇到实质错漏照常以 `concern` 或 `blocker` 指出并给出位置、实测证据与直接改法。
- **取消末尾 `@writing-style-reference.md` 启动展开**：原 2026-12-16 展开后体量为 11,215 bytes，日常代码排查与短评也被迫加载整张 25 组词表。改为日常回复盯着 `/home/cpf/.claude/CLAUDE.md` 里写明的高频禁词、说教话与明显 AI 腔，起草或改写长文、文档、对外文案时再按需对照 `/home/cpf/.claude/writing-style-reference.md`。
- **只留增量机制信息**：删除开头和「四层分工」中重复交代内置 system prompt、`CLAUDE.md` 与三份手册的已知背景，只保留 `/home/cpf/.omp/agent/rules/block-cya-and-br.md` 属于回复后正则预筛加 judge 事后提醒、不会流中拦住这一增量事实，确保免责套话与 `<br>` 底线仍由主代理与 Watchdog 直接盯住。
- **实测观察边界**：虽然 `nit` 清单已纳入过密文字墙标准，但在本会话一次长对比报告中 Watchdog 事后自认仍漏拦了过密表格与行号墙，提示静态审查清单不能自动保证实时命中。

## 2026-12-27：同步词表分级边界与两项新 `concern`（commit `f3e0464ca2`）

配合本轮全局规则词表分级（方案 A）与新增行为准则，`omp/agent/WATCHDOG.md` 同步更新（维持 50 行，体量由 6,754 bytes 微调为 7,054 bytes）：

- **新增两项 `concern` 判级**：在第三节分别补入「被质疑时无新证据就盲从推翻原结论」与「代码审计或架构评审拿不出复现命令、最小用例或具体触发路径却输出空泛『可能存在风险』」。
- **同步日常词表审查边界**：第四节末条明确日常回复只盯 `/home/cpf/.claude/CLAUDE.md` 写明的高频 AI 套话、10 项免责套话、`<br>`、说教话和大厂黑话，不再对日常技术问答套用禁用单字规则或全量中文词表；起草或改写长文、文档、对外文案与润色时，再按需对照 `/home/cpf/.claude/writing-style-reference.md` 的禁用单字规则与全量词表。

## 相关

- reviewer-blind-spots.md（harness-engineering/） — Advisor 自审的常见盲区，本设计旨在减少此类错误
- advisor-context-markers.md（omp-config/） — 表明角色与来源嵌入在会话更新中
- omp-sessions/jsonl-format-and-third-party-parsers.md — 第三方解析器对 JSONL 格式的兼容性

---

文章遵循 karpathy-llm-wiki 模板；新证据（2026-09-20）通过 `Raw:` 字段加入；冻结的 2026-09-03 raw 已在 `reviewer-blind-spots.md` 中通过分号并列引用；文章仅在新证据迫使结论变更时更新。