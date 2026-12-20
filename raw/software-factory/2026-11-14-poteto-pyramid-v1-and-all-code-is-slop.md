# Poteto Pyramid 早期版本（2026-10-16 原帖、2026-11 演讲）与第三方同名仓库核查

> Source: https://poteto.fyi/en/prompts/the-inverse-pyramid-of-trusting-agents/ ; https://poteto.fyi/en/interviews/all-code-is-slop-except-mine-lauren-tan-spacexsi/ ; https://ai-heartland.com/agent/code-is-slop/ ; https://github.com/hktitan/skills/blob/HEAD/skills/khe-poteto-pyramid/references/sources.md ; https://github.com/MahdiHassanGo/poteto-pyramid/blob/main/AGENTS.md
> Collected: 2026-12-20
> Published: 2026-11-14（含 2026-10-16 X 原帖；`poteto.fyi` 非官方整理站点数据快照标注 `2026-12-06`）

## 1. 2026-10-16 X 原帖（四层版）

摘自非官方社区整理站 `poteto.fyi`（页面标明 `♥ 7K`、`👁 784.9K`、`x.com/poteto · 2026-10-16`，原帖文本标注 verbatim）：

> how do you trust your agents' work more? copy this post/link and give it to your @bot or agent!
> 1. codebase improvements: this is just good software engineering - better architecture, stronger types and invariants, clear boundaries. agents love to copy what exists and take the shortest path, so make the easy thing the right thing. categorically eliminate problems through code and you won't need to think about it again.
> 2. static analysis: lint rules, tests, CI, verification (eg TLA+). very token efficient ways to catch issues ahead of time.
> 3. prose: comments, rules, AGENTS.md, skills - anything that can't be enforced and requires agent judgment. use it minimally, but do use /create-verification-skill.
> 4. human review: the hardest to scale. at the rate agents land code, it's pretty much impossible to thoroughly review every PR, so spend that effort on the highest leverage point, designing an environment where agents do the right thing by default.
> this forms an inverse pyramid: you want most of your effort at the top, least at the bottom. codebase improvements are deterministic, making it more token efficient, and lets you sleep more soundly at night.

原帖后半段提示词要求安装 `https://github.com/cursor/plugins/tree/main/pstack`，先查 Slack/聊天与 PR 评审评论、用 `/recall` 读历史记录，再通过 `/poteto-mode` 用 `/correct` 与 `/architect` 提出面向 agent 的重构计划，并在开始前用 `/sharpen` + `/in-your-own-words` 确认提示词。

注：`poteto.fyi` 中文首页注释亦明确说明：「Lauren 10 月原帖为 4 层，11 月 AIE 演讲将『静态分析』与『运行时/形式化验证』分开论述，本站据此拆为 5 层展示。」

## 2. 2026-11 演讲《All Code Is Slop (Except Mine)》（五层版纪要）

摘自 `https://poteto.fyi/en/interviews/all-code-is-slop-except-mine-lauren-tan-spacexsi/`（标注 `2026-11-14`，`17:31`，AI Engineer）：

- `0:42`: Last month she shipped `3,000` PRs to production herself.
- `2:03`: The first two layers are deterministic (API design, architecture, refactoring, lint, the type system, compilers, tests), the third layer is runtime and formal verification, and only the last layer holds the small amount of prose that needs judgment (rules, skills, agents.md).
- `3:15`: Every time you correct an agent, first ask whether it can become a deterministic check instead of another line in rules or agents.md.
- `3:34`: In `2024` she looked at `3` PRs a day from a colleague, now it is about `300`.
- `5:00`–`5:26`: Grok Bot's in-house client framework Dune bans React's `useEffect` outright in product code and allows it only inside Dune's own API.
- `6:10`: The two top-level directories `electron/renderer` and `electron/main` cannot import each other, enforced by a dependency-graph analyzer and lint rules.
- `7:25`–`8:20`: Back at Cursor, agents patched conflicts with `setTimeout` / `requestAnimationFrame` / `requestIdleCallback` plus defending comments; Grok Bot decided to ban `99%` of comments.
- `9:40`–`10:10`: Code review shrank to verification artifacts (video, screenshots, diagrams, formal verification results); runtime verification pairs a user's-eye feature map with a custom CLI.
- `10:50`–`11:35`: TLA+ for multi-device/multi-platform notification flows, Lean for an in-house virtualization library, and Bombadil for UI property-based testing.
- `12:05`: Cindy's example — spending `70%` of tokens each day on verification.
- `13:39`–`14:21`: The team shipped `11,000` PRs to production last month, cut about one stable version a day, had `227` people contribute at least one PR in October; relative revert rate fell steady at about `0.5%`.
- `16:21`: On every new release, Grok Bot automatically spins up a Cursor Project that fuzzes the whole app and build, opens a fix PR for each bug, and merges it automatically.

统计口径补注（来自 `https://ai-heartland.com/agent/code-is-slop/`，`2026-11-18`）：Lauren Tan 在演讲中注明约 `0.5%` 仅统计 revert（回滚/撤销的 PR），后续 PR 修复的 bug 不计入该数字。

## 3. GitHub 上第三方同名仓库与 skill 核查

2026-12-20 检索 GitHub `"poteto-pyramid" OR ("poteto pyramid" skill)` 返回的公开结果均属社区第三方自建，非 `@poteto` 官方 `cursor/plugins/pstack` 内容：

- `https://github.com/hktitan/skills/blob/HEAD/skills/khe-poteto-pyramid/references/sources.md`：说明 `khe-poteto-pyramid` 依据 Lauren Tan 2026-11-11 在 AI Engineer Code Summit（San Francisco）的演讲 `"All Code Is Slop (Except Mine)"` 与第三方学习指南制作。
- `https://github.com/MahdiHassanGo/poteto-pyramid/blob/main/AGENTS.md`：社区个人仓库中的 4 层 ASCII 倒金字塔文档（Level 1 Architecture & Codebase / Level 2 Deterministic Checks / Level 4 Prose & Documentation 等片段）。

注：2026-12-20 检索本仓 `wiki/ai-coding-agents/`（关键词 `pyramid`）返回零命中，官方 `pstack` 技能目录文档中未见名为 `poteto-pyramid` 或 `poteto-pyramid-v2` 的 skill。
