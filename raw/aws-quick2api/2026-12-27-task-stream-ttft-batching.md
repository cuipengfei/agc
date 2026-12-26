# quick-opus55 首字延迟与批量吐出现象：实测时间轴与证据边界

> Source: 本机 SSE 事件时间戳实测脚本；`/home/cpf/code-inside/aws-quick2api/usage-ledger.json`；`/home/cpf/code-inside/aws-quick2api/src/core/stream/turn-frame-dispatcher.ts`、`src/core/task-lane.ts`、`src/aws-quick/scheduled-anchor.ts` 源码
> Collected: 2026-12-27
> Published: Unknown

## 实测现象

同一本机网关（`127.0.0.1:3456`）、同一提示词与 `effort=high`：

- `quick-smart`：HTTP 响应头到达 4.09s；思考增量流 4.09s→6.99s（25 条，持续 2.9s 实时分布）；正文流 7.00s→7.03s（8 条）；总耗时 7.21s。
- `quick-opus55`：HTTP 响应头到达 8.39s；思考增量流 8.39s→8.46s（9 条，集中在 71 毫秒内）；正文流 8.48s→8.59s（28 条，集中在 107 毫秒内）；总耗时 8.61s。

更高难度题目上，`usage-ledger.json` 记录的真实请求显示 `quick-opus55` 的 `ttftMs` 达到 34201 与更早一次约 38.3s，随后分别在 0.44s / 0.65s 内集中吐完全部思考与正文。

## 代码依据（已核实部分）

- `turn-frame-dispatcher.ts:413-456`：网关收到上游 `thinking_delta` 事件即直接转发给下游，无整轮缓冲逻辑。
- `task-lane.ts:790-920`：未见对整轮内容的缓冲/攒批代码路径。
- `scheduled-anchor.ts:50` 注释记录：定时任务高思考档位存在长时间静默的已知现象。

## 证据边界（未核实部分，不可当作定论）

本轮**未**在同一次请求里同时记录上游原始 WebSocket 帧到达时间戳与下游 SSE 首帧发出时间戳；也未对 `protocols/anthropic.ts:1048-1057`（网关等待并过滤首个事件的逻辑）及 `task_stream` 的前置准备步骤做同次分段计时。因此，"批量吐出是 AWS Quick 上游 `task_stream` 服务端整轮算完才推送"**只是基于代码审查的推断**，不能排除网关自身某个前置/过渡环节也贡献了部分静默时间。若要坐实归因，需要在同一请求上配对记录上游 WS 首帧与下游 SSE 首帧的时间戳差。

## 实用建议（不涉及归因判定）

日常交互场景下，`quick-balanced`/`quick-smart` 与 `quick-opus55` 实测路由到同一底层模型（`claude-sonnet-5`），优先用前两者可以避开这段首包静默。
