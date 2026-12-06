# pstack 近期新增能力（0.15.43–0.15.51）：Antigravity 适配、/no-prose、/reframe 与开工前三件套

> Sources: GitHub `backnotprop/pstack`（HEAD `0ee0b4e`）与 `cursor/plugins/pstack`（`0.15.51` @ `aa9d1df`），2026-12-06；本机 `~/.agents/.skill-lock.json` 与已安装 skill 原文核对，2026-12-06
> Raw: [pstack 0.15.43–0.15.51 新增能力、Antigravity 适配与动工前三件套原文摘录](../../raw/ai-coding-agents/2026-12-06-pstack-0-15-51-additions-and-antigravity.md)
> Updated: 2026-12-06

## Overview

截至 2026-12-06，`backnotprop/pstack` 已同步至上游 `cursor/plugins/pstack` `0.15.51`（`@ aa9d1df`），镜像仓最新提交为 `0ee0b4e`、`6157` stars，`skills/` 下共 60 个 skill。2026-11-17 至 2026-12-06 期间的新增项集中在四块：镜像仓专属的 Antigravity harness 支持（PR #29）、审计并消融冗余指令文档的 `/no-prose` 及新版 `playbooks/eval.md`、把口语需求翻成核验专业术语的 `/reframe`，以及 `worker.md` 与 Codex `agents/openai.yaml` 配套治理机制；同期 `/statechart` 扩展的 Lean 4 证明检查与 `--view` 可靠性规则见 [pstack 形式化验证工具链：TLA+、TLC 与 statechart](../software-testing/pstack-formal-verification-tla-tlc.md)。

## Antigravity harness 支持（PR #29，`2ed2a5e` / `c872a7f`）

2026-12-05 合入的 PR #29 为镜像仓新增 `docs/harness/antigravity.md`，并在 `skills/poteto-mode/SKILL.md` 的 Harness 节与 README 补入 Antigravity（CLI `agy`、App 与 IDE）适配。

| Cursor 概念 | Antigravity 对应项 | 关键限制 |
|---|---|---|
| `Task` / `environment: "cloud"` | `invoke_subagent`（`TypeName: "self"` 或 `"research"`；`Workspace: "branch"` 或 `"share"`） | 默认后台通知；续用子代理改用 `send_message` |
| `AskQuestion` | `ask_question` | 无头 `agy -p` 模式下缺席，改纯文本或遵循 autonomous-run |
| todolist | `update_steps` | 仅支持 3 到 12 项，超出范围留在回复正文 |
| `/loop` | `schedule`（`DurationSeconds` 或 `CronExpression`） | — |
| `control-ui` / `control-cli` / `create-skill` | 内置 `browser` / `run_command` / `agy-customizations` | 交互式 TUI 需用 tmux 或 PTY |
| Transcript 目录 | `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` | `<appDataDir>` 在 CLI 为 `~/.gemini/antigravity-cli`，App/IDE 为 `~/.gemini/antigravity` |

文档明确记录三条运行边界：

1. **子代理模型只有四档**：`invoke_subagent` 仅接受 `"inherit"`、`"flash_lite"`、`"flash"`、`"pro"`，禁止传入 Cursor slug 或 `agy models` slug，也不得写入 `~/.agents/pstack-models.md`。因此 `arena` 与 `interrogate` 评审团无法通过 `invoke_subagent` 保证跨供应商评审，且插件加载器会因 Cursor 模型 slug 跳过 `agents/poteto-agent.md`（需改用 `TypeName: "self"` 手动先读 `worker.md` 与 `poteto-mode/SKILL.md`）。需要精确模型 slug 时，无头 CLI 用 `agy -p --model <slug> --effort <level>`，显式 `/swarm` 会话通过 `swarm` 工具逐 worker 指定。
2. **两种安装方式与 `/swarm` 冲突**：插件安装（`agy plugin install https://github.com/backnotprop/pstack`）注册为 `/pstack:<name>`，避开 Antigravity 内置 `/swarm`；独立安装（`npx skills add backnotprop/pstack`）写入 `~/.gemini/config/skills/`，以 `/<name>` 调用，若被内置 `/swarm` 抢占需直接读 `skills/swarm/SKILL.md`。
3. **Cursor 专属功能跳过**：遇到依赖 Cursor Automations、Bugbot 或 Cursor cloud agents 的步骤，输出单行 `Skipped in Antigravity: <step>. <reason>.` 后继续；PR 创建改用 `gh pr create`（不算跳过）。

## `/no-prose` 与新版 `playbooks/eval.md`（`0.15.51`）

`/no-prose`（`disable-model-invocation: true`）用于自顶向下审计仓库中面向 agent 的非结构化文本（`AGENTS.md`、`CLAUDE.md`、`.cursor/rules/**`、`.claude/rules/**`、`.agents/skills/**` 及架构/规格文档）。官方将其与 `/correct` 分工：`/correct` 从反复出现的 agent 错误出发向上修补仓库，`/no-prose` 自顶向下审计既有文档并用盲测消融裁剪无效散文。

执行分两道关卡（按单条声明分类，不按整份文件一刀切）：

1. **先结构化强制，再删除冗余（Step 1–2）**：先应用 `principle-encode-lessons-in-structure`。删除复述代码、类型、package scripts 或已有检查的句子；将其余可机械执行的规则改为类型、报错指明替代写法的 lint 或测试，在真实违规上验证失败后彻底删除对应文字（严禁保留与检查并存的重复散文）；运维、运行时与安全护栏在真实强制代码通过验证前必须保留；常驻根文件只留检查抓不住的简短条文，特定任务准则迁至按需 skill 或路径规则。若 Step 2 后无多余散文或仅剩短文件的不可编码护栏，在此停止，不跑消融。
2. **留存散文走三臂盲测消融（Step 3–4）**：挑 1 到 2 个带客观评分标准与自动探针测试的真实仓库任务，开跑前预登记裁剪门槛（如更大文本集的中位数须领先至少 2 分且无探针回归），在干净提交上每条件跑 3 次独立重复——Condition A（完整指令与 skill）、Condition B（仅领域指令）、Condition C（极简根指令，零 skill、零额外文档）。逐轮审计原始 transcript 区分真正打开过的文件与仅在 system prompt 中的文件并抓跨条件泄漏；评分仅看剥离分支名、commit SHA 与备注的盲化 diff 与产物。未达门槛的文档或 skill 直接删除，跨重复出现的失败模式转为测试、类型或 lint。

同版 `skills/poteto-mode/playbooks/eval.md` 同步收紧对照规范：按改动规模伸缩（机械修复跳过全量 eval）、Step 1 预登记并按需加负对照与消融、配对盲评交换 A/B 顺序两次打分并查 verbosity bias、Step 3 基线试跑排除天花板/地板效应、Step 4 波动敏感时每单元 `k >= 2` 并报 `pass^k`、Step 5 确定性检查优先且达结论时跳过跨供应商裁判、Step 6 核验 transcript 依从性与零污染并先报 intention-to-treat 总计、Step 7 对人类阅读文本附带盲测对照供操作者直判，建议扩展为 promote、trim 或 reject。

## 动工前三件套：`/in-your-own-words`、`/reframe` 与 `/sharpen`

三者均设 `disable-model-invocation: true` 且只做开工前准备、不执行原任务。基于三份 `SKILL.md` 原文与 `docs/guide/02-poteto-mode.md`，三者的核心机制与分工如下：

| 维度 | `/in-your-own-words` | `/reframe` | `/sharpen` |
|---|---|---|---|
| 解决的缺口 | agent 理解走样或漏掉隐含约束 | 操作者缺专业词汇，被口语描述限制建模 | 任务名已清楚，但执行深度与验收标准过浅 |
| 知识来源 | 仅封闭复述当前对话与输入 | 读原始文件并引入外部领域术语与跨界概念 | 针对当前任务拔高方法、一手材料与客观判据 |
| 关键输出 | 一段平实的目标与问题复述 | 候选问题消歧 + 8–12 个排序核验术语 + 2–3 个相邻领域类比与失效点 + 遗漏项 + 重写描述 | 四问分析 + 一条更深但不扩大的可执行 prompt |
| 典型约束 | 正文仅 1 句，零新增概念 | 必须逐个打开链接确认术语用法，无法核实则删 | 可实验验证的技术选择先原型再推荐；产品选择留给人 |

从机制可推断三者的串联顺序：连问题属于哪类范式都模糊时先 `/reframe`（指南明确指出其重写结果可直接发或交给 `/sharpen`）；问题清晰、想让执行达到专家深度时用 `/sharpen` 产出待发送 prompt；发完大段杂乱上下文、动工前怕 agent 理解岔路时用 `/in-your-own-words` 做一次复述核对。

## 同期配套机制与仓库动态

- **`skills/poteto-mode/worker.md`（2026-11-17，`0.15.43`）**：为 `poteto-mode` 派生的子 agent 新增统一工单规则——递归派工首行必须为 `Read <path>/worker.md before anything else.`、禁止在 kickoff 门槛之上私加检查或审查轮次、禁止调用向人类弹问题的交互工具、PR 必须以 ready for review 提交（不开 draft）且正文最多 40 行（按序用 `Why`、`What changed`、`Scope`、`Tradeoffs`、`Blast Radius`、`Verification`）。同版删除了 `playbooks/orchestrate.md` 与 `scripts/check-plan.mjs`。
- **Codex 显式调用策略（2026-11-23 Issue #26；2026-12-04 PR #28）**：因 Codex 忽略 `disable-model-invocation: true`，镜像仓新增 `mirror-assets/codex-policy.py` 为全部 59 个显式 skill 自动生成 `agents/openai.yaml`（`allow_implicit_invocation: false`）；PR #28 修复了该脚本在 ASCII locale 下的 UTF-8 读写崩溃。
- **未合并 open PR（2026-12-06）**：`#30`（镜像漂移检查脚本）、`#25`（Devin harness 支持）、`#18`（draft，`watch-pr` 等待 GitHub 合并状态稳定）。

## 本机 2026-12-06 基线与证据边界

- 2026-12-06 初查本机 `~/.agents/.skill-lock.json` 发现 `tdd` 在 `2026-12-05` 更新时被覆盖为 `backnotprop/pstack`（60 条全来自 `backnotprop/pstack`）；随后经 `skills remove tdd -g -y` 与 `skills add mattpocock/skills -g -s tdd -a claude-code antigravity pi codex -y` 恢复 `tdd` 为 `mattpocock/skills`（`commit c31e169`），`teach` 维持 `backnotprop/pstack`。恢复后本机 `backnotprop/pstack` 为 59 条（`poteto-mode` 在 `c872a7f`，其余 58 条在 `078ec1c`），`mattpocock/skills` 为 34 条。
- 本机 2026-12-05 记录新装的 `make-bot-ui` 实为 2026-09-14（`0.15.2`，`55bfdc2`）进入仓库的旧 skill。
- 本机无 `~/.gemini/config/plugins/`，未实测 `agy plugin install` 插件模式，也未在真实仓库运行 `/no-prose` 消融实验或 Lean 4 `statechart`。

## See Also

- [pstack 技能地图与行为](pstack-skill-map-and-behaviors.md)
- [pstack 移植版生态全景](pstack-ports-landscape.md)
- [同名 skill 的遮蔽与选型：pstack 与 mattpocock 的 tdd、teach](same-name-skills-tdd-teach.md)
- [pstack 形式化验证工具链：TLA+、TLC 与 statechart](../software-testing/pstack-formal-verification-tla-tlc.md)
