# 两个决策模型的口碑与独立实测汇总（2026-12-13）

> Source: Artificial Analysis `microsoft-decision-1-1`（https://artificialanalysis.ai/decision-models/microsoft-decision-1-1）与 `gpt-6-luna-decisions`（https://artificialanalysis.ai/decision-models/gpt-6-luna-decisions）, 2026-12-13; DecisionBench `decision-1.1`（https://decisionbench.dev/models/decision-1.1）, 2026-12-12; Classmethod 开发者博客（https://dev.classmethod.jp/articles/azure-decision1-1/）, 2026-11-18; Segmind 四模型测试（https://www.segmind.com/@abhilashmirji/decision-models-on-segmind-tested）; WaitWhichModel（https://www.waitwhichmodel.fyi/models/microsoft-decision-1-1）; OrcaRouter 对比文（https://www.orcarouter.ai/blog/microsoft-decision-1-1-vs-microsoft-decision-1）; LLM Match Maker（https://llmmatchmaker.com/blog/openai-decisions-api）; Hacker News 50548399（https://news.ycombinator.com/item?id=50548399）与 49984025（https://news.ycombinator.com/item?id=49984025）; MACCUS（https://maccus.fr/en/github-copilot-decision-models/）, 2026-12-13; 本机 2026-11-26 对照实测（见 [既有 raw](../omp/2026-11-26-microsoft-decision-1-1-copilot-systemone-live-test.md)）
> Collected: 2026-12-13
> Published: Unknown

## ① 独立榜单读数

Artificial Analysis（2026-12-13）：

| 模型 | Decision Index | 排名 | 每百万任务成本 | 每任务延迟 |
|---|---:|---:|---:|---:|
| microsoft-decision-1.1 | 68 | 16/30 | $140 | 123ms |
| gpt-6-luna-decisions | 60 | 28/30 | $339 | 206ms |

AA 对微软 1.1 的评语：准确率中游、价格偏上、速度很快；对 Luna Decisions 的评语：倒数四分之一、尤其贵、比平均慢。

DecisionBench（2026-12-12）对微软 1.1：文本类 12/34、总分 72.86、ECE 0.092、Brier 0.373、翻转率 0.2%、每千次 $0.059、p50 432ms；通用分类第 8。

## ② 微软 1.1：自报与独立实测

微软自报口径：102 个基准（41 公开 + 61 内部）、38.5 万道留出题、平均准确率 78.8%、比 v1 高 2 点；比 GPT-6.1 Sol 快 50 倍、便宜 79 倍；4,000 家客户；$0.042/百万输入 token、32K 上下文。GA 日期两种记法：MACCUS 写 Foundry 2026-11-18，检索摘要写 Ignite 2026-11-17；微软博客原文 403，未取得。

Classmethod（2026-11-18，第三方实测）：106 组易混淆的单据值比对（日期、金额、地址、OCR 误读），1.1 答对 97 组，把"不同值"误判成"相同"2 次（v1 为 6 次）；同题 Jev 100 组、Gemini Decision 1 94 组。同一输入跑 4 次，1.1 的概率完全一致（v1 最大漂移 0.10）。从日本到 eastus 的端到端中位 1.02 秒，未复现官方 2 倍提速。

Segmind 四模型同题：客服邮件题四家都答对，微软用 128 个输入 token，延迟 1.3–1.6 秒；截图题 0.93 判对、351 token、2.34 秒。

WaitWhichModel：发布时没有独立实测，所有准确率与速度数字都来自微软；官方文档自己承认分数会随措辞与选项顺序变化，score 题最好只当相对排序。

OrcaRouter（网关厂商博客）的 v1 对照：指数 67.78 对 62.07；123ms 对 274ms；弃权率 49.4% 对 21.7%；HLE 原始准确率 6.29% 对 8.64%；改写一致性全过率 47.5% 对 51.7%；每百万任务成本 $139.64 对 $142.56（只降 2%）。

## ③ 微软 1.1 的社区反弹

HN 50548399（发布帖）：24 条回复，主要集中在"50 倍快、79 倍便宜"的参照物不公。代表性说法："这是说给高管听的"、"79 倍便宜是胡说"、"看到这种数字就怀疑其他结论"。微软团队成员在帖内以 AA 68 分、JevBench 第 9 回应。

Product Hunt 评论正面居多，关注"不确定时弃权"与校准；也有人追问脏数据与多模态场景下校准是否仍成立。

## ④ Luna Decisions：校准批评与反例

LLM Match Maker 汇总：
- OpenAI 从不公布 Decisions 的校准或准确率，指南只讲延迟。
- 独立测试（anth.us，3,600 道 ProofWriter，走标准 API 的 Luna）ECE 0.32，Jev 0.03–0.04；自称 99% 以上置信的 2,672 道题里只有 68% 答对。
- AA 2026-10 口径给过 48.5 分、13 个判别模型里第 11；校准分箱里整体 0.978 置信下实际 87.9% 正确，HLE 多选 0.953 置信下只有 7.4% 正确。
- 发布日独立 harness（Topfi，286 次调用）：p50 346ms、p95 860ms，Jev 311/517ms；成本 $0.060 对 $0.0192（约 3.1 倍）；4 次调用失败，Jev 0 次。

OpenAI 官方论坛：员工确认当时没有缓存；用户用 1,000 次玩具实验测出 70/30 的硬币返回 98/2、选项换序概率漂移最多 15 个点、score 概率相加超过 100%；官方只回复"已关注"。

反例：Abnormal AI 用 1,985 封合成安全邮件测 40 个模型，称 Decisions 在自己的任务上"是 standout"、校准属于最好的一档（Jev 最好）。校准表现高度依赖任务。

## ⑤ Luna Decisions 的社区观感

HN 49984025（公测帖）：393 分、233 条评论；主流观感是仓促跟进 Jev、慢、贵、校准差、有失败调用；也有人指出真实优势是合规合同、OpenAI 计费体系、图片与长上下文。

Reddit 工单实验：8 张工单两段式 agent 7/8、47.9 秒，对比 Simo-1 8/8、20.0 秒；评论普遍说一张题的差距说明不了问题。

Reddit LocalLLaMA 2,826 道真实技术决策：Luna 最后，准确率 62.8%，第一梯队 65.6–66.1%，同时成本最高、过度自信最严重；帖子只有 3 分，并被检测器标成疑似 AI 生成。

命名混乱的抱怨："GPT-6 Luna 是小模型，不是判别模型"、"decisions 是另一个条目"。

## ⑥ 发布与定价背景

- Luna Decisions：2026-10-06 public beta，2026-10-22 GA；$0.10/百万未缓存输入 token、输出免费；约 105 万上下文、最多 128 张图、单请求最多 400 题。
- 微软 1.1：$0.042/百万输入 token，EU 与 APAC 数据区 $0.050，含输出。

## ⑦ 本机 76 题与 27 题对照（引用既有 raw）

76 题同一批（OMP typesafeWire 打包）：微软 76/76、Brier 0.000406、中位 741ms、输入 4,086 tokens；Luna 73/76、Brier 0.026034、中位 837ms、输入 12,569 tokens。

27 题早期分诊轮：微软 24/27、中位 588ms；Luna 27/27、中位 700ms。

数值出处：[本机 microsoft-decision-1-1 实测](../omp/2026-11-26-microsoft-decision-1-1-copilot-systemone-live-test.md)。

## ⑧ 证据边界

- 网上声量集中在 2026-10 至 11 月的发布窗口；HN 与 Reddit 样本普遍小，常有单次运行。
- OrcaRouter、LLM Match Maker、Segmind 各有商业立场；微软与 OpenAI 的数字都是自家口径。
- 方法公开、相对独立的是 AA、DecisionBench 与 Classmethod 实测；AA 也是微软自己引用的榜。
- LocalLLaMA 那篇被标疑似 AI 生成，3 分，参考价值低。
- 榜单口径不一（AA 的每任务成本、OpenRouter 的每 token 价、Foundry 的每 token 价不能直接互比）。
