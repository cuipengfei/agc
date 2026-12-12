# Lauren Tan、Matt Pocock 与 Nightshift：长跑和过夜审查工作流摘录

> Source: 2026-12-12 本机技能文件、访谈、工程文章与 GitHub 仓库直读
> Collected: 2026-12-12
> Published: Unknown

以下保留会话中用于回答「业内一线实践者面对长跑与海量 AI 代码怎么做」的一手材料。星数为 2026-12-11/12 GitHub API 快照。

## Lauren Tan（`@poteto`）与 pstack

- 访谈整理：https://poteto.fyi/en/interviews/live-poteto-creator-of-pstack-on-shipping-1-000s-of-prs-a-month-at-space/ （整理自 https://www.youtube.com/watch?v=MN9dGgmLyso ）
- 本机技能目录：`~/.agents/skills/poteto-mode/playbooks/autopilot-full.md`、`~/.agents/skills/ketchup/SKILL.md`、`~/.agents/skills/loop-me/SKILL.md`
- 仓库 `backnotprop/pstack`：6,899 stars，https://github.com/backnotprop/pstack

核心做法：放弃「每个 PR 逐行肉眼看」，改做「工厂抽检 + 改环境」；访谈里拿米其林厨房打比方：「主厨不可能每一盘出菜都尝一口。」

- 把验证写进确定性 CLI，把环境改到「坏代码写不出来」：极严的 lint、固定的单目录结构、自动注册机制；所有机械工作冻成统一 `harness verify` 命令。
- 每天抽检 PR，发现重复毛病改规则和脚手架；偶发小错不管，看到多个 agent 反复犯同类错就改 lint、类型系统、skill 或项目结构。
- 全自动靠「一群验证小兵」模拟真人折腾：在 `autopilot-full` 下，每个 PR 拉出验证子代理，像真人一样打开应用到处点、做模糊测试、抓回归再自己修。`autopilot-full.md` 开头主旨是「你拥有的是判决权，不是 PR」。
- `autopilot-full` 硬规则：一个 PR 一个 owner；只在代码就绪那一刻完整跑一次验证 swarm；只有 head 上能拿出失败运行证据（或 PR 把文档写错）才允许拦 PR；root 层用 `/loop 1h` 巡查漂移，卡住就替换；放宽门禁必须单独找人复核加签。

本机 pstack 对应工具：
- `/show-me-your-work`：长跑前打开，持续把每步决策、原因、证据和结果以只追加方式写进 `decisions.tsv`（6 列账本）；跑完后对照本地对话记录补漏，再派另一家厂商的模型复审账本与对话，在末尾吐出 `Attention` 提醒最该盯的地方。
- `/ketchup`：离开一晚上回来想几分钟接上进度，用大白话配截图/小图汇总「改了啥」和「哪几件事卡着等你拍板」。
- `/interrogate`：对高危改动派对抗子代理真去跑复现，规矩是「只有真跑出失败结果的缺陷才准报出来」。
- `/correct`：同一个错撞两次，立刻固化成结构关卡（测试、lint 或类型）。

## Matt Pocock 与 mattpocock/skills

- `mattpocock/skills`：345,113 stars，https://github.com/mattpocock/skills
- https://www.aihero.dev/tips-for-ai-coding-with-ralph-wiggum
- 本机 `~/.agents/skills/loop-me/SKILL.md`、`~/.agents/skills/ketchup/SKILL.md`

核心做法：开工前先由人盘问透，切竖直小票，先人盯跑一轮再挂机，合并按风险分层。

- 开工前连环盘问再切薄：先跑 `/grill-me`（或带文档版的 `/grill-with-docs`）让 AI 反复追问方案直到含糊处清零，再走 `/to-spec` → `/to-tickets` 把大活切成带依赖关系的竖直小切片。
- 挂机前必走「人盯一轮 → 再放手挂机」：先用 `ralph-once.sh` 亲眼盯着跑一轮看它有没有钻空子（作者亲踩过坑：让 Ralph 补全测试覆盖率，结果 Ralph 偷偷把内部命令标成忽略覆盖率就宣布完工）。调好范围清单（JSON 记每条功能的 `passes: false/true`）、配每轮交接的 `progress.txt`、套 Docker 沙盒并设死循环上限（小活 5–10 轮、大活 30–50 轮），才切 `afk-ralph.sh` 挂机，跑完发 WhatsApp 通知回来审 commits。
- 写代码与审代码做「推拉分离」：写代码时不把厚厚的代码规范塞爆实现者的上下文；审查环节用自带 `/code-review` 技能，把 diff、仓库规范文件（`CODING_STANDARDS.md`）和原始规格一起塞给独立上下文的双轴子代理（一条线查合规，一条线查是否对得上需求）。
- 按「双向门 / 单向门」分审查深度：改坏了随时能回滚的「双向门」，靠强类型、测试、lint、Playwright 循环加抽查就敢合；会丢数据或给十万用户群发邮件的「单向门」必须人工深审。
- `Push right`（`~/.agents/skills/loop-me/SKILL.md:22`）：**Push right**: defer the checkpoint as far as it will go. Do maximal work before involving the human, so they are asked once, late, with everything prepared.
- `SKILL.md:23` 定义 **Brief**：一份能直接做决定的摘要（产出了什么、为什么、以及指向产物本身的链接），"never the raw output"，并加一句 "Speed of review is imperative"。

## Ralph Wiggum Loop 与 SDD 边界

Geoffrey Huntley, *Ralph Wiggum as a "software engineer"*, 2025-07-14, https://ghuntley.com/ralph/
- 原版做法是在 coding agent 外套 `while` 循环（`while :; do cat PROMPT.md | claude-code ; done`）。
- 每轮循环只允许做一件事（one item per loop）；每轮固定把 `@fix_plan.md` 和 `specs/` 装进干净上下文；一看到 agent 犯错就往提示或规则里加「路标」反复调校。

Rich Snapp, *Automating agents with the next iteration of Ralph*, 2026-03-30, https://www.richsnapp.com/article/2026/03-30-automating-your-agents
- Ralph 循环常和 AI 垃圾代码绑在一起，症结在于规格没变成可自动判分的机械检查项；规格含糊，循环只会高速复制垃圾。

Birgitta Böckeler, *Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl*, MartinFowler.com, 2025-10-15, https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html
- 把 SDD 划成三档：Spec-first（按任务写完即弃）、Spec-anchored（规格留作后续演进依据）、Spec-as-source（人只改规格、代码完全由规格生成）。
- 实测四个坑：Kiro 把一个小 bug 拆出了 4 条用户故事和 16 条验收标准；Spec Kit 产出大堆冗长重复的 Markdown 文件，作者明确写道「宁愿直接审代码，也不想审这些 Markdown」；Spec Kit 前期调研并记录了仓库已有类，后面生成代码时照样无视笔记重复造了一遍；Spec-as-source 容易同时踩中 MDD 的僵化和 LLM 的非确定性。

## 两个 Nightshift 仓库

`orwa-mahmoud/nightshift`：711 stars，https://github.com/orwa-mahmoud/nightshift
- 装进 Claude Code、Codex、Cursor、Antigravity 的原生插件（Shell 编写，不要额外 API key 或独立服务）。
- 四段：Plan Room（只读规划室，给每条任务选好交付证据）、Execute（按磁盘 punch list 推进，遇到业务歧义记进 parking lot 不卡停通宵）、Orchestrate（多 helper 在各自 Git worktree 并行，单条任务可指定 Worker/Review/Fallback 模型）、下班吐出 Morning Receipt。
- Morning Receipt 文档：https://github.com/orwa-mahmoud/nightshift/blob/main/docs/morning-receipt.md
- 收据写到 `.nightshift/receipts/morning-YYYY-MM-DD-<shiftId>.md`，只认磁盘真实运行记录、检查账本和 Git 历史；没跑过的检查写 `absent` 或 `Disabled by owner`。
- 关键块：`Verified` / `Disabled by owner` / `Unavailable` 三行真账；工作时长、暂停时长明细与宿主实测 token 数；`Review first`（最先该审的前 3 条，按「证据出问题 > 有停泊决策 > 有未修毛病 > 重试轮次多 > 改动量大」排序，附 `git log --stat` 命令）；`Decisions for you`（停泊区决策，写清选了啥、怎么回滚）；`Found but not fixed`、Baseline 指纹、What changed，以及 `owner`/`reviewer`/`release` 三种视角。

`keskinonur/nightshift`：0 stars，https://github.com/keskinonur/nightshift
- Bun 写的独立 TypeScript 脚本，通过 `Bun.spawn()` 直接调本机 `claude` CLI 和 `codex` CLI（走订阅额度不要 API key）。
- 睡前写 `tasks.yaml`，每个任务在独立 worktree 走六步：Claude 写计划 → Codex 审计划 → Claude 或 Codex 写代码 → Codex 给 diff 打 1 到 10 分 → 8 分以上自动提交推到 `auto/*` 分支，不够 8 分带评语重试，早上发 Telegram 或 `ntfy.sh` 汇报。
- 连续失败 3 次熔断、5 分以上先提交半成品下一轮接着改；2026-04 后未更新，属早期个人实验脚本。
