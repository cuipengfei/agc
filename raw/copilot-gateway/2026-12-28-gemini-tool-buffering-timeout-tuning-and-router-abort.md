# Gemini 工具调用首响应头阻塞、超时调优与 sticky-router 取消信号透传实测

> Source: 本机 OMP 配置与日志（`~/.omp/agent/config.yml`、`~/.omp/logs/omp.2026-12-2*.log`）、`~/.local/share/copilot-api/copilot-api.sqlite`、`journalctl --user -u aistudio2api`、`microsoft/vscode`（commit `97b635a8`）、`/home/cpf/code-inside/copilot-api`（commit `abb8990b`）、本仓 commit `3cf0c16f1f` 及运行进程核查
> Collected: 2026-12-28
> Published: Unknown

## 1. 链路超时配置变更与 AGC 追踪

2026-12-28 核实本机 OMP 的 `copilot-api` 与 `copilot-api-chat` 均直连 `http://localhost:4140/v1`（`sticky-router`），再分发到 5 个 `copilot-api` 实例（`:4142`–`:4146`），已不经过 Headroom `:8787`。

变更前后配置值：

| 层 | 配置文件 | 键 | 变更前 | 变更后 |
|---|---|---|---:|---:|
| OMP | `~/.omp/agent/config.yml` | `providers.streamFirstEventTimeoutSeconds` | `45` | `120` |
| OMP | `~/.omp/agent/config.yml` | `providers.streamIdleTimeoutSeconds` | `120` | `180` |
| sticky-router | `~/code-inside/copilot-api/router/sticky-router.ts` | `idleTimeout` | `0` | `0` |
| copilot-api | `~/.local/share/copilot-api/config.json` | `upstreamTransport.headersTimeoutMs` | `50000` | `150000` |
| copilot-api | `~/.local/share/copilot-api/config.json` | `upstreamTransport.streamInactivityTimeoutMs` | `130000` | `200000` |

本仓 commit `3cf0c16f1f` 将 `copilot-api/config.json` 纳入 `manifest.json`（条目名 `copilot-api-config`，`protected: true`），脱敏后 `"adminApiKey": "<REDACTED>"`。

## 2. 本机 `copilot-api.sqlite` 与 OMP 日志实测统计

### 2.1 `request_traces` 全量统计（2026-12-26 13:32:19 至 2026-12-28 18:35:34 BJT，共 6,873 条）

| 模型 | 协议 | 总请求 | 成功 | 取消 | 504 超时 | 500 网络错 | 完成 TTFT（p50 / p95 / p99 / max，秒） |
|---|---|---:|---:|---:|---:|---:|---|
| `gpt-6.1-terra` | `responses` | 4,475 | 2,850 | 1,575 | 4 | 40 | 2.42 / 13.28 / 19.48 / 42.42 |
| `gpt-6.1-sol` | `responses` | 1,037 | 976 | 54 | 1 | 6 | 10.44 / 24.68 / 30.28 / 36.16 |
| `gemini-4-neon` | `chat_completions` | 863 | 826 | 19 | 13 | 5 | 5.66 / 14.94 / 25.81 / 42.22 |
| `gpt-6.2-sol` | `responses` | 299 | 279 | 19 | 0 | 1 | 6.62 / 15.08 / 34.86 / 40.79 |
| `gpt-6-luna` | `responses` | 134 | 128 | 6 | 0 | 0 | 2.42 / 4.07 / 4.91 / 5.20 |
| `gemini-4-hydrogen` | `chat_completions`+`messages`+`responses` | 45 | 44 | 1 | 0 | 0 | 2.72 / 5.07 / 6.18 / 7.03 |

说明：`request_traces` 全量 52 条 `status=500` 错误耗时区间为 `256.40 ms` 至 `25,906.28 ms`（0.26–25.91s）。

在 2026-12-21 至 2026-12-28 的 141 份 OMP 日志中，`copilot-api-chat/gemini-4-neon` 报错共 7 条，全部为 `OpenAI completions stream timed out while waiting for the first event`（零流内 stalled）；同期 `copilot-api` GPT 系列含 5 条流内 120s `OpenAI responses stream stalled while waiting for the next event`（`gpt-6.1-sol` 4 条、`gpt-6.1-terra` 1 条）、3 条首事件超时及 3 条 `ECONNRESET`。日志中其余 21 条 `gemini-web-local` 与 3 条 `aistudio-local` 报错不走 `copilot-api-chat`。

### 2.2 Chat Completions 响应头等待 vs Responses 流式输出对比

全部 826 条完成的 `gemini-4-neon` 请求中，`first_token_ms` 与 `attempts[0].durationMs`（上游返回 HTTP 200 响应头耗时）差值超过 1000 ms 的为 `0` 条，最大差值 `423.11 ms`。

对 `request_traces` 关联 `token_usage_events` 中 `output_tokens >= 2000` 的完成请求统计：

| 模型 | 样本数 | 响应头后 <1s 传完（整块） | 响应头 p50 / max（秒） | 流传输 p50 / min / max（秒） |
|---|---:|---:|---|---|
| `gemini-4-neon` | 120 | 9 (7.5%) | 5.44 / 42.14 | 32.08 / 0.05 / 137.60 |
| `gpt-6.1-sol` | 107 | 0 (0.0%) | 16.94 / 35.31 | 69.07 / 18.28 / 521.75 |
| `gpt-6.2-sol` | 20 | 0 (0.0%) | 8.31 / 38.67 | 23.96 / 4.06 / 60.96 |
| `gpt-6.1-terra` | 64 | 3 (4.7%) | 5.49 / 50.09 | 27.82 / 0.23 / 150.66 |

典型大工具调用样本（2026-12-28 BJT）：

- `00:20:36.035`：单次 `eval` 调用，`hdr=42142.49 ms`（42.14s）、`first_token_ms=42219.79 ms`（42.22s）、`duration_ms=42718.57 ms`（流传输 0.50s）、`output_tokens=6064`。
- `00:22:28.147` 与 `00:23:13.658`（会话 `01a2b6ba-4b0f`）：前两次请求分别于 `50010.93 ms`（504）和 `45349.38 ms`（cancelled）失败；第 3 次 `00:23:59.122` 在 `hdr=37554.39 ms` / `ttft=37793.84 ms` / `duration_ms=62018.45 ms`（流传输 24.22s）成功输出 `6965` tokens（写出 2 个文件）。
- `00:28:00.072`（先调小工具再连写多文件）：`hdr=5833.30 ms`（5.83s）、`ttft=5838.72 ms`、`duration_ms=89609.65 ms`、`output_tokens=11382`。

### 2.3 17:00 12 连 504 与切换 `aistudio-local` 实测对照（会话 `01a2bbd8-fa44`）

- 2026-12-28 `17:00:27.043` 至 `17:08:59.275` BJT，`gemini-4-neon` 连续发出 13 次请求：12 次卡在 `50008.88–50019.90 ms` 报 `504`，1 次在 `24309.26 ms` 报 `500`。注意 `17:00:27.043` 与下一次请求 `17:01:12.549` 相隔 `45.51s`，即 OMP 在 45s 超时后重试，而旧请求仍在 `copilot-api` 等满 `50s` 报 `504`。
- `17:10:44.544` 切换至 `aistudio-local/gemini-4-neon` 执行同一轮任务（`input_tokens=270265`、`thinking=high`），`journalctl --user -u aistudio2api` 记录：
  - `17:11:34.382` 累计 9 个 reasoning 事件（5,262 字节）后进入沉默；
  - `17:12:21.541`（`waited="1m2.161s"`）输出第 1 个 `tool_call`（累计 `network_bytes="54570"`）；
  - `17:13:03.942`（`waited="42.401s"`）输出第 2 个 `tool_call`；
  - `17:13:04.654` 完成：`duration_ms=140122.15`（140.12s）、`output_tokens=20069`（`reasoning_tokens=2584`、`reply_tokens=17485`）、`average_tokens_per_second=145.66`。

### 2.4 全历史 `token_usage_events`（共 245,867 条）时间切分与极值

按 `2026-11-26T00:00:00Z` 切分全部 `gemini*` 且 `request_outcome='completed'` 的记录：（2026-11-26 分界）

- `created_at_utc < 2026-11-26T00:00:00`（旧 `420s / 300s` 时期）：`n=2,424`，TTFT p95 `28.32s`、p99 `44.71s`、max `86.10s`，`>=45s` 共 `25` 笔、`>=50s` 共 `20` 笔、`>=60s` 共 `6` 笔。
- `created_at_utc >= 2026-11-26T00:00:00`（`45s / 50s` 时期至本次调大前）：`n=2,686`，TTFT p95 `22.34s`、p99 `35.76s`、max `49.57s`，`>=45s` 仅 `1` 笔、`>=50s` 为 `0` 笔。

全历史各模型已完成请求的最大 `first_token_ms` 与 `duration_ms`：

- `gemini-4-argon`（`n=4,079`）：max `first_token_ms=86097.56`（86.10s），max `duration_ms=448156.46`（448.16s）
- `gemini-4-neon`（`n=1,032`）：max `first_token_ms=42219.79`（42.22s），max `duration_ms=142171.48`（142.17s）
- `gpt-6.1-sol`（`n=17,046`）：max `first_token_ms=141897.37`（141.90s），max `duration_ms=560266.79`（560.27s）
- `gpt-6-luna`（`n=10,041`）：max `first_token_ms=127563.41`（127.56s），max `duration_ms=535496.85`（535.50s）

## 3. VS Code 官方源码核查与协议限制

核查 `microsoft/vscode`（`97b635a8`）`extensions/copilot/` 源码及全仓检索结果：

1. 搜索 `streamFunctionCallArguments`、`toolConfig`、`functionCallingConfig`、`partialArgs`：在 `microsoft/vscode` 与归档的 `microsoft/vscode-copilot-chat` 均 `0` 命中。
2. `extensions/copilot/src/platform/endpoint/common/endpointProvider.ts:80-85` 定义 `ModelSupportedEndpoint` 仅含 4 项：`/chat/completions`、`/responses`、`ws:/responses`、`/v1/messages`。本地 `:4142/v1/models` 返回的 `gemini-4-hydrogen`、`gemini-4-neon`、`gemini-4-carbon` 也只走 OpenAI 兼容端点，无 Vertex 原生 `:streamGenerateContent`。
3. `extensions/copilot/src/platform/networking/common/networking.ts:63-129`（`IEndpointBody`）与 `createCapiRequestBody`（451–467 行）、`extensions/copilot/src/platform/endpoint/node/chatEndpoint.ts:477-525`（`customizeCapiBody`）：对 Copilot Gemini 只存在 `GeminiFunctionCallingMode`（映射至 `body.tool_choice`）、`body.reasoning_effort` 与图片上限 `10`，没有任何控制工具参数流式分片的字段或请求头。
4. `extensions/copilot/src/extension/byok/vscode-node/geminiNativeProvider.ts:165-178`（BYOK 原生 Google SDK）也未传 `toolConfig.functionCallingConfig.streamFunctionCallArguments`。
5. Google Cloud Vertex AI 文档（`streamFunctionCallArguments`）：该字段属于 Vertex AI 原生 `toolConfig.functionCallingConfig`，开启后需由直接对接 Vertex 的网关层处理流式 `partialArgs` / `willContinue` 片段并转换；OpenAI Chat Completions 协议本身无该字段。此外 OMP 源码注释指出即使在原生 Vertex 路径下默认也保持关闭，开启后超长参数易触发 `malformed_tool_call`。
6. 上游硬超时核实：GitHub 官方未公布 Copilot Business `/chat/completions` 的响应头硬超时秒数；外部 issue `microsoft/vscode-copilot-release#1027` 记录的是 2024-03-13 `gpt-4` 两次 `122328 ms` / `123519 ms` 网络异常 504，不能据此推定当前 Gemini 的服务端硬上限。当前 Copilot Business `/chat/completions` 上 Gemini 的服务端硬响应头上限未知，`86.10s` 仅为已有成功样本。

## 4. `sticky-router` 信号丢失根因、修复与重启实测

- **历史核对**：`router/state.ts` 创建于 `2026-03-13`；`2026-11-25` 提交 `6663ff5570`（客户端取消传播）仅修改了实例层 `src/services/upstream-http.ts`，遗漏前端路由器 `router/state.ts` 的 `proxyTo`。
- **修复内容（`/home/cpf/code-inside/copilot-api` commit `abb8990b`，已推 `origin/dev`）**：
  - `router/state.ts:871,904`：`proxyTo` 调 `fetchImpl` 时传入 `signal: req.signal`；若 `req.signal?.aborted` 为真，直接返回 HTTP `499`（Client Closed Request），不写 `PROXY ERROR` 日志，保留真实上游错误返回 `502` 与日志。
  - `tests/router/proxy.test.ts:234-274`：新增单测验证 `req.signal` 透传及中断返回 `499` 且无错误日志。
- **验证与重启**：
  - `bun run test tests/router/proxy.test.ts tests/router/integration.test.ts tests/router/state.test.ts`：64 pass / 0 fail（432 assertions）。
  - 真实双 `Bun.serve` 回环测试：客户端等待响应头时触发 `AbortController.abort()`，观测 `clientResult: AbortError`、`upstreamAborted: true`，无 `PROXY ERROR`。
  - `bun run check:all`（209.0s）：`test:full` 6,879 pass / 47 skip / 0 fail（34,073 assertions，342 files）、`typecheck:all` 与 `lint:all` 全过。
  - tmux 会话 `copilot-20261221-102048-6373` 按从 `~/.local/share/copilot-api/tokens.json` 安全重建参数（不打印密钥、不使用 shell `Up` 历史）依次重启 `:4142`–`:4146` 5 个实例并验活后重启 `sticky-router`（`:4140` / `:4139`）；`/status` 5/5 正常（`disabled=false`、18 models），`getUpstreamTransportConfig()` 返回 `headersTimeoutMs: 150000`、`streamInactivityTimeoutMs: 200000`。
