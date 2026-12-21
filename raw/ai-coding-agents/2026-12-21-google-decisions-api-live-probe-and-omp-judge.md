# Google Decisions API 实测与 OMP 19.8.6 judge 回退链接入记录

> Source: 本机只读探测、隔离 E2E 回退验证与 OMP 19.8.6 源码摘录（/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/dist/cli.js）
> Collected: 2026-12-21
> Published: 2026-12-15

注：所有请求仅在内存中读取 `/home/cpf/.omp/agent/agent.db` 内 Google API Key（`id=11`），未打印或记录任何密钥字面值。

## 1. Google Decisions API 端点与 `gemini-decision-2` 公开规格（2026-12-15）

- 官方文档：`https://aistudio.google.com/docs/decisions-api`、`https://aistudio.google.com/docs/models/gemini-decision-2`
- 端点：`POST https://generativelanguage.googleapis.com/v1beta/decisions`，认证头：`x-goog-api-key`。
- `gemini-decision-2`（released December 15, 2026）：单次请求最多评估 1,000 个 typed questions，共享输入上限 262,144 input tokens（支持 text、image、audio、video、PDF），0 output tokens。
- 定价：Paid Tier 输入 `$0.10` / 1M tokens，无输出 token 费用，无 context caching，无 Batch API；Free Tier 免费但输入用于改进产品。
- 题型变化：
  - `noul`（Yes/No）：概率范围由 `gemini-decision-1` 的 `0.01–0.99` 扩展为完整 `0 to 1`。
  - `choice`（2–255 无序选项）：返回 top option、各选项概率与 confidence。
  - `score`（2–255 有序 rubric）：改用 spread-aware confidence（取代 Decision 1 的 `max(probabilities)`）。

## 2. 本机直连冒烟（2026-12-21）

使用 3 题 `zbs` 报文测试：

- `gemini-decision-1`：HTTP `200`，`1.69s`，`233` input tokens / `0` output tokens（单题 `noul` `1.01s`）。
- `gemini-decision-2`：HTTP `200`，`0.89s`，`208` input tokens / `0` output tokens（单题 `noul` `0.98s`）。

## 3. OMP 19.8.6 目录边界与 `cli.js` 源码摘录

`omp models --kind judge`（2026-12-21 实测）：

- `copilot-api`：`gpt-6-luna-decisions`（1M context / 945K max-out / images: yes）、`microsoft-decision-1-1`（128K context / 16K max-out / images: no）。
- `Gemini API key`：仅内置 `gemini-decision-1`（262K context / 236K max-out / images: yes），未收录 `gemini-decision-2`。

在 `models.yml` 为内置 provider 定义自定义模型时会触发 `e_s` 校验（`cli.js`）：

```js
function e_s(e,t,n){if(!t.baseUrl)throw Error(`Provider ${e}: "baseUrl" is required when defining custom models.`);if(n==="runtime-register"?!t.apiKey&&!t.oauthConfigured:!t.apiKey&&(t.auth??"apiKey")!=="none"&&(t.auth??"apiKey")!=="oauth")throw Error(n==="runtime-register"?`Provider ${e}: "apiKey" or "oauth" is required when defining models.`:`Provider ${e}: "apiKey" is required when defining custom models unless auth is "none" or "oauth".`)}
```

`yjt` 过滤逻辑（`cli.js`）：只要 `judge` 链中存在任意 `native` 决策模型，就会滤掉首个 `native` 项之后的非 `native` 项（`@tiny`、`@smol`、`@default`）：

```js
function yjt(e){let t=e.findIndex((n)=>FY(n)==="native");if(t<0)return e;return e.filter((n,r)=>r<t||FY(n)==="native")}
```

## 4. 隔离 E2E 回退验证与当前正式配置（2026-12-21）

- 使用临时 `PI_CODING_AGENT_DIR` 复制配置并用本地 HTTP `503` 桩拦截 `copilot-api` 与 `typesafe-zen`，验证 `judge_batch` 自动回退到 `google/gemini-decision-1`（`done: 1`、`failed: 0`、`cost: 9.6e-06`）。
- `/home/cpf/.omp/agent/config.yml`（已通过 `./pull.sh` 同步至 `/home/cpf/code-inside/agc/omp/agent/config.yml`）当前配置：
  - `modelRoles.judge: copilot-api/microsoft-decision-1-1`（第 98 行）
  - `retry.fallbackChains.judge`（第 285–291 行）：
    1. `copilot-api/gpt-6-luna-decisions`
    2. `google/gemini-decision-1`
    3. `typesafe-zen/jev-1.13-free`
    4. `@tiny`
    5. `@smol`
    6. `@default`
- 注意：调序后 `google/gemini-decision-1` 位于免费 `typesafe-zen/jev-1.13-free` 之前，两个 `copilot-api` judge 模型均失败时会优先消耗每月 `$10` Google API 赠金。调序后未重跑隔离 E2E。
