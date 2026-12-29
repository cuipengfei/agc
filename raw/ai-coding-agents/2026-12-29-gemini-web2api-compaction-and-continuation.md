# Gemini Web2API：OMP 五次低于阈值的压缩与续接排查

> Source: 本机 Oh My Pi 会话记录、失败请求快照、gemini-web2api-go 请求数据库与 journal 的脱敏摘录；[v4.37.0 源码](https://github.com/zexadev/gemini-web2api-go/tree/56db53eac3fb45d290db4ece3e99b3c0c4c86b1a)；上游 [#216](https://github.com/zexadev/gemini-web2api-go/issues/216) 与 [#217](https://github.com/zexadev/gemini-web2api-go/issues/217)
> Collected: 2026-12-29
> Published: 2026-12-29

## 运行条件与 `190K→55K` 对账

Oh My Pi（OMP）为 `19.8.15`。运行中的 `gemini-web2api-go` 二进制为 `v4.37.0`，`go version -m` 给出 `56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`；排查以该版本源码为准。本机 `gemini-web-local/gemini-4-neon` 的 `contextWindow` 为 `1,048,576` tokens，`compaction.thresholdPercent` 为 `90%`，阈值为 `943,718` tokens。空闲压缩关闭，该模型没有阈值覆盖。

`2026-12-29` 本机时间 `12:04:59`，反代记 `续接命中 turn=26，只发 14927 字节（新增 1 条消息，历史留服务端）`。`12:06:05`，收尾日志记 `已发 172 字节，最终 171 字节，公共前缀 171 字节`；下一请求转为 `新会话，首轮发 717544 字节`。客户端失败快照记 HTTP `400`、`context_length_exceeded`，报文含 `717544 bytes` 和 `700000-byte cap`；同笔失败在反代请求数据库记 `502`。OMP 会话记录的计划为 `experimental-context-rollover-retry`，压缩前后是 `190,249→55,362` tokens，对应 TUI 的 `190K→55K`。`12:06:06`，反代重试日志记 `新会话，首轮发 204178 字节`。

运行配置为 `multi_turn: 1`、`max_prompt_bytes: 128000`。v4.37.0 的多轮正文路径在新建网页会话时用 `promptInlineMaxBytes` 校验首条消息，限制为 `700,000` 字节。`max_prompt_bytes` 用于单轮路径的附件选择，多轮路径不靠这项越过正文限制。窗口 token 数与发给 Gemini 网页端的 UTF-8 字节数是两种不同的度量。

## 五笔失败的逐例对照

会话压缩记录、失败请求快照和反代日志按本机时间匹配。下表均为 `gemini-web-local/gemini-4-neon` 经 Chat Completions 的请求。

| 本机时间（UTC+8） | 压缩前→后（tokens） | 反代重发历史（字节） | 续接失败线索 |
|---|---:|---:|---|
| 2026-12-28 01:23:40 | 295,596→60,636 | 1,053,976 | 工具调用格式错误，反代在同一网页会话请求模型修复；OMP 等不到下一条流式消息而超时。 |
| 2026-12-28 16:02:39 | 191,328→91,901 | 766,360 | OMP 规则主动中断，重试工具结果包含规则提醒。 |
| 2026-12-28 23:05:33 | 215,608→59,998 | 763,578 | OMP 规则主动中断，重试工具结果包含规则提醒。 |
| 2026-12-29 02:02:24 | 474,516→57,255 | 1,690,003 | 流式正文 619 字节，最终正文 617 字节，尾随两个换行。 |
| 2026-12-29 12:06:05 | 190,249→55,362 | 717,544 | 流式正文 172 字节，最终正文 171 字节，尾随一个空格。 |

离线对照通过保存的请求比较续接前缀。两份尾随空白样本的匹配结果都是 `raw=False, control=True`：只去掉尾随空白，其余输入不变。三份中断或超时样本没有这项差异。两次规则中断的失败请求中，工具结果精确匹配「原始结果 + 单个换行 + 规则提醒」。

工具修复超时那次，OMP 放弃等待后，旧请求约 **89 秒**才记为完成，客户端重试时旧请求尚在运行。另两次主动中断中，反代仍推进原网页会话，客户端没有接下当前回复。反代构造的上游请求未绑定客户端请求的 `r.Context()`；取消传递可停止残留工作，已经推进的网页会话如何恢复仍需另行处理。

## 上游 issue 回读

- [#216：流式回复末尾多了空白，下一轮原样回传却续接失败](https://github.com/zexadev/gemini-web2api-go/issues/216)：收录两例尾随空白的字节对照、单变量离线复现和回归测试建议。
- [#217：客户端断开流式请求后，反代仍继续等 Gemini](https://github.com/zexadev/gemini-web2api-go/issues/217)：收录超时及主动中断案例，建议验证取消后停止等待、释放并发名额并不再重试。

两条中文 issue 均已发布并编辑。编辑后回读均返回 `state: 'OPEN'`、`bodyVerified: true`、`repro: true`。这是当次回读状态。调查未改反代源码、未重启服务、未发送新推理请求。
