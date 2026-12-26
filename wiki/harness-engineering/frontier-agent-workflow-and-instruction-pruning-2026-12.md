# 前沿模型的目标导向工作流与指令文件瘦身（2026-12 多源对照）

> Sources: Boris Cherny (`@bcherny`), 2026-12-23; Lydia Hallie (Anthropic), 2026-12-16; 刘小排（公众号「刘小排r」）, 2026-12-26; 老金带你玩AI, 2026-12-26
> Raw: [Boris Cherny 新版 12 条、Lydia Hallie 官方精简指南与两篇 2026-12 微信实践文章摘录](../../raw/harness-engineering/2026-12-26-boris-cherny-12-tips-lydia-blog-and-wechat-articles.md)
> Updated: 2026-12-27

## Overview

2026 年 12 月下旬的四份一手与二手材料——Boris Cherny 在 X 发布的 12 条新版 Claude Code 用法（UTC 2026-12-23 19:36 / 北京时间 2026-12-24 03:36）、Lydia Hallie 的 Anthropic 官方博客《Rethinking Claude Code best practices》（2026-12-16），以及刘小排与老金带你玩AI 同日（2026-12-26）发布的中文解读与实战整理——指向同一条演进主线：面对 `Claude Opus 5.6` 与 `GPT-6.3 Astra` 这代强执行模型，交互重心正在从「替模型写清分步流程、人工盯每一步确认」迁向「写清目标、原则与威胁模型、对抗式端到端验收，并定期清理旧模型遗留规则」。本文整理四份来源的共识、分歧与跨宿主迁移边界。

## 一、Boris Cherny 2026-12 新版 12 条与一年前用法的对照

刘小排对照 2026 年 1 月 3 日旧 13 条、Lex Fridman 第 507 期播客与 12 月 24 日新版 12 条（截至 25 日下午 1080 万次浏览、15.6 万人收藏）梳理出 Boris 已划掉的 5 项旧做法：终端并排开 5 个 Claude、网页版再开 5 到 10 个、大部分活从 Plan mode 开始、常用自定义子 Agent、逐条提前放行安全命令。唯一跨年保持同等核心地位的是「给 Claude 一套检查自己成果的方法」。

Boris 新版 12 条分为四层：

| 层级 | 条目 | 核心机制 |
|---|---|---|
| 入口、算力与权限 | #1–#3 | 95% 在桌面端 Projects 派大任务（5% Slack Tag），约六个月前全迁云端（`Cloud`/`Local`/`Other machines`），全部开启免费默认的 `auto mode`（第二模型判放行，误拦用 `/permissions` 调教） |
| 闭环验收与周常维护 | #4–#5 | 用模拟器、Chrome 插件或 Docker 做端到端自验并写进 `.claude/skills/verify/SKILL.md`；用 Routines 每周自动跑 7 类维护任务（Deleting dead code、Fuzzing、内联已发布实验、flaky tests、CI 速度、包体大小、文档同步） |
| 目标、视野与原则 | #6–#8 | 只给高层目标与数据源（如用 CI 数据彻底修 flaky tests），常驻接入 GitHub、Datadog、Slack、BigQuery、Google Docs 五类 MCP，在仓库放置 `docs/PRODUCT.md`、`docs/DESIGN.md`、`docs/SECURITY.md` |
| 高杠杆自动化与任务尺度 | #9–#12 | CI 自动代码审查、PR 护航（stewarding）与审批（会话可手动 `/code-review medium` 或 `low`）；自 Opus 4.8 起围绕定量指标持续优化（如 P90 CI `<5 mins`、点击蓝色按钮 `<500ms`）；用交互式 Artifact 与解释视频理解陌生代码；按 Opus 4 到 Opus 5.6 的跨度刻意放大任务范围 |

原帖配图晒出的 Claude Code 团队 CLI 验收技能 `.claude/skills/verify/SKILL.md` 只有三步：从 `apps/cli` 执行 `bun run build`，故意用极端场景把改动搞坏（`odd or huge input, Escape halfway, the same thing twice, --resume, -p, the flag off`），再如实汇报命令与输出（未编译或未启动直接报错误）。

在仓库原则三件套中，Boris 特别指出**威胁模型（Threat models）**最实用：不写清关心与不关心的安全边界，模型容易按最坏情况假设而表现得过度保守。

## 二、指令文件瘦身标准与量化依据

Lydia Hallie 在 2026-12-16 官方博客第一部分「Remove unnecessary instructions」列出 6 类应从 `CLAUDE.md` 移除的内容：

| 建议移除的内容 | 官方理由 |
|---|---|
| 代码与目录结构描述 | 模型会自己读代码，手写描述很快过时 |
| `"Think hard"` / `"be thorough"` 类催促语 | 改用 `effort level` 控制 |
| 全大写 `IMPORTANT` / `MUST` | 模型容易过度泛化套用，规矩改用正常句子写 |
| 逐步操作步骤 | 知道目标后模型会自选步骤，固定流程放进 Skill |
| 几个月前针对某次错误打的补丁 | 多属旧模型问题，删掉看新模型是否复发 |
| 工具能自动检查的规则（如代码格式） | 交 linter 或 hook 每次自动执行 |

官方博客其余部分强调，不可撤回的约束应从提示词下沉到环境配置（清理旧 `permissions.allow`、为不可逆操作配 `permissions.deny`、设置 `autoMode` 信任列表、sandbox、Stop hook）。

刘小排文章引述了三组相关量化佐证（均为作者转述播客与官方博客，未独立核验原始实验）：Anthropic 在 Opus 5 发布时将 Claude Code 系统提示词删去 80%、Opus 5.5 再删一轮，首轮删后写代码成绩未降；官方客服场景测试多加一句「每一单都要格外仔细」成本涨约 11%，再派另一模型盯每一步成本涨 89% 且成绩未升。在评论区，面对 `@lillyemira` 反馈 Opus 5.5 在几十万行大仓会钻牛角尖、为过 eval 乱打补丁，Boris 也把常见诱因归结为 hooks 或 `CLAUDE.md` 塞入过多无关信息，建议用 `/context`、`/doctor` 排查。

刘小排同时给出了自己的清理案例与跨工具审计法：其 Raphael AI 仓库原 `CLAUDE.md` 有 1028 行（与 `AGENTS.md` 合计 1263 行，近 800 行是去年七八月 `/init` 产物且仍写着「无测试」，而实际已有 900 多个测试文件，仅 85 行业务与上线规矩真正需要保留），交 Bot 7 分钟清至 101 行后，新 Claude 只读 101 行考 10 题全部答对；对非 Claude Code 工具，按四类提示词逐条分类审计（读代码能知道的、已过期或前后打架的、教怎么写代码的、代码查不到仅人知道及不可逆红线）。

## 三、目标导向提示词与多代理防护（老金 2026-12-26 整理）

老金带你玩AI 的文章从工程与办公实操角度，将 Opus 5.6 与 GPT-6.3 Astra 的目标导向写法收拢为四类可复用模式：

- **可验收闭环与防作弊裁判**：性能指标给具体触发动作与刚性数值（如点击蓝色按钮 500 毫秒内加载），明令禁止为了凑数字篡改测试脚本、跳过校验或削减功能；对抗式自测除正常路径外覆盖五类施压（异常与超大输入、强行中断、连续重复两次、带历史恢复参数重跑、关闭关键开关重跑）并强制贴真实终端输出；代码审计与架构评审要求每条问题附本地可复现命令或最小用例及预期报错，拿不出证据的空泛猜测直接丢弃；链路图强制绑定真实源码路径与函数名并显式标注推断环节。
- **长程无人值守与多代理控费**：跨上下文压缩前建立外部任务记录（如 `TASKS.md`），写明可验证清单、关键决定、踩过的坑与放弃旧方案的原因，压缩或重启后先重读；多代理并发采用互斥切片 + 独立审核证伪 + 互相审查返工最多 3 轮上限，防通宵互打烧干额度。文中另给出通宵单一量化指标（如 P99 从 800 毫秒压到 200 毫秒）原子修改并即刻自动提交/回滚的写法，但自动提交与回滚直接冲突于本机当轮授权与禁 `git` 回滚红线。
- **前沿模型三类高频毛病纠偏与汇报节奏**：分别针对擅自扩范围与过度复检、被反问质疑就盲从改口（要求凭事实证据重评并把其他 agent 警告和历史笔记当待核实线索）、中途自己脑补隐形限制导致停滞（列出全部限制并标明来源、删掉脑补项继续做完）；长任务动手前简要报计划，到关键阶段、换路或耗时操作才同步，遇阻在范围内自主换路，仅换交付物或碰红线才停下问。
- **多模态与办公实务细节**：草图转单文件 HTML 标明删除线忽略并列出默认决策；音视频排障按秒级时间戳把声画客观事实与推断建议严格分两栏；决策备忘录写清改变推荐的反转条件；给真人团队估排期（如 150 字排期表）必须声明实际执行的是真人，否则 Opus 5.6 这类强执行模型会按自身速度报出 25 分钟工期。

老金对两款模型的分工建议（标为主观体感）：优先 `Claude Opus 5.6`（默认 Medium）承担重度写代码、大仓重构、超长合同核对与快速可视化；优先 `GPT-6.3 Astra` 承担原生音视频排错、十几个小时的复杂难题、成品级前端交互质感与长文润色。

## 四、证据边界与跨宿主迁移限制

- **信源层级需分开看待**：Boris 12 条与评论区答复、Lydia 12-16 官博为一手材料；刘小排文中的 Anthropic 80% / +11% / +89% 属于二手转述，Raphael AI 1263→101 行及外包评测（Opus 4.5 不到 4/100 → Opus 5.6 近 53/100）属于作者自述，其反对人工审 AI 代码属个人观点、未覆盖强合规与高风险系统约束；老金文章全文 0 外链，开篇「删旧系统八成规则后准确率上升、token 省一半」及模型分工无公开基准样本，作者已将适用范围（仅限 Opus 5.6 与 Astra 6.3）标为个人体感。
- **外部质疑与成本前提**：Boris 原帖评论区多位开发者指出，云端 Projects、auto mode、Routines 与 CI 全自动审 PR 依赖近乎不计 token 成本与 Anthropic 内部工具链前提；`@RoyDelfino` 也指出在超出设计预期的复杂难题上，模型仍会出现设计漂移与隐蔽绕过。
- **跨宿主迁移禁止照搬单宿主前提**：像 Projects、auto mode、`permissions.deny`、面向人类用户的 `/context` 与 `/doctor` 属于 Claude Code 特定入口，不能直接写进给多宿主（Codex、OMP、OpenCode、Gemini CLI）共享的指令文件；同样，老金文首针对 12 月 26 日与 27 日早 8 点 Pro 配额重置写的「往 Codex 全局文件追加最多并行 128 个子代理」属临时清额度用法，在 WSL2 共享 symlink（`~/.codex/AGENTS.md -> /home/cpf/.claude/CLAUDE.md`）下直接执行会波及全部五家共享总规则。

## See Also

- [指令文件的结构审计：字节位置、跨文件冲突与拦截分流](instruction-file-structure-and-attention-budget.md) — 本机全局 `CLAUDE.md` 结合本文多源原则完成的两轮瘦身与隔离复审实证
- [Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册](agent-expression-coherence-and-claude-md-rules.md) — 本机全局规则词表分级与新增行为准则的演进记录
- [Coding Agent 三层刹车、测试反作弊与 Leading Words](three-brakes-and-leading-words-for-coding-agents.md) — Matt Pocock 把编码规范外置并交独立评审子 Agent 的对照路线
- [长时间自主编码后的审查策略](long-running-agent-review-strategies.md) — 长时间运行产出的分层审查与机械验证证据包
- [Verification Engineering：六级完成度与 maker/checker 工作流](../software-factory/verification-engineering-levels-of-done.md) — 早期对 Boris 验证说法的引用与六级完成度框架
- [中文社区转述的 poteto 提示词与 pstack 技能映射](../ai-coding-agents/poteto-prompt-plays-and-pstack-mapping.md) — 同作者（老金带你玩AI）早期提示词整理与本地技能映射对照
