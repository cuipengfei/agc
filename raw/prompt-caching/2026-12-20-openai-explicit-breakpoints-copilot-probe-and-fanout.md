# OpenAI GPT-5.6+ 显式缓存断点、Copilot `/responses` 实测与子代理 Fanout 摘录

> Source: 本机 `@oh-my-pi/pi-coding-agent` 19.8.6 / `@oh-my-pi/pi-ai` / `@oh-my-pi/pi-catalog` 源码直读，`/home/cpf/code-inside/copilot-api/src` 源码直读，`/home/cpf/code-inside/copilot-api/.agents/skills/copilot-backend-tester/` 检查，直连 `https://api.business.githubcopilot.com/responses` 受控探测（`gpt-6-luna`，business 席位），以及本机 `~/.omp/agent/models.yml` 与 `config.yml` `buildParams` 校验
> Collected: 2026-12-20
> Published: 2026-12-20

## 1. OMP 19.8.6 显式缓存断点与 `task.promptCacheFanout` 源码机制

- 准入函数 `sharesPromptCacheHead(model, cacheRetention)`（`pi-ai/src/providers/openai-responses.ts:1710-1715`、`pi-coding-agent/src/task/prompt-cache-fanout.ts:135-149`）要求三条同时成立：
  1. `model.api === "openai-responses"`；
  2. `model.compat.supportsPromptCacheBreakpoints === true`；
  3. `cacheRetention !== "none"`。
- 自动推导逻辑（`pi-catalog/src/compat/resolve.ts:724, 730`）：
  - `endpoint = openAIEndpoint(provider, baseUrl)` 仅根据 `provider` 与 `baseUrl` 的真实主机名（如 `api.openai.com`）判定 `endpoint.official`，在合并 `models.yml` 的 `compat` 覆盖之前计算。
  - `supportsPromptCacheBreakpoints = endpoint.official && facts.is("openai") && facts.revGte("5.6")`。
  - 实测 `resolveModelPolicy()`：
    - `openai/gpt-6.1-sol`（`https://api.openai.com/v1`）：`supportsPromptCacheBreakpoints: true`。
    - 本机 `copilot-api/gpt-6.1-sol`（`http://localhost:4140/v1`，即便写了 `compat.officialEndpoint: true`）：`supportsPromptCacheBreakpoints: false`。
    - 内置 `github-copilot/gpt-6.1-sol`（`api.githubcopilot.com`）：`supportsPromptCacheBreakpoints: false`。
- 请求形态变化（`pi-ai/src/providers/openai-responses.ts:1772, 1821-1836, 1972-1980`、`pi-ai/src/providers/openai-shared.ts:711-716`）：
  - 命中 `sharesPromptCacheHead` 后，顶层不再发送每会话 `prompt_cache_key`，也不再发送旧字段 `prompt_cache_retention: "24h"`。
  - 在静态系统提示词最后一个文本块挂 `prompt_cache_breakpoint: { mode: "explicit", ttl: "12h" }`（当 `cacheRetention` 为 `"long"`；为 `"short"` 时挂 `{ mode: "explicit" }`），使共享静态头与工具定义跨会话、子代理与 `/fork` 复用；后续对话消息由隐式断点按 30 分钟档计费，避免整段对话按长保留双倍写价。
- `task.promptCacheFanout`（默认 `false`，`pi-coding-agent/src/task/prompt-cache-fanout.ts`）：
  - 并行启动多个满足 `sharesPromptCacheHead` 的子代理时，首个子代理先发首轮请求写入共享静态头缓存，其余子代理原地等待首个子代理收到首条输出后再发出以读取缓存头。
  - 新鲜窗口常量 `HEAD_FRESH_MS` 按 OpenAI 30 分钟最小 TTL 设为 25 分钟。
  - 不满足 `sharesPromptCacheHead` 的模型即便开启 `task.promptCacheFanout: true`，也会跳过等待照常并发。

## 2. `supportsDeveloperRole: true` 关键前置条件（`buildParams` 实测）

- 在 `pi-ai/src/providers/openai-responses.ts` 中，顶层 `instructions` 字符串不能挂 `prompt_cache_breakpoint`；只有作为 `input[0]` 的 `role: "developer"` 消息块才能挂出断点。
- 对本机 `copilot-api/gpt-6.1-sol` 运行 `buildParams` 对照实测：
  - 仅加 `compat.supportsPromptCacheBreakpoints: true`：`sharesHead: true`、保留顶层 `instructions` 字符串、`input[0]` 无断点（静默漏打断点）、省略 `prompt_cache_key` 与 `24h`。
  - 同时加 `compat.supportsPromptCacheBreakpoints: true` 与 `compat.supportsDeveloperRole: true`：`sharesHead: true`、不再输出顶层 `instructions`、`input[0]` 为 `role: "developer"` 且挂 `{ mode: "explicit", ttl: "12h" }`、省略 `prompt_cache_key` 与 `24h`。

## 3. `copilot-api` 本地代理层与 `copilot-backend-tester` 核对

- 字段透传（修正本会话早期误判）：
  - `/home/cpf/code-inside/copilot-api/src/routes/responses/utils.ts:179-181, 218-241` 的 `sanitizeUnsupportedInputFields()` 仅删除 `internal_chat_message_metadata_passthrough`。
  - `/home/cpf/code-inside/copilot-api/src/services/copilot/create-responses.ts:249-268` 的 `normalizeResponsesUpstreamPayload()` 仅清理 `service_tier`、过滤不支持的 `include` 项并将小于 16 的 `max_output_tokens` 抬升到 16。
  - 两处均不会删除 `prompt_cache_options` 或 `input[i].content[j].prompt_cache_breakpoint`，原样透传给 GitHub Copilot 上游。
- 会话标识优先级（修正本会话早期误判）：
  - OMP 对自定义 OpenAI 兼容网关默认附加 `x-session-id`（`pi-ai/src/providers/inference-headers.ts:50, 153-156`）。
  - `copilot-api` 的 `getReasoningReplayIdentity()`（`src/lib/reasoning-replay.ts:1-29`）与 `upstream-failover.ts:327-335` 均优先读取 `x-session-id` / `session-id` 等主会话头，仅缺失时才回退 `prompt_cache_key`。省略 `prompt_cache_key` 不影响 reasoning replay 归属与上游会话亲和。
- `copilot-backend-tester` 覆盖检查（`/home/cpf/code-inside/copilot-api/.agents/skills/copilot-backend-tester/`）：
  - 现有脚本 `test-auto-select.mjs`、`test-fusion-select.mjs`、`selection-variety.mjs`、`test-chat-completions.mjs`、`test-messages.mjs` 尚未内置 `/responses` `prompt_cache_breakpoint` / `prompt_cache_key` 专用探针；但 `scripts/copilot-auth.mjs`（`copilotAuthInit(proxyUrl)`）与 `scripts/probe-common.mjs` 可直接复用。

## 4. 直连 Copilot 上游 `/responses` 3 组受控实测（2026-12-20）

- 探测目标：`https://api.business.githubcopilot.com/responses`（通过运行中 `4142` 实例的 `copilot-auth.mjs` 换取 business token）。
- 请求头版本：`copilot-chat/0.78.0`、`vscode/1.150.0`、`x-github-api-version: 2026-08-01`。
- 共同参数：模型 `gpt-6-luna`、`store: false`、`max_output_tokens: 16`、同一段带全新随机 nonce 的 18,395 字符静态 `developer` 头（3,553 tokens）；每次更换全新 `x-request-id` 与 `x-interaction-id`；均不传 `prompt_cache_key` 与 `prompt_cache_retention`。
- 实测结果：
  - Case 1：`developer` 头挂 `{ mode: "explicit", ttl: "12h" }`，user=`ok1` → HTTP 200，`input`（未缓存）= 3，`cached_tokens` = 0，`cache_write_tokens` = 3,563，`total_nano_aiu` = 44,867,500（`$0.000449`），耗时约 2.4 秒。
  - Case 2：同静态头与 12h 断点，换新会话 ID，user=`ok2` → HTTP 200，`input` = 3，`cached_tokens` = 3,553（99.6%，3,553 / 3,566），`cache_write_tokens` = 10，`total_nano_aiu` = 4,008,000（`$0.000040`，降幅 91%），耗时约 1.1 秒。
  - Case 3：同 Case 2，顶层增加 `prompt_cache_options: { mode: "explicit", ttl: "30m" }`，user=`ok3`（未挂断点）→ HTTP 200，`input` = 13，`cached_tokens` = 3,553，`cache_write_tokens` = 0，`total_nano_aiu` = 3,983,000（`$0.000040`，单次再省 25,000 nanoAIU）。
- 计费与回显观察：
  - 三次请求 `copilot_usage.token_details` 的 `cache_write` 单价均为 `12,500,000,000` nanoAIU/1M（`$0.125/M`，输入价 `$0.10/M` 的 1.25×），Case 1 传 `ttl: "12h"` 未出现 2× 写价。
  - 响应体固定回显 `prompt_cache_retention: "24h"`、`prompt_cache_options: null`、`prompt_cache_key: null`。
  - 缓存是否真实保满 12 小时未做长时等待测试。

## 5. 本机单模型启用与全量校验结果

- 2026-12-20 为 `/home/cpf/.omp/agent/models.yml` 中 `copilot-api` 下的 6 个 GPT-6.x 模型（`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-astra`、`gpt-6.2-sol`、`gpt-6.3-astra`）在单模型级添加 `compat.supportsPromptCacheBreakpoints: true` 与 `compat.supportsDeveloperRole: true`；并通过 `cfg://task/promptCacheFanout/save` 将 `task.promptCacheFanout` 设为 `true`（`source: global config`），经 `./pull.sh` 同步至 `omp/agent/models.yml` 与 `omp/agent/config.yml`（`updated=2`、`protected_slots=50`）。
- 对 `copilot-api` 全部 11 个模型逐个运行 `resolveModelPolicy` + `buildParams` 校验：
  - 6 个 GPT-6.x 模型：`sharesHead: true`、`devRole: true`、`bpCompat: true`、`emitsBreakpoint: true`、`sendsKey: false`、`sends24h: false`。
  - `gpt-5.3-codex`、`mai-code-2`、`mai-code-2-flash`：`sharesHead: false`、`emitsBreakpoint: false`、`sendsKey: true`、`sends24h: true`。
  - `gpt-6-luna-decisions`（`openai-decisions`）与 `microsoft-decision-1-1`（`typesafe`）：无 `compat` 覆盖，保持原样。
- 未验证边界：未对本机 `4140` 代理发起经代理的新会话多轮推理验证；运行中 OMP 进程需新开会话或重载模型后生效。
