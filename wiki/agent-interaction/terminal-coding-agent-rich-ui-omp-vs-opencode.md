# 终端 Coding Agent 富 UI 能力对比：OMP 19.8.14 与 OpenCode v2.6.7 TUI

> Sources: 本机 omp/19.8.14 安装包源码、config.yml 与 can1357/oh-my-pi GitHub 检索, 2026-12-25; 本机 opencode v2.6.7 元数据、配置、上游 v2.6.7 标签源码与 anomalyco/opencode GitHub PR/Issue 直读, 2026-12-25; 外部协议与社区终端插件一手文档, 2026-12-25
> Raw: [OMP 19.8.14 原生富 UI 渲染、ask 表单与外部协议审计摘录](../../raw/omp/2026-12-25-omp-19-8-14-rich-ui-ask-and-protocol-audit.md); [OpenCode v2.6.7 TUI 富 UI 渲染、插件边界与上游协议裁定摘录](../../raw/opencode/2026-12-25-opencode-2-6-7-tui-rich-ui-and-upstream-decisions.md); [Generative / Agentic UI 六大流派、传输层分层与终端渲染器一手调研摘录（2026-12）](../../raw/agent-interaction/2026-12-25-generative-ui-schools-and-terminal-renderers.md)
> Updated: 2026-12-25

## Overview

在「大模型输出界面标记 → 客户端渲染富 UI」这一方向上，本机已安装的 OMP（`19.8.14`）与 OpenCode TUI（`v2.6.7`）选择了截然不同的产品路线。OMP 在终端内原生构建了完整的富展示与交互体系（扩展 Markdown 容器块、Mermaid 字符图、表格自动画图、SVG/图片/网页嵌入、受限 HTML 交互表单 `ask`，以及面向 Tern 终端的 TSP 原生节点）；OpenCode 则在 `2.6.x` 将图形端（Rune Desktop/Web）与终端 TUI 彻底分家，把只读 ` ```ui ` 预览与实验性 MCP Apps 放在桌面端，TUI 保持轻快并由维护者明确拒绝接入 OpenUI 与 A2UI。两者在 TUI 侧均无 MCP Apps、A2UI、`json-render` 或 AG-UI 的原生集成。

## 一眼对照

| 能力维度 | OMP `19.8.14`（TUI） | OpenCode `v2.6.7`（TUI） |
| --- | --- | --- |
| 富 Markdown 容器块 | 原生支持 `:::note/tip/warning/details/tabs/columns/cards/steps/stats/tree` 等 | 不支持自定义容器块，仅常规 Markdown 与表格 |
| Mermaid 与 LaTeX | 均原生支持（Mermaid 转 ASCII，LaTeX 转 Unicode 与 ANSI 配色） | 均原生支持（内置 Merman 六类图与 Latex 插件） |
| SVG / 图片 / 表格自动图表 | 支持 `svg` fence、独立行 `<img>`/`<iframe>` 与 `autoGraph` 自动图表 | 不支持 SVG/iframe/表格自动图表（仅支持工具图片附件） |
| 内置模型交互表单 | `ask` 工具收受限 HTML `<form>`，含多种控件、富媒体与 `booldeck` 左右滑卡 | `question` 工具收 `questions` 数组，支持单选、多选与自定义文本 |
| 外部 UI 协议原生支持 | 无 MCP Apps / A2UI / `json-render` / AG-UI | TUI 无（Desktop 有实验性 MCP Apps 与只读 ` ```ui `） |
| 插件扩展富 UI 边界 | 支持工具 `renderCall`/`renderResult`、`ctx.ui.custom` 浮层、`setWidget` 与文本改写 | 仅开放按代码语言 `registerCodeBlockRenderer` 与外围 slot，无逐消息/工具插槽 |
| 升级到更强图形交互的路径 | 换用支持 TSP 的 Tern 终端，或搭配浏览器伴生工具 | 用 Rune Desktop / Web 连同一后台服务，或搭配浏览器工具 |

## OMP 19.8.14 原生富 UI 体系与边界

基于本机 Bun 全局包 `@oh-my-pi/pi-coding-agent` `19.8.14` 与 `@oh-my-pi/pi-tui` `19.8.14` 源码直读（不混用旧 checkout `18.20.0`）：

### 1. 系统提示词门控与终端分流

仅顶层交互式 TUI 主会话设置 `tuiTranscript=true`（子代理排除）：`renderBlocks` 直接绑定 `tuiTranscript`，无独立 `config.yml` 开关；`renderMermaid`、`renderSvg`、`renderEmbeds` 分别与对应配置相与；`autoGraph` 检查是否不为 `off`；LaTeX 数学与颜色由非 print 模式控制。这些开关引导模型输出相应格式，但未并入实际终端图像能力探测（上游 `#23434` 曾报告 Herdr 内图像/SVG/iframe 与提示词不一致）。

渲染分两路：协商 TSP 成功后走 Tern 原生语义节点与 Markdown；否则由 OMP 普通终端渲染器绘制字符行与可选图像。

### 2. 流式正文富展示能力

- **富 Markdown 块**：`pi-tui` 解析 callout、`details`、`tabs`、`columns`、`cards`、`steps`、`stats`、`tree`、GitHub alert 与 HTML details，以及 `path:line`、`diff`、`agent://`/`proc://` 芯片。普通终端中 `details` 与 `tabs` 全部展开、非可点击标签，窄屏 `columns` 纵向堆叠；Tern 接收 Markdown 源自行处理。
- **Mermaid 与 LaTeX**：Mermaid 经 `@oh-my-pi/pi-natives` 在普通终端画成 ASCII/字符图，不依赖图像协议；LaTeX 支持 `$...$`、`$$...$$` 与 `\textcolor`/`\colorbox`/`\fcolorbox`（普通终端转 Unicode、字符网格与 ANSI 颜色）。
- **SVG 与 `<img>`/`<iframe>` 嵌入**：仅提取已闭合 `svg` fence 与独立一行的 `<img>`/`<iframe>`（解析器仅接受纯数字或 px 尺寸）。普通终端依赖图像协议栅格化 SVG 与图片，`<iframe>` 依赖本机已有无头 Chromium 截第一屏静态图（不自动下载）；Tern 支持 `web` 节点时可原生嵌入可交互网页，native 不支持 `web` 时退为文本节点而不走截图。
- **表格自动画图（`autoGraph`）**：仅主会话处理顶层数字表；`auto`（本机配置值）仅当 judge 为 native TypeSafe jev 模型（此处指模型类型而非 Tern）才走 `smart` 语义判断，否则退本地启发式；普通终端栅格化 SVG，Tern 接收 SVG fence。上游已有无图终端字符网格画图 PR `#22733` 与 details 内画图 PR `#24175`（均 open）。

### 3. 内置交互表单 `ask`（受限 HTML `<form>`）

模型调用 `ask` 传入语义 `<form>` 字符串，支持 radio、checkbox、select、text、textarea、段落/列表/表格、图片、内联 SVG、Mermaid 及 `booldeck/card`（左右滑卡选择，不可与普通控件混用），返回字段名到值的 JSON 含备注与图片。解析器剥离 `script`、`style`、`iframe` 与 `button`，不当任意网页执行脚本。

多宿主映射清晰：本地 TUI 走 `HtmlFormDialog` / `SwipeDeckDialog` 键盘交互（整体表单对 required/pattern 仅提示不阻塞提交），Tern 走 TSP 组件，无表单弹窗能力时逐字段降级，RPC `rpc-ui`（PR `#18646` 已合并）传递完整 HTML form，ACP 则转为结构化 `elicitation.form` schema。

### 4. 外部协议审计与本机配置现状

源码与依赖审计（`pi-coding-agent`、`pi-tui`、`pi-wire`、`pi-agent-core`、`pi-utils` 全部 0 命中）结合 `can1357/oh-my-pi` GitHub 检索确认：

- **MCP Apps**：无原生 Apps host。`MCPTool` 虽保留 `_meta` 与 `structuredContent`，`ui/tools/mcp.tsx` 仅画成 JSON 树、Markdown 或文本；通用资源路由可将已公告 `ui://` 作为纯文本读取，TSP `web` 节点只接受普通 `http(s)`/`file` URL，均不含 MCP Apps 双向消息桥。
- **旧 MCP 握手 `elicitation` 缺口**：旧握手路径仅声明 `roots` 且仅处理 `ping` 与 `roots/list`，2025 年代 MCP server 发 `elicitation/create` 会报 `MethodNotFound`（上游 `#21958` open，修复 PR `#23331` 未合并）。
- **A2UI / `json-render` / AG-UI**：无原生集成。上游 `#13560`（Native AG-UI endpoint support）已因 stale 关闭，提交者曾用 OMP SDK `18.3.5` + AG-UI `0.0.59` 外部桥验证基础文本/工具流（不含前端工具与共享 UI 状态），对应桥仓库链接现已 `404`。
- **扩展挂点与本机配置**：本机 `~/.omp/agent/config.yml` 已显式开启图像、Mermaid、SVG、`autoGraph: auto`、`ask.enabled: true`、`mcp.renderMarkdownResults: true` 与两类 `extensionRenderers`，未加载任何外部 UI 协议适配器。扩展虽具备 `ctx.ui.custom`、`setWidget`、`renderCall`/`renderResult` 挂点，可用于编写适配器，但社区针对 Pi 的 A2UI 或 `AgentPolyfill` 插件绑定 Pi 特定版本与内存补丁，不可直接假定兼容 OMP。

## OpenCode v2.6.7 TUI 富 UI 边界与桌面端分家

基于本机 `opencode v2.6.7`、脱敏配置（`~/.config/opencode/cli.json` 与 `opencode.jsonc`）、上游 `v2.6.7` 标签源码直读及 `anomalyco/opencode` PR/Issue 原文：

### 1. 先区分 Desktop/Web（Rune）与 TUI（OpenTUI）

`2.6.0` 起 OpenCode 桌面与网页端改用 Rust GPU 框架 **Rune**，与终端 **TUI**（OpenTUI/Solid）共享后台服务，但两端各自渲染、插件宿主互不通用：

- **旧 Electron GenUI 已废弃**：`2026-10-12` 合入 `beta` 的 PR `#54747` 曾用约 `1,000` 行自研类 OpenUI Lang 流式 DSL（`genui_render`，`40+` 组件，替代 `7,679` 行带 PostHog 遥测的 `@openuidev/lang-core 0.4.1`）提供交互式 GenUI，且当时已明确在终端和子代理移除该工具。`2026-12-24` 维护者 `@neriousy` 在 `#68951` 正式确认：该实现针对已移除的旧 Electron 端，**不会进入稳定版**。
- **Rune Desktop 现有路线**：`v2.6.7` 桌面端改由内置 `rune-ui` 插件将 ` ```ui ` 围栏渲染为**只读**原生界面预览（但 `#73377` 确认服务端默认未注册 `rune-ui` skill，模型不知道格式），自定义交互走 `ctx.AddCodeBlock`、`Embeds`（`#57818`）或实验性 **MCP Apps**（`2026-12-17` 合并 PR `#72076`，仍有 `#69409` iframe 阻断 cookie/IndexedDB 与 `#74260` 待完善）。
- **TUI 明确不跟进**：维护者 `@neriousy` 在 `2026-11-12` 将 `#62987`（OpenUI 接入 TUI）与 `#50306`（对话内支持 A2UI 卡片，含重复项 `#63407`）均以 `NOT_PLANNED` 关闭，MCP Apps 在 TUI 侧仅作文本 fallback（PR `#68890`）。

### 2. OpenCode TUI（v2.6.7）原生渲染与插件上限

- **Markdown 与内置插件**：assistant `TextPart` 使用 OpenTUI `<markdown>` 与网格表格，加载两个内置插件——**Merman**（渲染 `flowchart`、`gitGraph`、`gantt`、`sequence`、`state`、`timeline` 六类 Mermaid 字符图，流式不完整时保留上次有效图或回退源码）与 **Latex**（块级与行内公式）。无自定义容器块、表格自动画图或 SVG/`<iframe>` 终端渲染。
- **工具卡片**：`ToolPart` 按工具名固定分派内置工具组件；未知工具与 MCP 工具走 `GenericTool`，只显示格式化 JSON 输入与剥离 ANSI 后的文本输出（图片附件受媒体开关控制）。
- **结构化问答 `question`**：模型调用 `question` 工具传 `questions` 数组，经 `Form.ask` 在 TUI 弹出键鼠可交互的 `FormPrompt` 并经 `data.session.form.reply` 回传。底层 `schema/form.ts` 虽定义数字、布尔、条件显示等字段，但 `question` 工具目前仅构造单选与多选（含自定义文本）。
- **V2 TUI 插件接口边界**：开放 `context.markdown.registerCodeBlockRenderer`、`registerInlineMathRenderer`、route、dialog、panel 与固定命名 slot（`app`、`home.footer`、`prompt.footer`、`session.composer.top`、`session.panel`、`sidebar.content`、`sidebar.footer`），**公开 `SlotMap` 无逐消息或逐工具 part 插槽**。
- **社区绕过插件的局限**：`arjuns-sics/opencode-openui-tui` 靠代码块渲染器支持有限**只读** OpenUI 块（作者明确不支持表单、按钮、状态绑定与动作，且 Windows/2.4.3 图片崩溃 `#69174` 被归因上游 OpenTUI）；`AgentPolyfill` OpenCode 2.5+ 实验插件靠本地 Chromium 把 MCP App 画进侧栏，但不在工具下方、缺少 model context 接收入口与 input schema。

## 选型与使用建议（推断）

- **OMP 用户**：直接用好原生富块、`autoGraph` 与 `ask` 表单，无需强行移植 A2UI / OpenUI / MCP Apps；需要可点击折叠块、原生组件与真网页嵌入时，优先搭配支持 TSP 的 **Tern** 终端；遇到共享白板、多文件批注或长页面审阅，搭配 Plannotator 或 `mcp_excalidraw` 等浏览器伴生工具。
- **OpenCode TUI 用户**：将 TUI 定位为轻快键盘工作流，配合原生 Mermaid、LaTeX、`question` 表单与已配置的 `@plannotator/opencode`；遇到复杂交互界面、网页预览或 MCP Apps 需求时，直接用连接同一后台服务的 **OpenCode Rune Desktop / Web**，避免在 TUI 侧维护无头浏览器旁路插件。

## 证据边界

- **一手直读与命令实测**：本机 `omp/19.8.14` 与 `opencode v2.6.7` 版本、OMP 源码与 `config.yml`、OpenCode `v2.6.7` 上游源码、配置结构及两个仓库的 PR/Issue 原文均已直读；其中 OpenCode 本机未启动进程（避免触发 `opencode.db` 写入）。
- **未实测项**：OMP 在 Tern 下的实际交互表现、OpenCode Rune Desktop 的 `rune-ui`/MCP Apps 实跑效果，以及 `opencode-openui-tui` 与 `AgentPolyfill` 社区插件均未在本机安装运行测试。

## See Also

- [Generative / Agentic UI 流派全景与宿主选型边界](generative-ui-schools-and-host-landscape.md) — 行业六大流派、传输层分层与终端渲染器全图
- [Markdown 标题的 TUI 渲染：彩色 ### 的来源与两种消除方式](../omp/markdown-heading-rendering.md) — OMP 的标题、`:::steps/stats/tree` 与 `renderBlocks` 源码细节
- [Herdr 与 OMP 自定义 Widget 位置](../omp-widgets/omp-herdr-widget-positions.md) — OMP 六个扩展 UI 入口与 Herdr 显示位置边界
- [OpenCode V2 迁移：发布、破坏变更与本机兼容性](../opencode/opencode-v2-migration.md) — OpenCode V2 架构迁移、插件兼容与 Rune 桌面端背景
- [Tern Surface Protocol 官方规范要点](../tern/tsp-official-spec.md) — OMP 配合 Tern 的原生语义组件协议规范
