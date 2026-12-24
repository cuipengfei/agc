# Generative / Agentic UI 六大流派、传输层分层与终端渲染器一手调研摘录（2026-12）

> Source: 公众号「歪脖抠腚」《Google 和 Vercel 都在用 JSON 约束 AI 画界面，为什么 OpenAI 敢让大模型直接写 JS？》（2026-12-24，https://mp.weixin.qq.com/s?__biz=MzY0MDAzNzk3MA==&mid=2247487193&idx=1&sn=1b868d39b7d52c47f0ba5c79221269c8）；OpenAI Engineering Blog《How we built Intelligent UI in ChatGPT》（2026-12-18，https://openai.com/index/how-we-built-intelligent-ui/）；arXiv:2612.10732v1（2026-12-07）；Google A2UI v1.0 规范（2026-12-15）；AG-UI 1.0 文档；MCP Apps SEP-1865（2026-01-26）；Vercel Labs json-render v0.24.0（2026-12-09）；Thesys OpenUI 仓库（PR #1798/#1799）；Hashbrown、assistant-ui、Tambo、Comark、llm-ui、Adaptive Cards、OpenAI Plugins、Claude Artifacts/custom visuals、Tern Surface Protocol 与社区终端渲染器一手文档
> Collected: 2026-12-25
> Published: 2026-01-26 to 2026-12-24

## 采集方法与来源边界

- 验证级别：`[DOC]` = 直读官方文档、规范、源码、Release 或 GitHub Issue/PR；`[WECHAT]` = 直读本机抓取的公众号正文与 5 张配图；`[UNVERIFIED]` = 项目自述性能、组件覆盖或兼容性，本次未安装运行实测。
- 代理执行边界：本份 raw 汇总主线程直抓的公众号正文与配图、完整交付 3 步最终报告的 `cli-tui-rich-ui-landscape` 子代理一手摘录，以及完成第 1–3 步中途步骤报告后在最终汇总前被中止的 `genui-schools-web-desktop` 子代理一手摘录（第 1–3 步已覆盖定义分层、全部代表项目一手核验、宿主与场景矩阵及 7 组反方查询）。
- 工具边界：本机 `web_search` 的 `tavily` 返回 432 额度超限，部分 `parallel`/`firecrawl` 查询遇 429 或解析错误，均不计为零命中；实际核验通过 `exa`、`agy_web_search`、Context7、公开 GitHub 仓库页面、npm/PyPI 注册表与直接读取官方页面完成。

## 1. 微信公众号文章核验与 OpenAI ChatGPT Intelligent UI（2026-12-18 / 2026-12-24）

- 公众号文章：`歪脖抠腚`（署名 `QodingQoding`），发布时间 `2026-12-24 21:52`，正文约 `7667` 字、含 `5` 张高分辨率配图（图 1 封面，图 2 四代响应格式五维评级矩阵，图 3 四层端到端链路，图 4 安全隔离边界与 Daybreak 红队路径，图 5 2026 年主流 Generative UI 五方案横向对比）。`[WECHAT]`
- 元数据错位记录：微信页面 `msg_desc` 摘要写称「横向拆解 OpenAI ChatGPT、Google Antigravity、Claude Code、DeepSeek Harness、OpenCode 与 Pi Roam 六大系统的 Intelligent UI 架构」，但正文及全部 5 张配图均未提及后五家产品；实际正文以 OpenAI 2026-12-18 博客为主线，末尾横向对比 Google A2UI、Vercel `json-render`、Anthropic MCP Apps 与 CopilotKit AG-UI。`[WECHAT]`
- OpenAI 原文出处：Andrew Chen、Ethan Kay，《How we built Intelligent UI in ChatGPT》，OpenAI Engineering Blog，发布于 `2026-12-18`（https://openai.com/index/how-we-built-intelligent-ui/）。Intelligent UI 于 `2026-10` 随 GPT-6 向 ChatGPT 用户推送。`[DOC][WECHAT]`
- ChatGPT 四代响应格式定性对比（OpenAI 原文 Figure 1 的 Limited / Partial / Strong 映射）：
  - 纯 Markdown：模型表达力「有限」（仅纯文本与静态表格），请求覆盖范围、响应速度与 Token 效率、平台原生渲染、流式渐进体验四项「强」。
  - 预置回答卡片（Prebuilt answer cards）：表达力「部分」、覆盖范围「有限」（超出固定模板即失效，如单城天气卡片无法把西雅图和波特兰周日预报并排对比，只能上下堆叠两次）、流式体验「部分」（需等结构化参数完整返回），速度与原生渲染「强」。
  - 内联 HTML / JS：表达力「强」、覆盖范围「强」、速度「部分」（样式与布局消耗大量 Token，此前仅限用户可离开的异步场景）、平台原生渲染「有限」（移动端依赖 WebView，同会话多 WebView 偶发崩溃且视觉割裂）、流式体验「部分」（脚本常在文末）。
  - Intelligent UI：五项全「强」，同时保留内联 HTML 作为复杂 3D 渲染库小游戏与 Web Audio API 和弦探索器的逃生舱（宿主注入共享样式表）。`[DOC][WECHAT]`
- 响应格式与四层架构：
  1. 模型输出 MDX-like 格式（Markdown + 自研低层 JSX 原语如 `box`/`text`/`checkbox`/`button`/滑块 + 特殊分隔符包裹的前置局部 JS），借力预训练先验把后训练留给审美与时机判断，用零属性强默认样式省去样式 Token。
  2. 服务端实时流式编译器：边收 Token 边编译为局部可执行 JS（Partial JS program），起始标签闭合即补隐式结束标签，并在模型继续写作时提前触发服务端异步工作（例如识别埃菲尔铁塔图片查询标签即并行搜图并原地回填）。
  3. 客户端隔离沙箱（Isolated Runtime）与自定义 Reconciler：模型代码与本地 state 锁在独立运行时内，无主页面 DOM / Cookie / 会话凭证访问权限，无原始 `fetch` 等直接外网权限；与原生宿主之间仅留窄通道 Host Bridge，只放行校验后的 UI 差异和极少数白名单 API 动作，作用范围限于当前回答区；自定义 Reconciler 跨流式增量更新严格保留组件身份（Component Identity）和本地状态，避免用户中途拖动滑块后被后续流覆盖弹回。
  4. 平台原生渲染器：直接将差异更新映射为 Web、iOS、Android 原生视图，复用系统手势、动效、导航、浮层、原生地图与图片查看器，规避移动端多 WebView 崩溃。`[DOC][WECHAT]`
- 安全与算力账单（厂商单方自述，未见第三方独立审计）：
  - 安全：动用 OpenAI 旗下 Daybreak 红队能力模型，向沙箱放入合成敏感数据，持续自动寻找逃逸或旁路路径外传至受控蜜罐（Honeypot）端点，每打通一条即加固边界，直至当时最强前沿模型无法外泄；OpenAI 称其成为内部测试最充分的代码库之一。`[DOC][UNVERIFIED]`
  - 性能：早期压测开启 Intelligent UI 后，所有测试负载下服务端 CPU 使用率增加超过 `200%`（翻倍有余）；团队部署多个 Codex 编码代理并行做 profiling，几天内合并数十项细节优化，正式上线时将服务端额外 CPU 成本压降至低个位数百分比（low single-digit percentage）；原文未公开基线 QPS、平均响应长度及单项优化贡献。`[DOC][UNVERIFIED]`
- OpenAI 原文未公开盲区：服务端编译器实现语言（Rust / Go / TypeScript）、客户端沙箱底层引擎（QuickJS / JavaScriptCore / Hermes / Worker / iframe）、自定义 Reconciler 是否基于 React Fiber 改造。`[DOC]`

## 2. 学术定义、分层模型与非互斥架构

- 学术设计空间：Pott 等人预印本《Generative User Interfaces: A Definition and Design Space》（arXiv:2612.10732v1，2026-12-07，https://arxiv.org/html/2612.10732v1），基于 `94` 篇文献归纳 `4` 个维度（User、Task、Interaction、Technology）、`30` 个类别、`151` 个编码；论文样本中 `94%` 为个人任务、`94%` 为多步任务、`83%` 生成后不自行变化（属文献样本统计，非行业部署比例）。`[DOC]`
- 生态三职责划分（`generativeui.guide/ecosystem`，更新于 `2026-10-25`，https://generativeui.guide/ecosystem）与 Field Guide 六层地图（Harsh Patel，`2026-11-07`，https://learn.interfacesforhuman.com/writing/state-of-generative-ui-2026-11 ；https://learn.interfacesforhuman.com/learn/protocols）：
  - 事件传输层：**AG-UI**（CopilotKit 发起，1.0 于 `2026-09` 发布，https://docs.ag-ui.com/concepts/events ）负责 Agent 与用户应用之间的双向事件流、工具调用、共享状态与 interrupt/resume，本身不规定界面外观也不含 UI 渲染器；官方 terminal 示例仅消费文本事件，不自动等于支持渲染 A2UI 或 MCP Apps。`[DOC]`
  - 声明式 UI 描述层：A2UI、`json-render`、OpenUI Lang、Adaptive Cards 等描述界面结构。
  - 沙箱应用托管层：MCP Apps / MCP-UI、OpenAI Plugins 等由宿主隔离托管第三方或生成页面。
  - WebMCP 属于网站向浏览器代理公开工具，不是模型输出界面的渲染协议。

## 3. 六大流派与 2026-12 代表项目一手现状

### 流派 1：扩展 Markdown 与块指令（Markdown + Directives / Stream Blocks）
- `remark-directive`（https://github.com/remarkjs/remark-directive ）：为 Markdown 提供 `:name` / `::name` / `:::name` 语法解析层，不内置组件或 LLM 协议。`[DOC]`
- `Comark`（https://github.com/comarkdown/comark/blob/main/docs/content/10.use-cases/6.generative-ui.md ）：支持 `::flight-card{...}` 映射到注册组件与流式闭合，支持 Vue/React/Svelte/Angular，也可嵌 `spec` 围栏交给 `json-render`；文档注明未注册 tag 默认变普通元素，原始 HTML 需另配安全插件。`[DOC][UNVERIFIED]`
- `mdocUI`（https://github.com/mdocui/mdocui ）：Markdoc/Markdown 标签组件，覆盖产品分析、预订、旅行与代码辅助演示；其 CLI 为脚手架与预览工具，不是终端 TUI 渲染器。`[DOC][UNVERIFIED]`
- `llm-ui`（https://llm-ui.com/docs/concepts ）：React 流式输出切块与节流库（`useLLMOutput`），支持 Markdown、代码与自定义 JSON 块，本身不是跨端 UI DSL。`[DOC][UNVERIFIED]`
- `CopilotKit Markdown mode`（https://docs.copilotkit.ai/generative-ui/components/markdown-mode ）：Markdown 内嵌 `a2ui` 代码围栏承接 A2UI v1.0 消息，支持 React/Angular/Vue，文档明确 React Native 暂无 markdown mode。`[DOC]`

### 流派 2：声明式 JSON 组件目录（Declarative JSON Component Catalog）
- **Google A2UI v1.0**（https://a2ui.org/ ；https://a2ui.org/specification/v1.0-a2ui/ ，规范更新于 `2026-12-15`；https://github.com/a2ui-project/a2ui ）：纯声明式 JSON 消息流（`createSurface`、`updateComponents`、`updateDataModel`、`deleteSurface`），数据与组件 ID 分离，不传可执行代码；官方列 React/Lit/Angular、Flutter、SwiftUI、Jetpack Compose。另有 A2UI v1.0 MCP Extension（https://a2ui.org/specification/v1.0-mcp-extension-specification/ ）与把 A2UI Web 渲染器打进 MCP App 的架构指南（https://a2ui.org/guides/a2ui-in-mcp-apps/ ）。`[DOC][UNVERIFIED]`
- **Vercel Labs `json-render`**（https://github.com/vercel-labs/json-render ；https://json-render.dev/docs/renderers ；v0.24.0 发布于 `2026-12-09`，https://github.com/vercel-labs/json-render/releases/tag/v0.24.0 ）：Zod 类型化组件与动作目录，`{root,elements}` 规格与 JSONL patch 流式更新；覆盖 React、Vue、Svelte、Solid、React Native、PDF、邮件、图片、视频及两个官方终端包 `@json-render/ink`（https://json-render.dev/docs/api/ink ）与 `@json-render/tui`（https://json-render.dev/docs/api/tui ，即时模式 `16` 个预置组件、`runTui`、Node `24+`，可编译为本机可执行文件，其 `tui/agent` 暴露 `snapshot`/`act` MCP 工具让 agent 操作 TUI，并非 MCP Apps iframe）。`[DOC][UNVERIFIED]`
- **Hashbrown**（https://hashbrown.dev/docs/react/concept/components ；https://github.com/liveloveapp/hashbrown ）：主打 React 与 Angular，通过 Skillet schema 暴露自有业务组件，配流式 JSON parser 与浏览器原生工具。`[DOC][UNVERIFIED]`
- **assistant-ui**（https://www.assistant-ui.com/docs/tools/generative-ui-formats ；https://www.assistant-ui.com/docs/react-native/generative-ui ；https://www.assistant-ui.com/docs/ink/migration ）：同时支持固定 Tool UI、平面 spec mode 与 `present` JSON 树，支持 React/Vue 及 React Native（移动端图表/地图/日期选择与 Web 呈现不同）；其 Ink 文档仅覆盖终端聊天与自定义工具渲染，未证实 Web 生成式目录可在 Ink 原样运行。`[DOC][UNVERIFIED]`
- **Tambo**（已停止与归档）：创始人关闭公告称 Cloud/API 于 `2026-10-31` 停服、云用户数据于 `2026-11-30` 删除（https://tambo.co/blog/posts/tambo-is-shutting-down ）；GitHub 仓库（https://github.com/tambo-ai/tambo ）已于 `2026-12-22` 归档只读，仅剩自托管源码。`[DOC]`
- **Microsoft Adaptive Cards**（https://learn.microsoft.com/en-us/adaptive-cards/ ）：早于大模型时代的平台无关 JSON 卡片标准，面向 Teams/Outlook 等企业审批、通知与简短表单，实际控件能力取决于各宿主及版本。`[DOC]`

### 流派 3：紧凑流式 UI DSL
- **Thesys OpenUI（OpenUI Lang）**（https://github.com/thesysdev/openui ；`@openuidev/lang-core` 与 `@openuidev/react-lang` 1.4.2 发布于 `2026-12-23`，https://github.com/thesysdev/openui/releases ）：按行书写紧凑语法（如 `root = Stack([header])`），官方宣称七场景比 Vercel `json-render` 省 `52.8%`、比 C1 JSON 省 `51.7%`，单场景最高降幅 `67.1%`（厂商自测，未独立复测）。
  - 2026-12 重大变化 1（原生移动）：SwiftUI 渲染器于 `2026-12-05` 合入（PR `#1798`，https://github.com/thesysdev/openui/pull/1798 ，要求 iOS 17+/macOS 14+），Jetpack Compose 渲染器于 `2026-12-07` 合入（PR `#1799`，https://github.com/thesysdev/openui/pull/1799 ，minSdk 26），两者均需应用自行提供原生组件；官方仓库还列 Slack/Teams/Discord/Telegram/WhatsApp 渠道输出，但无官方 TUI 渲染器包。`[DOC][UNVERIFIED]`
  - 2026-12 重大变化 2（社区终端渲染器）：`openui-terminal 0.1.0`（npm 发布于 `2026-12-10`，https://github.com/phileas98/openui-terminal ，TypeScript/Bun + React/OpenTUI，自称覆盖 `82` 个标准组件，为独立聊天宿主，Claude 后端调 `claude -p`）；`openui-textual 0.1.0a1`（PyPI 发布于 `2026-12-11`，https://github.com/ivarunchaudhary/openui-textual ，Python/Textual，上游登记 issue `#1934` 属社区项目）；另有 `jaywon111/openui-tui`（Ink）、`iamprithvishetty/openui-tui`（Python 标准库 ANSI）、`vanta-jack/textual-openui`（子集）、`Markgatcha/go-lang`（Go），以及 OpenCode 只读围栏插件 `arjuns-sics/opencode-openui-tui`（作者明确不支持表单、按钮、状态绑定与动作）。`[DOC][UNVERIFIED]`
  - **Crayon 迁移**：旧 `thesysdev/crayon` 仓库已重定向至 `thesysdev/openui`，`2026-03-03` 提交（`3dd7669b8e6a86b627ded9a30447bc601b81af11`，https://github.com/thesysdev/openui/commit/3dd7669b8e6a86b627ded9a30447bc601b81af11 ）确认旧 Crayon 已被 OpenUI 替代。`[DOC]`
  - **A2UI 兼容警告**：OpenUI 的 `@openuidev/a2ui`（https://github.com/thesysdev/openui/tree/main/packages/a2ui ）在 A2UI envelope 内装入 OpenUI Lang 语句；A2UI 官方生态目录（https://a2ui.org/ecosystem/renderers/ ）明确警告其不能开箱即与标准 A2UI agent 互通。`[DOC]`
- **A2UI Express**（https://developers.googleblog.com/using-decision-models-with-a2ui/ ）：Google 提出的生成端紧凑格式，由 SDK 转成标准 A2UI 消息发出，用于搭配决策模型加快模板与界面生成；本身不是渲染器，宿主取决于下游 A2UI 客户端。`[DOC][UNVERIFIED]`

### 流派 4：沙箱网页微应用（Sandboxed Web Micro-Apps）
- **MCP Apps（SEP-1865）与 MCP-UI**：官方规范 `2026-01-26` 标 stable（https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx ；https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/ ）：MCP 工具经 `_meta.ui.resourceUri` 关联 `text/html;profile=mcp-app` 的 `ui://` 资源，宿主以沙箱 iframe、CSP 与 JSON-RPC `postMessage` 双向桥托管第三方微应用（仪表盘筛选、配置向导、合同审阅、监控）。MCP-UI（https://mcpui.dev/guide/introduction ）为其先驱，现 `@mcp-ui/*` SDK 声称实现该标准。支持普通 MCP tools 不等于宿主实现 MCP Apps。`[DOC]`
- **OpenAI Plugins（原 Apps SDK）**：原地址重定向至 https://developers.openai.com/plugins/ ；UI 指南（https://developers.openai.com/plugins/build/chatgpt-ui.md ）建议新应用优先使用标准 MCP Apps 的 `_meta.ui.resourceUri` 与 `ui/*` 桥，`window.openai` 仅保留作兼容或 ChatGPT 专属扩展（状态保存、模态框、文件、checkout），与 ChatGPT 内置的 Intelligent UI 是两套系统。`[DOC]`
- **Claude Artifacts 与 custom visuals**：Artifacts（https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them ）为可编辑、持久保存和分享的独立产物；custom visuals（https://support.claude.com/en/articles/13979539-custom-visuals-in-chat-and-cowork.md ）是聊天内由 HTML 生成的临时可视化，当前在 Web/Desktop beta、移动端不显示；两者属产品形态，非开放线协议。另有 `assistant-ui` 的 `generative-frame` widget 模式（https://www.assistant-ui.com/generative-frame/docs ）在浏览器 frame 中运行模型生成的临时 HTML/SVG。`[DOC]`

### 流派 5：受控代码流式编译 + 原生视图
- 见第 1 节 OpenAI ChatGPT Intelligent UI（`2026-12-18`）。闭源一体，覆盖 ChatGPT Web 与 iOS/Android 原生视图，无开源第三方 SDK。`[DOC]`

### 流派 6：终端原生表面、图形协议与浏览器伴生（CLI / TUI）
- **社区 A2UI 终端渲染器**（均未实测合规性）：
  - `a2ui-ink`（https://github.com/kokoro-ele/a2ui-ink ）：A2UI v0.9/v0.9.1 + Ink，`18` 个基础组件映射，图片/视频/音频为占位；A2UI 社区目录（PR `#2032`）列包名 `@evanyu/a2ui-ink` 而 README 写 `@kokoro-ele/a2ui-ink`。
  - `charmbracelet/a2tea`（https://github.com/charmbracelet/a2tea ）：Go/Bubble Tea，A2UI v0.9 早期只读镜像，面向作者的 Crush fork，媒体为占位。
  - `muncus/a2term`（https://github.com/muncus/a2term ）：独立 Go/Bubble Tea A2A+A2UI 客户端。
  - `GeorgePearse/a2ui-tea`（https://github.com/GeorgePearse/a2ui-tea ）：Bubble Tea v2，自述支持 A2UI v1.0 但注明 `callAgentFunction`、混合目录、无障碍忽略且媒体占位。
  - `Liangdi/a2ui-tui`（https://github.com/Liangdi/a2ui/blob/master/crates/tui/README_EN.md ；crate `0.3.1`，https://docs.rs/crate/a2ui-tui/0.3.1 ）：Rust/Ratatui，自述目标 v1.0，视频占位。
  - `tychenjiajun/pi-a2ui-tui`（https://github.com/tychenjiajun/pi-a2ui-tui ）与 `autonomous-toaster/a2ui-pi-extension`（https://github.com/autonomous-toaster/a2ui-pi-extension ）：Pi 扩展，仅覆盖部分控件，非交互模式降级为文本。`[DOC][UNVERIFIED]`
- **终端 MCP Apps 桥接与替代方案**：
  - `AgentPolyfill / mcp-apps-cli`（https://agentpolyfill.com/guide/apps ；Claude Code 适配器 https://github.com/idosal/AgentPolyfill/blob/main/polyfills/apps/claude-code/README.md ；Pi 适配器 https://github.com/idosal/AgentPolyfill/tree/main/polyfills/apps/pi ；OpenCode 2.5+ 实验适配器 https://github.com/idosal/AgentPolyfill/tree/main/polyfills/apps/opencode ）：用无头 Chromium 执行真实 MCP App HTML，以 Kitty/iTerm2 图像或字符格输出到终端并回传键鼠。项目自述限制：Claude Code 适配器自建连接导致 OAuth 不可用、原始 `structuredContent`/`_meta` 不能完整传给视图、非全屏只读，且自述约 `260 MB` Chrome 加每视图 `120–350 MB` 内存；OpenCode 适配器放进侧栏而非工具下方、缺少 model context 接收位置与 input schema；Pi 适配器仅列特定版本（`1.6.0`、`1.6.1`、`1.7.0`）并做内存补丁。`[DOC][UNVERIFIED]`
  - 私有原生 JSON 扩展：`mcp-session-gateway` 的 `native-ui-v1`（https://github.com/kvidzibo/mcp-session-gateway/blob/main/docs/native-ui.md ）明确声明不是 HTML MCP Apps；Fatih Kadir Akın `2026-09-09` 博文（https://blog.fka.dev/blog/2026-09-09-mcp-apps-in-cli-harnesses/ ）为个人提案而非标准。
  - 结构化询问降级：MCP Elicitation（https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation ）适合少量字段与确认，不承载自由布局或座位图。`[DOC]`
- **终端图形协议与现代终端富块**：
  - Kitty graphics（https://github.com/kovidgoyal/kitty/blob/master/docs/graphics-protocol.rst ）、SIXEL（https://invisible-island.net/xterm/ctlseqs/ctlseqs.html ）、iTerm2 IIP（https://iterm2.com/documentation-images.html ）三者互不等同，且只传像素不带控件语义，需穿透 SSH、复用器（如 tmux、Herdr）与外层终端每一层；像素化页面会丢失原生文本选择与读屏能力（`Termium` 文档明确列出，https://github.com/codr1/termium ）。
  - **Tern Surface Protocol（TSP）**（https://docs.stencil.so/tern/protocol/ ；https://docs.stencil.so/tern/protocol/handshake.html ）：pane 内程序发送语义组件树，Tern 原生布局绘制与回传事件，无脚本、无 raw HTML，不支持时程序回退 ANSI；`screen` 与 `zellij` 会吞掉 APC。
  - Warp 命令块（https://www.warp.dev/blog/block-model-behind-warps-agentic-development-environment ）与 WaveTerm `wsh`（https://docs.waveterm.dev/wsh ）是产品自有工作区能力，并非通用跨终端 UI 树协议；Warp Agent CLI 在普通终端中图片仅显 alt text、Mermaid 仅显源码（https://docs.warp.dev/agents/cli/agent-conversations/ ）。`[DOC]`
- **TUI + 浏览器伴生工作面（Hybrid）及其他终端 Agent 做法**：
  - 浏览器伴生代表：`mcp-screen`（https://github.com/ashark-ai-05/mcp-screen ；安全文档指出已有任意本机 shell 权限的 agent 可读本地 token 绕过 localhost 审批，https://github.com/ashark-ai-05/mcp-screen/blob/master/SECURITY.md ）、`agent-sidecar`（https://github.com/smarchetti/agent-sidecar ）、本仓已记录的 Plannotator 与 `mcp_excalidraw`。
  - 其他终端画布/代码生成：`Claude Canvas`（tmux 分屏预制 Ink 组件，标 unsupported 概念验证，https://github.com/dvdsgl/claude-canvas ）、`fictty`（Rust 独立 JSON 终端原型，https://github.com/brancusi/fictty ）、`Laura`（外层审阅工作区，https://github.com/thomaseleff/laura-tui ）、`Termite`（模型生成并自动执行 Python UI 代码，高安全风险，https://github.com/shobrook/termite ）、`GitHub TUIKit`（构建期代码生成而非运行时渲染器，https://github.com/github/TUIKit ）。
  - 主流 Coding Agent 对比：Claude Code terminal `v2.1.287+` 提供可信代码扩展点 `mods`（https://code.claude.com/docs/en/plugins/mods/overview ）与浏览器端 Artifacts（https://code.claude.com/docs/en/artifacts ）；Codex CLI 于 `2026-09-16` 合并 PR `#46054`（https://github.com/openai/codex/pull/46054 ）将 Mermaid 转 Unicode 图，并将 `::codex-inline-vis` 指向浏览器链接（https://github.com/openai/codex/blob/main/codex-rs/tui/src/inline_visualization.rs ）；Gemini CLI 扩展文档覆盖 MCP/commands/hooks 等（https://geminicli.com/docs/extensions/ ），未发现通用动态 TUI 注入证明；Pi 提供 `ctx.ui` 自定义组件与 overlay（https://docs.earendil.com/pi/latest/tui.md ）。`[DOC][UNVERIFIED]`

## 4. 关键反方检索实录

- Exa 查询 `"openui-textual" "openui-terminal" terminal renderer OpenUI Lang`（返回 `10` 条）：直接推翻“OpenUI 生态完全没有终端渲染器”的旧泛化结论，确认社区已有多个第三方终端实现，但仍非官方内置且多为独立壳或子集。
- Exa 查询 `"thesysdev/crayon" "openui" migration deprecated Crayon 2026`（返回 `8` 条）与 `"Tambo" "archived" "December" "2026" "generative" shutdown self host`（返回 `8` 条）：确认 Crayon 已并入 OpenUI、Tambo 已于 `2026-12-22` 归档。
- Exa 查询 `"A2UI" "AG-UI" "MCP Apps" not competing layers limitations incompatible protocols`（返回 `8` 条）与 `"Open-JSON-UI" "OpenAI" standard generative UI schema`（返回 `8` 条）：确认协议分工互补但不自动互通；AG-UI 文档提及的 `Open-JSON-UI` 未见 OpenAI 独立官方规范，不能与 Intelligent UI 混为一谈。
- Exa 查询 `site:github.com "MCP Apps" "terminal" "not planned" TUI`（返回 `10` 条）与 `site:github.com "MCP Apps" "terminal" "won't support"`（返回 `10` 条）：核实 MCP Inspector `#2403`（CLI 误报支持 `io.modelcontextprotocol/ui`，已于 `2026-09-24` 通过 `#2471` 修复）、MCP Apps `#689`（Datadog 反馈 Claude Code hooks 单向通道致 `callServerTool` 不工作，仍 open）、OMP `#15513`（tmux 误报 SIXEL 能力，已由 `#15517` 修复）、Herdr `#3030`（0.8.0 SIXEL 标 `not planned`）。
- Exa 查询 `"assistant-ui" "generative" "ink" terminal spec mode renderer`（返回 `8` 条）：仅找到 Ink 聊天与工具 UI 文档，未找到 Web 生成式目录在 Ink 原样运行的证据。
