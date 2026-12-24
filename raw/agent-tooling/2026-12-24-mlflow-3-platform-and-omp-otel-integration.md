# MLflow 3.x 平台能力、开源边界与 OMP OTLP 衔接摘录

> Source: [https://github.com/mlflow/mlflow](https://github.com/mlflow/mlflow) ; [https://mlflow.org/releases/](https://mlflow.org/releases/) ; [https://mlflow.org/releases/3/](https://mlflow.org/releases/3/) ; [https://mlflow.org/releases/3.9.0/](https://mlflow.org/releases/3.9.0/) ; [https://mlflow.org/releases/3.13.0/](https://mlflow.org/releases/3.13.0/) ; [https://mlflow.org/releases/3.17.0/](https://mlflow.org/releases/3.17.0/) ; [https://mlflow.org/releases/3.18.0/](https://mlflow.org/releases/3.18.0/) ; [https://mlflow.org/releases/3.19.0/](https://mlflow.org/releases/3.19.0/) ; [https://mlflow.org/docs/latest/genai/tracing/integrations/](https://mlflow.org/docs/latest/genai/tracing/integrations/) ; [https://mlflow.org/docs/latest/genai/tracing/integrations/listing/claude_code/](https://mlflow.org/docs/latest/genai/tracing/integrations/listing/claude_code/) ; [https://mlflow.org/docs/latest/genai/governance/ai-gateway/coding-agents/](https://mlflow.org/docs/latest/genai/governance/ai-gateway/coding-agents/) ; [https://mlflow.org/docs/latest/genai/mcp-registry/](https://mlflow.org/docs/latest/genai/mcp-registry/) ; [https://mlflow.org/docs/latest/genai/skill-registry/](https://mlflow.org/docs/latest/genai/skill-registry/) ; [https://mlflow.org/docs/latest/genai/skill-registry/pull-skills/](https://mlflow.org/docs/latest/genai/skill-registry/pull-skills/) ; [https://mlflow.org/docs/latest/self-hosting/](https://mlflow.org/docs/latest/self-hosting/) ; [https://mlflow.org/docs/latest/self-hosting/security/network/](https://mlflow.org/docs/latest/self-hosting/security/network/) ; [https://mlflow.org/docs/latest/self-hosting/security/basic-http-auth/](https://mlflow.org/docs/latest/self-hosting/security/basic-http-auth/) ; [https://mlflow.org/articles/otel-for-llm/](https://mlflow.org/articles/otel-for-llm/) ; [https://mlflow.org/articles/best-open-source-llm-evaluation-tools-2026/](https://mlflow.org/articles/best-open-source-llm-evaluation-tools-2026/) ; [https://mlflow.org/langfuse-alternative/](https://mlflow.org/langfuse-alternative/) ; [https://docs.databricks.com/aws/en/mlflow3/genai/tracing/faq](https://docs.databricks.com/aws/en/mlflow3/genai/tracing/faq) ; [https://langfuse.com/compare/mlflow](https://langfuse.com/compare/mlflow) ; [https://agnost.ai/blog/mlflow-vs-langfuse/](https://agnost.ai/blog/mlflow-vs-langfuse/) ; [https://github.com/mlflow/mlflow/issues/23091](https://github.com/mlflow/mlflow/issues/23091) ; [https://github.com/can1357/oh-my-pi/issues/4604](https://github.com/can1357/oh-my-pi/issues/4604) ; [https://github.com/can1357/oh-my-pi/issues/10840](https://github.com/can1357/oh-my-pi/issues/10840) ; [https://github.com/can1357/oh-my-pi/issues/12894](https://github.com/can1357/oh-my-pi/issues/12894) ; [https://github.com/can1357/oh-my-pi/blob/main/packages/coding-agent/src/telemetry-settings.ts](https://github.com/can1357/oh-my-pi/blob/main/packages/coding-agent/src/telemetry-settings.ts) ; [https://pi.dev/packages/@desek/pi-mlflow-tracing?page=56](https://pi.dev/packages/@desek/pi-mlflow-tracing?page=56)
> Collected: 2026-12-24
> Published: 2026-12-21

## 1. 仓库快照与定位（2026-12-24 查自 [https://github.com/mlflow/mlflow](https://github.com/mlflow/mlflow)）

- 许可证与治理：Apache-2.0 license；Linux Foundation 旗下项目（`MLflow Project, a Series of LF Projects, LLC`），核心维护成员以 Databricks 团队为主。
- 仓库指标（2026-12-24）：`29.7k` stars、`6.8k` forks、`373` watching、`189` releases（Latest：`MLflow 3.19.0`，2026-12-21 发布）、`15,472` commits、`1,313` contributors、Used by `69K`（`+ 69,132`）。
- 代码语言占比：`Python 57.9%`、`TypeScript 35.6%`、`JavaScript 5.4%`、`Java 0.3%`、`R 0.3%`、`Shell 0.2%`、`Other 0.3%`。
- README 定位与数据摘录：
  - "The open source AI engineering platform for agents, LLMs, and ML models."
  - "With over 60 million monthly downloads, thousands of organizations rely on MLflow each day to ship AI to production with confidence."
  - "Supports Python, TypeScript/JavaScript, Java and any other programming language. MLflow also natively integrates with OpenTelemetry and MCP."
  - "We offer one-line automatic tracing for more than 60 frameworks."（注：`[https://mlflow.org/docs/latest/genai/tracing/integrations/](https://mlflow.org/docs/latest/genai/tracing/integrations/)` 页首正文仍写 "40+ popular LLM and AI agent libraries and frameworks"。）
  - 快速启动：`uvx mlflow server`（默认界面 `http://localhost:5000`），另提供向导脚本 `curl -LsSf [https://mlflow.org/wizard/setup.sh](https://mlflow.org/wizard/setup.sh) | sh`（在安装了 Claude Code、Codex 或 OpenCode 的 Git 仓库中运行）。
  - 四大 LLMs & Agents 核心组件：Observability（基于 OpenTelemetry）、Evaluation（50+ 内置指标与 LLM judges，支持自定义）、Prompts & Optimization（版本、血缘与自动优化）、AI Gateway（OpenAI 兼容接口，路由、限流、fallback、凭据管理、guardrails 与 A/B 流量切分）。
  - 传统 Model Training 能力完整保留：Experiment Tracking、Model Evaluation、Model Registry 与 Deployment（Docker、Kubernetes、Azure ML、AWS SageMaker 等）。

## 2. MLflow 3.x 演进与版本节点（2025-06 至 2026-12）

- **MLflow 3（2025-06-11）**（`[https://mlflow.org/releases/3/](https://mlflow.org/releases/3/)`）：引入一等实体 `LoggedModel`，统一传统 ML 与 GenAI 应用的版本追踪与血缘。
- **MLflow 3.5.0+**（`[https://mlflow.org/docs/latest/self-hosting/security/network/](https://mlflow.org/docs/latest/self-hosting/security/network/)`）：默认 tracking server 为基于 FastAPI 的 `uvicorn`，内置 DNS rebinding（`--allowed-hosts`）、CORS（`--cors-allowed-origins`）、clickjacking（`--x-frame-options`）等网络保护中间件；不适用于 Flask 直连、`--gunicorn-opts` 或 `--waitress-opts`。
- **MLflow 3.6.0 / 3.7.0**（`[https://mlflow.org/articles/otel-for-llm/](https://mlflow.org/articles/otel-for-llm/)`、`[https://mlflow.org/docs/latest/self-hosting/](https://mlflow.org/docs/latest/self-hosting/)`）：
  - `3.6.0+`：服务端原生开放 OTLP 接收端点 `/v1/traces`（仅支持 OTLP over HTTP，不支持 gRPC；需要 SQL 后端存储）。
  - `3.7.0+`：默认 tracking 存储后端从文件目录 `./mlruns` 变更为 SQLite（`sqlite:///mlflow.db`，见 Issue `#18534`），且 `/v1/traces` 开始支持 `gzip` 或 `deflate` 压缩。
- **MLflow 3.9.0（2026-01-30）**（`[https://mlflow.org/releases/3.9.0/](https://mlflow.org/releases/3.9.0/)`）：推出 `MemAlignOptimizer`（从历史人工反馈提炼评审准则并在运行时检索相关示例的 judge 优化算法）、Judge Builder UI、MLflow Assistant（最初以 Claude Code 为引擎）以及 GenAI Experiment Overview 性能看板。
- **MLflow 3.11.0 / 3.11.1（2026-04-07）**（`[https://mlflow.org/releases/archive/](https://mlflow.org/releases/archive/)`、`[https://mlflow.org/articles/otel-for-llm/](https://mlflow.org/articles/otel-for-llm/)`）：`3.11+` 支持 `MLFLOW_ENABLE_OTEL_GENAI_SEMCONV=true` 以 `gen_ai.*` 语义约定导出 OTLP；`3.11.1` 引入早期 Automatic Issue Detection、Gateway 预算管理与 Pickle-Free Models。
- **MLflow 3.13.0（2026-05-29）**（`[https://mlflow.org/releases/3.13.0/](https://mlflow.org/releases/3.13.0/)`、`[https://mlflow.org/docs/latest/self-hosting/security/basic-http-auth/](https://mlflow.org/docs/latest/self-hosting/security/basic-http-auth/)`）：
  - 内置 Role-Based Access Control（RBAC）与 Web Admin UI（移除 3.13 之前的旧版单资源权限 API）；通过 `mlflow server --app-name basic-auth` 启用，要求设置 `MLFLOW_FLASK_SERVER_SECRET_KEY` 及至少 12 字符的 `MLFLOW_AUTH_ADMIN_PASSWORD`（无默认管理员密码）。
  - 策略驱动的 Trace Retention 与 Auto Archival（YAML 配置 `trace_archival`，按 server → workspace → experiment 解析并归档到对象存储如 `s3://`）。
  - Coding Agents 经 AI Gateway 一键接入（如设置 `ANTHROPIC_BASE_URL` 指向网关代理端点）、官方 Kubernetes Helm chart（需 Kubernetes 1.23+ 与 Helm 3.8+）、Hermes Agent 支持（网关接入 + 社区 `hermes-otel` 插件导出 OTLP trace）。
- **MLflow 3.14.0（2026-06-17）**（`[https://mlflow.org/releases/](https://mlflow.org/releases/)`）：`mlflow agent setup` 一条命令接入、Review Queues、Pytest GenAI 回归测试集成、浏览器内 LLM Playground。
- **MLflow 3.15.0（2026-07-31）——实验性 MCP Registry**（`[https://mlflow.org/docs/latest/genai/mcp-registry/](https://mlflow.org/docs/latest/genai/mcp-registry/)`）：
  - 标注为 Experimental；基于开放 MCP registry 规范管理 `server.json`，可从官方 MCP registry 导入或自建登记。
  - 三实体模型：`MCPServer`（元数据）、`MCPServerVersion`（semver 版本、工具定义与 `draft`/`active`/`deprecated`/`deleted` 状态）、`MCPAccessEndpoint`（URL + transport type，绑定到特定版本或 alias）。
  - 自动发现并编目每个 MCP server 暴露的 tools，生成可直接复制到 Claude Code 与 `.mcp.json` 的连接指令。
- **MLflow 3.17.0（2026-10-06）**（`[https://mlflow.org/releases/3.17.0/](https://mlflow.org/releases/3.17.0/)`）：
  - 细粒度共享资源权限：RBAC 覆盖 runs、traces、assessments、logged models、review queues，以及 model、prompt、scorer、MCP-server versions，并新增显式 `DENY` 权限（使用受父容器约束的通配符作用域，不支持按单条 run 或 trace ID 授权）。
  - SQL 后端 trace 每日预聚合（`MLFLOW_SQL_TRACE_ROLLUPS_ENABLED=true`）：需在停写窗口执行 schema 升级，不支持跨版本滚动升级。
  - 集成 TypeSafe System One（`Jev`）裁判模型、`mlflow.typesafe.autolog()` 追踪与 AI Gateway 治理。
- **MLflow 3.18.0（2026-11-02）**（`[https://mlflow.org/releases/3.18.0/](https://mlflow.org/releases/3.18.0/)`、`[https://mlflow.org/docs/latest/genai/skill-registry/](https://mlflow.org/docs/latest/genai/skill-registry/)`、`[https://mlflow.org/docs/latest/genai/skill-registry/pull-skills/](https://mlflow.org/docs/latest/genai/skill-registry/pull-skills/)`）：
  - **Automatic Issue Detection**：Issues 页自动把反复出现的错误回答、工具调用失败、慢响应与异常花费聚合成 issue 并关联 span 证据；可生成带上下文的修复提示词给 coding agent，支持按需或日/周定时扫描与 GitHub/GitLab 合并 PR webhook（`/api/3.0/mlflow/issues/merge-webhook`）自动关闭；要求 Linux/macOS 上的 SQL 后端及后台任务执行。
  - **Agent Skill Registry（实验性）**：托管包含 `SKILL.md` 及配套脚本/参考文档的技能包；支持本地目录上传（存为 MLflow artifacts）或登记 Git / OCI / ZIP 外部源；采用整数版本号（从 `1` 起）、`draft`/`active`/`deprecated`/`deleted` 状态、内容摘要校验与 alias（如 `production`）；拉取命令 `mlflow skills pull` 明确声明："Pulling writes files; it does not execute scripts or change your agent's configuration."（目标目录须不存在或为空）。
  - 评估与 trace 对比重设计，及实验性 `mlflow.genai.compare_evaluations()` Python API（配对对比与置信区间，支持 CI 中 `assert_improved`）。
  - **在线自定义 Python 代码打分（实验性）**：在隔离的 job containers 中对实时 trace / 会话自动运行自定义 Python scorer（禁网、只读根文件系统、CPU/内存/时长限制、不继承服务端凭据、禁止回退宿主机执行）；要求 SQL 后端、本地 Docker daemon、单服务器副本及客户端 `MLFLOW_SERVER_ENABLE_CUSTOM_SCORERS=true`。
- **MLflow 3.19.0（2026-12-21）**（`[https://mlflow.org/releases/3.19.0/](https://mlflow.org/releases/3.19.0/)`）：
  - 最低支持 Python 版本提升至 **Python 3.11+**（PR `#27252`）；说明要求 SQL 后端升级前备份数据库并按数据库升级指南完成迁移后再重启（`pip install --upgrade mlflow==3.19.0`）。
  - 新增 `mlflow.genai.detect_issues()` 与 `mlflow.genai.get_issue_detection_run()` 从 Python/notebook/定时任务触发问题发现。
  - 新增 Filter with AI（配合 AI Gateway 端点把自然语言转为结构化 trace 过滤条件）与 Sessions 层级分组浏览。
  - 单轮评估数据集支持 `Add record -> From traces` 及从 Prompt Playground 保存已解析消息作为回归测试用例（需 SQL 后端）。

## 3. Coding Agents 追踪、AI Gateway 与历史缺陷核验

- **官方 Auto Tracing Integrations（Coding Agents & Long-Running Agents）**（`[https://mlflow.org/docs/latest/genai/tracing/integrations/](https://mlflow.org/docs/latest/genai/tracing/integrations/)`）：列出 8 项——`Claude Code`、`OpenCode`、`OpenHands`、`Codex CLI`、`Gemini CLI`、`Hermes Agent`、`Omnigent`、`Qwen Code`；未单列 OMP（`oh-my-pi`）。
- **Claude Code 接入形态**（`[https://mlflow.org/docs/latest/genai/tracing/integrations/listing/claude_code/](https://mlflow.org/docs/latest/genai/tracing/integrations/listing/claude_code/)`）：
  - 插件方式（免本地 Python 环境）：`claude plugin marketplace add mlflow/mlflow --sparse .claude-plugin` + `claude plugin install mlflow-tracing@mlflow-plugins` + `/mlflow-tracing:setup`。
  - CLI 方式（需 `MLflow >= 3.4`）：`mlflow autolog claude` 在项目 `.claude/settings.json` 写入 hooks。
  - 记录内容：用户 prompt 与助手回复、工具调用入参/出参、子 agent 嵌套轨迹、skill 使用、每次调用与会话的 token/成本、分步延迟与会话元数据。
- **AI Gateway Coding Agents**（`[https://mlflow.org/docs/latest/genai/governance/ai-gateway/coding-agents/](https://mlflow.org/docs/latest/genai/governance/ai-gateway/coding-agents/)`）：覆盖 `Claude Code`（可用 Anthropic 订阅）、`OpenAI Codex`（可用 OpenAI 订阅）、`Gemini CLI`（可用 Google 订阅）、`Hermes Agent`（自定义 provider），提供统一 trace、全局/工作区预算告警与硬限额、PII 脱敏与内容 guardrails。
- **历史自定义 base_url 缺陷已修复**（`[https://github.com/mlflow/mlflow/issues/23091](https://github.com/mlflow/mlflow/issues/23091)`）：2026-05-06 报告于 MLflow `3.12.0`，AI Gateway 的 Anthropic provider 硬编码 `[https://api.anthropic.com/v1](https://api.anthropic.com/v1)`、忽略 secret `auth_config` 中的 `api_base`；已于 2026-05-10 经 PR `#23167`（`gateway: honor Anthropic api_base from secret auth_config`）修复关闭。

## 4. 开源自托管 vs Databricks 托管版 vs 竞品（Langfuse / Arize Phoenix）

- **Databricks 官方 FAQ（2026-10-09 更新）**（`[https://docs.databricks.com/aws/en/mlflow3/genai/tracing/faq](https://docs.databricks.com/aws/en/mlflow3/genai/tracing/faq)`）：
  - 明确声明："Managed MLflow on Databricks is the same open-source MLflow — tracing, evaluation, LLM judges, scorers, the prompt registry, and human feedback are all open-source APIs, so your data and code stay portable."
  - 开源版与托管版共有：Data model/APIs/SDK、Tracing/autolog/trace UI、Evaluation（`mlflow.genai.evaluate`、内置 LLM judges、scorers）、Prompt registry、Human feedback & labeling。
  - 托管版附加能力：托管 Review App、Unity Catalog Delta 表存储（SQL 可查且无非 UC 实验的 `100,000` trace 总量上限）、Workspace 与 Unity Catalog 权限/OBO 鉴权/系统表审计日志、托管 Genie Code 与 AI/BI 看板、持续采样评分的托管生产监控、Declarative Automation Bundles / MLOps Stacks。
  - Tracing 延迟参考（异步写入）：单条 trace `~10 KB` 约 `~1 ms`、`~1 MB` 约 `50–100 ms`、`~10 MB` 约 `150+ ms`。
- **Langfuse 对比文档（2026-12 核对，竞品立场）**（`[https://langfuse.com/compare/mlflow](https://langfuse.com/compare/mlflow)`）：
  - 开源 MLflow 后端为关系型数据库（默认 SQLite，规模化用 PostgreSQL、MySQL 或 MSSQL）配 artifact store；Trace Archival 把旧 span payload 移入对象存储后仍可读，但**停止正文内容搜索且归档不可撤销**；3.17.0 的每日 rollup schema 升级要求停写。
  - 开源 MLflow 自 3.13 内置 RBAC，SSO 通过社区维护的 OIDC 插件或反向代理实现。
  - Langfuse 核心为 MIT 许可（附加企业特性需商业许可；免费自托管版含企业 SSO 与组织级 RBAC），自托管与云版共用 ClickHouse 宽表架构（适合高吞吐 trace 全文检索）。
- **MLflow 官方文章与第三方对比核对**（`[https://mlflow.org/articles/best-open-source-llm-evaluation-tools-2026/](https://mlflow.org/articles/best-open-source-llm-evaluation-tools-2026/)`，`2026-10-21`；`[https://mlflow.org/langfuse-alternative/](https://mlflow.org/langfuse-alternative/)`；`[https://agnost.ai/blog/mlflow-vs-langfuse/](https://agnost.ai/blog/mlflow-vs-langfuse/)`，`2026-12-12`，实测 MLflow `3.18.1` vs Langfuse `4.98.0`）：
  - MLflow 官方文章同样确认：开源版自带鉴权与 RBAC，SSO 经 OIDC 插件或反代实现；Arize Phoenix 为 `Elastic License 2.0`（源码可用协议）。
  - 运维足迹差异：MLflow 自托管为 server + 单一关系型数据库 + 对象存储（官方 `docker-compose/` 提供 MLflow + PostgreSQL + RustFS）；Langfuse 完整自托管需 5+ 组件（Web/Worker 容器、ClickHouse、PostgreSQL、Redis/Valkey、S3 兼容对象存储）。

## 5. OMP 原生 OTLP 导出对接 MLflow `/v1/traces` 证据与边界

- **MLflow OTLP 接收契约**（`[https://mlflow.org/articles/otel-for-llm/](https://mlflow.org/articles/otel-for-llm/)`，`2026-12-09`）：
  - MLflow `3.6.0+` 配 SQL 后端开放 `/v1/traces`（仅 HTTP，不接 gRPC）。
  - 任意带 OTel SDK 的客户端只需设置 `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=http://<server>/v1/traces` 与 `OTEL_EXPORTER_OTLP_TRACES_HEADERS=x-mlflow-experiment-id=<id>`，无需在应用内引入 MLflow SDK。
  - 接收端原生识别 OpenTelemetry GenAI 语义约定（`gen_ai.operation.name`、`gen_ai.request.model`、`gen_ai.provider.name`、`gen_ai.usage.input_tokens`、`gen_ai.usage.output_tokens`、`gen_ai.input.messages`、`gen_ai.output.messages`）并兼容 OpenLLMetry、OpenInference、Vercel AI SDK 属性。
- **OMP 原生 OTLP 支持**（`[https://github.com/can1357/oh-my-pi/blob/main/packages/coding-agent/src/telemetry-settings.ts](https://github.com/can1357/oh-my-pi/blob/main/packages/coding-agent/src/telemetry-settings.ts)`、`#4604`、`#12894`）：
  - 设置项 `telemetry.otlpExportEnabled` 默认 `true`（改动于下次启动生效）。
  - `#4604`（`2026-07-05`）：OMP 原有 `NodeTracerProvider` + `OTLPTraceExporter`（仅 `http/protobuf`）导出 `@oh-my-pi/pi-agent-core` 的 GenAI semconv spans（`invoke_agent`、`chat`、`execute_tool`、oneshot handoff/compaction/branch-summary）与 `pi.gen_ai.*` 扩展属性；该 issue 补齐了 OTLP logs 与 metrics，每个信号由 `OTEL_*_EXPORTER=none`、`OTEL_SDK_DISABLED` 与 `http/protobuf` 协议检查独立门控；讨论中提及 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` 控制 span 是否采集消息正文。
  - `#12894`（`2026-09-22`，由 `#12897` 关闭）：确认并补齐 `OTEL_EXPORTER_OTLP_HEADERS` 与按信号 `OTEL_EXPORTER_OTLP_TRACES_HEADERS` 请求头支持；`OTEL_*` 仅从启动环境读取（参见仓库 `wiki/omp/env-variables-reference.md`）。
- **OMP 并发进程 OTel metrics 碰撞已知问题**（`[https://github.com/can1357/oh-my-pi/issues/10840](https://github.com/can1357/oh-my-pi/issues/10840)`）：
  - `2026-09-04` 报告于 OMP `v18.1.2`：默认 resource 仅含 `{service.name: "oh-my-pi"}` 加环境检测器，缺少进程级 `service.instance.id`，同一主机多进程并发时累计计数器与直方图写入相同时间序列（报告主机约 `400` 会话/天测得单模型 `gen_ai.client.token.usage` 约 `1,900` 次/小时计数器重置）；同时 `gen_ai.client.token.usage` 携带按每次子代理生成而变化的无界标签 `pi.gen_ai.agent.id`（9 天内单机产生 `225` 个不重复 ID）。
  - `2026-10-04` 报告作者针对 `main` `6d8552d7` 复核：`packages/coding-agent/src/telemetry-export-otlp.ts` 仍未提供进程级 `service.instance.id`，且第 263–265 行仍携带无界 `omp.gen_ai.agent.id`（仅命名空间改名，基数问题仍在）；修复 PR `#10842` 仍处于 `OPEN`/未合并状态；随后该 issue 因 45 天无活动被标 `stale` 并于约 2 周前由 `roboomp` 关闭为 `not planned`。
  - 报告作者给出的规避方案：设置 `OTEL_METRICS_EXPORTER=none` 关闭 metrics 信号，仅依赖 traces/logs。
- **Pi 社区扩展对照**（`[https://pi.dev/packages/@desek/pi-mlflow-tracing?page=56](https://pi.dev/packages/@desek/pi-mlflow-tracing?page=56)`）：`@desek/pi-mlflow-tracing`（`0.1.0`，`2026-08-04`，Apache-2.0，零依赖）为 Pi 提供默认关闭（需 `PI_MLFLOW_ENABLE=1`）的 MLflow OTel span 导出扩展；OMP 已内置 OTLP `http/protobuf` 导出，无需安装该扩展。
- **未实测边界（2026-12-24）**：本会话未在本机启动 `uvx mlflow server` 联调 OMP，因此 OMP 当前安装版本默认导出的 OTLP span 在 MLflow UI 中的字段呈现粒度，以及未显式设置 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` 时是否携带 prompt/tool 正文，均属未实测项。
