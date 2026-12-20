# 软件工程基本功重排的实证论文、作者原辩论与反例摘录

> Source: arXiv 8 篇实证论文（2024–2026）；johnousterhout/aposd-vs-clean-code；justinholt.com；computerenhance.com
> Collected: 2026-12-20
> Published: 2024-11 至 2026-11

## 一、8 篇软件工程实证论文摘录（2024–2026）

1. **TDFlow: Agentic Workflows for Test Driven Development**
   - 出处：`https://arxiv.org/html/2510.23761v2`（2026-01）
   - 关键数据：在提供 SWE-Bench 原隐藏人工测试的条件下，修复率达到 88.8%（SWE-Bench Lite）与 94.3%（SWE-Bench Verified），800 次轨迹中发现 7 例 test hacking（7/800）；由 agent 自行生成测试时，SWE-Bench Verified 降至 69.8%。
   - 实验边界：该实验将原本隐藏的人工真值测试预先交给了 agent，衡量的是「已有高质量人工测试时的代码修复率」，并未将测试先行（TDD）与先写实现后补测试做对照实验。

2. **CodeTaste: Can LLMs Generate Human-Level Code Refactorings?**
   - 出处：`https://arxiv.org/html/2603.04177v2`（2026-06）
   - 关键数据：在明确指定重构目标的赛道上，模型与人类重构对齐度最高可达 70%；但在不给提示、要求自主发现重构点的 Open Track 中，表现低于 8%。

3. **SlopCodeBench: Benchmarking How Coding Agents Degrade Over Long-Horizon Iterative Tasks**
   - 出处：`https://arxiv.org/html/2603.24755v2`（2026-05）
   - 关键数据：评估 15 个 coding agents 在 36 个多轮迭代题目、196 个 checkpoint 上的表现。最优 agent 仅通过 14.8% 的题目，没有任何 agent 跑通端到端全程；结构侵蚀（structural erosion）在 77% 的轨迹中持续上升，代码冗长度（verbosity）在 75.5% 的轨迹中持续上升。与 473 个真实人类 Python 仓库历史相比，agent 代码最终呈现 2.0x 的结构侵蚀与 2.3x 的冗长度，按单 checkpoint 计算退化速度分别是人类的 5.0x 与 6.6x。在提示词中显式加入代码质量要求，最多能将初始冗长度降低 1/3，但未能减缓后续轮次的退化趋势，且平均增加 12.1% 成本、降低 2.3 个百分点（-2.3 pp）正确率。

4. **Hierarchical Evaluation of Software Design Capabilities of Large Language Models of Code**
   - 出处：`https://arxiv.org/html/2511.20933v2`（2025-12）
   - 关键数据：围绕内聚（cohesion）与耦合（coupling）做分级测试（验证、引导生成、开放任务）。DeepSeek-R1 70B 在理想单步条件下耦合判断 F1 达到 0.899，但在引入噪声或开放式任务下暴跌至 0.27（降幅超过 50%，作者归因为 cognitive shortcutting）。

5. **Mining Type Constructs Using Patterns in AI-Generated Code**
   - 出处：`https://arxiv.org/html/2602.17955v2`（MSR '26，2026-04）
   - 关键数据：对比分析 TypeScript PR 样本（原始数据集 33,596 个 AI Agent PR 对 5,080 个 Human PR，两阶段过滤后 545 对 269）。AI agents 引入高级类型特性的均值高于人类（5.50 至 6.74），同时引入 `any` 逃生口的频率是人类的 9 倍（均值 2.16 对 0.24 / PR，p = 2.33e-7）；然而 AI PR 的合并率反而达到人类的 1.8 倍（45.8% 对 25.3%）。

6. **Does the Agent's Map Match the Territory? Architectural Claims in AI Agent Context Files and Their Fit with the Code**
   - 出处：`https://arxiv.org/html/2611.29916v1`（2026-11，Empirical Software Engineering）
   - 关键数据：检查 3,346 个开源项目中 3,602 份 context files（如 `CLAUDE.md`、`AGENTS.md`）里的 41,090 条路径声明与 184 条依赖规则。约 5% 路径声明找不到目标，核验后真实错误率约 2.2%（与 README 的 3.5% 相近），代码移动后 61% 的过时路径被修复（多数在同一提交中完成）；但依赖规则有 18%（33/184）在写下当天即与真实代码矛盾且持续保持破损状态。

7. **Revisiting the Impact of Pursuing Modularity for Code Generation**
   - 出处：`https://arxiv.org/html/2407.11406v3`（2024-11）
   - 关键数据：在 APPS 与 CodeContests 单文件自然语言转代码（NL2Code）基准上，单文件整块代码（singular code）的生成表现常优于高度模块化代码；在控制变量对比（TMC 对人工去模块化 TSC）中，未观察到追求模块化带来稳定的生成准确率收益。

8. **Do Code LLMs Understand Design Patterns?**
   - 出处：`https://arxiv.org/html/2501.04835v1`（2025-01）
   - 关键数据：评估主流模型对经典设计模式的分类与生成能力。最佳分类准确率仅 38.81%，模型普遍过度预测 Singleton 与 Factory；在函数生成任务中，显式提供设计模式名称反而让 GPT-4o 的代码相似度从 53.71% 下降至 32.93%。

## 二、John Ousterhout vs. Uncle Bob 书面辩论摘录

- 出处：`https://github.com/johnousterhout/aposd-vs-clean-code/blob/main/README.md`（2024-09 至 2025-02）
- 焦点一（方法长度与深浅模块）：Uncle Bob 主张极短方法（2–4 行）以自我说明；John Ousterhout 主张深模块（窄接口隐藏大量内部实现），认为过度切分会产生大量浅函数与跨处跳转负担。双方各自重写了 `PrimeGenerator` 样本代码对照。
- 焦点二（注释）：Uncle Bob 认为大多数注释是命名不清的失败补偿；Ousterhout 认为接口注释与设计意图（代码无法表达的 why 与不变量）不可或缺。
- 焦点三（TDD）：Ousterhout 担忧把测试放最前面会把设计推迟到最后导致渐进式战术补丁（"Humans consider things that come first to be important and things that come at the end to be less important and somehow optional"）；Uncle Bob 辩称 TDD 是编码纪律，设计当然发生在编码前，只是设计本身具有推测性，需要在实现中被现实校准。
- 结果：双方在辩论结束时收敛了部分共识；Uncle Bob 认可 *A Philosophy of Software Design* 对 AI 时代软件开发有益，并将完整辩论收入 *Clean Code* 第 2 版（2025-10-08）。

## 三、一线反例与商业激励核查

- **Justin Holt（反机械 DRY）**：`https://justinholt.com/blog/the-case-against-dry-in-the-agentic-age/`（2026-09-24）。主张在代理编程时代用 RYAN（Repeat Yourself As Needed）替代教条式 DRY：机械抽离跨处共享 helper 会放大 agent 修改时的连带破坏半径与上下文跳转成本，而可控的局部重复反而让人类和 agent 都能更安全地修改单点逻辑。
- **Casey Muratori（Clean Code 性能反例）**：`https://www.computerenhance.com/p/clean-code-horrible-performance` 与 *The Pragmatic Engineer* 访谈（2026-08-26）。展示教条套用多态虚函数、极短拆解与隐藏内部数据布局的 Clean Code 教义如何造成数量级的 CPU 缓存失效与吞吐下降。
- **Matt Pocock 激励审计**：`https://www.aihero.dev/cohorts/software-factories-for-real-engineers-xdy1m`。其公开传播的 deep modules、tracer bullets、skill 编写指南等文章具有直接工程价值，但同时也作为付费训练营的获客内容，引用其「排名第一」等主观排位时须区分实证依据与个人布道偏好。
