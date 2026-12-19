# 原生 Responses `computer` Tool 客户端生态与 GitHub Copilot 实测记录

> Source: https://github.com/can1357/oh-my-pi/pull/6448
> Source: 本机安装包 `~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent` (`19.8.4`) 与 `@oh-my-pi/pi-ai`
> Source: https://github.com/openai/openai-node/blob/main/docs/computer.md
> Source: https://github.com/openai/openai-agents-python/pull/2626
> Source: https://github.com/vercel/ai/commit/0063c2d351c81d700ad169957892d0ddd8a1c969
> Source: https://github.com/langchain-ai/langchainjs/blob/9db45b56926f52181fb99dcfec399e5c181613fa/libs/providers/langchain-openai/src/converters/responses.ts
> Source: https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/computer-use
> Source: https://github.com/openclaw/openclaw/issues/97333
> Source: https://steel.dev/docs/integrations/openai-computer-use
> Source: 本机 `~/code-inside/copilot-api/src/routes/responses/handler.ts` 与 2026-12-19 本机实测
> Collected: 2026-12-19
> Published: 2026-07-24 (`oh-my-pi#6448`); 2026-06-27 (`openclaw#97333`); 2026-12-19 (本机核查与实测)

## OMP（oh-my-pi）：PR #6448 与本机 `19.8.4` 核查

### PR `#6448`（Merged 2026-07-24）

> `feat: add native Codex computer use` (`can1357/oh-my-pi#6448`)
> - Supports the complete GA action set: `click`, `double_click`, `drag`, `keypress`, `move`, `screenshot`, `scroll`, `type`, and `wait`, including ordered batches, modifier-aware input, native hotkeys, Unicode typing, system drag-and-drop, and one fresh final PNG after each successful batch.
> - Native-capable OpenAI Responses/Codex/Azure models receive `{ "type": "computer" }`. Other function-calling models receive the same action surface as an ordinary function tool and retain ordinary image tool results.
> - Parses GA `computer_call` items in both legacy single-`action` and current batched-`actions` forms, preserves provider item/call IDs, streams the call through the generic agent loop, and emits exact `computer_call_output` history for native-capable Responses models.

### 本机安装版 OMP `19.8.4` 源码核查（2026-12-19）

核查 `~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/dist/cli.js` 与 `pi-ai/dist/types/`：

- 协议层保留：`pi-ai` 仍保留 `NativeToolMarker`（`{ type: "computer" }`）、`computer_call` / `computer_call_output` 类型与解析逻辑；当工具带 `d.native?.type === "computer"` 且 `model.supportsComputerUse === true` 时发送 `{ type: "computer" }`，否则回退为普通 `function` 工具。
- `supportsComputerUse` 推导门禁（`AZc` / `EZc`）：
  - 未显式配置时，仅当 `api === "openai-responses"` 且 `provider === "openai"` 且 `baseUrl` 为空或 `https://api.openai.com`，或者 `api === "azure-openai-responses"` 且 `provider` 为 `azure` / `azure-openai` 且主机为 `*.openai.azure.com` 或 `models.inference.ai.azure.com`，并且 `identity.class === "openai"` 且版本 ≥ `5.4`（`RZc(r, 5, 4)`）时返回 `true`。
  - `github-copilot`、`openai-codex-responses` 或自定义代理默认返回 `false`。
- 产品层现状：`ComputerTool` 在 `cli.js` 中出现次数为 `0`；桌面控制已转为 `eval` 内注入的 `computer` prelude（参见本仓库 `wiki/omp-tools/computer-prelude-desktop-automation.md`）。

## 其他客户端、SDK、框架与云沙箱支持摘录

- **OpenAI 官方 SDK**：`openai-node`（`docs/computer.md`）内置 `ComputerToolset`，`run` 默认发送 `{ type: 'computer' }`，执行前要求 `approveSafetyChecks` 对 `pending_safety_checks` 显式返回 `true`。`openai-python`、`openai-go`、`openai-java`、`openai-ruby` 均提供对应类型。
- **OpenAI Agents SDK**：`openai/openai-agents-python#2626`（`fix: #2624 migrate ComputerTool to the GA computer tool`）将 `ComputerTool` 从废弃的 `computer_use_preview` 迁移到 GA `computer` tool 与批处理 `computer_call.actions[]`。
- **Vercel AI SDK（`@ai-sdk/openai`）**：`vercel/ai` commit `0063c2d`（PR `#17290`，`feat: add OpenAI Responses API computer tool support`）新增 `openai.tools.computer()`，支持批处理 `actions`、`call_id`、安全检查和截图 `computer_call_output`。
- **LangChain JS（`@langchain/openai`）**：`libs/providers/langchain-openai/src/tools/computerUse.ts` 与 `src/converters/responses.ts` 解析 `item.type === "computer_call"` 并接入工具循环。
- **Microsoft Foundry / Azure OpenAI**：官方文档（`learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/computer-use`）声明以 `{"type": "computer"}` 定义工具（不再需要 `display_width`、`display_height` 或 `environment`），通过 `computer_call_output`（含 `file_id`）回传截图。
- **云浏览器 / 桌面沙箱**：Steel（`steel.dev/docs/integrations/openai-computer-use`）、E2B Desktop、Daytona、Browserless、Surface 提供对接 Responses API `computer_call` 与 `computer_call_output` 的运行环境和集成示例。
- **OpenClaw**：Issue `#97333`（2026-06-27，状态 `Closed as not planned`）指出 OpenClaw 传输层仅支持通用 `{"type": "function", ...}`，并在列表明确注明 `github-copilot: No Computer Use support.`。

## GitHub Copilot 实测记录（2026-12-19）

### 本地网关透传核查

读取 `~/code-inside/copilot-api/src/routes/responses/handler.ts:673-706`：

- `COPILOT_UNSUPPORTED_TOOL_TYPES = new Set(["image_generation"])`
- `COPILOT_UNSUPPORTED_TOOL_NAMESPACES = new Set(["image_gen"])`
- `removeUnsupportedTools` 不拦截 `type: "computer"` 或 `type: "computer_use_preview"`，会原样转发给 GitHub Copilot 上游 `/responses`。

### 本机 `http://127.0.0.1:4140/v1/responses` 实测（Copilot Business 账号）

先通过 `GET http://127.0.0.1:4140/v1/models` 确认支持 `/responses,ws:/responses` 的 GPT 模型包含 `gpt-5.3-codex`、`gpt-6-astra`、`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6.2-sol`、`gpt-6.3-astra`。

随后向 `POST http://127.0.0.1:4140/v1/responses`（`stream: false`）执行 5 次最小请求探测，全部被上游以 HTTP `400 Bad Request` 拒绝：

1. `model: "gpt-6.1-terra"`, `tools: [{"type": "computer"}]` -> `HTTP/1.1 400 Bad Request`
   `{"error":{"message":"The requested tool computer is not supported.","code":"unsupported_value","param":"tools","type":"invalid_request_error"}}`
2. `model: "gpt-6.2-sol"`, `tools: [{"type": "computer"}]` -> `HTTP/1.1 400 Bad Request`
   `{"error":{"message":"The requested tool computer is not supported.","code":"unsupported_value","param":"tools","type":"invalid_request_error"}}`
3. `model: "gpt-6.3-astra"`, `tools: [{"type": "computer"}]` -> `HTTP/1.1 400 Bad Request`
   `{"error":{"message":"The requested tool computer is not supported.","code":"unsupported_value","param":"tools","type":"invalid_request_error"}}`
4. `model: "gpt-5.3-codex"`, `tools: [{"type": "computer"}]` -> `HTTP/1.1 400 Bad Request`
   `{"error":{"message":"The requested tool computer is not supported.","code":"unsupported_value","param":"tools","type":"invalid_request_error"}}`
5. `model: "gpt-6.2-sol"`, `tools: [{"type": "computer_use_preview", "display_width": 1024, "display_height": 768, "environment": "browser"}]` -> `HTTP/1.1 400 Bad Request`
   `{"error":{"message":"The requested tool computer_use_preview is not supported.","code":"unsupported_value","param":"tools","type":"invalid_request_error"}}`
