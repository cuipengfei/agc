# Cua Driver 与 OMP computer use 对照

> Sources: Cua 官方文档与 trycua/cua README, 2026-12-16; cxuanAI 公众号, 2026-12-15; OMP 本机安装包与源码记录, 2026-11-23; OMP 19.5.0 发布记录, 2026-12-11
> Raw: [cxuanAI 公众号文章与内嵌图摘录](../../raw/agent-tooling/2026-12-15-cua-driver-cxuan-wechat.md); [Cua Driver 官方文档与平台材料摘录](../../raw/agent-tooling/2026-12-16-cua-driver-docs-and-platform.md); [OMP computer prelude 与桌面后端摘录](../../raw/omp-tools/2026-10-26-omp-computer-prelude-and-desktop-backends.md); [OMP computer use 文档摘录](../../raw/omp-tools/2026-11-20-omp-computer-use-doc-boundary-and-control.md); [OMP 19.1.1–19.0.1 配置项增量](../../raw/omp-config/2026-11-23-omp-19-1-release-config-inventory.md); [OMP 19.5.0 发布记录](../../raw/omp/2026-12-11-omp-19-5-0-release-notes.md); [WSL 回环与桌面能力实测](../../raw/wsl-windows/2026-10-26-wsl-mirrored-loopback-and-desktop-capability-probe.md); [OMP 批准与投递源码摘录](../../raw/omp-tools/2026-11-09-omp-computer-approval-and-delivery-source.md)
> Updated: 2026-12-22

## Overview

本文比较 `trycua/cua` 的 `cua-driver` 与 OMP 内置的 `computer` prelude，不含 Cua Spaces、Lume、Cua Bench 或 CUA-S1。两者都是本地桌面工具层：通过操作系统无障碍树与截图观察界面，默认用后台投递发送输入，模型与循环留在宿主。差别集中在入口与宿主绑定、动作校验与升级提示、接管与人类中断、权限模型、浏览器分工和平台覆盖。已查资料没有两者在同一任务上的延迟、成本或失败率对照。

## 入口与形态

| 维度 | OMP `computer` | `cua-driver` |
| --- | --- | --- |
| 形态 | 注入 Eval 的全局对象，源码原文写明 `It is not a standalone tool.`；`computer.enabled` 默认 false。 | 独立产品，`cua-driver mcp` 暴露 MCP，`cua-driver call` 供 shell 型 agent 调用，Python / TypeScript SDK 调用同一原生运行时。 |
| 宿主 | 仅在 OMP 会话中可用；OMP 19.5.0 起在提示里选 `@computer` 可按会话开启。 | MCP 或 skill 接入 Claude Code、Codex、Cursor、Antigravity CLI 等；`cua-driver connect` 可自动连接本机已装宿主。 |
| 模型 | 由 OMP 宿主模型驱动。 | 文档明确工具层不选择或运行模型，harness 持有模型与循环。 |
| 浏览器 | 网页 DOM / CDP 归同批 `browser` prelude；`computer` 不是浏览器 DOM API。 | 自带浏览器工具组（CDP，绑定原生 `(pid, window_id)`），与桌面工具同属一个驱动。 |

## 感知、动作与校验

OMP 提供两条感知路径：`win.ax()` 返回带 `[ref=eN]` 的单字符串文本树，默认快照上限 800 个节点、深度 24；`win.find()` 走独立的 5000 节点、深度 24 查询路径，默认返回 100 条、最多 5000 条。截图最大宽度 3840、最大高度 2400，部分模型传输或兼容设置会使用 1280×896 上限。选路规则要求语义控件走 AX，画布、镜像设备与自绘控件走截图加像素；AX 坐标与最近一次同一目标完整截图的指针坐标禁止混用，`zoom` 图不能用于点击。AX 与像素两条路径的坐标系和操作方式分开。

Cua Driver 的 `get_window_state(pid, window_id)` 一次返回窗口的无障碍树和截图，树中每个元素带 `element_token`；`get_desktop_state` 取主显示器整屏。每次调用显式指定目标：窗口目标可用元素 token 或窗口截图内像素，默认后台投递、也可显式前台；桌面目标只接受前台。动作阶梯依次为元素后台、像素后台、浏览器页面、前台重试，响应携带 `effect`（`confirmed`、`unverifiable`、`suspected_noop`、`partial`、`refused`）、`escalation` 升级建议和 `verified`；`verified` 只在无障碍读回成功时为 true，投递成功不等于已生效。无可用树的自绘界面可选装 `cua-perception`，本地解析单张截图在 macOS 约 2 到 2.5 秒、Linux 3.5 到 4 秒、Windows 8 到 9 秒；区域动作绑定单次使用的截图 `capture_id`，超过 60 秒或复用会被拒绝；图标检测器采用 AGPL-3.0-only，驱动本体为 MIT。

## 后台投递与人类接管

OMP 默认后台投递，不移动真实指针、不激活目标；`computer.takeover` 提供四种模式：`fallback` 先试后台、后台不可用时短暂接管前台并恢复原前景窗口；`foreground` 只在 OMP 判断目标已在前台或后台不可用时接管，agent 不能强制；`always` 让所有窗口和元素输入都在前台运行；`refuse` 只允许后台，失败即拒绝，并拒绝 agent 请求的前台切换、raise 与桌面级输入。接管窗口或元素时，macOS 与 X11 先等用户连续 5 秒没有按键与点击，否则抛 `UserIntervened` 且不发送输入；调用期间用户切到目标应用或输入同样触发 `UserIntervened`。物理 Esc 可中止接管类输入；后台窗口输入与 AX 语义动作不监听按键，依靠宿主中断停止并释放按住状态。`holdKeys` 与 `holdMouse` 支持 0–100 秒并保证每次退出都释放。原生改动、菜单读取与接管类输入共享跨进程 OS 输入/焦点锁，其他会话最多等 5 秒后返回 `InputBusy`。`computer.control.acquire({ reason })` 需要现场人工确认，无界面返回 `no-ui`，被拒绝返回 `denied`，超时未答返回 `unanswered`。

Cua Driver 默认后台投递，后台路径不可用时返回结构化 `background_unavailable` 或按动作阶梯建议升级到像素、页面或前台；Wayland 上 Compositor 不能把原始输入送到非焦点窗口时直接拒绝。运行时会话共享同一屏幕、键盘和焦点，原生输入一次只放行一个动作。macOS 的权限归属 `CuaDriver.app`（`com.trycua.driver`），Windows 守护进程必须运行在交互式会话而非 Session 0。已查 Cua 文档侧重权限模式、manifest / policy、会话与 `revoke`，没有看到 OMP 这套接管前空闲等待、`UserIntervened` 或物理 Esc 急停的对应说明。

## 平台与浏览器

平台覆盖：

- OMP：macOS 12、13 用进程内 CoreGraphics，macOS 14 起用常驻原生事件循环 worker 里的 ScreenCaptureKit，AX 与输入为原生实现；权限记在启动 OMP 的应用（终端或 IDE）上，需要屏幕录制与辅助功能授权后重启。Windows 用原生捕获、Win32 输入与 UI Automation。Linux X11 需要可读显示与 RandR/XTEST；Wayland 走 RemoteDesktop portal 或 `LIBEI_SOCKET` 输入与 AT-SPI，截图依赖 `libpipewire-0.3.so.0`，缺它时 `capabilities()` 报 `capture: false`，且后台逐窗口原生输入不可用。
- Cua Driver：快速入门要求 macOS 14+、Windows 10/11、或 64 位 Linux 桌面（x86_64 或 ARM64，X11 或带 AT-SPI 2 的 XWayland），并要求所有步骤在要驱动的桌面会话内运行。Linux 原生 Wayland 需 `CUA_DRIVER_RS_ENABLE_WAYLAND=1`；X11/Xorg 支持，Sway、niri、GNOME/Mutter 为有限支持，KDE/KWin 与 Hyprland/Omarchy 为实验状态，XWayland 为有限支持。浏览器路由方面，Chrome/Edge 在 Windows、Chrome 在 macOS、Chrome/Edge 在 Linux X11（除受信任指针输入）与 Sway 有验证路线；Electron 在单窗口映射单页时支持受限变更；Brave、Vivaldi、Opera、Arc 只检测未发布验收；Tauri、WKWebView、WebKitGTK、split-process WebView2、Safari、Firefox 明确拒绝。
- 浏览器分工：OMP 的 `browser` prelude 处理页面选择器、ARIA/DOM 检查、页面内 JavaScript 与 CDP 标签页；`computer` 只处理原生桌面层。Cua Driver 的浏览器工具与桌面工具都在同一个运行时里，动作同样以精确的原生窗口绑定为起点。

本机 WSL2 的能力探针在 WSL 内构造 OMP `DesktopSession`，输出 `backend: wayland`、`capture: false`、`displayCount: 0`、`backgroundWindowInput: false`、`takeover: false`，`listDisplays()` 与 `listWindows()` 均为空。OMP 记录据此说明 WSL 内的 `computer` 看不到 Windows 宿主窗口；Cua Driver 的快速入门同样要求驱动运行在目标桌面会话内，所以 WSL 内安装也只能服务 WSL 里的图形会话，要操作 Windows 原生应用需在 Windows 会话运行驱动（这条跨平台结论由运行位置要求推出，未在本机实测 Cua）。

## 权限与安全

OMP 在宿主层审批：`tools.approvalMode` 默认 `yolo`（自动批准各级），可选 `always-ask`、`always-ask-cached`、`write`；read 与 exec 是审批分类。`computer.control.acquire` 不受批准档位影响，始终需要现场人工确认，无人可问的机器用字面键 `tools.approval["computer.control"]` 作答。`computer.run(read_only: true)` 只阻止 `desktop` facade 的输入与剪贴板写入，脚本仍运行在持久 JavaScript 会话里，拥有完整 Bun/Node 宿主访问（`process`、`require`、`fs`），不是沙箱；`tools.approvalMode: write` 也只对声明 `read_only: true` 的 `computer.run` 放行检查用途。运行与直接调用默认超时 120 秒，范围 1–300 秒。

Cua Driver 在运行时内对 CLI、MCP、SDK 与 daemon 调用做同一套鉴权；启动器在启动时固定权限模式、manifest 与授予，agent 不能从工具调用中扩大。默认 `standard` 基本免提示，允许输入到所有应用，附加已登录 Chromium 配置仍需显式授权；落在 macOS 安全或同意提示框上的输入会以 `security_prompt_protected` 拒绝，只有 `unrestricted` 模式允许。`bounded` 要求 deny-by-default 能力清单，用 `allow.tools` 加上 apps、files、clipboard、desktop、browser 资源白名单限定范围，并必须有 `expires_after` 与 `idle_timeout`；`unrestricted` 明确绕过检查，文档注明对提示注入没有保护。会话可用 `cua-driver revoke --session` 或 `revoke --all` 撤销授权；权限模式与策略属于持有运行时的进程，修改需要重启。

## 怎么选

- 在 OMP 会话里操作本机桌面：用内置 `computer`，按需在提示写 `@computer` 或配置启用；网页部分交给 `browser`。它带 OMP 的跨进程输入锁、接管前等待、`UserIntervened` 与物理 Esc 急停，以及 `computer.control.acquire` 人工确认。
- 要把同一套桌面能力接给 Claude Code、Codex、Cursor、Antigravity CLI 等宿主或自建 SDK / CLI：选 `cua-driver`。它在运行时提供 `bounded` 资源清单与 `revoke`，自带浏览器工具组，并有按平台维护的验证矩阵；无人值守时用 `bounded`，默认 `standard` 更宽。需要处理无无障碍树的自绘界面时可另装视觉解析扩展，注意 AGPL-3.0 许可与 CPU 耗时。
- 文章里的演示只作单次案例：cxuanAI 作者在 Mac 上报告 176 秒、61 次后台 MCP 调用；Cua 官方演示用 8 分钟、173 次工具调用制作 3 页 Keynote。Cua 文档的 Rust harness 验证的是跨平台行为矩阵，不是相对 OMP 的速度。两者同机同任务对比仍需实测。

## 未验证与证据边界

- 本文关于 Cua “未在已读文档中看到物理 Esc 接管保护之类机制”的说明只覆盖已查文档页面，未做真机验证。
- Cua 的跨平台覆盖来自官方文档的验证矩阵；本机 WSL 边界只测过 OMP 的 `DesktopSession` 能力探针，没有在 WSL 安装或运行 `cua-driver`。
- cxuanAI 文章正文写“2000 + 个英文字母”，官方演示截图计数为 `2541/2541 keys`；正文写 176 秒，作者实测汇总图写 176.9 秒。Keynote 幻灯片中的模型基准数字来自作者本地 Markdown，不是本文独立核验的基准，第 3 页还带有一条 Astra 幻觉率 64%（+5 pct）的复核提示。

## See Also

- [OMP computer use 与 agent-desktop 对照](omp-computer-use-vs-agent-desktop.md)
- [OMP computer prelude 与桌面自动化](../omp-tools/computer-prelude-desktop-automation.md)
- [OMP browser prelude 与 relay 架构](../omp-tools/browser-prelude-and-relay-architecture.md)
- [NVIDIA NOCA：安全隔离多机 Computer Use 及与 OMP、Skydive 对照](nvidia-noca-vs-omp-and-skydive.md)
