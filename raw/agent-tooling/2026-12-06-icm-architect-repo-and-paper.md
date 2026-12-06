# ICM Architect：仓库、论文与脚本边界摘录

> Source: https://github.com/RinDig/icm-architect（快照提交 8bc2f5610d3843b3ffa31a142effe6b6337fef3c，2026-10-24）；https://arxiv.org/abs/2603.16021
> Collected: 2026-12-06
> Published: Unknown（仓库创建于 2026-07-18）
> 摘录性质说明：原文为英文，下列引用块为逐字摘录，保留原标点与大小写；中文小标题与行内注记为导览文字。GitHub 指标与 Issues/PR 内容为 2026-12-06 通过 GitHub REST API 实测，不是仓库源文件文字。

## README：定位与两种模式（原文）

> An agent skill that designs any process, idea, or problem into an **ICM workspace** (folder structure as agent architecture), or restructures an existing folder, repo, or vault into one.

> ICM (Interpretable Context Methodology) replaces orchestration code with structure: numbered folders carry sequencing, hierarchy carries context scoping, plain markdown files carry state. One agent, reading the right files at the right moment, does the work of a multi-agent framework, and a person can open any folder and see what state the system is in.

> Two modes:
>
> - **Build**: extracts the structure already present in how you describe your work (the stages, the checks, what's stable vs. per-run), picks a form, and scaffolds the smallest workspace that carries it.
> - **Restructure**: audits an existing folder, classifies every file (catalog / contract / factory / product / dead), finds what points at each one, proposes a migration map for approval, then migrates and validates.

> Every ICM is built from three primitives: a **sequence** (numbered steps, each one's output the next one's input), a **shelf** (a folder of same-shaped files), and a **catalog** (a small file that points down). The forms are recipes over them: **Pipeline**, **Record library**, **Knowledge bundle** (including one built from transcripts and research, with every quote checked against its source), **Context map**, and **System map**. They nest.

> Every step ends at a **check** (a person, a script, or a small model) so a wrong turn is caught before the next step amplifies it. Every result is validated with the **walk test**: an agent with no memory must orient, act, and report status from the files alone.

> The workspaces it builds are plain folders and markdown with `AGENTS.md` as the entry file, the name most agents read by default; tools that look for another name get a one-line pointer to it. Nothing in a workspace depends on one vendor.

> MIT licensed, like the protocol it serves.

论文链接原文：

> Paper: [Interpretable Context Methodology: Folder Structure as Agent Architecture](https://arxiv.org/abs/2603.16021) (Van Clief & McDermott)

## README：宿主与安装（原文表）

> Keep the folder named `icm-architect`: a skill's name must match its folder.

| Agent | Put the `icm-architect/` folder in |
|---|---|
| Codex | `~/.agents/skills/` (all projects) or `.agents/skills/` in a repo |
| Gemini CLI | `~/.gemini/skills/` or `~/.agents/skills/`, or install it with `gemini skills install` and this repo's Git URL |
| Hermes Agent | `~/.hermes/skills/`, or list `~/.agents/skills` under `skills.external_dirs` in its config |
| Claude Code | `~/.claude/skills/` or `.claude/skills/` in a project |
| Claude apps | zip the folder (the folder itself is the zip root) and upload it under Customize → Skills |
| Cursor, GitHub Copilot and other Agent Skills clients | that client's skills folder |
| Any other agent or model | give it the folder and say "use this skill", or paste `SKILL.md` and then each file it points you to |

> One copy in `~/.agents/skills/` serves Codex and Gemini CLI, and Hermes can be pointed at it.

> Then ask your agent to "ICM this", "structure this for agents", or "build me a workspace for X".

脚本说明原文：

> `scripts/`: optional standard-library Python 3 that a workspace copies into `_tools/`. They check that links and input paths resolve, draw a workspace (or several) as one interactive graph, generate indexes, and check quotes against their sources. An agent without a shell can skip them.

## SKILL.md：frontmatter（原文）

```yaml
---
name: icm-architect
description: Design a process, idea or body of knowledge into an ICM (Interpretable Context Methodology) workspace, where folder structure is the agent architecture, or restructure an existing folder, repo or vault into one. Use for "make this an ICM", "ICM this", "build me a workspace", "structure this for agents", "map this repo", "audit this folder", "what would a change hit", a second brain, team brain or context map, or turning transcripts and research into material for lectures, scripts or docs.
license: MIT
---
```

SKILL.md 共 122 行。

## SKILL.md：十条不变量（原文）

> 1. **One folder, one job** (Unix, Parnas). Each folder does a single step or holds a single kind of thing, and states its own purpose in a file inside itself. The structure is the documentation.
> 2. **A small, stable entry file.** `AGENTS.md` at the root answers "where am I, where does everything live, where do I go for task X" and nothing else. Under ~60 lines; it routes and never holds content. A tool that looks for another file name gets a one-line pointer to it, never a second copy (see [references/core.md](references/core.md), Naming).
> 3. **Numbering encodes order.** `01_`, `02_`, ... where sequence matters.
> 4. **Every working folder has a contract.** A `CONTEXT.md`: what it reads (inputs), what it does (process), what it writes (outputs), how it is checked. See [assets/templates/stage-CONTEXT.md](assets/templates/stage-CONTEXT.md).
> 5. **Factory vs. product** (continuous delivery). Reference material (rules, voice, schemas, templates: stable across runs) lives apart from working artifacts (outputs, drafts: new every run), because they ask different things of the model: references constrain, inputs are worked on. Configure the factory once; the product is what each run emits.
> 6. **Every step ends at a check** (Horvitz, Shneiderman). Each output is a plain file a person can open, edit and save. Nothing moves on until it passes the check its stage names under `## Check`: a person, a script, or a small model. A check that isn't a person writes `check.md` beside the output, first line `pass` or `fail: <why>`; a fail stops the run there. The stop is the point: a wrong turn caught here is not amplified downstream.
> 7. **Load only what the step needs.** A step reads its contract, its references and its inputs, never the whole workspace: under about 8,000 tokens. Prevent, don't compress.
> 8. **Plain text, linkable, queryable** (Kernighan, Pike). Markdown + YAML frontmatter. Links make it a graph; frontmatter labels make it queryable. One home per fact; a link beats a copy. Links and input paths are relative and must resolve; wikilinks only in a declared Obsidian vault. The first heading names the file and its job, so `grep -rm1 '^# ' .` lists any tree.
> 9. **Status lives on disk:** what exists, or one status line in the file it describes. Generated indexes (`_index.md`, file maps) are rebuilt by script, never hand-edited.
> 10. **Instantiate by copying.** A new unit of work is a copy of a template, not a blank page. Templates live in `_templates/`, scripts in `_tools/`.

## SKILL.md：三种 primitives（原文）

> - **Sequence**: numbered folders; each step's `output/` is the next step's input.
> - **Shelf**: a folder of same-shaped files, each copied from one template.
> - **Catalog**: a small file that points down and stores no content: `AGENTS.md`, a `CONTEXT.md`, a generated index or graph.

## SKILL.md：Build 模式（原文）

> **1. Extract the structure from dialogue.** The structure is already in how the person describes the work: surface theirs, don't impose one. Ask, a few at a time:
>
> - What is the repeating unit of work? (an episode, a client, a report, a person, a team?)
> - Walk me through one run, start to finish. Where do you stop and check something before continuing?
> - What stays the same every run (voice, rules, brand, schema) vs. what is new every run?
> - What does "done" look like: what artifact leaves the workspace?
> - Who else touches this, and what do they need to find without asking you?
>
> Their pauses become stage boundaries. Their "I always check X before Y" become checks. Their "it always has to sound like / follow Z" becomes factory reference material.

> **2. Pick the form.** Read [references/forms.md](references/forms.md) and choose:
>
> | Form | Built from | Reach for it when |
> |---|---|---|
> | **Pipeline** | a sequence | the same steps run again, a deliverable each run |
> | **Record library** | a shelf of records with a status line each | the unit is a record that accumulates (person, client, session) |
> | **Knowledge bundle** | shelves of linked notes, often filled by a sequence from sources | the product is the knowledge: how someone thinks, or the ideas an artifact will be built from |
> | **Context map** | shelves of teams, processes and data, linked by `consumes:` / `produces:` | the subject is an organization |
> | **System map** | shelves of nouns and verbs plus an impact index, filled by a gated sequence | a tree later agents will edit |

> **3. Scaffold the smallest structure that carries the work.** Copy starters from [assets/templates/](assets/templates/) and the scripts you need from [scripts/](scripts/) into `_tools/`. Do not create folders for stages that don't exist yet, empty "misc" buckets, or speculative depth. Three real stages beat seven imagined ones. If the whole job fits in one saved prompt, say so and don't build a workspace at all.

> **4. Write the contracts.** Root `AGENTS.md` (identity + routing table, from `assets/templates/entry.md`), plus the one-line pointer for each agent the owner uses that reads another name, always including the one you are running in ([references/core.md](references/core.md), Naming); root `CONTEXT.md` (the pipeline or schema), one `CONTEXT.md` per working folder, `setup/questionnaire.md` if the factory needs configuring per user. Inputs are exact backticked paths, split into working (this run) and reference (every run).

> **5. Validate with the walk test** (below).

## SKILL.md：Restructure 模式（原文）

> **1. Inventory before touching.** List the tree. For each area note what it is, when it was last touched, and what refers to it. Never delete or move in this pass.

> **2. Find the hidden form.** Ask the owner (or infer and confirm): what is the repeating unit here? Where does work enter and leave? The mess usually contains a real pipeline, library, or map that grew without a skeleton: extract it, don't replace it.

> **3. Classify every file** into one of five roles:
>
> - **Catalog**: identity and routing (becomes or feeds `AGENTS.md` and index files; an existing `CLAUDE.md`, `GEMINI.md` or similar becomes a one-line pointer once its content has a home in `AGENTS.md` or a shelf, at step 6)
> - **Contract**: how a step works (becomes a `CONTEXT.md`)
> - **Factory**: stable reference (goes to `_shared/`)
> - **Product**: run-specific artifacts (goes to a stage's `output/` or a record folder)
> - **Dead**: stale, duplicated, or superseded (propose `_archive/`, never delete), and only once step 4 finds nothing that depends on it

> **4. Find what points at each file before proposing a move.** Apparent disuse is not proof. Check links inside the workspace, sibling `../` paths, symlinks, and consumers outside it: other repos, configs, scheduled jobs, agent configs that hardcode a path. Nothing in the tree names the outside consumers, so ask the owner. A file with a live referrer is held, or moved only if every referrer is updated in the same change.

> **5. Propose before moving.** Present the target tree and a migration map (old path, new path, role, referrers found). Get approval against step 4's findings. This is a check in a method built on checks: honor it.

> **6. Migrate: copy, verify, then remove.** Confirm the workspace is tracked or backed up first. Before any copy or rename, check whether the destination already exists case-folded: on Windows and macOS, renaming a file to `CONTEXT.md` silently overwrites an existing `context.md`, and a file inventory will not show the collision; surface every hit at the approval gate. Copy to the new home, verify parity (file count and content hash; for zipped office formats, compare the unzipped content), then remove the original, leaving a link where anything referred to it. Write the entry file and contracts, and dedupe toward one home per fact. If the structure will be reused, keep the blank template apart from this filled-in deployment.

> **7. Validate with the walk test.**

## SKILL.md：walk test（原文）

> Walk it cold, as an agent with no memory:
>
> - Open the root. Can you answer *where am I* and *where do I go for the current task* within the entry file plus at most two more reads?
> - Pick any working folder. Does its contract name exact input paths, the job, the output, and the check?
> - Can you state status purely from what exists on disk, including any `check.md` verdicts?
> - Is any routing file carrying content? Move it to a shelf; leave a pointer.
> - Is any fact stored in two places? Pick one home; link from the other.
> - Does `python -I _tools/links.py` pass (or, with no Python, does every link you follow resolve)? After a restructure, it shows every link and contract input inside the tree still resolves; consumers outside it are the owner's list from step 4.
> - Does one contract plus its inputs stay under about 8,000 tokens?
> - Is every broken invariant explained where it breaks?
>
> Then run the form's own checks, in its reference. If a step fails, fix the structure, not by explaining more but by moving or splitting files until the walk works.

## SKILL.md：使用边界（原文）

> - **Don't over-structure.** The ladder runs: chat, then a saved prompt or skill, then folders and one agent. Only climb when the rung below is genuinely automated and repeating. A workspace for a thing done twice is scaffolding, not architecture.
> - **Let it harden.** A step that is code names its command, run from the workspace root, e.g. `` 3. Run `python _tools/count_rows.py stages/03_tally/output/rows.csv` ``: the command is the step. A stage may keep `examples/`, one real input and one good output from a run you liked, listed under Inputs. In a working ICM, fold a stage nobody edits, script a check that never fails, and split a contract that keeps growing.
> - **Know where ICM loses.** Real-time multi-agent collaboration, high-concurrency multi-user serving, and automated mid-pipeline branching genuinely need framework code. ICM is for sequential, checked, repeatable work: most knowledge work, but not all of it.

## references/forms.md：五种 form 的骨架（原文）

Pipeline：

```text
workspace/
├─ AGENTS.md               identity + routing table
├─ CONTEXT.md              the pipeline in one screen
├─ stages/
│  ├─ 01_research/   {CONTEXT.md, references/, output/}
│  ├─ 02_script/     {CONTEXT.md, references/, output/}
│  └─ 03_production/ {CONTEXT.md, references/, output/}
├─ _shared/                factory: voice.md, design-system.md
├─ _tools/                 scripts the stages call
└─ setup/questionnaire.md  configures the factory once
```

> **Defining moves:**
> - Handoff = one stage's `output/` is the next stage's input. A person (or the stage's named check) reads the file in between; the next stage reads whatever is there.
> - Each contract carries a "load this / do NOT load that" inputs list.
> - `status` is answered by scanning `stages/*/output/` for files and any `check.md` verdicts.
> - Stage boundaries sit where the person naturally pauses to check. Surfacing the judgment call (an outline, a structural plan) as an editable file *before* the expensive downstream work is the whole trick: correction is cheapest at the earliest check.

Record library 骨架：

```text
workspace/
├─ AGENTS.md               identity + routing
├─ CONTEXT.md              the record shape and its lifecycle
├─ _shared/                factory: the method, rules, shared knowledge
├─ _templates/
│  └─ record-template/     the stamp: every record starts as a copy of this
├─ _tools/index.py
└─ records/
   ├─ _index.md            generated: one line per record, with its status
   ├─ acme-corp/           each record the same internal shape
   └─ jane-doe/
```

Knowledge bundle 骨架：

```text
workspace/
├─ AGENTS.md
├─ corpus/                 raw sources; a source with no note in the bundle is unprocessed
├─ extraction/             the factory: an ICM Pipeline whose output is the bundle
└─ bundle/                 the product:
   ├─ index.md             what's in here, layer by layer
   ├─ voice/  (layer A)    always-load essentials
   ├─ dispositions/ (B)    load-by-task
   └─ episodes/ (C)        evidence, loaded last, access-tiered
```

Context map 骨架：

```text
workspace/
├─ AGENTS.md               entry
├─ CONTEXT.md              how to walk the map
├─ _meta/                  the rules: schema.md, maturity-levels.md, ritual docs
├─ teams/
│  └─ marketing/
│     ├─ Marketing.md      node card: In / Movement / Out / Edges
│     ├─ governance.md
│     ├─ jobs/             outcome nodes
│     ├─ processes/        workflow nodes (the workhorses)
│     └─ data/             data-<thing>.md asset nodes
├─ patterns/               cross-team patterns, written bottom-up only
└─ dashboards/             00-tracker.md … live queries over frontmatter (Obsidian Dataview, if the map is a vault)
```

Context map 的评分规则原文：

> Process nodes (`context-map-node.md`) carry the scoring frontmatter: owner, ai-level (L0 manual → L3 integrated), frequency, value 1–5, pain 1–5, `consumes:`/`produces:` as paths to data assets. The links draw the org graph on their own (`_tools/links.py --graph`, then `viz.py`); high value + high pain = pilot candidate.

> Patterns require three independent occurrences: one team complaining is a gripe, three teams landing on the same workflow and the same pain is structure.

## references/bundle-from-sources.md：分片流程（原文）

> **Build pipeline (checked slices)**
>
> Stop after each slice. A person reads the output before the next slice starts. This pipeline replaces Build mode steps 1 and 3 to 5.
>
> **0 — Frame.**
> **1 — Set up and bring the sources in.**
> **2 — Read all of it.**
> **3 — Concepts.**
> **4 — Claims.**
> **5 — Plans.**
> **6 — Walk it.**

> **Defining moves**
>
> - **Quotes are word for word, cited, and checked by script.** A quote `quotes.py` cannot find is a typo or an invention; either way it does not ship.
> - **The speaker's words and yours never share a line.** Verbatim sits under "In their words". Your reading sits under "Note" and is a proposal.
> - **One idea, one note.** Plans and other notes link; they do not copy.
> - **Gaps are named, not filled.** Open lists name what only someone can supply: a story the speaker has not told, a number they have not given. Do not write it for them. Where the sources disagree with each other, say so in the concept's "Where it stops" and ask; do not reconcile them.
> - **People are described by role, never named** (the privacy rule in `_meta/schema.md`). Names live only in the raw copies, and later agents read the notes, never the raw copies, so a name cannot travel.
> - **Facts are checked before the plan, not after the artifact.**

## references/system-map.md：System map 的产物（原文）

> A **record library of nouns** plus a short shelf of **verbs**, plus a **change-impact index**. The subject tree stays the source of truth. The map cites it. The map never becomes a second spec.

```text
map/
├─ AGENTS.md              L0 catalog
├─ CONTEXT.md             how to walk; the universes; name collisions
├─ _meta/schema.md        closed node types
├─ _templates/            object.md, process.md
├─ _tools/                index.py, links.py
├─ objects/
│  ├─ CONTEXT.md
│  └─ <cluster>/          cards, plus a generated _index.md (one line per card, with its status)
├─ processes/             only after nouns exist; only real movements
└─ effects/CONTEXT.md     which cards to open before a change
```

## core.md：五层上下文（原文）

| Layer | Typical file | Question it answers | Role | Size |
|---|---|---|---|---|
| L0 | `AGENTS.md` | Where am I? | routing | 300–800 tokens |
| L1 | root `CONTEXT.md` | Where do I go? | routing | 200–500 tokens |
| L2 | stage `CONTEXT.md` | What do I do? | **the control point** | 200–500 tokens |
| L3 | `references/`, `_shared/` | What rules apply? | factory (stable) | 500–2k tokens |
| L4 | `output/`, run artifacts | What am I working with? | product (per-run) | varies |

## core.md：入口适配（原文）

> - The entry file is `AGENTS.md`. A tool that reads another name gets a one-line pointer, never a second copy (syntax as of October 2026): `CLAUDE.md` holds `@AGENTS.md` for Claude Code; `GEMINI.md` holds `@./AGENTS.md` for Gemini CLI; anything else gets a file that says "Read AGENTS.md first."

## core.md：保持步骤上下文小（原文）

> A step's full context (entry file, contract, references, inputs) should stay under about 8,000 tokens. That keeps every load auditable. A monolithic everything-prompt for the same pipeline typically runs 30k–50k tokens, most of it irrelevant to the current step; ICM never loads those tokens rather than compressing them later. If a step's context balloons, split the stage, tighten the Inputs list, or push detail down into an L3 file the contract points at but doesn't inline.

## scripts/links.py：检查范围（原文）

> Checks every .md file outside dot-folders, node_modules/, _archive/, _templates/, raw/ and any
> folder named with --skip:
>   - markdown links [text](path), .md paths in consumes: / produces: frontmatter, and import
>     lines such as @AGENTS.md (the one-line pointers CLAUDE.md and GEMINI.md hold).
>     Web links, #anchors, {placeholders} and [[wikilinks]] are not checked.
>   - backticked paths in list items under an Inputs heading, relative to the file or to ROOT.
>     A reference (every-run) input must exist; any other input passes if its folder exists,
>     since this run's output may not be made yet.

> SKIP = {"node_modules", "_archive", "_templates", "raw"}

## scripts/quotes.py：归一化与空片段（原文）

```python
def norm(s):
    s = s.lower().replace("’", "'").replace("'", "")
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9]+", " ", s)).strip()
```

```python
pieces = [norm(p) for p in re.split(r"\.\.\.|…", text) if norm(p)]
if len(pieces) > 1 and any(len(p.split()) < 2 for p in pieces):
    return "a piece of a cut quote is too short to verify", None, []
```

非拉丁引语经 `norm()` 会归约为空字符串；空片段被列表推导过滤。PR #20 的报告指出，这会让伪造的非拉丁引语通过检查。

## scripts/index.py 与 scripts/viz.py：生成物边界（原文）

> Writes viz.html beside the first graph file unless -o names another path. Standard library only.
> The page loads cytoscape and marked from jsDelivr, so viewing it needs the internet.
> - Colors follow the frontmatter type, most common type first. The first node shown is the most-linked one.
> - Draw several graph files together and the links between them become edges.

`index.py` 为每个目录重写 `_index.md`，每行一条笔记，读取 `title`、`description`、`status`：

```python
line = f"- [{field(front, 'title') or (heading.group(1).strip() if heading else f.stem)}]({name})"
if field(front, "description"):
    line += f" - {field(front, 'description')}"
if field(front, "status"):
    line += f" ({field(front, 'status')})"
```

`viz.py` 把每个节点的正文一起打包进 HTML，并通过 `marked.parse()` 后写入 `innerHTML`：

```python
bodies = {nid: rewrite(path) for path, nid in ids.items()}
```

```python
const html = marked.parse(body, { breaks: false, gfm: true });
bodyEl.innerHTML = html;
```

页面从 CDN 加载 Cytoscape 与 Marked：

```html
<script src="https://cdn.jsdelivr.net/npm/cytoscape@3.28.1/dist/cytoscape.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/marked@12.0.0/marked.min.js"></script>
```

`links.py` 的图输出节点字段为 `node`、`type`、`title`、`description`、`tags`，没有 `access_tier`；`viz.py` 也没有按该字段过滤正文。

## GitHub 实测指标（2026-12-06）

REST API `https://api.github.com/repos/RinDig/icm-architect`：

| 字段 | 实测值 |
|---|---|
| stargazers_count | 6,649 |
| forks_count | 570 |
| subscribers_count | 108 |
| created_at | 2026-07-18T14:11:04Z |
| pushed_at | 2026-10-24T02:19:43Z |
| updated_at | 2026-12-06T12:32:47Z |
| license | MIT |
| open_issues_count | 16（9 个 issue + 7 个 PR） |

提交与 PR：

- 默认分支可达提交数：13
- 已合并 PR：3
- 关闭未合并 PR：10
- open issue：9
- open PR：7
- GitHub Releases：0
- 仓库根目录条目：LICENSE、README.md、SKILL.md、assets/、references/、scripts/；没有测试目录与 CI 配置
- references 目录：4 个 Markdown 文件
- assets/templates 目录：14 个模板
- scripts 目录：4 个 Python 文件
- SKILL.md：122 行

## Issues / PR 原文摘录（2026-12-06 快照）

Issue #6（open，2026-08-01）：

> Field report: ran the skill's restructure on a 15-repo working workspace, found a blind spot in the audit

> The restructure audit ran across every area and caught 26 real problems in one pass: dead pointers, map drift, duplicated catalogs, folders with no contract. All fixed and shipped.

Issue #16（open，2026-10-24）：

> Restructure: make the backup check a stop at step 1, not a clause in step 6 (field report)

> At no point did it confirm the tree was tracked or backed up, and nobody asked.

Issue #23（open，2026-11-13）：

> `index.py` writes one `_index.md` per folder, one line per note. In a knowledge bundle that keeps growing, that file outgrows invariant 7 ("a step reads its contract, its references and its inputs … under about 8,000 tokens"): a step that routes through the catalog has to load the whole thing.

> | folder | notes | catalog size |
> |---|---|---|
> | concepts | 354 | ≈ 28,000 tokens |
> | sources | 164 | ≈ 14,000 tokens |
> | entities | 169 | ≈ 11,000 tokens |

Issue #29（open，2026-12-06）：

> `links.py silently exits 0 with "0 files" on a missing/non-directory ROOT or malformed flags`

> `scripts/links.py` is used as a gate (the Walk test in `SKILL.md` requires `python -I _tools/links.py` to exit 0), but its manual argv parsing in `main()` accepts malformed invocations and reports success without checking anything.

PR #20（open，2026-10-29）：

> fix: scripts pass invented non-Latin quotes, miss links, crash on Python 3.9

> **`quotes.py` passed invented quotes in non-Latin scripts.** `norm()` replaced everything outside `[a-z0-9]` with spaces, so a made-up Hebrew or Chinese quote normalized to an empty string, matched anywhere, and the run printed `ok: every quote matches its source`. `norm()` now keeps letters in any script (`[\\W_]+`), casefolds, and drops accents and vowel marks (niqqud, harakat).

PR #22（open，2026-11-13）：

> links.py: leave out files git ignores

## arXiv 元数据与摘要（原文）

- 记录标题：**Interpretable Context Methodology: Folder Structure as Agentic Architecture**
- README 与 v2 正文标题：**Interpretable Context Methodology: Folder Structure as Agent Architecture**
- 作者：Jake Van Clief、David McDermott
- 首次提交：2026-03-17
- 分类：cs.AI、cs.HC
- arXiv：2603.16021

摘要原文（节选）：

> Current approaches to AI agent orchestration typically involve building multi-agent frameworks that manage context passing, memory, error handling, and step coordination through code. These frameworks work well for complex, concurrent systems. But for sequential workflows where a human reviews output at each step, they introduce engineering overhead that the problem does not require. This paper presents Model Workspace Protocol (MWP), a method that replaces framework-level orchestration with filesystem structure. Numbered folders represent stages. Plain markdown files carry the prompts and context that tell a single AI agent what role to play at each step. Local scripts handle the mechanical work that does not need AI at all. The result is a system where one agent, reading the right files at the right moment, does the work that would otherwise require a multi-agent framework. This approach applies ideas from Unix pipeline design, modular decomposition, multi-pass compilation, and literate programming to the specific problem of structuring context for AI agents. The protocol is open source under the MIT license.
