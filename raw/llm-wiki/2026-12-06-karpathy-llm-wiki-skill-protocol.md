# Karpathy LLM Wiki skill：协议正文摘录

> Source: `~/.agents/skills/karpathy-llm-wiki/SKILL.md`（本地安装的 skill 实现；上游为 Karpathy 的 LLM Wiki gist，gist 摘录见 `raw/llm-wiki/2026-11-26-karpathy-llm-wiki-gist.md`）
> Collected: 2026-12-06
> Published: Unknown

摘录性质说明：原文为英文，引用块逐字抄录，保留原标点与大小写；中文小标题为导览文字。

## 三层结构

> **raw/** — Immutable source material. You read, never modify. Organized by topic subdirectories (e.g., `raw/machine-learning/`).

> **wiki/** — Compiled knowledge articles. You have full ownership. Organized by topic subdirectories, one level only: `wiki/<topic>/<article>.md`. Contains two special files:
>
> - `wiki/index.md` — Global index. One row per article, grouped by topic, with link + summary + Updated date.
> - `wiki/log.md` — Append-only operation log.

## Grounding Invariant

> Every load-bearing fact in wiki/ — numbers, dates, direct quotes — exists verbatim in the raw/ files linked by that article's Raw field. Compile *establishes* this invariant (locate before you write); lint *verifies* it (`scripts/check_evidence.py` greps the high-signal literals — suffixed or large numbers, decimals, ISO dates, longer quotes — in the linked raws; the compile-time locate-before-write rule covers the rest). Because raw/ is immutable, a verified article stays verified; the script re-checks the whole wiki in seconds, so there is no incremental state to maintain.

## Ingest：四种处置

> After saving the raw file and before editing wiki/, search wiki/ with the source's key entities and synonyms, then state the disposition:
>
> - **New** — creates one or more new articles.
> - **Update** — merges into existing article(s).
> - **Disputed** — contradicts existing content; may combine with New or Update (see Compile for conflict annotation).
> - **No material** — adds no knowledge beyond what the wiki already holds. Keep the raw file, log it (see Post-Ingest), and stop. Do not force an article out of a thin source.

## Compile 与级联更新

> After the primary article, check for ripple effects. Do not rely on the index alone: search the full wiki for the source's key entities, aliases, and the claims it touches, then update every non-archive article whose content is materially affected. Each updated file gets its Updated date refreshed.

> When the new source supersedes or contradicts an existing claim, keep the old claim for the record but mark it with a Status block (see `references/article-template.md`): **Outdated** when something newer replaces it, **Disputed** when sources disagree. Never silently rewrite history.

## Query

> 1. Read `wiki/index.md` to locate candidate articles, then full-text search wiki/ with the topic's key terms *and their synonyms*. Never claim the wiki has no relevant content until both the index and the full-text search come back empty — and say that you searched.

## Lint：机械报告与判断报告

> **Mechanical Reports (no fixes)**
>
> Run these mechanically with `python3 <skill-dir>/scripts/check_evidence.py <project-root>` (optionally followed by project-root-relative article paths to limit scope). Default scope is the whole wiki; the script is fast. Report findings; never auto-fix facts.
>
> **Source fidelity** — reported suspects are candidates, not verdicts: derived values and product names may appear. Judge each against the raw context and report only real mismatches.
>
> **Evidence errors** — articles the script cannot verify (missing Raw field, unresolvable Raw links, or Raw links escaping `raw/`). These always need a decision, not a fix from the script.
>
> **Unreferenced raw files** — files logged with a No material disposition are excluded; everything else is a genuine backlog reminder.

> These rely on your judgment. Report findings without auto-fixing:
>
> - Factual contradictions across articles
> - Outdated claims superseded by newer sources but still presented without a Status block
> - Missing conflict annotations where sources disagree
> - Obviously missing cross-references between related articles (suggest them; do not add silently)

## 日志格式

> ```
> ## [YYYY-MM-DD] ingest | <primary article title>
> - Disposition: <New; Update; Disputed>
> - Raw: <raw file path>
> - Updated: <cascade-updated article title>
> ```

## 收集时观察（不是原文引用）

整份 SKILL.md 没有定义单步读取的 token 预算或加载上限；检索步骤只有先读 `wiki/index.md`，再做全文同义搜索。协议也没有阶段检查点、产物旁检查结论文件或上下文分层这类机制。
