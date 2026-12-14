# GPT Astra 6.3: Vonng Field Report, Release Specs & Babel Rumor Check

- Sources:
  - https://blog.vonng.com/ai/astra-63-shock/index.md (Vonng / 老冯, 2026-12-13)
  - https://latent.space/p/ainews-template-substack-style-c0d3c3f9f64c1b07/ (Latent Space AINews, 2026-12-12)
  - https://webutility.io/tool-news/chatgpt-gpt-6-3-astra-rollout-plus-pro-business (2026-12-12, summarizing OpenAI's GPT-6.3 Astra announcement)
  - https://simonwillison.net/dashboard/blogmarks-that-use-markdown/ (citing https://openai.com/index/introducing-gpt-6-3-astra/)
  - https://www.reddit.com/r/OpenAI/comments/1yjug28/is_looped_tranformer_architecture_the_reason_63/ (2026-12-13)
  - https://www.reddit.com/r/singularity/comments/1wdo60w/openais_bel_model_used_to_solve_navierstokes_now/ (2026-09-12)
- Published: 2026-12-11 to 2026-12-13
- Collected: 2026-12-14

## Vonng (老冯) Single-Day Field Report (2026-12-13)

- **Pigsty v4.7 pre-release audit**: After a week of repeated audits with Claude Fable 5.2, Opus 5.5, and other models, running GPT-6.3 Astra surfaced additional deep issues and delayed the release for further fixes.
- **Silo & `mcli`**: Found roughly a dozen bugs in object storage project `Silo`; ran Codex with GPT-6.3 Astra Persist mode on `mcli` for 4 hours 20 minutes (`4 小时 20 分`), fixing and closing all 29 defects (caption: `29 个缺陷`; body text informally says `30 个 Bug`), then cross-reviewed with Claude Opus 5.5 and Gemini 4 Neon.
- **Mimus (`mimus.pgsty.com`)**: Built a multi-protocol fork on PostgreSQL 19.x supporting 8 wire protocols (PostgreSQL, MySQL, MSSQL, MongoDB, Redis, etcd, S3, Kafka) over a shared underlying store, packaged for testing as an optional Pigsty kernel.
- **Throughput & workflow**: Advanced over a dozen projects and shipped 7–8 releases in one day; estimated less than half a day's output equaled 3–4 days previously. Persist mode stretched human check-in intervals from ~30 minutes to ~1 hour (and multi-hour runs on heavy tasks).
- **Communication & subscription**: Notes ChatGPT finally communicates clearly enough for high-level architecture discussions (fixing prior verbose/unreadable output); considers Astra 6.3 ahead of Claude Fable 5.2 on backend and systems engineering; plans to expand subscriptions from 3×50X + 3×20X Business plans toward 6×50X.
- **Author's subjective theses**: Claims AGI arrived at Astra 6 and 6.3 crosses the ASI threshold; argues `$200`/month expert-level kernel intelligence collapses pure technical execution moats and leaves distribution, trust, influence, and technical taste; calls feature-heavy traditional SaaS "期货死人"; cites OpenAI's September 2026 internal report (by mid-August, 3.1 Agent workdays per human researcher-day, median >`$600`/day Agent compute per researcher, "automated research intern" achieved, next milestone "automated AI researcher" by March 2028, while >50% of successful 4–8 hour tasks still required at least one human intervention).

## Official Release Specs & Independent Evals (2026-12-11 / 2026-12-12)

- **Release date**: 2026-12-11 (OpenAI's 11th anniversary), rolling out to ChatGPT Plus, Pro, Business, Edu, Enterprise and Codex (excluded Free and Go plans).
- **Headline capabilities**:
  - Native audio and video input understanding (frame-level zoom/revisit, speaker labels, word-level timestamps).
  - **Persistent reasoning mode** (Codex, Responses API, Agents API — not regular ChatGPT chat): replaces effort levels for single tasks running up to 24 hours (`24 hours`).
  - **3x usage limits** for Plus, Pro, and Business plans compared to GPT-6.2 Astra.
  - **API pricing & speed**: `$8` input / `$40` output per million tokens (unchanged from GPT-6.2 Astra), served ~25% faster.
- **OpenAI self-reported benchmarks**:
  - `Terminal-Bench 4.1`: GPT-6.3 Astra `67.3%` (`$4.40`/task) vs Claude Fable 5.2 `65.8%` (`$49.98`/task) vs Gemini 4 Neon `61.2%` (`$5.82`/task).
  - `Vals Index`: GPT-6.3 Astra `71.7%` vs Claude Fable 5.2 `70.4%` vs Gemini 4 Neon `69.8%`.
  - OpenAI notes fewer harmless refusals, while admitting the model can sometimes go past warnings or act beyond what the user asked in lower-risk cases.
- **Independent evals (Latent Space / Artificial Analysis recap, 2026-12-12)**:
  - Cost: `$6.13`/task at max vs `$26.54` for Fable, using `~6x` fewer output tokens.
  - `Terminal-Bench-Science 0.1`: `83%` (leader); `AA-Briefcase` Elo `1755` (`+113`); `FrontierCode-AA 2.0`: `48%`; `Coding Agent Index` (Codex+Astra): `55` (`+2`).
  - Personality: Warmth `63rd` → `81st` percentile, Imagination `59th` → `83rd` percentile.
  - Regressions: `AA-Omniscience` hallucination rate rises 5 points to `64%` (vs `59%` for Fable); `AutomationBench-AA` slips 1 point to `76%` (vs Neon `79%`).
  - Persistent mode scores `63` (between xhigh and max) at `3x` the cost of max.

## "Babel" Pretraining Base Rumor Check

- Vonng writes "据传这次背后的底座完全切换成了新一代预训练底座 Babel" (explicitly framed as rumor).
- **Verification status**: No OpenAI official announcement or mainstream technical report confirms a "Babel" pretraining base for GPT-6.3 Astra.
- Public architectural discussions around Astra 6.3 center on reports that the Astra family uses a **looped transformer** architecture (Latent Space recap; Reddit `r/OpenAI`, 2026-12-13).
- Earlier unrelated/tangential "Babel" mention: on 2026-09-12, a `r/singularity` thread on OpenAI's internal Navier-Stokes model `Bel` included a commenter guessing "Bel from Babel?"; no primary evidence links "Babel" to GPT-6.3 Astra's pretraining base.
