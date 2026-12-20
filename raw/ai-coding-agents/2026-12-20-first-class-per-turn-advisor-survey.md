# 原生一等公民逐轮 Advisor 生态调研摘录（2026-12）

> Source: 仓内既有文章与 raw、联网检索（Exa）、GitHub CLI 直查（gh pr view / github repo_view），2026-12-20
> Collected: 2026-12-20
> Published: Unknown

采集日期 2026-12-20，检索与 GitHub CLI 直查均在该日完成。

## 结论

主流 coding agent 中，把「独立第二模型自动逐轮审查主 agent 工作并把建议回流同一会话」做成原生内置一等公民的，截至 2026 年底基本只有 OMP 一家。想在其他 harness 里获得同类能力，几乎都要靠社区插件或外挂。

## 仓内基线（既有资料）

- `wiki/ai-coding-agents/short-feedback-loop-advisors.md`（Updated 2026-09-10）：严格同类为 OMP Advisor、Pi `pi-advisor`、Pi `pi-omplike-advisor`、DSH `dsh-advisor`；相邻机制含 Claude Code Advisor（按需咨询）、OpenHands Critic、MetaGPT 阶段级 code review、Codex / Cursor / Junie / Devin 的一次性 review。`raw/omp-slash-commands/2026-09-05-scout-collaboration.md` 为 OMP 源码调查。
- `raw/oh-my-openagent-omo/2026-09-27-kibitzer-dream-mechanisms.md`：OMO Native Kibitzer persona 硬约束——5 个只读工具（A5/Grep/A6/Thinking/MemorySearch）、Nudge ≤200 字符、只陈述笔记事实、不允许指示 agent 该做什么、不允许决策评论、祈使句会被拒、注入块明写「仅供参考，你当前的任务不变」；sidecar 上限 48000 token；默认 `recall.every_user_turns: 10`。

## 原生内置但职责不同的三个近亲

- **OpenAI Codex CLI Guardian**：`approvals_reviewer = "auto_review"` 走审查子代理，只审权限与安全审批（命令执行、文件改动、网络/MCP 授权、委派子代理审批），出错默认拒绝（fail-closed）；不审代码逻辑、不逐轮挑错。
  - `https://github.com/openai/codex/pull/13860`（Add Smart Approvals guardian review across core, app-server, and TUI）
  - `https://github.com/openai/codex/blob/main/codex-rs/core/src/guardian/decision.rs`（`require_guardian` / `model_requires_review` / `approvals_reviewer.can_set`）
  - `https://github.com/openai/codex/pull/13692`（guardian approval MVP，reviewer 作为普通 subagent 运行，偏好 `gpt-5.4`，超时/启动失败/畸形输出 fail-close）
  - `https://github.com/openai/codex/pull/16701`（requirements.toml `allowed_approval_reviewers`，管理员可限制 guardian mode）
- **OMO Native Kibitzer**：常驻第二个 agent loop，5 个只读工具，记忆召回助手，不是代码审查 Advisor（见上）。
- **Claude Code `/advisor`（Advisor Tool）**：按需请强模型做策略性指导，非逐轮自动旁审。
  - `https://code.claude.com/docs/en/advisor`（官方页标注 deprecated，需 Anthropic API / AWS / GCP 托管）
  - `https://code.claude.com/docs/en/glossary`（「The advisor is deprecated and turns off starting in January 2027」）
  - `https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool`（更快便宜的 executor 中途咨询更强 advisor）
  - `https://github.com/anthropics/claude-code/issues/118718`（[DOCS] Advisor deprecation notice: reason, turn-off date, and successor?）
- **小众 Finch**：`https://darwin-finch.github.io/compare/`（作者自建证据对比页）自称内置「Adversarial multi-persona critique loop with a convergence gate」，Claude Code / Codex CLI / Cursor / Gemini CLI / OpenCode / Cline / Goose / Aider 该项均为 ○；属单源自述，未读源码。

## 严格同类但都在插件/外挂层

- Pi：`https://github.com/hazrid93/pi-advisor`（仓库简介直写「Ports oh-my-pi advisor logic to a pi extension」，每个 main-agent turn 后跑第二模型）、`https://pi.dev/packages/@ian-pascoe/pi-advisor`（`"turn"` 默认模式在每次非只读 turn 后审查，`nit`/`concern`/`blocker` 三档，Concern 与 Blocker 可在 agent 仍运行时转向）。
- OpenCode V2：`https://github.com/Kayphoon/opencode-advisor`（简介直写「OMP-style Watchdog Advisor plugin for OpenCode V2 with read-only tools and anti-loop safety」；Watchdog 每轮或每 N 轮审查增量 delta）；对照 `https://github.com/hareeshkar/opencode-advisor`（只在被问时运行，从不自动）。
- Claude Code 外挂 Kibitz：`https://www.linkedin.com/posts/pnocera_pair-programming-for-claude-code-kibitz-activity-7492572935594000384-D7Ur`（后台跑 Codex 盯 Claude Code 的工具调用与 diff，往对话丢非阻断评论，不做裁决、不阻断，由 Claude 自己决定取舍）。
- NousResearch Hermes Agent：`https://github.com/NousResearch/hermes-agent/pull/60798`（feat(plugins): add advisor plugin — persistent second-model review）。`gh pr view 60798 --repo NousResearch/hermes-agent --json number,title,state,mergedAt,url,body` 直查返回：`state: CLOSED`、`mergedAt: null`（createdAt 2026-07-08）。即该内置插件提案已关闭、未合并，不能算已有原生内置实现。PR 正文称 advisor 为无状态 reviewer，每轮后跑独立模型，三档 `[NIT]`/`[CONCERN]`/`[BLOCKER]`，concern 与 blocker 用 hold-and-reconfirm 模式。

## 横向矩阵与反方查询

- `https://blog.arcbjorn.com/state-of-cli-coding-agents-2026`（独立横向评测）：Second-model oversight 一行显示多数 CLI 为 No，仅 OMP 为 Yes。
- `https://compare.ainorthstar.tech/`（横向对比页）：Kiro 无 first-class background monitor/watch 原语。
- 反方查询（Exa）：`("Claude Code" advisor OR "advisor tool" OR "second model" review) OR ("Codex" advisor OR guardian OR reviewer) OR ("OpenCode" OR "oh-my-opencode" kibitzer OR advisor) OR ("Amp" oracle OR "Cursor" bugbot OR "Aider" architect) 2026`，8 条命中，确认 Claude advisor 废弃、Codex Guardian 仅审批、Amp Oracle 为按需咨询而非逐轮。
- 反方查询（Exa）：`("first-class" OR "built-in" OR "native") ("per-turn" OR "every turn" OR "background reviewer" OR "watchdog" OR "critic model") ("coding agent" OR "Cline" OR "Roo Code" OR "Goose" OR "Qwen Code" OR "Cursor" OR "Windsurf" OR "Droid" OR "Kiro" OR "Aider") 2026`，8 条命中，未发现上述工具原生内置逐轮旁审 Advisor。

## 证据边界

- 一手直读：OMP 官方文档与本机源码、Codex Guardian PR 与源码、Hermes PR `#60798` 状态、Pi / OpenCode 插件仓库元数据、仓内 Kibitzer raw 摘录。
- 文档声明：Claude Code 废弃时间、Finch 对比页、Kibitz 作者帖、横向矩阵；未在本地实装运行这些外部插件。
- 工具限制：本轮 Agy Web Search 一次超时；Tavily 仍处配额超限（HTTP 432），结论由 Exa 与 GitHub CLI 直查补齐。
