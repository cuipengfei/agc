# OMP 19.4.8 配置项增量、本机变动与 19.4.9 预告

> Sources: 本机 `@oh-my-pi/pi-coding-agent` 19.4.8 源码直读与 `.agents/skills/omp-configs` 快照对比（`19.4.5` → `19.4.8`）, 2026-12-08; can1357/oh-my-pi v19.4.9 发布说明, 2026-12-08
> Raw: [OMP v19.4.8 配置增量与新增键消费方源码核查摘录](../../raw/omp-config/2026-12-08-omp-19-4-8-config-delta-and-consumers.md); [OMP v19.4.9 发布说明摘录](../../raw/omp/2026-12-08-omp-19-4-9-release-notes.md); [OMP 19.4.9→19.4.11 配置增量、本机应用与基线丢失](../../raw/omp-config/2026-12-10-omp-19-4-9-to-19-4-11-config-delta-and-local-apply.md)
> Updated: 2026-12-10

## Overview

本机安装的 `@oh-my-pi/pi-coding-agent` 为 `19.4.8`，设置注册表从 `19.4.5` 的 688 项增至 690 项，新增 `exa.searchMode` 与 `input.continueShortcuts`，无移除键，原有键的描述符指纹全部未变。对比 `19.4.5` 与 `19.4.8` 两次本机快照，共有 6 个配置键的生效取值或显式状态发生变化。上游已发布的 `v19.4.9` 另有 3 项新增配置与 1 项配置移除，本机尚未安装该版本，目前只以发布说明记录。

## 19.4.8 新增配置键源码行为

| 键名 | 类型与默认值 | 可选值与约束 | 消费方与运行时边界 |
| --- | --- | --- | --- |
| `exa.searchMode` | `enum`，默认 `"lite"` | `"lite"` / `"full"` | 仅在使用 Exa API key 走 `callExaSearch` 时写入请求体（`full` 触发摘要并按条计费，最多 3 条合成为回答）；无密钥公共 MCP 路径不读取；无环境变量覆盖 |
| `input.continueShortcuts` | `array`，默认 `[".", "c"]` | `items.values` 限定 `[".", "c"]` | 精确匹配时直接 `resume` 并跳过发送普通消息；`/guided-goal` 问答期间跳过字母数字（`c` 变为普通回复）；聚焦子会话只在 `steer` 且无图时触发；经 `CollabSessionState` 与 `RpcSessionState` 广播；无环境变量覆盖 |

两个键在 `OMP_AGENT_DIR=$HOME/.omp/agent`、`OMP_PROBE_CWD=/tmp` 下均处于 `unset` 状态，2026-12-08 已将源码定位写入 `behavior-evidence.json`（总证据条目达到 40 项）。对于 `input.continueShortcuts`，调用 `set()` 或 `override()` 写入范围之外的元素会抛错拒绝，但加载已有配置文件中原本存在的未知元素时仅打印一次 `logger.warn` 并按原数组匹配。

## 本机配置变动（`19.4.5` → `19.4.8`）

| 配置键 | `19.4.5` 快照 | `19.4.8` 快照 |
| --- | --- | --- |
| `retry.fallbackChains` | `web` 链含 `copilot-api/gpt-6-luna` | `web` 链中的该项改为 `copilot-api/gpt-6.1-terra` |
| `ttsr.disabledRules` | 8 条规则 | 14 条规则（移出 `kit-solo-review-not-review`、`kit-rea-heavy-summary`，新增 `kit-probe-readable-facts`、`kit-settings-mutation`、`kit-tool-route` 系列 4 条、`kit-ast-parsing-engineering`、`kit-regex-engineering`） |
| `disabledExtensions` | 15 项 | 16 项（新增 `extension-module:install-ancestor-prefix`） |
| `skills.ignoredSkills` | 6 项 | 7 项（新增 `backend-foundations`） |
| `task.crossInstance` | `unset`（`true`） | `default-explicit`（`true`） |
| `task.peerMessaging` | `unset`（`true`） | `default-explicit`（`true`） |

`19.4.8` 快照共 690 项（`effectiveDefault: 566`、`customized: 124`、`credentials: 9`）。`report-gaps.mjs` 仍列出 34 条历史 `staleEvidence`（标在 `18.20.3`、`19.4.1`、`19.4.5`），因为描述符指纹均未改变，本轮未逐条复查。

## 上游 `v19.4.9` 配置变动预告（未安装）

根据 `v19.4.9` 官方发布说明：移除 `encourageEdits`；新增 `task.agentMcp`（按子代理名指定可见 MCP 服务，如 `scout: none`）、`relocateForeignReasoning`（`Model → Thinking`，默认关闭，切到 Claude 后把此前模型的结构化推理保留在工具结果内）与 `task.pendingJobs`（默认 `handoff`，可选 `block`）。因本机仍为 `19.4.8`，这些键尚未进入本地 `cache/settings.json`。

> **Status: Confirmed** (2026-12-10)
> 19.4.9 已安装并核对：`encourageEdits` 确实移除，`task.agentMcp`、`relocateForeignReasoning`、`task.pendingJobs` 三键在 19.4.9 快照中出现（692 键）。19.4.10 与 19.4.11 的键变动见 [OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训](release-config-changes-19-4-9-to-19-4-11.md)。

## See Also

- [OMP 19.4.1–19.4.5 配置项增量与源码行为核查](release-config-changes-19-4-5-to-19-4-1.md)
- [OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训](release-config-changes-19-4-9-to-19-4-11.md)
- [OMP 19.4.9：按使用行为看变化](../omp/release-19-4-9.md)
- [OMP 配置键全量清单、指纹与凭据遮蔽边界](config-key-census.md)
