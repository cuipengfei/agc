# WSLg：OMP 并发剪贴板读取与 OpenCode 读取入口

> Source: 本机排查会话（Wayland 协议输出、已安装的 OMP 与 OpenCode bundle 摘录、命令对照及用户反馈）
> Collected: 2026-12-29
> Published: Unknown

## 2026-12-29 环境与应用证据

- WSLg `1.0.79`。`WAYLAND_DEBUG=1 wl-paste --list-types` 输出中，Wayland 服务端通告 `wl_data_device_manager`，`wl-paste` 绑定该接口后调用 `get_data_device`。本次输出未通告 `zwlr_data_control_manager_v1` 或 `ext_data_control_manager_v1`。
- Oh My Pi（OMP）`19.8.16`：本机 bundle 中 Linux 的 `app.clipboard.pasteImage` 绑定 `ctrl+v`；处理器先发起文本读取，再等待图片读取。走 `wl-paste` 路线时，这两种读取可以并发；两路都无内容时显示 `Clipboard is empty`。早前无 `WAYLAND_DISPLAY` 的运行环境是另一种读空条件。
- OpenCode `v2.7.0`：本机 bundle 的 `prompt.paste` 绑定 `ctrl+v`，调用 OpenTUI 的进程内剪贴板服务。调用摘录：`t.read({preferredTypes:["image/png","text/plain"],selection:"clipboard"})`。这是一次读取请求，能接收图片或文本类型；未追踪实际听写那次的底层 Wayland 事件。
- 用户对同一 sip Worker engine 会话的反馈：`opencode tui work ok with wisperflow`。

## 读取对照与本机包装

前一组命令级对照模拟 OMP 的文本与图片类型探测，不经活体 TUI：

```text
ompRawParallel50: { fail: 6 },
ompFlockSerialized50: { fail: 0, medianMs: 7.2, p95Ms: 8.6 }
```

用户批准后，安装 `~/.local/bin/wl-paste`。它在 `PATH` 中先于 `/usr/bin/wl-paste` 时接管调用，用 `flock -w 2` 串行化调用；`--watch` / `-w` 直通。加锁分支以 `exec flock -w 2 "$lock_file" /usr/bin/wl-paste "$@"` 执行。未纳入仓库同步，未替换发行版程序。

安装后复测工具输出：

```text
OMP parallel x50 via ~/.local/bin/wl-paste: { ok: 50, empty: 0, err: 0, medianMs: 9.7, p95Ms: 11.8 }
```

对照观察到并发条件下偶发读空和串行后该批未复现。WSLg 的焦点型读取互相干扰是结合 Wayland 协议输出和对照结果提出的解释，未取得逐次 compositor 事件追踪。未逐个验收 OMP、OpenCode 的真实截图粘贴，也未验收改动后三套 TUI 的 Wispr Flow 听写输入。
