# Generative / Agentic UI 流派全景与宿主选型边界

> Sources: OpenAI Engineering Blog (Andrew Chen & Ethan Kay), 2026-12-18; 歪脖抠腚 (QodingQoding), 2026-12-24; Pott et al. (arXiv:2612.10732v1), 2026-12-07; Google A2UI v1.0 Spec, 2026-12-15; AG-UI 1.0 Docs, 2026-09; MCP Apps Spec SEP-1865, 2026-01-26; Vercel Labs json-render v0.24.0, 2026-12-09; Thesys OpenUI Repo & Releases, 2026-12-23; Hashbrown / assistant-ui / Tambo / Comark / llm-ui / Adaptive Cards / OpenAI Plugins / Claude Docs / Tern TSP & Community Terminal Renderers, 2026-12
> Raw: [Generative / Agentic UI 六大流派、传输层分层与终端渲染器一手调研摘录（2026-12）](../../raw/agent-interaction/2026-12-25-generative-ui-schools-and-terminal-renderers.md)
> Updated: 2026-12-25

## Overview

围绕「大模型输出界面标记、客户端渲染成富交互 UI」，2026 年生态已经分化出 6 个负责界面描述与绘制的流派，同时需要把负责消息与状态传输的协议（如 AG-UI）单独区分开。不同流派在安全性、表达自由度、原生手感与终端可用性之间做不同取舍：纯 JSON 组件目录最容易跨端且可控，紧凑流式 DSL 压低 token 成本，沙箱网页微应用承接第三方 SaaS 生态，受控代码流式编译追求消费级原生上限，而终端程序员依赖字符网格、终端图形或语义协议与浏览器伴生工作面的组合。

## 分层前提：界面标记与事件传输层

行业讨论常把 AG-UI、A2UI、MCP Apps 当成同类竞品，它们实际承担不同职责：

- **事件传输层（AG-UI）**：AG-UI（1.0 于 `2026-09` 发布）规范后端 agent 与客户端之间的双向事件流、工具调用、共享状态与 interrupt/resume，本身不规定界面外观也不自带渲染器。官方 terminal 示例仅消费文本事件，不等于终端自动支持渲染 A2UI 或 MCP Apps。
- **界面描述与托管层**：下面的 6 个流派才决定模型输出什么界面标记、以及客户端在何种边界下绘制。AG-UI 可以搬运 A2UI、MCP Apps 或自定义组件载荷，但跨协议组合仍受宿主版本与组件目录约束。
- **WebMCP 归属**：WebMCP 用于网站向浏览器代理暴露工具，不属于模型输出界面的渲染协议。

学界综述 Pott 等人（`arXiv:2612.10732v1`，`2026-12-07`）基于 `94` 篇文献归纳了 `4` 个维度（User、Task、Interaction、Technology）、`30` 个类别、`151` 个编码，将生成方式（选预制卡片 / 声明式组件组合 / 生成可执行代码 / 混合）与协议传输层视为正交维度。

## 六大流派与 2026-12 代表项目现状

### 1. 扩展 Markdown 与块指令

主体仍为 Markdown 正文，通过特殊围栏或指令标签把局部内容映射成卡片、图表或步骤块。代表包括 `remark-directive`（仅解析 `:name`/`::name`/`:::name` 语法）、Comark（`::flight-card{...}` 流式闭合，支持 Vue/React/Svelte/Angular，未注册 tag 默认变普通元素）、`mdocUI`（CLI 仅作脚手架与预览，非 TUI 渲染器）、`llm-ui`（React 流式文本切块库 `useLLMOutput`，非跨端 DSL）、CopilotKit Markdown mode（Markdown 内嵌 `a2ui` 代码围栏，React Native 暂无此模式），以及终端里的 OMP 自有容器块与 `answer-me-with-html` / OINK。

适合以阅读长解释为主、偶尔插少量对比卡或图表的场景，对 Web 与 CLI/TUI 均能平滑降级；短板是各家指令词表互不通用，复杂多步交互难以长期维护。

### 2. 声明式 JSON 组件目录

客户端预注册受控组件白名单，模型只吐纯 JSON 数据描述组件树与数据绑定，不传可执行代码：

- **Google A2UI v1.0**（规范更新于 `2026-12-15`）：消息流把 surface、component 与 data model 分离（`createSurface`、`updateComponents`、`updateDataModel`、`deleteSurface`），官方支持 React/Lit/Angular、Flutter、SwiftUI、Jetpack Compose，并定义 v1.0 MCP Extension。社区已出现多套终端渲染器（`a2ui-ink`、`charmbracelet/a2tea`、`muncus/a2term`、`GeorgePearse/a2ui-tea`、`Liangdi/a2ui-tui` crate `0.3.1` 与 Pi 扩展），但图像/视频多降级为占位，且各社区实现与 v1.0 规范的一致性尚未经独立认证。
- **Vercel Labs `json-render`**（`v0.24.0` 于 `2026-12-09` 发布）：Zod 组件与动作目录配 `{root,elements}` 规格与 JSONL patch 流式更新；覆盖 React、Vue、Svelte、Solid、React Native、PDF/邮件/音视频，并提供两个官方终端包 `@json-render/ink` 与 `@json-render/tui`（即时模式 `16` 个预置组件、`runTui`、Node `24+`，其 `tui/agent` 暴露 `snapshot`/`act` MCP 工具用于让 agent 操作 TUI，并非 MCP Apps iframe）。
- **Hashbrown** 与 **assistant-ui**：Hashbrown 主打 React 与 Angular，通过 Skillet schema 暴露业务组件；assistant-ui 同时提供固定 Tool UI、平面 spec mode 与 `present` JSON 树，支持 React/Vue 与 React Native（移动端图表与地图呈现与 Web 不同），其 Ink 文档仅覆盖聊天与工具 UI，未证实 Web 生成式目录可在 Ink 原样运行。
- **Microsoft Adaptive Cards**：早于大模型时代的跨宿主 JSON 卡片标准，用于 Teams/Outlook 审批与通知。
- **Tambo（已停服归档）**：创始人公告确认 Cloud/API 于 `2026-10-31` 停服、云数据于 `2026-11-30` 删除，GitHub 仓库已于 `2026-12-22` 归档只读，不再作为活跃托管方案考虑。

本流派安全面最小、最容易保持设计系统一致，但交互动作受限于宿主预先绑定的处理逻辑，模型难临时拼出带自定义计算逻辑的小工具。

### 3. 紧凑流式 UI DSL

保留组件白名单约束，改用按行书写的短语法替代冗长 JSON：

- **Thesys OpenUI（OpenUI Lang）**（`@openuidev/lang-core` 与 `@openuidev/react-lang` `1.4.2` 于 `2026-12-23` 发布）：官方自测七场景较 Vercel `json-render` 省 `52.8%`、较 C1 JSON 省 `51.7%`，单场景最高省 `67.1%`（厂商自测，未独立复测）。旧项目 Crayon 已于 `2026-03-03` 迁移提交中由 OpenUI 取代。`2026-12-05` 与 `2026-12-07` 官方合入 SwiftUI（PR `#1798`）和 Jetpack Compose（PR `#1799`）渲染器（应用自行提供原生组件）；社区于 `2026-12-10` 与 `2026-12-11` 发布了 `openui-terminal 0.1.0`（OpenTUI，自称覆盖 `82` 个标准组件，独立聊天宿主）与 `openui-textual 0.1.0a1`（Textual），另有 OpenCode 只读围栏插件 `opencode-openui-tui`。需注意 A2UI 官方生态目录明确警告 OpenUI 实验性 A2UI 包内嵌 OpenUI Lang 语句，与标准 A2UI agent 不能直接互通。
- **A2UI Express**：Google 提出的生成端紧凑格式，由 SDK 转成标准 A2UI 消息发出，本身不是渲染器，宿主取决于下游 A2UI 客户端。

### 4. 沙箱网页微应用

直接交付完整交互式 HTML/CSS/JS 微应用，由宿主关进隔离 iframe 或独立预览框并经双向通道通信：

- **MCP Apps（SEP-1865）与 MCP-UI**：`2026-01-26` 稳定规范规定工具经 `_meta.ui.resourceUri` 关联 `text/html;profile=mcp-app` 的 `ui://` 资源，由宿主通过沙箱 iframe、CSP 与 JSON-RPC `postMessage` 托管。适合第三方 SaaS 将筛选仪表盘、配置向导与合同审阅直接带进 AI 客户端。支持普通 MCP tools 不等于宿主实现 MCP Apps。
- **OpenAI Plugins（原 Apps SDK）**：官方 UI 指南建议新应用优先使用标准 MCP Apps 的 `_meta.ui.resourceUri` 与 `ui/*` 桥，`window.openai` 仅保留作兼容与 ChatGPT 专属扩展，与 ChatGPT 内置 Intelligent UI 是两套系统。
- **Claude Artifacts 与 custom visuals**：Artifacts 为可保存与分享的持久交互产物，custom visuals 为聊天内临时 HTML 可视化（当前 Web/Desktop beta、移动端不显示）；两者属产品能力，非开放协议。

### 5. 受控代码流式编译 + 原生视图

代表为 **OpenAI ChatGPT Intelligent UI**（`2026-10` 随 GPT-6 推送，`2026-12-18` 在工程博客披露）。OpenAI 总结其旧方案的局限：纯 Markdown 表达受限，预置卡片在超出模板时失效（单城天气卡无法并排对比西雅图与波特兰周日预报，只能上下堆叠两次），内联 HTML 耗 Token 慢且移动端多 WebView 偶发崩溃。

Intelligent UI 的四层链路如下：模型流式输出 MDX-like 格式（Markdown + 自研低层 JSX 原语如 `box`/`text`/`checkbox`/`button` + 前置局部 JS，并留内联 HTML 给 3D/Web Audio 逃生舱）→ 服务端实时流式编译为 Partial JS，补齐未闭合标签并提前触发并行搜图回填 → 客户端隔离沙箱（无主页面 DOM/Cookie/凭证权限，无原始 `fetch` 外网权限，仅经窄 Host Bridge 传递校验后 UI 差异与白名单动作）运行逻辑并由自定义 Reconciler 在流式更新期间保活组件身份与用户已修改的本地状态 → Web/iOS/Android 平台原生视图渲染。

该方案为闭源消费级架构，前提是平台独自掌握模型后训练、服务端基建、三端原生 App 与内部自动化攻防/优化代理。OpenAI 单方自述：经 Daybreak 红队蜜罐对抗测试加固边界；早期压测服务端 CPU 增加超 `200%`，经多路 Codex 代理并行 profiling 与数十项优化后压降至低个位数百分比。编译器语言、沙箱 JS 引擎、Reconciler 是否基于 React Fiber 以及性能测试基线与第三方安全审计均未公开。

### 6. 终端原生表面、图形协议与浏览器伴生（CLI / TUI）

面向终端程序员演化出三条可叠加路径：

- **纯字符网格 TUI**：ANSI/Unicode 绘制表格、diff、选择与表单（如 `@json-render/ink`、`@json-render/tui`、Claude Code `mods`、各 coding agent 问答表单）。SSH 兼容性最好，受字符网格排版与媒体能力限制。
- **终端图形协议与语义表面**：Kitty graphics、SIXEL、iTerm2 IIP 三者互不等同，只传像素不带控件语义，且必须穿透 SSH、复用器（tmux/Herdr）与外层终端每一环（像素化界面还会丢失文本选择与读屏能力）；**Tern Surface Protocol（TSP）** 则传输语义组件树交由 Tern 原生布局绘制与回传事件（无脚本、无 raw HTML，不支持时程序回退 ANSI，`screen` 与 `zellij` 会吞掉 APC）；Warp 命令块与 WaveTerm `wsh` 属特定桌面终端产品块，非通用跨终端协议。
- **TUI + 浏览器伴生工作面（Hybrid）与无头浏览器桥接**：复杂画布、diff 批注与 MCP Apps 可交由旁路浏览器（`mcp-screen`、`agent-sidecar`、Plannotator、`mcp_excalidraw`），注意 `mcp-screen` 安全文档提醒拥有本机任意 shell 权限的 agent 可读本地 token 绕过 localhost 审批。`AgentPolyfill / mcp-apps-cli` 则用无头 Chromium 运行 MCP App HTML 后以图像或字符格回传终端，代价是高内存开销（自述约 `260 MB` Chrome 加每视图 `120–350 MB`）及宿主特定限制（如 Claude Code 适配器不支持 OAuth、非全屏只读）。

## 宿主形态与目标人群对照

| 流派 | 代表项目 | 主要宿主 | 核心场景 | 目标人群（推断） | 终端 TUI 友好度 |
| --- | --- | --- | --- | --- | --- |
| 扩展 Markdown / 块指令 | Comark、mdocUI、OMP 富块、OINK | Web、TUI、文档站 | 长文解释中穿插卡片、步骤与图表 | 读者、客服用户、终端程序员 | 高（平滑降级） |
| 声明式 JSON 组件目录 | Google A2UI、Vercel `json-render`、Hashbrown、Adaptive Cards | Web、移动原生、部分 TUI | 企业表单、审批、仪表盘、多端统一 UI | SaaS 业务用户、多端产品团队 | 中（已有官方/社区 TUI，媒体降级） |
| 紧凑流式 UI DSL | OpenUI Lang、A2UI Express | Web、SwiftUI/Compose、社区 TUI | 对首屏速度敏感的报表、比价与表单 | AI 应用前端与移动团队 | 低到中（社区多为独立壳或只读） |
| 沙箱网页微应用 | MCP Apps、OpenAI Plugins、Claude Artifacts | Web、桌面图形端 | 第三方 SaaS 工具内嵌、可分享交互网页 | SaaS 用户、创作者、知识工作者 | 很低（需外部浏览器或无头 Chromium） |
| 受控代码编译原生 | OpenAI ChatGPT Intelligent UI | ChatGPT Web 与手机 App | 日常聊天的临时计算器、滑块模拟与对比 | 普通聊天消费者（闭源平台自用） | 不适用（闭源无 TUI） |
| 终端表面与伴生工作面 | Kitty/SIXEL、Tern TSP、Plannotator、`mcp-screen` | 桌面终端、SSH、TUI+浏览器 | 终端审批、看图、diff 批注、共享画布 | 终端程序员、SRE、技术评审者 | 最高（专为终端设计） |

## 证据边界与资料核验提示

- **公众号摘要错位**：2026-12-24 公众号「歪脖抠腚」的转发摘要（`msg_desc`）声称对比 OpenAI ChatGPT、Google Antigravity、Claude Code、DeepSeek Harness、OpenCode 与 Pi Roam 六大系统，但正文及 5 张配图均未涉及后五家；引用时应以正文、配图与 OpenAI 原始博客为准。
- **真实反方障碍**：MCP Inspector `#2403` 曾因 CLI 误报支持 `io.modelcontextprotocol/ui` 导致错误返回 UI（`2026-09-24` 已由 `#2471` 修复）；MCP Apps `#689` 反映单向 hooks 通道致 `callServerTool` 不可用（仍 open）；OMP `#15513` 曾因 tmux 能力上报导致 SIXEL 误判（已由 `#15517` 修复）；Herdr `#3030` 对 0.8.0 SIXEL 标 `not planned`。
- **未实测边界**：除本仓既有实测外，本次对外部渲染器、协议互通、OpenUI token 省幅与 `AgentPolyfill` 内存均依据一手文档与源码记录，未在本机安装运行实测。

## See Also

- [OpenUI：流式生成式界面框架与 Coding Agent 适配边界](openui-generative-ui.md) — OpenUI Lang 的详细机制、token 自测与 2026-12 移动/终端生态更新
- [终端 Coding Agent 富 UI 能力对比：OMP 与 OpenCode TUI](terminal-coding-agent-rich-ui-omp-vs-opencode.md) — 两个终端 agent 的一手源码审计与外部协议接入判断
- [AG-UI 协议与生态](../ag-ui/ag-ui-protocol-and-ecosystem.md) — AG-UI 1.0 事件传输层规范与基线对比
- [视觉人机交互全景](visual-canvas-interaction-landscape.md) — 共享可编辑画布的分级分类与工具选型
- [Markdown 到 HTML 的两条渲染路线：OINK 与 answer-me-with-html](../agent-tooling/markdown-to-html-renderers-oink-vs-amwth.md) — Markdown 写内容、渲染器出页面的文档站与单页路线
- [Tern Surface Protocol 官方规范要点](../tern/tsp-official-spec.md) — 终端原生语义组件树协议与生命周期规范
