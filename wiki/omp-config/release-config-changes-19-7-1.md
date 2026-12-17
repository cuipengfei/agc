# OMP 19.6.1 → 19.7.1 配置增量与消费方核查

> Sources: 本机 OMP `19.6.1` / `19.7.1` `dump-settings.mjs`、`report-gaps.mjs`、`render-html.mjs` 与 `bun test ./omp-configs.test.ts`（2026-12-17）；本机 `/home/cpf/.omp/agent/config.yml` 与 OMP `19.7.1` 源码直读（2026-12-17）
> Raw: [OMP 19.6.1 → 19.7.1 配置增量与本机应用取证](../../raw/omp-config/2026-12-17-omp-19-7-1-config-delta-and-local-apply.md); [OMP 19.7.1 `antigravity-cli` 凭据托管、自刷新归属与 14 天清理源码摘录](../../raw/omp-auth/2026-12-17-antigravity-cli-grant-staging-and-sweep.md)
> Updated: 2026-12-17

## Overview

记录 OMP 从 `19.6.1` 升级到 `19.7.1` 时的配置与七面交互增量：设置总数由 `698` 升至 `708`（新增 11 项、移除 `provider.appendOnlyContext`、2 项指纹变更），斜杠命令从 `95` 增至 `96`（新增 `/reload` 与 `/wrapped`、移除 `/reload-plugins`），CLI 子命令从 `58` 增至 `59`（新增 `wrapped`），`@` 提及 `prelude:browser` 标签改为 `Browser use`。同步在本机 `/home/cpf/.omp/agent/config.yml` 显式写入 `providers.antigravity-cli.conversationSweep: true`，并完成 `omp-configs` 分支 C 全零缺口验收。

## 快照汇总与七面 Diff

在 `OMP_PROBE_CWD=/tmp` 下对比 `settings-prev.json`（`19.6.1`）与 `settings.json`（`19.7.1`）：

| 采集面 | 19.6.1 | 19.7.1 | 变化 |
| --- | --- | --- | --- |
| 设置项总数 (`total`) | 698 | 708 | +11 / -1 (`provider.appendOnlyContext`) |
| 保持默认 (`onDefault`) | 570 | 580 | +10 |
| 已自定义 (`customized`) | 128 | 128 | 不变（`live.voice` 转为 `customized` 等抵消） |
| 仅配置 (`configOnly`) | — | 212 | 含新增 `providers.antigravity-cli.conversationSweep` |
| 凭据槽 (`credentials`) | 9 | 9 | 不变 |
| 斜杠命令 (`slashCommands`) | 95 | 96 | +`reload`、+`wrapped`、-`reload-plugins` |
| 键位 (`keybindings`) | 102 | 102 | 不变（本机自定义 `0`） |
| `@` 提及/前奏 (`mentions`) | 9 | 9 | `prelude:browser` label 改为 `Browser use` |
| 魔法关键词 (`magicKeywords`) | 5 | 5 | 不变 |
| 内部 URL (`internalUrls`) | 19 | 19 | 不变 |
| CLI 子命令 (`cliCommands`) | 58 | 59 | +`wrapped` |

## 新增 11 个设置项

| 设置 ID | 分组 | 类型 | 默认值 | TUI 可编辑 | 用途说明 |
| --- | --- | --- | --- | --- | --- |
| `composer.bar` | Composer | array | `["mode","path","git","pr","collab","stream","cost"]` | 是 | 控制 Tern 原生输入框底栏条目与排列顺序 |
| `computer.agentCursor` | Computer | boolean | `true` | 是 | 显示独立动画 agent 光标（不进截图） |
| `context.applyToolChangesImmediately` | General | boolean | `false` | 是 | 中途变更 tools/MCP 时是否立即破缓存生效 |
| `images.evictionStep` | Images | number | `25` | 是 | 图片超限时每次按上限百分比批量驱逐（`0` 只删超出量） |
| `live.autoGain` | Services | boolean | `true` | 是 | `/live` 本机麦克风自动增益 |
| `live.echoCancellation` | Services | boolean | `true` | 是 | `/live` 本机麦克风回声消除 |
| `live.inputDevice` | Services | string | `null` | 是 | `/live` 指定麦克风设备 ID（空则用系统默认） |
| `live.noiseSuppression` | Services | boolean | `true` | 是 | `/live` 本机麦克风降噪 |
| `live.outputDevice` | Services | string | `null` | 是 | `/live` 指定扬声器设备 ID（空则用系统默认） |
| `providers.antigravity-cli.conversationSweep` | 无（仅配置） | boolean | `true` | 否 | 每日清理闲置超过 14 天的 `agy` 保存会话 |
| `providers.geminiStreamToolArguments` | Protocol | boolean | `false` | 是 | Vertex AI / Google AI Ultra 上为 Gemini 3+ 流式输出工具参数 |

## 移除键、指纹变化与本机应用

- **移除 `provider.appendOnlyContext`**：原默认 `"auto"`，现改为固定默认行为。本机 `/home/cpf/.omp/agent/config.yml:681` 仍保留 `appendOnlyContext: "on"`，按用户指令暂不动该行；加载时被忽略不报错。
- **指纹变化（2 项）**：
  - `live.voice`：默认值由 `"sol"` 改为 `""`（跟随 ChatGPT 账号选择的语音）；本机配置显式写 `"sol"`，三态由 `default-explicit` 变为 `customized`。
  - `speech.cloud`：描述增加 `xiaomi-tts` 支持（`(openai-speech/xai-tts/xiaomi-tts)`），默认值仍为 `false`、状态为 `unset`。
- **本机显式写入 `providers.antigravity-cli.conversationSweep: true`**：
  - 源码消费方在 `pi-coding-agent/src/session/settings.ts:1371-1376` 与 `pi-ai/src/providers/antigravity-cli/conversation-store.ts:18-45`，默认值本身为 `true`，每 24 小时检查并删除超过 14 天未触碰的会话库。
  - 已在 `/home/cpf/.omp/agent/config.yml:52-53` 的 `providers:` 下显式写入该键并拉回仓库（提交 `e5eb509`），`dump-settings.mjs` 核验为 `configured: true`、`effective: true`、`status: "default-explicit"`、`tuiEditable: false`。

## `omp-configs` 分支 C 验收

- `.agents/skills/omp-configs/translations.json` 补齐 11 个新增键、移除 `provider.appendOnlyContext`、更新 `live.voice`/`speech.cloud`、替换 `reload-plugins` → `reload`、新增 `wrapped` 并更新 `prelude:browser` 标签为「浏览器操作」。
- `.agents/skills/omp-configs/behavior-evidence.json` 写入 `providers.antigravity-cli.conversationSweep` 的 `19.7.1` 源码位置。
- `report-gaps.mjs` 缺失译文、缺分组、过期译文与 Tier-1 交互面缺译均归零；`render-html.mjs` 生成 `.agents/skills/omp-configs/cache/settings.html`（`730098` bytes）；`(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)` 23/23 通过（提交 `67aab22`）。

## See Also

- [OMP 19.7.0–19.7.1 版本综述](../omp/release-19-7-0-to-19-7-1.md)
- [OMP 19.6.0 → 19.6.1 配置增量与消费方核查](release-config-changes-19-6-1.md)
- [配置清单类 skill 的证据复用与确定性检查](../agent-tooling/config-inventory-skill-maintenance.md)
