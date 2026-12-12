# pstack 移植版生态全景

> Sources: GitHub Search API / repo_view / Tavily, 2026-10-05; poteto-mode SKILL.md 原文, 2026-10-05; 仓库树枚举与抽取（backnotprop/pstack@25abb38559ddbabec563646224d09eff9a250eca，已安装 56 个 SKILL.md 逐字节比对一致）, 2026-10-29; ub-mode 与 pstack 官方归属资料, 2026-11-12; 本机 22 本 playbook 正文清点, 2026-11-20; GitHub backnotprop/pstack（HEAD 0ee0b4e，0.15.51）与 PR #29 Antigravity 适配核对, 2026-12-06; DeadInternetStudios/100x-engineer-skill 源码与 skills.sh 快照, 2026-12-12
> Raw: [github-pstack-ports-search](../../raw/ai-coding-agents/2026-10-05-github-pstack-ports-search.md); [pstack-poteto-mode-skill](../../raw/ai-coding-agents/2026-10-05-pstack-poteto-mode-skill.md); [pstack-skill-graph-extraction](../../raw/ai-coding-agents/2026-10-29-pstack-skill-graph-extraction.md); [ub-mode 来源、署名与提交记录](../../raw/ai-coding-agents/2026-11-12-ub-mode-origin-and-attribution.md); [pstack 作者、上游与镜像归属](../../raw/ai-coding-agents/2026-11-12-pstack-attribution-and-mirror.md); [本机 22 本 playbook 逐本调用链](../../raw/ai-coding-agents/2026-11-20-pstack-playbook-call-chains.md); [pstack 0.15.43–0.15.51 新增能力、Antigravity 适配与动工前三件套原文摘录](../../raw/ai-coding-agents/2026-12-06-pstack-0-15-51-additions-and-antigravity.md); [100x-engineer-skill 一手源码盘点、沙箱实测与 pstack / ub-mode 对照采集](../../raw/ai-coding-agents/2026-12-12-100x-engineer-skill-source-and-sandbox-probe.md)
> Updated: 2026-12-12

## Overview

pstack 是 Lauren Tan 为 Cursor 编写的工程工作流 skill 插件，原版托管在 `cursor/plugins` 仓库。由于 skill 本质是 markdown 文件，社区出现了大量面向其他 harness 的移植版。截至 2026-10-05，GitHub 上可检索到 20 余个移植/改编仓库，其中 michael-denyer/pstack-claude（1103 stars）与 backnotprop/pstack（944 stars）两强占据绝大多数关注度，第三名 Aqua-123/pstack-for-codex 仅 81 stars，呈明显断层。

## 原版

原版为 Lauren Tan 的 pstack，位于 `cursor/plugins` 仓库（https://github.com/cursor/plugins/tree/main/pstack），`poteto-mode` 是其主 skill，负责为工程任务选择并运行工作流。

## 明确衍生：ub-mode

`unclebob/ub-mode` 官方 README 明确声明它取材自 @poteto 的 `poteto-mode/pstack`，经过精简并加入 Crapper、Dryer、Mutator 等质量检查工具。其初始提交作者记录与 LICENSE 署名均为 Robert C. Martin。作者归属、提交历史和原则思想来源见 [pstack 与 ub-mode 的作者归属及原则来源](pstack-ub-mode-authorship-and-principle-origins.md)。

## 明确衍生：100x-engineer-skill

`DeadInternetStudios/100x-engineer-skill`（MIT 协议）在 `UPSTREAM.md` 与 `lib/upstream.json` 中锚定上游 `cursor/plugins/pstack` commit `bf0c7cd80abdbf7fe47b634978a7d1b4071f71a7`，面向单线程端到端原型交付，裁掉委派实现、`swarm`、`arena` 评审团、按角色分派 subagent 模型与 PR 收尾流程，打包为 15 个 `SKILL.md` 加零第三方运行时依赖的 Node `>=22` CLI（内置 `verify/ledger.tsv` 哈希账本与 JS/TS 自动变异）。截至 2026-12-12 20:36 快照，GitHub 为 6,306 stars、`skills.sh` 共 10.5K 总安装；详细源码边界、沙箱实测与三层验证对照见 [100x-engineer-skill 与 pstack / ub-mode 三层验证对照](100x-engineer-skill-and-pstack-ub-comparison.md)。

## 移植版排行（2026-10-05 采集）

| Stars | 仓库 | 目标平台 |
|---|---|---|
| 1103 | michael-denyer/pstack-claude | Claude Code、Codex、Pi、OpenCode、Gemini、Prime Agent |
| 944 | backnotprop/pstack | harness 中立镜像分发 |
| 81 | Aqua-123/pstack-for-codex | Codex |
| 65 | ScriptedAlchemy/pstack-codex | Codex（带 marketplace 与安装器） |
| 64 | dsebban/skills | OMP |
| 30 | shrimpwtf/oh-my-pstack | Pi、OMP、Claude Code、Codex |
| 8 | kkgogogo17/pi-pstack | Pi |
| 6 | Luks3110/pstack-zcode | ZCode |
| 6 | irg1008/cstack | Claude Code（改名 cstack） |
| 6 | painhardcore/pstack | Codex、Claude Code、OpenCode |
| 5 | HustleCoding/pstack-codex | Codex |
| 3 | 0xrsydn/pstack-pi | Pi |
| 3 | shiwenbin1617/pstack | Claude Code + Codex |

2 stars 及以下的长尾另有约 15 个仓库（含 Devin 插件、oh-my-pi 扩展、带 hook 强制的 Claude Code 版等），见 raw 文件完整清单。搜索中另有同名但主题无关的项目（如 BhaskarManam/pstack 产品 PRD 工具包、suhitanantula/pstack 5Ps 框架），不计入移植版。

## 观察

- 平台热度排序：Codex 移植最多，其次 Claude Code，再次 Pi/OMP；ZCode、Devin 各有零星移植。
- 头部两仓定位不同：michael-denyer/pstack-claude 宣称覆盖六个 harness，是集成度最高的移植；backnotprop/pstack 自述为「Skills and principles for rigorous AI-assisted engineering」，偏 harness 中立的镜像分发。
- 多个移植版明确标注上游为 cursor/plugins，说明社区普遍承认 Lauren Tan 原版归属。

## backnotprop 版内部结构（2026-10-05 已验证）

经 GitHub API 目录枚举与 poteto-mode SKILL.md 原文核实：backnotprop/pstack 的 `skills/` 共 50 个子目录，其中 24 个 `principle-*` 决策规则（按 Core 10、Architecture 6、Verification 5、Delegation 2、Meta 1 分组）、26 个功能 skill。

> **Status: Outdated**（2026-10-29）
> 随 commit 25abb38559ddbabec563646224d09eff9a250eca（2026-10-29）核实：`skills/` 58 个 + `automations/benny/skills/` 3 个自动化技能（setup-benny、triage-issue-reports、reproduce-and-fix-issues），共 61 个 SKILL.md；principle 数不变仍为 24，playbook 仍 23。frontmatter 机制字段级核实：60/61 设 `disable-model-invocation: true`（唯一例外 setup-pstack）；typescript-best-practices 独有 `paths: ["**/*.ts", "**/*.tsx"]`。结构地图与行为重述见 [pstack 技能地图与行为](pstack-skill-map-and-behaviors.md)。

2026-11-20 补充：本机已安装版本 playbook 为 22 本（无 orchestrate.md）；上游 commit 25abb38 的 23 为历史值，本段保留作上游时点记录。

入口 skill `poteto-mode` 的机制：frontmatter 标 `disable-model-invocation: true`（只能用户显式调用）；收到任务后匹配 23 份 playbook 之一并逐条执行其步骤，无匹配时路由到 `figure-it-out` 设计定制流程，跨日常驻项目路由到 Orchestrate；执行中按 Non-negotiables 触发器调用功能 skill（并行扇出用 swarm、方案竞赛用 arena、争议设计用 interrogate 多模型对抗评审）。subagent 默认后台运行、按角色配模型（代码默认 `grok-4.7-xhigh-fast`、判断与文书默认 `claude-opus-5-5-xhigh`），角色映射由 `setup-pstack` 配置。自主权规则为「Just do it / Always pause for irreversible writes」。Harness 节给出 Cursor 以外平台的映射（Claude Code、Codex、Pi、OpenCode 的 subagent 工具名、模型配置文件与 transcript 路径），这是各移植版得以成立的官方依据。

> **Status: Outdated**（2026-11-20）
> 本句「匹配 23 份 playbook 之一」与「跨日常驻项目路由到 Orchestrate」为 2026-10-05/29 口径。本机 2026-11-20 正文（poteto-mode/SKILL.md:120）对无匹配或大型跨切面任务统一路由到 figure-it-out，无 Orchestrate 条目；playbook 共 22 本。

2026-12-06 补充：`backnotprop/pstack` 已增至 `6157` stars，同步至上游 `0.15.51`（`@ aa9d1df`，镜像 HEAD `0ee0b4e`），`skills/` 下共 60 个 skill（新增 `reframe` 与 `no-prose`）；2026-12-05 合入 PR #29 新增 Antigravity harness 支持（`docs/harness/antigravity.md`、`agy plugin install` 与 `npx skills add` 两种安装方式），详情见 [pstack 近期新增能力（0.15.43–0.15.51）](pstack-0-15-51-additions-and-prompt-prep-trio.md)。
