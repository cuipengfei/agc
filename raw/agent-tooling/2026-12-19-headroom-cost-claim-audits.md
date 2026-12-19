# Headroom 公开收益数字的项目自认与独立审计（2026-12-19）

> Source: https://github.com/headroomlabs-ai/headroom/pull/3699；https://github.com/headroomlabs-ai/headroom/issues/2085；https://arxiv.org/html/2607.12161v5；https://www.pointfive.co/blog/token-reduction-is-not-cost-reduction；https://www.mateusz-dev.pl/blog/posts/headroom-ai-token-compression；https://ai.withjai.com/headroom-claims-95-token-compression-for-ai-agents-i-got-13/
> Collected: 2026-12-19
> Published: 2026-09-21 (PR #3699 merged); 2026-07-13 (Issue #2085); 2026-07-13 v1 / 2026-08-12 v5 (arXiv 2607.12161); 2026-09-17 (PointFive 摘要更新); 2026-06-19 (jairod); 2026-10-25 (Mateusz 更新)

以下按来源分别摘录。论文与 PointFive 官方摘要为一手；Mateusz 与 jairod 的博客为二手转述；tokbench 的数字经 Mateusz 转述，未核对原始报告。本次只打开原文核对，未复跑这些实验。

## 1. 项目自身的计价修复：PR #3699（作者 chopratejas，2026-09-21 合并）

- 题目：`fix(pricing): price savings against the cache mix, not flat list price`
- 旧问题：所有节省金额用 `tokens_saved * input_cost_per_token` 按全价列表价折算。真实语料 **238M input tokens**、其中 **87.8% cache reads**：实际支付有效费率 **$1.592/M**，节省却按 **$4.339/M** 计价，高 **2.73 倍**；报告压缩节省 **$330.89**，按观察到的缓存构成实际约 **$121**。
- 工具定义延后（tool-schema deferral）一项差距约 **10x**，因为工具定义在 prompt 最前端、最容易被缓存。
- 账本 schema：v1 只存一个列表价金额、没有缓存构成，历史不仅高估而且**无法回算**；v2 存节省的分项与观察到的缓存构成，并给每个数字标 basis 标签（`catalog`、`list` 等），总数取最弱的 basis。v1 事件仍可读。
- 同 PR 修复：1h TTL 写入按 5m 费率计价、前缀 token 按比例分摊写入溢价、OTel exporter 对非数字字段调用 float() 的崩溃风险、ledger 每次追加都重写整个文件的 thrash。
- 测试：904 passed，review 修复后 125 passed。

## 2. 缓存失效：Issue #2085（RomanAlexanderW，2026-07-13，headroom-ai 0.31.0）

- 环境：Windows 11、Python 3.12、uv tool 安装、Claude Code CLI + Anthropic API，`ANTHROPIC_BASE_URL` 指向 `:8787` 代理。
- 测量（Claude Code session transcripts 的 usage 字段按 session 求和）：
  - uncached input tokens：基线约 **755** → 经 Headroom 约 **4,500,000**
  - cache-read ratio：约 **96%** → collapsed
  - cache-creation (write) tokens：约 **16,300,000**（≈**4.4×** inflation）
  - 净效果：**≈2.5–3× weekly-limit burn**；单 session 消耗约 **36%** 的 weekly model cap
- 疑因：前缀字节不稳定导致 provider prompt-cache 失效。贡献者 `abcgco` 2026-07-14 复现并定位两个会话身份缺陷：`<system-reminder>` 轮换导致 session id 旋转；并行 subagent 共用同一个 fallback id 互相污染 tracker。复现结果：单会话 4/4 later turns 稳定；交错 subagent 0/9 稳定；修复后 8/8 稳定。
- 处置：2026-07-14 由 PR #2161、#2193 关闭（修复 session id 哈希与按 conversation lineage 解析 tracker）。

## 3. PointFive / arXiv 2607.12161《Token Reduction Is Not Cost Reduction》（v5，2026-08-12）

作者：Sarel Weinberger、Amir Hozez（PointFive Labs）。测量：provider-billed cost、任务成功、缓存流量与 agent 行为；结果仅适用于所测配置。

### 实验规模

- 主实验：执行 **2,908** 次运行、**2,848** 次进入主分析，**103** 个任务、**7** 个仓库、Haiku 4.5 / Sonnet 5 / Opus 4.8、最多 5 个 effort 档、4 个实验组；每组 **712** 次运行。整个测量程序共 5,493 次计费执行（其中 5,123 次在 append-only cost ledger 中）。

### 主结果（Table 8 / Table 9 / Table 10）

| 配置 | 计费成本变化（主实验 pooled） | 95% CI | CPS 比值 | 成功/运行 |
|---|---:|---|---:|---:|
| 未修改 Claude Code | 基线 | — | 1.000 | 685/712 |
| RTK v0.44.1 | -2.7% | [-5.6, -0.1] | 0.968 | 686/712 |
| RTK-ML（PointFive 实验版） | +6.8% | [+2.8, +11.3] | 1.051 | 694/712 |
| Headroom v0.27.0 | **+48.4%** | [+42.3, +55.0] | **1.464** | 696/712 |

- 冻结 holdout 单独看（Table 9）：Headroom **+47.3%**（[+35.2, +59.2]，n_T=27）；pooled **+48.4%**（n_T=103）。
- 每成功执行成本（CPS = cost per successful execution）比值 **1.464**（95% CI [1.397, 1.531]），即比基线高 **46.4%**。按模型 CPS：Haiku 4.5 **1.474** [1.277, 1.715]（103 tasks，422/437）；Sonnet 5 **1.420** [1.285, 1.570]（103 tasks，236/237）；Opus 4.8 **1.673** [1.359, 1.997]（30 tasks，38/38）。
- 任务家族：23 个家族全部成本上涨，范围 **+14.7%** 到 **+82.4%**；模型 × effort 组合全部上涨，范围 **+9.0%** 到 **+110.2%**。
- 成功率的配对变化：Headroom +1.4 pp [-0.2, +3.1]，所有 95% CI 跨 0；基线成功率 96.2%。

### token 削减与账单的相关系数（§7.2 / Figure 4）

- 论文写明 raw-vs-delivered tool output 只在 hook 侧台账可观测，因此只有 **RTK 两臂**有这组 token 计数；**Headroom 的 tool-output token 变化标为 Not measured**。
- RTK-ML：估算原始 tool-output token 从 **5.62M** 降到交付 **3.46M**（**-38.4%**）；RTK v0.44.1 交付量 **-1.3%**。
- 按任务（RTK-ML 组、Haiku 4.5、**100** 个任务）：Pearson **r = 0.154**（95% CI [-0.051, +0.356]），Spearman **ρ = 0.013**（[-0.082, +0.339]）；去掉削减最高的 5 个任务后 r 升到 0.24；实际路由到输出的 68 个任务上 r=0.13 [-0.09, +0.36]。
- 削减集中在少数任务：**87/100** 个任务削减不到 **0.1%**；5%–20% 区间的 **4** 个任务平均账单变化 **+24.7%**。论文注明削减幅度是实验组自身轨迹的产物（endogenous），不是随机分配的处理剂量。

### Codex 复现（§9）

- 实验：`codex_headroom_replication40_20260715_v1`，Codex CLI + gpt-5.6-luna 低推理档，40 个任务。
- 结果：52 对任务，两边 51/52 成功，重构成本差异 **-14.35%**；12 任务跨 campaign 切片里 Headroom 比自家基线低 **19.53%**（11/12 任务更便宜，12/12 成功），RTK 比自家基线低 10.45%（5/12 更便宜，11/12 成功）。
- 限制：跨 campaign 对比，每个处理有自己的同期基线，不是随机同时三臂；论文写延迟仍严重退化，不能把差异全部归给压缩。

### 附录 B：18/21 与 21/21

早期 21 任务试验里 Headroom 完成 21/21 runs、通过 18/21 tasks（基线 10/21）；两个数分母相同、分子不同。没有保留来源声称 21/21 task success。后续权威实验没有复现成功率优势（所有成功差 CI 跨 0）。

### PointFive 官方研究摘要（2026-09-17 按 v5 更新）

- 表格里 Headroom v0.27.0：Delivered tool-output token change **Not measured**；Pooled billed-cost change **+48.4%**。
- 摘要注明这些是 paired billed-cost changes，不是 cost per successful task；结果只适用于所测配置；研究由 PointFive 自己发布，不是独立评估其产品。

## 4. 社区实测

### 4.1 Mateusz Sowiński（2026-10-25 更新）

- 在 Claude Code 里使用 Headroom 三个月，约 **29,000** 笔请求，删掉 **40 million** tokens，占本应发送 token 的 **1.3%**；同期 prompt cache 服务了 **97%** 的输入。
- 仪表盘估值近 **$900**，作者核对后发现虚高两次：被删 token 在之后每笔仍携带它们的请求里被重复计数；且按全价输入费率计价，而这些多数会按缓存读取约十分之一价格计费。
- 作者估计对 5 小时用量窗口的真实影响只有几个百分点；最后把 Headroom 从 Claude Code 移除，原因一是收益小、二是本地代理会让 Claude Code 的 Remote Control 失效、且多一个会挂的进程。
- 原话：`Headroom does what it promises. On my setup, it just does not pay for itself.`
- 文中还引用了 arXiv 论文与 tokbench，并把 Headroom 说成「roughly 46% more expensive」——对应论文的 CPS 1.464；论文主表的合并账单变化是 +48.4%。

### 4.2 jairod（2026-06-19；2026-11 复测 0.43.1）

- 按内容类型测 `compress()`（用 tiktoken 计 token，不涉及账单）：JSON 400 条记录 10,431 → 3,645（**65.1%**）；小 JSON 工具输出 1,603 → 650（**59.5%**）；900 行构建日志 24,326 → 61（**99.7%**）；带 FATAL 的日志 24,361 → 261（**98.9%**）；Python 源码 120 个函数 0%；散文文档 0%；混合编码会话 65,664 → 28,240（**57.0%**）；读为主的会话 76,943 → 74,580（**3.1%**）；bash 为主的会话 24,732 → 331（**98.7%**）。
- `Read`、`Grep`、`Glob`、`view`、`read_file` 仍在排除名单里；0.25.0 版曾把 `Bash` 也排除，导致测试几乎为 0；改为未被排除的工具名后同批 payload 压缩 53.4%。0.43.1 已移除 Bash 的排除。
- 0.25.0 还存在 Kompress 模型未随包安装且静默失败的问题（需 `chopratejas/kompress-v2-base` 与 `answerdotai/ModernBERT-base` 两个模型）；0.43.1 启动时自动预取 261MB ONNX 产物。

### 4.3 tokbench（经 Mateusz 转述）

- 8 阶段负载、真实 TypeScript bug：Headroom 自己的计数器记录 **10.2%** 的 token 被删，与真实账单核对误差在 **0.0004%** 以内；但供应商收费比不用工具多 **43%**。
- 原因之一：agent 需要 **237** 轮才完成任务，而基线是 **180** 轮。

## 5. 备注

- 公开讨论里的「46%」是论文 Table 10 的 CPS 1.464（+46.4%），「+48.4%」是 Table 8/9 的合并计费成本变化；两者出自同一主实验，口径不同。
- 上述所有数字受具体版本与 harness 限制：论文测的是 Headroom v0.27.0 + Claude Code，Codex 复现有相反方向；PPT/演讲里的工厂视频、语音延迟、Netflix 多团队使用均为讲者单方陈述，无公开验证数据。
