# PBT、差异测试与 Golden Fixture 工程实践整理

> Source: 本次会话工程梳理（2026-12-17），结合 claude.dev 2026-11-16 博文《How the Claude Code team thinks about verification》及 jqwik / PITest / Stryker 工具定位
> Collected: 2026-12-17
> Published: 2026-12-17

## 一、PBT 与差异测试的层次分工

- **PBT（Property-Based Testing，属性测试）**：是一类「随机输入生成 + 失败用例自动缩减（shrinking）」的测试框架或引擎，典型代表包括 JS/TS 的 `fast-check`、Python 的 `Hypothesis`、Rust 的 `proptest`、Java / JVM（JUnit 5 平台）的 `jqwik`。
- **差异测试（Differential Testing）**：是一种拿旧系统或参考实现作为标准答案（oracle）的测试方法，不绑定特定框架。
- **普通属性测试 vs 用 PBT 框架跑差异测试**：
  - 普通属性测试只测一套实现：框架生成随机输入 `x`，执行 `f(x)`，验证某条业务或数学不变量成立（如 `decode(encode(x)) == x`、`calcDiscount(price) >= 0`）。
  - 用 PBT 框架跑差异测试时，把「新实现与旧实现归一化后输出一致」写成一条 Equivalence 属性：`@ForAll` 生成随机输入同时喂给 `old(x)` 与 `new(x)`，断言 `normalize(oldRes)` 等于 `normalize(newRes)`。

### 按测试粒度的常见选型

1. **函数 / 算法 / 解析器重构**：直接用 PBT 框架（`fast-check`、`Hypothesis`、`proptest`、`jqwik`）把差异测试写成一条 property；发现不一致时可直接享受 shrinking。
2. **线上服务 / API 迁移**：随机生成器难以构造逼真的多步业务状态与复杂请求体，改用影子流量（Shadow Traffic）或流量回放（如 Envoy mirroring、GoReplay、Diffy 或自写比对代理），脱敏时间戳、UUID 等噪声后比对响应。
3. **底层引擎 / 编译器 / 协议解析器**：使用覆盖率引导的 fuzzer（如 libFuzzer、AFL++、Go `testing.F`、`cargo-fuzz`），基于覆盖率持续变异输入以探索深层分支。
4. **离线数仓 / 批处理迁移**：拿同一份历史数据快照分别跑新旧任务，直接对结果表做 diff（如 SQL `EXCEPT` 或 `data-diff`）。

## 二、失败用例自动缩减（shrinking）与 jqwik 写法

- **shrinking 机制**：当随机生成的复杂输入（例如 `[-48291, 903, 0, -17, 88421]`）触发断言失败后，PBT 框架自动尝试删减元素、缩小数值并反复重跑测试（例如缩到 `[0, -1]` 再缩到 `[-1]`，直到再删成 `[]` 不再复现），最终只输出最小复现用例 `[-1]`。
- **jqwik 差异测试写法**：使用 `@Property` 标注测试方法、`@ForAll` 标注参数（默认生成 1000 组随机输入），在方法内分别调用 `oldCalculator.calc(...)` 与 `newCalculator.calc(...)`，经 `normalize(...)` 去除时间戳、请求 ID 等非确定性字段后做 `assertEquals`。

## 三、删除旧实现后的故障归因路径

- **先判断是否需要追问「旧 bug 还是新 bug」**：明显错误行为直接修 `new` 并补充回归测试或普通 PBT 不变量即可；仅在三种场景需要核实 `old` 的历史行为：
  1. 判断切换前历史数据是否已脏、需不需要回刷修库；
  2. 判断下游是否依赖了旧系统的怪行为，防止直接修改破坏调用方；
  3. 复盘迁移期差异测试的输入生成盲区。
- **单用例复核旧实现**：删掉 `old` 仅是从当前分支移除，代码仍在 Git 历史与旧发布包中。无需重建整套差异测试，用 `git worktree` 临时检出删 `old` 前的最后一个 commit（或拉取旧版本 Docker 镜像 / JAR 包），只跑这一个具体失败输入即可判定是历史遗留还是迁移回归。

## 四、Golden Fixture / Golden Master 的生成、覆盖度与代码演进

- **静态固定而非每轮随机**：Golden fixture 必须写进仓库保持稳定，来源有三类：
  1. 真实线上抽样 + 人工挑选的边界用例（空值、0、负数、跨时区、极值等），由 `old` 跑一次记录「输入 + 输出」快照；
  2. PBT 差异测试期间发现并经 shrinking 得到的最小反例；
  3. 固定随机 seed 由 PBT 一次性生成一批覆盖不同分支的输入，跑 `old` 存成静态文件，后续 CI 固定回放。
- **防锁入旧 bug 纪律**：从差异测试 mismatch 收录反例时，预期输出必须经人工核实后再写入 golden fixture，不能盲目把 `old` 的输出直接存成标准答案，否则会把旧 bug 封存成永久预期。
- **四把覆盖度评估尺子**：
  1. **分支覆盖率（Branch Coverage）**：只跑 golden fixture 查看未覆盖的 `if/else` 与异常分支，直接暴露盲区；
  2. **变异测试（Mutation Testing）**：用 PITest（Java）或 Stryker（JS/TS）对 `new` 注入小改动，仅跑 golden fixture；存活的 mutant 说明该逻辑未被有效验证；
  3. **业务维度矩阵**：按业务状态、币种、空值、极值、老格式等等价类核对，专抓代码里压根漏写的分支；
  4. **线上长尾校准**：对照线上真实参数分布与异常形态，线上每出现新 bug 将最小输入与人工核实后的正确输出补入 golden。
- **代码层演进（实时差异测试 -> Golden Master 测试）**：
  - 删掉 `old` 后不会自动切换，测试代码需要把 `@Property` + `@ForAll` 改为读静态 fixture 文件（如 JUnit 5 `@ParameterizedTest` + `@MethodSource`），并把 `oldCalculator.calc(...)` 换成读取文件里的 `expectedReceipt`。
  - 可直接复用的部分：`normalize(...)` 脱敏逻辑、断言比对与允许差异 allowlist。
  - 工程解耦技巧：如果从一开始就把「调用 `old` 录制快照的脚本」和「只读静态文件比对 `new` 的回放测试」分开写，删除 `old` 时回放测试代码可以一行不改。
