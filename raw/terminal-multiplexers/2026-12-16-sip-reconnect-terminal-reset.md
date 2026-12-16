# sip 休眠重连后的终端状态残留与启动前重置

> Source: 本机 sip v0.10.0（`/home/cpf/go/bin/sip`）与 systemd 用户单元 `/home/cpf/.config/systemd/user/sip.service` 实测；Gaurav-Gosain/sip 源码与 issue #21；Gaurav-Gosain/webterm 源码；2026-12-16
> Collected: 2026-12-16
> Published: Unknown

## 环境与现象

- sip v0.10.0，WSL2 运行服务端，Windows 宿主机 Chrome 158，浏览器端使用 Worker engine（`?renderer=engine`）。
- 服务启动 `/usr/bin/zsh -l`，标签页里运行 Herdr 0.9.5 这类全屏 TUI。
- 机器休眠再唤醒后，原本一直开着的 sip 标签页会不断输出看起来随机的字符；刷新页面后显示恢复正常。

## 现场时间线

- 本机 `journalctl --user _PID=444` 显示，2026-12-15 19:29:34 建立了三条 WebSocket 会话（`session=1`、`session=2`、`session=3`），23:29:55 三条同时结束。
- 2026-12-16 19:13:50，未刷新页面的情况下出现三条新的 WebSocket 会话（`session=4`、`session=5`、`session=6`）；19:14:31 到 19:14:39 这三条结束，随后手动刷新建立了 `session=7`、`session=8`、`session=9`。
- 这与“休眠导致旧会话断开、唤醒后客户端自动重连到新会话、刷新重建干净终端后恢复”的路径一致。

## 根因：重连没有复位终端模式

- `/home/cpf/go/pkg/mod/github.com/!gaurav-!gosain/sip@v0.10.0/static/terminal.js` 第 1985 到 1992 行：`onConnected` 只更新状态、发送 resize、启动 ping，不重置终端。
- 同文件第 2022 到 2051 行：每次新会话收到 `MSG_OPTIONS` 时，只执行 `this.pointer.reset()`（第 2042 行），没有复位终端模拟器状态。
- 同文件第 2037 到 2042 行注释已说明每次新会话是新 PTY，旧程序设置的状态不会被程序自己弹出，但当前只处理了指针形状。
- `/home/cpf/go/pkg/mod/github.com/!gaurav-!gosain/sip@v0.10.0/static/engine/net-worker.js` 第 110 到 116 行：`reconnecting` 自动重连，`onOpen` 只向页面发 `open` 事件。
- `/home/cpf/go/pkg/mod/github.com/!gaurav-!gosain/sip@v0.10.0/static/engine/worker.js` 第 974 行：`x.eng_reset(e)` 只在初始化预热 `warmUp()` 中调用，不在断线重连时调用。
- sip main 分支提交 `569e05a3ad3177643428a3b937c08597094f30e2` 中，`static/terminal.js` 与 `static/engine/net-worker.js` 的上述位置和逻辑相同。
- Herdr 0.9.5 的初始化会开启备用屏幕、Kitty 键盘增强、鼠标捕获、焦点变化上报、括号粘贴并关闭自动换行；可查 `https://github.com/herdrdev/herdr/blob/main/src/client/terminal_setup.rs` 第 48 到 125 行与第 638 到 643 行。复现实验写入的显式序列为 `\x1b[?1049h`、`\x1b[?1003h`、`\x1b[?1006h`、`\x1b[?1004h`、`\x1b[?2004h`、`\x1b[>1u`、`\x1b[?7l`。

## 隔离复现与验证

- 在隔离端口启动真实 `/home/cpf/go/bin/sip`，用本地 TCP 代理转发 WebSocket；页面进入 Worker engine，写入上面的 Herdr 模式序列后直接销毁 TCP 连接模拟休眠断链。
- 等待 sip 自动重连到新 `zsh` 会话后移动鼠标并按 Escape。浏览器把鼠标和按键报告直接发给新 shell，新 shell 翻出的文本包含 `35;16;6M35;23;7Mu`（多次移动鼠标时还出现 `35;13;7M...0;26;9m` 等序列）；不重置终端时即可复现乱码。
- 同样的断链后，在新会话开始前补发终端硬重置序列 `\x1bc`，再移动鼠标并按 Escape，选区文本为干净的 zsh 提示符，没有残留报告序列。
- 另一组测试在断连后重启 sip 并用新 WebSocket 连接，也确认客户端会自动重连到新会话；旧程序残留的终端模式不会因新会话自动消失。

## 本机已应用的零补丁方案

- 修改 `/home/cpf/.config/systemd/user/sip.service` 的 `ExecStart`，让每个新 PTY 在启动 `zsh` 前先输出 `\033c`。单元文件里的实际值为双反斜杠，以交给 shell 一个反斜杠转义；systemd 解析后的进程参数为 `/usr/bin/zsh -l` 与 `printf "\033c"`。
- `systemd-analyze --user verify /home/cpf/.config/systemd/user/sip.service` 通过；`systemctl --user daemon-reload` 与 `systemctl --user restart sip` 后：
  - 服务状态 `active`，`MainPID=1063981`。
  - 运行参数显示 sip 后面为 `/bin/sh -c printf "\033c"; exec /usr/bin/zsh -l`。
  - 三个 `herdr server`（PID 3302、6381、7371）与三个 `omp` 进程（PID 947769、994982、1010843）仍存活。
  - 通过 `ws://127.0.0.1:7682/ws` 连接后收到的前 2 个输出字节为 `1b 63`，即 `\x1bc`。
- `sip.service` 中 `KillMode=process`，重启只结束 sip 主进程；后台 Herdr 与 OMP 进程由 `ps` 核验仍在。

## 上游处理与边界

- 已检查 `Gaurav-Gosain/sip` 的已有 issue（当时为 0 条，只有历史 PR），并新建 issue `https://github.com/Gaurav-Gosain/sip/issues/21`，状态 OPEN：`fix(client): reset terminal state when reconnecting to a new session`。
- 本次物理 Windows 休眠没有在隔离环境中重放；复现使用 TCP 代理强制断链模拟。真实日志与真实用户页面确认了“刷新恢复”的现象。
- Windows 休眠时 GPU 静默丢弃 WebGL 纹理的可能性未在本机真实 GPU 上测量；`\x1bc` 针对的是已复现的终端模式残留路径。
