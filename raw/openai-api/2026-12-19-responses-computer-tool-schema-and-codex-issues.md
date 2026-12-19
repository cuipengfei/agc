# OpenAI Responses API Computer Use Schema 与 Codex 常规 `@Computer` 资料摘录

> Source: https://developers.openai.com/api/docs/guides/tools-computer-use
> Source: https://developers.openai.com/api/reference/resources/responses/methods/create.md
> Source: https://developers.openai.com/api/reference/resources/responses/websocket-events
> Source: https://docs.browserless.io/ai-integrations/computer-use/openai-computer-use
> Source: https://learn.chatgpt.com/docs/computer-use.md (from https://developers.openai.com/codex/app/computer-use redirect)
> Source: https://github.com/openai/codex/issues/25139
> Source: https://github.com/openai/codex/issues/33681
> Source: https://github.com/openai/codex/issues/34039
> Collected: 2026-12-19
> Published: Unknown (OpenAI API / ChatGPT Learn 文档); 2026-07-16 (`codex#33681`); 2026-07-18 (`codex#34039`)

## OpenAI API《Computer use》官方指南摘录

### 两条直接调用 Responses API 的路线

> Use the Responses API directly when you need to manage the tool loop yourself. You provide the environment and execute the model's requests. Choose how to connect it to your application:
>
> - **Code execution:** The model writes code that uses a library such as PyAutoGUI or Playwright to operate the interface. One call can combine actions, loops, or conditional logic.
> - **The computer tool:** The model returns structured mouse and keyboard actions that your application translates into browser or desktop input.
>
> For GPT-6 Astra, we recommend code execution. The `computer` tool remains supported as an alternative.

Code execution 路线使用标准 `function` 工具定义（例如 `exec_js` 或 `exec_py`），模型返回 `function_call`，应用在隔离的浏览器或桌面持久运行时执行脚本后以 `function_call_output` 返回日志与截图，并用 `previous_response_id` 续接对话。

### 原生 `computer` tool 的三槽位 Schema

- 历史旧版停服记录（Browserless OpenAI Computer Use 文档）：
  > OpenAI shut down the `computer-use-preview` model on July 23, 2026 (2026-07-23). Requests that use it, or the `computer_use_preview` tool type, no longer work. This guide uses the generally available `computer` tool.

- 请求 `tools[]`：启用 `{"type": "computer"}`（正式版不要求 `display_width`、`display_height` 或 `environment`）。

- 响应 `output[]`：返回 `type: "computer_call"`，包含 `id`、`call_id`、`status`（`in_progress`、`completed` 或 `incomplete`）、`pending_safety_checks` 数组与有序 `actions` 数组：
  > A `computer_call` contains an ordered `actions` array.
  > Your action handler translates these requests into browser or operating system input. Execute permitted actions in order, then capture the updated screen. The model can request `click`, `double_click`, `drag`, `move`, `scroll`, `keypress`, `type`, `wait`, or `screenshot`.
  > The first call may contain only a `screenshot` action. In that case, capture the current screen and return it without changing the UI. A call's `status: "completed"` means the model has finished generating that call; your application still needs to execute it.

- 下一轮请求 `input[]`：返回 `type: "computer_call_output"`，匹配 `call_id`，并带 `output` 与可选的 `acknowledged_safety_checks`：
  > Return a `computer_call_output` whose `call_id` matches the call you handled. Use `previous_response_id` to continue the model conversation.
  - `output` 为 `{"type": "computer_screenshot"}`，支持 `image_url`（如 `data:image/png;base64,...` 配合 `detail: "original"`）或 `file_id`（已上传文件 ID）。
  - Go SDK 示例中，`detail: "original"` 经 `screenshot.SetExtraFields(map[string]any{"detail": "original"})` 附加在 `ResponseComputerToolCallOutputScreenshotParam` 上。
  - 在 SSE / WebSocket 流式响应中，`computer_call` 仍通过标准的 `response.output_item.added` / `response.output_item.done` 事件发出；`openai-node` / `openai-python` 类型定义中 `ResponseComputerToolCallOutputItem` 包含 `acknowledged_safety_checks`（每项含 `id`、`code`、`message`）。

## ChatGPT / Codex《Computer Use》用户文档摘录

访问 `https://developers.openai.com/codex/app/computer-use` 重定向至 `https://learn.chatgpt.com/docs/computer-use`（Markdown 版 `https://learn.chatgpt.com/docs/computer-use.md`）。

> In supported regions, Computer Use in the ChatGPT desktop app is available on macOS and Windows. Open **Settings > Computer use** to see which apps you can control.
>
> 1. In the desktop app, open a ChatGPT chat and select a thinking effort above **Instant** in the message box. You can also start from Codex.
>
> For difficult tasks that depend on screenshots or visual judgment, choose **GPT-6.3 Astra** from the model picker.
>
> Mention `@Computer` or `@AppName` in your prompt, or ask ChatGPT to use Computer Use.
>
> If ChatGPT can't see or control an app, open **System Settings > Privacy & Security** and check **Screen Recording** and **Accessibility** for **Codex Computer Use** on macOS. On Windows, make sure the target app is visible in the active desktop session.
>
> On Windows, Computer Use stores persistent app decisions in `$CODEX_HOME/config.toml` under `[computer_use.windows]` (`always_allowed_app_ids = ["mspaint.exe"]`).

## `openai/codex` 公开 Issue 分层证据摘录

以下三条分别对应不同层级，不合并混写：

1. **Issue `#25139`（Plugin MCP 工具名）**：
   > Computer Use plugin MCP tools (`mcp__computer_use__list_apps`, `mcp__computer_use__get_app_state`, etc.) consistently return `"unsupported call"` despite the MCP server processes running correctly.

2. **Issue `#33681`（2026-07-16，Codex Desktop macOS `26.707.91948` / Codex CLI `0.144.5` / Computer Use plugin `1.0.1000387`）**：
   > Invoking the official Computer Use plugin should expose the Node REPL JavaScript tool required by its skill—apparently `mcp__node_repl__js`.
   > I manually registered the bundled Computer Use client as a direct stdio MCP server with `mcp` as its argument. The underlying server exposed tools such as `list_apps`, `get_app_state`, `click`, and `type_text`, and a terminal-side bridge successfully called `list_apps`.
   > Update: I found the local cause. The Computer Use skill was enabled, but the separate **Computer-use MCP server** toggle inside the Computer Use plugin page was disabled.

3. **Issue `#34039`（2026-07-18，Codex Desktop Windows `26.715.31925` / `codex-cli 0.145.0-alpha.18` / `computer-use@openai-bundled`）**：
   > The `computer-use@openai-bundled` plugin's only documented entry point (`mcp__node_repl__js` + `setupComputerUseRuntime`) depends on `js_repl`.
   > `setupComputerUseRuntime` installs `globalThis.sky` from the `cua_node` helper, allowing the agent to drive Windows via `sky.click`, `sky.typeText`, `sky.screenshot`, etc.
   > The wire protocol is documented in `@oai/sky/dist/project/cua/sky_js/src/targets/windows/internal/computer_use_client_base.js`:
   > - 4-byte little-endian length-prefixed JSON-RPC frames (`jsonrpc: "2.0"`).
   > - Sky ops used: `list_windows`, `list_apps`, `activate_window`, `get_window`, `get_window_state`, `click`, `click_element`, `scroll`, `drag`, `press_key`, `type_text`, `set_value`, `launch_app`, `perform_secondary_action`.
   > - The `cua_node` helper **serializes** requests. Concurrent calls return `{"error":{"code":-32000,"message":"Computer Use helper already has an active request"}}`.
