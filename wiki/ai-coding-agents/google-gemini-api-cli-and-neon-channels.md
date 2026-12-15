# Google Gemini API CLI 与 AI Pro 四池 Neon 渠道

> Sources: GitHub google-gemini / google-antigravity 组织与仓库直读（gemini-api-cli 源码、gemini-cli README、迁移公告、Antigravity CLI 发布博客），2026-11-28 采集；Google 官方博客 Introducing Gemini 4 Neon，2026-11-18；Google AI Studio 官方文档（google-ai-plans、pricing、rate-limits、models、build-mode）与 gemini.google/subscriptions、Gemini Apps 帮助页、Antigravity 官方文档，2026-11-28 采集；Mag1cFall/AIStudio2API、CJackHwang/AIstudioProxyAPI、Mag1cFall/Gemini-Web2API、FarisHijazi/gemini-web-api、HanaokaYuzu/Gemini-API 社区项目文档，2026-11-28 采集；models.dev 模型页、enjoy.dev 八渠道对比（2026-11-20）、GitHub changelog（2026-11-18）与官方计费文档、Cursor 官方模型页、Kiro 官方模型页（2026-11-27），2026-11-30 采集；Gemini 网页池十个反代项目的星标与工具调用实现，2026-12-02 快照; Google AI Studio 账单与领取文档、Cloud Billing spend cap 文档、Gemini API 与 OMP 本机实测，2026-12-02；AI Studio rate-limits 文档、本机 Tier 1 rate-limit 页面与各模型定价页，2026-12-06；Google AI plans 文档、论坛 #199806/#210752 与本机 Pro 账户 Gemini 4 四型号元数据核对，2026-12-14；本机 AIStudio2API gemini-4-argon 下架 404 实测与 Mag1cFall/AIStudio2API Issue #414/#408，2026-12-15
> Raw: [gemini-api-cli 与三 CLI 谱系](../../raw/ai-coding-agents/2026-11-28-gemini-api-cli-and-three-clis.md); [Neon 渠道与四额度池](../../raw/ai-coding-agents/2026-11-28-ai-pro-neon-channels-and-quota-pools.md); [网页池社区逆向代理项目](../../raw/ai-coding-agents/2026-11-28-gemini-web-reverse-proxy-projects.md); [Pro 套餐权益目录](../../raw/ai-coding-agents/2026-11-28-google-ai-pro-benefits-catalog.md); [Opus 5.5 与 Neon 渠道及 OMP 接入证据](../../raw/ai-coding-agents/2026-11-29-google-ai-pro-opus55-neon-channels-omp.md); [Neon 订阅与非订阅渠道](../../raw/ai-coding-agents/2026-11-30-gemini-4-neon-subscription-channels.md); [Gemini 网页池反代项目对照](../../raw/ai-coding-agents/2026-12-02-gemini-web-reverse-proxy-ecosystem.md); [AI Studio Prepay、Spend Cap 与 OMP Google Provider 摘录](../../raw/ai-coding-agents/2026-12-02-ai-studio-prepay-billing-spend-cap-and-omp-google.md); [AI Studio 订阅每日额度与 rate-limit 页面语义](../../raw/ai-coding-agents/2026-12-06-ai-studio-daily-quota-and-rate-limit-page.md); [AIStudio2API 本机用量统计、Playground 额度面板核查、Gemini 4 四型号权限与 OMP Argon 配置（2026-12-14）](../../raw/ai-coding-agents/2026-12-14-aistudio2api-usage-quota-and-argon-omp-config.md); [AIStudio2API gemini-4-argon 下架 404 排查、目录缓存残留与 OMP 配置清理](../../raw/ai-coding-agents/2026-12-15-aistudio2api-argon-removal-404-and-omp-cleanup.md); [AI Studio 每日额度耗尽后的请求判定（2026-12-15）](../../raw/ai-coding-agents/2026-12-15-aistudio-daily-quota-429-smaller-request-research.md)
> Updated: 2026-12-15

## Overview

`gemini-api`（仓库 `google-gemini/gemini-api-cli`）是给 agent、脚本和 CI 用的无状态 Gemini API 命令行客户端，请求只走 `generativelanguage.googleapis.com`、只认 AI Studio 的 `GEMINI_API_KEY`，与 Antigravity 订阅后端和 Vertex AI 都没有关系。Google AI Pro 一份订阅实际拆成四个互不挤占的额度池（Antigravity 编程池、AI Studio 网页每日池、Gemini 聊天应用池、每月 $10 API credits），`Gemini 4 Neon` 在四个池子都有官方入口，且全都不对免费用户开放；两个网页池各有社区逆向代理可以转成 OpenAI/Claude/Gemini 兼容接口接进任意 coding agent，但其许可需按各服务条款分别核对。

## gemini-api-cli 的定位与端点归属

官方 AI Studio 文档对它的定位原文是「stateless, zero-dependency command-line client built for AI agents with shell access, scripts, and CI pipelines」，并写明「gemini-api is a stateless API client, not an interactive coding agent like `@google/gemini-cli`. You can run `gemini-api` inside any coding agent.」

仓库 2026-04-29 创建，4166 stars，Go 编写，Apache-2.0 许可，Speakeasy 生成的 CLI，当前版本 v0.5.0，官方标注 experimental beta、小版本间允许破坏性变更。源码 `internal/sdk/geminiapi.go` 的 `ServerList` 只有一项默认端点：

```go
var ServerList = []string{
	// Global Endpoint
	"https://generativelanguage.googleapis.com",
}
```

凭证只有 API key 与 OAuth access token 两类：缺 key 时的官方提示原文指向 `https://aistudio.google.com/docs/api-key`，生成客户端的凭证优先级注释写明「flag > env > keyring > config, API key on a tie」。自托管沙箱文档（`docs/self-hosted/README.md`）同样写明连的是 `generativelanguage.googleapis.com`；`GOOGLE_APPLICATION_CREDENTIALS` 只出现在自托管运行时清洗环境变量的黑名单里，防止宿主机服务账号密钥泄露进沙箱，默认请求路径不使用 Vertex AI。

计费与订阅完全分离：Neon 定价页写明「Gemini 4 Neon is not available on the Free tier」，Paid Tier 每百万 token 输入 $3.00、输出 $15.00、隐式缓存 $0.15（发布博客另记缓存输入折扣 95%，上下文窗口 1 million-token）。走这条通道的合规资金来源是 AI Pro 每月的 $10 Google Developer Program credits（见下文四池表）。

## 三条 CLI 谱系

`google-gemini` 组织（2024-02-29 创建，52 个公开仓库）同时容纳新旧两代交互式终端 agent，`google-antigravity` 组织（2025-11-04 创建，2 个仓库）是新一代终端所在。gemini-cli README 的官方对照表按使用资格划分三者：

| 命令 | 仓库 | 形态 | 使用资格（README 原文） | stars |
|---|---|---|---|---|
| `gemini` | google-gemini/gemini-cli（TypeScript） | 交互式终端 agent | Organizations with Gemini Code Assist Standard / Enterprise or Code Assist for GitHub on Google Cloud | 109240 |
| `agy` | google-antigravity/antigravity-cli（Go） | 交互式多 agent 终端 | free / Google AI Pro & Ultra accounts, or Google Cloud | 3187 |
| `gemini-api` | google-gemini/gemini-api-cli（Go） | 无状态 API CLI（not a coding harness） | agents (`agy`, Claude Code, Codex), scripts, and CI | 4166 |

2026-05-19 官方迁移公告宣布把消费级入口统一到 Antigravity：「On June 18, 2026, Gemini CLI and Gemini Code Assist IDE extensions will stop serving requests for Google AI Pro and Ultra, as well as those using it free of charge using Gemini Code Assist for individuals.」企业侧不变：「Gemini CLI will remain accessible via paid Gemini and Gemini Enterprise Agent Platform API keys.」`agy` 与 Antigravity 2.0 共用同一 agent harness，首次启动检测旧 Gemini CLI 配置并提供迁移勾选，`agy plugin import gemini` 把旧 extensions 转成 plugins。

## 与 Antigravity 的三向关系

1. **Antigravity 是 gemini-api 的宿主之一**：AI Studio 文档写明「It works with Antigravity, Claude Code, Cursor, and any standard shell environment」；`gemini-api install-skill --agent antigravity` 把内置 skill 装进 Antigravity，Gemini 官方 skills 也可以整体装进 `agy`（`agy plugin install https://github.com/google-gemini/gemini-skills`，该仓库 4772 stars）。
2. **Gemini API 内置 Antigravity 云沙箱 managed agent**：目录里的 `antigravity-preview-09-2026` 官方描述为「Linux sandbox with Bash, Python, Node, file ops, and web search」，用 `--body '{"environment": "remote"}'` 启动，按 API key 计费。
3. **gemini-api-cli 仓库自测用 Antigravity SDK 驱动**：`evals/harness-comparison` 用 `google-antigravity` Python 运行时（`driver/antigravity_driver.py`）spawn 一个「run_command as the only tool」的 agent，测量它多少次 shell 调用才能让被测 CLI 发出正确的 API 请求；对照对象是生成版 `gemini-api` 与手写参考实现 `reference/gemini-api-cli-poc`。

## AI Pro 的四个独立额度池

官方 plans 文档写明「Your Google AI plan daily quota applies only within the Google AI Studio web interface. Claimed Google Cloud credits apply to Gemini API requests made with a paid API key」；Gemini Apps 帮助页写明聊天池「Your limit refreshes every 5 hours until you reach your weekly limit.」四个池子的扣减互不挤占：

| 额度池 | 入口 | 刷新与扣费规则 | Neon 对免费用户 |
|---|---|---|---|
| Antigravity 编程池 | Antigravity App、`agy`、7 类 IDE 表面、人直接操作的 `agy acp` | 每 5 小时滚动刷新 + 周上限（与 Gemini 聊天池同机制） | 不可用 |
| AI Studio 网页每日池 | aistudio.google.com 的 Playground 与 Build 界面（Build mode 的 Code Assistant） | 「Daily allowances reset each day rather than using rolling windows」，官方只标 Higher quota，不公布固定数字；`/rate-limit` 页面显示的是 API 项目档位（未绑账单为 Free tier），不是订阅池剩余量 | 不可用（Free 只给 Hydrogen） |
| Gemini 聊天应用池 | gemini.google.com 网页与手机 App、Workspace 侧边栏、Gemini in Chrome | 免费版的 4 倍算力额度，每 5 小时刷新 + 周上限 | 不可用（Free/Plus 只给 Hydrogen） |
| 每月 $10 API credits | 领取后绑到付费 `GEMINI_API_KEY`，供 `gemini-api` CLI、OMP、OpenCode、Cursor 等第三方 agent | 「Each monthly grant lasts 12 months」；Prepay 账单先充 $5 激活；按模型 API 标准价扣减；按 Neon 单价扣减；Tier 1 限速每 10 分钟 $10 | 不可用（Neon 无 API Free tier） |

AI Studio 内的 Antigravity Preview 与 Deep Research 不享订阅额度，必须使用付费 API key，从已领取的 Cloud credits 扣（官方原文：`Google AI plans do not include subscription quota for agents like Deep Research or Antigravity Preview.`）。

`x-aistudio-g1-tier`（TIER0/TIER1/TIER2）是 AI Studio 网页链的档位请求头，由社区协议文档记录（见逆向代理一节），档位对应的每日具体额度官方仍未公布数字。家庭组共享 Antigravity 与 Flow 的同一池额度；月度 API credits 只发给主订阅账号，家庭组与 AI Plus 档没有资格。 Google One 可购买的 consumer AI credits 是另一套系统，不能在 AI Studio 使用，也不与 Cloud credits 重叠，不能当作这笔 API credits 的加购。

### AI Studio 每日池的按模型额度（2026-12-06 补）

> **Status: Outdated** (2026-12-06)
> 旧表述把 `/rate-limit` 面板当作订阅池每日额度的实时值来源。核对后该页面显示的是 API 项目档位（未绑账单时为 Free tier），订阅池没有余额面板，只有三档定性词与用尽提示；现行表述见本节。

2026-09-29 起每日额度改为按模型分别计算，公告原文：`we're adding daily usage limits for each model in the AI Studio playground... Limits are much higher for Google AI Pro and Ultra subscribers.` 用尽一个模型后可以换另一个继续。

时段重置点：Google AI Developers Forum 主题 187831 的工作人员回复写明为太平洋时间午夜。额度按累计 token 计量；撞线后较短请求能否通过，公开记录存在相反案例，详见 [Gemini 网页池额度：官方口径、社区估算与本机实测修正](gemini-web-pool-quota-measurement.md)（2026-12-15 查证）。

本机 Tier 1 项目过去 28 天的 rate-limit 页面快照（左侧为峰值，右侧为限额）：

| 模型 | RPD |
|---|---|
| Gemini 4 Neon | 67 / 无限制 |
| Gemini 4 Hydrogen | 17 / 10K |
| Gemini 3.8 Flash | 2 / 10K |
| Gemini 3.5 Flash Lite | 1 / 150K |
| Gemini 4 Live | 0 / 无限制 |

Neon 的 RPD 显示「无限制」有两条可核实事实：页面 RPD 列如此显示，且定价页写明 Free tier 不可用。至于原因是付费档按计费与 spend-based 限额约束，属推断，没有官方原文。

Tier 1 的其他约束：RPM 1,000、TPM 2,000,000、spend-based 每滚动 10 分钟 $10、月度账单上限 $250（账单账户级共享）。

订阅池本身没有余额面板：用尽时只提示等待重置、升级 Ultra 或绑定 API key，不显示剩余数值。

2026-12-14 复核官方 `google-ai-plans` 文档与本机 Pro 账户 `/v1beta/models` 目录，补充三条边界：

- **官方页面分工与 Ultra 试点**：`https://aistudio.google.com/docs/google-ai-plans` 明确 `/usage`、`/rate-limit`、`/billing`、`/spend` 四个页面只统计绑定 API key 的项目用量；网页每日额度仍只标 `Modest quota`（Free）、`Higher quota`（AI Pro）、`Highest quota`（AI Ultra）三档定性词，论坛主题 `#199806/9`（`2026-11-12`）、`#210752` 与 `#203148` 确认甚至在 `$99.99/mo` 的 Ultra 档也无网页池余量表。文档同时注明个人 AI Ultra 订阅者在固定 30 天试点期（至 `January 9, 2027`）享有面向合规第三方编码 agent 的额外月度额度。
- **Gemini 4 四型号在 Pro 档 Playground 的权限与元数据**：官方原文写明 `Gemini 4 Hydrogen is available on all plans, including Free. Gemini 4 Neon is available on AI Pro and AI Ultra. Gemini 4 Carbon requires AI Ultra in AI Studio, or a paid API key.` 本机 AI Pro 账户 `/v1beta/models` 中，`gemini-4-hydrogen`（`accessModes: null`、`paid: null`）、`gemini-4-neon`（`accessModes: [1, 3]`、`paid: true`）与 `gemini-4-argon`（`accessModes: [1, 3]`、`paid: true`）的 `channels` 均为 `["playground"]` 且可调用；`gemini-4-carbon` 的 `channels` 为 `null`、`accessModes` 为 `[1, 4]`，在 Pro 档 Playground 不可调用。其中 `gemini-4-argon` 的 `outputTokenLimit` 为 `32768`、`thinkingLevels` 为 `["LOW", "MEDIUM", "HIGH"]`（默认 `MEDIUM`），而 Neon 与 Hydrogen 的 `outputTokenLimit` 为 `65536` 且含 `EXTRA_HIGH`（默认 `HIGH`）；Neon 还比 Argon 多 `capability_code_48` 与 `code_assistant` 两项能力标记。由四型号 `accessModes` 与官方档位表对照可推断 `3` 对应 AI Pro 可用档位、`4` 对应仅 AI Ultra 可用档位（未查上游枚举定义）。

> **Status: Outdated** (2026-12-15)
> `gemini-4-argon` 已于 `2026-12-15` 从 AI Studio 下架（`Mag1cFall/AIStudio2API` Issue `#414` 确认）：本机同账号 2026-12-14 `23:20:34` 调用仍为 HTTP `200`，2026-12-15 `19:50:29`–`19:51:26` 连续 `12` 次调用全部收到上游 HTTP `404`（协议错误码 `5`：`Requested entity was not found.`），同期 `gemini-4-neon` 正常返回 HTTP `200`。Issue `#408` 作者评论提及 Vertex/GCP 文档标注该模型 Deprecated 日期为 `2027-10-13`，本会话未直查 Google 官方文档核验。

## Gemini 4 Neon 的官方渠道

发布博客（2026-11-18）的铺货原文覆盖四条线：「Gemini 4 Neon is rolling out today in the Gemini API in Google AI Studio, Gemini for business (via API and model dropdown), for paid Google AI Pro and Ultra subscribers in Google Antigravity, and for Pro and Ultra subscribers in the Gemini app.」按表面归类：

- **终端 CLI/TUI**：`agy`（`oauth-personal` 登录，模型可选 Neon 单选与 Orchestrator (Neon)）；`gemini-api` 与 OMP、OpenCode、Claude Code 等第三方 CLI 走 $10 credits 的 API key 通道。老的 `gemini` 自 June 18, 2026 起对个人订阅停服。
- **桌面与 IDE**：Antigravity App 与官方 IDE 扩展覆盖 VS Code、Visual Studio、Eclipse、JetBrains、Android Studio、Zed、Xcode；ACP 文档写明「Gemini models are available in every client. Third-party models are only offered to JetBrains IDEs (including JetBrains Air), Android Studio, Android Performance Analyzer, Zed, and Xcode.」非官方 IDE 的 ACP 客户端官方只开放 Gemini 模型。
- **网页**：AI Studio Playground/Build（付费 Pro/Ultra 的每日池）、gemini.google.com（Pro/Ultra 4 倍聊天池）。两处额度独立。
- **企业**：Gemini for business 的 API 与模型下拉；Fairwind Program 面向网络安全防御者另行发放。

## 非 Google 订阅渠道（2026-11-30 核对）

models.dev 收录的 28 个 provider 全部按量计费，以每百万 token 输入 $3.00、输出 $15.00 为主，没有 Neon 包月套餐。本次核对的订阅渠道中，含 Neon 的是 Google AI Pro（$19.99）、Ultra（$99.99 / $199.99）、GitHub Copilot Pro+（$39）与 Max（$100）。Cursor Premium（$30）官方原文为「Gemini 4 Neon is a third-party model, so it isn't part of the usage included with Cursor plans」，官方页区分两种扣费方式：The X Subscription 从 prepaid credit 按列表价扣费，legacy Cursor plans 从 Other Models pool 扣费。Enjoy 需在已有 Google 订阅之上另付，不卖 Neon；Kiro 官方模型页（2026-11-27）列出的 OpenAI、Anthropic、xAI、开源权重四类模型均无 Gemini。

Copilot 的 Neon 仅对 Pro+、Max、Business、Enterprise 开放，按每百万 token 输入 $3.00、cached $0.15、输出 $15.00 从 AI credits 扣费，1 credit = $0.01。个人档 Pro（$10）得 1,000 base + 500 flex credits，Pro+（$39）得 3,900 + 3,100，Max（$100）得 10,000 + 10,000；base 固定、flex 可变。额度每月 1 日 00:00:00 UTC 重置，不跨月累积。

## GitHub 官方第三方 agent 与 Copilot 订阅

Third-party coding agents 公开预览允许 Anthropic Claude 与 OpenAI Codex agent 使用既有 Copilot 订阅额度，消耗 AI credits 与 Actions minutes；两家模型列表都没有 Gemini。「Sign in with Copilot」的 Codex VS Code 扩展仅 Pro+ 与 Max 可用。

## 账号可用性待实测

本机 2026-12-02 已在 OMP 登录 Google AI Studio API key：`omp models refresh` 列出 66 个模型，含 `gemini-4-neon`；实测 `google/gemini-4-neon` 返回 402 `Your prepayment credits are depleted.`，同日稍后 `google/gemini-4-hydrogen` 正常生成回复。请求时刻的 paid balance 与 key 的账单关联未核对；余额、spend cap 与领取流程见 [Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界](google-ai-studio-prepay-billing-and-spend-cap.md)。

## 网页池逆向进任意 coding agent

社区逆向项目把两个网页池的私有网页协议转成标准 API。内部 RPC 域名与机制全部来自社区项目协议文档，非官方资料：

十个项目的星标、认证方式、工具调用实现与选型排序见 [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md)；本节只保留协议链路与额度归属。

| 池子 | 代表项目 | 底层机制（社区 protocol.md 原文） | 工具调用 | 额度归属 |
|---|---|---|---|---|
| AI Studio 网页每日池 | Mag1cFall/AIStudio2API（Go，:2048）；CJackHwang/AIstudioProxyAPI（Python + Playwright + Camoufox） | MakerSuite RPC `alkalimakersuite-pa.clients6.google.com/$rpc/...MakerSuiteService/<METHOD>`；三段 SAPISIDHASH 授权；SpiderMonkey 或 Camoufox 跑 WAA BotGuard proof | 网页链原生支持函数（GenerateContent RPC 原文含「文本、思考、函数、Google 工具」）；AIS tudioProxyAPI 提供 auto/native/emulated 三模式 | 订阅每日池 |
| Gemini 聊天应用池 | Mag1cFall/Gemini-Web2API（Go，:8007，README 已列 `gemini-4-neon` 与 `gemini-4-neon-task`）；FarisHijazi/gemini-web-api（Python，:8100，底层 HanaokaYuzu/Gemini-API 的 `gemini_webapi` 库） | `GET gemini.google.com/app` 取 `SNlM0e`；`batchexecute?rpcids=otAQ7b` 动态发现模型目录；生成走 `geminiweb-pa.clients6.google.com/v1/processSession`（WebChannel）；Cookie `__Secure-1PSID`/`__Secure-1PSIDTS` | 无原生函数调用，gemini-web-api 文档自述「emulated via prompt engineering」并提醒「less token-efficient and less rock-solid than a native function-calling API」 | 聊天池 5 小时/周额度 |

AIStudio2API 的 README 给出接 OMP、Claude Code、Codex、OpenCode、OpenClaw、Magpie 与 `agy`（`GOOGLE_GEMINI_BASE_URL` 指向本地代理）的现成配置；Gemini-Web2API 同样提供四协议（OpenAI、Claude、Gemini、Interactions）与 `agy` 接法。对 coding agent 而言 AI Studio 侧的网页链优于 Gemini 网页侧：前者原生函数调用，后者靠提示词模拟 JSON，复杂多工具回合需要重试。

两条工程风险与一条合规边界。工程上：Gemini-Web2API 协议文档记录了 `GPRiHf` 账号《使用限制政策》违规警告读取接口与 `www.google.com/sorry` 人机验证重定向，说明 Google 侧存在检测与拦截路径；访客会话输入窗口按免费层 32K tokens 计算，付费模型必须带有效 Cookie。合规上：抓取 Cookie 或绕过 BotGuard 将网页会话转成 API 属于第三方软件访问消费者服务，其许可需按各服务条款分别核对，Antigravity 条款第 6 条只确认适用于 Antigravity，封禁先例与官方指路的 API key 合规路径见 [Antigravity 第三方客户端政策、执行范围与计费边界](antigravity-third-party-policy.md)——官方建议的「Google AI Studio Gemini API key」正是 `gemini-api` CLI 所在通道。

## 证据边界

本次全部为官方文档、GitHub 仓库直读与本地 wiki 检索：未在本机部署任何逆向代理、未发起真实 API 调用、未登录任何 Google 账号。`Gemini-Web2API` README 明确列出 `gemini-4-neon` 模型 ID（可查证）；`AIStudio2API` 等其余项目经 `ListModels` / `otAQ7b` 动态拉取账号实时模型目录，Pro 账号在网页端有 Neon 权限时才可解析出该模型——此为机制推断，未一手实测。AI Studio 网页池与 Gemini 聊天池的内部 RPC 域名以社区项目协议文档为唯一来源。

## See Also

- [Google AI 套餐权益目录：Pro 相对免费与 Plus 解锁什么](google-ai-pro-plan-benefits.md) — Pro 捆绑权益全清单、AI credits 加购与 Antigravity 超额切换
- [Google Antigravity：套餐、模型、额度与地区](google-antigravity-plans-and-regions.md) — 档位表唯一权威：Neon 与 Orchestrator (Neon) 的 Pro 清单收录
- [Antigravity 第三方客户端政策、执行范围与计费边界](antigravity-third-party-policy.md) — 条款第 6 条、论坛官方回复与申诉路径
- [OMP Antigravity 认证与社区 API](../omp-auth/google-antigravity-auth-and-api.md) — `daily-cloudcode-pa.googleapis.com` 的 Code Assist 后端证据与假 429 观察
- [Antigravity Orchestrator 机制](antigravity-orchestrator-mechanism.md) — Orchestrator (Neon) 的规划/执行分工
- [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) — 十个项目的星标、认证方式与提示词级工具调用实现
- [Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界](google-ai-studio-prepay-billing-and-spend-cap.md) — 赠金激活条件、Auto-reload、spend cap 口径分歧与命令行边界
- [AIStudio2API 的账户状态与 Windows 远程续签](aistudio2api-account-state-and-pairing.md) — 额度可用与生成放行是两条校验路径
- [Gemini 网页池额度：官方口径、社区估算与本机实测修正](gemini-web-pool-quota-measurement.md) — 两个网页池的额度口径与本机实测下界
