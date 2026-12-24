# OpenCode TUI 外壳 + OMP ACP 内核：opencode-acp-client main 安装、uv-bun 追踪与插件边界

> Source: 本机命令输出（`bun add -g --trust git+https://github.com/pi-is314/opencode-acp-client.git`、`oc-acp-client --version`、`uv-bun --check`、`bun test /home/cpf/.local/bin/uv-bun-regression.test.js`）；`pi-is314/opencode-acp-client` `main` `b93737b` 源码与 `npm-check-updates@23.1.1` `build/index.js`；`anomalyco/opencode` 配置与 TUI 插件加载源码；本机 `omp/19.8.14` 与 `oc-acp-client` 无头协议输出；2026-12-25 整理
> Collected: 2026-12-25
> Published: Unknown

验证级别：`[RUN]` = 本机执行并记录输出；`[SRC]` = 源码直读；`[DECISION]` = 本次会话确认；`[UNVERIFIED]` = 已知存在但未实测。

## 1. 安装与版本分界 `[RUN]`

- npm 上 `0.4.0-rc.0` 发布于 `2026-12-15`，早于 OpenCode `v2.6.0+` 的标签页状态隔离变更；`pi-is314/opencode-acp-client` 在 `2026-12-22` 合并 PR `#42`（提交 `05c07b7d`、`e15a8fbc`，合并提交 `ac40fc7a`），并在 `2026-12-24` 的 `b93737b6` 对齐 `opencode v2.6.7`。因此本机安装采用 Git `main` 分支。
- 安装命令与实际输出：

```text
$ bun add -g --trust git+https://github.com/pi-is314/opencode-acp-client.git
installed opencode-acp-client@github:pi-is314/opencode-acp-client#b93737b with binaries:
 - opencode-acp-client
 - oc-acp-client
110 packages installed [134.03s]
Saved lockfile
```

- 安装后 `dist/index.js` 已生成并可执行，`oc-acp-client --version` 输出 `opencode-acp-client 0.4.0-rc.0`。
- `/home/cpf/.bun/install/global/package.json` 记录依赖 `"opencode-acp-client": "git+https://github.com/pi-is314/opencode-acp-client.git"`，并将其列入 `trustedDependencies`。
- `/home/cpf/.bun/install/global/bun.lock` 记录解析结果 `opencode-acp-client@github:pi-is314/opencode-acp-client#b93737b`（完整 SHA `b93737b601b58fd3f54275b9fa0a3ffbde494b10`），带 `"hasInstallScript": true` 与两个 bin：`opencode-acp-client`、`oc-acp-client`。
- 包内 `scripts/prepare.mjs` 的作用是：存在 `dist/index.js` 时直接跳过，否则在缺少 TypeScript 时调用 `npm install --no-save --no-audit --no-fund typescript @types/node` 并运行本地 `tsc` 生成 `dist/index.js`，随后设置可执行位。

## 2. `uv-bun` 中的 `ncu -g` 排除与 `main` SHA 追踪 `[SRC]` `[RUN]`

### `npm-check-updates` 的 Git URL 判定 `[SRC]`

`/home/cpf/.bun/install/global/node_modules/npm-check-updates/build/index.js`：

```js
mr = (e) => {
	if (!e) return !1;
	let t = null;
	try {
		t = (0, Tn.default)(e);
	} catch {}
	if (!t || !t.branch) return !1;
	let n = decodeURIComponent(t.branch).replace(/^semver:/, "");
	return !!K.default.validRange(n);
}
```

裸 `git+https://github.com/pi-is314/opencode-acp-client.git` 没有 `#` 分支片段，`t.branch` 为空，`mr()` 返回 `false`，不会走 Git tag 查询分支。本次实际运行 `ncu -g` 与 `ncu -g -x opencode-acp-client` 的输出快照均只有：

```text
 backpass     0.1.47  →  0.1.48
 oh-my-codex  0.28.6  →  0.28.7
```

`uv-bun` 仍在 `globalPackages()` 中固定使用 `ncu(["-g", "-x", "opencode-acp-client"])`，防止 `ncu` 后续版本变化把该包输出成 `bun add -g opencode-acp-client@<registry版本>`，被第 1 层的 `run("bash", ["-c", command])` 原样执行后覆盖 `main` 安装。

### `/home/cpf/.local/bin/uv-bun` 的 `opencodeAcpClientMain()` `[SRC]`

- 读取 `/home/cpf/.bun/install/global/bun.lock`，用正则 `/opencode-acp-client@github:pi-is314\/opencode-acp-client#([0-9a-f]{7,40})/` 提取本机 commit 前缀。
- 通过 `ghApi("repos/pi-is314/opencode-acp-client/commits/main")` 取得远端 `sha`，与本地前缀比较。
- 已一致时输出：`opencode-acp-client (main): already latest (b93737b), skip`。
- 落后时在 `--up` 模式下执行 `bun add -g --trust --force git+https://github.com/pi-is314/opencode-acp-client.git`，并再次校验新 `bun.lock` 中的 commit 前缀。
- 升级完成后才运行 `oc-acp-client service status`；仅当退出码为 `0` 且输出不是 `stopped` 时执行 `oc-acp-client service restart`。日常使用 `--standalone` 时不启动常驻服务，因此不会触发重启。
- 失败分支：`gh` 查询失败、返回 JSON 解析失败、SHA 格式非法、`bun add -g` 失败、安装后 SHA 未更新、`service status` 非零退出或 `service restart` 失败，均通过 `fail(...)` 记录并以非零退出码结束该层检查。

### 本机验证输出 `[RUN]`

```text
$ bun test /home/cpf/.local/bin/uv-bun-regression.test.js
SUMMARY:
   17 pass
   0 fail
  Ran 17 tests across 1 file. [1231.00ms]
```

`uv-bun --check` 第 1 层实际输出：

```text
== [1/10] global packages (ncu -g) ==
checking global packages...
   backpass     0.1.47  →  0.1.48
   oh-my-codex  0.28.6  →  0.28.7
  upgrade: ncu -g (then bun add -g pkg@ver from its output) && bun pm trust --all -g
  opencode-acp-client (main): already latest (b93737b), skip
```

## 3. 运行形态：默认后台 `service` 与 `--standalone` `[SRC]`

- 默认命令 `oc-acp-client -- omp acp` 在满足 `args.launch && args.agentCommand && !args.noService && !alreadyAttached && !attachedUrl && !args.standalone` 时走 `attachThroughService`，由后台 `service` 托管 `BridgeServer` 与 `omp acp` 子进程。
- `attachThroughService` 会输出：

```text
  bridge for ${identity.name} is running in the background at ${url}
  (it outlives this terminal; `oc-acp-client service status` lists it, `oc-acp-client service stop` stops it)
```

- `--standalone` 在 `src/index.ts:3405-3407` 的日志与行为：

```ts
  if (args.standalone) {
    log('[bridge] --standalone: this process owns the bridge; it ends when the TUI does');
  }
```

- `--standalone` 跳过 `attachThroughService`，在当前进程内运行桥接；TUI 退出、`/quit` 或终端关闭时桥接与 `omp acp` 子进程一并结束。
- `service set disabled true` 时，若 `findService()` 为空，`attachThroughService` 会报错并提示手动 `oc-acp-client service start` 或 `oc-acp-client service unset disabled`。
- 服务配置键 `[SRC]`（`src/service-config.ts`）：

```ts
export const SERVICE_CONFIG_KEYS = [
  'disabled',
  'hostname',
  'port',
  'ports',
  'password',
  'cors',
  'env',
  'remote',
] as const;
```

  - `config/service.json` 保存 `disabled`、`hostname`、`port`、`password`、`cors`、`env` 等上游键；默认监听 `127.0.0.1`。
  - `service-extras.json` 保存本工具扩展项 `ports` 与 `remote` 的扩展形态。
  - 常用命令：`oc-acp-client service get|set|unset <key>`，其中 `env` 使用 `service set env NAME --env-value VALUE`。

## 4. OpenCode v2 界面配置与插件加载 `[SRC]`

### `cli.json` 与 `tui.json` 的加载边界

`anomalyco/opencode` 的 `packages/cli/src/config/migrate.ts:37-41`：

```ts
  if (yield* fs.exists(input.file)) {
    const text = yield* fs.readFileString(input.file)
    const errors: ParseError[] = []
    const value: any = parse(text, errors, { allowTrailingComma: true })
    if (errors.length) return
    const config = Option.getOrUndefined(decodeRecord(value))
    if (config === undefined) return
```

存在 `~/.config/opencode/cli.json` 时进入已有文件处理分支并返回；读取旧版 `tui.json` 的 `readJson` 位于该分支之后的第 100 行，因此不会被读取。本机 `~/.config/opencode/` 下同时存在 `cli.json`、`tui.json` 与 `tui.jsonc`。

### TUI 插件发现规则

`packages/tui/src/plugin/discovery.ts:24-52` 的 `discoverPluginTargets` 只保留目录或指向目录的符号链接：

```ts
entries
  .filter((entry) => entry.isDirectory() || entry.isSymbolicLink())
  .sort((a, b) => a.name.localeCompare(b.name))
  .map(async (entry) => {
    const plugin = path.join(directory, entry.name)
    const isDirectory = ...
    if (!isDirectory) return undefined
    return plugin
  })
```

`packages/tui/src/plugin/context.tsx:307-324` 将三类来源合并：`props.directories` 自动发现的插件目录、服务端插件清单中带 TUI feature 的插件、以及 `config.data.plugins` 数组。本机 `~/.config/opencode/cli.json` 的 `plugins` 为：

```json
{
  "plugins": [
    "oh-my-openagent@5.1.108",
    "./herdr-opencode"
  ]
}
```

`~/.config/opencode/plugins/` 下被自动发现的子目录为 `deprecated`、`orca-opencode-status-tui`、`tuios-agent-state`；`umans-status-tui.tsx`、`hello-world-tui.tsx` 等单文件不在目录自动发现范围内，`deprecated/*.ts` 没有 V2 TUI 入口。

### 各已加载 TUI 插件行为

- `oh-my-openagent@5.1.108`：`oh-my-opencode/dist/tui.js` 中 `opencode-v2/tui-entry.ts` 的 `id` 为 `oh-my-openagent:tui`，`setup(context)` 只调用 `showOpenCodeV2Notice(context)`；提示标题 `"Oh My OpenAgent on OpenCode 2"`，正文 `"OpenCode 2 support is limited: the plugin loads, but its agents, tools and hooks are not active here."`，`duration: 15000`（15 秒）。
- `./herdr-opencode` 转发 `herdr-tui-session.js`，入口 `tui(api)` 首行门控：

```js
if (process.env.HERDR_ENV !== "1" || !process.env.HERDR_SOCKET_PATH || !process.env.HERDR_PANE_ID) return;
```

  不在 Herdr 窗格内运行时直接跳过。
- `plugins/orca-opencode-status-tui/tui.js`：`setupOpenCode2Tui` 检查 `if (!process.env.ORCA_PANE_KEY) return noop;`，不在 Orca 窗格内直接跳过。
- `plugins/tuios-agent-state/tui.js`：`setup(ctx)` 检查 `if (process.env.TUIOS_ENV !== "1" && !process.env.TUIOS_AGENT) return;`，不在 TUIOS 内直接跳过。
- OMP 配置 `~/.omp/agent/config.yml` 的 `extensions` 列表含 `/home/cpf/.omp/agent/extensions/herdr-omp-agent-state.ts`。在 Herdr 窗格内运行 `oc-acp-client --standalone -- omp acp` 时，OMP 扩展与 OpenCode 侧 `./herdr-opencode` 可能同时向同一 `HERDR_PANE_ID` 上报状态；本次尚未在 Herdr 窗格内实测是否覆盖。

## 5. OMP `mcp.acpServers` 配置与无头冒烟 `[RUN]`

`~/.omp/agent/config.yml` 的 `mcp:` 段加入 `acpServers`，共 8 项：

```yaml
  acpServers:
    - context7
    - deep-wiki
    - search-exa
    - search-tavily
    - codegraph
    - grep-app-github
    - graphify
    - gemini-web
```

`~/.omp/agent/mcp.json` 共 14 个 MCP server，其中 `headroom` 的 `enabled` 改为 `false`；修改后启用 8 个，禁用 6 个（`sofa`、`chrome-devtools`、`context-mode`、`headroom`、`excalidraw`、`semgrep`）。

无头协议实测结果：

- `omp acp` 收到带 `mcpServers: []` 的 `session/new`，耗时 `4.40s` 返回 `sessionId`。
- `/mcp list` 列出 14 个 server，状态为 8 个 `enabled`、6 个 `disabled`。
- `/tools` 在该会话内暴露磁盘配置加载的 `mcp__*` 工具，包括 `mcp__codegraph_explore`、`mcp__deep_wiki_ask_wiki_question`、`mcp__deep_wiki_read_wiki_contents`、`mcp__deep_wiki_read_wiki_structure`、`mcp__gemini_web_*`、`mcp__grep_app_github_searchgithub`、`mcp__search_tavily_*`；`context7`、`graphify`、`search-exa` 在默认 `mcp.startupTimeoutMs: 250` 初始窗口的瞬时 `/tools` 快照中尚未完成工具刷新。
- `oc-acp-client serve -- omp acp` 实测：
  - `/api/health` 返回 `200 {"healthy":true,"version":"2.6.7"}`。
  - `/api/info` 返回 `200`，`version` 为 `2.6.7`，`bridge` 为 `{"name":"opencode-acp-client","version":"0.4.0-rc.0"}`。
  - `/api/command` 返回 `281` 条命令，示例包括 `security`、`plan`、`model`、`switch`、`fast`、`ultrafast`、`slow`、`skillful`、`text-tools`、`extended-context`、`computer`、`ratchet`。
  - 结束前台桥接进程后退出码 `0`；`oc-acp-client service status` 输出 `stopped`，`pgrep -af "omp acp|opencode-acp-client"` 无输出。

`mcp.acpServers` 的源码摘录与 `19.8.14` 子代理继承说明见 `raw/omp/2026-12-24-omp-acp-mcp-acpservers-and-bridge-smoke.md`。

## 6. 本次会话确认的决策 `[DECISION]`

- 长期从 `pi-is314/opencode-acp-client` 的 `main` 分支安装与更新，不等待 npm 正式版，也不切回 npm 渠道。
- 日常使用 `oc-acp-client --standalone -- omp acp`，不依赖后台常驻 `service`；退出 TUI 后不保留隐形 `omp acp` 进程。
- 在 `~/.omp/agent/mcp.json` 禁用 `headroom`，并在 `mcp.acpServers` 中只列其余 8 个已启用 server。
- 若在 Herdr 窗格中 `herdr-omp-agent-state.ts` 与 `./herdr-opencode` 出现状态上报冲突，去掉 OpenCode 侧上报插件，保留 OMP 侧上报。

## 7. 未验证项 `[UNVERIFIED]`

- 全屏交互式 `oc-acp-client --standalone -- omp acp` 内的流式输出渲染、工具卡片、权限弹窗、`elicitation` 表单与退出后会话续接。
- `context7`、`graphify`、`search-exa` 在更长启动等待或 `/mcp reload` 后的工具暴露。
- Herdr 窗格内两侧状态上报是否实际互相覆盖。
