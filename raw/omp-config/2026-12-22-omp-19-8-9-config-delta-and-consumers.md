# OMP 19.8.6 → 19.8.9 配置与交互面增量及消费方源码核查

> Source: `.agents/skills/omp-configs/` 在 `/tmp` 探测目录对 OMP `19.8.6` 与 `19.8.9` 的快照对比（`report-gaps.mjs`、`render-html.mjs`、`omp-configs.test.ts`）及本机 `@oh-my-pi/pi-coding-agent` `19.8.9` 源码直读
> Collected: 2026-12-22
> Published: 2026-12-22

## 1. 快照与差异统计（探测目录 `/tmp`，用户配置 `/home/cpf/.omp/agent`）

- 版本对比：`previousVersion = "19.8.6"`，`newVersion = "19.8.9"`，`versionComparison = "upgraded"`，`baselineKind = "previous snapshot"`。
- 设置总键数：`717 → 721`（`added = 4`、`removed = 0`、`fingerprintChanged = 3`）；`19.8.9` 本机状态统计为 `onDefault = 588`、`customized = 133`、`credentials = 9`、`configOnly = 212`。
- 六类交互面变化：
  - `slashCommands`：`95 → 95`（无增删/指纹变化）
  - `keybindings`：`102 → 103`（新增 `app.btw.fold`）
  - `mentions`：`9 → 9`（无变化）
  - `magicKeywords`：`5 → 5`（无变化）
  - `internalUrls`：`19 → 19`（无变化）
  - `cliCommands`：`58 → 58`（无变化）

## 2. 新增 4 项设置与 1 项快捷键（含源码消费证据）

1. **`live.model`**（新增，Services 分组）
   - 类型：`enum`；默认值：`"openai/gpt-live-1.1"`；可选值：`["openai/gpt-live-1.1", "xai/grok-voice-3.0"]`；`tuiEditable = true`。
   - 本机快照：`effective = "openai/gpt-live-1.1"`，`status = "unset"`。
   - 描述：`Voice model of live calls on Stencil Cloud; Codex and a custom live endpoint use their own`。
   - 源码定义与消费：`live/settings.ts:45-67`、`live/controller.ts:1024-1026`（仅非 `codex` 走 `cfgLiveModel.get(this.#session.settings)`）、`modes/controllers/live-command-controller.ts:384-386`（通话切模型时仅做会话级 `cfgLiveModel.override`）。

2. **`task.capEffortAtParent`**（新增，Subagents 分组）
   - 类型：`boolean`；默认值：`true`；`tuiEditable = true`。
   - 本机快照：`effective = true`，`status = "unset"`。
   - 描述：`Keep subagents from thinking harder than the session that spawned them: the parent's thinking level caps the child's own level, effort hints and later effort changes, also after a revive, and a parent thinking off spawns its subagents with thinking off. Disable to let each subagent think at its own configured level. A user's ^model:level tag is never capped.`
   - 源码定义与消费：`task/settings.ts:728-739`、`task/executor.ts:5893-5896`、`task/persisted-revive.ts:471-476`。

3. **`thinkingTitles`**（新增，Thinking 分组）
   - 类型：`boolean`；默认值：`false`；`tuiEditable = true`。
   - 本机快照：`effective = false`，`status = "unset"`。
   - 描述：`Show short live titles of what the model is working on instead of thinking summaries (Claude 4 and later on the Anthropic API; beta, rejected for HIPAA-enabled organizations)`。
   - 源码定义与消费：`session/settings.ts:360-369`、`session/settings-stream-fn.ts:241`。

4. **`tools.agentCursorStyle`**（新增，Computer 分组）
   - 类型：`enum`；默认值：`"raster"`；可选值：`["raster", "umbra"]`；`tuiEditable = true`。
   - 本机快照：`effective = "raster"`，`status = "unset"`。
   - 描述：`Arrow style for computer use and the Chrome relay, independent of the terminal theme`。
   - 源码定义与消费：`tools/settings.ts:1065-1076`、`tools/computer.ts:411-413`、`tools/browser/tab-supervisor.ts:1409-1410`。

5. **`app.btw.fold`**（新增快捷键，`scope: "app"`）
   - 默认按键：`["alt+s"]`；本机 `effectiveKeys = ["alt+s"]`，`status = "unset"`。
   - 描述：`Minimize or expand the latest aside or /btw note`。
   - 源码定义与消费：`config/keybindings/app-keybindings.ts:31,196`、`modes/controllers/input-controller.ts:894`、`modes/controllers/btw-controller.ts:592`。

## 3. 指纹变更的 3 项现有设置（含源码消费证据）

1. **`images.evictionStep`**（`1f8f4d333dad51d0 → 3465228c2c6bf69e`）
   - 类型：`number`；默认值：`25`；`tuiEditable = true`；本机：`effective = 25`，`status = "unset"`。
   - 变更点：label 由 `Image Eviction Step` 改为 `Image and Audio Eviction Step`，description 纳入 `decoded audio` 超限驱逐。
   - 源码定义与消费：`modes/settings.ts:398-416`、`sdk.ts:5497-5499,5533,5542,5568,5660`、`session/context-usage-runtime.ts:57`、`session/provider-image-budget.ts:400,543`、`session/provider-audio-budget.ts:209,322`、`session/snapcompact-inline.ts:381,461`。

2. **`live.voice`**（`d8f525fef6718f0c → b9e1cf99beb7db75`）
   - 类型：`string`；默认值：`""`；`tuiEditable = true`；本机：`effective = "sol"`，`status = "customized"`。
   - 变更点：description 补充 `Grok Voice: eve` 与 `Grok Voice speaks as eve under a name it lacks`。
   - 源码定义与消费：`live/settings.ts:70-80,259-261`。

3. **`modelRoleStorage`**（`c098ea18748264b0 → b49381aea874c538`）
   - 类型：`enum`；默认值：`"global"`；可选值由 `["global", "project"]` 扩为 `["global", "project", "session"]`；`tuiEditable = true`；本机：`effective = "global"`，`status = "default-explicit"`。
   - 变更点：description 改为 `Where model role edits apply and whether preset switches change the startup preset`。
   - 源码定义与消费：`config/model-settings.ts:168-181`、`config/model-presets.ts:418`、`config/settings.ts:2361-2365`、`modes/model-browser-source.ts:63-64`、`modes/setup.ts:145`、`session/agent-session.ts:15364-15366`。

## 4. `omp-configs` 资产更新与验证结果（2026-12-22）

- 已将上述 5 项新增中文译文与 3 项描述变更写入 `.agents/skills/omp-configs/translations.json`，并将上述 7 项设置 `19.8.9` 源码消费路径写入 `.agents/skills/omp-configs/behavior-evidence.json`。
- 复核结果：
  - `bun .agents/skills/omp-configs/scripts/report-gaps.mjs --old .agents/skills/omp-configs/cache/settings-prev.json .agents/skills/omp-configs/cache/settings.json`：`missingTranslations = 0`、`missingGroups = 0`、`staleTranslations = 0`、`surfaceMissingTranslations = 0`、`surfaceStaleTranslations = 0`；另有 `staleEvidence = 73`（跨版本早于 `19.8.9` 的既有设置证据未在本轮重扫）。
  - `bun .agents/skills/omp-configs/scripts/render-html.mjs`：生成 `.agents/skills/omp-configs/cache/settings.html`（`744067` bytes）。
  - `(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)`：`24 pass`、`0 fail`。
