# answer-me-with-html、archify 3.3 与 visual-explainer 0.16.0：本次读取摘录

> Source: https://github.com/QingYunA/answer-me-with-html (README.md, docs/compare.md); 本机 archify v3.3 SKILL.md; 本机 visual-explainer v0.16.0 SKILL.md
> Collected: 2026-12-09
> Published: Unknown

## 来源 1：QingYunA/answer-me-with-html README

> An agent skill. Ask a hard question, get a page you can actually read instead of a wall of text. The model writes about 1/8 of the tokens it would need to hand-write the HTML.

Once installed, ask questions the way you always do:

```
> Explain the TCP three-way handshake
> Map out how the modules in this repo fit together
> Redis or Memcached for our cache?
```

The agent writes a short Markdown draft and hands it to the CLI that ships with the skill. About 50 ms later you have a page.

### Why not just ask for HTML?

| Part of the page | Share | With this skill |
| :--- | ---: | :--- |
| SVG diagrams: coordinates and paths | 47% | The CLI writes it |
| CSS | 15% | The CLI writes it |
| HTML tags | 17% | The CLI writes it |
| Text | 21% | The model writes it, as Markdown |

We counted the tokens in 9 pages the model wrote by hand, 4,893 tokens on average. For the same questions that was 612 tokens on average, **about 1/8 of the hand-written HTML**:

| | Ask for HTML directly | Answer me with HTML | |
| :--- | ---: | ---: | :--- |
| Tokens the model writes | 4,893 | **612** | **8× fewer** |
| Time | 31 s | **12 s** | **2.6× faster** |

The bill drops less than the writing, about 15% here.

### Components

| Component | Good for |
| :--- | :--- |
| `flow` | Architecture, call chains, decision branches. Auto layout, with groups, decisions and databases |
| `state` | A state machine: states and the events that move between them, with an initial state, a final state and self-transitions |
| `er` | A data model: entities with their columns (PK / FK / UK) and crow's-foot relationships |
| `class` | UML classes, attributes, methods, interfaces and relationships |
| `api` | HTTP / RPC contracts and multi-endpoint diffs: parameters, requests, responses and status codes |
| `sequence` | Messages going back and forth between several parties over time |
| `tree` | Folders, modules, taxonomies |
| `timeline` | History, releases, phases |
| `limits` | A value against its limit |
| `chart` | Bars, lines or a pie from a table of numbers: several series, negative values, a highlighted row |
| `annot` | Word-by-word notes on a sentence |
| `kv` | Metadata, a drawing's title block |
| `callout` | A conclusion, a tip, a warning |
| `ask` | A decision you make on the page; the agent's suggestion has a tag; nothing starts selected |
| Code block | Real code quoted from a file (`src=` `lines=`), or a sketch |
| Table | Multi-way comparison. Write `ok` / `no` / `warn` in a cell to get ✓ ✗ !; add `{table sort filter}` after the table for interactive sorting and filtering |

### Explainer videos

Explainer videos save even more: about 18× fewer output tokens and 12× faster in a small test. `am video` turns a draft into a player page. The diagram builds step by step with the narration, and the camera follows the node named in brackets.

### Always-on mode

With always-on mode, every conclusion comes with a page: whenever the agent gives a conclusion, summary, plan or comparison, even a short one, it adds a small page with 2 to 4 panels and puts the path at the end of the reply.

### Features

- **Layout by code:** Panel placement and diagram coordinates are computed, not guessed.
- **Fixes its own mistakes:** When a draft has an error, the CLI returns the line number, the component and a correct example.
- **Three themes:** `blueprint`, `shadcn`, `paper`.
- **One file, no dependencies:** Each page is a single `.html` with no CDN links or web fonts.
- **Real code, not retyped:** A code block can quote lines from your files (`src=` `lines=`).
- **Answer on the page:** Comment on any panel, and pick options in the decisions the agent asks (`ask`).

### docs/compare.md

| | Answer me with HTML | Archify | dsh-genui |
| :--- | :--- | :--- | :--- |
| The model writes | A Markdown draft | A typed JSON spec | JSON in a `dsh-ui` fence |
| You get | One page that answers the question | One interactive diagram | Components inside the chat reply |
| What fits on it | Text, tables, real code from your files, 12 components (flow, er, sequence, tree, timeline …) | Five diagram types: architecture, workflow, sequence, data flow, lifecycle | 30+ components |
| The result | A single `.html` file, no CDN or web fonts, opens offline | A single `.html` file | Shown in the chat |

The facts about Archify and dsh-genui come from their READMEs, checked on 2026-10-07.

## 来源 2：本机 archify SKILL.md（version 3.3）

Frontmatter:

```yaml
name: archify
metadata:
  version: "3.3"
```

Type router:

| Type | Use for |
|---|---|
| `architecture` | Components, services, cloud/security boundaries, infrastructure; what something everyday is made of |
| `workflow` | Processes, approval gates, tool calls, runbooks, CI/CD; plans and step-by-step life processes |
| `sequence` | API call chains, request lifecycles, async traces, returns; back-and-forth between people |
| `dataflow` | Pipelines, ETL/ELT, lineage, governance, consumers; where money or documents go |
| `lifecycle` | State/status transitions, retries, waiting and terminal states; where an application or order stands |
| `erd` | Tables/entities, attributes, primary/foreign/unique keys, cardinality between them |
| `tree` | Single-parent containment: repository/module trees, capability or feature breakdowns, org-style decomposition |
| `class` | Classes, interfaces, selected members, and dependency/association/inheritance/realization/composition between types |
| `timeline` | When things happened: incident reviews, release histories, timestamped events on a proportional clock with source lanes |
| `waterfall` | Where the time went: span durations, overlap, and nesting of one request or agent run on a common time axis |

Authoring defaults:

> For a new Architecture, use `"layout": {"mode": "auto"}` and leave component positions to the renderer.

Artifact choice:

> Use `explainer` directly when the user asks for a page or explainer (“做成一页”, “用页面讲”, “answer with a page”). Skip the offer. For any Explainer you make, read [Explainer authoring](references/explainer-authoring.md), write the complete draft, and run `finalize explainer` for validation, atomic delivery and artifact checks. Use panel patch for local revisions.

> For local repository architecture health, module coupling, cycles, layer violations, large files, complexity hotspots or refactoring orientation, use Code Analysis below.

> For a guided walkthrough, animated/static dual-theme SVG, interactive stage player, or 1080p MP4/WebM video over one or more native diagrams, read [Story authoring](references/story-authoring.md).

Explainer mode is `offer` by default; `on-demand`, `proactive`, and `always-on` are opt-in modes.

## 来源 3：本机 visual-explainer SKILL.md（version 0.16.0）

Frontmatter:

```yaml
name: visual-explainer
license: MIT
metadata:
  author: nicobailon
  version: "0.16.0"
```

Deliver:

> Write `<descriptive-name>.src.html` in the output directory ... Pick a register with `<html data-register="…">` and put `<link rel="stylesheet" href="kit.css" data-ve-kit>` in `<head>`. The kit (`references/kit.md`) brings tokens, fonts, figure CSS, and script; add only this page's CSS.

> Render to `<name>.html`. Pi: `visual_explainer` `prepare` → `render` with `path:"<name>.src.html"` ... MCP: `visual_explainer_render_html` with `path` ... Elsewhere: `node <this skill's directory>/kit/render.mjs <name>.src.html --open`.

> The render then looks at the page in a browser: fix every `✗` it lists, look at its sheet once.

Figure table:

| Content | Figure |
|---|---|
| Architecture, data flow, pipeline, state, sequence, schema, before/after | `<ve-flow>` for a plain box-and-arrow flow, stepped or replayed when it moves (`references/kit.md`); hand-drawn SVG (`references/diagrams.md`) for what `<ve-flow>` can't draw |
| Numbers: a trend, a size or rank, a share, a spread, a link, a place | line or sparkline; bars, sorted (around zero for a deviation); waffle or stack; strip or histogram; scatter; map. `<ve-bars>`, `<ve-waffle>`, `<ve-stack>` (`references/kit.md`); Chart.js only for many interactive series |
| A setting to feel: TTL, rollout % | live figure |

> Hand-drawn SVG is the default for anything a tag can't draw as it stands; never bend a figure to fit a tag.

> Readers can select words or click a figure part to comment or ask, then send one reply ... Add `<ve-ask>` where only the reader can choose.

Before delivery:

```
□ the render shows no ✗, and its Page: line no figure without a caption
□ one look at the sheet: the first screen is the answer; each figure states its claim and draws the mechanism; it would not pass for a generic template
```
