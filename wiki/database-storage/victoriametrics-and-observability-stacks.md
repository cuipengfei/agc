# VictoriaMetrics、VictoriaStack 与可观测性常见组合

> Sources: VictoriaMetrics 官方文档（VictoriaStack / Quick Start / FAQ）, 2026; Aliaksandr Valialkin 开源公告（2019-05-22）与 Habr 评论（2019-12-27）; The New Stack, 2024
> Raw: [VictoriaMetrics 与 VictoriaStack 官方架构、采集器分工与常见可观测性组合核验](../../raw/database-storage/2026-12-26-victoriametrics-and-victoriastack-observability.md)
> Updated: 2026-12-26

## Overview

VictoriaMetrics 是面向监控与可观测性场景的 Apache-2.0 开源时序数据库（TSDB），定位为 Prometheus 的高性能、低资源占用长期存储或直接替代方案；围绕同一套简洁运维理念，官方已将其扩展为覆盖指标、日志与链路追踪三类信号的 **VictoriaStack**。在实际生产中，需要分清可观测性三支柱的分工（Prometheus / VictoriaMetrics 管指标，ELK / Loki / VictoriaLogs 管日志，Jaeger / Tempo / VictoriaTraces 管链路），并留意 VictoriaStack 原生采集器按信号拆分（`vmagent` / `vlagent` / `vtagent`）与 OpenTelemetry Collector 单探针统一采集的边界。

## 一、在可观测性三支柱中的定位（与 Prometheus、ELK 的关系）

生产故障排查通常围绕三类遥测信号展开，VictoriaMetrics 与 Prometheus 是直接同行，ELK 负责隔壁的日志检索工种：

| 信号类型 | 典型存储内容 | 主要用途 | 常见代表方案 |
|---|---|---|---|
| **Metrics（指标）** | 按时间连续采集的数值点（CPU、内存、QPS、延迟） | 看趋势大盘、配置阈值告警 | Prometheus、VictoriaMetrics |
| **Logs（日志）** | 文本记录、报错堆栈、访问与审计流水 | 查单次请求报错原因与操作痕迹 | ELK（Elasticsearch + Logstash + Kibana）、Grafana Loki、VictoriaLogs |
| **Traces（链路追踪）** | 跨微服务的请求调用树与每段耗时（span） | 定位慢请求阻塞在哪个下游环节 | Jaeger、Grafana Tempo、VictoriaTraces |

VictoriaMetrics 由 Aliaksandr Valialkin 于 2018 年 1 月起开发（最初为解决互联网广告撮合业务中 Prometheus 的扩展瓶颈），2018 年 12 月发布单节点版，2019 年 5 月 22 日以 Apache-2.0 协议开源。官方文档、开源公告及公开访谈中未查到「Victoria」一词命名的明确官方由来。

## 二、VictoriaMetrics 与 VictoriaStack 架构特点

### 单机与三角色集群模型

VictoriaStack 将三类信号拆分为三套各自独立、均采用 Apache-2.0 协议的专用数据库，无需预先设计 schema 或索引，也不依赖外部缓存、消息队列或独立 compactor：

| 产品 | 对应信号 | 查询语言与兼容 API | 官方标称扩展能力 | 常见写入协议 |
|---|---|---|---|---|
| **VictoriaMetrics** | Metrics | MetricsQL（向后兼容 PromQL） | 单机高达 100 million 活跃时间序列与 2 million samples per second；集群达 billions 活跃时间序列与 hundreds of millions of samples per second | OTLP、Prometheus Remote Write、InfluxDB line、Graphite、DataDog、OpenTSDB |
| **VictoriaLogs** | Logs | LogsQL（全文检索、分析与模式提取） | 每天数百 TB，平均压缩后压缩比 x15 | OTLP、Elasticsearch bulk、Loki JSON、syslog、journald、DataDog |
| **VictoriaTraces** | Traces | LogsQL、Jaeger HTTP API、Tempo HTTP API | 每天数十亿 span，平均压缩后压缩比 x15 | OTLP |

三套数据库共享相同的部署抽象：小中型场景跑单节点单二进制即可；需要横向扩展时，拆分为三个可独立扩缩的集群组件——无状态 **insert**（接收写入并分片）、有状态 **storage**（持久化存储）与无状态 **select**（读取与聚合查询）。`insert` 与 `select` 只感知 `storage`，彼此互不感知，`storage` 节点间也互不感知。官方推荐以 **`vmauth`** 作为统一前端入口，负责鉴权、路由、负载均衡与多租户隔离。

### 采集器、告警与展示组件分工

- **原生采集器按信号独立，不能混为一谈**：
  - **`vmagent`** 仅负责 **Metrics（指标）**，同时支持 pull（Prometheus 服务发现与抓取）和 push 协议，为每个目标远程存储维护独立的磁盘持久化缓冲队列（相对 Prometheus 共享单一 2 小时缓冲，单路存储故障不会阻塞健康存储），并支持 relabeling、基数限制、stream aggregation 与 Kafka 读写。
  - **`vlagent`** 负责 **Logs（日志）**的原生采集与缓冲。
  - **`vtagent`** 负责 **Traces（链路追踪）**的原生采集与缓冲。
  - 若希望用单个 agent 同时采集指标、日志与链路三类信号，官方做法是部署 **OpenTelemetry Collector**（OTLP）；VictoriaStack 官方 Quick Start（`otel-single-node.yml` / `otel-cluster.yml`）即默认采用 `OpenTelemetry Collector → vmauth → 三库` 链路。
- **统一告警与异常检测**：**`vmalert`** 可对 VictoriaMetrics、VictoriaLogs 与 VictoriaTraces 统一运行告警规则和记录规则（例如在官方 Quick Start 中将 VictoriaLogs 的日志统计转为指标写回 VictoriaMetrics），并交由 Prometheus 生态的 **Alertmanager** 做去重分组与通知派发；企业/扩展场景还可搭配 `vmanomaly` 计算异常分写回 VictoriaMetrics。
- **前端展示与 AI 集成**：日常看板对接 **Grafana** 或 **Perses**，三库自带轻量内建 Web UI **`vmui`** 便于即席排障（VictoriaTraces 也支持 Jaeger UI 或 Grafana Jaeger/Tempo 数据源）；官方文档另列有面向四类组件的 MCP servers 与 agentic skills。

## 三、围绕 VictoriaMetrics 的四种常见搭配栈

线上可观测性链路一般按「采集 → 存储与查询 → 告警 → 可视化」四段串联，按团队演进阶段常见四种组合：

1. **渐进式长期存储（Prometheus + VictoriaMetrics + Grafana）**：保留既有 Prometheus 抓取配置，通过 `remote_write` 将指标持续写入 VictoriaMetrics 保存长期历史，Grafana 直接查 VictoriaMetrics 出图。
2. **轻量替代 Prometheus 指标栈（`vmagent` + VictoriaMetrics + `vmalert` + Alertmanager + Grafana）**：撤掉 Prometheus 本体，用更省内存的 `vmagent` 抓数并带独立磁盘缓冲，`vmalert` 接 Alertmanager 发告警。
3. **多厂商混搭观测栈（VictoriaMetrics + ELK/Loki + Jaeger/Tempo + OpenTelemetry Collector + Grafana/Kibana）**：按成熟度分选各柱最佳组件，采集端用 OpenTelemetry Collector 统一吐出三类信号，看板端以 Grafana 汇聚（保留 ELK 时日志检索常保留 Kibana）。
4. **官方全家桶（VictoriaStack）**：三套独立数据库（VictoriaMetrics + VictoriaLogs + VictoriaTraces）配合 `vmauth` 统一入口、`vmalert` + Alertmanager 统一告警与 Grafana/Perses 看板；采集端按信号分别用 `vmagent` / `vlagent` / `vtagent`，或统一使用 OpenTelemetry Collector。

## 证据边界

- 扩展能力数字（单机 100 million 活跃时间序列 / 2 million samples per second、集群 billions / hundreds of millions、VictoriaLogs 与 VictoriaTraces 的 x15 平均压缩比）均来自 VictoriaMetrics 官方文档与 FAQ 标称，未在本机做独立压测复核。
- 「Victoria」命名由来在已检索的官方 FAQ、2019 年开源公告与公开报道中未见明确说明，留作未知，不作猜测。

## See Also

- [数据库形态、访问模式与多存储同步边界](database-shapes-and-access-patterns.md) — 十种存储形态的 access pattern 权衡与时序汇总失真边界
- [多 Agent 黑板交接、反编排论点与基础软件信任瓶颈](../harness-engineering/blackboard-handover-and-verification-bottleneck.md) — VictoriaMetrics 作者 `@valyala` 论战、探探迁移案例与 EsMetrics 跑分对照
