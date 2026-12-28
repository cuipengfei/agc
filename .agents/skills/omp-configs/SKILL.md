---
name: omp-configs
description: 查询本机 OMP 设置、斜杠命令（slash commands）、键位（keybindings）、@ 提及/前奏（mentions/preludes）、魔法关键词（magic keywords）、内部 URL 或 CLI 子命令；对比升级差异，或渲染 HTML 总览时使用。
---

# OMP 配置清单

约定 `S=.agents/skills/omp-configs`；运行时为 `bun`，脚本参数见 `--help`。

## 环境与资产

- `OMP_SRC`：源码根目录，默认 `~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src`。
- `OMP_AGENT_DIR`：用户配置目录，默认 `~/.omp/agent`。
- `OMP_PROBE_CWD`：项目覆盖探测目录，默认 `/tmp`，避免混入当前工作区配置；查特定项目时设为项目路径。
- `$S/cache/settings.json`：本地脱敏快照；`$S/cache/settings-prev.json`：升级前基线；`$S/cache/settings.html`：本地总览。这些文件不纳入版本管理。
- `$S/translations.json`：中文翻译；`$S/behavior-evidence.json`：设置消费方证据。两者纳入版本管理。

## 七类对象

| 对象 | 差异与翻译 |
| --- | --- |
| 设置 `settings` | 差异；翻译在 `translations.json` 顶层及 `_groups` |
| 斜杠命令 `slashCommands` | Tier-1：差异；必译 `_surfaces.slashCommands` |
| 键位 `keybindings` | Tier-1：差异；必译 `_surfaces.keybindings` |
| @ 提及/前奏 `mentions` | Tier-1：差异；必译 `_surfaces.mentions` |
| 魔法关键词 `magicKeywords` | Tier-1：差异；必译 `_surfaces.magicKeywords` |
| 内部 URL `internalUrls` | Tier-2：仅差异，无翻译门槛 |
| CLI 子命令 `cliCommands` | Tier-2：仅差异，无翻译门槛 |

附加对象在快照的 `surfaces` 中；`_surfaces` 位于 `translations.json`。翻译按对象 ID 存放。

## 路由判定

按以下顺序判定（前一条优先）：

1. **只读查询（零写入）**：用户要求「只读 / read-only / 不动文件」时，**不执行任何写盘命令**（不跑 `cp`、`dump-settings.mjs`、`render-html.mjs`、单测，也不用 `--out`/重定向落盘，不改 `$S/cache/`、`translations.json`、`behavior-evidence.json`），直接走「单点查询」的只读路径；该规则优先于版本升级与指定项目探测。
2. **仅不改仓库跟踪文件**：用户未要求零写入，但明确限定「不改仓库跟踪文件 / 不改 `translations.json` 和 `behavior-evidence.json`」时，走「单点查询」的仅更新 `cache/` 路径。
3. **仅重新渲染 HTML**：用户明确只需要重新生成本地总览页面时，走「仅重新渲染 HTML」。
4. **默认流程（升级同步与完整复查）**：未触发以上三条，且满足以下任一条件时，一律完整走完「默认流程：升级同步与完整复查」：
   - `$OMP_SRC/../package.json` 的版本高于 `$S/cache/settings.json`（或 `$S/cache/settings.json` 缺失）；
   - 用户询问升级变化、版本差异，或要求同步配置清单；
   - `report-gaps.mjs` 报告存在缺失/过期翻译或分组缺译。
5. **单点查询（同版本）**：已安装版本与 `$S/cache/settings.json` 一致且无翻译缺口、用户仅查询具体设置或交互面时，走「单点查询」的普通路径。

## 默认流程：升级同步与完整复查

1. 核对 `$S/cache/settings.json`、`$S/cache/settings-prev.json` 与 `$OMP_SRC/../package.json` 的版本。若 `$S/cache/settings.json` 仍为升级前版本，先执行 `cp $S/cache/settings.json $S/cache/settings-prev.json` 将其保留为旧基线；仅当 `$S/cache/settings.json` 已是新版本且 `$S/cache/settings-prev.json` 为待比较的旧版本时，保留并复用旧基线。若既无旧快照也无旧基线，先生成当前快照，明确报告「缺少旧基线，无法生成跨版本增删差量」，并继续完成当前版本的翻译缺口补齐、渲染与测试。
2. 运行 `bun $S/scripts/dump-settings.mjs`，再运行 `bun $S/scripts/report-gaps.mjs --old $S/cache/settings-prev.json $S/cache/settings.json`（无旧基线时省略 `--old`）。
3. 根据各类对象的新增、删除和指纹变化，补齐与更新 `$S/translations.json` 并删除过期译文；对本次新增、指纹变化或用户关注的设置项，核查 `$OMP_SRC` 源码消费方并写入或刷新 `$S/behavior-evidence.json` 的 `settings["<id>"]`（格式：`{"version": "<快照版本>", "paths": ["<源码相对路径>:<行号>"]}`）。
4. 重跑 `bun $S/scripts/report-gaps.mjs --old $S/cache/settings-prev.json $S/cache/settings.json`（无旧基线时省略 `--old`）确认零翻译缺口，再运行 `bun $S/scripts/render-html.mjs` 重新生成 `$S/cache/settings.html`，并运行 `(cd $S/tests && bun test ./omp-configs.test.ts)`。
5. 若用户同时提出了具体问题，按下方「单点查询」的回答口径一并作答。

**完成判据**：差异报告中设置及 Tier-1 对象均无缺失或过期翻译，分组无缺译；本次变动与核对项的源码证据已写入；HTML 渲染与单测全部通过（退出码为 0）；若缺少旧基线已明确说明。

## 单点查询（只读 / 仅更新 cache / 同版本）

1. **获取数据（严格按写入权限分流）**：
   - **只读（零写入）**：直接读取现有快照、翻译、配置文件（含目标项目配置）与 `$OMP_SRC` 源码，不执行 `cp`、`dump-settings.mjs` 或任何写盘命令；若快照过期或查特定项目未刷新快照，写明核对来源，无法确认的项标 `unknown`。
   - **仅不改仓库跟踪文件**：若 `$S/cache/settings.json` 仍为升级前版本，先 `cp $S/cache/settings.json $S/cache/settings-prev.json` 保留基线（若当前快照已是新版本则复用已有 `$S/cache/settings-prev.json`）；再运行 `bun $S/scripts/dump-settings.mjs`（查特定项目时设 `OMP_PROBE_CWD`）与 `bun $S/scripts/report-gaps.mjs --old $S/cache/settings-prev.json $S/cache/settings.json`（无旧基线时省略 `--old`），不修改 `translations.json` / `behavior-evidence.json`，不渲染 HTML、不跑单测，在回复中报告版本变化与翻译缺口。
   - **普通同版本单点查询**：读取 `$S/cache/settings.json` 与 `$S/translations.json`；仅当本地配置有变动需刷新或需查特定项目覆盖时，设置 `OMP_PROBE_CWD` 后运行 `bun $S/scripts/dump-settings.mjs`。
2. **核查源码**：按问题核查 `$OMP_SRC` 源码。设置项先查 `behavior-evidence.json` 的版本和路径，仅补查缺口或过期证据；指纹不变也不代表消费方未变。其他对象按需核查源码。
3. **写回证据（仅普通模式）**：仅在未限定「只读」且未限定「不改仓库跟踪文件」时，将新核对的设置消费方写入 `behavior-evidence.json` 的 `settings["<id>"]`：`{"version": "<快照版本>", "paths": ["<源码相对路径>:<行号>"]}`。

**完成判据**：每个问题均有来源和核对版本；设置项按问题给出默认值、可选值、配置文件值、三态、TUI 可编辑性及运行时覆盖，探测时注明探测目录（只读未探测时注明所读快照的探测目录或核对来源）；未核实内容标 `unknown`。

## 仅重新渲染 HTML

1. 运行 `bun $S/scripts/dump-settings.mjs`，再运行 `bun $S/scripts/render-html.mjs`。
2. 若翻译缺失阻止渲染，按报告补齐后重跑。

**完成判据**：快照和 HTML 均已生成，两条命令退出码为 0。

## 操作边界

- 显式调用 `omp-configs` 即授权更新未跟踪的 `$S/cache/` 文件（`settings.json`、`settings-prev.json`、`settings.html`），并在默认流程中同步跟踪文件（`translations.json`、`behavior-evidence.json`）与重渲染 HTML、跑通单测，以及在普通同版本单点查询中写回新核对的 `behavior-evidence.json` 证据；用户要求「只读 / read-only」时严格零写入（连 `cache/` 也不写），用户仅要求「不改仓库跟踪文件」时止步于 `cache/`。任何流程均不执行 `git commit` 或 `git push`。
- `Settings.loadReadOnly` 不包含环境变量和命令行覆盖；涉及运行时行为须查消费方源码。
- 键位探测只读 `keybindings.json`，不要通过 OMP 键位管理器写回用户配置。
- 脱敏依赖凭据标记与字符串形态，可能漏掉自定义凭据或拼接地址；检查产物，发现遗漏时在非只读、允许改跟踪文件的流程中修复脱敏并补行为测试后重生成（只读或仅不改跟踪文件模式下立即报告遗漏，不修改源码与测试）。
