# OpenCode Go 套餐、共享额度与跨客户端规则

> Sources: OpenCode Go 官方文档与 Console 页, 2026-12-18; GitHub `anomalyco/opencode` issues #60311/#54875 与 PR #61406, 2026-12-18；SubQ Savant 1.4 官方文档与基准表, 2026-12-20；OpenCode Go 额度页（via info-tracker 2026-12-23 采集 diff）；OpenCode Go 额度页（via info-tracker 2026-12-24 采集 diff）
> Raw: [OpenCode Go 套餐、共享额度与跨客户端规则摘录](../../raw/opencode/2026-12-18-opencode-go-plans-and-quota-rules.md); [SubQ Savant 1.4 模型档案与基准定位](../../raw/opencode/2026-12-20-subq-savant-1-4-model-profile.md); [info-tracker 2026-12-23 运行记录与 OpenCode Go 模型调整摘录](../../raw/agent-tooling/2026-12-23-info-tracker-run-and-opencode-go-models.md); [info-tracker 2026-12-24 运行记录与 OpenCode Go SubQ Savant 额度表变动摘录](../../raw/agent-tooling/2026-12-24-info-tracker-run-and-opencode-go-subq-savant.md)
> Updated: 2026-12-24

## Overview

OpenCode Go 是 OpenCode 的低价包月模型订阅，分 Go（`$10/month`）、Go Plus（`$40/month`）、Go Teams（`$20/member/month`）。Go 与 Go Plus 也提供 3、6、12 个月周期，按 5%、7.5%、10% 折扣计价；Go Teams 只有月付。包含 31 个模型，主力是开源编码模型加少量 Anthropic/OpenAI/Google 小模型；套餐内所有付费模型共享同一个 allowance 池，5 小时窗口占月额 20%，周窗口占 50%，月额度按计费周期重置。

## 套餐与周期价格

| 计划 | 价格 | 说明 |
| --- | --- | --- |
| Go | `$10/month` | 较低价模型访问；3 months $28.50 ($9.50/mo)，6 months $55.50 ($9.25/mo)，12 months $108 ($9/mo) |
| Go Plus | `$40/month` | 更高额度；3 months $114 ($38/mo)，6 months $222 ($37/mo)，12 months $432 ($36/mo) |
| Go Teams | `$20/member/month` | 每成员各自限额，每个模型比 Go 每月多 `$5`；仅月付 |

- 退款：在扣费后 14 天内申请，且该周期额度使用不超过一半时可退；用量 5% 或以下全额退，5% 到 50% 按比例退，每年一次。未领取的礼品 30 天后自动退款。

## 模型阵容

Console 页当前列出 `31 models`，所有 Go 模型共享同一限额。与第 12 月其他套餐横向相关的关键行（Go 月额度 / Go Plus 月额度）：

| 模型 | Est. requests / 5 hr (Go; Go Plus) | Monthly limit (Go; Go Plus) |
| --- | --- | --- |
| Kimi K3 | 98; 392 | $15; $60 |
| Gemini 4 Argon | 142; 566 | $15; $60 |
| Qwen3.8 Max | 162; 647 | $15; $60 |
| Grok 4.7 | 169; 676 | $15; $60 |
| GLM-5.4 | 198; 792 | $15; $60 |
| Qwen4 Max | 463; 1,850 | $15; $60 |
| Kimi K3.1 Pro | 588; 1,180 | $60; $120 |
| MiniMax M4 | 790; 3,160 | $15; $60 |
| DeepSeek V4 Pro | 1,040; 4,180 | $15; $60 |
| GPT-5.6 Luna | 2,050; 8,200 | $15; $60 |
| GLM-5.3 | 2,640; 5,280 | $200; $400 |
| Hy4 | 2,710; 10,800 | $60; $240 |
| MiniMax-M3 | 3,210; 9,620 | $60; $180 |
| MiMo-V2.6-Pro | 3,260; 13,000 | $15; $60 |
| Claude Haiku 5.5 | 3,850; 15,400 | $15; $60 |
| GPT-6 Luna | 4,230; 16,900 | $15; $60 |
| GLM-5.3-Flash | 6,320; 18,900 | $60; $180 |
| DeepSeek V4.1 Flash 1214 | 43,300; 86,700 | $100; $200 |

- 列表里没有 Opus 5.5、Astra 6.3、Gemini 4 Neon 这类前沿闭源旗舰；Anthropic/OpenAI/Google 行是 Claude Haiku 5.5、GPT-5.6 Luna、GPT-6 Luna、Gemini 4 Argon 等。
- 免费模型兜底包括 Beam Contributor、Iceman Contributor、SubQ Savant 1.4 Free（标 `∞`，部分有地区与限时限制），其 4M 上下文长文本模型定位见 [SubQ Savant 1.4 模型档案](../ai-coding-agents/subq-savant-1-4-long-context-model-profile.md)。

> **Status: Outdated** (2026-12-24)
> `2026-12-24` 对 `https://opencode.ai/go/` 的 `info-tracker` 采集 diff 显示，`SubQ Savant 1.4 Free` 行已从页面移除；当前仍保留在免费 `∞` 行的为 `Beam Contributor` 与 `Iceman Contributor Free`。

### 2026-12-22 至 12-24 模型与额度表增量

上文「31 models」为 2026-12-18 时点记录；页面模型清单会随上下架调整，实时总数以 Console 页面为准。2026-12-22 至 12-23 两次 `opencode.ai/go/` 采集变化如下：

- **`Step 5`**：12-22 去掉限时标签并把额度从 `1,700`（Go）/ `5,110`（Go Plus）降至 `426` / `1,700` 每 5 小时预估请求、月度限额从 `$60` / `$180` 降至 `$15` / `$60`；12-23 进一步去掉 `New` 标签，上述额度数值不再变动。
- **12-23 新增 4 款模型**（下表第三、四列均为额度而非套餐售价）：

| 模型 | Est. requests / 5 hr (Go; Go Plus) | Monthly limit (Go; Go Plus) | 抓取时标签 |
| --- | --- | --- | --- |
| GLM-5.3 Fast | 105; 418 | $20; $80 | New |
| Kimi K3.1 Pro Fast | 117; 468 | $20; $80 | New |
| Kimi K3.2 Flash | 2,650; 10,600 | $15; $60 | New |
| DeepSeek V4.1 Flash 1214 Fast | 4,300; 17,200 | $20; $80 | New |

- **12-23 移除与标签调整**：移除 `Muse Spark 1.2 Contributor` 和 `Muse Spark 1.3 Contributor`；`Grok 4.7` 新增 `Limited regions` 标记；`GLM-5.4`、`MiniMax M4`、`Beam Contributor`、`SubQ Savant 1.4 Free` 去掉 `New` 标记（额度不变）。
- **12-24 `SubQ Savant` 表格变动（两项并列 diff）**：移除 `SubQ Savant 1.4 Free`（原标 `Limited regions`、`Limited time`、`∞`），同时新增 `SubQ Savant 1.4`（`Limited regions`）与 `SubQ Savant 1.5`（`New`、`Limited regions`）两行额度项，二者均为每 5 小时预估请求 `7,020`（Go）/ `28,100`（Go Plus）、月度使用金额上限 `$30`（Go）/ `$120`（Go Plus）（额度上限权重，非订阅售价）。

## 共享额度机制

- 付费模型共享一个 allowance；Go Teams 每个成员各自一个 allowance。
- 5 小时上限为月额度的 20%，从首次使用开始持续 5 小时；周上限为月额度的 50%，周一 00:00 UTC 重置；月额度按计费周期每月重置。
- 每个模型展示的 monthly limit 是权重：$1.50 用在月额 $15 的模型上消耗 10% 月额度；$6 用在月额 $60 的模型上也消耗 10%。
- 达到上限后可继续用免费模型；开启 Use balance / Extra Usage 后按 Console 余额继续调用。
- 文档一度写成按模型独立计额，导致 2026 年社区 issue（#60311、#54875）报告一个模型耗尽 5h 后全部 Go 模型被锁；PR #61406 将文档改为共享额度池口径，Console 也显示单一 aggregate gauge。

## API、客户端与隐私

- 模型调用基址 `https://opencode.ai/inference/go`；模型列表 `GET https://opencode.ai/inference/go/v1/models`。
- 用量端点 `GET https://opencode.ai/inference/go/v1/usage`，返回 `rolling`（5-hour）、`weekly`、`monthly` 三个 meter，每个有 `status`、`percent`、`resetsAt`。
- 客户端需发送典型 coding-agent 流量、自己的 User-Agent、稳定 `x-opencode-session` 会话 ID。已验证客户端包括 OpenCode、Hermes、Claude Code、Codex、ZCode、Pi、jcode、OpenClaw、Kilo Code CLI、MiMo Code 等；缺 session header 的旧版或问题客户端会在文档中标出。
- 隐私表：Claude Haiku 5.5 / GPT-6 Luna / GPT-5.6 Luna / Grok 4.7 为 30 days，Gemini 4 Argon 为 55 days；GLM-5.3/5.3-Flash/5.4、Kimi K3/K3.1 Pro、Qwen4 Max/Qwen3.8 Max/Qwen3.8 Flash、MiniMax M4/M3/M3.1 Flash 等为 0 days。DeepSeek V4.1 Flash 1214 与 DeepSeek V4 Pro 标 0 days，脚注写明 ZDR 协议按月续签，当前有效期至 December 31, 2026。
- 默认 Go 会屏蔽训练用途的 paid endpoints；workspace owner/admin 可在 Settings › Privacy 修改。

## See Also

- [omp pass 与 OpenCode Go 套餐对比](../ai-coding-agents/omp-pass-vs-opencode-go.md)
- [fal 收购 Stencil Labs 与 omp pass](../omp/omp-pass-subscription-and-fal-acquisition.md)
- [Stencil Spotlight：工具输出的相关性评分](../omp/spotlight-relevance-scoring.md)
- [GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态](../copilot-gateway/copilot-changelog-2026-12.md) — 月度价格变动记录
