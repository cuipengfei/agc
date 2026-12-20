# SubQ Savant 1.4：4M 上下文的稀疏注意力推理模型

> Sources: Subquadratic（subq.ai、docs.subq.ai）, 2026-12-20; models.dev 与 providers.dev 模型条目, 2026-12-20; TypingMind 评测文档与 felloai, 2026-12-20; instax-dutta/subq-bench 独立评测, 2026 年 12 月; billmoore.ai 独立评测, 2026-12-20
> Raw: [SubQ Savant 1.4 模型档案、厂商基准与独立评测](../../raw/opencode/2026-12-20-subq-savant-1-4-model-profile.md)
> Updated: 2026-12-20

## Overview

SubQ Savant 1.4 是 Subquadratic 的长上下文推理模型（代号 `subquadratic/subq-savant-1.4`），单次请求最多读 4,194,304 tokens，基于自家的 Subquadratic Sparse Attention。它推理常开，支持工具调用、JSON schema 结构化输出以及图片和 PDF 输入。整体不是通用 SOTA，但在长上下文阅读类基准上确属第一梯队：独立评测在 3.52M tokens 内 RULER 28/28，LongBench v2 全量 503 题为 69.2%，高于排行榜最佳。短板是跨全文计数与求和、首字延迟和吞吐未达厂商目标，以及免费层实际上限约 3.5M。

## 规格与能力

| 项目 | 值 |
| --- | --- |
| 上下文窗口 | 4,194,304 tokens（4M） |
| 最大输出 | 与上下文同量级 |
| 架构 | Subquadratic Sparse Attention |
| 输入 | 文本、图片、PDF |
| 能力 | 工具调用、JSON schema 结构化输出 |
| 推理 | 常开、不可关闭；力度可调 |

定价为每百万输入 token $0.10、缓存输入 $0.01、输出 $0.50。官方称「比 Sonnet 便宜约 20 倍」，并称适合大型仓库、长 agent 历史或数百份文档。模型处于预览（beta）阶段，providers.dev 记发布日期为 2026-12-02，需要单独的 API key 开通。它也是 OpenCode Go 的免费兜底模型之一（见 [OpenCode Go 套餐与共享额度](../opencode/opencode-go-plans-and-shared-allowance.md)）。

## 厂商公布的基准

Subquadratic 的对照对象是 Claude Sonnet 5.5、Claude Haiku 5.5、Gemini 4 Hydrogen 与 GPT-6 Luna。

| 评测 | SubQ Savant 1.4 | 对照 |
| --- | --- | --- |
| RULER @ 4M（13 项任务） | 92.6 | 长上下文检索领先 |
| LongBench V2 | 68 | 无对照分数 |
| AA-LCR | 84.5 | GPT-6 Luna 84.2；Sonnet 5.5 82.2 |
| DeepSWE（avg@4） | 66.4 | Sonnet 5.5 71 |
| GPQA Diamond | 92.4 | Sonnet 5.5 95.6；Haiku 5.5 89.6 |
| Fin-RATE | 52.2 | Sonnet 5.5 64.8 |

## 独立评测

### subq-bench（1,083 次 API 调用，$8.32906）

- 稀疏注意力成立：prefill 幂律指数 0.805，R² = 0.967；RULER 28/28，最高 3.52M tokens。
- 上下文实际接近 3.5M：3,524,901 tokens 可接受，3,850,000 tokens 及以上在免费层返回 `HTTP 429`。
- 速度不达标：1M 首字 28.18s（厂商公布 10.28s），2M 为 48.91s，3.52M 为 65.71s；4K prompt 吞吐 258.8 tok/s（厂商 386 tok/s），3.52M 降至 22.5 tok/s。
- 小样本基准在误差范围内但低于厂商：LongBench-v2 24 题为 15/24（62.5%，厂商 68.0）；AA-LCR 为 31/40（77.5%，厂商 84.5）；DeepSWE 12 题 7/12 pass@1（厂商为 113 题 66.4 avg@4），97.2% mean F2P、100.0% P2P，覆盖 8,678 个既有测试。
- 前缀缓存 99.97% 至 99.99% 命中；并发与 API 一致性均通过。

### billmoore.ai（自建四项测试 + 两项公开基准）

- LongBench v2 全量 503 题 69.2%，高于排行榜最佳 Gemini 2.5 Pro 的 63.3%、Gemini 2.5 Flash 的 62.1%、o1-preview 的 57.7%，以及人类专家 53.7%；作者提醒该榜为 2025 年数据，可能有训练数据污染。
- Oolong 随长度崩塌：128K 为 82%，512K 为 48%，1M 为 61%，2M 为 22%，4M 为 40%。
- 事实藏进小说：0.68M 时 Savant 四次运行 9、12、11、12，前沿模型均 12/12；2M 时 11、12；4M 时 10、12。失分全在计数与求和，8 次运行中 4 次漏项且全部偏少。
- 真实代码库（pytest，1.6M）：六项改动规划有 5 项找全文件；找 bug 与找文档/代码不一致全部在 SubQ 服务器超时（三次尝试各 30 分钟后超时）。
- 真实邮箱（Enron 律师 7,609 封，3.5M）：30 题答对 29 题，单次 7 分钟；检索对照为 26 题。
- 十年监管文件（Regulation Z，2.66M）：需通读的 7 题中整卷精读答对 6 题，仅看检索片段答对 2 题；12 道单点查找两法均 12/12。
- 成本与速度：4M 一次读取约 $0.40，首字等待 419s 与 470s；0.68M 时 $0.07、76–179s，而 Opus 5.5 为 $3.83、52s。

## 定位结论

长上下文是真实优势，且已被独立测评确认：超过百万 token 后，它能把检索和 map-reduce 丢掉的远距离事实拼起来。但它不是通用 SOTA：GPQA、Fin-RATE 等通用分数只有厂商自报且落后；计数/汇总类是明确弱点；首字延迟与吞吐低于公布目标；开放式代码库任务会超时。数据交给它前还需注意：Savant 属预览服务，不在标准安全承诺内，也暂无公开的 SOC 2 或 ISO 27001 审计。

## 事实与未核实边界

- 已核实事实：4M 上下文、Sparse Attention、工具调用/结构化输出/多模态输入、常开推理与定价，来自官方文档与第三方目录；RULER、TTFT、吞吐、LongBench-v2、AA-LCR、DeepSWE 的独立数字来自 subq-bench；LongBench v2 全量与 Oolong 等来自 billmoore.ai。
- 未核实：厂商基准（GPQA 92.4、Fin-RATE 52.2 等）无独立复现；「比 Sonnet 便宜约 20 倍」为厂商说法；LongBench v2 高分可能受训练数据污染影响；推理力度档位的具体行为只来自第三方发布说明。

## See Also

- [OpenCode Go 套餐与共享额度](../opencode/opencode-go-plans-and-shared-allowance.md)
