# omo-configs 与 opencode-configs 的静态来源抽取改造（2026-12-13）

> Source: 本仓库提交 `07eac97`、`2bb438d`、`bc80319`、`771cd30` 的 diff 与文件清单，2026-12-13；`.agents/skills/omo-configs`、`.agents/skills/opencode-configs` 工作树
> Collected: 2026-12-13
> Published: Unknown

## 改造目标

把两份配置清单 skill 从「少量手写证据 + 运行时探测」推进到「从已安装发行物静态抽取、按版本记录证据、产物可复核」的形态，参照 `omp-configs` 的七面交互清单。

## omo-configs（提交 07eac97）

15 个文件，`+29072 -1288`。

- 新增 `defaults.json`（12021 行）与 `evidence.json`（10660 行），把默认值与逐键来源分开存放。
- 新增 `translations.json`（5445 行），Tier-1 交互面的中文标签与描述独立成层。
- 新增按来源拆分的抽取模块：`scripts/source-parser.mjs`、`scripts/sources/omo.mjs`、`scripts/sources/senpi.mjs`、`scripts/sources/opencode-plugin.mjs`。
- 删除旧的 `scripts/omo-evidence.mjs`，不再把证据写死在脚本里。
- 重写 `dump-settings.mjs`、`render-html.mjs`、`report-gaps.mjs`、`review-evidence.mjs`；测试文件改动 545 行。
- 数据合同按 `senpi:*`、`omo.native:*`、`omo.opencode:*` 命名，嵌套属性用 `/` 分段；默认值只写 `exact`、`behavioral` 或 `unavailable`。
- 只读边界：不调用 `SettingsManager.create()`，不导入执行完整 agent/plugin，不加锁、不迁移、不写回 keybindings。

## opencode-configs（提交 2bb438d）

18 个文件，`+58280 -535`。

- `evidence.json` 的单文件改动为 52680 行，`defaults.json` 与 `translations.json` 同步扩充。
- 新增 `scripts/sources/main.mjs`、`plugins.mjs`、`tui.mjs`，以及 `scripts/surfaces.mjs` 与 `surfaces.test.mjs`（204 行）、`upgrade.test.mjs` 扩展。
- `lib.test.mjs`、`review-evidence.test.mjs`、`report-gaps.mjs`、`render-html.mjs` 同步调整。
- `.github/workflows/skills.yml` 改一行，测试命令跟随脚本布局。

## gitleaks 允许清单的两次调整

- `771cd30`：为合成 fixture 新增 `[[rules]] id = "curl-auth-header"` 与 `[[rules]] id = "generic-api-key"`，每段只带 `[[rules.allowlists]]`，`+20`。
- `bc80319`：删除上述两段，改回顶层 `[allowlist]`，`+5 -23`。原因是重声明同名规则会替换内置规则本体，削弱检测（详见 `raw/agent-auth-boundary/2026-12-13-env-placeholder-whole-value-redaction-and-gitleaks-allowlist.md`）。

## 验证形态

- 两份 skill 各有隔离 fixture 测试，不依赖本机安装、网络或账号。
- `omo-configs` 用假的 `SettingsManager` 与 `.d.ts`；`opencode-configs` 用临时目录与本地 fixture。
- 真实采集只运行 `dump-settings.mjs` 一类只读脚本，不启动完整 agent 或服务。
