# SHOW_ROUTED_MODEL_IN_THINKING：思考块首行路由标注注入机制

> Source: `/home/cpf/code-inside/aws-quick2api` 源码（`src/core/stream/turn-thinking-policy.ts`、`src/core/turn-stream-runner.ts`、`src/core/stream/turn-frame-dispatcher.ts`、`src/core/stream/turn-stream-finalizer.ts`、`src/web/admin/settings-routes.ts`、`src/web/dashboard/markup.ts`）；README.md/README_EN.md
> Collected: 2026-12-27
> Published: Unknown

## 现象

OMP TUI 里对接 `aws-quick2api` 网关后，开启思考的轮次思考块顶部总会多出一行：

```
[AWS Quick] mode=balanced · effort=high · routed≈us.anthropic.claude-sonnet-5
```

## 机制

该行由本机网关主动注入，并非模型自己生成，也不是 AWS Quick 官方协议的一部分。

- 生成位置：`turn-thinking-policy.ts:76-84` 的 `formatRoutedHeaderLine` 函数拼出该行。
- 推送方式：`turn-stream-runner.ts:1090-1095` 以 `type: "thinking"` 事件推给客户端，因此客户端会把它和真实思考内容一起渲染在思考区顶部。
- `routed=` 与 `routed≈` 的区别：AWS Quick OAuth 通道开始吐思考时，本轮真正命中的模型 ID 尚未下发（要等本轮结束的 `turn_usage` 帧）。网关此时用该账号该档位上一轮观测缓存的模型名占位，并用 `≈` 标明这是预估（`turn-frame-dispatcher.ts:312-314`）。若本轮结束时实际命中不同，流式结束前会补一行 `[AWS Quick] actual_routed=...`（`turn-stream-finalizer.ts:268`）。

## 控制开关：`SHOW_ROUTED_MODEL_IN_THINKING`

三档取值：

- `true`（默认）：仅在开启思考的轮次显示该行；纯 `effort=off` 回复不注入。
- `always`：无论是否开启思考都强制显示。
- `false`：彻底关闭思考块首行注入；HTTP 响应头 `x-quick-routed-model`/`x-quick-mode`/`x-quick-effort` 及控制台日志不受影响，仍会输出。

切换方式：
- 在 `http://127.0.0.1:3456/dashboard` 的"在思考过程顶部显示实际模型"下拉框选择档位，经 `/v1/admin/settings` 热生效并自动保存。
- 或直接编辑 `.env` 中的 `SHOW_ROUTED_MODEL_IN_THINKING`，重启 `aws-quick2api.service` 生效。
