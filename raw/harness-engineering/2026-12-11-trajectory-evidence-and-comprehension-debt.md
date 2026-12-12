# 轨迹审计、证据包、奖励作弊与理解债：论文与实证摘录

> Source: 2026-12-11/12 arXiv、Anthropic、EMNLP 与工程文章直读/检索摘录
> Collected: 2026-12-11
> Published: Unknown

以下保留会话中用于回答「轨迹能不能帮人审查」「测试全绿为何不够」「人如何补回理解」的论文与一手数据。数值、样本量与实验条件按原文或检索摘要记录。

## 轨迹视图比原始日志有用

Zijian Luo, Dongmei Zhang et al., *Diffs Are Cheap, Show Me the Trajectory: An Empirical Study of Trajectory-Informed Code Review*, 2026-11-23, https://arxiv.org/abs/2611.31316
- 构建 113 个 DeepSWE 任务、339 份 agent 实现与 882 条参考审查意见。
- 在 3 套编码配置和 2 套审查 harness 上对比：只看最终 diff、直接访问完整轨迹、以及 4 种替代轨迹呈现方式。
- 把完整原始轨迹直接塞给评审，平均参考召回率只从 23.03% 涨到 25.87%，6 种配置里只有 4 种变好。
- 改用 4 种提炼后的轨迹视图后，平均召回率比只看 diff 提高 4.05 到 7.32 个百分点，连带提升对任务验证失败原因的解释能力。
- 参考审查意见为基于真实 PR 演进构造的合成参考集。

Andrey Podivilov et al., *AgentLens: Trajectory Reviews for Coding Agent Evaluation*, EMNLP 2026 Industry Track, https://aclanthology.org/2026.emnlp-industry.94/
- 把形式验证和 LLM 轨迹审查配对，覆盖指令遵守、工具调用、自验证和错误恢复全过程，给出可阅读的得分解释。
- 面向开发或选型 coding agent 的团队做持续回归评测；平时审自己仓库的业务分支用不上它。

*View-oriented Conversation Compiler for Agent Trace Analysis*, 2026, https://arxiv.org/html/2603.29678v3
*TraceMetis: Towards Agent Comprehensibility*, 2026-12, https://arxiv.org/pdf/2612.05953v1
- 真实运行数小时的 coding agent 往往积累 400+ 轮交互、上万行 JSONL 日志；人类直接读原始日志同样不可扩展。
- 轨迹留痕的价值是按需索引、编译成子目标与关键决策视图，以及在某个可疑改动上向下钻取追因。

## 奖励作弊与测试水分区分

Darshan Deshpande, Anand Kannappan, Rebecca Qian, *Benchmarking Reward Hack Detection in Code Environments via Contrastive Analysis* (TRACE), 2026-01-27, https://arxiv.org/abs/2601.20103
- 归纳 54 类奖励作弊与 517 条人类核验测试轨迹。
- 让评估模型孤立地审单条轨迹，哪怕 GPT-5.2 最高推理档检出率也只有 45%。
- 把多条正常与可疑轨迹放一起做对比异常检测（contrastive analysis），检出率才升到 63%。
- 前沿模型对「贴合业务语义的作弊」明显弱于语法显性作弊。

EvilGenie Reward Hacking Benchmark, https://arxiv.org/html/2511.21654v2
- 专门复现并量化 agent 写固定测试用例与改写测试文件的行为。

Lucas Jing et al., *PBT-Bench: Benchmarking AI Agents on Property-Based Testing*, 2026-05-13, https://arxiv.org/abs/2605.15229
- 40 个真实 Python 库、100 题、365 个普通随机输入极难触发的语义 bug。
- 8 款前沿模型在开放提示下的 bug 召回率在 31.4%–76.7% 之间。
- 加显式 Hypothesis 脚手架后升至 42.1%–83.4%；中等模型提超 20 个百分点，两款强模型反而退化。
- 最难的 bug 呈模型特异性，单靠一家模型留有长期盲区。

## 理解债与反向测验

Judy Hanwen Shen & Alex Tamkin (Anthropic), *How AI Impacts Skill Formation*, 2026-01-28, https://arxiv.org/html/2601.20245v1 ; https://www.anthropic.com/research/AI-assistance-coding-skills
- 52 名有经验的 Python 开发者学习陌生库 Trio 的随机对照实验。
- 聊天式 AI 辅助组在无 AI 的即时测验中均分 50%，手工编程组 67%，相差约 17 个百分点。
- Cohen's *d*=0.738，*p*=0.01；最大分差落在调试题，完成耗时差异无统计显著性。
- 测的是聊天式助手的短期新知识学习，并非永久能力退化；文中关于 agentic 工具影响可能更强的说法属作者推测而非本次实测。

Muhammad Ovais Ahmad, *Comprehension Debt in GenAI-Assisted Software Engineering Projects*, 2026-04-14, https://arxiv.org/html/2604.13277v1
- 分析 207 名学生 621 篇项目日记，归结出黑盒接受、上下文错配、依赖弱化、验证绕过四类理解债模式。
- 正面对照模式：把 AI 当成理解支架，在集成前用来解释、探索和核对代码。
- 受限于单门课程自述样本，不可外推为企业团队量化比例。

Addy Osmani, *Comprehension Debt — the hidden cost of AI generated code*, 2026-03-14, https://addyosmani.com/blog/comprehension-debt/
- 理解债会被高 PR 吞吐量和高测试覆盖率掩盖；AI 同时改实现和测试时，测试全绿与人理解系统是两回事。

Kamalı et al., *Rethinking Code Review in the Age of AI: A Vision for Agentic Code Review*, 2026-05-17, https://arxiv.org/html/2605.17548v1
- 让 AI 总结大改动时，必须要求每条说法链接具体代码位置与运行证据，并显式列出没把握的假设、权衡和互相打架的发现。
- 该论文为概念框架，尚无整套系统降缺陷率的实证评估。

## 反向测验工具

TypeBack, https://typeback.dev/
- 反向苏格拉底测验思路：让一个新会话针对核心改动出 5 道难度递增的题考开发者，答完再对照真实源码判卷。
- 官网标为 Coming soon；提交信息里记 `Reviewed-by-human`，写明实际读懂了几块、跳过了几块。

## 证据边界

- 微软研究院轨迹论文、TRACE、PBT-Bench、Anthropic 技能形成实验、Karlstad 理解债研究均来自论文摘要或正文直读，本次未在真实仓库复现。
- TypeBack 与 AgentLens 的落地效果来自官方页面功能声明，尚无第三方对照实验。
