# 4142 usage-viewer Models 标签页逻辑与 mai-code-1.1-flash 下线实测（2026-12-19）

> Source: `http://127.0.0.1:4142/usage-viewer?endpoint=http%3A%2F%2Flocalhost%3A4142%2Fusage&period=today&tab=models` 源码；本机 `4140` 与 `4142`–`4146` 目录端点只读实测；`/home/cpf/code-inside/copilot-api/router/state.ts`
> Collected: 2026-12-19
> Published: Unknown

## 1. `usage-viewer` `Models` 标签页的真实请求路径

读取 `http://127.0.0.1:4142/usage-viewer?...` 返回的页面源码（`deriveEndpointUrl` 与 `fetchModels`）：

- `deriveEndpointUrl(usageEndpoint, "models")` 把 `endpoint` 参数中的 `/usage` 替换为 `/models` 并清空 `search` 与 `hash`，即请求 `http://localhost:4142/models`。
- `period=today` 仅传给 `token-usage`、`token-usage/daily`、`token-usage/events` 端点，不参与 `Models` 标签页的请求与过滤。

## 2. 实例与路由器模型列表实测对比（`2026-12-19`）

在内存中读取 `~/.local/share/copilot-api/config.json` 的 `auth.adminApiKey`（未回显）后并发请求：

- `http://localhost:4142/models`：HTTP `200`，`18` 项
- `http://127.0.0.1:4142/v1/models`–`4146/v1/models`（5 个后端实例）：全部 HTTP `200`，各 `18` 项，列表完全一致：
  `["gemini-4-carbon", "gemini-4-hydrogen", "gemini-4-neon", "github-copilot/gpt-image-2.5-flare", "gpt-5.3-codex", "gpt-6-astra", "gpt-6-luna", "gpt-6-luna-decisions", "gpt-6.1-sol", "gpt-6.1-terra", "gpt-6.2-sol", "gpt-6.3-astra", "mai-code-2", "mai-code-2-flash", "microsoft-decision-1-1", "text-embedding-3-small", "text-embedding-3-small-inference", "text-embedding-ada-002"]`
- `http://localhost:4140/v1/models`（sticky-router）：HTTP `200`，`19` 项。

逐项比对 `4140` 与 `4142`：

- `4140 only: ['mai-code-1.1-flash']`
- `4142 only: []`
- `4140` 中 `mai-code-1.1-flash` 的 `info_messages` 原文：
  `[{"code": "model_pending_deprecation", "message": "MAI-Code-1.1-Flash has a planned deprecation date of 2026-12-18."}]`

## 3. 路由器快照滞后机制（`router/state.ts`）

`/home/cpf/code-inside/copilot-api/router/state.ts` 与 `router/sticky-router.ts` 在启动时调用一次 `discoverModels(state, log)`，向各实例请求 `http://localhost:${inst.port}/v1/models` 建立 `portToModels` 与 `modelToPorts`；运行中实例下线模型后，路由器不自动刷新目录。
