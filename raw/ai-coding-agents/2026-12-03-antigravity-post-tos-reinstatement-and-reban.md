# Antigravity 12 月新政后历史封禁不自动解封与恢复后复发 403 案例

> Source: Google AI Developers Forum 207662（https://discuss.ai.google.dev/t/question-regarding-oauth-support-starting-dec-2-and-existing-account-suspensions/207662，2026-12-01）；Google AI Developers Forum 205388（https://discuss.ai.google.dev/t/antigravity-disabled-again-after-access-was-restored-is-there-a-review-path/205388，2026-11-25）
> Collected: 2026-12-03
> Published: 2026-11-25 至 2026-12-01

## 一、历史 OAuth 封禁不随 2026-12-01 新政自动解封（Forum 207662，2026-12-01）

提问者（`BangJoen`）：Ultra 订阅用户上月因 OAuth 使用被封，询问 12 月 2 日官方新政后是否会自动恢复历史封禁账号。

回复（`Rebbanpalli_Naveen`，2026-12-01）：

> Under the current Antigravity Terms of Service and FAQ, using Antigravity OAuth tokens or credentials directly inside third-party software outside the official Antigravity runtime remains prohibited, while running the unmodified Antigravity harness through supported interfaces (such as ACP or CLI headless mode) is permitted.
>
> There is no announcement regarding automatic reinstatement of past OAuth-related suspensions. To address your suspension:
>
> - Appeal status: If you have not already submitted the official appeal form from your affected account, please submit it once (do not submit duplicates if already submitted). Appeals are processed automatically within 48–72 hours without a confirmation email, and a one-time reinstatement policy applies.
> - Account cleanup: Before signing back in, remove any third-party wrappers and revoke unused third-party access at Google Account Permissions.

## 二、申诉恢复后再次收到 403 封禁的个案与政策口径（Forum 205388，2026-11-25）

发帖者（`Flj`，2026-11-25）：

> I submitted the official appeal on November 17 and was relieved when Antigravity started working again on November 19. On November 25, I reopened a reading project in the Windows app (v2.34.0), ready to pick up where I had left off. Instead, I got `403 PERMISSION_DENIED` with `TOS_VIOLATION` again.

论坛回复要点（同帖回复）：

> **One-Time Appeal Policy:** As stated on the appeal form, each account is eligible for only a single appeal remediation. Repeat violations after a previous reinstatement result in a permanent suspension. Because your account was already reinstated once, a second suspension falls under this policy, and moderators can’t override that or see whether your new message to the form owner has been reviewed.
>
> If you believe this second suspension was applied in error and you haven’t submitted the form for it yet, you can submit Appeal Form — Terms of Service suspension for Antigravity (`https://forms.gle/hGzM9MEUv2azZsrb9`) once, signed in to the affected account, with the context you shared here.

检查关联应用指引：

> Since you’re not sure what triggered it, it’s worth reviewing `https://myaccount.google.com/permissions` and revoking any third-party apps you don’t recognize or no longer use.
