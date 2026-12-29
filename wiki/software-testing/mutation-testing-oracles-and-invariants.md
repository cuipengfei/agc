# Mutation testing、test oracle 与 invariant

> Sources: Thoughtworks Technology Radar, 2026-04-15; The Oracle Problem in Software Testing: A Survey, 2015; MDN Glossary: Invariant, Published date unknown; Efficient Mutation Testing by Checking Invariant Violations, 2009; Reverify 项目审计（本机），2026-09-19; Unmesh Joshi (martinfowler.com), 2026-11-17
> Raw: [Thoughtworks mutation testing](../../raw/software-testing/2026-09-09-thoughtworks-mutation-testing.md); [test oracle survey](../../raw/software-testing/2026-09-09-test-oracle-survey.md); [invariant definition](../../raw/software-testing/2026-09-09-invariant-definition.md); [mutation and invariant violations](../../raw/software-testing/2026-09-09-mutation-invariant-violations.md); [Reverify 项目审计](../../raw/agent-tooling/2026-09-19-reverify-project-audit.md); [deterministic simulation testing](../../raw/software-testing/2026-11-17-fowler-deterministic-simulation-testing.md); [pstack 形式化验证工具链原文摘录](../../raw/software-testing/2026-12-01-pstack-formal-verification-toolchain.md)
> Updated: 2026-12-01

Mutation testing evaluates a test suite by changing the program under test, running the tests against the changed versions, and recording whether the tests detect the changes. Test oracles determine whether observed behavior is acceptable. Invariants are properties that must remain true during relevant program execution; they can be used as one kind of oracle or as evidence that a mutant changed behavior.

## Mutation testing 的机制

Mutation testing 对程序应用 mutation operators，生成 mutants，然后运行既有测试套件。

- 测试失败，说明测试检测到了该 mutant。
- 测试继续通过，说明该 mutant 在当前测试套件下未被检测到。
- 未被检测到的 mutant 是测试验证范围中的缺口信号。

Mutation testing 的对象是 production code 的变异版本。它不要求把变异版本部署到生产运行环境。

## Test oracle 的作用

Test oracle 是判断测试执行结果是否正确或可接受的机制。它可以来自：

- specification；
- expected output；
- assertion；
- contract 或 postcondition；
- reference implementation；
- 不同执行之间必须成立的关系；
- invariant 或其他可检查性质。

没有 oracle，测试可以执行程序，但不能根据结果判断行为是否正确。

### 分布式系统：客户端历史作为 oracle

分布式系统测试里，oracle 常以「客户端可见的操作历史」形式出现：录下每次操作的 invoke 与随后的 ok、fail 或超时，再交给一致性检查器判断这段历史是否符合系统声称的语义。Jepsen 用 EDN 表示这段历史；文章中的 Tickloom 例子把它交给 `ConsistencyChecker` 检查 register 的线性一致性。这类判断属于 specification 类 oracle，检出的典型违规是写入已被确认之后，另一个客户端仍读到旧值（stale read）。

### 窄例：源码差分 oracle（Reverify functions_equiv）

`reverify equiv <reference> <candidate> --lang python|c` 把 **reference implementation 本身当作 oracle**：候选实现与参考实现在共享输入上各执行一遍、比较输出，不一致时给出一个具体 witness（输入 + 两边各自输出）。这正是上面清单里「reference implementation」一类 oracle 的机械化——判据不是预制的 expected output，而是另一个被信任的实现；前提是需要显式允许本地执行代码。

边界同样明确：共享输入上的一致只是抽样证据，不证明全域正确——它只能判定「与该参考实现行为不一致」，不能判定「绝对正确」；参考实现本身若错了，判据跟着错。

## Invariant 的位置

Invariant 是在相关程序执行过程中必须保持成立的性质。它描述的是“哪些条件不能被破坏”，而不是“所有值都不能改变”。

Invariant 与 mutation testing 的关系是：

```text
mutation          改变程序实现，生成 mutant
test oracle       判断执行结果是否可接受
invariant         可以作为 oracle 使用的一类性质
mutant detected   测试发现了 mutant 造成的可观察差异
```

因此，invariant 不是 mutation testing 的同义词。它是 mutation testing 可以使用的行为判据之一。

## Invariant violation 与 mutation analysis

研究工作将 invariant violation 用于 mutation analysis：如果某个 mutant 破坏了执行中观察到的 invariant，可以把该破坏作为 mutant 改变程序行为的证据。

这种方法还涉及两个独立问题：

- **Equivalent mutant**：代码发生变化，但相关语义没有变化，测试无法通过行为差异将其杀死。
- **执行成本**：mutant 数量增加时，需要重复运行测试，分析成本随之增加。

Invariant violation 可以帮助筛选影响观察性质的 mutants，但它不替代 mutation operators、test suite 或 test oracle。

## 结果如何解释

Mutation score 只能描述当前 mutation operators、测试输入、测试断言、执行范围和 mutant 分类规则下的检测结果。

它不能单独证明：

- 所有真实缺陷都能被发现；
- 测试覆盖了全部业务需求；
- 未被检测到的每个 mutant 都是测试缺陷；
- 被排除的每个 mutant 都是 equivalent mutant。

Mutation testing 的结果必须和 mutation model、test oracle、测试套件范围以及 equivalent mutant 处理方式一起解释。

## 变异作为形式化验证的门槛

pstack 的生成技能要求交付前做定向破坏（删校验或调换步骤），确认检查失败后再撤销；维护技能在模型更新之后按同一方式自证（`maintain-formal-verification-skill/SKILL.md:40-42`）。

这与批量变异测试共用「失败才算验证」这一判据，但规模与用途不同：批量变异统计检出比例，这里只在交付关口做少量破坏。

## See Also

- [Deterministic Simulation Testing（确定性模拟测试）：单线程 Tick 驱动与故障重放](deterministic-simulation-testing.md)
- [PBT、差异测试与 Golden Fixture 工程实践](pbt-differential-testing-and-golden-fixtures.md)
- [编码代理的质量传感器、环内 TDD、重构经济学与本地模型边界](../harness-engineering/sensors-agent-tdd-refactoring-and-local-models.md)
