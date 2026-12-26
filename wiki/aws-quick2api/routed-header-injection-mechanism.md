# SHOW_ROUTED_MODEL_IN_THINKING：思考块首行路由标注注入机制

> Raw: [SHOW_ROUTED_MODEL_IN_THINKING：思考块首行路由标注注入机制](../../raw/aws-quick2api/2026-12-27-routed-header-injection-mechanism.md)
> Updated: 2026-12-27

## 现象与归属

OMP TUI 对接 `aws-quick2api` 网关后，思考块顶部出现的 `[AWS Quick] mode=... · effort=... · routed≈...` 这一行，**由本机网关主动注入**，不是模型自己生成，也不是 AWS Quick 官方协议的一部分。

生成于 `turn-thinking-policy.ts:76-84` 的 `formatRoutedHeaderLine`，以 `type: "thinking"` 事件推送（`turn-stream-runner.ts:1090-1095`），因此会和真实思考内容一起渲染在思考区。

## `routed=` 与 `routed≈` 的区别

AWS Quick OAuth 通道开始吐思考时还不知道本轮真正命中哪个模型（要等本轮结束的 `turn_usage` 帧）。网关此时用该账号该档位上一轮观测到的缓存模型名占位，并用 `≈` 标明是预估（`turn-frame-dispatcher.ts:312-314`）；若本轮结束后实际命中不同，流式结束前会补一行 `[AWS Quick] actual_routed=...`（`turn-stream-finalizer.ts:268`）。

## 控制开关三档

| 值 | 行为 |
| --- | --- |
| `true`（默认） | 仅开启思考的轮次显示；纯 `effort=off` 不注入 |
| `always` | 无论是否开启思考都强制显示 |
| `false` | 彻底关闭思考块首行注入；HTTP 响应头与控制台日志不受影响 |

切换方式：网关自带的 `/dashboard` 页面下拉框热切（经 `/v1/admin/settings` 自动保存），或直接改 `.env` 里的 `SHOW_ROUTED_MODEL_IN_THINKING` 后重启服务。

## See Also

- [aws-quick2api 本机部署与模型路由实测](deployment-and-model-routing.md) — 本文标注的路由结果来源
