# OpenAI Responses API 原生 `computer` Tool、Codex `@Computer` 与客户端生态

> Sources: OpenAI API Docs, Unknown; ChatGPT Learn, Unknown; Browserless Docs, Unknown; openai/codex Issues (`#25139`, `#33681`, `#34039`), 2026-07; can1357/oh-my-pi (`#6448` 与本机 `19.8.4`), 2026-07-24 / 2026-12-19; openai-node / openai-agents-python / vercel/ai / langchainjs / Microsoft Learn / openclaw / Steel, 2026; 本机 copilot-api 实测, 2026-12-19
> Raw: [OpenAI Responses API Computer Use Schema 与 Codex 常规 `@Computer` 资料摘录](../../raw/openai-api/2026-12-19-responses-computer-tool-schema-and-codex-issues.md); [原生 Responses `computer` Tool 客户端生态与 GitHub Copilot 实测记录](../../raw/openai-api/2026-12-19-native-computer-tool-clients-and-copilot-probe.md)
> Updated: 2026-12-19

## Overview

在 Skydive 推出之前，OpenAI 的 computer use 属于回合制请求-响应加工具调用循环，运行在标准 Responses API（HTTP / SSE / WebSocket）上。Responses API 官方文档给出两条路线：通用 `function_call` 代码执行（对 GPT-6 Astra 优先推荐）和原生内置 `{"type": "computer"}` tool。原生 `computer` tool 不改顶层协议骨架，只在 `tools[]`、`output[]`、`input[]` 三个联合类型槽位增加变体。生态上，直连 OpenAI 或 Azure Responses API 的 SDK、框架与云沙箱是原生 `computer` tool 的主力，而桌面编码 Agent（含 Codex 桌面端 `@Computer`、OMP `19.8.4` 与 OpenClaw）普遍转向代码执行、MCP 或持久本地运行时。本机通过 `copilot-api` 对 GitHub Copilot 上游 `/responses` 实测确认，Copilot 拒绝 `type: "computer"` 与 `type: "computer_use_preview"`。

## Responses API 两条路线与原生 `computer` Tool Schema

OpenAI《Computer use》指南区分了两种直接驱动 Responses API 的方式：

1. **Code Execution（普通 `function_call`）**：声明标准函数工具（如 `exec_js`、`exec_py`），模型返回 `function_call` 驱动 Playwright 或 PyAutoGUI，单轮即可组合多步动作、循环与条件判断，执行后以 `function_call_output` 返回日志与截图。官方对 GPT-6 Astra 优先推荐此路线。
2. **原生 `computer` tool（结构化动作）**：面向需要结构化键鼠动作的集成。旧版 `computer-use-preview` 模型与 `computer_use_preview` tool 已于 2026-07-23 停服，正式版统一使用 `{"type": "computer"}`，不再要求 `display_width`、`display_height` 或 `environment`。

原生 `computer` tool 沿用标准 `/v1/responses` 端点、顶层参数（`model`、`previous_response_id`、`store`、`reasoning`、`stream`）与流式事件（`response.output_item.added` / `response.output_item.done`），扩展全部落在三个标准数组槽位内：

| 槽位 | 普通工具调用 | 原生 `computer` Tool |
| --- | --- | --- |
| 请求 `tools[]` | `{"type": "function", "name": "...", "parameters": {...}}` | `{"type": "computer"}` |
| 响应 `output[]` | `type: "function_call"`（`call_id`、`name`、`arguments`） | `type: "computer_call"`（`id`、`call_id`、`status`、`actions[]`、`pending_safety_checks[]`） |
| 下一轮请求 `input[]` | `type: "function_call_output"`（`call_id`、`output`） | `type: "computer_call_output"`（`call_id`、`output` 为 `computer_screenshot`，可选 `acknowledged_safety_checks[]`） |

- `actions[]` 为有序动作数组，支持九种动作：`click`、`double_click`、`drag`、`move`、`scroll`、`keypress`、`type`、`wait`、`screenshot`；首轮可能只请求一次 `screenshot`。
- `computer_call_output.output` 固定为 `type: "computer_screenshot"`，携带 `image_url`（如 `data:image/png;base64,...` 加 `detail: "original"`）或 `file_id`。Go SDK 示例中 `detail: "original"` 通过 `SetExtraFields` 附加在截图对象上。

## Codex / ChatGPT 桌面端常规 `@Computer` 机制

访问 `developers.openai.com/codex/app/computer-use` 已重定向到 `learn.chatgpt.com/docs/computer-use`，说明 ChatGPT 与 Codex 桌面端的常规 `@Computer` 已合流：

- 官方文档建议依赖截图和视觉判断的难任务选用 **GPT-6.3 Astra**（与 Skydive 使用的 GPT-6.1 Terra 区分开来）。
- macOS 系统权限名仍显示为 **Codex Computer Use**（需 Screen Recording 与 Accessibility），Windows 持久应用白名单仍存在 `$CODEX_HOME/config.toml` 的 `[computer_use.windows]`（`always_allowed_app_ids`）。

官方用户文档未披露线上请求体；按 `openai/codex` 公开 issue 分层证据，内置插件 `computer-use@openai-bundled` 通过标准工具调用加本地 MCP / REPL 运行时工作：

- **Plugin MCP 层（`#25139`）**：记录内置插件暴露 `mcp__computer_use__list_apps`、`mcp__computer_use__get_app_state` 等 MCP 工具名。
- **Node REPL 与手动 stdio MCP 层（`#33681`，2026-07-16）**：macOS `26.707.91948` / CLI `0.144.5` 的官方插件 skill 要求 `mcp__node_repl__js`；手动将内置客户端注册为直接 stdio MCP 服务时，底层服务暴露 `list_apps`、`get_app_state`、`click`、`type_text`。
- **命名管道 `cua_node` helper 层（`#34039`，2026-07-18）**：Windows `26.715.31925` / `codex-cli 0.145.0-alpha.18` 的插件在 `mcp__node_repl__js` 中加载 `setupComputerUseRuntime` 挂载 `globalThis.sky`，再经 4 字节小端长度前缀的 JSON-RPC 2.0 命名管道驱动 `cua_node` helper；helper 串行执行请求（并发返回 `-32000`），`sky_op` 涵盖 `list_windows`、`list_apps`、`activate_window`、`get_window`、`get_window_state`、`click`、`click_element`、`scroll`、`drag`、`press_key`、`type_text`、`set_value`、`launch_app`、`perform_secondary_action`。

## 客户端与生态支持现状

### OMP（oh-my-pi）：协议层留存，产品层改走 `eval` prelude

- **历史接入**：2026-07-24 合并的 PR `#6448` 为 OMP 加入了完整的原生 Responses `{"type": "computer"}`、`computer_call`（兼容旧单 `action` 与批处理 `actions[]`）和 `computer_call_output` 支持。
- **本机 `19.8.4` 现状**：`pi-ai` 与 `pi-agent-core` 仍保留 `NativeToolMarker`（`{ type: "computer" }`）及 `computer_call` / `computer_call_output` 解析与历史回放，仅在工具带 `native: { type: "computer" }` 且模型 `supportsComputerUse === true` 时发原生工具，否则退回普通 `function` 工具。但 `pi-coding-agent` 已不再注册独立的 `ComputerTool`（`cli.js` 计数为 `0`），面向模型的桌面自动化改由 `eval` 内注入的 `computer` prelude 承担。
- **OMP 的上游门禁（`AZc` / `EZc`）**：未显式配置时，仅当直连 `https://api.openai.com` 的 `openai-responses`（`provider === "openai"`）或 Azure OpenAI（`*.openai.azure.com`、`models.inference.ai.azure.com`）的 `azure-openai-responses`，且为 OpenAI 家族模型版本 ≥ `5.4` 时，才默认推导 `supportsComputerUse = true`；`github-copilot` 与 `openai-codex-responses` 默认为 `false`。

### 其他编码 Agent 与 SDK / 框架 / 云沙箱

| 类别 | 代表项目 | 支持形态 |
| --- | --- | --- |
| 编码 Agent | Codex 桌面端、OMP `19.8.4`、OpenClaw（`#97333` 于 2026-06-27 提出并 `Closed as not planned`） | 普遍不依赖原生 `computer_call`，改走普通 `function_call`、代码执行、MCP 或自有桌面运行时 |
| 官方 SDK | `openai-node`、`openai-python`、`openai-go`、`openai-java`、`openai-ruby` | 提供 `ComputerToolset` 与完整 `computer_call` / `computer_call_output` 类型；`pending_safety_checks` 须显式确认 |
| Agent 框架 | OpenAI Agents SDK（`#2626`）、Vercel AI SDK `@ai-sdk/openai`（`0063c2d` / `#17290`）、LangChain JS `@langchain/openai` | 封装 `openai.tools.computer()` / `ComputerTool` 并解析 `computer_call` 与截图回传 |
| 云平台与托管沙箱 | Microsoft Foundry / Azure OpenAI、Steel、E2B Desktop、Daytona、Browserless、Surface | 支持 `{"type": "computer"}` 与 `computer_call_output`（含 `file_id` 或 inline data URL） |

## GitHub Copilot 实测：上游拒绝原生 Computer Tool

核对本机 `~/code-inside/copilot-api/src/routes/responses/handler.ts`，`removeUnsupportedTools` 仅过滤 `image_generation` 与 `namespace:image_gen`，不会拦截 `computer` 或 `computer_use_preview`。

2026-12-19 通过本机 `http://127.0.0.1:4140/v1/responses`（Copilot Business 账号）向 4 个支持 `/responses` 的 GPT 模型发出 5 次最小请求（`stream: false`），全部被 GitHub Copilot 上游返回 HTTP `400 Bad Request`：

| 模型 | 请求 `tools` | 上游响应 |
| --- | --- | --- |
| `gpt-6.1-terra` | `[{"type": "computer"}]` | `400` · `The requested tool computer is not supported.`（`code: unsupported_value`, `param: tools`） |
| `gpt-6.2-sol` | `[{"type": "computer"}]` | `400` · `The requested tool computer is not supported.` |
| `gpt-6.3-astra` | `[{"type": "computer"}]` | `400` · `The requested tool computer is not supported.` |
| `gpt-5.3-codex` | `[{"type": "computer"}]` | `400` · `The requested tool computer is not supported.` |
| `gpt-6.2-sol` | `[{"type": "computer_use_preview", ...}]` | `400` · `The requested tool computer_use_preview is not supported.` |

## 证据边界与未确认项

- Codex / ChatGPT 桌面端常规 `@Computer` 的插件与管道证据来自 2026 年 7 月公开 issue；最新版桌面客户端内部线上请求体未公开，是否对个别模型混用 `computer_call` 未能核实。
- GitHub Copilot 实测仅覆盖 2026-12-19 本机 `copilot-api` Business 账号下上述 4 个 `/responses` 模型；其他 Copilot 订阅档位或后续上游策略变动未测试。

## See Also

- [Skydive：实时计算机使用的模型、WebRTC 链路与 Copilot 边界](skydive-realtime-computer-use.md)
- [Responses API WebSocket 模式](responses-websocket-mode.md)
- [OMP computer prelude 与桌面自动化](../omp-tools/computer-prelude-desktop-automation.md)
