# 遥测接受的黑盒验证

> Sources: 本机五实例进程外只读观测与 tmux 日志观察，2026-11-27–28；真实 HTTP 差分、4142/4145 重启后日志与 microsoft/vscode-copilot-chat main 源码，2026-11-28
> Raw: [copilot-api 的两条遥测通道](../../raw/copilot-gateway/2026-11-27-copilot-telemetry-two-channels.md); [遥测增强与自然流量验收](../../raw/copilot-gateway/2026-11-28-telemetry-enhancement-and-live-verification.md); [官方字段与身份策略](../../raw/copilot-gateway/2026-11-28-telemetry-official-parity-and-identity.md); [inline.done 差分与日志价值](../../raw/copilot-gateway/2026-11-28-inline-done-differential-and-log-value.md)
> Updated: 2026-11-28

## Overview

确认运行中的服务是否真的被上游接收，有两种互补方法：进程外只读扫描驻留内存里的收集端回执（不加日志、不重启进程），以及利用代码自带的成功计数日志做 tmux 自然流量观察。

## 进程外只读内存扫描

要确认运行中的服务是否真的被上游接收，但又不想加日志、不想重启进程，可以读进程自己的内存：上游响应被解析成字符串后会短暂驻留，那里能看到原始响应体。方法的关键不在扫描本身，而在对照——先用干净实例取基线，再触发请求，再复扫，出现的才是这次收到的。

### 为什么不用动态追踪

两条常见路线在本机内核上都不成立：

- 按 PID 过滤的 syscall tracepoint：内核助手返回无效参数，探针体全部失效，连接与接收的关联拿不到。
- 对 libc 复制函数挂探针：运行时把该符号解析到未导出的实现，探针挂在导出符号上永不触发，计数器恒为零。

syscall 层即便可用，看到的也是 TLS 密文，到不了响应体。相比之下，读进程内存不侵入、不暂停进程，还能直接看到解密后的正文。

### 步骤

1. 选定一个不承载其他流量的实例，避免把别处写入的文本当成回执。
2. 基线扫描：以管理员权限遍历进程的可写映射，先按内核页面标志剔除共享零页，避免把保留地址空间当成真实数据。
3. 触发请求：`max_tokens: 1` 的极小请求即可，每个请求会带出若干遥测事件。
4. 等待数秒后复扫，比较基线。
5. 命中判据：找到同时含 `itemsReceived`、`itemsAccepted`、`appId`、`errors` 四个键的 JSON 对象；`itemsAccepted` 大于零且 `errors` 为空即为被接受。

同一段文本可能以原始字节（UTF-8）和 16 位字符串（UTF-16-LE）两种形式驻留，所以两种编码都要找；按编码各记一次会高估条数。

### 有效性的前提

扫描命中的文本要能排除「代码或测试里本来就有的字面量」。这次排除了两类干扰：应用源码不含该 JSON 结构；测试夹具虽含 `itemsReceived`，但启动路径不加载测试，且夹具缺少 `appId` 与 `errors` 字段，与真实响应格式不同。

触发前后的对照是核心：基线为零、触发后出现，才说明它是这次收到的响应。

## 成功计数日志

`sendTelemetryEnvelope()` 在 `res.ok` 且 `accepted > 0` 时累加 `acceptedCounts` Map（按 `eventName` 独立计数），在 `count === 1 || count % 10 === 0` 时打印：

```text
[telemetry] accepted: copilot-chat/panel_request count=1
[telemetry] accepted: copilot-chat/panel_request count=10
```

每种事件第 1 次成功时立即可见（确认通道存活），之后每 10 次成功打 1 行；失败情况照旧每次都打 `consola.warn`。计数仅保存在进程内存中，服务重启后从 1 重新开始。

## tmux 自然流量观察

tmux session `copilot-20261123-194505-9028` 窗口 1 的五个 pane 对应 4142–4146 五个实例。重启后观察到：

| 端口 | `request.sent` | `response.success` | `conversation.message` | 发送超时 |
|---|---|---|---|---|
| 4142 | ≥1 | ≥1 | ≥1 | 0 |
| 4143 | ≥10 | ≥10 | ≥20 | 3 |
| 4144 | ≥1 | ≥1 | ≥10 | 0 |
| 4145 | 无记录 | 无记录 | 无记录 | 0 |
| 4146 | ≥20 | ≥20 | ≥30 | 0 |

计数为日志显示的下限（代码仅在第 1、10、20、30 次打印）。4146 的 `panel_request`、`panel.edit.feedback`、`edit.hunk.action`、`inlineConversation.message`、`inlineConversation.accept`、`ghostText.accepted` 均增长到 20，后置定时事件正常运行。4143 在 02:03:59 两次、02:04:21 一次发生遥测发送超时（5 秒 `AbortSignal.timeout`），之后接收计数继续增长。4145 重启后只有 3 次 `GET /usage`，无模型请求。

早期窗口中 15/16 种事件出现有效接收日志；`response.error` 未在自然窗口内触发（已有测试与手动 HTTP 验收覆盖）。

**Status: Outdated** (2026-11-28)：当前代码为 19 种事件，后续 18:58–19:37 的重启窗口中，4142 出现 16 种成功事件，4145 出现 17 种，`inline.done` 分别出现 14 和 22 条零接受 warning；`response.error` 未出现。`auth.new_token` 在 4145 启动监听前成功 1 次，使用独立 30% 采样。

## inline.done 的官方语义与接收差分

官方 [`userActions.ts`](https://github.com/microsoft/vscode-copilot-chat/blob/main/src/extension/conversation/vscode-node/userActions.ts#L476-L510) 仍同时调用 `sendMSFTTelemetryEvent('inline.done')` 与 `sendGHTelemetryEvent('inline.done')`，accepted 使用数值 0/1。[VS Code Issue #277422](https://github.com/microsoft/vscode/issues/277422) 于 2025-11-14 报告 v2 漏发，2025-11-18 标记 verified 并 CLOSED/COMPLETED。

真实 HTTP 单变量对照：baseline-repeat 为 0/0；只将 baseline 名改为 accept，两次均为 1/1；只补七个字段为 0/0；control 改名为 done 为 0/0；原样 control 为 1/1。全部为 HTTP 200、`errors: []`。当前最符合观测的解释是接收端按事件名过滤；公开资料未给出具体筛选规则，业务发送调整未获批准。

本轮零接收的 content-type 为 `application/json`，成功回执含 `charset=utf-8`；这是本次响应的相关特征。完整 headers 还有 `x-github-request-id`，可用于服务端定位；errors 为空时没有具体原因。七个字段为选择/范围行数、Notebook 和诊断数量，不含代码或诊断正文。

## 传输失败与 response.error

4145 一次 ECONNRESET、五次 EPROTO 均在上游响应返回前退出，未进入 `!response.ok` 分支，未产生 `response.error`；一次等待响应头超时为 504。成功日志只说明已出现事件的接收结果。

## 失败日志的价值边界

曾临时增加 HTTP 状态、received/accepted、服务端 request ID、脱敏 errors 与非 JSON 摘要；errors 为空的 `inline.done` 回执没有因此增加原因。用户确认价值不足后，四个文件中的修改已手动撤销，相关遥测测试 153 pass、0 fail，typecheck 和目标 ESLint 通过。成功计数日志保持原实现。

## 适用范围

内存扫描确认收到回执，但回执无事件名，采样及内存回收使条数不适合作发送量度量。

成功计数日志提供事件名和进程内累计值的下限，重启后归零；载荷字段（响应头、`source`、`conversationId`、`timeSinceIssuedMs`）仍靠测试与手动 HTTP 验收。

真实 HTTP 验收只在明确授权后手动执行，不进入自动单元测试；网关接收与后台聚合、HEET 展示分别验证。

## See Also

- [Copilot 遥测的两条通道与判定差异](telemetry-two-channel-gating.md)
- [变异测试、测试预言与不变量](../software-testing/mutation-testing-oracles-and-invariants.md)
