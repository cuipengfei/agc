# sip v0.10.1 + Herdr v0.9.5 选区复制与 WSL2 剪贴板链路核查

> Source: 本机运行态与配置快照（`/home/cpf/go/bin/sip`、`~/.config/herdr/config.toml`、`~/.config/systemd/user/sip.service`、`~/.zshenv`、`~/.local/bin/xclip`、`herdr` 进程 `/proc/<pid>/environ`）；`github.com/Gaurav-Gosain/sip` `v0.10.1` Go 模块源码；`herdrdev/herdr` `v0.9.5` 源码（`src/selection.rs`、`src/client/shell_runtime.rs`、`src/client/clipboard_forwarding.rs`）
> Collected: 2026-12-18
> Published: Unknown

## 1. 本机运行态与配置快照（2026-12-18）

- `go version -m /home/cpf/go/bin/sip` 显示本机二进制版本为 `github.com/Gaurav-Gosain/sip v0.10.1`（Go `go1.27.4`）；`herdr --version` 输出 `herdr 0.9.5`。
- `/home/cpf/.config/systemd/user/sip.service` 监听 `-H localhost -p 7682`，首页地址为 `http://localhost:7682`。
- `/home/cpf/.config/herdr/config.toml` 在 `[ui]` 段设置 `copy_on_select = true`，`mouse_capture` 未显式设置（保持默认 `true`）。
- `/home/cpf/.zshenv` 包含 `export WAYLAND_DISPLAY="${WAYLAND_DISPLAY:-wayland-0}"`。
- 本机剪贴板命令与 socket 状态：
  - `/usr/bin/wl-copy` 与 `/usr/bin/wl-paste` 存在；`/run/user/1000/wayland-0` 为指向 `/mnt/wslg/runtime-dir/wayland-0` 的 symlink。
  - `/home/cpf/.local/bin/xclip` 为手写 bash 包装脚本，将调用转发到 `/home/cpf/.local/bin/win32yank.exe`（`-o` 读，其余 `-i` 写）。
  - `clip.exe` 与无后缀 `win32yank` 在 `PATH` 中缺失；`powershell.exe` 位于 `/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe`。
- 本机 6 个运行中 `herdr` 进程（3 个 `herdr server`，对应 `HERDR_SESSION` 分别为 `mon`、`sec`、`main`；3 个 `herdr --session` 客户端）的 `/proc/<pid>/environ` 均包含 `WAYLAND_DISPLAY=wayland-0`、`TERM=xterm-256color`、`XDG_RUNTIME_DIR=/run/user/1000`，均不含 `DISPLAY`、`WSL_DISTRO_NAME`、`WSL_INTEROP`。

`/home/cpf/.local/bin/xclip` 原文：

```bash
#!/bin/bash
# xclip wrapper for WSL using win32yank
if [[ "$*" == *"-selection clipboard"* ]] || [[ "$*" == *"-sel clip"* ]] || [[ "$*" == *"-selection c"* ]]; then
  if [[ "$*" == *"-o"* ]]; then
    win32yank.exe -o
  else
    win32yank.exe -i
  fi
else
  # Default to clipboard
  if [[ "$*" == *"-o"* ]]; then
    win32yank.exe -o
  else
    win32yank.exe -i
  fi
fi
```

`go version -m /home/cpf/go/bin/sip` 关键行：

```text
/home/cpf/go/bin/sip: go1.27.4
	path	github.com/Gaurav-Gosain/sip/cmd/sip
	mod	github.com/Gaurav-Gosain/sip	v0.10.1
```

## 2. `sip v0.10.1` Worker engine 的 `Copy on select` 与 `OSC 52` 源码

源码路径：`/home/cpf/go/pkg/mod/github.com/!gaurav-!gosain/sip@v0.10.1/`。

- `static/terminal.js` 第 1649 行初始化选项传入 `clipboard: { copyOnSelect: this.settings.copyOnSelect }`；第 2219、2240 行在设置面板 Apply 时更新 `this.settings.copyOnSelect` 并经 `this.webterm.setOptions({ clipboard: { copyOnSelect: this.settings.copyOnSelect } })` 下发。
- `static/engine/engine-webterm.js` 第 88、171 行把 `copyOnSelect` 传给 `this.term.setCopyOnSelect(...)`，且 `WorkerTerm.mount` 调用未传自定义 `onClipboard` 回调。
- `static/engine/client.js` 第 100–110、168–177、187 行：
  - `setCopyOnSelect(on)` 向 Worker 发 `{ type: 'options', copyOnSelect: on }`；
  - 收到 Worker 的 `selection` 消息且 `m.copy` 为真时调用 `this.writeClipboard(m.text)`；
  - 收到 Worker 的 `clipboard` 消息（OSC 52）且 `m.location !== 'primary'` 时调用 `this.writeClipboard(m.text)`；
  - `writeClipboard(text)` 先尝试 `navigator.clipboard.writeText(text)`，捕获异常后通过隐藏 textarea 触发 `document.execCommand('copy')`。
- `static/engine/worker.js` 第 29、1012、1034–1039、1388–1431（其中指针分发与选区主体位于第 1402–1431 行）、1487 行：
  - `drainEvents()` 解析 `kind === 3` 的 OSC 52 剪贴板事件并 `postMessage({ type: 'clipboard', location: ['standard', 'selection', 'primary'][body[0]] ?? 'standard', text })`；
  - `postSelection()` 发出 `{ type: 'selection', text, copy: copyOnSelect && !!text }`；
  - `case 'pointer'` 在第 1402 行 `if (!selecting && tracking && !(m.mods & 1))` 分支将鼠标事件直接经 `x.eng_mouse(...)` 送给程序并 `break`，不进入 `sip` 选区；仅当程序未开启鼠标追踪（`tracking` 为假）或按住 `Shift`（`m.mods & 1`）时进入 `x.eng_select(...)`，并在 `action === 1` 松开时调用 `postSelection()`。
- Go 服务端 `clipboard_test.go` 第 70–76 行注释确认默认服务端不挂载 OSC 52 门控，子进程输出的 OSC 52 序列原样透传给前端。

关键源码摘录：

```js
// static/engine/client.js:100-110
    if (m.type === 'selection') {
      this.selection = m.text;
      this.input?.setSelection(m.text);
      if (m.copy) this.writeClipboard(m.text);
      this.opts.onSelection?.(m.text);
      return;
    }
    if (m.type === 'clipboard') {
      // OSC 52 from the program. sip's osc52gate filters it on the server
      // when the deployment says so; here it is only written.
      if (this.opts.onClipboard) this.opts.onClipboard(m.text, m.location);
      else if (m.location !== 'primary') this.writeClipboard(m.text);
      return;
    }
```

```js
// static/engine/client.js:168-177
  /** Write text to the system clipboard; false if the browser refused. */
  async writeClipboard(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    // Insecure origin or no user gesture: the copy event path, which works
    // only during a user gesture but needs no permission.
    const prev = this.selection;
    this.input?.setSelection(text);
    try { return this.input?.copy() ?? false; } catch { return false; } finally { this.input?.setSelection(prev ?? ''); }
  }
```

```js
// static/engine/worker.js:1012, 1034-1039
    else if (kind === 3) self.postMessage({ type: 'clipboard', location: ['standard', 'selection', 'primary'][body[0]] ?? 'standard', text: decoder.decode(body.subarray(1)) });
// ...
function postSelection() {
  const n = x.eng_selection_text(e);
  const p = x.eng_selection_ptr(e);
  const text = n && n <= MAX_SELECTION ? decoder.decode(u8().subarray(p, p + n)) : '';
  self.postMessage({ type: 'selection', text, copy: copyOnSelect && !!text });
  return text;
}
```

```js
// static/engine/worker.js:1402-1431
        if (!selecting && tracking && !(m.mods & 1)) {
          x.eng_mouse(e, m.action, m.button, m.mods, px, py, m.pressed ? 1 : 0);
          flushOut();
          break;
        }
        if (m.action === 0 && m.button === 1) {
          selecting = true;
          x.eng_select(e, 0, px, py, m.t, 0);
        } else if (m.action === 2 && selecting) {
          x.eng_select(e, 1, px, py, m.t, m.mods & 4 ? 1 : 0);
          // ...
        } else if (m.action === 1 && selecting) {
          selecting = false;
          clearInterval(autoscrollTimer); autoscrollTimer = 0;
          x.eng_select(e, 2, px, py, m.t, 0);
          const selected = postSelection();
```

## 3. `herdrdev/herdr` `v0.9.5` 的复制与 WSL 判定源码

源码来源：`https://github.com/herdrdev/herdr/tree/v0.9.5`。

- `src/client/shell_runtime.rs` 第 36–38 行：`shell::ClientShellAction::ClipboardWrite(bytes)` 调用 `crate::selection::write_osc52_bytes(&bytes)`。
- `src/client/clipboard_forwarding.rs` 第 9–15 行：服务端转发 pane 的 OSC 52 载荷后同样调用 `crate::selection::write_osc52_bytes(&bytes)`。
- `src/selection.rs` 第 299–377 行：
  - `is_wsl()` 同时读取 `/proc/sys/kernel/osrelease`、`/proc/version`（匹配 `microsoft`、`wsl2`、`-wsl`）、环境变量 `WSL_DISTRO_NAME` 与 `WSL_INTEROP`，以及 `/run/WSL` 和 `/proc/sys/fs/binfmt_misc/WSLInterop`。
  - `should_prefer_osc52()` 在 `SSH_CONNECTION`、`SSH_TTY`、`VSCODE_IPC_HOOK_CLI` 或 `is_wsl()` 任一成立时返回 `true`。
  - `write_osc52_bytes()` 在 `prefer_osc52 == true` 时跳过 `crate::platform::clipboard_text_matches(bytes)` 与 `crate::platform::write_clipboard(bytes)`（即不调用 Linux 平台的 `wl-copy`、`xclip`、`xsel`），直接向 stdout 写入 BEL 结尾的 `\x1b]52;c;{encoded}\x07`。

关键源码摘录：

```rust
// src/client/shell_runtime.rs:36-38
            shell::ClientShellAction::ClipboardWrite(bytes) => {
                crate::selection::write_osc52_bytes(&bytes);
            }
```

```rust
// src/selection.rs:299-377
fn osc52_sequence(bytes: &[u8]) -> String {
    use base64::Engine;
    let encoded = base64::engine::general_purpose::STANDARD.encode(bytes);
    format!("\x1b]52;c;{encoded}\x07")
}

fn contains_wsl_marker(value: &str) -> bool {
    let lower = value.to_ascii_lowercase();
    lower.contains("microsoft") || lower.contains("wsl2") || lower.contains("-wsl")
}

fn is_wsl() -> bool {
    let os_release = std::fs::read_to_string("/proc/sys/kernel/osrelease").ok();
    let proc_version = std::fs::read_to_string("/proc/version").ok();
    is_wsl_for_env(
        os_release.as_deref(),
        proc_version.as_deref(),
        std::env::var_os("WSL_DISTRO_NAME").as_deref(),
        std::env::var_os("WSL_INTEROP").as_deref(),
        std::path::Path::new("/run/WSL").exists()
            || std::path::Path::new("/proc/sys/fs/binfmt_misc/WSLInterop").exists(),
    )
}

fn should_prefer_osc52_for_env(
    ssh_connection: Option<&OsStr>,
    ssh_tty: Option<&OsStr>,
    vscode_ipc_hook_cli: Option<&OsStr>,
    wsl: bool,
) -> bool {
    ssh_connection.is_some() || ssh_tty.is_some() || vscode_ipc_hook_cli.is_some() || wsl
}

pub fn write_osc52_bytes(bytes: &[u8]) -> bool {
    let prefer_osc52 = should_prefer_osc52();
    if !prefer_osc52 && crate::platform::clipboard_text_matches(bytes) == Some(true) {
        tracing::debug!(bytes = bytes.len(), "suppressed duplicate clipboard write");
        return false;
    }

    if !prefer_osc52 && crate::platform::write_clipboard(bytes) {
        true
    } else {
        let sequence = osc52_sequence(bytes);
        let mut stdout = std::io::stdout();
        stdout.write_all(sequence.as_bytes()).is_ok() && stdout.flush().is_ok()
    }
}
```

## 4. 未核实项与证据边界

- 未读取活体 Chrome 标签页的 `localStorage["sip-web-settings"]`，浏览器内 `copyOnSelect` 复选框当前勾选状态未知。
- 未在真实 Windows Chrome 会话中对 `http://localhost:7682` 抓包或断点验证 `navigator.clipboard.writeText()` 与 `execCommand('copy')` 降级分支的实际命中。
- 未逐个实测本机其他 Linux CLI 工具在仅有 `WAYLAND_DISPLAY=wayland-0` 且无 `DISPLAY` 时是否会绕过 `wl-copy`/`wl-paste` 而调用 `/home/cpf/.local/bin/xclip`。
