# OMP 19.8.9 配置与交互面变化（相对 19.8.6）

> Sources: `.agents/skills/omp-configs/` 在 `/tmp` 对 OMP `19.8.6` 与 `19.8.9` 的快照对比、本机 `@oh-my-pi/pi-coding-agent` `19.8.9` 源码直读与 `omp-configs` 验证输出, 2026-12-22
> Raw: [OMP 19.8.6 → 19.8.9 配置与交互面增量及消费方源码核查](../../raw/omp-config/2026-12-22-omp-19-8-9-config-delta-and-consumers.md)
> Updated: 2026-12-22

## Overview

OMP 从 `19.8.6` 升至 `19.8.9` 后，在 `/tmp` 探测目录下总设置键由 `717` 项增至 `721` 项（新增 4 项、移除 0 项、指纹变化 3 项；本机 `onDefault = 588`、`customized = 133`、`credentials = 9`、`configOnly = 212`），六类交互面仅 `keybindings` 由 `102` 增至 `103`（新增 `app.btw.fold`）。新增与变更的 7 项设置均已补齐源码消费路径与中文翻译，并经 `omp-configs` 隔离测试全部通过。

## 新增配置与快捷键

| 对象 ID | 类型 / 归属 | 默认值 | 可选值 | 本机状态（`/tmp` 探测） | 源码定义与消费路径 |
| --- | --- | --- | --- | --- | --- |
| `live.model` | `enum`（Services） | `"openai/gpt-live-1.1"` | `openai/gpt-live-1.1`, `xai/grok-voice-3.0` | `unset`（生效 `"openai/gpt-live-1.1"`） | `live/settings.ts:45-67`、`live/controller.ts:1024-1026`、`modes/controllers/live-command-controller.ts:384-386` |
| `task.capEffortAtParent` | `boolean`（Subagents） | `true` | `boolean` | `unset`（生效 `true`） | `task/settings.ts:728-739`、`task/executor.ts:5893-5896`、`task/persisted-revive.ts:471-476` |
| `thinkingTitles` | `boolean`（Thinking） | `false` | `boolean` | `unset`（生效 `false`） | `session/settings.ts:360-369`、`session/settings-stream-fn.ts:241` |
| `tools.agentCursorStyle` | `enum`（Computer） | `"raster"` | `raster`, `umbra` | `unset`（生效 `"raster"`） | `tools/settings.ts:1065-1076`、`tools/computer.ts:411-413`、`tools/browser/tab-supervisor.ts:1409-1410` |
| `app.btw.fold` | 快捷键（`app`） | `["alt+s"]` | — | `unset`（生效 `["alt+s"]`） | `config/keybindings/app-keybindings.ts:31,196`、`modes/controllers/input-controller.ts:894`、`modes/controllers/btw-controller.ts:592` |

### 消费行为说明

- **`live.model`**：仅控制 Stencil Cloud `/live` 通话模型，Codex 渠道与自定义 live 端点各自使用自身模型；通话中途切模型仅做会话级 `cfgLiveModel.override`（`live-command-controller.ts:385`），不自动改写配置文件。
- **`task.capEffortAtParent`**：默认用父会话 thinking 等级封顶子代理（覆盖子代理配置、`effort` 提示及 revive 后修改），父会话为 `off` 时子代理关闭思考；用户显式传 `^model:level` 标签不受限制。
- **`thinkingTitles`**：对 Anthropic API 上 Claude 4+ 显示实时短工作标题代替思考摘要（beta，启用 HIPAA 的组织不可用）。
- **`tools.agentCursorStyle`**：同时作用于 `computer` 桌面自动化（`tools/computer.ts:412`）与 Chrome relay 标签页代理指针（`tools/browser/tab-supervisor.ts:1410`）。

## 指纹变更的 3 项现有配置

- **`images.evictionStep`**（`1f8f4d333dad51d0 → 3465228c2c6bf69e`，默认 `25`，本机 `unset`）：label 改为 `Image and Audio Eviction Step`，在 `provider-image-budget.ts`、`snapcompact-inline.ts` 与 `sdk.ts` 之外纳入 `session/provider-audio-budget.ts:209,322` 的 `decoded audio` 超限驱逐（`sdk.ts:5533`）。
- **`live.voice`**（`d8f525fef6718f0c → b9e1cf99beb7db75`，默认 `""`，本机 `customized: "sol"`）：description 补充 Stencil Cloud 下 Grok Voice 默认音色 `eve`（不支持的音色名回退为 `eve`），定义与解析见 `live/settings.ts:70-80,259-261`。
- **`modelRoleStorage`**（`c098ea18748264b0 → b49381aea874c538`，默认 `"global"`，本机 `default-explicit: "global"`）：可选值从 `["global", "project"]` 扩展为 `["global", "project", "session"]`，选择 `session` 时 `/models` 角色编辑与 preset 切换仅随当前会话保存（`config/model-presets.ts:418`、`modes/model-browser-source.ts:63-64`、`session/agent-session.ts:15364-15366`）。

## 六类交互面与本机验收

- 其余五类交互面无增删或指纹变化：`slashCommands`（`95`）、`mentions`（`9`）、`magicKeywords`（`5`）、`internalUrls`（`19`）、`cliCommands`（`58`）。
- `omp-configs` 更新与验收（2026-12-22）：
  - `translations.json` 已补全 5 项新增译文并同步更新 3 项文案变动，`behavior-evidence.json` 已写入上述 7 项设置的 `19.8.9` 消费证据；剩余 73 项早于 `19.8.9` 的旧设置证据标 `staleEvidence`，待按需复核。
  - `report-gaps.mjs` 报告全部缺译与过期译文均为 `0`，`render-html.mjs` 生成 `settings.html`（`744067` bytes），`omp-configs.test.ts` 通过（`24 pass` / `0 fail`）。

## See Also

- [OMP 19.8.7–19.8.9 版本综述](../omp/release-19-8-7-to-19-8-9.md)
- [OMP 19.8.6 配置与交互面变化（相对 19.8.2）](release-config-changes-19-8-6.md)
- [OMP 配置键全量清单、指纹与凭据遮蔽边界](config-key-census.md)
