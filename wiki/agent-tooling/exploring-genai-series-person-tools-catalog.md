# 《Exploring Generative AI》全系列人物工具与模式库盘点（43 人回扫）

> Sources: Martin Fowler 博客系列《Exploring Generative AI》（34 篇原件，2023-07-26 至 2026-10-13）人物名录回扫与各 GitHub 仓库／官方文档直读，2026-12-29
> Raw: [《Exploring Generative AI》全系列 34 篇出现人名大回扫：三类靶心工具与模式库发现记录](../../raw/agent-tooling/2026-12-29-exploring-genai-34-articles-person-tools-discovery.md)
> Updated: 2026-12-29

## 概览与检索边界

本目录源自精读 Martin Fowler 博客系列《Exploring Generative AI》（34 篇）收官后的全系列人名回扫，严格限定范围在 34 篇原文出现过的作者、正文引用与致谢人名（共约 43 人），面向三个工程靶心全量留存以便后续按需挑选：

- **A（代理小步反馈）**：给编码代理／LLM 提供局部、确定性纠偏信号且防钻指标空子的工具或 hook。
- **B（防大泥球度量）**：检测模块边界、耦合、复杂度、僵尸代码或时间耦合的量化工具。
- **C（增量与架构审码）**：帮人类在不陷入逐行 diff 疲劳的前提下审阅改动影响、依赖拓扑或建立全局理解的工具与模式库。

正文已单篇展开的 `birgitta410/sensors-cli`（28 stars）、`vladikk/modularity`（726 stars）与 `Graphify` 此处仅作交叉定位，重点归档正文未展开的发现；所有功能描述、星数与提交日期均为 2026-12-29 公开源码与文档快照，均未在本机安装运行。

## 一、核心开放许可工具与模式库

### 1. Dan Mutton（第 32 篇致谢）：`Warp`、`Weaver` 与 `harness`

- **[`yearofthedan/warp`](https://github.com/yearofthedan/warp)**（**A / B / C**，TypeScript，MIT，GitHub `0` stars，npm `@yearofthedan/warp` `0.14.1` 于 2026-12 发布，周下载约 `1.6k`，需 `Node 26+`）：
  - 声明式 TypeScript 架构检查器，覆盖模块边界与 `exposes` 入口、循环依赖（`module-cycle`、`file-cycle`）、认知复杂度、LCOM4 内聚度、接口宽度与依赖数量；支持全量 `warp check` 与增量 `warp diff HEAD --since-last-run`（仅报新增或恶化项）；运行时动态拼出的导入路径不检查。
  - **官方 Agent 接线（含防代理改配置护栏）**：Claude Code 提供 `PostToolUse` hook 与 `permissions.ask: ["Edit(warp.yaml)"]`；OMP（标注适配 `@oh-my-pi/pi-coding-agent` `19.1`）扩展 `.omp/extensions/warp.ts` 在 `tool_result` 中对 `edit`/`write`/`ast_edit`/`apply_patch` 运行增量检查（timeout `60_000`），同时在 `tool_call` 中拦截任何涉及 `warp.yaml` 的修改——有 UI 时弹窗 `context.ui.confirm`，无 UI 时直接返回 `block: true`，防止代理自行放宽规则或挂载恶意插件。
- **[`yearofthedan/weaver`](https://github.com/yearofthedan/weaver)**（**C**，TypeScript，MIT，`0` stars，`v0.2.0` 发布于 2026-12，需 `Node 22+`）：基于 TS 编译器 API 查定义、引用、导入者与跨文件重命名／移动（支持 JS/TS，已移除 Vue 支持，非可视化审码器）。
- **[`yearofthedan/harness`](https://github.com/yearofthedan/harness)**（**A**，TypeScript，MIT，`0` stars，2026 年更新）：独立 Docker 容器隔离代理工作区，提交前在 `main` 基准上跑 `./do check` 并将失败回传 `omp` worker（属提交时反馈，文档偏 Mac）。

### 2. Ivett Ördög（第 32 篇正文提及）：`Habit Hooks` 与 `Augmented Coding Patterns`

- **[`habit-hooks/habit-hooks`](https://github.com/habit-hooks/habit-hooks)**（**A / B**，Python `3.11+`，MIT，`317` stars，最新提交 `2026-12-29`）：
  - 以 `habit-sensors <scope flags> | habit-mapper` 管道包装项目现有 linter，将原始规则 ID 归一化为 `24` 个跨语言坏味道中间键（`18` 个 `enforced` + `6` 个 `suggested`），再替换为含拆解步骤与明确 `AVOID` 反敷衍禁令的教练卡片；`habit-snooze` 通过 `.habit-hooks/snooze.json` 静默旧仓存量债、编辑对应文件即自动重新唤醒；退出码 `0` 通过、`1` 命中强制项、`2` 工具故障。
  - **映射维护成本极低**：`generic` 插件包揽 `16` 份通用文案，`typescript` 仅补 `8` 份、`python` 仅补 `2` 份；直读源码确认 Python `ruff.jq` 仅映射 `7` 条 Ruff 规则 ID（`C901`、`PLR0913`、`PLR0915`、`F841`、`F401`、`BLE001`、`invalid-syntax`），TypeScript `eslint.cjs` 仅映射 `16` 条 ESLint 规则 ID；词表外规则直接按原规则 ID 透传至 `uncoached`（默认 `suggest`）。
  - **独立预注册防钻空子评测**：README 援引 [Liina Suoniemi 评测](https://github.com/LiinaSuoniemi/prompt-vs-metric-eval)（`18` 个真实 Python 函数、每条件 `90` 次试验，确定性评分器与人工盲标一致率 `90%`，Cohen's κ `0.85`）：面对裸指标报错，`Sonnet 4.6` 真修率仅 `5.6%`（`79` / `90` 次在钻空子，低于 `Haiku 4.5` 的 `28.9%`）；仅提示 `"improve this code"` 为 `25.6%` 与 `34.4%`；换教练指导后两款模型均升至 `83.3%`（约裸指标均值 `17%` 的 `5×`）。
- **[`lexler/augmented-coding-patterns`](https://github.com/lexler/augmented-coding-patterns)**（**A / C**，`430` stars，更新 `2026-12-17`，正文 CC BY 4.0、代码 MIT）：除 `Approved Scenarios` 外，还提供 `Slice for Review`（将代理大改动按结构变更与行为变更重切为可审小 PR）与 `Plan for Easy Review`（计划期建立团队代码理解）。

### 3. Ben O'Mahony（第 26 篇致谢）：代理反馈、静态坏味道与测试审计套件

| 工具 | 靶心 | 技术与状态 | 核心用途与边界 |
| --- | --- | --- | --- |
| [`benomahony/zanity`](https://github.com/benomahony/zanity) | A / B | Zig，MIT，`16` stars，2026-12 | 多语言静态检查器，抓吞异常、无效测试与重复辅助函数并输出修复提示，支持 watch／pre-commit／CI；规则为启发式 |
| [`benomahony/overwatch`](https://github.com/benomahony/overwatch) | A | Python，MIT，`4` stars，2026-12 | 伴随代理持续跑测试与自定义 watcher（明示支持接入 `zanity`），失败推回当前会话 |
| [`benomahony/testdesiderata`](https://github.com/benomahony/testdesiderata) | A | Python，`2` stars，许可未明示 | 静态扫 Python 测试里的随机性、全局状态、慢操作与 mock，带 CI 与 MCP 接口 |
| [`benomahony/mockbuster`](https://github.com/benomahony/mockbuster) | A | Python，`4` stars，许可未明示 | 扫 Python 测试里的 Mock／patch 并以非零退出码接 pre-commit；只查存在性不判合理性 |
| [`benomahony/comment-agent`](https://github.com/benomahony/comment-agent) | C | Python，`0` stars，2026-12，许可未明示 | 保存文件后由 LSP 调模型把可撤销审码建议插进编辑缓冲区，可转交 Claude Code |
| [`benomahony/NASA-LSP`](https://github.com/benomahony/NASA-LSP) | A / B 边缘 | Python，`6` stars，许可未明示 | LSP/CLI 实时诊断循环、递归、断言等安全关键规则，需按项目取舍 |

### 4. Jörn Dinkla（第 3/8/13/26 篇致谢）：`arclens` 三语言架构度量与 `software-craft`

- **[`jdinkla/arclens-kt`](https://github.com/jdinkla/arclens-kt)**（原 `kotlin-nkp`，GPL-3.0，`1` star）、**[`jdinkla/arclens-java`](https://github.com/jdinkla/arclens-java)**（Kotlin 写、需 Java `21+`，GPL-3.0，`0` stars）、**[`jdinkla/arclens-ts`](https://github.com/jdinkla/arclens-ts)**（TS/React，`0` stars，许可未明示，仓库 About 误写 Kotlin）：均命中 **B / C**，静态计算包或目录的传入传出耦合（Ca/Ce）、不稳定性、循环依赖与圈复杂度，生成 Mermaid／HTML 依赖架构报告。
- **[`jdinkla/software-craft`](https://github.com/jdinkla/software-craft)**（**C**，MIT，`1` star）：Claude Code 提示命令集，含结合 Git 历史共变与调用方排技术债的 `commands/tech-debt.md` 与生成含依赖架构文档的 `commands/arc42-create.md`（非确定性分析器）。

### 5. Emily Bache（第 32 篇致谢）与 Dr. Cat Hicks（第 13 篇致谢）

- **[`texttest/texttest-agentic-skills`](https://github.com/texttest/texttest-agentic-skills)**（**A / C**，LGPL-2.1，`0` stars，`2026-12-24`）与 **[`emilybache/agent-context`](https://github.com/emilybache/agent-context/blob/main/approval-tests.md)**（**A / C**，MIT，`3` stars，`2026-02-03`）：指导代理运行审批测试、读 diff，并明示代理不得擅自批准基线。
- **[`DrCatHicks/learning-opportunities`](https://github.com/DrCatHicks/learning-opportunities)**（**C 边缘**，约 `2.7k` stars，CC-BY-4.0）：`orient` 为新仓或 AI 生成仓库生成人类理解路线图与导览练习。

## 二、其余实查命中与许可证／商业边界

| 人名（篇号） | 工具或模式 | 靶心 | 现状与关键边界 |
| --- | --- | --- | --- |
| Naresh Jain & Joel Rosario（34） | [`specmatic/specmatic`](https://github.com/specmatic/specmatic) 与 [`specmatic-mcp-server`](https://github.com/specmatic/specmatic-mcp-server) | A / C | Core（Kotlin，MIT，`408` stars，`2.58.3`、`2026-12-29`）与独立 MCP（TS，MIT，`14` stars，`2026-05-04`）支持 OpenAPI 契约测试、Mock 与兼容检查；[官方版本表](https://docs.specmatic.io/references/open-source-vs-enterprise) 将 AsyncAPI/Kafka、GraphQL、gRPC、Arazzo 与 stateful mock 列为企业版付费项 |
| Kent Beck（32） | [`KentBeck/TCRSkill`](https://github.com/KentBeck/TCRSkill/blob/main/.cursor/rules/tcr-always.mdc) | A | `3` stars（早期 `TCR` `28` stars）；AI 版 Test && Commit \|\| Revert 提示规则，失败执行 `git restore .`，须隔离工作区且非硬门禁 |
| Michael Feathers（26） | [`delta-flora`](https://github.com/michaelfeathers/delta-flora) / [`scythe`](https://github.com/michaelfeathers/scythe) / [MethodShark](https://gist.github.com/michaelfeathers/862448) | B | Ruby 方法变更频次与长度（`60` stars，2020）；手动埋点找低调用代码（`222` stars，2020）；CRAP 与 CodeScene 另有创始人不归其名下 |
| Erik Doernenburg（24） | [`softvis/churn-charts`](https://github.com/softvis/churn-charts) / [`polymetric-views`](https://github.com/softvis/polymetric-views) / [`toxicity-reloaded`](https://github.com/softvis/toxicity-reloaded) | B / C | Git 共提交时间耦合矩阵（Apache-2.0，`24` stars，`2021-10-22`）；类耦合视图（Apache-2.0，`17` stars，`2014-04-29`，需 MSE）；Java Checkstyle 热点图（`33` stars，`2021-11-18`，无许可声明） |
| Marco Pierobon（3） | [`marcopierobon/gitGraphy`](https://github.com/marcopierobon/gitGraphy) | B / C | VS Code 扩展（`3` stars，2022；Marketplace `1.0.14` 约 `7.1k` 安装），按文件看提交热点与大小，非依赖图 |
| Zhenjia Zhou（26） | [`lifeodyssey/craftsmanship-skills`](https://github.com/lifeodyssey/craftsmanship-skills) | C | `2` stars，2026 年 1 次提交；代码异味与重构审查 Skill 清单，非确定性度量器 |
| Ned Letcher（26） | [`ned2/dashpot`](https://github.com/ned2/dashpot) | C 边缘 | Python，`0` stars，2026 alpha；汇集 PR/worktree/agent 会话调外部 diff；`docs/agent-sessions.md` 实读证实 hook 仅报会话状态，不检代码质量 |
| Chris Ford（26/28） | [`ctford/mcp-nrepl`](https://github.com/ctford/mcp-nrepl) | A 边缘 | Clojure，`8` stars，2026 更新；nREPL 交互求值 MCP 桥 |
| Geoffrey Huntley（27） | [`Ralph loop`](https://ghuntley.com/loop/) | A 边缘 | 单任务循环编排模式，须自配反馈与终止门禁 |
| Jigar Jani（29/30） | 正文提及 [`KnowifyLab/Understand-Anything`](https://github.com/KnowifyLab/Understand-Anything) | C | TS，`98199` stars，`2026-12-29` 更新（第三方仓，代码知识图谱）；本人 LinkedIn `2025-07-24` 提过 `sonar-fixer` 但未查到公开代码仓 |

## 三、命中靶心但为非商业许可（商用前须核验）

- **Vlad Khononov（第 28 篇）**：[`vladikk/modularity`](https://github.com/vladikk/modularity)（C，`726` stars，`2026-04-04`，CC BY-NC-SA 4.0，AI 模块性审查技能，本人无额外量化耦合工具）。
- **Ivett Ördög（第 32 篇）**：[`devill/refakts`](https://github.com/devill/refakts)（TS，`77` stars，`2026-07-16`，自称概念验证）与 `SpecRec`（[`specrec-csharp`](https://github.com/devill/specrec-csharp) `9` stars、`specrec-java` `5` stars、`specrec-python` `1` star；`specrec-ts` 已弃用且引向的 `global-object-factory-ts` 返回 404），均采用 **PolyForm Noncommercial 1.0.0** 非商业许可。

## 四、下轮跨系列扩搜起点（取自 `warp` 横向对照）

`yearofthedan/warp` 的 `docs/other-tools.md` 已给出 7 款相邻结构检查工具，可直接作为后续跳出本系列人物范围扩搜的种子名单：`dependency-cruiser`、`eslint-plugin-boundaries`、`Sheriff`、`knip`、`fallow`（Rust 编写，`fallow audit` 仅对增量违规失败）、`archy`（Python 分层与 `archy diff --since <ref>`）与 `Sonargraph`（含免费版的商业多语言架构基线门禁）。

## 五、已排查无强命中名单（归档防重复）

本轮已核查但未发现归属明确且强命中 A/B/C 的新开源工具：Birgitta Böckeler（公开仓 7 个均已在正文覆盖）、Matteo Vaccari（`basic-with-claude`、`does-tdd-help-with-ai`、`tdd-coach` 属演示与单次实验）、Unmesh Joshi（`tickloom` 属分布式仿真、`PlantUmlSteps` 属手写时序图）、Giles Edwards-Alexander（`Talwrn` 仅见设计博文无公开仓）、Kief Morris、Paul Sobocinski、Xu Hao（徐昊）、Bharani Subramaniam、Lilly Ryan、Martin Fowler 本人（2025–2026 未发独立工具）、Jim Gumbley（`philby` 偏通用 tmux 工作区）、Christoph Burgmer（`csscritic` 偏 UI 截图回归、`buildviz` 偏 CI 耗时）、Lukasz Plotnicki（`claude-typescript-native-lsp` 受 Claude Code issue #101041 pull diagnostics 限制）、Shunjiro Yatsuzuka、Kiran Prakash、Aleksei Bekh-Ivanov、Mike Mason、Kevin Bralten、Vignesh Radhakrishnan、Sarah Taraporewalla、Steve Upton、Karrtik Iyer、Swapnil Phulse、Syed Atif Akhtar、Gary Bernhardt。

## See Also

- [AI 时代防大泥球（Big Ball of Mud）代码结构审查工具全景与同仓实测（26 款）](ai-era-big-ball-of-mud-review-tools-catalog.md)
- [APOSD 代码结构度量、`graphify` 审码边界与人类审查工具全景](aposd-structure-metrics-and-human-review-tools.md)
- [编码代理的质量传感器、环内 TDD、重构经济学与本地模型边界](../harness-engineering/sensors-agent-tdd-refactoring-and-local-models.md)
- [Behavioral Harness 的成本收益实验](../harness-engineering/behavioral-harness-cost-experiment.md)
