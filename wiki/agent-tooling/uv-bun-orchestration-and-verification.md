# uv-bun：工具更新、旧会话兼容与实装验收

> Sources: 本机会话、Bun `bun-v1.5.0` 源码与隔离运行；Topgrade 源码、mise 官方文档、本机配置与迁移实测；uv-bun 源码、行为测试和宿主机检查，2026-12-27; uv-bun 第 12/13 节接入、目标版本验收、全量审计修复与 AGC 备份验收, 2026-12-29; 本机 mise 冷静期、OCR 修复与日历版本验收记录，2026-12-31
> Raw: [Bun GitHub 依赖重解析与 ACP 真机升级](../../raw/opencode/2026-12-27-bun-github-update-and-acp-dogfood.md); [mise 迁移与旧进程 PATH](../../raw/agent-tooling/2026-12-27-uv-bun-mise-migration-and-live-path.md); [汇总契约、职责拆分与实装版本验收](../../raw/agent-tooling/2026-12-27-uv-bun-summary-split-and-verification.md); [uv-bun 扩展、全量审计与 Skill 治理](../../raw/agent-tooling/2026-12-29-uv-bun-opencode-omo-audit-and-skill-cleanup.md); [mise 冷静期与 uv-bun 目标版本及日历版本验收](../../raw/agent-tooling/2026-12-31-mise-release-age-and-uv-bun-calver-verification.md)
> Updated: 2026-12-31

## 更新职责

`uv-bun --check` 查询版本并汇总状态；`uv-bun --up` 执行更新并汇报实装结果。`/home/cpf/.local/bin/uv-bun` 保留模式分派和 `flock`：升级时由入口用自己的脚本路径持锁重启，再调用 `/home/cpf/.local/lib/uv-bun/` 下的模块。通用子进程处理和结果汇总分别在 `runtime.js` 和 `summary.js`；包管理、工具自升级、Tern、网关服务、项目与插件各有独立模块。移动入口文件时需要一起带走模块目录。2026-12-29 更新流程从 11 节扩展到 13 节；`projects.js` 中已退役的 `~/.cache/opencode/packages/`（`check-updates.sh`）分支已移除。

| 谁负责 | 更新对象 |
|---|---|
| mise | Go 本体、`yazi/ya`、`rtk`、`sip`、`tuios/tuios-web` 的安装和版本选择 |
| `uv-bun` 调原生工具 | Bun 全局包、uv、mise、apt、项目依赖、skills 与宿主插件 |
| `uv-bun` 专用步骤 | GitHub 分支 SHA 核验、带额外安装步骤的 CLI、Tern 热切和网关服务更新 |
| `opencode.js` 第 12 节 | OpenCode V2 托管插件，使用 `opencode plugin check/update` |
| `omo.js` 第 13 节 | OMO 扩展与模型，使用 `settings.json`、`npm outdated --json`、`omo update --extensions --no-approve` 和 `omo update --models` |

Topgrade 是跨包管理器更新编排器。核对的源码支持 Bun、uv、skills 等步骤；Bun 全局包步骤执行 `bun -g update`，Yazi 步骤执行 `ya pkg upgrade`，只更新插件。Topgrade 的 dry-run 显示计划命令；本机选择保留能查询候选版本的 `uv-bun --check` 以及自己的服务步骤。此次未在宿主机运行 Topgrade。Plannotator 需要安装器参数，witr 同时装 manpage，px0 在服务活跃时重启，这些步骤不交给 mise。

## mise 本体、托管工具与旧进程

本机通过 `https://mise.run` 安装官方二进制。`uv-bun` 用 `mise self-update -y` 更新 mise 本体，再用 `mise upgrade --global` 更新托管工具。`/home/cpf/.config/mise/config.toml` 为 Yazi 选含 `yazi` 和 `ya` 的发布包，为 TUIOS 用 `additional_asset_patterns` 解出 Web 二进制，rtk 走 Aqua，sip 走 Go。`sip --version` 输出 `dev` 时用 `go version -m` 查已安装的模块版本。

mise 2026.12.23 对支持发布时间戳的后端（含 `go:`、`github:`）默认使用 `24h` 的 `minimum_release_age`。未显式赋值时，该项不出现在 `mise settings` 的非默认输出中；不能据此判定冷静期已关闭。模块代理已同步而 mise 仍不显示新版本时，应先检查发布时间过滤。

本机全局 `[settings]` 已设 `minimum_release_age = "0s"`；`miseTools` 又在继承环境之后固定写入 `MISE_MINIMUM_RELEASE_AGE=0s` 与 `MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE=0s`，供 `mise self-update -y`、`mise outdated --global`、`mise upgrade --global` 共用，覆盖外部 `7d` 等设置。`--check` 的手动提示也分别打印 `MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE=0s mise self-update -y` 和 `MISE_MINIMUM_RELEASE_AGE=0s mise upgrade --global`，避免复制执行与 `--up` 行为分叉；真实终端冒烟断言已同步。

Go 本体也已加入 mise 全局托管；工具链环境与旧路径清理见 [Go 与 sip 安装升级](../terminal-multiplexers/go-and-sip-install-upgrade.md)。安装路径换版不会替换已运行的服务，应另读运行进程的实际二进制核验版本。

迁移可执行文件时，需要分别检查新 shell、已经运行的进程和用户级 systemd。shell 启动文件只影响重新读取它的进程；旧 Herdr 的实测 `PATH` 没有 mise shims，删除原文件后六个命令全都找不到。直接 `spawn("tuios")` 的 OMP 扩展会遇到同一解析问题；本次验证了命令能执行，未验证扩展状态事件。

新 shell 把 shims 排在 `/home/cpf/.local/bin` 前。旧会话仍走 `/home/cpf/.local/bin` 中的同名软链接；各链接指向 mise shim，不复制二进制。systemd 用户管理器的 PATH 补到新拉起的服务；`sip.service` 另有绝对 `ExecStart`，已切到 shim 并 `daemon-reload`，当时实例未重启。隔离 `mise reshim --force` 重建入口后软链接仍可用；未在路径修正后用真实 `mise upgrade` 复验这一点。

## 汇总按什么分类

`Checked` 表示做了检查；`Updates available` 表示找到候选版本。`Upgraded` 列旧值和观察到的新值；`Failed` 保留错误并使进程非零退出；`Skipped` 说明跳过原因。

- **Bun 全局、OpenCode 配置及缓存**：优先记录升级前的实装版本，升级后读取 `node_modules/<pkg>/package.json`。如旧版本缺失，比较基线退回去除简单前缀的声明值；新版本缺失或不可解析则报失败，目标版本不能替代它。`summary.js` 的 `meetsTarget()` 结合严格 `semverPattern`（拒绝 `2.0.0-rc.01` 等预发布段含前导零的版本，且稳定目标不接受预发布版本）和 `Bun.semver.order(installed, expected) >= 0` 验收目标。目标已知而实装版本缺失、不可读或低于目标时，`recordVersionChange` / `recordPackageUpgrade` 报 `failed`，不再报 `up-to-date` 或 `upgraded`。
- **mise 托管工具**：`miseTools` 将 `updates.get(name)?.to` 传给 `recordMiseUpgrade`，用升级后的实装版本验收候选目标。命令退出 `0` 但未达目标，不能报 `Up to date`；目标已知而实装低于目标、无法比较或缺失，以及升级后工具从列表消失，都记失败。`meetsMiseTarget` 对相同字符串直接接受；不同值若是点分纯数字，逐段按 `BigInt` 比较、缺失段按 `0` 处理，允许 `2025.02.19` 这类前导零日历版本。非纯数字的不同值退回原有严格 SemVer；这条专用路径不放宽 npm 的 `meetsTarget()`。
- **OpenCode 托管插件与 OMO 扩展/模型**：第 12 节 `opencode.js` 的检查超时为 60 秒、更新超时为 300 秒；区分 `No package plugins found`、意外的输出格式和命令失败，并保留批量更新中的部分失败及非零退出码。第 13 节 `omo.js` 在 `--check` 中直接读取 `<agentDir>/settings.json`，避免 `omo list --no-approve` 启动器迁移副作用；目录优先级为 `OMO_CODING_AGENT_DIR` > `SENPI_CODING_AGENT_DIR` > `PI_CODING_AGENT_DIR` > `OMO_HOME/agent` > `$HOME/.omo/agent`。它从不在 OMO 的 `npm/` 目录调用 `bun`，跳过固定版本的 npm/本地包并提示较新的 `latest`；对固定 Git ref 发出警告并用 `git rev-parse --short=7 --verify --end-of-options '<ref>^{commit}'` 验证（查询超时 60 秒、更新超时 300 秒），模型目录则独立刷新。
- **CLI 和插件**：已知版本升级后丢失则报失败；本身不报版本的插件，若升级前后都存在，则列入 `Checked` 并写 `no version reported`。插件从清单消失走失败分支。
- **追踪 GitHub 分支的 ACP 客户端**：以 `bun.lock` 中的提交作为验收值。Bun `1.5.0` 中，对声明未变的已锁 GitHub 依赖执行 `bun add --force` 可以退出成功却仍重装旧提交；本机采用按名 `bun update` 和锁文件复验，详见 [ACP 安装与追踪](../opencode/opencode-acp-client-main-install-and-omp-acp-wiring.md)。

## 验证范围

| 阶段 | 已运行的验证 | 观察结果 |
|---|---|---|
| ACP 修复后 | 宿主机完整 `--up` | 退出成功，`261cc8b` 更新到 `682f9a1` |
| mise 迁移后、PATH 修正前 | 宿主机完整 `--up` | 11 段都执行；mise 成功，`agy update` 报 `update already in progress`，整次退出 `1` |
| 汇总修复和模块拆分后 | 隔离升级测试、真实 PTY、宿主机 `--check` | 80 项隔离测试和 1 项 PTY 测试通过；只读检查 35 项、1 项可更新、0 项失败 |
| 2026-12-29 第 12/13 节、目标验收修复与 AGC 备份后 | 从 AGC `uv-bun/` 备份副本运行 7 个隔离测试文件；真实 PTY `--check`；变异测试、复杂度与重复检查、同步测试和密钥扫描 | 备份同步 29 个文件（19 个 `uv-bun` + 10 个 OpenCode 集成）；隔离测试 `242 pass / 0 fail`（`23.75s`），真实 PTY `1 pass / 0 fail`（`60` 个断言，`28.23s`）；变异体 `179/179` 杀死（`omo.js` `94/94`、`opencode.js` `62/62`、`summary.js` 目标检查 `23/23`）；CRAP 均 < 10（`recordVersionChange` `9.0`、`meetsTarget` `5.0`、`recordPackageUpgrade` `2.0`，以及 `opencode.js`/`omo.js` 所有函数）；`dryer` 重复数 `0`，`test_sync.py` `28` pass，Gitleaks clean；最终修改后未重跑宿主机真实 `--up` |
| 2026-12-31 冷静期与 mise 目标验收修复后 | 先复现两项回归；仓库内运行 `bun test uv-bun/bin/uv-bun-regression.test.js uv-bun/lib/uv-bun-tests/summary.test.ts`；比较器变异测试；真实宿主机 `uv-bun --up` | `85 pass / 0 fail`；`meetsMiseTarget` 杀死 `8` 个行为变更变异体，剩余 `4` 个与原代码等价；本体输出 `Selected mise 2026.12.23 (minimum release age: 0s)`，托管工具升级解析 `5` 项工具成功 |

最终修改后的模块版未在宿主机执行 `--up`。

> **Status: Outdated** (2026-12-31)
> 上句记录较早模块拆分阶段的验证边界；后来已有真实宿主机 `uv-bun --up` 的 mise 更新路径验收，如上表。该结果不代表所有更新步骤或运行中服务均已核验。

隔离测试覆盖实际版本写入、不变、缺失和不可解析；它与真实只读检查回答不同的问题。拆分期间先固定运行接口与汇总契约，再让实现与测试并行，由单一入口负责最终接线；没有同条件耗时对照。

## See Also

- [OpenCode V2 迁移](../opencode/opencode-v2-migration.md)
- [OMO 5.0：独立版与插件版](../ai-coding-agents/omo-native-vs-plugin.md)

- [uv-bun 多目标网关更新器](../gateway-maintenance/uv-bun-multi-target-updater.md)
- [Tern 升级辅助工具与验收边界](../tern/maintenance-toolkit.md)
- [Go 与 sip 安装升级](../terminal-multiplexers/go-and-sip-install-upgrade.md)
- [配置与代码任务的范围控制、恢复与验证](scope-control-and-verification-discipline.md)
