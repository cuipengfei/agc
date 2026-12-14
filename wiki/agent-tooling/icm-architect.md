# ICM Architect：用文件夹结构组织 agent 工作的 skill

> Sources: [RinDig/icm-architect](https://github.com/RinDig/icm-architect) 的 README、SKILL.md、references、templates 与 scripts（快照提交 `8bc2f56`，2026-10-24）；[arXiv:2603.16021](https://arxiv.org/abs/2603.16021)（2026-03-17）；GitHub REST API 与 Issues/PR（2026-12-06、2026-12-14）；[Hidden Logic Lab 实测评审](https://www.hiddenlogiclab.com/reviews/icm-architect)（2026-12-08）；[jonathanmalkin/icm-field-guide](https://github.com/jonathanmalkin/icm-field-guide)（2026-12-14 读取）
> Raw: [ICM Architect 仓库、论文与脚本边界摘录](../../raw/agent-tooling/2026-12-06-icm-architect-repo-and-paper.md); [Hidden Logic Lab 脚本实测评审摘录](../../raw/agent-tooling/2026-12-08-hidden-logic-lab-icm-architect-review.md); [ICM Architect 热度、作者主页与社区 Field Guide 选型摘录](../../raw/agent-tooling/icm-architect-traction-and-field-guide.md)
> Updated: 2026-12-14

## 定位

ICM Architect 是一个 Agent Skill：目录以 `SKILL.md` 为入口，附带参考资料、空白模板和四个 Python 脚本。它把工作顺序、规则、输入、产物和检查点写成文件夹与 Markdown 文件，让宿主 agent 在需要时读取对应文件。仓库本身没有模型客户端、服务端、调度器或执行引擎；实际的读写、检查、迁移和异常处理由宿主 agent、用户与可选脚本完成。

方法来自 Jake Van Clief 与 David McDermott 的论文《Interpretable Context Methodology: Folder Structure as Agent Architecture》，仓库以 MIT 许可证发布。ICM 的全称是 Interpretable Context Methodology；论文摘要同时把这套方法称作 Model Workspace Protocol（MWP）。

## 给谁用

它面向已经有文件读写能力 agent、并且存在重复性知识工作的人。仓库描述了三类主要使用者：

| 使用者 | 要解决的任务 |
|---|---|
| 个人知识工作者、内容作者 | 第二大脑；把访谈、研究或素材整理成课程、脚本、文档的知识基础 |
| 团队与咨询服务使用者 | 团队知识、组织流程、数据资产、治理边界与自动化试点 |
| repo、文件夹或 vault 的维护者 | 重构现有文件树；建立后续 agent 可查询的内容地图与改动影响地图 |

使用前需要把完整目录放进宿主的 skills 目录，目录名保持 `icm-architect`。README 列出的宿主包括 Codex、Gemini CLI、Hermes Agent、Claude Code、Cursor 与 GitHub Copilot；Claude apps 用 ZIP 上传，其他模型可以直接读取目录或 `SKILL.md`。这些是安装说明与兼容声明，仓库没有附带跨宿主测试。

四个脚本只使用 Python 标准库，没有 shell 的 agent 可以跳过。交互图 `viz.py` 从 CDN 加载 Cytoscape 与 Marked，查看时需要联网。

## 用来做什么

它有两个模式：

**Build**：从人对工作的描述中提取阶段、检查点、稳定规则与每次变化的输入，选择一种组织形态，搭建最小的目录、入口、合同和模板，再用 walk test 验证。它要求先问清重复单位、一次工作如何开始与结束、在哪里停下来检查、什么每次不变、最终交付什么，以及还有谁会使用。若一件工作用一条保存好的提示词就能完成，它明确建议不要建工作区。

**Restructure**：对现有文件夹、repo 或 vault 做只读盘点，找出已经存在但缺少骨架的流程、记录库或地图；把文件分成 catalog、contract、factory、product、dead 五类；在移动前查清内部链接、相邻路径、符号链接以及外部 repo、配置、定时任务和 agent 配置中的引用；给出迁移图并等待批准；然后复制、核对数量与内容 hash、移除原件；最后跑 walk test。仓库提供完整操作说明，没有自动迁移程序。

产出的工作区由三种 primitives 组成：

| Primitive | 文件形态 |
|---|---|
| Sequence | `01_`、`02_` 等编号目录；前一步的 `output/` 是后一步的输入 |
| Shelf | 同一形状的文件目录；每个实例从同一模板复制 |
| Catalog | 小型指路文件：`AGENTS.md`、`CONTEXT.md`、生成的索引或图；只指向下层，不承载正文 |

五种 form 是这三种 primitives 的配方：

| Form | 重复单位 | 适合的任务 |
|---|---|---|
| Pipeline | 一轮有交付物的流程 | 每周或每天重复的研究、脚本、制作、报告 |
| Record library | 持续积累的记录 | 客户、人员、会话、交易；每条记录复制同一模板并带状态行 |
| Knowledge bundle | 相互链接的知识笔记 | 领域 wiki、个人知识模型、课程或文稿的资料基础 |
| Context map | 团队、流程、数据资产节点 | 组织流程梳理、数据流、治理与自动化试点 |
| System map | 名词卡、动作卡与影响索引 | 理解陌生 repo/vault，回答改一处会影响什么 |

## 典型场景

Pipeline 的例子是研究、脚本、制作三个阶段：`stages/01_research/output/` 交给 `02_script`，再交给 `03_production`；每个阶段有自己的 `CONTEXT.md`，写明本次输入、每次运行的参考、输出和检查。中间产物是人可以直接打开编辑的 Markdown 文件，检查点放在人本来就会停下来判断的位置。

Record library 适合客户或人员档案：每条记录从 `_templates/record-template/` 复制，记录自己的 frontmatter 写 `status:`，`records/_index.md` 由 `index.py` 从记录重新生成。

Knowledge bundle 适合把访谈、研究和讲述者原话整理成可导航的资料包。仓库提供从来源构建的分片流程：Frame、带入来源、完整阅读、概念、外部事实、计划、walk test；每片结束由人审阅。引语放在 `In their words` 下并标注来源位置，作者解读放在 `Note`；缺失的故事、数字和决策进入 `Open`，不允许 agent 代写。`quotes.py` 用来检查英文引语是否出现在来源中，以及禁词是否越界。

Context map 把团队、岗位、流程、数据资产、治理和跨团队模式做成节点；流程节点记录 owner、频率、价值 1–5、痛点 1–5，以及 `consumes:` / `produces:` 路径。模板把 value + pain 较高者标为自动化试点候选，跨团队模式要求至少三次独立出现。

System map 把 repo 或 vault 中的名词做成对象卡、动词做成流程卡，再用 `effects/` 索引影响范围，供后续 agent 在不读取整棵树的情况下定位改动影响。

仓库外部的使用证据有三类。论文给出研究→脚本→动画的三阶段流程、课程幻灯片的五阶段流程，以及生成工作区的五阶段 builder；Issue #6 报告在约 15 个 repo 的咨询工作区做重构，一次发现 26 个失效指针、地图漂移、重复目录和缺少合同的问题；Issue #16 报告 agent 完成了迁移与 hash 核对，却漏掉备份确认。前两类是作者或用户的自报告，第三类是在快照提交上重跑 Restructure 的失败报告。

## 收益与边界

有文件机制支撑的收益：

- **状态可见。** 产物在 `output/`，记录状态写在记录自身，非人工检查在产物旁写 `check.md`，第一行 `pass` 或 `fail: <why>`。打开目录能看到已存在什么、哪些检查通过。
- **中间结果可修改。** 每步产物是普通 Markdown 文件；在下一步开始前直接编辑文件，下一次读取的就是修改后的版本。检查点越靠前，修正成本越低。
- **上下文范围可审计。** 阶段合同列出本次输入与每次运行的参考，并写明不要读取的内容；方法要求一个阶段连同输入控制在约 8,000 tokens 以内。
- **记录与索引形状统一。** 新记录从模板复制，索引由脚本从记录重建，减少手工维护目录造成的漂移。
- **跨宿主可搬运。** 工作区是纯文本，入口是 `AGENTS.md`；`CLAUDE.md` 与 `GEMINI.md` 只保存一行指针，不复制正文。

这些收益依赖合同质量与执行纪律。仓库没有调度器，编号不会自动运行阶段，`check.md` 也不会被自动读取并阻止下一步；这些是写给 agent 的约定。Issue #16 就是约定被漏执行的例子。

仓库状态与脚本边界：

| 项目 | 实测或源码事实 |
|---|---|
| 维护状态 | 默认分支 13 个提交，3 个已合并 PR，10 个关闭未合并 PR；9 个 open issue，7 个 open PR；没有 GitHub Releases |
| 测试与 CI | 仓库根目录没有测试目录与 CI 配置 |
| 链接检查 | `links.py` 只检查限定目录和限定写法；工作输入的父目录存在即可通过，外链、锚点与 wikilink 不检查 |
| 引语检查 | `quotes.py` 的归一化只保留 `[a-z0-9]`；非拉丁引语可能归约为空片段而误通过。PR #20 报告了该问题，仍未合并 |
| 大索引 | Issue #23 报告 354 条概念笔记时 `_index.md` 约 28,000 tokens，超过 8,000 tokens 的加载目标 |
| 空参数 | Issue #29 报告 `links.py` 在 ROOT 不存在或参数错误时可能输出 `0 files` 并以 0 退出 |
| 敏感内容 | `access_tier` 是文档标签；`links.py` 的图节点不输出该字段，`viz.py` 把节点正文一起打包进 HTML，并按原样渲染 Markdown 生成的 HTML |

`viz.py` 还从 jsDelivr 加载 Cytoscape 与 Marked，查看页面需要联网；正文经 `marked.parse()` 后写入 `innerHTML`。把含敏感笔记的工作区直接生成 HTML 并发布，超出这套脚本能保证的范围。

Hidden Logic Lab 在 2026-12-08 针对提交 `8bc2f5610d3843b3ffa31a142effe6b6337fef3c` 做了独立脚本实测：在三阶段 demo 中留空 `02_draft/output/`、提前放入 `03_review/output/final.md` 且不放 `check.md`，运行 `links.py` 仍输出 `7 files, 8 links and inputs checked, 0 broken` 并以 0 退出；对跳出工作区的相对路径 `../../../clean-outside/outside-note.md`，只要父目录 `clean-outside/` 存在同样放行，直到删掉该目录才以 1 退出。`index.py` 只列各阶段合同、不列 `output/` 产物；`quotes.py` 在英文最小测试中将删掉 `"not"` 的改写引文以退出码 1 拦下。四个脚本仅导入标准库（`json`、`os`、`re`、`sys`、`bisect`、`urllib.parse`、`pathlib`），未发现 `subprocess`、socket 客户端或 `urllib.request`；`viz.py` 生成的 `viz.html`（15,176 字节）从 jsDelivr 加载 `cytoscape@3.28.1` 与 `marked@12.0.0` 且无 `integrity` 属性。

热度与作者背景方面，2026-12-08 Shields.io 徽章显示 `9.7k` stars，2026-12-14 GitHub REST API 实测为 `12169` stars、`1044` forks。作者账号 `RinDig`（显示名 `JV`）置顶仓库多为 LLM 心理测评与网络论据分析等社科研究，`README.md` 附带 Skool 社区 `Clief Notes`。

论文与 README 对效果的表述需要分开看。论文认为顺序流程中由人逐步审核时，多 agent 框架带来不必要的工程开销；它没有报告在相同任务上与框架或单体提示词的受控对照。约 8,000 tokens 对 30k–50k tokens 的比较是上下文规模，不是质量或成本的因果测量。跨模型效果等价性也被论文列为未研究问题。

作者在 `SKILL.md` 中明确划出边界：实时多 agent 协作、高并发多用户服务和流水线中段自动分支需要框架代码；ICM 面向顺序、有检查、可重复的知识工作。

## 如何实现

`SKILL.md` 共 122 行，结构是：frontmatter → 十条不变量 → 模式选择 → 三种 primitives → Build 与 Restructure 流程 → walk test → 使用边界 → 资源路由。参考材料按需读取：

| 文件 | 职责 |
|---|---|
| `references/core.md` | 五层上下文、合同格式、命名、知识库规则、步骤上下文大小 |
| `references/forms.md` | 五种 form 的骨架、定义性动作与失败模式 |
| `references/system-map.md` | System map 的审计流程、对象卡与流程卡、影响索引、walk test |
| `references/bundle-from-sources.md` | 从来源构建 Knowledge bundle 的分片流程、引语规则与隐私规则 |

`assets/templates/` 有 14 个模板：通用入口与流程 4 个，Context map 2 个，System map 2 个，来源型 Knowledge bundle 6 个。`scripts/` 有 4 个标准库 Python 脚本：

| 脚本 | 实际作用 | 边界 |
|---|---|---|
| `links.py` | 检查 Markdown 链接、`consumes:`/`produces:` 路径、入口 import 与 Inputs 下的反引号路径；可生成 JSONL 图 | 跳过模板、raw、归档等目录；外链、锚点、wikilink 不检查；工作输入只要求父目录存在 |
| `index.py` | 从目录内笔记和记录 `CONTEXT.md` 重建 `_index.md` | 只重建指定目录；没有分片或 token 预算 |
| `quotes.py` | 检查引语是否在来源中、位置是否存在、删节是否丢掉否定词、禁词是否越界 | 归一化只保留 `[a-z0-9]`；非拉丁引语存在误通过路径 |
| `viz.py` | 读取一个或多个 JSONL 图，生成交互图 `viz.html` | 从 CDN 取前端库；把节点正文打包进 HTML 并渲染 |

工作区的五层上下文是：

| 层 | 文件 | 回答的问题 |
|---|---|---|
| L0 | 根 `AGENTS.md` | 我在哪里 |
| L1 | 根 `CONTEXT.md` | 我该去哪里 |
| L2 | 阶段 `CONTEXT.md` | 我该做什么 |
| L3 | `references/`、`_shared/` | 适用什么规则 |
| L4 | `output/`、运行材料 | 我正在处理什么 |

Pipeline 的最小目录形态：

```text
workspace/
├─ AGENTS.md               identity + routing table
├─ CONTEXT.md              the pipeline in one screen
├─ stages/
│  ├─ 01_research/   {CONTEXT.md, references/, output/}
│  ├─ 02_script/     {CONTEXT.md, references/, output/}
│  └─ 03_production/ {CONTEXT.md, references/, output/}
├─ _shared/                factory: voice.md, design-system.md
├─ _tools/                 scripts the stages call
└─ setup/questionnaire.md  configures the factory once
```

每个工作目录的 `CONTEXT.md` 写明精确输入路径、处理步骤、输出位置和一个具体检查。检查由人、脚本或小模型执行；非人工检查把结论写进 `check.md`。`AGENTS.md` 只保留身份、目录表和按任务去向的路由，其他入口用一行指针指向它。

walk test 是冷启动验证：一个没有记忆的 agent 只凭文件，能否在入口加最多两次读取内回答自己在哪、该去哪；任一工作目录是否有精确输入、任务、输出和检查；能否只根据磁盘内容判断状态；路由文件是否承载了正文；同一事实是否存了两份；`links.py` 是否通过；一个合同连同输入是否在约 8,000 tokens 以内；每个被打破的不变量是否在发生处写明了原因。

## 选型判断

适合的场景：工作按顺序推进、每步有明确产物、人需要在中间审核、同类工作会重复发生，并且团队愿意维护目录与合同。它带来的主要价值是可见的状态、可编辑的中间产物和可审计的上下文范围，适合不想为顺序流程写编排程序的人。

不适合的场景：需要实时多 agent 协作、高并发多用户服务、自动条件分支或运行时重试；只做一次、没有稳定流程的工作；没有能力执行文件读写和检查的宿主；以及要求开箱即用、无需维护文件约定的团队。

与 LangGraph 一类运行时相比，差异在执行层：LangGraph 提供共享状态、节点与边、持久化、暂停恢复、streaming 与 human-in-the-loop 的运行支持；ICM Architect 提供文件约定、模板和检查点写法，执行仍由宿主 agent 完成。与普通带 `AGENTS.md` 的项目相比，它增加了编号阶段、每阶段合同、factory/product 分离、`check.md` 与 walk test 这套结构；这些约定可以由任何项目自行采用。

社区伴随仓库 `jonathanmalkin/icm-field-guide` 把前置选型拆成五档最小机制：普通文件或清单 → 保存的提示词或 skill → ICM 工作区 → 确定性软件或自动化平台 → 混合方案（ICM 管人工审核部分，软件管系统动作），并用五个准入问题筛人：重复单位、需人工编辑的产物、交接点、权威事实与动作归属（CRM/仓库/数据库继续管实时事实与事务），以及文件系统扛不住的边界（并发写入、自动分支、凭据、敏感数据外泄与不可逆操作）。

编码场景边界：日常写功能、修 bug、重构等开发主循环少有固定顺序流水线，依赖频繁试错、测试验证与并发编辑，不适合用 ICM 编排。与代码库沾边的是外围场景——用 `System map` 整理概念与改动影响地图，或用 `Restructure` 盘点整理多仓库目录；但静态 Markdown 卡片随代码改动容易漂移，精确调用关系与影响面分析仍应依赖 LSP 或源码级索引工具。

## See Also

- [ICM 工作区与 LLM Wiki 的分工](icm-workspace-vs-llm-wiki.md) — 两套协议在变化模型、状态记录、上下文边界、校验脚本与旧目录治理上的差异与选型。
- [harness 接入工具的三条通道](harness-integration-paths.md) — 内置工具、配置分发与外部任务系统的接入差异，可对照本 skill 的“目录即配置”方式。
