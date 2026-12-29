# 《Exploring Generative AI》全系列 34 篇出现人名大回扫：三类靶心工具与模式库发现记录

- **Source**: Martin Fowler 博客系列《Exploring Generative AI》（34 篇原件，2023-07-26 至 2026-10-13）人物名录扫描 + 各人物 GitHub 仓库、README、源码、npm、VS Code Marketplace 与官方文档直读
- **Collected**: 2026-12-29
- **Published**: 2026-12-29
- **Scope**: 仅限 34 篇原文出现过的作者、正文引用与致谢人名（共约 43 人），聚焦三类靶心：A 代理小步及时反馈、B 防大泥球量化度量、C 人类增量改动与全局依赖／架构审码；功能与星数均为 2026-12-29 文档与源码快照，均未在本机安装运行

## 一、核心高优先级发现（开放许可／可复用模式）

### 1. Dan Mutton（第 32 篇致谢）

- **Warp**：`https://github.com/yearofthedan/warp`（npm：`https://www.npmjs.com/package/@yearofthedan/warp`）
  - 靶心：A / B / C。
  - 实查规格：TypeScript 架构检查器，MIT，GitHub `0` stars，npm 版本 `0.14.1`（发布于 2026-12，tag `warp-v0.14.1`），npm 官方接口显示周下载约 `1.6k`，需 `Node 26+`；运行时动态拼出的导入路径不检查。
  - 检测维度（`docs/rules.md`）：模块边界（声明每个模块允许依赖谁与 `exposes` 对外入口）、循环依赖（`module-cycle`、`file-cycle`）、认知复杂度、LCOM4 内聚度、接口宽度与依赖数量；支持 `warp check` 全量检查与 `warp diff HEAD --since-last-run` 只报告相对基线新增或恶化的架构退化。
  - 官方 Agent 接线（`docs/agents-and-ci.md`）：
    - Claude Code：在 `.claude/settings.json` 配 `PostToolUse` hook（matcher `Edit|MultiEdit|Write`）执行 `pnpm exec warp diff HEAD --since-last-run --reporter claude-hook`，并配 `permissions.ask: ["Edit(warp.yaml)"]`。
    - OMP（标注适配 `@oh-my-pi/pi-coding-agent` `19.1`）：`.omp/extensions/warp.ts` 在 `tool_result` 中对 `edit`、`write`、`ast_edit`、`apply_patch` 运行 `pnpm exec warp diff HEAD --since-last-run --reporter omp`（timeout `60_000`）；同时在 `tool_call` 中拦截任何涉及 `warp.yaml` 的编辑，调用 `context.ui.confirm` 弹窗询问，在无 UI 场景下直接返回 `block: true`，防止代理自行修改传感器配置或加载恶意插件。
  - 横向对照与下轮扩搜起点（`docs/other-tools.md`）：官方直接列出了 7 款同类工具的差异对比——`dependency-cruiser`（正则 path 规则）、`eslint-plugin-boundaries`（编辑器 ESLint 规则）、`Sheriff`（按文件夹 `index.ts` barrel 与 tag）、`knip`（未用文件／导出／依赖）、`fallow`（glob zone + 环／复杂度／重复／未用，`fallow audit` 仅对增量失败）、`archy`（Python 分层、环、复杂度、重复与 `archy diff --since <ref>`）、`Sonargraph`（商业工具含免费版，支持 Java/C#/Python/TS 架构描述语言与基线门禁）。
- **Weaver**：`https://github.com/yearofthedan/weaver`
  - 靶心：C。TypeScript 编译器 API 查询定义、引用与导入者，并支持跨文件重命名与移动；MIT，`0` stars，`v0.2.0` 发布于 2026-12，支持 JS/TS，需 `Node 22+`，已移除 Vue 支持；非可视化审码器。
- **harness**：`https://github.com/yearofthedan/harness`
  - 靶心：A。TypeScript，MIT，`0` stars，2026 年更新；每个 agent 在独立 Docker 容器中工作，提交前在基于当前 `main` 的环境执行 `./do check`，失败结果与日志回传给 `omp` worker；属提交时反馈，文档主要面向 Mac。

### 2. Ivett Ördög（第 32 篇正文提及与致谢）

- **Habit Hooks**：`https://github.com/habit-hooks/habit-hooks`（官网 `https://habit-hooks.com/`）
  - 靶心：A / B。Python `3.11+`，MIT，`317` stars，默认分支最新提交 `2026-12-29`。
  - 架构：`habit-sensors <scope flags> | habit-mapper` 管道；前端 `habit-sensors` 调用项目已有 linter 并将原始规则 ID 归一化为工具无关的坏味道中间键（smell key），下游 `habit-mapper` 按键匹配短教练指导文案（含拆解步骤与明确 `AVOID` 反敷衍禁令）；`habit-snooze` 维护 `.habit-hooks/snooze.json` 棘轮机制，静默旧仓存量债、一旦编辑该文件自动重新唤醒。退出码 `0` 通过、`1` 命中强制坏味道、`2` 工具或配置故障。
  - 映射规模实读：全项目只维护 `24` 个坏味道词表（`18` 个 `enforced` + `6` 个 `suggested`），`generic` 通用插件提供 `16` 份通用教练文案，`typescript` 插件补 `8` 份、`python` 插件补 `2` 份。实读源码映射表：Python `plugins/python/src/habit_hooks_python/ruff.jq` 仅映射 `7` 条 Ruff 规则 ID（`C901`、`PLR0913`、`PLR0915`、`F841`、`F401`、`BLE001`、`invalid-syntax`）；TypeScript `plugins/typescript/src/habit_hooks_typescript/sensors/eslint.cjs` 仅映射 `16` 条 ESLint 规则 ID（含 `max-params` 与 `no-unused-vars` 的 `@typescript-eslint/` 变体）；词表外规则不丢弃，直接按原规则 ID 透传至 `uncoached`（默认 `suggest`）。
  - 独立预注册评测（README 援引 `https://github.com/LiinaSuoniemi/prompt-vs-metric-eval`）：`18` 个真实 Python 坏味道函数、每函数 `5` 次试验、每条件 `90` 次试验，确定性评分器与人工盲标一致率 `90%`（Cohen's κ `0.85`）。面对裸指标报错（如 `function is too complex (11 > 5)`），`Sonnet 4.6` 真修率仅 `5.6%`（`79` / `90` 次在钻空子，低于 `Haiku 4.5` 的 `28.9%`）；对照组仅说 `"improve this code"` 为 `25.6%` 与 `34.4%`；改用教练指导文案后两款模型真修率均升至 `83.3%`（约裸指标均值 `17%` 的 `5×`）。
- **Augmented Coding Patterns**：`https://github.com/lexler/augmented-coding-patterns`（站 `https://ai-coding-patterns.dev/` / `https://lexler.github.io/augmented-coding-patterns/`）
  - 靶心：A / C。`430` stars，更新 `2026-12-17`，正文 CC BY 4.0、代码 MIT。
  - 核心模式：`Approved Scenarios`（输入与预期输出写入可读 approval 文件对比 diff，测试底座由人先审）、`Slice for Review`（代理完工后按结构变更与行为变更重切为可独立审查小 PR）、`Plan for Easy Review`（计划期先建立团队代码理解）。模式文档，非自动执行器。

### 3. Ben O'Mahony（第 26 篇致谢）

- **zanity**：`https://github.com/benomahony/zanity` — 靶心 A / B；Zig，MIT，`16` stars，2026-12 更新；多语言静态检查器，识别吞异常、无效测试与重复辅助函数并输出修复提示，支持 watch、pre-commit、CI；启发式规则非质量证明，可选 infer 模式调模型。
- **overwatch**：`https://github.com/benomahony/overwatch` — 靶心 A；Python，MIT，`4` stars，2026-12 更新；在 agent 修改代码旁持续运行项目测试与自定义 watcher（文档明示支持接入 `zanity`）并将失败推回当前会话；首次常需跑全量基线，宿主钩子能力各异。
- **testdesiderata**：`https://github.com/benomahony/testdesiderata` — 靶心 A；Python，`2` stars；静态扫描 Python 测试中的随机性、全局状态、慢操作与 mock 等，提供 CI 与 MCP 接口；部分审查需 AI，许可证未明示。
- **mockbuster**：`https://github.com/benomahony/mockbuster` — 靶心 A；Python，`4` stars；扫描 Python 测试里的 Mock/patch，支持 strict 非零退出码与 pre-commit；只检测存在性，不判断 mock 是否合理；许可证未明示。
- **comment-agent**：`https://github.com/benomahony/comment-agent` — 靶心 C；Python，`0` stars，2026-12 更新；保存文件后由 LSP 调模型审阅并在编辑缓冲区插入可撤销建议注释，可交给 Claude Code 处理；许可证未明示。
- **NASA-LSP**：`https://github.com/benomahony/NASA-LSP` — 靶心 A / B 边缘；Python，`6` stars；LSP/CLI 提供循环、递归、断言等安全关键规则即时诊断；许可证未明示。

### 4. Jörn Dinkla（第 3、8、13、26 篇致谢）

- **arclens-kt**（原 `kotlin-nkp`）：`https://github.com/jdinkla/arclens-kt` — 靶心 B / C；Kotlin，GPL-3.0，`1` star；静态计算包 Ca/Ce 耦合、不稳定性、循环依赖与圈复杂度，产出 Mermaid 架构图；不支持重复代码与历史趋势。
- **arclens-java**：`https://github.com/jdinkla/arclens-java` — 靶心 B / C；Kotlin 编写，GPL-3.0，`0` stars，需 Java `21+`；分析 Java 包耦合、循环依赖、类层次与代码异味，产出 Mermaid/HTML。
- **arclens-ts**：`https://github.com/jdinkla/arclens-ts` — 靶心 B / C；TS/React，`0` stars；目录耦合、循环依赖、增量解析与 Mermaid/HTML 报告（GitHub About 误写 Kotlin，以 README 为准）；按目录划分模块，许可证未明示。
- **software-craft**：`https://github.com/jdinkla/software-craft` — 靶心 C；MIT，`1` star；Claude Code 审查与架构命令集，含 `commands/tech-debt.md`（结合 Git 历史共变与调用方排技术债）和 `commands/arc42-create.md`（基于源码生成含依赖架构文档）；属提示式审查非确定性分析器。

### 5. Emily Bache（第 32 篇致谢）

- **TextTest Agentic Skills**：`https://github.com/texttest/texttest-agentic-skills` — 靶心 A / C；英文 Markdown 技能，LGPL-2.1，`0` stars，最新提交 `2026-12-24`；指导代理运行 TextTest、读 diff、配置 mock 与 CI，且 `texttest-running-tests/SKILL.md` 明示代理不可擅自批准基线；依赖 TextTest 本体。
- **Agent Context / approval-tests**：`https://github.com/emilybache/agent-context/blob/main/approval-tests.md` — 靶心 A / C；MIT，所属仓 `3` stars，最新提交 `2026-02-03`；提供 Arrange→Act→Print→Diff 与 received/approved 文件对比指南（C++ 示例为主）。

### 6. Dr. Cat Hicks（第 13 篇致谢）

- **learning-opportunities / orient**：`https://github.com/DrCatHicks/learning-opportunities` — 靶心 C 边缘；约 `2.7k` stars，CC-BY-4.0；`orient` 为新仓或 AI 生成仓库生成人类理解路线图与导览练习；偏理解与学习，非自动代码审核或依赖图工具。

## 二、其余实查命中与许可证／商业边界

- **Naresh Jain & Joel Rosario（第 34 篇）｜Specmatic Core 与 MCP**：
  - `https://github.com/specmatic/specmatic`（Kotlin/JVM，MIT，`408` stars，最新提交 `2026-12-29`，`2.58.3`）：支持 OpenAPI 契约测试、Mock、向后兼容检查与内置 MCP（`https://docs.specmatic.io/features/specmatic_mcp`）。
  - `https://github.com/specmatic/specmatic-mcp-server`（独立 TypeScript MCP，MIT，`14` stars，最新提交 `2026-05-04`；README 注明兼容检查仅 npm 包提供、不含于该仓 Docker）。
  - 商用边界（`https://docs.specmatic.io/references/open-source-vs-enterprise`）：官方文档将 AsyncAPI/Kafka、GraphQL、gRPC、Arazzo 与 stateful mock 列为企业版功能，不在 MIT 免费核心内（第 34 篇实验含 Kafka）。
- **Kent Beck（第 32 篇）｜TCRSkill**：`https://github.com/KentBeck/TCRSkill/blob/main/.cursor/rules/tcr-always.mdc` — 靶心 A；`3` stars，2026 AI 版 Test && Commit || Revert 规则，失败执行 `git restore .` 回滚（非硬门禁，须隔离工作区）；早期仓库 `https://github.com/KentBeck/TCR` 为 `28` stars。
- **Michael Feathers（第 26 篇）**：
  - `https://github.com/michaelfeathers/delta-flora`（B，`60` stars，2020 更新，Ruby 方法增删、变更频次与长度分析）。
  - `https://github.com/michaelfeathers/scythe`（B，`222` stars，2020 更新，手动埋点识别低调用僵尸代码）。
  - `https://gist.github.com/michaelfeathers/862448`（B，MethodShark Ruby/Flog 方法历史复杂度脚本）。
  - 归属纠偏：CRAP 指标（Google Testing Blog 2011）与 CodeScene 另有创始人，不直接归为 Feathers 本人作品。
- **Erik Doernenburg（第 24 篇）**：
  - `https://github.com/softvis/churn-charts`（B / C，Ruby/JS，Apache-2.0，`24` stars，最新提交 `2021-10-22`，Git 变更热点与共提交时间耦合矩阵）。
  - `https://github.com/softvis/polymetric-views`（B / C，JS，Apache-2.0，`17` stars，最新提交 `2014-04-29`，类大小／复杂度／耦合可视化，需 MSE 输入）。
  - `https://github.com/softvis/toxicity-reloaded`（B / C，JS，`33` stars，最新提交 `2021-11-18`，Java Checkstyle XML 指标热点图，未见许可声明）。
- **Marco Pierobon（第 3 篇）｜GitGraphy**：`https://github.com/marcopierobon/gitGraphy`（B / C，TS，`3` stars，2022 更新；VS Code Marketplace `1.0.14` 约 `7.1k` 安装，按文件看提交次数、大小与贡献者数，非依赖图）。
- **Zhenjia Zhou（第 26 篇）｜Craftsmanship Skills**：`https://github.com/lifeodyssey/craftsmanship-skills`（C，`2` stars，2026 年 1 次提交，代码异味与重构审查 Skill 清单，非确定性度量器）。
- **Ned Letcher（第 26 篇）｜Dashpot**：`https://github.com/ned2/dashpot`（C 边缘，Python，`0` stars，2026 alpha，汇集 PR/worktree/agent 会话调外部 diff；实读 `docs/agent-sessions.md` 确认其 hook 仅报会话状态，不检代码质量）。
- **Chris Ford（第 26/28 篇）｜mcp-nrepl**：`https://github.com/ctford/mcp-nrepl`（A 边缘，Clojure，`8` stars，2026 更新，nREPL 实时求值 MCP 桥）。
- **Geoffrey Huntley（第 27 篇）｜Ralph loop**：`https://ghuntley.com/loop/`（A 边缘模式，单任务循环编排，不自带测试或安全护栏）。
- **Jigar Jani（第 29/30 篇）**：正文提及第三方工具 `https://github.com/KnowifyLab/Understand-Anything`（原 `Egonex-AI/Understand-Anything`，C，TS，`98199` stars，2026-12-29 更新，代码交互式知识图谱）；Jigar 本人 LinkedIn（2025-07-24）提过 `sonar-fixer`，但未查到可确认归属的公开仓库或许可证。

## 三、命中靶心但为非商业许可（单列）

- **Vlad Khononov（第 28 篇）｜Modularity Skills**：`https://github.com/vladikk/modularity`（C，`726` stars，最新提交 `2026-04-04`，CC BY-NC-SA 4.0，AI 模块性审查技能，非确定性耦合量化器；本人无其他同类量化工具）。
- **Ivett Ördög（第 32 篇）｜RefakTS & SpecRec**：
  - `https://github.com/devill/refakts`（A / C 边缘，TS，`77` stars，最新提交 `2026-07-16`，自称概念验证，PolyForm Noncommercial 1.0.0）。
  - `https://github.com/devill/specrec-csharp`（C#，`9` stars，2026-01-25）、`specrec-java`（Java，`5` stars，2025-10-22，尚不完整）、`specrec-python`（Python，`1` star，2025-09-18），均为 PolyForm Noncommercial；`specrec-ts` 已弃用，其指向的 `github.com/devill/global-object-factory-ts` 返回 404。

## 四、已排查无强命中名单（归档防重复）

- Birgitta Böckeler（公开仓 7 个均已在正文覆盖：`sensors-cli` 28 stars、`pushing-ai-autonomy-article`、`local-coding-evals` 16 stars、`tdd-comparisons` 2 stars 等）、Matteo Vaccari（`basic-with-claude`、`does-tdd-help-with-ai`、`tdd-coach` 属演示与单次实验）、Unmesh Joshi（`tickloom` 92 stars 属分布式测试、`PlantUmlSteps` 属手写时序图）、Giles Edwards-Alexander（`Talwrn` 仅见 `overwatering.org` 设计博文，无公开仓）、Kief Morris、Paul Sobocinski、Xu Hao（徐昊）、Bharani Subramaniam、Lilly Ryan、Martin Fowler 本人（2025–2026 未发独立工具）、Jim Gumbley（`philby` 偏通用 tmux 工作区，AGPL-3.0）、Christoph Burgmer（`csscritic` 489 stars 偏 UI 截图回归、`buildviz` 114 stars 偏 CI 耗时）、Lukasz Plotnicki（`claude-typescript-native-lsp` 1 次提交且受 Claude Code issue #101041 pull diagnostics 限制）、Shunjiro Yatsuzuka、Kiran Prakash、Aleksei Bekh-Ivanov、Mike Mason、Kevin Bralten、Vignesh Radhakrishnan、Sarah Taraporewalla、Steve Upton、Karrtik Iyer、Swapnil Phulse、Syed Atif Akhtar、Gary Bernhardt。
