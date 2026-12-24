# OMP @oh-my-pi/omp-stats README 与 /stats、/trace、/debug 诊断边界摘录

> Source: /home/cpf/.bun/install/global/node_modules/@oh-my-pi/omp-stats/README.md ; [https://github.com/can1357/oh-my-pi/issues/11801](https://github.com/can1357/oh-my-pi/issues/11801) ; wiki/omp-slash-commands/builtin-slash-commands.md
> Collected: 2026-12-24
> Published: 2026-09-11

## 1. 本机 `@oh-my-pi/omp-stats/README.md` 关键原文摘录

来源路径：`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/omp-stats/README.md`（MIT License）。

### 核心特性与存储

- **Session log parsing**：Reads JSONL session logs from `~/.omp/agent/sessions/`
- **SQLite aggregation**：Stats storage in `bun:sqlite`, with hourly rollups so any range queries in milliseconds；Stats database 位于 `~/.omp/stats.db`
- **Live web dashboard**：Opens instantly, ingests sessions in the background (newest first) and streams progress and updates to the page
- **Incremental sync**：Only processes new/modified log entries; a watcher re-syncs transcripts as they are written
- **Parsing & rollups**：Parsing discards message bodies after extracting statistics rather than retaining entire decoded transcripts. Range queries read `message_rollup` / `tool_rollup` / `session_rollup`, maintained from the raw tables: triggers mark touched hours and transcripts dirty (from any omp process), and the dashboard re-rolls them newest-first in short transactions. Reads stay exact by aggregating the few dirty hours raw; during an initial build the header shows the indexing backlog.

### 指标计算公式与关键口径边界

| Metric | Calculation |
| --- | --- |
| Tokens/s | `output_tokens / (duration / 1000)` |
| Cache Rate | `cache_read / (input + cache_read) * 100` |
| Cache Savings | `(uncached prompt cost - actual prompt cost) / uncached prompt cost * 100` |
| Error Rate | `count(stopReason=error) / total_calls * 100` |
| API-equivalent estimate | Sum of token usage priced with the matching public API rate card |
| Avg Latency | Mean of `duration` |
| TTFT | Mean of `ttft` (time to first token) |

原文两条关键口径说明：

- "Cache Rate leaves cache writes out of the denominator, so it is not the share of all prompt tokens served from cache. For that, compute `cache_read / (input + cache_read + cache_write)` from the token totals in `omp stats --json`. The status line's `cache_hit` segment uses the formula with writes, over the main agent's turns since the last compaction or reset."
- "Subscription-backed models use matching public API prices when an exact public model exists; these values estimate API-equivalent usage rather than the user's bill. Subscription-only models without a public price are reported as N/A and excluded from dollar totals."

### CLI、端口、域名安全白名单与 Dashboard 页面

- CLI 入口：`omp stats`（默认 `http://localhost:3847`）、`omp stats --port 8080`、`omp stats --summary`、`omp stats --json`。
- Host 白名单（防 DNS rebinding）：默认响应 `--host` 名称、IP 地址、`localhost`、单标签主机名以及 `.localhost`、`.local`、`.internal`、`.home.arpa`、`.lan`、`.home`、`.corp`、`.localdomain` 和 Tailscale `.ts.net`；其他反代或隧道域名默认拒绝，需通过 `OMP_STATS_ALLOWED_HOSTS` 放行（支持 `*.` 子域通配符，如 `OMP_STATS_ALLOWED_HOSTS=stats.example.com,*.trycloudflare.com omp stats --host 0.0.0.0`）。
- API 端点：`GET /api/stats`、`GET /api/stats/models`、`GET /api/stats/folders`、`GET /api/stats/timeseries`、`GET /api/events`、`GET /api/status`、`POST /api/sync`。
- Dashboard 11 个页面：`Overview, Models, Providers, Costs, Requests, Errors, Traces, Tools, Frustration, Projects and Gain`。快捷键：`1`–`8` 选择时间范围，`g` 后接字母跳转页面；页面随实时数据版本自动刷新，无需手动刷新按钮。

## 2. 上游 Issue `#11801` 关于 `omp stats -> Traces` 与 `/debug` 的诊断边界（2026-09-11）

来源：`[https://github.com/can1357/oh-my-pi/issues/11801](https://github.com/can1357/oh-my-pi/issues/11801)`（`omp/18.1.18`，`roboomp` 协作者回复摘录）。

- **`omp stats -> Traces`（首选排查入口）**：
  - Reads the local session journal and renders model `duration`, `TTFT`, and tool start/end spans.
  - `TTFT` is measured from provider-call start to the first output item and `duration` through terminal response completion (`packages/ai/src/providers/openai-codex-responses.ts`); tool spans come from persisted `tool_execution_start` and result entries (`packages/stats/src/trace.ts`).
  - Separates long TTFT vs. slow generation vs. actual tool execution, but not per-delta handling or render backlog.
  - 实际会话轨迹由看板端点 `/api/session/trace` 提供，并关联持久化的 `message.ttft`、`message.duration` 与 `completedAt` 字段。
- **`/debug -> Report: performance issue`**：
  - Records a CPU profile plus the last 30s of work-scheduling samples while reproducing (`packages/coding-agent/src/debug/index.ts`), used to detect local CPU/render bottlenecks.
  - 判定区分：高 TTFT 或长 duration 伴随低 CPU 指向外部上游排队/生成慢；稳定到达帧伴随高本地 CPU/调度热图指向本地流处理或 TUI 渲染瓶颈。
- **`/debug -> View: raw SSE stream`**：
  - Shows live provider frames, without persisted per-frame timestamps (not a packet-level first/last-byte trace).
- **隐私与导出边界（`/debug` 报告包）**：
  - `packages/coding-agent/src/debug/report-bundle.ts` 打包 `session.jsonl`、session artifacts、logs、settings 和 `raw-sse.txt`；仅环境文件显式脱敏。分享前应仅提取 `profile.cpuprofile`、`profile.md`、`work.*` 或脱敏后的 Traces 计时数据。
- **补充内置基准命令**：`omp bench <model> --profile generation --runs 3 --par 1 --max-tokens 512 --json`（`packages/coding-agent/src/cli/bench-cli.ts`）可输出 TTFT、total tokens/s 与 post-TTFT `generationTps` 以隔离持续解码速率。

## 3. 与 OMP 既有斜杠命令的对照锚点

核对自 `wiki/omp-slash-commands/builtin-slash-commands.md`：

- `/stats`：起本地 stats dashboard（默认 `127.0.0.1:3847`）并开浏览器；`v19.4.1` 起在聚焦子代理时直接作用于该子代理。
- `/trace`：在 stats dashboard 打开过滤到当前会话的 trace URL。
- `/dump`：transcript 进剪贴板并将原始 LLM 请求 JSON 落 tmp（注意可能含 secrets）。
- `/debug`：打开调试工具选择器；`v19.4.9` 起支持 `/debug <tool>` 直达（如 `/debug raw-sse`、`/debug logs`），并新增 `/debug request` 实时跟踪最近一次提供商请求的阶段、耗时、重试与响应头。
