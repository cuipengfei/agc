# Gemini Web2API：WSL2 休眠唤醒后的半开 HTTP/2 连续 502 与上游 Issue #182

> Sources: 本机 `gemini-web2api-go`（`http://127.0.0.1:8083`）排障实测与系统日志，2026-12-19；`zexadev/gemini-web2api-go` `v4.37.0`、`bogdanfinn/tls-client@v1.14.0` 与 `bogdanfinn/fhttp@v0.6.8` 源码直读，2026-12-19；GitHub Issue https://github.com/zexadev/gemini-web2api-go/issues/182，2026-12-19；本机 180 秒超时与跨重试累计耗时分诊实测，2026-12-20
> Raw: [Gemini Web2API：WSL2 休眠唤醒后半开 HTTP/2 连续 502 实测与上游 Issue #182（2026-12-19）](../../raw/ai-coding-agents/2026-12-19-gemini-web2api-sleep-wake-http2-502-and-issue-182.md)；[Gemini Web2API：180 秒总超时、跨重试累计耗时与两类 context deadline exceeded 分诊实测（2026-12-20）](../../raw/ai-coding-agents/2026-12-20-gemini-web2api-request-timeout-and-long-tail-audit.md)
> Updated: 2026-12-20

## Overview

Windows 宿主机睡眠唤醒后，若睡前几十秒内刚向 `gemini.google.com` 发过请求，运行在 WSL2 里的 `gemini-web2api-go`（`v4.37.0`，无代理池直连路径）会在醒来后连续约 15–16 分钟持续返回 HTTP `502`，报错为 `取 XSRF 失败` 或 `Post StreamGenerate` 等待响应头超时。这既不是 Chrome 扩展断联，也不是 Cookie 失效或本地 RPH 限流，而是三条机制叠加所致：Hyper-V 暂停 WSL2 时冻结 `CLOCK_MONOTONIC` 使 `tls-client` 的 90 秒空闲过期失效且无 HTTP/2 PING 探活、`180` 秒请求超时仅发 `RST_STREAM` 不销毁底层 `ClientConn`、直到 Linux 内核打满 `net.ipv4.tcp_retries2 = 15` 才回收失效 socket。即时止损为直接重启 `gemini-web2api.service` 清空连接池；上游修复已提交为 [zexadev/gemini-web2api-go#182](https://github.com/zexadev/gemini-web2api-go/issues/182)。

## 三步快速分诊（排除扩展、Cookie 与本地限流）

遇到 8083 连续报 `502` 时，按下面三项对照可以把「账号与扩展问题」同「常驻进程连接池问题」直接切开：

1. **检查扩展注册与同步状态**：运行 `/home/cpf/.local/bin/gemini-cookie-sync-deploy --verify`，确认 `files_ok: true`、`local_api_auth.status: 200`、`registered: true`、`disable_reasons: []` 以及近期同步计数正常增长（2026-12-19 故障时 24 小时同步 `77` 次，账号 `#18` 保持 `status=enabled`、`fail_count=0`、`cookie_count=27`）。
2. **检查本地 IP slot 限流**：查询 `GET /admin/api/usage`，确认直连 slot 未顶满 `limit_rph=80`、`limit_rpm=30` 或 `limit_concurrent=5`（2026-12-19 11:57 读得 `rph=7/80`，12:06 读得 `rph=13/80`、`rpm=4/30`、`inflight=2/5`）。
3. **独立新进程带同 Cookie 对照请求**：从 `data/gemini.db` 取出同一账号的 Cookie（不在终端打印明文），用独立 `curl` 或新起一个同款 `bogdanfinn/tls-client`（`profiles.Chrome_146`）进程请求 `https://gemini.google.com/app`。若新进程 1–2 秒即返回 HTTP/2 `200` 并提取出 `SNlM0e`（2026-12-19 实测独立 `curl` 耗时 `1.59` 秒、新进程 `tls-client` 带账号 `#18` Cookie 耗时 `1.735` 秒、`body_len=911762`、`has_SNlM0e=true`），而 8083 进程自身对 `accounts.google.com` 的 `[rotate]` 保活 1 秒成功、唯独对 `gemini.google.com` 连续卡满 180 秒，问题即锁定在 8083 进程内部的长连接复用。

补充分界（2026-12-20）：本文只覆盖休眠唤醒后半开 HTTP/2 的连续 502（8 条 `取 XSRF 失败` 加 2 条 `awaiting headers`，均落在上述两个唤醒窗口）。若报错是裸 `context deadline exceeded` 或 `net/http: request canceled (Client.Timeout or context cancellation while reading body)`、发生在非唤醒时段且已有部分思考链输出，那是 180 秒单次总超时族（17 条），与休眠连接池无关，改查 [Gemini Web2API：180 秒总超时、跨重试累计耗时与两类 context deadline exceeded 分诊](gemini-web2api-request-timeout-and-triage.md)。两族在 `requests` 表里都记为 `status=502`、`total_ms=0`，只能靠错误文本与发生窗口区分。

## 两次同型故障窗口实测

2026-12-18 晚与 2026-12-19 中午在同机复现出两条同型时间线：

| 窗口 | 睡前最后请求 `gemini.google.com` | Windows 进睡眠（Event ID 42） | Windows 唤醒（Event ID 1） | 醒后首笔请求 | 连续 502 区间 | 恢复表现 |
|---|---|---|---|---|---|---|
| 窗口 1（2026-12-18 晚） | 22:21:18（睡前 15 秒） | 22:21:33 | 23:54:38 | 23:55:07（醒后 29 秒） | 23:55:07–00:07:59（5 笔：`id=2117`–`2121`） | 00:12:44 进入的新请求（`id=2122`）返回 200，随后至 01:49:35 连续成功 81 笔 |
| 窗口 2（2026-12-19 午） | 01:49:35（睡前 11 秒） | 01:49:46 | 11:31:59 | 11:32:29.206（醒后 30 秒） | 11:32:29–11:48:13（5 笔：`id=2203`–`2207`） | 11:48:13.136 后旧连接销毁，12:03 `/admin/api/test` 与 12:06 业务请求连续 200 |

窗口 2 的恢复细节：

- `11:32:29.206` 首笔请求进入后卡满 `180` 秒；`11:35:30.911` `[rotate]` 访问 `accounts.google.com`（距唤醒已过 `211` 秒，超出 `90` 秒空闲超时而新建连接）约 1 秒成功；再卡 `180` 秒后于 `11:38:30.950` 记账失败（`id=2203`）。
- `11:45:05.371`、`11:45:50.855`、`11:46:36.329`（间隔约 `45` 秒）收到 3 笔并发 `gemini-4-neon` 请求（`id=2205`–`2207`），经 `doXSRFFlight` 合并后在首笔满 `180` 秒时同步退出，于 `11:48:06.913`–`11:48:06.927` 连续执行 3 次 `[rotate]`；7 秒后的 `11:48:13.136100996`–`11:48:13.136251496`（距 `11:32:29.206` 恰好 `943.9` 秒即 15 分 44 秒），3 个等待协程在 `150.5` 微秒内同时退出。
- 随后 `lsof` 与 `ss -tnap` 显示 PID `2177265` 对外 TCP 连接清零，仅剩 `127.0.0.1:8083` 监听端口。12:03 执行旁路诊断 `GET /admin/api/test` 新建 `198.18.0.1:43302 -> 198.18.0.126:443` 连接并返回 HTTP `200`（`total_ms: 10480`，客户端耗时 `10.49` 秒）；12:06:20 至 12:06:57 连续 4 笔业务请求（`id=2208`–`2211`）返回 HTTP `200`（TTFB `1283`–`1930` ms），12:07:07 `id=2212` 继续返回 HTTP `200`（TTFB `530` ms）。

## 三重叠加根因

1. **WSL2 休眠暂停冻结单调时钟，绕过 90 秒空闲超时且无 PING 探活**
   - 无代理池时，`internal/app/client.go:59-89` 让所有直连请求复用全局 `clientCache` 中的 `tls_client.HttpClient`。
   - `bogdanfinn/tls-client@v1.14.0/roundtripper.go:339-347` 构建 `http2.Transport` 时设置了 `IdleConnTimeout: 90s`，但未设置 `ReadIdleTimeout`（保持 `0`，不发送 HTTP/2 PING 心跳）。
   - Windows 进睡眠时 Hyper-V 暂停整个 WSL2 虚拟机，Linux 的 `CLOCK_MONOTONIC` 与 `CLOCK_BOOTTIME` 随之停止走表。2026-12-19 实测 `gemini-web2api.service` 按墙钟已运行约 `39.5` 小时（`Active: active (running) since Thu 2026-12-17 20:21:36 CST; 1 day 15h ago`），但 `ps` 报告 `ELAPSED` 仅 `08:40:21`，WSL2 整个内核的 `CLOCK_MONOTONIC` 为 `68560.487707974` 秒（约 `19.04` 小时）且与 `CLOCK_BOOTTIME`（`68560.487711309` 秒）差值约 `0` 秒。
   - 以窗口 2 为例，睡前 `11` 秒刚用过的连接在醒后 `30` 秒再次被命中，Go 定时器只计为 `11` + `30` = 41 秒空闲（小于 `90` 秒），于是继续复用旧连接并在 `fhttp@v0.6.8/http2/transport.go:1197` 立即调用 `cc.idleTimer.Stop()`。

2. **单次 180 秒请求超时只发 `RST_STREAM`，不关闭底层 `ClientConn`**
   - 运行时配置 `request_timeout_sec = 180` 到期时，`fhttp@v0.6.8/http2/transport.go:1322-1340` 仅向同一条半开连接写入 `RST_STREAM` 帧并调用 `cc.forgetStreamID(cs.ID)`，不会关闭也不会 `MarkDead` 底层 `ClientConn`。
   - 后续请求继续复用同一条失效连接；走 `convXSRF`（`internal/app/conversation.go:362-382`）时还会先执行 `rotateAccount` 再二次调用 `getXSRF`，单笔请求因此卡满约 6 分钟。并发到达的 `getXSRF` 经 `internal/app/xsrf.go:178` 的 `doXSRFFlight` singleflight 合并，所以间隔 `45` 秒的 3 笔请求会在首笔满 `180` 秒时同步失败。
   - 顺带存在一处报错遮蔽：`convXSRF` 在二次 `getXSRF` 失败时没有保留 `err2`，日志和返回值仍使用首次超时的 `err`。

3. **直到内核重传耗尽才销毁旧 socket**
   - 本机 WSL2 的 `net.ipv4.tcp_retries2 = 15`，对无 ACK 回应的已建连 TCP 会按指数退避持续重传约 15–16 分钟（窗口 2 实测 `943.9` 秒）才宣告 `ETIMEDOUT` 并关闭 socket，连接池清空后新请求重新拨号即恢复。

## 事实、推断与未核实边界

- **已查证事实**：两窗口精确时间戳、WSL2 时钟与 `net.ipv4.tcp_retries2 = 15`、独立 `curl` / 新进程 `tls-client` 返回 HTTP/2 `200`、`/admin/api/usage` 与 `--verify` 全部正常，以及上述 `gemini-web2api-go`、`tls-client@v1.14.0`、`fhttp@v0.6.8` 源码行号与字段定义。
- **机制推断**：休眠期间外部链路（Mihomo TUN / NAT / 上游）静默丢弃旧 TCP 会话且未返回 FIN/RST，以及 `11:48:13.136` 三协程在 `150.5` 微秒内同步失败是由内核 `ETIMEDOUT` 触发 `readLoop` 清理 `ClientConn` 所致（因 `convXSRF` 丢弃了 `err2`，日志未直接打印 `ETIMEDOUT`），本轮未在宿主机抓包或采集进程 goroutine dump。
- **未核实项**：两窗口中紧随 `取 XSRF 失败` 之后、同 `prompt_chars` 却记为 `Post StreamGenerate` 超时且无 `[conv]` 日志的两笔请求（`id=2118` 与 `id=2204`）未反查具体入口分支。

## 即时止损与上游修复方向（Issue #182）

- **本机即时止损**：Windows 休眠唤醒后若立刻撞上 8083 连续超时，直接执行 `systemctl --user restart gemini-web2api.service` 清空旧连接池即可恢复，不必等待 15 分钟。
- **依赖 API 边界与上游建议**：直读 `bogdanfinn/tls-client@v1.14.0/client_options.go` 确认 `TransportOptions` 未暴露 `http2.Transport` 的 `ReadIdleTimeout` / `PingTimeout`，只提供 `IdleConnTimeout`、`DisableKeepAlives` 和客户端级 `CloseIdleConnections()`。2026-12-19 提交的 [zexadev/gemini-web2api-go#182](https://github.com/zexadev/gemini-web2api-go/issues/182)（状态 `OPEN`，查重全部 `23` 条 open issue 及历史记录无重复）提出三项方向：
- **2026-12-20 复核**：Issue #182 仍为 `OPEN`，0 评论；运行二进制与上游最新正式版均仍为 `v4.37.0`，未合入修复。
  1. **主建议**：直连路径遇到 `isUpstreamTimeout(err)` 时，对命中的 `tls_client.HttpClient` 调用 `CloseIdleConnections()` 并按指针比对从 `clientCache` 驱逐该条目（若有并发流占用旧连接，`len(cc.streams) > 0` 时单靠 `CloseIdleConnections()` 关不掉活跃连接，配合缓存驱逐可让后续请求新建连接）。
  2. **可选补充**：后续若 `tls-client` 暴露 `ReadIdleTimeout` 则开启 HTTP/2 PING 探活；或在 `getTLSClient()` / 后台监测墙钟相对单调时钟的跳跃，检测到休眠暂停后主动轮换直连客户端。
  3. **报错可观测性**：修复 `convXSRF`（`internal/app/conversation.go:370-382`）丢弃二次错误 `err2` 的行为。

## See Also

- [Gemini Web2API：180 秒总超时、跨重试累计耗时与两类 context deadline exceeded 分诊](gemini-web2api-request-timeout-and-triage.md) — 非休眠单笔 180 秒截断与跨重试 `total_ms` 统计口径，与本文休眠半开连接族互补
- [Gemini Web2API：Windows Chrome Cookie 自动同步与恢复](gemini-web2api-chrome-cookie-sync.md) — 排查 8083 故障时用来排除 Cookie 与扩展断联
- [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据](gemini-web2api-rate-limit-and-ip-slots.md) — 区分本地限流 429 与上游超时 502
- [uv-bun 多目标网关更新器：三服务接入与安全替换](uv-bun-multi-target-updater.md) — 运行二进制版本与同目录 Git 源码树分叉说明
- [WSL mirrored 模式下的 TUN 栈与 Clash Verge Rev 配置持久化](../proxy-ops/wsl-mirrored-tun-stack-and-config-persistence.md) — 本机 WSL2 直连经过宿主机 Mihomo TUN 的路由环境
- [WSL 服务排障手法](../wsl-windows/wsl-service-debug-playbook.md) — WSL 用户服务的通用排查方法
