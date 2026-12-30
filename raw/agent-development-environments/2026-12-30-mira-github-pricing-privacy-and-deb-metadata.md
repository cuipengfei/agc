# Mira（原 Mirasim）：GitHub 组织、官网定价隐私、JavaGuide 实测与 deb 元数据核查（2026-12-30）

> Source: GitHub 组织 https://github.com/mirasim-ai ；官网 https://mira.pro 、https://mira.pro/zh/pricing 、https://mira.pro/writing/mira-security-privacy-and-faq 、https://mira.pro/docs/zh/quickstart 、https://mira.pro/compare/zh/orca 、https://mira.pro/compare/zh/t3-code 、https://mira.pro/install.md ；CDN https://cdn-assets.mirasim.ai/mirasim/releases/v0.0.940/ ；公众号 JavaGuide 实测文 https://mp.weixin.qq.com/s?__biz=Mzg2OTA0Njk0OA==&mid=2247558057&idx=1&sn=1c8a190e7aab40c6763d2bad4654d64a
> Collected: 2026-12-30
> Published: 2026-12-30

## 身份与 GitHub 开源边界

- Mira 由 Mirasim, Inc. 运营，2026-12-02 从 Mirasim 更名为 Mira（2026 年 12 月 Product Hunt #1 Product of the Day）。
- 桌面端与移动端客户端闭源，安装包经官方 CDN 分发（版本 v0.0.940），不在 GitHub Releases 发布；mira-pro 组织返回 404。
- 官方 GitHub 组织 https://github.com/mirasim-ai （创建于 2026-07-02）仅含 4 个外围公开仓库：
  1. mirasim-ai/computer-use：Apache-2.0，11 stars，1 fork，5 open issues，TypeScript，最近推送 2026-12-30；开源 MCP server（@mirasim/computer-use），经无障碍树驱动浏览器、macOS 与 Electron 应用。
  2. mirasim-ai/mira-plugins：MIT，2 stars，1 fork，JavaScript，最近推送 2026-12-28；含 3 个官方示例插件（mindmap-viewer、video-studio、桌宠 tuanzi-pet）及开发模板。
  3. mirasim-ai/skills：未标协议，0 stars，最近推送 2026-12-08；含 1 个 skill（demo-video）。
  4. mirasim-ai/.github：0 stars，组织简介文档。

## 官网交互模式、定价与隐私边界

- 并行原生 CLI：本地在隔离 Git worktree（~/mirasim-worktrees，配置位于 ~/.mirasim）并行运行 11 个未魔改原生 CLI：Claude Code、Codex、Kimi Code、DeepSeek Harness（DSH）、Pi、Antigravity、Qwen Code、ZCode、Grok Build、OpenCode、CodeBuddy Code。
- 两种主界面模式（左栏在「消息」与「会话」之间切换）：Session 模式自己指挥 11 个 CLI；Bot 模式由 Mira Bot 拆分跨项目任务、派给自定义角色助手、触发独立 review 并以审批卡片推给用户（待你过目）。Quickstart 明确写明：Mira Bot 底层仅使用 Claude Code 或 Codex 干活。
- 登录门槛：Quickstart 第一屏强制账号登录（Apple、GitHub、Google、X、通行密钥或邮箱），即使仅在本机运行自带账号也要先完成登录。
- 扩展与平台能力：支持一键导入 Orca、T3 Code、Conductor、Cursor 与 CC Switch 配置；预览圈评论；多人共享会话（消息带发送人名字）；35 个平台实时外部数据（128 个接口免配 API Key）；自定义 Space Apps 侧栏小工具；原生 iOS / iPadOS / Android App 与 Chrome 扩展。
- 定价方案（mira.pro/zh/pricing）：Free $0（本地自带账号/API/Ollama/mlx-lm、11 个 agent、多端同步、本地协作最多 3 人）；Personal Plus $19/月（35 平台实时数据、10 台个人机器组网、10 credits/月、Token 包 +50% 加赠）；Space Plus $19+/空间/月（6 席位，加席 $6/席，含 macOS Seatbelt 与 Linux bubblewrap+socat+setpriv 工作区权限隔离，Windows 不支持该隔离）；Cloud Space $49+/月；Enterprise $30+/席/月（SSO、SCIM、审计日志、私有化部署）。
- Token Packs / 额度转售：$10 至 $1,000（$1 等于 1 credit，有效期 6 个月），官网宣传「日子不便宜，Token 可以便宜 5 倍」，宣称 Claude Opus 5.5 / Sonnet 5.5 用量 2 倍、GPT 限时 5 倍用量，配 MIRA1111 买一送一等促销。
- 隐私与历史事故（mira-security-privacy-and-faq）：本地自带账号路径宣称不经过 Mira 额度中转也不用于模型训练；本地默认开启元数据记录与 analytics，需通过 MIRASIM_RECORD=0（或 touch ~/.mirasim/capture.off）与 MIRASIM_ANALYTICS=0 关闭。FAQ 公开披露两起历史事件：2026-08 内测促销因套利者滥用导致临时收紧规则并公开道歉；2026 年中一次卸载 bug 误伤共享 Skills 目录（后已隔离）。
- 官网营销与自评对比：主页标语 "Build anything with anyone. At 100x throughput."（交付快 100 倍）、"50 条指令连着下，Mira Bot 分给 12 位助手同时做"；compare/zh/orca 自评 Mira 6 : 1 胜 Orca（2026-12-20 核查），compare/zh/t3-code 自评 Mira 7 : 1 胜 T3 Code。
- JavaGuide 实测文补充（2026-12-30，作者小 G，5,942 字，17 张截图）：作者在 3 个开源项目用 Mira Bot（跑 Codex + GPT-6.3 Astra）一键配齐 5 位角色助手（技术负责人默认只审不改、Java 开发跑 ZCode + GLM-5.3 Flash、前端开发、写文档、技术绘图师），并在「你的规矩」限定核心逻辑/并发/数据一致性改动必须经技术负责人独立复核。

## v0.0.940 安装包体积与 deb 拆包核验

- CDN 安装包体积（v0.0.940）：Mira-0.0.940-arm64.dmg 为 112.1 MB；Mira-0.0.940-linux-x86_64.AppImage 为 149.0 MB；Mira-0.0.940-linux-amd64.deb 为 112,598,520 bytes（约 112.6 MB）。
- 通过 HTTP Range（bytes=0-131071）抓取 Mira-0.0.940-linux-amd64.deb 头部，提取 control.tar.gz（5,640 bytes）核验结果：
  - control 字段：Package 为 mirasim，Version 为 0.0.940，License 为 unknown，Architecture 为 amd64，Installed-Size 为 356993 KiB（约 348.6 MB / 349 MB）。
  - Depends：libgtk-3-0, libnotify4, libnss3, libxss1, libxtst6, xdg-utils, libatspi2.0-0, libuuid1, libsecret-1-0（标准 electron-builder 依赖）。
  - Recommends：libappindicator3-1, tesseract-ocr, tesseract-ocr-chi-sim, tesseract-ocr-jpn。
  - Homepage：https://github.com/mirasim-ai/mirasim#readme （实际 mirasim-ai 组织下不存在该公开仓库）。
  - md5sums（共 91 个文件）：明确包含 opt/Mira/LICENSE.electron.txt、opt/Mira/LICENSES.chromium.html、opt/Mira/chrome-sandbox、opt/Mira/chrome_crashpad_handler、opt/Mira/icudtl.dat、opt/Mira/libffmpeg.so、opt/Mira/resources/app.asar、opt/Mira/resources/native/node-pty/lib/unixTerminal.js、opt/Mira/resources/native/mirasim-hands、opt/Mira/resources/native/mirasim-screen 及内置浏览器扩展（opt/Mira/resources/gui/extension/manifest.json）。
