# sip 休眠重连后的终端状态残留

> Sources: 本机 sip v0.10.0 源码、systemd 用户单元与隔离 Chromium/TCP 代理实验，2026-12-16；Gaurav-Gosain/sip issue #21，2026-12-16
> Raw: [sip 休眠重连后的终端状态残留与启动前重置](../../raw/terminal-multiplexers/2026-12-16-sip-reconnect-terminal-reset.md)
> Updated: 2026-12-16

## Overview

sip v0.10.0 在连接异常断开后会自动重连，但新会话建立时只刷新连接状态和指针形状，没有重置浏览器终端的模拟器状态。若旧会话里的程序（例如 Herdr）开启了鼠标上报、焦点上报、备用屏幕或 Kitty 键盘协议，这些模式会残留到新 shell；鼠标移动和按键被当成终端报告序列发给新 shell，屏幕上就会刷出乱码。刷新页面会重建终端，因此刷新后恢复。

## 症状与触发条件

- 症状是原标签页持续出现看似随机的字符，鼠标移动或按键后更明显；刷新同一个 sip 页面后恢复正常。
- 触发条件包括浏览器终端里运行过开启终端模式的 TUI，随后发生异常断链并自动重连到新 PTY。典型来源是机器休眠唤醒；本机日志中休眠期间旧 WebSocket 会话结束，唤醒后无需刷新就出现新会话，刷新后又出现另一批会话。
- 使用 Herdr 0.9.5 时，初始化会开启备用屏幕、Kitty 键盘增强、鼠标捕获、焦点变化上报、括号粘贴并关闭自动换行（`https://github.com/herdrdev/herdr/blob/main/src/client/terminal_setup.rs` 第 48 到 125 行与第 638 到 643 行）。

## 根因

- `/home/cpf/go/pkg/mod/github.com/!gaurav-!gosain/sip@v0.10.0/static/terminal.js` 第 1985 到 1992 行的 `onConnected` 只更新状态、发送 resize、启动 ping，不重置终端。
- 同文件第 2022 到 2051 行处理每个新会话的 `MSG_OPTIONS`；第 2042 行只调用 `this.pointer.reset()`，没有复位终端模拟器状态。第 2037 到 2042 行的注释已说明新会话是新 PTY，旧程序设置的状态不会被程序自己弹出。
- `/home/cpf/go/pkg/mod/github.com/!gaurav-!gosain/sip@v0.10.0/static/engine/net-worker.js` 第 110 到 116 行让 `reconnecting` 自动重试，`onOpen` 只发出 `open` 事件。
- `/home/cpf/go/pkg/mod/github.com/!gaurav-!gosain/sip@v0.10.0/static/engine/worker.js` 第 974 行的 `x.eng_reset(e)` 只在初始化预热 `warmUp()` 时执行，不在重连时执行。
- sip main 提交 `569e05a3ad3177643428a3b937c08597094f30e2` 中 `static/terminal.js` 与 `static/engine/net-worker.js` 的对应逻辑相同；相关行号与源码链接已写入上游 issue `https://github.com/Gaurav-Gosain/sip/issues/21`。

## 复现与验证

1. 启动隔离的 sip 实例，通过本地 TCP 代理转发 WebSocket，在浏览器里进入 Worker engine。
2. 向终端写入 Herdr 式模式序列 `\x1b[?1049h`、`\x1b[?1003h`、`\x1b[?1006h`、`\x1b[?1004h`、`\x1b[?2004h`、`\x1b[>1u`、`\x1b[?7l`。
3. 直接销毁底层 TCP 连接模拟休眠断链，等 sip 自动重连到一个新的 `zsh` 会话。
4. 不重置终端，移动鼠标并按 Escape；新 shell 打印出 `35;16;6M35;23;7Mu` 这类报告序列。同样的断链后先发 `\x1bc`，再移动鼠标并按 Escape，选区文本是干净的 zsh 提示符。

## 零补丁部署方案

本机修改 `/home/cpf/.config/systemd/user/sip.service` 的 `ExecStart`，每个新 PTY 启动 `zsh` 前先输出 `\033c`：

```ini
ExecStart=/home/cpf/go/bin/sip -H localhost -p 7682 -- /bin/sh -c 'printf "\\033c"; exec /usr/bin/zsh -l'
```

- 单元文件里使用双反斜杠 `\\033c`，systemd 解析后交给 shell 的进程参数为 `printf "\033c"; exec /usr/bin/zsh -l`。
- `systemd-analyze --user verify /home/cpf/.config/systemd/user/sip.service` 通过；`systemctl --user daemon-reload` 与 `systemctl --user restart sip` 后服务为 `active`，`MainPID=1063981`。
- 实际查看运行参数为 `/home/cpf/go/bin/sip -H localhost -p 7682 -- /bin/sh -c printf "\033c"; exec /usr/bin/zsh -l`。
- 服务配置有 `KillMode=process`，重启只结束 sip 主进程；重连后通过 `ps` 确认三个 `herdr server`（PID 3302、6381、7371）和三个 `omp` 进程（PID 947769、994982、1010843）仍存活。
- 连接 `ws://127.0.0.1:7682/ws` 后收到的前 2 个输出字节为 `1b 63`，对应 `\x1bc`。

这个重置会在每个新会话开始时执行，不只针对休眠唤醒；它清掉的是旧程序残留的终端模式，不会结束后台 `herdr server` 或 `omp` 进程。

## 手动临时办法

- 休眠唤醒后发现乱码时，刷新当前 sip 页面即可重建终端状态，显示恢复正常。
- 也可以在页面 Console 执行 `window.sipTerm.webterm.write('\x1bc')`，但每次唤醒后都要手动做一次，不能代替启动前重置。

## 证据边界

- 本机时间线和用户页面现象来自真实休眠场景；隔离复现用 TCP 代理强制断链模拟，没有在隔离环境中重放物理 Windows 休眠。
- `\x1bc` 方案只针对已验证的终端模式残留路径。Windows 休眠时 GPU 是否静默丢弃 WebGL 纹理没有在真实显卡上测量，若刷新前屏幕原有字符原地错乱而复制文本正常，需要另查图形上下文恢复路径。
- 上游 issue `https://github.com/Gaurav-Gosain/sip/issues/21` 截至 2026-12-16 为 OPEN；本机未修改 sip 二进制。

## See Also

- [sip v0.10.0 使用参考](sip-v0.10.0-usage-reference.md)
- [sip Worker engine 下使用宿主字体](sip-worker-engine-host-font.md)
- [焦点刷新期间的鼠标松开丢失](focus-refresh-mouse-release-loss.md)
