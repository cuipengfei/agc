# Hidden Logic Lab：ICM Architect（8bc2f561）脚本实测评审摘录

> Source: https://www.hiddenlogiclab.com/reviews/icm-architect
> Collected: 2026-12-14
> Published: 2026-12-08
> 摘录性质说明：原文为英文，引用块为逐字摘录，保留原标点与大小写；中文小标题为导览文字。

## 评审对象与范围

> Repository: RinDig/icm-architect
> Commit: `8bc2f5610d3843b3ffa31a142effe6b6337fef3c` (main tip, 23 October 2026, "Merge pull request #15 from RinDig/any-harness")
> Git tags: none in the clone
> Official GitHub tarball SHA-256: `d00fb97afc82b9550f69a82bf2ea0054f480a202195e2140a6d7f4c241934c6b`
> License: MIT, copyright 2026 Jake Van Clief
> Files in the pin: 25, all text: `SKILL.md`, `README.md`, `LICENSE`, 13 templates, 4 reference notes, 4 Python scripts

> We hashed the GitHub tarball for that commit, cloned the repository, and read `SKILL.md`, the README, the templates, and all four scripts. We then copied those scripts into throwaway workspaces and ran them with `python3 -I` (Python 3.13.5). We did not install the skill into Claude Code, Codex, Cursor, or any other agent. We did not ask an agent to restructure a real folder. We did not reproduce the arXiv paper.

## 三阶段跳步 demo 与 `links.py` 实测

> That is a useful design idea for repeatable knowledge work. It is not a scheduler. On 8 December 2026 we built a three-stage demo from this pin's own templates and scripts. Stage `02_draft/output/` was empty. Stage `03_review/output/final.md` already existed. The official link checker, `scripts/links.py`, printed `7 files, 8 links and inputs checked, 0 broken` and exited 0.

> Stage 03's contract lists two working inputs:
>
> - `../02_draft/output/brief.md` — the middle stage's product, which we never created
> - `../../../clean-outside/outside-note.md` — a file beside the workspace
>
> Stage 03 still has `output/final.md`, with the sentence "Written while stage 02 has no brief."

> `links.py` documents two different rules for backticked paths under an `Inputs` heading:
>
> - A line that says "reference" (every-run) must point at a path that exists.
> - Any other input, including a working input for this run, passes if the file exists **or** if its parent folder exists. The docstring says this run's output may not be made yet.
>
> Stage 02's `output/` directory existed and was empty. So the working input `../02_draft/output/brief.md` was allowed. The numbering `01_`, `02_`, `03_` is a convention in folder names. Nothing in `links.py` compares stage order, and nothing reads a `check.md` verdict.

> The same parent-folder leniency applies to a working input that leaves the workspace. We deleted `clean-outside/outside-note.md` and left the `clean-outside/` directory. `links.py` still exited 0: `7 files, 8 links and inputs checked, 0 broken`. We then removed the `clean-outside/` directory itself. Only then did it fail:
>
> `stages/03_review/CONTEXT.md: input ../../../clean-outside/outside-note.md`
> `7 files, 8 links and inputs checked, 1 broken`
>
> Exit code 1.

> Broken relative Markdown links, and missing every-run reference inputs, are the failures this script is built to report. A green run means those paths resolved under the rules above. It does not mean the pipeline ran in order, and it does not mean a human check happened.

## `index.py` 与 `quotes.py` 实测

> The index lists contracts. It does not list `output/` artifacts, so it does not show that stage 02 produced nothing and stage 03 produced a final file.

> `quotes.py` is for a knowledge bundle built from sources, not for pipeline order. We made a tiny bundle:
>
> - `sources/raw/interview.md` contained: `**[12:30]** We did not ship the Friday build.`
> - `good.md` cited `"We did not ship the Friday build." (interview 12:30)`
> - `bad.md` cited `"We shipped the Friday build." (interview 12:30)`
>
> With only the matching note, the script printed `1 notes, 1 quotes checked, 0 with cuts` and `ok: every quote matches its source`, exit 0. After we added the altered quote:
>
> `2 notes, 2 quotes checked, 0 with cuts`
> `1 problem(s):`
> `  bad.md (interview 12:30): not found near that position: we shipped the friday build`
>
> Exit code 1.

## 标准库审计与 `viz.py` CDN 实测

> We read all four scripts. They import the standard library only (`json`, `os`, `re`, `sys`, `bisect`, `urllib.parse`, `pathlib`). We found no `subprocess`, no socket client, and no `urllib.request`. `urllib.parse` is used to quote and unquote path strings. The tree has no binaries.

> `viz.py` is the network exception, and it is in the generated page, not in the Python process. The HTML it writes loads two scripts from jsDelivr, pinned by version in the URL and with no `integrity` attribute:
>
> `<script src="https://cdn.jsdelivr.net/npm/cytoscape@3.28.1/dist/cytoscape.min.js"></script>`
> `<script src="https://cdn.jsdelivr.net/npm/marked@12.0.0/marked.min.js"></script>`
>
> We generated `viz.html` from a graph file. The file was 15,176 bytes and contained both CDN URLs and no `integrity=`.

## 热度与结论

> Posts on X that day described the repository as No. 1 on GitHub Trending. A Shields.io stars badge for `RinDig/icm-architect`, read the same day, said 9.7k. We did not get a structured copy of GitHub's trending list, so we treat the ranking as what those posts said, not as a number we measured.

> A folder structure can make a workflow easier to inspect. It does not execute the workflow, and the bundled link checker does not certify that the numbered order was followed.
