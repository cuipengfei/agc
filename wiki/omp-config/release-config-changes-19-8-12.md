# OMP 19.8.12 配置与交互面变化（相对 19.8.11）及本机切换与闭环

> Sources: `.agents/skills/omp-configs/` 在 `/tmp` 探测目录对 OMP `19.8.11` 与 `19.8.12` 的快照对比（用户配置目录 `/home/cpf/.omp/agent`）、本机 `@oh-my-pi/pi-coding-agent` `19.8.12` 源码消费方核查、本机 `cfg://steeringTarget/save` 与 `./pull.sh` 同步实测, 2026-12-24
> Raw: [OMP `19.8.11 → 19.8.12` 配置与交互面增量、消费方源码证据与本机切换闭环记录](../../raw/omp-config/2026-12-24-omp-19-8-12-config-delta-and-local-apply.md)
> Updated: 2026-12-24

## Overview

OMP 从 `19.8.11` 升至 `19.8.12` 后，在 `/tmp` 探测目录下设置总键数由 `721` 增至 `725`（新增 4 项、移除 0 项、指纹变化 3 项，`configOnly` 由 `212` 增至 `216`，`credentials` 保持 `9`）；六类交互面仅内置斜杠命令由 `95` 条增至 `96` 条（新增 `/text-tools`），其余五类计数不变（`keybindings` `103` 且自定义 `0`、`mentions` `9`、`magicKeywords` `5`、`internalUrls` `19`、`cliCommands` `58`）。本机升级后同步将 `steeringTarget` 由 `steer` 切为新默认 `aside` 并拉回仓库，最终快照计数为 `effectiveDefault`（`onDefault`）`594`、`customized` `131`，同时完成 `omp-configs` 分支 C 译文补齐、HTML 重生成与单元测试验收。

## 4 项新增设置（均为 `configOnly`、默认关闭或空表）

4 项新增设置在描述符中均无 `group`、`label` 与 `description`（`tuiEditable: false`），本机快照均为 `unset`：

| 设置 ID | 类型与默认值 | 指纹（19.8.12） | 已核实的消费方源码路径 | 作用摘要 |
| --- | --- | --- | --- | --- |
| `auth.broker.extensions` | `boolean`，默认 `false` | `cbf77285a16d28d0` | `config/model-settings.ts:78-82`、`cli/auth-broker-cli.ts:163-169` | 允许 `omp auth-broker` 按需发现并加载扩展 provider（可由 `-e` / `--no-extensions` 覆盖） |
| `auth.gateway.extensions` | `boolean`，默认 `false` | `43bd353bb479b7c7` | `config/model-settings.ts:85-89`、`cli/auth-gateway-cli.ts:208-214` | 允许 `omp auth-gateway serve` 按需发现并加载扩展 provider（可由 `-e` / `--no-extensions` 覆盖） |
| `plugins.doctor.loadExtensions` | `boolean`，默认 `false` | `1a0632149c2b9da0` | `extensibility/settings.ts:205-209`、`cli/plugin-cli.ts:760-767` | 让 `omp plugin doctor` 尝试加载已启用插件扩展以检查加载报错 |
| `tools.textToolCallModels` | `record`，默认 `{}` | `211f9a69b2f3ba26` | `session/context-settings.ts:545-550`、`session/text-tool-call-consent.ts:62-77,141-165` | 按模型键持久化是否允许纯文本工具调用，配合交互授权提示与 `/text-tools` |

## 3 项指纹变更设置与新增 `/text-tools` 命令

| 设置 ID | 分组 | 默认值变化 | 指纹变化（19.8.11 → 19.8.12） | 本机状态变化 |
| --- | --- | --- | --- | --- |
| `tools.textToolCalls` | `Experimental` | `true` → `false` | `20642cbe6a9a58b0` → `9cdf23ab7db0d14f` | `customized` 变为 `default-explicit`（本机原显式配 `false`） |
| `edit.recoverInlineEdits` | `Editing` | 保持 `true` | `f81aec7ba315431e` → `ba122efe036053d9` | 保持 `customized`（本机原显式配 `false`） |
| `steeringTarget` | `Input` | `"steer"` → `"aside"` | `0873bd436f447e9d` → `b80f392699adc66f` | 初导转为 `customized`，切换为 `"aside"` 后回到 `default-explicit` |

- **`tools.textToolCalls`**：UI 标签由 `Run Tool Calls Written As Text` 更名为 `Dangerously Enable In-Band Text Tool Calls`。在 `session/text-tool-call-consent.ts:72-77` 中，`textToolCallsAllowed` 先屏蔽已知支持原生工具调用的模型（`hasKnownNativeToolCalls(model)` 直接返回 `false`），再经 `settings.grantAuthority()`（排除项目级配置）按 `tools.textToolCallModels[modelKey]` 覆盖全局 `tools.textToolCalls`；`edit/magic.ts:454` 同步经 `grantAuthority()` 读取该开关。
- **`edit.recoverInlineEdits`**：英文描述仅同步更新引用标签，改为 `Follows Dangerously Enable In-Band Text Tool Calls, and shares its warning`，默认值仍为 `true`。
- **`steeringTarget`**：默认值由 `"steer"` 翻为 `"aside"`（消费方位于 `modes/settings.ts:1267-1279`、`modes/controllers/input-controller.ts:2010-2016`、`modes/controllers/btw-controller.ts:699-710`）。这印证了显式默认值（`default-explicit`）在上游翻转默认值时的双向效应：升级初导时 `tools.textToolCalls: false` 自动并入新默认，而本机原显式写入的 `steeringTarget: steer` 则锁死旧值并转为 `customized`，两项一增一减使初导 `customized` 仍为 `132`（`onDefault` 由 `589` 升至 `593`）。
- **新增斜杠命令 `/text-tools`**（指纹 `19300f64e870de5a`，`allowArgs: true`）：描述为 `Dangerously allow the current model to call tools by writing them as text (saved per model)`，提供 4 个子命令：`on`（允许当前模型执行文本工具调用，含潜在注入调用）、`off`（静默拒绝并不再提示）、`reset`（清除当前模型的已存记录）、`status`（展示当前是否允许）。

## 本机 `steeringTarget` 切换与 `omp-configs` 分支 C 闭环

- **配置切换与单向回同步**：通过 `cfg://steeringTarget/save` 将 `~/.omp/agent/config.yml` 中的 `steeringTarget` 由 `"steer"` 改为 `"aside"`；先执行 `./sync.py --dry-run pull` 确认仅 `omp-config` 为 `would-update`（并跳过 2 处既有缺失来源 `/home/cpf/.config/opencode/plugins/rtk.ts` 与 `win-ntf-notify.ts`），再运行 `./pull.sh` 完成回同步（`updated=1 would_update=0 unchanged=107 missing=2 protected_slots=51`），`git diff omp/agent/config.yml` 仅 `-steeringTarget: steer` 替换为 `+steeringTarget: aside`（`@@ -734,4 +734,4 @@`）。重导快照后计数更新为 `onDefault=594`、`customized=131`。
- **分支 C 译文补齐与验证**：在 `.agents/skills/omp-configs/translations.json` 中补齐 5 条缺译（4 项新增设置与 `_surfaces.slashCommands["text-tools"]`）并按指纹变化人工对照更新 3 条过期译文（`tools.textToolCalls`、`edit.recoverInlineEdits`、`steeringTarget`），同步将 7 项源码路径写入 `.agents/skills/omp-configs/behavior-evidence.json`。复跑 `report-gaps.mjs` 确认 `missingTranslations=0`、`missingGroups=0`、`staleTranslations=0`、`surfaceMissingTranslations=0`、`surfaceStaleTranslations=0`（`staleEvidence=80` 为非本次变动的旧版本条目，未全量重扫）。`render-html.mjs` 重新生成 `.agents/skills/omp-configs/cache/settings.html`（`823893` bytes）；`(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)` 通过 `24 pass / 0 fail`（`509.00ms`）。
- **凭据脱敏核查**：检查 `cache/settings.json` 中全部 9 项 `credential: true` 设置（`auth.broker.token`、`live.apiKey`、`mnemopi.embeddingApiKey`、`mnemopi.llmApiKey`、`hindsight.apiToken`、`dev.autoqaPush.token`、`searxng.token`、`searxng.basicPassword`、`images.urls.credentials`），均为 `status: unset`、`configured: false`，前 8 项默认与生效值为空，`images.urls.credentials` 为 `<redacted>`。

## See Also

- [OMP 19.8.12 版本综述](../omp/release-19-8-12.md)
- [OMP 19.8.11 配置与交互面变化（相对 19.8.9）及本机核对](release-config-changes-19-8-11.md)
- [OMP 19.8.2 配置与交互面变化（相对 19.7.1）](release-config-changes-19-8-2.md)
- [OMP 配置键全量清单、指纹与凭据遮蔽边界](config-key-census.md)
