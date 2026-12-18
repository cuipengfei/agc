# OMP 普通终端下 pendingShell 与 btwAside 挤占主输出区

> Sources: OMP `19.8.2`（`@oh-my-pi/pi-coding-agent` 与 `@oh-my-pi/pi-tui` 源码，2026-12-18）；`createTestTerminal` 80x24 最小复现；`can1357/oh-my-pi` `#23338`、`#23340`（2026-12-18）
> Raw: [OMP 普通终端下 pendingShell 与 btwAside 挤占主输出区根因摘录](../../raw/omp/2026-12-18-terminal-dock-starvation-pending-shell-and-btw-aside.md)
> Updated: 2026-12-18

## Overview

在普通终端（非 Tern 原生渲染）中运行 OMP `19.8.2` 时，主 agent 持续流式输出期间执行 `! <cmd>`（进入 `pendingShell` 槽位）或启用 `steeringTarget: "aside"` 触发旁白回答（进入 `btwAside` 槽位），两者都会停留在底部 `dock` 区域且缺少高度上限。由于 `TermBackend` 优先按自然高度分配 `dock` 再把剩余行数给主输出区 `main`，输出较长时会把 `main` 的可见行数压至 `0`，导致主 agent 的最新输出完全不可见。

## 1. 复现数据（80x24 终端）

使用 `@oh-my-pi/pi-tui` 的 `createTestTerminal` 与 `@oh-my-pi/pi-coding-agent` 的 `Dock`，在 80x24 终端（底部 3 行 composer/status）下对 `inline` 和 `fullscreen` 两种屏幕模式实测结果如下：

| 屏幕模式 | 槽位 | 槽位内容行数 | `main` 可见行数 | 最新 agent 输出是否可见 |
| --- | --- | --- | --- | --- |
| `inline` | `pendingShell` | 10 | 6 | 是（底部持续被占 13 行） |
| `inline` | `pendingShell` | 22 | 0 | 否（整屏被 `pendingShell` + composer 占满） |
| `inline` | `btwAside` | 22 | 0 | 否（整屏被 `btwAside` + composer 占满） |
| `fullscreen` | `pendingShell` | 22 | 0 | 否 |
| `fullscreen` | `btwAside` | 22 | 0 | 否 |

## 2. 源码根因（OMP `v19.8.2`）

1. **普通终端与 Tern 原生端布局分叉**：
   - 在 `packages/coding-agent/src/ui/shell/dock.ts:57-99` 与 `packages/coding-agent/src/ui/shell/shell.ts:138-145` 中，Tern 原生渲染端把 `NATIVE_TAIL = ["pendingShell", "btwAside", "tangents", "ask"]` 拼在 `main` 末尾（`[this.transcript.nativeNodes, nativeTail]`），随主对话流滚动，不占用固定底部 `dock`。
   - 普通终端则把 `pendingShell` 和 `btwAside` 排在 `TERMINAL_DOCK` 最上方两格，直接挂载到 `dock`。
2. **`TermBackend` 先满足 `dock` 且两个槽位未封顶**：
   - `packages/tui/src/term/backend.ts:1182-1201` 每帧先按自然高度累加全部 `dock` 块的 `dockRows`，再用 `capacity = Math.max(0, height - dockRows + covering)` 计算 `main` 容量。当 `dockRows >= height` 时，`capacity` 归零。
   - `omp.btw.aside`（`packages/coding-agent/src/ui/styles/messages/btw-aside.ts:8-18`）与 `omp.pending-run`（`packages/coding-agent/src/ui/dock/pending-shell.tsx:14-17`、`packages/coding-agent/src/modes/interactive/transcript.tsx:1164`）均未设置 `fittable: true` 或最大高度上限；作为对照，`/btw` 面板（`omp.overlay.btw`，`packages/coding-agent/src/ui/styles/panels/btw.ts:82`）与 `ask` 卡片（`omp.ask.card`，`packages/coding-agent/src/ui/styles/panels/ask-dialog.ts:273`）都设置了 `fittable: true`。
3. **停留时间长且缺少中途收起入口**：
   - `btwAside`（`packages/coding-agent/src/modes/controllers/btw-controller.ts:569-585`）停留在 `dock.slot("btwAside")` 直到主 agent 当前 turn 结束（发第二条 aside 会把上一条移入 transcript，但新一条继续占住底部），无 `Esc` 关闭或折叠快捷键。
   - `pendingShell`（`packages/coding-agent/src/modes/controllers/command-controller.ts:2114`、`packages/coding-agent/src/modes/interactive/transcript.tsx:1161-1180`）在 `session.isStreaming` 为真时以 `{ deferred: true }` 持续追加到 `pendingShellRuns`，连续执行多条 `!` 命令会在底部叠加；`flushPendingExecRuns()` 仅在 `packages/coding-agent/src/modes/controllers/input-controller.ts:2034`（提交下一条输入时）被调用。

## 3. 上游 Issue 与绕过方式

- **上游 Issue `#23340`**（2026-12-18 提交）：`TUI: uncapped pendingShell (! cmd) and btwAside (steeringTarget: aside) dock slots starve live agent output while streaming`，覆盖 turn 进行中 `TERMINAL_DOCK` 内两个槽位无高度上限导致 `main` 归零的问题，建议为 `omp.btw.aside` 与 `omp.pending-run`（或 `TermBackend` dock 布局阶段）加入 `fittable: true` 与高度上限，并提供中途收起或提前移入 transcript 的入口。
- **与 `#23338` 的区别**：`#23338` 报告的是 turn 结束后 `#placeHeldAside` 以 `live: true` 挂载到 `main` 且未调用 `settle`，导致后续轮次 scrollback 无法回收；`#23340` 聚焦 turn 进行中的底部 `dock` 高度挤占。
- **现有绕过手段**（基于上述机制）：普通终端内改用 `/btw`（走带 `fittable: true` 的 `omp.overlay.btw`），限制运行期间 `!` 命令输出行数或改在独立终端 pane 执行，或切换到走 `NATIVE_TAIL` 的 Tern 原生渲染端。

## See Also

- [OMP 19.8.0–19.8.2 版本综述](release-19-8-0-to-19-8-2.md)
- [OMP 19.8.2 配置与交互面变化](../omp-config/release-config-changes-19-8-2.md)
- [OMP Turn、Run 与中途消息投递模式](../omp-turn/turn-run-and-midrun-messaging.md)
