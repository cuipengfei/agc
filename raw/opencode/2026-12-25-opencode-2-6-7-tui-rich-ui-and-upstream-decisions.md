# OpenCode v2.6.7 TUI 富 UI 渲染、插件边界与上游协议裁定摘录

> Source: 本机命令行实测（which opencode、opencode --version）；本机 Bun 全局安装包（@opencode/cli 2.6.7）与脱敏配置（~/.config/opencode/cli.json、opencode.jsonc）；上游 anomalyco/opencode v2.6.7 标签源码（GitHub raw）；上游 anomalyco/opencode GitHub PRs/Issues（#54747、#68951、#72076、#73377、#62987、#50306、#63407、#69174）；OpenCode 官方 changelog（v2.6.0、v2.6.3、v2.6.6）
> Collected: 2026-12-25
> Published: 2026-09-21 to 2026-12-24

## 采集方法与来源边界

- 验证级别：`[RUN]` = 主线程在本机 shell 实际执行命令并取得输出；`[SOURCE]` = 直读本机元数据/配置文件、GitHub `v2.6.7` 标签源码或上游 PR/Issue 原文；`[UNVERIFIED]` = 未启动 OpenCode 进程或安装第三方插件做交互实测（为避免触发 `opencode.db` 写入副作用，本次未启动 OpenCode 服务）。
- 代理执行边界：本机安装包元数据、配置文件核对及上游 `v2.6.7` TUI 源码直读由完成第 1–2 步中途进度报告的 `opencode-tui-rich-ui-audit` 子代理完成（该子代理在提交第 3–4 步前被中止）；本机 `which`/`--version` 命令实测及上游关键 PR/Issue 原文（`#54747`、`#68951`、`#72076`、`#73377`、`#62987`、`#50306`、`#63407`）均由主线程通过 `bash` + `github` CLI / `pr://` / `issue://` 直接读取补齐；社区插件（`opencode-openui-tui`、`AgentPolyfill`）与 `#69174` 的细节来自完整交付报告的 `cli-tui-rich-ui-landscape` 子代理。

## 1. 本机版本、配置与客户端能力分界

- `[RUN]` `which opencode` -> `/home/cpf/.bun/bin/opencode`（symlink 指向 `../install/global/node_modules/@opencode/cli/bin/opencode.exe`，Linux x86_64 ELF）；`opencode --version` -> `opencode v2.6.7`。
- `[SOURCE]` 本机配置结构（已脱敏，未读取任何凭据值）：
  - `~/.config/opencode/cli.json`：主题 `tokyonight`、开启 Markdown 渲染与 thinking 显示、声明 TUI 插件 `oh-my-openagent@5.1.108` 与 `./herdr-opencode`。
  - `~/.config/opencode/opencode.jsonc`：声明服务端插件 `oh-my-openagent@5.1.108`、`@tarquinen/opencode-dcp`、`@plannotator/opencode`（磁盘另有全局安装 `oh-my-openagent` `5.1.184`，实际加载版本需以运行中服务接口为准，本次未启动服务核验）。
- `[SOURCE]` 2.6.x 客户端架构分界（https://opencode.ai/changelog/v2.6.0 ；https://opencode.ai/changelog/v2.6.3 ；https://opencode.ai/changelog/v2.6.6 ）：
  - OpenCode 后台服务维护共享会话与服务端插件；**TUI**（OpenTUI/Solid）、**Desktop**（2.6.0 起从 Electron 切换为 Rust GPU 框架 Rune）与 **Web**（Rune 的 WebAssembly/WebGPU 目标）是各自独立渲染的客户端，拥有各自独立的插件宿主（服务端插件 / TUI 插件 / GUI Psychoscript 扩展互不等同）。
  - **Desktop / Web（Rune）**：2.6.0 引入只读 `ui` fenced block 预览（`rune-ui`）；2.6.3（PR `#72076`，https://github.com/anomalyco/opencode/pull/72076 ，2026-12-17 合并）在 Rune Desktop 恢复实验性 **MCP Apps**（后续在 `#73068`/`#73107`/`#74464` 抽离 `McpAppsHost` 与 `opencode-feature-mcp-apps` crate）；2.6.0 明确 Office/内联 PDF 预览仅 Desktop；2.6.6 发行说明与 2.6.7 `gui/index.mdx` 文档在 Web/远程 GUI 插件加载上存在文档滞后冲突，本次未实测。

## 2. 上游 `v2.6.7` TUI 源码直读结果

全部源码定位基于 `https://github.com/anomalyco/opencode/blob/v2.6.7/`：

- **消息与 Markdown 渲染链**：
  - `packages/tui/src/routes/session/index.tsx:2310-2393`：`SessionPartView` 按 `text`、`reasoning`、`tool` 分派组件。
  - `packages/tui/src/routes/session/message-parts.tsx:118-150,207-245`：assistant 的 `TextPart` 使用 OpenTUI `<markdown>`（表格使用 grid、带链接与查找高亮），并传入 `renderBlock={plugins.markdown()}` 与 `streaming`；`ReasoningBody` 未传入 `plugins.markdown()`；用户消息走 `FindText`。
  - `packages/tui/src/plugin/builtins.ts:1-34`、 `packages/merman/src/plugin.ts:1-14`、`packages/merman/src/markdown.ts:63-132,316-385`、`packages/latex/src/plugin.ts:1-16`：TUI 仅内置两个 Markdown 渲染插件——**Merman**（注册 `mermaid` 代码围栏，将 `flowchart`、`gitGraph`、`gantt`、`sequence`、`state`、`timeline` 六类图排版为终端字符图，流式不完整时保留上次有效图或回退源码）与 **Latex**（注册 `latex`、`math` 围栏及行内数学渲染器）。未见类似 OMP 的 `:::tabs/cards/steps` 指令块、表格自动画图或 SVG/`<iframe>` 终端渲染逻辑。
- **工具卡片渲染**：
  - `packages/tui/src/routes/session/index.tsx:3012-3088,3093-3238`：`ToolPart` 对 `shell`、`glob`、`read`、`grep`、`webfetch`、`websearch`、`write`、`edit`、`subagent`、`execute`、`patch`、`todowrite`、`question`、`skill` 按工具名固定分派内置组件；所有未知工具与 MCP 工具走 `GenericTool`，仅展开格式化后的 JSON 输入和剥离 ANSI 后的纯文本输出（图片附件在媒体开关允许下可预览），不把工具结果作为 HTML 或声明式组件树执行。
- **内置交互表单 `question` 与底层 `Form`**：
  - `packages/core/src/tool/plugin/question.ts:11-130`、`packages/core/src/form.ts:126-160,182-212`、`packages/schema/src/form.ts:20-165`、`packages/tui/src/routes/session/form.tsx:60-173,790-945`、`index.tsx:1850-1990,4105-4139`：模型调用 `question` 工具传非空 `questions` 数组（header、问题、options、可选 `multiple`），经 `Form.ask` 发 `form.created` 事件；TUI 在权限提示之后弹出 `FormPrompt`（支持键盘与鼠标选择、多题切换、自定义文本输入、本地校验与取消），提交后经 `data.session.form.reply` 回传模型；对话历史里的 `Question` 卡片只展示状态与已答摘要。底层 `schema/form.ts` 虽定义 string/number/integer/boolean/multiselect/external/条件显示，但 `question` 工具本身只构造单选（string+options）与多选（multiselect）字段。
- **V2 TUI 插件 API 边界**：
  - `packages/plugin/src/tui/context.ts:185-208,495-572`、`packages/tui/src/plugin/markdown.ts:1-17`、`api.tsx:170-210`、`render.tsx:40-106`：开放 `context.markdown.registerCodeBlockRenderer(language, render)`（按围栏语言匹配，同语言后者覆盖前者）、`registerInlineMathRenderer`、route、dialog、panel 与固定命名 slot（`app`、`home.footer`、`prompt.footer`、`session.composer.top`、`session.panel`、`sidebar.content`、`sidebar.footer`）。**公开 `SlotMap` 不含逐条消息或逐个 tool part 的插槽**，无法直接替换对话流中的任意消息或工具卡片。

## 3. 上游 PR / Issue 一手核查与维护者裁定

- `[SOURCE]` **PR `#54747`**（`feat(app): add generative UI to the GUI`，2026-10-12 创建，合入 `beta`，https://github.com/anomalyco/opencode/pull/54747 ）：在旧 Electron 端 `@opencode/plugin-genui` 中实现仿 OpenUI Lang 的约 `1,000` 行自研流式 DSL（弃用 `7,679` 行且 install script 默认发 PostHog 遥测的 `@openuidev/lang-core 0.4.1`，改用 Effect schema 覆盖 `40+` 组件与 `$name` 本地状态），通过 `genui_render` 工具流式输出；明确按 prompt `metadata.genui` 门控，**终端与子代理自动移除该工具**。
- `[SOURCE]` **Issue `#68951`**（`[FEATURE]: Ship GenUI on stable`，https://github.com/anomalyco/opencode/issues/68951 ，`2026-12-24` 标 `NOT_PLANNED` 关闭）：维护者 `@neriousy` 于 `2026-12-24T10:25:50Z` 明确裁定：PR `#54747` 针对已随 Rune 迁移移除的旧 Electron 应用（`packages/app`），**该 `genui_render` 实现不会发到稳定版**；在 `v2.6.7` 的 Rune Desktop 中，内置 `rune-ui` 插件通过 `ui.genUi` 将 ` ```ui ` 围栏渲染为只读原生 UI 预览，自定义/交互视图需走 `ctx.AddCodeBlock`、`Embeds` 服务（`#57818`）或 MCP Apps。
- `[SOURCE]` **Issue `#73377`**（`desktop: agents never receive the rune-ui guidance`，`2026-12-19` 创建，open，https://github.com/anomalyco/opencode/issues/73377 ）：核实 `v2.6.4` 起 Rune Desktop 虽渲染 ` ```ui ` 围栏，但生成的 `packages/desktop/skills/rune-ui/SKILL.md` 未注册给服务端，agent 默认不知道格式，需手动安装。
- `[SOURCE]` **PR `#68890`**（2026-12-08 合入 `dev`）与 **PR `#72076`**（2026-12-17 合并 `feat(desktop): restore experimental MCP Apps in Rune`，https://github.com/anomalyco/opencode/pull/72076 ）：MCP Apps 属于 Desktop 路径，TUI 显示文本 fallback；Desktop 侧仍有 `#69409`（iframe 阻断 cookie/IndexedDB，open）与 `#74260`（`ui/message` 与 `ui/update-model-context`，open）待完善。
- `[SOURCE]` **Issue `#62987`**（`Integrar OpenUI para mejorar la experiencia con las respuestas de IA`，https://github.com/anomalyco/opencode/issues/62987 ，`2026-11-12` 关闭）：提议将 OpenUI 接进 TUI 渲染响应并回传动作；维护者 `@neriousy` 回复「This isn't something we plan to build」，以 `NOT_PLANNED` 关闭。bot 同步指出 TUI 尚不允许插件在消息时间线内绘制工具调用。
- `[SOURCE]` **Issue `#50306`**（`Add support for in-dialog UI cards similar to A2UI`，https://github.com/anomalyco/opencode/issues/50306 ，`2026-11-12` 关闭）与重复项 **`#63407`**（https://github.com/anomalyco/opencode/issues/63407 ）：提议在对话中支持 A2UI 风格卡片；`@neriousy` 同样回复不计划建设并以 `NOT_PLANNED` 关闭。另有早期 fork 提案 `#20838` 与跨端 UI Intent 提案 `#6330` 均已关闭。
- `[SOURCE]` 社区绕过插件与边界（均未本机实测）：
  - `arjuns-sics/opencode-openui-tui`（https://github.com/arjuns-sics/opencode-openui-tui ）：依托 `registerCodeBlockRenderer` 渲染 `openui` 代码围栏，仅支持有限**只读**组件，作者明言不支持表单、按钮、状态绑定与动作；其 Windows/2.4.3 图片崩溃报告 `#69174`（https://github.com/anomalyco/opencode/issues/69174 ）被维护者归因于上游 OpenTUI Yoga 节点释放并以 `not planned` 关闭。
  - `AgentPolyfill` OpenCode 适配器（https://github.com/idosal/AgentPolyfill/tree/main/polyfills/apps/opencode ）：实验性侧栏插件，需 OpenCode 2.5+、MCP Apps 实验开关、Node 22.18+ 与 Chrome/Chromium；在侧栏而非工具下方渲染，且 OpenCode 无接收 app model context 的入口、缺 input schema。

## 4. 主线程 GitHub 反方检索记录

- `[RUN]` `github search_prs --repo anomalyco/opencode --query '"MCP Apps" OR genui OR "genui_render" OR A2UI OR OpenUI' --limit 15`：返回 `15` 条，全部集中于 GUI/Desktop/Web 的 `genui` 与 `mcp-apps`（`#54747`、`#72076`、`#73068`、`#73107`、`#74114`、`#74464`、`#75191` 等），未见将 GenUI 或 MCP Apps 合入 TUI 的 PR。
- `[RUN]` `github search_issues --repo anomalyco/opencode --query '"MCP Apps" OR A2UI OR OpenUI OR genui' --limit 15`：返回 `15` 条，确认 `#68951`、`#62987`、`#50306`、`#63407` 均已关闭，确认 `#73377`、`#74260`、`#69409`、`#61894`（V2 在 tool hooks 前丢弃 host-only MCP 元数据，open）仍开放。
