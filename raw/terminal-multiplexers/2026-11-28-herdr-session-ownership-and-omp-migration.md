# Herdr 会话归属与 OMP 跨 pane 迁移现场核对（2026-11-28）

> Source: 本机 `ps`、`pgrep`、`/proc/<pid>/fd`、`/proc/<pid>/environ`、`/proc/net/unix`、`herdr status server` 输出，2026-11-28 只读采集；用户提供的 `procs` 快照
> Collected: 2026-11-28
> Published: Unknown

本次核对采集于 2026-11-28。

## 快照与进程

用户级 systemd 为 pid 292。三个 `herdr server` 与一个 `herdr-core serve` 均为其子进程：

| pid | ppid | 进程 | 启动时间 |
|---|---|---|---|
| 2878 | 292 | herdr server | Fri Nov 27 03:16:12 2026 |
| 4284 | 292 | herdr server | Fri Nov 27 03:16:26 2026 |
| 6612 | 292 | herdr server | Fri Nov 27 03:16:41 2026 |
| 34966 | 292 | herdr-core serve | Fri Nov 27 03:23:12 2026 |

sip（用户级服务，监听 7682）pid 356，下面是三个登录 shell 与各自运行的 TUI 客户端：

| pid | ppid | 进程 |
|---|---|---|
| 3565205 | 356 | zsh -l |
| 3565384 | 356 | zsh -l |
| 3565679 | 356 | zsh -l |
| 3565776 | 3565205 | herdr --session sec |
| 3566184 | 3565384 | herdr --session main |
| 3566559 | 3565679 | herdr --session mon |

## server 到会话的映射

用 `/proc/<pid>/fd` 打开的日志文件与 `/proc/net/unix` 的 socket inode 对照：

- pid 2878：fd 3 指向 `sessions/mon/herdr-server.log`；socket 10824 对应 `sessions/mon/herdr.sock`；进程环境 `HERDR_SESSION=mon`。
- pid 4284：fd 3 指向 `sessions/main/herdr-server.log`；socket 25907 对应 `sessions/main/herdr.sock`。
- pid 6612：fd 3 指向 `sessions/sec/herdr-server.log`；socket 34153 对应 `sessions/sec/herdr.sock`。

结论：2878 = mon，4284 = main，6612 = sec。

## Orca 从 mon 的 pane 启动

pane zsh 2903 的父进程是 2878（mon），环境为：

- `HERDR_ENV=1`
- `HERDR_SESSION=mon`
- `HERDR_PANE_ID=w2:p1`
- `HERDR_TAB_ID=w2:t1`
- `HERDR_WORKSPACE_ID=w2`
- `HERDR_SOCKET_PATH=/home/cpf/.config/herdr/sessions/mon/herdr.sock`

从它启动的 Orca 链路：

| pid | 进程 |
|---|---|
| 2903 | zsh |
| 575130 | `/opt/Orca/orca-ide .../out/cli/index.js serve --bind 127.0.0.1 --port 6768` |
| 575370 | `node .../orcad-server.js --bind 127.0.0.1 --port 6768 --web-client-root /opt/Orca/resources/app.asar.unpacked/out/renderer` |
| 575495 | `node .../daemon-entry.js`（orca-agents 终端宿主） |
| 672023 | `zsh -l`（Orca 内的终端） |
| 680613 | `omp --extension .../orca-agent-status.ts --resume 01a2228d-00d5-766b-97ba-d1e41dc0b968` |

575133 与 575134 是 575130 的两个 `Z` 状态子进程（已退出未回收）。575570 是 575495 的子进程，脚本在终端宿主退出后停止 `orca-daemon-<nonce>.scope`。

## 同一 OMP 会话迁到 sec 的 pane

后续采集时，工具命令的进程链是：

| pid | ppid | 进程 |
|---|---|---|
| 764447 | 7065 | `omp --resume 01a2228d-00d5-766b-97ba-d1e41dc0b968` |
| 7065 | 6612 | zsh（sec 会话） |

`/proc/680613` 已不存在，672023 下没有子进程。764447 的环境：

- `HERDR_ENV=1`
- `HERDR_SESSION=sec`
- `HERDR_PANE_ID=w3:p1`
- `HERDR_WORKSPACE_ID=w3`
- `HERDR_TAB_ID=w3:t1`

两个 OMP 进程的命令行带同一个 `--resume` 会话 ID `01a2228d-00d5-766b-97ba-d1e41dc0b968`，据此判断同一会话从 Orca 终端迁到了 sec 的 `w3:p1`。迁移的先后顺序没有用会话文件时间戳还原。

## 其他相关进程

- 521360：`bun /home/cpf/.bun/bin/omp`，父进程 511876（main 会话下的 zsh），没有 `--resume`。
- 1076143：OMP worker daemon，父进程 292（systemd），环境仍是 `HERDR_SESSION=mon`、`HERDR_PANE_ID=w4:p2`，属于启动时继承的旧值。
- 558256：codegraph 看门狗 node，未纳入 Orca/herdr 链。

## 证据边界

- 一手：上述 ps/pgrep/`/proc` 读取与 `herdr status` 输出。
- 推断：同一 `--resume` 会话 ID 表示会话迁移；迁移顺序未还原。
- 未收集：配对令牌、daemon token 值、任何一次性登录链接。
