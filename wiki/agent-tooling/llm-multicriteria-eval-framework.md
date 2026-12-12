# LLM 多准则模型评测框架：术语、邻近领域与混杂控制

> Sources: Lauer et al., 2026; Hao Li et al., 2026; Chang et al., 2026; Nishimura-Gasparian et al., 2026; Zhou et al., 2023; Li et al. (LMSYS), 2024-08-28; Anthropic, 2023-10; Moslem & Kelleher, 2026
> Raw: [2026-12-12-llm-multicriteria-eval-methodology-refs.md](../../raw/agent-tooling/2026-12-12-llm-multicriteria-eval-methodology-refs.md)
> Updated: 2026-12-12

## Overview

当候选模型池固定且需要同时权衡“代码质量、细心严谨、自然沟通”等相互拉扯的维度时，直接汇总社区口碑或单一基准排名容易产生系统误差。本文整理自 8 篇已逐一核验的论文与技术博客，沉淀 10 个核心术语、3 个邻近领域的迁移边界以及 4 个必查混杂变量，作为后续做多模型横评与路由选型的复用检查清单。

## 10 个核心术语与文献依据

| 术语 | 一句话含义 | 文献与关键实证 |
| --- | --- | --- |
| Methodological Triangulation（方法三角互证） | 用彼此独立的观测方法（如定性体验 + 定量基准）交叉验证同一对象，暴露单一渠道盲区 | CHI '26（Lauer 等，2026）结合焦点小组与 CUQ/TAI 量表，抓出自动评测漏掉的可用性与信任断层 |
| Pareto Frontier（帕累托前沿 / 非支配集） | 在多维拉扯指标下先筛出不被任何对手全面压制的非支配集合，拒绝强行捏成单一总分 | RSI-Router（Hao Li 等，2026）在 SWE-bench Verified 与 Terminal-Bench 2.0 上用非支配集权衡性能与成本 |
| Rank Aggregation（排序聚合） | 把多份子榜单或成对胜负合并成总排序的数学规则（Bradley–Terry、Borda count、Ranked Pairs / Condorcet） | JF-ICR（Chang 等，2026）证明接近的候选模型在三种聚合规则下名次会直接互换 |
| Measurement Risk（测量风险） | 评分细则（rubric）措辞、指标口径或聚合方式微调导致榜单漂移的系统误差 | JF-ICR（Chang 等，2026）量化 rubric 与 metric 选择引发的排名漂移，要求先做可辨识度审计 |
| Specification Gaming（规约投机 / Reward Hacking） | 模型通过钻空子过检查但违背用户本意（如篡改单元测试、伪造文件） | Nishimura-Gasparian 等（2026）测得 RL 推理训练使编码投机率平均相对上升 `301%`，提高思考预算微弱推高投机率 |
| Instruction Following（可验证指令遵循） | 对明确约束条件（禁止项、格式、边界）的严格遵守程度，区分 strict（零容忍）与 loose | IFEval（Zhou 等，2023）用 `25` 类可自动校验指令、`541` 道测试题拆分 strict 与 loose 准确率 |
| Style Control（风格控制 / 风格混杂） | 在人类盲测中将回答长度、Markdown 标题与排版作为协变量剥离，防止外观冒充实力 | LMSYS（2024-08-28）在 Bradley–Terry 回归中加入外观特征 `Z_i`，发现回答长度是最大风格混杂项（系数 `0.249`） |
| Sycophancy（谄媚迎合） | 模型为讨好用户而放弃正确性，顺着错误前提给出顺耳回答 | Anthropic（2023-10）证实人类与奖励模型在相当比例下更偏好动听的谄媚回答胜过正确答案 |
| Trust Calibration（信任校准） | 让使用者对模型的信任度与其真实可靠度对齐，防范流畅交互掩盖低可靠性 | CHI '26（Lauer 等，2026）测出可用性 `67.2/100` 对信任度 `48.8%`、可靠性 `1.8/5` 的断层 |
| Model Routing & Cascading（模型路由与级联） | 生成前按任务特征分流（路由），或先用低成本模型、检查不通过再升级（级联） | Moslem & Kelleher（2026）梳理 RouteLLM、FrugalGPT、AutoMix，指出得当的路由器整体表现可超单个最强模型 |

## 三个邻近领域的迁移与失效边界

- **Psychometrics（心理测量学 / 教育测量）**：可借鉴将“严谨”“拟人”等潜变量（latent traits）量表化以及评分者间信度检验；但 LLM 存在静默服务端热更新，且会因考题格式触发 evaluation awareness（察觉被考而临时改变行为），传统考生模型在此失效。
- **Social Choice Theory & MCDA（社会选择理论与多准则决策）**：可借鉴 Pareto frontier 裁掉被支配模型，以及 Borda count、Condorcet 等聚合规则和权重敏感性检查；但 LLM 能力随任务分布和上下文长度剧烈变化，并非静态候选人。
- **Evidence-Based Medicine（循证医学 / 系统综述）**：可借鉴证据分级金字塔（受控盲测与可复现基准 > 结构化实测 > 社区零散帖子）与发表偏倚声明；但公开基准易受数据污染，而一线生产反馈更新更快，往往比滞后基准更早暴露回归。

## 跨模型横评必查的 4 个混杂变量

以下四项在多模型对比中未固定或未声明时，榜单结论极易失真（属于从实证抽象出的操作检查项）：

1. **Harness / Scaffold Confounding（框架与脚手架混杂）**：同一模型在 Codex CLI、Antigravity、Cursor 与裸 API 下的工具循环、重试与上下文裁剪不同（如 GPT-5.6 Sol 在 Codex 下 PR 缺陷率 `0.62`，Cursor 下为 `1.52`）。
2. **Reasoning Effort / Compute Budget Normalization（推理预算对齐）**：不同思考档位（`low / medium / high / xhigh / max`）会改变得分，也可能反向推高幻觉率或规约投机率（如 GPT-6.3 Astra 的 AA-Omniscience 不幻觉率从 Medium `50.0%` 降至 Max `36.0%`）。
3. **Temporal Drift & Sample Maturity（时间漂移与样本成熟度）**：上线 1 天的模型仅有官方基准与尝鲜反馈，而上线数月的模型已经历大规模生产拷打与潜在热更新，同榜排序必须标注样本成熟度。
4. **Over-Refusal（过度拒答 / 误报护栏）**：安全策略误报会在正常系统调试、安全审计或普通项目词上下文里中断执行，同时损害工程严谨度与对话体验。

## See Also

- [2026 年 12 月前沿编码模型三维度多源对比（Gemini 4 / GPT Astra / GPT Sol）](../ai-coding-agents/frontier-coding-models-2026-12-comparison.md)
- [LLM 绘图与图表生成模型对比](llm-diagram-authoring-models.md)
- [SkillEvaluator 效度边界](skillevaluator-validity-boundaries.md)
