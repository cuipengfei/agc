# Google AI Pro 权益的 Coding Agent 集成与通用 LLM Provider 边界摘录

> Source: 多源官方与社区一手页面摘录（见各节完整精确 URL）
> Collected: 2026-12-14
> Published: 2025-11-12 至 2026-12-12（各条目分别标注）

## 1. Google Colab：Release Notes、API/MCP 与 `google.colab.ai`

### 1.1 Colaboratory Release Notes（2026-12-07）
- URL: `https://colab.research.google.com/notebooks/relnotes.ipynb`
- 摘录：
  - `The Google Colab API and hosted MCP endpoint let developers and agents create runtimes and run code in Colab without a browser.`
  - `Antigravity CLI now works with your notebook: open it from the command palette or run agy in the terminal to read, edit, and run your notebook's cells.`
  - `google.colab.ai now defaults to google/gemini-3.8-flash , and google/gemini-3.5-flash-lite is available to all users.`
  - `The deprecated Gemini CLI is no longer pre-installed; use Antigravity CLI instead.`

### 1.2 The Google Colab API and MCP Endpoint for Developers and Agents（2026-11-16）
- URL: `https://medium.com/google-colab/the-google-colab-api-and-mcp-endpoint-for-developers-and-agents-65cfef497056`
- 摘录：
  - `Today, we're announcing the Google Colab API and hosted MCP endpoint! It enables developers and agents alike to programmatically provision, manage and execute code on Google Colab runtimes.`
  - `Backed by Google API (AIP) standards with OAuth 2.0 authentication, the API supports both Google REST and OpenAPI 3.0 discovery schemas for straightforward client generation.`
  - Hosted MCP endpoint supports: `All of the REST API` and `Code execution: Execute arbitrary Python code (execute_code) supported by a variety of tools that facilitate state management (e.g. create_session).`
  - `The Google Colab API and MCP endpoint are available to all users.`

### 1.3 All Colab users now get access to Gemini and Gemma models via Colab Python library at no cost（2025-11-12）
- URL: `https://medium.com/google-colab/all-colab-users-now-get-access-to-gemini-and-gemma-models-via-colab-python-library-at-no-cost-a392599977c4`
- 摘录：
  - `We're making the google.colab.ai Python library available to all Colab users, including free tier users.`
  - `Pro and Pro+ Subscribers continue to enjoy higher usage limits and access to a wider variety of models, including more advanced Gemini and Gemma models.`
  - `There's no need for an API key or a separate Cloud account.`
  - 公开调用方式：`from google.colab import ai`；`ai.list_models()`；`ai.generate_text("...")`；`ai.generate_text("...", model_name=...)`；`ai.generate_text("...", stream=True)`。

### 1.4 社区 OpenAI 兼容封装 Notebook（2025-07-16）
- URL: `https://colab.research.google.com/drive/1ERAlqrhMmpqc0OQX4_kZT3pLH-qVJizn?usp=sharing`
- 标题：`Google Colab AI OpenAI互換API ノートブック`
- 摘录：通过 `list_models()` 与 `generate_text(prompt, model_name=model, stream=True)` 在 Colab 中封装 OpenAI 兼容接口。

### 1.5 Colab AI 隐私与后台常驻边界（Fastero 测评，2026-11-06 发布，2026-12-02 更新）
- URL: `https://fastero.com/blog/colab-ai`
- 摘录：
  - `In consumer Colab, Google keeps your prompts, code and output to improve its products, people may review them, and they are kept for up to 18 months. Colab Enterprise on Google Cloud does not train on them.`
  - `Google AI plans: Colab compute units included since 22 September 2026; Only Ultra adds background execution.`
  - `Colab Pro+: Background execution for up to 24 hours.`
  - `Free notebooks still run "for at most 12 hours" and stop when idle.`
  - `Google switched scheduled notebooks off in consumer Colab on 27 March 2026.`

## 2. Google Workspace 官方 MCP Servers 与 `gwscli`

### 2.1 Google Workspace Updates（2026-11-24）
- URL: `https://workspaceupdates.googleblog.com/2026/11/mcp-servers-cli-standardized-usage-tiers-now-available.html`
- 摘录：
  - `We are making Workspace Model Context Protocol (MCP) servers and the official Workspace CLI generally available alongside standardized usage tiers to simplify how developers build and scale agents.`

### 2.2 Use the Google Workspace command-line interface (CLI)（2026-12-12）
- URL: `https://developers.google.com/workspace/guides/workspace-cli`
- 摘录：
  - `gwscli is the official Google Workspace command-line interface. The gws command-line tool on GitHub is a separate, community-maintained project. If you're using gws , we encourage you to migrate to gwscli .`
  - `Using gwscli incurs no separate tool charge. Requests count toward your Google Cloud project's Google Workspace usage tier and quotas.`
  - 核心特性：`Dynamic runtime command discovery and schema inspection for AI agents`、`Structured JSON output for automated data processing`、`Packaged agent skills that provide domain context and safety guidance`、`Built-in human-in-the-loop verification for sensitive actions`。
  - 支持 Personal mode 快速 OAuth 配置：`gwscli auth setup`、`gwscli auth login --bundle=readonly`。

## 3. Gemini Notebook（原 NotebookLM）官方 MCP 与社区封装

### 3.1 Model Context Protocol (MCP) | Gemini Notebook API（2026-12-09）
- URL: `https://developers.google.com/notebook/docs/mcp`
- 摘录：
  - `The Gemini Notebook API provides a remote Model Context Protocol (MCP) server at https://notebook.googleapis.com/mcp .`
  - `Connecting an MCP-compatible agent or IDE to this endpoint exposes tools for creating notebooks and ingesting sources over Streamable HTTP (JSON-RPC 2.0).`
  - 依赖 `gcloud` 与 Google Cloud `PROJECT_ID` 鉴权；示例工具：`create_notebook`、`create_source`。

### 3.2 社区全功能 MCP / REST API 封装
- `roomi-fields/gemini-notebook-mcp`（2026-12-01 更新，npm 包名 `@roomi-fields/notebooklm-mcp`）：`https://github.com/roomi-fields/gemini-notebook-mcp`
  - 摘录：`Google Gemini Notebook (formerly NotebookLM) over MCP + a local HTTP REST API. Citation-backed Q&A, full Studio generation, chat history, multi-account rotation.`；62-endpoint REST API；官方 MCP 目前仅覆盖创建笔记本与添加来源，不含问答与 Studio 生成。
- `ishandutta2007/notebooklm-api`（`open-notebooklm`）：`https://github.com/ishandutta2007/notebooklm-api`
  - 摘录：Unofficial Google NotebookLM API, Python SDK, CLI & MCP Server；支持 Web (`batchexecute`) 与 Android (gRPC/Protobuf) 双传输。

## 4. Firebase MCP Server

- URL: `https://firebase.google.com/docs/ai-assistance/mcp-server`（2026-12-09）
- 摘录：
  - `The Firebase MCP server works with any tool that can act as an MCP client, including: Antigravity, Claude Code and Claude Desktop, Codex, Cursor, Cline, VS Code Copilot, Windsurf, and more!`
  - 启动命令：`npx -y firebase-tools@latest mcp`；官方同时提供 `firebase/agent-skills`。
  - 能力范围：管理 Firebase 项目、Firebase Authentication 用户、Cloud Firestore 与 Firebase SQL Connect、安全规则、Crashlytics 与 Cloud Messaging。

## 5. Google Flow 与 Google Flow Music 的社区 CDP / 第三方 MCP

- `Dilantha-Wijesinghe/google-flow-mcp`：`https://github.com/Dilantha-Wijesinghe/google-flow-mcp`
  - 摘录：`MCP server that lets AI agents generate and download images in Google Flow (Nano Banana) by driving your own signed-in Chrome.` 支持 1K、2K、4K 下载；`Images only. Flow's video mode is not wired up yet.`；通过本地 Chrome 远程调试端口驱动，非官方项目。
- `ByteLandTechnology/flow-music-mcp`：`https://github.com/ByteLandTechnology/flow-music-mcp`
  - 摘录：`Google Flow Music MCP server for Lyria song generation. Clients can generate songs, edit and split stems, manage playlists, and download assets over Chrome CDP.` 启动命令 `npx -y @flow-music-mcp/cli serve`。
- 第三方托管 MCP：`useapi.net` 提供 `https://api.useapi.net/v1/google-flow/mcp`（12 tools，2026-10-16 发布，2026-12-06 更新）与 `https://api.useapi.net/v1/flowmusic/mcp`（18 tools，2026-10-16 发布，2026-12-01 更新），URL: `https://useapi.net/docs/api-flowmusic-v1/mcp`。

## 6. Jules 关停与 Developer Program Credits 适用范围

### 6.1 Jules Turndown（2026-10-29）
- URL: `https://jules.google/docs/changelog/2026-10-29/`
- 摘录：
  - `We're writing to let you know that as part of our work to unify our agentic coding efforts, Jules will wind down on December 31, 2026.`
  - `You have until November 11, 2026 to continue finishing up sessions. After November 11, 2026, we will be turning Jules to read-only until the end of the year.`
- 社区整理（2026-11-28）：`https://better-design.com/blog/google-jules`，指出 Google 将异步编码需求指向 Antigravity Remote Agents（面向个人 Google AI Pro / Ultra 账号）。

### 6.2 Google Developer Program Benefits FAQ（2026-11-09）
- URL: `https://developers.google.com/profile/help/benefits`
- 摘录：
  - `Google AI Pro: $10 USD per month in GenAI and Google Cloud developer credits.`
  - `For both the monthly and annual plans, Google Cloud credits expire a year after grant. Credits cannot roll over beyond a year.`
  - `For Gemini Enterprise Agent Platform, the credit can only be applied to Google GenAI models including Gemini 2.0+ models, and GenMedia models such as Imagen and Veo.`

### 6.3 Android Studio Remote Model 文档（2026-11-17）
- URL: `https://developer.android.com/studio/gemini/use-a-remote-model`
- 摘录：Android Studio 支持配置外部远程模型端点（如 `OpenAI - https://api.openai.com/v1`、`Claude - https://api.anthropic...`），作为远程模型消费端。

## 7. 2026-12-14 反方查询记录（针对「除四池外能否抽成通用 LLM Provider」）

工具：Google 网页搜索 + 目标页面全文直读（单源限制，未派发 sub-agent）。

1. **Colab 内置 LLM 转发**：
   - Query: `"google.colab.ai" OR "colab" "OpenAI" proxy OR API server Gemini free 2025 2026`；`"google-colab-ai" OR "google.colab.ai" "generate_text" "list_models" system prompt OR "tool" OR "function"`
   - 结论：命中 Colab 2026-12-07 Release Notes、2025-11-12 官方博客与社区 OpenAI 兼容转发 Notebook，推翻「Colab 无内置 Gemini API」的旧断言；未发现原生 tool calling 参数，无头 Colab API/MCP 下能否调用 `google.colab.ai` 未见公开文档证实。
2. **NotebookLM 当通用 LLM Provider**：
   - Query: `"notebooklm" "v1/chat/completions" OR "openai-compatible" OR "openai compatible" github`
   - 结论：命中 3 个自托管开源 NotebookLM 替代品（`ArthurYangX/nano-NotebookLM`、`chatboxai/local-notebook`、`rmusser01/tldw_server`），均为消费 OpenAI 兼容 API，0 个将 Google 官方 Gemini Notebook 反代为通用 `/v1/chat/completions` 编码推理后端的项目。
3. **Android Studio 抽额度反代**：
   - Query: `"Android Studio" Gemini OAuth proxy OR "2api" OR "OpenAI" github 2025 2026`
   - 结论：未发现将 Android Studio 内置 Gemini 额度抽为外部 OpenAI 兼容 provider 的项目。
4. **Workspace 侧边栏 / Chrome / Firebase Studio 反代**：
   - Query: `"firebase studio" OR "workspace" "v1/chat/completions" OR "2api" gemini proxy github 2025 2026`
   - 结论：命中项目均为常规 Gemini Web 反代（`kernux7ishere/Gemini-2API`、`javedhamzabwn/gemini-web2api`），未发现针对 Workspace 侧边栏、Chrome Auto browse 或 Firebase Studio 的独立通用 LLM 反代。
