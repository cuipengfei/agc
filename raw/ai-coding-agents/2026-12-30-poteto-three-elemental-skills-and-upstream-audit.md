# Lauren Tan (poteto) 三个 Elemental Skills 推文、本机清点与上游核查（2026-12-30）

> Source: 公众号「出发向未来」（https://mp.weixin.qq.com/s?__biz=MzIzNDk1MzcxMg==&mid=2247486272&idx=1&sn=479d414f435c6f7ed61592b1f60a5298 ，同步 https://pstack.ganhai.cloud/understand/three-elemental-skills/ ）；X 原帖 https://x.com/poteto/status/2137630422595231887 与 https://x.com/poteto/status/2137749795133354178 ；GitHub SDK 实查 cursor/plugins、github.com/poteto、backnotprop/pstack 与 GitHub 全站；本机 7 个 skill 目录核查
> Collected: 2026-12-30
> Published: 2026-12-28

## X 原帖与公众号解读摘录

- 公众号「出发向未来」于 2026-12-30 发布解读文，同步刊登于 pstack 中文学习站 https://pstack.ganhai.cloud/understand/three-elemental-skills/ 。
- Lauren Tan（@poteto）于 2026-12-28 发布 X 原帖 https://x.com/poteto/status/2137630422595231887 （截至 2026-12-30 早浏览超 220 万次、收藏 3.4 万余次、回复 990 条），提出到 2027 年让 AI agent 自主工作可能只需 3 个基础 skill：/design-principles、/project-goals、/empirical-research（前提是将可机器检查的规则尽量左移给代码与工具，并由人在前期补齐原则与目标后经 eval 验证）。
- 三项定义要点：
  1. /design-principles（设计原则）：做决策时长期遵守的原则，写清 A 与 B 冲突时站在哪一边，减少 AI 遇分叉停下问人或乱猜；pstack 已内置 24 条同类规则（如先删旧代码再加新代码、构建通过不算完必须拿真实流程跑通），要求 AI 引用原则时说明它改变了哪项决定。
  2. /project-goals（项目目标）：衡量整个项目及各子系统是否成功的量化指标（当前值、目标值与不可突破的底线），防止 AI 优化局部时拖慢其他核心指标。
  3. /empirical-research（实证调研）：面对新需求或新想法时，先对照原则与已有 skill 做成本最低的小实验拿真实数据再下结论，避免只翻文档就改主代码；她于 2026-11-30 发帖称在提示词里加 empirical 或 empirically 几乎算作弊码。
- 后续推文 https://x.com/poteto/status/2137749795133354178 （2026-12-29）补充：该新项目跑在 Grok @build 的多人 Project 里（与另外 4 人共 5 人协作），用到的 skill 和非结构化文本很少，文末写明 "will share more details in the future"。
- 转述措辞核对：2026-11 AI Engineer 大会《All Code Is Slop (Except Mine)》演讲中，她报的 3,000 个个人 PR 与 11,000 个团队 PR 是「上个月」单月数（撤回率约 0.5%），原文未说「月均」；X 简介原文写的是 "Grok @Bot Super Overlord" 与 "Grok Bot at SpaceX Super Intelligence"（57.5 万关注者），原文未写「负责人」。

## 本机 7 个 skill 目录核查（2026-12-30）

- 检查路径：~/.agents/skills、~/.claude/skills、~/.omo/agent/skills、~/.omp/agent/managed-skills、~/.codex/skills、~/.config/opencode/skills 与本仓 .agents/skills。
- 结果：均不存在 /design-principles、/project-goals、/empirical-research 同名 skill，亦无 PRINCIPLES.md 或 GOALS.md。
- 本机经 backnotprop/pstack 已装 59 个 pstack skill（位于 ~/.agents/skills 与 ~/.claude/skills），含 24 条 principle-*（如 principle-subtract-before-you-add、principle-prove-it-works、principle-fix-root-causes）与 poteto-mode；比上游 cursor/plugins（60 个）少 1 个 tdd。
- 功能对应现状：
  - /design-principles：本机有 24 条通用 principle-*，缺面向单个项目的自定义取舍清单。
  - /project-goals：基本空白；benchmark-checklist 仅做基准测试核查，OMO 的 create_goal 管单次跨轮任务目标。
  - /empirical-research：有分散替代（investigation-first、practice-cognition、research、multi-source-inquiry、principle-prove-it-works、benchmark-checklist），但未把项目原则文档和量化目标文档固定为调研前置输入。

## 上游仓库与 GitHub 全站核查（2026-12-30）

- cursor/plugins（https://github.com/cursor/plugins/tree/main/pstack/skills ，plugin.json 版本 0.15.51，MIT）：pstack/skills 共 60 个 skill（24 条 principle-* 加 36 条常规 skill）；全仓代码搜 design-principles、project-goals、empirical-research 均 0 命中；pstack/ 最后提交为 2026-12-04（PR #1422）；poteto 无 open PR；全仓 PR 搜 project-goals 与 empirical-research 均 0 条，搜 design-principles 命中的 3 条均为 2026-07 至 2026-10 无关旧 PR（#164 教程、#571 精简旧 skill、#583 已关闭第三方插件）。
- github.com/poteto：全部公开仓与 poteto/plugins（最后推送 2026-10-27，已查 30 个分支）搜三名均 0 命中；最新 gist 停在 2026-05-08，最新公开 GitHub 动态停在 2026-12-22。
- backnotprop/pstack（https://github.com/backnotprop/pstack ）：最新合并在 2026-12-29（PR #36，仅改 harness 文档与 Antigravity 映射），三名均 0 命中。
- GitHub 全站同时命中三个名称的仓库共 8 个（均创建于 2026-12-29 至 2026-12-30，归属人无一为 poteto 或 cursor，全部为社区按推文自建）：
  1. frankchu91/elemental-agent-skills（195 stars，创建 2026-12-29T00:56:22Z，适配 Claude Code / Codex）
  2. reksmeysrey/pstack-shrink（2 stars，创建 2026-12-29T00:52:24Z）
  3. lianglhjnexus7-hue/elemental-skills-zh（0 stars，创建 2026-12-30T07:42:35Z，中文版）
  4. gendeh/elemental-research-skills（0 stars，创建 2026-12-30T05:44:31Z，Antigravity 插件）
  5. alanlin8901/core-skill（0 stars，创建 2026-12-30T07:09:22Z）
  6. longredzhong/longred-agent-skills（0 stars，创建 2026-12-30T06:08:17Z，Pixi/conda 适配）
  7. SignalShinobi/three-skills（0 stars，创建 2026-12-29T21:30:43Z，Claude Code + Codex）
  8. karhowc/lean-agent-skills-poteto（0 stars，创建 2026-12-29T10:19:24Z，含第 4 个 repro-review）
