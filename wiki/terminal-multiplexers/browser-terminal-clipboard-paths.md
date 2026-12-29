# 浏览器终端链路的剪贴板路径

> Sources: 本机实证, 2026-10-16; sip v0.10.1 与 Herdr v0.9.5 源码及本机运行态快照, 2026-12-18; 本机输入反馈、源码、命令对照与 sip / Senpi Issue 回执, 2026-12-29
> Raw: [浏览器终端链路剪贴板排障](../../raw/terminal-multiplexers/browser-terminal-clipboard-paste-paths.md); [sip v0.10.1 + Herdr v0.9.5 选区复制与 WSL2 剪贴板链路核查](../../raw/terminal-multiplexers/2026-12-18-sip-herdr-copy-on-select-and-wsl-clipboard-paths.md); [sip Worker engine 按键分流](../../raw/terminal-multiplexers/2026-12-29-sip-worker-clipboard-input.md); [WSLg 下 OMP 与 OpenCode 的读取证据](../../raw/terminal-multiplexers/2026-12-29-wslg-omp-opencode-clipboard-reads.md); [Senpi 文本粘贴与图片回退](../../raw/terminal-multiplexers/2026-12-29-senpi-wsl-clipboard-paste-latency.md)
> Updated: 2026-12-29

## Overview

浏览器终端粘贴有两条路径：浏览器读取剪贴板并发送文本，或终端只转发按键，由 TUI 自己读剪贴板。后一条路径上的「剪贴板为空」可能有不同原因。早期 ttyd → Herdr → OMP 案例缺少 `WAYLAND_DISPLAY`；后来 sip v0.10.1 的 Worker engine 把普通 `Ctrl+V` 发给 TUI，已有 WSLg 桥也仍需分别检查应用的键位、并发读取和回退耗时。

## ttyd 案例：谁碰剪贴板

| 组件 | 角色 | 碰剪贴板吗 |
|---|---|---|
| 浏览器 xterm.js | 真正的终端模拟器：渲染画面、捕获键盘 | 只碰浏览器那份（即 Windows 剪贴板） |
| ttyd | WebSocket↔伪终端搬运工，一个浏览器连接开一个登录会话 | 不碰 |
| 登录 zsh | 跑 `herdr --session` 客户端的 shell | 不碰 |
| herdr 客户端/服务端 | 按键转发与画面回传，持有 pane 伪终端 | 本次文本粘贴按键为字节转发；另有图片粘贴桥接等剪贴板机制（见其工具链参考） |
| omp | 唯一给 `^V` 赋予「粘贴」语义的应用 | 要碰：自己选路线读 |

就本次观察到的文本粘贴路径而言，前四层只做字节搬运，只有末端的 omp 会解释按键含义；herdr 另有按键拦截与剪贴板桥接，不在本次文本路径范围内——这也是修 omp 读取环境就够用的原因。

## ttyd 案例：两条粘贴路径

- **终端层粘贴**（Ctrl+Shift+V）：浏览器原生 paste 事件把剪贴板文本交给 xterm.js，逐字节下发，omp 收到一段普通字符，全程不读剪贴板。
- **应用层粘贴**（Win+V）：Windows 把选中条目写回剪贴板，并向焦点窗口注入一次 Ctrl+V；该按键被当作 `^V` 控制字节经 ttyd、herdr 送达 omp；omp 的 ctrl+v 绑定要求 omp 自己去读剪贴板。

## sip Worker engine 下的听写、剪贴板历史与贴图

在 Windows → sip v0.10.1 Worker engine → WSL2 / Herdr 这条链路中，Worker engine 没把 `ctrlV` 配置接到输入处理器。普通 `Ctrl+V` 被当作按键送给 TUI；`Ctrl+Shift+V` 留给浏览器，前端从 `paste` 事件读出 `text/plain` 再送给 TUI。仅带图片的浏览器粘贴事件不走这条文本转发路径。按键分流已报 [sip #25](https://github.com/Gaurav-Gosain/sip/issues/25)。

用户实测，临时放行只匹配 `KeyV` 的按键后，手按 `Ctrl+V` 恢复，`Win+V` 仍需再手按 `Ctrl+Shift+V`。在隔离对照中，仅匹配 `KeyV` 的处理器仍会拦截 `code` 为空的合成按键；真实 Windows 标签页的事件字段没有采集。

| TUI | 收到普通 `Ctrl+V` 后的行为与核实范围 |
|---|---|
| Oh My Pi（OMP）`19.8.16` | 同时发起文本和图片读取。模拟该调用的命令对照中，原始并发读取失败 6 次，安装 `wl-paste` 串行包装后复测 50 次全成功。本机 WSLg 通告的是 `wl_data_device_manager`，未通告两种 data-control 接口；读取互相干扰是结合协议输出和对照结果提出的解释。 |
| OpenCode `v2.7.0` | OpenTUI 在进程内发出一次请求，接受 `image/png` 或 `text/plain`。用户确认原有配置下 Wispr Flow 正常；未追踪那次的底层读取事件，也未单独验收贴图。 |
| OMO（Senpi `2026.12.19-12`） | 本机通过官方键位配置把 `Ctrl+V` 和 `Alt+V` 绑到粘贴入口。用户 `/reload` 后确认 `Win+V` 能贴但慢。会话随后收到一次图片附件，触发键和读取后端未记录。 |

OMO 文本粘贴时，图片检查先于文本读取。`wl-paste` 成功列出纯文本类型时返回 `null`，Senpi 在 WSL 下仍进入 Windows 图片回退。按原脚本分步复跑，`wl-paste --list-types` 用了 6.7 ms，`wslpath` 加 PowerShell 图片检查用了 1459.5 ms，结果是 `empty`。这组耗时不是活体 TUI 的端到端测量。见 [Senpi #10056](https://github.com/code-yeongyu/senpi/issues/10056)；只在 Windows 侧可读的图片仍需要回退。

**排查顺序：**先比较同一段文本的 `Ctrl+V` 与 `Ctrl+Shift+V`，判断浏览器是在发文本还是发键。随后核对 TUI 键位、生效的剪贴板后端及并发读取结果；能贴但慢时，再单独测量回退调用。命令级读取、真实 Wispr Flow 输入和贴图分别验收。

## 复制方向为何零配置可用

要复制的内容本就在终端字节流里：应用主动复制走 OSC52 序列（omp 的 copy 即先发射 OSC52），鼠标选区则由 xterm.js 自己掌握文本；前端只需把内容写进浏览器剪贴板，而浏览器允许网页写（Clipboard API 不可用时还有 `execCommand('copy')` 降级）。ttyd 定制前端的 OSC52 块正服务这个方向。**粘贴方向不经过该块**：浏览器只允许网页在真实 paste 事件里读剪贴板，OSC52 回查未实现。块的实现细节见 [ttyd 前端编译模型与 xterm 版本锁定](ttyd-frontend-compilation.md)。

## 复制方向三条链路的分工（`sip v0.10.1` + `Herdr v0.9.5` + WSL2）

2026-12-18 核查本机运行中的 `/home/cpf/go/bin/sip`（实测 `v0.10.1`）、`Herdr 0.9.5` 源码及本机配置后，鼠标选中自动复制与 WSL 剪贴板桥各自职责如下：

| 场景 / 通路 | 生效机制 | 触发条件与边界 |
|---|---|---|
| `Herdr` 内不按 `Shift` 直接拖选 | `Herdr`（`ui.copy_on_select = true`、`ui.mouse_capture` 默认 `true`）→ `OSC 52` → `sip` 浏览器直写 Windows 剪贴板 | `Herdr v0.9.5` 的 `write_osc52_bytes()`（`src/selection.rs` 第 299–377 行）先执行 `is_wsl()`（检查 `/proc/sys/kernel/osrelease`、`/proc/version` 等标记，无需 `WSL_DISTRO_NAME`），命中 `should_prefer_osc52()` 后直接跳过 `wl-copy`/`xclip`，向 stdout 写出 `\x1b]52;c;<base64>\x07`；`sip` 默认透传，Worker engine 的 `worker.js`（`kind === 3`）→ `client.js`（`m.location !== 'primary'`）直接调 `writeClipboard()` 写入浏览器剪贴板；pane 内应用发 OSC 52 也经 `src/client/clipboard_forwarding.rs` 走同一函数 |
| `sip` 面板 `Copy on select` | `sip` Worker engine 本地选区 → `client.js` `writeClipboard()`（`navigator.clipboard.writeText()`，失败降级隐藏 textarea + `document.execCommand('copy')`） | 代码在 `terminal.js` → `engine-webterm.js` → `client.js` → `worker.js` 完整接通；按 `worker.js` 第 1402–1431 行逻辑，仅在程序未开鼠标追踪（如裸 `zsh`）或按住 `Shift` 拖选绕过鼠标追踪时进入 `sip` 本地选区；在 `Herdr` 里不按 `Shift` 拖选时事件直接透传给 `Herdr`，不触发该开关 |
| 本机 WSL ↔ Windows 宿主剪贴板桥 | 1）`~/.zshenv` 的 `WAYLAND_DISPLAY=wayland-0` + `/usr/bin/wl-paste` / `/usr/bin/wl-copy`（`/run/user/1000/wayland-0` symlink 指向 `/mnt/wslg/runtime-dir/wayland-0`）；2）`/home/cpf/.local/bin/xclip` bash 包装脚本转调 `/home/cpf/.local/bin/win32yank.exe`（`-i`/`-o`） | 服务 Linux 进程主动读写剪贴板。WSLg 通道负责 `Win+V`（注入 `Ctrl+V`）时 OMP 主动读回 Windows 剪贴板；`xclip` 包装脚本仅在工具显式调用 `xclip` 或走 X11 分支时生效（本机 6 个运行中 `herdr` 进程环境均带 `WAYLAND_DISPLAY=wayland-0`、无 `DISPLAY`、无 `WSL_DISTRO_NAME`/`WSL_INTEROP`） |

## omp 的读取路由与环境门控

omp 读文本/图片剪贴板按序选路线，每条都被环境变量门控：

| 条件 | 路线 |
|---|---|
| env 含 `WSL_DISTRO_NAME` 或 `WSL_INTEROP` | `powershell.exe`（文本 `Get-Clipboard -Raw` / 图片 GetImage 转 base64 PNG） |
| `WAYLAND_DISPLAY` 存在 | `wl-paste` |
| `DISPLAY` 存在 | `xclip` / `xsel` |
| 都不满足 | 返回空 → 并发读完后弹 "Clipboard is empty" |

WSL 判定是纯环境变量检查：`return e==="linux"&&Boolean(t.WSL_DISTRO_NAME||t.WSL_INTEROP)`——不查内核版本，所以在不带这些变量的 logind/systemd 会话里整个 WSL 回退被跳过。

## 早期 ttyd 案例的环境缺口与修复

- 缺口：omp 进程树实测 WSL_ 变量计数为 0、无 `DISPLAY`/`WAYLAND_DISPLAY`（`XDG_SESSION_TYPE=tty`）；新登录 zsh 同样为 0。
- 能力其实都在：`wl-paste` 已装、`/run/user/1000/wayland-0` 软链指向 WSLg、`/mnt/wslg/.X11-unix/X0` 存在、`powershell.exe` 读取实测 exit 0。缺的是指路的环境变量。
- 修复（已执行并验证）：`~/.zshenv` 追加 `export WAYLAND_DISPLAY="${WAYLAND_DISPLAY:-wayland-0}"`；隔离验证 `env -u WAYLAND_DISPLAY zsh -c ...` 输出 wayland-0；用户确认 Win+V 恢复。等价备选是任意非空 `WSL_DISTRO_NAME` 走 powershell.exe 路线（同样实测可行）。
- 落点选 `~/.zshenv` 的理由：所有 zsh 进程（含 herdr 拉起的 pane）必读之，新 pane、新登录、新 omp 全覆盖。

## herdr 的结构事实

- 每命名会话一个 server 进程：socket 在 `~/.config/herdr/sessions/<name>/herdr.sock`；server 常驻（PPID=1），cgroup 落在 logind session scope。154864 承载 main 会话为推断：omp(519090) 的 pstree 父链是 herdr(154864)，且其环境含 main 会话 socket 变量（server 进程自身环境未读出该变量）；mon 侧对应为用户确认 + 侧证。
- pane 环境继承 server 启动环境同为推断（父链 + pane 环境变量）；omp 环境的 `HERDR_SOCKET_PATH` 是 pane 侧实测。
- herdr 自有图片粘贴桥接（`remote_image_paste` 键、`pane_clipboard` OSC52）属于另一套机制，与本次文本粘贴路径无关；文本粘贴对 herdr 是透明字节流。

## 证据边界

- xterm.js 把 ctrl+v 求值为 `^V` 字符的内部键盘映射未验证：前端包内只见到按键求值后的分发代码；「omp 的 ctrl+v 处理器被触发」是可观测事实。
- 2026-10-16 遗留的鼠标选区复制触发条件，已于 2026-12-18 经 `sip v0.10.1` 与 `Herdr v0.9.5` 源码核查补齐。浏览器内 `copyOnSelect` 的勾选状态、Windows Chrome 的两条写入分支各自是否命中、其他 Linux 工具在无 `DISPLAY` 时对 `xclip` 的调用，以及早期另一 pane 的 OMP 环境仍未验证。
- 本次没有逐个验收改动后三套 TUI 的 Wispr Flow 和截图粘贴。OMO 附件已送达，是否经 WSLg 读取未单独核实。

## See Also

- [ttyd 前端编译模型与 xterm 版本锁定](ttyd-frontend-compilation.md)
- [sip v0.10.0 使用参考](sip-v0.10.0-usage-reference.md)
- [焦点刷新期间的鼠标松开丢失](focus-refresh-mouse-release-loss.md) — 本机选用 Worker engine 的背景
- [Herdr + Plannotator 工具链全量 Reference](../herdr-plannotator/toolchain-reference.md)
