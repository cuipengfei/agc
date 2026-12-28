# OMP `19.8.14 → 19.8.15` 配置与交互面变化及 `/extended-context` 源码机制

> Sources: `.agents/skills/omp-configs/` 在 `/tmp` 探测目录对 OMP `19.8.14` 与 `19.8.15` 的快照对比（用户配置目录 `/home/cpf/.omp/agent`）、本机 `@oh-my-pi/pi-coding-agent@19.8.15` 源码直读与 `omp-configs` 同步验收输出, 2026-12-28
> Raw: [OMP `19.8.14 → 19.8.15` 配置与交互面增量、`/extended-context` 双档窗口源码核查与同步验收记录](../../raw/omp-config/2026-12-28-omp-19-8-15-config-delta-and-extended-context-audit.md)
> Updated: 2026-12-28

## Overview

在 `/tmp` 探测目录下将 `.agents/skills/omp-configs` 从 `19.8.14` 基线推进至 `19.8.15` 后，设置总键数由 `727` 增至 `728`（`+1` 新增、`0` 移除、`2` 项指纹变化，`onDefault` 由 `596` 增至 `597`，`customized` 维持 `131`，`credentials` 维持 `9`，`configOnly` 维持 `218`）；六类交互面数量均未增减，仅 `slashCommands`（`97` 条）中 `/extended-context` 与 `/reload` 两项指纹变化，其余五类（`keybindings` `103` 条、自定义 `0`，`mentions` `9`，`magicKeywords` `5`，`internalUrls` `19`，`cliCommands` `58`）均无变动。

本次同步还针对用户追问直读核查了 `/extended-context` 与 `extendedContext` 在 `19.8.15` 中的双档窗口模型、会话级覆盖与 `/settings` 清除覆盖机制。

## 新增与指纹变化设置项（3 项，外加复核 `steeringTarget` 与 `extendedContext`）

| 设置 ID | 变化类型与默认 | 本机状态与 TUI 可编辑性 | 已核实的 `19.8.15` 消费方源码路径 | 行为与运行门控要点 |
| --- | --- | --- | --- | --- |
| `btw.ternActions` | 新增，boolean，默认 `true`，指纹 `67809fc64e9d5882` | `unset`（`effective: true`），`tuiEditable: true` | `modes/settings.ts:1267-1278`、`modes/controllers/btw-controller.ts:1949-1951`、`modes/rpc/rpc-btw.ts:228-230`、`session/btw-turn.ts:79-80,170-180`、`session/agent-session.ts:17863-17874`、`tools/side-tern.ts:31-33,96-97,163-165` | 仅当 `sideTernExe() !== undefined` 且 `bash` 在声明工具集内生效；开启时 `readTools.tern` 为 `"actions"`（允许新建块/标签/会话/文件，绝不启动命令或输入/移动/关闭块），关闭时降为 `"look"` 并拒绝新增类操作，受 `tools.approval.bash` 约束 |
| `images.questionRouting` | 指纹变化（`831907bd15956c7b` → `eeb6822e6dc5fb71`），enum（`auto`/`active`），默认 `auto` | `unset`（`effective: "auto"`），`tuiEditable: true` | `tools/settings.ts:1155-1179`、`tools/read.ts:2224-2228`、`utils/image-question.ts:84-96,235-238` | 描述与路由扩展至 `read` 的 `:transcript` 录音/视频转写；`auto` 下图片仍可跨 provider 兜底任意可用视觉模型，而录音/视频（`declaredOnly`）仅走当前活跃模型，否则仅回退到 `modelRoles` 或 `retry.fallbackChains` 中显式配置的 `vision`/`default` 角色 |
| `images.questionTimeoutMs` | 指纹变化（`2f3028592ec8d59b` → `98291f22e6cba817`），number，默认 `300000` | `default-explicit`（`effective: 300000`），`tuiEditable: true` | `tools/settings.ts:1135-1153`、`config/settings.ts:3502-3505`、`utils/image-question.ts:251-259` | 单请求超时（毫秒）现同时覆盖 `?q=` 图像提问与 `:transcript` 音视频转写，`0` 表示禁用 |
| `steeringTarget` | 复核（指纹未变），enum（`steer`/`aside`），默认 `steer` | `unset`（`effective: "steer"`），`tuiEditable: true` | `modes/settings.ts:1280-1292`、`modes/default-changes.ts:92-97`、`modes/controllers/input-controller.ts:1848-1861,2088-2114`、`modes/controllers/btw-controller.ts:972-975` | 源码实证 `default` 仍为 `"steer"`、`DEFAULT_CHANGES` 为 `"aside" → "steer"`，与 `v19.8.15` release note 反向措辞相左 |
| `extendedContext` | 复核，boolean，默认 `false`，指纹 `d91748d042626dc3` | `unset`（`effective: false`），`tuiEditable: true` | `session/context-settings.ts:107-118`、`slash-commands/builtin-modes.ts:700-721`、`config/settings-ui.ts:109-112`、`config/model-registry.ts:4846,4892-4945,5002-5105`、`session/agent-session.ts:4077-4082,17000-17005` | 控制是否放开模型扩展上下文窗口；详见下节机制拆解 |

## 斜杠命令指纹变化与 `/extended-context` 双档窗口机制

### 1. `/extended-context` 与 `extendedContext`

- **命令作用域变更**（指纹 `cb14f44380c9cad0` → `0b1fe7d33ba72fa1`，`slash-commands/builtin-modes.ts:700-721`）：描述改为 `"Toggle extended context windows for this session"`，执行 `cfgExtendedContext.override(settings, enabled)` 仅覆盖当前会话、不落盘，避免持久化写入同时改变其他运行中实例的上下文窗口。全局默认改在 `/settings` 的 **Extended Context** 设置；在 `/settings` 修改或重置任意设置时，`config/settings-ui.ts:109-112` 会紧跟调用 `setting.clearOverride(settings)` 清除会话级临时覆盖。
- **双档窗口模型（`config/model-registry.ts:4892-4945,5002-5105`）**：
  - `#contextWindowResolution` 与 `#resolveContextWindowPolicies` 为模型算出 `standard` 与 `extended` 两档窗口：
    - 带 `contextWindowAuthoritative` 的权威窗口行跳过推断策略。
    - `extendedContext: false`（默认）且未标 `longContextWindowUncapped` 时，若模型存在 `cost.longContext.inputThreshold` 且当前窗口高于该阈值，OMP 将运行时 `contextWindow` 压帽至标准价阈值（例如源码注释中的 GPT-5.6 `272K` 2x 计费线），使自动压缩在跨入溢价档前触发；同时不启用更大的 `maxContextWindow`。
    - `extendedContext: true` 或该模型在 `compaction.modelThresholds` 中的压缩点越过 `standard` 窗口时，放开到 `extended` 窗口（解除压帽或扩展到 `Math.max(standardWindow, maximum)`）。
  - **显式 `contextWindow` 钉死边界**：`#applyConfiguredExtendedWindow` 中，若 `models.yml` 为模型显式写了 `contextWindow`（`pinned: true`）且未配置 `maxContextWindow`，catalog 策略两档不再生效。本机 `omp/agent/models.yml` 里 `copilot-api` / `copilot-api-chat` 下的自定义模型均显式固定了 `contextWindow` 且未设 `maxContextWindow`，因此切换 `/extended-context` 不会改变这些自定义模型的窗口。
  - **实时刷新与子代理隔离**：`session/agent-session.ts:4077-4082,17000-17005` 在开关变化时重建模型目录并重绑当前模型，即时刷新上下文百分比与压缩阈值（同模型重绑不重置 provider-session）；`fitContextWindow(model, scope)` 让拥有独立设置作用域的子代理按自身 `scope` 匹配档位。

### 2. `/reload`（别名 `/refresh`）

- 指纹 `5dc19a3bf77a9c0a` → `fe6fbf431370a980`（`slash-commands/builtin-lifecycle.ts:652-674`）。
- 描述扩充为同时热重载扩展（`extensions`）与上下文来源（提示词文件、规则、skills、agents、命令、MCP），缓存提示由「会破坏一次」调整为「可能会破坏一次（`may break the prompt cache once`）」。
- `/reload keep` 描述更新为「不破缓存；工具定义在可行处立即更新，其余留待下次 prompt 刷新」；`/reload tree` 保持重载全部存活子代理。

## 同步验收与凭据核查

- **仓库跟踪文件更新**：在 `.agents/skills/omp-configs/translations.json` 补齐 `btw.ternActions` 译文并刷新 `images.questionRouting`、`images.questionTimeoutMs`、`/extended-context`、`/reload` 共 4 项译文；在 `.agents/skills/omp-configs/behavior-evidence.json` 写入上述 5 项 `19.8.15` 源码路径。
- **缺口、渲染与测试**：
  - `report-gaps.mjs --old cache/settings-prev.json cache/settings.json` 复查结果：全部译文与分组缺口为 `0`（`missingTranslations=0`、`missingGroups=0`、`staleTranslations=0`、`surfaceMissingTranslations=0`、`surfaceStaleTranslations=0`），`staleEvidence=89`。
  - `render-html.mjs` 退出码 `0`，生成 `cache/settings.html`（`754403` bytes）。
  - `(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)` 通过：`24 pass, 0 fail`（`543 expect() calls`，`666.00ms`）。
- **凭据与 symlink**：`cache/settings.json` 全部 `9` 项 `credential: true` 均为 `status: "unset"`、`configured: false`（值仅为 `null` 或 `<redacted>`）；对 `cache/settings.html` 执行正则模式扫描（`sk-`、GitHub `gh*` token、`Bearer`、Tailscale CGNAT IP）命中 `0` 条（未逐行通读 HTML）；`.agents/skills/omp-configs` 下无 symlink。

## 未核查边界

- `behavior-evidence.json` 中其余 `89` 条旧版本证据保持原核对版本，未逐一按 `19.8.15` 重审。
- `cache/settings.html` 未在浏览器做目视抽检；`/extended-context`、`/reload` 扩展热重载与 `btw.ternActions` 均为源码静态核对，未在交互会话中做端到端实测。

## See Also

- [OMP `19.8.15` 版本综述](../omp/release-19-8-15.md)
- [OMP `19.8.12 → 19.8.14` 配置与交互面变化及源码消费方核实](release-config-changes-19-8-14.md)
- [OMP 默认配置变更提示机制（changed-default prompts）](changed-default-prompts.md)
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md)
