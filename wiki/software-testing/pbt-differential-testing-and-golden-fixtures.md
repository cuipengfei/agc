# PBT、差异测试与 Golden Fixture 工程实践

> Sources: 本次会话工程梳理, 2026-12-17; Addy Osmani (claude.dev), 2026-11-16
> Raw: [PBT、差异测试与 Golden Fixture 工程实践整理](../../raw/software-testing/2026-12-17-pbt-differential-golden-fixtures-notes.md); [Claude Code 验证体系原文摘录与 39 项核对表核查](../../raw/software-factory/2026-11-16-anthropic-claude-code-verification.md)
> Updated: 2026-12-17

## Overview

Property-Based Testing（PBT，属性测试）与 Differential Testing（差异测试）处于不同抽象层：PBT 是一类提供「随机输入生成 + 失败用例自动缩减（shrinking）」的工具框架（JS/TS 的 `fast-check`、Python 的 `Hypothesis`、Rust 的 `proptest`、Java / JVM 跑在 JUnit 5 平台上的 `jqwik`）；差异测试则是一种把旧系统或参考实现当成标准答案（oracle）的测试思路，不绑定特定框架。

## 普通属性测试 vs 用 PBT 框架跑差异测试

- **普通属性测试（单实现）**：框架生成随机输入 `x`，只调用待测函数 `f(x)`，验证某条业务或数学不变量成立（如 `decode(encode(x)) == x`、`calcDiscount(price) >= 0`），不存在新旧对比。
- **用 PBT 框架跑差异测试（双实现）**：把「新实现与旧实现在归一化后输出一致」写成一条 Equivalence 属性，用 `@ForAll` 生成的随机输入同时调用 `old(x)` 与 `new(x)`，经 `normalize(...)` 去除时间戳、请求 ID 等非确定性字段后断言一致。

## 按测试粒度的差异测试选型

| 迁移粒度 | 常用工具 / 机制 | 选型原因 |
|---|---|---|
| 函数 / 算法 / 解析器重构 | PBT 框架（`fast-check`、`Hypothesis`、`proptest`、`jqwik`） | 输入易用代码描述、可直接调用；翻车时享受自动 shrinking |
| 线上服务 / API 迁移 | 影子流量或流量回放（Envoy mirroring、GoReplay、Diffy 等） | 随机生成器难构造逼真多步业务状态与复杂请求体，需复用真实流量 |
| 底层引擎 / 编译器 / 协议解析器 | 覆盖率引导 fuzzer（libFuzzer、AFL++、Go `testing.F`、`cargo-fuzz`） | 根据代码覆盖率持续变异输入，更容易钻进深层分支 |
| 离线数仓 / 批处理迁移 | 同快照双跑 + 结果表 diff（SQL `EXCEPT`、`data-diff`） | 直接对齐同一份历史数据快照的输出表 |

## shrinking 机制与 `jqwik` 实操

当随机生成的复杂输入（例如 `[-48291, 903, 0, -17, 88421]`）触发失败时，PBT 框架会自动做二分缩减：逐步删减元素、缩小数值并反复重跑（如缩至 `[0, -1]` 再缩至 `[-1]`，直到删成 `[]` 不再复现），最终只交付最小复现用例 `[-1]`。

在 Java / JVM 中，`jqwik` 是 PBT 引擎而非专门的差异测试工具，但可直接用于函数级差异测试：用 `@Property` 标注测试方法、`@ForAll` 标注参数（默认生成 1000 组随机输入），在方法内分别调用 `oldCalculator.calc(...)` 与 `newCalculator.calc(...)`，经 `normalize(...)` 脱敏非确定性字段后执行 `assertEquals`。

## 删除旧实现后的故障归因路径

迁移完成、删除 `old` 后，若在 `new` 中发现 bug，先判断是否真需要追问「旧 bug 还是新 bug」：明显错误直接修 `new` 并补回归测试或普通 PBT 不变量即可。仅在三类场景需要核实 `old` 行为：

1. 判断切换前历史数据是否已脏、是否需要回刷修库；
2. 判断下游是否依赖旧系统的怪行为，防止直接修复破坏调用方；
3. 复盘迁移期差异测试的输入生成盲区。

若需核实，无需恢复整套差异测试：用 `git worktree` 临时检出删 `old` 前的最后一个 commit（或拉取旧版本 Docker 镜像 / JAR 包），单跑这一个具体失败输入即可判定是历史遗留还是迁移回归。

## Golden Fixture 的生成、覆盖度与代码演进

### 静态固定与防锁入旧 bug

Golden fixture 必须静态固定写进仓库，不随每轮测试随机变化，常见来源有三类：

1. 真实线上抽样加人工挑选的边界用例（空值、0、负数、跨时区、极值等），由 `old` 跑一次录下「输入 + 输出」快照；
2. 跑 PBT 差异测试期间发现并经 shrinking 得到的最小反例；
3. 固定随机 seed 由 PBT 一次性生成一批覆盖不同分支的输入，跑 `old` 存成静态文件，后续 CI 固定回放。

从差异测试 mismatch 收录样本时，预期输出必须经人工核实后再写入 golden fixture，不能盲目把 `old` 的输出直接存成标准答案，否则会把旧 bug 封存成永久预期。

### 四把覆盖度评估尺子

1. **分支覆盖率（Branch Coverage）**：只跑 golden fixture 查看未覆盖的 `if/else` 与异常分支，直接定位盲区。
2. **变异测试（Mutation Testing）**：用 PITest（Java）或 Stryker（JS/TS）往 `new` 注入小改动后仅跑 golden fixture；存活的 mutant 说明该段逻辑没有被样本有效验到。
3. **业务维度矩阵**：按业务状态、币种、空值、极值、历史格式等等价类逐项核对，专抓代码里压根漏写的分支。
4. **线上长尾校准**：对照线上真实参数分布与异常形态；线上每冒出新 bug，将最小输入与人工核实后的正确输出补入 golden。

### 代码层演进（实时差异测试 -> Golden Master 测试）

删除 `old` 后，测试代码不会自动切换为 Golden Master 测试：

- **必须修改的部分**：把 `@Property` + `@ForAll` 随机生成换成读静态 fixture 文件（如 JUnit 5 `@ParameterizedTest` + `@MethodSource`），并把 `oldCalculator.calc(...)` 换成读取文件里的 `expectedReceipt`。
- **直接复用的部分**：`normalize(...)` 脱敏逻辑、字段比对断言与允许差异 allowlist。
- **解耦做法**：若从一开始就把「调用 `old` 录制快照的脚本」与「只读静态文件比对 `new` 的回放测试」分开写，删除 `old` 时回放测试代码可以一行不改。

## See Also

- [Mutation testing、test oracle 与 invariant](mutation-testing-oracles-and-invariants.md)
- [Claude Code 团队验证体系与 39 项可靠性核对表边界](../software-factory/claude-code-team-verification.md)
