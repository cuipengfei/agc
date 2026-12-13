# HumanLayer 协作工作台：多机 daemon 与 WSL2 试用

> Sources: humanlayer/humanlayer GitHub 仓库、README、CONTRIBUTING、apps/docs、docker-compose.yaml、package.json 与自托管 skill 参考副本，2026-12-13 核对；npm registry 包元数据，2026-12-13；本机 WSL2 工具链探测，2026-12-13
> Raw: [HumanLayer 主仓架构、协作模型与 WSL2 试用路径](../../raw/agent-development-environments/2026-12-13-humanlayer-monorepo-architecture-and-wsl-setup.md); [Multica v0.14.3 治理与许可](../../raw/software-factory/2026-12-09-multica-v0-14-3-governance-limits-and-license.md)
> Updated: 2026-12-13

## Overview

`humanlayer/humanlayer` 自述 `multiplayer coding agent workspace`：把 Claude Code、Codex、OpenCode、Pi 跑在你自己的机器上，让团队从一个地方操纵它们——task、会话、方案与审查，在桌面应用、Web 应用与每台主机上的 daemon 之间同步。它与 Herdr、T3 Code、Orca 这类单人本地控制面不是同一层级，而与 Multica 同属「多机 daemon + 数据库同步 + 网页/桌面端」的协作平台，差别在于 HumanLayer 以跨会话 task 文档与 RPI 阶段流为主轴，Multica 以共享工单与角色权限为主轴。

## 仓库身份证

| 字段 | 值 |
|---|---|
| stars / forks | `13037` / `1114` |
| 建仓 / 最后推送 | `2024-08-05T21:26:44Z` / `2026-12-06T20:36:41Z` |
| 体积 | `48635` KB（约 48 MB） |
| 未关闭 issue | `38` |
| 语言 / 许可 | TypeScript / Apache-2.0 |
| 文件数（recursive tree） | `6048` |
| 主要贡献者 | dexhorthy 1012、K-Mistele 468、balanceiskey 261 |

## 运行拓扑

```mermaid
flowchart LR
    UI["riptide-ui<br/>web + 桌面外壳"] --> API["riptide-api<br/>oRPC + Hono"]
    UI --> PROXY["riptide-electric-proxy<br/>同步鉴权代理"]
    PROXY --> PG[(Postgres 18)]
    API --> DAEMON["riptide-daemon<br/>每台主机一个"]
    DAEMON --> AGENT["Claude Code / Codex<br/>OpenCode / Pi"]
    AGENT --> PLUG["插件<br/>把会话镜像回来"]
    PLUG --> PG
```

同步走 Electric 把 Postgres 的表复制到客户端，命令走 oRPC API，agent 进程跑在每台主机的 daemon 里。所以一台笔记本、一台构建机、一台远程服务器可以同时接进同一个 task，谁在哪台上跑都行——这是「multiplayer」的实际含义。

官方文档把两条执行路径分开写：桌面应用在本机起 daemon 并由它启动 Claude 或 Codex 会话；远程 daemon 在它自己的机器上启动会话，不需要桌面应用。工作从 UI 经 API 暴露给已连接的 daemon，daemon 再把事件广播回 API 并由 API 流式推给各端。

## 组成

`apps/` 共 21 个，承担的分工：

| 层 | 目录 |
|---|---|
| 前端 | `riptide-ui`（web 与桌面共用）、`riptide-cloud`（组织、邀请、设置、安装页） |
| 桌面 | `riptide-electron`、`riptide-native`（仅 macOS） |
| 控制面 | `riptide-api`（oRPC + Hono）、`riptide-electric-proxy` |
| 执行面 | `riptide-daemon`、`cli`（同时发布 daemon） |
| 宿主接入 | `riptide-claude-code-plugin`、`riptide-opencode-plugin`、`riptide-pi-extension` |
| 内置技能 | `riptide-humanlayer-claude-plugin`、`riptide-rpi-claude-plugin`、`linear-cli` |
| 运维作业 | `riptide-migrator`、`updater-server`、`stale-daemon-sweeper`、`database-maintenance-function` |
| 本地开发 | `devstack`、`docs`、`claude-sdk-learning-tests` |

`packages/` 共 22 个，含 `db`、`schemas`、`sync`、`ai`、`billing`、`session-sdk-*` 系列与 `y-durable-streams`；`contracts/` 放 apps 之间的 oRPC 与 Effect RPC 契约。

## 协作模型

一个 task 提供四样东西：一组相关会话、一套共享 task 文件、集中的评论与审查位置、可跨 agent 与工作站延续的历史。研究、设计、实现、审查各自独立成会话，但共享同一 task 的文档与评论——这正好是 `rpi` 七阶段流程的落地容器，见 [HumanLayer 的 rpi 与 show-me](../ai-coding-agents/humanlayer-rpi-and-show-me-skills.md)。

## 与既有 ADE 的层级对照

| 维度 | Herdr（TUI / App） | T3 Code | Orca | Multica | HumanLayer |
|---|---|---|---|---|---|
| 最小工作单元 | 终端会话 / pane | 线程 / 会话 | Git worktree / 多仓库工作区 | 共享 Issue 与多次 run | 跨机器共享的 task（多会话 + 共享文档） |
| 主要使用者 | 习惯终端与 SSH 的单人 | 网页/手机审 diff 的单人 | 提交前密集改代码与调页面的单人 | 多人分工单与管权限的团队 | 多人共享任务上下文与审方案的团队 |
| 基础设施门槛 | 单二进制，零数据库、零账号 | 单服务进程，零外部数据库 | 桌面包或无头服务端，SQLite | Next.js + Go + PostgreSQL 17 + daemon | Postgres + Electric + Redis + MinIO + Durable Streams + oRPC API + daemon |
| 全本地零账号 | 原生支持 | 原生支持 | 避开云中继后支持 | 需自建整套服务与账号 | 官方主推云端账号（WorkOS）；本地 `devstack` 需自起 5 个容器 |
| OMP 支持 | 原生支持 | 可经本地 ACP 接入 | 支持 | 内置 31 个 CLI 含 OMP | 官方文档只列 Claude Code、Codex、OpenCode、Pi |

三家单机工作台的细节见 [Herdr、Orca 与 Multica](herdr-orca-multica-comparison.md) 与 [T3 Code、Orca 与 Herdr TUI 的运行形态](t3code-orca-herdr-run-surfaces.md)。

## 单人 WSL2 的取舍

HumanLayer 的价值在多人共享同一份 task 上下文与实时同步。单人单机时这套基础设施换不到对应收益：48 MB 单仓加五个常驻容器、多个开发服务，只为体验一遍任务流明显过重。

本机（2026-12-13）Bun `1.4.5`、Docker `29.4.1`、Compose `v5.1.3`、`node`、`rustc`/`cargo` 齐备，唯一缺口是 Docker 引擎未启动（`docker info` 返回 `Failed to initialize: protocol not available`）。macOS 桌面端在 WSL 不可用，可用形态是 daemon + CLI + Windows 浏览器访问 Web UI。

## 两条安装路径

### 路径一：WSL 只跑 Remote Daemon，连官方云端

官方支持的路径，不需要 Docker、数据库或 WorkOS：

```bash
npm install -g @humanlayer/cli@latest
humanlayer --help
humanlayer login
humanlayer daemon launch
```

登录会打印验证 URL 与 user code，完成认证后选定组织；凭据写入 `~/.humanlayer/riptide/`，含 refresh token，daemon 重启或主机重启后仍可用（前提是同一用户、目录完好）。无交互场景改用 `app.humanlayer.com` 的 **Settings -> Daemons** 生成 launch token：`humanlayer daemon launch --launch-token <TOKEN>`；token 只换取当前进程的凭据，不能配 systemd 自动重启。

常驻服务写成 `~/.config/systemd/user/humanlayer-daemon.service`，`ExecStart` 填 `command -v humanlayer` 的绝对路径，`Restart=on-failure`。daemon 与 agent 继承该服务的 `PATH`，`claude`、`codex` 不在 systemd 用户默认路径内时需补 `Environment` 行写全路径。容器场景设 `HUMANLAYER_RIPTIDE_HOME` 指向挂载目录，让 login 与 daemon 共用同一环境与卷。

### 路径二：本地 `devstack` 自起全套

仓库明确这是参考实现而非受支持的安装方案：`This is a reference, not a supported deploy path.` 副本取自私有部署仓 commit `db59229ad04c541cb080fd59695040a1e3f5b727`（2026-11-13），密钥与专有值全部替换成 `PLACEHOLDER_<NAME>_PLACEHOLDER`，需要自备 AWS 账号、Route53 hosted zone 与 Pulumi 组织，区域假设 `us-east-1`。

1. 启动 Docker 引擎，确认 `docker info` 正常。
2. `bun install`，然后 `bun --bun run devstack sync` 建当前 worktree 的隔离栈并生成 Caddy 路由。
3. `bun run riptide` 并行起 `caddy` 与 `riptide-daemon`、`riptide-api`、`riptide-electric-proxy`、`riptide-ui`、`riptide-cloud`；只要服务端不含本机 daemon 时用 `bun run riptide:headless`。

`docker-compose.yaml` 的常驻服务：

| 服务 | 镜像 | 默认端口 |
|---|---|---|
| `postgres` | `docker.io/postgres:18` | `54321:5432` |
| `electric` | `docker.io/electricsql/electric:1.7.12` | `3030:3000` |
| `minio` | `docker.io/minio/minio:latest` | `9000:9000`、`9001:9001` |
| `durable-streams` | `humanlayer/durable-streams-server:0.3.0-cebb50e` | `8642:4437` |
| `redis` | `docker.io/redis:7-alpine` | `7100:6379` |

另有一次性作业 `minio-setup` 建桶。默认口令为 `password`（Postgres）与 `minioadmin`（MinIO），README 明确要求把它当自托管起点前先改。

`devstack` 子命令：`sync`、`down`、`reallocate`、`status`、`set-local-org`；通用参数 `--stack`、`--global-stacks`、`--repo-root`、`--json`；registry 默认在 `~/.humanlayer/dev/default.json`。

一处文档与实际不符：README 与 CONTRIBUTING 都要求 `cp .env.example .env`，但 2026-12-13 核对时仓库根目录没有 `.env.example`（contents API 返回 404）。

## 贡献门禁

用 [Vouch](https://github.com/mitchellh/vouch)，名单在 `.github/VOUCHED.td`，机器人关闭不在名单上作者的 PR。拿 vouch 的路径写得很有意思：装仓库自带的 RPI 插件，用 `/rpi:create-design-discussion` 就目标改动写设计讨论，把每个开放问题答成「Resolved Design Questions」，再提 contribution proposal，维护者评论 `!vouch` 后入名单。被 vouch 只代表能开 PR，不跳审查；已开 PR 被关闭时可重开并评论 `/recheck`。

## 发布物与命名沿革

GitHub release 全是 nightly，最新一条 `nightly-0.1.0-nightly-20260227142452`（2026-02-27T14:32:06Z），tag 统一是 `nightly-0.1.0-nightly-<时间戳>` 形式。内部代号 riptide 贯穿所有包名与脚本名。

npm 侧（2026-12-13 查询）：`@humanlayer/cli` `0.40.7`（`2026-11-14`，职责是 daemon 管理与认证）、`humanlayer` `0.17.2-npm`（`2025-11-25`）、`@humanlayer/sdk` `0.7.9`（`2026-01-05`，描述为 `typescript client for humanlayer.dev`）、`@humanlayer/codelayer` `0.0.89`（`2026-10-03`，`AgentLayer's reference coding agent` 的多 provider CLI）。`codelayer` 不是本仓依赖，根 `package.json` 未引用它。

> **Status: Disputed**
> 早前会话曾把 nightly tag 记为 `codelayer-0.1.0-nightly-*`，并把 `@humanlayer/codelayer` 描述成本仓残留依赖。2026-12-13 的 GitHub releases API 与 root `package.json` 核对结果与之不符：tag 前缀是 `nightly-`，仓库无 `codelayer` 引用。以本次核对为准。

## 证据边界

- 仓库结构与命令均取自 GitHub API 读取的 2026-12-13 快照；本机探测只做了二进制存在性、版本号与 `docker info`，未执行一次完整安装。
- 未逐行读 `apps/riptide-daemon/src/agents`，因此 daemon 底层是否提供通用 ACP 或自定义 CLI 扩展口仍属未知；官方文档只列四个宿主。
- 「单人 WSL2 自建不划算」属架构推断，依据是容器与服务数量，未做成本实测。

## See Also

- [Herdr、Orca 与 Multica](herdr-orca-multica-comparison.md)
- [T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界](t3code-orca-herdr-run-surfaces.md)
- [Orca 在 Linux/WSL 的安装、serve 与 Web 客户端](orca-linux-install-and-web-client.md)
- [HumanLayer 的 rpi 与 show-me](../ai-coding-agents/humanlayer-rpi-and-show-me-skills.md)
