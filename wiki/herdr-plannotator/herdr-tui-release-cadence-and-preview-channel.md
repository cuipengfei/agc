# Herdr TUI 发布节奏与 preview 通道

> Sources: GitHub API（`herdrdev/herdr`、`herdrdev/herdr-app`、`herdrdev/herdr-core`），2026-12-08 采集；`herdrdev/herdr` `.github/workflows/release.yml`、`.github/workflows/preview.yml`、`Cargo.toml`、`CHANGELOG.md`、`src/cli`，2026-12-08 查阅；`https://releases.herdr.dev/app/latest.json` 与 `https://herdr.dev`，2026-12-08 查阅；`herdrdev/herdr` releases 与 PR #6349、`herdrdev/herdr-core` `status.rs`、本机 `/home/cpf/.local/bin/herdr` 与 `herdr channel show`/`--help`、`~/.config/herdr/config.toml`、`uv-bun` `self-update.js`/`plugins.js`，2026-12-29 核验
> Raw: [Herdr TUI 发布节奏、通道机制与 preview-2026-12-05 增量改动原始摘录](../../raw/herdr-plannotator/2026-12-08-herdr-tui-release-cadence-and-preview-diff.md); [Herdr OSC 7501 支持分层、preview 发布统计与本机 0.9.5 渠道核验](../../raw/herdr-plannotator/2026-12-29-herdr-osc7501-and-preview-status.md)
> Updated: 2026-12-29

## 概述

`herdrdev/herdr`（Herdr TUI）自 2026-03-27 建仓后在春夏两季高频发版，入夏后稳定版逐月放缓；最后一次稳定版 `v0.9.5` 发布于 2026-10-14，截至 2026-12-08 已间隔 55 天无新稳定版。同期 `herdrdev/herdr-app` 与 `herdrdev/herdr-core` 于 2026-10-16 建仓并持续高频更新，官网 `https://herdr.dev` 首页改为面向 Herdr App。Herdr TUI 的 `master` 分支仍分批合入修复与少量新功能，当前唯一对外出口是 2026-12-05 发布的 `preview-2026-12-05-47171967debc`，相对 `v0.9.5` 包含 27 项面向使用者的增量改动（26 项修复加 1 项新功能）。

## 月度发布节奏

根据 2026-12-08 采集的 `herdrdev/herdr` GitHub Release 列表，按月统计如下：

| 月份 | 稳定版（`v*`） | 预览版（`preview-*`） |
|---|---|---|
| 2026-03 | 8 | – |
| 2026-04 | 19 | – |
| 2026-05 | 16 | – |
| 2026-06 | 6 | 16 |
| 2026-07 | 4 | 7 |
| 2026-08 | 2 | 5 |
| 2026-09 | 4 | 7 |
| 2026-10 | 2 | 2 |
| 2026-11 | 0 | 0 |
| 2026-12（截至 2026-12-08） | 0 | 1 |

最新稳定版为 `v0.9.5`（`2026-10-14T16:07:28Z`，针对 `v0.9.4` 的 hotfix），距 2026-12-08 间隔 55 天。预览版通道在 `preview-2026-10-14-fbd2ae23927f`（`2026-10-14T15:43:51Z`）之后也中断 52 天，直到 `preview-2026-12-05-47171967debc`（`2026-12-05T21:06:08Z`，commit `47171967debcccb0d1997e645df6247261b3cbaa`）才恢复发布。

## `master` 分支与发布机制

截至 2026-12-08，`compare/v0.9.5...master` 显示双方历史存在分叉（`diverged`，48 个提交超前、10 个位于 `v0.9.5` 侧）。`master` 的提交分批出现在 10 月中下旬、2026-11-19 和 2026-12-05；`Cargo.toml` 的 `version` 仍停留在 `0.9.5`，`CHANGELOG.md` 的 `## Unreleased` 段为空。

以内存泄漏相关 issue `#5471` 为例：2026-11-19 修复合入 `master` 后，`kangal-bot` 评论「Implemented on master and queued for the next release. This is not available in a published Herdr release yet.」；2026-12-05 补评论说明该修复已随 `preview-2026-12-05-47171967debc` 在 preview 通道放出，稳定通道用户仍停留在 `v0.9.5`。

仓库发布流程由手动推送 tag 触发，无 `schedule` 定时任务：

- `.github/workflows/preview.yml` 监听 `preview-*` tag，要求 `GITHUB_ACTOR` 与 `GITHUB_TRIGGERING_ACTOR` 均具备仓库 `admin` 权限。
- `.github/workflows/release.yml` 监听 `v*` tag，同样要求操作者具备仓库 `admin` 权限，并通过 `python3 scripts/release.py check-tag` 校验已有已发布的 preview 且仅包含发布相关改动。

## 更新通道与包管理器限制

官网安装脚本直接安装的 Herdr TUI 可通过以下命令切换到预览通道并升级：

```sh
herdr channel set preview
herdr update
```

`src/cli` 对包管理器安装的副本做了显式拦截，不允许切换 preview 通道：

- Homebrew 安装：提示通过 `brew update && brew upgrade herdr` 更新。
- mise 安装：提示通过 `mise upgrade herdr` 更新。
- Nix store 安装：提示通过 Nix 更新。

## 同期 `herdrdev` 组织动态与推断边界

2026-12-08 的组织仓库快照显示，新项目在 `v0.9.5` 发布两天后创建并持续高频推进：

| 仓库 | 建仓日期 | 最近推送 | Star | 未关 Issue | 当前版本 |
|---|---|---|---|---|---|
| `herdrdev/herdr` | 2026-03-27 | 2026-12-05 | 54810 | 569 | 稳定版 `v0.9.5` / 预览版 `2026-12-05` |
| `herdrdev/herdr-app` | 2026-10-16 | 2026-12-08 | 4014 | 1065 | `0.1.21`（`releases.herdr.dev/app/latest.json`） |
| `herdrdev/herdr-core` | 2026-10-16 | 2026-12-06 | 1142 | 365 | `v0.1.23`（2026-12-01） |

在 `herdrdev/herdr` 仓库中，主贡献者 `ogulcancelik` 占 1322 次提交，其后为 `JJLiebig`（150）、`akbash-bot`（129）、`kangal-bot`（83）与 `github-actions[bot]`（52）。同期 `https://herdr.dev` 首页主推 Herdr App，FAQ 原文说明：

> Herdr TUI is the original Herdr: a terminal app with its own server. This is a new, separate program built on herdr-core. They don't share agents, so what runs in one doesn't show up in the other. Herdr TUI keeps working, and everything for it is at herdr.dev/tui .

**推断与未知**：结合建仓时间、提交频率、官网首页定位以及单人主开发叠加三仓合计 1999 个未关 issue（569 + 1065 + 365）的负载，可推断开发注意力已转向 `herdr-app` 与 `herdr-core`，Herdr TUI 处于低频维护状态。仓库未公开路线图、里程碑或归档公告，下个稳定版发布时间与 TUI 长期规划均属未知；本次调查仅覆盖公开 GitHub 仓库、workflow 文件与官网，未核查社区聊天频道或未公开计划。

## `preview-2026-12-05-47171967debc` 相对 `v0.9.5` 的增量改动

`compare/v0.9.5...preview-2026-12-05-47171967debc` 返回 `diverged`（47 个提交超前、10 个位于 `v0.9.5` 侧）。对照 `v0.9.5` 侧提交与 Release Notes，其中 6 项修复（`#5277`、`#5278`、`#5192`、`#5269`、`#5270`、`#5282`）已提前合入 `v0.9.5`，另有 14 个提交属于文档、测试、CI、元信息同步或内部重构。扣除这 20 个提交后，预览版比 `v0.9.5` 多出 27 项面向使用者的改动（26 项修复加 1 项新功能）：

### 服务端稳定、内存与进程回收（8 项）

- `#6097`：TUI 客户端停止读取时不再继续积压过期屏幕帧。
- `#6107`：重试被中断的 handoff 读取，并在 500+ pane 大会话中回收 pane shell 进程。
- `#5303`：修复带链接的光标移到满页时导致服务端崩溃。
- `#5310`：修复 resize 采到零尺寸网格后停止轮询。
- `#5511`：连接超时时保留慢服务端 socket，不再误判为过期连接。
- `#5510`：宿主机关机导致 pane 退出时保留已保存的布局。
- `#5583`：限制剪贴板辅助命令，避免挂起的 `wl-copy` 或 `wl-paste` 冻结 herdr。
- `#5236`：macOS 终端退出后保持服务端继续运行。

### 远程连接、SSH 与休眠恢复（10 项）

- `#5249`：系统休眠唤醒后更快恢复 endpoint 连接。
- `#5232`：在界面选中正在重连的机器时立即重试。
- `#5247`：取消并清理挂起的 endpoint 连接尝试。
- `#5242`：强制执行握手响应截止时间。
- `#5241`：允许高负载服务端有更充裕的就绪等待时间。
- `#5252`：恢复被阻塞的共享 SSH 连接。
- `#5275`：探测远程主机时先识别 Windows 再测 `/bin/sh`。
- `#5308`：经 Windows OpenSSH 传输时保持 POSIX 机器脚本完整。
- `#5463`：防止 Windows SSH 输出拖慢打字输入。
- `#5519`：修复 `tcsh` 登录 shell 下的远程就绪标记。

### Agent 集成与状态识别（6 项）

- `#6349`（新功能）：支持 OSC 7501 程序状态协议。
- `275f864a`：允许主动上报状态的 agent 拥有自己的 pane 身份与状态。
- `e1f538ce`：修复新版 Copilot CLI 的运行态与权限确认态识别。
- `47171967`：收紧 Copilot 阻塞态与后台态判定规则。
- `#5518`：适配新版安装启动器拉起的 Hermes 检测。
- `#5585`：将 OpenCode 与 Kilo 集成安装到 `XDG_CONFIG_HOME` 目录下。

### 界面显示与更新通道（3 项）

- `#6092`：保证终端主题在浅色终端下保持可读。
- `#5517`：等对应背景就绪后再发送 pane 外观变更。
- `9168dd33`：当正式版版本号高于当前预览版时，preview 通道自动采用新版正式版。

## 2026-12-29 复核：preview 仍无新版、OSC 7501 支持分层与本机渠道

- **发布节奏精确统计**：`gh api repos/herdrdev/herdr/releases?per_page=30` 返回 top 30 中 20 个 preview。活跃期 `2026-07-15` 至 `2026-10-14` 共 19 个 preview，跨度 90.8 天，平均间隔 5.05 天；`v0.9.5`（`2026-10-14T16:07:28Z`）之后仅发布 `preview-2026-12-05-47171967debc`（`2026-12-05T21:06:08Z`），截至 2026-12-29 已 24 天无新发布。
- **OSC 7501 支持分层**：PR #6349（`feat: honor osc 7501 program status`，作者 `ogulcancelik`，合并于 `2026-12-05T16:05:05Z`，merge commit `3e31b84e2a057b574f0a5fa95f36c33d65941123`）在 Herdr TUI 中支持 OSC 7501，并随 `preview-2026-12-05-47171967debc` 发布；正文说明程序上报的状态优先于屏幕检测与 hooks，Herdr 会应答支持查询。`herdrdev/herdr-core` 的 `crates/herdr-core/src/status.rs` 早已原生支持 OSC 7501，`MAX_RECORDS = 256`（1 条根记录加最多 256 条带 id 子记录），状态字段含 state/kind/progress/app/title/msg。
- **本机 `herdr 0.9.5` 不支持 OSC 7501**：`/home/cpf/.local/bin/herdr` 为独立二进制（`herdr --version` 输出 `herdr 0.9.5`），字符串扫描无 OSC 7501 协议处理；`herdr channel show` 为 `stable`。`herdr --help` 列出 `herdr channel set <stable|preview>` 与 `herdr update [--handoff]`，本机不在 Homebrew/mise/Nix 管理路径，本次未实际执行切换或升级。
- **uv-bun 与 Herdr 的关系**：`uv-bun/lib/uv-bun/self-update.js` 的 self-update 节包含 `herdr`，升级阶段执行 `herdr update`，但检测到 `HERDR_ENV=1`（位于 herdr 会话内）时跳过并提示在 herdr 外运行；`plugins.js` 第 11 节管理 Herdr plugins（`herdr plugin list --json` / `herdr plugin update -y`）。
- **OMP 侧探测边界**：OMP 的 `#probeProgramStatus()` 在 `insideMultiplexer(Bun.env)` 为真时不发送 OSC 7501 探测（注释称复用器 pane 会泄漏回复），因此即使 Herdr TUI 升到含 #6349 的 preview，`tui.titleState` 在复用器 pane 内也不会自动省略重复状态。

## 证据边界

以上 27 项增量改动仅依据 `v0.9.5...preview-2026-12-05-47171967debc` 提交标题与 `v0.9.5` Release Notes 对照归类，未逐条展开各 PR 正文与代码 diff 核实行为细节。

## See Also

- [Herdr App、herdr-core 与手机](herdr-app-core-mobile.md)
- [Herdr 与 Plannotator 生态地图](herdr-plannotator-ecosystem-map.md)
- [Herdr + Plannotator 工具链全量 Reference](toolchain-reference.md)
