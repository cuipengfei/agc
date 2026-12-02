# Antigravity 申诉进度口径与 2026-12-01 条款改写后的公开信号

> Source: Google AI Developers Forum 帖 205083（https://discuss.ai.google.dev/t/antigravity-account-still-disabled-6-days-after-submitting-tos-appeal-google-ai-pro/205083），2026-12-03 抓取；Google AI Developers Forum 帖 208315（https://discuss.ai.google.dev/t/does-the-updated-antigravity-tos-permit-magpie-s-acp-based-integration-with-external-coding-agents/208315），2026-12-03 抓取；X 帖 @PatrickToulme 2127961134330184051、@theo 2124266892991115362、@LyalinDotCom 2118101995433156835、@rodydavis 2127794619060727866、2127794616963580208、@_anshulr 2127669093193130109、@GazeWindward 2127628097457373326、2127861794991493544，2026-12-03 抓取；本机 `~/.gemini/antigravity-cli/log/` 2026-12-02 至 2026-12-03 日志
> Collected: 2026-12-03
> Published: 2026-12-03

## 1. 论坛对「申诉进度查得到吗」的答复（帖 205083）

发帖者自述：Antigravity 访问于 2026-11-19 起被停用，同日提交官方申诉表，6 天无更新；自述只直接使用 Antigravity IDE，未用第三方代理、脚本或 API wrapper。

论坛答复（逐字）：

> Forum support cannot check the status of individual appeals, look up Error IDs, or manually reinstate Terms of Service suspensions.

> No status email or duplicate appeals: The official appeal form does not generate a tracking ID or send confirmation or decision emails. Reviews typically take 48–72 hours, though queue backlogs can take longer—please do not submit duplicate forms, as each account follows a one-time appeal policy. If approved, access is restored automatically; if not approved, no separate email is sent and the restriction remains active.

> Check OAuth permissions: As a precaution, check … to make sure no residual third-party OAuth grants remain active.

> Google AI Pro billing: If you need to manage or cancel your Google AI Pro subscription while access is restricted, please contact Google One Support.

说明：本条答复的发言人身份未在抓取正文中给出；「48–72 小时」出现在该论坛答复里，未在 `antigravity.google/terms` 中找到对应期限条款。

## 2. 2026-12-01 条款改写后 Google 人员的公开表态

Rody Davis（X 简介：Staff DevRel @Google @antigravity，@GoogleDeepMind），2026-12-01T15:59:03Z：

> There is a lot of confusion and misinformation going around with the updated Antigravity TOS.
> Some important things to callout are required for using Antigravity in other tools:
> Should not modify the harness or binary
> Only use ACP or headless CLI -p method
> Cannot use internal APIs
> Cannot use account pooling
> I am happy to work with and review any tools that use the supported methods to make sure they are compliant and we can adjust things on our side if there are still false flags.

同账号，2026-12-01T15:59:04Z（接上帖）：

> For example some providers in OMP used proxy/OAuth method and some use unmodified ACP or headless CLI.
> For a tool to be compliant the way you call Antigravity is important.
> You can be using a supported tool with an unsupported model provider.
> More realistically users need to update the providers to the latest version for any changes made to support it correctly.

该帖附带的链接卡片指向 OMP Discussion #17950（标题「Antigravity support rebuilt on Google's own ACP binary」）。

## 3. 一位 OMP + antigravity-cli 用户的暂停与恢复

@GazeWindward（Vineland），发布时间未在抓取结果中给出：

> Google just fucking suspended my account from Antigravity usage for wrapping antigravity-cli in omp, the exact harness-in-harness usage that they JUST said was acceptable.

Anshul Ramachandran（X 简介：product lead @antigravity），2026-12-01T07:40:16Z 回复该用户：

> DM'd you for details. We'll take a look asap. We are tuning things and there are edge cases, so if your AGY account is suspended and following the tos, it is a mistake and we'll fix.

@GazeWindward 后续帖（发布时间未在抓取结果中给出）：

> Social media uproar update: Thanks to @_mohansolo for focusing on this today and ensuring that my sub was brought back online. I am now back in business, agy in omp is working again and not considered a ToS violation from what I am given to understand. I don't know if this could happen again to anyone, so 🐝 careful ig

该用户所说的「not considered a ToS violation」是其自述理解；Google 未在该串内就此下逐条结论。

## 4. 论坛针对 Magpie + agy ACP 的具体提问（帖 208315）

发帖者 Elvio_Jonathan，时间 2026-12-02T09:02:45Z，正文：

> Hi Antigravity team,
> I have a personal Google AI Pro subscription and would like clarification on section 6 of the updated Antigravity Terms.

抓取页面显示该帖回复数为 0。

## 5. 可尝试的人工联系对象：@PatrickToulme

本人在 2026-12-02T03:00:44Z 发帖：

> For anyone who is having account issues on @antigravity feel free to DM me.
> I'm working through my existing DMs right now and I promise I'll help every person no matter how big or small your account is :).

X 简介：「gemini, RSI & TPUs @GoogleDeepmind. Formerly worked on Meta MTIA and AWS Trainium.」

第三方印证：

- Theo（t3.gg），2026-11-21T22:21:08Z：「Patrick is from the Deepmind team and he works on Antigravity a lot. He has landed many PRs on T3 Code to improve our Gemini support. This is as official as it gets 🙏」
- Dmitry Lyalin（X 简介：Member of Technical Super Intelligence Staff @GoogleDeepMind），2026-11-04T22:04:02Z：「AGY CLI now has ACP support (1.5.0) … This I think has one of the fixes from @PatrickToulme but the string change just got approved so that wont be in there」

以上只能证明其与 Antigravity/DeepMind 相关；是否具备查询或处理个别申诉的权限，公开资料未说明。

## 6. 本机一手观察（2026-12-02 至 2026-12-03）

- 2026-12-03 00:13 的日志显示 Google 账号认证成功，随后生成请求返回 `PERMISSION_DENIED`（HTTP 403），正文为 `This service has been disabled in this account for violation of Terms of Service.`。同一文案在 2026-12-02 的多次运行中出现。
- 认证成功、`/usage` 可读都不代表生成权限已恢复；判据是同一账号发起真实生成请求是否收到正常回答。
- 日志中的账号标识、Error ID 与路径已脱敏。

## 7. 抓取边界

论坛正文经 HTML 抽取，部分链接与用户名被截断，`Google One Support` 与 OAuth 权限页的实际链接未保留。X 帖正文与时间戳取自抓取结果的 `Posted` 字段；两个 @GazeWindward 帖的时间字段缺失，未推断补齐。
