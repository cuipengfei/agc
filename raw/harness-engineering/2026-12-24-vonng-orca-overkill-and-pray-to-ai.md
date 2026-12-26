# 冯若航两篇 AI 软件工程实战文摘录：反重度编排器、黑板模式与基础软件信任瓶颈

> Source: https://blog.vonng.com/ai/orca-overkill/ ；https://blog.vonng.com/ai/pray-to-ai/
> Collected: 2026-12-26
> Published: 2026-12-24; 2026-12-25

## 一、《其实没必要上 T3 Code 和 Orca》（2026-12-24）

作者：冯若航（Vonng），发布日期 2026-12-24，页面 URL `https://blog.vonng.com/ai/orca-overkill/`（Markdown 镜像 `https://blog.vonng.com/ai/orca-overkill/index.md`）。

### 核心立场与卸载原因

- 作者实测安装并使用了一段时间 T3 Code 与 Orca，认为二者在交互和 UI 上有创新，但体感提升有限、经常掣肘、设计过度，最终卸掉外壳，退回原生 **Codex**、**Claude Code** 和 **Antigravity**（作者称为原生“御三家”）。
- 作者认为一线基座模型原生 CLI / Agent 核心抽象一致：一组目录作为上下文、`AGENTS.md`、读上下文、调工具读写文件、跑终端命令验证的循环，底层干净同构，没有必要再叠一层中间商。
- **两笔账**：
  1. **收益账（100 倍到 110 倍）**：T3 Code 与 Orca 瞄准的是已经把原生工具用熟后的窄场景——自动包一层 `git worktree` 隔离目录、多终端分屏盯进度、多路赛马、集中审阅 Diff、任务移交（Handover）。这类工具顶多把 **100 倍**效能再微调 **10%** 推到 **110 倍**；决定胜负的 **1 倍到 100 倍**加速比没有任何编排工具能替人完成。
  2. **成本账（放弃 Orca 的直接原因）**：重度编排器抽象过度，到处挂 Hook，往 Agent 会话里塞入包装过的私货上下文，污染工作区与上下文；为省敲两行命令和复制粘贴引入厚重黑盒，往往是负收益。
- 作者强调编排器并非完全无用：当上下文已管得井井有条、同时跑的 Agent 多到人工当“总线”忙不过来时，可以试着用编排器抠 100 到 110 那一段，前期写的文档也会直接成为编排器的 Spec。

### 编排工具之外的五项实战技巧（1 倍到 100 倍）

作者提到上个月在中国企业 AI 大会与清华软件论坛分享的五条做法：

1. **SDD（文档/规格驱动开发）**：代码是规格衍生品，先立住清晰 Spec 再让 Agent 动手。
2. **对抗式 Review**：让异构模型红蓝对抗、互相挑刺，不迷信单一模型。
3. **暴力测试**：构建高密度自动化测试护栏，让 Agent 在测试笼子里自证，而不是靠人眼盯十个分屏终端。
4. **定期治理复杂度**：AI 写代码极快、架构熵增也极快，需要周期性主动重构减负。
5. **力大砖飞的野心提示词**：边界和护栏稳固后，直接下发大颗粒度、高维度工程目标。

### 给“失忆症天才”建公共黑板（Blackboard Pattern）与 Handover

- 作者反驳依赖编排器或“AI 记忆框架”自动压缩总结对话的做法：自动压缩必然丢失关键工程细节，隐式状态早晚腐烂走样，也解决不了多异构 Agent 对齐。
- 提出的心智模型：把每个 Agent 当成“患有失忆症的顶级天才”，推理强、编码快，但新开窗口就对项目前因后果一无所知。人的核心工作是替它补齐外置记忆。
- 最精简起步组合：一部全局“项目宪法”（根目录 `AGENTS.md`）+ 一套可索引的 Issue / 伴生文档记录体系。Issue 按场景细化沉淀为四类：Idea 头脑风暴与可行性推演、ADR（架构决策记录，记清拍板内容及淘汰其他方案原因）、疑难 Bug / 线上问题排查与根因闭环、测试计划与验证结论。
- 根目录 `AGENTS.md` 声明采用 **Spec-Anchored（规格锚定）** 开发模式，约定所有规格设计、架构决策和 Issue 沉淀到伴生文档站并规定索引与读写方式。作者将其称为计算机科学经典的“黑板模式（Blackboard Pattern）”：代码库与伴生文档站是永远在线的公共黑板，`AGENTS.md` 是黑板说明书。
- 接力方式：Codex 跑完上半场，按规矩把设计变更、测试结果与遗留问题写回伴生文档站锚点；随后切到原生 Claude Code 或 Antigravity（Gemini）接手下半场或发起对抗式 Review，无需进程通信或第三方调度器。
- 作者提出的第一对齐原则：**己所不欲，勿施于人**——把 Agent 当成同事，当年希望 TL、Mentor 或同事交接怎样的需求文档与工作说明，今天就给 Agent 准备怎样的上下文。

### 实战案例：PGSTY Mimus 多仓库工程

- 项目为 PostgreSQL 19.x 内核分支 **Mimus**（`https://mimus.pgsty.com/`）。正文称让 PG 同时支持 TDE、多主复制、MySQL 方言与 SQL Server 线缆协议；首页配图 alt 与 caption 注明基于 PostgreSQL 19.x 统一底层数据，展示 PostgreSQL、MySQL、MSSQL、MongoDB、Redis、etcd、S3、Kafka 八种线缆协议卡片。
- 多仓库目录布局（作者指出跨多仓库工程正是单仓库 `git worktree` 编排器最难受的场景）：顶层 `~/mimus` 下包含 `AGENTS.md`、`docs/`（对外用户文档站，Oink）、`spec/`（内部研发规格与黑板，六栏：`core` / `idea` / `spec` / `arch` / `adr` / `ops`）、`mimus/`（PostgreSQL 19 内核主仓库）、`patch/`（含 `patch/series.json`）、`pg_tde/`（Percona TDE 扩展）、`pg_mysql/`（从 OpenHalo 提取的 MySQL 协议扩展）、`babelfish/`（SQL Server T-SQL / TDS 扩展）、`spock/`（pgEdge 多主逻辑复制扩展）。
- 配图 alt/caption 细节：顶层 `AGENTS.md` 第 43 行高亮“项目采用 spec-anchored 模式，规格跟着代码一起持续演进”；本地运行 `hugo serve` 实时监工（使用开源 Hugo 主题 Oink，原生 Markdown 并自动生成 `llms.txt`）；Mimus SPEC 伴生站首页追踪 **72 条 SPEC**，含 `IDEA-0001` 至 `IDEA-0017`（状态 `go` / `assessing` / `parked` / `killed`）、`SPEC-001` 至 `SPEC-032`、只追加不改写的 `ADR-0001` 至 `ADR-0020`。

---

## 二、《跪着向 AI 之神许愿，出不了下一个 VictoriaMetrics》（2026-12-25）

作者：冯若航（Vonng），发布日期 2026-12-25，页面 URL `https://blog.vonng.com/ai/pray-to-ai/`（Markdown 镜像 `https://blog.vonng.com/ai/pray-to-ai/index.md`）。

### 导火索与原帖摘录

- 2026-12-23，VictoriaMetrics 作者兼 CTO Aliaksandr Valialkin（`@valyala`）在 X 发帖（`https://x.com/valyala/status/2135641799796384028`），浏览量超过 **200 万**，引发大量嘲讽。
- `@valyala` 原帖要点："If you use AI for code generation because you believe it writes code better than you, there are bad news for you: you lost control of the code and you are quickly becoming useless as a software engineer." 他认可 AI 适合学习新代码库、跑实验、做一次性原型和当额外 linter，但反对替代大脑与软件工程技能（"The more you rely on AI for generating the code, the dumber you become as a software engineer."）。
- 评论区反应：Theo（`@theo`，`https://x.com/theo/status/2135994611537727789`）称这套话在 2024 年有说服力、放今天听起来像蠢货；`@JagTheHero` 称前沿模型早已超越人类、观点过时半年；`@aguerrieri` 称还在手写代码的人才是废物；立党（`@lidangzzz`，2026-12-25）发反串称民办三本文科宝妈在家远程给壳牌、埃克森美孚、波音写操作系统年入 4000 多万、程序员沦为“街边一条”。
- VictoriaMetrics 官方贡献指南实有公开的 **AI Policy**（`https://docs.victoriametrics.com/victoriametrics/contributing/#ai-policy`），允许用 AI 写代码、补测试、查问题且无需披露，唯一要求是提交者理解自己的改动并负责。作者指出 Valialkin 被抓着痛打的破绽在于第一句逻辑跳跃：从“觉得 AI 写代码比你好”直接跳到“失去代码控制权”。

### 作者自身用法（SILO）与工程开销

- 作者接手维护的 MinIO 分支 **SILO**（`https://silo.pgsty.com/`）在文中官网截图显示：**19,163,203 次 Docker 拉取**（近两个月月均超过 **800 万**）、**5,123 个 GitHub Star**、**26 份安全公告**、**57 个发布版本**、**852 个公开采用或引用项目**。
- 作者自述亲眼看过的 SILO 代码行数是 **0**（“一行没看”），重度依赖 Codex 与 Claude，并认同单论手打代码（Coding）绝大多数编码工作正在消失。
- 同时作者自报：维护 SILO 时比手写时代更严格执行设计文档、ADR 与差分测试；消耗的 Token 中**整整八成（80%）砸在了测试和验证上**，维护 SILO 依然占掉他大约**五分之一（20%）**的工作时间。

### VictoriaMetrics 生产体验 vs EsMetrics 单机跑分

- 探探时期生产经历（作者口述）：约 **5,000 万**条时间序列用 Prometheus 扛需要 **12 台 64 核 256GB 物理机**；换成 **3 节点 VictoriaMetrics** 轻松接住（甚至单台顶配物理机能扛），内存和磁盘占用降到原来的 **1/4**，查询性能提到原来的 **4 倍**。作者使用 VictoriaMetrics 七八年。
- AI 重写案例 **EsMetrics**（`https://github.com/softalink/esmetrics`）：2026 年 7 月出现，以 Claude 为主力工程贡献者，沿用 VictoriaMetrics 核心数据结构和算法用 Rust 重写。项目方自测单机跑分宣称：写入吞吐从 **373 万/秒**提到 **500 万/秒**，写入峰值内存从 **751 MiB** 压到 **179 MiB**，**10 类 TSBS 查询延迟**全线下降。
- 仓库截图标示的现实状态：**2 个 Star**、**1 个 Fork**、**5 次提交**，且已 **5 个月未更新**。作者以此对照：实验室单机跑分不能替代生产环境的存储格式兼容、集群分片稳定、海量边缘查询与十年兜底责任（同类提及 PGRUST）。

### Theo SQLite 案例与软件工程本能

- 2026-12-24，即开喷 Valialkin 前 **6 小时**，Theo 在 X 发帖（`https://x.com/theo/status/2135899342976512427` 与 `2135891929061863631`）复盘将 T3 Code 重度用户（样本为本人）的 SQLite 空间占用压减约 **80%**：
  - 原话摘录："Opus, Astra and Neon were unable to propose changes that made the wins we wanted here. The best they could do was ~30%, and it came with lots of compromises."
  - 为达到 80% 目标，Theo 亲自做的工作包括：深度分析空间占用、埋点加调试监控核对真实使用、亲自读代码（"Read code (yes really)"）、自己提假设、建测试环境验证、拿真实负载校准；期间 Opus 与 Astra 在“数据重要”与“看你数据后可以删”之间反复摇摆。
- Theo 随后在 Bluesky 回应称：差劲工程师搞 Vibe Coding，优秀工程师听起来像 Valialkin，顶尖工程师知道“只要清楚自己在干什么，就能借助 AI 把产出放大一百倍”。
- 汪源（`@wangyuanzju`，2026-12-25）在作者 X 帖下评论：“我们评价不了这个，因为软工已经深入到我们的骨子里了，所以我们没法体验没有软工会是什么结果”。作者顺此追问代际问题：老一代吃十几年踩坑攒下的品味（Taste）与判断力（Judgment）老本，若新人从第一天起把思考、调试、验证全外包，下一代扛事工程师的判断力从何而来。

### 两类软件分化与信任成本

- **轻验证应用软件**：小工具、展示页、独立游戏、一次性内部系统。看一眼即可验收、崩溃次日热修，AI 时代总成本大幅坍缩、数量爆发。
- **基础设施与核心系统**：数据库、存储引擎、操作系统、时序库、支付清算。验证成本、可靠性成本与长期兜底的信任成本占全生命周期绝对大头。
- **增速剪刀差**：AI 确实降低了单次验证成本，但代码生成速度膨胀得更快（从“十天写码两天验证”变成“十分钟吐出过去一年的代码量”），验证从配角变成卡死交付流程的决定性瓶颈。作者总结：“代码越来越便宜，信任依然昂贵”；真正用 AI 做出下一个 VictoriaMetrics 的，仍会是吃透软件工程并敢对生产兜底的工程师。
