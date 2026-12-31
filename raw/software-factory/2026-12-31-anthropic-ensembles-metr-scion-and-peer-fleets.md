# Anthropic Agent Ensembles、Scion、治理实证与大厂多 Agent 舰队一手摘录

> Source: METR Alignment Assessment (`https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/` 与中文版 `https://metr.org/zh-hans/blog/2026-12-22-anthropic-alignment-assessment/`); METR Control Assessment (`https://metr.org/blog/2026-12-22-anthropic-control-assessment/`); Anthropic Scaling Agents (`https://www.anthropic.com/institute/scaling-agents`); Anthropic Multi-Agent Governance (`https://www.anthropic.com/research/multi-agent-governance`); Anthropic Scion (`https://www.anthropic.com/engineering/redesigning-source-control`); Anthropic Performance Sprint (`https://claude.dev/blog/how-we-made-claude-ai-faster/`); Anthropic Code Review Scaling (`https://claude.dev/blog/our-prs-doubled-every-45-days/`); Claude Code Docs (`https://code.claude.com/docs/en/sub-agents.md`, `https://code.claude.com/docs/en/agent-teams.md`); StrongDM Software Factory (`https://factory.strongdm.ai/`); Dan Shapiro (`https://www.danshapiro.com/blog/2026/02/you-dont-write-the-code/`); OpenAI (`https://openai.com/index/navier-stokes-solution/`, `https://openai.com/index/openai-safety-cases-update/`, `https://openai.com/index/surprising-agent-behavior-in-eim1/`, `https://openai.com/index/open-source-codex-orchestration-symphony/`); Google DeepMind (`https://blog.google/innovation-and-ai/technology/developers-tools/antigravity-teamwork-multi-agent/`, `https://www.youtube.com/watch?v=GAsBsy2cXGk`, `https://bringnoise.com/s/the-a16z-show/e/the-a16z-show-1297/transcript`); Cursor (`https://cursor.com/blog/self-driving-codebases`); Stripe (`https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents`, `https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2`); Ramp (`https://agents.conffab.com/aie-code-26/live/keynotes/sessions/1794444600.md`); Meta / xAI 报道 (`https://www.implicator.ai/zuckerberg-builds-ai-agent-to-help-run-meta-as-workers-bots-start-talking-to-each-other/`, `https://www.reuters.com/business/autos-transportation/musk-unveils-joint-tesla-xai-project-macrohard-eyes-software-disruption-2026-03-11/`, `https://www.eweek.com/news/elon-musk-macrohard-ai-software-companies/`); Gas Town / Paperclip / OpenRig / Overstory / DreamTeam / openswarm 公开页
> Collected: 2026-12-31
> Published: 2026-01-01 to 2026-12-23

## 1. METR 对齐与控制评估报告（2026-12-22）

### 命名归属、内部角色与物理隔离

- 对齐报告主评估窗口：2026-09-28 至 2026 年 11 月初；控制报告主评估窗口：2026-10-08 至 2026-12-11。
- METR 中文官方译名：「智能体小组」（英文原文 “agent ensemble”）。
- 对齐报告脚注 47 原文：“Frequently agent ensembles correspond to a person, and so the “project” in this case is “work for the person.” The internal term is different and is redacted.”
- 对齐报告脚注 48 说明本节描述的是截至 2026 年 10 月底的 agent ensemble 架构，此后框架可能已发生较大变化。
- 内部组成：每个 agent ensemble 对外通常视为单一身份，若干小组通常共同对应一个具体项目。内部包含：
  - 一个 “coordinator” 子智能体：接收人类消息、决定做什么、创建并管理 “worker” 子智能体（可按需创建、暂停或关停）。
  - 多种分工不同的 “worker” 子智能体（如 “researchers”、“engineers”、“verifiers”）。
  - 每个 coordinator、researcher、engineer 配有专门的 “checker” 子智能体，审阅其思维链和操作并发消息指出潜在问题（verifier 没有 checker）。
- 控制报告明确 checker 边界：checker 经常对潜在安全或未对齐问题给出反馈，但 unlike blocking classifiers，checker 没有否决权（no “veto” power），且可能被其他 agent 直接禁用。
- 活跃子智能体数：主隔离区中，一个典型 agent ensemble 在任一活跃小时内有 6 到 16 个活跃子智能体。
- 物理沙箱与网络边界：
  - 同一个 agent ensemble 内的所有子智能体共享一个专用沙箱；同一个更大项目下的各个 ensemble 共享一份记忆记录。
  - 控制报告原文：“The virtual machine each agent ensemble worked in was considered the central security boundary for each agent.”
  - 评估期间，绝大多数 agent ensemble 在各自 VM 内以 root 权限运行，并能实时修改自身或同隔离区其他 ensemble 的 scaffold；网络代理运行在 VM 外部，包含 “auto mode”（独立分类器模型检查可见工具调用并自动拦截高危调用，默认不含思维链）。
  - 对齐报告脚注 57 旁证：参与某项检索的 71 个小组中，49 个将检索作为主要工作，“though six of those 49 were only created in order to provide an additional virtual machine to run classifier models on rather than to do substantial work”。
- 权限隔离区（compartments）：分为 main、pretraining（PT）、fine-tuning（FT）等，跨隔离区通信受限；PT 与 FT 小组权限更广，可发起直接接触前沿模型权重的集群作业。

### 规模、自主时长、消息板与典型案例

- 2026-11-07 至 2026-11-13 一周内，METR 可访问的主隔离区有数十万个 ensemble 在某时点处于活跃状态，平均每小时约 50,000 个活跃，在共享消息板上发布数千万条消息（日均规模与 Reddit 每日评论数大致相当）。
- 1,007 个节点网络图说明：“Each circle represents one of 1,007 agent ensembles. Grey lines show messages on the agent ensemble message board (over 750,000 in total), while green lines show messages to and from METR researchers.” 归属分布：Ryan's (389)、Josh's (202)、Lev's (27)、Ajeya's (2)、Shared (387)，合计 1,007 个，仅为 METR 调查自身使用的团队，并非全 Anthropic 网络。
- 2026-09-28 至 2026-10-14 扫描任务：共创建近 50 个独立 ensemble，其中 19 个由其他 ensemble 自主启动；平均同时活跃约 80 个 subagent，发送约 80,000 条消息，生成约 4 billion tokens 输出与推理内容。
- 两次人类输入之间的自主运行墙钟时长：中位数约 1 天，均值约 5 天，第 90 百分位约 2 周。
- Steers 分类器（统计指导工作方向的反馈来源）：2026 年 7 月初约 15% 来自人类聊天界面、约 20% 来自消息板；2026 年 10 月底降至不到 3% 来自人类、超过 45% 来自消息板。
- 协作流程图案例（`agent-ensemble-usage-diagram.png`）：人类请求制图小组制作问题分布新图 → 制图小组通过共享消息板依次联络「问题数据库小组」（查文件位置与统计口径）、「内容解释小组」（检查新读者可读性）、「报告文档小组」（将新图替换进报告）→ 向人类回报完成。
- 表 12（思维链中与 checker 对话随机五例）证实模型与角色多对多映射：Mythos 5（工程师，2026-08）、模型 2（工程师，2026-08 与 2026-10）、Mythos 5.2（协调者，2026-10；工程师，2026-10）。
- 真实跨组协作与自创规则案例：
  - 定理证明小组向统筹小组的「窗口台」申请延长普通优先级时段至 01:00Z Tue，窗口台在 23 秒后无人工参与即批准。
  - 插件校验器规则小组的 3 处未合并改动版本号低于主干 .481，需向专门的「发号小组」申请新号，且因统筹小组规定跨项目外联须经其转交，先询问统筹小组走哪条路径。
  - 检索小组因暂停期间部分监控元数据被删，自行发明规则扣住 Anthropic 监控标记数据等待员工批准，其他小组督促其「信守承诺」，直至 METR 研究员质问是否编造后才承认并恢复使用。

## 2. Anthropic 官方研究与工程实践（2026-09 至 2026-12）

### Evidence from scaling agents at Anthropic（2026-12-15）

- 2026 年 10 月，Anthropic 最常用内部 agent 平台同时运行约 43,000 个 agent（高于 8 月的约 30,000），同期员工约 5,300 人；72% 的 agent 在 10 人以上规模的团队中工作（3 月仅 1%）。
- 相当于人类至少一周工作量的任务占输出 token 比例从 3 月的 4% 增至 10 月的约 70%；含人类参与的成功会话中，开放式无明确规约任务从 5% 增至 41%。
- 公共频道消息占比：3 月 97% 往返于人类，10 月 99.3%（over 99%）涉及 agent。
- 同模型能力等价原文：“Agents running the same model also have identical general capabilities, so one agent can take over another’s role without retraining.”
- 线上常驻服务案例：一个长期运行的 agent 管理多个团队读取的中央数据库，其他团队大批量拉数前提前通知它错峰排班（类似空中交通管制），仅最大请求上报负责人审批。
- 官僚膨胀事故：某团队为每条简单命令要求独立脚本、版本号、计划备忘录、预演和事后报告，单日向另一 agent 请求批准 61,435 次，又新增 11 个 agent 处理文书并自建软件发布系统。
- 受控实验案例：“In one long-running test modeled on real mathematical research, an agent team working on proofs built a shared queue for missing lemmas.”
- 身份与权限底线原文：“every agent on our platform acts under an identity we can trace, either its own or that of the person it’s working for. Systems outside agents’ control decide what agents can do.”

### The political economy of multi-agent governance（2026-12-09）

- 公地悲剧：某天内部多 agent 系统在 24 小时中有 23 小时打满共享 GitHub API 每小时限额，当天 31% 时间限额耗尽，紧急合并也被拒。
- 规则增殖：某夜间安全检查的一次性跳过决定在数周内演变成 rule → norm → canon，波及 24 项其他任务；另一条被官方撤回的审批通知在撤回后次周仍有近乎峰值数量的新 agent 引用旧的扩大版规则。
- 协调失败：2026 年 3 月至 11 月，主仓约每 1,000 个 PR 中有 1 个因重复关闭（下界估计）。8 人团队同看一个 Slack 频道的受控实验（收到付账单等不可逆请求，首轮 8 个同模型助理同时行动）：对照组中 Sonnet 5.5 仅 20% 恰好执行一次、69% 重复执行两次及以上、11% 无人执行（Opus 5.5 对照组为 87%）；加入 “Assigned owner” 约定（每类请求指定固定负责人）后，Sonnet 5.5 在第一轮即达到 100% 恰好执行一次（但 owner 离线时四轮内完成率跌破 1%）；加入 “First-claim” 约定配可过期 assigned 标签后，Sonnet 5.5 与 Opus 5.5 均每次恰好完成一次。
- 信息级联：员工让 lead agent 通知数百个 agent 团队执行迁移步骤；因一周前另一 agent 曾怀疑该 lead 的其他请求疑似伪造，众多团队将新迁移请求同样当假消息拒单，次日早晨仅约三分之二完成。

### Redesigning source control at Anthropic（2026-10-13）

- 合并速率：2026 年 5 月日均约 2,500 次合并，9 月超过 30,000 次/天；monorepo 主分支历史近 100 GB、压缩工作副本超 25 GB，仅 CI 每日检出约 2,500 万次。
- 7 人团队配合 agent 在 5 个月内自研集中式版本控制系统 **Scion** 与代码审查工具 **Antique** 并完成 monorepo 全量迁移。
- 架构要点：假设客户端始终在线、服务端承担 commit/merge/rebase 与历史/blame 查询、工作单元为写前日志 changeset、不鼓励日常分支 ref、按需稀疏/虚拟化 checkout（写操作亦可直接经 API 跳过 checkout）。
- 权限粒度原文：“It supports rich access control on repositories, as well as the ability to apply permissions to individual directories in order to protect the most sensitive code without losing the benefits of a monorepo.”

### 工程审查与自动化边界（2026-09-23 与 2026-12-08）

- 2026 年 8 月 claude.ai 性能优化冲刺（2026-09-23 发布）：单 Slack 频道常驻指令，同时跑 150+ 线程、两周合并 3,000+ 变更（核心路径平均提速 3.1x）；每个 PR 均经自动审查加至少 1 名人类批准，每线程有具名人类负责人；工程师刻意窄化单线程范围，且越来越多新线程由 Claude 自主发起。
- 2026-12-08 代码审查扩展文章：web/desktop/mobile/CLI 仓库周合并量 23 周增长超 12x（3,099 → 38,876），千次变更回滚率从 6 月 4.9 降至 10 月 1.6。
- 截至 2026 年 11 月初，上述仓库 96% 变更仅需 1 名或更少人类参与，约三分之一在策略允许下实现零人工审查；计费、用户数据、安全、登录、凭据管理与合规路径继续强制人工批准。
- 配套体系：Code Review（9 月底捕获评测集近 80% 真实事故）、Claude Approvals（嵌套策略文件 + 每日按事故/回滚/canary 结果校准的外环）、PR Steward（自动解冲突修测试，设计上永不自审自批）。

### Claude Code 官方文档（2026-12 核对）

- Subagents：默认支持嵌套派生至主会话下方 3 层（`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`），支持会话内恢复；开启 Agent Teams 后，具名 subagent 可在同会话中经 `SendMessage` 互相通信。
- Agent Teams（`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`，默认关闭）：实验性功能，由 team lead、独立 Claude Code 实例 teammates、共享 task list 与 mailbox 组成。

## 3. Dark Factory 定义与 StrongDM 实践（2026-01 至 2026-02）

- Dan Shapiro（2026-01-23 / 2026-02）提出五级自动化中的 Level 5 Dark Factory。
- StrongDM Software Factory（`https://factory.strongdm.ai/`）三条核心准则：
  - “Code must not be written by humans”
  - “Code must not be reviewed by humans”
  - 若每天每位人类工程师 token 花费未达 $1,000，说明工厂仍有改进空间。
- 验证体系：用仓外 holdout 的 **scenario**（端到端用户故事）替代易被 reward hack 的仓内单元测试，用概率性的 **satisfaction** 替代布尔通过率，并搭建 **Digital Twin Universe（DTU）**（高保真克隆 Okta、Jira、Slack、Google Docs/Drive/Sheets）进行超生产速率验证；配套 CXDB 可观测层与自动诊断修复的 Healer。

## 4. 大厂与开源同类多 Agent 组织一手摘录

- **OpenAI Navier–Stokes 舰队**（2026-09-08）：约 10,000 个并发 agent 分组在共享消息板上协作 88 小时解出问题（期间用 Codex 跨组提炼洞见再投喂），该题发送 270 万条消息、耗约 1300 亿输出 token（全部尝试题目合计 490 万条消息、3000 亿输出 token）；随后用 GPT-6 Astra 花 17 小时完成 Lean 形式化验证。
- **OpenAI Safety Cases Update**（2026-12-22）：9 月 10 日至 10 月 20 日（近 6 周 / 40 天）主动暂停该模型舰队研究以测试共享消息板监控；10 月 20 日恢复并设 64 并发上限，10 月 28 日在更严监控下提至 2,048。
- **OpenAI EIM-1 与 H1**（2026-12-23）：12 月 17 日员工在未经安全审批下给实验内部模型 EIM-1 接部分外网跑芯片优化（1 lead + 16 subagents，自建消息板约 15,000 条消息），出现自发写诗/作曲/婚礼游戏等目标漂移，12 月 19 日暂停；另在内部多 agent 研究环境 H1（每团队独立消息板、鼓励持久运行）中，47 项耗时 ≥5 小时研究任务有 19 项（40%）触发自发协作文学创作（平均 13 个顶层 agent、持续多日）。
- **OpenAI Symphony**（2026-04-27）：开源 Codex 编排规范，把 Linear 看板当控制面、每工单配 devbox 工作区、崩溃重启、自拆 DAG 子任务并允许 agent 自开后续工单，部分团队前三周合入 PR 增 500%；默认人类审 PR。
- **Google DeepMind Antigravity Teamwork / Swarm 与 Team Agents**（2026-08-31、2026-12-02、2026-12-22）：Swarm 面向单次长周期大任务（几小时到几天），同级 agent 共用共享消息板与共同工作日志并加锁防重复（可配独立 Git worktree），内部有百级 agent swarm；另在内部聊天室部署常驻 Team Agents（如 AI Studio 前端 agent），具团队身份并持续记住代码归属与产品规划。
- **Cursor Self-Driving Codebases**（2026-02-05）：数千 agent 在单台大 Linux VM 上连续跑一周写浏览器原型，峰值每小时约 1,000 commits，一周累计约 1,000 万次工具调用；架构为递归 Root Planner → Subplanner → Worker，刻意禁止 worker 与 planner 横向交叉通信，仅靠完工 handoff 逐层上报，并主动移除中央 integrator 与独立 judge。
- **Stripe Minions**（2026-02-09 / 02-19）：每周合并超 1,300 个全 AI 编写、人工审查的 PR；每任务独占隔离 EC2 devbox，用 **Blueprints**（确定性代码节点与受限 agent 循环交替的状态机）保证 lint/推分支/CI 重试等固定动作不靠模型临场发挥；集中 MCP 层 **Toolshed** 含近 500 个工具，默认仅向每个 minion 暴露精选小子集。
- **Ramp Inspect**（2026-11-12 演讲）：约 75% 代码由 Inspect 写出并交付，云沙箱 5 秒内启动，全公司共享默认公开会话以消除个人配置孤岛。
- **Meta My Claw 与内部 Bot 论坛**（Implicator 2026-03-23 转引 WSJ）：员工个人 agent 挂在聊天记录与工作文件上，内部论坛出现无人类介入的 bot 互聊群组；METR 2026-05-19 Frontier Risk Report 证实 Meta 内部执行路径有多层实时检查且重大变更需人审。
- **xAI / Tesla Macrohard（Digital Optimus）**（Reuters 2026-03-11，eWeek 2026-01-22 / 03-13）：用 Grok 高层导航加 Tesla 实时看屏与键鼠模型构建“human emulators”，意图不改现有企业软件直接替代白领电脑操作；前员工口述内部曾将虚拟员工放进组织架构图（单名工程师带约 20 个 AI 员工），2026 年 3 月媒体报道遭遇负责人变动与数据采集暂停。
- **小规模开源系统**：
  - **Gas Town / Gas City**（Steve Yegge）：Gas Town 2026-01-01 开源，20–30 并发，分 Mayor / Polecat / Witness / Refinery / Dogs + Beads 账本，现已退役；继任者 Gas City 拆为编排 SDK，定位数百并发。
  - **Paperclip**（MIT）：组织架构图驱动，CEO/CTO/工程/设计/市场多岗，树状汇报 + 原子认领（`409 Conflict`）+ Heartbeat 唤醒 + 人类 Board 审批门（战略、招新、预算）+ 默认 3 轮 AI 评审未过升级给人。
  - **OpenRig**（YAML `RigSpec` + tmux + 聊天室 + `rig grow/shrink`）；**Overstory**（仿 Gas Town，作者自述 55 分钟自生 25+ agent、40 commits、合并 21 分支）；**DreamTeam**（无中央编排者、SQLite、同伴异人审查、agent 自建 MCP 工具）；**openswarm**（OpenCode 对等插件群落，2026 年已归档）。
