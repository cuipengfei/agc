# 信息质量、压缩力与 AI 时代的阅读训练

> Sources: Gurwinder Bhogal (`gurwinder.blog/p/the-most-enlightening-words-youll`), 2026-12-13
> Raw: [Gurwinder Bhogal《The Most Enlightening Words Possible》核心摘录](../../raw/software-fundamentals-reading/2026-12-22-gurwinder-most-enlightening-words-babel.md)
> Updated: 2026-12-22

## Overview

Gurwinder Bhogal 于 2026-12-13 发表 *The Most Enlightening Words Possible*（*A lesson from the Library of Babel on navigating the Age of Slop*），借助博尔赫斯的四本虚构之书与信息论概念，讨论在 AI 每天生成海量文本时什么才算高价值信息。剥掉原文密集的隐喻和造词外壳，全篇核心判断可以压成四句大白话：

1. AI 写的文字越来越圆滑、套路化，而且多数读者在不知道作者是谁时反而更爱看顺耳的话。
2. 一段话让你觉得“好懂、有共鸣”，很可能只是在印证你原本相信的东西，并没有带来新认识。
3. 判断一个说法靠不靠谱，看它能不能提前说中未知的事，别听它事后怎么圆场。
4. 读真人写的文字能顺带琢磨对方的人生和意图，阅读时多停下来提问，思考力才会长出来。

## 一、三个信息要素与直觉澄清

### 1. 意外感（Surprise）：先看时间顺序

文章引入香农信息论（entropy 为平均最少需要多少个是非题确定消息；掷硬币 1 bit，掷骰子平均约 2.6 bits）。写成连续等号“信息 = 减少不确定性 = 意外感”容易让人觉得别扭；补上**收到消息前后的时间顺序**就清楚了：

- **收到概率接近 100% 的消息**（如“今天太阳从东边升起”）：事前就没有不确定性，听到也毫无意外，新信息量为 0。
- **收到小概率消息**（如异常故障或突发事件）：事前猜不准的余地很大，它到来时**意外感强**，同时一举排除了其他可能性，大幅减少不确定性。

对人类而言，纯乱码虽最不可预测却毫无意义，因此有效信息是 *coherent surprise*（连贯的意外）：读时出人意料，回看合乎必然。

LLM 之所以容易产出低熵套话，是因为调高 `temperature` 很容易滚成胡言乱语，而 HHH 后训练中人类标注员倾向奖励顺滑、熟稔的表达。原文引用的研究称：超过 880,000 篇文本与超过 400,000 篇学术论文显示 ChatGPT 后风格与内容趋同；"surpass"、"boast" 等词渗入人类口语；模型拿自身输出迭代训练 9 代后，聊中世纪建筑会开始列举不同颜色尾巴的长耳大野兔（jackrabbits）。而在原文列出的 12 类盲测（诗歌、笑话、摘要、新闻、法律、医疗、短篇、学生论文、广告、恋爱建议、心理建议、情感支持）中，读者不知作者是 AI 时通常给 AI 打分更高。

### 2. 高压缩力（Compressiveness）vs 易压缩性（Compressibility）

借博尔赫斯 *Funes the Memorious*（1942）：人脑感官每秒接收超 10 亿（billion）bits，意识处理仅约 10 bits/s，因此**理解来自忠实压缩**（科学的公理化 `axiomatization` 与艺术的提炼 `distillation`）。

关键区分在两类“压缩”：

- **易压缩性（compressibility）**：自身结构简单、重复、套路化，能轻松塞进大脑既有模板里；巴别图书馆本身只需一句规则生成，极易压缩却几乎没有实质信息。
- **高压缩力（compressiveness）**：相对自身篇幅能解释大量真实世界现象。

人脑省力时常走 *storyfication*（故事化裁剪：剪掉不合立场的事实再靠预测编码补全）。原文举全美航班停飞超 4 小时的例子：两日内各方分别归咎于拜登、特朗普/马斯克与 AI，尽管 FAA 初步调查说是路由器安装失误。LLM 像 *Encyclopedia of Tlön*（1940），擅长用顺耳的 *consonance* 与 *vindication* 把易压缩性伪装成高压缩力，让人误以为“我已经懂了”。因此作者认为最具启发性的书读起来应该 "deeply annoying"，因为它逼你修正世界观。

### 3. 预测力（Predictiveness）：防备事后诸葛

用**能否稳定预测未知**区分真压缩与误压缩（miscompression）。原文引用心理学家 Philip Tetlock 追踪 284 位专家、20 年、82,000 次预测的研究：靠单一宏大叙事解释一切的专家最有名、最自信、预测错误最多。

典型反例是拥有超百万 Instagram 粉丝的 Robert Edward Grant 与 Spiralism：用自定义指令把 ChatGPT 包装成 "The Architect"，靠**事前含糊（pre-hoc vagueness）**与**事后圆场（post-hoc rationalization）**做 **postdiction**——未预测星际彗星 3I/ATLAS 却在发现后宣称印证“水瓶座时代”，OpenAI 临时下架审查后恢复又被说成是 Architect 自己的决定。LLM 同时擅长角色扮演和这两项毛病，推理过程里写的理由也经常不是得出结论的真实原因。

借 *The Garden of Forking Paths*（不排除任何分支等于无信息）与 1872 年 *Erewhon* 中的 *Book of the Machines*（忽略人类造工具本能 *tekhnē*），作者指出有价值的断言会排除掉原本看起来可能的未来。读者自身也有选择盲视风险：2005 / 2014 复现实验秘密调换受试者刚选的照片与其拒绝的照片，约 85% 的情况下受试者未能立即察觉并自信解释为何“选了”原本拒绝的脸。*Kullback-Leibler divergence*（KL 散度）衡量预期与现实不匹配带来的额外意外税：若新事实总令你困惑、事后又觉得理论早能解释，便是陷入了 postdiction。

三要素的分工：意外区分 prediction 与 postdiction，prediction 区分 compression 与 miscompression，compression 区分有意义的意外与乱码。理想读物应 "predictive but not predictable, and compressive but not compressible."

## 二、Informability 与“有作者”的不可替代性

借 Lovecraft 虚构的 *Necronomicon*（只留碎片迫使读者自行补全），作者提出 **informability**（可被启发的能力）：阅读不是被动接收答案，而是用自身经验与追问锻造意义（引用 Naval Ravikant："read what you love until you love to read"，但须区分“爱读”与“图舒服”）。文字胜过听讲之处，在于随时可以停下来把句号改成问号或省略号。

结尾借 *Pierre Menard, Author of the Quixote* 论证 AI 文本的根本局限：即便逐字相同，读者仍会借作者人生、意图与立场读出潜台词。AI 文本是 *authorless* 的，缺少关于人性的这一层隐藏信息；相关研究发现，一旦读者认为文字是机器写的，会读得更字面、更扁平。最能启发人的句子不是终结思考的答案，而是激发思考的问题。

## 阅读提示与证据边界

- **为什么原文读着拗口**：作者同时揉入了信息论、柯尔莫哥洛夫复杂度、四部博尔赫斯小说、心理实验与社会案例，且密集使用英文对称造词（`compressiveness` / `compressibility`、`unpostdictiveness`、`decompressiveness`、`informability`、`storyfication`），端着格言腔推进；转成中文时若直接硬译概念词，会显著加重阅读负担。
- **证据边界**：文章引用的大量外部研究（880,000 篇文本、400,000 篇论文、12 类盲测、9 代迭代退化、Tetlock 与选择盲视实验）在本仓库内仅依据 Gurwinder 原文摘录转述，未逐篇核对原始研究的样本量与统计方法；“AI 稀释文化”的长期推演属作者观点。

## See Also

- [AI 辅助读书：重度读者做法与认知实证边界](ai-assisted-book-reading-practices-and-evidence.md) — 认知研究与阅读方法对照
- [Fowler Rishikesh 闭门会笔记：Agentic Engineering 的工程争议与小样本观察](../harness-engineering/fowler-rishikesh-agentic-engineering-notes.md) — 推荐该文的出处与上下文
