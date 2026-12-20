# Gemini Web2API：180 秒总超时、跨重试累计耗时与两类 context deadline exceeded 分诊实测（2026-12-20）

> Source: 本机 `gemini-web2api-go`（`http://127.0.0.1:8083`）排障实测（`data/gemini.db` 只读查询、`journalctl --user -u gemini-web2api.service`、`/home/cpf/.omp/logs/*.log`、Windows `Power-Troubleshooter` 电源事件）；`zexadev/gemini-web2api-go` `v4.37.0` 源码直读（GitHub `gh api contents?ref=v4.37.0`）、`bogdanfinn/tls-client@v1.14.0` 与 `bogdanfinn/fhttp@v0.6.8` 源码直读；GitHub Issue https://github.com/zexadev/gemini-web2api-go/issues/182 ；本机 `kv.runtime_config` 与 `/home/cpf/.omp/agent/config.yml` 非敏感项
> Collected: 2026-12-20
> Published: 2026-12-20

## 1. 运行态核验与配置快照（2026-12-20 21:33 CST）

- 本机请求数据库：`/home/cpf/code-inside/gemini-web2api-go/data/gemini.db` 的 `requests` 表，锁定快照时刻 `2026-12-20 21:33:34 CST`，共 `949` 条，时间范围 `2026-12-17 20:20:45` 至 `2026-12-20 21:32:23`（UTC+8）；按状态分为 `status=200` 共 `562` 条、`status=502` 共 `387` 条。
- 本机运行时配置（`kv` 表 `runtime_config`，仅摘非敏感项）：`request_timeout_sec=180`、`retry_on_timeout=true`、`retry_attempts=3`、`retry_delay_sec=2`、`stream_idle_timeout_sec=0`、`stream_keepalive_sec=0`、`web_channel=false`、`multi_turn=true`、`retention_days=3`、`per_ip_concurrent=5`、`per_ip_rpm=30`、`per_ip_rph=80`、`impersonate=chrome_146`。
- OMP 侧：`/home/cpf/.omp/agent/config.yml` 的 `providers.streamFirstEventTimeoutSeconds` 为 `45`，属全 provider 顶层全局项，非 `gemini-web-local` 专属。
- 运行二进制与源码树版本分叉：运行中程序为 `v4.37.0`（commit `56db53e`），而同目录 Git 工作树停在 `0eafbdb`（`4.33.1 + #118`）；本次源码锚点一律以 `v4.37.0` 标签为准，版本分叉细节见既有 raw `2026-12-19-gemini-web2api-v4370-binary-tree-and-extension-audit.md`。
- `v4.37.0` `internal/app/runtime.go`：第 80 行定义 `RetryOnTimeout bool`；第 87-88 行 `StreamKeepaliveSec` 注释明确「开了之后慢请求会先开流，失败只能在流里报错、HTTP 状态码锁成 200」；第 90 行 `StreamIdleTimeoutSec` 注释「总超时 request_timeout_sec 管不到首字节到了但之后挂着」；第 187 行 `request_timeout_sec` 允许范围 `5`–`1200`；第 196 行 `stream_idle_timeout_sec` 允许 `0`–`600`；第 205 行 `stream_keepalive_sec` 允许 `0`–`300`。
- `v4.37.0` `internal/app/client.go:61-82`：客户端缓存 key 带上超时值，注释「超时是建客户端时定死的，面板改了 request_timeout_sec 要立刻作用到新请求」，第 78 行 `tls_client.WithTimeoutSeconds(timeout)`。
- `bogdanfinn/tls-client@v1.14.0/client.go`：第 64 行 `DefaultTimeoutSeconds = 30`，第 88 行 `timeout: time.Duration(DefaultTimeoutSeconds) * time.Second`，第 200 行 `http.Client{ Timeout: config.timeout }`，即每次请求硬上限等于 `request_timeout_sec`。
- `bogdanfinn/fhttp@v0.6.8/client.go`：第 286-289 行给响应体套 `cancelTimerBody`；第 335-415 行 `setRequestCancel` 同时用 `context.WithDeadline` 与独立 `time.Timer`；第 921-951 行 `cancelTimerBody.Read` 在超时后把读错误包装成 `net.Error`（`Timeout()=true`），文案为 `net/http: request canceled (Client.Timeout or context cancellation while reading body)`。

## 2. 27 条超时的两族分类（全部 `status=502`、`total_ms=0`）

以 `error` 文本精确分为两族，共 `27` 条：

### 族 A：休眠唤醒后半开 HTTP/2 连续 502（10 条）

ID 为 `2117`、`2118`、`2119`、`2120`、`2121`、`2203`、`2204`、`2205`、`2206`、`2207`：8 条 `取 XSRF 失败: Get "https://gemini.google.com/app" ...`，2 条 `Post "...StreamGenerate..." ... awaiting headers`，集中在 `2026-12-18 23:55:07`–`00:07:59` 与 `2026-12-19 11:32:29`–`11:48:13` 两个 Windows 睡眠唤醒窗口。此族已由既有 raw `2026-12-19-gemini-web2api-sleep-wake-http2-502-and-issue-182.md` 冻结证据，本文件只做分界引用。上游 Issue https://github.com/zexadev/gemini-web2api-go/issues/182 于 `2026-12-20` 复核仍为 `OPEN`、0 评论，运行版本与上游最新正式版均为 `v4.37.0`。

### 族 B：非休眠 180 秒 `StreamGenerate` 截断（17 条）

两种报错文案，本质是同一次 180 秒超时的竞态产物：

- 裸 `context deadline exceeded`（7 条）：`1820`、`2025`、`2277`、`2344`、`2345`、`2348`、`2657`。
- `net/http: request canceled (Client.Timeout or context cancellation while reading body)`（10 条）：`1826`、`1854`、`2104`、`2105`、`2108`、`2153`、`2278`、`2329`、`2347`、`2380`。

按模型：`gemini-4-neon` 9 条、`gemini-4-hydrogen` 8 条。`prompt_chars` 最小 `151536`、最大 `531325`，无一条低于 `151536`。

| ID | 时间（UTC+8） | 模型 | prompt_chars | 文案 |
|---|---|---|---|---|
| 1820 | 2026-12-17 21:25:56 | gemini-4-hydrogen | 223715 | 裸 deadline |
| 1826 | 2026-12-17 21:29:50 | gemini-4-hydrogen | 249918 | reading body |
| 1854 | 2026-12-17 21:43:38 | gemini-4-hydrogen | 336339 | reading body |
| 2025 | 2026-12-18 20:48:11 | gemini-4-neon | 245538 | 裸 deadline |
| 2104 | 2026-12-18 21:23:04 | gemini-4-hydrogen | 183568 | reading body |
| 2105 | 2026-12-18 21:23:11 | gemini-4-hydrogen | 183568 | reading body |
| 2108 | 2026-12-18 21:55:23 | gemini-4-hydrogen | 170745 | reading body |
| 2153 | 2026-12-19 01:06:10 | gemini-4-hydrogen | 151536 | reading body |
| 2277 | 2026-12-19 12:52:30 | gemini-4-neon | 196070 | 裸 deadline |
| 2278 | 2026-12-19 12:52:30 | gemini-4-neon | 196070 | reading body |
| 2329 | 2026-12-19 22:01:09 | gemini-4-hydrogen | 170366 | reading body |
| 2344 | 2026-12-19 22:20:37 | gemini-4-neon | 530427 | 裸 deadline |
| 2345 | 2026-12-19 22:23:39 | gemini-4-neon | 531325 | 裸 deadline |
| 2347 | 2026-12-19 22:36:55 | gemini-4-neon | 531325 | reading body |
| 2348 | 2026-12-19 22:37:40 | gemini-4-neon | 531325 | 裸 deadline |
| 2380 | 2026-12-19 23:09:23 | gemini-4-neon | 426876 | reading body |
| 2657 | 2026-12-20 12:03:27 | gemini-4-neon | 284833 | 裸 deadline |

按 UTC+8 小时分布：`20` 时 1 条、`21` 时 6 条、`22` 时 5 条、`23` 时 1 条、`01` 时 1 条、`12` 时 3 条。夜间 `20:00–01:06` 合计 `14` 条（其中 `21:00–22:59` 占 `11` 条），午间 `12:00` 档 `3` 条，`14 + 3 = 17`。

## 3. 单次 180 秒硬上限与跨重试累计 TotalMs（关键更正）

### 3.1 源码证据

`v4.37.0` `internal/app/conversation.go`：

- 第 527 行 `t0 := time.Now()`，第 529 行 `for attempt := 0; attempt < rtCfg().RetryAttempts; attempt++`，即计时起点在重试循环之外。
- 第 530 行 `doGeminiRequest(...)` 为单轮上游调用，受 `tls-client` 的 180 秒硬限。
- 第 560-562 行：`if tracker.emitted != "" || rtracker.emitted != "" { break }`，已向客户端输出正文或思考链即跳出循环、不再重试（避免重复输出）。
- 第 563-565 行：`if !retryAfterTimeout(err) { break }`。
- 第 567-572 行：若还有重试次数则 `time.Sleep(time.Duration(rtCfg().RetryDelaySec) * time.Second)`（本机 2 秒）后 `continue`；仅 `errors.Is(err, errUpstreamFailureReply)` 时打印 `retry %d/%d`，超时重试本身无日志。
- 第 613 行 `TTFBMs: ttfb`（仅最终成功那一轮的首字节耗时）；第 614 行 `TotalMs: time.Since(t0).Milliseconds()`（跨全部轮次墙钟累计）。
- 第 744 行 `retryRes.TotalMs += res.TotalMs`：仅用于模型输出无法解析的 `tool_call` 修复重试，伴随日志 `[conv] unparseable tool_call (%s); retrying once on same conversation`，本库全部 `>180s` 样本均未出现该日志。
- 第 644 行 `[conv] 新会话，首轮发 %d 字节（tools=%d）`；第 647 行 `[conv] 续接命中 turn=%d，只发 %d 字节...`。
- 第 660-708 行外层 `for try := 0; try < maxCookieTries; try++` 按账号挑选重试；第 698 行 `runConversationTurn(...)`。

`v4.37.0` `internal/app/gemini.go`：

- 第 1025 行 `t0 := time.Now()`，第 1069 行 `for attempt := 0; attempt < rtCfg().RetryAttempts; attempt++`（单轮非续接路径同样把计时起点放在循环外）。
- 第 1104-1106 行 `if tracker.emitted != "" || rtracker.emitted != "" { break }`。
- 第 1108-1110 行 `if !retryAfterTimeout(err) { ...; break }`。
- 第 1112-1115 行超时后 `logf("retry %d/%d: %v", ...)` 与 `time.Sleep(...)` 再 `continue`（此处超时重试会打日志；续接路径 `conversation.go:567-572` 不打）。
- 第 1203-1215 行成功时构造 `StreamResult`，第 1213 行 `TTFBMs: ttfb`、第 1214 行 `TotalMs: time.Since(t0).Milliseconds()`。
- 第 1262-1272 行 `readBodyWithIdle` 注释明确「只给老协议（StreamGenerate）用：新协议 processSession 的下行长轮询本来就约 60 秒空闲一次...装了会误杀」，故 `stream_idle_timeout_sec` 不覆盖 `processSession`。
- 第 1355 行 `http.NewRequest("POST", endpoint, ...)`（stdlib 出口）、第 1377 行 `fhttp.NewRequest("POST", endpoint, ...)`（tls-client 出口），两处均未绑定客户端 `r.Context()`。
- 第 1666-1670 行：`func retryAfterTimeout(err error) bool { return rtCfg().RetryOnTimeout || !isUpstreamTimeout(err) }`。

### 3.2 数据库实证：`>180s` 成功记录全部是 `N × 182000 ms + 余数`

每失败一轮占 `180000` ms 超时 + `2000` ms 退避 = `182000` ms；最终成功轮耗时均为数十秒，远小于 `180000`。余数全部 `< 180000`，`ttfb_ms` 记的是最终成功那一轮的首包，不是全程流式首包。

当前快照（2026-12-20 21:33 CST，3 条）：

| ID | 时间（UTC+8） | 模型 | upstream_model | total_ms | 分解 | ttfb_ms | prompt_chars |
|---|---|---|---|---|---|---|---|
| 1959 | 2026-12-18 00:23:01 | gemini-4-hydrogen | 4 Hydrogen High | 213868 | 1×182000 + 31868 | 2017 | 374597 |
| 1981 | 2026-12-18 19:46:45 | gemini-4-neon | 3.5 Flash-Lite | 203211 | 1×182000 + 21211 | 17798 | 190819 |
| 2107 | 2026-12-18 21:50:12 | gemini-4-hydrogen | 4 Hydrogen High | 203191 | 1×182000 + 21191 | 1830 | 78388 |

早间 `2026-12-20 12:3x CST` 快照（在 `retention_days=3` 滚动清理前捕获，6 条已滚出当前库，数值为当时原始查询输出）：

| ID | 时间（UTC+8） | 模型 | total_ms | 分解 | ttfb_ms |
|---|---|---|---|---|---|
| 1781 | 2026-12-17 00:50:46 | gemini-4-hydrogen | 201852 | 1×182000 + 19852 | 2091 |
| 1782 | 2026-12-17 00:53:22 | gemini-4-hydrogen | 219558 | 1×182000 + 37558 | 2796 |
| 1770 | 2026-12-16 22:49:53 | gemini-4-hydrogen | 241408 | 1×182000 + 59408 | 2692 |
| 1677 | 2026-12-16 22:28:59 | gemini-4-hydrogen | 272400 | 1×182000 + 90400 | 2618 |
| 1639 | 2026-12-16 21:56:56 | gemini-4-hydrogen | 276196 | 1×182000 + 94196 | 4021 |
| 1666 | 2026-12-16 22:23:45 | gemini-4-hydrogen | 412645 | 2×182000 + 48645 | 1736 |

合计 `9/9` 命中 `N × 182000 + 余数` 形态，余数全部 `< 180000`。

journal 起止印证（`-t gemini-web2api-go`）：

- `#1981`：`19:43:15 [conv] 新会话，首轮发 190847 字节（tools=18）` → `19:46:45` 记账 `203211` ms（`≈ 182000 + 21211`）；期间 `19:43:09`–`19:43:21` 账号 `#17` 401 停用、`19:44:41` 收到新 cookie 恢复。
- `#1959`：`00:19:24 [conv] 续接命中 turn=4，只发 119906 字节` → `00:23:01` 记账 `213868` ms（`≈ 182000 + 31868`）；`+45s` 的 `00:20:09 [conv] 新会话，首轮发 374648 字节（tools=9）` 走 `id=1956` 以 `52006` ms 成功。
- `#1666`：`22:16:48 [conv] 新会话，首轮发 185388 字节` → `22:23:45` 记账 `412645` ms（`≈ 2×182000 + 48645`）。
- `#1639`：`21:52:20 [conv] 新会话，首轮发 485007 字节` → `21:56:56` 记账 `276196` ms（`≈ 182000 + 94196`）。

## 4. 延迟分布（严格区分「单次成功」与「跨重试累计」两种口径）

`2026-12-20 21:33 CST` 快照，`status=200`，单位毫秒：

- `gemini-4-neon`，仅单次成功（`total_ms < 180000`，`n=280`）：`total` p50 `18236`、p90 `55431`、p95 `93554`、p99 `112008`、max `130441`；`ttfb` p50 `3043`、p95 `9750`、max `119869`。
- `gemini-4-neon`，全部 `200`（`n=281`，含 `#1981`）：表观 max 被抬到 `203211`，其余分位数不变。
- `gemini-4-hydrogen`，仅单次成功（`total_ms < 180000`，`n=279`）：`total` p50 `24608`、p90 `66681`、p95 `85208`、p99 `161071`、max `174218`；`ttfb` p50 `1090`、p95 `5540`、max `107601`。
- `gemini-4-hydrogen`，全部 `200`（`n=281`，含 `#1959`）：表观 max 被抬到 `213868`。
- `175000`–`180000` ms 区间为 `0` 条；单次成功上沿是 `#2675`（`174218` ms，`2026-12-20 12:22:06`，`gemini-4-hydrogen` / `Helium High`，`ttfb=1817`，`prompt_chars=202944`）。

按 `prompt_chars` 五档（`949` 条快照，`ok` 指 `status=200`）：

| 区间 | 总条数 | ok 条数 | ok 平均 total_ms | 族 B 超时条数 |
|---|---|---|---|---|
| 0–50k | 5 | 1 | 6219 | 0 |
| 50k–150k | 168 | 64 | 26697 | 0 |
| 150k–250k | 171 | 95 | 40679 | 10 |
| 250k–400k | 236 | 196 | 31187 | 2 |
| 400k+ | 369 | 206 | 28620 | 5 |

族 B 超时并非随上下文长度单调增加：`150k–250k` 档 10 条最多，而 `400k+` 档仅 5 条、成功均值反而最低。

## 5. OMP 45 秒首事件超时与后台孤儿请求

- `#2347`/`#2348`（`2026-12-19`）：journal `22:33:53 [conv] 新会话，首轮发 533834 字节（tools=18）`，`+45s` 的 `22:34:38 [conv] 新会话，首轮发 533834 字节（tools=18）`（两笔同载荷重发）；分别于 `22:36:55`（`#2347`，reading body）与 `22:37:40`（`#2348`，裸 deadline）满约 182s 失败。上游请求未绑定 `r.Context()`（`gemini.go:1355,1377`），OMP 取消的首条请求不会中止，继续在网关后台跑满 180 秒。
- `#1959`/`#1956`（`2026-12-18`）：`00:19:24` 续接请求卡住，`+45s` 的 `00:20:09` OMP 重发走新会话并以 `52006` ms 成功（`id=1956`，`ttfb=3426`），而首条孤儿继续在后台跑满 180 秒后静默重试，于 `00:23:01` 以 `213868` ms 成功入库（`id=1959`）。
- `#2104`/`#2105`（`2026-12-18`）：journal `21:16:24` 与 `21:17:09` 各有 `[conv] 新会话，首轮发 183641 字节（tools=9）`，两笔分别于 `21:23:04`、`21:23:11` 记账为 reading body 超时，起止跨时约 `400s`/`362s`，对应零输出首轮超时后进入后续重试轮仍失败。超时重试本身不打印逐轮时间戳，无法从日志还原每轮切分点。
- `#2657`（`2026-12-20`）：Windows `Microsoft-Windows-Power-Troubleshooter` Event ID `1` 最近唤醒为 `11:29:55`；OMP 日志 `omp.2026-12-20.2397663.log` 记 `12:00:24.327` 发请求、`12:03:27.099` 报 `context deadline exceeded`（`182.772` 秒），期间已向客户端输出 `893` 字符 thinking（`kind: thinking`），因 `conversation.go:560` 已输出禁重试而直接终止；journal `12:00:24 [conv] 新会话，首轮发 285271 字节（tools=18）`，相邻的 `12:02:22 [conv] 新会话，首轮发 618617 字节（tools=9）` 等其他模型请求同期成功。

## 6. 配置取舍与未核实边界

- `request_timeout_sec=180` 配合 `retry_on_timeout=true`、`retry_attempts=3`、`retry_delay_sec=2` 足以覆盖常态：单次成功最长 `174218` ms 且 `175000`–`180000` 区间为空，9 条跨 `180000` ms 的 `total_ms` 全部由重试兜底。把 `request_timeout_sec` 调高到 `240`–`300` 只会让零输出停滞请求更晚进入重试；它唯一可能帮到的是已输出部分思考链后受 `conversation.go:560` 限制无法重试的请求（如 `#2657`），但这类中途停流放宽超时后能否完成尚无回放对照。
- `stream_idle_timeout_sec` 依 `gemini.go:1262-1272` 只作用于老协议 `StreamGenerate`，不覆盖 `processSession`；`stream_keepalive_sec` 依 `runtime.go:87-88` 开启后会把 HTTP 状态码提前锁为 200，改变客户端按状态码重试的语义；OMP `streamFirstEventTimeoutSeconds=45` 是全 provider 全局项，放宽会波及其他上游。
- 未核实：夜间 `21:00–22:59` 故障集中有多少来自用户活跃密度、多少来自 Google 上游负载，未按分时段请求量做归一化；`#2347`/`#2348` 在 45s 后至 180s 前是否已有局部输出进入 `tracker`/`rtracker`（由 182s 即停推知，但无逐帧日志）；上游 Issue #182 尚未合并修复。
