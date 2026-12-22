# Anomaly Rune：面向 Agent 验收的 Rust GPU 跨平台原生 UI 框架

> Sources: `anomalyco/rune` 仓库文档（`README.md`、`PLAN.md`、`ELECTRON.md`、`crates/rune/README.md`）, 2026-12-22; `anomalyco/opencode-rune` 与 `anomalyco/opencode#70567`, 2026-12-13 至 2026-12-22
> Raw: [Anomaly Rune: Native GPU Rust UI Framework, Headless Agent Verification, and OpenCode Electron Cutover](../../raw/opencode/2026-12-22-anomalyco-rune-framework-and-electron-cutover.md)
> Updated: 2026-12-22

## Overview

**Rune**（`anomalyco/rune`，MIT，Rust 2024，建仓于 `2026-10-22`，2026-12-22 快照 `13,918` stars / `619` forks）是 OpenCode 出品方 **Anomaly** 打造的原生 GPU 渲染跨平台 UI 框架，覆盖 macOS、Windows、Linux、iOS、Android 与 Web 六端。它以单进程原生二进制取代 Electron，同时从底层将无头渲染（PNG 截图 + 元素树导出 + 脚本驱动）做成一等公民，服务于 coding agent 自主编写并验证原生界面。`2026-12-13`，`anomalyco/opencode#70567`（`+1324927 -709476` 行、`8062` 文件）合并删除 Electron，正式切换至基于 Rune 的 OpenCode 桌面端（`anomalyco/opencode-rune`，`2,947` stars）。

## 架构定位与核心设计

设计原则为 **Native behaviour, unified look**：外观由无品牌语义 token 与 `rune-kit` 组件库统一驱动，系统行为（输入法 IME、无障碍、窗口管理、剪贴板、菜单、托盘、滚动惯性）走各平台原生实现。研发动机源于官方调研 GPUI 等既有 Rust UI 方案时遇到的四类瓶颈：单遍渲染缺少组透明度/毛玻璃与同步原生玻璃底衬、主线程重跑视图拖慢 `120 Hz` 动画、浮窗与启动器壳层控制不足、字体平滑与重排缓存未达 CoreText/Chromium 标准。

- **GPU 与排版**：macOS 默认使用原生 Apple Metal（`objc2-metal`），Windows/Linux/Web/Android/默认 iOS 使用 `wgpu`；单遍 128-byte uber-quad SDF 管线、GPU 轮廓字体（`Windfoil`/`Slug`/`Lcd`）、`NSGlassEffectView`/Windows Mica/Wayland 模糊底衬；自研 `rune-text`（HarfRust + skrifa 两级排版缓存）、`rune-edit` 富文本编辑与跨端原生 IME 桥接；Taffy 布局 + `virtual_rows`。
- **状态与动画**：纯 Rust 状态 `S`、显式 key 的保留式 `El` 树（无视图宏）、队列化 `&mut S` 处理器、`Live<T>` 与 `rune::machine` 显式状态机；解析式弹簧轨道（`Spring::new(duration, bounce)`）不经视图重跑即可推进动画。
- **无头 Agent 闭环**：任何 Rune 应用无需显示服务器即可无头运行（`--snap` 输出 PNG、`--tree` 共享 AccessKit 输出元素与无障碍树、虚拟时钟推进弹簧动画、脚本模拟输入），配套标量 CPU 参考渲染器（`crates/rune-ref`）校验 GPU 着色器与文字管线，并配 `rune-cli`（`rune new`/`dev`/`bundle`/`check`/`doctor`）与 `subsecond::HotFn` 热重载。

## 取代 Electron 的覆盖度与内存表现

Rune 用单原生进程取代 Electron 的 Node 主进程与 Chromium 渲染进程，消除 `ipcMain`/`ipcRenderer`/`contextBridge`/preload 序列化层（UI 处理器直接改 `&mut S`，阻塞 I/O 走 `rune::task::spawn` / `rune::Latest` 经 `AppHandle::update` 回推）。

- **已齐备的桌面主进程能力（`ELECTRON.md`）**：多窗口（共享或独立状态）、自定义标题栏与几何持久化、退出/重开生命周期、系统托盘、系统通知、Jump List、全局快捷键、富剪贴板与过期私密复制、文件双向拖放、原生文件/消息框、开机自启、系统密钥链凭据、打印与 PDF 1.4 编码、跨平台原子自更新（`rune-update`，Ed25519 签名清单与二进制增量）、签名公证打包（`rune bundle` 生成 `.dmg`/MSIX/`.deb`/AppImage）。
- **Windows 11 私有工作集测量数据（`examples/hello-floor`，单窗口显示文字 8 秒后）**：
  - 纯 CPU 渲染（`RUNE_CPU_FIRST=only`，无 D3D12 设备）：`9.5 MB`（Intel Iris Xe）/ `9.7 MB`（RTX 3080 Ti）。
  - 默认 Direct3D 12 窗口：`22.2 MB`（Intel Iris Xe）/ `69.6 MB`（RTX 3080 Ti）；同期裸无框架 D3D12 帧占 `5.4 MB` / `60.2 MB`，Rune 自身占用约 `~9.4–16.8 MB`。

## 适用对象、未完项与治理边界

- **适用人群**：希望摆脱 Electron 进程与内存膨胀但保留全套商业桌面能力的团队（AI 客户端、编辑器、浮窗工具）；希望由 coding agent 主力开发并无头自检原生客户端的团队。不适合追求长期稳定正式版接口的保守项目或重度依赖现成 npm Web 组件库的前端团队。
- **明确标出的未完项（`Target` / `partial`）**：独立显示同步渲染线程、`vello_gpu` 复杂矢量、文本编辑器 rope/`sum_tree` 底层、`<= 100 ms` 免重编热重载、Linux 原生应用菜单与右键菜单（`#5273`）、Linux `El::native_view` WebView 嵌入（`#412`）、Windows `open-file` 转发、macOS Dock 进度条、内置原生崩溃 minidump 采集。
- **预发布与开发治理边界**：仍处 pre-release，需锁定 `dev` 分支 git `rev`（crates.io 仅发 `0.0.0-dev.N` 开发快照 `rune-ui`）；README 明确声明**不接受社区 PR**（"We don't take pull requests"），只收 issue 由 Anomaly 自家 agent 修复，演进效率高但路线图控制权高度集中于单家公司。

## See Also

- [OpenCode V2 迁移：发布、破坏变更与本机兼容性](opencode-v2-migration.md)
- [面向 Agent 的语言演化与人类代码审美分裂](../software-factory/agent-native-languages-and-human-code-schism.md)
- [Rusty Teams：架构、功能对齐与性能边界](../rusty-teams/overview-and-performance.md)
