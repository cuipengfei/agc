# Gemini 等模型输出密度跨模型实测与反方证据

> Sources: Artificial Analysis AA-PersonalityBench，2026-10；Feedback Forensics Chatbot Arena 人类反馈拆解；YapBench（arXiv:2601.00624），2026-01；Akter et al. 早期 Gemini 1.0 评测（arXiv:2312.11444），2023-12；LMSYS Style Control 博客，2024-08；本机历史会话 38 条密文投诉挖掘与精确配对，2026-12-28
> Raw: [Gemini 输出密度多源核查与本机历史密文投诉挖掘摘录](../../raw/ai-coding-agents/2026-12-28-gemini-verbosity-research-and-local-history-mining.md)
> Updated: 2026-12-28

## Overview

「Gemini 是不是天生比其他模型更倾向高密度输出」这个问题的答案要分两层看。Gemini 的默认篇幅更长、结构标记（加粗、列表、冒号）更密是有多个独立基准支持的真实现象；但「逐句信息密度」这个更窄的维度上，Gemini 并不领先——多项基准的这一单项榜首其实是 Claude Opus。本机历史会话的密文投诉记录也证实，这类问题并非 Gemini 独有，GPT 和 Kimi 同样频繁踩雷。

## 跨模型基准数据

Artificial Analysis 的 AA-PersonalityBench（2026-10，900 道单轮题、无 system prompt）测出 Gemini 4 Argon 平均每条回复 790 词，是 GPT-6 Astra（352 词）的 2.2 倍、Claude Opus 5.5（571 词）的 1.38 倍，列表数、加粗段数、冒号数四项指标全部居首。

Feedback Forensics 对 Chatbot Arena 人类反馈数据集的拆解显示，Gemini 系列跨代际持续处于高冗长区间：Gemini 2.5 Pro（+0.66，58 模型中排第 1–3）、Gemini 3 Pro（+0.40）、Gemini 3.1 Pro（+0.50）、Gemini 4 Carbon（+0.44）、Gemini 4 Neon（+0.35）。

YapBench（2026-01，304 道简短最优题，衡量超出最小答案的冗余字符数）测出 Gemini 2.5 Pro 的冗余中位数在 76 个模型里排第 68 名（偏冗余），Gemini 3 Pro 虽大幅收敛至 226，仍高于 GPT-5.2（86.8）和 Claude Opus 4.5（97）。

## 反方证据：否定「Gemini 天生更密」的简单归因

- **早期版本完全相反**：Akter 等（arXiv:2312.11444，2023-12）评测 Gemini 1.0 Pro 时，它的回复反而普遍短于同期 GPT-3.5 和 GPT-4 Turbo。当前的「长+重排版」是 2.5 代之后才定型的后训练特征，不是 Gemini 架构固有属性。
- **逐句信息密度单项榜首其实是 Claude**：AA-PersonalityBench 的 `Information Dense`（单句承载的具体事实量）单项榜首是 Claude Opus 5 (Max)，Gemini 3.8 Flash (High) 排榜首的是 `Structured`（结构化组织）——这是两个不同的维度，不能混为一谈。
- **盲测偏好机制才是更根本的动因**：LMSYS Style Control（2024-08）与 Feedback Forensics 对 10 万条人类盲测投票的拆解一致发现，人类投票中权重最强的两项特征是「结构化排版」和「更长更详尽」，权重超过「事实更准确」，而「更简洁」反而被扣分。这意味着多家模型厂商的后训练都有向这个方向收敛的激励，不是 Gemini 独有的训练目标选择。

> **Status: Disputed**
> 「Gemini 输出比其他模型更密」这一说法在「总篇幅/结构标记密度」维度上有多个独立来源支持成立，但在「逐句信息密度」维度上不成立（该维度 Claude Opus 系列实测更高）。两个维度常被混用，需要分开陈述。

## 本机历史印证：不是 Gemini 独有的问题

对本机 OMP 历史会话做关键词扫描后，深读还原出 38 条独立的「过密/难读」纠正实例（2026-06-30 至 2026-12-28）。按触发该投诉的助手回复所用模型统计：Gemini 单一模型窗口 9 条、GPT 单一模型窗口 9 条、Kimi 单一模型窗口 7 条、混合模型窗口 10 条、DeepSeek/GLM/未知各 1 条。三家主流模型的触发次数接近，说明「过密难读」是跨模型的共性问题，根源更可能在训练阶段的人类反馈偏好机制，而非某一家模型独有的架构或调优取向。

按失败模式归类，38 条实例里最高发的是「局部批注触发无条件全文重述」（11 条），其次是「表格或列表组织失当」（7 条）和「横压多个论点、长条款」（6 条）；「短名或术语不自明」（5 条）、「源码细节挤掉行为说明」（4 条）次之。

进一步去重精确配对出 11 条「room to breath」历史反馈（10 个会话，2026-07-18 至 2026-12-23），其中 7 条明确对应到了触发它的前一条助手输出。这 7 条给出一条可复用的硬信号：只要一条回复里同时出现「最长单行 470–883 字 + 反引号 63–245 处 + 括号 54–108 对 + 分号 16–59 个」，几乎必然触发用户的 `no room to breath` 投诉。

## See Also

- [Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册](../harness-engineering/agent-expression-coherence-and-claude-md-rules.md) — 本文的跨模型基准数据与历史挖掘结果直接支撑了该文 2026-12-28 小节记录的三轮真实模型 A/B 测试
