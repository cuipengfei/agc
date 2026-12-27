# Claude 模型发布日期、公开评测与 Quick 路由

> Sources: Anthropic 发布公告与模型系统卡；AWS 发布公告；Artificial Analysis AA-Briefcase 榜单及 Haiku 5.5 评测；本机 aws-quick2api 账本与模型目录
> Raw: [本机账本与历史路由](../../raw/aws-quick2api/2026-12-27-model-lineage-and-bench-positioning.md); [发布公告与公开评测摘录](../../raw/aws-quick2api/2026-12-27-anthropic-release-and-benchmark-sources.md)
> Updated: 2026-12-27

本机 `quick-fast` 实测为 `claude-haiku-5-5`，`quick-balanced`、`quick-smart` 和 `quick-opus55` 的样本为 `claude-sonnet-5`。公开评测里，开启高强度思考的 Haiku 5.5 在一些任务上超过 Sonnet 5；Quick 的 Fast 档关闭扩展思考，因此这组分数只适合用来理解模型版本差异。

## 发布日期与同名评测

| Claude 模型 | 正式发布 | Terminal-Bench 4.0 | SWE-bench Pro | AA-Briefcase v1.1 Elo |
| --- | --- | ---: | ---: | ---: |
| Sonnet 5 | 2026-06-30 | 10.3% | 63.2% | 1352 |
| Sonnet 5.5 | 2026-09-28 | 70.6% | — | 1804 |
| Haiku 5.5 | 2026-10-07 | 39.2% | 64.8% | 1567 |
| Sonnet 5.6 | 2026-12-21 | — | — | 1731 |

Terminal-Bench 测多步终端任务，SWE-bench Pro 测代码修复；表中两项来自 Anthropic 公告与系统卡。Haiku 的 Terminal-Bench 成绩使用 Claude Code `--bare` 和 `max` 思考强度。SWE-bench Pro 的两个数字均来自 `max` 设置下的多次试验；分数接近，只宜按各份报告的结果理解。表中 `—` 表示本表未引用该值。

AA-Briefcase 测需要交付表格、文稿等成果的长流程知识工作。Elo 来自 Artificial Analysis 同一份榜单快照，四个模型均标为 `Max`；Sonnet 5.5 与 5.6 使用榜单所标 `Default Fallback`，即允许按默认设置回退到替代模型。同一家评测机构在 Haiku 5.5 发布时公布的是 1578 Elo；对照应使用同一份榜单的数值。

## Sonnet 5 和其他厂商模型放在同一榜看

| 模型及设置 | AA-Briefcase v1.1 Elo |
| --- | ---: |
| Kimi K3.1 Pro（Max） | 1662 |
| DeepSeek V4.1 Flash 1214（Max） | 1632 |
| Gemini 4 Carbon（High） | 1611 |
| GPT-5.6 Sol（Max） | 1474 |
| GPT-6.1 Terra（Max） | 1396 |
| GPT-6 Luna（Max） | 1334 |
| DeepSeek V4 Flash 0731（Max） | 1252 |
| Gemini 3.8 Flash（High） | 1204 |
| Kimi K2.7 Code | 858 |
| Gemini 3.1 Pro Preview | 465 |

这份单一榜单上，Sonnet 5（Max）落在 GPT-6.1 Terra 和 GPT-6 Luna 的 Max 分数之间。「DeepSeek Flash」也要写明版本：Sonnet 5 高于表中的 V4 Flash 0731，低于 V4.1 Flash 1214。这些比较限于同一知识工作评测和表列设置，不能用来给整个模型家族或编码能力排段位。

## 映射到本机 AWS Quick

网关的历史 README 曾将 `quick-balanced` 标为 Sonnet 5.5；本机账本最近 30 条 `quick-balanced` 请求均记录为 Sonnet 5。AWS 的 Sonnet 5.6 公告列出 Amazon Bedrock 与 Claude Platform on AWS，未列出 AWS Quick。本机所用版本以用量账本为准。

`quick-fast` 将 `thinkingEffort` 设为 `off`，不公开 `effort` 选项。`quick-balanced` 和 `quick-smart` 支持 `effort`。快速查找和摘要可先试 Fast，多步推理可先试开启思考的 Balanced；本机尚未做同题对照。

## See Also

- [AWS Quick 个人与组织账号的 Opus 可用性](free-tier-opus-access-audit.md) — 套餐说明与实际路由证据
- [aws-quick2api 本机部署与模型路由实测](deployment-and-model-routing.md) — 本机档位与请求结果明细
