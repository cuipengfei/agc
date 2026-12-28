# Copilot Chat Completions 下的 Gemini 大工具调用缓冲与超时边界

> Sources: 本机 `copilot-api.sqlite`、`omp` 日志与 `aistudio2api` 对照日志, 2026-12-28; microsoft/vscode 源码 (`97b635a8`), 2026-12-28; Google Cloud Vertex AI 文档
> Raw: [Gemini 工具调用首响应头阻塞、超时调优与 sticky-router 取消信号透传实测](../../raw/copilot-gateway/2026-12-28-gemini-tool-buffering-timeout-tuning-and-router-abort.md)
> Updated: 2026-12-28

## Overview

在 `copilot-api-chat` 下使用 `gemini-4-neon` 连续出现首事件超时，并非上游普遍变慢或连接挂死，而是模型直接生成大体积工具调用（如单次写入数十 KB 文件的 `write` / `eval`）且无前置正文输出时，Copilot Chat Completions 上游会在首个工具调用完整拼出前一直扣住 HTTP 200 响应头。客户端侧（包括 VS Code 官方客户端）没有任何开关可以开启 Gemini 的流式工具参数分片。

## 两种协议的工具调用输出差异

2026-12-26 13:32 至 2026-12-28 18:35 BJT 的 `copilot-api.sqlite` `request_traces`（共 6,873 条）显示，`gemini-4-neon`（`chat_completions`）与 `gpt-6.1-sol`（`responses`）在常规请求下 TTFT 都不高（中位分别为 5.66 秒与 10.44 秒），但对 `output_tokens >= 2000` 的大输出请求表现出截然不同的传输形态：

| 模型 | 协议 | 大输出样本数 | 响应头后 `<1s` 传完（整块） | 响应头 p50 / max（秒） | 流传输 p50 / min / max（秒） |
|---|---:|---:|---:|---|---|
| `gemini-4-neon` | `chat_completions` | 120 | 9 (7.5%) | 5.44 / 42.14 | 32.08 / 0.05 / 137.60 |
| `gpt-6.1-sol` | `responses` | 107 | 0 (0.0%) | 16.94 / 35.31 | 69.07 / 18.28 / 521.75 |
| `gpt-6.2-sol` | `responses` | 20 | 0 (0.0%) | 8.31 / 38.67 | 23.96 / 4.06 / 60.96 |
| `gpt-6.1-terra` | `responses` | 64 | 3 (4.7%) | 5.49 / 50.09 | 27.82 / 0.23 / 150.66 |

在全部 826 条完成的 `gemini-4-neon` 请求中，`first_token_ms` 与上游返回 HTTP 200 响应头耗时（`attempts[0].durationMs`）最大仅差 `423.11 ms`（0 条超过 1000 ms）。当模型无前置正文而直接生成单个大工具调用时，思考与完整 JSON 参数生成时间全部压在响应头之前：例如 `00:20:36.035` 的单次 `eval` 调用（output_tokens=6064），上游耗时 `42.14s` 才回响应头，随后 `0.50s` 即传输完毕。相反，若模型先调用小工具或先输出正文（如 `00:28:00.072` output_tokens=11382），响应头只需 `5.83s` 即返回，后续平滑流式输出 `89.61s` 总时长，不触发首事件超时。

## 为什么客户端无法开启 `streamFunctionCallArguments`

逐层核查 `microsoft/vscode`（`97b635a8`）`extensions/copilot/` 源码与协议规范后，确认客户端和本地网关无法从外部开启 Gemini 工具参数分片：

- Google Cloud 文档说明，`streamFunctionCallArguments` 属于 Vertex AI 原生请求体的 `toolConfig.functionCallingConfig` 字段（开启后返回 `partialArgs` / `willContinue` 片段）；OpenAI Chat Completions 协议不存在该字段，必须由直连 Vertex 的网关层（此处为闭源的 GitHub Copilot 上游）主动启用并翻译为 `delta.tool_calls` 分片。
- 本地 `:4142/v1/models` 返回的 `gemini-4-hydrogen`、`gemini-4-neon` 与 `gemini-4-carbon` 全部只支持 OpenAI 兼容端点，不暴露 Vertex 原生 `:streamGenerateContent`。
- `microsoft/vscode` 与归档的 `microsoft/vscode-copilot-chat` 检索 `streamFunctionCallArguments`、`toolConfig`、`functionCallingConfig`、`partialArgs` 均 0 命中。`endpointProvider.ts:80-85` 的 `ModelSupportedEndpoint` 仅含 `/chat/completions`、`/responses`、`ws:/responses`、`/v1/messages`；`createCapiRequestBody` 与 `chatEndpoint.ts:477-525` 对 Gemini 仅处理 `GeminiFunctionCallingMode`（映射到 `body.tool_choice`）、`body.reasoning_effort` 与图片上限 `10`；连 `geminiNativeProvider.ts:165-178` BYOK 都未传递 `streamFunctionCallArguments`。
- 即使在原生 Vertex 通道下，OMP 源码注释也指出默认关闭该开关，因为超长参数分片更容易触发 `malformed_tool_call`。

## 多等是否有效及上游硬超时边界

三条独立证据区分了 45–86s 长尾与真断网：

1. **真网络断连不会等满超时**：6,873 条 `request_traces` 中的 52 条 `status=500` 错误全部在 `0.26–25.91s` 内断开；14 笔吃满 50s 报 `504` 的请求中，13 笔来自 `gemini-4-neon` 写大文件。
2. **2026-11-26T00:00:00Z 切分前后的历史对照**：全历史 245,867 条 `token_usage_events` 按 `2026-11-26T00:00:00Z` 切分后，旧 `420s/300s` 时期（`n=2,424`）Gemini 实测完成样本中 `>=45s` 有 25 笔、`>=50s` 有 20 笔、`>=60s` 有 6 笔，最高 `86.10s`（`gemini-4-argon`，总时长 `448.16s`）；收紧至 `45s/50s` 后（`n=2,686`），`>=45s` 只剩 1 笔、`>=50s` 归零。
3. **同轮任务的旁路实测**：2026-12-28 `17:00` 在 `copilot-api-chat/gemini-4-neon` 连续 12 次撞 `50.01s` 504 的同一任务，切换 `aistudio-local/gemini-4-neon` 后以 `145.66 tok/s` 在 `140.12s` 成功完成（`output_tokens=20069`，先输出 9 个 reasoning 事件后沉默 `62.16s` 吐出第 1 个大 `tool_call`，再沉默 `42.40s` 吐出第 2 个）。

**证据边界**：`86.10s` 仅证明 Copilot `/chat/completions` 上对应的 Gemini 成功样本可到达该时长；`140.12s` 实测来自直连 Google 的 `aistudio-local` 通道，不经 GitHub Copilot 网关。GitHub 官方未公开 Copilot Business `/chat/completions` 的响应头硬超时秒数，因此该上游硬超时上限目前**未知**。超出本地调优后的 `120s` 时，仍需通过把单次大写入拆分成多步，或切至走 `/responses` 流式传参的 GPT 模型 / `aistudio-local` 解决。

## See Also

- [本机链路的超时预算：OMP、Headroom 与 copilot-api](local-hop-timeout-budget.md) — 两端调整至 `120s/180s` 与 `150000ms/200000ms` 的预算设定
- [copilot-api 客户端取消与上游请求生命周期](upstream-client-cancellation.md) — `sticky-router` 透传 `req.signal` 修复
- [Copilot 延迟调查：社区报告、本机用量与 OMP 计时](copilot-latency-evidence-boundaries.md) — 历史延迟测量口径
- [OMP HTTP 首事件与首输出的计时边界](../omp-config/http-first-output-deadline.md) — OMP 首事件与空闲看门狗实现
