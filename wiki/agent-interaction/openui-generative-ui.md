# OpenUI：流式生成式界面框架与 Coding Agent 适配边界

> Sources: `thesysdev/openui` README、GitHub API 元数据、`examples/harnesses/pi/README.md` 与 `examples/examples.json`, Collected 2026-12-06; `thesysdev/openui` PR `#1798`/`#1799`、Releases (`1.4.2`)、A2UI 官方生态目录与社区终端渲染器文档, Collected 2026-12-25
> Raw: [thesysdev/openui: README, Token Benchmarks & Coding Agent Harness Examples](../../raw/agent-interaction/2026-12-06-thesysdev-openui-readme-and-pi-harness.md); [Generative / Agentic UI 六大流派、传输层分层与终端渲染器一手调研摘录（2026-12）](../../raw/agent-interaction/2026-12-25-generative-ui-schools-and-terminal-renderers.md)
> Updated: 2026-12-25

## Overview

`thesysdev/openui`（MIT 协议，2026-12-06 快照 17,877 stars、1,279 forks，最新推送 2026-12-05）是 Thesys 开源的生成式界面（Generative UI）框架。它围绕紧凑流式语言 **OpenUI Lang** 构建，让大模型在回答过程中边生成边渲染可交互的图表、表格、表单、仪表盘与 HTML 邮件，同时将输出严格限制在产品团队注册的组件白名单之内。

## 核心行为与运转流程

1. **圈定组件白名单**：产品与研发团队复用内置组件库或接入自有设计系统，界定模型允许使用的组件集合。
2. **自动生成系统提示词**：OpenUI 根据注册的组件清单生成约束说明，告知模型可用组件与结构要求。
3. **流式输出 OpenUI Lang**：模型收到提问后以紧凑语法流式吐出界面描述。
4. **前端渐进渲染**：客户端渲染器在 React、Vue、Svelte、Angular 或无构建浏览器嵌入环境中实时绘制交互界面，覆盖 Web、移动端与 HTML 邮件，并支持对接 LangChain/LangGraph（经 AG-UI 协议）与 A2UI v1.0 协议。

> **Status: Outdated** (2026-12-25)
> 宿主范围与 A2UI 兼容口径已更新：官方仓库于 `2026-12-05` 合入 SwiftUI 渲染器（PR `#1798`，要求 iOS 17+/macOS 14+）、于 `2026-12-07` 合入 Jetpack Compose 渲染器（PR `#1799`，minSdk 26），均由应用自行提供原生组件，不再仅限浏览器前端框架；同时 A2UI 官方生态目录明确警告 OpenUI 实验性 A2UI 包在 A2UI envelope 内装入 OpenUI Lang 语句，不能开箱即与标准 A2UI agent 互通。旧项目 `thesysdev/crayon` 也已于 `2026-03-03` 迁移提交中由 OpenUI 取代。

## Token 效率与竞品对照（项目方自测口径）

项目方使用 `tiktoken`（GPT-5 编码器）在七个场景（simple-table、chart-with-data、contact-form、dashboard、pricing-page、settings-panel、e-commerce-product）下给出如下对比：

| 对比维度 | OpenUI Lang | Vercel JSON-Render | Thesys C1 JSON | 节省比例 |
| --- | ---: | ---: | ---: | --- |
| 七场景总计 Token | 4800 | 10180 | 9948 | 较 Vercel -52.8%，较 C1 -51.7% |
| 单场景最高降幅（contact-form） | 294 | 893 | 849 | 较 Vercel -67.1%，较 C1 -65.4% |

在 README 自评竞品对比表中，项目方将 OpenUI 与 Vercel json-render、Google A2UI、CopilotKit OpenGenUI 并列：按 60 tok/s 估算延迟，OpenUI 为 4.9s，json-render 与 A2UI 为 14.2s，CopilotKit OpenGenUI 为 ~20s；同时标注 OpenUI 自带组件库、内置数据拉取与开箱即用的聊天界面。上述数字均为项目方自报评测，无独立第三方复测。

## 适用对象、受益方与典型场景

- **适用对象**：构建 AI 助手、副驾驶（Copilot）或 Agent 应用的产品与研发团队，需要在保证视觉规范与安全可控的前提下把纯文字回答升级为交互界面。
- **受益方**：终端用户获得可筛选表格、图表和动态表单且减少整段等待；业务与产品团队以更低 token 成本和更短延迟保持组件白名单一致；研发团队免去为每种回答手写固定模板与流式 JSON 容错解析。
- **典型场景**：对话式数据分析与 BI 仪表盘、客服与业务办理中的动态表单、电商商品与价格对比页、按预设版式生成可导出 HTML 邮件，以及随任务阶段切换界面的多智能体工作台。

## Coding Agent 集成现状与终端用户边界

仓库内虽然提供给 Claude Code、Codex、Cursor、Copilot 安装的 Agent Skill（`thesysdev/skills`），该技能用于辅助开发者搭建 OpenUI 应用本身。针对“让 coding agent 直接吐出更好看页面”这一诉求，官方已给出三类浏览器外壳集成：

- **Pi Harness**（`examples/harnesses/pi`，仓库推荐示例）：将 `@earendil-works/pi-coding-agent`（保留 `read` / `bash` / `edit` / `write` 本地仓库工具）接入本地 Next.js 网页前端，在浏览器对话并实时渲染目录摘要卡片与工具卡片。
- **Grok Build**（`examples/harnesses/grok-build`）：将 Grok Build 编程会话接入 OpenUI Cloud 做可视化渲染。
- **OpenClaw OS 插件**（`@openuidev/openclaw-os-plugin`）：将 OpenClaw 文本对话流替换为即时渲染的交互应用、图表与表格工作区。

**终端使用边界**：OpenUI 渲染器依赖浏览器与前端框架，无终端 TUI 渲染能力。适合愿意将 coding agent 协作整体迁入浏览器工作台的用户；若坚持留在终端写代码、仅偶尔需要生成独立讲解页或报告页，为之维护常驻前端渲染壳与组件白名单过于沉重，直接生成单个独立 HTML 文件更轻快。

> **Status: Outdated** (2026-12-25)
> 「无终端 TUI 渲染能力」仅适用于官方包清单，不再适用于整个生态：2026 年 12 月已出现多个第三方 OpenUI Lang 终端渲染器，包括 `openui-terminal 0.1.0`（`2026-12-10`，OpenTUI，独立聊天宿主，自称覆盖 `82` 个标准组件）、`openui-textual 0.1.0a1`（`2026-12-11`，Python/Textual）、`jaywon111/openui-tui`（Ink）及 OpenCode 只读围栏插件 `arjuns-sics/opencode-openui-tui`（不支持表单、按钮与动作）。但它们多为独立聊天壳或只读子集且未经独立测试，尚不能作为既有终端 coding agent 的开箱双向交互方案。

## See Also

- [Generative / Agentic UI 流派全景与宿主选型边界](generative-ui-schools-and-host-landscape.md) — OpenUI Lang 在六大流派中的位置与跨宿主对照
- [终端 Coding Agent 富 UI 能力对比：OMP 与 OpenCode TUI](terminal-coding-agent-rich-ui-omp-vs-opencode.md) — OpenCode 拒绝接入 OpenUI TUI 与社区只读插件的边界
- [AG-UI 协议与生态](../ag-ui/ag-ui-protocol-and-ecosystem.md) — OpenUI 的 LangChain/LangGraph 集成经 AG-UI 协议流式传输。
- [视觉人机交互全景](visual-canvas-interaction-landscape.md) — 共享视觉工作面的分级分类与工具选型。
