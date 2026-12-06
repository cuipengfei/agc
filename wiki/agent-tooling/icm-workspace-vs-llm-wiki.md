# ICM 工作区与 LLM Wiki 的分工

> Sources: Karpathy LLM Wiki 模式（gist，2026-04）；`~/.agents/skills/karpathy-llm-wiki/SKILL.md`（2026-12-06 读取）；RinDig/icm-architect（2026-07-18 创建，2026-10-24 最后 push）；arXiv:2603.16021（2026-03-17）
> Raw: [ICM 侧摘录](../../raw/agent-tooling/2026-12-06-icm-architect-repo-and-paper.md); [LLM Wiki 协议摘录](../../raw/llm-wiki/2026-12-06-karpathy-llm-wiki-skill-protocol.md)
> Updated: 2026-12-06

## 一句话分工

LLM Wiki 处理「已有知识被新来源不断改写」；ICM 工作区处理「一件工作按阶段反复执行」。前者维护内容，后者安排流程。

## 五维差异

| 维度 | LLM Wiki | ICM 工作区 |
|---|---|---|
| 变化模型 | 每份来源先判 New / Update / Disputed / No material，再合并进同题文章；冲突保留旧说法并贴状态块 | 阶段按编号单向推进；每步产物交给下一步；检查不过就停在当前阶段 |
| 状态与历史 | `wiki/log.md` 只追加；`Outdated` 与 `Disputed` 块记录新旧关系 | 磁盘文件即状态；非人工检查在产物旁写 `check.md`，首行 `pass` 或 `fail: <why>` |
| 上下文边界 | 先读全局索引，再全文同义检索；协议不设 token 上限 | L0–L4 五层路由；阶段合同列出本次输入与禁读项；单步目标约 8,000 tokens |
| 校验脚本 | `check_evidence.py` 核对数字、日期与长引语是否原样出现在 linked raw | `links.py` 查链接与输入路径；`quotes.py` 查逐字引语；`index.py` 重建索引 |
| 既有目录治理 | 只管理自己创建的 `raw/` 与 `wiki/` | Restructure 七步迁移；System map 记录改动影响 |

## LLM Wiki 的机制重点

协议把 `raw/` 定为只读，`wiki/` 由模型全权维护。Ingest 先做四种处置判定，再合并；合并后不等索引命中，直接全文检索受影响的文章并逐个更新，这就是级联更新。新旧证据冲突时保留旧说法，贴上状态块，`Never silently rewrite history.` 事实校验靠 `check_evidence.py`：它抓文章里的带单位或较大数字、小数、ISO 日期与长引语，回到 `Raw:` 指向的原文里逐字查找。

它的检索入口是全局索引加全文搜索，没有阶段、检查点与单步加载预算。它适合回答「库里现在怎么说这件事」，也适合让知识库随材料累积而修订。

## ICM 工作区的机制重点

ICM 把工作拆成三种 primitives：sequence 用编号目录串顺序，shelf 用同形文件目录装记录，catalog 用小型文件指路。五种 form 是这三者的组合。每阶段一份 `CONTEXT.md` 写明输入、处理、输出与检查；跨次运行不变的规则放 Factory，每次新生的产物放 Product。walk test 要求一个没有记忆的 agent 只靠文件就能定位、行动并报状态。

在五种 form 里，只有 Knowledge bundle 与 LLM Wiki 接近：它把一批既定访谈或研究编成服务下游交付物的知识包，按批分片推进。它没有持续吸入新来源、全库级联更新与冲突状态块这套流程，`index.py` 也不做增量合并。

## 选型

知识会随新来源被改写，并且需要保留旧结论与冲突记录时，用 LLM Wiki。`agc` 仓库的 `raw/` 与 `wiki/` 就属于这一档，日常 ingest、query、lint 都走这套协议。

同一套多阶段流程要重复执行，且每步需要人审核时，用 ICM 的 Pipeline。典型形态是研究、大纲、终稿三步，大纲阶段停下来让人改，改完再进入下游。

已有杂乱目录、陌生 repo 或 vault 需要迁移与影响分析时，用 ICM 的 Restructure 与 System map。它先只读盘点、分类文件、查清外部引用者，再出迁移图等待批准。

两类系统可以并用：重复执行的生产线用 ICM 产出，稳定结论再按 LLM Wiki 的 Archive 流程回填成 wiki 页面。

## 证据边界

ICM 论文里的 8,000 tokens 与 30k–50k tokens 是上下文规模比较，不是质量或成本的对照结果；仓库没有测试目录与 CI。脚本有三处已知边界：`quotes.py` 的归一化只保留 `[a-z0-9]`，非拉丁引语可能误通过（修复 PR #20 未合并）；`index.py` 在笔记增多后写出超长索引（Issue #23 实测 354 篇约 28,000 tokens）；`links.py` 在 ROOT 不存在或参数错误时可能输出 `0 files` 并以 0 退出（Issue #29）。

ICM 没有调度器，编号不会自动运行阶段，`check.md` 也不会被自动读取并阻止下一步；这些是写给 agent 的约定。本次对照读取了两份协议正文与 ICM 的 references、scripts，没有读取 `karpathy-llm-wiki/references/` 下的模板文件。

## See Also

- [ICM Architect：用文件夹结构组织 agent 工作的 skill](icm-architect.md)
- [Karpathy LLM Wiki 模式](../llm-wiki/karpathy-llm-wiki-pattern.md)
