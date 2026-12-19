# Gemini Web2API：WSL2 休眠唤醒后半开 HTTP/2 连续 502 实测与上游 Issue #182（2026-12-19）

> Source: 本机 `gemini-web2api-go`（`http://127.0.0.1:8083`）排障实测（`data/gemini.db`、`journalctl`、`/admin/api/*`、Windows 系统电源日志、WSL2 时钟与内核参数）；`zexadev/gemini-web2api-go` `v4.37.0` 与 `bogdanfinn/tls-client@v1.14.0`、`bogdanfinn/fhttp@v0.6.8` 源码直读；GitHub Issue https://github.com/zexadev/gemini-web2api-go/issues/182
> Collected: 2026-12-19
> Published: 2026-12-19

## 1. 运行环境与健康基线（2026-12-19 11:57–12:07）

- 服务进程：`gemini-web2api.service`，运行 `/home/cpf/code-inside/gemini-web2api-go/gemini-web2api-go`（PID `2177265`，监听 `127.0.0.1:8083`），版本 `v4.37.0`（commit `56db53e`，完整 `56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`，Go `1.26.8`，`github.com/bogdanfinn/tls-client` `v1.14.0`，`github.com/bogdanfinn/fhttp` `v0.6.8`）。
- 进程运行时长与 WSL2 时钟对照：`systemctl --user status` 显示 `Active: active (running) since Thu 2026-12-17 20:21:36 CST; 1 day 15h ago`（至 12-19 11:57 墙钟约 39.5 小时）；同期 `ps -fp 2177265` 的 `ELAPSED` 为 `08:40:21`；WSL2 内实测 `CLOCK_MONOTONIC` 为 `68560.487707974` 秒（约 19.04 小时），`CLOCK_BOOTTIME` 为 `68560.487711309` 秒，两者差值约 `0` 秒，证实 Windows 睡眠由 Hyper-V 暂停 WSL2 期间单调时钟冻结。
- 网络与运行时配置：代理池为空（直连路径，宿主机 Clash Verge Rev / Mihomo TUN 出口，WSL 内 `gemini.google.com` 解析到 `198.18.0.126`，`accounts.google.com` 解析到 `198.18.0.25`）；`impersonate = chrome_146`，`request_timeout_sec = 180`，`multi_turn = true`；Linux 内核 `net.ipv4.tcp_retries2 = 15`。
- 管理面板与限流基线：`/admin/` 与 `/admin/api/stats`、`/admin/api/usage`、`/admin/api/cookies`、`/admin/api/proxies`、`/admin/api/config`、`/admin/api/requests?limit=5`、`/admin/api/logs?tail=10` 均返回 HTTP `200`。`GET /admin/api/usage` 于 11:57 读得直连 slot `rph=7/80`，于 12:06 读得直连 slot `rph=13/80`、`rpm=4/30`、`inflight=2/5`（上限 `limit_rph=80`、`limit_rpm=30`、`limit_concurrent=5`），未触发本地 `429`。
- 账号与扩展基线：账号 `#18`（`label=win-chrome`，`authuser=0`，`status=enabled`，`fail_count=0`，`cookie_count=27`，`has_1psidts=true`，`has_osid=true`，来源标记「由浏览器扩展同步」），Cookie 键名含 `__Secure-1PSID`、`__Secure-1PSIDTS`、`__Secure-3PSIDTS`、`OSID`、`SAPISID` 等 27 项。`/home/cpf/.local/bin/gemini-cookie-sync-deploy --verify` 返回 `files_ok: true`、`local_api_auth.status: 200`、`registered: true`、`disable_reasons: []`、`recent_extension_sync_count: 77`。
- 独立进程带同 Cookie 对照请求 `https://gemini.google.com/app`（均在故障刚结束后测得，不经 8083 连接池）：
  - 独立 `curl`：退出码 `0`，耗时 `1.59` 秒，返回 HTTP `200` 并提取 `SNlM0e`。
  - 独立新进程 `bogdanfinn/tls-client`（`profiles.Chrome_146`）：匿名请求耗时 `1.169` 秒（HTTP/2.0 `200`，`body_len=900676`，`has_SNlM0e=false`）；带账号 `#18` Cookie 请求耗时 `1.735` 秒（HTTP/2.0 `200`，`body_len=911762`，`has_SNlM0e=true`）。
- 8083 恢复后实测：
  - 12:03 触发 `GET /admin/api/test` 返回 HTTP `200`（`ok: true`，`total_ms: 10480`，客户端耗时 `10.49` 秒，`proxy_id: 0`，`use_direct: true`，`impersonate: chrome_146`）；`ss -tnap` 观测到 PID `2177265` 新建 `198.18.0.1:43302 -> 198.18.0.126:443` 连接。
  - 12:06:20 至 12:06:57 连续 4 笔业务请求恢复 HTTP `200`（均路由到 `gemini-4-hydrogen` / `Helium High`）：`id=2208`（12:06:20，TTFB `1283` ms，`total_ms=16295`）、`id=2209`（12:06:38，TTFB `1930` ms，`total_ms=77914`）、`id=2210`（12:06:48，TTFB `1918` ms，`total_ms=53955`）、`id=2211`（12:06:57，TTFB `1730` ms，`total_ms=16857`）；随后 12:07:07 `id=2212` 继续返回 HTTP `200`（TTFB `530` ms，`total_ms=44951`）。

## 2. 两次同型故障窗口时间线

### 窗口 1（2026-12-18 晚至 2026-12-19 凌晨）

- 睡前最后一次请求 `gemini.google.com`：`2026-12-18 22:21:18`（`[conv] 续接命中 turn=2`，睡前 15 秒；前序请求 `id=2116` 记录于 `22:20:11`，HTTP `200`，`total_ms=64398`）。
- Windows 进睡眠：`2026-12-18 22:21:33`（`Microsoft-Windows-Kernel-Power` Event ID `42`，`The system is entering sleep.`）。
- Windows 唤醒：`2026-12-18 23:54:38`（`Microsoft-Windows-Power-Troubleshooter` Event ID `1`，`The system has returned from a low power state.`；同期 `506`/`507` 进出 Modern Standby）。
- 醒后扩展与业务首笔：`23:54:52` 扩展同步账号 `#18` 成功；`23:55:07` 首笔业务请求到达（醒后 29 秒，`[conv] 新会话，首轮发 341523 字节`）。
- 连续 5 笔 `502`（`id=2117`–`2121`，时间 `23:55:07` 发起至 `00:07:59` 记账）：
  - `id=2117`（`2026-12-19 00:01:09`，`prompt_chars=341408`）：`取 XSRF 失败: Get "https://gemini.google.com/app": context deadline exceeded`（期间 `23:58:09` `[rotate]` 刷新 `SIDCC` 家族成功）。
  - `id=2118`（`2026-12-19 00:03:29`，`prompt_chars=341408`）：`Post "https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?..."` 报 `net/http: request canceled (Client.Timeout exceeded while awaiting headers)`，对应时间点无 `[conv]` 日志。
  - `id=2119`、`2120`、`2121`：分别于 `00:01:58`、`00:02:19`、`00:03:05` 到达，均在 `00:07:59` 同一秒记为 `502`，错误为 `取 XSRF 失败: Get "https://gemini.google.com/app": context deadline exceeded (Client.Timeout exceeded while awaiting headers)`。
- 自行恢复：`2026-12-19 00:12:44` 新请求进入（`id=2122` 于 `00:13:05` 记账，HTTP `200`，TTFB `2903` ms，`total_ms=19285`），随后至 `01:49:35`（`id=2122`–`2202`）连续成功 81 笔。

### 窗口 2（2026-12-19 凌晨至中午）

- 睡前最后一次请求 `gemini.google.com`：`2026-12-19 01:49:35`（`id=2202`，`[conv] 续接命中 turn=10`，HTTP `200`，TTFB `610` ms，`total_ms=17986`，睡前 11 秒）。
- Windows 进睡眠：`2026-12-19 01:49:46`（Event ID `42`，进入睡眠）。
- Windows 唤醒：`2026-12-19 11:31:59`（Event ID `1`，从低功耗状态恢复，跨约 9 小时 42 分钟睡眠）。
- 醒后扩展与业务首笔：`11:32:05.914` 扩展同步账号 `#18` 成功；`11:32:29.206991484+08:00` 首笔业务请求到达（醒后 30 秒，`[conv] 新会话，首轮发 453586 字节`）。
- 连续 5 笔 `502`（`id=2203`–`2207`，时间 `11:32:29` 发起至 `11:48:13` 记账）：
  - `11:35:30.911` `[rotate]` 刷新 `accounts.google.com` 约 1 秒成功（距唤醒已过 211 秒，超过 90 秒空闲超时）；`11:38:30.950` `id=2203` 二次超时失败，记为 `取 XSRF 失败: Get "https://gemini.google.com/app": net/http: request canceled (Client.Timeout exceeded while awaiting headers)`。
  - `id=2204`（`11:40:49`，`prompt_chars=453541`）：`Post "...StreamGenerate..."` 报 `context deadline exceeded (Client.Timeout exceeded while awaiting headers)`，对应时间点无 `[conv]` 日志。
  - `id=2205`、`2206`、`2207`（`gemini-4-neon`，`prompt_chars=439137`）：分别在 `11:45:05.371`、`11:45:50.855`、`11:46:36.329`（间隔约 45 秒）到达；在首笔满 180 秒时同步退出并于 `11:48:06.913`–`11:48:06.927` 连续执行 3 次 `[rotate]`；7 秒后的 `11:48:13.136100996`、`11:48:13.136132968`、`11:48:13.136251496`（距 `11:32:29.206` 恰好 `943.9` 秒即 15 分 44 秒），3 个等待协程在 `150` 微秒（实测 `150.5` 微秒）内同步失败。
- 清理与恢复：随后 `lsof` 与 `ss -tnap` 显示 PID `2177265` 对外部 TCP 连接清零（仅剩 `127.0.0.1:8083` LISTEN）；12:03 `GET /admin/api/test` 与 12:06 真实业务请求均连续返回 HTTP `200`。

## 3. 源码锚点与依赖 API 边界

- `zexadev/gemini-web2api-go` `v4.37.0`：
  - `internal/app/client.go:59-89`：无代理池时所有直连请求复用全局 `clientCache` 中缓存的 `tls_client.HttpClient`。
  - `internal/app/xsrf.go:178`：`doXSRFFlight` 使用 singleflight 合并同账号并发 `getXSRF` 调用，使后到并发请求与首笔共享同一次上游等待并同步退出。
  - `internal/app/conversation.go:362-382`：`convXSRF` 在首次 `getXSRF` 失败后调用 `rotateAccount` 并二次执行 `getXSRF`；二次失败时未保留 `err2`，日志与返回值沿用首次 `err`。
- `github.com/bogdanfinn/tls-client@v1.14.0`：
  - `roundtripper.go:339-347`：构建 `http2.Transport` 设置 `IdleConnTimeout: 90s`，未设置 `ReadIdleTimeout`（保持 `0`，不发送 HTTP/2 PING 探活）。
  - `client_options.go`：`TransportOptions` 结构体未暴露 `http2.Transport` 的 `ReadIdleTimeout` 与 `PingTimeout` 字段，仅暴露 `IdleConnTimeout`、`DisableKeepAlives` 等配置及客户端级 `CloseIdleConnections()`。
- `github.com/bogdanfinn/fhttp@v0.6.8`：
  - `http2/transport.go:1197`：复用缓存的 `ClientConn` 时立即调用 `cc.idleTimer.Stop()`。
  - `http2/transport.go:1322-1340`：请求因 `Client.Timeout` 取消时仅发送 `RST_STREAM` 并调用 `cc.forgetStreamID(cs.ID)`，不关闭也不 `MarkDead` 底层 `ClientConn`。

## 4. 上游查重与 Issue #182 提交记录

- 上游仓库：https://github.com/zexadev/gemini-web2api-go，最新正式版为 `v4.37.0`（`56db53e`），仓库 issue、作者回复与 commit 均以中文为主。
- 查重范围：核对全部 23 条 open issue，并以 `CloseIdleConnections`、`ReadIdleTimeout`、`tls-client`、`http2`、`休眠`、`睡眠`、`连接池`、`Client.Timeout`、`WSL`、`awaiting headers`、`取 XSRF 失败`、`超时`、`挂起` 等关键词检索 open 与 closed issue（逐条复核 `#89`、`#106`、`#81` 等），未发现同类报告。
- 已提交 Issue：https://github.com/zexadev/gemini-web2api-go/issues/182（状态 `OPEN`，正文 3943 字节，提交日期 `2026-12-19`）。
- 标题：`[Bug] 直连 tls-client 在休眠唤醒后复用半开 HTTP/2 连接，上游超时不驱逐缓存导致连续 502 约 15 分钟 (v4.37.0)`。
- 建议修复方向：
  1. 主建议：直连路径命中 `isUpstreamTimeout(err)` 时，对当前命中的 `tls_client.HttpClient` 调用 `CloseIdleConnections()`，并按指针比对从 `clientCache` 中删除该条目，避免仍有并发流占用旧 `ClientConn`（`len(cc.streams) > 0`）时单靠 `CloseIdleConnections()` 关不掉活跃连接。
  2. 可选补充：后续若 `tls-client` 暴露 `ReadIdleTimeout` 可启用 HTTP/2 PING 探活；或在 `getTLSClient()` / 后台检测墙钟相对单调时钟的跳跃后主动轮换直连缓存客户端。
  3. 可观测性顺带修复：`convXSRF`（`internal/app/conversation.go:370-382`）在二次 `getXSRF` 失败时保留或记录 `err2`，避免被首次 `Client.Timeout` 遮蔽。

## 5. 未核实次级项

- 休眠期间外部链路（Mihomo TUN / NAT / 上游）静默丢弃 TCP 状态且未发 FIN/RST，及 `11:48:13.136` 同步唤醒由内核 `ETIMEDOUT` 触发 `readLoop` 清理 `ClientConn` 属于基于源码与时间线的机制推断，未在宿主机抓包或采进程 goroutine dump 直接记录。
- 两次故障中紧随 `取 XSRF 失败` 之后、同 `prompt_chars` 却记为 `Post StreamGenerate` 超时且无 `[conv]` 日志的两笔请求（`id=2118` 与 `id=2204`）未反查具体代码入口。
