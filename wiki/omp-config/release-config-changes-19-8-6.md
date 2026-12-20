# OMP 19.8.6 配置与交互面变化（相对 19.8.2）

> Sources: `.agents/skills/omp-configs/` 在 `/tmp` 对 OMP `19.8.2` 与 `19.8.6` 的快照对比、`pi-ai/src/utils/transport-fetch.ts:41-44` 源码直读与 commit `f79d071`, 2026-12-20
> Raw: [OMP 19.8.2 → 19.8.6 配置与交互面增量、deltaTunnel 源码核查及 Bun 1.5 加载修复摘录](../../raw/omp-config/2026-12-20-omp-config-diff-19-8-2-to-19-8-6-and-bun-shim-fix.md)
> Updated: 2026-12-20

## Overview

OMP 从 `19.8.2` 升至 `19.8.6` 后，在 `/tmp` 探测目录下总配置键由 `713` 项增至 `717` 项（新增 5 项、移除 1 项、指纹变化 4 项），六类交互面仅移除 `/wrapped` 与 `omp wrapped`（`slashCommands 96 → 95`、`cliCommands 59 → 58`）。`providers.deltaTunnel` 经源码核对仅覆盖 `pi-native` 与 `stencil`，不影响常规 provider。升级复查同时暴露出 `.agents/skills/omp-configs/scripts/dump-settings.mjs` 在 Bun 1.5 下受 `omp:legacy-pi-shim` 拦截导致静默误报 `slashCommands=0` 的缺陷，已在 `f79d071` 修复。

## 配置键增删改（713 → 717）

| 配置项 | 变更类型 | 默认值 | 可选值 / 校验 | TUI 可编辑 | 作用与源码边界 |
| --- | --- | --- | --- | --- | --- |
| `display.requestStatusDelaySeconds` | 新增 | `60` | 预设 20 / 30 / 60 / 120 / 300 秒 | 是 | 回复无进展达到该时长后显示 provider 请求状态（由原固定 20 秒改为默认 60 秒）；本机已设为 `30` |
| `live.idleStopMinutes` | 新增 | `10` | 预设 0 / 2 / 5 / 10 / 15 / 30 / 60 分钟（`>= 0`） | 是 | `/live` 本机或 Tern 语音通话在无语音且无 agent 活动达到该时长后自动挂断，`0` 不自动挂断 |
| `paste.autoFileThreshold` | 新增 | `2000` | 预设 0 / 500 / 1000 / 2000 / 5000 行 | 是 | 粘贴超过该行数时跳过大段粘贴菜单直接存为 `local://` 文件，`0` 关闭 |
| `providers.deltaTunnel` | 新增（更名） | `true` | 布尔 | 是 | 原 `providers.stencilDeltaTunnel` 自动迁移而来；核对 `deltaTunnelUrl(model)`（`transport-fetch.ts:41-44`）仅对 `model.transport === "pi-native"` 与 catalog 标 `supportsDeltaTunnel === true`（当前仅 `stencil`）生效，普通 provider 均不走 |
| `task.promptCacheFanout` | 新增 | `false` | 布尔 | 是 | OpenAI GPT-5.6+ 并行子代理首代理先写静态头缓存、其余等待首条输出后读缓存 |
| `providers.stencilDeltaTunnel` | 移除 | — | — | — | 已由 `config/settings.ts` 启动时自动迁移并清理为 `providers.deltaTunnel` |

### 4 项指纹变化的现有配置（默认值与类型未变）

- **`spotlight.experiment.enabled`**（默认 `false`）：收紧为全部 Spotlight 调用（工具输出整理、`find` 排序、`omp spot`、Spotlight 压缩）的唯一总开关；关闭时即便登录 Stencil 也不调用，TUI 隐藏 Spotlight 压缩选项。
- **`compaction.idleMethodOrder`**（默认 `["spotlight", "shake"]`）：描述中前缀无关方法举例由 `spotlight, shake, smolscan, snapcompact` 改为 `such as shake, smolscan, snapcompact`。
- **`paste.largeMenuThreshold`**（默认 `100`）：描述补充超过 `paste.autoFileThreshold` 时直接跳过菜单存 `local://` 的衔接。
- **`providers.cacheWarming`**（默认 `"idle"`）：描述从 `one-token replay` 改为 `capped replay`，对应 `#23347` 修复 Responses 最小输出下限与自适应 thinking 预算。

## 六类交互面变化

- `slashCommands`：`96 → 95`（移除 `/wrapped`）
- `cliCommands`：`59 → 58`（移除 `omp wrapped`）
- `keybindings`（`102`）、`mentions`（`9`）、`magicKeywords`（`5`）、`internalUrls`（`19`）：均无变化。

## 本机配置应用与 `omp-configs` 工具修补

- **本机应用**：2026-12-20 通过 `cfg://display/requestStatusDelaySeconds/save` 将 `display.requestStatusDelaySeconds` 持久化为 `30`（customized 计数由 `130` 变为 `131`，后因开启 `task.promptCacheFanout` 变为 `132`）。
- **Bun 1.5 加载顺序修复（commit `f79d071`）**：`dump-settings.mjs` 原先先导入 `config/settings.ts`（注册 `omp:legacy-pi-shim` 拦截 `@oh-my-pi/pi-ai`），导致后加载的 `slash-commands/builtin-registry.ts` 报错并被 `loadSurface` 静默吞掉、误报 `slashCommands=0`。将 `slash-commands/builtin-registry.ts` 提前加载并把存在文件的 `import` 异常改为 `console.warn` 后恢复正常（24 pass / 0 fail，459 assertions；`report-gaps.mjs` 全部缺译与过期译文归 0，`settings.html` 生成 `738,674` 字节、后续调配置后为 `738,683` 字节；67 条旧版消费方证据仍标待按需复核）。

## See Also

- [OMP 19.8.3–19.8.6 版本综述](../omp/release-19-8-3-to-19-8-6.md)
- [OMP 19.8.2 配置与交互面变化（相对 19.7.1）](release-config-changes-19-8-2.md)
- [Bun 1.5 与 OMP legacy-pi-shim：模块拦截自循环与扩展加载边界](../omp-extensibility/bun-1-5-legacy-pi-shim-and-extension-loading.md)
- [OpenAI GPT-5.6+ 显式缓存断点、Copilot `/responses` 实测与子代理 Fanout](../prompt-caching/openai-explicit-breakpoints-copilot-and-fanout.md)
