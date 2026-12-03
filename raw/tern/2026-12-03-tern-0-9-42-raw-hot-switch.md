# Tern 0.9.42 原版热切换升级

> Source: 当前 OMP 会话的安装包校验、`inspect-runtime` 报告、`tern restart` 输出、进程身份核对与 Web 页面资源测量
> Collected: 2026-12-03
> Published: Unknown

## 输入与身份

- 安装包：`/mnt/c/Users/39764/Downloads/Tern-0.9.42-linux-x86_64.tar.gz`，SHA-256 `544e5eeff6d0c93c72b4a8ce87f3eead8e620abdd463a66f15d1e93bfbfd50dc`。
- `tar -tzf` 只列出 `tern/` 与 `tern/tern`。
- 解包后 `tern --version` 输出 `tern 0.9.42 (d4c59a0)`。
- binary 大小 `247920936` 字节，SHA-256 `5d808c645d7421f07e68698fd17886355e547f479f5ce95e847531e1f7742854`。

## 升级前

- 安装 binary：`/home/cpf/.local/bin/tern`，`tern 0.9.41 (efce075)`，SHA-256 `bb35f179ca9e29a2e3fb95e3fd9112feb9adcef0ab5521cfd7eaa0049ace4402`，备份文件大小 `248027048` 字节。
- `inspect-runtime` 报告：`version: 0.9.41`；installed device `2128`、inode `452926`；daemon PID `362`、web PID `474293`，两者 `matchesInstalled: true`、`managerPid: null`；`paneIds` 为 `326417514503`、`347892350977`、`1035087118337`；`httpStatus: 200`。

## 操作

升级日期：`2026-12-03`。

1. 在 binary 同目录用 `mktemp` 建临时文件，`install -m 0755` 写入新 binary，`cmp` 核对后 `mv -f` 原子替换。
2. 执行 `TERN_DAEMON_SOCKET=/run/user/1000/tern/daemon.sock /home/cpf/.local/bin/tern restart --json`，输出：

```json
{
  "running": true,
  "windows": 0,
  "relaunched": 0,
  "failed": 0,
  "kept": null
}
```

3. 执行 `systemctl --user restart tern-web.service`，随后 `http://127.0.0.1:8378/` 就绪。

`tern restart --help` 的原话是：`restarts Tern as it is installed now, leaving programs running in the session daemon`；`When a build was installed over the one the daemon started from (an update, a reinstall), the daemon then becomes it in place and every program keeps running`。

## 升级后

- `inspect-runtime` 报告：`version: 0.9.42`；installed device `2128`、inode `763196`；daemon PID 仍为 `362`，web PID 变为 `1047018`，两者 `matchesInstalled: true`；`paneIds` 与升级前相同，仍为 `326417514503`、`347892350977`、`1035087118337`；`httpStatus: 200`。
- token 文件 `~/.config/tern/web-token` 的 SHA-256 与升级前相同。
- `~/.config/systemd/user/tern-web.service` 与升级前备份逐字节相同。
- `systemctl --user is-active tern-daemon.service tern-web.service` 两个服务均为 `active`。

## 运行身份核对

- `/proc/362/exe`、`/proc/1047018/exe` 与 `/home/cpf/.local/bin/tern` 的 SHA-256 均为 `5d808c645d7421f07e68698fd17886355e547f479f5ce95e847531e1f7742854`。
- 三者 device/inode 均为 `2128`/`763196`。
- 直接执行 `/proc/362/exe --version` 与 `/proc/1047018/exe --version`，均输出 `tern 0.9.42 (d4c59a0)`。
- 进程链：omp PID `999632` 的父进程是 zsh PID `462`，zsh `462` 的父进程是 tern daemon `362`，`362` 的父进程是 systemd `298`。
- 运行中的 daemon 命令行包含 `--handoff /home/cpf/.local/state/tern/daemon.state.handoff`；磁盘上的 `tern-daemon.service` 的 `ExecStart` 只写 `--socket /run/user/1000/tern/daemon.sock`。

## Web 页面资源观测

- 根页面 `http://127.0.0.1:8378/` 返回 `200`，`5451` 字节，`time_total` `0.001607` 秒。
- `bootstrap.js` 返回 `200`，`2788` 字节；`favicon.svg` 返回 `200`，`3641` 字节；`manifest.webmanifest` 返回 `200`，`599` 字节。
- `pkg/client.wasm` 与 `pkg/client.js` 均返回 `404`，各 `10` 字节。
- 页面 preload 指向 `https://build.stencil.so/web/tern/0.9.42/stencil_tern_web_bg.wasm`。
- 从 WSL 用 `curl` 下载该 WASM：HTTP `200`，`99870301` 字节，`9.076556` 秒，`11003105` 字节/秒。
- 浏览器实际加载耗时与缓存命中未测。

## 未执行与证据位置

- 未执行视觉测试、`verify-release.sh`、`verify-service` 六项检查。无补丁部署下 `pkg/client.wasm` 与 `pkg/client.js` 为 404，`verify-service` 固定的本地资源比对不适用。
- 证据目录：`~/.local/share/tern-maintain/0.9.42-raw/`，包含 `backup/tern-0.9.41-bb35f179`、`backup/tern-web.service.before`、`backup/token.sha256`、`evidence-before/before-runtime.json`、`evidence-after/after-runtime.json`、`evidence-after/daemon-restart.out`。
