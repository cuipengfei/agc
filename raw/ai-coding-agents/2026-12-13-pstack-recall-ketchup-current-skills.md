# pstack recall 与 ketchup 现行技能原文摘录及本机 59 技能触发边界核对

> Source: 本机 `~/.agents/.skill-lock.json`、`~/.agents/skills/recall/SKILL.md`、`~/.agents/skills/ketchup/SKILL.md` 及 59 个 `backnotprop/pstack` 技能 frontmatter（2026-12-13 静态核查）
> Collected: 2026-12-13
> Published: Unknown

## 1. 本机 59 个 pstack 技能触发边界核对（2026-12-13）

- `~/.agents/.skill-lock.json` 中 `backnotprop/pstack` 共 59 个技能条目，对应 `~/.agents/skills/<name>/SKILL.md` 均存在（缺失 0 个）。
- 58 个技能的 frontmatter 包含 `disable-model-invocation: true`（34 个功能型技能 + 24 个 `principle-*` 判例），仅 `setup-pstack` 未设置该字段（允许模型自动调用）。

## 2. `recall` 现行原文摘录

来源：`~/.agents/skills/recall/SKILL.md`。

- Frontmatter：`name: recall`，`disable-model-invocation: true`，description："Reconstruct your recent working context from your own chat history, live state, and the shared record (user reports, prior fixes, incidents), then hand back a tight current-state brief. Use for 'recall my work on X', 'catch me up', 'what have I been working on', 'where did I leave off', before starting or resuming work."
- 双记录模型与五类共享记录（shared record）：
  - `Your context lives in two records. Your own chat history holds what you did and decided. The shared record holds everything that happened around the same code under other names: the symptoms users keep reporting, the fixes that shipped and got reverted, the errors still firing in prod. That second record lives in source control, the issue tracker, chat and issue channels, long-form docs, and error tracking.`
- 本地 transcript 路径覆盖 5 个 harness：Cursor（`~/.cursor/projects/<slug>/agent-transcripts/<uuid>/<uuid>.jsonl`）、Claude Code（`~/.claude/projects/<slug>/<session-id>.jsonl`）、Pi（`~/.pi/agent/sessions/--<slug>--/<timestamp>_<id>.jsonl`）、Codex（`~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl`）、OpenCode（`~/.local/share/opencode/storage/`）。
- 步骤 2 范围锁定：默认时间窗 `default the last 7 days`，默认当前工作区 `default the active one. Never read another project's transcripts without being asked`。
- 步骤 3 聊天历史扇出：并行派发低成本快模型子 agent，按修改时间 `ls -t` 排序（不按 UUID 排序），先 grep 主题再读匹配片段，返回结构化摘要并引用 chat UUID。
- 步骤 4 共享记录扫描（原文）：
  - `Sweep the shared record whenever the topic names a feature, file, subsystem, area, or bug. This is the default, not a judgment call, and "my work on X" does not exempt it. Spawn one investigator subagent per source, in agent mode because readonly strips MCP access, and ask each "what's the current state, what's been tried and didn't hold, and what are users still reporting". Run them in parallel with the chat-history mining. Null results are findings. Skip an unavailable MCP and say so. Fold what comes back into the brief. Skip this step only for pure activity recall with no named target ("what did I do this week"), where your own history and live state are the entire answer.`
- 步骤 5 实时核验：用 `git` 与 `gh` 核对挖出的 PR、分支与工单现状。
- 输出合同：
  - **Capsule**：At most 5 bullets。
  - **Threads**：每行带唯一状态标签：`[merged #N]`、`[open PR #N]`、`[in flight <branch>]`、`[verified, uncommitted]`、`[reverted #N]`、`[planned, not started]`。
  - **Problems**：At most 5，包含用户持续报告的症状与曾合入又被回退的修法。
  - **Next move**：唯一最具体的下一步动作。
  - 经 `unslop` 润色，聊天发现引用 chat UUID，共享记录发现引用出处（PR #、ticket ID、chat permalink、error-tracker issue）。

## 3. `ketchup` 现行原文摘录

来源：`~/.agents/skills/ketchup/SKILL.md`。

- Frontmatter：`name: ketchup`，`disable-model-invocation: true`，description："Catch the user up on what changed in this chat since their last message, in plain words and small visuals. List every item waiting on them with what they need to decide it from the reply alone. Use for /ketchup."
- 起点与只读边界：
  - `Catch the user up on what changed in this chat since the last message they wrote before /ketchup, and help them understand each change, not only where it stands.`
  - `Notifications and subagent results are not their messages. Assume the user remembers their last message and nothing after it.`
  - `Keep this turn read-only. Make visuals only from what you already have: do not change code, start an app or a job, or post anything.`
- 口吻与精简约束：借用 `/bro` 的声音（plain words, short sentences, no jargon），省略 hashes、file paths、commands、build numbers 与 test counts（除非行动所需）。
- 篇幅与行动项规则：
  - `Keep what happened under 100 words, not counting pictures, and shorter when less happened.`
  - `An action item is a call or step only the user can take, such as a product choice, an approval, an irreversible action, or access you lack.`
  - `For each item, collect its link, what it changes for users, the evidence behind your pick, its risk, and your pick.`
  - `A link can add depth, but the reply alone must be enough to decide.`
- Visuals 规则：
  - `A visual is a picture: a screenshot, a video, a Mermaid diagram, a chart or diagram from /visualize (Cursor) or your harness's charting tool, or a generated image. A Markdown table is not a visual, even with before and after columns.`
  - `Keep each visual small enough to read at a glance: at most six boxes, with at most eight words in each.`
  - `Never draw a status list, a list of action items, or boxes with nothing connecting them.`
