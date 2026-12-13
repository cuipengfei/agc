# HumanLayer 的 rpi 与 show-me：阶段化上下文与最小图形表达

> Sources: skills.sh 与 humanlayer/skills，2026-10-08 收录、2026-12-13 核对；HumanLayer 官方文档 skills-workflows，2026-12-13 查阅；本机 `~/.agents/.skill-lock.json` 与 `~/.agents/skills/` 磁盘核查，2026-12-13
> Raw: [humanlayer skills：rpi、show-me 与本机隐藏技能实测](../../raw/ai-coding-agents/2026-12-13-humanlayer-skills-rpi-and-show-me.md)
> Updated: 2026-12-13

## Overview

`humanlayer/skills` 是一个纯文档型技能集，不含可执行代码。它真正的主线是 `rpi`：把一次改动拆成七阶段，每阶段单开上下文窗口，阶段之间只靠磁盘 Markdown 文档传递状态，用作者的说法是 `frequent intentional compaction`。`show-me` 是同一仓库里另一个独立技能，管的是「用最小的图说清当前话题」，rpi 的各阶段收尾会引用它做表达收敛。本机装了五个来自该仓库的技能，`rpi` 与 `narrow-react-prop-types` 未装。

## 仓库位置与体量

| 指标 | 值 |
|---|---|
| skills.sh 安装数 | `1.4K` |
| GitHub stars | `6114`（界面显示 `6.1K`） |
| skills.sh 首次收录 | `2026-10-08` |
| 许可证 | MIT |
| 安装命令 | `npx skills add https://github.com/humanlayer/skills --skill rpi` |

安全审计里 Gen Agent Trust Hub 与 Socket 均通过，Snyk 给 Warn：`MEDIUM W011: Third-party content exposure detected (indirect prompt injection)`，风险分 `0.10`。触发原因在 `web-search-researcher` 子代理——它会抓取任意网页内容，属这类工具的共同暴露面，不是 rpi 独有缺陷。

## rpi 的七阶段与四条路径

顶层 `SKILL.md` 只做路由，具体流程摊在 14 份 `process.md` 里，`create-*` 写新文档、`iterate-*` 原地修订。

| 阶段 | 产出 | 用户介入点 |
|---|---|---|
| 研究问题 | 关于「现状怎么跑」的具体问题，带精确路径 | 收紧范围 |
| 研究 | 活代码、测试与文档的事实结论 | 核对事实 |
| 设计讨论 | 现状、目标、方案选项、待决问题 | 逐条定方案 |
| PRD | 产品问题、成功指标、用户可见方案 | 整篇批准 |
| TDD | 系统设计与程序设计 | 分两次拍板 |
| 结构大纲 | 有序、每阶段可独立验证的实现计划 | 看范围与顺序 |
| 实现 | 代码与测试 | 人工验收 |

路径按改动性质选四条：改动小、选项不多走**设计讨论**；大功能要先隔离产品与技术问题走 **PRD → TDD**；修 bug、清垃圾、重构这类行为已明确的事直接 **TDD**；只想摸清现状走**只研究**，然后直接实现。

产物落在 `.agents/artifacts/<任务名>/`，命名形如 `NN-研究问题.md`、`NN-研究.md`、`NN-design-discussion.md`、`NN-prd.md`、`NN-tdd.md`、`NN-structure-outline.md`。每份 frontmatter 带 `repos`（仓库标识 + commit SHA）与 `flow`，编号按 `NN-` 递增，作者建议不提交进 Git。Codex 默认沙箱下该目录可能只读，需要额外授权或换输出目录。

## 路由、子代理与文档优先级

`SKILL.md` 的 description 写明 `Only use when the user explicitly invokes this skill by name`，因此它不会自己跳出来接管普通对话，必须点名 `/rpi`（Codex 为 `$rpi`）。

研究阶段并行派 2–6 个子代理：`codebase-locator` 找文件、`codebase-analyzer` 追行为、`codebase-pattern-finder` 找现有惯例、`web-search-researcher` 查外部来源、`outline-implementer-agent` 写代码。宿主没有子代理能力时，降级为把子代理说明整段内联进主 prompt。

实现阶段派给从属 agent，文档优先级是**大纲 > TDD > PRD > 设计讨论 > 研究 > 原始需求**。代码与大纲对不上时必须停下说明差异，不允许自行改方向。

设计讨论采用访谈式：一次只抛一个决策，给选项、权衡与基于代码库的推荐，等用户答完才写进文档并移入已定问题。

## 成文后的两道自检

每份文档落盘后要按 `prose.md`（奥威尔六条：能删的词就删、被动改主动、不用陈词滥调等）与 `show-me.md` 重审，砍字并把成段文字换成图或表。UI 选择另存 `mockup-*.html` 放在文档同级目录，用普通本地链接指过去。

## 官方产品与仓库变体的差异

`docs.humanlayer.com/reference/skills-workflows` 现在按 registry 阶段顺序列 22 个 `/rpi:*` 命令。HumanLayer 在 2026-03 的《Everything We Got Wrong About RPI》里反思过：思考不能外包给 agent，工程师本人仍是流程里不可省的一环；官方产品顺手去掉了大纲前那个独立的详细 plan 阶段。仓库里的 `rpi` 仍是旧变体，两条线并存。

## show-me：最小图形，不是 rpi 的附属

`show-me` 的 frontmatter 描述是 `Help the user understand the current topic visually with concise diagrams, code-shape sketches, and focused HTML artifacts.`，正文要求跳过开场白、保持文字简短，按话题类型选最小的一种视图：逻辑给伪代码、结构给调用树或组件树、改动给 diff、视觉选择给独立 HTML 文件，文字只负责给图搭桥。

它与 rpi 的关系是单向引用：rpi 收尾读 `references/show-me.md` 收敛表达，但 `show-me` 本身可独立用于任何讨论。

## 两个 show-me，两个来源

| | `show-me` | `show-me-your-work` |
|---|---|---|
| 来源 | `humanlayer/skills` | `backnotprop/pstack` |
| `skillPath` | `plugins/show-me/skills/show-me/SKILL.md` | `skills/show-me-your-work/SKILL.md` |
| 作用 | 出最小图形解释当前话题 | 6 列 TSV 决策账本，长任务留痕 |

名字相近、职责完全不同。`show-me-your-work` 的机制见 [pstack 执行记录、抗压缩与跨会话恢复](pstack-execution-records-and-compaction-recovery.md)。

## 可见性：为什么模型清单里看不到已装的技能

本机 lock 实查（2026-12-13）：来自 `humanlayer/skills` 的技能共五个——`show-me`、`visual-pr`、`improve-claude-md`、`design-control-loop`、`build-iterated-agentic-loop`；`rpi` 与 `narrow-react-prop-types` 未装。

`show-me` 的 `installedAt` 是 `2026-09-05T12:18:45.970Z`，`updatedAt` 是 `2026-09-17T12:23:43.526Z`；`visual-pr` 的 `installedAt` 为 `2026-10-03T15:17:52.459Z`、`updatedAt` 为 `2026-12-13T13:21:53.913Z`。`~/.claude/skills/show-me` 是指向 `~/.agents/skills/show-me` 的符号链接，两个宿主读同一份。

`show-me` 的 `SKILL.md` 带 `disable-model-invocation: true`，这个字段把技能从模型上下文里的 `<skills>` 清单摘掉，只剩用户手敲 `/show-me` 一条入口。同目录里 `architect`、`arena`、`handoff`、`how` 等一批技能同样带这个标记；`visual-pr` 与 `rpi` 没设，改用 description 文本约束显式调用，因此会出现在模型清单中。

由此得出一条核验方法：判断某技能是否安装，必须查 `~/.agents/skills/` 目录与 `~/.agents/.skill-lock.json`，不能拿模型可见清单反推——带 `disable-model-invocation: true` 的技能对模型不可见，却完全可能已经装好并在用。字段在多仓库技能集里的通用行为见 [pstack 与 matt 的同场景选型](pstack-vs-matt-skill-selection.md) 的触发档位一节。

## 证据边界

- 仓库结构、`SKILL.md` 与各 `process.md` 内容取自 GitHub API 读取的 2026-12-13 快照；skills.sh 的安装数、首收日期与 Snyk 评分取自当日页面。
- 本机安装状态取自 `~/.agents/.skill-lock.json` 与磁盘目录，未在 OMP 会话内实际调用 `/show-me` 验证出图效果。
- 官方 22 个 `/rpi:*` 命令只核对到文档页的排序说明，未逐个读命令正文。

## See Also

- [pstack 执行记录、抗压缩与跨会话恢复](pstack-execution-records-and-compaction-recovery.md)
- [pstack 与 matt 的同场景选型](pstack-vs-matt-skill-selection.md)
- [skill 系统的两种组织轴](skill-system-organization-axes.md)
- [HumanLayer 协作工作台：多机 daemon 与 WSL2 试用](../agent-development-environments/humanlayer-collaboration-workspace.md)
