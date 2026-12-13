# pstack 执行记录、抗压缩与跨会话恢复

> Sources: 本机 `~/.agents/.skill-lock.json` 与 `~/.agents/skills/` 下 59 个 `backnotprop/pstack` 技能、22 本 playbook、`log.sh` 与 `recipes.md` 静态核查，2026-12-07; 本机 recall 与 ketchup 现行 SKILL.md 静态核对，2026-12-13
> Raw: [pstack 执行记录、压缩检查点与跨会话恢复原文摘录](../../raw/ai-coding-agents/2026-12-08-pstack-execution-records-and-recovery.md); [本机 22 本 playbook 逐本调用链](../../raw/ai-coding-agents/2026-11-20-pstack-playbook-call-chains.md); [pstack-skill-behaviors](../../raw/ai-coding-agents/2026-10-29-pstack-skill-behaviors.md); [Lauren Tan、Matt Pocock 与 Nightshift：长跑和过夜审查工作流摘录](../../raw/ai-coding-agents/2026-12-12-poteto-matt-nightshift-review-workflows.md); [pstack recall 与 ketchup 现行技能原文摘录及本机 59 技能触发边界核对](../../raw/ai-coding-agents/2026-12-13-pstack-recall-ketchup-current-skills.md)
> Updated: 2026-12-13

## Overview

本机已安装的 59 个 `backnotprop/pstack` 技能中，专门负责把执行过程持续写入磁盘的独立技能只有 `show-me-your-work`，所有需要审计轨迹的长任务入口（`poteto-mode`、`figure-it-out`、`autonomous-run`、`hillclimb`、`autopilot-full`、`autopilot-stack`）均路由给它维护 TSV 决策账本。在上下文压缩与跨会话接续方向，`poteto-mode` 配套了显式写入检查点的 `pause-safely` playbook，以及读取宿主本地 transcript 恢复现场的 `session-pickup`、`recall` 与 `ketchup`。因为 59 个技能中除 `setup-pstack` 外其余 58 个均设置 `disable-model-invocation: true`，模型不会在 auto-compact 前自动加载留痕技能，事前写入与事后补救需分别按入口调用。

## 写记录与读历史双通道全景

| 名称 | 类型 | 方向 | 持久化产物或输入 | 适用时机 |
| --- | --- | --- | --- | --- |
| `show-me-your-work` | 独立技能 | 写 + 审 | `decisions.tsv` 或 `.audit/<task-slug>.tsv` | 长任务、无人值守、跨压缩或换会话留痕 |
| `figure-it-out` | 独立技能 | 写（调用前者） | 同上，默认建议提交进 PR | 无现成 playbook 的大型跨模块任务 |
| `autonomous-run` / `hillclimb` / `autopilot-full` / `autopilot-stack` | `poteto-mode` playbook | 写（调用前者） | `decisions.tsv` / `decision.tsv` 与 git push | 循环迭代、指标优化、多 PR 自动推进 |
| `pause-safely` | `poteto-mode` playbook | 写 | `wip:` git commit 与 `/tmp/<slug>-resume.md` | 显式暂停或主动应对压缩前存盘 |
| `multi-phase-plan` | `poteto-mode` playbook | 写 | 带 unit/live/perf 复选框的计划文件 | 多 PR 动工前固化验收清单 |
| `session-pickup` | `poteto-mode` playbook | 读 | 本地 transcript、git 分支历史与已有账本 | 压缩后或新会话接手某一条特定任务 |
| `recall` | 独立技能 | 读 | 近 7 天本地 transcript 与共享记录 | 跨多条近期会话恢复全局上下文 |
| `ketchup` / `ketchup-video` | 独立技能 | 读 | 当前会话变化与待拍板项（回复或 mp4） | 用户离开一段时间回来速览进展并拍板 |

另有五处领域专用入口会在各自范围内写出局部运行记录或证据产物：`maintain-verification-skill` 在 scratch 目录保留未提交运行笔记；`statechart` 输出 `report.md`、`tlc.out`、`tlc-RULE.out` 与 `.mmd` 图文件；`create-formal-verification-skill` 在项目本地 skill 内记录覆盖文件、函数与同步 commit；`benchmark-checklist` 与 `poteto-mode/worker.md` 约定将详细跑分轮次、证据日志与运行历史写入独立文件或 PR 评论，从 PR 正文链接。

## `show-me-your-work` 机制与 TSV 格式取舍

### 账本格式、追加脚本与跨 run 边界

`show-me-your-work` 维护单份只追加不改删的 6 列 TSV 文件（`ts`、`phase`、`decision`、`why`、`evidence`、`result`），默认位于工作目录 `decisions.tsv`（多任务并行时用 `.audit/<task-slug>.tsv`），默认不提交进 git，只在需要审阅者核查的大任务中提交。`evidence` 列只放 commit SHA、PR 编号、`file:line`、产物或截图路径。

辅助脚本 `scripts/log.sh` 保证写入可靠性：

- 写表头与追加行全部使用 `>>`（防止网络挂载下存在性检查误判导致覆盖历史行）。
- 时间戳统一使用 UTC 格式 `date -u +%Y-%m-%dT%H:%M:%SZ`。
- `clean()` 将单元格内的制表符、换行与回车替换为空格（`tr '\t\n\r' '   '`），并对以 `=`、`+`、`-`、`@` 开头的单元格加前缀单引号，防范审阅者在电子表格软件中打开时触发公式注入。

账本把一次 agent 对话（含后续轮次及压缩摘要）定义为同一个 run；新开会话、接续或替代 agent 视为新 run。新 run 写入已有账本前，先读取末尾几行，首条记录必须使用 `phase=start` 标出前一段非本 run 写入的时间范围及自身 run 标识（如 agent id）。任务结束交回前，agent 对照当前工作区本地 transcript 逐行核查本 run 记录（漏记转向或放弃方案则追加补充行，错误记录则追加更正行），随后派另一家厂商的模型独立审读账本与 transcript，在最终回复末尾输出 `Attention` 节（首行写 `reviewed by <model>`）。

### 为何使用 TSV（原文约束与工程推断）

TSV 即 Tab-Separated Values（以制表符 `\t` 分隔列）。`show-me-your-work/SKILL.md` 与 `scripts/log.sh` 未单独讨论为什么不选 CSV 或 Markdown，但列出了四条明确约束：固定 6 列且单元格保持单行、通过 `>>` 纯追加写入、提交至 GitHub 原生渲染成表格且终端可用 `column -s$'\t' -t decisions.tsv` 按列查看、支持用电子表格软件直接打开。

基于这四条约束可以推断 TSV 相对 CSV 与 Markdown 的工程原因：

- **相对 CSV**：决策记录正文高频出现英文逗号（`SKILL.md` 的 4 行官方示例中有 3 行自带逗号，例如 `scripts/snapshot.sh, baseline/`、`commit 7c21e0a, pixel-diff 0`、`looks identical, tests pass`）。CSV 需要对含逗号与双引号的单元格包裹双引号并转义，纯 bash `printf` 追加容易破坏列边界；改用 Tab 分隔后，`tr '\t\n\r' '   '` 一行即可保证 6 列不错位，同时保留与 CSV 相同的 GitHub 与电子表格支持。
- **相对 Markdown（`.md`）**：固定 6 列的单行格式直接抑制模型把日志写成多级标题与长散文；`>>` 追加无需先把全文读进上下文，也避开了 Markdown 表格管道符 `|` 转义和换行断行问题；新会话接手时只需读取末尾几行，`git diff` 每次精确增加一行。pstack 内部按写入形态分工：一次性写出的分节说明文件仍用 `.md`（如 `pause-safely` 的 `/tmp/<slug>-resume.md` 与 `multi-phase-plan` 计划文件），高频追加的结构化台账用 `.tsv`。

## 易混淆入口辨析

### `session-pickup` 为何响应 `"take over this branch"` 及 `branch` 的含义

`session-pickup` 属于 `poteto-mode` 内部 22 本 playbook 之一，没有独立 `/session-pickup` 命令。`/poteto-mode` 由模型按任务描述的语义匹配 `Playbooks` 清单并打开 `playbooks/<title>.md`，背后没有程序内置的固定关键词触发器。`"take over this branch"` 是 `poteto-help/SKILL.md` 与 `references/recipes.md` 给出的推荐短语，用于让模型直接命中 `Session pickup`；在 `/poteto-mode` 下直接写 `session pickup` 或描述要接着上一次会话继续，同样生效（此项为基于路由机制的推断）。

这里的 `branch` 确指 **git branch**。`playbooks/session-pickup.md` 第 1 步将可接手的前任轨迹列为三类——当前工作区本地 transcript、cloud-agent URL 或已推送的 git branch（`a pushed branch`）；第 2 步要求检查当前 git branch 与 worktree，通过 `git log` 和相对 base 的 `git diff` 核对已提交改动，再结合未完成 todo 与决策账本定位断点。pstack 默认为任务或并行 worker 分配独立 worktree 与 git branch（`pause-safely` 亦会在当前分支留下 `wip:` commit），因此接手前任工作通常表现为接手其所在分支；若任务未另开分支，仅凭旧会话或恢复笔记同样可走 `session-pickup`。

### `/show-me-your-work` 两段式调用与 `/ketchup` 的分工

`poteto-help/SKILL.md` 将 `/show-me-your-work` 概括为 `Keep a decision log during a run, and review it afterward`。在 `references/recipes.md` 的 `Away and back` 小节中，`/show-me-your-work catch me up on what you did last night.`（附注 `Read its Attention section first.`）与 `/ketchup` 相邻出现，两者均面向“离开后回来”场景，但职责完全不同：

| 对比维度 | `/show-me-your-work` | `/ketchup` |
| --- | --- | --- |
| 核心目的 | 核对执行过程是否准确、找出隐患 | 快速看懂变化、列出等你拍板的事项 |
| 产物形态 | `decisions.tsv` 文件与末尾 `Attention` 节 | 纯聊天回复（内联截图、视频或小图） |
| 信息粒度 | 逐条决策、原因、commit SHA、`file:line` 指针 | “发生了什么”限 100 词内，省去路径与哈希 |
| 校验机制 | 对照本地 transcript 核对加另一厂商模型复审 | 核对当前 PR/CI/agent 状态，无跨模型审计 |
| 是否写入文件 | 追加或更正 `decisions.tsv` | 严格只读，不写入任何文件 |

开工前启用 `/show-me-your-work` 属于主用法，确保每步在压缩前写入磁盘；任务结束后再调用则执行 transcript 审计与跨模型复审。若此前从未开启账本，按正文补录规则仍可回读本地 transcript 事后补建 `decisions.tsv`，但还原度受限于 transcript 保留的细节；若只需快速了解结果与待决策事项，直接使用 `/ketchup`。

### /recall 与 /ketchup 的分工及共享记录来源（2026-12-13 补）

| 对比维度 | `recall` | `ketchup` |
| --- | --- | --- |
| 适用时机 | 找回近期跨会话的工作背景 | 离开后快速接上当前进展 |
| 覆盖范围 | 默认近 7 天的多条会话及相关共享记录 | 当前会话的变化与待决事项 |
| 信息来源 | 本地 transcript 和共享记录 | 当前会话及 PR、CI、agent 状态 |
| 产出重点 | 汇总主题进度、决策与上下文 | 简述变化并列出需用户拍板的事项 |
| 视觉约束 | 以文字恢复上下文为主 | 可内联截图、视频或小图，不写文件 |

`recall` 的共享记录（shared record）涵盖五类来源：source control、the issue tracker、chat and issue channels、long-form docs、error tracking。每源派发独立的 agent 模式子代理以保留 MCP 访问；缺失对应 MCP 时跳过并注明。仅无具名目标的纯活动回顾跳过这一共享记录查询步骤。

## 抗压缩触发边界与按生命周期命令速查

除 `setup-pstack` 外，本机其余 58 个 pstack 技能均设 `disable-model-invocation: true`，模型不会在上下文临近上限或触发 auto-compact 时自动加载 `show-me-your-work` 或 `pause-safely`；同时 `poteto-help/SKILL.md` 说明以 Enter 单次发送 `/poteto-mode` 会随对话推进淡出上下文，`pause-safely` 也声明为显式指令专用（`This is explicit only.`）。因此应对 auto-compact 与失忆需区分两类时机：事前必须在开工时主动启用账本或在压缩前手动发 `pause safely`；事后若未写账本，只能依靠宿主保存在本地的 transcript 目录（Cursor `agent-transcripts/`、Claude Code `~/.claude/projects/<slug>/*.jsonl`、Pi `~/.pi/agent/sessions/--<slug>--/*.jsonl`、Codex `~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl`、OpenCode `~/.local/share/opencode/storage/`、Antigravity `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`），通过 `session-pickup` 或 `recall` 恢复。

按任务生命周期顺序整理的常用一句话指令：

| 生命周期阶段 | 场景 | 一句话指令 |
| --- | --- | --- |
| 1. 开工前 | 跨近 7 天多条会话找回某主题进度（只读） | `/recall my work on <topic>` |
| 1. 开工前 | 大改动动工前生成验收计划文件（不改代码） | `/poteto-mode write a multi-phase plan for <goal>` |
| 2. 开工与执行中 | 长任务或过夜任务边做边记录 `decisions.tsv` | `/poteto-mode <goal>. done means <checks>. keep a decision log.` |
| 2. 开工与执行中 | 单独启用决策记录，不走整套 `poteto-mode` | `/show-me-your-work <goal>` |
| 2. 开工与执行中 | 无现成 playbook 的大型跨模块任务 | `/figure-it-out <goal>` |
| 3. 停工或中途回看 | 压缩前或主动停工，提交 `wip:` 并写恢复笔记 | `/poteto-mode pause safely` |
| 3. 停工或中途回看 | 离开后快速了解可见变化与所有待拍板决定 | `/ketchup` |
| 3. 停工或中途回看 | 用带字幕的静默短视频回看进展与待拍板项 | `/ketchup-video` |
| 4. 压缩或新会话接续 | 接手某条中断的会话、git 分支或账本续跑 | `/poteto-mode take over this branch. read the decision log, find what's done, and continue.` |
| 5. 收尾验收与复盘 | 审计 `decisions.tsv` 并做跨模型挑错（看 `Attention` 节） | `/show-me-your-work catch me up on what you did.` |
| 5. 收尾验收与复盘 | 把本次会话教训提炼成对已有 skill 的修改提案 | `/reflect` |

## 边界与未验证项

- 本文所有事实来自 2026-12-07 对本机 59 个 `backnotprop/pstack` 技能原文、22 本 playbook、`scripts/log.sh`、`references/recipes.md` 与 `worker.md` 的静态阅读，未执行真实会话的 auto-compact、跨会话 `session-pickup` 或跨厂商模型复审运行时测试。
- 核查范围不含本机未安装的 pstack 版 `tdd`（本机由 `mattpocock/skills` 提供）及 Cursor 侧 `automations/benny/` 三个自动化专用指令。
- TSV 相对 CSV 与 Markdown 的取舍原因、`session-pickup` 改用非推荐措辞的命中行为，均属于基于原文约束与路由机制的推断，原文未作逐项声明。

## 2026-12-12 补：长跑接管与 autopilot-full

`autopilot-full.md` 的原则是「你拥有的是判决权，不是 PR」：每个 PR 只有一个 owner；仅在代码就绪时完整运行一次验证 swarm，只有当前 head 上失败的运行证据才准拦 PR。长跑期间可用 `/loop 1h` 定时巡查。

`/show-me-your-work` 用六列 `decisions.tsv` 留下决策、理由与证据，并由另一家厂商的模型复审；回来接管时可用 `/ketchup` 获取离线期间变化和待拍板事项的简报。

以上基于本机技能文件直读，描述的是文件规定的工作流，并非对长跑、巡查或复审运行效果的实测。

## See Also

- [pstack 技能地图与行为](pstack-skill-map-and-behaviors.md)
- [pstack 近期新增能力（0.15.43–0.15.51）：Antigravity 适配、/no-prose、/reframe 与开工前三件套](pstack-0-15-51-additions-and-prompt-prep-trio.md)
- [pstack 与 matt 的同场景选型](pstack-vs-matt-skill-selection.md)
- [持久任务库与会话 todo 的分工](../agent-tooling/durable-backlog-vs-session-todo.md)
- [长时间自主编码后的审查策略](../harness-engineering/long-running-agent-review-strategies.md)
- [HumanLayer 的 rpi 与 show-me](humanlayer-rpi-and-show-me-skills.md)
