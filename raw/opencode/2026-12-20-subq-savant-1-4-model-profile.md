# SubQ Savant 1.4 模型档案、厂商基准与独立评测

> Source: https://subq.ai/subq-savant ; https://docs.subq.ai/using-the-api/models/ ; https://models.dev/models/subquadratic/subq-savant-1.4/ ; https://providers.dev/entries/subq/subq-savant-1.4 ; https://docs.typingmind.com/resources/subq-savant-1-4 ; https://felloai.com/subq-savant/ ; https://ai-tldr.dev/models/subq-savant-1-4/ ; https://news.sulat.com/2026/12/07/subq-savant/ ; 独立评测 https://github.com/instax-dutta/subq-bench ; 独立评测 https://billmoore.ai/subq-savant/
> Collected: 2026-12-20
> Published: 2026-12-20
> 说明：厂商页与第三方目录只经搜索摘要读取，未逐页打开原文；两份独立评测经 read 打开原文全文读取。凡未注明出处的规格项，均为第三方目录或发布说明所述。

## 1. 身份与规格

- 厂商：Subquadratic；模型代号 `subquadratic/subq-savant-1.4`（providers.dev 写作 `subq/subq-savant-1.4`）。
- 类型：长上下文推理模型（chat）。
- 上下文窗口：4,194,304 tokens（4M，models.dev 条目）；最大输出同量级。
- 架构：基于 Subquadratic 的 Subquadratic Sparse Attention；subq-bench 测得 prefill 幂律指数 0.805（R² = 0.967）。
- 输入：文本、图片、PDF。
- 能力：工具调用、JSON schema 结构化输出。
- 推理：常开、不可关闭（TypingMind 文档）；推理力度可调（AnyRouter 发布说明）。
- 状态：预览 / 早期访问（beta）；providers.dev 记发布日期 2026-12-02；需要单独的 API key 开通。
- 定价：每百万输入 token $0.10，缓存输入 $0.01，输出 $0.50（billmoore.ai 与 subq-bench 一致）。官方称「比 Sonnet 便宜约 20 倍」（厂商说法）。

## 2. 厂商公布的基准（Subquadratic 自报）

对照对象：Claude Sonnet 5.5、Claude Haiku 5.5、Gemini 4 Hydrogen、GPT-6 Luna。

| 评测 | SubQ Savant 1.4 | 对照 |
| --- | --- | --- |
| RULER @ 4M（13 项任务） | 92.6 | 长上下文检索领先 |
| LongBench V2 | 68 | 无对照分数 |
| AA-LCR | 84.5 | GPT-6 Luna 84.2；Sonnet 5.5 82.2 |
| DeepSWE（avg@4） | 66.4 | Sonnet 5.5 71 |
| GPQA Diamond | 92.4 | Sonnet 5.5 95.6；Haiku 5.5 89.6 |
| Fin-RATE | 52.2 | Sonnet 5.5 64.8 |

## 3. 独立评测 A：instax-dutta/subq-bench（2026 年 12 月）

- 规模：1,083 次 API 调用，$8.32906 计费，$15.00 免费额度；142,552,426 prompt tokens，741,387 output tokens。
- RULER：28/28 任务正确，各上下文档位 7/7，最高 3.52M tokens；对厂商 4M 处 92.6 的目标判为「Pass up to 3.52M tokens」。
- 上下文上限：3,524,901 tokens 可接受；3,850,000 tokens 及以上返回 `HTTP 429`（免费层），即实际接近 3.5M 而非 4.0M。
- 首字耗时（TTFT）：1M tokens 为 28.18s（厂商公布 10.28s）；2M 为 48.91s；3.52M 为 65.71s；厂商称 4M 下低于 45s。
- 吞吐：4K prompt 下 258.8 tok/s（厂商公布 386 tok/s）；3.52M 下 22.5 tok/s。
- LongBench-v2（24 题）：15/24，62.5%（厂商 68.0）。
- AA-LCR（40 题）：31/40，77.5%（厂商 84.5）。
- DeepSWE（12 题）：7/12 pass@1，97.2% mean F2P，100.0% P2P，覆盖 8,678 个既有测试；厂商为 113 题的 66.4 avg@4。
- 前缀缓存：99.97% 至 99.99% 命中；并发 1/4/8 请求全部成功；API 一致性 7/7。
- 结论：稀疏注意力与超长检索成立；TTFT 与吞吐从 1M 起未达厂商目标。

## 4. 独立评测 B：billmoore.ai（2026-12-20 读取）

- LongBench v2 全量 503 题：69.2%，高于排行榜最佳 Gemini 2.5 Pro 的 63.3%、Gemini 2.5 Flash 的 62.1%、o1-preview 的 57.7%，以及人类专家 15 分钟作答的 53.7%；作者提醒该榜为 2025 年数据，Savant 可能在训练中见过这些公开题目。
- Oolong（跨全文计数/比较，每档 20 题）：128K 为 82%，512K 为 48%，1M 为 61%，2M 为 22%，4M 为 40%。
- 自建测试 1（55 份备忘录藏进 15 本小说，12 题）：
  - 0.68M：Savant 四次运行 9、12、11、12；前沿模型 Opus 5.5、gpt-6.2-sol、Gemini 4 Carbon 均 12/12；检索 12；map-reduce 不需要。
  - 2M：Savant 11、12；检索 9；map-reduce 12。
  - 4M：Savant 10、12；检索 8；map-reduce 8。
  - Savant 的失分全在计数与求和（8 次运行中 4 次漏项，全部偏少）；检索与 map-reduce 还丢链式题所需的中间备忘录。
- 自建测试 2（pytest 代码库，1.6M tokens）：规划六项真实改动时，6 项中 5 项找全文件、第 6 项 3 个文件中找到 2 个；找 bug 与找文档/代码不一致两次任务全部在 SubQ 服务器超时（三次尝试均在 30 分钟后超时）。
- 自建测试 3（Enron 律师 Kay Mann 邮箱，7,609 封，3.5M tokens）：30 题答对 29 题，单次请求耗时 7 分钟；作为对照的 Gemini 3.5 Flash-Lite + 检索答对 26 题。
- 自建测试 4（Regulation Z 2017 年文本加 76 份变更/指引，2.66M tokens）：需要通读十年的 7 题中，整卷精读答对 6 题，仅给检索片段答对 2 题；12 道单点查找两法均 12/12。整卷一次请求约 11 分钟、$0.28。
- 速度与成本：4M tokens 一次读取约 $0.40，首字等待 419s 与 470s；0.68M 时 $0.07，首字 76–179s；Opus 5.5 在 0.68M 时 $3.83、52s。
- 隐私：API 数据不用于训练；可开零数据保留；Savant 属预览服务，不在标准安全承诺内；无公开的 SOC 2 或 ISO 27001 审计报告。

## 5. 结论口径

独立评测确实存在，且大方向一致：在 3.5M 级别的超长检索与整卷阅读上，Savant 有真实优势，LongBench v2 的独立全量成绩甚至超过排行榜最佳；但 TTFT 与吞吐未达厂商目标，跨全文计数/求和明显偏弱，免费层实际可用上限约 3.5M，开放式代码库任务会超时。整体不是通用 SOTA，SOTA 仅限长上下文阅读类基准，且存在训练数据污染的保留意见。
