# OMP 19.8.2 配置与交互面变化（相对 19.7.1）

> Sources: 本机 OMP `19.8.2` `omp-configs` 快照与 `report-gaps.mjs` 差异输出（基线 `19.7.1`，`OMP_PROBE_CWD=/tmp`，2026-12-18）；`.agents/skills/omp-configs/scripts/dump-settings.mjs:202-203`
> Raw: [OMP 19.7.1 至 19.8.2 本机配置与交互面差异摘录](../../raw/omp-config/2026-12-18-omp-config-diff-19-7-1-to-19-8-2.md)
> Updated: 2026-12-18

## Overview

从 OMP `19.7.1` 升级到 `19.8.2`（探测目录 `OMP_PROBE_CWD=/tmp`），设置总键数由 `708` 增至 `713`（新增 `5` 项，删除 `0` 项，指纹变化 `5` 项）。六类附加交互面中仅斜杠命令 `/live` 发生 `1` 处描述更新，`keybindings`（`102` 项）、`mentions`（`9` 项）、`magicKeywords`（`5` 项）、`internalUrls`（`19` 项）与 `cliCommands`（`59` 项）均无增删改。

## 1. 新增设置（5 项）

| 设置 ID | 分组 | 类型与默认值 | 可选值 / 说明 | TUI 可编辑 | 快照时三态 |
| --- | --- | --- | --- | --- | --- |
| `live.provider` | `Services` | `enum`，默认 `"auto"` | `auto`、`codex`、`stencil`；选择 `/live` 语音服务，被 `live.endpoint` 覆盖 | 是 | `unset` |
| `mcp.namespaceThreshold` | `Discovery & MCP` | `number`，默认 `12` | MCP server 工具数超过该阈值时收拢为 eval 全局对象与 `mcp-<server>` Bash 命令，按共享前缀分组；`0` 表示关闭 | 否 | `unset` |
| `providers.stencilDeltaTunnel` | `Protocol` | `boolean`，默认 `true` | 通过每会话单个 WebSocket 发送 omp pass 增量请求，服务端拒绝时回退 HTTP | 是 | `unset` |
| `steeringTarget` | `Input` | `enum`，默认 `"steer"` | `steer`、`aside`；agent 运行中按回车时，`steer` 直接发给主 agent，`aside` 在旁白会话中即时作答并仅转发需要行动的请求 | 是 | `unset`（2026-12-18 已改为 `"aside"`） |
| `tools.textToolCalls` | `Experimental` | `boolean`，默认 `true` | 恢复模型以纯文本写出的工具调用（涵盖 DeepSeek、Kimi K2、Ollama 上的 Qwen、无工具模型与行内编辑载荷）；关闭后统一按失败报告 | 是 | `unset`（2026-12-18 已改为 `false`） |

## 2. 指纹变化的既有设置（5 项）与斜杠命令（1 项）

- **`edit.recoverInlineEdits`**（`Editing`，`boolean`，默认 `true`，TUI 可编辑）：说明收窄为仅对以文本输出工具调用的模型生效，并跟随 `tools.textToolCalls` 及其风险警告。本机已于 2026-12-18 经 `cfg://edit/recoverInlineEdits/save` 改为 `false`。
- **`live.endpoint`**（`Services`，`string`，默认 `null`，TUI 可编辑）：留空时的默认行为由固定回退 Codex 改为遵循 `live.provider`（Codex 或 Stencil Cloud）。
- **`live.voice`**（`Services`，`string`，默认 `""`，本机当前 `"sol"` / `customized`，TUI 可编辑）：说明补充 Stencil Cloud 默认音色为 `marin`，且 Stencil Cloud 与自定义端点均支持其他音色名。
- **`mcp.evalNamespaces`**（`Discovery & MCP`，`boolean`，默认 `false`，本机当前 `true` / `customized`，TUI 可编辑）：说明补充超过 `mcp.namespaceThreshold` 的 server 无论该开关取值如何都会自动启用命名空间。
- **`spotlight.model`**（`string`，默认 `"whiskers-latest"`，`unset`）：由无分组、不可 TUI 编辑改为归入 `Developer` 分组、新增标签 `Spotlight Model` 与说明，且 `tuiEditable` 变为 `true`。
- **斜杠命令 `/live`**（`slashCommands`，共 `96` 项）：描述由 `Start Codex-backed realtime voice mode` 更新为 `Start realtime voice mode (Codex or Stencil Cloud)`。

## 3. `omp-configs` 三态含义与本次缺口

- **三态判定**（`.agents/skills/omp-configs/scripts/dump-settings.mjs:202-203`）：`status: isDefault ? (configured ? "default-explicit" : "unset") : "customized"`。
  - `unset`：配置文件未写入该键，完全跟随程序默认值。
  - `default-explicit`：配置文件显式写入了该键且恰好等于当前默认值，上游变更默认值时不会自动跟随。
  - `customized`：配置文件显式写入了与程序默认值不同的值。
- **翻译与证据缺口**：截至本次核查，`missingTranslations` 共 `6` 项（`live.provider`、`mcp.namespaceThreshold`、`providers.stencilDeltaTunnel`、`spotlight.model.label`、`steeringTarget`、`tools.textToolCalls`），分组与 Tier-1 交互面缺译均为 `0`；`staleEvidence` 共 `68` 项（含 `spotlight.model`）。
- **证据边界**：上述 10 项新增或变更设置的消费方源码与环境变量/CLI 运行时覆盖尚未逐项核查，运行时覆盖暂记为 `unknown`。

## See Also

- [OMP 19.8.0–19.8.2 版本综述](../omp/release-19-8-0-to-19-8-2.md)
- [OMP 普通终端下 pendingShell 与 btwAside 挤占主输出区](../omp/terminal-dock-starvation-pending-shell-and-btw-aside.md)
