# OpenCode Go 套餐、共享额度与跨客户端规则摘录

> Source: `https://opencode.ai/docs/console/go/`；`https://opencode.ai/console/go`；`https://github.com/anomalyco/opencode/issues/60311`；`https://github.com/anomalyco/opencode/issues/54875`；`https://github.com/anomalyco/opencode/pull/61406`
> Collected: 2026-12-18
> Published: 2026-12-18

## 1. 套餐与定价

官方 Go 文档（`https://opencode.ai/docs/console/go/`）：

| Plan | Price | Included usage |
| --- | --- | --- |
| Go | $10/month | Lower-cost access to the models below |
| Go Plus | $40/month | Higher usage limits across the models below |
| Go Teams | $20/member/month | Every member gets their own limits, $5/month higher than Go on every model |

- Go 与 Go Plus 也提供 3、6、12 个月周期，分别比月付便宜 5%、7.5%、10%：
  - Go：1 month $10，3 months $28.50 ($9.50/mo)，6 months $55.50 ($9.25/mo)，12 months $108 ($9/mo)。
  - Go Plus：1 month $40，3 months $114 ($38/mo)，6 months $222 ($37/mo)，12 months $432 ($36/mo)。
- Go Teams 只有月付。
- 退款：`Yes, if you ask within 14 days of the charge and used half or less of that period's allowance. You get a full refund if you used 5% or less, a pro-rata refund from 5% to 50%, and one a year.` 未领取的礼品全额退，30 天后自动退。
- Go 页面（`https://opencode.ai/console/go`）当前展示 `Go Go Plus 31 models All Go models draw on the same limits`。

## 2. 模型目录（关键行，2026-12-18）

来自 `https://opencode.ai/console/go` 的 Included models 表（31 models 中抽取与对比相关的行）：

| Model | Est. requests / 5 hr (Go; Go Plus) | Monthly limit (Go; Go Plus) |
| --- | --- | --- |
| Kimi K3 | 98; 392 | $15; $60 |
| Gemini 4 Argon | 142; 566 | $15; $60 |
| Qwen3.8 Max | 162; 647 | $15; $60 |
| Grok 4.7 | 169; 676 | $15; $60 |
| GLM-5.4 New | 198; 792 | $15; $60 |
| Qwen4 Max | 463; 1,850 | $15; $60 |
| Kimi K3.1 Pro | 588; 1,180 | $60; $120 |
| MiniMax M4 New | 790; 3,160 | $15; $60 |
| DeepSeek V4 Pro | 1,040; 4,180 | $15; $60 |
| GPT-5.6 Luna | 2,050; 8,200 | $15; $60 |
| GLM-5.3 | 2,640; 5,280 | $200; $400 |
| Hy4 | 2,710; 10,800 | $60; $240 |
| MiniMax-M3 | 3,210; 9,620 | $60; $180 |
| MiMo-V2.6-Pro | 3,260; 13,000 | $15; $60 |
| Claude Haiku 5.5 | 3,850; 15,400 | $15; $60 |
| GPT-6 Luna | 4,230; 16,900 | $15; $60 |
| GLM-5.3-Flash | 6,320; 18,900 | $60; $180 |
| DeepSeek V4.1 Flash 1214 New | 43,300; 86,700 | $100; $200 |

- Go 列表中没有 Opus 5.5、Astra 6.3、Gemini 4 Neon 这类前沿闭源旗舰；可见的 Anthropic/OpenAI/Google 行是 Claude Haiku 5.5、GPT-5.6 Luna、GPT-6 Luna、Gemini 4 Argon 等。
- 免费兜底含 Beam Contributor、Iceman Contributor、SubQ Savant 1.4 Free（显示 `∞`，部分有地区与限时限制）。

## 3. 共享额度机制（文档与源码修正）

`https://opencode.ai/docs/console/go/` Usage limits：

- `The paid models you use on Go share one allowance. On Go Teams, each member has their own allowance across models.`
- `The 5-hour limit is 20% of your monthly allowance. The window starts when you first use your allowance and lasts five hours.`
- `The weekly limit is 50% of your monthly allowance. It resets on Monday at 00:00 UTC.`
- `Your monthly allowance resets every month of your billing cycle.`
- `Each model's monthly limit shows how much usage your plan covers if you use only that model over the month. For example, $1.50 of usage on a model with a $15 limit uses 10% of your monthly allowance. So does $6 on a model with a $60 limit.`
- 达到限制后仍可用免费模型；开启 Use balance / Extra Usage 后可继续扣 Console 余额。
- 历史纠正：GitHub issues #60311、#54875 报告文档写成 per-model limits 但实际 5-hour / weekly / monthly 是单一共享池；PR #61406 将文档改为 shared allowance 口径。Console 页也显示单一 aggregate gauge。

## 4. API、客户端与用量查询

- Go 模型可通过 `https://opencode.ai/inference/go` 调用；模型列表 `GET https://opencode.ai/inference/go/v1/models`。
- 用量端点：`GET https://opencode.ai/inference/go/v1/usage`，返回 `rolling`（5-hour）、`weekly`、`monthly` 三个 meter，各含 `status`、`percent`、`resetsAt`。
- 客户端要求：发送典型 coding-agent 流量、设置自身 User-Agent、发送稳定 `x-opencode-session` 会话 ID。已列出的 validated clients 包含 OpenCode、Hermes、Claude Code、Codex、ZCode、Pi、jcode、OpenClaw、Kilo Code CLI、MiMo Code 等；部分旧版或已知问题客户端被标注缺失 session header。
- API 端点可任选 `https://opencode.ai/inference/go` 路由；Go 也支持在 Claude Code、Codex、Pi 等客户端使用（需满足上述 session/UA 条件）。

## 5. 隐私与数据留存

`https://opencode.ai/docs/console/go/` Privacy 表要点：

- Claude Haiku 5.5：30 days。
- GPT 6 Luna / GPT 5.6 Luna：30 days。
- Gemini 4 Argon：55 days。
- Grok 4.7：30 days。
- GLM-5.3、GLM-5.3-Flash、GLM-5.4：0 days。
- Kimi K3、Kimi K3.1 Pro：0 days。
- Qwen4 Max、Qwen3.8 Max、Qwen3.8 Flash：0 days。
- MiniMax M4、MiniMax M3、MiniMax M3.1 Flash：0 days。
- DeepSeek V4.1 Flash 1214、DeepSeek V4 Pro：0 days\*；脚注：`ZDR agreement is renewed monthly. The current agreement is valid through December 31, 2026.`
- Beam Contributor：30 days，换取用你的 prompt/completion 训练模型；Iceman Contributor Free：Not ZDR；SubQ Savant 1.4 Free：Not ZDR。
- 默认开启的 Go 会屏蔽训练用途的 paid endpoints；workspace owner/admin 可在 Settings › Privacy 修改。
