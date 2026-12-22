# Gemini 4 Neon 付费档隐式缓存 0.1x TPM 通知邮件与官方文档口径对照

> Source: Google AI Studio 通知邮件（`googleaistudio-noreply@google.com`，主题 `Fewer 429s on Gemini 4 Neon: cached tokens now 0.1x TPM`，用户粘贴，已脱敏）; https://aistudio.google.com/docs/models/gemini-4-neon.md; https://aistudio.google.com/docs/rate-limits.md
> Collected: 2026-12-22
> Published: 2026-12-21/2026-12-22（邮件头显示 02:36，19 小时前）

## 1. Google AI Studio 通知邮件摘录（收件邮箱已脱敏）

- 发件人：`Google AI Studio <googleaistudio-noreply@google.com>`
- 主题：`Fewer 429s on Gemini 4 Neon: cached tokens now 0.1x TPM`
- 收件人：`<EMAIL>`

正文关键原文：

> Cached input tokens now count at just 0.1x toward your TPM rate limits on Gemini 4 Neon paid tiers. It’s live and automatically applied in the Gemini API—no code changes needed.
>
> - **Up to 10x more effective input throughput for cached workloads**: If your application relies heavily on implicit context caching, cached tokens now consume 90% less of your TPM quota—dramatically reducing 429 rate-limit errors during traffic spikes.
> - **No code changes required**: The new weighting is applied automatically to your paid-tier projects.
> - **No change to pricing**: Token pricing remains unchanged; this update strictly increases your effective TPM capacity for cached input tokens.
>
> **How TPM is calculated**
>
> `Effective TPM = Uncached input tokens + (0.1 × Cached input tokens)`
>
> For example, if 90% of your prompt is cached, your requests now use roughly 5x less of your TPM quota than before. If you currently enforce client-side throttling based on your previous TPM ceiling, you can safely increase concurrency to take advantage of the additional headroom.

（邮件另附一段迁移推广 prompt，引导 coding agent 参考 `https://aistudio.google.com/docs/models/gemini-4-neon.md` 与 `https://raw.githubusercontent.com/google-gemini/gemini-skills/main/skills/gemini-api-dev/SKILL.md`。）

## 2. 官方 `gemini-4-neon.md` 标准单价（2026-12-22 直读）

来源：`https://aistudio.google.com/docs/models/gemini-4-neon.md`。

- `Gemini Neon is not available on the Free tier.`
- Context caching：`Supported (Implicit only)`；`Explicit caching is not supported.`
- Standard Paid Tier（per 1M tokens in USD）：
  - Input price：`$3.00`
  - Output price (including thinking tokens)：`$15.00`
  - Context caching price：`$0.15`

## 3. 官方 `rate-limits.md` 现状摘录（2026-12-22 直读）

来源：`https://aistudio.google.com/docs/rate-limits.md`（第 52–72 行）。

- Spend-based rate limits（滚动 10 分钟窗口）：Free `N/A`、Tier 1 `$10`、Tier 2 `$200`、Tier 3 `$200`。
- Billing tier cap：Tier 1 `$250`、Tier 2 `$2,000`、Tier 3 `$20,000 - $100,000+`。
- 第 67–71 行原文（与上述邮件口径冲突）：

> Toward the rolling 10-minute spend limit, cache-hit input tokens (`cached_content_token_count` or `total_cached_tokens`) count at the discounted cached token rate, while uncached input tokens and output tokens count at their standard rates. By contrast, standard tokens per minute (TPM) limits count cached input tokens at a 1:1 ratio toward total input tokens.

- 另：`Priority inference` 默认限额为标准限额的 `0.3x`；各模型实时 RPM/TPM/RPD 需在 `https://aistudio.google.com/rate-limit?timeRange=last-28-days` 查看。
