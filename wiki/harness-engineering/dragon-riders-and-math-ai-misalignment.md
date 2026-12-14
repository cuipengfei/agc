# 科研界的“龙骑士时代”与 25 位菲尔兹奖得主《严重错位》声明

> Sources: Antoine Tilloy, The short age of dragon riders & IHP Paris talk, 2026-10-21 / 2026-11-16; 25 Fields Medalists, A Severe Misalignment of AI in Mathematics (mathandai.org), 2026-09-11
> Raw: [The Short Age of Dragon Riders & 25 Fields Medalists Declaration](../../raw/harness-engineering/2026-11-16-tilloy-dragon-riders-and-fields-medalists-declaration.md)
> Updated: 2026-12-14

## 概览

2026 年下半年，随着前沿模型在数学证明与理论物理计算上连续击穿长期难题，科研界出现鲜明的路线分化：一边是以陶哲轩等 25 位菲尔兹奖得主为代表的《A Severe Misalignment of AI in Mathematics》（2026-09-11），警示 AI 公司将解题当营销跑分正在挤压“人类概念理解”这一核心目标；另一边是以法国理论物理学家 Antoine Tilloy 为代表的“龙骑士”路线（2026-11-16），批评学界淡化解题结果是输不起的“纯素科学”，主张趁短暂的窗口期抬高抽象层级、驾驭 AI 参与科学发现。

## Antoine Tilloy：学术背景与实测基础

- **履历**：Antoine Tilloy 为巴黎高等矿业学院（Mines Paris - PSL）副教授，挂靠 Inria 与巴黎高师物理系（LPENS），曾在德国马普量子光学所（MPQ）任职，获 ERC 资助，2026 年 1 月通过 Habilitation 答辩。主攻连续量子场论张量网络（与 Ignacio Cirac 合著 2019 年 *Physical Review X* 论文）、连续量子测量与半经典引力基础，成果见于 *PRX*、*PRL*、*PRD*、*JHEP*、*PRX Quantum* 等期刊。
- **2026-10-21 IHP 演讲中的三个 AI 物理实测**：
  1. 卡住 `6 months` 的核反应堆流动微扰计算 → Fable 完成全部微扰推导、模拟与绘图。
  2. 尝试多年的 RCMPS 激发态张量网络难题 → Astra 一次性给出解法、模拟与绘图。
  3. 坚持多年的量子力学基础构想 → 被 Astra 以一条务实反例直接证伪。

## 为什么“全网人类语料耗尽”挡不住模型变强（RLVR 机制）

- 早期预训练依赖人类互联网文本，引发“数据墙”预期。Tilloy 指出，人类语料已不再是瓶颈：在数学证明（Lean 形式化验证）、编程（编译器与测试套件）、物理推导（符号与数值校验）等结果可自动核验的领域，**可验证奖励强化学习（`RLVR`）** 让模型靠自己解新题、拿对错信号迭代即可突破人类智力上限。
- 叠加 OpenAI 与 Anthropic 内部模型领先公开版一代、算力持续增长，以及弱形式递归自我改进（强模型参与设计下一代训练环境），模型进步不会因人类文本耗尽而停滞。

## 25 位菲尔兹奖得主的《严重错位》声明（2026-09-11）

- **发布与导火索**：2026-09-11 发布于 `mathandai.org`（DOI `10.5281/zenodo.22737750`），全文 9 段，首批 25 位签署者均为菲尔兹奖得主（占全球健在约 60–70 位中的相当比例），包括 **Terence Tao**、Peter Scholze、Maryna Viazovska、Manjul Bhargava、June Huh、Martin Hairer、Hugo Duminil-Copin、Maxim Kontsevich、Pierre Deligne、Pierre-Louis Lions 等，数日内获约 `4,930`–`5,000+` 人联署。直接导火索为 OpenAI 2026-09-08 仓促宣布内部模型解出 Navier-Stokes 爆破问题（经 Lean 形式化验证；注：2026-10-06 的 `arXiv:2610.08144` 后续对自然语言证明与 Lean 证明的对应性提出质疑）。
- **“Severe Misalignment” 的三层含义**（非 AI 安全意义上的模型失控，而是商业公司与数学界的目标错位）：
  1. **代理指标与核心目标倒置（第 5 段）**：AI 公司把解名题当基准与营销战利品，而对数学家而言，解题只是 "a tool and proxy for achieving the primary goal of conceptual understanding and insight"；抛出人类看不懂的答案会挤掉原本借解题生长的理解。
  2. **抢发通稿破坏学术规范**：仓促宣布解法，缺少完整可读论文、对可复用新方法的提炼，以及对前人铺路工作的署名归属。
  3. **人才培养链条（第 7 段）**：多年数学训练本为培养理解力与提出新问题的能力，不止于输出答案。
- **并非反 AI**：第 8 段明言 AI 有潜力加速并增强数学研究与理解，取决于掌握技术者的导向；陶哲轩本人持续使用 AI，并于 2026-10-09 在 Caltech 提出 "Math 2.0"（重心从稀缺证明转向理解、阐述、好问题与大型协作）。

## Tilloy 的反驳：“纯素科学”与短暂的“龙骑士时代”（2026-11-16）

- **能力门槛**：Tilloy 判断自 2026 年 8 月左右起，配好脚手架的公开模型在多数博士生日常技术工作上已超越包括他自己在内的大多数理论物理学家（仅在研究品位、选题与打破僵局的直觉上尚不及顶尖人类）。
- **批评“输不起”与“纯素科学”**：他将 25 位菲尔兹奖得主改口强调过程与社区的姿态批评为 "sore losers"，并点名法国菲尔兹奖得主 Hugo Duminil-Copin（自比“心智运动员”、主张少用 AI、事后如棋手复盘引擎般消化证明）为“纯素科学（Vegan science）”。Tilloy 认为博士毕业后研究者的价值在于产出新发现，旧手艺（手推方程、纸笔草稿、手调图表）已成过去，再死守会像 "like bringing a coloring book to work"。
- **骑龙策略与短暂窗口**：就像人类放弃手写汇编与手算积分一样，研究者需放弃部分底层理解、抬高抽象层级去驾驭 AI 巨龙；但骑龙 "fun but also exhausting, and in some ways humiliating"，只能靠长时间 "looking the beast in the eye" 摸索。因巨龙每 `3 months` 长大一圈且终有一天 "may ride itself at some point"，优秀龙骑士的价值会先像泡沫般暴涨后骤然归零。尽管如此，"We live now, not in three years"——趁窗口尚在跳上龙背参与历史性发现，"for the honor of the human mind"。

## See Also

- [专家级 AI 协作、介入规律与问题专用 Harness](expert-ai-collaboration-and-intervention-patterns.md)
- [面向 Agent 的语言演化与人类代码审美分裂](../software-factory/agent-native-languages-and-human-code-schism.md)
