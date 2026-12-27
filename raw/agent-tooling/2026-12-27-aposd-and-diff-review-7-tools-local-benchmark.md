# 7 款代码结构与 PR 架构差异审查工具本机同仓实测与控制变量注入记录

> Source: 2026-12-27 本机 WSL2（Go 1.27.4 / Bun 1.5.0 / Node v24.24.0 / OpenJDK 25.0.5.1 / uv Python 3.12.13）在 `/home/cpf/code-inside/copilot-api` 与 `/home/cpf/code-inside/agc` 上的只读实跑与隔离工作树注入实验
> Collected: 2026-12-27
> Published: 2026-12-27

## 一、测试环境、安装落点与实测版本

1. 已全局安装 3 款（均验证可用）：
   - `deslop-please` `0.3.0` → `/home/cpf/.local/bin/deslop-please`（官方 `install.sh`，含 sha256 校验与 musl 静态包）
   - `ast-metrics` `v0.45.0` → `/home/cpf/go/bin/ast-metrics`（`go install github.com/ast-metrics/ast-metrics/cmd/ast-metrics@latest`，编译耗时约 151 秒；`go version -m` 确认版本 `v0.45.0`）
   - `CodeCharta` `ccsh` `2.5.0` → `/home/cpf/.bun/bin/ccsh`（`bun add -g codecharta-analysis`；Bun 拦截的 `postinstall` 经查 `install.js` 仅在 win32 执行）
2. 隔离安装于 `/tmp/aposd-eval/tools/`（未修改全局 PATH）：
   - `@ivlad003/archdiff` `0.9.0`
   - `jscpd` `5.4.4`（GitHub Release `jscpd-linux-x64-musl.tar.gz`，sha256sum 校验通过，单文件 51.8M）
   - `diff-viz-cli` `1.12.1`
   - `crgraph` `0.6.0`（`git+https://github.com/lukisk/crgraph@v0.6.0`，uv Python 3.12 隔离 venv）

## 二、测试样本定义

- **样本 A（TS 全仓基线与单提交中大型改动）**：`/home/cpf/code-inside/copilot-api`（`HEAD` `283a4ba7`），提交 `d2597485^..d2597485`（59 files changed, +2115 / -48）。
- **样本 B（TS 超大合并与跨提交区间）**：`copilot-api` 合并提交 `91acc9d8^1..91acc9d8`（633 changed paths，其中 `src/` + `desktop/src/` 247 files changed, +13243 / -7569；全量 code +20652 / -5175）及区间 `61da785e..HEAD`（`src/` + `desktop/src/` 171 files changed, +18108 / -1860）。
- **样本 C（TS 真实重命名/重构提交）**：`copilot-api` `199039f1`（`scripts/` 下 6 个文件 79%–100% 重命名）与 `a5a63e85^..a5a63e85`（62 files changed, +2497 / -1652，含跨目录文件搬迁）。
- **样本 D（Python 干净深模块基线与演进区间）**：`/home/cpf/code-inside/agc`（`HEAD` `f2ecc5a`），`src/agc_sync` + `tests/` 区间 `c86dd68..a0b0a45`（11 files changed, +1426 / -295）。
- **样本 E（控制变量工作树注入测试，零 git commit）**：`git worktree add --detach /tmp/aposd-eval/r3/wt-edge 283a4ba7`，在未提交工作树注入两处人工缺陷：
  1. 逆向跨层破环：`src/lib/http/error.ts` 顶部加入 `import { tokenUsageRoutes } from "~/routes/token-usage/route"` 与导出函数 `_evalInjectedLeak()`（因 `src/routes` 已依赖 `src/lib`，此导入闭合 `src/lib ⇄ src/routes` 环）。
  2. 复制粘贴克隆：将 `src/services/providers/provider-proxy.ts` 第 231–262 行复制到新文件 `src/lib/http/eval-pasted-helper.ts` 的 `evalCopiedLogic()`。

## 三、原三款工具首轮全仓/基线实跑记录

### 1. `deslop-please 0.3.0`
- 位置参数 `[crate_or_mod]` 只筛当前工作区包/模块名，在仓外传目录路径以退出码 2 失败，必须先 `cd` 进仓库根目录。
- `agc`（Python）：0.15 s，0 条告警（`ok`，退出码 0），`policy.py` 无误报。
- `copilot-api`（TS）：6.21 s，共 39 条告警（退出码 1）：`module-cycle` 2、`shallow-module` 2、`wide-directory` 5、`long-file` 2、`time-in-test` 28。`copilot-ts.txt` 直接给出 ASCII 环图，定位 `desktop/src/lib/web-api/usage.ts:69` 仅 1 处反向引用 `DashboardModel`（而 `components` 引用 `lib` 42 处）。用 `--update-allow` 生成基线后再跑 `--allow` 归零（退出码 0）。

### 2. `ast-metrics v0.45.0`
- `agc/src/agc_sync`：`analyze` 0.59 s，7 文件、MI 68、最高函数 CC 16、0 环。
- `copilot-api/src`：`analyze` 3.31 s（285 文件、MI 73、6 个社区、社区间 1 个环）；`review --base 91acc9d8 src/` 3.23 s，精准只报 1 条新增退化：`[MEDIUM] flushMessagesChatStream (src/routes/messages/api-flows.ts:475)` 圈复杂度 `7 -> 13 (threshold: 10)`；`architecture --since` 2.00 s；`who-uses hono` 查出 133/285（47%）文件传递依赖。
- **重要实测纠偏（推翻上游主分支 README 与原 wiki 预估）**：
  1. `v0.45.0` 已发布子命令为 `review`、`architecture`、`who-uses`、`analyze`、`lint`、`baseline`、`mcp`；主分支 README 提到的 `impact` 子命令尚未进入 `v0.45.0`。
  2. 二进制扫描确认无 `AST_METRICS_REVIEW_CACHE` 环境变量；且设置 `AST_METRICS_ARCHITECTURE_CACHE=off` 运行 `architecture` / `who-uses` 仍会在目标仓 `.git/ast-metrics-architecture/` 写入缓存（位于 `.git/` 内不脏 `git status`，可手动 `rm -rf` 清理）。
  3. 本机 `v0.45.0` 的 `ruleset_add_command.go` 显示 `ast-metrics ruleset add architecture` 仅补充耦合和可维护性阈值，**不会启用** `no_community_cycles`（检查社区间环）或 `max_responsibilities`，需在 `.ast-metrics.yaml` 中显式配置。
  4. `--report-html` 生成的 `/tmp/aposd-eval/ast-metrics/copilot-html/index.html` 虽存在本地磁盘，但第 6–14、595、2069–2070 行及 `busfactor.html` 加载了 `cdn.tailwindcss.com`、`cdn.jsdelivr.net`（ApexCharts、Alpine.js、D3、PixiJS）、Google Fonts，并向 `www.gravatar.com/avatar/<md5>` 发送 Git 提交者邮箱 MD5 哈希。断网环境或对邮箱哈希外发敏感的私有仓需改用 `--tui`、终端文本或 `--report-json`。

### 3. `CodeCharta ccsh 2.5.0`
- `copilot-api` 全仓：`ccsh analyse -p` 耗时 13.54 s，生成 1.1 MB 的 `.cc.json.gz`（v2.1，含 `dependency`、`domain`、`metrics` 三个 lens），1371 叶子、1826 条 `dependencies` 边、2008 条 `temporal_coupling` 边、7 个强连通分量与 17 个环。
- `agc/src/agc_sync`：3.96 s，2.8 KB，7 叶子、0 个环。

## 四、7 款工具真实大改动横评实测（第三轮）

### 1. `@ivlad003/archdiff 0.9.0`
- `copilot-api` `d2597485^..d2597485`（59 文件）：`review` 17.50 s（EXIT 0，54 source files changed, imports +47 -0, calls +99 -1）；`impact --changed` 1.66 s（EXIT 0，将 `src/lib/http/request-trace.ts` 排为最高风险 79/100 high，3 步内 195 个依赖方、162 个可达测试）。
- `copilot-api` `91acc9d8^1..91acc9d8`（247 源码文件 / 603 source files changed）：`review` 8.57 s（EXIT 1），顶部直接列出 11 条 `New dependencies between layers`（含 `packages → tests`、`packages → scripts`、`scripts → src/lib` 等）与 1 条移除的逆向层边 `src/services → src/routes`。
- `archdiff coverage`：903 文件中 26075 次仓内调用被跟进、2962 次盲区（90% followed），全仓仅 1 处未解析 import。
- `archdiff diagram cycles`（1.24 s）：报出真实 3 文件环 `src/lib/token-usage/configured-operations.ts → worker-client.ts → worker.ts → configured-operations.ts` 并给出最小割边（`cut: 1 import`）。经 grep 核对源码 100% 为真：`configured-operations.ts:20` 导入 `worker-client.ts`，`worker-client.ts:269-270` 通过 `new Worker(new URL("./worker.ts", import.meta.url))` 加载 `worker.ts`，`worker.ts:3` 导入 `configured-operations.ts`。另核对 `packages → tests`（1 条，`packages/cluster/tests/shared-oauth-store.test.ts:1`）与 `packages → scripts`（2 条，`packages/runtime/tests/postgres-config-store.test.ts:1` 与 `shared-config-context.test.ts:1`）全为真 import。
- `archdiff diagram matrix`（8.39 s，隔离 worktree）：生成 13 层 DSM 矩阵并标出 3 个逆序红格。
- `archdiff web` 本地交互实测（临时端口 17080，无头 Chromium）：冷启动解析 904 文件 / 4404 函数 / 5927 import / 27221 调用仅耗时 291 ms，左侧呈现 20 个预置视图（Layers、Coverage、Intent、Modules、Classes、Matrix、Cycles、Call cycles、Metrics、State machines、Logic、Events、Messages、Tests、Hotspots、Impact、Packages、Changes、Timeline、Branches）。
- `agc` `c86dd68..a0b0a45`：`review` 1.71 s、`impact --changed` 0.43 s（准确连出 `sync.py → src/agc_sync/cli.py` 与 `pull.py → sync_plan.py/manifest.py/transfer.py`）。
- 已知副作用与局限：默认在目标仓根目录创建 `.archdiff/` 缓存目录（需加入全局 gitignore）；对真实重命名提交 `a5a63e85`（5.00 s）按增删统计（modules +15 -5, functions +153 -123），未归并为 moved。

### 2. `jscpd 5.4.4`（Rust 版）
- `copilot-api` `91acc9d8..HEAD`（不限格式）：2.37 s，373 文件 101 个克隆（0 个新增，退出码 0）；但其中 57 个克隆来自 1 个 2301 行的 JSON 文件（重复率 75.40%）。
- `copilot-api` `61da785e..HEAD`（加 `--format typescript,tsx`）：1.22 s，360 文件 44 个克隆，精准截获 **20 个 `[NEW]` 克隆**（如 `responses-from-chat.ts` 与 `responses-from-messages.ts` 之间 3 块拷贝、`telemetry.ts` 内 3 块拷贝），退出码 1。
- 真实纯重命名提交 `199039f1`（`scripts/` 下 6 文件搬迁重命名）：0.10 s，**0 个克隆**，退出码 0（零误报）。
- `agc` `c86dd68..a0b0a45`：含 `tests/` 时 0.08 s 报 17 克隆（16 new，均来自 `tests/test_sync.py` 与 `tests/test_vsc.py` 重复测试样板）；仅扫 `src/agc_sync` 时 47.366 ms，**0 克隆**。

### 3. `ast-metrics v0.45.0`（增量补充实测）
- `copilot-api` `61da785e..HEAD`（171 文件区间）：`review --base 61da785e --max-findings 20 src/ desktop/src/` 耗时 7.65 s，报 24 条 critical、55 条其他退化、15 条改善（例如 `applyCopilotContextCache` 新增函数 CC 28、`src/lib/http/chat-completions-stream.ts` MI 64 -> 26）。
- `agc` `c86dd68..a0b0a45`：`review --base c86dd68 src/agc_sync` 耗时 0.54 s，报 `_iter_files` CC `8 -> 16`、`redact` CC `11 -> 12`，同时检出 `omo/` 与 `omp/` 扩展文件间 12–21 行代码拷贝。

### 4. `crgraph 0.6.0`（实测淘汰反例）
- `copilot-api` `d2597485^..d2597485`：18.61 s（EXIT 1，红 3 / 黄 17 / 白 2，blast radius 命中 562 文件在 500 处截断）；离线 `report.html` 在无头 Chromium 中可读。
- `copilot-api` `91acc9d8^1..91acc9d8`：18.09 s（EXIT 1，红 48 / 黄 145 / 白 5）；重命名提交 `a5a63e85`：5.45 s，识别出 4 个 moved 文件与 142 个 moved 符号。
- `agc` `c86dd68..a0b0a45`：2.42 s（EXIT 1，红 5 / 黄 5 / 白 2，正确报出移除的 push 方向公开 API 与前 5 优先文件）。
- **实测致命假阳性（已核源码）**：
  - 在 `91acc9d8` 中报红灯 `New file cycle: packages/cluster/src/auth/shared-oauth-document.ts → desktop/electron/client-integrations.ts → packages/runtime/src/catalog/models-dev-cache.ts → ... (224 files are now mutually dependent)`。检查 `delta.json` 证实该边是 `confidence: "heuristic"` 的同名误匹配：`sym:packages/cluster/src/auth/shared-oauth-document.ts#base(0) → sym:desktop/electron/client-integrations.ts#string(1)`；核对源码 `shared-oauth-document.ts` 仅导入 `node:crypto` 和 `zod`，根本未导入任何桌面端文件。
  - 在 `d2597485` 中同样将互不导入的 3 个测试文件（`messages-safeguards.test.ts`、`request-traces.test.ts`、`postgres-usage-store.test.ts`）误报为 4 文件新环。

### 5. `diff-viz 1.12.1`
- 在隔离 worktree 上跑 `diff-viz --commit d2597485 --no-open`：0.85 s（全场最快），检出 59 changed、120 impacted（+2115 / -48），生成 346 KB `.diff-review-data.json` 并启动本地 hub（端口 5173）。
- 检查 JSON 的 `meta.reviewOrder`：前 19 项依次为 `desktop/...` 与 `docs/guides/*.md`，基本按路径字母序排列，未按架构风险把 `src/lib/http/request-trace.ts` 等核心变更排到前列。

## 五、样本 E：控制变量工作树注入测试（5 工具同场盲测）

注入缺陷：① `src/lib/http/error.ts` 加入 `import { tokenUsageRoutes } from "~/routes/token-usage/route"` 闭合 `src/lib ⇄ src/routes` 环；② `src/lib/http/eval-pasted-helper.ts` 复制 `provider-proxy.ts:231-262` 共 19–32 行代码。

| 工具 | 抓到注入的 `src/lib → src/routes` 环 | 抓到注入的复制粘贴块 | 退出码与实证 |
|---|---|---|---|
| **`ast-metrics v0.45.0`** | 命中（`review` 与 `architecture --since HEAD --strict` 均命中） | 命中（19 lines already exist in `src/services/providers/provider-proxy.ts:231`） | `architecture --strict` EXIT 1；`review` 默认 `--fail-on never` EXIT 0。唯一单工具双杀两处注入缺陷 |
| **`@ivlad003/archdiff 0.9.0`** | 命中（`review --base HEAD`，省略 `--head` 默认比对工作树；注意传 `--head WORKTREE` 报错 EXIT 2） | 不适用（非克隆检测工具） | EXIT 1，顶部直接报 `## ⚠ New dependencies between layers: src/lib → src/routes` 与精确文件边 |
| **`jscpd 5.4.4`** | 不适用（非依赖分析工具） | 命中（1.03 s，`Found 38 clones (1 new)`） | EXIT 1，压住全部 37 个存量克隆，仅拦截该 1 条新增克隆 |
| **`deslop-please 0.3.0`** | **漏报**（带或不带 `--allow` 均未报 `src/lib ⇄ src/routes`） | 不适用 | EXIT 0（`ok`）。执行 `--write-ir` 拆解证实：在含 `workspaces` 的 `copilot-api` 中仅扫描 `['desktop', 'packages', 'website']` 共 343 个文件，**根 `src/` 扫描文件数为 0** |
| **`crgraph 0.6.0`** | **漏报**（红灯 0，仅报 `test-gap` 1 黄 + `dead-on-arrival` 1 白） | 不适用 | EXIT 0。因不解析 `tsconfig.json` 的 `"~/*": ["./src/*"]` 路径别名，对注入 import 失明 |

## 六、收尾核验

- 已停止临时 `archdiff-eval-web` 服务、删除全部 `/tmp/aposd-eval/r3/wt-*` 隔离 worktree，并清理本轮实跑产生的 `.archdiff/`、`.git/ast-metrics-architecture` 与 `~/.diff-viz`，未改动两个样本仓库的任何业务代码。
