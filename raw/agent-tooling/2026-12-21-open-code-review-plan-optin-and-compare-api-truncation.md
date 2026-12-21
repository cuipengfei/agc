# alibaba/open-code-review --plan 改为显式开启与 Compare API 截断核验记录

> Source: GitHub API（repos/alibaba/open-code-review/contents/skills/open-code-review/SKILL.md @ c1786c228e66477ab8dad8a6731b1491686b5c05 与 b3d51d1260798705a67a6e771b5d2c1b35d1bc79）
> Collected: 2026-12-21
> Published: 2026-12-21

## 1. 上游提交与 lock 变更

- 旧 lock：`commit: c1786c228e66477ab8dad8a6731b1491686b5c05`，`skillFolderHash: ed5a262e1b95f559c5287da34949a1cfa5aeef40`。
- 新 lock：`commit: b3d51d1260798705a67a6e771b5d2c1b35d1bc79`，`skillFolderHash: 70e7a984b21ada51a031529171018bfda4110107`，`updatedAt: 2026-12-21T09:53:49.945Z`。
- 对应提交：`b3d51d1260` `2026-12-21T09:45:46Z` `perf(review): make review planning opt-in (#2379)`。
- `scripts/` 目录 tree SHA 未变（`9bc7583286965bc858643d08b61eea2365ae9ae1`）。

## 2. `skills/open-code-review/SKILL.md` 精确 diff（`+1/-1`）

```diff
--- SKILL.md@c1786c228e
+++ SKILL.md@b3d51d1260
@@ -181,4 +181,5 @@
 - `--max-tokens-budget <n>` — cap total input + output tokens for Review. Checked before every LLM round: a group already over budget gets one final round to submit findings, no further groups are dispatched, partial results are still published, and skipped files are reported as `failed(budget)`.
 - `--analysis-max-tokens-budget <n>` — separate soft token limit for Analysis only (default `0`, unlimited). Its usage is reported in `analysis_meta.usage`, not the Review summary.
+- `--plan` — allow review planning for this run only. Planning is off by default. OCR decides whether each group needs a plan.
 - `--no-filter` — keep all review comments and skip the LLM post-filtering call.
 
@@ -189,5 +190,4 @@
 - **Untracked files are reviewed in workspace mode** — running bare `ocr review` includes staged, unstaged, *and* untracked changes. Stage selectively if you want narrower scope.
 - **Large diffs may hit token limits** — `MAX_TOKENS` sets the prompt budget (`200000` in the review template; `ocr scan` uses `58888`); conversation context is compressed to stay within this prompt budget. Model output is capped separately by `MAX_COMPLETION_TOKENS` (`16384`). A file whose diff alone exceeds ~80% of `MAX_TOKENS` is skipped before the LLM is called.
-- **Plan phase triggers on either of two thresholds** — a group runs an extra risk-analysis phase before main review when its largest changed file reaches `PLAN_MODE_LINE_THRESHOLD` (default `50`) **or** it holds 2+ files whose combined changed lines reach `PLAN_MODE_GROUP_LINE_THRESHOLD` (default `100`). This adds latency but improves quality.
 - **Don't pass `--audience human`** — it streams progress UI that pollutes output. Always use `--audience agent`.
 - **Comment language follows config** — the `language` config controls review comment language, defaults to `English`, and accepts any language name (for example `English` or `中文`).
```

## 3. GitHub Compare API 截断核验教训（2026-12-21）

- 最初调用 `gh api repos/alibaba/open-code-review/compare/c1786c228e...b3d51d1260` 时，大响应体截断导致 `skills/open-code-review/SKILL.md` 显示为 `modified +0/-0` 且无 patch。
- 改用 `repos/alibaba/open-code-review/contents/skills/open-code-review/SKILL.md?ref=<sha>` 拉取双提交原始文件做本地 `difflib.unified_diff` 后，才还原出真实的 `+1/-1` 变更。
