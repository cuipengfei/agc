# uv-bun：工具更新、旧会话兼容与实装验收

> Sources: 本机会话、Bun `bun-v1.5.0` 源码与隔离运行；Topgrade 源码、mise 官方文档、本机配置与迁移实测；uv-bun 源码、行为测试和宿主机检查，2026-12-27
> Raw: [Bun GitHub 依赖重解析与 ACP 真机升级](../../raw/opencode/2026-12-27-bun-github-update-and-acp-dogfood.md); [mise 迁移与旧进程 PATH](../../raw/agent-tooling/2026-12-27-uv-bun-mise-migration-and-live-path.md); [汇总契约、职责拆分与实装版本验收](../../raw/agent-tooling/2026-12-27-uv-bun-summary-split-and-verification.md)
> Updated: 2026-12-27

## 更新职责

`uv-bun --check` 查询版本并汇总状态；`uv-bun --up` 执行更新并汇报实装结果。`/home/cpf/.local/bin/uv-bun` 保留模式分派和 `flock`：升级时由入口用自己的脚本路径持锁重启，再调用 `/home/cpf/.local/lib/uv-bun/` 下的模块。通用子进程处理和结果汇总分别在 `runtime.js` 和 `summary.js`；包管理、工具自升级、Tern、网关服务、项目与插件各有独立模块。移动入口文件时需要一起带走模块目录。

| 谁负责 | 更新对象 |
|---|---|
| mise | `yazi/ya`、`rtk`、`sip`、`tuios/tuios-web` 的安装和版本选择 |
| `uv-bun` 调原生工具 | Bun 全局包、uv、mise、apt、项目依赖、skills 与宿主插件 |
| `uv-bun` 专用步骤 | GitHub 分支 SHA 核验、带额外安装步骤的 CLI、Tern 热切和网关服务更新 |

Topgrade 是跨包管理器更新编排器。核对的源码支持 Bun、uv、skills 等步骤；Bun 全局包步骤执行 `bun -g update`，Yazi 步骤执行 `ya pkg upgrade`，只更新插件。Topgrade 的 dry-run 显示计划命令；本机选择保留能查询候选版本的 `uv-bun --check` 以及自己的服务步骤。此次未在宿主机运行 Topgrade。Plannotator 需要安装器参数，witr 同时装 manpage，px0 在服务活跃时重启，这些步骤不交给 mise。

## mise 本体、托管工具与旧进程

本机通过 `https://mise.run` 安装官方二进制。`uv-bun` 用 `mise self-update -y` 更新 mise 本体，再用 `mise upgrade --global` 更新托管工具。`/home/cpf/.config/mise/config.toml` 为 Yazi 选含 `yazi` 和 `ya` 的发布包，为 TUIOS 用 `additional_asset_patterns` 解出 Web 二进制，rtk 走 Aqua，sip 走 Go。`sip --version` 输出 `dev` 时用 `go version -m` 查已安装的模块版本。

迁移可执行文件时，需要分别检查新 shell、已经运行的进程和用户级 systemd。shell 启动文件只影响重新读取它的进程；旧 Herdr 的实测 `PATH` 没有 mise shims，删除原文件后六个命令全都找不到。直接 `spawn("tuios")` 的 OMP 扩展会遇到同一解析问题；本次验证了命令能执行，未验证扩展状态事件。

新 shell 把 shims 排在 `/home/cpf/.local/bin` 前。旧会话仍走 `/home/cpf/.local/bin` 中的同名软链接；各链接指向 mise shim，不复制二进制。systemd 用户管理器的 PATH 补到新拉起的服务；`sip.service` 另有绝对 `ExecStart`，已切到 shim 并 `daemon-reload`，当时实例未重启。隔离 `mise reshim --force` 重建入口后软链接仍可用；未在路径修正后用真实 `mise upgrade` 复验这一点。

## 汇总按什么分类

`Checked` 表示做了检查；`Updates available` 表示找到候选版本。`Upgraded` 列旧值和观察到的新值；`Failed` 保留错误并使进程非零退出；`Skipped` 说明跳过原因。

- **Bun 全局、OpenCode 配置及缓存**：优先记录升级前的实装版本，升级后读取 `node_modules/<pkg>/package.json`。如旧版本缺失，比较基线退回去除简单前缀的声明值；新版本缺失或不可解析则报失败，目标版本不能替代它。若没有变化，目前列在 `Up to date` 下并注明 `unchanged (target …)`；该组也可能包含尚未达到目标的包。
- **CLI 和插件**：已知版本升级后丢失则报失败；本身不报版本的插件，若升级前后都存在，则列入 `Checked` 并写 `no version reported`。插件从清单消失走失败分支。
- **追踪 GitHub 分支的 ACP 客户端**：以 `bun.lock` 中的提交作为验收值。Bun `1.5.0` 中，对声明未变的已锁 GitHub 依赖执行 `bun add --force` 可以退出成功却仍重装旧提交；本机采用按名 `bun update` 和锁文件复验，详见 [ACP 安装与追踪](../opencode/opencode-acp-client-main-install-and-omp-acp-wiring.md)。

## 验证范围

| 阶段 | 已运行的验证 | 观察结果 |
|---|---|---|
| ACP 修复后 | 宿主机完整 `--up` | 退出成功，`261cc8b` 更新到 `682f9a1` |
| mise 迁移后、PATH 修正前 | 宿主机完整 `--up` | 11 段都执行；mise 成功，`agy update` 报 `update already in progress`，整次退出 `1` |
| 汇总修复和模块拆分后 | 隔离升级测试、真实 PTY、宿主机 `--check` | 80 项隔离测试和 1 项 PTY 测试通过；只读检查 35 项、1 项可更新、0 项失败 |

最终模块版未在宿主机执行 `--up`。隔离测试覆盖实际版本写入、不变、缺失和不可解析；它与真实只读检查回答不同的问题。拆分期间先固定运行接口与汇总契约，再让实现与测试并行，由单一入口负责最终接线；没有同条件耗时对照。

## See Also

- [uv-bun 多目标网关更新器](../gateway-maintenance/uv-bun-multi-target-updater.md)
- [Tern 升级辅助工具与验收边界](../tern/maintenance-toolkit.md)
- [Go 与 sip 安装升级](../terminal-multiplexers/go-and-sip-install-upgrade.md)
- [配置与代码任务的范围控制、恢复与验证](scope-control-and-verification-discipline.md)
