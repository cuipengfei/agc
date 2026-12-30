# poteto 2027 三基础 Skill 现状、社区开源二创排名与源码审阅摘录（2026-12-30）

> Source: Lauren Tan (`@poteto`) X 原帖（`https://x.com/poteto/status/2137630422595231887`、`https://x.com/poteto/status/2138126085673914706`，经 nitter/AITOP 摘录），2026-12-28 至 2026-12-30；公众号「周彦充」《skill已死，土豆姐：2027年，你只需要这3个。。。》（`https://mp.weixin.qq.com/s?__biz=MzA3Mzk3ODQ1Mw==&mid=2652323004&idx=1&sn=a865935f6e71aee12b03b401aeda72f1`），2026-12-29 22:14；GitHub API 与 `skills.sh` API 实时查询及源码直读（`cursor/plugins`、`backnotprop/pstack`、`frankchu91/elemental-agent-skills`、`Chee-0806/potato-skills`、`ychampion/ystack`、`milesdeutscher/3-skills-2027`、`DannyMac180/skills`），2026-12-30
> Collected: 2026-12-30
> Published: 2026-12-30

## 一、Lauren Tan (`@poteto`) 原帖与公众号二次解读边界

- **原帖核心内容（2026-12-28/29）**：Lauren Tan（SpaceXAI 首席工程师，负责 Grok Bot）分享自己在新项目中使用的 3 个 skill，并判断 2027 年让 agent 更自主地工作可能只需要这 3 个基础技能：
  - `/design-principles`：durable principles that you use to make decisions（用于做决策的长期管用原则）
  - `/project-goals`：how do you measure success of the overall project and its subsystems?（衡量整体项目和各子系统成功的标准）
  - `/empirical-research`：research new asks and ideas against your principles and skills, empirically checked（对照原则和已有技能对新需求/新想法做实证检验）
- 推进节奏：前期人需留在循环里打磨这些原则与目标，积累足够素材并经 eval 检验后，模型就能很好地代人做决策；在评论区回复问 `pstack` 是否退役时，她表示 `pstack` 会大幅缩水。
- 2026-12-30 后续推文补充：该新项目由她和另外 4 人在 Grok `@build` 中以多人 Projects 协作管理（含 Perf Demon 等 2 个子 Project），轻散文/轻 skill、重机械强制与极端 Shift Left，「will share more details in the future」（未明确说明项目是否私有）。
- **周彦充公众号文章（2026-12-29，3067 字）边界**：
  - 标题「skill 已死」，正文实际指教步骤的通用 skill 会淘汰，而改变思考/协作结构的通用 skill（举 `grill-me`、`Swarm`）与个人判断型 skill 不会死；文末含 AI 私教陪跑与企业转型 FDE 广告。
  - 文中「设计原则四样写法（优先级、硬底线、黑名单、交票据）」与「从历史聊天记录提炼 20 条判断原则」为作者结合社区经验发挥，非土豆姐原话。
  - 文中两处需标注证据边界的说法：称 `grill-me` 所在库截至 2026-12-29「超 36 万颗星」（未附仓库链接）；引用「Anthropic 2025 年 6 月官方实测，复杂调研上多智能体比单个顶级模型高出 90.2%」（未交代具体对比模型、评测集与衡量指标）。

## 二、上游 `pstack` 双仓核对（2026-12-30）

- 2026-12-30 直接通过 `gh api` 分别核对两个上游仓库的技能目录：
  - `cursor/plugins` 的 `pstack/skills/`：API 退出码 0，共 60 个 skill，不含 `design-principles`、`project-goals`、`empirical-research`。
  - `backnotprop/pstack` 的 `skills/`：API 退出码 0，共 60 个 skill，同样不含这 3 项。
- 公开检索（GitHub、`skills.sh`、X）截至 2026-12-30 暂未找到 Lauren Tan 本人发布的这 3 个 skill 文件。

## 三、已检索到的社区开源二创排名（2026-12-30 实时核对）

注：GitHub 仓库描述搜索可能漏掉未在简介中写技能名的仓库，且 `gh search code` 针对 `filename:SKILL.md` 返回空结果；以下排名严格限定在已通过 GitHub 仓库搜索、`skills.sh` API 与 X 检索到的结果范围内。

### 收齐全部 3 个 skill 的仓库

| 仓库 | GitHub Stars | `skills.sh` 安装量 | 形态与说明 |
| --- | --- | --- | --- |
| `frankchu91/elemental-agent-skills` | 204 | `project-goals` 46 / `design-principles` 20 / `empirical-research` 20 | 仅含这 3 个 skill（39 forks），配 `tools/elemental.py` 硬校验脚本、11 个单元测试与 `examples/photo-backup-app/` 示例 |
| `Chee-0806/potato-skills` | 121 | `potato-project-goals` 1 | 16 个中文 skill 综合库（star 由整库积累），含 `potato-design-principles`、`potato-project-goals`、`potato-empirical-research` 与 `bench/tasks/` |
| `ychampion/ystack` | 24 | `project-goals` 9 | 面向 Claude Code / Codex / OpenCode 的 64 skills + 40+ Mods 综合 stack，含 `design-principles`、`project-goals`、`empirical-research` |
| `milesdeutscher/3-skills-2027` | 15 | 未检索到收录 | 面向通用/非程序员的三件套，带 `install.sh` 与纯 Markdown 模板 |
| `vivkersatin/ai-team-os` | 4 | — | 繁中/英文双语综合库（含这 3 个 + 14 个协作 skill） |
| `reksmeysrey/pstack-shrink` | 2 | `project-goals` 3 | 专门做这 3 个的小仓库（2026-12-29 创建） |
| `xsoway/3-to-skill` | 1 | — | 简体中文版三件套（2026-12-30 创建） |
| 其余 0 star 新仓 | 0 | — | `mingleiw/rage-pstack`、`gendeh/elemental-research-skills`（同样带 `elemental.py` 校验脚本并加了 `research-radar`）、`SignalShinobi/three-skills`、`karhowc/lean-agent-skills-poteto`、`alanlin8901/core-skill`、`longredzhong/longred-agent-skills`、`lianglhjnexus7-hue/elemental-skills-zh` |

### 同名或单篇相关仓库（避免误排）

- `DannyMac180/skills`（1,276 stars，2026-05-29 创建）：Dan McAteer (`@daniel_mac8`) 的 25 个 `SKILL.md` 综合库；经递归文件树与目录提交历史核查，在这 3 个目标 skill 中**只收录了 `empirical-research/SKILL.md`**（2026-12-28T22:17:46Z 提交新增），不含另外两个。作者另在 X 发过一段让 AI 读仓后现场生成这 3 个 skill 的元提示词。
- `brycewang-stanford/Auto-Empirical-Research-Skills`（5,732 stars，`skills.sh` 286 安装）：斯坦福 REAP × StatsPAI 的社科/经济学计量实证研究技能库（Stata/R/Python），与软件工程决策三件套同名不同义。
- `skills.sh` 其他同名非本体系高安装项：`wshobson/agents/api-design-principles`（33,672 安装）、`owl-listener/designer-skills/design-principles`（3,055 安装）。

## 四、`frankchu91/elemental-agent-skills` 三份 `SKILL.md` 源码要点

- 仓库仅包含 3 个 skill：`skills/design-principles/SKILL.md`、`skills/project-goals/SKILL.md`、`skills/empirical-research/SKILL.md`（各自配 `templates/`），外加 `tools/elemental.py`、`scripts/install.sh`、`scripts/validate.py`、`scripts/test_elemental.py`、`examples/photo-backup-app/` 及仓库自用的 `docs/PRINCIPLES.md`、`docs/GOALS.md`、`docs/research/2026-12-28-should-skills-include-code.md`。
- **`design-principles`**：定义原则为「当 X 与 Y 冲突时选 X，因为 Z」的站队规则，不能排除合理提案的即为摆设；单文件存放（根目录 `PRINCIPLES.md` > `docs/PRINCIPLES.md` > `AGENTS.md`/`CLAUDE.md`），5–9 条，顺序即优先级，永久 ID `P<n>` 不复用；建档须先读仓并访谈两难取舍，修改须人审批；决策仅引 1–3 条并在回复结尾按 ID 点名改变了什么选择。
- **`project-goals`**：四要素缺一不可（metric + measured baseline + target with date/milestone + guardrail），校验脚本把任何字段里的 `none`/`N/A`/`TBD`/`...` 判为缺失；分项目目标（3–5 个 `G<n>`，修改须人审批）与子系统目标（须上溯到项目目标，框架内 agent 可调并记日志）；回复必须报实测改前/改后数字并附护栏读数。
- **`empirical-research`**：输入需先加载 `PRINCIPLES.md` 和 `GOALS.md`（缺失时只能收集事实出摘要，不能下 verdict）；7 步流程为改写可证伪断言 → 原则案头快查（明显违背可直接快速 `reject` 或 `adapt`，无需实验）→ 目标案头快查 → 6 级最便宜证伪阶梯（Look it up → Measure what exists → Spike/prototype → Offline eval → Shadow/canary → Full build，仅在某个更便宜的检查未能否决后才正式开发，且提前锁定阈值）→ 实测并区分观测与推论 → 唯一结论（`Adopt` / `Adapt` / `Reject` / `Ask`，禁拿 `Ask` 逃避可测问题）→ 落盘 `docs/research/` 并按 ID 引用 `P<n>`/`G<n>`。按反悔成本缩放投入。
- **脚本与判失败边界**：三份 skill 均允许 `scripts/elemental.py` 缺失时如实说明并继续，不因脚本缺失直接判失败；真正判技能失败的是各自的 `Required output` 未达标。本次仅读三份 `SKILL.md` 文本，未读取或本地运行 `tools/elemental.py`。

## 五、5 家代表仓库静态源码审阅对照（非运行实测）

对照标尺为 `cursor/plugins/pstack/skills/no-prose/SKILL.md`（针对 agent 文本审计与精简：机械强制优先、删除重复文字、对残余散文按需做盲测消融，且允许单个简短仅剩不可编码护栏的文件跳过 eval）：

1. **`DannyMac180/skills`（仅 `empirical-research`）**：静态源码严谨度最高，独有第 4 步「Challenge the provisional verdict」（强制找最强反例实测挑战临时结论），要求核对 lockfile/源码版本、失败查询标 `unknown`、输出结论 + 置信度 + 反转条件。缺另外两个 skill。
2. **`ychampion/ystack`**：三件套文字最干练务实，要求先查 `git log`（含完整消息）、历史研究和已关闭 PR，动手前预写 `Yes if / No if / Between / Test` 与默认 30 分钟时限；缺原则/目标文件时不卡死，先推断标 `inferred` 跑完再提议补档。无独立校验脚本。
3. **`frankchu91/elemental-agent-skills`**：最突出「脚本硬校验 + 单测」机械强制闭环，仅留 3 个 skill；但文本偏教科书与仪式感（强迫抄写 checklist），缺少主动反例挑战步。
4. **`milesdeutscher/3-skills-2027`**：面向非程序员的商业/创业思考清单（如播客 vs 销售电话例子、五问弱点子、证据加权），属散文说教型，离 poteto 的代码/机械强制路线较远。
5. **`Chee-0806/potato-skills`**：3 个 `SKILL.md` 各自仅三段简短中文说明 + 一句可复制提示词，无证伪阶梯、护栏或脚本检查，单看这 3 项深度最浅。

- **本仓库（agc）适配冲突**：`ychampion/ystack`（第 3 步默认先建 `docs/research/<date>-<slug>.md`）与 `frankchu91`（第 7 步默认落盘笔记）在纯分析/只读问答场景下会与本仓规则冲突，引入时须改为默认仅在回复中列出判准与结论、获明确授权后再写入文件。

## 六、`DannyMac180/skills` 与 `ychampion/ystack` 其余技能盘点

- **`DannyMac180/skills`（25 个 `SKILL.md`）**：
  - 规则/Harness 审计：`earn-your-tokens`、`who-said-that`、`harness-audit`、`prompt-audit`、`fable-5-2-prompt-audit`。
  - 拉高目标/破局：`be-delusional`、`be-ambitious`、`be-superintelligent`、`move-37`、`go-deeper`。
  - 实证/编排：`empirical-research`、`worldview-eval`、`codex-dynamic-workflows`、`codex-relay`、`modsmith`。
  - 写作/学习：`slop-editor` 8 技能套件（`slop-editor`、`slop-think`、`slop-outline`、`slop-cold-read`、`slop-cut`、`slop-variations`、`slop-play`、`slop-short`）、`explain-this`、`discover-your-genius`。
- **`ychampion/ystack`（64 个 skills + 40+ Claude Code Mods）**：
  - Mods 含 `prompt-diet`、`output-diet`、`verify`、`push-guard`、`loop-breaker`、`context-meter`、`model-router` 等。
  - 64 个 skills 中至少 10 个与本机已装 skill 同名重叠：`codebase-design`、`diagnosing-bugs`、`domain-modeling`、`grilling`、`prototype`、`tdd`、`wizard`、`writing-for-agents`、`pr`、`research`。
