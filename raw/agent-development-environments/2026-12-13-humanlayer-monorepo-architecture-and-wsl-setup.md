# HumanLayer 主仓架构、协作模型与 WSL2 试用路径

> Source: https://github.com/humanlayer/humanlayer （GitHub API 与仓库文件，2026-12-13 核对）；https://registry.npmjs.org （npm 元数据）；本机 WSL2 工具链探测
> Collected: 2026-12-13
> Published: Unknown

## 1. 仓库身份证

| 字段 | 值 |
|---|---|
| full_name | `humanlayer/humanlayer` |
| description | `multiplayer coding agent workspace` |
| homepage | `https://humanlayer.dev/code` |
| stars / forks | `13037` / `1114` |
| created / pushed | `2024-08-05T21:26:44Z` / `2026-12-06T20:36:41Z` |
| size | `48635`（KB，约 48 MB） |
| open issues | `38` |
| language / license | `TypeScript` / `Apache-2.0` |
| default branch | `main` |
| blob 总数（recursive tree） | `6048` |
| 主要贡献者 | `dexhorthy` 1012、`K-Mistele` 468、`balanceiskey` 261 |

README 自述：`HumanLayer runs coding agents (Claude Code, Codex, OpenCode, Pi) on your machines and lets your team steer them from one place: tasks, sessions, plans, and reviews, synced between a desktop app, a web app, and a daemon on each host.`

## 2. 单仓结构（Turborepo + Bun）

`apps/` 共 21 个：

```
claude-sdk-learning-tests, cli, database-maintenance-function, devstack, docs,
linear-cli, riptide-api, riptide-claude-code-plugin, riptide-cloud,
riptide-daemon, riptide-electric-proxy, riptide-electron,
riptide-humanlayer-claude-plugin, riptide-migrator, riptide-native,
riptide-opencode-plugin, riptide-pi-extension, riptide-rpi-claude-plugin,
riptide-ui, stale-daemon-sweeper, updater-server
```

`packages/` 共 22 个：`ai, billing, db, effect-proper-lockfile, git-attribution, integration-tests, logger, pulumi-helpers, schemas, session-sdk-artifacts, session-sdk-auth, session-sdk-base, session-sdk-diffs, session-sdk-sessions, session-sdk-tools, streams, sync, test-fixtures, typescript-config, ui, vitest-config, y-durable-streams`。

README 对各层的说明：

- `apps/riptide-ui`：应用本体，既是 web app 也在桌面外壳里运行
- `apps/riptide-electron`、`apps/riptide-native`：macOS 桌面应用（Electron、Tauri 两套）
- `apps/riptide-daemon`：在主机上运行 agent 会话的 daemon
- `apps/cli`：`humanlayer` CLI，同时发布 daemon
- `apps/riptide-api`：oRPC + Hono API
- `apps/riptide-electric-proxy`：Electric 前面的鉴权代理，负责把 Postgres 同步到客户端
- `apps/riptide-cloud`：管理 Web 应用（组织、邀请、设置、安装页）
- `apps/riptide-migrator`、`apps/updater-server`、`apps/stale-daemon-sweeper`、`apps/database-maintenance-function`：AWS Lambda 作业
- `apps/riptide-claude-code-plugin`、`apps/riptide-opencode-plugin`、`apps/riptide-pi-extension`：把 Claude Code、OpenCode、Pi 会话镜像进 HumanLayer
- `apps/riptide-humanlayer-claude-plugin`：内置 HumanLayer skills
- `apps/riptide-rpi-claude-plugin`、`apps/linear-cli`：RPI skills 与 Linear CLI
- `apps/docs`：用户文档
- `apps/devstack`：每个 worktree 一套完整本地栈
- `contracts/`：apps 之间的 oRPC 与 Effect RPC 契约

`.claude/skills/self-host-humanlayer/` 存放自托管的 Pulumi 栈与 GitHub Actions 参考副本。

## 3. 运行时数据流（依官方文档）

`apps/docs/explanation/remote-daemons.md` 给出的两条路径：

- 桌面应用在本机起 daemon，由该 daemon 启动 Claude 或 Codex 会话；远程 daemon 在它自己的机器上启动会话，不需要桌面应用。
- 启动工作：桌面应用或 web/mobile UI 经 API 请求工作，API 把工作暴露给已连接的 daemon。
- 回传事件：各 daemon 向 API 广播事件，API 再把事件流式推给桌面应用与 web/mobile UI。

`apps/docs/explanation/tasks.md` 定义一个 task 提供：一组相关会话、一套共享 task 文件、集中的评论与审查位置、可跨 agent 与工作站延续的历史。研究、设计、实现、审查可以各自独立成会话但共享同一 task。

## 4. 本地开发栈（`docker-compose.yaml`）

项目名默认 `${DEVSTACK_COMPOSE_PROJECT:-electric_quickstart}`，共 5 个常驻服务加 1 个一次性作业：

| 服务 | 镜像 | 默认端口映射 | 备注 |
|---|---|---|---|
| `postgres` | `docker.io/postgres:18` | `54321:5432` | `wal_level=logical`，库名 `electric` |
| `electric` | `docker.io/electricsql/electric:1.7.12` | `3030:3000` | 依赖 postgres 健康检查 |
| `minio` | `docker.io/minio/minio:latest` | `9000:9000`、`9001:9001` | S3 模拟 |
| `minio-setup` | `docker.io/minio/mc:latest` | — | 建 `${S3_ARTIFACTS_BUCKET:-riptide-artifacts}` 桶后退出 |
| `durable-streams` | `humanlayer/durable-streams-server:0.3.0-cebb50e` | `8642:4437` | 绑定 `0.0.0.0:4437`，`DS_STORAGE__MODE=file-fast` |
| `redis` | `docker.io/redis:7-alpine` | `7100:6379` | `--appendonly yes` |

默认口令：`DEVSTACK_POSTGRES_PASSWORD` 回落 `password`，`S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` 回落 `minioadmin`。README 警告：把该 compose 文件当自托管起点时，必须先改这些默认口令。

## 5. 命令面

根 `package.json` 关键脚本：

```
devstack      = bun apps/devstack/src/cli.ts
riptide       = bun run --parallel caddy riptide:dev
riptide:dev   = turbo run dev --filter @humanlayer/riptide-daemon --filter @humanlayer/riptide-api --filter @humanlayer/riptide-electric-proxy --filter @humanlayer/riptide-ui --filter @humanlayer/riptide-cloud --env-mode=loose
riptide:headless = bun run --parallel caddy riptide:headless:dev
check         = typecheck + quality + check:sentry-closures + check:zod
quality       = oxlint apps packages contracts && oxfmt --check
test          = test:ci:unit 与 test:local:services
engines.node  = >=24
```

`apps/devstack/src/cli.ts` 暴露的子命令：`sync`（协调当前 worktree 栈，生成 Caddy 路由）、`down`、`reallocate`（重新探测并持久化端口）、`status`、`set-local-org`（配置种子用的默认本地组织）。通用参数：`--stack`、`--global-stacks`、`--repo-root`、`--json`。默认 registry 路径 `~/.humanlayer/dev/default.json`；未配置栈时报 `No stack configured for <path>. Run \`bun --bun run devstack sync\` first`。

## 6. 安装前提与贡献门禁

README 与 CONTRIBUTING 一致要求：需要 Bun 和 Docker；改 `apps/riptide-native` 另需 Rust。首次步骤为 `bun install`、`cp .env.example .env`、`bun --bun run typecheck`、`bun run test`。

事实性不一致：2026-12-13 核对时，仓库根目录不存在 `.env.example`（GitHub contents API 返回 404），而 README 与 CONTRIBUTING 都要求 `cp .env.example .env`。

贡献门禁（CONTRIBUTING「Getting vouched」）：

- 使用 [Vouch](https://github.com/mitchellh/vouch)，名单在 `.github/VOUCHED.td`；机器人会关闭不在名单上作者发起的 PR。
- 获得 vouch 的路径：在 Claude Code 里装仓库自带的 RPI 插件（`/plugin marketplace add ./apps/riptide-rpi-claude-plugin`、`/plugin install riptide-rpi@humanlayer-riptide-rpi`），用 `/rpi:create-design-discussion` 就目标改动写设计讨论，把每个开放问题答成「Resolved Design Questions」，再提 contribution proposal；维护者评论 `!vouch` 后入名单。
- 已开 PR 被机器人关掉时可重开并评论 `/recheck`；被 vouch 只代表可开 PR，不跳过审查。
- 环境与外部服务：README 写明从源码构建不向外部发送数据——`A build from source sends nothing to us: Sentry, PostHog, and the WorkOS client ID come from env, and stay off when unset.`；`apps/devstack/src/cli.ts` 侧存在 `WorkOSResourcesLive`、`workOSClientFromEnv` 与 `set-local-org --workos-org-id`，说明本地栈的组织种子也依赖 WorkOS 组织标识。

自托管定位（`.claude/skills/self-host-humanlayer/SKILL.md`）：`This is a reference, not a supported deploy path.` 副本取自私有部署仓 commit `db59229ad04c541cb080fd59695040a1e3f5b727`（2026-11-13），所有密钥与 HumanLayer 专有值替换为 `PLACEHOLDER_<NAME>_PLACEHOLDER`；需要自备 AWS 账号、Route53 hosted zone（`core:dnsZone`）与 Pulumi 组织，区域假设 `us-east-1`。

## 7. 发布物与命名沿革

- GitHub release 全部为 nightly，最新一条 `nightly-0.1.0-nightly-20260227142452`（2026-02-27T14:32:06Z）；此前各条同为 `nightly-0.1.0-nightly-<时间戳>` 形式，未见 `codelayer` 前缀的 tag。
- 内部代号 riptide 贯穿包名与脚本名（`@humanlayer/riptide-*`）。
- npm 上相关包（2026-12-13 查询）：
  - `@humanlayer/cli` `0.40.7`，描述 `HumanLayer CLI — daemon management and authentication`，最后发布 `2026-11-14`
  - `humanlayer` `0.17.2-npm`，描述 `HumanLayer, but on your command-line.`，最后发布 `2025-11-25`
  - `@humanlayer/sdk` `0.7.9`，描述 `typescript client for humanlayer.dev`，最后发布 `2026-01-05`
  - `@humanlayer/codelayer` `0.0.89`，描述 `AgentLayer's reference coding agent — a multi-provider CLI (@humanlayer/codelayer) built on agentlayer-core and agentlayer-filesystem`，最后发布 `2026-10-03`；该包不是本仓依赖，本仓根 `package.json` 未引用 `codelayer`。

## 8. Remote Daemon 安装路径（`apps/docs/guide/remote-daemons.md`）

```bash
npm install -g @humanlayer/cli@latest
humanlayer --help
humanlayer login          # 交互式；beta 加 --beta
humanlayer daemon launch
```

- 登录会打印验证 URL 与 user code，完成认证后选定组织；凭据写入 `~/.humanlayer/riptide/`（生产与 beta 分开存文件），含 refresh token，daemon 重启或主机重启后仍可用（前提是同一用户、目录完好）；删除该目录或 `humanlayer logout` 后需重新登录。
- 无交互场景改用 launch token：在 `app.humanlayer.com` 的 **Settings -> Daemons** 生成，命令为 `humanlayer daemon launch --launch-token <TOKEN>`。launch token 短暂有效，只换取当前 daemon 进程的凭据，进程重启需新 token，因此不能配 systemd 自动重启。
- 常驻服务（仅适配 `humanlayer login`）写 `~/.config/systemd/user/humanlayer-daemon.service`：

```ini
[Unit]
Description=HumanLayer daemon
Wants=network-online.target
After=network-online.target

[Service]
Type=simple
ExecStart=/absolute/path/to/humanlayer daemon launch
Restart=on-failure
RestartSec=5
TimeoutStopSec=60

[Install]
WantedBy=default.target
```

- daemon 与 agent 继承该服务的 `PATH`；若 `claude`、`codex` 不在 systemd 用户默认路径内，需在 `[Service]` 加 `Environment` 行写全路径。
- 容器场景：设 `HUMANLAYER_RIPTIDE_HOME` 指向挂载目录，让 login 与 daemon 共用同一环境与卷，否则重建容器会丢凭据。
- `apps/docs/guide/local-daemon.md`：桌面端可在 **Settings -> Hosts -> Advanced** 关闭本机 daemon，改由远程主机执行；关闭会停掉本机 daemon 及其活动会话，浏览器端不提供该开关。

## 9. 本机 WSL2 环境探测（2026-12-13）

| 工具 | 结果 |
|---|---|
| `bun` | `/home/cpf/.bun/bin/bun`，`1.4.5` |
| `docker` | `/usr/bin/docker`，`Docker version 29.4.1, build 055a478` |
| `docker compose` | `Docker Compose version v5.1.3` |
| `node` | `/home/cpf/.local/bin/node` |
| `npm` | `/home/cpf/.local/bin/npm` |
| `rustc` / `cargo` | `/home/cpf/.cargo/bin/rustc`、`/home/cpf/.cargo/bin/cargo` |
| `docker info` | `Failed to initialize: protocol not available`（引擎未启动） |

结论：Rust、Bun、Docker 客户端齐备，唯一缺口是 Docker 引擎；macOS 桌面端在 WSL 不可用，可用形态是 daemon + CLI + Windows 浏览器访问 Web UI。

## 10. 未核实项

- 未逐行读 `apps/riptide-daemon/src/agents`，因此未确认 daemon 底层是否提供通用 ACP 或自定义 CLI 扩展口；官方文档只列 Claude Code、Codex、OpenCode、Pi。
- 未在本机实际执行 `@humanlayer/cli` 安装、`humanlayer login` 或 `devstack sync`。
