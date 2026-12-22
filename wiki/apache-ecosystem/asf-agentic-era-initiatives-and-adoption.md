# Apache 基金会在 Agentic 时代的动向、项目与采用现状

> Sources: Apache Incubator 项目清单与孵化提案, 2026-12-22; ASF Responsible AI Initiative (`rai.apache.org`), 2026-12; ASF Tooling 2026 报告 (`tooling.apache.org/atr-2026.html`), 2026-12; ASF Board Minutes (`Responsible_AI.html`) 与 Legal Affairs (`generative-tooling.html`), 2026-07 至 2026-12; GitHub `org:apache` 仓库快照, 2026-12-22
> Raw: [Apache Software Foundation in the Agentic Era: Initiatives, Incubating Projects, Legacy Evolutions, and Adoption Snapshot](../../raw/apache-ecosystem/2026-12-22-asf-agentic-projects-governance-and-adoption.md)
> Updated: 2026-12-22

## Overview

2025 至 2026 年底，Apache 基金会（ASF）在 agentic 时代沿三条主线推进：基金会自身搭建托管 AI 基础设施与开源维护框架、在孵化器引入一批 Agent 原生项目、以及推动老牌数据/流计算/编译/观测旗舰向 Agent 场景适配。从 2026-12-22 的实际采用度看，ASF 在开发者 Agent 圈整体热度靠边、未产出大众现象级工具，真正接近主流的是获大厂联合支持的开放语义标准 **Apache Ossie** 以及存量企业数据底座的权限与语义接入。

## 一、ASF 基金会层面的 AI 运营底座、治理与法务边界

1. **Responsible AI Initiative（`rai.apache.org`）与四层基础设施**：为解决各项目 committer 自购模型账号导致的费用、合规与敏感安全数据失控问题，ASF 搭建 Workloads → Agents → Services → Models 四层托管架构：
   - **`llmao`（`llm.apache.org`）**：凭 ASF 账号认证的多模型网关，按项目分配预算，后端含企业条款前沿模型与 ASF 自托管模型（敏感材料不出 ASF 基础设施）。
   - **`Governor`**：fork 自 AI Alliance `Gofannon` 的持久化 Agent 工作台，支持重放、停止、重连与凭据脱敏。
   - **`Sourcelume`**：AI 训练数据来源追踪与校验工具。
   - **安全扫描与 ATR 联动**：2026 年 8 月起联合 ASF Security 对 `230` 个 ASF 仓库执行 AI 安全扫描，并用于硬化 `2026-12-01` 转正的 Apache Trusted Releases（ATR，截至 11 月已有 `28` 个项目经 ATR 发布，占 11 月 ASF 发版量的 `14%`）；Tooling 团队先期建成的 AI 基础设施于 2026 年 11 月移交至 Responsible AI Initiative。
2. **Apache Magpie（`apache/magpie`，2026-06-17 直接立项为 TLP，179 stars / 157 forks）**：面向开源维护者的跨 agent 技能与安全隔离框架（适配 Claude Code、Codex、Antigravity、Copilot、Pi、Goose），覆盖 issue/PR 分诊、代码审查、贡献者带教、草稿修复与端到端 CVE 响应。核心约束包括：无全自动模式（每条评论、邮件、PR 均由 agent 起草、人类发布）、读取真实代码前先进入文件/网络沙盒并剥离凭据、确定性规则拦截危险 shell 命令，以及提供 `/magpie-utilities:prepare-for-agents` 帮仓库配置 `AGENTS.md` 与每族约 `~0.2–2.0k` tokens 的 skill 预算。目前处于 ASF 项目与 Python Core 团队试点阶段。
   - **同名消歧**：本项目与第三方 Antigravity 代理桥接插件 Magpie（`@magpie-community/opencode-agy-cli-auth`）毫无关联。
3. **内部治理博弈与法务红线**：ASF 董事会于 `2026-06-17` 搁置、`2026-07-15` 否决了成立 Responsible AI Executive Committee 的特别决议，后于 `2026-07-22` 改由决议任命 Jeff Genender 牵头。ASF Legal（`generative-tooling.html`）引用美国版权局 2025 年 1 月报告明确：纯 AI 生成物不受版权保护，提示词本身通常不足以构成人类创作；ICLA 第 7 条（完整披露第三方出处）对 AI 输出不可行；按 ICLA 第 4 条，贡献者须自行确认所用 AI 工具条款不违背开源定义且授予足够授权权利。

## 二、新进孵化的 Agent 时代项目与老牌旗舰演化

| 项目与状态（2026-12-22） | 定位与关键能力 | 实际采用热度判定 |
| --- | --- | --- |
| **Apache Ossie**（Incubating `2026-06-19`，`3,035` stars） | 源自 Open Semantic Interchange（OSI），定义四层厂商中立业务指标/维度/本体规范，解决 BI 与 AI 查数口径打架 | **最接近行业标准**：提案记载 Snowflake、Salesforce、Dremio、dbt Labs 已按 OSI 上线，Databricks 公开支持，Gravitino 2.0 接入；但规范本身尚在 `0.1.x` 未发首个 ASF 正式版 |
| **Apache Gravitino 2.0 + MCP Gateway**（主仓 TLP `3,517` stars；网关 `4` stars beta） & **Polaris**（TLP `2,150` stars） | Gravitino 2.0（1,300+ commits）集成 Ossie 语义与统一 MCP Server；`gravitino-mcp-gateway` 提供 OAuth/SSO、AES-256-GCM 凭据代换与工具过滤；Polaris 提供官方 Python MCP Server | 主目录底座成熟；AI/MCP 网关尚在极早期 beta |
| **Apache Doris / Pinot Agent 周边**（Doris `16,340` stars；`doris-mcp-server` `363` stars、`doris-skills` `58` stars、`doris-cli` `18` stars） | Doris 与 Pinot 将定位改写为面向 AI agent 的实时分析与混合检索数据库；`doris-mcp-server` v1.0 改为 8 域 55 子能力渐进披露，`doris-skills` 以 `SKILL.md` 覆盖集群运维与源码开发/PR 审查 | 主库成熟，MCP/Skills 周边处于早期尝鲜；全 ASF 十余个官方 MCP 仓库高度分化（`0`–`363` stars），且 2026 年已披露 `CVE-2026-34476`（SkyWalking MCP `0.1.0` SSRF）与 `CVE-2026-154815`（IoTDB MCP Server `0.3.0` 授权缺陷） |
| **Apache Maka**（Incubating `2026-08-13`，`6,123` stars，v`0.3.0`） | 本地优先 AI agent 运行时与零 Electron 多端工作台（Rust Host + AppKit/Direct2D/GTK4/UIKit/终端 GUI/Web），追加式 SQLite 记录全流程、6 路 IM 桥接、Git worktree 并行、OS 沙盒及接管外部 Claude Code/Codex/Antigravity | GitHub 最红的新孵化面孔，热在极客尝鲜圈，诞生约 7 个月、尚处 `0.3.0` 早期 |
| **Apache Burr**（`2,619` stars，Incubating `2025-05-24`） & **Hamilton**（`2,658` stars，Incubating `2025-04-12`） | DAGWorks 捐赠的轻量 Python 进程内框架：`Burr` 用可追踪回放状态机图写 Agent 流程（含 OpenTelemetry）；`Hamilton` 做数据与 LLM DAG 编排 | 口碑稳健的小众务实派，体量远低于大众顶流框架 |
| **Apache Casbin Gateway**（Casbin Incubating `2026-02-07` `20,561` stars；网关 `657` stars） | Go 写的本机/团队编码代理总入口，接 20+ coding agent 到 `44` 家模型商，记权限与开销并自动给上游 API 打 `A–F` 真伪分（测偷换模型或伪造缓存） | 主权限库成熟；AI 网关刚在极客圈传播 |
| **Apache Flink Agents**（`510` stars，v`0.3.0` / `1.0-SNAPSHOT`） | 结合 Flink 高吞吐低延迟事件流、状态容错与自主 Agent（LLM/工具/记忆），主打数据流驱动的后台 Agent | Flink 圈内关注度高，尚在向 1.0 演进 |
| **Apache TVM TIRx**（`136` stars，`2026-11-03` 发文） | 基于未来 GPU kernel 将全部由 AI agent 编写、优化与验证的判断，构建极简可扩展 Python/C++/Rust 编译中间层 | 超前研究型探索，刚起步 |
| **Apache SkyWalking AI Sessionizer**（`8` stars） | 面向跨进程、长生命周期、多子 agent 的对话级可观测建模与证据分级 | 极早期试验品，仅实现 Claude Code 适配器，Codex 在计划中 |
| **Aegis MCP Governance Gateway**（提案讨论中） | 拟置于 Apache 数据/流引擎前的默认拒绝式 MCP 治理网关（含与 Apache Knox 扩展共存讨论） | 尚未进入孵化器，停留在提案阶段 |

## 为何在 Agent 圈热度靠边（基于机制的判断）

1. **治理节奏错配**：ASF 的慢共识（邮件列表讨论、多公司平衡、正式发版投票）适合十年级底层基础设施，与当前每周换玩法、数月换一代接口的 Agent 工具竞赛天然错拍。
2. **项目来源决定流量形态**：这批新项目多由熟悉 ASF 流程的老兵社区推动（寻求 Apache 品牌背书）或由数据大厂联盟捐赠（寻求厂商中立标准），本身不以开发者社交媒体破圈见长。
3. **长期翻盘点在企业底层标准而非开发爆款**：面向个人开发者的工具（如 Maka、Casbin Gateway、Magpie）正面面对迭代极快的商业与独立项目，很难靠 ASF 招牌成为大众主流；反而是 **Apache Ossie** 与 **Gravitino / Polaris / Doris / Flink** 这类企业数据语义与权限底座，更有机会沿当年 Apache Iceberg 的路径在后台悄悄成为默认标准。

## See Also

- [Apache Asyncband：执行器无关的 Async Rust 并发原语库](apache-asyncband-runtime-agnostic-concurrency.md)
- [NVIDIA Auto Ontology：企业数据语义层自动起草与查数架构](../agent-data-semantics/nvidia-auto-ontology.md)
- [Antigravity 第三方客户端与 ACP 桥接](../ai-coding-agents/antigravity-third-party-clients-and-acp-bridges.md)
