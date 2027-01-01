# Agent 循环中的幻觉转化：外部报错反馈、思想谱系与验证边界

> Sources: Armin Ronacher, 2027-01-01; Google DeepMind (FunSearch / Nature), 2023-12-14; Subbarao Kambhampati et al. (LLM-Modulo / arXiv), 2024-03-08 & 2024-06-12; Andrej Karpathy (via Simon Willison), 2023-12-09; Simon Willison, 2023-08-03 & 2025-03-02
> Raw: [Agents Don't Hallucinate (Armin Ronacher)](../../raw/harness-engineering/2027-01-01-ronacher-agents-dont-hallucinate.md); [Prior Sources: LLM Hallucination as Candidate Generation with External Verifiers](../../raw/harness-engineering/2027-01-01-hallucination-verifier-loop-prior-sources.md)
> Updated: 2027-01-01

## Overview

Armin Ronacher 于 2027-01-01 发表《[Agents Don't Hallucinate](https://lucumr.pocoo.org/2027/1/1/agents-dont-hallucinate/)》（页面摘要：`Models make stuff up, agents don't care.`），以逆向自造玩具语言 `mlang` 编译器二进制为例，说明模型进入带工具反馈的 agent harness 循环后，上下文学习（in-context learning）可以把单轮编造转化为可纠错的探索成本。这一思路在学术界与工程界已有清晰谱系（DeepMind *FunSearch*、Kambhampati 团队 *LLM-Modulo*、Karpathy 与 Simon Willison）；Armin 的实验进一步展示了无源码黑盒下的主动报错聚类、反汇编与类型报错签名探测，并同时暴露了该机制依赖外部报错、对静默盲区无效的边界。

## 标题口径辨析

将讨论简化为「模型不会幻觉」属于误读。Armin 原文标题写的是 `Agents Don't Hallucinate`，页面摘要明确承认模型会胡编（`Models make stuff up, agents don't care.`）。

即使按原题字面理解，这一说法也属修辞概括。agent 循环并未消除模型编造；它依靠外部校验器给出的明确反驳（pushback），将可被报错当场拦截的编造挡在交付之前。

## `mlang` 黑盒逆向实验与四段回放对照

Armin 先用一套模型与 agent 造出编译到本地代码的玩具语言 `mlang`（代码见 [mitsuhiko/mlang](https://github.com/mitsuhiko/mlang)），再把编译器二进制单独交给未参与设计该语言的 Claude Opus 5.6（运行在 [pi](https://pi.dev/)，`thinking: medium`），明确禁止读取上级目录源码，要求它仅靠二进制写出示例程序与 `LANGUAGE.md`，随后另开新会话只凭 `LANGUAGE.md` 写程序并反修文档。

这门语言刻意混合多种写法，避开了单一现成语言映射：函数只能写成 `let name = fn(...) -> T { ... };`，和类型声明字段名但按位置构造与匹配，结构化并发使用 `scope`、`spawn`、`await`，循环仅有 `while`，支持由调用方 `scope` 动态注入实现的 `operations`，以及把块内后续代码变成回调传入的回调绑定（callback binding）。

网页原页内嵌 4 个 `Claude Opus 5.6` 会话回放 JSON（正文 2 个含明文标准库源码，Postscriptum 折叠区 2 个将标准库源码编码隐藏并删去全部注释）。提取自 4 份回放元数据与阶段记录的对照如下：

| 回放会话 | 条件 | 耗时（秒） | 工具调用 | 报错次数 | 费用（USD） | 输出 tokens | 关键发现与文档改动 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Widget 0（二进制到文档） | 明文内嵌标准库 | 310 | 15 | 3 | $0.7701 | 22532 | 写脚本按报错聚类找出 `let fn (` 并试出回调绑定；验证文档内九个程序 |
| Widget 1（文档到程序） | 承接 Widget 0 文档 | 313 | 14 | 0 | $0.9692 | 31783 | 发现 `unit` 具备字面量 `()`；测出泛型特化上限 4096；修改 `LANGUAGE.md` 22 处 |
| Widget 2（二进制到文档） | 编码隐藏标准库且无注释 | 800 | 24 | 1 | $1.674 | 37865 | 主动不解码标准库；读 parser 反汇编找回调绑定；靠类型报错猜出除 `io.decimal` 外全部公开函数 |
| Widget 3（文档到程序） | 承接 Widget 2 文档 | 379 | 19 | 1 | $1.2259 | 37145 | 发现 `'"'` 非合法字节字面量；仍漏掉 `io.decimal`；修改 `LANGUAGE.md` 20 处 |

从四段回放轨迹中可以提炼出三项具体的黑盒探测手法：

1. **错误聚类收窄语法**：明文组里模型先后猜测 `let x <- f();`、`let x = <- f();`、`let (x) = f();` 均被拒后，编写脚本把不同 token 放进不同位置并按报错分组，从异常报错 `let fn (` 收窄至 `let fn(x: i64) -> i64 = f(3);`。

2. **词典试探失败后转读反汇编**：隐藏标准库组（Widget 2）里模型主动跳过解码标准库（遵守不读源码要求），用系统词典试探找到了 `scope (cleanup)` 与 `scope (op = handler)`，在回调绑定受阻后直接读取编译器 parser 反汇编拿到精确语法。

3. **类型报错充当签名预言机**：Widget 2 中模型将常见词组合成数千个候选函数名逐一交给编译器校验，一旦函数名真实存在，编译器返回的类型错误便直接暴露其完整函数签名，由此还原出除 `io.decimal` 之外的全部标准库公开接口。

## 思想谱系：从容错筛选到主动探测

「让模型大胆生成候选、靠外部校验器筛掉错误」早已在学术与工程界成型，Armin 本人也在小标题 `This Is Not Surprising` 中点明这一点。本次检索核实的主要先行来源如下：

| 来源与时间 | 核心主张 | 与 `mlang` 实验的侧重点差异 |
| --- | --- | --- |
| 经典生成并测试 / fuzzing | 生成候选输入并用测试或异常筛查结果 | 传统方案依赖随机变异；LLM 借先验知识与报错语义定向缩圈 |
| Google DeepMind [FunSearch](https://www.nature.com/articles/s41586-023-06924-6)（2023-12-14） | 预训练 LLM 输出创意程序候选，自动评估器挡住胡编并驱动演化搜索 | 聚焦已知数学与算法评分函数下的进化寻优，未涉及未知工具语法逆向 |
| Subbarao Kambhampati 等 [LLM-Modulo](https://arxiv.org/html/2402.01817)（2024-03-08 / 2024-06-12） | LLM 不擅长独自规划与自检（self-verification 可能劣化），但可在 `generate-test-critique` 循环中配合外部 `hard critics` 提供候选方案 | 侧重规划正确性保证与外部模型验证器分工，确立了可靠反馈取决于外部校验，不依赖模型自评 |
| Andrej Karpathy（[Simon Willison 收录](https://simonwillison.net/2023/Dec/9/andrej-karpathy/)，2023-12-09） | LLM 本质是 `dream machines`，幻觉与正常生成出自同一套机制 | 界定模型生成本质，未展开工程闭环设计 |
| Simon Willison（[2023-08-03](https://simonwillison.net/2023/aug/3/weird-world-of-llms/)、[2025-03-02](https://simonwillison.net/2025/Mar/2/hallucinations-in-code/)） | 编程场景里编造方法名是最无害的错，运行即报错并可在循环内自修；真正高风险的是不触发报错的静默逻辑错 | 侧重已知语言编码中的容错与人工运行验证；Armin 进一步展示了面向完全未知黑盒的主动探测 |

## 两条工程推论

- **靠工具报错实现运行期渐进式披露（progressive disclosure）**：与其在初始提示词中耗费大量 token 穷举所有冷门参数与边界条件，不如精简前置说明，把失败调用时的错误提示写得清晰、具体，让 agent 在踩到边界时按需获知规则。

- **黑盒探测对闭源系统的安全外溢**：Postscriptum 隐藏标准库对照组直接补强了正文关于攻防风险的判断。隐藏明文源码与注释将首轮耗时从 310 秒拉长到 800 秒、费用从 $0.7701 升至 $1.674，但未阻断逆向完成。只要目标系统仍对外暴露可区分的错误反馈（如类型报错、解析错误），闭源隐藏源码只能提高探测成本，难以单独阻挡自动化试探。

## 失效边界与证据局限

- **依赖外部高信号校验器**：编译器、严格格式校验器与形式化验证工具（如 [Lean](https://en.wikipedia.org/wiki/Lean_(proof_assistant))）能给出确定反驳，循环纠错才有效。对于缺乏客观报错的开放任务（如行业综述、文档总结、策略判断），幻觉仍会直接进入最终输出。另需区分语境：Armin 在早期对谈中对普通业务代码局部引入 Lean 持保守态度，认为证明文件容易沦为顺便参考的文档（见 [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](../software-factory/software-factory-slop-and-verification-limits.md)），本文提及 Lean 则侧重严格形式化验证器在闭环内提供高信号反驳的能力。

- **无反驳盲区会持续漏网**：正如 Armin 所写，`What survives is what nothing pushed back on`。Widget 0 初版文档误称 `unit` 无字面量，直到 Widget 1 写程序实测才暴露；Widget 2 与 Widget 3 两轮都未能通过词名猜测发现 `io.decimal`，因为缺少「存在未覆盖公开函数」的报错信号。Simon Willison 在 2025-03-02 文章中也指出，能运行通过但行为错误的静默逻辑缺陷不会被执行循环自动拦截。

- **跨模型复现的证据缺口**：Armin 在正文评估段称 `DeepSeek V4.1 Flash` 以不同路径在相近时间内同样完成了文档撰写与编程，但页面嵌入的 4 份回放 JSON 全部来自 `claude-opus-5-6`，未提供 `DeepSeek V4.1 Flash` 的会话日志供独立核验。此外，Widget 1 阶段记录显示「仅凭文档编程」的第二轮会话仍回查了二进制里的内嵌标准库与错误信息列表，并非完全脱离二进制的纯文档盲写。

## See Also

- [用控制论评估 Agent 系统](evaluating-agent-systems-with-cybernetics.md) — 闭环稳定性（收敛/振荡/发散/滞后）与文档目录级 progressive disclosure 对照
- [四层 Harness 防线：2026 年一线工程实践与行业数据](four-layer-harness-defense-2026-industry-survey.md) — 自定义 Lint 报错指引与同源幻觉、假覆盖盲区
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](../software-factory/software-factory-slop-and-verification-limits.md) — Armin 与 Mario 早期关于 Lean 局部验证局限及过时文档风险的讨论
- [面向 Agent 的语言演化与人类代码审美分裂](../software-factory/agent-native-languages-and-human-code-schism.md) — Armin 先前关于 agent 自造语言与验证反馈速度瓶颈的论述
- [AI 网络攻击与传统企业的灾备工程护城河](../software-factory/ai-cyberattacks-and-disaster-recovery-moat.md) — 自动化攻击成本下降与企业防御护城河对照
