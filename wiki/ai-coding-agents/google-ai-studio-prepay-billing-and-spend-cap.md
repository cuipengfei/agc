# Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界

> Sources: Google AI Studio 官方文档（google-ai-plans、billing、learn/claim-google-ai-plan-credits-in-ai-studio），2026-12-02 采集；Google Cloud Billing 文档（budgets-spend-caps、apis、billingAccounts/patch），2026-12-02 采集；Google AI 开发者论坛主题 206124、141602、207409，2026-12-02 采集；Gemini API 与本机 OMP 实测，2026-12-02
> Raw: [AI Studio Prepay、Spend Cap 与 OMP Google Provider 摘录](../../raw/ai-coding-agents/2026-12-02-ai-studio-prepay-billing-spend-cap-and-omp-google.md); [Neon 渠道与四额度池](../../raw/ai-coding-agents/2026-11-28-ai-pro-neon-channels-and-quota-pools.md)
> Updated: 2026-12-02

## Overview

Google AI Pro 每月发放的 $10 Gemini API credits 需要手动领取一次，之后才能自动续领到同一个账单账户；这笔钱只对绑定了付费账单账户的 API key 生效。Prepay 账户还要求付费余额大于 $0，否则赠送额度暂停。命令行只能管理账单绑定与预算告警，查不到剩余余额，也关不了 Auto-reload。AI Studio 的项目月度支出上限与 credits 的先后关系，官方三处材料口径不一致；按下限估算时按整月累计用量留余量，并分别记录 Billing 与 Spend 两个页面的数值。

## Credits 的领取与激活

领取入口在 AI Studio 左侧菜单的 `Claim free API credits`；已有 developer profile 和 billing account 的账号显示为 `Redeem` credits 卡片。首次流程是选项目（可保留自动创建的 `Default Gemini Project` 及其 key）、`Set up billing` 关联或新建 Cloud Billing 账户、同意 Google Developer Program 条款、`Redeem and Continue`、勾选自动应用、`Select key` 关联付费 key。

自动应用勾选项的页面文案是 `Auto-apply future Google Developer Program credits to this billing account`。勾选后，每月 grant 自动应用到该账单账户；不勾选则每月需要重新领取。每笔 grant 有效期 12 个月，面值 $10 USD。

资格只限主订阅账号。家庭组成员与 AI Plus 档没有这笔 credits；Google One 出售的消费级 AI credits 是另一套系统，不能用于 Gemini API。

## Prepay 的扣款顺序与暂停条件

Prepay 账单文档写明了激活条件与扣款顺序：

> Prepay billing accounts require a paid balance greater than $0 before promotional Google Cloud credits can apply. Google draws from your eligible promotional credits before using your $5 paid balance. If your Prepay paid balance reaches $0, promotional credits pause until you add funds.

要点有三条。最低充值金额 $5，充值余额自充值之日起 12 个月有效，不是每月必须支付的订阅费。消费时先扣赠送额度、后扣付费余额。付费余额归零时赠送额度暂停，直到再次充值。

因此「先充一点钱再白嫖 $10」成立，但充值余额是消耗品而不是押金：赠送额度用完后，请求会继续扣这笔余额，不会因为曾经充过值就停下来。

## 费用控制：Auto-reload 与 Project Spend Cap

Auto-reload 与「月度赠送额度自动应用」是两个独立开关。Auto-reload 关闭后，余额耗尽即停止 API 请求，不会自动向付款方式扣款；开启后，余额低于设置门槛时自动充值。赠送额度的自动续领不受 Auto-reload 影响。

Auto-reload 只控制「怎么买余额」，不限制「用多少」。按金额停止请求的机制是 Project spend cap，官方描述为 `stop paid API requests after reaching a budget you choose`：按项目设置，项目内所有 API key 的累计用量计入上限，每月第一天按太平洋时间重置，页面标注为实验性功能。

两处延迟直接影响止损精度。计费处理存在约 10 分钟的延迟，页面原文为 `There may be a delay of up to 10 minutes before usage is reflected.`；在这段时间内仍可能产生超额用量。所以 cap 是软边界，不是精确的金额截止线。

## 计算口径：上限是否包含赠送额度

这是本次核对里唯一没有结论的问题，三处官方材料互相推不出对方。

> **Status: Disputed**
> AI Studio 的项目月度上限文档没有写明该上限在抵扣赠送额度之前还是之后计算，只写了适用范围与重置规则。AI Studio 领取指南 FAQ 写 `Your monthly API credits are used before the cap ever matters`，暗示 credits 先于上限生效。Cloud Billing 的 spend cap budgets 文档写 `The estimated costs are calculated based on the list price of services and don't include savings and credits.`，但该文档描述的是 Cloud Console `Budgets & alerts` 中的另一个功能，没有证据表明 AI Studio 的项目上限复用同一实现。论坛两个案例触发的是账户级上限，用户在有赠送额度时仍被拦停，只能作为参考线索。AI Studio 项目上限的实际口径未核实。

在口径确定之前，只能同时记录两类数值，不能凭其中一项下结论：Billing 页面的剩余赠金余额，与 Spend 页面的累计用量。页面展示的用量与触发上限所用的计算可能是两套数字，两者的增减关系只能作为观察线索。

观察方法：过几小时后（Billing 页面最长 24 小时刷新）分别记录 Billing 的赠金余额变化与 Spend 页面累计额变化。两项数字变动是否一致，只能说明两个页面展示之间的关系；要确认上限的计算口径，仍需官方说明或受控实验。

## 命令行与 API 的查询边界

| 需求 | 可用入口 | 结果 |
|---|---|---|
| 账单绑定与账户信息 | `gcloud billing accounts`、`gcloud billing projects` | 可查 `open`、`currencyCode`、`billingEnabled` |
| 预算告警 | `gcloud billing budgets` | 只发邮件或 Pub/Sub，不返回余额，不停服 |
| 已消费金额明细 | Cloud Billing Export 到 BigQuery | 有消费明细，缺充值记录，延迟数小时 |
| 调用量与状态码 | Cloud Monitoring 的 Gemini API 指标 | 只有次数，没有金额 |
| 预充余额、赠送额度余额 | 无 | gcloud 与公开 Cloud Billing API 都没有端点 |
| 充值、Auto-reload 开关 | 无 | 公开 API 未找到对应接口；网页内部接口尚未核查 |

本机 `gcloud billing`（含 alpha、beta）只有 `accounts`、`projects`、`budgets` 三组子命令。公开 Cloud Billing REST API 覆盖账户绑定、SKU 单价与预算管理，`billingAccounts.patch` 当前仅支持修改 `displayName`。论坛功能请求主题 206124 在 2026-11-27 提出读取 Prepay 余额的接口，Google 人员 2026-11-30 回复已转交产品经理，目前没有可用端点。

## 实测报错对照

| 请求 | 状态 | 响应要点 | 当时未核实 |
|---|---|---|---|
| `gemini-flash-latest:generateContent` | 503 | `This model is currently experiencing high demand` | 恢复时间 |
| `GET /v1beta/models` | 200 | 目录包含 `gemini-4-neon` 等模型 | — |
| `gemini-4-neon:generateContent` | 429 | Free Tier 指标，`limit` 为 `0` | 该 key 的账单关联与余额 |
| `gemini-2.5-flash:generateContent` | 404 | 已对新用户停用，建议改用 `gemini-3.5-flash-lite` | — |
| OMP `google/gemini-4-neon` | 402 | `Your prepayment credits are depleted.` | 该项目的 paid balance |
| OMP `google/gemini-4-hydrogen` | 200 | 正常生成回复 | 计费归属明细 |

429 的响应字段是 `generativelanguage.googleapis.com/generate_content_free_tier_requests` 与 `GenerateRequestsPerDayPerProjectPerModel-FreeTier`，说明这次请求按 Free Tier 额度检查。模型目录可见只代表 key 在该端点被接受，不代表有生成权限。

## 非美元账单的换算

新加坡元账单账户中，面值 $10 USD 的月度赠金显示为 SGD 12.91，换算约 1 USD ≈ 1.29 SGD（12.91 ÷ 10 = 1.291）。给新加坡元账户设月度上限时，直接按页面显示的 SGD 剩余赠金计算，不要照搬 `10` 这个数字。赠金到期日显示 2027-12-02，与「每笔 grant 12 个月」的规则一致。

## See Also

- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — 四个额度池、AI Studio 网页池与网页逆向代理
- [Google AI Pro 下 Claude Opus 5.5 与 Gemini 4 Neon 的渠道及 OMP 接入](google-ai-pro-opus55-neon-omp-channels.md) — OMP 的 `google` provider 启用与运行期端点
- [Google AI 套餐权益目录：Pro 相对免费与 Plus 解锁什么](google-ai-pro-plan-benefits.md) — AI credits 加购与套餐权益
- [华为 GSpace 完成 Google AI Studio 账号设备验证](huawei-gspace-ai-studio-verification.md) — 华为手机 GSpace 容器通过 AI Studio 设备验证的实测链路
