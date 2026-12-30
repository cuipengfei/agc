# Mira 与 Antumi 核验及与 Orca、T3 Code 四方横评

> Sources: GitHub 实查 mirasim-ai、flyhero/antumi、stablyai/orca 与 pingdotgg/t3code（2026-12-30）；mira.pro 官网与 Mira-0.0.940-linux-amd64.deb 拆包核验（2026-12-30）；公众号 JavaGuide Mira 实测文（2026-12-30）
> Raw: [Mira GitHub、定价隐私、实测与 deb 元数据](../../raw/agent-development-environments/2026-12-30-mira-github-pricing-privacy-and-deb-metadata.md); [Antumi 仓库、三层架构与发布包](../../raw/agent-development-environments/2026-12-30-antumi-github-architecture-and-releases.md); [Orca 与 T3 Code 2026-12-30 星数与发布包快照](../../raw/agent-development-environments/2026-12-30-orca-t3code-stars-and-release-sizes.md)
> Updated: 2026-12-30

## Overview

2026-12-30 对两款新近受关注的多 Agent 工作台 **Mira**（原 Mirasim，闭源商业客户端）与 **Antumi**（`flyhero/antumi`，AGPL-3.0 开源）做了一手源码/安装包拆解，并与已有参照 **Orca**（MIT，225,152 stars）和 **T3 Code**（MIT，117,909 stars）横向对照。经实拆 `Mira-0.0.940-linux-amd64.deb` 元数据确认，**四家全为 Electron 桌面壳**；安装包体积与功能膨胀呈明显反比。按大佛爷检测三档定性：T3 Code 与 Orca 属「真工具」，Mira 与 Antumi 均属「窄前提真货」——前者带明显平台抽租与概念包装倾向，后者则是开源快跑导致的功能大杂烩与跨平台工程欠债。

## 四方核心对比（2026-12-30 快照）

| 维度 | Mira（v0.0.940） | Antumi（v2026.12.2） | Orca（v1.4.327） | T3 Code（v0.1.18） |
| --- | --- | --- | --- | --- |
| 开源与协议 | 客户端闭源；`mirasim-ai` 仅 4 个外围公开仓 | AGPL-3.0 开源（1,638 stars） | MIT 开源（225,152 stars） | MIT 开源（117,909 stars） |
| 账号与商业模式 | 本机免费但首屏强制登录；空间订阅 + $10–$1,000 Token 转售 | 零官方账号，不转售额度 | 零 Token 转售 | 零 Token 转售 |
| 桌面壳与安装包 | Electron（deb 112.6 MB / AppImage 149.0 MB / 解包约 349 MB） | Electron（deb 127.1 MB / AppImage 183.0 MB / Win 169.3 MB） | Electron（deb 250.1 MB / AppImage 333.5 MB / Mac 319.6 MB） | Electron（deb 214.7 MB / AppImage 255.6 MB / Win 415.7 MB；可纯 Web） |
| 交互核心 | 双轨：11 个原生 CLI 窗格 + Mira Bot 派活审批卡片 | daemon 跑 headless stdio 聊天流 + 多号自动切额 + IM 遥控 | 真 xterm.js 终端 + Monaco + Design Mode + 行内 diff 批注 | 瘦客户端控制面 + 独立 worktree + 一键 diff/PR |
| 膨胀类型 | 商业平台 / 超级应用型膨胀 | 厨房水槽式功能失控 + 欠债 | 二进制最重但功能内聚 | 概念最克制（仅打包税重） |
| 大佛爷定性 | 窄前提真货（大佛爷化明显） | 窄前提真货（工程欠债非权谋） | 真工具（逼近重型 IDE 边界） | 真工具（最反大佛爷） |

## Mira：闭源 Electron 壳、Bot 总管叙事与商业边界

- **闭源与 Electron 坐实**：`mirasim-ai` 组织下只有 `computer-use`（Apache-2.0，11 stars）、`mira-plugins`（MIT，2 stars，3 个官方插件里含桌宠 `tuanzi-pet`）、`skills`（0 stars）与 `.github`。通过 HTTP `Range` 请求拉取 `Mira-0.0.940-linux-amd64.deb` 前 128 KB 解出 `control.tar.gz`，`md5sums` 直接列出 `opt/Mira/LICENSE.electron.txt`、`LICENSES.chromium.html`、`chrome-sandbox`、`resources/app.asar`、`node-pty` 与原生屏幕/键鼠辅助程序（`mirasim-hands`、`mirasim-screen`），`Installed-Size` 为 356993 KiB（约 349 MB）；`control` 里写的 `Homepage`（`github.com/mirasim-ai/mirasim`）在公开组织下并不存在。
- **工作流与硬限制**：底层支持 11 个原生 CLI 在独立 worktree 并行，但官网主推的 **Mira Bot**（AI 项目经理拆单、派给角色助手并推审批卡片）据 Quickstart 明确只驱动 Claude Code 与 Codex。即便在本机 $0 使用自带账号，第一屏也要求登录 Mira 账号。Space Plus（$19+/空间/月）提供的 Seatbelt / bubblewrap 权限隔离**不支持 Windows**。
- **隐私与商业风险**：隐私 FAQ 披露默认存在本地元数据记录与 analytics（需设 `MIRASIM_RECORD=0` / `~/.mirasim/capture.off` 与 `MIRASIM_ANALYTICS=0` 关闭），并记载了 2026-08 内测促销因套利者滥用而临时收紧规则道歉、以及 2026 年中卸载误删共享 Skills 目录的历史事故。官网主页标语喊 "At 100x throughput"，自评对比页给自己和 Orca 打 6 : 1、和 T3 Code 打 7 : 1。推断（best guess）：宣称最高便宜 5 倍的折价 Token 包高度依赖补贴或渠道套利窗口，稳定性不如直连上游订阅。

## Antumi：开源多号切额真痛点 vs 功能失控与跨平台欠债

- **真实工程价值**：2026-09-25 建仓，AGPL-3.0 开源、零官方账号、不转售额度。最贴合重度订阅用户的能力是**多账号剩余额度可视 + 撞限流自动切号与预约恢复**；架构上拆分 `desktop` / `core` / `daemon` 三层，重启界面不中断长任务。
- **交互取舍与功能失控**：Agent CLI 在 `daemon` 下走 **headless stdio pipes** 转成聊天流（独立终端面板才用 `node-pty`），方便手机与微信/飞书同步，但牺牲了原生终端 TUI 操控质感。仓库三个月铺出 10 个 monorepo package（含鸿蒙手机未签名 `.hap` 与鸿蒙 PC）、50 多篇文档，塞入悬浮桌面宠物（`PET_COMPANION.md`）和每日签到插件框架（`PLUGIN-CHECKINS-PLAN.md`，首版已合入 `packages/core/src/plugin-checkins.ts`，社区已出现 `antumi-plugin-doubao`）。
- **Windows 欠债与 WSL 适用范围注记**：`docs/ARCHITECTURE.md` 第 10 节坦承 Windows 端虽有单元测试，但**未在 Windows 实机完整验证、无 Windows CI、无代码签名、named pipe 缺 ACL**。关于 WSL，README 写明「Agents can also run in WSL」（在 WSL 内运行 agent），而 `ARCHITECTURE.md` 第 10 节标注「未实现」的是 `WSL.md` 设计的「后端跑在发行版里、Windows 只留界面」双端分离架构——两者描述不同运行形态，属适用范围边界，不构成事实冲突。

## 闭源桌面包验壳方法论

针对不在 GitHub 公开源码的 Linux 桌面软件，无须下载完整百兆安装包：对 `.deb` 发一次 `Range: bytes=0-131071` 请求即可取到 `ar` 归档头部的完整 `control.tar.gz`，直接读出 `control` 依赖链、`Installed-Size` 与 `md5sums` 中的框架和二进制清单。

## Windows + WSL2 选型结论与翻转条件

对于熟练使用原生 CLI / 终端工作流的 Windows + WSL2 单人开发者，现阶段 **Mira 与 Antumi 均不建议引入**（Mira 权限隔离不支持 Windows 且强绑定账号与闭源壳；Antumi 的 Windows 未实机验证且双端 WSL 架构未实现）。需要 GUI 壳补位时，多 worktree 并行 + 手机审批优先 **T3 Code**（在 WSL2 直接跑 `t3` CLI + 浏览器，可省去 415.7 MB Windows 安装包）；重度前端视觉验收与行内 diff 批注选 **Orca**。

- **改用 Mira 的翻转条件**：团队包含非终端用户（PM / 运营 / 设计）需在同一协作空间审批卡片，或明确接受规则变动风险短期使用其折价 Token 包。
- **改用 Antumi 的翻转条件**：同时维护多个 Claude / Codex 付费号、频繁被限流打断急需自动切号续跑，且切至 macOS / 原生 Linux，或等上游补齐 Windows 真机 CI 与双端 WSL 架构。
- **可脱离壳直接借鉴的机制**：Antumi 将长任务进程托管在独立 `daemon` 与按限流窗口自动轮换账号的思路。

## 证据边界

- 以上体积与技术栈结论来自 2026-12-30 发布包、元数据、源码与官方文档，未在 Windows / WSL2 实机安装并采集 Mira 与 Antumi 的常驻内存（RSS）与启动耗时。
- Mira 折价 Token 稳定性与大佛爷定性属基于商业模式与历史公告的工程评估，不是独立财务审计。

## See Also

- [T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界](t3code-orca-herdr-run-surfaces.md)
- [Orca 的实现构成与发行物关系](orca-codebase-and-distribution.md)
- [Herdr、Orca 与 Multica：定位、用户画像与开箱真实功能差距](herdr-orca-multica-comparison.md)
- [HumanLayer 协作工作台：多机 daemon 与 WSL2 试用](humanlayer-collaboration-workspace.md)
- [多 Agent 黑板交接、反编排论点与基础软件信任瓶颈](../harness-engineering/blackboard-handover-and-verification-bottleneck.md)
