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

## 分支 A：回答查询

1. 读取快照和翻译；缺失、过期或需查指定项目时，设置探测目录。若已安装 OMP 版本高于 `$S/cache/settings.json`，不要直接覆盖：先执行 `cp $S/cache/settings.json $S/cache/settings-prev.json` 保留升级前基线，再运行 `bun $S/scripts/dump-settings.mjs`；其他情况直接运行该命令。若用户仅查询变化或设置、未要求修改仓库跟踪文件，更新未跟踪的 `cache/` 快照后停止，并报告版本和翻译缺口；若要求升级复查或完整同步，则继续执行分支 C。
2. 按问题核查 `$OMP_SRC` 源码。设置项先查 `behavior-evidence.json` 的版本和路径，仅补查缺口或过期证据；指纹不变也不代表消费方未变。其他对象按需核查源码。
3. 新核对的设置消费方写入 `behavior-evidence.json` 的 `settings["<id>"]`：`{"version": "<快照版本>", "paths": ["<源码相对路径>:<行号>"]}`。

**完成判据**：每个问题均有来源和核对版本；设置项按问题给出默认值、可选值、配置文件值、三态、TUI 可编辑性及运行时覆盖，并注明探测目录；未核实内容标 `unknown`。新核对的设置证据已写入。

## 分支 B：生成 HTML

1. 运行 `bun $S/scripts/dump-settings.mjs`，再运行 `bun $S/scripts/render-html.mjs`。
2. 若翻译缺失阻止渲染，按报告补齐后重跑。

**完成判据**：快照和 HTML 均已生成，两条命令退出码为 0。

## 分支 C：升级复查

1. 核对当前快照、旧基线和 `$OMP_SRC/../package.json` 的版本。若当前快照仍为升级前版本，执行 `cp $S/cache/settings.json $S/cache/settings-prev.json`；若旧基线已是待比较版本，保留并复用。没有旧基线则报告无法比较并停止此分支。
2. 运行 `bun $S/scripts/dump-settings.mjs`，再运行 `bun $S/scripts/report-gaps.mjs --old $S/cache/settings-prev.json $S/cache/settings.json`。
3. 根据各类对象的新增、删除和指纹变化更新翻译，删除过期译文；对用户关注或需要复核的过期设置证据，核查源码并更新版本和路径。
4. 重跑步骤 2 的差异报告，运行 `bun $S/scripts/render-html.mjs` 和 `(cd $S/tests && bun test ./omp-configs.test.ts)`。

**完成判据**：差异报告中设置及 Tier-1 对象均无缺失或过期翻译，分组无缺译；渲染和测试通过。不能比较时明确报告基线缺失。

## 操作边界

- 显式调用 `omp-configs` 即授权更新未跟踪的 `$S/cache/` 文件（`settings.json`、`settings-prev.json`、`settings.html`）；跟踪文件（`translations.json`、`behavior-evidence.json`）在分支 C 或记录新核对的消费方证据时更新。
- `Settings.loadReadOnly` 不包含环境变量和命令行覆盖；涉及运行时行为须查消费方源码。
- 键位探测只读 `keybindings.json`，不要通过 OMP 键位管理器写回用户配置。
- 脱敏依赖凭据标记与字符串形态，可能漏掉自定义凭据或拼接地址；检查产物，发现遗漏时修复脱敏并补行为测试后重生成。
