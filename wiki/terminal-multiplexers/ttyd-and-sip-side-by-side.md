# ttyd 与 sip 并存部署

> Sources: 本机 systemd 配置与实测，2026-11-15；sip v0.10.0 官方源码与隔离浏览器实测，2026-11-15；本机 systemd cgroup 与重启实测，2026-11-20；本机 ss/ps 复核快照，2026-11-28；本机 `/proc` fd 与 environ 复核，2026-11-28；sip 宿主字体持久化逗号占位前缀与隔离 Chromium 四组对照、服务重启验收，2026-12-16；本机 sip.service 入口迁移与 daemon-reload，2026-12-27
> Raw: [sip WSL systemd 自启与 uv-bun 集成](../../raw/terminal-multiplexers/2026-11-15-sip-wsl-systemd-autostart-and-uv-bun-update.md); [sip 字体匹配与 Console 验证](../../raw/terminal-multiplexers/2026-11-15-sip-maple-font-resolution-and-console.md); [sip 服务重启的 cgroup 波及范围](../../raw/terminal-multiplexers/2026-11-20-sip-service-cgroup-restart-blast-radius.md); [sip 的 KillMode=process 与 ttyd 对齐](../../raw/terminal-multiplexers/2026-11-20-sip-killmode-process-and-ttyd-parity.md); [ttyd 与 sip 监听与进程归属复核](../../raw/terminal-multiplexers/2026-11-28-ttyd-sip-listener-process-recheck.md); [Herdr 会话归属与 OMP 跨 pane 迁移](../../raw/terminal-multiplexers/2026-11-28-herdr-session-ownership-and-omp-migration.md); [sip 宿主字体持久化：逗号占位 --font-family 前缀与隔离 Chromium 对照](../../raw/terminal-multiplexers/2026-12-16-sip-font-family-comma-prefix-persistence.md); [mise 迁移与旧进程 PATH](../../raw/agent-tooling/2026-12-27-uv-bun-mise-migration-and-live-path.md)
> Updated: 2026-12-27

## Overview

本机同时运行两个浏览器终端服务：ttyd 在 `localhost:7681`（root 级系统服务），sip 在 `localhost:7682`（用户级 systemd 服务）。两者互不冲突，可在浏览器两个标签页间随时切换。

## 并存事实

| 服务 | 端口 | 进程树 | 运行用户 | 状态 |
|---|---|---|---|---|
| `ttyd.service` | `7681` | PID 1（系统 systemd） | root | active |
| `sip.service` | `7682` | 用户 systemd | cpf | active |

两个服务均已设置 `Restart=always`（崩溃后 2 秒自动拉起）。用户 `Linger=yes` 已开启，WSL 启动后两个服务都会自动运行。

## 2026-11-28 复核

`ss -tlnp` 与 `ps` 快照：两个端口仍在监听、均仅绑定 127.0.0.1；ttyd（pid 185）与 sip（pid 356）的启动时间为 2026-11-27 03:15，与 WSL 本次启动一致，印证两个服务随启动自动拉起。当前三个 `herdr --session` TUI 客户端（sec、main、mon）全部运行在 sip 派发的 `zsh -l` 里；快照时刻 ttyd 下没有任何会话进程。哪个入口当前承载 herdr 会话属时刻性事实，引用时以现场重查为准；同机另有三个 `herdr server` 与 `herdr-core serve`，父进程均为用户 systemd（pid 292）。

### 进程与会话归属追加核对

用 `/proc/<pid>/fd` 指向的日志与 `/proc/net/unix` 的 socket inode 把三个 `herdr server` 对到会话：2878 是 mon，4284 是 main，6612 是 sec；`herdr-core serve` 为 34966，全部直属用户 systemd。sip（356）下的三个 zsh 分别运行 sec、main、mon 的 TUI 客户端。

Orca 的 serve 从 mon 会话的 pane `w2:p1`（zsh 2903）启动，链路为 2903 → orca-ide 575130 → orcad 575370 → orca-agents 575495 → zsh 672023 → omp 680613。随后同一个 OMP 会话 `01a2228d-00d5-766b-97ba-d1e41dc0b968` 以 `--resume` 在 sec 的 pane `w3:p1`（zsh 7065）重新出现，进程为 764447，原 680613 已退出；工具命令的环境随之变为 `HERDR_SESSION=sec`。这些 pid 与 pane 归属是快照事实，引用前重查。

## sip.service 关键配置

```ini
ExecStart=/home/cpf/.local/share/mise/shims/sip -H localhost -p 7682 --font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace" -- /bin/sh -c 'printf "\\033c"; exec /usr/bin/zsh -l'
KillMode=process
Restart=always
RestartSec=2
WantedBy=default.target
```

2026-12-27 将 `ExecStart` 的可执行文件从 `/home/cpf/go/bin/sip` 改为 mise shim，原参数未变。以最小环境验证 shim 可执行，并运行 `systemctl --user daemon-reload`；当时没有重启 `sip.service`，运行进程保持原 PID。

未传 `--renderer` 参数，渲染器默认值由浏览器右上角设置面板或 URL 参数控制。`--font-family` 使用逗号占位前缀；`--` 之后启动 `/bin/sh -c 'printf "\\033c"; exec /usr/bin/zsh -l'`，先复位终端再执行登录态 zsh（这组参数于 2026-12-16 验收；该次重启结果是入口迁移前的实测）。

启动后验证：`systemctl --user is-enabled sip.service` 返回 `enabled`；`curl http://localhost:7682/health` 返回 `OK`；2026-12-16 起首页注入 `window.__sipConfig={"fontFamily":"'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"};`，重启后健康检查仍返回 `OK`，MainPID 由 1063981 切换为 1410012，`KillMode=process`。

字体组合通过逗号占位前缀持久生效，机制、隔离四组对照与失效边界见 [sip Worker engine 下使用宿主字体](sip-worker-engine-host-font.md)。

## 重启边界：两份服务的 KillMode

两份服务现均为 `KillMode=process`：`/usr/lib/systemd/system/ttyd.service:11` 明写，`/home/cpf/.config/systemd/user/sip.service:8` 于 2026-11-20 新增。语义来自 systemd.kill(5)：`control-group` 停止时向单元 cgroup 内全部进程发信号，`process` 只向主进程发信号。

sip 修改前使用默认 `control-group`，重启时连同 herdr server、pane 进程与发起重启的 shell 一起结束，命令返回码 143。修改后 `systemd-analyze --user verify` 通过、`daemon-reload` 后生效值为 `process`，sip MainPID 未变。

2026-12-16 已实测：重启 `sip` 从旧 `MainPID=1063981` 切到新 `MainPID=1410012`，三个 `herdr server`（PID 3302、6381、7371）与三个 `omp` 进程（PID 948582、1010843、1355133）均存活，且 WS 首批输出 `1b 63`、首页配置已更新。

`process` 不改变进程归属：采集时三个 herdr server 仍在 `sip.service` cgroup。本机 session 名称临场决定，采用全局设置对所有 session 一致生效。

核对生效值：

```bash
systemctl --user show sip -p KillMode
systemctl show ttyd -p KillMode
```

## 进程树与 herdr 嵌套问题

从 Herdr pane 里直接启动 sip 会导致子进程继承 `HERDR_SESSION`、`HERDR_PANE_ID` 等环境变量，在里面运行 `herdr --session main` 会报「nested herdr is disabled」错误。

改用 `systemctl --user start sip.service` 后，sip 进程（MainPID `1820561`，父进程 `273`）环境变量清单中不含任何 `HERDR_*` 或 `OMPCODE`/`PI_*` 变量，可正常运行 herdr。

## 切换入口

| 场景 | 地址 |
|---|---|
| ttyd（SIXEL、已定制 OSC52 页面） | `http://localhost:7681` |
| sip（Kitty graphics、设置面板持久化） | `http://localhost:7682` |

在 sip 终端里挂回 herdr 会话：

```bash
herdr --session main
```

## 何时用哪个

| 需求 | 选 |
|---|---|
| 看 Kitty graphics 图片（`kitten icat`） | sip |
| 看 SIXEL 图片 | ttyd（`-t enableSixel=true`） |
| 需要持久保存渲染器/字号等浏览器设置 | sip（右上角齿轮写入 localStorage） |
| 需要已经调好的 Tokyo Night Storm 配色 URL | ttyd（见 ttyd-tokyo-night-storm-theme） |
| 需要 herdr 嵌套会话支持 | 两者都支持（但 sip 需用 systemd 方式启动避免环境变量泄漏） |

## See Also

- [sip v0.10.0 使用参考](sip-v0.10.0-usage-reference.md)
- [Go 与 sip 安装升级](go-and-sip-install-upgrade.md)
- [ttyd 前端编译模型与 xterm 版本锁定](ttyd-frontend-compilation.md)
- [sip Worker engine 下使用宿主字体](sip-worker-engine-host-font.md)
- [ttyd xterm.js 渲染色块与渲染器选择](ttyd-xterm-renderer-corruption.md)
