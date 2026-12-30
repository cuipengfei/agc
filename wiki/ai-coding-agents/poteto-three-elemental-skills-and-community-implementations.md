# poteto 2027 三基础 Skill 现状与社区开源实现对比

> Sources: Lauren Tan (`@poteto`) X 原帖（2026-12-28 至 2026-12-30）；公众号「周彦充」（2026-12-29）；GitHub API、`skills.sh` API 实时核对与代表仓库 `SKILL.md` 源码直读（2026-12-30）
> Raw: [poteto 2027 三基础 Skill 现状、社区开源二创排名与源码审阅摘录（2026-12-30）](../../raw/ai-coding-agents/2026-12-30-poteto-three-elemental-skills-and-community-repos.md)
> Updated: 2026-12-30

## 核心结论

Lauren Tan（`@poteto`）于 2026-12-28 提出 2027 年让 agent 自主工作可能只需 3 个基础 skill——`/design-principles`、`/project-goals`、`/empirical-research`。截至 2026-12-30，上游 `cursor/plugins/pstack/skills/` 与 `backnotprop/pstack/skills/`（均 60 个 skill）均不含这 3 项，公开检索暂未找到本人发布的文件；社区已涌现一批开源二创，其中 **`frankchu91/elemental-agent-skills` 在已检索到的 GitHub stars（204）与 `skills.sh` 安装量上均排第一**，但按静态源码审阅，`DannyMac180/skills`（单篇 `empirical-research`）与 `ychampion/ystack` 在严谨度与工程精炼度上更贴近 poteto 风格。

## 一、poteto 原帖定位与上游双仓核对

- **三个基础 skill 的分工**：
  - `/design-principles`：用于做决策的长期管用原则。
  - `/project-goals`：衡量整体项目和各子系统成功的标准。
  - `/empirical-research`：对照原则和已有技能对新需求、新想法做实证检验。
- **演进节奏与来源边界**：Lauren 表示前期人需留在循环里打磨原则与目标，攒够素材并经 eval 检验后再放手；回复问 `pstack` 是否退役时称 `pstack` 会大幅缩水。2026-12-30 后续推文补充该项目在 Grok `@build` 中由她与另外 4 人协作管理（含 Perf Demon 等 2 个子 Project），轻散文、重机械强制与极端 Shift Left，「will share more details in the future」（未明说是否私有）。
- **上游双仓实证（2026-12-30）**：通过 `gh api` 分别核对 `cursor/plugins` 的 `pstack/skills/` 与 `backnotprop/pstack` 的 `skills/`，两者退出码均为 0、各含 60 个 skill，均不含这 3 项。
- **中文二创文章证据边界**：公众号「周彦充」（2026-12-29）文章中「设计原则四样写法（含交票据）」与「历史聊天记录炼 20 条原则」为作者结合社区经验发挥；文中称 `grill-me` 所在库超 36 万星未附仓库链接，引用 Anthropic 2025 年 6 月多智能体高 90.2% 未交代对比模型与评测指标。

## 二、已检索到的社区开源二创排名（2026-12-30）

以下排名严格限定于 2026-12-30 通过 GitHub 仓库搜索、`skills.sh` API 与 X 已检索到的结果（仓库描述搜索会漏掉未在简介中写技能名的仓库，且 `gh search code` 针对 `filename:SKILL.md` 返回空结果）：

| 仓库 | GitHub Stars | `skills.sh` 安装量 | 说明 |
| --- | --- | --- | --- |
| `frankchu91/elemental-agent-skills` | 204 | `project-goals` 46 / `design-principles` 20 / `empirical-research` 20 | 仅含这 3 个 skill（39 forks），配 `tools/elemental.py` 硬校验脚本与 11 个单元测试 |
| `Chee-0806/potato-skills` | 121 | `potato-project-goals` 1 | 16 个中文 skill 综合库（star 由整库积累），含 `potato-design-principles`、`potato-project-goals`、`potato-empirical-research` 及 `bench/tasks/` |
| `ychampion/ystack` | 24 | `project-goals` 9 | 64 skills + 40+ Mods 综合 stack，含这 3 个 skill |
| `milesdeutscher/3-skills-2027` | 15 | 未检索到收录 | 面向非程序员的精简三件套，带 `install.sh` |
| `vivkersatin/ai-team-os` | 4 | — | 繁中/英文双语综合库（这 3 个 + 14 个协作 skill） |
| `reksmeysrey/pstack-shrink` | 2 | `project-goals` 3 | 专门做这 3 个的小仓库 |
| `xsoway/3-to-skill` | 1 | — | 简体中文版三件套 |

其余 0 star 新仓包括 `mingleiw/rage-pstack`、`gendeh/elemental-research-skills`（同样带 `elemental.py` 校验脚本并多含 `research-radar`）、`SignalShinobi/three-skills`、`karhowc/lean-agent-skills-poteto`、`alanlin8901/core-skill`、`longredzhong/longred-agent-skills`、`lianglhjnexus7-hue/elemental-skills-zh`。

**需排除的同名或单篇高星仓库**：
- `DannyMac180/skills`（1,276 stars）：25 个 `SKILL.md` 综合库，经递归文件树与提交历史核查，在这 3 个中仅于 2026-12-28 新增了 `empirical-research/SKILL.md` 1 项。
- `brycewang-stanford/Auto-Empirical-Research-Skills`（5,732 stars，`skills.sh` 286 安装）：社科/经济学计量实证研究库，同名不同义；`skills.sh` 上 `wshobson/agents/api-design-principles`（33,672 安装）与 `owl-listener/designer-skills/design-principles`（3,055 安装）亦非本体系。

## 三、5 家代表仓库的静态源码审阅对照（非运行实测）

对照标尺为 `cursor/plugins/pstack/skills/no-prose/SKILL.md`（针对 agent 文本审计与精简的专用流程：机械强制优先、删除重复散文，允许单个简短仅剩不可编码护栏的文件跳过 eval）。以下评价完全基于拉取 `SKILL.md` 原文的静态审阅，未做同任务实测或本地执行校验脚本：

| 仓库 | 源码审阅质量 | 与 poteto 理念契合度 | 关键特征与短板 |
| --- | --- | --- | --- |
| `DannyMac180/skills`（仅 `empirical-research`） | 最高（单篇） | 最高 | 独有第 4 步「Challenge the provisional verdict」（强制找最强反例实测挑战临时结论），要求核对 lockfile/源码版本、失败查询标 `unknown`、写明反转条件；缺另外两个 skill |
| `ychampion/ystack` | 高 | 很高 | 三件套文字最干练务实，先翻 `git log`/历史 PR，预写 `Yes if / No if / Between / Test` 与 30 分钟时限；缺原则/目标文件时不卡死，先标 `inferred` 跑完再提议补档；无独立校验脚本 |
| `frankchu91/elemental-agent-skills` | 高 | 高（重机械强制） | 闭环最完整，仅留 3 个 skill 并配 `tools/elemental.py` 硬校验（检查稳定 ID `P<n>`/`G<n>`、禁 `none`/`N/A`/`TBD`/`...` 护栏、结论唯一性）与 11 个单元测试；文本偏教科书与抄清单仪式感，缺主动反例挑战步 |
| `milesdeutscher/3-skills-2027` | 中（非工程向） | 偏低 | 面向非程序员的商业/创业决策清单（五问弱点子、证据加权），属散文说教型，无代码验证或硬检查 |
| `Chee-0806/potato-skills` | 低（单看这 3 个） | 低 | 3 篇 `SKILL.md` 各自仅三段简短中文说明加一句可复制提示词，无证伪阶梯、护栏或脚本检查 |

### `frankchu91` 三件套的关键细节与边界

- **审批权限**：不只是 `PRINCIPLES.md`，`project-goals` 也明确要求项目级目标的修改由人审批（AI 仅可在框架内微调子系统目标并记日志）。
- **分支与前提**：`empirical-research` 在明显违背原则时允许直接快速 **Reject** 或 **Adapt**（无需实验）；在缺少 `PRINCIPLES.md` 或 `GOALS.md` 时只能收集事实出摘要，不能下 verdict；6 级证伪阶梯中仅在**某个更便宜的检查未能否决后**才进入正式开发。
- **脚本缺失降级**：三份 skill 均允许 `scripts/elemental.py` 缺失时如实说明并继续，真正直接判失败的是各自的 `Required output` 未达标。稳定 ID 配校验器便于追溯并拒绝引用文件里不存在的 ID（本次未读 `tools/elemental.py` 源码）。

## 四、`DannyMac180/skills` 与 `ychampion/ystack` 其余技能盘点及本仓适配

- **`DannyMac180/skills`（25 个 `SKILL.md`，原创度高、与本机重复度低）**：
  - 规则/Harness 审计：`earn-your-tokens`、`who-said-that`、`harness-audit`、`prompt-audit`、`fable-5-2-prompt-audit`。
  - 拉高目标/破局：`be-delusional`、`be-ambitious`、`be-superintelligent`、`move-37`、`go-deeper`。
  - 实证/编排：`empirical-research`、`worldview-eval`、`codex-dynamic-workflows`、`codex-relay`、`modsmith`。
  - 写作/学习：`slop-editor` 8 技能套件、`explain-this`、`discover-your-genius`。
- **`ychampion/ystack`（64 个 skills + 40+ Mods）**：
  - Mods 含 `prompt-diet`、`output-diet`、`verify`、`push-guard`、`loop-breaker`、`context-meter`、`model-router` 等。
  - 64 个 skills 中至少 10 个与本机已装 skill 同名重叠（`codebase-design`、`diagnosing-bugs`、`domain-modeling`、`grilling`、`prototype`、`tdd`、`wizard`、`writing-for-agents`、`pr`、`research`），引入时需去重。
- **本仓库（agc）只读规则冲突提醒**：`ychampion/ystack`（第 3 步默认先建 `docs/research/<date>-<slug>.md`）与 `frankchu91`（第 7 步默认落盘笔记）在纯分析/只读问答下与本仓不动文件规则冲突，落地时须改为先在回复中列出判准与结论、获明确授权后再写入文件。

## See Also

- [Poteto 三个 Elemental Skills：上游发布核查与本机缺口对照](poteto-three-elemental-skills-status-and-local-gap.md)
- [中文社区转述的 poteto 提示词与 pstack 技能映射](poteto-prompt-plays-and-pstack-mapping.md)
- [pstack 技能地图与行为](pstack-skill-map-and-behaviors.md)
- [pstack 移植生态全景](pstack-ports-landscape.md)
