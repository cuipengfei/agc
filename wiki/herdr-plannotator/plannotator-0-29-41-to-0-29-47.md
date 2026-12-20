# Plannotator 0.29.41–0.29.47 变更汇总

> Sources: `backnotprop/plannotator` v0.29.41 至 v0.29.47 发布说明（经 `info-tracker` `20261220T132157.277783Z.json` 采集）, 2026-12-20
> Raw: [info-tracker 2026-12-20 运行记录、Copilot 定价与公告、Plannotator v0.29.41–v0.29.47 及本机 Gemini Helium 渠道复测](../../raw/agent-tooling/2026-12-20-info-tracker-run-copilot-and-plannotator.md)
> Updated: 2026-12-20

## Overview

`backnotprop/plannotator` 的 `v0.29.41` 至 `v0.29.47`（共 6 个版本）围绕 **Plannotator Inbox** 的多代理协作体验展开：将 Swarm 从实验项转为正式能力，新增本地排队的定时发送（Send later）与重启后自动续跑，统一全站图片与视频定点批注体验，为产物页建立三层分类，并修复了 Claude Code 会话上下文压缩期间消息投递卡死的问题。

## 六类 Inbox 变更

- **Swarm 转正与筛选**：从实验分组移入正式 `Settings → Capabilities`（默认关闭，开启后允许多个 agent 共处同一 thread），Inbox 列表新增「只看 Swarm 线程」筛选器。
- **Coordinator 聊天精简**：输入框常态仅占 1 行、输入或粘贴文件时自动增高；闲置超过 30 分钟的 agent 自动关闭；`Goals` 更名为 `Goals & asks` 支持按标题过滤；agent 提及的文件直接在聊天旁开标签页且点击行号直接跳至目标行。
- **Send later（延后发送）**：回复框、新消息与协调者聊天均支持定时发出（1 小时后、明早、下周或指定时间）。待发消息在目标机器本地排队，设备合盖或 Inbox 重启仍准时发出且仅发一次，到点前 agent 不可见。
- **重启自续与消息去噪**：Inbox 重启升级后，运行中被打断的 agent 会自动收到一次续跑指令继续干活（手动停掉或已完成的不受影响）；子代理工作不再往主对话流刷屏，改为在 checklist 步骤后呈现安静的一行状态；更新插件后不再一次性重载全部 agent，改为实际向某个 agent 发消息时按需重载。
- **统一看图器与图片/视频批注**：问题卡片把图片与录屏提到最前大图展示；Inbox 全站统一为一个全屏看图器，支持用 `Pick` 直接答复问题、用新增 **Box 框选工具** 拉框评论（框选坐标随消息发给 agent）；视频支持按 `C` 暂停并在指定时间点评论或画线。
- **Artifacts 三层分类与压缩期重投**：产物页分为 `Key`（重点文件）、`Archived`（中间过程文件）与 `Trash`（回收站，30 天自动清空）；修复 Claude Code 上下文压缩期间拒收新消息、导致 Inbox 误判繁忙并卡住数小时的问题，改为压缩完成后自动重试送达。

## See Also

- [Plannotator 0.29.23–0.29.26 变更汇总](plannotator-0-29-23-to-0-29-26.md)
- [Plannotator Inbox 与 OMP 接通](plannotator-inbox-omp-connection.md)
- [Plannotator Inbox 通知与标注面](plannotator-inbox-notifications-and-annotations.md)
