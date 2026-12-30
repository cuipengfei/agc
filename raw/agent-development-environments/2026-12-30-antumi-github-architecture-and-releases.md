# Antumi（flyhero/antumi）：仓库元数据、三层架构、功能扩展与发布包核查（2026-12-30）

> Source: GitHub https://github.com/flyhero/antumi （README.md、docs/ARCHITECTURE.md 第 1/4/10 节、docs/PET_COMPANION.md、docs/PLUGIN-CHECKINS-PLAN.md、packages/desktop/package.json、Releases）及 https://github.com/flyhero/antumi-plugins 、https://github.com/123ewk/antumi-plugin-doubao ；官网 https://antumi.top
> Collected: 2026-12-30
> Published: 2026-12-30

## 仓库元数据与开源边界

- 仓库：flyhero/antumi（主页 https://antumi.top ），创建于 2026-09-25，语言 TypeScript，协议 AGPL-3.0（AGPL-3.0-only）。
- 2026-12-30 快照：1,638 stars，234 forks，102 open issues，最近推送 2026-12-30。
- 官方插件仓：flyhero/antumi-plugins（Apache-2.0，1 star，7 forks）。社区插件示例：123ewk/antumi-plugin-doubao（MIT，1 star，Windows 豆包每日签到插件）。
- 商业与账号边界：纯本地运行，零官方账号，不转售模型额度，直接读取本机 CLI 订阅凭据、API Key 或 CC Switch 配置。

## 架构与核心功能（docs/ARCHITECTURE.md）

- 三层本地进程架构：
  1. desktop：Electron + React + xterm.js + CodeMirror 6 + playwright-core + 内置 WebContentsView 浏览器（packages/desktop/package.json 运行依赖含 playwright-core，devDependencies 共 55 个，含 dev:pet 脚本）。
  2. core：纯 Node 服务，通过本机 WebSocket JSON-RPC 2.0（127.0.0.1 + token）与 desktop 通信；维护 ~/.antumi/antumi.db（SQLite）任务/会话库与 MCP server。
  3. daemon：纯 Node 进程宿主，通过 Unix socket / named pipe 的 NDJSON 与 core 通信；桌面或 core 重启时不中断任务。Agent CLI 运行在 headless stdio pipes 上（转成结构化聊天流），独立终端面板才走 node-pty。
- Monorepo 共 10 个 package：core、daemon、desktop、dsh-runtime、harmony-pc、harmony、mobile、plugin-sdk、protocol、pty-ohos；docs/ 下超过 50 篇功能文档。
- 核心工作流能力：支持 Claude Code、Codex 及另外 22 个 coding agents；多账号剩余额度可视、撞限流自动切号与预约恢复；每任务独立 Git worktree、plan 审批与 diff 检查器；3 种多 Agent 协作模式（@ 委派、lead+dev+reviewer 角色团队、2–5 agent 只读群聊）；Issue 自动化（GitHub、Jira、Linear、禅道）；IM 问答机器人（Slack、飞书、Lark、钉钉、企微）；手机远程配对（LAN、Tailscale、自建桥、个人微信）；SSH 远程执行。

## 外围扩展功能（桌宠与签到插件）

- 宠物工作伴侣（docs/PET_COMPANION.md）：支持应用内、独立桌面悬浮窗（支持 Windows、macOS、Linux X11，Wayland 退回应用内）与关闭三档；支持贴边迷你模式、多显示器位置记忆，点击/悬停打开工作状态 HUD。
- 每日签到插件（docs/PLUGIN-CHECKINS-PLAN.md，2026-12-22 评审修订稿）：通用插件机制首版已实现，代码入口在 packages/core/src/plugin-checkins.ts；日期按本机时区与厂商 serviceDay 校验并在当天最后两分钟暂停领取。

## Windows 与 WSL 运行形态说明（原文摘录）

- README.md Windows 下载行原文：windows-x64.exe. Agents can also run in WSL (链接至 docs/GETTING-STARTED.en.md#projects-and-agents-live-in-wsl-windows)。
- docs/ARCHITECTURE.md 第 10 节「已知限制与下一步」原文：
  - WSL：后端跑在发行版里、Windows 只留界面，设计见 WSL.md，未实现。
  - Windows：代码按 Windows 写好了，也有单元测试，但还没在 Windows 实机上验证过，也没有 Windows CI 和代码签名，应用内更新也没在实机上试过；named pipe 没有设 ACL；「用…打开」的应用列表只有 macOS 有。
- 注：README 所指「agent 可在 WSL 里跑」与 ARCHITECTURE 第 10 节所指「后端跑 WSL、Windows 只留界面」双端分离架构属于两种不同运行形态。

## 发布包体积（2026-12-30）

- 桌面版 v2026.12.2（2026-12-30）：Antumi-2026.12.2-linux-amd64.deb 为 127.1 MB；Antumi-2026.12.2-linux-x86_64.AppImage 为 183.0 MB；Antumi-2026.12.2-macos-arm64.dmg 为 186.7 MB；Antumi-2026.12.2-macos-x64.dmg 为 192.3 MB；Antumi-2026.12.2-windows-x64.exe 为 169.3 MB。
- 移动端：Android mobile-v0.2.8（arm64-v8a / armeabi-v7a APK）；HarmonyOS harmony-v0.3.5（未签名 .hap，需自签）；iOS TestFlight 测试版；HarmonyOS PC 需源码构建；支持 Web 访问。
