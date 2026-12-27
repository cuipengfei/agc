# OpenCode TUI 外壳 + OMP ACP 内核：opencode-acp-client main 安装、uv-bun 追踪与插件边界

> Sources: 本机命令输出（`bun add -g --trust git+https://github.com/pi-is314/opencode-acp-client.git`、`oc-acp-client --version`、`uv-bun --check`、`bun test /home/cpf/.local/bin/uv-bun-regression.test.js`）；`pi-is314/opencode-acp-client` `main` `b93737b` 源码；`npm-check-updates@23.1.1` `build/index.js`；`anomalyco/opencode` 配置与 TUI 插件加载源码；本机 `omp/19.8.14` 与 `oc-acp-client` 无头协议输出与全屏实机进程/内存采样、`mcp_ide-tools_eval` 及 `createMCPManager` 实测；2026-12-25；Bun `bun-v1.5.0` 源码、隔离实验与宿主机 ACP 升级实测，2026-12-27
> Raw: [OpenCode TUI 外壳 + OMP ACP 内核安装与接入记录](../../raw/opencode/2026-12-25-opencode-acp-client-main-install-uv-bun-and-omp-wiring.md); [OMP mcp.acpServers 源码核验与 omp acp 实跑记录](../../raw/omp/2026-12-24-omp-acp-mcp-acpservers-and-bridge-smoke.md); [OpenCode v2 TUI + OMP ACP 实机运行拓扑、资源账单、轻量裁剪与界面行为实录](../../raw/opencode/2026-12-25-opencode-tui-omp-acp-live-runtime-and-trimming.md); [OMP ACP 实机交互边界与 Context7 HTTP 迁移实录](../../raw/omp/2026-12-25-omp-acp-live-boundaries-and-context7-http.md); [Bun GitHub 依赖重解析与 ACP 真机升级](../../raw/opencode/2026-12-27-bun-github-update-and-acp-dogfood.md)
> Updated: 2026-12-27

## 概览

目标是用 OpenCode v2 的终端界面当外壳，本机 OMP（模型、配置、工具循环、skills 与原生会话存储）当内核，通过 `pi-is314/opencode-acp-client` 桥接两边。本机当前组合为 `opencode v2.6.7`、`omp/19.8.14`、`opencode-acp-client` `main` `b93737b`。

## 安装：从 `main` 分支而非 npm

npm 上 `0.4.0-rc.0` 发布于 `2026-12-15`，早于 OpenCode `v2.6.0+` 的标签页状态隔离变更；项目在 `2026-12-22` 合并 PR `#42`（提交 `05c07b7d`、`e15a8fbc`，合并提交 `ac40fc7a`），并在 `2026-12-24` 的 `b93737b6` 对齐 `opencode v2.6.7`。本机安装命令与实际输出：

```text
$ bun add -g --trust git+https://github.com/pi-is314/opencode-acp-client.git
installed opencode-acp-client@github:pi-is314/opencode-acp-client#b93737b with binaries:
 - opencode-acp-client
 - oc-acp-client
110 packages installed [134.03s]
Saved lockfile
```

安装后 `dist/index.js` 已生成，`oc-acp-client --version` 输出 `opencode-acp-client 0.4.0-rc.0`。`~/.bun/install/global/package.json` 将该包记入依赖与 `trustedDependencies`，`bun.lock` 记录解析为 `opencode-acp-client@github:pi-is314/opencode-acp-client#b93737b`（完整 SHA `b93737b601b58fd3f54275b9fa0a3ffbde494b10`），带 `"hasInstallScript": true`。

## 保持最新：`uv-bun` 的 `ncu -g` 排除与 `main` SHA 追踪

`npm-check-updates` 的 `mr()` 只在依赖 spec 带合法 semver 分支范围时进入 Git tag 查询路径；裸 `git+https://...` 的 `branch` 为空，`mr()` 返回 `false`。本次实际运行 `ncu -g` 与 `ncu -g -x opencode-acp-client` 的快照均没有列出 `opencode-acp-client`（只列出 `backpass` 与 `oh-my-codex`），`uv-bun` 仍在第 1 层固定使用 `ncu(["-g", "-x", "opencode-acp-client"])`，防止后续 `ncu` 变化输出 `bun add -g opencode-acp-client@<registry版本>` 并由脚本原样执行，覆盖 `main` 安装。

新增的 `opencodeAcpClientMain()` 读取 `/home/cpf/.bun/install/global/bun.lock`，按正则 `/opencode-acp-client@github:pi-is314\/opencode-acp-client#([0-9a-f]{7,40})/` 取本机 commit 前缀，与 `gh api repos/pi-is314/opencode-acp-client/commits/main` 的 `sha` 对比：

- 一致时输出 `opencode-acp-client (main): already latest (b93737b), skip`。
- 2026-12-25 的实现：落后时在 `--up` 模式下执行 `bun add -g --trust --force git+https://github.com/pi-is314/opencode-acp-client.git`，并再次校验 `bun.lock` 中的新 SHA。

> **Status: Outdated** (2026-12-27)
> Bun `1.5.0` 对声明未变的已锁 GitHub 依赖复用旧解析；隔离复现中，带 `--force` 的 `bun add` 退出成功、重装 158 个包，锁仍是 `26b3dd4`。首次安装命令不变，已安装后的更新改见下节。

- 仅在 `oc-acp-client service status` 退出码为 `0` 且输出不是 `stopped` 时执行 `oc-acp-client service restart`。日常使用 `--standalone` 不启动常驻服务，因此不会触发重启。
- 失败分支包括 `gh` 查询失败、JSON/SHA 校验失败、更新命令失败、安装后 SHA 未更新、`service status` 非零退出或 `service restart` 失败。

验证输出：

```text
$ bun test /home/cpf/.local/bin/uv-bun-regression.test.js
17 pass
0 fail
Ran 17 tests across 1 file. [1231.00ms]
```

`uv-bun --check` 第 1 层实测输出 `opencode-acp-client (main): already latest (b93737b), skip`。

长期策略是继续沿 `main` 分支更新，不等待 npm 正式版，也不切回 npm 渠道。

### 现行更新路径（2026-12-27）

已安装的浮动 GitHub 依赖用 `bun update -g --trust opencode-acp-client` 重解析，依赖声明仍是不带 `#SHA` 的仓库 URL。固定 SHA 的 `bun add` 会改写声明；本机只在 `bun.lock` 记录解析后的提交。

脚本先用 `gh api` 查询 `main`，再给 Bun 更新子进程指定临时回环 `GITHUB_API_URL`，将该仓库的 tarball 请求 `302` 到 `codeload.github.com` 的精确提交，避免原 Bun GitHub API 请求使用匿名配额。更新后重新读取锁并与目标 SHA 比对。隔离实验对原 API 注入 `403`，重定向版本不命中该端点；第二次运行已追平并跳过。

宿主机完整 `--up` 退出 `0`，ACP 客户端从 `261cc8b` 升到 `682f9a1`，安装输出为 `1 package installed`，依赖声明不变。服务原先为 `stopped`，真机未触发重启；运行中服务分支由回归测试覆盖。此收据早于后来的 `mise` 迁移和模块拆分。统一更新入口与验收见 [uv-bun 总览](../agent-tooling/uv-bun-orchestration-and-verification.md)。

## 运行形态：默认后台 `service` 与 `--standalone`

默认命令 `oc-acp-client -- omp acp` 会进入 `attachThroughService`，由后台 `service` 托管桥接与 `omp acp` 子进程，并输出：

```text
  bridge for ${identity.name} is running in the background at ${url}
  (it outlives this terminal; `oc-acp-client service status` lists it, `oc-acp-client service stop` stops it)
```

此时在 TUI 内 `/quit` 或关闭终端，只退出界面，后台 `service` 与 `omp acp` 继续运行，须用 `oc-acp-client service stop` 停止。`--standalone` 的运行日志与行为为：

```ts
if (args.standalone) {
  log('[bridge] --standalone: this process owns the bridge; it ends when the TUI does');
}
```

`--standalone` 跳过 `attachThroughService`，桥接与 `omp acp` 随当前 TUI 进程结束而退出。日常采用 `oc-acp-client --standalone -- omp acp`，不保留常驻后台进程；`service set disabled true` 会在服务未运行时拒绝自动拉起并提示手动 `oc-acp-client service start` 或 `oc-acp-client service unset disabled`。

桥接服务配置键共 8 个（`src/service-config.ts`）：

| 配置键 | 存储位置 | 作用 |
|---|---|---|
| `disabled` | `config/service.json` | 禁止自动拉起后台服务 |
| `hostname` | `config/service.json` | 桥接监听绑定地址，默认 `127.0.0.1` |
| `port` | `config/service.json` | 首个 agent 桥接的固定端口 |
| `password` | `config/service.json` | 服务密码 |
| `cors` | `config/service.json` | 允许的 HTTP(S) origin 列表 |
| `env` | `config/service.json` | 注入桥接与后端 agent 的环境变量 |
| `ports` | `service-extras.json` | 按 agent 名固定端口 |
| `remote` | `service-extras.json` | 出站隧道与稳定路由配置 |

单人使用 TUI 时全部保持默认即可；会话记录由 OMP 写入 `~/.omp/agent/sessions/`，同一对话可用 `oc-acp-client -c` / `-s` 续接，也可在普通终端用 `omp --resume` 续接。

## OpenCode v2 配置与插件加载

### `cli.json` 与 `tui.json` 的边界

`anomalyco/opencode` 的 `packages/cli/src/config/migrate.ts:37-41` 在 `~/.config/opencode/cli.json` 存在时进入已有文件处理分支并返回；读取旧版 `tui.json` 的 `readJson` 位于该分支之后的第 100 行。因此本机存在 `cli.json` 时，`tui.json` 与 `tui.jsonc` 不会被读取。

### TUI 插件来源

`packages/tui/src/plugin/discovery.ts` 的 `discoverPluginTargets` 只保留 `~/.config/opencode/plugins/` 下的目录或指向目录的符号链接；`packages/tui/src/plugin/context.tsx:307-324` 合并三类来源：自动发现的插件目录、服务端插件清单中带 TUI feature 的插件、以及 `cli.json` 的 `plugins` 数组。本机 `cli.json` 的 `plugins` 为 `oh-my-openagent@5.1.108` 与 `./herdr-opencode`；`plugins/` 下自动发现的子目录为 `deprecated`、`orca-opencode-status-tui`、`tuios-agent-state`，单文件 `umans-status-tui.tsx`、`hello-world-tui.tsx` 不会被自动加载，`deprecated/*.ts` 没有 V2 TUI 入口。

| 插件 | 实际行为 | 与 `oc-acp-client` 的关系 |
|---|---|---|
| `oh-my-openagent@5.1.108` | `oh-my-openagent:tui` 的 `setup` 只弹一条 15 秒（`duration: 15000`）警告 toast，标题 `"Oh My OpenAgent on OpenCode 2"`，声明 agents、tools、hooks 不生效 | 不崩溃，不参与功能，仅启动提示干扰 |
| `./herdr-opencode` | 仅当 `HERDR_ENV === "1"` 且有 `HERDR_SOCKET_PATH`、`HERDR_PANE_ID` 时运行 | 在 Herdr 窗格内会上报状态；否则跳过 |
| `orca-opencode-status-tui` | 仅当 `ORCA_PANE_KEY` 存在时运行 | 不在 Orca 窗格内直接跳过 |
| `tuios-agent-state` | 仅当 `TUIOS_ENV === "1"` 或 `TUIOS_AGENT` 存在时运行 | 不在 TUIOS 内直接跳过 |

OMP 配置 `~/.omp/agent/config.yml` 的 `extensions` 列表包含 `/home/cpf/.omp/agent/extensions/herdr-omp-agent-state.ts`。在 Herdr 窗格内运行时会同时存在 OMP 扩展与 OpenCode 侧 `./herdr-opencode` 向同一 `HERDR_PANE_ID` 上报状态的可能，是否实际覆盖尚未实测。本次会话确认处理原则：出现冲突时去掉 OpenCode 侧上报插件，保留 OMP 侧。

## MCP：`mcp.acpServers` 恢复本地工具

本机 `omp/19.8.14` 通过 `mcp.acpServers` 白名单把磁盘配置中的具名 MCP server 加载进 `omp acp` 会话（`sources` 与源码摘录见 [OMP mcp.acpServers 源码核验与 omp acp 实跑记录](../../raw/omp/2026-12-24-omp-acp-mcp-acpservers-and-bridge-smoke.md)）。已在 `~/.omp/agent/config.yml` 写入 8 项：`context7`、`deep-wiki`、`search-exa`、`search-tavily`、`codegraph`、`grep-app-github`、`graphify`、`gemini-web`；同时在 `~/.omp/agent/mcp.json` 将 `headroom` 设为 `enabled: false`，14 个 server 中启用 8 个、禁用 6 个。

无头协议实测：

- `omp acp` 收到带 `mcpServers: []` 的 `session/new`，耗时 `4.40s` 返回 `sessionId`。
- `/mcp list` 列出 14 个 server，状态为 8 个 `enabled`、6 个 `disabled`。
- `/tools` 暴露磁盘配置加载的 `mcp__*` 工具，包括 `mcp__codegraph_explore`、`mcp__deep_wiki_*`、`mcp__gemini_web_*`、`mcp__grep_app_github_searchgithub`、`mcp__search_tavily_*`；`context7`、`graphify`、`search-exa` 在默认 `mcp.startupTimeoutMs: 250` 初始窗口的瞬时快照中尚未完成刷新。
- `oc-acp-client serve -- omp acp` 的 `/api/health` 返回 `200 {"healthy":true,"version":"2.6.7"}`，`/api/info` 的 `version` 为 `2.6.7`、`bridge` 为 `{"name":"opencode-acp-client","version":"0.4.0-rc.0"}`，`/api/command` 返回 `281` 条命令；结束后 `agent service status` 为 `stopped`，无残留 `omp acp` 或桥接进程。

### 已启用 MCP 的 HTTP 优先核查与 `context7` 迁移

对 `~/.omp/agent/mcp.json` 中 8 个启用项做传输核查：`deep-wiki`、`search-exa`、`search-tavily`、`grep-app-github`、`gemini-web` 5 项已是 `http`；`codegraph` 经 `codegraph serve --help` 确认仅支持 `stdio`；`graphify` 支持本地自托管 `--transport http`，但为避免无托管常驻 Python 进程保留 `stdio`；`context7` 从本地 `stdio`（`context7-mcp`）切为官方远程 HTTP 端点 `https://mcp.context7.com/mcp`，配 `"Authorization": "Bearer ${CONTEXT7_API_KEY}"`（由 `src/discovery/builtin.ts:139` 展开 `${VAR}`）。通过 OMP 原生 `createMCPManager`（仅 `allowedServers: ["context7"]` 并调用 `waitForPendingConnections()`）实测 `2.41s` 连上，返回 2 个工具（`mcp__context7_query_docs`、`mcp__context7_resolve_library_id`）且 `0` 个本地子进程。

## 实机运行拓扑、资源账单与轻量裁剪

在 Herdr `0.9.5` 窗格内全屏实跑 `oc-acp-client --standalone -- omp acp`（本机组合 `opencode v2.6.7`、`omp/19.8.14`、`agy 1.6.4`、`opencode-acp-client 0.4.0-rc.0` `main` `b93737b`，WSL2 `15.6 GiB` 内存、`8,192 MiB` Swap），实际进程链包含 4 层主干加 1 路旁路 helper：

- 主干：`opencode --server http://127.0.0.1:46453` → `oc-acp-client`（监听 `127.0.0.1:46453`）→ `omp acp`（监听 `127.0.0.1:46265` 暴露 18 个 `mcp_ide-tools_*` 工具）→ `agy acp --agent bridge --ide-mcp-port 46265`（拉起 `nc 127.0.0.1 46265` 回连 `omp acp`）。
- 旁路 helper：`opencode-acp-client/docs/DESKTOP-ISOLATION.zh.md` 声称 `--standalone` 不使用 helper，但实际安装的 `dist/index.js:3089-3093` 与 `dist/service-server.js:194-260`（`startLocalWebHelperOnce`）在 `--standalone` 下同样会预热 `opencode serve --hostname 127.0.0.1 --port 0 --cors oc-acp-client-helper://standalone`（采样监听 `127.0.0.1:45653`）。它只隔离 XDG state、data、cache 目录，仍共享 `/home/cpf/.config/opencode/`，会顺带拉起 OpenCode 侧本地 MCP（`context7-mcp`、`codegraph` 3 进程、`graphify-mcp`）。

### 实测资源账单（按 PSS 扣除共享库重复计算）

首次采样（运行约 6 分钟，`11` 进程、`197` 线程、`344` FD，总 PSS `1,780.8 MiB` 约 `1.74 GiB`、占 `15.6 GiB` 虚拟机的 `11.1%`，RSS `2,199.4 MiB`，CPU `85.1s`）：

| 分组 | 进程数 | 合计 PSS | 合计 RSS | 累计 CPU | 占比 |
|---|---:|---:|---:|---:|---:|
| 核心主干：`omp acp` + `agy acp` + `nc` | 3 | `816.9 MiB` | `973.9 MiB` | `21.3s` | `45.9%` |
| 必要外壳：`opencode` TUI + `oc-acp-client` | 2 | `313.1 MiB` | `384.4 MiB` | `21.3s` | `17.6%` |
| 旁路 helper：`opencode serve` + 本地 MCP | 6 | `651.0 MiB` | `841.1 MiB` | `42.4s` | `36.6%` |

桥接进程 `oc-acp-client` 6 分钟累计 CPU 仅 `1.2s`，本地转发开销在毫秒级；旁路 helper 组占 `964.1 MiB` 额外开销的 `67.5%`。退回再 `-s` 重连后的第二次采样为 `12` 进程、总 PSS `1,836.0 MiB`（RSS `2,300.8 MiB`），其中 helper 组 `657.1 MiB`（`35.8%`），且 `omp acp` 与 `opencode serve` 下同时跑了两个重复的 `context7-mcp`（`59.0 MiB` 与 `59.5 MiB`）。作为参照，同机直接运行的 3 个原生 `omp` 实例 PSS 在 `923.4–1,322.1 MiB`（38 分钟老实例的 `omp` 本体占 `1,042.1 MiB`）。

### 轻量裁剪：路线 A 与路线 B 取舍

| 路线 | 命令形态 | `/quit` 是否回收 `omp acp` | 进程形态与取舍 |
|---|---|---|---|
| 路线 A（`service` 隔离） | `OPENCODE_ACP_CLIENT_HELPER_CONFIG=<空目录>` + `service` 模式 | 否，后台 `serve --service`、helper 与 `omp acp` 均驻留，须运行 `oc-acp-client service stop` | 前台启动器 `dist/index.js:2608` 保持存活至 TUI 关闭，单窗 8 进程，N 窗 `6 + 2N` 进程；该环境变量仅在 `service` 模式生效（`dist/service-server.js:776`），且在 `dist/server.js:27-29,1865-1875` 同时改写 `opencodeConfigBase()` 并激活 `isSandboxConfigRoute` |
| 路线 B（无 helper 单次模式） | `oc-acp-client --standalone --opencode-bin /bin/false -s <id>` | 是，`dist/acp/client.js:254,957` 发 `SIGTERM`（退出码 `143`，兜底 `SIGKILL`），实测零残留 | 跳过 `opencode serve` 与 OpenCode 侧全部本地 MCP；按 `dist/server.js:694-710,1930-1938`，仅 `/api/fs/read/*`、`/api/fs/list`、`/api/fs/find`、`/api/experimental/fs/write`、`/api/experimental/fs/watch`、`/api/pty/*`、`/api/experimental/persistent-pty/*` 返回 `503`，核心对话、模型与 OMP 工具不受影响 |

在「只把 OpenCode TUI 当外壳、要求 `/quit` 立刻释放 `omp` 进程」的条件下采用路线 B。实机验证 `oc-acp-client --standalone --opencode-bin /bin/false -s ses_d573680ffffel8dtlz4HXBSBmO`：`6` 进程、`146` 线程、`226` FD，总 PSS `1,427.8 MiB`（RSS `1,561.6 MiB`），`0` 个 `opencode serve` 进程（含 `oc-acp-client` `70.8 MiB`、`opencode` TUI `226.3 MiB`、`omp acp` `679.7 MiB`、`agy acp` `358.0 MiB`、`nc` `0.5 MiB` 及改配置前残留的旧 `context7-mcp` `92.5 MiB`；重载或重启后为 `5` 进程）。

## 实机界面行为：`eval` 工具卡片与 `2.8M (279%)` 上下文表盘

- **`eval` 工具与卡片映射**：在路线 B 下实跑 `mcp_ide-tools_eval`（JS 模式），8 个 MCP prelude 命名空间均正常返回 `object`。OMP 的 `acp-event-mapper.ts:174-175,605-607` 将 `eval` 标为 `kind: "execute"`，`oc-acp-client` 的 `dist/translate/events.js:2018-2088` 与 `:1753` 将其映射到原生 `shell` 卡片并合成 `command` 字段，呈现为 `shell` 卡片并非通用卡片（`genericToolSummary`）。
- **侧栏上下文表盘显示 `2.8M (279%)`**：多工具大轮次结束后，OMP JSONL 记录真实 `usage.contextTokens` 为 `470,858`（L608）至 `477,303`（L621），仅占 `1,000,000` 上限的约 `47.7%`，且 `omp acp` 已在 `acp-agent.ts:3240-3245` 发出准确的 `usage_update`。但 `antigravity-cli/host.ts` 把同一轮两次计费批次（L602 `1,384,650` + L608 `1,406,060` = `2,790,710`）记入 `PromptResponse.usage`（`acp-agent.ts:3291`）。`oc-acp-client` 在 `dist/translate/events.js:923-929` 与 `817-821` 刻意选择：会话一旦收到 `PromptResponse.usage` 就切入 `usageDialect = 'prompt'`，此后忽略 `usage_update` 而把整轮账单送入 `session.step.ended.tokens`，避免第三方用量插件（如 CacheHit、Timeline）漏算重型轮次，代价是侧栏按 `2,790,710 / 1,000,000 = 279.07%` 临时显示 `2.8M (279%)`。随后的零工具纯文字回复发完后，实机确认表盘立刻回跳至约 `480K (48%)`。

## 证据边界

以上内容来自本机命令输出、实时进程/内存采样与源码直读。全屏交互式 `oc-acp-client --standalone -- omp acp` 的流式渲染、`eval` 工具卡片、`context7` 远程 HTTP 工具暴露、路线 B 裁剪、`/quit` 退出与 `-s` 续接以及上下文表盘回跳已完成实机验证；仍未实测项包括：权限弹窗、`elicitation` 表单、Herdr 窗格内两侧状态上报的实际覆盖情况、多窗 `service` 模式下 `omp acp` 是否复用 `agy acp` 进程，以及 `OPENCODE_ACP_CLIENT_HELPER_CONFIG` 对 OpenCode TUI 主题与键位读取的连带影响。

## See Also

- [OpenCode v2 作为 ACP 客户端：外部桥接与三家 Provider 插件机制对照](opencode-v2-acp-clients-and-provider-plugins.md) — 三条 ACP 接入路线选型、版本分界与同名仓库消歧
- [OMP ACP Server 模式（omp acp）：协议边界、能力留存与斜杠命令裁剪](../omp/omp-acp-server-mode-capabilities-and-limits.md) — `omp acp` 服务端能力边界、五处收窄与内置命令三分表
- [OpenCode V2 迁移：发布、破坏变更与本机兼容性](opencode-v2-migration.md) — OpenCode v2 配置模型与插件迁移背景
- [OMP Git 插件升级与本地筛选](../omp-tips/omp-git-plugin-updates.md) — 另一套 `~/.omp/plugins` 下的 OMP 插件更新机制
