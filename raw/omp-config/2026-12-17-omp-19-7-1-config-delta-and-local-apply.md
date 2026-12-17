# OMP 19.6.1 → 19.7.1 配置增量与本机应用取证

> Source: 本机 `bun .agents/skills/omp-configs/scripts/dump-settings.mjs`、`report-gaps.mjs`、`render-html.mjs`、`bun test ./omp-configs.test.ts` 与 `/home/cpf/.omp/agent/config.yml`
> Collected: 2026-12-17
> Published: 2026-12-17

## 快照与七面统计对比（`OMP_PROBE_CWD=/tmp`）

- 升级前基线：`cache/settings-prev.json`，版本 `19.6.1`
- 升级后快照：`cache/settings.json`，版本 `19.7.1`
- `dump-settings.mjs` 输出摘要：`version=19.7.1 total=708 onDefault=580 customized=128 credentials=9 configOnly=212 slashCommands=96 keybindings=102/0 mentions=9 magicKeywords=5 internalUrls=19 cliCommands=59`
- `report-gaps.mjs` 对比统计：
  - 设置 `settings`：`698` → `708`（`added: 11`、`removed: 1`、`fingerprintChanged: 2`、`staleEvidence: 67`）
  - 斜杠命令 `slashCommands`：`95` → `96`（`added: ["reload", "wrapped"]`、`removed: ["reload-plugins"]`、`fingerprintChanged: []`）
  - 键位 `keybindings`：`102` → `102`（无增删改，本机自定义 `0`）
  - `@` 提及/前奏 `mentions`：`9` → `9`（`fingerprintChanged: ["prelude:browser"]`，label 由 `Browser` 改为 `Browser use`）
  - 魔法关键词 `magicKeywords`：`5` → `5`（无增删改）
  - 内部 URL `internalUrls`：`19` → `19`（无增删改）
  - CLI 子命令 `cliCommands`：`58` → `59`（`added: ["wrapped"]`）

## 新增 11 个设置项

| 设置 ID | 分组 | 类型 | 默认值 | TUI 可编辑 |
| --- | --- | --- | --- | --- |
| `composer.bar` | Composer | array | `["mode","path","git","pr","collab","stream","cost"]` | true |
| `computer.agentCursor` | Computer | boolean | `true` | true |
| `context.applyToolChangesImmediately` | General | boolean | `false` | true |
| `images.evictionStep` | Images | number | `25` | true |
| `live.autoGain` | Services | boolean | `true` | true |
| `live.echoCancellation` | Services | boolean | `true` | true |
| `live.inputDevice` | Services | string | `null` | true |
| `live.noiseSuppression` | Services | boolean | `true` | true |
| `live.outputDevice` | Services | string | `null` | true |
| `providers.antigravity-cli.conversationSweep` | null（仅配置） | boolean | `true` | false |
| `providers.geminiStreamToolArguments` | Protocol | boolean | `false` | true |

## 移除与指纹变化设置项

- **移除 1 项**：`provider.appendOnlyContext`（原默认 `"auto"`）。本机 `/home/cpf/.omp/agent/config.yml:681` 仍保留 `appendOnlyContext: "on"`，加载时被忽略，用户决定暂不删除。
- **指纹变化 2 项**：
  - `live.voice`：默认值由 `"sol"` 改为 `""`（空串跟随 ChatGPT 账号语音）；本机配置显式写着 `"sol"`，三态从 `default-explicit` 变为 `customized`。
  - `speech.cloud`：描述新增 `xiaomi-tts` 支持（`(openai-speech/xai-tts)` → `(openai-speech/xai-tts/xiaomi-tts)`），默认值维持 `false`，本机状态维持 `unset`。

## 本机配置修改与验证

- 按用户要求在 `/home/cpf/.omp/agent/config.yml:52-53` 的 `providers:` 下显式写入：
  - `antigravity-cli.conversationSweep: true`
- 只读 `dump-settings.mjs` 验证结果：`providers.antigravity-cli.conversationSweep` 解析为 `default: true`、`effective: true`、`configured: true`、`isDefault: true`、`status: "default-explicit"`、`tuiEditable: false`。
- 源码消费位置：`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/session/settings.ts:1371-1376` 与 `../../pi-ai/src/providers/antigravity-cli/conversation-store.ts:18-45`。

## `omp-configs` 分支 C 验收结果

- 更新 `.agents/skills/omp-configs/translations.json` 与 `.agents/skills/omp-configs/behavior-evidence.json`。
- 重跑 `report-gaps.mjs`：`missingTranslations: 0`、`missingGroups: 0`、`staleTranslations: 0`、`surfaceMissingTranslations: 0`、`surfaceStaleTranslations: 0`。
- 运行 `render-html.mjs`：输出 `.agents/skills/omp-configs/cache/settings.html`（`730098` bytes）。
- 运行 `(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)`：`23 pass`、`0 fail`。
- 同步提交：`67aab22`（`omp-configs` 译文/证据/文档）、`e5eb509`（`omp/agent/config.yml`）。
