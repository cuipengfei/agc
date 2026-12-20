# 读书类 agent skill 生态核查记录（skills.sh 检索与 GitHub 源码）

> Source: `npx skills find` 10 组关键词（book、read book、reading、epub、close reading、book study、pdf reading、socratic、active reading、study）、`gh api repos/<owner>/<repo>`、各仓库 `SKILL.md` 原文
> Collected: 2026-12-20
> Published: Unknown

本文件记录 2026-12-20 的检索快照。安装量与 stars 随时间变化，只作采集当日参考。

## 1. 检索到的相关条目与安装量（`npx skills find` 输出，原文格式）

`book` 查询：
- `lijigang/ljg-skills@ljg-book 4.2K installs`（https://skills.sh/lijigang/ljg-skills/ljg-book）
- `sanyuan0704/sanyuan-skills@book-study 4K installs`（https://skills.sh/sanyuan0704/sanyuan-skills/book-study）
- `coreyhaines31/makerskills@read-book 577 installs`（https://skills.sh/coreyhaines31/makerskills/read-book）
- `ciembor/agent-rules-books@a-philosophy-of-software-design 889 installs`；同仓 `clean-code 944`、`refactoring 930`、`designing-data-intensive-applications 830`、`the-pragmatic-programmer 835` 等 installs

`read book` 查询：
- `trevors/dot-claude@book-reader 44 installs`、`trevors/dot-claude@reading-books 30 installs`
- `garrytan/gbrain@strategic-reading 254 installs`
- `fanpuyen/deep-reading-coach@deep-reading-coach 24 installs`
- `jarodise/how-to-read-a-book@how-to-read-a-book 3 installs`

`socratic` 查询：
- `janestreet/agent_skills@socratic-tutor 4.2K installs`（https://skills.sh/janestreet/agent_skills/socratic-tutor）

## 2. GitHub 仓库指标（`gh api repos/<owner>/<repo>`，stargazers_count 与 pushed_at）

| 仓库 | stars | pushed_at |
|---|---|---|
| sanyuan0704/sanyuan-skills | 4012 | 2026-05-11T07:21:45Z |
| lijigang/ljg-skills | 7922 | 2026-11-02T09:23:57Z |
| janestreet/agent_skills | 20745 | 2026-11-30T15:10:47Z |
| coreyhaines31/makerskills | 996 | 2026-12-18T06:31:11Z |
| garrytan/gbrain | 34549 | 2026-12-20T13:30:58Z |
| insaneyilin/deep-reading-skill | 0 | 2026-12-17T05:52:13Z |
| qeesung/how-to-read-book-plugin | 0 | 2026-08-07T09:51:14Z |
| abutlabs/marginalia | 0 | 2026-02-06T23:33:46Z |
| jarodise/how-to-read-a-book | 1 | 2026-04-11T03:56:42Z |
| FanPUYen/deep-reading-coach | 115 | 2026-06-04T23:10:52Z |
| ciembor/agent-rules-books | 3531 | 2026-09-10T11:21:47Z |
| silentdog918/book-reader-skill | 45 | 2026-04-15T23:23:13Z |
| yutaoshao/agent-skills | 1 | 2026-11-25T13:28:48Z |
| trevors/dot-claude | HTTP 404（`gh: Not Found`） | 无 |

`janestreet/agent_skills` 的默认分支是 `master`（`gh api repos/janestreet/agent_skills --jq '{default_branch}'` 返回 `{"default_branch":"master"}`）。因此 SKILL.md 的正确地址是 https://github.com/janestreet/agent_skills/blob/master/socratic-tutor/SKILL.md，`blob/main/...` 返回 404。

## 3. `sanyuan0704/sanyuan-skills` 的 `book-study`（仓库 https://github.com/sanyuan0704/sanyuan-skills ，路径 `skills/book-study/`）

frontmatter description（原文）：

> Reading coach: guides users through books systematically with knowledge compilation, mastery testing, spaced repetition, and knowledge querying. Use when user says 'read this book with me', 'book study', 'start studying X', 'reading plan', 'ingest this chapter', 'review what I read', 'quiz me on the book', 'what did the book say about X', or invokes /book-study. Supports sub-commands: ingest, query, review, compare, status.

核心规则（原文）：

> IRON LAW: Understanding is proven by explanation + example + application. Never mark a concept as mastered just because the user says "got it."

存储结构（原文）：`Wiki defaults to book-wiki/ under the current project root.`，其下有 `index.md`、`log.md`、`<book-slug>/`（含 `meta.md`、`study-plan.md`、`mastery-map.md`、`chapters/`、`concepts/`、`cases/`、`models/`、`quotes/`、`questions/`）与 `cross-book/`。

流程（原文标题）：Phase 0 Open a Book；Phase 1 Pre-Reading Guide；Phase 2 Read + Compile (Ingest)；Phase 3 Mastery Test；Phase 3b Practice Phase (REQUIRED before marking mastered)；Phase 4 Spaced Repetition；Phase 5 Book Complete。

Phase 3 的评分（原文）：Mastery threshold: >= 3/4 per question AND >= 80% overall；4 项为 Accurate、Explained、Applied、Discriminated；`Self-assessment before reveal: Ask user to rate their confidence (Solid / Mostly there / Shaky / Lost), then compare with rubric score. Flag fluency illusion if self-assessment is high but rubric is low.`

Phase 4 间隔（原文）：1st: 1 day；2nd: 3 days；3rd: 7 days；4th: 14 days；5th: 30 days；After: every 60 days。

Ingest 的输入（原文）：Input Modes: 1. Pasted text 2. File path: PDF, txt, md 3. Verbal summary 4. Mixed（没有 EPUB 或 PDF 的切章脚本）。

`references/pedagogy.md`（原文要点）：

> Interleaving means mixing questions about old concepts into the current learning flow. Research (Rohrer & Taylor 2007) shows interleaved practice improves long-term retention by ~43% compared to blocked practice.

> The most effective way to dislodge a misconception is NOT to say "that's wrong." Construct a scenario where the wrong model makes a testable prediction, then let reality contradict it.

反例法 7 步（原文）：1. Identify the wrong model from the learner's answer 2. Construct a scenario where the wrong model predicts outcome A 3. Ask the learner to predict the outcome (they'll predict A) 4. Reveal that the actual outcome is B 5. Ask the learner to explain the discrepancy 6. Wait — let them wrestle with the contradiction. Do NOT explain immediately. 7. Guide toward the correct model only after they've engaged with the contradiction。

> Fluency illusion (Bjork 1994): The feeling of understanding from familiarity rather than comprehension.

## 4. `janestreet/agent_skills` 的 `socratic-tutor`（https://github.com/janestreet/agent_skills/blob/master/socratic-tutor/SKILL.md）

description（原文）：

> Structured Socratic tutoring when the user explicitly asks to be taught, quizzed, or drilled to mastery on a topic: diagnostic placement, a skill map with levels 0-5, spaced review, and a final assessment. Trigger phrases: 'teach me', 'tutor me', 'quiz me', 'drill me', 'help me master'. Not for one-off 'explain X' or 'what is X' questions.

关键规则（原文）：

> Run a short diagnostic: 3-5 probing questions spanning easy to hard, to place the user's starting level per subskill. Do not teach anything until the diagnostic is done.

等级（原文）：`0 unaware . 1 heard of it . 2 can follow along . 3 can do with help 4 can do independently . 5 can teach it / handle edge cases`

教学循环（原文）：

> Ask ONE question at a time. End the message immediately after the question and wait for the answer; do not add hints, example answers, or teaching content after it.

> When the user is wrong, do not give the answer. Ask a narrower question that exposes the contradiction in their reasoning. Only explain directly after 2-3 failed attempts, and then immediately re-test the same idea from a different angle.

> When the user is right, occasionally play devil's advocate ("are you sure? what about X?") — they should be able to defend correct answers under pressure.

评分（原文）：

> Levels are earned, not given. Raise a level only on demonstrated performance across 2+ independent checks, at least one of them unprompted recall (not immediately after the user was told the answer).

> A vague or partially-correct answer is not correct. Probe until you know whether the user actually understands. Do not attribute to the user any insight they did not actually express.

> Interleave spaced review: periodically re-test earlier subskills without warning. If the user fails a review, lower the level and revisit.

终点（原文）：The course ends only when every subskill is at the target level (default 4/5; 5/5 if the user asked for full mastery). 随时命令：show progress、harder / easier、just tell me、save state、resume from:。

本机安装（2026-12-20）：`npx -y skills add janestreet/agent_skills@socratic-tutor -g -y` 输出 `Installed 1 skill`，目录 `~/.agents/skills/socratic-tutor`，Claude Code 为 symlink；Security Risk Assessments 行显示 `Gen Safe`、`Socket 0 alerts`、`Snyk Low Risk`。`agents/skill-lock.json` 新增条目：`"commit": "45a7e47ad18b692e0df94df5619bc38b482f3d51"`、`"installedAt": "2026-12-20T13:52:22.455Z"`、`"skillPath": "socratic-tutor/SKILL.md"`、`"source": "janestreet/agent_skills"`。

## 5. `lijigang/ljg-skills` 的 `ljg-book`

description（原文）：

> Explain a whole book to readers without specialist knowledge: what it follows, how its main threads connect, where it ends, and how its evidence or events change understanding. ... USE WHEN given a book title, PDF, EPUB, excerpt, or asked 拆书, 分析这本书, 这本书在讲什么, 压缩一本书, or book. Defaults to a saved Org note. NOT FOR chapter summaries, papers, formal reviews, or single-concept deep dives.

开篇（原文）：`写给没读过原书的人：让他们知道书里具体发生或论证了什么，看清各部分为什么写在一起，并经历原来的理解怎样被事实、事件和后果逐渐改变。` 默认保存路径 `~/Context/`，文件名 `{YYYYMMDDTHHMMSS}--拆书-{书名}__book.org`；附带验证器 `scripts/validate_note.ts`。

## 6. `coreyhaines31/makerskills` 的 `read-book`

description（原文片段）：

> Reads in chunks (by chapter when a TOC exists, by 50-page blocks otherwise), extracts per-chapter TL;DR + key concepts + quotes + action items + frameworks, and offers to capture to second-brain raw/ as a highlights- file. Four modes — notes (default, chapter-by-chapter), summary (whole-book TL;DR + 3–5 takeaways), quotes (pull-quote highlights only), study (notes + Q&A spaced-rep prep).

依赖说明（原文）：`EPUB / MOBI: file path (needs pandoc or ebook-convert to extract — see references/sources.md)`；错误处理表：`EPUB/MOBI without pandoc / ebook-convert | Tell the user: brew install pandoc or brew install calibre`。质量段：`Don't summarize beyond recognition. A 30-page chapter should produce 8–15 lines of notes, not 3.`

## 7. `garrytan/gbrain` 的 `strategic-reading`（路径 `plugin-variants/gbrain-daily/skills/strategic-reading/SKILL.md`）

> Read a book, article, transcript, or case study through the lens of a specific strategic problem you're facing. Produces an applied playbook that maps the source onto the problem and gives short/medium/long-term recommendations. NOT for general book summaries.

流程（原文）：Phase 2 Triage chapters：`Read first 2000 chars of each chapter. Classify relevance to the problem (HIGH / MEDIUM / LOW). HIGH chapters get full reads. MEDIUM partial. LOW skipped.` Phase 3 `Deep read HIGH chapters`。输出写入 `projects/<slug>/playbook.md` 或 `concepts/<slug>.md`（gbrain 专属存储）。

## 8. 其他条目的定位（description 原文片段）

- `FanPUYen/deep-reading-coach`：`Use this skill whenever the user wants to read, understand, summarize, analyze, evaluate, compare, or build notes from a book, PDF, article, chapter, or multiple sources.`；附带脚本 `pdf_intake.py`、`windows_ocr_pdf.py`、`prepare_vision_ocr.py`、`ocr_pages.py`、`check_report.py`；输出 Quick Preview、Deep Breakdown、Topic Study、Reading Plan 四种形态，Deep Breakdown 默认走 Adler 的 15 条分析阅读规则。
- `insaneyilin/deep-reading-skill`（`skills/deep-read/SKILL.md`）：`默认按原书章序阅读。网页上先读生成的章节精读稿，随后在聊天里讨论批注，讨论后按要求整理这一章。`，要求先读 AI 生成的 `章节精读稿`，工作区需含 `START.md` 与 `book.json`，并调用外部 `check_map.py`。
- `silentdog918/book-reader-skill`（`SKILL.md`）：`个人读书搭子 · 基于 Adler《如何阅读一本书》四层次阅读法`，默认产出 `一页纸摘要 + 结构化精读笔记 + 思维导图骨架 + 行动清单`；正文写明 `你和用户是 reading partners，不是"替他读书"的机器人`；无切书脚本，仅 `references/` 与 `templates/`。
- `ciembor/agent-rules-books`：`AGENTS.md rules / skills for AI coding agents: Codex, Cursor & Claude Code. Inspired by Clean Code, Refactoring, DDD, Clean Architecture and DDIA programming books.`（面向 coding agent 的规则，不是人读书流程）。
- 本机已装 `book-to-skill`（`/home/cpf/.agents/skills/book-to-skill/SKILL.md`）：`Converts books and documents into structured agent skills from local files (PDF, EPUB, DOCX, HTML, Markdown, TXT, RTF, MOBI/AZW) ... extracting frameworks, mental models, principles, techniques, and anti-patterns.` 开篇规则：`Extract structure, not summaries.`
