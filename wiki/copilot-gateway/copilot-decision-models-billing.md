# Copilot 决策模型的计费信号：目录 0 单价与预览期额度实测

> Sources: GitHub Changelog `Decision models in GitHub Copilot`, 2026-12-12; GitHub Docs `Models and pricing for GitHub Copilot` 与 `Usage and billing metrics`, 2026-12-13; 本机 `:4140` 目录与额度探针, 2026-12-13; MACCUS、RohitAI、DEV Community、aiHolics、LDS, 2026-12-12/13; microsoft/copilot-sdk v2.0.12, 2026-12-11; microsoft/vscode issue #349143, 2026-11-18; earendil-works/pi issue #12395, 2026-11-22
> Raw: [计费信号与额度实测](../../raw/copilot-gateway/2026-12-13-copilot-decision-models-billing-signals-and-quota-probe.md); [公开预览复核与本机探测](../../raw/copilot-gateway/2026-12-13-copilot-decision-models-ga-preview-and-live-check.md)
> Updated: 2026-12-13

## Overview

2026-12-12 GitHub 把 `gpt-6-luna-decisions` 与 `microsoft-decision-1-1` 以公开预览开放给所有 Copilot 套餐，但公告只写了可用性，没有价格、限流与结束日期，官方计费页也没有这两个条目。本机同日核查：两个模型在 Copilot 目录里四项单价全为 0、`restricted_to` 都含 `free`；约 53 万输入 token 的调用之后，账户额度头的 `crUsed` 与 `totRem` 没有变化。这个零变化缺一个对照实验，不能单独当成"永久免费"的证据。

## 官方口径：只说可用，不说价格

Changelog 的完整范围是：公开预览、所有 Copilot 套餐、只能通过 SDK `decisions.ask`（单请求最多 32 个结构化问题）或 `copilot -p --decision` 编程调用，不进交互式模型选择器。全文没有价格、AI credits 消耗、限流、上下文上限，也没有 GA 日期。

当天官方计费页的状态：

- 价格表有 OpenAI、Anthropic、Google、Fine-tuned (GitHub)、Microsoft、xAI、Moonshot AI 与图像模型八组，没有这两个决策模型。
- 表内 `GPT-6 Luna` 是聊天模型：输入 $0.10、缓存输入 $0.01、缓存写入 $0.125、输出 $0.50（每百万 token）。它与 `gpt-6-luna-decisions` 是两个条目，不能互相套价。
- 计费规则是 1 AI credit = $0.01，按模型 token 单价折算，超出套餐额度部分按此价计。
- 同页的促销都带明确期限（Gemini 3.8 Flash 到 2026-12-31；MAI Code 2 与 MAI Code 2 Flash 到 2027-05-17，之后翻倍），两个决策模型没有对应说明。

四家社区报道（aiHolics、LDS、DEV Community、MACCUS）都专门指出 GitHub 没公布计费方式；RohitAI 的措辞最直接："Eligibility does not establish free usage"，并且提醒请求里的 `usage` 字段是可选的，缺字段不等于零消耗。

## 目录里的计费字段

本机 `GET :4140/v1/models` 返回 14 个模型，两个决策条目：

| 字段 | `gpt-6-luna-decisions` | `microsoft-decision-1-1` |
|---|---|---|
| 端点 | `/v1/decisions` | `/v1/systemone` |
| 选择器 | 否 | 否 |
| `policy` | 无 | 无 |
| `restricted_to` | 8 档，含 `free` | 8 档，含 `free` |
| 输入、输出、缓存读、缓存写 | 全 0 | 全 0 |
| `batch_size` | 0 | 0 |
| `long_context` | 无 | 无 |

两个条目的 `billing` 只有 `restricted_to` 与 `token_prices` 两个键。`restricted_to` 的完整取值是 `pro`、`pro_plus`、`individual_trial`、`edu`、`business`、`enterprise`、`max`、`free`。

## 预览期的额度前后实测

方法是读每个响应头 `x-quota-snapshot-premium_interactions` 的 `crUsed` 与 `totRem`，在批量调用前后取七次读数，中间插一次 20 秒空窗，并再等 20 秒观察是否延迟入账。请求输入用随机数字串，避免命中缓存。

| 读数点 | crUsed | totRem |
|---|---:|---:|
| 开始 | 29704.0 | 70372.8 |
| 空窗 20 秒 | 29704.0 | 70372.8 |
| Luna 批后 | 29704.0 | 70372.8 |
| 再等 20 秒 | 29704.0 | 70372.8 |
| 微软批后 | 29704.0 | 70372.8 |
| 再等 20 秒 | 29704.0 | 70372.8 |

用量：Luna 6 次调用、合计输入 275,951 tokens；微软 11 次调用、合计输入 253,134 tokens。按上游直连价折算应分别为 $0.0276（约 2.8 credits）与约 $0.0106（约 1.1 credits），属于看得出来的量级。实际增量为 0。

## 这个零变化还不能单独定论

- 没做对照实验：没有用一个确定按价计费的聊天模型验证该响应头会随扣费刷新。
- 官方 SDK 文档写明推理响应头可能反映缓存的准入状态，响应头与按需额度快照都不能单独证明前一次调用的实际收费。
- 配额读数区分 `authoritative_budget` 与 `advisory_balance`，缺值与零不能互推。
- 本机另一处 `cost: 0` 来自 `models.yml` 写死的配置（见既有 raw），不是 Copilot 计费信号。

## 上游直连价与量级

Copilot 之外，两家的公开价是：Luna Decisions $0.10/百万未缓存输入 token、输出免费；微软 1.1 在 Foundry 为 $0.042/百万输入 token，EU 与 APAC 数据区 $0.050，含输出。Copilot 内单价两家都没公布。

按本机单次调用 161（Luna）与 21（微软）个输入 token 估算，即使将来按直连价计费，每次调用也在十万分之一美元的量级，对判别用途的成本压力很小。

## SDK 与客户端侧的旁证

- copilot-sdk v2.0.12（2026-12-11）默认开启 Decisions API，并把会话结果分类里的 `task_outcome` 按 50/50 分给两个决策模型；另两项检查默认走 Luna、微软作回退。GitHub 在自家 SDK 里高频自调用，说明它把这当作低成本基础设施。
- VS Code 1.147 的实验 Model routers 把决策模型写死为 `gpt-6-luna-decisions`；issue #349143 的提议方以"省掉每轮 Copilot 用量"为理由要求支持自托管决策端点，属于担心，未附扣费证据。
- Pi #12395：2026-11-22 时 Business 账号目录只有 Luna 决策模型，微软模型只在 Enterprise 出现。套餐可见性会随账号与时间变化，判断自己能不能用要以账号的 `models.list` 为准。

## 怎么盯住变化

- 定期拉 `/v1/models`，看两个条目的 `billing.token_prices` 何时变成非 0，以及 `restricted_to` 是否收窄。
- 查 GitHub 账单页的 AI credits 用量明细，确认预览期调用是否出现条目。
- 目录里的 0 不会告诉你预览何时结束；结束与定价只能从公告或上述两个信号观察。

## 证据边界

- 目录与额度只代表本机账号、2026-12-13 当日、经 `:4140` 网关的观测。
- 未查账单页，账单侧没有交叉验证。
- 免费期限与到期价格没有任何公开来源；社区侧也没有扣费报告或价格流言。

## See Also

- [GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态](copilot-changelog-2026-12.md)
- [Copilot 网关 systemone 路由与 OMP judge 主备链接入](systemone-route-judge-chain-and-omp-config.md)
- [同一模型名跨两个协议面时的模型 ID 分叉](../ai-coding-agents/copilot-decisions-model-identity.md)
- [Gateway catalog 是客户端配置的权威源](../model-gateway-mismatch/gateway-catalog-as-config-authority.md)
- [两个决策模型的口碑与独立实测](../ai-coding-agents/decision-models-reputation.md)
