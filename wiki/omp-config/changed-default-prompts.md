# OMP 默认配置变更提示机制（changed-default prompts）：触发门控、seen-defaults 状态与 CI 门禁

> Sources: 本机 `@oh-my-pi/pi-coding-agent@19.8.13` 源码直读与 `@oh-my-pi/pi-utils/src/dirs.ts`, 2026-12-24; GitHub `can1357/oh-my-pi` `packages/coding-agent/scripts/setting-defaults.ts` 与提交历史（`ee1c302b07` 至 `36a02a92bb`）, 2026-12-24; GitHub Release `v19.8.13`, 2026-12-24; 本机 `seen-defaults.json` 与 `./pull.sh` 实测, 2026-12-24
> Raw: [OMP 默认配置变更提示机制与 v19.8.13 两项默认值变更源码及实测摘录](../../raw/omp-config/2026-12-24-omp-changed-default-prompts-and-19-8-13-revert.md); [OMP 19.8.12 → 19.8.14 配置与交互面增量、源码消费方核查与分支 C 闭环记录](../../raw/omp-config/2026-12-24-omp-19-8-12-to-19-8-14-config-delta.md)
> Updated: 2026-12-24

## Overview

OMP 自 **`v19.8.13`**（`2026-12-24T04:23:50Z` 发布）起引入「默认配置变更提示（changed-default prompts）」机制：当升级改变了某个在 `/settings` 可见设置的默认值时，原本未配置该项（`unset`）的用户静默跟随新默认值，而已在全局配置中显式设过不同值的用户会在下次启动时看到一次性对比提示卡片，可选择保留旧值或删除显式配置以试用新默认。该框架受上游 CI 脚本 `scripts/setting-defaults.ts` 强制约束，但在 `v19.8.13` 当前版本中登记了 2 条变更，其中实际触发弹窗的仅 `steeringTarget`（`aside` → `steer`）一条，另一条 `compaction.methodOrder` 标为 `unannounced`。

## 上线时间线与架构解耦

该机制在 `2026-12-23` 至 `2026-12-24` 经 6 笔提交收敛并随 `v19.8.13` 首次发布：

- `ee1c302b07`（`2026-12-23T18:30:04Z`）：初版引入 `src/modes/default-changes.ts`、`changed-default` 卡片与 `scripts/setting-defaults.ts` 校验。
- `3a6c954c90`（`2026-12-23T18:40:08Z`）：限定仅询问显式配置过不同值的用户。
- `e4910559cb`（`2026-12-23T19:34:13Z`）：与首次引导版本号 `CURRENT_SETUP_VERSION`（`3`，`src/config/setup-version.ts`）和完整 onboarding 外壳解耦，改为独立轻量弹窗。
- `f3526b97da`（`2026-12-23T20:37:05Z`）：将已读状态迁出 `config.yml` 改存本机状态文件 `seen-defaults.json`，新增 `audience` 受众分流与高层遮蔽推迟逻辑。
- `4565c597d6`（`2026-12-24T00:16:35Z`）：将 `steeringTarget` 默认值从 `19.8.12` 的 `aside` 回调回 `steer`，并把 `DEFAULT_CHANGES` 中的条目替换为 `aside` → `steer`（`CHANGELOG.md` 的 `19.8.13` 正文未单列这次回调）。
- `36a02a92bb`（`2026-12-24T00:49:49Z`）：将 `compaction.methodOrder` 调序变更标为 `unannounced`。

冷启动开销控制：`src/modes/default-changes.ts` 不导入 UI/TUI 模块，供 `src/main.ts:774-786,833-837` 先调用 `hasPendingDefaultChanges(settings)`，仅在确有待提示项、onboarding 或 splash 需求时才动态 `import("./modes/setup")`。

## 弹窗交互与写盘语义

当仅有默认变更提示而无需 onboarding 时，`src/modes/setup.ts:278-284` 调用 `runDefaultChangePrompts`，以 `chrome: "prompt"`、`markComplete: false`、`playWelcomeIntro: false` 启动轻量全屏卡片（不播 splash、outro 和欢迎动画，也不改写 setup 完成版本）。

卡片定义位于 `src/ui/setup/scenes/changed-default.tsx:59-90,105-145`，标题为 `${name} has a new default`，展示 `Why try it?` 说明及左右两张选择卡（初始焦点在左卡 `Keep my setting`），页脚提示 `You can change this any time in /settings.`。不同操作的实际写入边界如下：

| 用户操作 | 对 `config.yml` 的影响 | 对 `seen-defaults.json` 的影响 | 实现位置 |
| --- | --- | --- | --- |
| **Try the new default** | 调用 `setting.unset(settings)` 删除该显式键并 `flush()`，恢复跟随官方默认 | 写入当前新默认值，标记已读 | `src/modes/setup.ts:206-209` |
| **Keep my setting** | 不修改，保留原显式值 | 写入当前新默认值，标记已读 | `src/modes/setup.ts:210-212` |
| 按 `Esc` | 不修改，同 `Keep my setting` | 写入当前新默认值，标记已读 | `changed-default.tsx:83` |
| 按 `Ctrl+C` | 不修改 | 不标记已读，下次满足条件仍会再问 | `changed-default.tsx:52` |

已读状态路径由 `@oh-my-pi/pi-utils/src/dirs.ts:1182-1184` 的 `getSeenDefaultsPath` 解析为 `dirs.agentSubdir(agentDir, "seen-defaults.json", "state")`（即 `~/.omp/agent/seen-defaults.json`）。将其划归 `state` 目录可避免给版本化的 `config.yml` 产生脏 `diff`，也不应纳入配置同步仓库。

机制推论：**Try the new default** 采取 `unset` 删键而非写入新默认值，使该设置回到默认跟随态，之后上游再次变动时会静默跟随；若用户手工在 `config.yml` 中显式写入与默认值相同的条目，下次上游翻转默认值时仍会被视为显式配置而再次弹窗。

## 五项触发门控与自动已读入口

启动时是否弹出由 `defaultChangePromptsAllowed`（`src/modes/view-model/setup/wizard.ts:21-34`）与 `pendingDefaultChanges`（`src/modes/default-changes.ts:269-290`）共同决定，须同时满足五条条件：

1. **交互壳且未禁用向导**：须处于 TTY 或 Tern 原生壳，且未被环境变量 `OMP_SKIP_SETUP`（非空且不为 `0`/`false`/`no`）或 `startup.setupWizard: false` 关闭。与首次引导 `setupWizardAllowed` 的关键区别在于：**`-c`、`-r`、`--fork`、`autoResume` 恢复会话时同样允许弹出**，防止长期恢复会话的用户错过提示。
2. **全局显式配置且异于新默认**：`normalizedGlobalValue(settings, setting)` 必须非 `undefined` 且不等于 `setting.default`；未显式配置的用户静默跟随新默认。
3. **当前未被更高层遮蔽**：`setting.provenance(settings)` 必须等于 `"global"`；若当前会话被 project config、`--config`、runtime override 或环境变量覆盖，本次跳过且**不记入 `seen-defaults.json`**，推迟到全局生效的会话再问。
4. **未确认当前新默认且存在净变化**：`seen-defaults.json` 未记录当前 `setting.default`。`resolveQuestion`（`default-changes.ts:223-261`）支持跨多版本对比历史起点；若默认值来回翻转并回到用户起点值（`origin.previous` 等于 `currentDefault`），判定无净变化而跳过。
5. **命中 `audience` 受众规则**：`effectiveAudience`（`default-changes.ts:194-199`）对 `boolean` 与选项数 `<= 2` 的 `enum` 默认取 `"any"`（只要不同于新默认即问）；对 3 项及以上 `enum`、`string`、`number`、`array`、`record` 默认取 `"previous"`（仅当全局值匹配活跃历史旧默认时才问，不打扰自定义配置）。

此外，三处交互写入入口修改受 `DEFAULT_CHANGES` 追踪的设置时会调用 `acknowledgeDefaultIfTracked`（`default-changes.ts:171-180`）自动登记已读，防止刚改完配置下次启动又被追问：

- `/settings` 面板：`src/config/settings-ui.ts:107-111`。
- `omp config set`：`src/cli/config-cli.ts:192-195`。
- `cfg://<key>/save`：`src/internal-urls/cfg-protocol.ts:560-577`（附带条件 `diverted?.entries !== true`，当整键写入被 `sessionModelPreset` 导流时不标记全局已读）。

## CI 门禁范围与 `v19.8.13` 注册清单

上游 `packages/coding-agent/scripts/setting-defaults.ts` 在 `bun check` 与 setup wizard 测试中运行 `findProblems(DEFAULT_CHANGES, released)`，对比发版快照 `scripts/setting-defaults.json`（发版时由 `scripts/release.ts` 运行 `--release` 刷新）：

- **检查范围边界**：只扫描带 `setting.ui`（即 `/settings` 面板可见）且已存在于基线快照中的设置。无 `setting.ui` 的 `configOnly` 设置不在门禁范围内；早于该快照建立前发生的默认值变更（如 `19.8.12` 的 `tools.textToolCalls`）也不在 `DEFAULT_CHANGES` 中，不会补弹。
- **免弹窗逃生舱**：维护者可用 `{ unannounced: "<reason>" }` 通过 CI 校验而不向用户弹窗，同时通过 `announcedTail`（`default-changes.ts:208-221`）截断该设置更早的变更历史。

`v19.8.13` 源码中 `DEFAULT_CHANGES`（`src/modes/default-changes.ts:91-101`）共登记 2 项：

| 设置键 | 旧默认 → 新默认 | 是否弹窗 | 说明 |
| --- | --- | --- | --- |
| `steeringTarget` | `"aside"` → `"steer"` | 是（`audience` 默认 `"any"`） | `4565c597d6` 将 `19.8.12` 默认值回调为 `"steer"`，`aside` 恢复 opt-in；当前唯一弹窗项 |
| `compaction.methodOrder` | `["remote", "snapcompact", "handoff", "spotlight", "shake", "smolscan", "soft"]` → `["remote", "handoff", "snapcompact", "spotlight", "shake", "smolscan", "soft"]` | 否（`unannounced`） | 仅将 `handoff` 调至 `snapcompact` 之前，保留主动定制者的原顺序 |

## 本机实测与验证边界

- **实测已验证**：上一轮在 `19.8.12` 中通过 `cfg://steeringTarget/save` 显式写入 `steeringTarget: aside`；升级至 `19.8.13` 后，另一新启会话弹出 `Steering Target has a new default` 卡片。选择 **Try the new default** 后，实读 `/home/cpf/.omp/agent/seen-defaults.json` 为 `{"steeringTarget": "steer"}`，`/home/cpf/.omp/agent/config.yml` 中 `steeringTarget` 键已移除；随后运行 `./pull.sh` 将该删除同步至仓库 `omp/agent/config.yml`（`updated=1 would_update=0 unchanged=107 missing=2 protected_slots=51`，`@@ -734,4 +734,3 @@` 删除 `-steeringTarget: aside`）。
- **未测边界**：`Keep my setting`、`Esc`、`Ctrl+C`、高层遮蔽延后与跨版本回弹逻辑均依据源码直读得出，尚未在本机做交互实测；同日随后已通过 `19.8.12 → 19.8.14` 全量 `omp-configs` 快照差量补齐（见 [OMP 19.8.12 → 19.8.14 配置与交互面变化](release-config-changes-19-8-14.md)）。

## See Also

- [OMP 19.8.12 → 19.8.14 配置与交互面变化及源码消费方核实](release-config-changes-19-8-14.md)
- [OMP 19.8.13–19.8.14 版本综述](../omp/release-19-8-13-to-19-8-14.md)
- [OMP 19.8.12 配置与交互面变化（相对 19.8.11）及本机切换与闭环](release-config-changes-19-8-12.md)
- [OMP Turn、Run 与中途消息投递模式](../omp-turn/turn-run-and-midrun-messaging.md)
- [OMP Compaction Methods & History URI Tool Support](compaction-methods-and-history-uri.md)
- [OMP cfg:// 配置解析：合并视图与 source 归属](cfg-url-resolution.md)
