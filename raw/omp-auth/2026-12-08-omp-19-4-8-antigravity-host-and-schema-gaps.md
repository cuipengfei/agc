# OMP 19.4.8 `antigravity-cli` Host 机制与社区桥接源码深层对照

> Source: 本机安装 `@oh-my-pi/pi-ai 19.4.8`（`packages/ai/src/providers/antigravity-cli/host.ts`、`mcp-bridge.ts`）与 `can1357/oh-my-pi` `v19.4.8` 源码直读，2026-12-07 至 12-08；`AuditSenChaRepo` 对 `SenCha930511/omp-antigravity-acp-provider`（commit `200f1f72f30f7cd3f6e24bc86b0e4e9a107120fe`）源码直读，2026-12-07；12-07 A/B 探针中本机 `acp-server-20261207_223120-1143512.log` 与 `acp-server-20261207_223205-1146083.log` 日志；`can1357/oh-my-pi` Issue `#21841` 与 PR `#22085`（GitHub API，2026-12-07）
> Collected: 2026-12-08
> Published: Unknown

## `agy` 429 静默重试与 OMP 45 秒首包超时叠加

- `host.ts:57-59` 注释：`agy <1.5.14` 将重试文本 `API error (attempt \d+): ...` 经文本流吐出；`agy >= 1.5.14` 在底层 `machine_generate.go:596` 遇到 `HTTP 429 ResourceExhausted` 时静默重试最多 8 次（约 2 分 22 秒），全部失败才在回合末吐出单行 `⚠ <error>`（`FINAL_NOTICE`）。
- 在 12-07 本机 `omp 19.4.8` + `agy 1.5.25` 复测中（未挂 `antigravity-prompt-adapter.ts` 发送 `You are omp's trusted coding assistant.`），OMP 触发 `providers.streamFirstEventTimeoutSeconds: 45` 首包超时并打印 `Retrying (1/5): Provider stream timed out while waiting for the first event` 后重启第二个 `agy` 进程；`acp-server-20261207_223120-1143512.log` 与 `223205-1146083.log` 分别记录了 4 次与 3 次 `transport error (ResourceExhausted, HTTP 429)`。界面只体现 45 秒首包超时，实际 429 原因需查看 `~/.omp/antigravity-cli/gemini/*/antigravity-cli/log/acp-server-*.log`。

## 长耗时工具保护与传输通道差异

- **OMP `19.4.8` 已内置长耗时工具取消与送回**：`host.ts:53-54` 定义 `HOLD_LIMIT_MS = 165_000` 与 `CANCEL_TIMEOUT_MS = 5_000`；`host.ts:643-683` 在 `agy` 180 秒 MCP 超时截止前于 165 秒触发 `#detach()` 调用 `connection.cancel()`，待取消确认后向当前挂起工具返回 `Tool transport cancelled while the host continues execution; the actual result will follow in a new turn.`，让宿主继续跑完工具并在下一轮送回结果。`SenCha930511` 的 `extension/runtime/tools/relay.ts:42-65` 使用 85 秒 `omp_await_result` 接力与 10 分钟/60 分钟进度 watchdog；由于协议与状态归属不同，不能把社区 relay 叠加到 OMP 内置 provider 上。
- **TCP 桥 vs `NO_PROXY`**：`SenCha930511` 在 `extension/proxy-env.ts:1-23` 与 `index.ts:373-380` 为 `127.0.0.1` HTTP MCP 桥注入 `NO_PROXY`/`no_proxy`（优先读 `NO_PROXY`，不合并两者已有差异）。OMP `19.4.8` 的 `mcp-bridge.ts:1-4,40-86` 与 `host.ts:897-925` 通过 `nc` 连接监听 `127.0.0.1` 的 NDJSON TCP 桥（帧上限 `MAX_FRAME_BYTES = 32 * 1024 * 1024`），并不走 HTTP 回环代理；当前源码没有 `NO_PROXY` 补齐逻辑，也不应推定补齐 `NO_PROXY` 能影响内置 TCP 桥。

## Schema 投影、用量缩放与 ACP 流保护的源码对比

- **`toMcpTool` 与 RE2 / 预算控制**：OMP `19.4.8` 的 `host.ts:998-1003` 仍只调用 `normalizeSchemaForMCP(toolWireSchema(tool))`，既未移除枚举里的 `null`（`antigravity-schema-adapter.ts` 仍需保留），也未包含 `SenCha930511`（`extension/runtime/tools/schema.ts:3-33,106-111,146-150`、`bridge.ts:118-126,159-230,418-470`）的 RE2 不兼容正则处理（Unicode 转义改 RE2、lookaround/反向引用等移入 description、单工具限深 16 / 工作量 100,000 / 64 KiB、总预算按 JSON UTF-8 字节 `/ 3` 目标 18,000、最多 64 个工具）。
- **工具声明瘦身**：`SenCha930511` `extension/omp-context.ts:3-32` 提取名称、描述与参数避免闭包序列化；OMP `toMcpTool` 已只构造 `{ name, description, inputSchema }`，无需重复处理。
- **用量缩放与配额轮询**：`SenCha930511` `extension/acp-compaction.ts:111-133` 将 ACP `used / size` 按 OMP 配置窗口缩放（摘要上限 4,096 字符、通知预览 320 字符），而 OMP `host.ts:770-796` 直接将 `usage_update.used` 赋给 `this.#contextTokens`；`quota-usage.ts:124-261` 提供 60 秒缓存与并发去重的配额轮询。
- **ACP stdout 帧清理**：OMP 的 `mcp-bridge.ts:40-86` 对 IDE TCP 桥有 32 MiB 限制，但 ACP stdout 走 `packages/utils/src/acp/stream.ts:40-80` 的 `ndJsonStream`，缺少 `trozzelle` `frame-guard.ts` 针对浏览器登录噪声的清理。

## 近期未发版 Issue 与 PR 补充

- **Issue `#21841`（2026-12-05 创建，open）**：`@roboomp` 已对照 `main` 确认机制——子代理中途 `completionProbe` 触发 `planTurn`（`reconcile.ts:46-80`）时因只有 turn-end checkpoint 可恢复而退回 `{ kind: "fresh" }` 全量重放，导致 Google prompt cache 命中率降为 0–36%（同会话子代理正常请求为 95–97%），维护者按 proposal 处理。
- **PR `#22085`（2026-12-07 提交，open，review:p1）**：`@eggpeat` 在 `antigravity-cli/host.ts` 新增 `releaseSession()`，用于预测、总结等旁路请求结束后立即销毁对应的 `agy` 子进程。

## 证据边界

上述 OMP 源码行号均直接读自本机安装的 `@oh-my-pi/pi-ai 19.4.8` 与 `can1357/oh-my-pi` `v19.4.8`；`SenCha930511` 机制读自 `200f1f72` 源码，未在本机安装运行或触发 RE2 / 工具预算超限故障。
