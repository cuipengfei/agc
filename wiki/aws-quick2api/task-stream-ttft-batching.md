# quick-opus55 首字延迟与批量吐出现象

> Raw: [quick-opus55 首字延迟与批量吐出现象：实测时间轴与证据边界](../../raw/aws-quick2api/2026-12-27-task-stream-ttft-batching.md)
> Updated: 2026-12-27

## 现象：task_stream 通道首包慢，吐出快

同一网关、同一提示词、`effort=high`：

- `quick-smart`：首包 4.09s 到达，思考增量持续流式分布在 2.9s 内（25 条），总耗时 7.21s。
- `quick-opus55`：首包 8.39s 到达，思考增量在 71 毫秒内集中吐完（9 条），正文在 107 毫秒内集中吐完（28 条），总耗时 8.61s。更难的题目上 `ttftMs` 实测达到 34201 甚至约 38.3s，随后在 0.44s/0.65s 内集中吐完。

## 结论分两层：已核实事实 vs 推断

**已核实**：网关侧代码（`turn-frame-dispatcher.ts:413-456` 收到上游 `thinking_delta` 立即转发、`task-lane.ts:790-920` 无整轮缓冲逻辑）不构成下游批量吐出的原因；`scheduled-anchor.ts:50` 注释记录定时任务高思考档位存在已知的长时间静默现象。

**推断（未坐实）**：批量吐出大概率是 AWS Quick 上游 `task_stream` 服务端整轮算完才集中推送所致。**这只是基于代码审查的推断**：本次未同时记录同一请求的上游原始 WebSocket 帧到达时间戳与下游 SSE 首帧时间戳，也未对网关 `protocols/anthropic.ts:1048-1057`（等待并过滤首个事件的逻辑）及 `task_stream` 前置步骤做同次分段计时，因此不能排除网关自身某个环节也占了部分延迟。

若要坐实归因，唯一可靠方法是在同一请求上配对记录上游 WS 首帧与下游 SSE 首帧的时间戳差。

## 实用建议

日常交互场景下 `quick-balanced`/`quick-smart` 与 `quick-opus55` 路由到同一底层模型（`claude-sonnet-5`），优先用前两者可避开这段首包静默，不涉及归因判定本身。

## See Also

- [aws-quick2api 本机部署与模型路由实测](deployment-and-model-routing.md) — 本文涉及的部署环境与路由背景
