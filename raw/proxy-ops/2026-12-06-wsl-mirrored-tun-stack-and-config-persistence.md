# WSL mirrored 模式下的 TUN 栈与 Clash Verge Rev 配置持久化实测

> Source: 本机 Windows 宿主 Clash Verge Rev（内核 verge-mihomo）配置文件、WSL 内 `ip`/`ss`/`curl`/`ps` 输出，2026-12-06 会话
> Collected: 2026-12-06
> Published: 2026-12-06

## 背景

目标是改善 WSL 内 copilot-api 访问 GitHub Copilot 上游的网络性能与稳定性，并判断 TUN 与代理环境变量哪个更合适。配置目录为 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev\`，在 WSL 内经 `/mnt/c/Users/<USER>/AppData/Roaming/...` 读取。订阅 URL、`secret`、节点凭据与令牌值均未入库。

## 初始状态

- `verge.yaml`：`enable_tun_mode: true`，`enable_system_proxy: false`，`verge_mixed_port: 7897`。
- `config.yaml`（应用自己保存的基础配置，756 字节）：`tun` 段 `stack: gvisor`、`strict-route: true`、`auto-route: true`、`device: Mihomo`、`mtu: 1500`、`dns-hijack: any:53`。
- 运行时配置 `clash-verge.yaml`：`dns.enhanced-mode: fake-ip`，`fake-ip-range: 198.18.0.1/16`，sniffer 开启，`tcp-concurrent: true`，`keep-alive-idle: 15`，`keep-alive-interval: 15`。
- `.wslconfig`：`networkingMode = mirrored`，`autoproxy = true`，`memory=16GB`，`processors=20`。
- WSL 内 `ip -br a`：`eth0` 为 198.18.0.1/30；`ip route`：默认路由 `via 198.18.0.2 dev eth0`，另有经 `eth1` 的默认路由（metric 50 对 metric 1）。
- WSL 内 `getent hosts api.business.githubcopilot.com` 返回 198.18.0.214（fake-ip）。`ss -tn` 显示 4 条 bun 进程到 198.18.0.214:443 的连接。
- copilot-api：5 个 `bun src/main.ts start -p 4142..4146 -a business -M -F` 进程加 1 个 `bun run router/sticky-router.ts`。`/proc/<pid>/environ` 中没有 `HTTP_PROXY`/`HTTPS_PROXY`/`ALL_PROXY`。启动参数含 `-g ghu_<REDACTED>`，即令牌出现在 `ps` 可见的命令行里。仓库 `package.json` 依赖 `proxy-from-env` ^2.1.0。
- 规则：`DOMAIN-KEYWORD,github,红魔馆网络`，兜底 `MATCH,红魔馆网络`；订阅 profile 记录的 `红魔馆网络` 当前选中为 `香港自动`。
- 脚本新增的 `香港自动` 是 url-test 组：`filter: 香港`，`url: https://api.business.githubcopilot.com:443/`，`interval: 180`，`timeout: 5000`，`tolerance: 0`，`max-failed-times: 3`，`lazy: false`。

## 延迟实测（WSL 内 curl）

| 目标 | 握手耗时 | 总耗时 |
|---|---|---|
| api.business.githubcopilot.com（首次） | 2.128411 | 2.624129 |
| api.github.com（首次） | 1.005312 | 1.258821 |
| api.github.com（三次重复） | — | 1.449678、5.162788、2.258714 |

本地 5 个端口 `/v1/models` 响应 3.8 到 4.6 毫秒，返回 200。

## 改动与结果

1. 脚本 `sp3Cp6NUswJp.js`：`香港自动` 的 `tolerance` 改为 120；新增 `海外备用`（url-test，`filter: 日本|新加坡`，同一 Copilot 探测地址，`tolerance: 120`）与 `Copilot故障转移`（fallback，`proxies: [香港自动, 海外备用]`，`interval: 180`），并加入 `红魔馆网络` 的候选。改前备份为 `.bak-20261206`。订阅刷新后运行时配置仍含这三个组，`tolerance: 120` 保留。
2. 把 `tun: stack: mixed` 写进当前订阅的 Merge 文件 `miq7OgCAPOmO.yaml`，用户点击订阅刷新后，运行时配置里 `tun.stack` 仍为 `gvisor`。该 Merge 文件已恢复为只含模板注释。
3. 用户在界面「虚拟网卡模式」设置里把堆栈改为 `Mixed`。随后 `config.yaml` 与运行时配置的 `stack` 都是 `mixed`。

## 改后复测

- `api.github.com` 五次：握手 2.190585、2.315148、2.315244、1.489105、1.427032；总耗时 2.465421、3.259489、2.651331、1.767367、1.704392；均返回 200。
- `api.business.githubcopilot.com`：握手 1.787342，总耗时 2.334473，返回 404（根路径无资源，连通正常）。
- 5 个本地端口返回 200；`ss -tn` 统计到 198.18.0.* 的 443 连接为 34 条。
- `红魔馆网络` 仍选中 `香港自动`，没有选 `Copilot故障转移`。

## TUN 栈三种选项（Mihomo 文档描述，本次未做对比实测）

- `system`：使用操作系统网络栈，路径最短，开销最低；个别环境下 UDP 表现异常。
- `gvisor`：Mihomo 内置用户态网络栈，兼容性最好，每个包在用户态重新组装，CPU 占用更高。
- `mixed`：TCP 走 system，UDP 走 gvisor。
