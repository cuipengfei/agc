# Claude Sonnet 与 Haiku 发布及公开评测摘录

> Source: Anthropic 发布公告与模型系统卡；AWS 发布公告；Artificial Analysis AA-Briefcase v1.1 榜单、Haiku 5.5 发布评测
> Collected: 2026-12-27
> Published: Unknown

## 发布日期

下表的 ISO 日期按公告中的英文日期转换，最后一列保留原日期文本。

| 模型 | ISO 日期 | 原始来源与日期 |
| --- | --- | --- |
| Claude Sonnet 5 | 2026-06-30 | [Anthropic 发布公告](https://www.anthropic.com/news/claude-sonnet-5)：`Published: Jun 30, 2026` |
| Claude Sonnet 5.5 | 2026-09-28 | [Anthropic 发布公告](https://www.anthropic.com/claude-sonnet-5-5)：`September 28, 2026` |
| Claude Haiku 5.5 | 2026-10-07 | [Anthropic 发布公告](https://www.anthropic.com/claude-haiku-5-5)：`October 7, 2026` |
| Claude Sonnet 5.6 | 2026-12-21 | [Claude 发布日志](https://claude.com/changelog/claude-opus-5-6-and-sonnet-5-6)：`Generally available Dec 21, 2026` |

[AWS 同日公告](https://aws.amazon.com/about-aws/whats-new/2026/12/claude-sonnet-opus-5-6-aws/)：`Posted on: Dec 21, 2026`。原文：“Customers have two ways to access both models: Amazon Bedrock and Claude Platform on AWS.” 公告没有列出 AWS Quick。

## 厂商公布的编码评测

- [Sonnet 5.5 发布公告，Performance](https://www.anthropic.com/claude-sonnet-5-5#performance)：“Sonnet 5.5 scores 70.6% on Terminal-Bench 4.0, an agentic coding evaluation, compared to Sonnet 5’s 10.3%.”
- [Haiku 5.5 系统卡 §8.4（PDF）](https://assets.claude.com/e1080d6bf5ae2018ea3c2f414064be03232f5be5.pdf#page=115)：“Claude Haiku 5.5 scored 39.2% on Terminal-Bench 4.0 with safeguards enabled.” 该节说明 Haiku 5.5 使用 Claude Code `--bare`、`max` 思考强度、不回退到其他模型，评测环境无互联网出口。该节的 Sonnet 5.5 对照为 70.6%，使用 `max` 且启用回退。
- [Sonnet 5 系统卡 §8.2（PDF）](https://assets.claude.com/9e6a1044980d8c4ed85669faf9c2a8342e2e9f1e.pdf#page=115)：“Sonnet 5 achieved 63.2%.” 对应 SWE-bench Pro；两份系统卡的标准配置均为 adaptive thinking at max effort，成绩取多次试验平均值。
- [Haiku 5.5 系统卡 §8.2（PDF）](https://assets.claude.com/e1080d6bf5ae2018ea3c2f414064be03232f5be5.pdf#page=112)：“Claude Haiku 5.5 achieved 64.8%.” 对应 SWE-bench Pro。
- [Haiku 5.5 发布公告，Performance](https://www.anthropic.com/claude-haiku-5-5#performance)：“Haiku 5.5 is our first Haiku-class model to come with an adjustable effort setting.”

## Artificial Analysis 独立评测

[AA-Briefcase v1.1 榜单](https://artificialanalysis.ai/evaluations/aa-briefcase?results=elo#leaderboard)在 2026-12-27 的可见表格摘录。榜单把任务完成情况、分析质量和呈现质量合成 Elo，测试长流程知识工作，分数随榜单更新可能变化。模型、思考设置与分数按同一张表抄录。

| 表中模型与设置 | Elo |
| --- | ---: |
| Claude Sonnet 5 (Max) | 1352 |
| Claude Sonnet 5.5 (Max, Default Fallback) | 1804 |
| Claude Sonnet 5.6 (Max, Default Fallback) | 1731 |
| Claude Haiku 5.5 (Max) | 1567 |
| GPT-6.1 Terra (Max) | 1396 |
| GPT-6 Luna (Max) | 1334 |
| GPT-5.6 Sol (Max) | 1474 |
| DeepSeek V4.1 Flash 1214 (Max) | 1632 |
| DeepSeek V4 Flash 0731 (Max) | 1252 |
| Kimi K3.1 Pro (Max) | 1662 |
| Kimi K2.7 Code | 858 |
| Gemini 4 Carbon (High) | 1611 |
| Gemini 3.8 Flash (High) | 1204 |
| Gemini 3.1 Pro Preview | 465 |

[Artificial Analysis 的 Haiku 5.5 发布评测](https://artificialanalysis.ai/articles/claude-haiku-5-5)于 2026-10-07 报告：“on AA-Briefcase, our private evaluation for realistic knowledge work tasks, Haiku 5.5 (max) reaches 1578 Elo”。这是发布时的分数。同一篇文还报告 Haiku 5.5 的 Terminal-Bench 4.0 为 33%，与 Anthropic 自测的 39.2% 分属不同运行记录。
