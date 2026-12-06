# pstack 形式化验证工具链：TLA+、TLC 与 statechart

> Sources: pstack 已安装技能 create-formal-verification-skill、maintain-formal-verification-skill、statechart 与 statechart 自带测试语料（本机），2026-12-01；GitHub backnotprop/pstack `0.15.49`–`0.15.50` `statechart/SKILL.md` Lean 4 工作流与 `--view` 规则，2026-12-06
> Raw: [pstack 形式化验证工具链原文摘录](../../raw/software-testing/2026-12-01-pstack-formal-verification-toolchain.md); [pstack 0.15.43–0.15.51 新增能力、Antigravity 适配与动工前三件套原文摘录](../../raw/ai-coding-agents/2026-12-06-pstack-0-15-51-additions-and-antigravity.md)
> Updated: 2026-12-06

## Overview

pstack 把形式化验证做成一条可以留在仓库里的流水线。生成技能挑出测试难以到达、出错代价又高的一处代码，按问题性质选工具；并发与步骤先后顺序默认使用 TLA+ 规约，由 TLC 在有限规模的模型上探索可达状态；运行结果交给 `/statechart` 翻译成业务语言的 Mermaid 状态图与最短违规路径；代码日后改动，维护技能按记录的覆盖范围与同步提交号判断验证是否仍然描述当前代码。整条链路依赖的运行时、TLC 版本与 Lean 版本都有明确锁定。

## 三档工具路由

`/create-formal-verification-skill` 按问题的性质选成本最低的工具（`create-formal-verification-skill/SKILL.md:19`）。

事件是否可能以一种糟糕的先后顺序发生，例如并发交错、重试、状态切换、多节点协同，这类问题适合在设计与代码对应的小模型上做模型检查，TLA+ 在任意编程语言下都是默认选择。

代码本身面对各种输入是否都在范围内，例如内存安全、数值溢出、数据结构不变式、解析器边界，这类问题适合跑在源码上的验证器。该语言没有可运行的验证器时，用生成输入测真实代码，不给单个函数手写模型。

一条性质必须在任意规模下成立、有限上界不足够时，才需要证明工具，例如 Lean 4 的定理证明。

## 项目本地的 verify 技能

生成物的主体是一份项目本地技能，目录按宿主约定选择（`create-verification-skill/SKILL.md:9`）：Cursor 用 `.cursor/skills/`，Claude Code 用 `.claude/skills/`，Pi 用 `.pi/skills/`，Codex、OpenCode 与其他宿主用 `.agents/skills/`。仓库已经在用其中一个目录时沿用已有的。

技能必须有 frontmatter，否则不会注册。正文必须让下一个冷启动的 Agent 能判断某个改动是否触及受保护代码、怎样运行检查、怎样把真实 bug 与建模错误区分开、需求有意改变时怎样更新验证（`create-formal-verification-skill/SKILL.md:33`）。技能里固定写入两类状态：覆盖记录，指出受保护的文件与函数；同步提交号，即最后一次确认验证描述当前代码的那个提交。同步提交号只在确认新提交下验证仍然成立之后才向前推进。

当检查是 TLA+ 模型时，技能只按名字引用 `/statechart`，不复制它的命令、选项与文件路径，因为这些会随版本与本机环境变化（`create-formal-verification-skill/SKILL.md:35`）。

生成阶段有一道必须满足的关卡：从来没有失败过的检查什么也证明不了。技能要求在受保护代码上做一次破坏，例如删掉一个校验或调换两个步骤，确认检查能抓到，再撤销破坏。交付之前，Agent 还要按生成的技能从头跑一遍；从来没有运行过的验证技能只是一份草稿（`create-formal-verification-skill/SKILL.md:24`、`:39`）。

## statechart 的执行链

`/statechart` 先让 TLC 在配置原样下检查一遍，单 worker、固定参数运行（`statechart/scripts/run.ts:67-70`）。某条规则被打破后，命令把这条规则从配置里摘掉再跑，直到没有规则被打破；首次打破之后，每次运行在 100,000 个不同状态处停止，避免无界模型跑不完（`statechart/SKILL.md:90-91`）。达到上限或出错时，报告把没有检查到的规则列在「Rules not checked」之下，图上也不给这些规则打标记。一条没有检查到的规则，可能成立，也可能被打破。

绘图有独立的预算：完整状态图最多 500 个状态，按配置原样的 TLC 运行计数。超过预算时只画通往违规状态的路径；没有违规就不写 `chart.mmd`，但每条规则仍然被检查，报告给出状态数量与各条违规路径（`statechart/SKILL.md:130`）。

图上使用两种违规标记：一个图状态对应的模型状态全部打破某条规则时标 `breaks`，只有部分打破时标 `mayBreak`（`statechart/SKILL.md:86`）。TLC 会越过打破规则的状态继续探索，所以图里能看到违规之后的状态；没有状态上限的模型可能就此一直运行下去，需要把常量设小或加约束（`:87-88`）。

### 视图模块

操作者看到的文字由 `--view` 指定的模块生成。`state(vars)` 的返回值决定图形：返回字符串得到平面图，返回数组得到父子状态，返回对象得到每个键一个并行区域（`statechart/SKILL.md:55-59`）。`step(action, from, to)` 返回箭头文字，只在某种条件下才能发生的步骤把条件写进方括号（`:63`、`:65`）。模块还可以导出 `group`、`colors` 与 `title`，用来给状态上色与加标题。

## 依赖与锁定版本

| 组件 | 要求 | 依据 |
|---|---|---|
| 入口脚本运行时 | Node 22.18 至 22.x、Node 23.6 以上、Bun 1.1.5 以上、Deno 2.0 以上，四者之一 | `statechart/scripts/statechart:18-29` |
| TLC | `tla2tools.jar` 1.7.4，由 mise 首次联网安装，或用 `TLA2TOOLS` 指定路径 | `scripts/run.ts:67-69`、`:186-206` |
| Java | `java@temurin-25`，由 mise 安装，或用 `JAVA` 指定可执行文件 | 同上 |
| Lean 4 | 只接受 `v4.34.1`，可用 `LEAN_SYSROOT`、`PATH` 或 mise 提供 | `scripts/lean/toolchain.ts:10-32`、`statechart/SKILL.md:36-40` |
| SVG 渲染 | npm 包 `pele@1.9.0`，只在需要出图时安装 | `references/render.md:3` |

TLA+ 首次运行需要网络，用来下载 TLC 与 Java（`statechart/SKILL.md:22-25`）。Lean 一侧的退出码区分结论：`0` 表示封闭证明只依赖 `propext`、`Classical.choice` 与 `Quot.sound`；`1` 表示审计发现，例如 `sorry`、失败步骤、未闭合目标或自定义公理；`2` 表示参数、视图导出、版本或内部不变式校验失败；`130` 与 `143` 表示被信号终止且没有写出文件（`:121-124`）。

### Lean 4 产物与视图可靠性规则（`0.15.49`–`0.15.50`）

运行 `<skill dir>/scripts/statechart FILE.lean THEOREM [--view FILE] [--tactics] [--out DIR]` 后，单次求值最多输出四类文件：`lemmas.mmd`（引理依赖 `flowchart TD`，上限 60 节点，实线边跨编译器辅助项，虚线 `via def` 边跨用户定义，粗边追踪最短未证明路径）、`proof.mmd`（证明树 `flowchart TD`，上限 40 块，默认隐藏原始 tactic 脚本，加 `--tactics` 显示原始 Lean tactic 行）、`report.md`（审计结论、最短未证明路径、完整公理表与诊断）以及 `facts.json`（`scripts/lean/Extract.lean` 输出的 `format: 1` JSON）。

`--view FILE` 允许把模块名、引理与分支翻成人话，编译器强制三条可靠性规则：视图不能隐藏目标定理、含 `sorry` 或失败步骤的节点、自定义公理、原生计算节点（如 `native_decide` 或 `Lean.ofReduceBool`）以及依赖未证明缺口或公理的引理（违规直接以退出码 `2` 中止）；视图不能改变信任等级或把未证明分支改为绿色；隐藏干净辅助引理时，编译器跨节点桥接传递依赖边、保留全部公理以保证 `checkAxioms` 与 `Lean.collectAxioms` 一致，并在图例与 `report.md` 记录隐藏数量。Tactic 提取会执行包代码求值，因此 Lean 图用于解释证明，不替代独立构建或公理验证门。

## 语料证据

`/statechart` 自带四个测试语料，可以直接核对报告里的计数。

| 语料 | 状态 | 步数 | 结论 |
|---|---|---|---|
| TwoPhase | 76 | 192 | `TCConsistent` 被打破 |
| TwoPhaseFixed | 56 | 142 | 同一规则在修复之后不再被打破 |
| CounterView | 5 | 4 | `NotOdd` 被打破 |
| PickWorker | 2 | 1 | `PicksFirst` 成立 |

`TwoPhase` 的缺陷在事务管理器的提交条件：`TMCommit` 只要求已准备好的集合非空（`TwoPhase.tla:31` 的 `tmPrepared # {}`），而单个资源节点可以自行进入 `aborted`（`:48-51`），两条动作交错的顺序就会产生一个节点已提交、另一个节点已回滚的状态，违反 `TCConsistent`（`:72-74`）。`TwoPhaseFixed` 把条件改成 `tmPrepared = RM`（`TwoPhaseFixed.tla:31`），要求全部节点准备好，违规消失，状态数从 76 降到 56。

`CounterView` 用三个规则约束计数器：不等于 3、不等于 5、必须是偶数（`CounterView.tla:11-13`）。报告显示 1 个处于约束边界之外的状态终结了某条规则的路径，图里仍然把它画出来，并注明 TLC 检查该状态但不越过它继续探索。

`PickWorker` 用 `Permutations(Workers)` 开启对称性约简（`PickWorker.tla:9`），报告明确说明 TLC 对每组等价状态只保留一个代表，箭头可能指向代表，未必指向该步骤实际到达的状态；活性性质 `PicksFirst` 在报告里列为成立。

## 与属性测试、变异测试的分工

| 方法 | 在什么对象上运行 | 覆盖方式 | pstack 中的位置 |
|---|---|---|---|
| 属性测试 | 真实代码 | 生成输入或操作序列，抽样执行 | 语言没有代码级验证器时的替代方案 |
| TLC 模型检查 | 与代码对应的有限模型 | 系统探索可达状态与转移，受边界与常量约束 | 事件先后顺序类问题的默认工具 |
| 定向变异 | 真实代码 | 人工改坏一处受保护逻辑，确认检查报警 | 生成与维护技能的交付门槛 |

TLC 的结果描述的是模型在给定边界内的情况，模型与代码是否对应需要单独核对，所以 pstack 要求把每条违规路径拿到真实代码上重放；真实代码里不能重放的路径，先按模型错误处理。

定向变异借用的是「检查必须见过失败」这一判据，来源是生成技能的 able-to-fail 要求。传统变异测试按变异算子批量生成变异体并统计测试套件的检出比例，pstack 只在交付关口做少量针对性破坏，用来证明检查确实能失败。两者判据相同，规模与目的不同。

## 边界与未验证项

本文章节依据的原文来自本机已安装技能与自带的测试语料，没有在本机实际运行 TLC。语料里的状态数与步数只能说明 `/statechart` 在自带示例上的行为，不能代表任何业务仓库的模型。

上游 pstack 的版本没有在本次重新核对；`/statechart` 的命令、选项与依赖锁定值随版本变化，升级之后需要重新读技能正文。

语料目录属于技能自带的测试资产，路径与文件集合可能随版本调整。

## See Also

- [Mutation testing、test oracle 与 invariant](mutation-testing-oracles-and-invariants.md)
- [Deterministic Simulation Testing：单线程 Tick 驱动与故障重放](deterministic-simulation-testing.md)
- [pstack 技能地图与行为](../ai-coding-agents/pstack-skill-map-and-behaviors.md)
