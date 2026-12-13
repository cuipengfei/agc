# HumanLayer Skills：rpi、show-me 与本机隐藏技能实测

> Source: https://www.skills.sh/humanlayer/skills/rpi; https://www.skills.sh/humanlayer/skills/rpi/security/snyk; https://github.com/humanlayer/skills; https://docs.humanlayer.com/reference/skills-workflows; 本机 `~/.agents/skills/` 与 `~/.agents/.skill-lock.json` 核查
> Collected: 2026-12-13
> Published: 2026-10-08

## 1. skills.sh 收录与仓库快照

- skills.sh 页面（`https://www.skills.sh/humanlayer/skills/rpi`）：
  - 安装数：`1.4K` installs
  - 仓库星标：`6.1K` stars（GitHub API `repos/humanlayer/skills` 精确值：`stars: 6114`，`pushed: 2026-11-01T21:13:11Z`，`url: https://github.com/humanlayer/skills`）
  - 首次收录日期：`2026-10-08`（Oct 8, 2026）
  - 许可证：MIT
  - 安装命令：`npx skills add https://github.com/humanlayer/skills --skill rpi`
- 安全审计结果：
  - Gen Agent Trust Hub：Pass
  - Socket：Pass
  - Snyk（`https://www.skills.sh/humanlayer/skills/rpi/security/snyk`）：Warn — `MEDIUM W011: Third-party content exposure detected (indirect prompt injection)`，风险分 `0.10`（low risk），原因系 `web-search-researcher` 会抓取任意网页内容。

## 2. `plugins/rpi` 结构与设计要点

- 全称：Research, Design, Implement（HumanLayer 早期称 Research-Plan-Implement，核心思路在博客中称为 `frequent intentional compaction`）。
- 定位：纯文档型 workflow skill，不直接修改业务代码，通过每阶段单开新上下文窗口并经磁盘 Markdown 产物传递上下文。
- 产物目录与命名：
  - 默认写入 `.agents/artifacts/<任务名>/`：`NN-研究问题.md`、`NN-研究.md`、`NN-design-discussion.md`、`NN-prd.md`、`NN-tdd.md`、`NN-structure-outline.md`。
  - 每个文件 frontmatter 包含 `repos`（仓库标识 + commit SHA）与 `flow`，编号按 `NN-` 递增；作者建议不提交进 Git 仓库。
  - Codex 默认沙箱下 `.agents/artifacts` 可能只读，需额外授权或更换输出目录。
- 路由与阶段：
  - 顶层 `SKILL.md` 仅做路由，具体流程分布在 14 份 `process.md`（`create-*` 写新文档，`iterate-*` 原地修订）。
  - 7 个阶段：研究问题、研究、设计讨论、PRD、TDD、结构大纲、实现。
  - 4 条路径：设计讨论路径（小改动、选项不多）、PRD → TDD 路径（大功能需隔离产品与技术问题）、直接 TDD 路径（修 bug / 清理 / 重构等行为已明确任务）、只研究路径（摸清现状后直接实现）。
- 触发边界：
  - `SKILL.md` description 显式写明：`Only use when the user explicitly invokes this skill by name`，需显式点名 `/rpi`（Codex 为 `$rpi`）。
- 5 个子代理分工：
  - `codebase-locator`（找文件）、`codebase-analyzer`（追行为）、`codebase-pattern-finder`（找现有惯例）、`web-search-researcher`（查外部来源）、`outline-implementer-agent`（写代码）。
  - 研究阶段并行派发 2–6 个子代理，全部返回后汇总；若宿主不支持子代理，降级为将子代理说明整段内联进主 prompt。
- 实现阶段文档优先级：
  - 大纲 > TDD > PRD > 设计讨论 > 研究 > 原始需求。实际代码与大纲不一致时须暂停并报告差异，不自行偏离。
- 写作与可视化自检：
  - 文档落盘后须按 `prose.md`（奥威尔六条写作规则）与 `show-me.md` 复审精简；UI 选项另存 `mockup-*.html` 放于文档同级目录并以本地链接引用。
  - 设计讨论采用访谈式：每次抛出一个决策并给选项、权衡与基于代码库的推荐，待用户确认后再写入文档并移入已定问题。

## 3. HumanLayer 官方文档演进与反思

- `https://docs.humanlayer.com/reference/skills-workflows` 列出 22 个按阶段排序的 `/rpi:*` 技能命令（`The 22 skills below follow the registry phase order.`）。
- HumanLayer 2026-03 反思文章《Everything We Got Wrong About RPI》指出：不能把思考外包给 agent，工程师本人仍是流程中不可省略的一环；官方产品侧已去掉大纲前单独的详细 plan 阶段，而 `humanlayer/skills` 仓库仍保留旧变体。

## 4. 本机 `humanlayer/skills` 安装状态与 `disable-model-invocation` 核查（2026-12-13）

- 磁盘与 `~/.agents/.skill-lock.json` 实查结果：
  - 已装 skill 目录：`show-me`、`visual-pr`、`improve-claude-md`、`design-control-loop`、`build-iterated-agentic-loop`，五者 lock 里的 `source` 均为 `humanlayer/skills`。
  - 未装：`rpi`、`narrow-react-prop-types`。
- `show-me` 详情：
  - 路径：`~/.agents/skills/show-me`（`~/.claude/skills/show-me` 为指向它的符号链接）。
  - lock 记录：`plugins/show-me/skills/show-me/SKILL.md`，安装日期 `2026-09-05`，更新日期 `2026-09-17`。
  - `visual-pr` 同为 `humanlayer/skills` 来源，`installedAt` `2026-10-03T15:17:52.459Z`、`updatedAt` `2026-12-13T13:21:53.913Z`；`improve-claude-md`、`design-control-loop`、`build-iterated-agentic-loop` 三者 `installedAt` 与 `updatedAt` 均为 `2026-09-05T12:18:45.96xZ`。
  - `SKILL.md` frontmatter 包含 `disable-model-invocation: true`，导致该技能对模型上下文中的 `<skills>` 清单不可见，仅能由用户手敲 `/show-me` 调用。
  - 同目录下 `architect`、`arena`、`handoff`、`how`、`show-me-your-work` 等技能同样带 `disable-model-invocation: true`；而 `visual-pr` 与 `rpi` 未设该字段，靠 description 文本限制显式调用，因此出现在模型清单中；另有一个名字相近的 `show-me-your-work` 来自 `backnotprop/pstack`（`skillPath` 为 `skills/show-me-your-work/SKILL.md`），与本条的 `show-me` 不是同一个来源。
- `show-me` 用途：不写开场白，用最小图形说明当前话题——逻辑给伪代码、结构给调用树/组件树、改动给 diff、视觉选择给独立 HTML 文件，文字只用于为图搭桥。
