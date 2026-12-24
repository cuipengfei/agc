# MLflow 3.x 平台能力、OMP OTLP 接入与 `/stats` 边界

> Sources: GitHub `mlflow/mlflow` 主页与 README, 2026-12-24; MLflow 官方发布说明（3.0–3.19.0）与文档（Tracing、AI Gateway、MCP/Skill Registry、Self-Hosting、OTLP 指南）, 2025-06-11 至 2026-12-21; Databricks 官方 MLflow 3 Tracing FAQ, 2026-10-09; Langfuse 官方 MLflow 对比文档（竞品立场）, 2026-12; Agnost AI 对比评测, 2026-12-12; `can1357/oh-my-pi` Issues `#4604`/`#10840`/`#11801`/`#12894` 与 `telemetry-settings.ts`, 2026-07 至 2026-10; 本机 `@oh-my-pi/omp-stats/README.md`, 2026-12-24
> Raw: [MLflow 3.x 平台能力、开源边界与 OMP OTLP 衔接摘录](../../raw/agent-tooling/2026-12-24-mlflow-3-platform-and-omp-otel-integration.md); [OMP @oh-my-pi/omp-stats README 与 /stats、/trace、/debug 诊断边界摘录](../../raw/omp-slash-commands/2026-12-24-omp-stats-readme-and-trace-debug-boundary.md)
> Updated: 2026-12-24

## 结论与适用边界

MLflow 自 `2025-06-11` 发布 `MLflow 3` 起，到 `2026-12-21` 的 `3.19.0`，已从传统机器学习实验追踪扩展为覆盖 **Agent 可观测性、自动化评测、Prompt 管理、AI Gateway、MCP Registry 与 Skill Registry** 的一体化开源平台（Apache-2.0，Linux Foundation 旗下项目，核心维护者以 Databricks 团队为主）。它面向需要长期维护 AI 应用、做自动化质量回归或多人统一治理预算与技能资产的团队。

在个人本机使用 OMP（`oh-my-pi`）的场景下，OMP 自带的 `/stats`、`/trace` 与 `/debug` 已经覆盖历史用量估算、单会话耗时回放与内部排障，无需常驻部署 MLflow。双方可以通过标准 OpenTelemetry OTLP（`http/protobuf`）直接连通，最适合把 MLflow 当按需启停的临时分析工具，或在未来进入跨多种异构 Agent 观测、批量自动打分回归与团队权限治理阶段时再引入。

## MLflow 3.x 现状与核心模块

截至 `2026-12-24`，`[https://github.com/mlflow/mlflow](https://github.com/mlflow/mlflow)` 为 `29.7k` stars、`6.8k` forks、`189` releases、`15,472` commits、`1,313` contributors、Used by `69K`，代码主体为 `Python 57.9%` 与 `TypeScript 35.6%`，README 标注月下载量 `over 60 million`。最新正式版 `3.19.0` 要求 **Python 3.11+**；服务端自 `3.5.0` 起默认采用 FastAPI + `uvicorn`（含 `--allowed-hosts` 等网络防护中间件），自 `3.7.0` 起默认后端由文件目录 `./mlruns` 切换为 SQLite（`sqlite:///mlflow.db`），跨小版本升级 SQL 后端前需备份数据库并执行 schema 迁移。

### LLMs & Agents 主线能力

1. **Tracing（OpenTelemetry 原生可观测性）**：支持 Python、TypeScript/JavaScript 与 Java SDK，README 称覆盖 `more than 60 frameworks` 的一行自动追踪（Integrations 文档正文仍写 `40+`）。Coding Agents & Long-Running Agents 官方列表覆盖 `Claude Code`、`OpenCode`、`OpenHands`、`Codex CLI`、`Gemini CLI`、`Hermes Agent`、`Omnigent`、`Qwen Code` 共 8 项（未单列 OMP）。其中 Claude Code 可通过插件（`claude plugin marketplace add mlflow/mlflow --sparse .claude-plugin`）或 `mlflow autolog claude`（需 `MLflow >= 3.4`，向 `.claude/settings.json` 写入 hooks）记录 prompt、工具调用、嵌套子 agent、skill 使用与分步耗时。
2. **Evaluation 与 Automatic Issue Detection**：提供 `50+` 内置指标与 LLM judges、`MemAlignOptimizer`（`3.9.0` 引入，从历史人工反馈提炼评审准则）、Pytest CI 回归集成（`3.14.0`）、配对统计对比 API `mlflow.genai.compare_evaluations()`（`3.18.0`），以及实验性在线自定义 Python 代码打分（`3.18.0`，在禁网、只读根文件系统的隔离 job containers 中运行，需本地 Docker daemon 与单副本服务器）。`3.18.0` 与 `3.19.0` 补齐了 Automatic Issue Detection（支持 UI 按需/定时扫描、Python API `mlflow.genai.detect_issues()`、合并 PR webhook 自动关闭）及直接从失败 trace 或 Prompt Playground 转入回归评估数据集（`Add record -> From traces`）。
3. **Prompt 管理与 AI Gateway**：支持 Prompt 版本化、血缘追踪与自动优化。AI Gateway 提供 OpenAI 兼容入口，集中管理路由、限流、fallback、凭据、预算硬限额与内容 guardrails；官方给出了 `Claude Code`、`OpenAI Codex`、`Gemini CLI`（可继续使用各自订阅）与 `Hermes Agent` 经网关转发的配置路径。此前 `3.12.0` 中 Anthropic provider 忽略 secret `auth_config` 内 `api_base` 的缺陷（`#23091`）已于 `2026-05-10` 在 PR `#23167` 修复。
4. **实验性 MCP Registry 与 Skill Registry**：
   - **MCP Registry**（`3.15.0` 引入）：基于开放 MCP registry 标准管理 `server.json`，以 `MCPServer` / `MCPServerVersion`（semver 与 `draft`/`active`/`deprecated`/`deleted` 状态）/ `MCPAccessEndpoint` 为三实体模型，自动发现 server 暴露的工具并生成 Claude Code 与 `.mcp.json` 连接指令。
   - **Skill Registry**（`3.18.0` 引入）：集中托管含 `SKILL.md` 与脚本的技能目录（支持本地上传存为 artifacts 或登记 Git / OCI / ZIP 外部源），使用整数版本号、内容摘要与 `production` 等 alias；`mlflow skills pull` 仅将文件下载到空目录或不存在目录，不执行脚本也不改动 agent 配置。
5. **访问控制与传统 ML**：`3.13.0` 内置 RBAC 与 Web Admin UI（`--app-name basic-auth`，要求 `MLFLOW_FLASK_SERVER_SECRET_KEY` 与至少 `12` 字符的 `MLFLOW_AUTH_ADMIN_PASSWORD`）；`3.17.0` 扩展至 runs、traces、assessments、prompts、scorers 与 MCP-server versions 的细粒度权限与显式 `DENY`（受父容器约束的通配符作用域，不支持单条 run/trace ID 授权）。传统 ML 的 Experiment Tracking、`LoggedModel` 血缘、Model Registry 与部署能力完整保留。

## 开源自托管、托管版与同类平台取舍

| 维度 | 开源自托管 MLflow | Databricks 托管 MLflow | 专用开源平台（Langfuse / Arize Phoenix） |
| --- | --- | --- | --- |
| 许可与边界 | Apache-2.0，核心 API、数据模型、RBAC 全开放 | 与开源版共享同一套核心 API 与数据模型，数据可迁移 | Langfuse 核心 MIT（企业特性商业授权）；Phoenix 为 `Elastic License 2.0` |
| Trace 存储与检索 | 关系型数据库（SQLite/PostgreSQL/MySQL/MSSQL）配对象存储；归档旧 span 后停正文检索且不可撤销 | Unity Catalog Delta 表，支持直接 SQL 且无非 UC 实验的 `100,000` trace 上限 | Langfuse 基于 ClickHouse 宽表，面向高频 trace 全文检索 |
| 认证与运维足迹 | 内置基础鉴权与 RBAC，SSO 走 OIDC 插件或反代；server + 关系型 DB + 对象存储 | 工作区/Unity Catalog 权限、OBO 鉴权、系统表审计、托管高可用与持续采样监控 | Langfuse 免费自托管含企业 SSO 与组织 RBAC，但完整部署需 5+ 组件（含 ClickHouse、PostgreSQL、Redis/Valkey、S3） |
| 升级与定位 | SQL schema 变更（如 `3.17.0` 每日 rollup 与 `3.19.0` 升级）需停写/备份迁移；传统 ML + Agent 一体化 | 适合已采用 Databricks Lakehouse 的企业团队 | 专注 LLM/Agent 观测与评测，无传统 ML 历史模块 |

证据归属说明：开源版与托管版能力划分来自 Databricks 官方 FAQ（`2026-10-09`）；关系型数据库归档后停止正文检索且不可撤销的说法来自竞品 Langfuse 对比页（`[https://langfuse.com/compare/mlflow](https://langfuse.com/compare/mlflow)`，`2026-12`，阅读时需留意竞品立场），开源版 SSO 走 OIDC 插件或反代与运维组件差异则由 MLflow 官方文章（`2026-10-21`）及第三方评测（Agnost AI，`2026-12-12`，基于 MLflow `3.18.1` 与 Langfuse `4.98.0`）交叉确认。

## 与 OMP 的对接方式与边界

### 原生 OTLP 直连路径（无需插件）

MLflow `3.6.0+` 配 SQL 后端原生提供 HTTP OTLP 接收端点 `/v1/traces`（不接 gRPC），识别 OpenTelemetry GenAI 语义约定（`gen_ai.*`）。OMP 侧 `telemetry.otlpExportEnabled` 默认开启（`true`，改动于下次启动生效），内置 `NodeTracerProvider` 与 `OTLPTraceExporter`（仅 `http/protobuf`），发送 `invoke_agent`、`chat`、`execute_tool` 及 handoff/compaction/branch-summary spans，并支持 `OTEL_EXPORTER_OTLP_TRACES_HEADERS`（`#4604`、`#12894`）。Pi 社区虽有 `@desek/pi-mlflow-tracing`（`0.1.0`，Apache-2.0），但 OMP 无需安装扩展即可直连：

```bash
# 终端 1：临时起本地 MLflow 服务
uvx mlflow server --port 5000

# 终端 2：启动环境变量传入（OMP 不从 ~/.omp/agent/.env 读 OTEL_*）
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="http://127.0.0.1:5000/v1/traces" \
OTEL_EXPORTER_OTLP_TRACES_HEADERS="x-mlflow-experiment-id=0" \
OTEL_METRICS_EXPORTER=none \
OTEL_LOGS_EXPORTER=none \
omp
```

### 两条工程限制与未实测边界

- **必须关闭 OTel metrics（`OTEL_METRICS_EXPORTER=none`）**：上游 `#10840`（`v18.1.2` 报告，`2026-10-04` 于 `main` `6d8552d7` 复核，后因 stale 关闭为 `not planned`，修复 PR `#10842` 复核时未合并）证实多 OMP 进程并发时默认 resource 缺少 `service.instance.id`，导致 `gen_ai.client.token.usage` 计数器高频重置（约 `400` 会话/天主机测得单模型约 `1,900` 次/小时重置），且携带无界子代理 ID 标签 `pi.gen_ai.agent.id` / `omp.gen_ai.agent.id`（9 天内单机 `225` 个不重复 ID）。
- **AI Gateway 与 Registry 在个人环境不划算（推断）**：本机 OMP 已有独立本地代理链路与 Git 管理的技能/配置仓库，再叠加 MLflow AI Gateway 会增加多余转发跳数，MCP/Skill Registry 对单人工作流也缺少收益。
- **未实测项（`2026-12-24`）**：本会话未在本地实跑 `uvx mlflow server` 与 OMP 联调，OMP 当前版本默认导出（未显式设置 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT`）在 MLflow UI 中实际显示的 span 字段粒度与正文采集行为尚未实测验证。

## 与 OMP `/stats`、`/trace`、`/debug` 的分工界线

核对本机 `@oh-my-pi/omp-stats/README.md` 与上游 `#11801` 后，OMP 内置工具与 MLflow 的覆盖边界如下：

- **OMP 原生已覆盖（个人日常排障足够）**：
  - `/stats` 启动本地看板（默认 `127.0.0.1:3847`，有 `OMP_STATS_ALLOWED_HOSTS` 防 DNS rebinding 白名单），增量解析 `~/.omp/agent/sessions/` 写入 `~/.omp/stats.db`（`bun:sqlite` 加 hourly rollups，解析后丢弃消息正文），提供 `Overview`、`Models`、`Providers`、`Costs`、`Requests`、`Errors`、`Traces`、`Tools`、`Frustration`、`Projects`、`Gain` 共 `11` 页；`v19.4.1` 起聚焦子代理时可直接作用于该子代理。需注意两点统计口径：订阅模型按对应公开 API 价目表计算 `API-equivalent estimate`，不等于用户实际账单，无公开价的订阅专属模型标 `N/A` 且不计入美元总额；`Cache Rate` 分母为 `input + cache_read`（不含 `cache_write`），与状态栏 `cache_hit` 分母不同。
  - `/trace` 直接打开同一看板并过滤到当前会话的 `Traces` 视图，展示每轮模型 `TTFT`、`duration` 与工具起止 span，足以区分上游等待慢、持续生成慢与本地工具慢。
  - `/debug` 负责进程级内部体检（`v19.4.9` 支持 `/debug raw-sse`、`/debug logs`、`/debug request` 跟踪阶段与重试，以及 `Report: performance issue` 的 CPU 与 `30s` 调度采样）；`/dump` 导出原始 LLM 请求 JSON。
- **仅 MLflow 独有、`/stats` 未覆盖的四类场景**：
  1. **自动化质量评测与回归门禁**：基于固定数据集跑批量 LLM-as-a-Judge 或隔离容器代码打分，统计对比改版退化并把失败 trace 自动聚合成 issue。
  2. **跨异构 Agent 统一观测**：同时汇聚 Claude Code、OpenCode、Codex CLI、Hermes Agent 与自研 Python/TS Agent 轨迹在同一后台对比。
  3. **事前流量治理与预算硬限额**：AI Gateway 在请求发出前拦截 PII、强制执行费用上限与故障切换（`/stats` 仅事后读本地日志）。
  4. **多人权限与共享资产注册表**：Web RBAC 管理、Prompt Registry、MCP Registry 与 Skill Registry 版本分发。

## See Also

- [OMP 环境变量全量参考](../omp/env-variables-reference.md) — `OTEL_EXPORTER_OTLP_*` 全量变量、`http/protobuf` 限制与 `.env` 隔离边界
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md) — `/stats`、`/trace`、`/debug`、`/dump` 的命令定义、版本演进与指标口径
- [Copilot 延迟调查：社区报告、本机用量与 OMP 计时](../copilot-gateway/copilot-latency-evidence-boundaries.md) — `stats.db` 中 `duration`、`ttft` 与 TPS 的实测解释边界
