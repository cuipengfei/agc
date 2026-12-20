# OpenAI GPT-5.6+ 显式缓存断点、Copilot `/responses` 实测与子代理 Fanout

> Sources: `@oh-my-pi/pi-coding-agent` 19.8.6 / `pi-ai` / `pi-catalog` 源码直读, 2026-12-20; `/home/cpf/code-inside/copilot-api/src` 源码与 `copilot-backend-tester` 检查, 2026-12-20; 直连 `https://api.business.githubcopilot.com/responses` 受控探测（`gpt-6-luna`）与本机 `buildParams` 校验, 2026-12-20
> Raw: [OpenAI GPT-5.6+ 显式缓存断点、Copilot `/responses` 实测与子代理 Fanout 摘录](../../raw/prompt-caching/2026-12-20-openai-explicit-breakpoints-copilot-probe-and-fanout.md)
> Updated: 2026-12-20

## Overview

OMP `19.8.6` 为 OpenAI GPT-5.6+ 的 `openai-responses` 通道引入显式静态头缓存断点：省略每会话 `prompt_cache_key` 与整段 `prompt_cache_retention: "24h"`，改为在静态系统提示词末块挂 `prompt_cache_breakpoint`，让主会话、并行子代理与 `/fork` 共用同一份静态前缀缓存，并配套提供 `task.promptCacheFanout` 避免并行子代理首轮重复写缓存。自动推导只认官方 OpenAI 域名，自定义代理默认不触发；经源码核对与直连 `https://api.business.githubcopilot.com/responses` 实测，Copilot 上游真实接受并按显式断点计费，且在无 `prompt_cache_key` 时跨会话命中 `3,553` / `3,566` tokens（`99.6%`）。本机对 `copilot-api` 启用该能力时，必须在单模型级同时配置 `compat.supportsPromptCacheBreakpoints: true` 与 `compat.supportsDeveloperRole: true`，否则系统提示词留在顶层 `instructions` 中会静默漏打断点。

## 准入条件与自动推导边界

`sharesPromptCacheHead(model, cacheRetention)`（`pi-ai/src/providers/openai-responses.ts:1710-1715`、`pi-coding-agent/src/task/prompt-cache-fanout.ts:135-149`）要求三条同时满足：

1. `model.api === "openai-responses"`；
2. `model.compat.supportsPromptCacheBreakpoints === true`；
3. `cacheRetention !== "none"`。

自动推导（`pi-catalog/src/compat/resolve.ts:724, 730`）依据 `openAIEndpoint(provider, baseUrl).official && facts.is("openai") && facts.revGte("5.6")`，且在合并 `models.yml` 的 `compat` 覆盖之前计算：

- `openai/gpt-6.1-sol`（`https://api.openai.com/v1`）：推导为 `true`。
- 本机 `copilot-api/gpt-6.1-sol`（`http://localhost:4140/v1`，即便配置了 `compat.officialEndpoint: true`）：推导为 `false`。
- 内置 `github-copilot/gpt-6.1-sol`（`api.githubcopilot.com`）：推导为 `false`。

因此自定义网关默认继续走每会话 `prompt_cache_key` 与 `prompt_cache_retention: "24h"`，需在单模型级显式覆写 `compat` 才会切入显式断点路径。

## 显式断点与 `task.promptCacheFanout` 行为

命中 `sharesPromptCacheHead` 后，OMP 改变三件事：

- **去会话分区键与整段 24h**：顶层不再发 `prompt_cache_key` 与 `prompt_cache_retention: "24h"`（`openai-shared.ts:711-716`）。
- **仅对静态头挂显式断点**：在静态系统提示词最后一个文本块挂 `prompt_cache_breakpoint: { mode: "explicit", ttl: "12h" }`（`cacheRetention` 为 `"long"` 时；`"short"` 时为 `{ mode: "explicit" }`），后续对话消息交由隐式断点按 30 分钟档处理，避免整段对话按长保留双倍写价。
- **子代理领跑（`task.promptCacheFanout`）**：开启后（默认 `false`），并行启动多个满足 `sharesPromptCacheHead` 的子代理时，首个子代理先发请求写静态头，其余子代理原地等首个收到首条输出后再发出以读缓存；新鲜窗口 `HEAD_FRESH_MS` 固定为 25 分钟。不满足准入条件的模型不受等待影响。

## 关键前置条件：`supportsDeveloperRole: true`

在 `pi-ai/src/providers/openai-responses.ts` 中，顶层 `instructions` 字符串无法挂 `prompt_cache_breakpoint`，只有作为 `input[0]` 的 `role: "developer"` 消息块才能挂出断点。对本机 `copilot-api/gpt-6.1-sol` 跑 `buildParams` 对照验证：

| 配置组合 | `sharesHead` | 顶层 `instructions` | `input[0]` 断点 | `prompt_cache_key` / `24h` |
| --- | --- | --- | --- | --- |
| 仅 `supportsPromptCacheBreakpoints: true` | `true` | 保留顶层字符串 | 无（静默漏打断点） | 已省略 |
| 同时加 `supportsDeveloperRole: true` | `true` | 不再输出 | `role: "developer"` 且挂 `{ mode: "explicit", ttl: "12h" }` | 已省略 |

## `copilot-api` 代理层核对与 Copilot 上游实测

### 代理层透传与会话头优先级

- **原样透传**：`/home/cpf/code-inside/copilot-api/src/routes/responses/utils.ts:179-181, 218-241` 的 `sanitizeUnsupportedInputFields()` 只删除 `internal_chat_message_metadata_passthrough`；`src/services/copilot/create-responses.ts:249-268` 的 `normalizeResponsesUpstreamPayload()` 只处理 `service_tier`、`include` 过滤与 `<16` 的 `max_output_tokens`。两处均原样透传 `prompt_cache_options` 与 `prompt_cache_breakpoint`。
- **不依赖 `prompt_cache_key`**：OMP 对自定义网关默认发 `x-session-id`（`inference-headers.ts:50, 153-156`）；`copilot-api` 的 `getReasoningReplayIdentity()`（`src/lib/reasoning-replay.ts:1-29`）与 `upstream-failover.ts:327-335` 均把 `x-session-id` / `session-id` 排在 `prompt_cache_key` 前面，省略 `prompt_cache_key` 不破坏 reasoning replay 归属与上游亲和。
- `copilot-backend-tester`（`/home/cpf/code-inside/copilot-api/.agents/skills/copilot-backend-tester/`）现有脚本尚未内置 `/responses` 显式断点探针，但可直接复用 `scripts/copilot-auth.mjs`（`copilotAuthInit(proxyUrl)`）与 `scripts/probe-common.mjs`。

### 直连 `https://api.business.githubcopilot.com/responses` 三组实测（2026-12-20）

探测条件：从运行中 `4142` 实例换取 business token，请求头 `copilot-chat/0.78.0`、`vscode/1.150.0`、`x-github-api-version: 2026-08-01`；模型 `gpt-6-luna`、`store: false`、`max_output_tokens: 16`、同一段带全新随机 nonce 的 18,395 字符静态 `developer` 头（3,553 tokens）；每次换全新 `x-request-id` 与 `x-interaction-id`，均不传 `prompt_cache_key` 与 `prompt_cache_retention`。

| 用例 | 请求差异 | HTTP | `input`（未缓存） | `cached_tokens` | `cache_write_tokens` | `total_nano_aiu`（USD） | 耗时 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Case 1 | `developer` 头挂 `{ mode: "explicit", ttl: "12h" }`；user=`ok1` | 200 | 3 | 0 | 3,563 | 44,867,500（`$0.000449`） | 约 2.4 秒 |
| Case 2 | 同静态头与 12h 断点；换新会话 ID；user=`ok2` | 200 | 3 | 3,553 | 10 | 4,008,000（`$0.000040`） | 约 1.1 秒 |
| Case 3 | 同 Case 2，顶层加 `prompt_cache_options: { mode: "explicit", ttl: "30m" }`；user=`ok3`（未挂断点） | 200 | 13 | 3,553 | 0 | 3,983,000（`$0.000040`） | — |

核实要点：

- **无 `prompt_cache_key` 跨会话命中**：Case 2 更换全新会话头后命中 `3,553` / `3,566` tokens（`99.6%`），单次费用降幅 `91%`（`$0.000449` → `$0.000040`），耗时从约 2.4 秒降至约 1.1 秒。
- **`prompt_cache_options: { mode: "explicit" }` 真实生效**：对比 Case 2 与 Case 3，未挂断点的尾部 10 tokens 由写缓存（`cache_write_tokens: 10`）转为按普通输入计费（`cache_write_tokens: 0`、`input: 13`），单次再省 25,000 nanoAIU。
- **Copilot 计费与回显口径**：三次请求 `cache_write` 单价固定为 `12,500,000,000` nanoAIU/1M（`$0.125/M`，输入价 `$0.10/M` 的 `1.25×`），传 `ttl: "12h"` 未见 `2×` 写价；响应体固定回显 `prompt_cache_retention: "24h"`、`prompt_cache_options: null`、`prompt_cache_key: null`。

## 本机配置与验证边界

2026-12-20 已仅在单模型级为 `/home/cpf/.omp/agent/models.yml` 中 `copilot-api` 的 6 个 GPT-6.x 模型（`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-astra`、`gpt-6.2-sol`、`gpt-6.3-astra`）同时加上 `compat.supportsPromptCacheBreakpoints: true` 与 `compat.supportsDeveloperRole: true`，并将 `task.promptCacheFanout` 持久化设为 `true`（`./pull.sh` 同步至仓库 `omp/agent/models.yml` 与 `omp/agent/config.yml`，`updated=2`、`protected_slots=50`）。

全量 11 个 `copilot-api` 模型的 `resolveModelPolicy` + `buildParams` 校验确认：6 个 GPT-6.x 均输出 `sharesHead: true`、`devRole: true`、`bpCompat: true`、`emitsBreakpoint: true`、`sendsKey: false`、`sends24h: false`；`gpt-5.3-codex`、`mai-code-2`、`mai-code-2-flash` 及两个决策模型保持原样。

**未验证边界**：缓存是否真实保满 12 小时未做长时等待实测；经本机 `4140` 代理发起的新会话多轮真实推理未在本轮执行；运行中 OMP 进程需新开会话或重载模型后生效。

## See Also

- [Prompt Cache：前缀匹配与 cache key 的真实分工](cache-key-and-prefix-matching.md)
- [Copilot 跨项目与多模型 cache_control 断点放置](copilot-cache-control-breakpoint-placement.md)
- [OMP 19.8.6 配置与交互面变化（相对 19.8.2）](../omp-config/release-config-changes-19-8-6.md)
