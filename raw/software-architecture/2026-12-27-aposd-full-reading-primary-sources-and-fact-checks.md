# 《A Philosophy of Software Design》全书精读：原文对照与核查材料

> Source: John Ousterhout, A Philosophy of Software Design（https://web.stanford.edu/~ouster/cgi-bin/book.php）；本仓 reading/philosophy-of-software-design/{map,memo,takeaways}.md；各节所列公开来源
> Collected: 2026-12-27
> Published: Unknown

以下是精读记录中的短摘与来源定位。标为「精读记录」的是读者的归纳或判断，与书、论文或网页的逐字引文分开。逐章讨论留在 `reading/`，此处保留可支撑后续综合的材料。

## 复杂性、分解与教学（前言至第 2 章）

- `map.md` 从前言到总结列出 23 节，均标为 `done`；`memo.md` 留有阅读讨论与原文出处，`takeaways.md` 留有取舍与例子。书的前言以问题分解为主轴，并提到 Parnas；Parnas 的 KWIC 案例对照按执行顺序切分与按要隐藏的设计决策切分。来源：[Parnas, On the Criteria To Be Used in Decomposing Systems into Modules](https://doi.org/10.1145/361598.361623)。
- 精读记录 01：MIT [6.005，2016 秋](https://web.mit.edu/6.005/www/fa16/) 与 CMU [15-214，2017 秋](https://www.cs.cmu.edu/~charlie/courses/15-214/2017-fall/) 为早于 APOSD 初版的课程样本，包含接口、规约、抽象或职责分配。课程样本和以反复重写为主的 CS 190 教学形式是两个口径。
- 精读记录 02：Lehman 第二定律讨论会随使用环境持续演化的 E-type 系统，并以有无主动减复杂度工作为条件。Brooks 在 [No Silver Bullet](https://worrydream.com/refs/Brooks_1986_-_No_Silver_Bullet.pdf) 论证软件在给定规模下少有相同部件。该论证的限定语是规模与重复部件。[Reeves 的 What Is Software Design?](https://www.developerdotstar.com/mag/articles/reeves_design_main.html)、[Fowler 的 Is Design Dead?](https://martinfowler.com/articles/designDead.html) 和 [Building Evolutionary Architectures](https://www.oreilly.com/library/view/building-evolutionary-architectures/9781491986356/) 是演进式设计的相邻论述；Beck/Fowler 的 Code Smells 随《Refactoring》讨论，早于本书。
- 精读记录 03：Ousterhout 按改动频率看各部分的使用阻力，症状是变更放大、认知负荷和不知道还有什么需要知道；复杂性来自依赖和晦涩。隔离只有在隔离区很少被触及、外部又不承担其运行时副作用时才有相应收益。
- [Palomba 等，ICSME 2014](https://people.lu.usi.ch/bavotg/papers/icsme2014_smells.pdf) 与 [Sousa 等，SBES 2017](https://eprints.lancs.ac.uk/id/eprint/88729/1/SBES_2017.pdf) 是评估开发者如何识别坏味道的研究材料。精读据此把识别者经验、熟悉程度、样本及异味类型列为阅读比较的条件；研究问题并非比较「识别简单」和「创造简单」。
- 术语对照：[Who Needs an Architect?](https://martinfowler.com/ieeeSoftware/whoNeedsArchitect.pdf) 中 Fowler 转述 Ralph Johnson；Fowler 另在 [Architecture](https://martinfowler.com/architecture/) 与 [Technical Debt](https://martinfowler.com/bliki/TechnicalDebt.html) 分别讨论难改的决定、`cruft` 和债务隐喻。[Cynefin](https://cynefin.io/wiki/Cynefin_Domains) 按因果可预测性划分情境；[Rails Doctrine](https://rubyonrails.org/doctrine) 提倡用约定省去配置。精读将两者与本书的改动阻力分开讨论。

## 设计投资、产品阶段与渐进修复（第 3、11、16 章）

- [Fowler, Design Stamina Hypothesis](https://www.martinfowler.com/bliki/DesignStaminaHypothesis.html) 将「何时设计投入开始改善交付速度」明列为假说。精读记录 04 把它和本书战略编程曲线对照：收益要等项目活过回本点；短期验证先获取约束。Kent Beck 的 3X 与 eBay Velocity 的既有出处见 Wiki 的交付提速专文。
- [Evans, Domain-Driven Design Reference](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf) 中战略与战术设计用于区分领域边界与域内建模。精读记录 04 将其与本书「现在先能跑 / 持续投资后续修改」的用语分开。
- 精读记录 04 的其他参照：[Gabriel, Worse is Better](https://www.dreamsongs.com/WIB.html)；[Bennett 和 Rajlich 的软件维护综述](https://www.cs.kent.edu/~jmaletic/cs63902/Papers/Bennett00.pdf)；[Fowler, Technical Debt Quadrant](https://www.martinfowler.com/bliki/TechnicalDebtQuadrant.html)。长期存量演进、小型验证和不可逆选择的决策成本不同。
- 已发生的渐进改造案例：[Fowler, Strangler Fig Application](https://martinfowler.com/bliki/StranglerFigApplication.html)、[Introducing Hack](https://hhvm.com/blog/4223/introducing-hack-a-programming-language-for-hhvm)、[Meta 前端重建](https://engineering.fb.com/2020/05/08/web/facebook-redesign)、[Dropbox 的 Python 渐进类型检查](https://dropbox.tech/application/our-journey-to-type-checking-4-million-lines-of-python)。这些案例支撑「存在渐进治理路线」；各案例的组织投入与结果不同。
- [TechCrunch 的 2014 F8 同期报道](https://techcrunch.com/2014/04/30/facebook-api-guarantee/) 记录 Zuckerberg 的口号 `Move fast with stable infra`。精读记录作了文字核对；此处是同期报道，非官方逐字稿。
- 精读记录 04 把产品与组织条件列为工程能力以外的变量。参照 [CB Insights 创业失败事后材料](https://www.cbinsights.com/research/why-startups-die/)、[Nichols 的开发者绩效研究讨论](https://www.computer.org/csdl/magazine/so/2019/05/08804291/1cFTozWZh3G) 与 [Levels.fyi 2025 报告](https://www.levels.fyi/2025/)。事后样本、个体表现与职级薪酬各用不同口径；薪酬表按职级分组，无法当作同职级工程师的能力溢价。
- 精读记录 12、17：信息不足时先用原型核实前提，核心接口定型前再比较设计；Git 历史可以找演化上下文，现行约束宜留在读代码即可找到的位置。

## 深模块、信息隐藏与层级（第 4 至第 9 章及第 19 章）

- 精读记录 05–10：封装回答隐藏了什么；深度取决于调用者只理解多小的接口就能使用多少内聚功能。频繁一起发生的步骤不一定共享一个设计决定；不同步骤一旦各自解释同一私有协议，就会因协议修改一起变。装饰器、阶段流水线或直通入口是否保留，要看它是否追加独立语义、隔离策略或承担边界契约。
- [Hyrum's Law](https://www.hyrumslaw.com/)：`With a sufficient number of users of an API, it does not matter what you promise in the contract: all observable behaviors of your system will be depended on by somebody.` 精读另以共享资源争用说明签名不变仍可能影响调用者。
- Unix I/O 与非形式接口的对照材料：[Ritchie 的 Unix 演化回顾](https://www.nokia.com/bell-labs/about/dennis-m-ritchie/retro.html)、[IBM z/OS DCB](https://www.ibm.com/docs/en/zos/3.2.0?topic=parameter-dcb-subparameters)、[Win32 CreateFileW](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilew)、[Go GC Guide](https://go.dev/doc/gc-guide)。精读记录列出短读写、中断、额外控制调用，以及 GC 调参、停顿和堆开销，作为签名以外的成本。
- 形式化约束的生产参照：[AWS Cedar 的 Dafny 与差分测试](https://www.amazon.science/blog/how-we-built-cedar-with-automated-reasoning-and-differential-testing)、[AdaCore 的 NVIDIA SPARK 案例](https://www.adacore.com/case-studies/nvidia-adoption-of-spark-new-era-in-security-critical-software-development)、[F* HACL* / EverCrypt](https://hacl-star.github.io/)。[OpenJML](https://www.openjml.org/) 是 Java 验证工具；此处不以工具存在推断具体部署范围。
- [Dijkstra, EWD447](https://www.cs.utexas.edu/~EWD/transcriptions/EWD04xx/EWD447.html)、[Robert C. Martin, SRP](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html) 与 [Ousterhout / Martin 公开辩论](https://github.com/johnousterhout/aposd-vs-clean-code/blob/main/README.md)。精读记录 06：Martin 依「One Thing」倾向 `err on the side of decomposition`；Ousterhout 用 `PrimeGenerator` 追问小型方法的名字能否承载共享状态、顺序与副作用。讨论同时涉及调用方接口与模块内部阅读负担。
- 精读记录中的设计对照：共享文本与逐窗格光标分离；同一格式的解析知识移回一个所有者；常见入口给合理默认值，生产应急或领域特有信息才走显式覆写；实现继承与组合比较时查父子类共享了什么内部假设。

## 规避错误、注释、命名与验证（第 10、12 至第 15、17 至第 21 章）

- [Ding Yuan 等，OSDI 2014，正文 §4/Figure 5](https://files.usenix.org/s3fs-public/cdn/osdi14-paper-yuan.pdf)：92% of the catastrophic system failures are the result of incorrect handling of non-fatal errors explicitly signaled in software；35% 是三类简单错误处理缺陷，图中 `Errors ignored (25%)` 是其中一类。三处百分比以灾难性故障为分母。[摘要](https://www.usenix.org/conference/osdi14/technical-sessions/presentation/yuan) 说明研究从五套系统抽取 198 个用户报告故障。
- 精读记录 11：`unset` 例把目标定义为确保变量不存在；切片越界、负下标和调用者算错位置则应分开处理。反方材料：[Jim Shore, Fail Fast](https://martinfowler.com/ieeeSoftware/failFast.pdf)、[IAB RFC 9413](https://www.rfc-editor.org/info/rfc9413/)、[James Koppel 的书评](https://www.pathsensitive.com/2018/10/book-review-philosophy-of-software-design.html)、[Alexis King, Parse, don't validate](https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/)。[Linux unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html) 记载最后一个打开描述符关闭后才释放；[nfs(5)](https://man7.org/linux/man-pages/man5/nfs.5.html) 说明 `hard` 的持续重试行为。
- 精读记录 13–14、16–18：`Range` / `RangeInclusive`、newtype、`Option` 与所有权能把部分规则写进接口类型；局部注释记录调用者看不到的语义和约束，ADR 记录跨边界取舍；需要同步的枚举与映射可用穷尽性检查、架构测试或单一 schema 生成。第 15 至第 17 章边际信息较少属于读者评价。当前约束放在当前实现旁；Git 保存演化原因与变更关系。
- [Andrew Gerrand, What's in a name?，2014](https://go.dev/talks/2014/names.slide#7)：`RuneCount` 示例用 `count` 累计字符数，`n` 则接收 `DecodeRune` 返回的长度。演讲建议声明和使用距离越远，名字越长。参照 [Go Wiki](https://go.dev/wiki/CodeReviewComments#variable-names) 与 [Google Go Style Guide](https://google.github.io/styleguide/go/decisions#variable-names)；精读中的「约 1–7 行」是描述短作用域的读者归纳，非通用强制阈值。
- 精读记录 19：事件驱动常把运行顺序从调用点移到注册和触发机制；多跳与动态注册下可以用强类型事件表或 tracing 帮助找路径。精读记录 20：对照 [Screaming Architecture](https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html)、Poppendieck 的最后负责时刻与 [敏捷宣言原则](https://agilemanifesto.org/principles.html)，分开延后外部实现选择与当下设计工作。公开辩论补充了 TDD 的 Refactor 步骤，Ousterhout 也明言自己缺乏亲自实践 TDD 的经验。
- 精读记录 21：JMH、Google Benchmark、`testing.B` 用于隔离组件级成本；优化时检查无用代码消除、预热和缓存条件，最后用系统级代表性负载复测。该条是实务归纳，本次阅读没有执行性能基准。
