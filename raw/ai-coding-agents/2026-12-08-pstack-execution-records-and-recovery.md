# pstack 执行记录、压缩检查点与跨会话恢复原文摘录

> Source: 本机 `~/.agents/.skill-lock.json` 与 `~/.agents/skills/` 下 `backnotprop/pstack` 已安装技能与 playbook 原文（2026-12-07 静态核查）
> Collected: 2026-12-08
> Published: Unknown

## 1. 本机核查范围与边界（2026-12-07）

- `~/.agents/.skill-lock.json` 中 `source == backnotprop/pstack` 共 59 个技能目录；`~/.agents/skills/poteto-mode/playbooks/` 共 22 本 playbook（无 `orchestrate.md`）。
- 59 个已安装技能中，除 `setup-pstack` 外其余 58 个的 frontmatter 均含 `disable-model-invocation: true`。
- 核查方式为静态阅读本机已安装技能、playbook、`scripts/log.sh`、`references/decision-log-template.tsv`、`references/recipes.md` 与 `worker.md` 原文；未执行真实会话运行时触发、auto-compact 或跨会话恢复实测，未涵盖本机未安装的 pstack 版 `tdd` 及 Cursor 侧 `automations/benny/` 三个自动化专用指令。

## 2. `show-me-your-work` 原文摘录与脚本

来源：`~/.agents/skills/show-me-your-work/SKILL.md`（82 行）、`references/decision-log-template.tsv`、`scripts/log.sh`（42 行）。

- Frontmatter：`name: show-me-your-work`，`disable-model-invocation: true`，description：`"Keep a reviewable decision trail for long-running or unattended work: a TSV log with one row per decision (what, why, evidence, result). Local by default; commit it when a reviewer needs the trail to trust the result. Use for /show-me-your-work, autonomous or multi-phase runs, or work a human reviews after stepping away."`
- 格式与 6 列（L13–L22）：
  - `A single TSV file, one row per decision. Cells stay single-line. Evidence is a pointer, not prose.`
  - 6 列为 `ts`（ISO8601 timestamp）、`phase`、`decision`、`why`、`evidence`（commit SHA、PR number、`file:line` 或 artifact/trace/screenshot path）、`result`（如 `tests green`、`reverted`、`pixel-diff 0`、`INCONCLUSIVE`、`open`）。
  - 表头模板 `references/decision-log-template.tsv`：`ts	phase	decision	why	evidence	result`（Tab `\t` 分隔）。
- 官方 4 行示例（L27–L31，其中 3 行单元格自带英文逗号）：
  - `2026-05-24T09:02:00Z	frame	counted the work first, about 100 components and roughly 75 hours	wanted to know the size before starting a long run	commit 3a9f1c2	found 5 things to sort out before starting`
  - `2026-05-24T09:40:00Z	harness	took screenshots of the old version before changing anything	so we can compare old against new and catch any visual change	scripts/snapshot.sh, baseline/	saved 120 reference screenshots`
  - `2026-05-24T11:15:00Z	widget	moved the widget styles over without changing how it looks	keep the change small and the result identical	commit 7c21e0a, pixel-diff 0	looks identical, tests pass`
  - `2026-05-24T12:30:00Z	widget	threw out a helper's work because its screenshots were blank	checked the real files instead of trusting its summary	worktree reset	reverted, tightened the instructions for next time`
- 写入规则与默认位置（L38–L53）：
  - `Use the helper scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>. It stamps ts, writes the header on first use, strips stray tabs/newlines, and prefixes any cell starting with =, +, -, or @ with a single quote. A bare printf appending a row works too, but mind those same bytes if cells come from generated or user-supplied text.`
  - `A run is one agent conversation, including its later turns and any summary of it. A pickup, a replacement agent, or a new chat starts a new run. When a run adds to a log that already has rows, its first row has phase start, and so does its first row after another run's start row. So a run that comes back to a log in a later turn first reads the log's last rows to see whether another run wrote since. A start row names the ts range of the rows before it that this run did not write, and its evidence names this run, such as its agent id. Use phase start for nothing else.`
  - `By default the log is a working artifact, not committed. Keep it at decisions.tsv in the work dir, or .audit/<task-slug>.tsv when several efforts run at once, and leave it out of git.`
  - `Append-only. A wrong call gets a new row that supersedes it. Never edit or delete history.`
- Transcript 审计与跨模型复审（L57–L78、L82）：
  - 收尾对照当前工作区本地 transcript 核查本 run 的所有行，确认每行对应真实决策或动作、每条 evidence 指针可解析且展示所声称内容；`A fork, pivot, or abandoned approach that shaped the work but isn't logged is a gap. Add it.`；`Correct the log, not the story. The audit never edits or removes a row, even an invented one.`
  - `Before handing back, spawn a subagent on another vendor's model than the one that did the work. Self-review is not a substitute.` 标记弱/缺证据决策、跳过或无证明的验证、事后看有风险的选择与易漏缺口；回复末尾带 `Attention` 节，首行 `reviewed by <model>`。
  - 审阅方式：`GitHub renders a committed TSV as a table. column -s$'\t' -t decisions.tsv renders it in a terminal.`
  - 组合约定（L82）：`Other skills route their audit trail here instead of inventing one. Reference it by name and let it own the format. Don't restate the columns.`
- `scripts/log.sh` 关键实现（L19–L42）：
  - 使用 `>>` 纯追加写表头与数据行（注释：`Use >> here, never >. A network mount can fail this test for a log that exists. Then the cost is one stray header line, not the rows.`）。
  - UTC 时间戳 `date -u +%Y-%m-%dT%H:%M:%SZ`。
  - `clean()` 执行 `tr '\t\n\r' '   '` 并将以 `=`、`+`、`-`、`@` 开头的单元格加前缀单引号（注释：`The skill expects this log to be read in spreadsheets, so attacker-controlled evidence (PR titles, filenames, generated text) must not become formula execution when a reviewer opens the file.`）。
  - 最后以 `printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$ts" ... >> "$logfile"` 追加。

## 3. 调用 `show-me-your-work` 与写检查点/产物的技能及 playbook

- `poteto-mode/SKILL.md`：
  - L29：`Long or unattended work → show-me-your-work.`
  - L109（Transcripts 六宿主路径映射）：Cursor（系统提示给出的 `agent-transcripts/`）、Claude Code（`~/.claude/projects/<slug>/*.jsonl`）、Pi（`~/.pi/agent/sessions/--<slug>--/*.jsonl`）、Codex（`~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl`，按首行 `payload.cwd` 匹配）、OpenCode（`~/.local/share/opencode/storage/`）、Antigravity（`<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`，CLI 为 `~/.gemini/antigravity-cli`，App/IDE 为 `~/.gemini/antigravity`）。
  - L120–L122：`Match the task to a playbook and open its steps at playbooks/<title>.md, with the title in kebab case. Copy its steps into the todolist tool first.` 列出 22 本 playbook（含 `Session pickup`、`Pause safely`、`Autonomous run`、`Hillclimb`、`Autopilot-full`、`Autopilot-stack`、`Multi-phase plan`）。
- `figure-it-out/SKILL.md`（L34、L44–L46）：将 Phase D 日志交织进每个执行步骤逐行记录，通过 `show-me-your-work` 记录，且工作通常足够大以至于将账本提交进 PR。
- `poteto-mode/playbooks/autonomous-run.md`（L10）：`5. Checkpoint every iteration via the show-me-your-work skill, a row for what changed and whether the predicate moved.`
- `poteto-mode/playbooks/hillclimb.md`（L9、L15）：`3. Open the decision log via the show-me-your-work skill. A decision.tsv, one row per attempt: id, hypothesis, change, before, after, delta, tests, verdict (kept or reverted), note. Read it before each attempt. Keep it out of the tree (gitignored).`；每次实验保留或回退都记一行。
- `poteto-mode/playbooks/autopilot-full.md`（L12、L22、L25）与 `autopilot-stack.md`（继承全流程，停在 verified 不合并）：`Assume the VM dies. Soon after starting, push and start a decision trail in the root agent's store (path in the system prompt) per the show-me-your-work skill, then push each finished unit before you start the next.` 同步记录派出子代理的 id、state 与 stuck-after runtime；每小时巡检有变化及最终汇报用 `ketchup`。
- `poteto-mode/playbooks/pause-safely.md`（L3–L10）：`This is explicit only.`；第 3 步做一条 `wip:` commit；第 4 步写恢复笔记到上下文之外（`For the compaction trigger write it to a file like /tmp/<slug>-resume.md. If a show-me-your-work trail exists, point at it instead of duplicating it.`）。
- `poteto-mode/playbooks/multi-phase-plan.md`（L3、L7–L9）：写带 PR 顺序、依赖图、改动文件及 unit/live/perf 验收复选框的计划文件，交出路径后即停，不写代码。
- 局部笔记与验证产物：
  - `maintain-verification-skill/SKILL.md`（L39）：`Keep concise run notes (features covered, unreachable prerequisites, confirmed drift, outcome) in a scratch location; don't commit them.`
  - `statechart/SKILL.md`（L87–L95）：输出 `report.md`、`tlc.out`、`tlc-RULE.out` 及 `.mmd` 图文件。
  - `create-formal-verification-skill/SKILL.md`（L29）：在生成的项目本地 skill 内记录覆盖文件、函数与上次确认同步的 commit。
  - `benchmark-checklist/SKILL.md`（L34）：PR 正文只留一个主数字，将轮次、范围与 limiter 证据放在链接产物或笔记文件。
  - `poteto-mode/worker.md`（L11）：`Put evidence logs, run histories and long tables in a file or a PR comment, and link to them from the body.`

## 4. 读回历史的技能/playbook 与官方引导示例

- `poteto-mode/playbooks/session-pickup.md`（L3–L10）：
  - 第 1 步：`Locate the prior trail. A local transcript in the active workspace's session directory (...), a cloud-agent URL, or a pushed branch.`
  - 第 2 步：`Reconstruct operational state. The branch and worktree, what already landed (git log, git diff against the base), the open todos, the decisions made.`
  - 第 3–5 步：对照已完成与未完成定位断点不重做、路由到对应 playbook、按 `principle-prove-it-works` 在真实产物上验证前任声称。
- `recall/SKILL.md`（L9–L41）：纯只读跨会话上下文重建，默认窗口最近 7 天（`default the last 7 days`），并行按修改时间（`ls -t`）扫描当前工作区 transcript 并扫共享记录（git、PR、issue 等），输出 4 段简报（`Capsule` ≤5 条、`Threads` 状态标签、`Problems` ≤5 条、`Next move`）。L23 明确边界：`One specific prior chat to resume is the session-pickup playbook, not this.`
- `ketchup/SKILL.md`（L9–L43）：
  - 用 `/bro` 大白话口吻汇总当前会话自用户上一条消息以来的变更与所有只有用户能拍板的行动项；`Keep this turn read-only.`
  - `Keep what happened under 100 words, not counting pictures`；`Leave out hashes, file paths, commands, build numbers, and test counts unless the user needs one to act.`
  - 内联已有截图、视频或不超过 6 个方框（每框 ≤8 词）的小图；每条行动项附链接、对用户的影响、依据、风险与推荐选择。
- `ketchup-video/SKILL.md`（L13、L27）：同 `ketchup` 收集与待拍板项列举，把进展渲染为静默横屏 mp4 幻灯短视频。
- `reflect/SKILL.md`（L11–L15）：通读当前完整 transcript，输出 `Accepted` / `Rejected` / `Backlog` 提案，等待用户批准后才修改已有 skill。
- `poteto-help/SKILL.md`（L54–L58、L96、L112、L124–L135）：
  - L96：`| Keep a decision log during a run, and review it afterward | /show-me-your-work |`
  - L112：`/recall rebuilds context across recent chats. /ketchup covers only this chat since the user's last message. Resuming one specific chat or branch is the Session pickup playbook.`
  - L124–L129：`Playbooks are step lists inside /poteto-mode, not skills, so they have no slash command. Inside /poteto-mode, describing the task picks one, and these phrases name one directly:` 含 `"take over this branch" runs Session pickup.` 与 `"pause safely" runs Pause safely.`
  - L54–L58：以 Enter 发起 `/poteto-mode` 仅附着于单条消息，随对话推进会淡出上下文。
- `poteto-help/references/recipes.md` 关键示例：
  - L13：`/recall my work on <topic> from last week, then read <issue>.`
  - L15：`/poteto-mode take over this branch. read the decision log, find what's done, and continue. don't redo finished work.`
  - L47：`/poteto-mode im going to bed. <goal> in a fresh worktree off <base>. done means <checks>. keep a decision log. don't ask me before committing. /loop until done. if you're truly stuck after a few hours, stop and write up why.`
  - L48：`/show-me-your-work catch me up on what you did last night.` Read its Attention section first.
  - L49：`/ketchup` catches you up on this chat since your last message and lists every call that waits on you.
  - L52：`/reflect capture what we learned so the next run doesn't repeat it.`
