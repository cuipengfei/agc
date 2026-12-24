# 配置清单类 skill 的证据复用与确定性检查

> Sources: 本仓库 `.agents/skills/{omp-configs,opencode-configs,herdr-configs,omo-configs,info-tracker}` 正文、脚本与测试运行，2026-11-16; `.github/workflows/{skills.yml,tern-maintain.yml}`，2026-11-16; 本仓库 info-tracker 采集器修复与测试运行，2026-12-07; OMP 19.4.8 配置证据补齐与测试运行，2026-12-08; OMP 19.4.11 配置证据补齐、翻译层更新与 `pull.sh` 范围核对，2026-12-10; OMP 19.5.1 配置快照与 TUI 标记、info-tracker 采集器性能修复与测试运行, 2026-12-12; OMP 19.6.0 七面交互清单改造与 23 项测试运行, 2026-12-13; omo-configs 与 opencode-configs 的静态来源抽取改造, 2026-12-13; GitHub Actions runs `49304760487`、`49313833270`、`49313833426`、`49318845174` 与提交 `94f2359`、`ad08161`、`aaf3cf7`, 2026-12-14; OMP 19.7.1 `omp-configs` 分支 C 升级验收、`info-tracker` `--source`/`--repo` 过滤参数改造与测试运行、提交 `cebe3b7`/`67aab22`, 2026-12-17; omo-configs 适配 oh-my-opencode 5.1.184 懒加载打包修复、5.1.108→5.1.164/5.1.184 盘点与提交 82f7c08 验收, 2026-12-24
> Raw: [配置清单类 skill 的证据复用与确定性检查取证](../../raw/agent-tooling/2026-11-16-config-inventory-skill-evidence-and-checks.md); [GitHub Blog 迁移与 changelog 采集器修复取证](../../raw/agent-tooling/2026-12-07-github-copilot-changelog-collector-repair.md); [OMP v19.4.8 配置增量与新增键消费方源码核查摘录](../../raw/omp-config/2026-12-08-omp-19-4-8-config-delta-and-consumers.md); [OMP 19.4.9→19.4.11 配置增量、本机应用与基线丢失](../../raw/omp-config/2026-12-10-omp-19-4-9-to-19-4-11-config-delta-and-local-apply.md); [OMP 19.5.1 配置增量、TUI 可见性与 Mnemopi 阈值核查摘录](../../raw/omp-config/2026-12-12-omp-19-5-1-config-delta-and-tui-editability.md); [info-tracker 采集器性能修复：基线、根因、前后对比与端到端摘录](../../raw/agent-tooling/2026-12-12-info-tracker-collector-performance.md); [OMP 19.6.0 七面交互清单实际抽取](../../raw/omp-config/2026-12-13-omp-interaction-surfaces-inventory.md); [OMP `omp-configs` 七面交互清单改造取证](../../raw/omp-config/2026-12-13-omp-configs-seven-surfaces-upgrade.md); [omo-configs 与 opencode-configs 的静态来源抽取改造](../../raw/agent-tooling/2026-12-13-omo-opencode-config-skill-upgrade.md); [info-tracker 与 Tern CI 回归排查、修复与验证记录](../../raw/agent-tooling/2026-12-14-info-tracker-and-tern-ci-regressions.md); [OMP 19.6.1 → 19.7.1 配置增量与本机应用取证](../../raw/omp-config/2026-12-17-omp-19-7-1-config-delta-and-local-apply.md); [info-tracker 过滤参数改造与配置清单类 Skill 调用边界复盘](../../raw/agent-tooling/2026-12-17-info-tracker-filters-and-skill-boundaries.md); [oh-my-openagent 5.1.184 与 omo-ai 5.1.164 分发分叉及 omo-configs 升级盘点取证](../../raw/agent-tooling/2026-12-24-omo-configs-5-1-184-upgrade-and-parser-fix.md)
> Updated: 2026-12-24

## Overview

仓库里的一组 skill 回答同一类问题：某个工具存在哪些配置键、默认值是什么、本机改过哪些。这类 skill 的价值取决于两件事：证据能否复用，检查是否确定性。前者决定解释一个键要花多少检索，后者决定产物是否可信。

## 三层证据

| 层 | 位置 | 内容 | 是否入库 |
|---|---|---|---|
| 运行时快照 | `cache/settings.json`、`cache/settings.html` | 键集合、默认值、合并后的配置值、三态、指纹 | 否 |
| 消费方证据 | `behavior-evidence.json`、`evidence.json`、`omo-evidence.mjs` | 已核对的源码位置与版本 | 是 |
| 翻译层 | `translations.json` | 中文 label 与 desc | 是 |

消费方证据与翻译层分开存放，原因是生命周期不同：翻译文本面向读者，按描述符变化更新；证据指向源码位置，按上游版本过期。两类内容混在一处时，版本变化会牵动无关文本。

`omp-configs` 的证据文件已迁至按单键记录核对版本的 v2 schema，2026-12-08 补齐 `19.4.8` 新增键后共收录 40 条键证据（`18.20.3` 期初基线为 22 项）；`herdr-configs` 记录 3 个键与 Herdr `0.9.5`；OpenCode 复用已有 `evidence.json`，输出逐键的 `changed`/`missing`/`unchanged` 映射；OMO 把版本常量与已复核键集合写成模块。

## OMO 与 OpenCode 两份 skill 的静态化（2026-12-13）

两份 skill 从少量手写证据改成「从已安装发行物静态抽取、按版本记录证据」。`omo-configs` 新增 `defaults.json`、`evidence.json`、`translations.json`，把抽取拆到 `scripts/sources/{omo,senpi,opencode-plugin}.mjs` 与 `source-parser.mjs`，删除旧的硬编码证据脚本 `omo-evidence.mjs`；`opencode-configs` `evidence.json` 单文件改动五万余行，新增 `sources/{main,plugins,tui}.mjs` 与 `surfaces.mjs`、`surfaces.test.mjs`。两边的共同点：证据、默认值、翻译分三层存放，格式按来源版本演进；采集只跑只读脚本，不启动完整 agent 或服务。

配套踩到的一个坑在 gitleaks：为合成 fixture 在扩展配置里重声明 `[[rules]]` 的 `id`，会替换内置规则本体而不是只加允许项，导致 `generic-api-key` 漏报。修法是顶层 `[allowlist]` 或规则内允许项，不重建规则。详见 [Agent 配置的脱敏与扫描边界](../agent-auth-boundary/redaction-and-scan-boundaries.md)。

## 七面交互清单

`omp-configs` 在 2026-12-13 从单配置键扩展到 7 个交互面。第一档 4 个面纳入翻译门禁，第二档 2 个面只做差异追踪：

| 面 | 档位 | 19.6.0 条目数 | 来源 |
|---|---|---:|---|
| 配置项 | 基础 | 698 | `config/all-settings.ts` |
| `slashCommands` | 第一档 | 95 | `slash-commands/builtin-registry.ts` |
| `keybindings` | 第一档 | 102 | `config/keybindings/*` + 只读 `keybindings.json` |
| `mentions` | 第一档 | 9 | `autocomplete/mentions/index.ts` + `eval/mentionable-preludes.ts` |
| `magicKeywords` | 第一档 | 5 | `modes/magic-keywords.ts` |
| `internalUrls` | 第二档 | 20 | `internal-urls/index.ts` |
| `cliCommands` | 第二档 | 58 | `cli/command-help.ts` |

第一档缺译时 `report-gaps.mjs` 报缺项、`render-html.mjs` 直接非零退出；第二档只报新增、移除与指纹变化。`translations.json` 的 `_surfaces` 是保留键，不参与顶层设置键的过期判定。KEYBINDINGS 取用户覆盖时只读 `keybindings.json`，不写回 `~/.omp/agent`。

## 只查缺项

配置解释类问题的耗时主要花在重复检索上：同一个键的默认值、枚举、消费方在相邻的几轮里被重新查证。可复用的流程是：

1. 读现有快照，取得版本、目标键描述符与脱敏后的配置值。
2. 查消费方证据，取得已核对的版本与源码位置。
3. 把问题与已有字段、说明、证据逐项比较，只查询缺失或版本过期的部分。
4. 委派时附上已知版本、键名、当前结论、已有来源与具体缺口。
5. 报告默认值、可选值、配置文件值与运行时覆盖的区别；未取得的信息明确标注。

指纹覆盖的是描述符字段；消费方代码变化不改变指纹。版本不同时，按用户实际询问或新增的键核查消费方，未询问且指纹未变的旧键（例如 `19.4.8` 下 `report-gaps.mjs` 标出的 34 条历史 `staleEvidence`）保持原证据版本标记。

## 确定性检查

每个配置 skill 配一套隔离测试，通过真实 CLI 断言用户可见行为：

| skill | 规模 |
|---|---:|
| `omp-configs` | 23 项（2026-12-17 运行 23 项通过；2026-12-13 运行 23 pass、427 expect() calls；2026-12-12 为 16 项，2026-12-08 为 14 项，初版为 10 项） |
| `opencode-configs` | 72 项 |
| `herdr-configs` | 3 项 |
| `omo-configs` | 22 项（2026-12-24 增补懒加载 `__esm` 赋值回归测试） |
| `info-tracker` | 两套并存（2026-12-14 核实）：根目录 `tests/test_info_tracker*.py` 共 30 项（由 `skills.yml` 运行，原 29 项）；技能目录 `.agents/skills/info-tracker/tests/` 5 项（3 条 release + 2 条 changelog，未接入 CI） |

19.5.1 的 omp-configs 快照把 TUI 可见性编码成逐键字段 tuiEditable 与 counts.configOnly，判定直接调用 OMP 的 getAllSettingDefs；本机 698 键中 210 项不可在 /settings 面板编辑，HTML 给出「仅配置」标签和筛选。info-tracker 的两个采集器把「少做」与「并发」编码进可配置参数 recheck_days（默认 14）与 max_workers（默认 8），release.py 的 max_workers 默认 8，run.py 并发执行四个来源并保留 sources 顺序。

隔离方式按数据来源分级：`omp-configs` 用假的 OMP 源码树（7 个假设置，覆盖 enum、items、credential、normalize、validate）；2026-12-13 起另有全表面 fixture，覆盖六个交互面的抽取、只读 keybindings.json 与第一/二档门禁；`herdr-configs` 在 `PATH` 注入 stub 二进制；`omo-configs` 提供假的 `SettingsManager` 与 `.d.ts`；`opencode-configs` 用临时目录与本地 fixture。

断言选择集中在这几类：

- 只改 `validate` 时描述符指纹翻转；
- 指定的旧快照不存在时报错；
- 未给旧快照时版本结论为 `unknown`；
- 翻译缺项时非零退出且不写产物；
- HTML 内嵌 JSON 与输入快照一致；
- `</script>` 注入按文本显示；
- schema 不完整时缺项计数非零。
- tuiEditable 的判定覆盖无 ui、无 options 的 number 与无 editor: "json" 的 array；changelog 与 release 的行为测试用本地 HTTP server 与 mock subprocess 驱动公开 collect()，断言请求集合、翻页早停、单仓错误隔离与状态持久化。

这些断言共同点：都能在无本机安装、无网络的环境下运行。CI 因此可以只装 Bun、uv 与 Python。

## 快照基线与同步范围

两个在 2026-12-10 实际踩到的边界。

**基线可能在你采集前就被覆写。** `cache/` 被 gitignore，`settings.json` 与 `settings-prev.json` 都只活在本地。若同目录有另一个 OMP 会话先跑了 `dump-settings.mjs`，`settings.json` 会在你检查版本之前变成新版本；此时再执行「检查版本 → 备份 → 采集」，检查失败也不会阻止覆盖式 `cp`，结果是两份同版快照，`report-gaps` 报 `added 0`、`removed 0`、`fingerprintChanged 0`。同版自比不等于版本对比：新增与移除键还能从 `translations.json` 的缺项/冗余项和源码核出，既有键的指纹变化则无法回溯。

可复用做法：先 `dump` 到临时文件，确认版本后再 `mv`；备份与采集放在同一条命令里，不要让前置检查失败后继续执行覆盖式复制。

**`pull.sh` 按 manifest 全量更新，不认单文件。** 2026-12-10 升级后 dry-run 显示三项 `would-update`：`omp-config`、`agents-skill-lock`、`bun-global-packages`。执行后两个与任务无关的文件被一并同步（3 个 skill 的 commit/hash/updatedAt、8 个全局包版本）。这两份文件运行前与 `HEAD` 一致，事后用文件编辑工具逐项还原，`git status --short` 才只剩预期改动。

可复用做法：同步前用 `sync.py status` / `diff` 看范围；只想要单文件时不要跑全量 `pull`；跑完后核对 `git status` 并还原无关项。

## CI 触发路径

新增的 `skills.yml` 在 `.agents/skills/**`、`tests/test_info_tracker*.py` 与该 workflow 自身变化时运行，一个 job 六个步骤。`skills.yml` 的 Release tracker 步骤与本地测试使用同一条 `uv run --with-requirements` 命令；Python 依赖由技能目录的 `requirements.txt` 声明。

既有 `tern-maintain.yml` 的执行脚本 `tools/tern-maintain/ci/check.sh` 末尾会运行根目录全量 `unittest`（59 项，含 `tests/test_vsc.py`），但 2026-12-14 之前其 `paths` 仅含 `tools/tern-maintain/**`、`tools/wiki-check/**`、`wiki/**`、`raw/**`、`.agents/skills/tern-font-only-deploy/**`、`.github/workflows/tern-maintain.yml` 与 `.pre-commit-config.yaml`，漏列了 `tests/**` 与 `agents/vsc.py`。这导致两个真实教训：

- **测试套分置掩盖回归**：提交 `5831726`（2026-12-12）只在技能目录 `.agents/skills/info-tracker/tests/` 新增 5 条测试而未跑根目录 `tests/test_info_tracker*.py`，CI 随后在 `61ae945`、`b93eb09`、`9ff1981`、`b957b43` 连续 4 次失败（run `49304760487` 报 29 测 7 FAIL 1 ERROR），直到 `94f2359` 与 `ad08161` 修复后 run `49313833270` 才转绿。
- **触发路径漏项导致延迟红灯**：提交 `fd09835`（2026-11-29）为 `agents/vsc.py` 补 `stdin=subprocess.DEVNULL` 但未同步更新 `tests/test_vsc.py`，当日未触发 `tern-maintain.yml`，直到后续改动 `wiki/` 或 `raw/` 才持续报错（2026-12-10 至 14 日连续 12 次失败，run `49313833426` 仅 `test_vsc.py` 2 项失败）。提交 `aaf3cf7`（2026-12-14）同步更新 `tests/test_vsc.py` 并在 `tern-maintain.yml` 的 `paths` 补入 `tests/**` 与 `agents/vsc.py`，推送 `cb017f8` 后 run `49318845174` 转绿。

此外，`.pre-commit-config.yaml` 中的 `tern-ci-checks`（`--staged` 模式）在改动 workflow 等文件时会导出临时树重跑 `bun install`（2026-12-14 实测耗时 `205.25s`）。执行期间若有并行会话修改工作树中的 `wiki/` 或 `raw/`，即使全部检查通过，`pre-commit` 仍会报 `files were modified by this hook` 并中断提交，需重跑。

## 两个容易踩的规则

**Bun 跳过点开头目录。** 在仓库根目录执行 `bun test .agents/skills/<skill>/tests/` 会搜索 2571 个文件、收集 0 个测试文件并返回 1。进入测试目录再执行，或用 workflow 的 `working-directory`。

**版本证据要带标记。** OMO 的 73 个 native 默认值中，2 项已对照安装版 5.1.72 核对，其余标 5.0.1 证据；导出时检测安装版本，不匹配的键在 HTML 里标「未核实」，默认值、生效值与状态分类一并提示可能不准确。当前安装 5.1.72 下导出 158 行，`schemaMissing=16`，71 行未核实、2 行已核对。

未核实标记的作用是让读者知道哪部分可以引用。把所有键都当作同一版本已验证，会让旧证据在升级后继续冒充当前默认值。

## 局部刷新与显式调用授权（2026-12-17）

2026-12-17 同时调用 `/skill:info-tracker` 与 `omp-configs` 查询 OMP 更新时，暴露出两处边界冲突，已在脚本与文档层收口：

1. **显式调用状态刷新型 skill 即授权维护本地未跟踪缓存**：`info-tracker/SKILL.md` 与 `omp-configs/SKILL.md` 均补入显式规则——用户调用该 skill 提问即授权更新其未跟踪的 `state/` 或 `cache/`，避免将问句误套只读红线而跳过采集。
2. **跨版本查询时不得直接按分支 A 覆盖基线**：`omp-configs/SKILL.md` 分支 A 第 1 步改为当已安装 OMP 版本高于 `cache/settings.json` 时，必须先 `cp $S/cache/settings.json $S/cache/settings-prev.json` 再执行 `dump-settings.mjs`；仅询问变化时停在刷新 `cache/` 并报告版本/译文缺口，走完整升级复查才更新受 Git 跟踪的 `translations.json` 与 `behavior-evidence.json`。本次随 OMP `19.7.1` 完成分支 C（708 键、6 个交互面 96/102/9/5/19/59 项），`report-gaps.mjs` 缺失/过期计数全 0，`bun test ./omp-configs.test.ts` 23 项通过（提交 `67aab22`）。
3. **`info-tracker` 支持 `--source` 与 `--repo` 局部刷新**：原 `scripts/run.py` 无过滤参数，只查单个仓库时全量运行会推进其余 13 个仓库与定价基线。`cebe3b7` 在 `run.py` 中加入可重复参数 `--source <key>` 与 `--repo <repo|owner/repo>`（仅传 `--repo` 时默认只跑 `releases`；`release.py` 按仓库键合并写回 `state.json`；未知参数或互斥组合以退出码 `2` 快速失败），并在 `.agents/skills/info-tracker/tests/test_run.py` 新增 4 项单测，技能目录测试 9/9 通过（1.127s）。当天全量采集时 `github_copilot_changelog` 遇到偶发 TLS EOF 失败，随后用 `--source github_copilot_changelog` 单独重试一次即成功补齐 12 篇更新而未重跑其余三个来源。

## `omo-configs` 适配懒加载 `__esm` 打包与快照字段核验教训（2026-12-24）

2026-12-24 将 `omo-configs` 从 `5.1.108` 基线刷新至 `omo-ai@5.1.164` / `senpi@2026.12.19-12` / `oh-my-openagent@5.1.184`（提交 `82f7c08`）时，暴露出三处可复用的维护边界：

1. **懒加载打包打断静态声明正则**：`oh-my-openagent` 在 `v5.1.174`（`#17565`）将 Zod schema 改为懒加载后，打包产物 `oh-my-opencode/dist/index.js` 从 `var X = ...` 变为先声明 `var X;` 再在 `__esm(() => { X = z25.object(...); })` 块内执行语句级赋值，导致 `scripts/source-parser.mjs` 的 `declaration()` 匹配不到 `OmoTypedHarnessConfigSchema` 而中断采集。在 `declaration()` 补上 `(?:^|[\n;{])\s*Name\s*=(?!=)\s*` 回退分支（避开 `===`）并在 `scripts/tests/run-tests.mjs` 增补回归用例后恢复正常，离线测试达 `22 passed / 0 failed`。
2. **`staleTranslations` 仅查孤儿键的共性**：核对 `.agents/skills/omo-configs/scripts/lib.mjs:62-75` 的 `translationGaps()` 与 `omp-configs` 一致——只把已从快照消失的键报入 `staleTranslations`，不会因描述符或英文文案变化自动标红（本次 41 条 `staleTranslations` 均对应被移除的 `omo.opencode:agents/librarian*` 真实删除项）；升级复查仍需按 `fingerprintChanged` 逐条人工核对旧译文是否过时。
3. **脱敏复核切忌写错快照字段名**：`lib.mjs:56` 写入 `cache/settings.json` 的配置值键名为 `configuredValue` 而非 `value`。手工 `jq` 抽查时若误写 `.value`，所有项都会稳定打印 `null` 从而造成「已脱敏」假象；修正为按 `configuredValue` 复扫全部 `188` 条本机已配置项，并配合 `gitleaks` 对 5 份跟踪文件与 2 份缓存文件模式扫描均通过后才算闭环。

## See Also

- [skills CLI 性能模型](skills-cli-performance-model.md) — 目录发现与安装数量的性能差异
- [OMP 配置键全量清单、指纹与凭据遮蔽边界](../omp-config/config-key-census.md) — 键集合、指纹与凭据处理
- [OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训](../omp-config/release-config-changes-19-4-9-to-19-4-11.md)
- [OMP 19.5.1 配置增量、TUI 可见性与 Mnemopi 向量阈值](../omp-config/release-config-changes-19-5-1.md) — tuiEditable 的判定依据与本机数值
- [OMP 快捷键与 `@` 引用面](../omp-config/keybindings-and-mentions.md) — 第一档两个输入面的结构与三态
- [OMP 命令的等价与不等价](../omp-slash-commands/command-equivalents-and-semantics.md) — 命令语义与等价边界
