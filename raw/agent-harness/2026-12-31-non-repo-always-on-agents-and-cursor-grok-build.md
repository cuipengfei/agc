# 非代码仓常驻 Agent 全景与 SpaceX 收购 Cursor 更名 Grok Build 摘录

> Source: Grok Official News (`https://grok.com/news/cursor-is-now-grok-build`, 2026-11-30); Cursor Official Blog (`https://cursor.com/blog/joining-spacex`, 2026-08-14); Reuters (`https://www.reuters.com/legal/transactional/spacex-buy-anysphere-60-billion-2026-06-16/`, 2026-06-16); SpaceX Form 10-Q (`https://newsfile.futunn.com/public/NN-PersistNoticeAttachment/7781/20261023/911_CSA_SEDAR_PLUS_NOTICE_RECORD_ID_2531502_en-us_0.pdf`); OpenAI Dots (`https://openai.com/business/dots/`); Microsoft Scout Blog (`https://www.microsoft.com/en-us/copilot/blog/2026/06/02/introducing-microsoft-scout-your-always-on-personal-agent/`, 2026-06-02) & Microsoft Learn Autopilot (`https://learn.microsoft.com/en-us/copilot/autopilot/overview`, 2026-11-24); Perplexity Teammates (`https://www.perplexity.ai/help-center/en/articles/2026102601-perplexity-teammates`, 2026-12-23 & `https://www.perplexity.ai/hub/products/teammates`); Traversal Workers (`https://www.traversal.com/blog/traversal-workers-are-now-generally-available`, 2026-09-02); Resolve AI (`https://resolve.ai/blog/agents-to-run-and-fix-your-software`, 2026-05-21); Paperclip (`https://github.com/PaperclipAI/paperclip`, `https://paperclip.ing/product/org-chart/`); 2026 年底多源横向对比 (`https://knowngood.sh/agents`, `https://pinggy.io/blog/proactive_ai_agents_compared/`, `https://aistacktracker.com/compare/ai-agents-compared/`, `https://resources.rework.com/tools/ai-agents/best-personal-ai-agents-2026`, `https://cnext.ch/en/guide/personal-agents/map`)
> Collected: 2026-12-31
> Published: 2026-05-21 to 2026-12-23

## 1. SpaceX 收购 Cursor 并更名为 Grok Build（与 Grok Bot 区分）

- **2026-06-16（Reuters 与 SpaceX Form 10-Q）**：SpaceX 签署协议以全股票交易收购 Cursor 母公司 Anysphere，隐含股权估值 $60 billion；Form 10-Q 披露会计口径收购对价为 $42.5 billion（部分在职股权转为归属期激励计入薪酬）。xAI 已于 2026 年 2 月被 SpaceX 收购。
- **2026-08-14（Cursor 官方博客）**：收购完成交割，Cursor 正式并入 SpaceX。
- **2026-11-30（Grok 官方公告 `Cursor is now Grok Build`）**：SpaceXSI 与 Cursor 的编码产品统一并入 **Grok Build** 品牌——Cursor 桌面应用变为 Grok Build desktop app，Grok Build TUI 成为配套终端产品并底层换装 Cursor 的 agent harness（保留第三方模型支持）；自 2026-12-07 起 Slack/GitHub/Linear/Jira 中的 `@Cursor` 改为 `@Build`。
- 统一后的 Grok 品牌矩阵明确区分五条产品线：
  - **Grok**：通用对话助手
  - **Grok Build**：面向开发者与企业团队的编码应用
  - **Grok Bot**：面向通用知识工作的 AI 队友（AI teammates for general knowledge work）
  - **Grok API**：语音、图像等 API 产品
  - **Grok Origin**：agent-first 代码仓库

## 2. 锚定「个人与账号」的常驻 Agent（2026 年底增量）

- **Claude Duet（Anthropic，2026-10-21 research preview）**：独立 iOS/Android/Web 应用，基于 Claude Opus 5.5，配专属云端 VM 与浏览器；发送早间简报、每几小时主动巡检已连接账号（覆盖 Claude Marketplace 超 6,000 个连接器/插件，如 Gmail、Slack、QuickBooks、Stripe、Gusto、Docusign、HubSpot、Shopify），仅在需要关注时发消息；付款支持 Stripe Link 虚拟卡与 Shop Pay；发消息、付款、签署、删除前展示计划等待确认，证券交易与账户间转账即使获批也拒绝；不接触用户明文密码与登录 token；包含在 Pro/Max 套餐内（美区候补优先）。
- **ChatGPT Dots（OpenAI，2026 DevDay）**：每个 Dot 有独立云端电脑与浏览器（也可连一台个人电脑），具独立记忆，可在对话关闭后推进持续性职责与定时任务，并能将工作委派给 ChatGPT Work 与 Codex 线程；企业版内置不可跳过的独立 **Auto-review** agent 校验敏感操作，并抗邮件/网页间接注入（非用户消息不赋予指令权）。
- **Microsoft Scout / Autopilot（Microsoft，2026-06-02 / 2026-11-24 Frontier preview）**：官方明确说明 Microsoft Scout **基于开源 OpenClaw 构建**（“powered by OpenClaw open-source technology”），向 M365 企业租户补齐独立 Entra 职场身份、专属邮箱/日历、专属云电脑与工作空间、Microsoft Purview 数据防泄漏与 Agent 365 治理；每人配一个 Autopilot，通过 Teams 一对一私聊汇报、请示与审批，敏感动作前先由自动审查对照用户请求放行或转人工批准。
- **Manus 2.0 / Cue（2026）**：Manus 2.0 提供常驻 Ubuntu Cloud Computer（命令行）与邮件/日历/Slack/Notion 触发的 Automations，支持 Parallel Tasks 与 Wide Research；同步推出的个人应用 **Cue** 为每个 Agent 配独立邮箱、电话号码、预算钱包与电脑。注：2026 年初 Meta 收购 Manus 被监管叫停，Manus 于 2026-09-01 宣布恢复独立运营，部分用户期间经历数据备份恢复或短暂断连。
- **OpenClaw 与 Hermes Agent（自托管补充）**：
  - OpenClaw（MIT，Node.js Gateway）接入 30+ 消息渠道，默认 30 分钟 heartbeat（无事回复 `NO_REPLY` 保持静默），支持多 Agent 独立访问配置与独立 Chromium 浏览器（需登录/2FA 时把标签页交还用户）。
  - Hermes Agent（Nous Research，MIT，Python Gateway）接入 20+ 消息渠道，支持 cron 与签名 webhook（无事响应含 `[SILENT]` 即跳过投递）、本地持久记忆、凭据过滤 MCP 与并行 subagent。
- **与 Cowork 类的边界**：Claude Cowork（Anthropic）与 Copilot Cowork（Microsoft）虽面向非编码知识工作并支持定时任务，但由用户发起、借用户本人权限在选定文件夹/应用中执行，没有独立身份和自唤醒巡检循环。

## 3. 锚定「团队知识工作岗位」的多 Bot 协作

- **Grok Bot（xAI / SpaceX，2026-08-11 beta）**：多个具名 Bot 各有角色、记忆与偏好，**共享账户下同一台云端电脑的文件、浏览器会话与登录态**（官方提醒勿将不同 Bot 视为安全边界）；Bot 间可直接互发消息、进群聊并交接工作；支持定时（最小 5 分钟）及 Slack `@`、GitHub、Linear、Sentry、PagerDuty、专属邮箱和 Webhook 触发，演示一次可存为 routine。
- **Perplexity Teammates（2026-10 research preview，2026-12-23 文档）**：基于 Perplexity Computer，给每个 Teammate 赋予长期职责（盯指标、分拣 Bug、市场调研、截止期剩 72 小时自动催办）与独立桌面/浏览器；接到大目标后自动拆任务、**为并行子任务各拉起带独立电脑的 Agent**、按任务选不同前沿模型；同 Project 内多个 Teammate 共享文件与指令并互相发消息，可接入 Slack/GitHub/Linear。

## 4. 锚定「线上生产系统与告警流」的主动式 AI SRE

- **Traversal Workers（2026-09-02 GA）**：分为 **Incident Workers**（GA）与 **Alert Workers**（Public Beta），原生常驻 Slack 与 Microsoft Teams 事故/告警频道；无需配置或 `@` 提及，基于因果搜索引擎与生产世界模型自主决定何时介入并端到端查根因，默认偏沉默只在有价值发现时发言；Alert Worker 持续去重并只推真正新颖异常，支持用自然语言下达值班规则。
- **Resolve AI（2026-05-21 发布）**：面向大规模企业生产告警（文中举 Zscaler 月均超 150,000 条告警、DoorDash 根因排查提速最高 87%），提供 on-call 初筛路由、多领域专长 Agent 并行验证假说收敛根因的共享 Workbench，以及按计划或部署/告警事件持续巡检生产健康度的后台常驻 Agent。

## 5. 锚定「整家公司经营」

- **Paperclip（MIT）**：定位 “Manage business goals, not pull requests”，将 CEO、CTO、工程、设计、市场、内容运营等跨职能 Agent 统一编入公司组织架构图，连同 CRM/内容发布连接器、月度预算、Heartbeat 唤醒与人类 Board 审批门管理业务目标。
- **Atlassian Teamwork Graph + AMP**（已见本仓专文）：锚定覆盖 70% 非研发团队的企业协作图谱，通过统一 Agent 身份与 Jira/Confluence/Loom 协作层把研发与业务代理统一治理。
