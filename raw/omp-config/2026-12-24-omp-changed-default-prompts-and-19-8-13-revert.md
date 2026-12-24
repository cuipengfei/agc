# OMP 默认配置变更提示机制（changed-default prompts）与 v19.8.13 两项默认值变更源码及实测摘录

> Source: 本机 `@oh-my-pi/pi-coding-agent@19.8.13` 源码直读（`CHANGELOG.md`、`src/modes/default-changes.ts`、`src/modes/setup.ts`、`src/ui/setup/scenes/changed-default.tsx`、`src/modes/view-model/setup/wizard.ts`、`src/main.ts`、`src/modes/settings.ts`、`src/config/setup-version.ts`、`src/config/settings-ui.ts`、`src/cli/config-cli.ts`、`src/internal-urls/cfg-protocol.ts`、`src/session/context-settings.ts`、`src/session/compaction/registry.ts`、`@oh-my-pi/pi-utils/src/dirs.ts`）；GitHub `can1357/oh-my-pi` `packages/coding-agent/scripts/setting-defaults.ts` 与提交历史（`ee1c302b07` 至 `36a02a92bb`）；GitHub Release `v19.8.13`（https://github.com/can1357/oh-my-pi/releases/tag/v19.8.13）；本机 `/home/cpf/.omp/agent/seen-defaults.json` 与 `./pull.sh` 输出
> Collected: 2026-12-24
> Published: 2026-12-24

验证级别：`[RUN]` = 本机命令或 GitHub API 读取并记录输出；`[OBS]` = 运行中直接观察；`[UNVERIFIED]` = 已知存在但本轮未测。

## 1. `v19.8.13` 发布信息与 `CHANGELOG.md` 相关条目原文 `[RUN]`

- 本机安装版本（`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/package.json`）：`19.8.13`
- GitHub Release：`v19.8.13`，`published_at: 2026-12-24T04:23:50Z`，URL：`https://github.com/can1357/oh-my-pi/releases/tag/v19.8.13`

`CHANGELOG.md` 相关行原文：

```markdown
## [19.8.13] - 2026-12-24

### Added
- When an update changes the default for a setting you explicitly configured, omp prompts once to keep your value or try the new default, and explains the change.

### Changed
- With `steeringTarget: aside`, press Enter twice quickly to send a message directly to the running agent instead of opening an aside.
- When server compaction is unavailable, automatic compaction now prefers a background handoff that reuses the prompt cache and falls back to the next method if the handoff fails. To restore the old priority, put `snapcompact` before `handoff` in `compaction.methodOrder`.
```

注：`CHANGELOG.md` 的 `19.8.13` 正文未单列 `steeringTarget` 默认值由 `aside` 回调至 `steer` 的变更；该回调存在于上游提交 `4565c597d6` 与本机 `19.8.13` 源码 `src/modes/settings.ts:1271`。

## 2. 上游提交时间线与提交说明原文 `[RUN]`

`packages/coding-agent/src/modes/default-changes.ts` 全部提交记录：

- `ee1c302b07`（`2026-12-23T18:30:04Z`）：`feat(coding-agent): asked before moving users to a changed default`
- `3a6c954c90`（`2026-12-23T18:40:08Z`）：`fix(coding-agent): asked about a changed default only when the user set their own value`
- `e4910559cb`（`2026-12-23T19:34:13Z`）：`fix(coding-agent): decoupled changed-default prompts from setupVersion and onboarding chrome`
- `f3526b97da`（`2026-12-23T20:37:05Z`）：`fix(coding-agent): stored seen defaults outside config.yml, added audience control, and deferred when shadowed`
- `4565c597d6`（`2026-12-24T00:16:35Z`）：`fix(coding-agent): reverted steeringTarget default to steer`
- `36a02a92bb`（`2026-12-24T00:49:49Z`）：`fix(coding-agent): marked the compaction.methodOrder default change as unannounced`

同期 `packages/coding-agent/src/modes/settings.ts` 相关提交：

- `8b6544e22e`（`2026-12-23T12:27:14Z`）：`feat(coding-agent): default steeringTarget to aside`
- `c349451380`（`2026-12-24T00:20:27Z`）：`feat(coding-agent): added an arming delay before mid-run messages become asides`
- `b3ffba5ac9`（`2026-12-24T03:27:10Z`）：`feat(coding-agent): replaced the aside arming delay with a double Enter`

关键提交说明原文：

```text
[ee1c302b07]
feat(coding-agent): asked before moving users to a changed default

- After an update that changes a setting's default, setup asks users who were on the old one whether to keep it or try the new one, starting with steeringTarget.
- Compared the default each user had with today's, so skipped releases ask once, or not at all when a default changed back.
- Failed bun check when a default shown in /settings differs from the last stable release without a before/now/why blurb; the release script refreshes that baseline.
- Hid the setup step counter when there is only one step.

[4565c597d6]
fix(coding-agent): reverted steeringTarget default to steer

- Messages sent while the agent works go straight into the running task again; aside stays opt-in.
- Replaced the steer to aside default-change entry with a single aside to steer entry, so users who pinned aside are asked whether to keep it.
- Swapped steer and aside roles in the changed-default wizard tests and restored the btw routing test to explicit aside.
```

## 3. 核心实现源码摘录 `[RUN]`

### 3.1 `src/modes/default-changes.ts`

- 头部注释（L1–L14）：说明使用默认值的用户会静默跟随新默认值；仅对全局配置显式设置了不同值的用户在升级后询问保留或试用，并将已确认默认值记入本机状态文件 `seen-defaults.json`（不修改受版本管理的 `config.yml`）。文件保持无 UI/TUI 依赖，供 `main.ts` 冷启动调用 `hasPendingDefaultChanges`。
- `DEFAULT_CHANGES` 全量定义（L91–L101）：

```ts
export const DEFAULT_CHANGES: readonly DefaultChange[] = [
	changed(cfgSteeringTarget, "aside", {
		about: "What happens to a message you send while omp is working.",
		before: "omp answers on the side with an extra request and keeps working. Only instructions reach the task.",
		now: "Your message goes straight into the running task, and omp takes it from there.",
		why: "Every message reaches the task right away, with no side answer or extra request in between.",
	}),
	changed(cfgCompactionMethodOrder, ["remote", "snapcompact", "handoff", "spotlight", "shake", "smolscan", "soft"], {
		unannounced: "Only swaps two fallback methods; whoever set an order chose it deliberately and keeps it.",
	}),
];
```

- 受众规则 `effectiveAudience`（L194–L199）：
  - 若条目显式声明 `audience`（`"previous"` 或 `"any"`）则按显式值；
  - 否则 `boolean` 与选项数 `<= 2` 的 `enum` 默认 `"any"`（任何与新默认不同的全局值都会提示）；
  - 3 项及以上 `enum`、`string`、`number`、`array`、`record` 默认 `"previous"`（仅提示全局值匹配活跃历史旧默认的用户，不打扰自定义配置）。
- 历史截断 `announcedTail`（L208–L221）：任何 `{ unannounced: ... }` 条目都会结束其之前的提示历史。
- 多跳与回弹判定 `resolveQuestion`（L223–L261）：先按用户当前全局值匹配活跃历史起点；在 `"any"` 下若曾确认过中间默认值则从该点起算，否则从最早活跃条目起算；若 `Bun.deepEquals(origin.previous, currentDefault)`（默认值回弹到用户起点值）返回 `undefined`，不提示。
- 待提示集合计算 `pendingDefaultChanges`（L269–L290）：
  1. 读取 `normalizedGlobalValue(settings, setting)`；若为 `undefined` 或已等于 `setting.default`，跳过。
  2. 检查 `setting.provenance(settings) !== "global"`；若当前会话被 project config、`--config`、runtime override 或环境变量遮蔽，直接跳过且不写入 `seen-defaults.json`（推迟至全局生效的会话再问）。
  3. 读取 `seen-defaults.json`，若已记录等于 `storedDefault(setting.default)` 的值，跳过。
  4. 调用 `resolveQuestion`；返回有效问题对象则加入待提示列表。
- 状态路径（`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-utils/src/dirs.ts:1182-1184`）：

```ts
/** Get the acknowledged-changed-defaults state file (~/.omp/agent/seen-defaults.json). */
export function getSeenDefaultsPath(agentDir?: string): string {
	return dirs.agentSubdir(agentDir, "seen-defaults.json", "state");
}
```

### 3.2 `src/modes/view-model/setup/wizard.ts`、`src/main.ts`、`src/config/setup-version.ts`

- `wizard.ts:21-34`：`defaultChangePromptsAllowed` 要求交互式 TTY（或原生壳），且（非 `force` 时）未被环境变量 `OMP_SKIP_SETUP`（非空且不为 `0`/`false`/`no`）或 `startup.setupWizard: false` 关闭。与 `setupWizardAllowed` 的关键区别：`defaultChangePromptsAllowed` **允许在恢复会话（`-c`、`-r`、`--fork`、`autoResume`）时弹出**，而 `setupWizardAllowed` 在 `resuming` 时为 `false`。
- `main.ts:774-786,833-837`：冷启动先判断 `needsDefaultChanges = defaultChangesAllowed && (await hasPendingDefaultChanges(settings))`；仅在需要 onboarding、defaultChanges 或 splash 时动态 `import("./modes/setup")`；若无 onboarding 场景而只有 defaultChangeScenes，调用 `setupWizard.runDefaultChangePrompts(mode, defaultChangeScenes)`。
- `src/config/setup-version.ts`：`export const CURRENT_SETUP_VERSION = 3;`。注释明确说明该版本号仅在新增 setup 场景或提高场景 `minVersion` 时递增，默认配置变更按单键追踪在 `seen-defaults.json`，不通过 `setupVersion` 触发。

### 3.3 `src/modes/setup.ts` 与 `src/ui/setup/scenes/changed-default.tsx`

- `setup.ts:193-215`：`selectDefaultChangeScenes` 为每条待提示项构造 `changedDefaultScene`：
  - `useDefault`：`setting.unset(settings)` 后并行 `acknowledgeDefaultChange(settings, setting)` 与 `settings.flush()`（从 `config.yml` 移除该键并标记已读）。
  - `keep`：仅执行 `acknowledgeDefaultChange(settings, setting)`（保留 `config.yml` 原值，仅写 `seen-defaults.json`）。
- `setup.ts:278-284`：`runDefaultChangePrompts` 以 `{ chrome: "prompt", markComplete: false, playWelcomeIntro: false }` 运行轻量弹窗，不播放 onboarding splash、outro 与欢迎动画，也不改写 setup 完成版本。
- `changed-default.tsx:59-90,105-145`：
  - 标题：`${name} has a new default`，副标题 `copy.about`，中间说明 `Why try it? ${copy.why}`。
  - 两张并排选择卡：左卡 `Your setting`（默认初始选中 `initial: "keep"`，确认按钮文案 `Keep my setting`），右卡 `New default (was ${valueLabel(setting, previous)})`（确认按钮文案 `Try the new default`）。
  - `Escape` 触发 `skip` 回调即 `keep()`（保留设置并标记已读）；`Ctrl+C` 不调用 `keep()`，不标记已读。
  - 页脚文案：`You can change this any time in /settings.`。

## 4. 三处交互写入入口的自动已读调用 `[RUN]`

`default-changes.ts:171-180` 提供 `acknowledgeDefaultIfTracked(settings, setting)`，仅当 `setting` 位于 `DEFAULT_CHANGES` 时标记当前默认值为已读：

1. `/settings` 面板（`src/config/settings-ui.ts:107-111`）：`set(path, value)` 调用 `setting.set(settings, value)` 后执行 `void acknowledgeDefaultIfTracked(settings, setting)`。
2. `omp config set` 命令（`src/cli/config-cli.ts:192-195`）：`handleSet` 写盘后执行 `await acknowledgeDefaultIfTracked(settings, setting)`。
3. `cfg://<key>/save`（`src/internal-urls/cfg-protocol.ts:560-577`）：写入 `persistent` 后并行 `persistent.flush()` 与 `diverted?.entries !== true ? acknowledgeDefaultIfTracked(persistent, leaf) : Promise.resolve()`；当整键写入被 `sessionModelPreset` 导流（`diverted?.entries === true`）时不标记全局已读。

## 5. CI 门禁：`packages/coding-agent/scripts/setting-defaults.ts` `[RUN]`

- 由 `bun check` 与 setup wizard 测试调用 `findProblems(DEFAULT_CHANGES, released)`，比对上一稳定版快照 `packages/coding-agent/scripts/setting-defaults.json`（发版时由 `scripts/release.ts` 运行 `--release` 刷新快照）。
- 检查范围限定：`for (const setting of all()) { if (!setting.ui || !(setting.id in defaults)) continue; ... }` —— **仅覆盖带 `setting.ui`（`/settings` 可见）且已存在于基线快照中的设置**；不含 `setting.ui` 的 `configOnly` 设置不在该门禁检查范围内，且早于基线快照建立前发生的默认值变更（如 `19.8.12` 的 `tools.textToolCalls`）不会入表或补弹。
- 报错条件：默认值与基线不同但 `DEFAULT_CHANGES` 无新增条目；首条新增条目的 `previous` 与基线值不符；同设置连续重复 `previous`；文案字段为空；最新条目的 `previous` 等于当前默认值（过期或回退后未清理）。
- 维护者可通过 `{ unannounced: "<reason>" }` 满足门禁且不触发用户弹窗。

## 6. `v19.8.13` 两项默认值变更源码实读 `[RUN]`

### 6.1 `steeringTarget`（`src/modes/settings.ts:1267-1279`）

```ts
export const cfgSteeringTarget = register({
	id: "steeringTarget",
	type: "enum",
	values: ["steer", "aside"] as const,
	default: "steer",
	ui: {
		tab: "interaction",
		group: "Input",
		label: "Steering Target",
		description:
			"What Enter does while the agent works: steer sends the message to the agent; aside answers it right away in the agent's voice, from one side conversation per run, and steers the agent only with requests it must act on (press Enter twice quickly to send straight to the agent)",
	},
});
```

### 6.2 `compaction.methodOrder`（`src/session/context-settings.ts:158-171`、`src/session/compaction/registry.ts:126-134`）

```ts
export const DEFAULT_COMPACTION_METHOD_ORDER: CompactionMethod[] = [
	"remote",
	"handoff",
	"snapcompact",
	"spotlight",
	"shake",
	"smolscan",
	"soft",
];
```

对照 `DEFAULT_CHANGES` 记录的旧值 `["remote", "snapcompact", "handoff", "spotlight", "shake", "smolscan", "soft"]`：`spotlight` 与 `smolscan` 在 `19.8.13` 之前已在 7 项默认链中，`19.8.13` 的变动仅是将 `handoff` 调至 `snapcompact` 之前。

## 7. 本机运行观察与回同步实测 `[OBS]` `[RUN]`

- `[OBS]` 另一 OMP 会话在 `v19.8.13` 新启动时弹出 `Steering Target has a new default` 提示（因上一轮在 `19.8.12` 时显式写入了 `steeringTarget: aside`），用户选择 `Try the new default`。
- `[RUN]` `/home/cpf/.omp/agent/seen-defaults.json` 内容：

```json
{
	"steeringTarget": "steer"
}
```

- `[RUN]` `/home/cpf/.omp/agent/config.yml` 中 `steeringTarget` 行已消失。
- `[RUN]` 在 `/home/cpf/code-inside/agc` 执行 `./pull.sh` 输出：

```text
pull: missing: opencode-plugin-rtk: /home/cpf/.config/opencode/plugins/rtk.ts
pull: missing: opencode-plugin-win-ntf-notify: /home/cpf/.config/opencode/plugins/win-ntf-notify.ts
pull: updated: omp-config: /home/cpf/code-inside/agc/omp/agent/config.yml
pull: updated=1 would_update=0 unchanged=107 missing=2 protected_slots=51
```

- `[RUN]` `git diff --cached -- omp/agent/config.yml`：

```diff
@@ -734,4 +734,3 @@ extensionRenderers:
   transcriptPresenters: true
 update:
   auto: false
-steeringTarget: aside
```

## 8. 未测与边界 `[UNVERIFIED]`

- 本轮未执行 `omp-configs` 的 `19.8.12 → 19.8.13` 全量设置快照导出与差异报告。
- 本轮未通查 `v19.8.13` 其他新增特性（如 `/dose`、`spotlight.experiment.find`、`task.agentSpotlightOverrides`）。
- `Keep my setting`、`Esc`、`Ctrl+C`、高层配置遮蔽推迟及多版本跳级回弹行为未做实机交互复测，以上结论均依据本机 `19.8.13` 源码直读。
