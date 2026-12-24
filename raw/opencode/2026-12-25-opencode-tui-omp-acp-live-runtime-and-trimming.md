# OpenCode v2 TUI + OMP ACP 实机运行拓扑、资源账单、轻量裁剪与界面行为实录

> Source: 本机实时进程树与 `/proc/<pid>/smaps_rollup`、`/proc/<pid>/status`、`/proc/<pid>/stat`、`/proc/net/tcp` 采样；`opencode --version`、`omp --version`、`agy --version`、`oc-acp-client --version`、`node -v`、`bun -v` 输出；`/home/cpf/.bun/install/global/node_modules/opencode-acp-client/`（`0.4.0-rc.0`，`main` `b93737b`）`dist/index.js`、`dist/service-server.js`、`dist/server.js`、`dist/acp/client.js`、`dist/translate/events.js` 与 `docs/DESKTOP-ISOLATION.zh.md` 源码直读；`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/modes/acp/acp-event-mapper.ts`、`acp-agent.ts` 源码直读；`/home/cpf/.opencode-acp-client/sessions.json` 与本机 OMP 会话 JSONL（`01a2a8c9-1eff-7238-8279-8cc4ade0a1d8`）；`mcp_ide-tools_eval` 实跑与 OpenCode TUI 实机观察；2026-12-25 整理
> Collected: 2026-12-25
> Published: Unknown

验证级别：`[RUN]` = 本机执行并记录输出；`[SRC]` = 源码直读；`[DECISION]` = 本次会话确认；`[UNVERIFIED]` = 已知存在但未实测。

## 1. 实机版本与运行环境 `[RUN]`

- 宿主机环境：WSL2 Linux `6.18.58.1-microsoft-standard-WSL2` x64，总物理内存 `15,992 MiB`（约 `15.6 GiB`），Swap `8,192 MiB`（首次采样时 `MemAvailable` 为 `7,349 MiB` 约 `7.2 GiB`，Swap 已占用 `1,400 MiB` 约 `1.4 GiB`）。
- 组件版本：`opencode v2.6.7`、`omp/19.8.14`、`agy 1.6.4`、`opencode-acp-client 0.4.0-rc.0`（`main` `b93737b`）、`Node v24.22.3`、`Bun 1.5.0`、`Herdr 0.9.5`。
- 会话映射（`/home/cpf/.opencode-acp-client/sessions.json`）：OpenCode 桥接会话 `ses_d573680ffffel8dtlz4HXBSBmO` 映射到 OMP 会话 `01a2a8c9-1eff-7238-8279-8cc4ade0a1d8`（位于 `/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-24T16-01-22-687Z_01a2a8c9-1eff-7238-8279-8cc4ade0a1d8.jsonl`）。

## 2. 默认 `--standalone` 进程拓扑与端口映射 `[RUN]` `[SRC]`

- 在 Herdr `0.9.5` 窗格内运行 `oc-acp-client --standalone -- omp acp`，实际形成 4 层主干加 1 路旁路 helper 进程树：
  - `oc-acp-client --standalone -- omp acp` 监听 `127.0.0.1:46453`，经 HTTP/SSE 对接前端原版 `opencode --server http://127.0.0.1:46453`。
  - `omp acp` 经 stdio 与 `oc-acp-client` 通信，同时监听 `127.0.0.1:46265` 暴露 `ide-tools` MCP（18 个 `mcp_ide-tools_*` 工具）。
  - `agy acp --agent bridge --ide-mcp-port 46265 --dangerously-skip-permissions` 由 `omp acp` 拉起，再拉起 `nc 127.0.0.1 46265` 回连 `omp acp`。
  - 旁路辅助进程 `opencode serve --hostname 127.0.0.1 --port 0 --cors oc-acp-client-helper://standalone` 监听 `127.0.0.1:45653`，并自动拉起 `/home/cpf/.config/opencode/` 中启用的本地 MCP 子进程（`context7-mcp`、`codegraph serve --mcp` 含 3 个进程、`graphify-mcp`）。
- 文档与代码差异 `[SRC]`：`opencode-acp-client/docs/DESKTOP-ISOLATION.zh.md` 写明 `--standalone` 不使用 helper，但实际安装的 `dist/index.js:3089-3093` 与 `dist/service-server.js:194-260`（`startLocalWebHelperOnce`）在 `--standalone` 下同样会预热本地 `opencode serve` helper，且该 helper 只隔离 XDG state、data、cache 目录，仍共享 `/home/cpf/.config/opencode/`，因此会把 OpenCode 侧本地 MCP 全部启动。

## 3. 两次基线与同机原生 OMP 资源账单 `[RUN]`

### 首次基线采样（运行约 6 分钟）

- 总计：`11` 个进程、`197` 个线程、`344` 个文件描述符（FD），总物理内存 PSS `1,780.8 MiB`（约 `1.74 GiB`，占整台 `15.6 GiB` WSL2 虚拟机的 `11.1%`），RSS `2,199.4 MiB`（约 `2.15 GiB`），累计 CPU `85.1s`。
- 按职责分组（PSS 扣除共享库重复计算）：
  - 核心主干 3 进程：`omp acp` `576.6 MiB` + `agy acp` `239.9 MiB` + `nc` `0.4 MiB`，合计 PSS `816.9 MiB`（占比 `45.9%`），RSS `973.9 MiB`，CPU `21.3s`。
  - 必要外壳 2 进程：`opencode` TUI `230.9 MiB` + `oc-acp-client` `82.2 MiB`，合计 PSS `313.1 MiB`（占比 `17.6%`），RSS `384.4 MiB`，CPU `21.3s`。其中桥接进程 `oc-acp-client` 6 分钟累计 CPU 仅 `1.2s`，`nc` 接近 `0s`，本地转发延迟在毫秒级。
  - 旁路辅助 6 进程：`opencode serve` `379.7 MiB`（CPU `36.4s`）+ `graphify-mcp` `144.7 MiB` + `codegraph` 3 进程（`16.0 MiB` + `34.3 MiB` + `16.3 MiB` = `66.6 MiB`）+ `context7-mcp` `60.0 MiB`，合计 PSS `651.0 MiB`（占整条链 `36.6%`，占 `964.1 MiB` 额外开销的 `67.5%`），RSS `841.1 MiB`（`2,199.4 - 973.9 - 384.4`），CPU `42.4s`。

### 第二次基线采样（退回再 `-s` 重连后）

- 总计：`12` 个进程，总 PSS `1,836.0 MiB`，RSS `2,300.8 MiB`。
- 旁路 helper 组 6 进程合计 `657.1 MiB`（占 `35.8%`）。
- 重复进程观察：`omp acp` 下与 `opencode serve` 下同时存在两个 `context7-mcp` 本地 Node 进程，分别占 `59.0 MiB` 与 `59.5 MiB` PSS。

### 同机原生 `omp` 基线对照

- 同一宿主机上直接运行的 3 个原生 `omp` 实例：
  - 运行 38 分钟的 `omp` + `agy` + `nc`（3 进程）：总 PSS `1,322.1 MiB`（其中 `omp` 本体 `1,042.1 MiB`）。
  - 另外两个原生 `omp` 实例：总 PSS 分别为 `969.8 MiB` 与 `923.4 MiB`（后者外加 1 个子代理 `208.6 MiB`）。

## 4. 轻量裁剪：路线 A 与路线 B 对照及实测 `[SRC]` `[RUN]` `[DECISION]`

### 路线 A：`service` 共享后台 + `OPENCODE_ACP_CLIENT_HELPER_CONFIG` `[SRC]` `[UNVERIFIED]`

- 进程回收语义：`service` 模式下，在 OpenCode TUI 里执行 `/quit` 仅退出前端与启动器，后台 `oc-acp-client serve --service`、helper 与 `omp acp` 继续驻留，须手动运行 `oc-acp-client service stop` 停止。
- 进程树计数：`dist/index.js:2608` 的 `attachThroughService` 拉起 `opencode --server ...` 后保持前台 `oc-acp-client` 启动器进程存活直至 TUI 退出，因此 1 个窗口共 8 进程（后台服务树 6 进程 + 终端启动器与 TUI 2 进程），N 个窗口为 `6 + 2N` 进程。
- 配置隔离边界：`OPENCODE_ACP_CLIENT_HELPER_CONFIG` 仅在 `service` 模式生效（`dist/service-server.js:776`），不作用于 `--standalone` 的 `startLocalWebHelperOnce`。该变量除隔离 helper 的 `XDG_CONFIG_HOME` 外，还会在 `dist/server.js:27-29,1865-1875` 把桥接自身的 `opencodeConfigBase()` 指向该目录并激活 `isSandboxConfigRoute`；是否影响 TUI 主题与键位尚未实测 `[UNVERIFIED]`。多窗格下 `omp acp` 内部是否复用 `agy acp` 及其具体增量内存同样未实测 `[UNVERIFIED]`。

### 路线 B：`--standalone --opencode-bin /bin/false` `[SRC]` `[RUN]` `[DECISION]`

- 机制与回收语义：`--opencode-bin /bin/false` 让 `startLocalWebHelperOnce` 启动 helper 失败并降级为无 helper 运行，从而彻底省掉 `opencode serve` 及 OpenCode 侧本地 MCP。`--standalone` 在 TUI `/quit` 时由 `dist/acp/client.js:254,957` 向 `omp acp` 进程组发送 `SIGTERM`（退出码 `143`，超时兜底 `SIGKILL`），实测退出后零残留进程。
- 能力取舍（`dist/server.js:694-710,1930-1938`）：`opencode-acp-client` 已移除自带文件系统实现，缺少 helper 时以下路由返回 `503`：`/api/fs/read/*`、`/api/fs/list`、`/api/fs/find`、`/api/experimental/fs/write`、`/api/experimental/fs/watch`、`/api/pty/*`、`/api/experimental/persistent-pty/*`。核心对话、模型切换、OMP 工具调用与会话续接不受影响。
- 本机实测命令与结果 `[RUN]`：
  - 命令：`oc-acp-client --standalone --opencode-bin /bin/false -s ses_d573680ffffel8dtlz4HXBSBmO`
  - 实测进程树：`6` 个进程、`146` 个线程、`226` 个 FD，总 PSS `1,427.8 MiB`（RSS `1,561.6 MiB`），`0` 个 `opencode serve` 进程。
  - 明细：`oc-acp-client` `70.8 MiB`、`opencode` TUI `226.3 MiB`、`omp acp` `679.7 MiB`、`agy acp` `358.0 MiB`、`nc` `0.5 MiB`、以及改配置前残留的旧 `context7-mcp` `92.5 MiB`（`/reload` 或重启会话后降至 `5` 进程）。
- 选型结论 `[DECISION]`：只把 OpenCode TUI 当外壳、且要求 `/quit` 立刻释放 `omp` 进程时，采用路线 B。

## 5. `eval` 工具可用性与 OpenCode TUI 卡片映射 `[RUN]` `[SRC]`

- 实机运行 `[RUN]`：在路线 B 环境下调用 `mcp_ide-tools_eval`（JS 模式，不传 `i` 参数），正常返回结果，且 8 个 MCP prelude 命名空间（`codegraph`、`context7`、`deep_wiki`、`gemini_web`、`graphify`、`grep_app_github`、`search_exa`、`search_tavily`）均返回 `object`。（未调用 Python 模式，避免拉起常驻 `omp-python-runner`。）
- 卡片映射 `[SRC]`：
  - OMP 侧 `packages/coding-agent/src/modes/acp/acp-event-mapper.ts:174-175,605-607` 将 `eval` 标记为 `kind: "execute"`，并用 `buildEvalStartText()` 组装启动文案。
  - `oc-acp-client` 侧 `dist/translate/events.js:2018-2088` 的 `inferToolName()` 与 `toolNameFromInput()` 匹配 `case 'execute': return 'shell'`，经 `withClientInputKey()`（`dist/translate/events.js:1753`）合成 `command` 字段，因此在 OpenCode TUI 中以原生 `shell` 工具卡片渲染，并非通用卡片（`genericToolSummary`）。

## 6. OpenCode TUI 显示 `2.8M (279%)` 上下文表盘的根因与实机验证 `[RUN]` `[SRC]`

- 现象 `[RUN]`：OpenCode TUI 侧栏上下文表盘在多工具大轮次结束后显示 `2.8M (279%)`，而当前会话模型窗口上限为 `1,000,000`（`1M`）。
- OMP JSONL 真实数据 `[RUN]`：
  - L608 `usage.contextTokens` 为 `470,858`，L621 为 `477,303`（真实占比约 `47.7%`）。
  - 同轮多步工具调用在 `antigravity-cli/host.ts` 汇总两次计费批次：L602 `1,384,650` + L608 `1,406,060` = `2,790,710`（原因在于每次内部工具步骤重复命中约 `460K` 缓存读入并累加进账单总量）。
- 协议与桥接源码机制 `[SRC]`：
  - `omp acp` 在 `acp-agent.ts:3240-3245` 发送准确的 `usage_update`（`used=470858`、`size=1000000`），同时在 `acp-agent.ts:3291` 的 `#buildTurnUsage` 中将当轮账单增量 `2,790,710` 写入 `PromptResponse.usage`。
  - `oc-acp-client` 在 `dist/translate/events.js:923-929` 与 `817-821` 做出明确设计取舍：一旦某会话收到 `PromptResponse.usage`，即将 `usageDialect` 切为 `'prompt'`，此后忽略 `usage_update` 对 `record.session.tokens` 的更新，改把 `PromptResponse.usage` 的整轮账单总量经 `session.step.ended.tokens` 交给 TUI，目的是避免第三方用量插件（如 CacheHit、Timeline）丢失多工具轮次的累计消耗。按总窗 `1,000,000` 计算，`2,790,710 / 1,000,000 = 279.07%`，前端四舍五入显示 `2.8M (279%)`。
- 实机回归验证 `[RUN]`：紧接着发送一轮不调用任何工具的纯文字回复后，用户实机确认侧栏表盘立即回跳至约 `480K (48%)`。
