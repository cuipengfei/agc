# AWS Quick 免费号 Opus 穷尽查证原始记录（2026-12-27）

> Source: 本会话 2026-12-27 内的证据采集：本机 `/home/cpf/code-inside/aws-quick2api` 源码、git 历史与 usage-ledger.json 直读；GitHub API 直查（kuk-888/aws-quick2api、httpdone/magpie-aws-quick 等）；AWS 官方文档与公告直读；中英文社区与反方检索记录。
> Collected: 2026-12-27
> Published: Unknown

## A. 本机直读事实

- 本机 HEAD `76aaf890fe9fb0590d30ca369fa6637ba854cbce`，提交时间 2026-12-19 10:56:28 +0800，对应 v0.1.47。
- GitHub API 直查：远端 `main` 为 `76aaf890fe9fb0590d30ca369fa6637ba854cbce`，`pushed_at` 为 2026-12-19T02:57:01Z；`updated_at` 为 2026-12-26T05:15:20Z（仓库级更新时间；本次具体触发事件未确认）。
- 远端分支：`main`、`beta/v0.1.32`。最新 release 为 v0.1.47（2026-12-19T02:57:03Z）。
- `usage-ledger.json` 中 `quick-balanced` 最近 30 条请求路由为 `claude-sonnet-5`；`quick-fast` 路由为 `claude-haiku-5-5`；`quick-smart`、`quick-opus55` 路由为 `claude-sonnet-5`；`quick-advanced` 无路由记录。
- `src/services/model-catalog.ts`：`quick-fast` 的 `thinkingEffort` 为 `off`，无 `effort` 参数；`quick-balanced`、`quick-smart`、`quick-advanced` 带 `effort` 参数（values 含 low/medium/high/max）。
- `src/core/stream/stream-error-classifier.ts:115-121`：在前置错误分类未命中时，当 `agentMode === "advanced"` 且上游 `turn_fatal === true` 时，网关本地构造 403 `model_not_available` 错误，文案为 "AWS Quick Advanced mode is not enabled on this account."。此为网关自行生成的分类，不是 AWS 原始 HTTP 状态。
- `src/aws-quick/oauth-qbs.ts:277-284`：`QuickAccountCapabilities` 含 `advancedModeEnabled`、`dynamicModelSlotsEnabled`、`autoModeEnabled`、`perChatModeEnabled`，由网关从 `get_settings` 响应解析。
- kuk-888 commit `1fed00d`（2026-12-03）：首次上线 task lane（`scheduled-*` 通道）；该提交的 `docs/task-lane-opus55.md` 称 `task_stream` 通常实测到 `us.anthropic.claude-opus-5-5`。
- commit `81dbb21`（2026-12-09）README 表格：`quick-balanced` 对应 `claude-sonnet-5-5`（主力推荐）；`quick-smart` 对应 `claude-sonnet-5`（试用号默认）/ `opus-5-5`（视订阅）。
- commit `40d8699`（2026-12-18，v0.1.44）README：删去「支持 Sonnet 5.5 与实验性 Opus 5.5 任务流通道」的表述，改为「底层模型由 AWS Quick 服务端动态路由并支持实时观测」。
- commit `0e02b69`（2026-12-15）：删去 `scheduled-anchor.ts` 中 `monitor` 锚点的类型与 `TaskLaneAgentType` 相关逻辑，同时保留 `LEGACY_MONITOR_MODELS` 的旧名识别；commit `772958d`（2026-12-15 上午）新增 monitor 锚点选项。

## B. GitHub 直查事实

- [kuk-888/aws-quick2api issue #33](https://github.com/kuk-888/aws-quick2api/issues/33#issuecomment-7840811086)（维护者回复，2026-12-18）：称当天上游路由策略调整，多数档位切到 `claude-sonnet-5`；v0.1.44 上线原生 Outpost MCP 工具引擎。
- [issue #34「opus 5.5 is close」](https://github.com/kuk-888/aws-quick2api/issues/34)（2026-12-22 创建）：正文称「most of the model routes seem to be unable to route to opus 5.5 anymore」；评论 2026-12-26 一条「me too」。
- [httpdone/magpie-aws-quick issue #66](https://github.com/httpdone/magpie-aws-quick/issues/66)（2026-12-23 前后）：参与者称只剩 Haiku 5.5 与 Sonnet 5；套餐与原始模型日志未给出。
- [httpdone/magpie-aws-quick issue #23](https://github.com/httpdone/magpie-aws-quick/issues/23)：维护者称 Lite 免费试用账号 `advanced` 报错，`smart` 正常；依据桌面端权益位 `advancedModeEnabled` 判定为按套餐门控；0.1.15 版改为透明降级到 smart。
- httpdone/magpie-aws-quick `PROTOCOL.md`（a4d7eff，2026-12-25）：`agent_mode` 取值 `fast|balanced|smart|advanced`；`turn_usage` 含 `resolved_model_id`、`served_model_id`；`getAvailableEntitlementUnits` 返回 `subscriptionMetadata{subscriptionType, freeTrialMetadata{status, expiryDate}}`。
- 最近更新仓库（GitHub 直查 pushed_at）：lingion/magpie-aws-quick-native 2026-12-27T00:03:25Z；httpdone/magpie-aws-quick 2026-12-25T05:53:19Z；Jinxuans/AWS-Quick2API 2026-12-20T21:06:40Z（updated_at 2026-12-26）；xkatld/quickwork2api 2026-12-20T12:57:50Z；Trash-Makers/awsquick-2api 2026-11-24T18:40:02Z；jinrun888/quick-gateway 2026-11-26T14:30:11Z；zjwlmq/aws-quickwork-2api 2026-11-26T07:04:34Z（此仓库为 GraphQL 直查结果）。
- 全站 `gh search code "cloud.default.smart"`：仅命中 kuk-888/aws-quick2api `src/aws-quick/types.ts`。
- 全站 `gh search code "plato.ai.aws.dev" opus`：可见截断输出包含 httpdone/magpie-aws-quick 的 `PROTOCOL.md` 中英文版。
- 全站 `gh search code "SpaceNeedleConversationService" opus`：0 命中。
- 全站 `gh search code "task_stream" "scheduled-"`：GitHub 返回 503（too many shards failed），未完成。

## C. AWS 官方文档与公告直读

- 定价页 https://aws.amazon.com/quick/pricing/ ：Free $0/用户/月，列出聊天、Research、Flows、个人 Spaces、桌面应用；Plus 年付折算 $20/月、月付 $25/月；Max 年付折算 $100/月、月付 $125/月；组织 Essentials / Professional / Enterprise 分别 $3 / $20 / $40 每用户月，另收账户每月 $250 基础费。页面未列出任何 Claude Opus 型号。
- FAQ https://aws.amazon.com/quick/faqs/ ：Free 为单用户免费访问大部分功能；每个新注册账号获 30 天 Plus 试用；试用结束后可选择继续 Plus 或转 Free。FAQ 的桌面问答只列 Plus、Professional、Enterprise，与定价页「Free 含桌面应用」存在冲突。
- 独立账户计划 https://docs.aws.amazon.com/quick/latest/userguide/standalone-plans.html ：Free、Plus、Max 三档；新账号获 30 天 Plus；未披露底层模型。
- 聊天指南 https://docs.aws.amazon.com/quick/latest/userguide/chat-in-aws-quick.html （2026-12-16 章节重组）：列出 Fast、Balanced、Smart 三档；Balanced 与 Smart 可调 Thinking，Fast 不使用扩展推理；Smart 消耗额度更快；未指定 Claude Opus；未列出 Advanced 或 Auto 作为当前聊天响应模式。
- Research 指南：Fast / Deep 两种研究模式，典型时长约 4–7 分钟与 20–30 分钟；未指定模型。
- 架构文档 https://docs.aws.amazon.com/quick/latest/userguide/security-privacy-and-architecture.html ：各客户端连接同一 agent runtime，runtime 调用 Bedrock 托管模型；未披露路由规则。
- Automate 自定义 Agent：可配置自有 Bedrock 模型 ID；属于组织侧 Automate 路径。
- AWS 公告 https://aws.amazon.com/about-aws/whats-new/2026/12/claude-sonnet-opus-5-6-aws/ （2026-12-21）：Claude Opus 5.6 与 Sonnet 5.6 上线 Amazon Bedrock 与 Claude Platform on AWS；未提及 AWS Quick。
- AWS 博客（2026-11-19）：全球亚马逊主卖家账号持有人可在 2026-12-31 前领取一年 Plus。
- AWS Activate 条款（2026-01-22 更新）与一般积分条款（2026-09-24 更新）：一般积分默认排除 Marketplace 第三方模型用量，Activate 符合条件的初创企业可用于 Bedrock 第三方模型 Marketplace。

## D. 社区实测（二手，标注用户自述）

- 2026-11-22 希希 AI 实验室：新号 30 天试用期 Web Smart 菜单显示 Opus 文案；作者称看不到版本号；测试数字注明来自 11-21。
- 2026-12-04 NodeLoc 帖：自称桌面 Smart 使用 Opus 5.5；原帖同时推广中转；其后回复称「现在不给 opus 了」。
- 2026-12-18 Magpie issue #66 参与者：自称 Smart 与 Balanced 均为 opus5；同一人 12-23 称只剩 Haiku 5.5 与 Sonnet 5；另一人称经常路由到 Sonnet 5。无套餐与日志。
- 2026-12-20 日本用户试用记录（note.com）：试用 12-25 结束；Web 端仍见 Opus 级提示；作者称无法判断实际模型。
- 2026-12-26 CoreCode 模型目录：列出 AWS Quick Opus 名称；商业中转自述，有销售利益，无上游日志。

## E. 反方查询记录

| 工具 | 完整 query | 返回数 | 结论 |
| --- | --- | ---: | --- |
| web_search | "AWS Quick" "opus" "还能用" after:2026-12-15 | 10 | 仅资源站与转发声称，无带日志的近期 Free 实测 |
| web_search | "AWS Quick" "opus" "free" "working" after:2026-12-15 | 10 | 混杂旧闻，无近期纯 Free 成功验证 |
| web_search | "quick.aws.com" "opus" "bypass" after:2026-12-15 | 10 | 无有效绕过证据 |
| web_search | "AWS Quick" "试用" "Plus" "opus" after:2026-12-15 | 10 | 优惠聚合页，无模型日志 |
| web_search | site:docs.aws.amazon.com/quick "Plus" "trial" "Opus" 2026 | 5 | 无试用含 Opus 的明文 |
| web_search | site:aws.amazon.com/quick "Free" "Claude Opus" 2026 | 2 | 定价页无 Free 含 Opus 的明文 |
| github search_issues | opus updated:>=2026-12-18（kuk-888/aws-quick2api） | 1 | 仅 #34 失败报告 |
| github search_issues | opus updated:>=2026-12-19（magpie / Jinxuans / lingion / DaBinBinah / kilbertert / jasonxu114514） | 各 0 | 无近期成功报告 |
| github search_prs | opus updated:>=2026-12-19（kuk-888 / httpdone / Jinxuans） | 各 0 | 无新 Opus PR |
| github search_commits | opus committer-date:>=2026-12-19（5 个活跃仓） | 各 0 | 无提交说明命中 |

## F. 未覆盖项

- 未登录官方网页版对 Quick Research（Deep Research）与 Quick Flows 做实测抓包。
- 未查看当前账号在服务端下发的 `subscription_type`、`free_trial_metadata`、`model_slots`。
- Tavily 搜索返回 432 配额错误；X 原帖受登录墙阻挡。
- 未穷尽全部公开 fork 与私有仓库。
