# uv-bun 扩展（OpenCode/OMO）、全量隐患审计、Skill 治理与过程纪律（2026-12-29）

> Source: 2026-12-28 至 2026-12-29 本机会话（`uv-bun` 源码与测试、`agc` 仓库 `manifest.json`/`README.md`/`tests/test_sync.py`、Plannotator `pn-92040a`/`pn-1b3b6f`/`pn-8ad759`/`pn-c3fd64`/`pn-201376`、`graphifyy 0.9.137`、`~/.agents/.skill-lock.json`、Git 提交 `1ff0d8d94b`/`1f33640952`/`3bbb7ccc9d`）
> Collected: 2026-12-29
> Published: Unknown

## 1. `uv-bun` 第 12/13 节设计与安全边界修正

- 2026-12-29 将 `runtime.js` `totalSections` 由 `11` 扩展为 `13`，在入口 `/home/cpf/.local/bin/uv-bun` 新增：
  - **第 12 节 `opencode.js`（`opencodePlugins`）**：`--check` 仅调用只读 `opencode plugin check`（60 秒超时），`--up` 仅在存在 `update available` 项时调用 `opencode plugin update`（300 秒超时）并复查结果。`parseCheckList` 严格区分「无插件（`No package plugins found`）」「出现无法识别输出或空行错归」「非零退出码/超时」三种状态；批量更新出现非候选项失败或非零退出时保留失败记录并置 `process.exitCode = 1`。
  - **第 13 节 `omo.js`（`omoPackages`）**：覆盖扩展与模型目录两个互不阻塞的独立面。初版 `--check` 调用 `omo list --no-approve` 触发了 `omo-ai` 启动入口的旧凭据清理与旧目录迁移副作用，已修正为**直接只读解析 `<agentDir>/settings.json`**，使 `--check` 对 `omo` 可执行文件零调用。状态目录按 `OMO_CODING_AGENT_DIR` > `SENPI_CODING_AGENT_DIR` > `PI_CODING_AGENT_DIR` > `OMO_HOME/agent` > `$HOME/.omo/agent` 顺序解析。
  - **OMO npm vs Git 语义对齐**：npm 扩展使用 `npm outdated --json`（60 秒超时，不调用 `bun` 以免生成 `bun.lock`），固定 npm 与本地扩展始终 `skipped`（有新版时在 detail 附注 `pinned; latest X.Y.Z`）；固定 Git 扩展提示可能重置/清理工作目录的风险，在 `--up` 时交由 `omo update --extensions --no-approve`（300 秒超时）对齐，并在更新后用 `git -C <dir> rev-parse --short=7 --verify --end-of-options '<ref>^{commit}'` 核对实际 `HEAD` 与目标 ref 一致；`omo update --models`（300 秒超时）独立执行刷新。
- **共享目标版本验收（`summary.js`）**：修正先前只比较 `before === after` 导致「已知存在目标新版 `2.0.0`，但升级后仍为 `1.0.0` 或仅到 `1.9.0` 却误报 `up-to-date`/`upgraded`」的缺陷。`meetsTarget(actual, target)` 联合严格 `semverPattern` 正则与 `Bun.semver.order(installed, expected) >= 0`：先实测 `Bun 1.5.0` 的 `Bun.semver.order` 把 `2.0.0-rc.01` 当作合法（返回 `0`），因此保留 `semverPattern` 校验拒绝前导零及稳定目标下的预发布版本；由 `recordVersionChange` 与 `recordPackageUpgrade` 统一供 Bun 全局包、OpenCode 配置依赖与 OMO npm 扩展复用。
- **退役旧缓存步骤**：从 `projects.js` 删除 `~/.cache/opencode/packages/` 检查与 `check-updates.sh` 升级分支。

## 2. 质量门禁、AGC 备份恢复与验证结果

- **质量门禁实测（末次修改后）**：
  - 从 AGC 备份目录 `uv-bun/` 执行 7 个隔离测试文件（`summary.test.ts`、`omo.test.ts`、`opencode.test.ts`、`gemini.test.ts`、`tern.test.ts`、`windows.test.ts`、`bin/uv-bun-regression.test.js`）：`242 pass`、`0 fail`（`23.75s`）。此前在实机跑通真机只读 PTY `bin/uv-bun.test.js`（`1 pass`、`60` 断言、`28.23s`）。
  - `mutator` 变异测试：`omo.js` `94/94`、`opencode.js` `62/62`、`summary.js` 目标验收覆盖 `23/23`（共 `179/179`，清除了 `omo.js` 原有的 3 个等价变异）。
  - `crapper` 与 `dryer`：`summary.js` 新增/修改的 3 个目标函数均为 `100.0%` 覆盖且 CRAP < 10（`recordVersionChange` `9.0`、`meetsTarget` `5.0`、`recordPackageUpgrade` `2.0`）；`opencode.js` 与 `omo.js` 全部函数 CRAP < 10；`dryer --threshold 0.8` `0` 处重复。未在宿主机执行真实全机 `--up`。
- **AGC 仓库备份与清理**：
  - `manifest.json` 增补 29 份恢复文件：`uv-bun/` 19 份（1 入口 `uv-bun/bin/uv-bun`、10 模块 `uv-bun/lib/uv-bun/*.js`、8 测试含 `bin/*.test.js` 与 `lib/uv-bun-tests/*.test.ts`）+ OpenCode 10 份集成与依赖（`opencode/package.json`、`opencode/bun.lock`、`herdr-opencode/tui.js`、`herdr-tui-session.js`、`plugins/graphify.js`、`plugins/orca-opencode-status.js`、`plugins/orca-opencode-status-tui/tui.js`、`plugins/tuios-agent-state.js`、`plugins/tuios-agent-state/{index,tui}.js`）；`README.md` 补齐 OpenCode、共享技能与 `uv-bun` 恢复说明。
  - 验证 29 份备份与来源逐字节一致、0 软链、Gitleaks（`--config .gitleaks.toml`）全部 `rc=0`、AGC `test_sync.py` `28` 项通过、复跑 `pull`（`dry_run=True`）`unchanged=29` / `missing=0`。
  - 经逐字节比对确认与 `~/.config/opencode/plugins/deprecated/` 原件一致后，移除 `manifest.json` 中失效条目 `opencode-plugin-rtk`、`opencode-plugin-win-ntf-notify` 及仓库副本 `opencode/plugins/rtk.ts`、`opencode/plugins/win-ntf-notify.ts`。

## 3. 多宿主 Skill 目录清理与 Graphify 自动刷新实证

- **断链清理**：删除 `~/.omo/agent/skills/` 中 5 条指向已不存在共享目录的死链（`caveman`、`clean-ddd-hexagonal`、`council`、`systematic-debugging`、`test-driven-development`）。
- **版本分裂与模板差异核实**：
  - `~/.agents/.skill-lock.json` 记录 `hughyau/qiushi-skill` 11 项技能，而 OpenCode 与 OMO 各保留一份正文不同的旧独立副本；`graphify` 在 OMO 停在 `0.9.69`，在共享目录与 OpenCode 为 `0.9.137`。
  - 核查 `graphifyy 0.9.137` 源码（`__main__.py:266-329,833-858`、`install.py:334-402`）：`graphify` 在非纯信息/非静默 CLI 命令启动时自动执行 `_refresh_stale_skills()`，按 `.graphify_version` 将落后的平台副本刷新到包版本；同时 `skill-agents.md`（使用 `Task`）与 `skill-opencode.md`（使用 `@mention`）存在平台派发差异。
  - 按用户 `archive` 选择处理：两端 11 项求是技能旧副本移出并建立相对软链指向 `~/.agents/skills/<name>`；OMO `graphify`（`0.9.69`）归档并软链至 `~/.agents/skills/graphify`（`0.9.137`），OpenCode 保留官方自动刷新的 `graphify` 专用副本（`0.9.137`）；两端各 9 个无来源 Cloudflare 目录（`agents-sdk`、`cloudflare`、`cloudflare-email-service`、`durable-objects`、`sandbox-sdk`、`turnstile-spin`、`web-perf`、`workers-best-practices`、`wrangler`，其中 OpenCode 前两项缺失 `SKILL.md`）与 OMO 2 个已卸载 `gws` 残留目录（`gws-gmail`、`gws-gmail-send`，`0.22.5`）一并归档至 `/home/cpf/.local/share/uv-bun-archive/skill-migration.AAQwmQGi/`（`700` 权限）。外部 `~/.config/opencode` 自有 Git 仓库因原本跟踪了 63 个 Cloudflare 文件而显示预期删除记录。

## 4. 工程过程纪律与尾段核查事件

- **禁止本地猴补与按不完整切片下结论**：未经许可修改第三方插件会留下升级债务；仅看 `opencode.exe` `experimental` 后 700 字节片段导致误报 `ctx.generate.text` 缺失。
- **禁止切片压缩 bundle 偏移量**：在单行压缩 `package-manager-cli-HX3IJWKI.js` 切片字符偏移属于过度深挖，改为 `--help` 与临时隔离 `HOME` 测 CLI 行为。
- **配置审计防凭据进入工具输出**：子代理直接读取未脱敏宿主配置曾导致 API key 值进入工具输出，审计配置必须先脱敏或仅读键名/存在性。
- **多轮压缩上下文恢复与选择性提交**：遇到 `[shaken ...]` 或 compaction 边界时，先通过 `history://current/full` 与 `local://` 恢复完整历史再判断；共享工作树中排查 `/home/cpf/code-inside/agc/no`（36 字节 `systemd user includes local bin: 40`）证实为并行会话（`2026-12-28T18-09-08-024Z_01a2bdd7-85b8-7278-8dc1-6ae5648216fa.jsonl` 第 4544 行）在 `awk` `print` 中未给 `index(...)>0?"yes":"no"` 加括号导致的误重定向，未删并行会话产物；使用 `commit.draft()` 将本会话工作拆为 `1ff0d8d94b`（32 文件）、`1f33640952`（13 文件）、`3bbb7ccc9d`（4 文件）三笔提交，保留并行会话 7 个已暂存文件未动。
