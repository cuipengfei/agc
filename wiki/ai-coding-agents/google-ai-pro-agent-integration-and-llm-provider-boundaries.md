# Google AI Pro 权益的 Coding Agent 集成与通用 LLM Provider 边界

> Sources: Google Colab 官方 Release Notes（2026-12-07）与官方博客（2025-11-12、2026-11-16）；Fastero Colab AI 测评（2026-12-02）；Google Workspace 官方博客（2026-11-24）与 CLI 文档（2026-12-12）；Gemini Notebook MCP 文档（2026-12-09）；Firebase MCP Server 文档（2026-12-09）；Google Developer Program Benefits FAQ（2026-11-09）；Jules Turndown 公告（2026-10-29）；Android Studio 远程模型文档（2026-11-17）；社区 MCP 仓库（roomi-fields/gemini-notebook-mcp、ishandutta2007/notebooklm-api、Dilantha-Wijesinghe/google-flow-mcp、ByteLandTechnology/flow-music-mcp、useapi.net），2026-12-14 采集；Google One 帮助页（answer/14534406），2026-11-28 采集；本机 Google Colab CLI（0.8.1）、4-scope ADC 与 MCP 实测，2026-12-21
> Raw: [Google AI Pro 权益的 Coding Agent 集成与通用 LLM Provider 边界摘录](../../raw/ai-coding-agents/2026-12-14-google-ai-pro-agent-integration-and-colab-ai.md); [Google AI 套餐权益目录摘录](../../raw/ai-coding-agents/2026-11-28-google-ai-pro-benefits-catalog.md); [Google Colab CLI（0.8.1）、4-scope ADC 与 OMP 接入实测记录](../../raw/ai-coding-agents/2026-12-21-google-colab-cli-adc-mcp-and-omp-setup.md)
> Updated: 2026-12-21

## Overview

Google AI Pro 的权益分属不同产品线，对 coding agent（如 OMP）的实际价值分成两层：一层是能否接入作为**外部工具或算力节点**，另一层是能否充当**通用编码 LLM API Provider**。工具集成侧，除已有的四个主力额度池外，Google Colab（官方 API/MCP 与 200 CCUs）、Google Workspace（官方 `gwscli` 与 MCP Servers）、Gemini Notebook（官方远程 MCP + 社区全功能 MCP）和 Firebase（官方 MCP Server）均可直接或半自动接进 coding agent；通用 LLM Provider 侧，除 Antigravity、Gemini 网页版、AI Studio 与每月 $10 Cloud credits 外，Google Colab 内置的 `google.colab.ai` 是唯一新增的免 Key 文本推理口子，但受限于无原生工具调用、AI Pro 无后台常驻与 18 个月训练留存条款，不适合作为私有代码库的主力后端。其余权益（NotebookLM、Workspace 侧边栏、Android Studio、Flow/Flow Music、Chrome、硬件与消费捆绑）经反方检索均未发现可用的通用编码 LLM 反代路径。

## 按访问入口分类

- **网页端**：Gemini 网页版（`gemini.google.com`）、Google AI Studio、Gemini Notebook（同步有移动端）、Google Workspace 侧边栏（Gmail、Docs、Sheets、Slides、Drive、Meet、Vids）、Google Colab（网页端、200 CCUs）、Firebase Studio（30 个云端工作区）、Google Flow、Google Flow Music（`flowmusic.app`）、Playground、Google Earth 地理空间分析（限美国）、Google One 控制台。
- **本地桌面端、IDE 与命令行**：Google Antigravity（`agy` CLI、桌面端 IDE 与云端 Remote Agents）、Gemini in Android Studio、Gemini macOS 客户端。
- **浏览器原生集成**：Gemini in Chrome（含 Auto browse，要求 Chrome 144+，限美国与印度）。
- **移动端 App**：Google Photos（Photo to video 与 Remix 限 Android、iPhone、iPad）、Dreambeans（限美国 Android/iOS）、Google Search App、YouTube / YouTube Kids App。
- **API 与云结算额度**：每月 $10 Google Cloud credits（可绑定 GCP 结算或直接在 AI Studio 领取）。
- **硬件与电视终端**：Google Home Premium（Standard，30 天事件历史）、Google Health Premium（需配对 Pixel Watch 或 Fitbit）、Google TV Create Hub（限美国 TCL Google TV）。

## 按 Coding Agent 集成方式分四梯队

### 第一梯队：官方提供 API / MCP / CLI，可直接原生接入

- **Google Antigravity（`agy`）**：官方编码代理通道，已作为 Pro 编程主力入口；异步编码工具 Jules 已于 2026-10-29 宣布关停、2026-11-11 转只读、2026-12-31 彻底关闭，官方将异步编码方向指向 Antigravity Remote Agents。
- **Google Colab（200 CCUs）**：2026-11-16 官方发布 Colab API（支持 Google REST 与 OpenAPI 3.0、OAuth 2.0 鉴权）与托管 MCP 端点，暴露 `execute_code`、`create_session` 等工具，使外部 agent 无需浏览器即可拉起运行时并执行 Python 代码；2026-12-07 起 `agy` 也可直接在 Colab 终端中读写并运行 notebook cell。2026-12-21 本机已跑通 `google-colab-cli v0.8.1` 加 4-scope ADC（`SUBSCRIPTION_TIER_PRO`、10/11 运行时规格可用、T4 冒烟约 11 秒自动回收，余额保持 `200.00 compute units`），OMP 侧通过 CLI 与 `colab-operator` skill 接入（见专文）。
- **Google Cloud Credits（每月 $10）**：可走官方 `gcloud`、Gemini API 与 Vertex AI（现名 Gemini Enterprise Agent Platform）。Developer Program Benefits FAQ（2026-11-09）明确该额度在 Grant 后有效期一年、不跨年滚存，且在 Gemini Enterprise Agent Platform 侧仅限 Google GenAI 模型（Gemini 2.0+、Imagen、Veo）。AI Studio 领取流程与 Prepay $5 门槛见 [Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界](google-ai-studio-prepay-billing-and-spend-cap.md)。
- **Firebase（配 30 个 Firebase Studio 工作区）**：官方提供 Firebase MCP Server（`npx -y firebase-tools@latest mcp`）及 `firebase/agent-skills`，支持 Antigravity、Claude Code、Codex、Cursor 等 MCP 客户端管理项目、Auth、Firestore、Firebase SQL Connect、安全规则与 Crashlytics。30 个 Firebase Studio 工作区本身仍在浏览器中运行。
- **Google Workspace 与 5 TB 存储**：2026-11-24 官方正式发布 Workspace MCP Servers 与官方命令行 `gwscli`（文档明确建议社区 `gws` 用户迁往 `gwscli`），支持 Personal mode OAuth、动态命令发现、JSON 输出、打包 agent skills 与敏感操作人工确认。该通道面向邮件、文档、表格、Drive 数据读写，不暴露侧边栏 Gemini 聊天接口。
- **Gemini Notebook（原 NotebookLM）基础写入**：官方提供远程 MCP 端点 `https://notebook.googleapis.com/mcp`（Streamable HTTP / JSON-RPC 2.0，依赖 `gcloud` 与 GCP `PROJECT_ID`），目前提供 `create_notebook`、`create_source` 等建库与导入工具。

### 第二梯队：无官方全功能消费级 API，存在社区反代或 Chrome CDP MCP

- **Gemini 网页版与 AI Studio**：已有成熟的社区逆向代理方案，细节见 [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) 与 [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md)。
- **Gemini Notebook 全功能封装**：社区项目 `roomi-fields/gemini-notebook-mcp`（npm 包 `@roomi-fields/notebooklm-mcp`，含 62-endpoint 本地 REST API）与 `ishandutta2007/notebooklm-api`（支持 Web `batchexecute` 与 Android gRPC/Protobuf 双传输）补齐了官方 MCP 缺失的带引用问答与 Studio 内容生成，适合作为 coding agent 的外部文档知识库。
- **Google Flow**：无官方消费级额度 API；开源项目 `Dilantha-Wijesinghe/google-flow-mcp` 通过本地已登录 Chrome 远程调试端口驱动网页出图并下载 1K/2K/4K 图片（目前仅图片模式，未接视频模式）；第三方托管服务 `useapi.net` 提供 12 个工具的托管 MCP。
- **Google Flow Music（10,000 monthly credits）**：无官方消费级 API；开源项目 `ByteLandTechnology/flow-music-mcp`（`npx -y @flow-music-mcp/cli serve`）通过 Chrome CDP 驱动 Lyria 生成、分轨与下载；`useapi.net` 另提供 18 个工具的托管 MCP。

### 第三梯队：独立宿主或并行代理（不适合反接为工具）

- **Gemini in Android Studio**：封闭在 IDE 内部，官方远程模型文档（2026-11-17）表明 Android Studio 是外部远程模型（OpenAI、Claude 等端点）的消费端，不对外暴露可复用的独立代理接口。
- **Gemini in Chrome（Auto browse）**：本身是 Chrome 144+ 内的浏览器自动化代理，与外部 coding agent 的浏览器控制层平级，不开放给外部 agent 调度。
- **Tasks in Gemini、Gemini macOS / 移动端客户端**：属于 Google 自家任务与对话前端，无外部编排 API。

### 第四梯队：纯消费端或硬件生态权益（无接入路径）

YouTube Premium Lite、Google Photos 生成式 AI（仅限移动端手动触发）、Google Home Premium、Google Health Premium，以及 Playground、Dreambeans、Google Search「Have AI check pricing」、Google Earth 地理空间对话、Google TV Create Hub 均无面向 coding agent 的 API 或 MCP 入口。

## 通用 Coding LLM Provider 边界与 `google.colab.ai` 核查

将问题收窄到「能否接成 coding agent 的**通用 LLM API Provider**」后，Pro 订阅下仅有四条主力通道（Antigravity、Gemini 网页版、AI Studio、每月 $10 Cloud credits）加一条受限通道（Colab `google.colab.ai`）：

- **`google.colab.ai` 的实际能力**：Colab 内置 Python 库无需 API Key 即可调用 Gemini 与 Gemma 模型。2026-12-07 官方 Release Notes 确认默认模型已切至 `google/gemini-3.8-flash`，`google/gemini-3.5-flash-lite` 面向全员开放；付费订阅享有更高月度配额与更宽模型列表。公开方法为 `ai.list_models()` 与 `ai.generate_text(prompt, model_name, stream)`，社区已出现将其包装成 OpenAI 兼容接口的 Notebook（`Google Colab AI OpenAI互換API ノートブック`）。
- **将其用作 coding LLM Provider 的四项限制**：
  1. **无原生工具调用**：公开接口只接受文本 prompt 与 `stream` 参数，接进 OMP 需自建 HTTP 封装并靠提示词模拟工具调用（推断）。
  2. **AI Pro 无后台常驻**：Fastero 2026-12-02 整理指出，消费版 Colab 仅 Colab Pro+（最长 24 小时）与 Google AI Ultra 提供后台运行，免费会话最长 12 小时且空闲即断，定时 Notebook 也已于 2026-03-27 在消费版关闭。
  3. **消费版训练与人工审核条款**：消费级 Colab AI 会收集提示词、代码与输出用于改进产品和训练模型，人工审核员可能查阅，留存最长 18 个月（Colab Enterprise 不用于训练）。不适合处理私有仓库代码。
  4. **无头调用未验证**：纯通过 2026-11 发布的无头 Colab API/MCP 启动运行时后，能否在无浏览器登录态下调用 `google.colab.ai`，以及 AI Pro 的具体月度调用上限，均未见公开文档证实，也未做实际测试（`[unknown]`）。

## 反方核查记录与验证边界

2026-12-14 针对「除四池外其余二、三类产品能否反代成通用 `/v1/chat/completions` 编码 LLM Provider」执行了 4 组反方查询（工具：Google 网页搜索 + 目标页面全文直读，单源限制，未派发 sub-agent）：

- **Colab 内置 LLM 转发**：命中官方 2026-12-07 Release Notes 与社区 OpenAI 兼容封装 Notebook，推翻「Colab 不提供 Gemini API」的初判，并补齐上述 4 项限制。
- **NotebookLM 当通用 LLM Provider**：命中 `ArthurYangX/nano-NotebookLM`、`chatboxai/local-notebook`、`rmusser01/tldw_server` 三个开源自托管替代品，均为消费 OpenAI 兼容 API，未发现将 Google 官方 Gemini Notebook 反代为通用编码推理后端的项目。
- **Android Studio 抽额度反代**：未发现将 Android Studio 内置 Gemini 额度抽为外部 OpenAI 兼容 provider 的项目。
- **Workspace 侧边栏 / Chrome / Firebase Studio 反代**：命中均为常规 Gemini Web 反代（`kernux7ishere/Gemini-2API`、`javedhamzabwn/gemini-web2api`），未发现针对 Workspace 侧边栏、Chrome Auto browse 或 Firebase Studio 的独立通用 LLM 反代。

未发现反对证据只代表本次检索范围未命中，不构成绝对不存在的证明；无头 Colab API/MCP 下 `google.colab.ai` 的实际可用性待实机验证。

## See Also

- [Google AI 套餐权益目录：Pro 相对免费与 Plus 解锁什么](google-ai-pro-plan-benefits.md) — Free/Plus/Pro/Ultra 三档完整权益与家庭共享细则
- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — 四个主力额度池、三 CLI 谱系与 2026-06-18 迁移
- [Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界](google-ai-studio-prepay-billing-and-spend-cap.md) — 每月 $10 credits 领取、$5 Prepay 余额规则与上限口径分歧
- [Google AI Pro 下 Claude Opus 5.5 与 Gemini 4 Neon 的渠道及 OMP 接入](google-ai-pro-opus55-neon-omp-channels.md) — Opus 5.5 与 Neon 在 OMP 中的具体路由与政策边界
- [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) — Gemini Web 与 AI Studio 网页池社区代理对照
- [Google Colab 无头 CLI 与 MCP 接入 OMP：4-scope ADC、运行时规格与计费防漏](google-colab-cli-mcp-and-omp-integration.md) — `google-colab-cli v0.8.1`、4-scope ADC、10/11 运行时规格与计费回收边界
