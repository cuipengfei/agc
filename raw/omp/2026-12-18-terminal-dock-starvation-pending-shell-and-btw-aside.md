# OMP 普通终端下 pendingShell 与 btwAside 挤占主输出区根因摘录

> Source: OMP `19.8.2` (`@oh-my-pi/pi-coding-agent` 与 `@oh-my-pi/pi-tui` 源码)；`createTestTerminal` 80x24 最小复现；https://github.com/can1357/oh-my-pi/issues/23338 ; https://github.com/can1357/oh-my-pi/issues/23340
> Collected: 2026-12-18
> Published: 2026-12-18

## 1. 现象与最小复现数据（OMP `19.8.2`）

在普通终端（非 Tern 原生渲染）中，主 agent 持续流式输出期间，若用户执行 `! <cmd>`（进入 `pendingShell` 槽位）或配置 `steeringTarget: "aside"` 触发旁白回复（进入 `btwAside` 槽位），两者均停留在底部 `dock` 区域且没有高度上限，导致主输出区 `main` 的可见行数被压窄甚至降为 `0`。

使用 `@oh-my-pi/pi-tui` 的 `createTestTerminal` 搭配 `@oh-my-pi/pi-coding-agent` 的 `Dock`，在 80x24 终端（底部 3 行 composer/status）对 `inline` 与 `fullscreen` 两种屏幕模式实测结果：

| 屏幕模式 | 槽位 | 槽位内容行数 | `main` 可见行数 | 最新 agent 输出是否可见 |
| --- | --- | --- | --- | --- |
| `inline` | `pendingShell` | 10 | 6 | 是（底部持续被占 13 行） |
| `inline` | `pendingShell` | 22 | 0 | 否（整屏被 `pendingShell` + composer 占满） |
| `inline` | `btwAside` | 22 | 0 | 否（整屏被 `btwAside` + composer 占满） |
| `fullscreen` | `pendingShell` | 22 | 0 | 否 |
| `fullscreen` | `btwAside` | 22 | 0 | 否 |

## 2. 源码依据（OMP `v19.8.2`）

### 2.1 双端布局分叉（`TERMINAL_DOCK` vs `NATIVE_TAIL`）

- `packages/coding-agent/src/ui/shell/dock.ts:57-99`（https://github.com/can1357/oh-my-pi/blob/v19.8.2/packages/coding-agent/src/ui/shell/dock.ts#L57-L99）
- `packages/coding-agent/src/ui/shell/shell.ts:138-145`（https://github.com/can1357/oh-my-pi/blob/v19.8.2/packages/coding-agent/src/ui/shell/shell.ts#L138-L145）
- Tern 原生渲染端将 `NATIVE_TAIL = ["pendingShell", "btwAside", "tangents", "ask"]` 拼在 `main` 尾部（`[this.transcript.nativeNodes, nativeTail]`），随主对话流滚动，不占用固定底部 `dock`。
- 普通终端将 `pendingShell` 和 `btwAside` 排在 `TERMINAL_DOCK` 最上方两格，直接放入 `dock` 区域。

### 2.2 `TermBackend` 先满足 `dock`，再分配 `main` 容量

- `packages/tui/src/term/backend.ts:1182-1201`（https://github.com/can1357/oh-my-pi/blob/v19.8.2/packages/tui/src/term/backend.ts#L1182-L1201）
- 每帧按自然高度累加所有 `dock` 块的 `dockRows`，随后计算主输出区容量：`capacity = Math.max(0, height - dockRows + covering)`。当 `dockRows >= height` 时，`capacity` 直接归零。
- `omp.btw.aside`（`packages/coding-agent/src/ui/styles/messages/btw-aside.ts:8-18`）与 `omp.pending-run`（`packages/coding-agent/src/ui/dock/pending-shell.tsx:14-17`、`packages/coding-agent/src/modes/interactive/transcript.tsx:1164`）均未设置 `fittable: true` 或最大高度上限。
- 对照：`/btw` 面板（`omp.overlay.btw`，`packages/coding-agent/src/ui/styles/panels/btw.ts:82`）与 `ask` 卡片（`omp.ask.card`，`packages/coding-agent/src/ui/styles/panels/ask-dialog.ts:273`）均设置了 `fittable: true`。

### 2.3 驻留周期与缺少提前收起入口

- **`btwAside`**：`packages/coding-agent/src/modes/controllers/btw-controller.ts:569-585`（https://github.com/can1357/oh-my-pi/blob/v19.8.2/packages/coding-agent/src/modes/controllers/btw-controller.ts#L569-L585），停留在 `dock.slot("btwAside")` 直到主 agent 当前 turn 结束；发第二条 aside 才会把上一条移入 transcript，但新一条继续占用底部；无 `Esc` 关闭或折叠快捷键。
- **`pendingShell`**：`packages/coding-agent/src/modes/controllers/command-controller.ts:2114` 与 `packages/coding-agent/src/modes/interactive/transcript.tsx:1161-1180`，在 `session.isStreaming` 为真时以 `{ deferred: true }` 推进 `pendingShellRuns`，连续执行多条 `!` 命令会在底部叠加堆高；`flushPendingExecRuns()` 仅在 `packages/coding-agent/src/modes/controllers/input-controller.ts:2034`（提交下一条输入时）被调用。

## 3. 上游 Issue 查重与提交记录

- **关联但不同机制的既有 Issue `#23338`**（https://github.com/can1357/oh-my-pi/issues/23338）：报告的是 **turn 结束后** `#placeHeldAside` 以 `live: true` 挂载到 `main` 且未调用 `settle`，导致后续轮次 scrollback 无法回收。
- **本次新建 Issue `#23340`**（https://github.com/can1357/oh-my-pi/issues/23340，2026-12-18 提交）：
  - 标题：`TUI: uncapped pendingShell (! cmd) and btwAside (steeringTarget: aside) dock slots starve live agent output while streaming`
  - 范围：turn **进行中**普通终端 `TERMINAL_DOCK` 内 `pendingShell` 与 `btwAside` 均无高度上限，直接把 `main` 实时输出压至 `0` 行。
  - 建议修复方向：为 `omp.btw.aside` 与 `omp.pending-run`（或 `TermBackend` dock 布局阶段）增加 `fittable: true` 与高度上限以保留 `main` 最小可见行数；为 `btwAside` 与已完成 `pendingShell` 提供手动收起或提前移入 transcript 的入口。
