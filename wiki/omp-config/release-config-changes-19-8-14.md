# OMP `19.8.12 → 19.8.14` 配置与交互面变化及源码消费方核实

> Sources: `.agents/skills/omp-configs/` 在 `/tmp` 探测目录对 OMP `19.8.12` 与 `19.8.14` 的快照对比（用户配置目录 `/home/cpf/.omp/agent`）、本机 `@oh-my-pi/pi-coding-agent@19.8.14` 源码直读与仓库提交 `2ef8bd7` / `ef60168` 验收输出, 2026-12-24
> Raw: [OMP `19.8.12 → 19.8.14` 配置与交互面增量、源码消费方核查与分支 C 闭环记录](../../raw/omp-config/2026-12-24-omp-19-8-12-to-19-8-14-config-delta.md)
> Updated: 2026-12-24

## Overview

在 `/tmp` 探测目录下将 `.agents/skills/omp-configs` 从 `19.8.12` 基线推进至 `19.8.14` 后，设置总键数由 `725` 增至 `727`（`+2` 新增、`0` 移除、`2` 项指纹变化，`effectiveDefault` 由 `594` 增至 `596`，`customized` 维持 `131`，`configOnly` 由 `216` 增至 `218`，`credentials` 维持 `9`）；六类交互面中 `slashCommands` 由 `96` 条增至 `97` 条（新增 `/dose`），`keybindings`（`103` 条，自定义 `0`）中仅 `app.btw.fold` 英文描述微调，其余四类（`mentions` `9`、`magicKeywords` `5`、`internalUrls` `19`、`cliCommands` `58`）均无变动。

版本归属上，本次跨版差量中的全部 `4` 项设置变动、`/dose` 与 `app.btw.fold` 均实际引入于 **`v19.8.13`**；`v19.8.14` 本身零配置键与交互面改动（`behavior-evidence.json` 的 `version` 字段按 `omp-configs` 约定记当前核对快照号 `19.8.14`）。

## 新增与指纹变化设置项（4 项，消费方已按 `19.8.14` 核实）

| 设置 ID | 变化类型与默认 | 本机状态与 TUI 可编辑性 | 已核实的消费方源码路径 | 行为与覆盖要点 |
| --- | --- | --- | --- | --- |
| `spotlight.experiment.find` | 新增，boolean，默认 `true`，指纹 `559f8623e6a9cf3f` | `unset`（`effective: true`），`tuiEditable: false` | `spotlight/settings.ts:28-33`、`spotlight/session.ts:226-229`、`tools/jfind/index.ts:167-170` | 环境变量 `PI_SPOTLIGHT_FIND` 可覆写；为 `false` 时 `standaloneFindSpotlight` 与 `jfind` 返回 `undefined`，退回 judge 排名 |
| `task.agentSpotlightOverrides` | 新增，record（`agentName → boolean`），默认 `{}` | `unset`（`effective: {}`），`tuiEditable: false` | `task/settings.ts:812-818`、`config/agent-spotlight.ts:6-24`、`task/executor.ts:1484-1492` | `protocolDefault: ["rpc", "acp"]`；`validateAgentSpotlightOverrides` 校验值须为布尔（`null` 清除低层条目）；子代理 spawn 与 cold revive 时精确按名覆写 `spotlight.experiment.enabled` |
| `compaction.methodOrder` | 指纹变化（`28737fed38c48559` → `87b40208df4843ff`），默认顺位由 `snapcompact` 在前改为 `handoff` 在前 | `customized`（`effective: ["shake", "handoff", "soft"]`），`tuiEditable: true` | `session/context-settings.ts:158-171`、`session/compaction/registry.ts:126-134`、`modes/default-changes.ts:98-100` | `DEFAULT_CHANGES` 中标为 `unannounced`，不触发默认变更弹窗 |
| `steeringTarget` | 指纹变化（`b80f392699adc66f` → `8862ff43ed9f8c86`），默认由 `aside` 回调为 `steer`（`19.8.13` 提交 `4565c597d6`），描述补充快速双击 Enter 直发主 agent | `unset`（`effective: "steer"`），`tuiEditable: true` | `modes/settings.ts:1267-1279`、`modes/default-changes.ts:92-97`、`modes/controllers/input-controller.ts:1798-1811,2039-2060`、`modes/controllers/btw-controller.ts:708-715` | 相对 `19.8.12` 的 `default-explicit`（`aside`）已由默认变更提示卡执行 `unset` 恢复跟随默认 |

## 交互面增量：`/dose` 与 `app.btw.fold`

- **新增内置斜杠命令 `/dose`**（`slash-commands/builtin-modes.ts:937-965`，指纹 `21a182338cc5ea8d`）：
  - `inlineHint`: `[preset[*scale] | L<layer>N<neuron>±<dose> ... | off]`，`allowArgs: true`，无别名与子命令数组。
  - 执行逻辑：`/dose off` 调用 `session.setDoses(undefined)` 关闭剂量；其余调用先检查 `model?.supportsDoses`，不支持则报 usage 提示，支持则结合 `dosePresets(model)` 与 `parseDoses(args, presets)` 按当前模型 ID 写入会话剂量。
- **快捷键 `app.btw.fold` 描述微调**（默认键位仍为 `alt+s`，指纹 `311f98bc137ef5fb` → `391ff4c3c9d1bc10`）：英文描述由 `"Minimize or expand the latest aside or /btw note"` 改为 `"Fold or expand the latest aside or /btw note"`；既有中文译文已为「折叠或展开」，无需改动。

## 分支 C 闭环验证与全局包对齐

- **译文与证据提交（`2ef8bd7`）**：在 `.agents/skills/omp-configs/translations.json` 补齐 `spotlight.experiment.find`、`task.agentSpotlightOverrides` 与 `/dose` 译文，并将 `steeringTarget` 译文回调为 `steer（默认）` 及双击 Enter 直发说明；4 项消费方路径写入 `behavior-evidence.json`。
- **缺口、渲染与单测**：重跑 `report-gaps.mjs --old cache/settings-prev.json cache/settings.json`，全部译文与分组缺口归 `0`（`missingTranslations=0`、`staleTranslations=0`、`missingGroups=0`、`surfaceMissingTranslations=0`、`surfaceStaleTranslations=0`）；`render-html.mjs` 退出码 `0`，生成 `cache/settings.html`（`827326` bytes）；`(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)` 通过（`24 pass / 0 fail`，`541ms`）。
- **凭据与清单核对**：`cache/settings.json` 全部 `9` 项 `credential: true` 字段均为 `status: "unset"`、`configured: false`，值仅含 `null` 或 `<redacted>`；升级后复读 `/home/cpf/.bun/install/global/package.json` 与仓库 `bun/global-package.json`（提交 `ef60168`），均写实为 `"@oh-my-pi/pi-coding-agent": "19.8.14"` 与 `"oh-my-openagent": "5.1.184"`。

## 未核查边界

- `behavior-evidence.json` 中 `86` 条非本次变动的旧版本条目（`staleEvidence: 86`）保持原核对版本未逐一按 `19.8.14` 重审。
- `cache/settings.html` 未在浏览器做目视抽检；`/dose` 未在支持模型上在线实测，也未在 `19.8.14` 下重跑 Bun 运行时 `omp acp` 斜杠命令枚举。

## See Also

- [OMP `19.8.13–19.8.14` 版本综述](../omp/release-19-8-13-to-19-8-14.md)
- [OMP 默认配置变更提示机制（changed-default prompts）](changed-default-prompts.md)
- [OMP `19.8.12` 配置与交互面变化（相对 `19.8.11`）及本机切换与闭环](release-config-changes-19-8-12.md)
- [Stencil Spotlight：工具输出的相关性评分](../omp/spotlight-relevance-scoring.md)
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md)
