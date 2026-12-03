# Antigravity CLI `gemini-4-neon` 503 容量耗尽：本机日志与线上记录

> Source: 本机 `~/.gemini/antigravity-cli/log/cli-20261203_233530.log`；Google AI Developers Forum 主题 139853、201319、204899、198078、184984；Reddit `r/google_antigravity` 帖子 1ybxb7m
> Collected: 2026-12-04
> Published: Unknown

## 1. 快照与统计口径

|项目|值|
|---|---|
|文件|`~/.gemini/antigravity-cli/log/cli-20261203_233530.log`|
|快照时刻|2026-12-04T00:31:17|
|文件大小|287203 字节|
|文件行数|1990|
|匹配正则|`No capacity available for model ([\w.-]+)`|
|匹配行数|136|
|`gemini-4-neon-high`|124|
|`gemini-4-neon-medium`|12|
|首条|I1203 23:42:28，行 279|
|末条|I1204 00:27:36，行 1948|

日志由运行中的 `agy` 持续追加，上述数字是快照读数，不是完整事件的终值。

按行出现的日志位置分类：`machine_generate.go:596` 重试记录 128 行，`errorreport.go:282` 执行器错误 8 行。

## 2. 原文摘录

请求端点（首个 `streamGenerateContent` 请求）：

```
I1203 23:36:50.143104    5856 http_helpers.go:816] URL: https://daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse Trace: 0x5534b36cfc893a00 ResponseID: jowRa9vtHuyG1sgPjY6gwAQ
```

首条 503：

```
I1203 23:42:28.158485   12533 machine_generate.go:596] Run: attempt 1 failed (transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-high on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-high on the server), retrying in 4s
```

同一 goroutine 连续重试到第 6 次：

```
I1203 23:44:53.071097   12533 machine_generate.go:596] Run: attempt 1 failed (transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-high on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-high on the server), retrying in 4s
I1203 23:45:00.432538   12533 machine_generate.go:596] Run: attempt 2 failed (transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-high on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-high on the server), retrying in 6.066573261s
I1203 23:45:11.238986   12533 machine_generate.go:596] Run: attempt 3 failed (transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-high on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-high on the server), retrying in 10.261543434s
I1203 23:45:23.197318   12533 machine_generate.go:596] Run: attempt 4 failed (transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-high on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-high on the server), retrying in 26.640863277s
I1203 23:45:51.911654   12533 machine_generate.go:596] Run: attempt 5 failed (transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-high on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-high on the server), retrying in 29.152066758s
I1203 23:46:23.055529   12533 machine_generate.go:596] Run: attempt 6 failed (transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-high on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-high on the server), retrying in 20.288827909s
```

第 8 次与随后的执行器错误：

```
I1203 23:53:01.819919   19327 machine_generate.go:596] Run: attempt 8 failed (transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-high on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-high on the server), retrying in 23.953946526s
E1203 23:53:27.042138   19327 errorreport.go:282] agent executor error: generating and executing: transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-high on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-high on the server
E1203 23:53:27.043961   19327 errorreport.go:282] generating and executing: transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-high on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-high on the server
```

流式读取错误：

```
I1203 23:51:33.640448   19327 machine_generate.go:596] Run: attempt 5 failed (stream reading error: unexpected EOF), retrying in 28.869036022s
```

模型切换与 Medium 被拒：

```
I1204 00:19:36.623656   68758 model_config_manager.go:375] Propagating selected model override to backend: label="Gemini 4 Neon (High)"
I1204 00:19:39.801023   66409 model_config_manager.go:375] Propagating selected model override to backend: label="Gemini 4 Neon (Medium)"
I1204 00:22:32.957787   69482 machine_generate.go:596] Run: attempt 1 failed (transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-medium on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-medium on the server), retrying in 4s
I1204 00:22:38.656283   69482 machine_generate.go:596] Run: attempt 2 failed (transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-medium on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-medium on the server), retrying in 7.071356157s
```

## 3. 重试节奏

容量错误的重试记录共 128 行，按 attempt 编号分布：

|attempt|行数|
|---|---:|
|1|41|
|2|29|
|3|23|
|4|12|
|5|7|
|6|8|
|7|4|
|8|4|

首次等待固定 4 秒，其后等待值在 5 到 29 秒之间带抖动。第 8 次之后仍失败时，由 `errorreport.go:282` 报出执行器错误。

## 4. 重试耗尽

快照内有 4 次执行器错误，每次成对出现两行：

|时刻|goroutine|
|---|---|
|E1203 23:53:27|19327|
|E1203 23:55:30|21056|
|E1204 00:03:18|33652|
|E1204 00:14:33|51497|

## 5. 流式读取中断

同一窗口内有 9 次 `stream reading error: unexpected EOF`，时刻为 23:51:33、23:58:16、00:00:58、00:05:30、00:07:13、00:09:07、00:11:43、00:13:42、00:17:11。这类错误与 503 交替出现在同一条重试序列里。

## 6. 报错的 goroutine 分布

快照内按模型分开统计：

|模型|报错行数|goroutine 数|命中最多|
|---|---:|---:|---|
|gemini-4-neon-high|124|12|21056 命中 24 次、19140 命中 23 次|
|gemini-4-neon-medium|12|2|77612 命中 9 次、69482 命中 3 次|

日志只记录每次重试失败的时刻，不记录请求在途区间，因此无法从这些行判定同一时刻有多少请求正在运行。可以确定的是同一变体先后由多个不同 goroutine 发起请求并命中容量拒绝。

## 7. Medium 的命中时刻

切到 `Gemini 4 Neon (Medium)` 后，503 命中的时刻依次为 00:22:32、00:22:38、00:23:37、00:25:33、00:25:39、00:26:07、00:26:12、00:26:20、00:26:34、00:27:21、00:27:27、00:27:36。

## 8. 线上记录（检索摘要，正文未存档）

|来源|日期|摘要|
|---|---|---|
|https://discuss.ai.google.dev/t/no-capacity-available-for-model-gemini-3-1-pro-high-on-the-server/139853|2026-04-14|报错体含 `MODEL_CAPACITY_EXHAUSTED`、domain `cloudcode-pa.googleapis.com`、`"status": "UNAVAILABLE"`、`"message": "No capacity available for model gemini-3.1-pro-high on the server"`（已抓取正文片段）|
|https://discuss.ai.google.dev/t/persistent-503-no-capacity-available-and-multi-minute-eof-hangs-on-gemini-4-argon-and-orchestrator-argon-across-both-antigravity-desktop-v2-32-1-and-official-agy-cli-v1-5-9/201319|2026-11-16|用户报告 `gemini-4-argon` 与 Orchestrator (Argon) 持续 503、客户端 v2.32.1 与 agy v1.5.9 均出现；同一账号与网络下 `gemini-4-hydrogen-low` 与 `claude-sonnet-5-5-low` 约 10 秒稳定返回（已抓取正文片段）|
|https://discuss.ai.google.dev/t/.../204899|2026-11-24|标题级：`gemini-3.1-flash-image` 的 503 无容量；正文未抓取|
|https://discuss.ai.google.dev/t/bug-report-v2-28-x-routes-all-requests-to-daily-cloudcode-pa-googleapis-com-staging-endpoint-persistent-503-capacity-failures-with-gemini-3-8-flash-high/198078|2026-11-04|回复称 `gemini-3.8-flash-high` 在高峰遇到 503 时，把思考等级切到 `Medium` 或 `Low` 可绕开 "the High-thinking queue delay"；同帖日志展示 attempt 1 等待 4s、随后 7.4s、14.8s、31.3s（已抓取正文片段）|
|https://discuss.ai.google.dev/t/.../184984|2026-09-25|标题级：固定时段的变慢与 503，用户怀疑按产品线分配算力；正文未抓取|
|`reddit.com/r/google_antigravity/.../1ybxb7m`|2026-12-03|标题为 "Gemini 4 neon is down?"，得分 1、评论 0，正文只有一张图片链接|

表中标注已抓取的条目保存了正文片段；其余两条只到标题级。

付费用户的质疑集中在两处：Pro 与 Ultra 账号在配额充足时持续被拒；高峰时段容量长期不足。这些是用户陈述，Google 未公开各档位的容量分配规则。

## 9. 证据边界

- 日志在持续写入，本文所有条数与时刻绑定 2026-12-04T00:31:17 的快照；后续事件未收录。
- 论坛与 Reddit 只保存标题、日期和一句摘要，正文没有存档，官方原话未逐字保留。
- 本机没有向 `gemini-4-hydrogen` 发起生成请求，Hydrogen 在当前账号与时段是否可用未实测。
- 客户端 503 的成因只能从报错文本和重试行为推断为服务端按模型分配容量不足；服务端调度细节不可见。
- 服务端是否按模型变体划分独立容量池没有证据；官方回复只提到 High 档存在队列等待。
- `daily-cloudcode-pa.googleapis.com` 是否为正式端点，本次抓取的片段没有给出官方裁定，正文表述不再作为已证实事实使用。
