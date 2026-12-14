# OMP 19.6.0 → 19.6.1 配置增量与消费方核查

> Sources: 本机 OMP 19.6.0 / 19.6.1 `dump-settings.mjs` 与 `report-gaps.mjs` 核对及源码消费方直读（2026-12-14）；`can1357/oh-my-pi` v19.6.1 Release Notes（2026-12-14）
> Raw: [OMP 19.6.0 → 19.6.1 配置增量、`modelPreset` 消费方与 `out://` 移除源码取证](../../raw/omp-config/2026-12-14-omp-19-6-1-config-delta-and-modelpreset.md); [OMP v19.6.1 Release Notes、`wait.watchdog` 缺码考证与 `pi-tui` Markdown 源码摘录](../../raw/omp/2026-12-14-omp-19-6-1-release-and-tui-markdown.md)
> Updated: 2026-12-14

## Overview

记录 OMP 从 `19.6.0` 升级到 `19.6.1` 时的配置与交互面增量：设置总数维持 `698`（新增 `modelPreset`、移除 `out.enabled`），内部 URL 从 `20` 减为 `19`（移除 `out://`），`toolInterceptor.rules` 成为唯一发生指纹变化的设置项，`/modelpreset` 斜杠命令新增 `clear` 子命令。同时确认 `config.yml` 中残留的 `out.enabled` 不会报错，并完成 `omp-configs` 技能资产同步验收。

## 快照汇总与交互面 Diff

在 `probeCwd=/tmp` 条件下对比 `settings-prev.json`（`19.6.0`，`2026-12-13T05:25:04.131Z`）与 `settings.json`（`19.6.1`，`2026-12-14T12:04:27.329Z`）：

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

## 新增键：`modelPreset`

- **形态与状态**：`type: string`，无默认值（`default: null`），`tuiEditable: false`，无设置面板分组（`group: null`），本机当前为 `unset`。只能由 `/modelpreset switch`、`/modelpreset clear` 或手写 `config.yml` 变更。
- **消费方源码**：注册在 `src/config/model-settings.ts:23-32,215`；预设解析、切换与清理逻辑在 `src/config/model-presets.ts:5-15,85-99,237-245,273-280,380-414`；读取与持久化在 `src/config/settings.ts:2449-2532`。
- **语义要点**：
  - `modelPreset` 指定新会话默认启动的预设名，不再在切换时改写 `modelRoles`。
  - 预设保存在全局 `modelPresets.<name>`；项目配置定义的预设可列出、可应用，但不会复制进全局文件；同名预设跨层整条覆盖，不逐字段合并。
  - 会话按名称记录所用预设（`SessionModelPreset`）：预设内声明的角色覆盖 `modelRoles`，未声明的角色回退 `modelRoles`，写 `null` 清空该角色，`--config` 优先。
  - 会话内对预设控制的角色或 `defaultThinkingLevel` 的改动仅留在会话内，直到 `/modelpreset save` 才写回；恢复、fork、rewind 带未保存改动的会话会发出提示。
  - `/modelpreset` 命令 hint 由 `[save|switch|delete|list]` 更新为 `[save|switch|clear|delete|list]`；删除当前默认预设时同步清空 `modelPreset`。

## 移除键：`out.enabled` 与未知键容错

- `19.6.0` 中 `out.enabled` 为 boolean、默认 `true`、TUI 可编辑，本机 `/home/cpf/.omp/agent/config.yml:708` 曾显式设为 `true`（`default-explicit`）。
- `19.6.1` 全量源码与 `dist` 均已删除 `out://` 通道，设置快照中不再出现 `out.enabled`；本机 `~/.omp/agent/extensions/` 与 `~/.omp/agent/extension-src/` 亦无 `out://` 引用。
- **残留配置不会导致启动失败**：`src/config/settings.ts:443-446`（`dropSettingsGroupShadows`）对文件里的未知键原样放行；严格未知键校验 `assertKnownSettingPaths` 仅作用于构造器传入的 overrides（`src/config/settings.ts:319-326,984`）。因此旧 `config.yml` 中的 `out.enabled` 只是无人读取，可直接清理而不影响扩展。

## 指纹变化：`toolInterceptor.rules`

- `19.6.0` → `19.6.1` 只有 `toolInterceptor.rules` 发生 fingerprint 变化：内置示例提示词删掉了 `out://` 一项（原为 `out://`, `local://`, `agent://`，现为 `local://` 或 `agent://`）。本机未自定义该键，自动生效新默认。
- 19.6.1 消费方位置：`src/tools/settings.ts:559-570`、`src/tools/tool-interceptor.ts`、`src/prompts/judge/tool-interceptor.json`、`src/session/session-tools.ts`、`src/speculation/host.ts`。

## `omp-configs` 技能资产同步验收

- 初检 `report-gaps.mjs` 提示 66 个旧版本证据条目待按需复核，实际仅 `toolInterceptor.rules` 发生 fingerprint 变更。
- 已同步更新 `.agents/skills/omp-configs/translations.json` 与 `behavior-evidence.json`（提交 `dc3dbf87c0`）：
  - `report-gaps.mjs` 复检：`missingTranslations=0`、`staleTranslations=0`、`missingGroups=0`、`surfaceMissingTranslations=0`、`surfaceStaleTranslations=0`。
  - `render-html.mjs` 生成 `.agents/skills/omp-configs/cache/settings.html`（720,111 字节）。
  - `bun test ./omp-configs.test.ts` 通过（23 pass / 0 fail）。

## See Also

- [OMP 19.6.1 版本综述](../omp/release-19-6-1.md)
- [OMP 19.5.1 → 19.6.0 配置增量与消费方核查](release-config-changes-19-6-0.md)
- [OMP 内建工具全集、会话暴露边界与内部地址空间](../omp-tools/builtin-tools-and-internal-urls.md)
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md)
