# AI Studio 订阅每日额度与 rate-limit 页面语义（2026-12-06）

> Source: Google AI Studio 官方文档 Google AI plans（https://aistudio.google.com/docs/google-ai-plans）；Google AI Studio Rate limits 文档（https://aistudio.google.com/docs/rate-limits）；Google AI Developers Forum 主题 187831（https://discuss.ai.google.dev/t/google-ai-pro-subscriber-hitting-daily-quota-limit-in-ai-studio-build/187831）；本机 AI Studio 项目 rate-limit 页面 28 天快照（2026-12-06 粘贴）；Gemini 4 Hydrogen、Gemini 4 Neon、Gemini Nano Banana 2.1、Lyria 3.5 模型定价页
> Collected: 2026-12-06
> Published: Unknown

## 1. 官方三档表述

Google AI plans 官方页面只给三个定性词，没有请求数或 token 数：

| 档位 | AI Studio 每日额度 | 模型访问 |
|---|---|---|
| Free | Modest quota | Gemini 4 Hydrogen |
| AI Pro | Higher quota | Gemini 4 Neon、Nano Banana 2.1、Lyria 3.5 |
| AI Ultra | Highest quota | Gemini 4 Carbon、Gemini 4 Neon |

同页说明：每日额度按天重置、不使用滚动窗口；额度只在 AI Studio 网页界面（Playground 与 Build）生效；Deep Research、Antigravity Preview 这类 agent 功能需要付费 API key，不吃订阅额度。

## 2. 每模型单独设限

2026-09-29 起的改动，公告原文（页面摘录）：

> we're adding daily usage limits for each model in the AI Studio playground... Limits are much higher for Google AI Pro and Ultra subscribers.

含义：额度按模型分别计算，用尽一个模型后可以换另一个继续。

时段重置点：Google AI Developers Forum 主题 187831 的工作人员回复写明重置时间为太平洋时间午夜。

## 3. 本机 rate-limit 页面实际显示（2026-12-06）

页面地址：`https://aistudio.google.com/rate-limit?timeRange=last-28-days`。项目 `nierdaye`，档位显示「第 1 层级」，时间范围 28 天。表格含义是斜杠左边为过去 28 天峰值、右边为该档位限额。

| 模型 | 类别 | RPM | TPM | RPD |
|---|---|---|---|---|
| Gemini 4 Neon | 文本输出模型 | 4 / 1K | 646.58K / 2M | 67 / 无限制 |
| Gemini 4 Hydrogen | 文本输出模型 | 3 / 1K | 358.56K / 2M | 17 / 10K |
| Gemini 3.8 Flash | 文本输出模型 | 2 / 1K | 8 / 2M | 2 / 10K |
| Gemini 3.5 Flash Lite | 文本输出模型 | 1 / 4K | 8 / 4M | 1 / 150K |
| Gemini 4 Live | Live API | 0 / 无限制 | 0 / 250K | 0 / 无限制 |

Batch API 区块另有 Genie 4 行，并发批量请求数与排队 token 数均为 0 / 0。

## 4. 这个页面显示什么、不显示什么

Rate limits 文档中「View your active rate limits in AI Studio」按钮指向上述 URL，页面按模型列出 RPM、TPM、RPD 与当前用量。

已核实的边界：

- 项目未绑定 Cloud Billing 时，页面标 Free tier；绑定后为 Tier 1–3。本机显示 Tier 1。
- 论坛主题 187831 中 Google 工作人员说明，Pro 订阅的 AI Studio 网页额度与 API 项目档位是两笔独立的账，该页面不显示订阅池剩余量。
- 本机订阅池用尽时的提示只提供等待重置、升级 Ultra、绑定 API key 三种出口，没有数值。

## 5. Neon 的 RPD「无限制」

可核实的事实：

- rate-limit 页面 RPD 列显示「无限制」。
- Gemini 4 Neon 定价页写明 Free tier 不可用，属于付费档模型。

推断（未获官方语句支持）：付费档按计费与 spend-based 限额约束用量，因此 RPD 不设上限。这一层因果解释没有官方原文。

## 6. Tier 1 的其他约束

| 约束 | 数值 |
|---|---|
| RPM | 1,000 |
| TPM | 2,000,000 |
| Spend-based 限额 | $10 / 滚动 10 分钟 |
| 月度账单上限 | $250（账单账户级，所有关联项目共享） |

按 Neon 每百万输入 $3、输出 $15 估算，一次 10K 输入加 2K 输出约 $0.06；$250 月度上限约合 4,166 次。此为推算，未见官方示例。

## 7. 每月 $10 credits 的可用量

模型标准价（定价页）：

| 模型 | 价格 |
|---|---|
| Gemini 4 Hydrogen | 输入 $1.50 / 输出 $7.50 每百万 token |
| Gemini 4 Neon | 输入 $3.00 / 输出 $15.00 每百万 token |
| Nano Banana 2.1 | 输入 $1.50；图像输出 $30 每百万 token |
| Lyria 3.5 | $0.08 每首 |

按每次 10K 输入加 2K 输出估算，$10 约合 Hydrogen 330 次、Neon 166 次。该次数为推算，未计入 thinking token 与 Google Search grounding；Batch API 半价未计入。

## 8. 与 Gemini 应用额度的关系

Gemini 应用（`gemini.google.com`）是另一个池子，按计算量计费，Pro 为 Free 的 4 倍，每 5 小时刷新并另有周上限，同样不公布具体数字。它与 AI Studio 每日池、Antigravity 编程池、$10 API credits 互不挤占。

## 9. 观察到的关联现象

同一账号在 2048 反代触发 `verify-account` 期间，`Refresh now` 仍能正常拉取 52 个模型，档位显示 Pro。说明目录读取与生成调用走不同校验路径，额度页面无法作为生成可用性的判据。相关实测记录见 [AIStudio2API 账户状态与远程配对](2026-12-06-aistudio2api-verify-account-state-and-pairing.md)。
