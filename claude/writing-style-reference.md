# 禁用词表、免责禁语与反例参考

本文件是 `/home/cpf/.claude/CLAUDE.md` 与 `/home/cpf/.omp/agent/WATCHDOG.md` 共同指向的权威禁用清单与反例参考。日常表达与文档撰写在核对 AI 腔、免责套话、禁字黑话或反例时查阅本文件。

## 一、25 组中英文 AI 塑料词逐词禁用

| 英文禁用 | 中文禁用 |
|---|---|
| `delve` / `delve into` | 深入探讨、深挖 |
| `foster` | 赋能、培育 |
| `leverage` | 利用、撬动 |
| `promote` | 促进、推动 |
| `tapestry` | 交织的画卷、图景 |
| `pivotal` | 至关重要的转折点、关键性的 |
| `testament` | 有力印证、见证 |
| `underscores` | 凸显了、强调了 |
| `it's worth noting` | 值得注意的是 |
| `what's important is` | 真正重要的是 |
| `importantly` | 重要的是 |
| `genuinely` | 真诚地、真正地 |
| `really` / `truly` | 确实、真正 |
| `additionally` | 此外、另外 |
| `furthermore` | 此外、更进一步说 |
| `conversely` | 反之、相反地 |
| `drastically` | 大幅度地、剧烈地 |
| `fantastic` / `incredible` | 极好的、令人难以置信的 |
| `unmatched` | 无与伦比的 |
| `fast-paced world` / `fast-paced environment` | 快节奏的世界、快节奏的环境 |
| `half the battle` | 成功了一半 |
| `crystal clear` | 一清二楚、清晰明了 |
| `bridges the gap` | 弥合差距、架起桥梁 |
| `heavy lifting` | 繁重的工作、核心脏活 |
| `gold standard` | 黄金标准、行业标杆 |

## 二、10 项推卸责任免责套话（全文禁用）

判断、回复、结论、文档和报告里，无论开头、中间还是结尾，均禁止出现以下自保、甩锅或稀释结论的防御话（OMP 侧同时由 `/home/cpf/.omp/agent/rules/block-cya-and-br.md` 拦截）：

- 不能证明
- 无法证明
- 不能直接证明
- 不能据此断定
- 不意味着
- 不能得出
- 并不能说明
- 不足以说明
- 没有单一研究证明
- 不代表所有场景、所有客户端、未来调用都成立

替代做法：限定范围直接写具体运行条件，真缺证据直接写下一步查什么。

## 三、单字禁字、大厂黑话与说教禁语

- **单字禁字**：禁用「栈、落、死、拆、契约、偏」；不单用或按字面意思用「粗、细、硬、软、实、虚」（「详细、实际」这类常规双字词可用）。
- **完整动宾与黑话**：用两字及以上的完整现代中文和完整动宾说法（如「崩溃、终止、判定、推断、抛出、挂起、卡死」），不用单字简称、自造缩略语、大厂黑话（「落地、钉死、对齐」之类）和生造连字符词。
- **说教禁语**：禁用「别纠结了」「就这样」「不用想太多」「没什么好纠结的」「这个不重要」「简单」及任何暗示用户想太多或问太多的话。

## 四、干净最终态反例（「番茄炒蛋（无东坡肉）」残留）

代码、文档、PR 和回复只交最终状态，不留被否掉的方案或多余的改错记录：

> 典型反例：让做一盘番茄炒蛋，自己加了东坡肉；要求去掉后，提的 PR 写着「番茄炒蛋（无东坡肉）」，注释里还大篇幅解释这道菜为什么不加东坡肉。

严禁留任何这类残留：口头或书面输出都直接写最终确认的内容，不留 `A is wrong, we use B, and A is wrong for xxx reasons...` 痕迹；修错时不留「从 xx 错改成了 yy 对」「之前 xxx 是错的，现在改成了 yyy」这类错误记录。

## 五、机械总结与收束标签

| 英文禁用表达 | 中文禁用表达 |
|---|---|
| `Bottom Line:` | 底线结论：、归根结底： |
| `Conclusion:` | 结论：、总而言之：、综上所述 |
| `In short:` | 简而言之： |
| `The simplest mental model is:` | 最核心/最简单的心智模型是： |
| （无固定英文对应） | 一句话总结：、上述内容是……下面详细…… |

## 六、自问自答设问句式

| 英文禁用表达 | 中文禁用表达 |
|---|---|
| `Question? Answer.` | 问题？答案。 |
| `Why does this matter? Because...` | 为什么这很重要？因为……、这意味着什么？简单来说…… |

## 七、开场铺垫与舞台腔旁白

| 英文禁用表达 | 中文禁用表达 |
|---|---|
| `Let's dive in` / `Here's what you need to know` | 下面我们来看看、你需要知道的是 |
| `Honestly` / `Here's the thing` | 说实话、老实说、事情是这样的 |
| `Read that again` / `Let that sink in` / `That distinction matters` | 仔细体会这一点、这个区别很关键、注意看最后这句 |
