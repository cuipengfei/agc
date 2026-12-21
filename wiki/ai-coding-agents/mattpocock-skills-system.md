# mattpocock/skills：两轴分类的工程 skill 集

> Sources: mattpocock/skills README 与 repo_view, 2026-10-05; ask-matt SKILL.md（本地安装副本）, 2026-10-05; mattpocock/skills README 与本机目录清点，2026-11-15; mattpocock/skills grilling SKILL.md 与 docs/productivity/grilling.md, 2026-12-15; mattpocock/skills PR #1304 / #1363 / #1612、skills/in-progress/README.md 与本机 ea/chief-of-staff SKILL.md 对照, 2026-12-21
> Raw: [mattpocock-skills-readme](../../raw/ai-coding-agents/2026-10-05-mattpocock-skills-readme.md); [三仓安装与本机清点](../../raw/ai-coding-agents/pstack-matt-ub-installation-and-inventory.md); [grilling 分轮决策树协议与 Home Repo Prompt 对照](../../raw/ai-coding-agents/2026-12-15-mattpocock-grilling-skill-and-frontier-protocol.md); [mattpocock/skills ea 技能演进、与 chief-of-staff 差异及编排边界摘录](../../raw/ai-coding-agents/2026-12-21-mattpocock-ea-skill-history-and-mechanics.md)
> Updated: 2026-12-21

## Overview

mattpocock/skills（275,890 stars，2026-10-05）是 Matt Pocock 自用的 27 个 agent skill。它的组织轴是「谁能调用」：user-invoked skill 只能用户显式触发、负责编排；model-invoked skill 可由 agent 按任务自动取用、承载可复用纪律。明文规则：user-invoked 可以调用 model-invoked，绝不能调用另一个 user-invoked。路由器 `ask-matt` 回答「该用哪个 skill 或 flow」，是可选导航，平时直接调用具体 skill。

## 规模与分布

2026-10-05 的 27 个 skill 分两组四类：Engineering user-invoked 11 个、Engineering model-invoked 9 个、Productivity user-invoked 5 个、Productivity model-invoked 2 个。装完每仓库跑一次 `/setup-matt-pocock-skills` 配置 issue tracker、triage 标签与文档目录。

## 安装与本机清点（2026-11-15）

README 提供 Claude Code、Codex、GitHub Copilot 插件，VS Code 的 `Chat: Install Plugin From Source`，Gemini CLI，以及 `skills` CLI。插件与 skills CLI 面向同一 agent 同时安装时，README 提醒每个 skill 会出现两份。Gemini 示例分别安装 `skills/engineering` 和 `skills/productivity`；skills CLI 的示例为 `npx skills@latest add mattpocock/skills -a <agent>`，省略 `-a` 可在交互界面选择。

对照上游 commit `5863806dd4e15c63174bee4e7515a4256792ecfa`，四类目录中含 `SKILL.md` 的直接子目录分别为 engineering 20、productivity 7、misc 4、in-progress 8，共 39 个。本机 lock 记录该来源 30 项，逐目录比较与对应上游文件一致。

未安装的 matt 版是 `teach`，本机同名技能使用 pstack 版本。另有八个技能没有该来源的 lock 记录：

| 目录 | 技能 |
|---|---|
| misc | `migrate-to-shoehorn`、`scaffold-exercises`、`setup-pre-commit`、`git-guardrails-claude-code` |
| in-progress | `setup-ts-deep-modules`、`software-factory`、`chief-of-staff`、`claude-handoff` |

本机技能目录的名称搜索未发现对这八项的引用；其他形式的依赖未做完整审计。同名 `teach` 的课程工作区和 HTML 产物见 [同名 skill 的遮蔽与选型](same-name-skills-tdd-teach.md)。

## 主线流程（idea → ship）

ask-matt 的流程图把多数工作归到一条主线：

1. `/grill-with-docs` 访谈打磨想法，产物留在 `GLOSSARY.md` 与 ADR；需要可运行答案的设计分叉经 `/handoff` 往返 `/prototype` 支线。
2. 多会话构建走 `/to-spec` → `/to-tickets`（每张票声明 blocking edges），再二选一：`/implement` 逐票实现（票间 `/clear`），或 `/implement-spec` 把票当任务图、沿 ready frontier 并行派 implementer subagent。实现由 `/tdd` 红绿循环驱动、`/code-review` 双轴（Standards + Spec）评审收尾。
3. PR 由 model-invoked 的 `/pr` 塑形。
4. `/retro` 闭环，把回顾结论变成 agent 环境的改进（导航、自动检查、coding standards），原则是机械错误变成确定性检查。

三条 on-ramp 汇入主线：`/triage`（只处理外来 issue）、`/diagnosing-bugs`（先要一条能变红的反馈环再谈修复）、`/wayfinder`（单次会话装不下的大工程，产出 decision tickets，清空后并入 `/to-spec`）。另有一层 vocabulary 在两个 skill 之下运行：`/domain-modeling`（领域语言）与 `/codebase-design`（深模块词汇）。

## `grilling` 分轮决策树协议（2026-12-15 补充）

`grilling`（`skills/productivity/grilling/SKILL.md`，30 行）是 `grilling` 家族中唯一 model-invoked 的底层原语，供 `grill-me`（单行薄入口）、`grill-with-docs`（搭配 `domain-modeling` 写入 `GLOSSARY.md` 与 ADR）、`triage`、`wayfinder` 与 `improve-codebase-architecture` 复用。

- **设计树与 frontier 分轮**：把议题建模为设计树，每一轮一次性抛出当前 frontier（前提已定、彼此不互相依赖的决策集合），把依赖未定答案的问题延后到后续轮次；文档指出 13 个问题通常在约 3 轮内完成。
- **题面格式与批复**：每题以编号和 `❓` 标出标题与正文，另起一行以 `➡️` 给出推荐答案，并尽量把问句写成回 `yes` 就能接受推荐，支持按编号批量回复。
- **事实与决策分工及共识闸门**：环境里查得到的事实由 agent 自行查清（必要时派独立上下文的 sub-agent），决策权归人；frontier 清空后仍须等待用户确认达成共识，绝不提前动手。
- **与 `/batch-grill-me` 的合并与退出开关**：原独立 skill `/batch-grill-me` 已合并进 `grilling` 成为默认分轮模式；偏好一次一题时，官方支持的退出方式是在全局 `CLAUDE.md` 中写入 `When grilling, ask one question at a time.`。
- **已知边界**：frontier 靠模型判断而非图算法计算，偶发同轮依赖需用户指出以重开分支；推荐答案有时与问句极性相反；较弱或低推理强度模型可能跳过共识闸门提前实现；`grill-with-docs` 引用 `grilling` 与 `domain-modeling` 时在部分 harness 中存在未修复的跨 skill 加载缺陷，表现为一次抛出全部问题且无推荐答案。
- **一次性迁移场景的扩展**：Matt Pocock 的 Home Repo 初始化 prompt 直接复用了上述 `grilling` 协议，并在其上额外叠加了 3 条工程护栏——Step 3 方案获批前只读、`.env` 等敏感文件保持不读，以及每步结尾写明 `Done when` 验收标准。

## 设计哲学

README 点名批评 GSD、BMAD、Spec-Kit 这类「拥有整个流程」的框架夺走用户控制、让流程中的 bug 难以解决；对应的立场是 skill 要小、可组合、与模型无关。上下文管理有显式规则：grilling 到 to-tickets 保持一个不断裂的上下文窗口，超过 smart zone（约 150k tokens）就在阶段边界 `/compact`；phase boundary 五选项按序为 Continue、`/clear`、`/handoff`、Subagent、`/compact`（默认）。

## 2026-12-21 补：`ea`（原 `chief-of-staff`）演进、托管机制与编排边界

- **上游演进与更名**：原 `chief-of-staff` 经 `2026-10-19` PR `#1304`（`5beb35b040`，改用 dated、commit-cited wiki，保留 `raw`/`wiki`/`index.md` 与 `Ingest`/`Query`/`Lint`，去掉 `log.md`，旧条目置为 superseded）及 `2026-10-31` PR `#1363`（`5ae481693d`，优先复用已有共享 wiki，并以相对路径直读 `../retro/SKILL.md`、`../to-spec/SKILL.md`、`../to-tickets/SKILL.md`、`../implement-spec/SKILL.md`），于 `2026-12-15` PR `#1612`（`4cf254eb8a`）更名为 `ea`（目录由 `skills/in-progress/chief-of-staff/` 改为 `skills/in-progress/ea/`）。PR `#1612` 记录 Sonnet 5.5 各 3 次对照：常规任务（读 `src/` 写并提交 README）新旧均 3/3 派给 subagent；单一问题（查单文件行数）新版 3/3 直接答，旧版委派了 1 次。上游 `skills/in-progress/README.md`（commit `6634aff341`）注明 `ea` 仍在 beta 测试目录，排除在 plugin 与顶层 README 之外，可无预警变动或移除，同目录已无 `chief-of-staff`。
- **本机对照（2026-12-21）**：`/home/cpf/.agents/skills/ea/SKILL.md`（lock commit `6634aff3416b6cd9cc6ac825ab68349096ff35eb`，`disable-model-invocation: true`；`agents/openai.yaml` 中 `display_name: "EA"`、`allow_implicit_invocation: false`）与本机遗留的 `/home/cpf/.agents/skills/chief-of-staff/SKILL.md`（commit `d65391149dbb5fe76478e76fa8d5122b2aa5a70e`）的 unified diff 仅在前 10 行（`name`、`description` 与开场段），其余 `Delegate`、`Remember`、`After friction` 章节完全一致；四个相对路径下游 `SKILL.md` 在本机均存在。
- **与 `ask-matt` 的并行关系及上下文减负**：`ea` 本身是加载进对话的提示词，不阻止上下文窗口上限或自动压缩，通过把重活派给全新 context window 的后台 subagent（仅传 context pointers）与将事实沉淀到本地 dated wiki，降低手动 `/clear`、`/compact`、`/handoff` 频次。`/ask-matt` 面向单次主线与手工管理 `smart zone`（约 150k tokens），`ea` 面向跨全生命周期的托管总控模式，两套并行、无需混用。
- **两处操作注意点**：一是文本内部口径冲突——`After friction` 要求所有环境改动都先向用户提议、同意后再派工，`Procedures -> Retro` 则要求约每 5 次 subagent 会话抽 1 次（优先出问题的）跑 `retro` 并由 `ea` 自行决定哪些候选值得做后直接执行；二是 OMP 默认 `task.maxRecursionDepth` 为 `1`，`implement-spec` 内部本身并发拉起 implementer 与 merger subagent，再套一层 subagent 调度会触顶，应由 `/ea` 主会话直接驱动 `implement-spec`。

## See Also

- [pstack 移植版生态全景](pstack-ports-landscape.md)
- [skill 系统的两种组织轴](skill-system-organization-axes.md)
- [Home Repo 模式与 agc 仓库架构对照](../harness-engineering/home-repo-pattern-and-agc-comparison.md)
