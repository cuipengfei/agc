# Copilot 决策模型计费信号与本机额度前后实测（2026-12-13）

> Source: GitHub Changelog 公告 `Decision models in GitHub Copilot`（https://blog.github.com/changelog/2026-12-12-decision-models-in-github-copilot-cli-and-sdk/）, 2026-12-12; GitHub Docs `Models and pricing for GitHub Copilot`（https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing）, 2026-12-13; GitHub Docs `Usage and billing metrics`（Copilot SDK）（https://docs.github.com/en/copilot/how-tos/copilot-sdk/features/usage-and-billing）, 2026-12-13; MACCUS `GitHub adds decision models to Copilot for 32 questions in one call`（https://maccus.fr/en/github-copilot-decision-models/）, 2026-12-13; RohitAI `GitHub Copilot decision models for issue routing`（https://rohitai.com/blog/copilot-decision-models-issue-routing）, 2026-12-12; DEV Community `GitHub Copilot Decision Models: 32 Structured Answers in One Pass`（https://dev.to/paullovelace/github-copilot-decision-models-32-structured-answers-in-one-pass-no-chat-turn-46fb）, 2026-12-13; aiHolics（https://aiholics.com/github-copilot-decision-models-public-preview/）, 2026-12-13; LDS（https://letsdatascience.com/news/github-copilot-adds-decision-models-in-public-preview-0ecde84f）, 2026-12-13; OpenAI Decisions 价格页转录（OpenRouter compare https://openrouter.ai/compare/openai/gpt-6-luna-decisions；Radius model catalog https://radius.earendil.com/docs/model-catalog）, 2026-12-13; microsoft/copilot-sdk release v2.0.12（https://github.com/microsoft/copilot-sdk/releases/tag/v2.0.12）, 2026-12-11; microsoft/vscode issue #349143（https://github.com/microsoft/vscode/issues/349143）, 2026-11-18; earendil-works/pi issue #12395（https://github.com/earendil-works/pi/issues/12395）, 2026-11-22; 本机 `http://localhost:4140/v1/models` 与 `/v1/decisions`、`/v1/systemone` 实测, 2026-12-13
> Collected: 2026-12-13
> Published: Unknown

本 raw 只记录模型目录字段与账户级额度快照数值，不含认证 token、cookie、账号标识或请求 ID。额度数值为账户聚合用量，不含身份信息。

## ① 官方口径：可用性说了，价格没说

Changelog 原文要点（逐字段落节选）：

```text
You can now programmatically use decision models in public preview across the Copilot SDK and all clients.
...
- **Copilot SDK:** Use the `decisions.ask` RPC across any Copilot SDK to ask up to 32 structured questions over shared context in one request, and discover available decision models (including `gpt-6-luna-decisions` and `microsoft-decision-1-1`) with `models.list`.
- **Any Copilot client or workflow:** Invoke decision models headlessly through `copilot -p` using the `--decision` option (boolean or multiple-choice) with piped standard input as shared context, returning concise text or JSONL output for scripts, skills, and workflows.
...
Decision models are available in public preview across all GitHub Copilot plans for programmatic and headless use. They do not appear in interactive model pickers.
```

全文没有价格、AI credits 消耗、限流、上下文上限与预览结束/GA 日期。

当天官方计费页（`Models and pricing for GitHub Copilot`）：

- 价格表分 OpenAI、Anthropic、Google、Fine-tuned (GitHub)、Microsoft、xAI、Moonshot AI 与图像模型八组，**没有** `gpt-6-luna-decisions` 或 `microsoft-decision-1-1` 的行。
- 表内 `GPT-6 Luna`（聊天模型，Lightweight、Default 档、≤ 272K）为输入 $0.10、缓存输入 $0.01、缓存写入 $0.125、输出 $0.50，均按每百万 token 计。
- 计费口径：1 AI credit = $0.01 USD，按模型 token 单价折算，超出套餐额度部分按此价计费。
- 同页两条带明确期限的促销作对照：Gemini 3.8 Flash 促销价延续到 2026-12-31；MAI Code 2 与 MAI Code 2 Flash 促销价到 2027-05-17，之后价格翻倍。两个决策模型没有对应说明。

## ② 社区报道的同口径观察（2026-12-12/13）

- aiHolics：公告没写决策调用如何计费、消耗多少 AI credits、适用什么限流；12 月 12 日当天价格页没有这两个模型。
- LDS：公告没说如何计价，也没说是否计入现有 Copilot 额度。
- DEV Community（Paul Lovelace）：GitHub 没公布 p95 延迟、按次或按题价格、限流、32 题之外的上下文上限与缓存行为。
- MACCUS（Marc Winer）："It is not yet known whether or how GitHub will bill decision models in Copilot, in premium requests or otherwise." 同一篇指出 2026-12-11 上线的 GPT-6.3 Astra 按提供方标价走用量计费。另记微软 Foundry 侧价格为每百万输入 token $0.042，EU 与 APAC 数据区 $0.050（含输出），模型基于 Google 开权重 Gemma 4 26B A4B；SDK 目录给微软模型列的上下文与题目合计上限为 32,768 tokens。
- RohitAI（Rohit Ramachandran）："Eligibility does not establish free usage"；计费页没有两个模型；请求里的 `usage` 字段是可选的，缺字段不等于零消耗；不要拿聊天版 Luna 或 OpenAI 直连价套 Copilot 决策路由。同文记录 SDK 报错类别 `notEnabled`、`noModel`、`unauthenticated`、`invalidRequest`、`tooLarge`，默认 `timeoutMs` 5,000 毫秒，允许 250–30,000。
- 检索 "reddit"、"Hacker News"、"community" 与两个模型名组合，未找到任何用户报告扣费金额、免费期限或价格流言；命中的内容全是新闻转述。

## ③ 本机目录：两个决策条目均为 0 单价

`GET http://localhost:4140/v1/models` 返回 14 个模型。两个决策条目逐字段：

```json
{
  "id": "gpt-6-luna-decisions",
  "picker": false,
  "type": "decisions",
  "endpoints": ["/v1/decisions"],
  "policy": null,
  "restricted_to": ["pro", "pro_plus", "individual_trial", "edu", "business", "enterprise", "max", "free"],
  "batch_size": 0,
  "default": {"cache_read_price": 0, "cache_write_price": 0, "input_price": 0, "output_price": 0},
  "long_context": null
}
```

```json
{
  "id": "microsoft-decision-1-1",
  "picker": false,
  "type": "decisions",
  "endpoints": ["/v1/systemone"],
  "policy": null,
  "restricted_to": ["pro", "pro_plus", "individual_trial", "edu", "business", "enterprise", "max", "free"],
  "batch_size": 0,
  "default": {"cache_read_price": 0, "cache_write_price": 0, "input_price": 0, "output_price": 0},
  "long_context": null
}
```

两个条目的 `billing` 只有 `restricted_to` 与 `token_prices` 两个键。`restricted_to` 均含 `free`。

## ④ 额度前后实测

方法：经本机 `:4140` 网关调用，读每个响应头 `x-quota-snapshot-premium_interactions` 的 `crUsed` 与 `totRem`。读数序列：开始（R0）→ 空窗 20 秒（R1）→ Luna 大请求批 →（R2）→ 再等 20 秒（R3）→ 微软大请求批 →（R4）→ 再等 20 秒（R5）。每次读数本身发一条短 Luna 判别请求。输入文本为随机数字串，避免命中缓存。

响应头原文（R0，字段原样）：

```text
x-quota-snapshot-premium_interactions: crUsed=29704&ent=100000&ov=0.0&ovPerm=true&rem=70.3&rst=2027-01-01T00%3A00%3A00Z&totRem=70372.8
```

七次读数：

| 读数 | crUsed | totRem |
|---|---:|---:|
| R0 开始 | 29704.0 | 70372.8 |
| R1 空窗 20 秒后 | 29704.0 | 70372.8 |
| R2 Luna 批次后 | 29704.0 | 70372.8 |
| R3 再等 20 秒 | 29704.0 | 70372.8 |
| R4 微软批次后 | 29704.0 | 70372.8 |
| R5 再等 20 秒 | 29704.0 | 70372.8 |

批次用量：

- Luna：6 次调用，合计输入 275,951 tokens（单次探测校准 1 次 + 5 次大请求）。
- 微软：11 次调用，合计输入 253,134 tokens（单次探测校准 1 次 + 10 次大请求）。

单次小请求样本（同日更早）：Luna `input_tokens: 161`、`output_tokens: 0`、`total_tokens: 161`；微软 `input_tokens: 21`、`output_tokens: 1`。

按上游直连价折算（派生值，成分如下）：Luna 275,951 × $0.10/百万 = $0.0276，约 2.8 credits；微软 253,134 × $0.042/百万 ≈ $0.0106，约 1.1 credits（1 credit = $0.01）。

结果：七次读数 `crUsed` 与 `totRem` 完全不变，增量为 0。

## ⑤ 为什么这个零变化不能单独定论

- 未做对照实验：没有用一个确定按价计费的聊天模型调用验证该响应头是否会随扣费刷新。
- 官方 SDK 文档写明推理响应头可能反映缓存的准入状态，响应头与按需额度快照都不能单独证明前一次调用的实际收费。
- 配额数值区分 `authoritative_budget` 与 `advisory_balance`；缺值与显式零不能互推。
- 既有早前记录（2026-12-13 早间，见 `raw/copilot-gateway/2026-12-13-copilot-decision-models-ga-preview-and-live-check.md`）里 `usage.cost: 0` 来自本机 `models.yml` 写死的 `cost: 0`，不是 Copilot 计费信号。

## ⑥ 上游直连价（Copilot 之外的参照）

- OpenAI：Decisions 端点只接 `gpt-6-luna`，$0.10/百万未缓存输入 token，输出免费（MACCUS；OpenRouter compare 页同价）；Radius 目录记 `gpt-6-luna-decisions` 输入 $0.10、数据保留 30 天。
- 微软：Foundry 每百万输入 token $0.042，EU 与 APAC 数据区 $0.050，含输出（MACCUS；OpenRouter 页 Azure provider 同为 $0.042/M input、output free、P50 0.16s）。
- 两家都没有公开这两个模型在 Copilot 内的单价。

## ⑦ SDK 与客户端侧的旁证（均不构成计价证据）

- `microsoft/copilot-sdk` v2.0.12（2026-12-11）默认打开 Decisions API；`taskAnalytics.classifyTrajectory` 把未钉模型的 `task_outcome` 按 50/50 分给 `microsoft-decision-1-1` 与 `gpt-6-luna-decisions`；`requested_task_demand` 与 `session_taxonomy` 改用 `gpt-6-luna-decisions`，微软模型与原 `microsoft-decision-1` 为回退；`user_correction` 默认用决策模型。
- microsoft/vscode 1.147 的实验功能 Model routers 把决策模型写死为 `gpt-6-luna-decisions`（源码常量 `MODEL_ROUTER_DECISION_MODEL`）；issue #349143 的提议方以"省掉每轮 Copilot 用量"为理由之一要求支持 BYOK 决策端点，属于使用者担心，未附扣费证据。
- earendil-works/pi issue #12395（2026-11-22）：Business 账号 `/models` 目录只有 `gpt-6-luna-decisions`，微软 `microsoft-decision-1` 调用 400；维护者 #12495 记录 Enterprise 账号两个都有且都能用，并注明 Business 未验证。

## ⑧ 证据边界

- 目录与额度只代表本机账号、2026-12-13 当日、经 `:4140` 网关的观测。
- 官方 changelog 与计费页可能随后更新；本 raw 记录的是 2026-12-13 的页面状态。
- 免费期限与到期后价格没有任何公开来源。
- 未查询 GitHub 账单页的 AI credits 明细，无法从账单侧交叉验证。
