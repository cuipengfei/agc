# Gemini 网页池反代项目对照：星标、认证方式与工具调用实现（2026-12-02）

> Source: GitHub API 仓库元数据（stars/forks/language/pushed_at），2026-12-02 快照；各仓库 README 与源码直读——HanaokaYuzu/Gemini-API（README, master）、Mag1cFall/Gemini-Web2API（README 与 docs/protocol.md）、FarisHijazi/gemini-web-api（README）、Sophomoresty/gemini-web2api（README 与 gemini_web2api.py）、zexadev/gemini-web2api-go（README）、Nativu5/Gemini-FastAPI（README）、ntthanh2603/gemini-web-to-api（README 与 internal/modules/openai/openai_service.go）、foxhui/WebAI2API（README 与代码搜索）、CJackHwang/AIstudioProxyAPI（README）、Mag1cFall/AIStudio2API（README）；本机 2026-12-02 页面请求捕获（仅域名，无凭据）
> Collected: 2026-12-02
> Published: 各仓库无统一发布日期，标 Unknown

## 1. 仓库元数据快照（2026-12-02）

| 仓库 | stars | forks | 语言 | 最近推送 |
|---|---:|---:|---|---|
| HanaokaYuzu/Gemini-API | 3873 | 605 | Python | 2026-11-16 |
| Sophomoresty/gemini-web2api | 3660 | 794 | Python | 2026-08-14 |
| CJackHwang/AIstudioProxyAPI | 2533 | 430 | Python | 2026-04-22 |
| foxhui/WebAI2API | 1434 | 361 | JavaScript | 2026-07-10 |
| Mag1cFall/AIStudio2API | 1283 | 259 | Go | 2026-11-29 |
| zexadev/gemini-web2api-go | 1121 | 215 | Go | 2026-11-30 |
| Nativu5/Gemini-FastAPI | 724 | 126 | Python | 2026-11-24 |
| ntthanh2603/gemini-web-to-api | 710 | 187 | Go | 2026-11-26 |
| Mag1cFall/Gemini-Web2API | 179 | 49 | Go | 2026-11-27 |
| FarisHijazi/gemini-web-api | 9 | 3 | Python | 2026-10-19 |

其中 CJackHwang/AIstudioProxyAPI 与 Mag1cFall/AIStudio2API 打的是 AI Studio（`alkalimakersuite-pa.clients6.google.com` 的 MakerSuite RPC），其余八个打 `gemini.google.com` 网页链。

## 2. 认证与运行时依赖

- **HanaokaYuzu/Gemini-API**：README 要求从 `gemini.google.com` 复制 `__Secure-1PSID` 与 `__Secure-1PSIDTS`；可选 `browser-cookie3` 自动导入（仅 Firefox）。运行时不需要浏览器，后台自动刷新 `__Secure-1PSIDTS`。README 提醒 Chromium 的 Device Bound Session Credentials 会让 Cookie 只存活数小时，建议改用 Firefox 取 Cookie。
- **Mag1cFall/Gemini-Web2API**：协议文档写明初始化链路为 `GET https://gemini.google.com/app` 取 `SNlM0e`、`cfb2h`、`FdrFJe`、`TuX5cc`、`oPEP7c`；生成走 `geminiweb-pa.clients6.google.com/v1/processSession`（WebChannel）；默认会话为 Temporary Chat；setup 完成后仅需 Go 服务进程。
- **FarisHijazi/gemini-web-api**：双后端。`webapi` 走 `gemini_webapi` 库直连 RPC，Cookie 由本地 Chrome / CDP 取；`chrome` 后端用浏览器扩展驱动已登录的 `gemini.google.com` 标签页，服务端经 WebSocket（`/ws`）转发，README 原文 `the browser's own session — nothing to harvest or expire`。
- **Sophomoresty/gemini-web2api**：单文件 Python，匿名可跑；Pro 路由需 Cookie，README 列出 `SID`、`HSID`、`SSID`、`APISID`、`SAPISID`、`__Secure-1PSID`，另需页面 `SNlM0e` 作 `xsrf_token`。README 原文：`Pro routing requires Gemini Advanced (paid subscription). A free Google account cookie will authenticate but silently fall back to Flash.`
- **zexadev/gemini-web2api-go**：单二进制，匿名可跑，Cookie 池轮转与自动续期，每个账号粘住自己的出口；README 原文列出 `Chrome 146 真指纹`；支持 SQLite / MySQL / PostgreSQL 与自带管理面板。
- **Nativu5/Gemini-FastAPI**：README 原文 `No Google API key: authenticates with the cookies of a signed-in Gemini web session.`，多账号各配代理，构建在 HanaokaYuzu/Gemini-API 之上。
- **ntthanh2603/gemini-web-to-api**：Cookie 认证，README 原文 `Access Gemini's power without API keys — just use your cookies!`，并自述 `may not comply with Google's Terms of Service`。
- **foxhui/WebAI2API**：Camoufox（Playwright）驱动浏览器，多窗口并发与账号隔离，提供 `GET /v1/cookies` 自动续登取 Cookie。

## 3. 工具调用实现（已核实支持的项目均为提示词级）

**结论：聊天池的网页协议没有原生 function calling，这八个项目里没有任何一个做到协议层；AI Studio 两个项目的函数调用来自 MakerSuite GenerateContent RPC。** 差异只在约定格式与失败补救。

- **HanaokaYuzu/Gemini-API**：README 功能列表无 function calling；对外只有 `generate_content` / `start_chat` / `ChatSession`。**不支持工具调用。**
- **Mag1cFall/Gemini-Web2API**：README 原文 `函数工具：四种协议的函数工具经网页提示词桥接，模型在调用前写的说明随调用一起返回，调用无法解析时在首个可见输出前换账号重试`。
- **FarisHijazi/gemini-web-api**：README 原文 `The Gemini web app has no native function-calling API, so it's emulated via prompt engineering`；把 `tools` schema 渲染进 prompt，要求回 `{"tool_calls":[…]}` 再解析；作者提醒 `emulated tool calling is less token-efficient and less rock-solid than a native function-calling API — expect occasional parse retries on complex multi-tool turns`。
- **Sophomoresty/gemini-web2api**：源码 `gemini_web2api.py` 注入模板 ```` ```tool_call\n{"name": "func_name", "arguments": {...}}\n``` ````，并用正则 `r'```tool_call\s*\n(.*?)\n```'` 提取（`parse_tool_calls`）。带工具时流式退化为单块发送。
- **zexadev/gemini-web2api-go**：README 能力表原文 `Prompt 级实现（让模型输出 ```tool_call``` 块，按 JSON 解析出完整调用），不是真协议层`；另一处原文 `Function calling：prompt 级实现，模型不一定每次都按格式返回（OpenAI 真协议层我们做不到）`。`tool_choice: required` 只加强制措辞，README 记录实测模型仍可能直接作答。另在同端口 `/mcp` 提供 MCP server（`web_search`、生图、音乐、视频），那是给宿主用的真工具，与 Gemini 工具调用无关。
- **Nativu5/Gemini-FastAPI**：README 原文 `Tool calls are requested in the prompt as well, and checked once the reply is complete.`；调用请求未提供的工具返回 `502`，`tool_choice: none` 下出现调用同样算错。
- **ntthanh2603/gemini-web-to-api**：源码 `openai_service.go` 构造 bridge 提示词，原文含 `Your only job is to read the function list and the conversation, then write the agent's next message as ONE JSON object.` 与模板 `{"tool_calls":[{"name":"<function_name>","arguments":{"<parameter>":<value>}}]}`；用 `regexp.MustCompile(`"tool_calls"\s*:`)` 判定，再按 `parameters` schema 校验必填项。
- **foxhui/WebAI2API**：GitHub 代码搜索 `repo:foxhui/WebAI2API tool_calls` 命中 0。**不支持工具调用。**

## 4. 排序（面向 agentic 用途）

判据权重：工具调用可靠性 > 多轮/状态 > 多账号与出口稳定 > 维护活跃度 > 星标。

1. **zexadev/gemini-web2api-go**（1121）——唯一同时具备 Cookie 池、出口绑定、服务端多轮续接、MCP server 且当天仍在推送；README 记录了 Codex 这类客户端因系统提示过长冲掉工具指令的修复（4.11.0）。
2. **Nativu5/Gemini-FastAPI**（724）——继承 `gemini_webapi` 核心，多账号、工具校验、三套 API 面，Python 易改。
3. **ntthanh2603/gemini-web-to-api**（710）——工具调用有 schema 校验与嵌套误匹配拒绝，三协议齐全。
4. **Mag1cFall/Gemini-Web2API**（179）——四协议、解析失败换账号重试，星标低。
5. **Sophomoresty/gemini-web2api**（3660）——星标高但三个月未更新、单轮、工具仅正则。
6. **HanaokaYuzu/Gemini-API**（3873）——最成熟核心，但是库不是服务，无工具调用。
7. **foxhui/WebAI2API**（1434）——无工具调用；价值在 `/v1/cookies` 续登。
8. **FarisHijazi/gemini-web-api**（9）——`chrome` 后端思路独特，无社区验证。

## 5. 负结果：两个 RPC 域名未在页面加载中出现

2026-12-02 在已登录的 Windows Chrome 中加载 `gemini.google.com/` 与一个对话深链接，捕获到的域名里包含 `waa-pa.clients6.google.com`、`ogads-pa.clients6.google.com`、`signaler-pa.clients6.google.com`，**没有** `geminiweb-pa.clients6.google.com`，也没有 `alkalimakersuite-pa.clients6.google.com`。

`geminiweb-pa` 只在第三方代理的协议文档里出现，作为生成通道；本次只加载页面、未发送消息，生成通道是否被真实页面使用未测。`alkalimakersuite-pa` 属 AI Studio，与 `gemini.google.com` 无关。

## 6. 证据边界

星标与推送时间为 GitHub API 实时值。认证与工具调用实现来自各仓库 README 与源码直读，未在本机部署或运行任何一个项目，未发起真实生成请求，解析成功率未测。「三个月未更新基本脱节」是对逆向协议变动频率的判断，未实测 Sophomoresty 当前是否可用。合规边界：网页 Cookie 属消费者服务访问，README 与条款未给出许可。
