# The Pragmatic Engineer 2026 年度全景、实战切片与可执行做法

> Sources: Gergely Orosz, Ivan Klaric & Jesse Spevack (The Pragmatic Engineer 2026 年度回顾与 11 篇精选，2026-01-06 至 2026-12-23)
> Raw: [2026-12-23-pragmatic-engineer-2026-roundup-and-11-picks](../../raw/software-factory/2026-12-23-pragmatic-engineer-2026-roundup-and-11-picks.md)
> Updated: 2026-12-23

## Overview

Gergely Orosz 于 2026-12-23 发布年度回顾，并列出 6 篇个人私藏与年度阅读量前 5 篇（共 11 篇）。12 篇文章合在一起呈现了一条清晰主线：2026 年 AI coding agents 的实际能力超出此前多数人预期，约七八成篇幅在记录行业现状、组织反噬与踩坑教训，行业尚未形成公认 best practices；但围绕风险分流代码审查、推理选型降本、可复用研发流水线习惯与个人防翻车规矩，已经出现 4 组可直接采用的局部做法。下文集中收录尚未写入既有专文的年度主线、历史脉络、OpenAI/Codex 切片、Inference Engineering、Optiver 参照与可执行清单；征文总冠军、LDX3/Meta 组织上限与分级 code review 实测已按主题并入对应专文。

## 2026 年度六大主线与 11 篇可读边界

年终主文（2,975 词免费全文）以 1 月初伦敦晚餐为起点——Peter Steinberger 演示个人 agent “Clawd”（普通朋友数日刷光 $200 Max 订阅），数日后爆发 “Claw-mania”，Peter 加入 OpenAI 并将项目更名为 “OpenClaw”。按 *The Pulse* 周报时间线，2026 年有六条贯穿主线：

1. **高能力 agents 改写研发流程**：1 月企业试点 long-running agents；夏季起 AI 驱动迁移加速（Bun 从 Zig 重写为 Rust，以及 Asana、Airbnb、Uber 迁移）；12 月 Ramp 与 Stripe 让非工程师搭内部工具，工程组织建设 software factories。
2. **AI 成本从狂热到转向开源模型**：4 月短命的 “tokenmaxxing” 击穿预算引发 CFO 焦虑；5 月多家公司削减 token 支出；9 月多家科技公司迁向开源模型以压低支出。
3. **岗位结构分化**：Forward Deployed Engineer（FDE）在招岗位数同比增长至四倍（3 月报道），专职原生 iOS、Android 与前端岗位需求持续下滑。
4. **政治介入 AI 与开源模型**：6 月美国政府发布出口管制令事实上叫停 Anthropic 的 Fable 模型；年底 Anthropic 与 Microsoft 游说封禁开源模型，国会推进 TRACE 和 SAFE AI 法案；原文另以审慎措辞（“It also seems”）称美国政府似乎介入了 NVIDIA CEO Jensen Huang 的辞职及随后复职。
5. **云基础设施假设动摇**：3 月无人机袭击打瘫 AWS 迪拜与巴林区域，造成 Vercel 及部分银行短暂全球中断；9 月 AWS 通知客户仅存于巴林区域（me-south-1）的数据永久丢失，为 AWS 历史首次；云厂商存在 GPU 短缺，近期亦出现 CPU 短缺。
6. **软件安全升为头号隐患**：1 月开源维护者被 AI 生成的安全报告淹没；10 月安全入侵频发促使行业重思软件安全；年内先后发生 Railway 详尽复盘的安全事件、Perplexity 遭两周大规模攻击、IBM/HashiCorp 因安全入侵宕机一周。

11 篇精选文章中，4 篇免费公开全文，7 篇被 Substack 付费墙截断（下文与关联专文均只依据截断前可见正文）：

| 文章 | 发布日期 | 可见 / 总词数 | 可读状态与截断位置 |
|---|---|---:|---|
| What’s a “software factory” anyway? | 2026-12-08 | 3,112 / 5,442 | 付费截断：止于第 4 节首句（第 4–7 节未见） |
| The state of the tech industry in 2026 | 2026-10-06 | 5,187 / 5,062 | 免费全文（并入 [交付提速的组织上限](../software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md)） |
| How software engineering is changing: a tale of two eras | 2026-11-03 | 6,108 / 5,921 | 免费全文（并入 [征文合集](pragmatic-engineer-2026-essay-challenge.md)） |
| Inference engineering for software engineers | 2026-11-17 | 3,545 / 8,272 | 付费截断：止于第 4 节缓存示例引入句（第 4 节后半至第 7 节未见） |
| Software engineering at a proprietary trading company: Optiver | 2026-08-11 | 4,511 / 10,470 | 付费截断：止于第 4 节标题（第 4–8 节未见） |
| What is happening with code reviews? | 2026-09-08 | 1,719 / 3,895 | 付费截断：止于第 4 节标题（并入 [长跑审查策略](../harness-engineering/long-running-agent-review-strategies.md)） |
| When AI writes almost all code, what happens to software engineering? | 2026-01-06 | 6,831 / 6,843 | 免费全文（2026-09-24 撤墙） |
| Why is Meta destroying its engineering organization? | 2026-06-16 | 5,452 / 5,448 | 免费全文（并入 [交付提速的组织上限](../software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md)） |
| Inside OpenAI’s agentic software factory | 2026-09-15 | 3,438 / 7,686 | 付费截断：止于第 4 节引言（第 4–7 节未见） |
| Are AI agents actually slowing us down? | 2026-03-17 | 2,197 / 5,373 | 付费截断：止于第 4 节引出 Dax 原话前（第 4–7 节未见） |
| How Codex is built | 2026-02-17 | 2,802 / 6,053 | 付费截断：止于第 4 节引出 SQ 回答前（第 4–7 节未见） |

## Software Factory 历史脉络与 OpenAI / Codex 实战切片

### 1968–2026：概念起伏与 Dark Loop 分界

- **1968 年双源头与日美早期工厂**：Bob Bemer 提出在计算机控制的统一环境中完成构建、检查与使用并用历史数据改进管理（因 General Electric 1970 年退出计算机业务未实现）；同年 Douglas McIlroy 提出批量生产可复用模块，受限于当时硬件绑定的 Assembly 代码。Hitachi 靠标准化与培训将项目延期率从 1970 年的 74% 降至 1974 年的 7%，1976–1985 年维持在 13%–19%（口径为延期项目占比）。美国 System Development Corporation（SDC）于 1976–1978 年建成约 200 名程序员的 Software Factory，10 个项目中 9 个按期完成，第 10 个 LAPD 警务系统因缺乏领域知识、仅需求分析耗两年，SDC 最终退回专职项目团队。2018 年美国国防部报告已将开发工具、构建与测试合称 software factory。
- **Ralph loop 与 Dark factory 分界**：Geoffrey Huntley 2025 年中介绍的 Ralph loop 让 agent 按目标与成功标准循环检查、必要时换新 context window 重试，2026 年初模型变强后流行，但 Codex、Claude Code 等 harness 内置循环后 “loop engineering” 热度退潮。Dex Horthy 区分无人全自动的 **dark factory** 与局部自动闭环 **dark loop**（如 review agent 打回 builder agent 修复）；他称自己尝试的全自动系统运转几个月后代码复杂到无法理解与修复而被弃用，因此主张保留人类判断。

### OpenAI 九步 Software Factory 与 Codex 架构

- **OpenAI 内部扩散与负载（2026-09-15）**：内部版 Codex 接入几乎全部内部系统（作者注明远超公开版）。2026 年 1 月起 Codex（2 月 Mac app、3 月 Windows app）与 7 月发布的 ChatGPT Work 成为内部中枢，金融、招聘、法务等非工程部门使用率在 4 个月内从约 0% 升至 90%（2–4 月仍露代码时即近 40%，4–5 月由 60% 升至 90%），靠 `/goal` 多天长任务、skills/plugins 分发与同事口耳相传释放 “awareness overhang”。内部 IDE 用量自 1 月下滑，部分系统负载在约 6 个月内增长约 10 倍，而原生 iOS/Android 仍卡在数小时至数天的应用商店审核。
- **九步闭环**：① 人定目标与预期；② Codex 抓上下文（文档迁入源码，直连 Git、GitHub、Slack、Notion、Databricks、Datadog、日志与内部 skills）；③ Codex 实现与自验；④ 构建、测试与 CI（含 perf harness 交 Synthetics A/B 评测性能）；⑤ 分域 agentic code review（高风险加审或人工审查，特定区域允许自动批准低风险 PR）；⑥ agentic deploy（人类批准进入生产后，指派 agent 跟随代码或 feature flag 变更并建 dashboard，长期目标接近每变更一自主 SRE agent）；⑦ 按每次部署变更动态生成生产 dashboard；⑧ Perf Factory 聚合去重告警并识别 latency regression 提修复；⑨ Sevbot 收集事故上下文并在 Slack 提缓解方案，但**不会擅自执行**，须人下令触发，oncall 远未消失。
- **Codex 自身架构与自举（2026-02-17）**：2024 年秋 OpenAI 将 aSWE（Autonomous Software Engineer）列为 2025 年头号目标之一，2025 年 4 月推 CLI、5 月在 ChatGPT 推出 Codex；2026 年 2 月发 macOS desktop app 与 GPT-5.3-Codex 时周活开发者超 100 万（较 1 月初涨 5 倍）。对比 TypeScript、Go 后选 **Rust**（开源于 `github.com/openai/codex`）以换取低延迟、强类型/内存安全、精简可审阅依赖与嵌入式扩展潜力。核心 loop 为五步 state machine（Prompt assembly → Inference 流式输出 → 工具执行与报错回传自诊断 → 多轮循环 → 最终答复），长对话调专用 Responses API 端点做 compaction 控上下文；默认运行在限制网络与文件系统的 sandbox 中；内部每天最多发布 3–4 次。团队估 Codex app 超 90% 代码由 Codex 自写（员工无 LLM 用量上限），典型工程师并行 4–8 个 agents，沉淀 100+ skills，靠 `AGENTS.md`、清晰模块边界与测试/lint 支撑 20–30 分钟至 1 小时的连续任务。

## Inference Engineering 三步选型与多租户延迟边界

2026-11-17 指南访谈 Modal（Richard Gong）、Fireworks AI（Dmytro Dzhulgakov）与 Baseten（Philip Kiely），给出当 AI 调用放量后从前沿模型 API 迁向开放权重模型的路径（案例口径均来自各公司单独披露）：

- **切换动因**：降本（Uber 每 token 降约 50%、Pinterest 降 90%、AT&T 降 56%；自建 bare metal 例子为 Revolut 自运维 56 块 NVIDIA B200；smart router 按难度路由与 Uber 降约 50% 相关）、控延迟与模型稳定性、post-training 定制质量（Fireworks 基于 Kimi K3 的 Ember-1 厂商宣称少用 40% reasoning tokens；Modal 约 10% 客户走到定制阶段）。可用性亦促成迁移：当时状态页自报 Anthropic 99.5%、OpenAI API 99.97%、ChatGPT 99.2%，对照传统云服务常见 99.99% 以上目标，且性能降级常不计停机，团队用 LLM gateway 跨服务商做 fallback。
- **三步选型顺序**：① **先选模型**：用 private evals（Satya Nadella 强调）或内部 A/B 试用衡量真实质量与**每任务总成本**（Artificial Analysis 示例 Sonnet 5.5 平均每任务 $5.46 vs Kimi K3 $2.00 便宜约 60%，口径为每任务非每 token）；② **再选服务商**：同名开放模型因 quantization、默认 context length、temperature 差异表现不同，Artificial Analysis 测 Kimi K3 各服务商 endpoint accuracy 为 93%–102%（100% 为自托管参考版，带 95% 置信区间）；③ **后选部署形态**：`frontier lab API → inference provider 多租户 API → 专用 GPU`（GPU 紧张，专用节点常需长期预算承诺）。
- **多租户延迟与缓存痛点**：常用开放模型例举 DeepSeek 4.1 Flash、GLM 5.3、Kimi K3.1 Pro。延迟要同时盯 **TTFT** 的 p50、p95、p99，区分服务商 inference time 与含网络/TLS handshake 的客户端实测耗时（客户端可做 connection pooling）。抖动三源为 **noisy neighbour**（同 batch 挤入重请求）、**cold start**（扩容起新副本排队）与 **cold cache**（命中无对应 KV cache 副本或过期，需冷存拷贝或重算）；无状态 REST API 与有状态 agent 应用之间的张力把分布式缓存命中责任全推给服务商。

## 高频自营交易参照系：Optiver

2026-08-11 访谈 Optiver 美国 CTO Alex Itkin、全球平台负责人 Pat Cooney 与 Options 技术负责人 David Gross，提供一个无风投、无外部客户、靠自有资金运行的对照组：

- **规模与竞争重心**：1986 年起步（2026 年 3 月满 40 年），约 2,200 名员工（约 950 名工程师、约 1,000 名交易员和研究员），11 个办公室（阿姆斯特丹、芝加哥、奥斯汀、2025 年新设纽约、伦敦、悉尼、上海、香港、新加坡、台北、孟买）；日均超 1,000 万笔交易、覆盖 100 家交易所；2025 年交易收入 45 亿欧元（约 51 亿美元），利润 17 亿欧元（约 19.5 亿美元）。最快链路达亚纳秒级，但单靠低延迟已难建壁垒，Optiver 在建模质量上的投入显著高于继续压低延迟（模型分借快速触发器发信号的慢模型与网络边缘实时决策的快模型，同时保留 Black–Scholes 等数学基础）。
- **组织、风险与三层软件架构**：2020 年起从地区自治转向全球平台（2025 年重建统一 CI），约 30%–40% 的工程师在平台工程（对照大型科技公司常见 15%–20%），已建 AI gateway 与 MCP hosting platform。无独立 QA，推行 **build and own**（日均数百次生产变更），开篇以 Knight Capital 因 HFT bug 损失 $440M（4.4 亿美元）濒临破产警示容错底线。Options retreat system 在成交后重算整个 option surface（标普期权达数千份）并撤旧报价，耗时从十年前数秒降至纳秒级。软件分 Signals → Strategy（含独立风控熔断）→ Execution 三层，部分纳秒级做市链路预计算烧进单个 FPGA 或 ASIC；语言以 C++（低延迟）、Python（建模与 `optiver-asyncpg`/`vulcan-py`/`opti-napalm`）、Rust（研究工具与编排）、C#（交易员 GUI）与 VHDL/SystemVerilog（FPGA）分工；CI 跑在定制硬件 bare metal 上（AI coding 推高构建次数加剧容量规划），数据层在 Postgres 上定制纳秒表示精度 `timestamp9` 与基于 WAL 绕开 Kafka 磁盘读写的 **PG Feed**。

## 现状为主 vs 四组可直接执行的做法

综合 11 篇可见正文，约七八成篇幅在写现状、趋势与反面教训（如 1 月《When AI writes almost all code》借 Atlassian 16% 编码工时占比与 Cortex 2026 报告 change failure rate 上升 30% 强调架构/验证/产品判断；3 月《Are AI agents actually slowing us down?》借 Uber power users 20 天/月多产 52% PR 不衡质量、Anthropic 官网输入框 1 秒重置与 10 天建成 Claude Cowork、Amazon Kiro 2025 年 12 月中旬误删重建环境致成本计算器中断 13 小时警示过宽权限与绩效异化）。真正能拿来直接试的集中在 4 组局部实践：

1. **按风险分流代码审查与 AI review 降噪**：5 类高危标签强制人审 + 85% 单测下限 + 监控（Duckbill）、多 bot 打分滤噪（Uber uReview）、先磨计划/测试/schema（详情见 [长跑审查策略](../harness-engineering/long-running-agent-review-strategies.md)）。
2. **Inference 三步选型与路由降本**：建 private evals 按每任务总成本选模型 → 实测同名模型在不同服务商的准确率与 p95/p99 TTFT → 配合 smart router、多服务商 gateway fallback 与客户端连接复用分阶段迁移。
3. **研发流水线基础习惯与安全底线**：仓库维护 `AGENTS.md` 与清晰模块边界、高频动作封装为可复用 skills、本地默认进受限 sandbox、生产发布与故障缓解由人发指令触发（不放权给 agent 擅自操作线上）。
4. **把每次事故固化为自动审查规则并限并行**：借鉴 Neil Kakkar 把大表名单与禁阻塞建索引写入 review agent、限制并行任务防 thrashing（详情见 [征文合集](pragmatic-engineer-2026-essay-challenge.md)）。

## 证据边界与原文勘误

- **付费墙与图表边界**：7 篇付费文章仅分析截断前可见正文，目录预告的墙后章节（如厂商 software factory、专用 GPU 配置、speculative decoding、Optiver 硬件与 AI 使用、Dax 原话与研究综述、SQ Mah 访谈）均未核验；文中所有统计图仅保留图注，未读取图像本体。
- **口径区分**：Anthropic 约 80% 代码由 Claude Code 生成、Codex app 超 90% 自写、Uber 50%/52%、Pinterest 90%、AT&T 56%、Ember-1 少 40% tokens 等均为受访者、厂商或公司单方披露口径，无统一受控实验；2026 年 1 月长文关于 90%+ 代码由 AI 编写的推演前提限定于找 PMF 的初创与 greenfield 项目，非全行业均值。
- **两处原文日期出入（已按原文标注）**：
  - *What’s a “software factory” anyway?* 导语写“首个 Software Factory 1976 年建成并被放弃”，正文称 Hitachi 最早、SDC 建于 1976–1978 年。
  - *When AI writes almost all code...* 正文列 GPT-5.2 发布日为 2025-12-11，转引 Simon Willison 处却出现 “GPT-5.2 and Opus 4.5 in November”。

## See Also

- [AI Software Factory 概念与真工厂短名单](ai-software-factory-landscape.md) — 软件工厂五要素判据与开源/商业产品短名单
- [The Pragmatic Engineer 2026 征文合集：82 篇一线 AI 工程实践全景](pragmatic-engineer-2026-essay-challenge.md) — 含总冠军 Neil Kakkar（Tano）与六大分类冠军实录
- [交付提速的组织上限：认知债、3X 错配与文化天花板](../software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md) — 收录 Gergely LDX3 一手全文数据与 Meta 2026 强制转岗反例
- [长时间自主编码后的审查策略](../harness-engineering/long-running-agent-review-strategies.md) — 收录 Duckbill 分级审查对比表、Uber uReview 与 Codex 分级 review
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](software-factory-slop-and-verification-limits.md) — Dex Horthy 12 条实践与防 slop 演讲汇总
