# mattpocock/skills：`grilling` 分轮决策树协议与 Home Repo Prompt 护栏对照

- **Sources**:
  - https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md（2026-12-15 经 `github file_read` 读取，共 30 行）
  - https://github.com/mattpocock/skills/blob/main/docs/productivity/grilling.md（2026-12-15 经 `github file_read` 读取）
  - https://www.aihero.dev/the-home-repo-pattern（`Set one up` 节 `## How to work` 与 4 步 `Done when` 条件，2026-12-15 读取）
- **Published**: Unknown
- **Collected**: 2026-12-15

## 一、`skills/productivity/grilling/SKILL.md` 核心原文

- **定位**：model-invoked 底层原语（`grilling` 家族中唯一由模型自动触发的 skill），供 `grill-me`、`grill-with-docs`、`triage`、`wayfinder`、`improve-codebase-architecture` 等上层 skill 复用。
- **设计树与 frontier 分轮机制**：
  > "Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it."
  > "Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round."
- **固定题面格式与 `yes` 句式**：
  - 每题按编号与 `❓` 标题输出（`❓ **Q1** - **<question title>**: <question body>`），另起一行以 `➡️ <your recommended answer>` 给出推荐答案。
  - "Word each question so \"yes\" accepts your recommended answer."
  - 用户可按编号批量回复（文档示例：`"1 yes, 2 the second option, 3 no, here's why"`）。
- **依赖延后**：
  > "A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one."
- **事实与决策分工**：
  > "Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent with a fresh context window to find it; don't ask the user for anything you could look up yourself. The _decisions_ are the user's: put each to them and wait."
- **共识闸门**：
  > "The session is done when the frontier is empty: every branch of the design tree visited, every fact looked up, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding."

## 二、`docs/productivity/grilling.md` 补充机制与已知限制

- **轮次压缩效果**：文档指出 13 个问题通常落在约 3 轮内完成，而非 13 轮（"Thirteen questions typically land in about three rounds rather than thirteen."）。
- **与 `/batch-grill-me` 的合并关系**：原独立 skill `/batch-grill-me` 已合并进 `grilling` 成为默认分轮模式，不再单独安装；若用户偏好一次一题，官方支持的退出方式是在全局 `CLAUDE.md` 中添加：`When grilling, ask one question at a time.`
- **外层薄入口**：
  - `grill-me`：单行 skill（正文即运行 `/grilling`），用于非工作目录或希望仅手动触发的场景。
  - `grill-with-docs`：同样运行 `/grilling`，并需配合 `domain-modeling`，边访谈边写入 `GLOSSARY.md` 与 ADR。
- **已知边界与故障模式**：
  - **Frontier 非图计算**：agent 靠判断而非正式图算法计算 frontier，偶尔会把有依赖的两题放进同一轮，需要用户指出以在下一轮重开受影响分支。
  - **推荐项与问句极性冲突**：推荐答案有时反驳问句本身，导致同意推荐反而要答 `no`。
  - **弱模型跳过共识闸门**：较弱或低推理强度的模型可能在几题后直接开始实现，可靠修法是在 `AGENTS.md`/`CLAUDE.md` 明写未获许可不得实现。
  - **Agent 替人作答**：被其他 skill 调用处理 ticket 时偶发，因此明确无异步无人答复模式。
  - **跨 skill 加载缺陷**：`grill-with-docs` 引用了 `grilling` 与 `domain-modeling`，但跨 harness 与模型仍存在未修复 bug——引用未必触发加载，症状是一次抛出全部问题且无推荐答案。
  - **不设题目数量上限**：问题数从 3 到 50 题不等，靠自然语言叫停或缩小范围控制。

## 三、与 Home Repo 初始化 Prompt 的对照

`https://www.aihero.dev/the-home-repo-pattern` 没有独立 skill 文件，其一次性初始化 prompt 的 `## How to work` 前两条直接复用了 `grilling` 的「自行查事实（含派 subagent）只带决策来」与「分轮编号 + 推荐答案 + 回 `yes` 采纳 + 依赖项延后」，在其上额外叠加了 3 条面向跨仓迁移的工程护栏：

1. **明确只读边界**：`Until I approve the plan in Step 3, only read.`
2. **敏感文件禁区**：`Secrets stay where they are: leave .env and other secret files unread.`
3. **分步 `Done when ...` 验收条件**：4 个步骤末尾均写明明确过关标准，防止漏仓、漏归类或未汇报子仓分支名。
