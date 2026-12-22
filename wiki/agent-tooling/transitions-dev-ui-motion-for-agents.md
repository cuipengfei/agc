# Transitions.dev：面向 Coding Agent 的 Web UI 动效配方库与工具套件

> Sources: `Jakubantalik/transitions.dev` 仓库与 `skills/transitions-dev/SKILL.md`, 2026-12-22; `transitions.dev` 官网（`pro.html`、`agent.html`、`mcp.html`）, 2026-12-22
> Raw: [Transitions.dev: UI Motion Library, Agent Skills, Motion Agent, Refine, and MCP](../../raw/agent-tooling/2026-12-22-transitions-dev-motion-library-and-agent-suite.md)
> Updated: 2026-12-22

## Overview

**Transitions.dev**（`Jakubantalik/transitions.dev`，官网 `https://transitions.dev/`，2026-12-22 快照 `7,299` stars / `351` forks）由捷克独立产品设计师兼工程师 Jakub Antalik 维护，是一套专门改善 AI 生成 Web 界面“动效突兀、塑料感重”问题的 CSS 过渡配方库与 coding agent 工具套件。仓库已从早期静态展示站演进为五块产品能力，涵盖纯 CSS 配方库、4 套 Agent Skills、本地动效评分扫描器、浏览器实时调优面板与托管 Builder/MCP。

## 五块核心能力（含 README 与现状口径核对）

仓库 `README.md` 仍停留在早期 `12` 个展示条目与 `18` 份参考文件的描述，实际代码库与官网（`skills/transitions-dev/SKILL.md`、`pro.html`）已扩展至 `66` 个过渡（`51` 免费 + `15` Pro）：

1. **纯 CSS 动效配方库（`51` 免费 + `15` Pro）**：每个配方带 `:root` 语义 CSS 变量、`t-*` 命名空间隔离与 `@media (prefers-reduced-motion: reduce)` 无障碍保护，无框架运行时依赖。免费 51 项除弹窗、抽屉、下拉、卡片缩放、数字滚筒、列表增删与表格排序外，还包含专门面向 AI 应用的 `thinking-states`、`reasoning-stream`、`streaming-text`、`matrix-loader`、`skeleton-reveal` 与 `shimmer-text`。支持复制或通过 `npx transitions-dev add <name>` 拉取（Pro 配方经免密码浏览器设备流登录后获取 CSS + React 版本）。
2. **可安装 Agent Skills（`npx skills add Jakubantalik/transitions.dev`）**：包含 `transitions-dev`（51 免费配方与“先匹配可见控件再匹配动作动词”的决策规则）、`transitions-ds`、`transitions-polish` 以及 `transitions-ui-generation`（零依赖运行时，让任意组件、大标题或图片以点线框描边、字形轮廓、半调网点或 `transform` 变形呈现出“正被 AI 实时生成”的视觉效果），直接服务 Claude Code、Cursor、Codex 等宿主。
3. **Transitions Motion Agent（`npx transitions-agent`，Beta）**：先以本地确定性规则扫描源码（不调 LLM、不需账号），给出 `0` 到 `100` 的动效评分并逐行指出问题（如无过渡直接闪现的弹窗）与对应修复配方；接入 AI 后支持小修（Polish）与基于 Pro 配方库的整套重写（Revamp，属 Business 档含每月 `200` 次托管修复），并可配 GitHub Actions（`agent/action.yml`）审查 PR。
4. **Refine 实时调优面板（`npx transitions-refine live`）**：无需 `npm install` 或手动改源码，直接向本地运行页面注入时间轴与 Refine 侧栏，点击即可经本地中继让 Cursor CLI（`--llm`）或 IDE 内 agent 生成符合规范的实时可逆 CSS/Motion 修改，结束后用 `stop` 移除注入脚本。
5. **托管 Builder 与远程 MCP（Pro / Business）**：官网 Builder 按提示词或截图生成交互组件（免费层 `$0/mo` 含 `100` 次月度额度与免费库）；远程 MCP 端点 `https://api.transitions.dev/ui/mcp`（HTTP 传输，需 Pro/Business 登录）将 Builder 能力直接暴露给 Claude Code、Codex 与 Cursor。

## 适用对象、收益与商业/授权边界

- **适用人群与收益**：依赖 coding agent 写 Web 前端但缺专职动效设计师的独立开发者与小团队，以及做 AI 聊天/Agent 工作台的 Web 工程师。核心收益在于用零运行时负担的纯 CSS 规范替代 AI 随机生成的统一缓动，同时具备事前喂 skill、事后静态打分加浏览器现场微调的完整链路，且免费层覆盖面宽（51 过渡 + 4 套 skill + 本地扫描与 Refine）。
- **不适用范围**：仅覆盖 Web 微交互（CSS / React / TypeScript / Next.js），不服务原生桌面/移动端框架，也不替代复杂物理手势或 Canvas/WebGL 动画引擎。
- **双轨授权与单人运营边界**：CLI、Motion Agent、Refine 工具代码采用 **MIT**；动效库与 skill 本体为定制商业友好条款——允许在无限个人与商业项目中修改商用，但**禁止将库本身重新打包为竞品动效库再分发**。项目由作者以捷克个体经营形式单人维护，文档更新节奏略滞后于产品本体，宜作为轻量配方工具即拿即用。

## See Also

- [OpenUI：流式生成式界面框架与 Coding Agent 适配边界](../agent-interaction/openui-generative-ui.md)
- [Anomaly Rune：面向 Agent 验收的 Rust GPU 跨平台原生 UI 框架](../opencode/anomaly-rune-native-ui-framework.md)
