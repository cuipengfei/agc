# NVIDIA Auto Ontology：企业数据语义层自动起草与查数架构

> Sources: `NVIDIA/auto-ontology` README 与 GitHub API 元数据, Collected 2026-12-06
> Raw: [NVIDIA/auto-ontology: Repository Metadata & README Excerpts](../../raw/agent-data-semantics/2026-12-06-nvidia-auto-ontology-readme.md)
> Updated: 2026-12-06

## Overview

`NVIDIA/auto-ontology`（Apache-2.0，创建于 2026-04-27，2026-12-06 快照 19,310 stars、1,757 forks，最新推送 2026-12-04）是 NVIDIA 开源的企业数据语义层（Ontology）框架。它通过自动起草并经业务专家认证的共享概念地图，解决 Agent 在大型杂乱数据库上查数口径错误的问题。当前首个核心场景为结构化数据分析（text-to-SQL），项目方披露在公开榜单 BIRD-Interact 与 BEAVER 上均排名第一。

## 两阶段机制与六要素本体

Auto Ontology 将工作分为“起草与认证（Generate & Certify）”和“按图答数（Answer）”两个阶段。名称中的 *Auto* 仅覆盖初稿起草，像财务收入确认规则或活跃客户定义这类未体现在表结构中的业务逻辑，仍须由领域专家测试、修订并认证。

本体围绕六个要素组织：

| 业务问题 | 本体要素 | 在系统中的对应形式 |
| --- | --- | --- |
| 概念含义是什么 | Concept | 业务术语（如 Customer、Invoice Line）、说明与同义词 |
| 数据存放在哪里 | Mapping | 术语到具体数据表与字段的映射属性 |
| 表之间如何关联 | Relationship | 显式外键以及经真实数据抽样验证的推断关联与桥表 |
| 指标如何计算 | Metric | 挂在术语下经审核复用的 SQL 计算属性 |
| 数据来自哪里 | Lineage | 术语与属性回溯到源表源字段，每次回答附带 SQL |
| 是否可以信赖 | Certification | 专家对名称、说明与指标口径审核打标 |

1. **生成与认证阶段**：接入数据源后读取表结构、字段、外键、视图与历史查询记录（可选开启 PII 标记），通过 SQL 抽样核对表值、推断并校验关联关系、从查询历史提炼指标公式，形成存储在 Postgres + pgvector 的语义图谱，并兼容 **Apache Ossie** 开放标准导入导出 YAML。专家在聊天界面或经 MCP 测试修正后认证。
2. **问答与诚实拒答阶段**：问答推理模型循环调用 `retrieve`、`run_sql`（执行前对照目录与召回表校验）与 `submit`，返回结果、SQL 与推理步骤（网页端支持明细浏览、CSV 导出与自动绘图）。遇到数据未覆盖的问题（例如在无广告数据的示例库中询问广告回报率），MCP 的 `check_answerable` 会识别覆盖度不足（如 coverage 0.5，无术语覆盖 “ad spend”），主动说明缺数据并向用户追问澄清，避免编造数字。

## 接入方式、数据源与默认模型绑定

- **客户端与权限**：提供网页界面、REST API（API token）、CLI 以及只读 MCP 服务（可接入 Cursor、Claude Desktop 与各类 Agent，按登录用户权限运行），并随仓提供 `nvidia-ontology-setup`、`nvidia-ontology-management`、`nvidia-ontology-query` 三套 Agent skill。
- **11 种数据引擎**：PostgreSQL、MySQL、Databricks、Snowflake、ClickHouse、Trino、Google BigQuery、Apache Kyuubi、HeavyDB、DuckDB、SQLite。
- **默认模型绑定 NVIDIA NIM**：四个模型角色均默认指向 NVIDIA NIM（支持替换为自托管 NIM 或 OpenAI 兼容端点）：`REASONING` 与 `NON_REASONING` 默认 `nvidia/nemotron-3.5-lightning-30b-a3b`，`EMBED` 默认 `nvidia/nemotron-3.5-embed-1b`，`RERANK` 默认 `nvidia/nemotron-3.5-rerank-8b`。配套评测仓 `NVIDIA/auto-ontology-eval` 运行在 NeMo Gym 上。
- **可选预测扩展**：默认关闭；显式启用外部 KumoRFM 后可将召回表数据（默认上限 `KUMO_MAX_TABLES` 为 20 张表）发往外部做预测性问答。

## 适用人群、场景与不适用边界

- **适用人群与受益方**：管理多套杂乱业务库的企业数据与分析工程团队、负责审核全公司统一口径的业务专家，以及需要跨团队、多 Agent 共享查数语义的 AI 应用开发者。
- **最适合的场景（README 明确列出的五项条件）**：提问开放多变且带歧义；数据跨多个来源且口径重叠冲突；业务含义需跨团队与多 Agent 复用治理；数据库文档过大超出模型上下文预算；用户按业务黑话提问需路由至正确数据源与统计粒度。
- **无需使用的边界**：若只有单个结构规整的数据库且查询问题固定，直接写 SQL 即可，不必维护本体层。

## 与 Palantir Ontology 的市场重叠与动机差异（机制推断）

以下分析基于仓库公开配置与公开商业模式推断，无内部商业数据：

- **边缘重叠区**：Palantir 以 Foundry Ontology 建立“统一企业数据语义供 AI 查数”的心智壁垒；NVIDIA 以 Apache-2.0 开源库叠加 Apache Ossie 开放标准，把“只读语义层起草 + 自然语言查数”拉成免费可迁移组件，会挤压 Palantir 在入门查数与口径统一场景的议价筹码，也为不愿被单一云数仓锁住的企业提供免费方案。
- **核心腹地差异**：Palantir 高客单价的核心在于接管业务执行闭环（含写入操作、审批调度、流程改造与驻场实施）；Auto Ontology 当前聚焦只读结构化查数与口径治理，不涉足业务写入与流程接管。
- **NVIDIA 的商业动因**：四个默认模型角色全部指向自家 Nemotron 系列与 NIM 推理服务。免费化上层容易卡住企业 AI 查数的语义层软件，属于“把互补品做成免费基础设施”，借此扫清企业部署数据分析 Agent 的障碍并拉动 GPU 算力与推理消耗。
