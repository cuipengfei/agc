# Gemini 4 Neon 订阅与非订阅渠道（2026-11-30 采集）

> Source: models.dev（https://models.dev/models/google/gemini-4-neon/）；enjoy.dev 八渠道对比（https://enjoy.dev/blog/cheapest-gemini-4-neon/，2026-11-20 核对）；GitHub changelog（https://github.blog/changelog/2026-11-18-gemini-4-neon-in-github-copilot/）；GitHub 官方文档 models-and-pricing、individuals billing、third-party coding agents（https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing 等）；Cursor 官方模型页（https://cursor.com/docs/models/gemini-4-neon），2026-11-30 直读；Kiro 官方模型页（https://kiro.dev/docs/models/，2026-11-27 更新）；Google AI Studio 定价与 plans 文档；本机 2026-11-30 配置检查
> Collected: 2026-11-30
> Published: 各来源日期见下

## 一、models.dev 目录

`google/gemini-4-neon`：上下文 1,048,576，输出上限 65,536，发布 2026-11-18，能力 tools + reasoning。28 个 provider，全部按 token 计费（$3.00 / $15.00 为多数），含 Google、Vertex、OpenRouter、Kilo、Vercel AI Gateway、Cloudflare AI Gateway 等；没有一家提供 Neon 的包月套餐。Google AI Studio 定价页：`Gemini 4 Neon is not available on the Free tier`。

## 二、订阅渠道对比（enjoy.dev，2026-11-20 核对各家官方页面）

- Google AI Pro：$19.99 一个月；Neon 为 Antigravity 默认模型（新对话未选模型时）、Gemini app、AI Studio 扩展访问；配额「refreshed every five hours until the weekly limit is reached」；Pro 附 $10/month Cloud credits，Ultra 5x 附 $40、Ultra 20x 附 $100；credits「valid for 12 months from issue」「Grants stack month to month」；需「a $5 minimum prepayment」才能动用促销 credits。
- Google AI Ultra：$99.99 或 $199.99 一个月；5x / 20x 配额；含 Gemini 4 Carbon。
- GitHub Copilot Pro+：$39 一个月，$70 月度 credits；Neon 按 $3/$15 列表价扣 credits。
- Cursor Premium：$30 一个月；`Gemini 4 Neon is a third-party model, so it isn't part of the usage included with Cursor plans`；官方页区分两种扣费方式：The X Subscription 从 prepaid credit 按列表价扣；legacy Cursor plans 从 Other Models pool 扣；Plus 与 Free 不含第三方模型。
- Gemini API：$3 输入 / $15 输出每百万；Batch 与 Flex 半价（$1.50 / $7.50）；无月费；paid-tier 内容「not used to improve our products」。
- Enjoy：在已有 Google 订阅之上另付，不卖 Neon、不加配额。
- 免费渠道全无 Neon：API free tier 无、Antigravity Free/Plus 无、Copilot Free/Pro 无、Cursor Free/Plus 无、Kiro 无 Gemini 模型。

## 三、GitHub Copilot 官方计费事实（docs.github.com 直读）

- 1 AI credit = $0.01 USD。
- Neon 定价（models-and-pricing 表）：输入 $3.00、cached input $0.15、输出 $15.00 每百万 token；无促销脚注（对比 Gemini 4 Argon / Carbon 促销至 December 1, 2026 后涨到 $4.00 / $20.00）。
- 个人档额度（individuals billing 页）：

| Plan | 月费 | Base credits | Flex allotment | 合计 |
|---|---|---|---|---|
| Copilot Pro | $10 | 1,000 | 500 | 1,500 |
| Copilot Pro+ | $39 | 3,900 | 3,100 | 7,000 |
| Copilot Max | $100 | 10,000 | 10,000 | 20,000 |

- base credits「match with your subscription price and they never change」；flex allotment「is a variable part of your included usage」；credits 每月 1 日 00:00:00 UTC 重置，不跨月累积。
- Neon 可用档位（2026-11-18 changelog）：Copilot Pro+、Max、Business、Enterprise；不含 Pro 与 Free。可用表面：VS Code、Visual Studio、Copilot CLI、coding agent、Copilot app、github.com、GitHub Mobile、JetBrains IDEs、Xcode、Eclipse。

## 四、GitHub 官方第三方 coding agents（2026-11-30 直读）

- 「Third-party coding agents」公开预览：Anthropic Claude 与 OpenAI Codex agent「can be powered by your existing Copilot subscription」，在 Agents tab、issue、PR、VS Code agent session 中运行，消耗 AI credits 与 GitHub Actions minutes。
- Claude agent 模型列表：Auto、Claude Sonnet 4.6、Claude Sonnet 5、Claude Opus 4.8、Claude Opus 4.8 (fast mode) (preview)、Claude Fable 5.1、Claude Fable 5.2。
- Codex agent 模型列表：Auto、GPT-5.3-Codex、GPT-5.4 nano。
- 两家的模型列表都没有 Gemini。OpenAI Codex VS Code 扩展的「Sign in with Copilot」仅 Copilot Pro+ 与 Copilot Max 可用。
- 结论：GitHub 已把订阅额度开放给部分第三方 agent，但覆盖范围是 Claude/Codex，不含 Gemini 4 Neon。

## 五、Google AI Pro 的 API key 路径（官方推荐）

- Google FAQ：`To use a third-party coding agent with Gemini, we recommend using a Gemini Enterprise or Google AI Studio API key.`
- AI Studio 的 $10/month credits「cover Gemini API calls with your paid key, for models and agents in Playground or for Gemini API powered AI features in your own apps」；度额度（Pro $10、Ultra 5x $40、Ultra 20x $100），12 个月有效、可叠加、需 $5 预充。
- 本机检查（2026-11-30）：无任何 Gemini API key 配置；该账号的 AI Studio / Gemini API 可用性未实测，Google 社区存在同一账号在 Gemini、AI Studio、Antigravity 同时受限的报告。

## 六、Kiro（2026-11-27 官方模型页）

- 模型目录分四类：OpenAI（GPT-5.6 Sol / Terra / Luna，GPT 6 Luna、GPT 6.2 Astra 企业预览）、Anthropic（Claude Opus / Sonnet / Haiku / Fable 系列）、xAI（Grok 4.7）、开源权重（Kimi K3、DeepSeek 3.2、MiniMax M2.5 / M2.1、GLM-5、Qwen3 Coder Next）。
- 没有任何 Google / Gemini 模型。
- 档位：Free、Pro、Pro+、Pro Max、Power；按 credit 倍率计费，Auto 1.0x 为基准，Opus 5.5 2.0x，Sonnet 5.5 1.3x，Haiku 5.5 0.06x（前 100K token），Qwen3 Coder Next 0.05x。
