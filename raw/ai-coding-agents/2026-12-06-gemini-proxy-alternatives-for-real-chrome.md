# 复用真实 Chrome 的 Gemini 反代选项与替代通道（2026-12-06）

> Source: BinaryBeastMaster/chat-relay README 与 extension/providers/aistudio.js 直读；WAcry/AIStudio2API README 直读与 GitHub 代码检索；iBUHub/AIStudioToAPI Issue #244 与 CJackHwang/AIstudioProxyAPI 元数据；router-for-me/CLIProxyAPI Issue #7296；Google AI Studio 验证官方文档（https://aistudio.google.com/docs/verification）；Gemini CLI 个人订阅迁移公告
> Collected: 2026-12-06
> Published: Unknown

## 1. 问题

`AIStudio2API` 在 WSL 里触发 `verify-account`，而同一账号在用户自己的 Chrome 网页端 Playground 可以正常对话。因此要问两条：能否直接借用用户日常那个已通过验证的 Chrome；有没有比 `AIStudio2API` 更可靠的替代。

## 2. chat-relay：扩展 + 本地中继

仓库 `BinaryBeastMaster/chat-relay`。工作方式：本地起一个 Node 服务（默认 `localhost:3003`），Chrome 扩展通过 WebSocket 连接；请求到达后，扩展把文字或图片填进已经打开的 `aistudio.google.com` 标签页，再用 `chrome.debugger` 拦截 `MakerSuiteService/GenerateContent` 的响应。

`README.md` 与 `extension/providers/aistudio.js` 直读得到的能力边界：

- 只做粘贴与取回：`sendChatMessage` 把纯文本或图片写入输入框，不传递 `tools` 定义。
- 不解析工具调用：`parseDebuggerResponse` 只提取纯文本与思考文本，不产出 `tool_calls`；`ENABLE_AISTUDIO_FUNCTION_CALLING` 只是点亮页面上的功能开关。
- 不支持流式：README 要求关闭流式参数。
- 并发受单标签页排队限制，依赖页面 DOM 选择器。
- GitHub 代码检索 `tool_calls` 在该仓库 0 命中。

是否更容易通过 Google 风控：**未实测**。

## 3. WAcry/AIStudio2API：调试端口 + 独立 Chrome

README 要求（原文结构）：

1. 关闭所有其他 Chrome 实例。
2. 用专用参数启动一个新实例：`chrome.exe --remote-debugging-port=9222 --user-data-dir="C:\Users\%USERNAME%\Documents\ChromeAgent"`。
3. 在**这个新窗口**里登录 Google 账号。
4. 另开终端运行 `.NET` 程序，程序用 Playwright 打开 AI Studio 页面、选模型、粘贴提示词、点 Run、复制 Markdown 结果。

关键差别：它要求全新的 `--user-data-dir` 与单独启动的 Chrome 实例，不是接管用户日常那个已登录、已通过验证的浏览器配置。

能力边界：仓库内代码检索 `tools` 0 命中；对外只提供 OpenAI 兼容的 `/v1/chat/completions` 与 `/v1/models`（模型为 `gemini-2.5-pro`、`gemini-2.5-flash`）；仓库规模很小。

是否更容易通过风控：**未实测**。

## 4. 同类 AI Studio 反代

- `iBUHub/AIStudioToAPI`：Issue #244 明确绑定 Camoufox／Firefox，不能改走 Chromium CDP。
- `CJackHwang/AIstudioProxyAPI`：同为 Playwright + Camoufox；最近提交距今约 8 个月。
- 与在 `AIStudio2API` 中把 `WAA_BACKEND` 切换为 `camoufox` 属同一实现路线。

三个项目的实现路线相同，过检表现没有可比较的实测数据。

## 5. 其他订阅通道

- **Gemini CLI OAuth 反代**：Google 自 2026-06-18 起停止通过 Gemini CLI 与 Code Assist IDE 扩展服务个人 Pro／Ultra／免费版，个人配额迁至 Antigravity。该通道对个人订阅已失效。
- **Antigravity OAuth 反代**（CLIProxyAPI、antigravity-proxy 等）：不走 `verify-account`，支持原生工具调用，但 2026-11 出现两波 `403 TOS_VIOLATION` 封禁（CLIProxyAPI Issue #7296 与社区记录）。
- **官方付费 API key**：验证文档把「绑定 Cloud Billing 并切到付费 key」列为免手机验证路径。另有与本机配置不完全一致的个案：仓库记载的论坛案例中用户充值 $30 后仍提示验证，配置细节未交代。适用条件因此未完全确定。

## 6. 结论与边界

本次检查的项目为 `chat-relay`、`WAcry/AIStudio2API`、`iBUHub/AIStudioToAPI`、`CJackHwang/AIstudioProxyAPI`、`CLIProxyAPI`，另查官方验证文档与 CLI 迁移公告。没有做 GitHub 全量普查，以下结论限于这一范围。

- 能借用真实浏览器登录态的：`chat-relay`（扩展 + 本地中继，无 `tool_calls`、无流式）与 `WAcry/AIStudio2API`（调试端口 + 全新 user-data-dir 另启 Chrome，不接管现有标签页，代码无工具调用支持）。两者的过检表现均未实测。
- 同类 AI Studio 反代：`AIStudioToAPI` 与 `AIstudioProxyAPI` 使用 Camoufox／Playwright 新开浏览器环境，与把 `WAA_BACKEND` 切换为 `camoufox` 属同一路线。
- 其他具备原生工具调用的通道：付费 API key（官方列为免设备验证路径，另有充值后仍提示验证的个案）；Antigravity OAuth 反代（2026-11 两波封号）。
- 本次检索未发现「复用现有登录 Chrome + 协议层 function calling + 免扫码」三者同时成立的项目。

## 7. 负结果记录

- 本次检索范围内，未发现能在现有登录 Chrome 里实现协议层 function calling 的开源项目；这是搜索范围的负结果，不代表不存在。
- 未找到同类项目之间过检成功率的可比数据。
- `chat-relay` 与 `WAcry` 都未在 OMP 工具调用场景下实测。
