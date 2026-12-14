# ICM Architect：2026-12-14 仓库热度、作者主页与社区 Field Guide 选型摘录

> Source: https://api.github.com/repos/RinDig/icm-architect; https://github.com/RinDig; https://github.com/jonathanmalkin/icm-field-guide/blob/main/README.md; https://github.com/jonathanmalkin/icm-field-guide/blob/main/references/decision-aids/should-this-be-icm.md
> Collected: 2026-12-14
> Published: Unknown
> 摘录性质说明：GitHub 仓库指标与主页为 2026-12-14 实测；`jonathanmalkin/icm-field-guide` 引文为逐字英文摘录。

## `RinDig/icm-architect` 仓库指标（2026-12-14 实测）

- URL: `https://github.com/RinDig/icm-architect`
- Default branch: `main`
- Primary language: `Python`
- Stars: `12169`
- Forks: `1044`
- Archived: `false`
- Updated: `2026-12-14T12:09:40Z`
- `README.md` 附带社区链接：`https://www.skool.com/cliefnotes`（Clief Notes）

## 作者主页 `https://github.com/RinDig`（2026-12-14 实测）

- 显示名：`JV`（账号 `RinDig`）
- 简介：`I build things.`
- 公开仓库数：65；Followers：1.5k
- Pinned repositories：
  1. `icm-architect`（12.2k stars / 1k forks）
  2. `AuditEngine`（web application for psychometric assessment of Large Language Models，53 stars）
  3. `Reddit-Evidence-Usage-and-Stance-Analysis-Elon-Musk-Discussion`（10 stars）
  4. `Moral-Foundations-Agent-Based-Model-MoralABM-`（11 stars）

## `jonathanmalkin/icm-field-guide`：定位与定位边界（README 原文）

> Decide whether a workflow needs ICM before building a workspace around it.
>
> This is Jonathan Malkin’s unofficial community companion to Jake Van Clief and David McDermott’s Interpretable Context Methodology (https://arxiv.org/abs/2603.16021). It helps you compare ordinary files, a checklist, a saved prompt or skill, ICM, deterministic software, and combinations of those approaches.
>
> The Field Guide gives advice and records the next decision. When you ask to build, change, or audit a workspace, it hands off to Jake’s separately installed ICM Architect. Architect owns the method, forms, contracts, templates, and walk test.

> Try one of these prompts:
>
> - “Client intake, research, delivery, and follow-up span several tools. Does this need ICM?”
> - “Help me choose between a saved skill and a workspace for workshop preparation.”
> - “I have a repository that agents struggle to navigate. What is the smallest useful next step?”

## `should-this-be-icm.md`：五档最小机制与五个准入问题（原文）

> ## Choose the lowest sufficient rung
>
> | If the work is… | Start with | Do not add yet |
> | --- | --- | --- |
> | A one-off or simple recurring task with one owner and no durable handoff | Ordinary files or a checklist | A workspace, retrieval, or automation |
> | A stable instruction repeated in conversation, without meaningful workflow state | A saved prompt or skill | Pipeline folders or persistent infrastructure |
> | A repeated sequence with distinct editable artifacts, human checks, and handoffs | ICM orientation; hand off only if a build, change, or audit is requested | A canonical form chosen before discovery |
> | A repeatable system action that needs deterministic validation, integration, or transaction handling | Deterministic software or an automation platform | Markdown as the transaction, permission, or retry system |
> | A mix of human-reviewed artifacts and repeatable system actions | A hybrid: ICM may route the human work; software owns the system action | Treating either layer as the other |
>
> ## Five intake questions
>
> 1. **What repeats?** Name one unit of work, not a wish for better organization.
> 2. **What must stay editable?** Identify the artifact a person needs to review before work continues.
> 3. **What changes hands?** If artifacts, owners, or decisions repeatedly pass between stages, ICM may help make that route visible.
> 4. **What owns truth or action?** A CRM, repository, database, calendar, or service continues to own its live facts and transactions.
> 5. **What would make folders insufficient?** Concurrent writers, automated branching, credentials, sensitive-data egress, or irreversible actions need their own controls outside the filesystem.
