# HumanLayer 并入 Factory、Hosted 关停与两家 GitHub 组织演进核查摘录

> Source: Factory 官方新闻流与公告（https://factory.com/news/humanlayer、https://factory.com/news/5-billion-valuation、https://factory.com/news/series-c、https://factory.com/news/series-b、https://factory.com/news/rss）；HumanLayer 博客与关停公告（https://www.hlyr.dev/blog/humanlayer-joins-factory、https://www.humanlayer.dev/shutdown）；Y Combinator 档案（https://www.ycombinator.com/companies/humanlayer）；AI Engineer 人物页（https://ai.engineer/speakers/dex-horthy）；Dex Horthy LinkedIn 原文（https://www.linkedin.com/pulse/why-software-factories-fail-dexter-horthy-ttxae）与演讲页（https://ai.engineer/talks/Ib5GBkD555M-why-software-factories-fail）；GitHub API 实时快照（2026-12-27）
> Collected: 2026-12-27
> Published: 2026-12-23

## 一、HumanLayer 公司历程、Dex Horthy 时间线与 Hosted 关停

- **成立与 YC 批次**：Y Combinator 官方档案将 HumanLayer 成立年份（Founded）列为 **2023**，批次为 **Fall 2024**，Team Size 为 2，Status 已标为 Acquired。AI Engineer 人物页记载 Dex Horthy（全名 Dexter Horthy）以**独立创始人（solo founder）兼 CEO** 身份进入 YC Fall 2024 批次，最早从在 Agent 执行删库 SQL 等高风险操作前插入 Slack/Email/SMS 人工审批起步；此后与后来加入的联合创始人 Kyle Mistele 一同推进（未在已读页面中查到 Kyle 加入的确切月份）。
- **方法论与产品三阶段**：
  - 2024 年：HITL 人工审批 API/SDK；访谈超百名开发者后发现团队普遍自写编排流程，单独接入审批 API 改造成本高。
  - 2025-04-03：发布《12-Factor Agents》（`https://www.humanlayer.com/blog/12-factor-agents`）并率先使用「Context Engineering」一词。
  - 2025-07 至 2025 年底：尝试全无人（lights-off）写代码，线上故障排查暴露维护失控，年底决定推倒重建 workspace；2025-08 发布 Research / Plan / Implement（RPI）工作流。
  - 2026-07-23 / 2026-07-25：AI Engineer 发布 Dex 在 World's Fair 2026 的演讲录像《Why Software Factories Fail》（`Ib5GBkD555M`）；2026-07-25 在 LinkedIn 发表同名文章（2026-09-18 在 X 发帖分享录像并作补充更新）。
  - **2026-10-23**：Dex 与 Kyle 以 **Apache 2.0** 协议开源重写的 HumanLayer 核心（桌面/Web 应用、session runner 与同步服务，内部代号 Riptide）。
  - **2026-11-04**：Factory 宣布收购 HumanLayer（交易金额未披露），Dex 与 Kyle 加入 Factory 担任技术团队成员（Member of Technical Staff）；公告提到 HumanLayer 当时有数百名日活用户，合并后将把多人任务/Workstreams、计划与设计文档行内协作及实时会话 diff 接入 Factory。
- **Hosted HumanLayer 关停与用户善后**（2026-12-02 更新公告）：
  - **2026-12-04（周五）**：托管版 HumanLayer（Web 应用、API、桌面同步）正式关闭，无法登录。
  - **2026 年底前**：删除全部客户数据与备份。
  - 数据导出：`bunx @humanlayer/cli@latest` 导出任务、文档、计划与会话记录。
  - 退费：停止计费并取消全部付费订阅，向付费用户退还 **3 个月以上**订阅费。
  - 开源维护：代码保留在 `github.com/humanlayer/humanlayer`（Apache 2.0），可通过 `/self-host-humanlayer` 自行部署；两人不再全职开发，但继续处理社区 PR。

## 二、Factory（Factory AI）融资历程与 2026 年底并购潮

- **创立**：2023 年在旧金山由 Matan Grinberg（理论物理 PhD）与 Eno Reyes（前 Hugging Face / Microsoft 数据科学家）创立；GitHub 组织 `Factory-AI` 建于 **2023-04-17**。
- **公开融资与估值记录**：
  - 2023-11：500 万美元种子轮（Sequoia 等）。
  - 2024-06：1,500 万美元 Series A，估值 **1.2 亿美元**。
  - 2025-09-25：5,000 万美元 Series B，估值 **3 亿美元**（NEA、Sequoia、J.P. Morgan、Nvidia 等）。
  - 2026-04-16：1.5 亿美元 Series C，估值 **15 亿美元**（Khosla Ventures 领投，Sequoia、Blackstone、Insight Partners、NEA 等）。
  - 2026-09-15：2 亿美元新一轮融资，估值 **50 亿美元**（Blackstone、Khosla Ventures、Sequoia Capital 等）。
- **2026 年 10–12 月密集发布与 5 笔收购**（取自 `https://factory.com/news/rss`）：
  - 2026-10-09：收购 **Mentlio**（智能 Token 分配）。
  - 2026-10-12 / 10-14：推出 Droids 沙箱集群与 OpenCompute。
  - 2026-10-29：发布 **Droid 1.0: Building a Frontier Harness**。
  - 2026-10-30：收购 **Typedef**（将数据上下文引入软件工厂）。
  - 2026-11-04：收购 **HumanLayer**（多人协作控制面与 Workstreams）。
  - 2026-11-10 / 11-12 / 11-18 / 11-30：发布 CVE Remediation、Cyber Defense Network、扩展与微软合作、携 KDDI/Sakana AI 拓展日本市场。
  - 2026-12-17：发布 **Autoresearch in Factory Workstreams**（`factory.com` 顶栏标明 `Latest Release: WORKSTREAMS`）。
  - 2026-12-21：收购 **AutoComputer**（Sovereign Intelligence）。
  - 2026-12-23：收购 **Composite**（Scaling Computer Use for Droid）。

## 三、GitHub 组织与仓库现状快照（2026-12-27 GitHub API）

两家组织目前均保持独立、未合并也未归档。

### 1. `github.com/humanlayer`（建于 2024-08-03，28 个公开仓）

- `humanlayer/12-factor-agents`：27,809 stars，2,091 forks，代码 Apache-2.0 + 内容 CC BY-SA 4.0，pushed 2025-09-21。
- `humanlayer/humanlayer`：13,086 stars，1,113 forks，Apache-2.0，created 2024-08-05，pushed **2026-12-20**，archived=False。
  - 关键近期变更：**PR #1179**（`riptide-api starts without integration keys`，2026-12-03 合并）降低了无外部凭据自托管门槛；2026-12-20 Dex 合并社区 PR `#1209`（修复 CodeLayer Codex effort 校验）。GitHub Releases 仍停在 2026-02-27 的 `nightly-0.1.0-nightly-20260227142452`。
- `humanlayer/skills`：6,181 stars，MIT，pushed **2026-11-01**（`rpi` 1.1.0）。
- `humanlayer/advanced-context-engineering-for-coding-agents`：2,884 stars，无显式许可，pushed 2026-10-16（含 `wsff.md`）。
- 其余 2026 年下半年开源仓：`agentcontrolplane`（540 stars，2025-07-02）、`fold`（193 stars，MIT，Effect-TS 原生 Agent 核心/TUI，pushed 2026-10-23）、`effect-machine`（94 stars，MIT，2026-10-03）、`effect-channels`（49 stars，MIT，2026-10-16）、`humanlayer-pi`（43 stars，2026-10-06）、`humanlayer-opencode`（17 stars，2026-10-06）、`agentlayer`（14 stars，MIT，2026-12-08）、`mcp-cli`（9 stars，2025-11-26）。

### 2. `github.com/Factory-AI`（建于 2023-04-17，24 个公开仓）

核心产品（Droid CLI、云端 Harness、沙箱集群、Workstreams）闭源分发；公开仓覆盖文档、插件、SDK、治理范例与评测基准：

- `Factory-AI/eslint-plugin`：301 stars，Apache-2.0，pushed 2026-09-30（脱敏开源的自定义 lint 范例，README 注明全部代码由 AI 生成，官方建议借鉴思路自建规则而非直接导入）。
- `Factory-AI/factory`：144 stars，created 2026-07-29，pushed 2026-12-16（**非 Droid 源码**，根目录仅含 `.factory/`、`.github/`、`README.md`、`docs/`，为文档站与 CLI 安装入口；2026-11-20 与 12-16 提交显示 Factory 内部由 `Factory: remote-delegations` 执行 PR 风险评估并自动批准低风险变更）。
- `Factory-AI/factory-plugins`：137 stars，无显式许可，pushed **2026-12-26**（官方插件与 skill 市场，含 `code-review`、`core`、`debugging`、`droid-control`、`droid-evolved`、`security-engineer`、`typescript` 及 `no-use-effect`、`ban-type-assertions`、`fix-knip-unused-exports`、`security-review` 等 skills）。
  - 关键变更：**PR #82**（2026-11-05，收购 HumanLayer 次日）在 README 停止接受外部插件投稿，改为 Factory 官方自建自维护；**PR #87**（2026-12-15）移除 `autoresearch` 插件，两天后 2026-12-17 该能力转正发布进核心产品 Factory Workstreams。
- `Factory-AI/migrate-post-quantum`：130 stars，MIT，created 2026-12-03，pushed 2026-12-15。
- `Factory-AI/droid-action`（74 stars，pushed 2026-12-24）、`Factory-AI/droid-code-review`（56 stars，MIT，pushed 2026-12-11）。
- `Factory-AI/droid-sdk-typescript`（44 stars，pushed **2026-12-21**，最新 commit `fix: archive the workstreams an example started` 出现 Workstreams 集成）、`Factory-AI/droid-sdk-python`（9 stars，Apache-2.0，pushed 2026-12-22）。
- `Factory-AI/legacy-bench`（24 stars，Apache-2.0，pushed 2026-12-11）、`Factory-AI/vfs`（23 stars，pushed 2026-12-11）。

## 四、AIE Code Summit 关联背景（`ai.engineer` 官方档案）

- 主办方为 AI Engineer（运营主体 Software 3.0 Inc.，由 Shawn "swyx" Wang 与 Ben Dunphy 于 2023 年联合创立），区别于夏季数千人综合大会 AI Engineer World's Fair（2026 年近 7,500 人），Code Summit 为申请制（application-only）Coding Agent 专项峰会。
- 首届 2025-11-19 至 2025-11-22 纽约（约 800 人、40 场演讲，含 swyx《No More Slop》与 Dex《No Vibes Allowed》）；第二届 2026-11-10 至 2026-11-12 旧金山（Hilton Union Square，闭幕演讲发布《No AI Slop Manifesto》）；第三届规划 2027 年 12 月。
