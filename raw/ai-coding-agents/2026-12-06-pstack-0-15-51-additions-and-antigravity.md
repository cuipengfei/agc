# pstack 0.15.43–0.15.51 新增能力、Antigravity 适配与动工前三件套原文摘录

> Source: GitHub `backnotprop/pstack`（HEAD `0ee0b4e`）、`cursor/plugins/pstack`（`0.15.51` @ `aa9d1df`）与本机 `~/.agents/.skill-lock.json` 及已安装 skill 原文
> Collected: 2026-12-06
> Published: 2026-12-05

## 1. 仓库状态与提交时间线（2026-12-06 GitHub API 实测）

- 仓库：`backnotprop/pstack`，默认分支 `main`，`pushed_at`: `2026-12-06T05:24:12Z`，`stargazers_count`: `6157`。
- 描述：`Use pstack with claude, codex, pi, antigravity - Skills and principles for rigorous AI-assisted engineering`。
- `skills/` 目录共 60 个子目录（截至 2026-12-06）。
- `backnotprop/pstack` 最新提交 `0ee0b4e`（`2026-12-06T05:24:11Z`）：`Sync log: 2026-12-06, no upstream change`。
- 上游 `cursor/plugins/pstack` 最新提交：
  - `aa9d1df` | `2026-12-04T02:00:21Z` | `feat(pstack): add /no-prose skill, eval playbook controls, and /reframe recipe (#1422)`
  - `eb55343` | `2026-11-30T20:23:52Z` | `docs(pstack): tighten statechart skill prose (#1389)`
  - `4d5593e` | `2026-11-29T05:18:32Z` | `feat(pstack): add Lean 4 proof compilation to /statechart (#1366)`
  - `9e278fe` | `2026-11-24T00:41:29Z` | `feat(pstack): have /reframe list the problems a vague description could be (#1326)`
  - `2dd5c0c` | `2026-11-23T22:32:44Z` | `feat(pstack): add /reframe to learn the expert words for what you're building (#1324)`
  - `0b46ec3` | `2026-11-19T22:12:08Z` | `fix(pstack): run /statechart on native Windows and read TLC's \r\n line ends (#1292)`
  - `dd24b67` | `2026-11-19T21:53:07Z` | `chore(pstack): run the Gemini panel seat at gemini-4-neon-xhigh (#1284)`
  - `e58dd04` | `2026-11-19T06:26:56Z` | `chore(pstack): route the Gemini seat to Gemini 4 Neon (#1283)`
- 镜像仓近期关键合并与 PR：
  - `c872a7f`（2026-12-05）：`README: mention Antigravity in the header and Install section`
  - `2ed2a5e`（2026-12-05）：`Merge PR #29: add Antigravity harness support`（新增 `docs/harness/antigravity.md`，修改 `skills/poteto-mode/SKILL.md`）
  - `0c6ac4a`（2026-12-04）：`Merge PR #28: use UTF-8 in the Codex policy sync script`（修复 `mirror-assets/codex-policy.py` 在 ASCII locale 下的崩溃）
  - `9b5eeef`（2026-12-04）：`Sync upstream cursor/plugins/pstack @ aa9d1df (0.15.51)`（新增 `skills/no-prose/SKILL.md`、`skills/no-prose/agents/openai.yaml`，修改 `skills/poteto-mode/playbooks/eval.md`、`docs/guide/09-make-it-yours.md`、`skills/poteto-help/SKILL.md`、`skills/poteto-help/references/recipes.md`）
  - `dc7813d`（2026-11-29）：`Sync upstream cursor/plugins/pstack @ 4d5593e (0.15.49)`（新增 `skills/statechart/scripts/lean/Extract.lean` 1466 行、`scripts/lean/` 前端/后端/pass 与 10 组 `lean-corpus/` 测试语料）
  - `2997751`（2026-11-24）：`Sync upstream cursor/plugins/pstack @ 9e278fe (0.15.48)`（新增 `skills/reframe/SKILL.md`）
  - `d164eec`（2026-11-23）：`Codex: add agents/openai.yaml to explicit-only skills (#26)`（新增 `mirror-assets/codex-policy.py`，初始为 57 个显式 skill 写入 `allow_implicit_invocation: false`，0.15.51 增至 59 个）
  - `d164e47`（2026-11-17）：`Sync upstream cursor/plugins/pstack @ e1cc031 (0.15.43)`（新增 `skills/poteto-mode/worker.md`，删除 `skills/poteto-mode/playbooks/orchestrate.md`、`skills/poteto-mode/scripts/check-plan.mjs` 与 `check-plan.test.ts`）
  - 早期首次引入时间：`make-bot-ui` 为 `2026-09-14`（`55bfdc2`，`0.14.1 -> 0.15.2`）。
- 截至 2026-12-06 镜像仓未合并 open PR 共 3 个：
  - `#30`（2026-12-06，open）：`Add a mirror drift check with a pinned upstream manifest`
  - `#25`（2026-11-20，open）：`Add devin support`
  - `#18`（2026-11-11，draft）：`fix(poteto-mode): wait for GitHub readiness to settle`

## 2. 本机安装清点与 tdd 换源恢复（2026-12-06 实测）

- 初次检查时 `~/.agents/.skill-lock.json` 中 `source == backnotprop/pstack` 共 60 条：`poteto-mode` 为 `c872a7f5db12af0988112dcf3388a783e5c8033a`（`updatedAt`: `2026-12-06`），其余 59 个为 `078ec1c5ded3cb9cf14923e2353443af352ba733`（`updatedAt`: `2026-12-05`）；其中 `tdd` 在 `2026-12-05T16:48:04.922Z` 被覆盖成了 `backnotprop/pstack`（`skills/tdd/SKILL.md` 3143 B），`teach` 维持 `backnotprop/pstack`（`skills/teach/SKILL.md` 5370 B）。
- 随后按既有选型用 `skills` CLI 恢复 `tdd` 为 `mattpocock/skills` 版：执行 `skills remove tdd -g -y` 与 `skills add mattpocock/skills -g -s tdd -a claude-code antigravity pi codex -y`。
- 恢复后实测状态：
  - `~/.agents/.skill-lock.json` 中 `source == backnotprop/pstack` 为 59 条（全仓库 60 个 skill 中仅 `tdd` 由 `mattpocock/skills` 提供），`source == mattpocock/skills` 为 34 条。
  - `tdd`：`source: mattpocock/skills`，`commit: c31e1691f9d22911b0819d8bf8e4624fdf190a9f`，`skillPath: skills/engineering/tdd/SKILL.md`，`updatedAt: 2026-12-06`；磁盘 `~/.agents/skills/tdd/` 含 `SKILL.md`（3629 B）、`mocking.md`（1481 B）、`tests.md`（2214 B）与 `agents/`，并符号链接至 Claude Code（`~/.claude/skills/tdd`）、Antigravity（`~/.gemini/config/skills/tdd`）、Pi（`~/.pi/agent/skills/tdd`）与通用目录（Codex）。
  - `teach`：维持 `source: backnotprop/pstack`，`commit: 078ec1c5ded3cb9cf14923e2353443af352ba733`，`skillPath: skills/teach/SKILL.md`（5370 B，无 matt 版 `*-FORMAT.md`）。
- 本机 `make-bot-ui`、`no-prose`、`reframe` 的 `installedAt` 均为 `2026-12-05`。
- 检查 `~/.gemini/config/plugins/` 不存在，当前本机为独立 skill 安装（`~/.agents/skills/` 链接至 `~/.gemini/config/skills/`），非 Antigravity plugin 安装。

## 3. `docs/harness/antigravity.md` 原文摘录（PR #29，`2ed2a5e`）

- 覆盖范围：`Google Antigravity across Antigravity CLI (agy), Antigravity App, and Antigravity IDE`。
- 两种安装方式：
  - Plugin install：`agy plugin install https://github.com/backnotprop/pstack`，或放入 `.agents/plugins/`（工作区）/`~/.gemini/config/plugins/`（全局）。Antigravity 直接加载根 `plugin.json`，注册 bundled skills 与 `comment-sicko` agent，跳过 `agents/poteto-agent.md`（因为 `model: claude-opus-5-5-xhigh-fast` 不是有效的 Antigravity tier）。插件技能以 `/pstack:<name>` 调用，可避开与 Antigravity 内置 `/swarm` 的重名。
  - Standalone skill install：`npx skills add backnotprop/pstack`（测试过 `npx skills add -a antigravity`）安装到 `.agents/skills/` 或 `~/.gemini/config/skills/`，以 `/<name>` 调用；若内置 `/swarm` 抢占，需直接读 `<pstack>/skills/swarm/SKILL.md`。
- 工具映射：
  - `Task` -> `invoke_subagent`（`TypeName: "self"` 写代码与保留 MCP/shell，`TypeName: "research"` 只读无网络沙盒；`environment: "cloud"` -> `Workspace: "branch"` 或 `"share"`；`run_in_background: true` 省略，因 `invoke_subagent` 默认后台通知；续用活跃 subagent 用 `send_message`）。
  - `AskQuestion` -> `ask_question`（无头模式 `agy -p` 下不存在，改纯文本或遵循 autonomous-run）。
  - todolist -> `update_steps`（3 到 12 项；少于 3 或多于 12 留在回复中）。
  - `/loop` -> `schedule`（`DurationSeconds` 或 `CronExpression`，或 `/schedule`）。
  - `control-ui` -> 内置 `browser` subagent（`/browser`），必要时 Playwright 或 CDP；`control-cli` -> `run_command`（交互式 TUI 用 tmux 或 PTY）；`create-skill` -> 内置 `agy-customizations`。
- 模型与评审团边界：
  - `invoke_subagent` 仅接受四个 `Model` 档位：`"inherit"`、`"flash_lite"`、`"flash"`、`"pro"`。禁止把 Cursor slug 或 `agy models` slug 传入 `invoke_subagent` 或写入 `~/.agents/pstack-models.md`。
  - 对 `arena` 与 `interrogate` 评审团：由于 `invoke_subagent` 只能选档位而非供应商 slug，评审团提供独立视角但无法保证不同模型供应商或跨供应商裁判；需声明此限制并在未运行不同模型时跳过依赖跨供应商的交叉评审。无头 CLI 可用 `agy -p --model <slug> --effort <level>`；显式 `/swarm` 会话通过 `swarm` 工具支持逐 worker 指定 `model`。
- 路径映射：
  - 全局技能目录：`~/.gemini/config/skills/`（App 与 CLI 共享；CLI 另读 `~/.gemini/antigravity-cli/skills/` 与 `~/.gemini/skills/`）。
  - 规则文件：常驻用 `AGENTS.md` / `GEMINI.md`（全局 `~/.gemini/AGENTS.md`、`~/.gemini/config/AGENTS.md`）；条件规则用 `.agents/rules/*.md` 与 `~/.gemini/config/rules/*.md`（YAML frontmatter `trigger` 为 `always_on`/`model_decision`/`glob`/`manual`）；忽略 `.mdc`。
  - Transcript：`<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`（compact）与 `transcript_full.jsonl`（full），`<appDataDir>` 为 `~/.gemini/antigravity-cli`（CLI）或 `~/.gemini/antigravity`（App/IDE）；可用 `agy conversations list` 列出。
- Cursor 专属特性处理：Antigravity 无 Cursor Automations、Bugbot、Cursor cloud agents 与内置 PR 工具；遇到需要它们的步骤输出 `Skipped in Antigravity: <step>. <reason>.` 后继续；PR 操作改用 `gh pr create`（不算跳过）。

## 4. `skills/no-prose/SKILL.md` 与 `playbooks/eval.md` 原文摘录（0.15.51）

### `no-prose/SKILL.md`
- Frontmatter：`name: no-prose`，`disable-model-invocation: true`。
- Description：`"Audit unstructured agent-facing prose, replace enforceable rules with code, types, lints, and tests, and prune remaining text by blinded ablation. Use for /no-prose."`
- Step 1（Inventory and classify）：列出范围内全部面向 agent 的非结构化文件（含 `AGENTS.md`、`CLAUDE.md`、`.cursor/rules/**`、`.cursor/skills/**`、`.claude/rules/**`、`.claude/skills/**`、`.agents/skills/**` 与架构/规格文档）；多文件审计记录改动前后的字节数与总字节数；按单条声明（each individual claim）分为三类：`restates code or types`、`mechanically enforceable`、`irreducible judgment call`。
- Step 2（Enforce first and delete dead prose）：先应用 `principle-encode-lessons-in-structure`。
  1. 删除复述代码、类型、package scripts 或已被现有 linter/编译器检查覆盖的声明。
  2. 将其余可机械执行的声明转为类型、typed API、报错信息指名替代用法的 lint 或测试；在真实违规上验证新检查会失败，然后彻底删除被替代的文字，严禁在检查旁保留重复散文。
  3. 严禁基于未检查或未编辑代码的推测性草图删除运维、运行时或安全规则；在真实强制代码存在并通过验证前保留运维、风险与策略护栏。
  4. 将 `AGENTS.md`、`CLAUDE.md` 等常驻根文件压缩到检查无法捕获的简短留存项；特定任务的判断准则留在按需 skill 或按路径生效的 rule 中。
  - 早停条款：若 Step 2 后零散文留存，或审查单个短文件且仅留存简短不可编码的运维或策略护栏，在此停止，不跑消融。
- Step 3（Run a blinded ablation eval on surviving prose）：遵循 `poteto-mode/playbooks/eval.md`。
  1. 选 1 到 2 个代表性真实仓库任务，各配客观评分标准与自动压力/探针测试。
  2. 运行前预登记裁剪规则（例如：除非更大文本集的中位数比小文本集至少高 2 分且无探针回归，否则删除）。
  3. 在仅在被测文本上有差异的干净提交上，每条件跑 3 次全新隔离重复：Condition A（完整当前指令与 skill）、Condition B（仅领域指令）、Condition C（仅极简根指令，零 skill、零额外文档）。
  4. 审计每轮原始 transcript，区分 agent 实际打开过的文件与仅挂在 system prompt 中的文件，标记跨条件读取 git 历史、兄弟分支或其他运行的泄漏。
  5. 仅对盲化后的 diff 与构建产物评分（剥离分支名、commit SHA 与 agent 备注），结合自动探针与另一供应商的独立裁判模型，两两对比交换顺序。
- Step 4（Report, prune by the rule, and encode failures）：输出 A/B/C 三臂中位数、波动范围、探针通过率与前后字节数；列出从未打开的文档与 skill 及发现的泄漏；删除全部未过预登记门槛的文档、rule 或 skill，不得找理由保留；将跨重复出现的失败模式转为测试、类型或 lint。
- 官方与 `/correct` 的分工（`docs/guide/09-make-it-yours.md` 与 `poteto-help/SKILL.md:114`）：`"/correct starts from recurring agent mistakes and encodes fixes. /no-prose audits existing docs, rules, and skills top-down and deletes prose that fails blinded ablation."`

### `playbooks/eval.md` 0.15.51 关键新增控制
- 开头增加按改动规模伸缩原则：机械修复跳过全量 eval，仅使用能改变合并决定的对照控制。
- 盲测规则新增：两两比较时交换 A/B 顺序跑两遍（顺序翻转导致胜负翻转记为平局）抵消位置偏差，并检查胜出者是否只是更长（verbosity bias）。
- Step 1 升级为 `Frame and preregister`：开跑前冻结变体、任务、评分检查、排除规则与晋级门槛；在相同 `(task, model)` 单元上配对未修改对照臂；改动可能过度触发或膨胀无关工作时加负对照任务；多部分改动跑消融（最小子集或 leave-one-out）；先定确定性行为检查，仅主观维度写 3–6 条裁判标准。
- Step 3 增加先做一次基线试跑排除天花板或地板效应；Step 4 增加当随机波动可能翻转裁决时每单元跑 `k >= 2` 次独立试验（报波动范围或 `pass^k`，噪声内差距判 inconclusive）。
- Step 5 明确先做确定性评分，确定性检查已决出胜负时跳过裁判模型，裁判须来自不同供应商。
- Step 6 升级为核验处理依从性与零污染：从本地 transcript 确认 treatment 打开了变体、control 未读取兄弟变体/git 历史/其他运行；出现退出或未依从时，先报告全部已分配运行的 intention-to-treat 总计，再报告 per-protocol 切片。
- Step 7 增加：当输出质量是给人读的散文或判断时，附带盲测 baseline-vs-variant 配对供操作者直接判断；建议档位扩为 promote、trim 或 reject。

## 5. 动工前三件套原文摘录

### `skills/in-your-own-words/SKILL.md`
- Frontmatter：`name: in-your-own-words`，`disable-model-invocation: true`。
- 正文全文：`Restate in your own words what you think the user's goals are and what problem they're trying to solve.`

### `skills/reframe/SKILL.md`（0.15.47–0.15.48 新增）
- Frontmatter：`name: reframe`，`disable-model-invocation: true`。
- Description：`"Teach the expert words for what the operator is building, borrow words from neighboring fields that solved the same problem, then rewrite their description with them. Use for /reframe."`
- 核心指令：从操作者的文件、代码和原始描述起步（不用摘要）；若描述可能指代不止一种问题，先列出 2 到 3 个候选问题，每个给出唯一命名术语和区分信号，然后教最可能那一种并说明选择理由。
  1. 按对最终构建结果的改变程度排序，给出 8 到 12 个术语：每条含一句白话释义、对应描述的哪部分、一个使用该词的真实项目/论文/系统链接，以及它让操作者能向 agent 提出什么要求。
  2. 选 2 到 3 个用不同名字解决同形问题的相邻领域，说明哪些可迁移、类比在哪里失效、哪些术语可带回。
  3. 说出操作者没提但应该关心的事。
  4. 用新术语重写操作者的描述。
- 硬规则：`Open every link and confirm it uses the term that way. Cut any citation you can't confirm. No padding.`

### `skills/sharpen/SKILL.md`
- Frontmatter：`name: sharpen`，`disable-model-invocation: true`。
- Description：`"Make a task deeper, not bigger, then rewrite the prompt. Use for /sharpen."`
- 核心指令：`I want a deeper version of this task, not a bigger one. Before rewriting it, do four things:`
  1. `Say what a top professional in this field would do here that I'm not asking for.`
  2. `Name the rawest material they would start from instead of what has already been digested for me.`
  3. `Name the specific methods and tools they would use.`
  4. `Say what, other than you or me, would show the result is right.`
- 重写要求：`Then rewrite my prompt to ask for exactly that. Have the rewritten prompt ask the agent to prototype any choice an experiment can settle and recommend an option based on what it observed. Leave product or preference choices that no experiment can settle for me to make.`
- 官方指南串联提示（`docs/guide/02-poteto-mode.md:77-84`）：对 `/reframe` 的重写结果可以直接发送，也可以再交由 `/sharpen` 处理；对长讨论串或含糊 bug 仅需复述核对时用 `/in-your-own-words`。

## 6. `skills/poteto-mode/worker.md` 与 `statechart` Lean 4 摘录

### `skills/poteto-mode/worker.md`（0.15.43 新增）
- 定位：发给 `poteto-mode` 启动的所有子 agent 的通用规则（仅在 kickoff 明确逐字覆盖时例外）。
- 关键条款：
  - 若继续启动子 agent，其 kickoff 第一行必须为 `Read <path>/worker.md before anything else.`。
  - kickoff 设定的门槛就是全部门槛，不得在其上擅自增加检查、门控、签字或审查轮次；未声明门槛时，改动须不劣于基线且通过自身测试。
  - 仅因当前 head 运行失败或用户会踩到的 bug 阻塞；基线已有问题单行报告。
  - 严禁调用向人弹问题的交互工具；可逆选择直接做并说明原因；仅在部署、删除数据、对共享分支 force-push 或给 run 外部发消息时停下。
  - 每个 PR 必须以 ready for review 打开，绝不开 draft；标题格式 `type(scope): subject`；正文最多 40 行，按顺序使用 `Why`、`What changed`、`Scope`、`Tradeoffs`、`Blast Radius`、`Verification`（空节省略）；证据日志与长表放文件或 PR 评论并链接。

### `skills/statechart/SKILL.md` Lean 4 工作流与 `--view` 规则（0.15.49–0.15.50）
- 命令行：`<skill dir>/scripts/statechart FILE.lean THEOREM [--view FILE] [--tactics] [--out DIR]`，要求 Lean `v4.34.1`（或无 `lean-toolchain` 的独立 `.lean` 文件）。
- 最多写出四类文件：
  - `lemmas.mmd`：定理依赖 `flowchart TD`，上限 60 节点，实线边仅跨编译器辅助项，虚线 `via def` 边跨用户定义/opaque/inductive，粗边追踪最短未证明路径。
  - `proof.mmd`：带 tactic 步骤时的证明树 `flowchart TD`，上限 40 块；默认不显示原始 tactic 脚本，加 `--tactics` 显示原始 Lean tactic 行，节点状态标为 `Proven`、`Unproven gap (sorry)`、`Failing step`、`Open goal` 或 `Depends on unproven gap`。
  - `report.md`：审计结论、最短未证明路径、完整公理列表、未截断假设/目标/tactic 脚本、引理陈述与作用域内诊断。
  - `facts.json`：来自 `scripts/lean/Extract.lean` 的 `format: 1` JSON。
- `--view FILE` 编译器强制的三条可靠性规则（soundness rules）：
  1. 视图绝不能隐藏目标定理、含 `sorry` 或失败步骤的节点、任何自定义公理、任何原生计算节点（如 `native_decide` 或 `Lean.ofReduceBool`），以及依赖任何未证明缺口或公理的引理；违规直接以退出码 2 中止。
  2. 视图绝不能改变信任等级或把未证明分支变成绿色；状态类、红/琥珀色形状、粗边与信任徽章始终来自 Lean 事实数据。
  3. 视图隐藏干净的辅助引理时，编译器跨该节点桥接传递依赖边、保留所有公理以保证 `checkAxioms` 仍与 `Lean.collectAxioms` 一致，并在图例与 `report.md` 记录隐藏数量。
- 信任边界声明：Tactic 提取会执行包代码求值（elaborates package code），因此 Lean 图用于解释证明，不替代独立构建或公理验证门。
