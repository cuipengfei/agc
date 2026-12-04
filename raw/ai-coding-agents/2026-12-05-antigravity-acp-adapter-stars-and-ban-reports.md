# Antigravity ACP 适配器星标快照与封号报告汇总

> Source: GitHub REST API 仓库元数据与 Issue 搜索（2026-12-04 快照）；Tavily 检索与抓取（Google AI Developers Forum `199753`、`200934`、`199916`、`199966`，`can1357/oh-my-pi` Issues `#18499`、`#19222`、`#19303`、`#19343`、`#19526`，`jotafurtado/omp-antigravity-fix` README，`antigravityban.com`），2026-12-04 采集
> Collected: 2026-12-05
> Published: 2026-12-04

## 1. GitHub 星标快照（2026-12-04 API 实测）

| 仓库 | Stars | 备注（Forks / Open Issues / 下载量） |
|---|---|---|
| `stablyai/orca` | 156,007 | ADE 多工作台 |
| `pingdotgg/t3code` | 89,224 | ADE 多工作台 |
| `can1357/oh-my-pi` | 40,510 | OMP 主仓 |
| `getpaseo/paseo` | 27,092 | ADE 多工作台 |
| `amElnagdy/delegate-skills` | 2,699 | `agy-delegate` 所在总仓 |
| `magpie-community/plugins` | 416 | Magpie 插件仓（含 `agy-cli` 与 `agy-tui`） |
| `zacbemis/pi-antigravity-acp-provider` | 134 | Pi 社区扩展；月下载约 4,552 |
| `system1970/opencode-antigravity-acp` | 57 | OpenCode ACP 插件 |
| `SenCha930511/omp-antigravity-acp-provider` | 12 | Forks 11；Open Issues 3；Pi 包页显示月下载 `6,848/mo` · `564/wk` |
| `alphastorm/omp-antigravity` | 11 | Forks 1；Open Issues 1；未上架 npm |
| `patlux/pi-antigravity-thin-client` | 6 | Pi 薄客户端；月下载 1,735 |
| `JoseGalRe/opencode-plugin-antigravity-acp` | 0 | OpenCode ACP 插件 |
| `jiridanek/agy-acp` | 0 | JetBrains / Zed Python ACP 适配器（仅 `GEMINI_API_KEY`） |

补充：`@estebanforge/pi-antigravity-bridge` 未查到对应 GitHub 仓库星数，npm / Pi 包目录显示月下载约 10.6k–11.7k。

## 2. 两个 OMP 社区插件仓库的封号报告扫描

- GitHub Issue 搜索（查询词 `banned OR suspended OR 403 OR "toS" OR "terms"`）：
  - `SenCha930511/omp-antigravity-acp-provider`：`total_count = 0`。
  - `alphastorm/omp-antigravity`：`total_count = 1`，命中 `#3`（`closed`，`docs: add the family brand, website, and reader-first documentation`），属于文档提交而非封号报告；唯一未关闭 Issue `#5` 为 API 名称 `antigravity-acp` 被 OMP 保留的报错。
- 正文与评论关键词扫描（`ban|suspend|403|tos|terms of service|封|停用`）：`SenCha930511` 命中的均为依赖更新说明、429 提示词拒收与历史重放诊断，未发现用户报告因该插件导致账号被封。注：循环拉取全部评论期间中途触发 GitHub 未认证 API 速率限制，因此完整评论扫描仅覆盖部分条目，已结合全部 Issue 标题列表核对；两个仓库均未开启 GitHub Discussions。

## 3. Google 官方论坛 199753（点名 `omp-antigravity-acp-provider`）

- 链接：`https://discuss.ai.google.dev/t/policy-question-omp-hosting-unmodified-antigravity-acp-for-one-user/199753`
- 标题：`Policy question: OMP hosting unmodified antigravity-acp for one user`
- 提问背景：提问者尚未安装插件，询问在个人 Google AI Pro 账号上使用 `oauth-personal` 通过 `omp-antigravity-acp-provider 0.1.43`（`SenCha930511/omp-antigravity-acp-provider`）在 Oh My Pi 中启动未修改的托管 `antigravity-acp` 二进制是否允许。
- 员工答复摘录（Tavily 抓取）：
  > do not recommend installing or signing in through `omp-antigravity-acp-provider` with consumer `oauth-personal`
  > **Questions 1 & 2 (OMP Harness vs. Direct ACP Clients):** While any interactive ACP client (such as Zed, JetBrains, Xcode, T3 Code, or a custom interactive UI) may launch the unmodified `antigravity-acp` / `agy acp` binary when a human directly drives the session, wrapping `antigravity-acp` as a model provider (`antigravity-acp/*`) inside a third-party coding agent harness like Oh My Pi (OMP) is not permitted on consumer `oauth-personal` plans
- 访问限制与时间边界：2026-12-04 直接请求 `199753.json` 返回空 `posts`，请求 `199753/print` 返回 `Page Not Found`（`Oops! That page doesn’t exist or is private.`），上述正文来自 Tavily 索引摘录而非整帖直读。该员工回复发布于 2026-11-12，早于 2026-12-01 条款第 6 条改写；改写后未见该帖更新结论。

## 4. 同类架构的邻近封号报告索引（OMP 内置 provider 与相关扩展）

- `can1357/oh-my-pi#19343`（`2026-11-15`，`antigravity-cli (ACP): consumer accounts suspended with 403 TOS_VIOLATION — fresh account banned on first request`）：单台 macOS 15 arm64 机器、omp `18.20.2`、managed `agy` `1.5.9`（ACP），10 个消费级免费 Google 账号中 5 个正常、1 个 `429 RESOURCE_EXHAUSTED`、4 个 `403 TOS_VIOLATION`（其中 1 个在首次请求即返回 403，零成功生成记录）。
- `can1357/oh-my-pi#19526`（`2026-11-17`，`[Account safety] Three accounts suspended in the same period after OMP-only use without a reverse proxy; improve antigravity-cli warnings and suspension handling`）：用户报告 3 个账号同期被停用，声明仅通过 OMP 直接登录使用，未使用反代、凭据共享网关或第三方中转，返回 `This service has been disabled in this account for violation of Terms of Service. Please submit an appeal to continue using this product.`。
- `can1357/oh-my-pi#19303`（`2026-11-14`）：OMP OAuth 使用后 Antigravity 服务在活跃开发会话中被停用的用户报告。
- `can1357/oh-my-pi#19222`（`2026-11-14`）：`[FYI] Antigravity account hit 403 PERMISSION_DENIED (TOS_VIOLATION) as of 2026-11-14`。
- `jotafurtado/omp-antigravity-fix`（亦见 `can1357/oh-my-pi#18499`）：该扩展用于解除 OMP 在 2026-11-14（`#19223`）对 `google-antigravity` 的暂停保护；作者本人收到 ToS 违规通知并被停用（后续经申诉恢复），项目现已在 npm 标记为 `deprecated`。

## 5. 停用范围与申诉口径摘录

据论坛 `200934`、`199916`、`199966` 与 `antigravityban.com` 摘录：
- 第 6 条触发的停用仅限制 Antigravity 访问，Gmail 与 Drive 等其余 Google 账号服务不受影响。
- 个人账号恢复需通过官方申诉表单提交一次，自动处理约需 48 至 72 小时（部分回复称 24 至 72 小时）且不发确认邮件，通过后下次登录自动恢复。
- 每个账号仅享有一次申诉恢复机会，再次违规将导致永久停用。

## 6. 证据边界

星标为 2026-12-04 GitHub API 实时结果；论坛 `199753` 直读受限（返回 404），员工答复摘录来自 Tavily 检索缓存；两个 OMP 插件仓库的评论全量扫描因未认证 API 限流未能全部拉完，零封号结论基于 GitHub Search API、全部 Issue 标题及已抓取正文。
