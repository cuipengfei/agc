# OMP 19.6.0 → 19.6.1 配置增量、`modelPreset` 消费方与 `out://` 移除源码取证

> Source: 本机 OMP 19.6.0 / 19.6.1 `dump-settings.mjs` 与 `report-gaps.mjs` 输出、`~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src` 源码直读、`omp-configs` 同步与测试结果
> Collected: 2026-12-14
> Published: 2026-12-14

## 1. 配置与交互面快照对比（探测目录 `/tmp`）

- 旧基线：`settings-prev.json`，版本 `19.6.0`，生成于 `2026-12-13T05:25:04.131Z`，`probeCwd: /tmp`。
- 新快照：`settings.json`，版本 `19.6.1`，生成于 `2026-12-14T12:04:27.329Z`，`probeCwd: /tmp`。

| 采集面 | 19.6.0 | 19.6.1 | 变化 |
|---|---|---|---|
| 设置项总数 (`total`) | 698 | 698 | +1 (`modelPreset`) / -1 (`out.enabled`) |
| 已自定义 (`customized`) | 128 | 128 | 不变 |
| 内部 URL (`internalUrls`) | 20 | 19 | 移除 `out` (`out://`) |
| 斜杠命令 (`slashCommands`) | 95 | 95 | `/modelpreset` hint 新增 `clear` |
| 键位 (`keybindings`) | 102 | 102 | 不变 |
| @ 提及/前奏 (`mentions`) | 9 | 9 | 不变 |
| 魔法关键词 (`magicKeywords`) | 5 | 5 | 不变 |
| CLI 子命令 (`cliCommands`) | 58 | 58 | 不变 |

## 2. 新增键：`modelPreset`

- 快照属性：`id: modelPreset`、`type: string`、无默认值（`default: null`）、`tuiEditable: false`、无设置面板分组（`group: null`），本机当前 `status: unset`。
- 源码定位：
  - 注册定义：`src/config/model-settings.ts:23-32,215`。
  - 预设语义与切换/清理实现：`src/config/model-presets.ts:5-15,85-99,237-245,273-280,380-414`。
  - 读取与持久化边界：`src/config/settings.ts:2449-2532`。
- 核心语义（摘自 `src/config/model-presets.ts:5-15`）：
  - 预设保存在全局配置 `modelPresets.<name>`；项目配置也可定义预设，能列出、能应用，但不会被复制进全局文件。
  - 会话按名称记录所用预设（`SessionModelPreset`）：预设中声明的角色覆盖 `modelRoles`，未声明的角色回退 `modelRoles`，写 `null` 清空该角色；同名预设在不同配置层整条覆盖、不逐字段合并；`--config` 覆盖层优先。
  - 会话内对预设控制的角色或 `defaultThinkingLevel` 的改动仅留在当前会话，直到 `/modelpreset save` 才写回配置；恢复、fork 或 rewind 带未保存改动的会话时会提示。
  - `modelPreset` 配置键保存新会话默认启动的预设名，由 `/modelpreset switch` 写入、`/modelpreset clear` 清空；删除预设时若其正是 `modelPreset` 指向的默认预设，一并清空 `modelPreset`。
  - `/modelpreset` 斜杠命令 hint 从 `[save|switch|delete|list]` 变为 `[save|switch|clear|delete|list]`。

## 3. 移除键：`out.enabled` 与 `out://` 通道

- 19.6.0 中 `out.enabled` 为 boolean、默认 `true`、TUI 可编辑，本机 `/home/cpf/.omp/agent/config.yml:708` 显式配置了 `out.enabled: true`（19.6.0 快照为 `default-explicit`）。
- 19.6.1 源码与 `dist` 目录全文检索无任何 `out://` 匹配；设置快照不再包含 `out.enabled`。
- 未知键容错边界：`src/config/settings.ts:443-446`（`dropSettingsGroupShadows`）注释与逻辑明确标明“Values at schema leaves, unknown keys, and well-formed nested objects pass through unchanged”；严格未知键校验 `assertKnownSettingPaths` 仅作用于构造器传入的 overrides（`src/config/settings.ts:319-326,984`）。因此 `config.yml` 中残留 `out.enabled` 不会导致启动报错，只是无人读取。
- 本机 `~/.omp/agent/extensions/` 与 `~/.omp/agent/extension-src/` 检索无 `out://` 引用。

## 4. 指纹变化项：`toolInterceptor.rules`

- 19.6.0 → 19.6.1 仅此 1 项设置发生 fingerprint 变化：默认内置示例提示词中移除了 `out://`（原为 "`out://`, `local://`, `agent://`"，现为 "`local://` 或 `agent://`"）。
- 本机未自定义此键，生效新默认。
- 消费方位置更新至 19.6.1：`src/tools/settings.ts:559-570`、`src/tools/tool-interceptor.ts`、`src/prompts/judge/tool-interceptor.json`、`src/session/session-tools.ts`、`src/speculation/host.ts`。

## 5. `omp-configs` 技能资产同步验收（2026-12-14）

- 差异报告初检标出 66 个旧版本证据条目待按需复核（仅 `toolInterceptor.rules` 发生 fingerprint 变化）。
- 更新 `.agents/skills/omp-configs/translations.json`（新增 `modelPreset` 中文、删除 `out.enabled`、`/modelpreset` 补 `clear`）与 `.agents/skills/omp-configs/behavior-evidence.json`（新增 `modelPreset` 19.6.1 证据，刷新 `toolInterceptor.rules` 19.6.1 证据与行号）。
- 验收结果：
  - `report-gaps.mjs`：`missingTranslations=0`、`staleTranslations=0`、`missingGroups=0`、`surfaceMissingTranslations=0`、`surfaceStaleTranslations=0`。
  - `render-html.mjs`：写出 `.agents/skills/omp-configs/cache/settings.html`（720,111 字节）。
  - `bun test ./omp-configs.test.ts`：23 pass / 0 fail。
  - 提交记录：`dc3dbf87c0`（`chore(omp-configs): 同步 19.6.1 的中文译文与消费方证据`）。
