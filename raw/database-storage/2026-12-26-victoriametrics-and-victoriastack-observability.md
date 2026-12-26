# VictoriaMetrics 与 VictoriaStack 官方架构、采集器分工与常见可观测性组合核验

> Source: VictoriaStack 官方文档 https://docs.victoriametrics.com/victoriastack/ ；VictoriaStack Quick Start https://docs.victoriametrics.com/victoriastack/quick-start/ ；VictoriaMetrics FAQ https://docs.victoriametrics.com/victoriametrics/faq/ ；Aliaksandr Valialkin 开源公告（2019-05-22）https://valyala.medium.com/open-sourcing-victoriametrics-f31e34485c2b ；The New Stack KubeCon24 报道 https://thenewstack.io/kubecon24-victoriametrics-simpler-alternative-to-prometheus/ ；Habr 2019-12-27 valyala 评论 https://habr.com/ru/articles/482272/
> Collected: 2026-12-26
> Published: 2019-05-22; 2026

## 一、VictoriaMetrics 起源与核心定位

- **起源时间线**：Aliaksandr Valialkin 于 **2018 年 1 月**启动开发（最初为一家互联网广告撮合业务解决 Prometheus 扩展瓶颈），2018 年 9 月首次公开提及，2018 年 12 月发布单节点版本，**2019 年 5 月 22 日**以 **Apache-2.0** 协议正式开源（Medium 公告及 Habr 评论）。
- **定位**：开源、高性能、资源高效的**时序数据库（Time Series Database, TSDB）**与监控指标方案，主打与 Prometheus + Grafana 生态的无缝集成及极低运维复杂度。
- **扩展上限（官方 FAQ 基于真实使用记录）**：
  - **单节点版本（Single-node）**：垂直扩展，单二进制无外部缓存或队列依赖，可承载高达 **1 亿（100 million）活跃时间序列**与 **200 万样本/秒（2 million samples per second）**。
  - **集群版本（Cluster）**：同时支持垂直与水平扩展，可承载**数十亿（billions）活跃时间序列**与**数亿样本/秒（hundreds of millions of samples per second）**。
- **命名由来核查边界**：检索官方 FAQ、2019 年开源公告及公开访谈，未查到「Victoria」一词命名的明确官方由来说明（产品从 2018 年立项即称 VictoriaMetrics）。

## 二、VictoriaStack：三类信号与统一组件模型

官方将全栈开源可观测性套件命名为 **VictoriaStack**，包含三套相互独立的 Apache-2.0 专用数据库，分别对应可观测性三支柱（Metrics / Logs / Traces），共享同一设计理念与运维模型（无需预先设计 schema 或索引，无外部缓存、消息队列或独立 compactor 依赖）：

| 信号类型 | 产品 | 查询语言 / 兼容 API | 官方标称扩展能力 | 支持的常见写入协议 |
|---|---|---|---|---|
| **Metrics（指标）** | VictoriaMetrics | MetricsQL（向后兼容 PromQL 并扩展函数） | 数十亿活跃时间序列、每秒数百万至数亿样本 | OpenTelemetry (OTLP)、Prometheus Remote Write、InfluxDB line、Graphite、DataDog、OpenTSDB |
| **Logs（日志）** | VictoriaLogs | LogsQL（支持全文检索、分析与模式提取） | 每天数百 TB，平均压缩后压缩比 **x15** | OpenTelemetry (OTLP)、Elasticsearch bulk、Loki JSON、syslog、journald、DataDog |
| **Traces（链路追踪）** | VictoriaTraces | LogsQL、Jaeger HTTP API、Tempo HTTP API | 每天数十亿 span，平均压缩后压缩比 **x15** | OpenTelemetry (OTLP) |

### 统一架构与组件职责

- **单机或三角色集群**：三套数据库均既可作为单二进制运行，也可拆成三个可独立扩缩的集群组件：
  - 无状态 **insert**：接收写入数据并按分片发往存储节点；
  - 有状态 **storage**：持久化与管理数据；
  - 无状态 **select**：处理查询请求并汇总返回。
  - `insert` 与 `select` 只感知 `storage`，彼此互不感知，`storage` 节点之间亦互不感知，支持灵活子集群拓扑。
- **统一入口 `vmauth`**：承担用户认证、请求路由、负载均衡与多租户隔离（官方建议用 `vmauth` 为 `insert`/`select` 或三库做统一入口）。
- **原生采集器按信号拆分（关键纠偏点）**：
  - **`vmagent`**：仅针对 **Metrics（指标）**。支持 Prometheus 服务发现与 pull 抓取，也支持 push 协议（InfluxDB/Graphite/OpenTSDB/DataDog/OTLP/CSV/JSON），为每个目标存储提供独立磁盘持久化缓冲队列（对比 Prometheus 共享单一 2 小时缓冲），支持 relabeling、基数限制、stream aggregation 与 Kafka 读写。
  - **`vlagent`**：官方原生 **Logs（日志）**采集与缓冲代理。
  - **`vtagent`**：官方原生 **Traces（链路追踪）**采集与缓冲代理。
  - **统一单探针方案**：需要一个 agent 同时采集指标、日志与链路追踪三类信号时，官方使用 **OpenTelemetry Collector**（OTLP），且 VictoriaStack Quick Start（`otel-single-node.yml` / `otel-cluster.yml`）默认正是以 OpenTelemetry Collector → `vmauth` → 三库方式接入。
- **告警与异常检测**：**`vmalert`** 可同时对 VictoriaMetrics、VictoriaLogs 与 VictoriaTraces 执行告警与记录规则（例如在 Quick Start 中把 VictoriaLogs 日志计数转成指标写回 VictoriaMetrics），并与 Prometheus 生态的 **Alertmanager** 集成派发通知；另提供 **`vmanomaly`**（Enterprise / 异常检测）计算统一异常分写回 VictoriaMetrics。
- **可视化前端**：官方集成 **Grafana** 与 **Perses**，三库自带轻量内建 Web 界面 **`vmui`** 供临时排障与即席查询（VictoriaTraces 亦支持 Jaeger UI 或 Grafana Jaeger/Tempo 数据源浏览）。
- **AI / MCP 工具面**：官方文档已列出针对 VictoriaMetrics、VictoriaLogs、VictoriaTraces 与 vmanomaly 的 MCP servers 与 agentic skills。

## 三、与 Prometheus、ELK 的分工及常见生产搭配

- **三支柱分工**：
  - **Metrics（指标）**：Prometheus 与 VictoriaMetrics 是直接同行，负责按时间采集数值指标、画趋势大盘与阈值告警。
  - **Logs（日志）**：ELK（Elasticsearch + Logstash + Kibana）、Grafana Loki 与 VictoriaLogs 负责文本日志存储与全文/字段检索。
  - **Traces（链路追踪）**：Jaeger、Grafana Tempo 与 VictoriaTraces 负责跨微服务请求调用树与分段耗时定位。
- **围绕 VictoriaMetrics 的四种典型部署组合**：
  1. **渐进式长期存储**：保留既有 Prometheus 抓取，经 `remote_write` 写入 VictoriaMetrics 做长期存储，前端接 Grafana。
  2. **轻量替代 Prometheus 指标栈**：`vmagent` + VictoriaMetrics（单机或集群）+ `vmalert` + Alertmanager + Grafana。
  3. **多厂商混搭观测栈**：指标用 VictoriaMetrics、日志用 ELK 或 Loki、链路用 Jaeger 或 Tempo，采集端用 OpenTelemetry Collector 统一汇流，展示端统一用 Grafana（或日志保留 Kibana）。
  4. **官方全家桶（VictoriaStack）**：三库独立运行（VictoriaMetrics + VictoriaLogs + VictoriaTraces），采集端按需选用专用原生代理（`vmagent` / `vlagent` / `vtagent`）或统一的 OpenTelemetry Collector，统一经 `vmauth` 接入路由与鉴权，由 `vmalert` + Alertmanager 负责告警，Grafana/Perses + `vmui` 负责展示。
