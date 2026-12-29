# Gemini Web2API：180 秒总超时、跨重试累计耗时与两类 context deadline exceeded 分诊

> Sources: 本机 `gemini-web2api-go` 请求数据库、journal、OMP 日志、Windows 电源事件与 `gemini-web2api-go` `v4.37.0` 源码只读核验，2026-12-20；`bogdanfinn/tls-client@v1.14.0` 与 `bogdanfinn/fhttp@v0.6.8` 源码直读，2026-12-20；客户端中断和续接重试对账，2026-12-29
> Raw: [Gemini Web2API：180 秒总超时、跨重试累计耗时与两类 context deadline exceeded 分诊实测（2026-12-20）](../../raw/ai-coding-agents/2026-12-20-gemini-web2api-request-timeout-and-long-tail-audit.md); [Gemini Web2API 续接失败与压缩对账](../../raw/ai-coding-agents/2026-12-29-gemini-web2api-compaction-and-continuation.md)
> Updated: 2026-12-29

## Overview

`gemini-web-local` 的 `context deadline exceeded` 在 `gemini-web2api-go` 里对应两类不同故障：一类是 Windows 休眠唤醒后复用半开 HTTP/2 连接造成的连续 502，另一类是长上下文请求撞上 180 秒单次硬上限后的流式截断。后一类中 `requests` 表记录的 `total_ms` 是跨重试累计墙钟时长，不是单次生成时长——数据库里超过 180 秒的「成功」记录全部是首轮零输出超时后退避重试的累计值，窗口内单次成功最长 174218 ms。因此默认保持 `request_timeout_sec=180` 加上 `retry_on_timeout=true` 已足以覆盖常态，盲目调高总超时只会让停滞请求更晚进入重试。

## 两类超时快速分诊

近 3 天快照（2026-12-20 21:33 CST，共 949 条请求、562 条 200、387 条 502）里共有 27 条超时，全部记为 `status=502`、`total_ms=0`。

| 维度 | 休眠唤醒半开 HTTP/2（10 条） | 非休眠 180 秒流式截断（17 条） |
|---|---|---|
| 错误文本 | 8 条 `取 XSRF 失败: Get "https://gemini.google.com/app" ...`、2 条 `Post "...StreamGenerate..." ... awaiting headers` | 7 条裸 `context deadline exceeded`、10 条 `net/http: request canceled (Client.Timeout or context cancellation while reading body)` |
| 发生窗口 | 2026-12-18 23:55:07–00:07:59 与 2026-12-19 11:32:29–11:48:13 两个 Windows 睡眠唤醒后的 15–16 分钟 | 分散在日常，全部 `prompt_chars >= 151536`，夜间 20:00–01:06 集中 14 条（其中 21:00–22:59 占 11 条），午间 12:00 档 3 条 |
| 与唤醒关系 | 紧随 `Microsoft-Windows-Power-Troubleshooter` Event ID 1 之后 | 无。例如 #2657 距最近唤醒 11:29:55 已隔 30 分钟 |
| 处置 | `systemctl --user restart gemini-web2api.service` 清空旧连接池；上游 Issue #182 待修复 | 保持 180 秒加超时重试即可；单次卡住时先切模型或压缩上下文 |

两种非休眠文案是同一次 180 秒超时的竞态产物：`tls-client@v1.14.0/client.go` 给请求同时挂 `context.WithDeadline` 与独立 `time.Timer`，`fhttp@v0.6.8/client.go` 的 `cancelTimerBody.Read` 把超时包装成 `net.Error`，谁先触发就记哪一种文案。

## 核心源码机制

### 计时起点在重试循环之外

`v4.37.0` 的 `internal/app/conversation.go:527-529` 是 `t0 := time.Now()` 紧接 `for attempt := 0; attempt < rtCfg().RetryAttempts; attempt++`，`internal/app/gemini.go:1025-1069` 的单轮路径同样如此。第 530 行 `doGeminiRequest` 是单轮上游调用，受 `tls-client` 180 秒硬限；单次请求不可能跑过 180 秒后正常收尾。

超时且尚未输出任何内容时（`conversation.go:560` 的 `tracker.emitted == "" && rtracker.emitted == ""`），`retryAfterTimeout`（`gemini.go:1666-1670`）放行，代码按 `retry_delay_sec=2` 休眠 2 秒后 `continue`，最多重试 `retry_attempts=3` 次。续接路径的超时重试不打日志（`conversation.go:567-572` 只对出错话术打印），单轮路径会打印 `retry %d/%d`（`gemini.go:1112-1115`），这就是从日志里难以直接数出重试轮数的原因。

### `TotalMs` 是跨重试累计，`TTFBMs` 是最终轮的

成功时 `conversation.go:613-614` 写入 `TTFBMs: ttfb` 与 `TotalMs: time.Since(t0).Milliseconds()`：前者只取最终成功那一轮的首字节耗时，后者是含所有失败轮的全程墙钟。`conversation.go:744` 的 `retryRes.TotalMs += res.TotalMs` 只用于模型输出无法解析的 `tool_call` 修复重试，会伴随 `[conv] unparseable tool_call` 日志，本库样本未走该路径。

每一失败轮占 180000 ms 超时加 2000 ms 退避，即 182000 ms；因此 9 条超过 180000 ms 的成功记录 9/9 精确符合 `N × 182000 + 余数`，余数全部小于 180000：

| ID | total_ms | 分解 | ttfb_ms |
|---|---|---|---|
| #1959 | 213868 | 1×182000 + 31868 | 2017 |
| #1981 | 203211 | 1×182000 + 21211 | 17798 |
| #2107 | 203191 | 1×182000 + 21191 | 1830 |
| #1781 | 201852 | 1×182000 + 19852 | 2091 |
| #1782 | 219558 | 1×182000 + 37558 | 2796 |
| #1770 | 241408 | 1×182000 + 59408 | 2692 |
| #1677 | 272400 | 1×182000 + 90400 | 2618 |
| #1639 | 276196 | 1×182000 + 94196 | 4021 |
| #1666 | 412645 | 2×182000 + 48645 | 1736 |

journal 起止时间逐条印证：#1981 从 19:43:15 到 19:46:45、#1959 从 00:19:24 到 00:23:01、#1666 从 22:16:48 到 22:23:45、#1639 从 21:52:20 到 21:56:56。其中 #1781、#1782、#1770、#1677、#1639、#1666 六条在 2026-12-20 12:3x 快照中捕获，已因 `retention_days=3` 滚出当前库。

### 已输出内容即禁止重试

`conversation.go:560-562` 与 `gemini.go:1104-1106` 都在 `tracker.emitted`、`rtracker.emitted` 非空时直接 `break`。#2657 已向客户端吐出 893 字符 thinking，于 12:00:24.327 发出后 12:03:27.099 断流（182.772 秒），因此单轮终止而非重试；#2347、#2348 各自约 182 秒即停，同样落在这一分支。相反 #2104、#2105 的起止跨时约 400 秒与 362 秒，对应零输出首轮超时后进入后续重试仍失败。

## 延迟分布：区分两种口径

2026-12-20 21:33 CST 快照，`status=200`，单位毫秒：

| 模型 | 口径 | n | p50 | p90 | p95 | p99 | max | ttfb p50 / p95 |
|---|---|---|---|---|---|---|---|---|
| gemini-4-neon | 单次成功（<180000） | 280 | 18236 | 55431 | 93554 | 112008 | 130441 | 3043 / 9750 |
| gemini-4-hydrogen | 单次成功（<180000） | 279 | 24608 | 66681 | 85208 | 161071 | 174218 | 1090 / 5540 |

若不剔除跨重试行，表观 max 分别被 #1981 抬到 203211、被 #1959 抬到 213868，其余分位数不变。175000–180000 ms 区间为 0 条，单次成功上沿是 #2675 的 174218 ms（`ttfb=1817`、`prompt_chars=202944`）。

按 `prompt_chars` 分档，族 B 超时并不随上下文长度单调增加：150k–250k 档 10 条最多（该档 171 条、成功均值 40679 ms），而 400k+ 档 369 条里只有 5 条、成功均值 28620 ms；50k–150k 档 168 条为 0 条。journal 里大量续接命中只发几KB增量，真正容易触线的是新会话首轮大包叠加 thinking 模式。

## OMP 45 秒首事件超时与后台孤儿请求

`/home/cpf/.omp/agent/config.yml` 的 `providers.streamFirstEventTimeoutSeconds=45` 是全 provider 全局项。而 `gemini.go:1355`、`gemini.go:1377` 构造上游请求时未绑定客户端 `r.Context()`，OMP 在首 45 秒无首事件时取消并重发，旧请求不会中止，继续在后台占满 180 秒。

- #2347/#2348：22:33:53 与 22:34:38 两次相同 533834 字节载荷的新会话分别于 22:36:55、22:37:40 满约 182 秒双双失败。
- #1959/#1956：00:19:24 续接请求卡住，45 秒后的 00:20:09 重发以 52006 ms 成功，旧孤儿后台重试后于 00:23:01 以 213868 ms 入库。
- `gemini.go:1262-1272` 明确 `stream_idle_timeout_sec` 只给老协议 `StreamGenerate` 用，新协议 `processSession` 的下行长轮询约 60 秒空闲一次，装看门狗会误杀。

另一次请求中，反代在同一网页会话尝试修复坏工具调用。OMP 等流超时后重试，旧请求仍占着续接点，约 `89` 秒后才记为完成。重试转为新网页会话，重发历史触及反代的字节上限，OMP 随后压缩。取消传递问题已提交 [#217](https://github.com/zexadev/gemini-web2api-go/issues/217)；取消旧请求与恢复已经推进的网页会话是两件事。见 [五例压缩与续接排查](gemini-web2api-compaction-and-responses.md)。

## 配置取舍与常见误区

- **保持 `request_timeout_sec=180` 加 `retry_on_timeout=true`**：单次成功最长 174218 ms，超过 180 秒的成功全部靠重试兜底，调高到 240–300 只会让零输出停滞更晚进入重试。它唯一可能帮到的是已输出部分思考链后受 `conversation.go:560` 限制无法重试的请求（如 #2657），但这类中途停流放宽后能否完成尚无回放对照。
- **`stream_idle_timeout_sec`**：当前 0，只作用于老协议 `StreamGenerate`，不覆盖 `processSession`。
- **`stream_keepalive_sec`**：当前 0，依 `runtime.go:87-88` 开启后会把 HTTP 状态码提前锁成 200，改变客户端按状态码重试的语义。
- **`streamFirstEventTimeoutSeconds`**：OMP 顶层全局项，放宽会波及其他 provider 的停滞检测。
- **版本核验**：排查前先确认运行二进制版本；本机运行的是 `v4.37.0`（`56db53e`），同目录 Git 工作树停在 `0eafbdb`，源码锚点必须以运行版本为准。

## 事实、推断与未核实边界

- 已核实：27 条超时的两族分类与 ID 清单、17 条的小时分布、9 条跨重试成功记录的 `N×182000+余数` 分解与 journal 起止、分位数与分桶统计、全部源码锚点、运行配置。
- 有条件推断：#2347/#2348 在 45 秒后至 180 秒前已有局部输出进入 `tracker`/`rtracker` 从而触发禁止重试分支（由 182 秒即停推知，无逐帧日志）；#2104/#2105 的跨时对应多轮重试，超时重试本身不打印逐轮时间戳。
- 未核实：夜间 21:00–22:59 的故障集中有多少来自用户活跃密度、多少来自 Google 上游负载，未按分时段请求量归一化；放宽 `request_timeout_sec` 后 #2657 这类中途停流请求能否完成；上游 Issue #182 尚未合并修复。

## See Also

- [Gemini Web2API：WSL2 休眠唤醒后的半开 HTTP/2 连续 502 与上游 Issue #182](gemini-web2api-sleep-wake-stale-http2-502.md) — 本文件族 A 的完整根因闭环与即时止损
- [uv-bun 多目标网关更新器：三服务接入与安全替换](uv-bun-multi-target-updater.md) — 运行二进制 `v4.37.0` 与本地 Git 工作树 `0eafbdb` 的分叉由来
- [OMP HTTP 首事件与首输出的计时边界](../omp-config/http-first-output-deadline.md) — `streamFirstEventTimeoutSeconds` 的通用语义
- [本机链路的超时预算：OMP、Headroom 与 copilot-api](../copilot-gateway/local-hop-timeout-budget.md) — 其他链路层的超时取值与分界
- [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据](gemini-web2api-rate-limit-and-ip-slots.md) — 排除本地 429 限流后的 502 归因
- [Gemini Web2API：tool_call 围栏外尾随杂字、服务端续接自污染与 502/修复重试双守卫绕过](gemini-web2api-tool-fence-trailing-text-and-guard-bypass.md) — 同套 v4.37.0 代理在提示词级 tool_call 围栏与服务端续接下的尾随杂字放大及双守卫绕过机制
