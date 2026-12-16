# 4140 网关模型目录刷新与本机 OMP models.yml 增删

> Source: 本机 `http://localhost:4140/v1/models`；`/home/cpf/.omp/agent/models.yml`；`/home/cpf/code-inside/copilot-api/src/routes/models/model-discovery.ts`
> Collected: 2026-12-17
> Published: Unknown

## 4140 目录观测（2026-12-17）

- `/v1/models` 返回的聊天模型条目中，新出现且此前 OMP 未配置的模型：
  - Responses 通道（`endpoints` 为 `/responses`、`ws:/responses`）：`gpt-6.2-sol`、`gpt-6.3-astra`、`mai-code-2`、`mai-code-2-flash`。
  - Chat Completions 通道（`endpoints` 为 `/chat/completions`）：`gemini-4-hydrogen`、`gemini-4-neon`、`gemini-4-carbon`。
- `copilot-api-chat` 原配置的 `gemini-3.8-flash`、`gemini-4-argon` 已不在当前目录中。
- `mai-code-1.1-flash` 的 `info_messages` 含 `code: "model_pending_deprecation"`，说明为 `MAI-Code-1.1-Flash has a planned deprecation date of 2026-12-18.`；本次未加入 OMP 配置。

## OMP 配置改动（`/home/cpf/.omp/agent/models.yml`）

- `copilot-api`（openai-responses）新增：

| Model ID | contextWindow | maxTokens |
|---|---:|---:|
| `gpt-6.2-sol` | 400000 | 55000 |
| `gpt-6.3-astra` | 400000 | 58000 |
| `mai-code-2` | 1050000 | 128000 |
| `mai-code-2-flash` | 1050000 | 128000 |

- `copilot-api-chat`（openai-completions）删除 `gemini-3.8-flash`、`gemini-4-argon`，保留或新增 3 个模型：

| Model ID | contextWindow | maxTokens | efforts |
|---|---:|---:|---|
| `gemini-4-hydrogen` | 1048576 | 65536 | low, medium, high, xhigh |
| `gemini-4-neon` | 1048576 | 65536 | low, medium, high, xhigh |
| `gemini-4-carbon` | 1000000 | 64000 | low, medium, high |

- 新增条目均带 `compactionModel: copilot-api/gpt-6.1-terra`；Responses 通道条目 promptCache 为 short/long 1500，Chat 通道条目为 267。

## 校验输出

- `yaml.safe_load` 解析通过，各 provider 内 ID 无重复。
- 删除旧 Gemini 条目后核对结果：
  - `copilot-api: 11 models -> ['gpt-5.3-codex', 'gpt-6-luna', 'gpt-6.1-sol', 'gpt-6.1-terra', 'gpt-6-astra', 'gpt-6.2-sol', 'gpt-6.3-astra', 'mai-code-2', 'mai-code-2-flash', 'gpt-6-luna-decisions', 'microsoft-decision-1-1']`
  - `copilot-api-chat: 3 models -> ['gemini-4-hydrogen', 'gemini-4-neon', 'gemini-4-carbon']`
- 仅做了配置解析与 ID 唯一性校验，未对新增模型发起推理调用。

## `supports_parallel_tool_calls: false` 的来源

- 4140 原始条目中 `gpt-6.2-sol` 的内层 `capabilities.supports` 只含 `reasoning_effort`、`streaming`、`structured_outputs`、`tool_calls`，不含 `parallel_tool_calls`；`gpt-6.1-sol` 的内层则含 `"parallel_tool_calls": true`。
- 本地 copilot-api 包装条目写出外层字段 `"supports_parallel_tool_calls": false`（`gpt-6.2-sol`）与 `true`（`gpt-6.1-sol`）。
- `/home/cpf/code-inside/copilot-api/src/routes/models/model-discovery.ts`：

```ts
supports_parallel_tool_calls:
  model.capabilities.supports.parallel_tool_calls ?? false,
```

- 该字段是目录包装层的缺省补值结果；本次未抓取实际请求与响应中的工具调用数量，也未测量 OMP 是否并发执行多个工具调用。

## 选型记录（本机 OMP 决定）

- 现有 `omp/agent/config.yml` 把 `gpt-6.1-sol:high` 挂在 `plan`、`slow`、`architect` 三个角色。
- 决定：这三个默认角色保留 `gpt-6.1-sol`；`gpt-6.2-sol` 只加入模型列表，供手选。
- 依据摘要（第三方评测，非本机测试）：Artificial Analysis 的 GPT-6.2 发布分析称 `GPT-6.2 Sol loses 3 points relative to GPT-6.1 Sol in the Artificial Analysis Coding Agent Index`，并归因于 `a 14-point drop in SWE-Atlas-QnA-AA, where the model is more likely than its predecessor to omit key facts`。该结论用于说明保留 6.1 Sol 做规划角色的理由，不作为本机实测结论。
- 会话中一度提出的「6.2 整代失败」与「厂商为省钱压推理」两项判断未保留为结论：前者是超出评测数据范围的概括，后者无一手证据。
