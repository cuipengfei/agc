# OpenCode TUI 外壳 + OMP ACP 内核：opencode-acp-client main 安装、uv-bun 追踪与插件边界

> Sources: 本机命令输出（`bun add -g --trust git+https://github.com/pi-is314/opencode-acp-client.git`、`oc-acp-client --version`、`uv-bun --check`、`bun test /home/cpf/.local/bin/uv-bun-regression.test.js`）；`pi-is314/opencode-acp-client` `main` `b93737b` 源码；`npm-check-updates@23.1.1` `build/index.js`；`anomalyco/opencode` 配置与 TUI 插件加载源码；本机 `omp/19.8.14` 与 `oc-acp-client` 无头协议输出；2026-12-25
> Raw: [OpenCode TUI 外壳 + OMP ACP 内核安装与接入记录](../../raw/opencode/2026-12-25-opencode-acp-client-main-install-uv-bun-and-omp-wiring.md); [OMP mcp.acpServers 源码核验与 omp acp 实跑记录](../../raw/omp/2026-12-24-omp-acp-mcp-acpservers-and-bridge-smoke.md)
> Updated: 2026-12-25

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
- 落后时在 `--up` 模式下执行 `bun add -g --trust --force git+https://github.com/pi-is314/opencode-acp-client.git`，并再次校验 `bun.lock` 中的新 SHA。
- 仅在 `oc-acp-client service status` 退出码为 `0` 且输出不是 `stopped` 时执行 `oc-acp-client service restart`。日常使用 `--standalone` 不启动常驻服务，因此不会触发重启。
- 失败分支包括 `gh` 查询失败、JSON/SHA 校验失败、`bun add -g` 失败、安装后 SHA 未更新、`service status` 非零退出或 `service restart` 失败。

验证输出：

```text
$ bun test /home/cpf/.local/bin/uv-bun-regression.test.js
17 pass
0 fail
Ran 17 tests across 1 file. [1231.00ms]
```

`uv-bun --check` 第 1 层实测输出 `opencode-acp-client (main): already latest (b93737b), skip`。

长期策略是继续沿 `main` 分支更新，不等待 npm 正式版，也不切回 npm 渠道。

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

## 证据边界

以上内容来自本机命令输出与源码直读。尚未实测全屏交互式 `oc-acp-client --standalone -- omp acp` 的流式渲染、工具卡片、权限弹窗、`elicitation` 表单、退出后续接，以及 `context7`、`graphify`、`search-exa` 在更长等待或 `/mcp reload` 后的工具暴露和 Herdr 窗格内两侧状态上报的实际覆盖情况。

## See Also

- [OpenCode v2 作为 ACP 客户端：外部桥接与三家 Provider 插件机制对照](opencode-v2-acp-clients-and-provider-plugins.md) — 三条 ACP 接入路线选型、版本分界与同名仓库消歧
- [OMP ACP Server 模式（omp acp）：协议边界、能力留存与斜杠命令裁剪](../omp/omp-acp-server-mode-capabilities-and-limits.md) — `omp acp` 服务端能力边界、五处收窄与内置命令三分表
- [OpenCode V2 迁移：发布、破坏变更与本机兼容性](opencode-v2-migration.md) — OpenCode v2 配置模型与插件迁移背景
- [OMP Git 插件升级与本地筛选](../omp-tips/omp-git-plugin-updates.md) — 另一套 `~/.omp/plugins` 下的 OMP 插件更新机制
