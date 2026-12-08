# Plannotator 0.29.23–0.29.26 变更汇总

> Sources: `backnotprop/plannotator` v0.29.23 至 v0.29.26 发布说明, 2026-12-07 至 2026-12-08
> Raw: [Plannotator v0.29.23–v0.29.26 发布说明摘录](../../raw/herdr-plannotator/2026-12-08-plannotator-0-29-23-to-0-29-26.md)
> Updated: 2026-12-08

## Overview

`backnotprop/plannotator` 在 2026-12-07 至 2026-12-08 连续发布 `v0.29.23` 至 `v0.29.26` 四个版本，重点改进了多会话识别与 Inbox 性能、Antigravity 审查及列表呈现、提示词配置方式，以及 Pi 扩展每轮按当前工具表面决定是否注入 Inbox 提醒。

## 审查、Antigravity 与提示词配置

- **连续提交与外置代码导航**：`v0.29.24` 支持将多条提交合并为单份 diff 审查（#4681），支持设置 `PLANNOTATOR_CODE_NAV_URL` 优先调用自有代码定义解析服务（1.5 秒超时回退内置搜索，#4690）；修复 `git format-patch` 行数多计签名行（#4679）、切换 diff 时图片尺寸丢失（#4682）以及 Windows CRLF 补丁空行上下文偏移问题（#4702、`v0.29.25`）。
- **Antigravity 集成扩展**：`v0.29.24` 允许在代码审查中选用 Antigravity 作为审查代理（#4707）；`v0.29.25` 让 `plannotator inbox antigravity` 交接完成的对话立即显示在 New message 与 `@` 列表中，无需等待首条工具调用，并校验文件归属与进程存活（#4741）。
- **可编辑提示词取代 Bro mode**：`v0.29.26` 移除 `Settings → Capabilities → Experimental` 中的 Bro mode 开关，在 `Settings → Prompts` 新增 **How agents write to you** 文本框（上限 400 字符，默认保留原 Bro mode 文本），对新会话生效；Grid 开关同版移入 **Deprecated** 分组，但功能键与 `PLANNOTATOR_EXPERIMENTAL=grid` 保持不变（#4734、#4739）。

## Inbox 与 Pi 扩展修正

- **Inbox 交互与性能**：`v0.29.23`–`v0.29.26` 让 New message 的 To 列表完整显示会话名（#4680、#4738），同名不同目录或 worktree 会话附带目录末段区分；`v0.29.24` 重写长线程样式规则（800 线程 / 250 条消息全展开场景下 Send 耗时由约 2 秒降至约 0.3 秒，#4711、#4715）；`v0.29.26` 在线程顶部新增仅查看问题卡片开关（#4744），Swarm 中仅当存在未处理问题、行动事项或权限请求时才标为 `waiting on you`（#4740）。
- **Pi 扩展修复**：`v0.29.24` 等待异步 `Promise` 历史读取以适配 Senpi 等宿主（#4710）；`v0.29.26` 将 `plannotator_inbox` 的提醒与说明从「会话启动时决定一次」改为**每轮检查会话当前激活工具**，会话移出 Inbox 工具后不再继续提醒，工具重新加入时补发一次提醒（#4746）。

## See Also

- [Plannotator agent tool 注入与 Quick Labels 机制](plannotator-agent-tool-and-quick-labels.md)
- [Plannotator Inbox 与 OMP 接通](plannotator-inbox-omp-connection.md)
- [Herdr + Plannotator 工具链全量 Reference](toolchain-reference.md)
