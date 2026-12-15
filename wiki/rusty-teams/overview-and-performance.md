# Rusty Teams：架构、功能对齐与性能边界

> Sources: danieldaeschle/rusty-teams (README, ROADMAP, Releases, issues #428/#75/#359/#628, PR #635), 2026-12-15; Windows Latest, 2026-06-11
> Raw: [repo-readme-roadmap-and-releases](../../raw/rusty-teams/2026-12-15-repo-readme-roadmap-and-releases.md); [performance-issues-and-teams-ram-baseline](../../raw/rusty-teams/2026-12-15-performance-issues-and-teams-ram-baseline.md)
> Updated: 2026-12-15

## Overview

Rusty Teams（`https://github.com/danieldaeschle/rusty-teams`）是一个非官方、MIT 协议的 Microsoft Teams 原生桌面客户端，使用 Rust 与 GPUI 编写，支持 Windows、Linux 和 macOS 三个平台。截至 2026-12-15，项目建仓于 2026-10-07，拥有 1435 star、174 fork，最新稳定版为 `v0.9.0`（2026-12-14）。其仓库 `ROADMAP.md` 自报功能对齐率为 87 %（132 项中 103 项完成、23 项部分完成、6 项缺失），聊天与频道主体能力已覆盖，通话与会议对齐率为 63 %；内存占用明显依赖各平台隐藏浏览器的 park 与 sleep 策略，目前没有同环境 CPU 或启动速度基准。

## 架构与工作原理

Rusty Teams 并非完全脱离浏览器的纯协议实现，而是通过后台隐藏的 Teams 网页会话（`teams.cloud.microsoft`）完成登录与续期，再由 Rust 原生接管数据同步与通话：

- **会话与认证**：Windows 使用内嵌 WebView2，Linux 与 macOS 启动独立配置文件的无头浏览器（Chromium 系走 CDP，Firefox 系走 WebDriver BiDi）。脚本 `crates/session/assets/fetch.js` 从页面的 MSAL 缓存读取并刷新 token。客户端不接触账号密码；access token 只保存在内存中且不写日志，MSAL 缓存留在浏览器配置目录，其缓存密钥 cookie 保留 90 days（`crates/session/src/msal_key.rs`）。Google Calendar 刷新令牌存入操作系统钥匙串。
- **原生数据与媒体链路**：启动时直接从本地 SQLite 缓存渲染界面；`core` 通过 Microsoft Graph delta 查询同步聊天与频道，经聊天服务（`ic3`）同步置顶与文件夹；`chatsvc` 维护 Trouter 实时通道；本地 FTS5 索引负责离线全文搜索；`calling` 使用原生 `libwebrtc` 处理音视频与信令。
- **本地 Agent 集成**：内置可选的本地 MCP server（默认关闭，默认端口 40615），允许本地 coding agent 读取用户授权的聊天并提出回复或表情建议，但发送动作由用户确认执行。

因为复用 Teams 网页版私有 API，微软随时可能调整接口导致客户端失效。

## 功能覆盖与边界

根据 `ROADMAP.md` 统计，整体对齐率为 **87 %**（103 done、23 partial、6 missing，共 132 项，partial 按半数计分）：

| 功能区 | 对齐率 | Done | Partial | Missing |
|---|---|---|---|---|
| Chat list | 100 % | 10 | 0 | 0 |
| Writing | 100 % | 15 | 0 | 0 |
| Message actions | 100 % | 5 | 0 | 0 |
| Channels | 100 % | 7 | 0 | 0 |
| Notifications | 100 % | 9 | 0 | 0 |
| Search and navigation | 100 % | 6 | 0 | 0 |
| Presence and people | 100 % | 4 | 0 | 0 |
| Look and settings | 100 % | 5 | 0 | 0 |
| Reading | 98 % | 19 | 1 | 0 |
| Sign-in and app | 94 % | 7 | 1 | 0 |
| Calls and meetings | 63 % | 17 | 20 | 6 |

- **6 项缺失功能（全部位于 Calls and meetings）**：控制权转让（Give and take control）、主持人侧分组讨论室（Breakout rooms organizer）、合并通话（Merge calls）、会议信息中的拨入号码（Dial-in numbers）、字幕中隐藏本人姓名（Hide my name in captions）、端到端加密 1:1 通话（End-to-end encrypted 1:1 calls）。
- **20 项 Partial 的主要限制**：多处实现尚未与第二人真机联调（如 1:1 来电振铃与接听、群呼、真实摄像头下的背景分割与画面效果、部分日历与访客组织通知路径）。
- **明确排除范围（Out of scope）**：个人应用栏、会议内 Copilot 与智能纪要、Teams Premium 特性（翻译字幕、水印、E2EE 会议等）、Teams Phone 电话系统（拨号盘、语音信箱、队列等）、PowerPoint Live、投票/Q&A、白板编辑、Live Share、会议应用、Together mode、Webinars 与 Town halls。

以上对齐率由作者在 `ROADMAP.md` 中自报，尚未经独立逐项实测复核。

## 平台支持与分发产物

`v0.9.0`（2026-12-14）为三平台均提供了预构建安装包：

| 平台 | `v0.9.0` 预构建产物 | 登录机制 | 托盘与更新 |
|---|---|---|---|
| Windows | `.exe`（x64、ARM64，含 `.sig`） | 内嵌 WebView2，支持系统单点登录 | 系统托盘；后台下载并在空闲时重启更新 |
| Linux | 裸二进制、`.tar.gz`、AppImage、deb、rpm、Arch `pkg.tar.zst`、Flatpak | 无头浏览器；Chromium 下可通过 Intune broker 或 Himmelblau 走设备 SSO | StatusNotifierItem（KDE 原生、GNOME 需 AppIndicator）；`~/.local` 安装版更新前询问，Flatpak 不检查；Wayland 共享屏幕走 ScreenCast portal |
| macOS | `macos-arm64.zip`（`.app`，Apple Silicon，macOS 14+） | 无头浏览器 | 菜单栏图标；更新时打开 Release 页面 |

Intel Mac 在 `v0.9.0` 中没有预构建包，需按 `scripts/build-macos.sh`（设置 `MACOS_TARGET=x86_64-apple-darwin`）自行从源码构建。

## 内存、CPU 与速度边界

仓库没有发布与官方 Teams 的同环境对照跑分。结合 `issue #428`、`PR #635` 与外部实测，可核对的数据点如下：

| 客户端与运行状态 | 实测或分析内存 | 来源与条件 |
|---|---|---|
| 官方 Microsoft Teams（Windows 空闲） | 963 MB（8 个 WebView2 进程）；通话时升至 2 GB | Windows Latest（2026-06-11），32GB 内存 Windows PC，商店新版空白账号 |
| Rusty Teams（Windows 空闲） | WebView2 空闲 60 s park、180 s 后关闭控制器至 0 MB，按需重建；Rust 主进程自身占用未公布 | `issue #428` 代码分析 |
| Rusty Teams（Linux + Chromium，park 后） | 200–350 MB（浏览器进程不退出） | `issue #428` 代码分析（ADR 0022） |
| Rusty Teams（macOS `0.9.0`，未 park） | 1,311 MB（其中 Teams 渲染进程 695 MB） | `issue #428` 实测（macOS 27.2，Brave，挂机 16 h） |
| Rusty Teams（macOS，开启 park 后） | 379–454 MB | `issue #428` 与 `PR #635`（76 minutes 观测；PR 于 2026-12-15 合入 `main`，未进 `v0.9.0`） |

- **无头浏览器驻留根因（`issue #428`）**：登录后会重载完整 Teams SPA，且 Linux/macOS 的 `Watchdog` 每 500 ms 轮询并在浏览器退出时立即拉起，缺少 Windows WebView2 的两阶段 Sleep 回收；AMS 图片上传下载、部分 token 路径仍会触发页面 fetch，导致休眠被打断。`PR #635`（ADR 0042）已为 macOS Chromium 工作账号补上 park，但尚未覆盖 Firefox、Personal 账号与浏览器彻底休眠。
- **CPU 与启动速度**：README 仅作定性描述（GPU 渲染、从本地缓存直启无转圈），没有量化 CPU 或启动耗时数据。已知性能问题包括 `issue #75`（macOS 视频通话与屏幕共享卡顿并引起 MacBook Air 降频，状态为 CLOSED 且标记 `changes requested`）、`issue #359`（Linux 摄像头背景合成仍在 CPU 执行）以及 `issue #628`（侧栏滚出本地缓存的约 50 条会话后，拉取 API 历史列表耗时数秒）。

以上内存数字来自不同硬件与测试条件下的独立观测，不能直接折算为统一比例；Windows 的 0 MB 仅指 WebView2 休眠释放的浏览器内存，不含 Rust 进程本身。
