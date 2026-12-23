# Antigravity 第三方客户端政策、执行范围与计费边界

> Sources: Google Antigravity Additional Terms of Service，2026-11-22 查阅；Google 官方论坛 199753 员工回复（2026-11-12）与 202740 员工回复（2026-11-20）；Google AI Studio「Google AI plans」文档，2026-11-22 查阅；Google Antigravity FAQ 与 Gemini CLI 维护者公告（2026-02-27），2026-11-14 采集；网页池社区逆向代理项目文档（Mag1cFall/AIStudio2API、CJackHwang/AIstudioProxyAPI、Mag1cFall/Gemini-Web2API、FarisHijazi/gemini-web-api、HanaokaYuzu/Gemini-API），2026-11-28 采集；Google 官方申诉表单与论坛帖 198531／198824／199195／200934／128846／175916／205434／183563，2026-11-30 采集；can1357/oh-my-pi issues 478／18341／18499／19222／19303／19343／19526／21048 与 PR 18508；OpenClaw 14203／16684；Google Antigravity IDE extensions 博客（2026-08-20）；Enjoy 帮助页（2026-11-23 更新）；Google One 退款帮助页；Google Antigravity Additional Terms of Service 2026-12-01 改写版与 Varun Mohan 公告帖（https://x.com/_mohansolo/status/2127598572006744189），2026-12-02 直读；can1357/oh-my-pi PR 21239／21240 与 Issue 20891／19688，2026-12-02 直读；论坛帖 205083／208315 与 @rodydavis（2127794616963580208、2127794619060727866）、@_anshulr（2127669093193130109）、@GazeWindward（2127628097457373326、2127861794991493544）、@PatrickToulme（2127961134330184051）、@theo（2124266892991115362）、@LyalinDotCom（2118101995433156835）原帖，2026-12-03 直读；Google AI Developers Forum 207662（2026-12-01）与 205388（2026-11-25），2026-12-03 采集；Google Antigravity FAQ（`docs/faq.md`）与 Other editors (ACP) 文档（`docs/ide/extensions/acp.md`）、论坛帖 `204308/22`（2026-12-02）及 Magpie `agy-cli` Issues `#1563`/`#1800`/`#1824`/`#1943`，2026-12-03 直读；GitHub API 仓库元数据与 Issue 扫描（`SenCha930511/omp-antigravity-acp-provider`、`alphastorm/omp-antigravity`）及论坛 199753 摘录，2026-12-04 采集；can1357/oh-my-pi 封号 Issue 按日期检索，2026-12-06 采集; can1357/oh-my-pi Issue #21519 评论（2026-12-08）与关闭事件（2026-12-10）、`google-ai-ultra` auth/provider kdl, 2026-12-10；Google AI Studio「Use your Google AI Ultra plan in eligible coding agents」试点文档（https://aistudio.google.com/docs/google-ai-plan-in-other-apps）、Google AI 官方论坛 211712/211638/215759、can1357/oh-my-pi Issue #23253 与 PR #21239，2026-12-23 直读
> Raw: [政策与执行官方材料摘录](../../raw/ai-coding-agents/2026-11-22-antigravity-third-party-policy-enforcement.md); [FAQ 与 2026-02-27 封禁公告](../../raw/ai-coding-agents/google-antigravity-api-policy-2026-11-14.md); [网页池社区逆向代理项目](../../raw/ai-coding-agents/2026-11-28-gemini-web-reverse-proxy-projects.md); [Opus 5.5 与 Neon 渠道及 OMP 接入证据](../../raw/ai-coding-agents/2026-11-29-google-ai-pro-opus55-neon-channels-omp.md); [封号潮、申诉流程与第三方接入风险分级](../../raw/ai-coding-agents/2026-11-30-antigravity-ban-wave-and-third-party-risk.md); [条款改写：允许跨 harness 调用 AGY](../../raw/ai-coding-agents/2026-12-01-antigravity-terms-harness-update.md); [Gemini 网页池反代项目对照](../../raw/ai-coding-agents/2026-12-02-gemini-web-reverse-proxy-ecosystem.md); [agy 委派方案](../../raw/ai-coding-agents/2026-12-02-agy-harness-delegation-tools.md); [申诉进度口径与条款改写后公开信号](../../raw/ai-coding-agents/2026-12-03-antigravity-appeal-status-and-post-tos-signals.md); [12 月新政后历史封禁不自动解封与恢复后复发 403 案例](../../raw/ai-coding-agents/2026-12-03-antigravity-post-tos-reinstatement-and-reban.md); [官方 FAQ、ACP 文档与第三方客户端机制](../../raw/ai-coding-agents/2026-12-03-antigravity-faq-acp-docs-and-third-party-clients.md); [Magpie agy-cli 桥接与停用报告](../../raw/ai-coding-agents/2026-12-03-magpie-agy-cli-bridge-and-ban-reports.md); [OMP 社区 Antigravity ACP Provider 扩展机制与仓库记录](../../raw/ai-coding-agents/2026-12-05-omp-antigravity-acp-provider-extensions.md); [Antigravity ACP 适配器星标快照与封号报告汇总](../../raw/ai-coding-agents/2026-12-05-antigravity-acp-adapter-stars-and-ban-reports.md); [OMP 仓库 Antigravity 封号报告、近期 Issue/PR 与主分支状态](../../raw/omp-auth/2026-12-06-omp-antigravity-issues-bans-and-main-state.md); [OMP `google-ai-ultra` 白名单通道与 `antigravity-cli` 现状（2026-12-10）](../../raw/omp-auth/2026-12-10-omp-google-ai-ultra-and-antigravity-cli-status.md); [OMP antigravity-cli 合规时间线、19.8.11 与 google-ai-ultra 试点摘录](../../raw/omp-auth/2026-12-23-omp-antigravity-cli-tos-timeline-and-19-8-11.md)
> Updated: 2026-12-23

## 禁止边界

条款第 6 条原文：不得「abuse, harm, interfere with, or disrupt the Service」，包括「using the Service in connection with products not provided by us」；「Using third party software, tools, or services to access the Service (e.g. using OpenClaw with Antigravity OAuth) is a breach of this Agreement」，后果是「suspension or termination of your Antigravity and/or Gemini CLI accounts」。FAQ 给出的公开理由是第三方使用「severely degrades the experience for legitimate product users」，并建议第三方 coding agent 改用 Gemini Enterprise 或 Google AI Studio API key。

条款开头规定，通过 Gemini Enterprise、Gemini Enterprise for Business、Workspace 订阅或 Gemini for business 的 API key 访问服务的用户，受管理员接受或签署的相关条款约束；该段没有说明这些条款对第三方接入的具体许可。FAQ 另建议第三方 coding agent 使用 Gemini Enterprise 或 Google AI Studio API key。

> **Status: Outdated** (2026-12-01)
> 本节引用的整体禁止表述已被 2026-12-01 改写版第 6 条取代：现行条款把第三方访问拆成三条禁止行为与一段明确允许，见下文「2026-12-01 条款改写后的边界」。旧版原文仍保留在 [政策与执行官方材料摘录](../../raw/ai-coding-agents/2026-11-22-antigravity-third-party-policy-enforcement.md)。

## ACP 允许与不允许的分界

2026-11-12 官方论坛回复给出目前最细的分界：

- **允许**：任何交互式 ACP 客户端（Zed、JetBrains、Xcode、T3 Code 或自定义交互界面）在人直接操作会话时，可以启动未修改的 `antigravity-acp` / `agy acp` 二进制。
- **不允许**：把 `antigravity-acp` 注册成第三方 coding agent harness（如 OMP）的模型来源（`antigravity-acp/*`），消费级 `oauth-personal` 下不允许。官方回复对提问者明确「we do not recommend installing or signing in through `omp-antigravity-acp-provider` with consumer `oauth-personal`」。
- **单独不合规的三项**：围绕 `agy` 生成包装脚本；拦截并中继 `127.0.0.1` OAuth 回调（合规入口是原生 `oauth-personal` 或 `agy acp --login`）；用 `--dangerously-skip-permissions` 驱动 harness 工具。
- **模型范围**：支持的 IDE（JetBrains、Android Studio、Zed、Xcode）之外的通用 ACP 客户端限定 Gemini 模型。
- **合规替代**：在 OMP 里用 Gemini，官方建议走 Google AI Studio 的 Gemini API key（`gemini-api-key`）。

2026-11-20 的官方回复把个人使用也明确排除：第三方软件、wrapper、proxy（如 CLIProxyAPI）配合 Antigravity 登录「isn't permitted—even for personal use」。

> **Status: Outdated** (2026-12-01)
> 2026-11-12 与 2026-11-20 两次论坛回复把「第三方 harness 使用 ACP」判为不允许；2026-12-01 条款改写后，通过受支持接口运行未修改 harness 被写入允许清单，判断依据从「是否第三方」变为「谁驱动循环」。论坛回复反映改写前的执行口径。

## 2026-12-01 条款改写后的边界

2026-12-01 官方重写第 6 条，将整体禁止改为三条禁止行为、一段明确允许及一句处置范围。

**允许**：未修改的 harness 经受支持接口运行，包括第三方 UI 经 agent client protocol 包装、被其他 harness 当作工具或子代理调用、无头 CLI，以及受支持的定制与扩展机制。

**禁止**：在官方运行时之外使用 entitlements 或 credentials；修改或绕过运行时，或把 harness 当作外部 agent 循环的裸模型代理；跨用户共享、拼池或转售。

**处置范围**：只暂停 Antigravity 访问并提供申诉恢复路径，不影响更广的 Google 账号。

「谁驱动循环」成为关键区分点：`agy` 自行完成子任务落在允许清单，把 `agy` 降格为外部循环的推理后端落在 6(b)。OMP 现有 ACP provider 的定位属解释问题，官方未逐条表态。具体方案见 [在任意 coding agent 里调用完整 agy](agy-harness-delegation-tools.md)。

2026-12-01 Rody Davis 补充说明 OMP 内不同 provider 走不同方式（proxy/OAuth 与未修改 ACP 或 headless CLI 并存），合规取决于调用方式，并表示为使用受支持方式的工具复核。2026-12-01 一位 OMP + `antigravity-cli` 用户被暂停，Antigravity 产品负责人回复称遵循条款却被停用属误判、会修复；该用户随后报告订阅恢复、`agy` 在 OMP 中可用，并把「不构成 ToS 违规」作为其了解到的说法。2026-12-02 有人就 Magpie + `agy acp` 是否合新条款提问（帖 208315），抓取时回复数为 0。官方尚未对 OMP 内置 `antigravity-cli` 给出逐版本的公开结论。

2026-12-03 核对官方 `docs/faq.md` 已同步 12-01 口径，明确列举允许 ACP 包装、作为工具或子代理调用以及 `agy -p` 无头模式。论坛员工 `Jagadeesh_Vadapalli` 于 2026-12-02 在 `204308/22` 给出执行裁定：个人面板通过 stdio 驱动未修改 `agy acp` 及让 `agy` 作为 tool/subagent 参与讨论符合条款；CLIProxyAPI 使用 Antigravity OAuth 登录并把 `agy` 通过 `GOOGLE_GEMINI_BASE_URL` 与 `GEMINI_API_KEY` 重定向过去违反第 6 条。单设 `GEMINI_API_KEY` 走 Google AI Studio 按量计费本身属于官方 ACP 文档（`docs/ide/extensions/acp.md`）列出的合法认证通道，与重定向到第三方代理属于不同用法。

**改写后的新增停号实例**：Issue #21519 的评论 `@FoodGoods`（2026-12-08T04:57:29Z）记录 2026-12-07 约 21:47（本地时间）在 OMP 19.4.9 + agy 1.5.21 + `antigravity-cli/gemini-4-neon` 上收到 “This service has been disabled in this account for violation of Terms of Service.”。该会话不是用户直接驱动的 `agy`，而是 OMP agent 循环驱动 provider，并经本地 `omp-gemini` 包装器注入自定义系统提示词避开 429。该 issue 于 2026-12-10T06:10:26Z 由原发帖人自行关闭，没有维护者结论或 Google 表态。

**官方白名单通道只覆盖另一条路**：19.4.10 上线的 `google-ai-ultra` provider 用 Google 为 `stencil-omp` 项目放行的 Desktop OAuth client（PKCE 回环 + DPoP 设备绑定，grant 七天）直连 Gemini Interactions per-user quota，覆盖四个 Gemini 模型，共享一份第三方应用月度额度。它不经过 `agy`，也不构成对 `antigravity-cli` 的放行；后者 `login-warning` 原文未改，条款 6(b) 的争议仍在。

### 2026-12-23 补充：白名单试点细则、维护者改口与新停号案例

- **`google-ai-ultra` 白名单试点的现行细则（不经 `agy`）**：Google AI Studio 官方页面（2026-12-23 直读）确认这是固定 30 天试点（`January 9, 2027` 结束），明确列出 7 款合格应用：`Amp`、`fx`（Vercel）、`Hermes Agent`（Nous Research）、`omp`（Stencil Labs）、`OpenClaw`、`OpenCode`、`Pi`；页面另以 Note 单独说明 T3 Code 不需要走这个试点，因为它在 ACP 上运行官方 Antigravity runtime。套餐仅限个人 Google AI Ultra 订阅者（含付费家庭计划主管理员本人持有的个人号；共享家庭成员、`Google AI Pro`/`Plus`、`Workspace` 均不符合）。可用模型为 `gemini-helium`、`gemini-4-neon`、`gemini-4-carbon`、`gemini-4-hydrogen` 与 `gemini-flash-lite-latest`（`gemini-3.5-flash-lite`），全部合格应用与模型共享同一份额外月度配额池（不影响 Gemini app、AI Studio 与 Antigravity 本身额度）。该连接不支持 `google_search`、Deep Research、File Search、图片生成与 TTS（请求会返回 `400`、`403` 或零配额 `429`），Google 每 7 天要求重新连接续期（`reconnecting every 7 days`）。数据按 `Gemini API Additional Terms of Service for Unpaid Services` 处理（可能记录并用于改进 Google 产品与模型）。页面强调两个连接「do not share credentials or quota」且必须分开：即使在合格应用内，复用 Antigravity 登录、OAuth token 或非官方插件/代理也违反 Antigravity 附加条款并可能导致 Antigravity 权限被停；同时警告在未列名应用、非官方插件或代理中使用该订阅可能导致永久失去此功能。
- **维护者对 `antigravity-cli` 的立场改口（不再淘汰，但仍 `wontfix` 429 与风险）**：在 `#20351` 与 `#22207` 于 11–12 月以 `wontfix`/`not_planned` 关闭后，Issue `#23253`（2026-12-17 提出）质疑 `omp 19.7.0` 仍上架该 provider 且每轮假 429 有停用风险；协作者 `@roboomp` 当天回复改口称 `antigravity-cli`「is still being worked on, not left behind」，举例 `19.7.1`（2026-12-17）合入的 `5565a65a`（跨账号轮换与重启恢复会话）、`1cb5810c`（清理空闲 agy 会话与旧版本）和 `e23e05a0`，明确「shipping it, listing it in omp models and offering it at login is a current maintainer choice」，并继续把身份句假 429 标为 `wontfix`。登录门槛仍靠 `login-warning` 产生 `(at your own risk)` 标签和 `packages/ai/src/auth/oauth.ts` 要求手打 `yes` 的确认。同期完整委派 `agy` 子代理的内置提案 PR `#21239` 已于 `2026-12-21T05:13:19Z` 关闭且 `merged_at` 为空（未合入）。
- **12-09 新停号自述与官方重申的边界**：论坛帖 `211712`（`@N9SiB`，2026-12-09 发帖）自述在 macOS 上用 Infinitary 桌面应用驱动未修改的 `agy 1.5.25`（Google AI Ultra 个人号），其中某个协调会话使用了 `excludeDefaultComponents` + `inheritCustomizations` 的自定义 agent 并经 MCP 提供应用自有工具，随后于 `Dec 9, 2026 at 22:03 UTC` 收到 Antigravity ToS 停用；帖 `211638`（`@iufeiws`，2026-12-09）自述在自定义 harness 与 Claude Code 中通过 `agy` 的 ACP 调用后被停号。以上具体触发原因官方并未核查或确认（官方支持人员明确回复 `cannot view enforcement reasons`），仅能作为「接近空壳 bridge 或外部 harness 调用形态仍有停用报告」的案例。
- **12-10、12-15、12-22 官方论坛答复口径**：`211712` 中官方支持 `@Rebbanpalli_Naveen`（12-10）与 `211638` 中员工 `@Jagadeesh_Vadapalli`（12-15）、`215759` 中 `@Jagadeesh_Vadapalli`（12-22）一致重申：通过受支持接口运行未修改的 Antigravity harness（ACP、无头 `agy -p` 或作为工具/子代理调用）是允许的，但在 Claude Code 等第三方工具里在官方 runtime 之外直接使用 Antigravity OAuth 凭据、绕过 runtime 或做裸模型代理是不允许的。对 `211638` 的提问，官方明确「Under the one-time appeal policy, a repeat suspension after a prior reinstatement is permanent」（一次性申诉恢复后再次被封为永久停用），且停号只影响 Antigravity 而不波及整个 Google 账号。`215759` 针对发帖人误把 Hermes 登录 Antigravity 的情况指出：Hermes 这类参与白名单试点的应用应使用其独立的 Google AI Ultra plan 连接或 Gemini API key 来使用。

## 执行范围

处罚对象是 Antigravity 和／或 Gemini CLI 账号。Gemini CLI 维护者 2026-02-27 公告说明，后端反滥用层的 Antigravity 封禁会连带封锁 Gemini CLI 与 Gemini Code Assist 的访问，同批账号随后做了系统级自动解封。封禁是否与 Google 账号其他服务联动，公开资料未说明。

官方申诉表开篇写明「not a suspension of your entire Google account」。2026-11-30 本机一手实例：生成接口返回 `PERMISSION_DENIED (code 403)`，配额查询 `agy -p "/usage"` 返回 200（Gemini 周额度剩余 66%，Claude/GPT 周额度剩余 36%）；Error ID 前缀与日志中的 `trajectory_id` 一致，后缀 `-1` 含义未核实（日志中的标识符已在 raw 中脱敏）。该账号的 AI Studio 与 Gemini API 可用性未实测。

## 用户报告与申诉

2026-11-19 一位发帖者自述：订阅 Ultra 约一年，Antigravity 访问因 ToS 违规被暂停，连续多个窗口用量不到 20%，纯自用、无转卖。这是用户自述，官方没有确认该账号的处置原因或用量。

官方 2026-11-20 回复给出的申诉路径：移除第三方 proxy，在 Google 账号权限页撤销第三方 OAuth 授权，登录受影响账号提交官方申诉表一次；通常 24–72 小时出结果，无邮件通知，批准后在登录时自动恢复，恢复政策为一次性。

11 月封号潮：论坛帖 198531 中 11 月 6 日到 27 日连续出现二十余条同款 403 申诉；OMP Issue 21048（2026-11-29T20:58:35Z）报同一文案；OMP 19526 记录 3 个仅在 OMP 中使用过的账号全部被封。按创建日期梳理 `can1357/oh-my-pi` 仓库封号相关 Issue：最早为 `#478`（`2026-03-19`，经 `pi.dev` Antigravity OAuth 登录一天内被封）；11 月集中期包括 `#18341`（`2026-11-06`，`google-antigravity`）、`#19222`（`2026-11-14`，多名用户跟帖报告，其中 `@jotafurtado`、`@blackchicken20` 与 `@MintOcha` 于 `2026-11-20` 反馈提交申诉表后账号恢复）、`#19343`（`2026-11-15`，`antigravity-cli` ACP 路线在单机 10 个消费级账号中 4 个触发 `403 TOS_VIOLATION`、新账号首次请求即被拒）与 `#19526`（`2026-11-17`）；`2026-11-27` 维护者 `@roboomp` 统一关闭 `#18341`、`#19222`、`#19343`、`#19526`；`#21048` 除 `2026-11-29` 原报告外，`@jeffscottward` 于 `2026-12-02` 在无 daemon 环境下复现被封凭据仍被选中（4 次中 3 次返回 ToS 停用提示）。截至 `2026-12-06`，`2026-12-01` 条款改写后该仓库未出现新增封号帖，因维护者已于 `11-27` 批量关闭同类报告，该现象不能区分实际封号减少或未再上报。

2026-11-30 直读申诉表：只有两个必填勾选项（记录登录邮箱、勾选 Yes, I understand）；表单不要求也不支持填写 Error ID 或日志；论坛回复写明 Error ID 不能用于人工查询或加速处理；论坛答复给出 24–72 与 48–72 两种处理时间估计、无确认或结果邮件、申诉表不生成 tracking ID，条款本身未写处理期限、批准后下次登录自动恢复；200934 官方回复写明每个账号只有一次申诉修复机会（each account is eligible for a single appeal remediation）。

论坛 2026-12-03 答复写明 forum support 无法查询个人申诉状态、无法按 Error ID 查记录、无法人工恢复；同帖发帖者 2026-11-19 提交申诉，6 天后仍未恢复。恢复与否只能由受影响账号发起真实生成请求判定；配额查询与登录成功都不作数。`/logout` 清除本机凭据后可重新登录复测。可尝试的人工渠道有两个：@PatrickToulme 于 2026-12-02 公开邀请账号问题私信，@theo 与 @LyalinDotCom 的公开帖可印证其与 Antigravity/DeepMind 相关，但其是否具备申诉处理权限未公开；Google One Support 被论坛答复列为订阅相关问题的咨询入口。

论坛 207662（2026-12-01）答复明确：12 月条款更新后没有针对历史 OAuth 封禁的自动批量解封公告，此前受限账号仍需走官方申诉表单与账号权限清理（`https://myaccount.google.com/permissions`）。论坛 205388（2026-11-25）记录了一位用户于 November 17 提交申诉、November 19 恢复、November 25 在 Windows app (`v2.34.0`) 中再次收到 `403 PERMISSION_DENIED` (`TOS_VIOLATION`) 的案例；该帖回复重申一次性恢复政策下，恢复后的二次封禁触发永久停用规则，论坛版主无权推翻，只能确认 `myaccount.google.com/permissions` 清理第三方授权后按官方表单路径处理。

## 接入方式风险分级

| 方式 | 机制 | 公开记录与风险 |
|---|---|---|
| 官方 IDE 扩展与文档支持 ACP 客户端 | 官方扩展或 Zed、JetBrains、Android Studio、Xcode 运行 `agy acp` | 官方支持的入口；仍须遵守适用条款，第三方模型限前述 5 类 IDE |
| 交互式 ACP 薄客户端与任务委派 | T3 Code、Orca、Paseo、`patlux/pi-antigravity-thin-client`、`JoseGalRe` 等保留 `agy` 自有工具与循环，或以 `agy -p` 委派子任务 | 符合 12-01 第 6 条允许范围；T3 Code `#43026` 与 Orca `#50137` 已移除内部接口或后台轮询 |
| Enjoy | 第三方客户端接入 Antigravity | 检索范围内未发现封号报告，不代表获许可或没有风险 |
| 模型 provider 翻译桥（如 Magpie `agy-cli`） | 接收客户端请求转成 `agy acp`，关闭 `agy` 内置工具、由外部客户端驱动循环并改写提示词 | 条款未决，按第 6(b) 条风险对待；12-02/12-03 在无后台轮询及单对话条件下仍有 403 报告 |
| OpenCode/OMP 桥接 | 通过 provider 或 ACP 桥接把 Antigravity 接入第三方 agent（如 `SenCha930511/omp-antigravity-acp-provider`、`alphastorm/omp-antigravity`） | 2026-12-01 改写后按新边界判断；两款 OMP 社区插件均建于改写前（2026-10-19、2026-11-10，12 星与 11 星），论坛 199753 曾于 2026-11-12 点名否定前者，两仓自身无封号报告，OMP 内置路线有封号报告 |
| OpenClaw 直连 | 第三方 agent 使用 Antigravity OAuth 接入 | 条款明确举例禁止，公开有相关问题记录 |
| 伪装 auth 与 OAuth 抽取项目 | `NoeFabris/opencode-antigravity-auth`、`cortexkit/antigravity-auth`、CLIProxyAPI 等抽取 OAuth 或模拟官方客户端 | 违反 6(a)/(b)，存在明确封禁风险 |

各第三方客户端源码对比、Magpie `agy-cli` 机制与 12 月初停用报告见 [Antigravity 第三方客户端与 ACP 桥接对照](antigravity-third-party-clients-and-acp-bridges.md)。

## 拦截审查请求不构成合规

`agy_tool_safety` 在本地运行，主生成与监控调用共用 `streamGenerateContent` 端点。拦截审查请求不使第三方接入合规，也不解除 403；本文不记录字段级指纹与屏蔽规则。

## 付费为什么不等于许可

| 入口 | 额度来源 | 给第三方 agent 用 |
|---|---|---|
| Antigravity 产品内（IDE、`agy`） | 套餐订阅额度 | 官方客户端与上文允许的 ACP 方式 |
| Google AI Studio 网页 | 套餐每日额度，只在 AI Studio 内生效 | 否 |
| Gemini API（付费 key） | 按量计费；Pro／Ultra 每月附带 $10/month、$40/month（Ultra 5x）、$100/month（Ultra 20x）Cloud credits，可用于外部应用 | 是，官方推荐路径 |

AI Studio 文档写明：套餐每日额度只在 AI Studio 网页内生效；「Agent access」一条写明 AI 套餐不含 Antigravity 这类 agent 的订阅额度，需要付费 API key（可用 credits 抵扣）；家庭成员与 AI Plus 不发放 credits。

所以订阅付费买到的是指定产品和入口的额度；第三方 agent 接入对应的是另一份按量计费的使用权，或者用套餐附带的 credits 支付。

## 网页池逆向代理的条款范围

Google AI Studio 网页池与 Gemini 聊天应用池存在社区逆向代理项目：Mag1cFall/AIStudio2API 与 CJackHwang/AIstudioProxyAPI 走 MakerSuite 网页链，Mag1cFall/Gemini-Web2API 与 FarisHijazi/gemini-web-api 走 gemini.google.com 网页链。这些项目把网页 Cookie 会话或浏览器自动化会话转成 OpenAI、Claude、Gemini 兼容接口，README 给出接 OMP、Claude Code、Codex、OpenCode 与 `agy` 的现成配置。

Gemini-Web2API 协议文档记录了读取账号《使用限制政策》违规警告标记的 RPC（`rpcids=GPRiHf`）与 `www.google.com/sorry` 人机验证重定向，说明 Google 侧有检测与拦截路径；这些代理抓取 Cookie 或绕过 BotGuard，把消费者网页会话转成 API；Google 对第三方访问这些消费者服务的许可需按各服务条款分别核对。本仓库只确认了 Antigravity 条款第 6 条，以及官方对 Antigravity proxy 的明确禁止，没有把第 6 条套到 AI Studio 或 Gemini 应用。官方回复指路的 Google AI Studio Gemini API key 合规路径即 `gemini-api` CLI 所在通道，详见 [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md)。

## Google 公开的理由与推断

官方公开的说法只有一条：第三方使用严重影响其他产品用户的服务体验，违反条款。对额度以内、纯自用的个人用户同样执行禁令，官方没有给出进一步解释。

[INFERENCE] 商业层面上，固定订阅收入不随消耗增长，计算成本随消耗增长，Google 有控制每位订阅用户消耗的动机；把第三方 agent 用户导向按量 API 也可能起分流收入的作用。Google 没有把利润列为封禁理由，本节是推断。

## 退款

Google One 退款政策规定多数地区不可退款；欧洲经济区、英国和瑞士可在 14 天内申请，韩国为 7 天内，以色列按剩余天数退款。论坛帖 205434 有七个月未恢复的案例，183563 有无法处理或转移的案例；这些是个案，不能保证退款或恢复结果。

## 证据边界

政策与执行材料只读官方页面与官方论坛，无内部成本数据。停号案例（202740）仅发帖者自述，官方未证实。FAQ 与 2026-02-27 公告原文在 2026-11-14 raw。网页池逆向代理一节的证据为社区项目仓库文档直读（2026-11-28），未在本机部署或运行任何项目，未发起真实 API 调用。2026-11-30 新增一手实例（本机日志与配置检查，只读）；Enjoy「未发现封号报告」仅为 Google 论坛、Reddit、Hacker News、GitHub 检索范围内的弱证据；退款一节基于 Google One 帮助页原文与两个论坛案例。2026-12-02 新增：条款改写与公告帖为官网与原帖直读；OMP 侧记录为仓库页面直读，PR 未运行。2026-12-03 补齐更新后的官方 `docs/faq.md`、`docs/ide/extensions/acp.md`、论坛 `204308/22` 及 Magpie `agy-cli` 仓库与 issues 直读，未本地运行 Magpie 或其他第三方客户端。2026-12-05 补充：两个 OMP 社区插件的星标、时间线与零封号扫描来自 2026-12-04 GitHub API 与 Issue 检索（未认证评论拉取受限流影响，结合全部 Issue 标题核对），论坛 199753 直读返回 404，员工答复摘录来自 Tavily 检索缓存。

## See Also

- [Antigravity 第三方客户端与 ACP 桥接对照](antigravity-third-party-clients-and-acp-bridges.md) — T3 Code/Orca/Paseo/Pi/OpenCode 源码对比与 Magpie `agy-cli` 403 案例

- [OMP Antigravity 认证与社区 API](../omp-auth/google-antigravity-auth-and-api.md) — OMP 侧登录提示与认证行为
- [OMP `antigravity-cli`：Antigravity CLI 的 ACP provider](../omp-auth/antigravity-cli-acp-provider.md) — 接入机制与 429/400 观察
- [Google Antigravity：套餐、模型、额度与地区](google-antigravity-plans-and-regions.md) — 套餐档位、额度与地区资格
- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — gemini-api-cli 定位、四池架构与网页池逆向项目
- [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) — 十个项目的星标、认证方式与提示词级工具调用实现
- [在任意 coding agent 里调用完整 agy：三种通用委派方案](agy-harness-delegation-tools.md) — skill 与 MCP 形态的委派工具、默认权限差异
