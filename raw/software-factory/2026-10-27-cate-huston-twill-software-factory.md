# Escaping the No-Code Platform by Building a Software Factory (Cate Huston / Twill)

> Source: https://cate.blog/2026/10/27/escaping-the-no-code-platform-by-building-a-software-factory/
> Collected: 2026-12-23
> Published: 2026-10-27

## 背景与 V2 重构取舍

- 作者：Cate Huston，Twill CTO（此前曾任 DuckDuckGo 仅次于 VP 的工程负责人，管理 80+ 名以原生客户端为主的工程师，也曾就职于 Google、Automattic），DRI Your Career 联合创始人。
- 公司与旧痛点：Twill 是双边内推招聘市场（低量高信号模式）。早期建在 Bubble + Airtable 的无代码平台上，数据层更像一堆 CSV 而非关系数据库，且存在 Bubble 与 Airtable 双向写入问题，既昂贵又无法支撑后续 AI 路线。
- 团队配置：稳定旧平台至 2026 年 4 月后启动重写，核心团队为 2 名工程师（Cate 与 1 名全职工程师，另在 7–8 月有 1 名实习生工作 6 周），目标架构为 Node.js 前端 + Go API。
- 扔掉三项教科书计划，4 个月完成重构：
  1. **放弃 AWS 后端，改用 Render + Neon**：小团队不值得为边际成本差异折腾 Terraform，几天内端到端跑通；仅保留 AWS S3，日后有需要再迁回。
  2. **放弃新旧双轨并行（side-by-side）**：规范关系数据库与无代码数据大杂烩无法并行同步，接受一次性切换（one-way door）。
  3. **推迟上线日 1 个月并死守范围**：原定 7 月 4 日上线时功能已基本齐备，但因属不可逆切换，推迟约 1 个月至 8 月 2 日，专注数据迁移、清理与加固；全程拒绝 CEO Michelle 的一切新功能请求和范围蔓延。
- 上线与 8–9 月表现：
  - 8 月 2 日上线，整个 8 月处于被动救火期，约做了 10 次热修复发布（about ten hotfix releases）；主要救火集中在上线的头两天——1 次 500 报错、1 次 SSR 崩溃、以及把美分显示成美元的货币 bug（会员看到 $500K 悬赏而非 $5K）。
  - 9 月恢复路线图交付（实时营收与指标报表、漏斗扩展、Slack 与 Ashby 集成），修复与打磨类 PR 占总合并 PR 超过 1/3。
  - 9 月随着防线收紧，PR 合入难度上升：≤2 次 commit 合入的比例从 8 月 67% 降至 9 月 53%，中位开启时间（median open time）从约 1h 升至 3.5h（部分受队列竞争影响）；但 9 月总合并量仍达 779 PRs，且全月仅 1 次热修复发布（just one hotfix release）。

## 三终端编排与 1 周复刻清单

- 从 9 终端过载到三终端编排：生成成本骤降后一度同时开 9 个终端并用颜色区分，来回催进度等同于自己 DDoS 自己，还因冲突白烧 CI 时长。收束为三终端：
  - Terminal 1：专心逐项处理标了 “needs human” 的事项。
  - Terminal 2：orchestrator，随时并行推进 3-5 个 PR。
  - Terminal 3：merge queue，串行合并并做最终验证与集成。
- 意外收益：没参与写代码的 merge queue Claude 审查 PR 时比干活的 Claude 严格得多，不只是机械排队，还把上游质量拉高了。
- 1 周内将工厂体系复刻到第二个项目（DRI Your Career，把 Claude 从 “intern” 升级为工程团队）：
  1. **发布分支与定时发布流程**：2 人团队无值班 SRE，不把每个 PR 直接推上 main 自动部署，而是把上线风险安排在清醒可控的时段（并配合 Chromatic 视觉快照与数据库变更专检）。
  2. **AI 原生编排层（orchestrator + merge queue）**：顺便让 Claude 在夜间和周末低峰时段跑任务。
  3. **看板卫生（Board hygiene）**：P0/P1/P2/P3 分级并与 orchestrator + merge queue 对齐，给下个版本的主打功能打标，防止一口气合并 >50 个 PR 却没交付一个完整大功能。
  4. **DevEx 与基础设施底座**：临时数据库目标（ephemeral DB targets）、带鉴权的 E2E 测试、环境变量约束、完整 design system、每晚自动数据库备份——过去 20+ 人团队才艰难建成的底座，在无人值守 AI 场景下属于必需品而非过度工程。

## 质量控制与四步除根法

- 外部反面数据（援引 Reuters special report, Katie Paul & Jeff Horwitz, 2026-08-26）：Meta 尝试用 AI 替代员工的计划缩水；其内部数据显示，内部平台和基础设施代码变更上升 220%，触达用户的变更仅上升 36%，重大事故上升 40%，救火时间上升 70%。
- Guardrail 定义：“A guardrail is a way to prevent problems.” 人类很少重犯同一错误，AI 会无限次重复；一个小 bug 常衍生 5+ 个递进复杂度的后续改进。
- 文档规则必须升级为自动检查：尽管 `CLAUDE.md` 第一天就写着 “changes must have tests”，但 agent 也不爱读手册（don’t always RTFM），直到测试覆盖率被量化并设为必过检查才可靠执行。
- 关键检查与防假通过机制：
  - 70% 测试覆盖率无法保证测试质量，因此在 orchestrator 中强制变异测试（mutation testing）：要求 agent “break the fix, show a named test fails, restore, show green – and put that evidence in the PR body.”
  - 每个 diff 都追问 “does any check here report success without verifying what it claims?”；PR 被打回前，由第二个独立 agent 仅依据 `file:line` 复核发现。
  - 漏到生产的任何 bug 必须同时补回归测试与监控告警。
  - 用 agent hook `block-migration-merge.sh` 阻止 Claude 合并任何涉及数据库迁移的 PR，必须由人类担责放行。
- 四步除根公式：**fix the instance → name the class → detect it → make it impossible to write.**
  - **案例 1（ID 传错，存在串户风险，被告警捕获）**：
    - Aug 26：仅内部员工可见的 candidate drawer 把 `user_account.id` 误传给了需要 `candidate.id` 的位置；两者同为整数，一旦发生碰撞就可能静默读取并写入他人数据（had they collided, it could have silently loaded and written another person’s data）。该问题仅限员工端、由告警捕获并在数小时内修复。
    - Aug 26：将该类问题命名为 “silent wrong-entity resolution”。
    - Sep 2：加 ID 空间碰撞检测，并在测试库中错开两张表的自增序列使测试期无法巧合对齐。
    - Sep 23-26：在 `sqlc` 边界引入类型化 ID，传错直接成为编译错误。
  - **案例 2（货币单位翻车）**：
    - Aug 4：上线后出现 $500K 悬赏（应为 $5K）bug，归类为「一处用美元、一处用美分」。
    - Aug 5：加悬赏展示的视觉快照守卫；建统一 `money.ts` 模块与品牌类型 `Cents`，传入裸美元数直接编译报错；给测试加 guardrail，要求测试值必须来自系统实际存储值，禁止反推公式凑通过。
  - **案例 3（NULL 扫描 500 报错与架构护栏）**：
    - Jun 17：修完 NULL 到达非空代码导致的 500 个例，加 CI 绊线。
    - Jun 18：加棘轮守卫（ratchet guard）禁止新增手写 SQL。
    - Jun 18-30：用约 40 个 PR 把 handler 里的手写 SQL 全部迁至 `sqlc` 生成查询。
  - **前置架构投入**：第 1 个月即投入建设 RBAC（`hasPermission()`），在无 agent 时代常显得过度设计，但在第 4 个月权限模型变动时明显降低了痛苦。

## 运营成本与管理四层模型

- Guardrail 占比：约 1/3 的产出应投向 guardrail（多为机械工作，并不等同于消耗 1/3 人类时间）；但目标不是 guardrail 数量本身，而是可靠软件，至少每月复盘每条是否仍具价值。
- 成本结构：9 月 CI 费用高于 AI 费用（部分得益于 Max 订阅而非按量 API，以及夜间和周末跑工厂由 CI 兜底）。运行成本分为 base（平台固定成本）和 velocity（随产出浮动成本）；8 月首个完整上线月里，不含 Claude 的 velocity cost 约为 base 的一半。
- 工程管理四层提速：
  - Mission（使命）：基本不变。
  - Strategy（战略）：从按季度/年变为按周/季度动态调整。
  - Tactics（战术/流程）：过去为人写、需数月变革管理；现在为 agent 写、当天生效、由机器强制执行。
  - Execution（执行）：从当天/本周变成通宵连续运行（引用 Dan Shapiro 的 dark factory 链接）。
- 两人日常分工：工程师负责 1 个大功能 + 数据工作；Cate 负责 1 个中等功能、发版与 CTO 事务；1 个独立 orchestrator 持续清理 backlog。核心原则：“Human communication is AI-augmented, not AI-driven.” 她花在打磨和签字确认人类对齐 spec 上的时间多于审 PR。

## 改造存量团队（Retrofitting the factory）的四项起手动作

从零建厂相对容易，改造已有工程团队远更困难：经理不能只要求 IC「快一点」，因为当每个 IC 都在带一支 agent 车队时，原本由经理靠流程放大的判断力必须下沉到每个 IC 自己和团队协作层。

1. **优先开展「车队管理（fleet management）」技能培养与知识共享**：IC 原本习惯管好个人产出，编排多 agent 是全新视角。
2. **面向 agent 时代重建 guardrail**：从历史事故复盘（historic incident postmortems）里找首批最该自动化的防线。
3. **用非人类信号暴露瓶颈，把辅导抬高一层**：盯紧 PR 开启时间、CI 重复运行次数、代码覆盖率缺口和 CI 费用，补齐平台健康缺口。
4. **明确划清人类工作与 agent 工作**：明确谁做什么及原因，不要拿 AI 生成的冗长半成品文档去 DDoS 同事。
