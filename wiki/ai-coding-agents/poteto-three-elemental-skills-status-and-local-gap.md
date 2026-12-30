# Poteto 三个 Elemental Skills：上游发布核查与本机缺口对照

> Sources: 公众号「出发向未来」解读文（2026-12-30）；Lauren Tan（@poteto）X 帖文（2026-12-28、2026-12-29）；GitHub SDK 实查 cursor/plugins、poteto 与 backnotprop/pstack（2026-12-30）；本机 7 个 skill 目录核查（2026-12-30）
> Raw: [Poteto 三个 Elemental Skills 推文、本机清点与上游核查](../../raw/ai-coding-agents/2026-12-30-poteto-three-elemental-skills-and-upstream-audit.md)
> Updated: 2026-12-30

## Overview

2026-12-28，Lauren Tan（`@poteto`）在 X 原帖（浏览超 220 万次、收藏 3.4 万余次、回复 990 条）提出：把可机器校验的约束尽量左移进代码与工具后，到 2027 年让 AI agent 自主干活可能只需 `/design-principles`、`/project-goals` 与 `/empirical-research` 三个基础 skill。截至 2026-12-30 实查，**这三个 skill 尚未由作者或 Cursor 官方公开发布**，本机 7 个 skill 目录均无同名实现；GitHub 上搜到的 8 个同名仓库全为社区按推文自建。

## 三个 Elemental Skills 的定义与前提

三者构成「取舍边界 → 量化底线 → 最小实验验证」闭环，前提是前期由人补齐原则与目标并经 `eval` 验过，同时把确定性规则下沉给静态检查与测试：

1. **`/design-principles`（设计原则）**：写清 A 与 B 冲突时站在哪一边，避免 agent 遇分叉就停下问人或自行猜测。要求引用原则时说明该原则具体改变了哪项决定；`pstack` 既有 24 条 `principle-*` 规则属同类通用底稿。
2. **`/project-goals`（项目目标）**：明确项目及各子系统的量化指标（当前值、目标值与不可突破底线），防止 agent 局部优化时拖慢其他核心指标。
3. **`/empirical-research`（实证调研）**：面对新需求或新想法时，先对照原则与已有 skill 做成本最低的小实验拿真实数据再给结论，避免只翻文档就改主代码（作者在 2026-11-30 另帖称提示词里加 `empirical` / `empirically` 效果显著）。

两处常见转述纠偏：作者 2026-11 演讲报的 3,000 个个人 PR 与 11,000 个团队 PR（撤回率约 0.5%）指「上个月」单月数，原文未写「月均」；X 简介原文是 `Grok @Bot Super Overlord` 与 `Grok Bot at SpaceX Super Intelligence`（57.5 万关注者），原文未写「负责人」。

## 官方与上游发布状态核查（2026-12-30）

| 检查范围 | 最近更新 | 目标 3 个 skill | 核查明细 |
| --- | --- | --- | --- |
| `cursor/plugins`（`pstack` 0.15.51） | 2026-12-04（PR #1422） | 代码 0 命中，新 PR 0 条 | 共 60 个 skill（24 条 `principle-*` + 36 条常规）；`poteto` 无 open PR；搜 `design-principles` 仅 3 条 2026-07 至 2026-10 无关旧 PR（#164、#571、#583） |
| `github.com/poteto` | 公开动态 2026-12-22；gist 2026-05-08 | 代码 0 命中，分支 0 条 | `poteto/plugins` 最后推送 2026-10-27，30 个分支均无这三名 |
| `backnotprop/pstack` | 2026-12-29（PR #36） | 0 命中 | 最新合并仅改 harness 文档与 Antigravity 映射 |
| GitHub 全站同时命中三名 | 2026-12-29 至 2026-12-30 | 8 个社区仓 | 归属人无一为 `poteto` 或 `cursor`，全部按推文自建 |

8 个社区自建仓中星标最高的是 `frankchu91/elemental-agent-skills`（195 stars，适配 Claude Code / Codex），次高为 `reksmeysrey/pstack-shrink`（2 stars），其余 6 仓均为 0 stars（含中文版 `lianglhjnexus7-hue/elemental-skills-zh`、Antigravity 版 `gendeh/elemental-research-skills` 等），均非作者原件。

> **Status: Disputed**
> 同日（2026-12-30）另一篇同主题文章 [poteto 2027 三基础 Skill 现状与社区开源实现对比](poteto-three-elemental-skills-and-community-implementations.md) 记录 `frankchu91/elemental-agent-skills` 为 204 stars，与本文早些时候的 195 stars 快照存在同日口径差异（热帖发酵期内不同时刻采样所致），且该文另含 `skills.sh` 安装量与源码静态审阅；引用具体星数时需注明采样时刻并择一合并。

作者未说明不公开的原因。从 2026-12-29 后续推文看，该新项目运行在 Grok `@build` 多人 Project（共 5 人），非结构化文本很少，文末仅留 "will share more details in the future"。推断（best guess）：三者仍在内部项目磨合，尚未整理成对外发行的插件包。

## 本机现状与三项缺口对照

清点本机 7 个 skill 目录（`~/.agents/skills`、`~/.claude/skills`、`~/.omo/agent/skills`、`~/.omp/agent/managed-skills`、`~/.codex/skills`、`~/.config/opencode/skills` 及本仓 `.agents/skills`），均无这 3 个 skill，也无 `PRINCIPLES.md` / `GOALS.md`。本机经 `backnotprop/pstack` 装有 59 个 `pstack` skill（含 24 条 `principle-*` 与 `poteto-mode`，比上游 60 个少 `tdd`）。

- **对应 `/design-principles`**：有通用原则底库（24 条 `principle-*`），缺面向单个项目的冲突取舍清单。
- **对应 `/project-goals`**：基本空白；`benchmark-checklist` 仅管基准核查，OMO 的 `create_goal` 管单次跨轮任务目标，均非长期指标底线表。
- **对应 `/empirical-research`**：有分散替代（`investigation-first`、`practice-cognition`、`research`、`multi-source-inquiry`、`principle-prove-it-works`、`benchmark-checklist`），缺将项目原则文档和量化目标文档固定为调研前置步骤的绑定。

## See Also

- [中文社区转述的 poteto 提示词与 pstack 技能映射](poteto-prompt-plays-and-pstack-mapping.md)
- [pstack 近期新增能力（0.15.43–0.15.51）](pstack-0-15-51-additions-and-prompt-prep-trio.md)
- [pstack 移植版生态全景](pstack-ports-landscape.md)
- [Poteto Pyramid（v1→v2）与软件工厂高信任循环](../software-factory/poteto-pyramid-and-software-factory-loop.md)
- [poteto 2027 三基础 Skill 现状与社区开源实现对比](poteto-three-elemental-skills-and-community-implementations.md) — 同日另一快照（204 stars）与社区二创源码静态审阅
