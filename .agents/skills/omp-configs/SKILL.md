---
name: omp-configs
description: 当需要处理本机 OMP 配置时使用：查询本机配置键是否存在、默认值与改动状态，解释配置键的行为、生效条件或源码消费位置，对比 OMP 升级后的配置键集合、描述符指纹、翻译层与消费方证据差异，或渲染脱敏的本地 HTML 总览。
---

# OMP 配置清单

## 环境与路径

约定技能根目录变量 `S=.agents/skills/omp-configs`，全部脚本均支持 `--help` 查看完整参数。

- 运行时：`bun`
- `OMP_SRC`：OMP 源码根目录，默认 `~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src`
- `OMP_AGENT_DIR`：读取用户配置的目录，默认 `~/.omp/agent`
- `OMP_PROBE_CWD`：探测项目级覆盖的工作目录，默认 `/tmp`（避免将当前工作区的项目配置混入全局快照，核查指定项目的项目级覆盖时显式传入该项目路径）

| 路径（相对 `$S`） | 作用 | 版本管理 |
| --- | --- | --- |
| `cache/settings.json` | 脱敏后的本机配置快照 | 否（已 gitignore） |
| `cache/settings.html` | 自包含本地 HTML 总览 | 否（已 gitignore） |
| `translations.json` | 翻译层（键名、说明与分组中文译名） | 是 |
| `behavior-evidence.json` | 消费方证据（按键记录核对版本与源码路径） | 是 |

快照中的配置文件值（`effective`）由 `Settings.loadReadOnly` 解析，仅反映配置文件结果，不含环境变量与命令行覆盖。每个键按配置文件值（`effective`）相对默认值归入三态（`unset` / `default-explicit` / `customized`）。每个键还带有 `tuiEditable`（`true` / `false`），依据 OMP 的 `config/settings-defs.ts`（`getAllSettingDefs`）确定：没有 `ui` 元数据的键，以及 `ui` 缺少 `options` 的 `number` / `array` 键（`array` 且无 `editor: "json"`），其 `tuiEditable: false`，不会出现在 OMP TUI 的 `/settings` 面板中。

## 分支 A：回答 OMP 配置问题

### 步骤

1. 读取 `$S/cache/settings.json`，取得当前 OMP 版本、目标键描述符、三态与脱敏后的配置文件值（`effective`）。快照缺失、过期或需要核查指定目录时，设置 `OMP_AGENT_DIR` 与 `OMP_PROBE_CWD` 后运行 `bun $S/scripts/dump-settings.mjs`。
2. 读取 `$S/translations.json` 中同名键的中文说明，并读取 `$S/behavior-evidence.json` 中同名键的核对版本与源码路径。
3. 逐项比对用户问题与现有信息，只对证据缺失或核对版本早于当前快照的消费方查询 `$OMP_SRC` 源码。描述符指纹未变化时，消费方代码仍可能变化。源码行号只作定位线索，结论以当前源码为准。
4. 委派子代理查询源码时，在任务说明中提供已知 OMP 版本、目标键名、当前结论、已有源码路径和具体缺口，让子代理只核查缺口项。
5. 将新核对的消费方路径按当前快照版本写入 `$S/behavior-evidence.json` 的 `settings["<id>"]` 条目（`{"version": "<ver>", "paths": [...]}`）。

### 输出要求

回答每个键时列出：键名、默认值、可选值（如有）、配置文件值（`effective`）与三态（注明 `OMP_AGENT_DIR` 与 `OMP_PROBE_CWD`）、是否在 TUI `/settings` 中可编辑（`tuiEditable=false` 时明确标为「仅配置文件」，说明需改 `config.yml`、环境变量或经 `cfg://` 写入）、运行时或环境变量覆盖情况、证据核对版本与源码来源。任一字段未核实时标为 `unknown`。

### 完成判据

用户询问的每个键均已按输出要求给出有据结论，新增核对的源码路径已按当前版本写入 `$S/behavior-evidence.json`。

## 分支 B：采集当前配置并渲染 HTML 总览

### 步骤

1. 采集当前脱敏快照：`bun $S/scripts/dump-settings.mjs`（需核查指定目录时附加 `OMP_AGENT_DIR` 或 `OMP_PROBE_CWD`）。
2. 渲染自包含本地 HTML：`bun $S/scripts/render-html.mjs`。脚本因翻译层缺项报错终止时，按输出的缺失列表补齐 `$S/translations.json` 后重新运行。

### 完成判据

`$S/cache/settings.json` 与 `$S/cache/settings.html` 均已生成，两步命令退出码均为 0。

## 分支 C：OMP 升级后差异复查与资产更新

### 步骤

1. 保留旧基线：先核对 `$S/cache/settings.json`、`$S/cache/settings-prev.json` 与 `$OMP_SRC/../package.json` 的 `version`。当 `settings.json` 仍是升级前版本时，先执行 `cp $S/cache/settings.json $S/cache/settings-prev.json` 留档；若 `settings.json` 已是新版本而 `settings-prev.json` 正是待对比旧版，则直接复用。
2. 采集新版快照：`bun $S/scripts/dump-settings.mjs`。
3. 生成差异报告：`bun $S/scripts/report-gaps.mjs --old $S/cache/settings-prev.json $S/cache/settings.json`，检出 `added`、`removed`、`fingerprintChanged`、`staleEvidence`、`missingTranslations`、`missingGroups`、`staleTranslations`。
4. 更新版本管理资产：按新描述符为 `added`、`fingerprintChanged`、`missingTranslations`、`missingGroups` 补齐或更新 `$S/translations.json`，并删除 `staleTranslations` 对应条目。对用户关注或需要复核的 `staleEvidence` 键重新核对源码消费方，并更新 `$S/behavior-evidence.json` 对应键的 `version` 与 `paths`。
5. 复验差异、重新渲染并执行离线测试：依次运行 `bun $S/scripts/report-gaps.mjs --old $S/cache/settings-prev.json $S/cache/settings.json`、`bun $S/scripts/render-html.mjs` 与 `(cd $S/tests && bun test ./omp-configs.test.ts)`。

### 完成判据

`report-gaps.mjs` 的 `missingTranslations`、`missingGroups`、`staleTranslations` 计数均为 0，`render-html.mjs` 与离线测试全部通过。

## 参考规范

### 翻译层与消费方证据格式

- **翻译层**（`$S/translations.json`）：格式为 `{"<id>": {"label": "…", "desc": "…"}, "_groups": {"<group>": "<中文>"}}`。`render-html.mjs` 写入前校验每个键的非空 `desc`、源描述符带 `label` 键的非空 `label`，以及每个实际分组的 `_groups` 译名，缺项即终止。源描述符无 `label` 的键可将 `label` 设为 `null`，页面显示键名。
- **消费方证据**（`$S/behavior-evidence.json`）：v2 结构在 `settings` 对象下按单键保存核对版本与源码路径，每条格式为 `settings["<id>"]: {"version": "<ver>", "paths": ["<rel-path>:<lines>", ...]}`，配合翻译层同名键说明使用。文件只收录已核对过的键，未收录的键表示尚未记录消费方证据。
- **描述符指纹与基线**：每个键的 `fingerprint` 由所选描述符字段（含 `items`、`validate` 与 `normalize` 源码）计算 SHA-256。未传 `--old` 时 `report-gaps.mjs` 的 `versionComparison` 为 `unknown`，无法判定是否升级。

### 脱敏边界与已知限制

- **凭据键（`isCredential`）**：任意非空字符串或对象值均替换为 `<redacted>`。
- **已配置键（`configured=true`）**：递归替换非本机 `http(s)` URL 与已知密钥前缀形态的字符串，保留其余结构。默认值中的公网 URL 保留。
- **盲区修复**：形态匹配无法覆盖全部自定义凭据或消费方拼接地址。发现脱敏遗漏时，修改 `$S/scripts/dump-settings.mjs` 的 `redact()`，补充行为测试并重新生成产物。
- **环境变量覆盖限制**：`Settings.loadReadOnly` 不解析环境变量与命令行覆盖，涉及运行时覆盖时须结合消费方源码核对。

### 离线测试

运行 `(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)`。测试使用隔离 fixture，不读取本机配置，也不调用外部服务。
