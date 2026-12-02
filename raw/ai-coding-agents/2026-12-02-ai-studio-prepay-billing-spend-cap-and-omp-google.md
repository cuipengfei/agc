# Google AI Studio Prepay 账单、月度 Credits、Spend Cap 与 OMP Google Provider 摘录

> Source: aistudio.google.com/docs/google-ai-plans；aistudio.google.com/docs/billing；aistudio.google.com/learn/claim-google-ai-plan-credits-in-ai-studio；docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps；docs.cloud.google.com/billing/docs/apis；docs.cloud.google.com/billing/docs/reference/rest/v1/billingAccounts/patch；discuss.ai.google.dev 主题 206124、141602、207409；Gemini API 与本机 OMP 命令行实测；账号账单页面摘录（已去除账号标识、项目 ID 与账单账户 ID）
> Collected: 2026-12-02
> Published: 官方文档无版本日期，标 Unknown；论坛主题 2026-11-27 提出、2026-11-30 回复

## 1. AI Studio 套餐文档（aistudio.google.com/docs/google-ai-plans 原文摘录）

订阅额度与 AI Studio 网页的关系：

```text
Your Google AI plan daily quota applies only within the Google AI Studio web interface. Claimed Google Cloud credits apply to Gemini API requests made with a paid API key.
```

AI Studio 内 agent 类功能的额度限制：

```text
Google AI plans do not include subscription quota for agents like Deep Research or Antigravity Preview. These features require a paid API key, which can draw from your claimed API credits.
```

Prepay 账单的激活条件与扣款顺序：

> Prepay billing accounts require a paid balance greater than $0 before promotional Google Cloud credits can apply. Google draws from your eligible promotional credits before using your $5 paid balance. If your Prepay paid balance reaches $0, promotional credits pause until you add funds.

月度 credits 的有效期：

```text
Each monthly grant lasts 12 months
```

领取流程（页面流程摘录，非逐字）：AI Studio 左侧 `Claim free API credits` 入口；已有 developer profile 与 billing account 时显示 `Redeem` credits 卡片。流程依次为选择现有 Cloud 项目或保留自动创建的 `Default Gemini Project`、`Set up billing` 关联或新建 Cloud Billing 账户、阅读并同意 Google Developer Program 条款、`Redeem and Continue`、勾选自动应用后续 credits、`Select key` 关联付费 API key。自动应用勾选项的页面文案：

```text
Auto-apply future Google Developer Program credits to this billing account
```

资格限制（与既有 raw 一致）：月度 API credits 只发给主订阅账号，家庭组与 AI Plus 档没有资格。

## 2. AI Studio 账单文档（aistudio.google.com/docs/billing 摘录）

Prepay 最低充值金额为 $5，充值余额自充值之日起 12 个月有效，不是每月必须充值的订阅费。

Auto-reload 的入口与作用：`Available credits` 区域下的 `Manage auto-reload`，可设置余额门槛，余额低于门槛时自动向已保存的付款方式扣款充值。自动充值（Auto-reload）与`月度赠送额度自动应用`是两个独立开关。

计费处理存在延迟，页面记为约 10 分钟：

```text
There may be a delay of up to 10 minutes before usage is reflected.
```

月度支出上限（Project spend cap）的定位：

```text
stop paid API requests after reaching a budget you choose
```

Project spend cap 的适用范围与重置规则：按项目设置，项目内所有 API key 的累计用量计入该上限；每月第一天按太平洋时间重置；页面标注该功能为实验性。文档没有写明该上限在抵扣赠送额度之前还是之后计算。

## 3. AI Studio 领取指南 FAQ（aistudio.google.com/learn/claim-google-ai-plan-credits-in-ai-studio 原文摘录）

```text
Your monthly API credits are used before the cap ever matters
```

该句与 Cloud Billing spend cap budgets 文档的计算规则不同源，见第 4 节。

## 4. Cloud Billing spend cap budgets 文档（docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps 原文摘录）

该文档描述的是 Cloud Console `Budgets & alerts` 中创建的 spend cap budgets，适用服务包含 Gemini API（`generativelanguage.googleapis.com`）。计算规则原文：

```text
The estimated costs are calculated based on the list price of services and don't include savings and credits.
```

限制说明中重复同一规则：上限按服务公开标价的估算费用计算，不扣除折扣与赠送额度。文档没有说明 AI Studio 的项目月度上限复用同一实现。

## 5. Cloud Billing API 与 gcloud 的能力边界（2026-12-02 本机核对）

本机 `gcloud billing --help`、`gcloud alpha billing --help`、`gcloud beta billing --help` 列出的子命令只有 `accounts`、`projects`、`budgets` 三组。

`gcloud billing accounts describe <BILLING_ACCOUNT_ID>` 返回账单账户的 `open: true`、`currencyCode: SGD` 等元数据；`gcloud billing projects describe <PROJECT_ID>` 返回 `billingEnabled: true`。两者都不返回预充余额、赠送额度余额或 Auto-reload 开关状态。

`gcloud billing budgets` 只创建预算与告警（邮件或 Pub/Sub），不返回剩余额度，也不会自动停止 API 请求。

公开 Cloud Billing REST API 文档（docs.cloud.google.com/billing/docs/apis）覆盖账单账户绑定、SKU 单价查询与预算管理，没有 Prepay 余额、promotional credits 余额、充值或 Auto-reload 设置端点。`billingAccounts.patch` 文档写明当前仅支持修改 `displayName`。

Google AI 开发者论坛功能请求（主题 206124，2026-11-27 提出）：

```text
Feature request: API endpoint to read prepay credit balance or low balance alerts
```

Google 人员于 2026-11-30 回复已转交产品经理，目前没有可用的余额查询接口。

可用于间接观察的替代路径：Cloud Billing Export to BigQuery 可查已消费金额明细，不含充值记录且有数小时延迟；Cloud Monitoring 的 Gemini API 指标只有调用量与状态码，没有金额；`gcloud billing budgets` 只有告警。

## 6. 论坛案例（账户级上限，参考线索）

主题 141602：用户账户仍有可用赠送额度、实际账单扣款为 0，累计总用量达到账户级上限后接口返回 429 被暂停。

主题 207409：账户每月 Gemini API 上限拦截了 hackathon 奖励 credits 的使用。

两个案例触发的是账户级上限（billing-account monthly spend cap），与 AI Studio 的项目月度上限不是同一功能，只能作为参考线索。

## 7. Gemini API 实测记录（2026-12-02）

请求 `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent`，连续两次返回 HTTP 503，响应正文：

```text
This model is currently experiencing high demand
```

同一 key 请求 `GET https://generativelanguage.googleapis.com/v1beta/models` 返回 HTTP 200，目录包含 `gemini-4-neon`、`gemini-4-carbon`、`gemini-4-hydrogen`、`gemini-4-argon`。

请求 `POST .../models/gemini-4-neon:generateContent` 返回 HTTP 429 RESOURCE_EXHAUSTED，响应字段：

```json
{
  "quotaMetric": "generativelanguage.googleapis.com/generate_content_free_tier_requests",
  "quotaId": "GenerateRequestsPerDayPerProjectPerModel-FreeTier",
  "limit": "0"
}
```

该 key 的账单关联与该时刻的账户余额均未核对，只记录响应字段。

请求 `POST .../models/gemini-2.5-flash:generateContent` 返回 HTTP 404，响应说明该模型已对新用户停用并建议改用 `gemini-3.5-flash-lite`；对 `gemini-3.5-flash-lite` 的同类请求返回 HTTP 503，正文同为高需求提示。

## 8. OMP 实测记录（2026-12-02，本机）

`omp models refresh` 退出码 0，`google` provider 列出 66 个模型，其中 `gemini-4-neon` 标为 1M context、262K max-output、thinking 支持到 `xhigh`。

`omp -p --model google/gemini-4-neon "Reply with exactly: OK"` 的响应：

```text
Google API error (402): Your prepayment credits are depleted.
```

该 key 所属项目的 paid balance 在请求时刻未核对。

同日稍后，本会话运行在 `google/gemini-4-hydrogen` 上并正常生成回复。

`~/.omp/agent/config.yml` 的 `enabledModels` 新增 `  - google/*`，YAML 解析通过，`omp config get enabledModels` 返回列表末尾包含该条目；`modelRoles` 未改动。

## 9. OMP Google Provider 运行期端点（dist/cli.js 静态读取）

默认 base 常量：

```text
https://generativelanguage.googleapis.com/v1beta
```

模型列表请求构造中出现 `models`、`key`、`pageSize`、`pageToken` 参数。

生成路径：

```text
https://generativelanguage.googleapis.com/v1beta/models/<model>:streamGenerateContent?alt=sse
https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent
```

流式请求把 key 放在 `x-goog-api-key` 请求头，模型列表把 key 放在查询参数。`aiplatform.googleapis.com` 只用于 `google-vertex` provider；`oauth2.googleapis.com` 只用于 Antigravity CLI 凭据刷新与 Vertex ADC，API key 模式的 `google` provider 不经过这两个域名。

`models.yml` 的实际 `baseUrl` 是否覆盖默认值未核实（文件读取被凭据保护拦截）。

## 10. 账号账单页面摘录（已去除账号标识）

新加坡元账单账户中，面值 $10 USD 的月度赠金显示为 SGD 12.91，换算 1 USD ≈ 1.29 SGD（12.91 ÷ 10 = 1.291），赠金到期日显示 2027-12-02。Auto-reload 处于关闭状态时，预付费余额为 12 月 2 日充入的 SGD 7.00，账户层级上限显示 SGD 322.56。

Gemini API 支出页显示项目月度上限进度 `SGD0.20 / SGD5.00`，页面标注该上限为实验性、约 10 分钟延迟内可能产生超额用量、每月第一天按太平洋标准时间重置。
