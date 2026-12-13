# 两个 Copilot 决策模型的口碑与独立实测

> Sources: Artificial Analysis, 2026-12-13; DecisionBench, 2026-12-12; Classmethod, 2026-11-18; Segmind、WaitWhichModel、OrcaRouter、LLM Match Maker; Hacker News 50548399 与 49984025; MACCUS, 2026-12-13; 本机对照实测, 2026-11-26
> Raw: [两个决策模型的口碑与独立实测汇总](../../raw/ai-coding-agents/2026-12-13-decision-models-community-reputation.md)
> Updated: 2026-12-13

## Overview

`microsoft-decision-1.1` 与 `gpt-6-luna-decisions` 在独立榜单上分居中游与末段：AA 给 68 分（16/30）与 60 分（28/30），每百万任务成本 $140 与 $339。微软的短板是宣传口径（"快 50 倍、便宜 79 倍"引发反弹），Luna 的短板是校准（高置信度下实际正确率明显偏低）与失败调用。本机 76 题对照与这个方向一致：微软全对，Luna 73/76 且更慢、更费 token。选型上，纯文本判别偏微软；图片、长上下文或 OpenAI 合规场景才用 Luna，并要用自己的数据重设阈值。

## 独立榜单的位置与成本

| 模型 | AA Decision Index | 排名 | 每百万任务成本 | 每任务延迟 | DecisionBench |
|---|---:|---:|---:|---:|---|
| `microsoft-decision-1.1` | 68 | 16/30 | $140 | 123ms | 文本 12/34、72.86、ECE 0.092、Brier 0.373、翻转 0.2%、每千次 $0.059、p50 432ms |
| `gpt-6-luna-decisions` | 60 | 28/30 | $339 | 206ms | 未收录 |

AA 的评语分别是"准确率中游、价格偏上、速度很快"和"倒数四分之一、尤其贵、比平均慢"。DecisionBench 的翻转率 0.2%，即同一输入重复判定的答案几乎不变。

## 微软 1.1：自报、独立实测与社区反弹

微软自报：102 个基准（41 公开 + 61 内部）、38.5 万道留出题、平均 78.8%、比 v1 高 2 点、比 GPT-6.1 Sol 快 50 倍、便宜 79 倍、4,000 家客户；$0.042/百万输入 token、32K 上下文。GA 日期两种记法（Foundry 2026-11-18 或 Ignite 2026-11-17），博客原文 403 未取得。

第三方实测里最有分量的是 Classmethod 的单据值比对：106 组易混淆值答对 97 组，把"不同"误判成"相同"只有 2 次（v1 是 6 次），同题 Jev 100 组、Gemini Decision 1 94 组；同一输入跑 4 次概率完全一致（v1 最大漂移 0.10）；端到端中位 1.02 秒，未复现官方 2 倍提速。Segmind 的同题测试里，微软用 128 个输入 token 答对客服邮件题，延迟 1.3–1.6 秒。

社区反弹集中在营销：HN 发布帖 24 条回复，主流意见是"50 倍、79 倍"拿通用大模型当参照物不公平，代表性说法是"这是说给高管听的""79 倍便宜是胡说"。微软团队在帖内以 AA 与 JevBench 成绩回应。

## Luna Decisions：校准是主要槽点

LLM Match Maker 的汇总最完整：OpenAI 从不公布 Decisions 的校准或准确率；独立 harness 在 3,600 道 ProofWriter 上测到 ECE 0.32，Jev 0.03–0.04；自称 99% 以上置信的 2,672 道题里只有 68% 答对。AA 在 2026-10 口径给过 48.5 分、13 个判别模型里第 11；校准分箱里整体 0.978 置信下实际 87.9% 正确，HLE 多选 0.953 置信下只有 7.4% 正确。

发布日的独立 harness（286 次调用）测得 p50 346ms、p95 860ms，Jev 311/517ms；成本 $0.060 对 $0.0192（约 3.1 倍）；4 次调用失败，Jev 0 次。OpenAI 官方论坛里有用户用 1,000 次实验测出 70/30 的硬币返回 98/2、选项换序漂移最多 15 个点、score 概率相加超过 100%，官方只回复"已关注"。

反例同样存在：Abnormal AI 用 1,985 封合成安全邮件测 40 个模型，认为 Decisions 在自己的任务上校准属于最好的一档。校准表现高度依赖任务，不能跨任务搬。

Luna 的真实优势在多模态与合规：约 105 万上下文、最多 128 张图、单请求最多 400 题，$0.10/百万输入 token、输出免费。HN 公测帖（393 分、233 条评论）的主流观感仍是仓促跟进 Jev、慢、贵、校准差，但认可它的合规合同与计费体系。

## 小样本与低质量证据

- Reddit 工单实验：8 张工单，两段式 agent 7/8、47.9 秒；Simo-1 8/8、20.0 秒。一张题的差距说明不了问题。
- LocalLLaMA 的 2,826 道真实技术决策：Luna 62.8%，第一梯队 65.6–66.1%，同时成本最高、过度自信最严重。帖子只有 3 分，被标疑似 AI 生成，参考价值低。
- 命名混乱的抱怨值得记住："GPT-6 Luna 是小模型，不是判别模型""decisions 是另一个条目"。搜口碑时把聊天模型和判别模型混在一起，会得到错误结论。

## 本机对照

76 题同一批：微软 76/76、Brier 0.000406、中位 741ms、输入 4,086 tokens；Luna 73/76、Brier 0.026034、中位 837ms、输入 12,569 tokens。27 题早期分诊轮反过来：微软 24/27、588ms；Luna 27/27、700ms。

这和网上的方向一致——微软校准更稳、速度更快；Luna 在个别题型上能赢，但更贵、更慢、更耗 token。

## 选型

- 纯文本判定、延迟敏感、需要稳定校准：用微软 1.1。
- 图片、超长上下文、OpenAI 合规或计费体系：用 Luna，并用自己的标注数据重新校准阈值。
- 任何场景：先跑自己的标注集，确认分数口径（AA 的每任务成本、OpenRouter 的每 token 价、Foundry 的每 token 价不能互比）。

## 证据边界

- 声量集中在 2026-10 至 11 月的发布窗口，HN 与 Reddit 样本普遍小。
- OrcaRouter、LLM Match Maker、Segmind 各有商业立场；微软与 OpenAI 的数字是自家口径。
- 方法公开、相对独立的是 AA、DecisionBench 与 Classmethod；AA 也是微软自己引用的榜。

## See Also

- [Copilot 决策模型的计费信号](../copilot-gateway/copilot-decision-models-billing.md)
- [OpenAI Decisions API：GA 状态、请求格式与 GitHub Copilot 后端探测](openai-decisions-api.md)
- [同一模型名跨两个协议面时的模型 ID 分叉](copilot-decisions-model-identity.md)
- [Gemini Decisions API：身份、报文差异、生态接入与 Copilot 支持状态](gemini-decisions-api.md)
