# OMP 19.8.14 原生富 UI 渲染、ask 表单与外部协议审计摘录

> Source: 本机命令行实测（which omp、omp --version）；本机 Bun 全局安装包源码（/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent 19.8.14、@oh-my-pi/pi-tui 19.8.14、@oh-my-pi/pi-wire）；本机 ~/.omp/agent/config.yml；上游 can1357/oh-my-pi GitHub Issues/PRs
> Collected: 2026-12-25
> Published: Unknown

## 采集方法与来源边界

- 验证级别：`[RUN]` = 主线程在本机 shell 实际执行命令并取得输出；`[SOURCE]` = 直读本机安装包源码、本机配置文件或上游 GitHub Issue/PR 原文；`[UNVERIFIED]` = 未在真实终端/Tern 中交互运行或未做第三方服务器互通实测。
- 代理执行边界：本机版本与二进制路径验证以及部分 `github` CLI 检索由主线程执行；全量本机源码审计、配置文件核对与 GitHub API/本地 grep 反方检索由完整交付 4 步最终报告的 `omp-native-rich-ui-audit` 子代理完成。
- 源码版本区分：本机 `/home/cpf/code-inside/oh-my-pi/packages/coding-agent/package.json` 为旧 checkout（`18.20.0`），本次全部源码审计均以 Bun 全局实际运行包 `19.8.14` 为准，未混用旧版目录。

## 1. 本机版本与安装包位置

- `[RUN]` `which omp` -> `/home/cpf/.bun/bin/omp`（symlink 指向 `../install/global/node_modules/@oh-my-pi/pi-coding-agent/dist/cli.js`）；`omp --version` -> `omp/19.8.14`。
- `[SOURCE]` 源码根路径简记：`A=/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src`、`T=/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-tui/src`、`W=/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-wire/src`。

## 2. 系统提示词门控与原生富 UI 渲染能力

- 门控机制（`[SOURCE]` `A/main.ts:1882-1890,2239-2245`、`A/sdk.ts:2465-2466,5224-5238`、`A/prompts/system/system-prompt.md:5-43`）：
  - 仅交互式 TUI 主会话设 `tuiTranscript=true`（子代理排除）；`renderBlocks` 直接绑定 `tuiTranscript`，无独立 `config.yml` 开关。
  - `renderMermaid`、`renderSvg`、`renderEmbeds` 分别与对应 `tui.*` 配置相与；`autoGraph` 检查 `tui.autoGraph !== "off"`；LaTeX math/color 由 `interactiveChrome`（`printMode !== true`）控制，非仅限 TUI。
  - 这些布尔门控控制默认提示词是否向模型介绍相应格式，**未把终端图像能力探测并入提示词门控**（上游 `#23434` 曾报告 Herdr 内图像/SVG/iframe 受探测限制但提示词仍广告这些格式，维护者标重复关闭，https://github.com/can1357/oh-my-pi/issues/23434 ）。
  - 代码默认值（`A/modes/settings.ts:384-388,646-725,1956-1990`）：`terminal.showImages`、`tui.renderMermaid`、`tui.renderSvg`、`tui.renderEmbeds` 默认均为 `true`，`tui.autoGraph` 默认 `auto`，`ask.timeout` 默认 `0`。
- TSP 与普通终端分流（`T/host.ts:255-272,360-412,435-522`、`T/native/reconcile.ts:899-920`）：TSP `hello` 握手成功（或 Tern 启动乐观协商）时走 native 节点，将语义节点与 Markdown 交由 Tern 绘制；否则走普通终端行渲染器。
- 逐项渲染与降级行为（`[SOURCE]`）：
  1. **富 Markdown 容器块**（`T/text/markdown/directives.ts:1-96`、`T/text/markdown/render.ts:183-239,301-440,480-520`）：支持 `:::note/tip/important/warning/caution/insight/details/tabs/tab/columns/column/cards/card/steps/stats/tree`、多冒号嵌套、GitHub alert、HTML details，以及 `path:line`、`diff`、`agent://`/`proc://` 芯片。普通终端中 `details` 始终展开、`tabs` 全部依次展开、`columns` 窄屏纵向堆叠，不是可点击选项卡；Tern 接收 Markdown 源自行处理。
  2. **Mermaid**（`T/text/markdown/render.ts:884-905`、`mermaid.ts:1-94`）：普通终端经 `@oh-my-pi/pi-natives` 渲染为 ASCII/字符图，不依赖图形协议；关闭或失败保留代码 fence；Tern 接收 Markdown 自行渲染。
  3. **SVG**（`A/ui/transcript/figures/figure-markdown.tsx:39-95`、`A/ui/transcript/figures/svg.ts:235-275`、`A/ui/transcript/messages/assistant-message.tsx:423-450,585-605`）：仅提取已闭合 `svg` fence；提示词要求静态、自包含且禁用脚本/动画/foreignObject/外部 href。普通终端调色后经 `rasterizeSvg` 栅格化为图片，无图形能力时退回源码或 `SVG figure · /copy for source` 占位；Tern 分支保留 fence 交终端矢量绘制。
  4. **`<img>` 与 `<iframe>` 嵌入**（`A/ui/transcript/figures/figure-markdown.tsx:39-125`、`A/ui/transcript/figures/embed.tsx:64-91,116-150,170-287`、`A/tools/browser/page-shot.ts:1-34`、`W/tsp.ts:625-639`、`T/term/painters/web.ts:1-11`）：仅识别**独立一行**的 `<img src=...>` 或 `<iframe src=...></iframe>`，非通用 HTML 渲染；提示词列出 px/%/vw/vh/ch/em，但解析器仅接受纯数字或 px。普通终端中 `<iframe>` 依赖本机已有无头 Chromium 截第一屏静态图（不自动下载 Chromium），失败显示名称/链接占位；Tern 支持 `web` 节点时可原生嵌入可交互网页，native 不支持 `web` 时退为文本节点而不走截图。
  5. **表格自动画图 `autoGraph`**（`A/session/transcript/table-chart.ts:1-12,72-120,165-237`、`A/auto-graph/chart-plan.ts:655-684`、`A/modes/interactive-mode.ts:1572-1574,2286-2293,3835-3853`）：仅主会话（排除聚焦子代理）处理识别为有价值的顶层数字表；`always` 用本地启发式，`smart` 对满足至少三行且有本地候选的表调 judge 选择，`auto` 仅当 judge 为 native TypeSafe jev 模型（此处 native 指模型类型而非 Tern）才走 `smart` 否则退本地，`off` 关闭。普通终端将生成 SVG 栅格化显示（需图像能力），Tern 接收 SVG fence。上游已有开放 PR `#22733`（无图终端以文字网格画表格图，https://github.com/can1357/oh-my-pi/pull/22733 ）与 `#24175`（details 内画图，https://github.com/can1357/oh-my-pi/pull/24175 ）。
  6. **LaTeX 数学与颜色**（`T/text/markdown/lexer.ts:1-22,65-105`、`T/text/latex/parse.ts:595-611`、`T/text/latex/inline.ts:65-150`）：支持 `$...$`、`$$...$$` 与 `\textcolor`、`\colorbox`、`\fcolorbox`；普通终端行内转 Unicode、块级用字符网格、颜色转 ANSI（`fcolorbox` 为着色方括号加背景）。

## 3. 内置交互表单工具 `ask`（受限 HTML `<form>`）

- `[SOURCE]` 源码位置：`A/tools/ask.ts:81-163,380-516,585-740`、`A/prompts/tools/ask.md`、`A/tools/html-form/parse.ts:1-170,289-365`、`A/modes/controllers/extension-ui-controller.ts:767-810,970-1023`、`A/modes/rpc/rpc-mode.ts:1465-1550,1964-1974`、`A/modes/acp/acp-agent.ts:720-900`。
- 协议形态：严格输入 schema 为 `html: string`（语义 `<form>`），支持 radio、checkbox、select、text、textarea、段落/列表/表格、图片、内联 SVG、Mermaid 与 `booldeck/card`（卡片左右选择，不可与普通控件混用），返回字段名到值的 JSON 含可选备注/图片。
- 安全过滤：解析器跳过 `script`、`style`、`iframe`、`button` 等标签，不当任意网页执行脚本；表单图片仍可能读本地文件或发远程请求（`A/ui/forms/html-form/media.ts:1-8,68-84`）。
- 多宿主映射：本地 TUI 经 `HtmlFormDialog` / `SwipeDeckDialog` 渲染为键盘可交互组件（本地整体表单对 required/pattern 仅提示警告不阻塞提交）；Tern 走 TSP 原生组件；无 `formDialog` 但有基础交互的宿主逐字段降级为 select/input/editor；RPC `rpc-ui`（已由 PR `#18646` 合并，https://github.com/can1357/oh-my-pi/pull/18646 ）发送完整 HTML form；ACP 不传原始富 HTML，而是转为结构化 `elicitation.form` schema。
- 超时与门控：`ask.enabled` 默认 `true`，`ask.timeout` 默认 `0`（无超时），plan 模式禁用超时；需 `hasUI && context.ui`（headless fork 为保缓存前缀可保留广告但执行报错）。

## 4. MCP、扩展挂点与外部协议审计

- 外部协议原生支持审计（`[SOURCE]`，审计范围 `pi-coding-agent`、`pi-tui`、`pi-wire`、`pi-agent-core`、`pi-utils` 源码与 `package.json`）：
  - **MCP Apps**：未发现原生 Apps host 实现。`A/mcp/protocol.ts:55-70` 未声明 Apps 扩展；`A/mcp/tool-bridge.ts:304-370,430-472,890-950` 保存 `_meta` 与 `structuredContent`，`A/ui/tools/mcp.tsx:65-168` 仅将结果画为 JSON 树、Markdown 或纯文本，无 Apps 生命周期与消息桥。`A/internal-urls/router.ts:236-247,298-310` 对未知 scheme 走通用 MCP 资源回退，已公告的 `ui://` 资源会以纯文本返回而非启动 App。TSP `web` 节点仅接受普通 `http(s)`/`file` URL（`W/tsp.ts:625-639`），不含 MCP Apps 双向桥。
  - **旧 MCP 握手 elicitation 缺口**：`A/mcp/host/legacy-session.ts:14-19` 与 `peers.ts:139-145` 只声明 `roots` 并仅响应 `ping` 与 `roots/list`，2025 年代 MCP server 发 `elicitation/create` 返回 `MethodNotFound`；上游记录见 `#21958`（open，https://github.com/can1357/oh-my-pi/issues/21958 ）及未合并修复 PR `#23331`（https://github.com/can1357/oh-my-pi/pull/23331 ）。
  - **A2UI / `json-render` / AG-UI**：源码、依赖清单均无原生专用解析器、renderer 或端点；普通 JSON 仅作数据树显示。
- 扩展 UI 挂点（`A/extensibility/extensions/types.ts:438-565,1299-1379,2434-2466`、`render-types.ts:15-35,91-195`、`A/ui/extensions/render-output.tsx:1-20,110-175`）：支持自定义工具 `renderCall`/`renderResult`（返回 `pi-tui` 节点或终端行）、`ctx.ui.custom` 焦点浮层、`setWidget`、`setStatus`、`registerAssistantTextRenderer`（仅变换显示用 Markdown 字符串）与 `registerTranscriptPresenter`（仅控制 full/hidden/compact）。属构建适配器的扩展挂点，不是外部协议开箱支持。
- 本机 `~/.omp/agent/config.yml` 渲染相关显式值（`[SOURCE]`，不含任何凭据）：`terminal.showImages: true`、`tui.renderMermaid: true`、`tui.renderSvg: true`、`tui.autoGraph: auto`、`tui.textSizing: true`、`tui.colorfulMarkdown: true`、`tui.mouse: false`、`tui.screen: inline`、`mcp.renderMarkdownResults: true`、`extensionRenderers.assistantText: true`、`extensionRenderers.transcriptPresenters: true`、`ask.enabled: true`、`ask.timeout: 0`；`tui.renderEmbeds` 未显式设置（源码默认 `true`）；`extensions` 仅配置状态栏脚本 `sys-sticky-footer.ts`，无外部 UI 协议适配器。

## 5. 上游 `can1357/oh-my-pi` 反方检索记录

- `[SOURCE]` 本地 `grep` 审计 5 个已安装包 `src/`（匹配 `a2ui|json-render|@ag-ui|MCP Apps|ext-apps|ui://|ui/resourceUri|text/html;profile=mcp-app`）与 4 个 `package.json`：均为 `0` 命中。
- `[RUN]` 主线程 `github search_issues --repo can1357/oh-my-pi`：`A2UI`（`0` 条）、`"generative UI"`（`0` 条）、`"MCP Apps"`（`4` 条均为无关词组合 `#10904/#10954/#6593/#2888`）、`"json-render"`（`5` 条均为 JSON/render 词法拆分噪声）。
- `[SOURCE]` GitHub Search Issues API 反查 `repo:can1357/oh-my-pi "AG-UI"`：命中 `1` 条 `#13560`（https://github.com/can1357/oh-my-pi/issues/13560 ，Native AG-UI endpoint support，已因 stale 标 `not planned` 关闭）；作者自述曾用 OMP SDK `18.3.5` + AG-UI `0.0.59` 外部桥验证流式文本/工具结果（不含前端工具与共享 UI 状态），该外部桥仓库链接当前访问返回 `404`。
- `[SOURCE]` `ext-apps`、`resourceUri`、`ui/resourceUri`、`@json-render/core`、`generative interface` 在 GitHub Issues API 均为 `0` 命中；`grep.app` 除 `@modelcontextprotocol/ext-apps` 报 `0` 外其余遇限流，GitHub Search Code API 报 `403`，均记未知不作零命中。
