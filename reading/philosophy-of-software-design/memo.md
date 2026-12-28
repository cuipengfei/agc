# A Philosophy of Software Design — Session Memo

## 01: 前言 (2026-12-22)

### 盲区与背景澄清

- **文中所指的工作**：前言提到的「这里描述的工作」，指作者在斯坦福开设的 CS 190 课程及本书本身。本书是该课程的配套教材，与课程本身不同。

- **译文勘误**：「哲学上的边界」对应原文 `border on the philosophical`，意指原则抽象、接近哲学层面。「通用线程」系 `common threads`（共同脉络）的误译，本地译文副本已修正。

- **引用背景**：Parnas（1971 报告 / 1972 CACM）通过 KWIC 索引对比了「按处理流程切分」与「隐藏存储表示的信息隐藏模块」。Geoff Colvin《人才被高估》用刻意练习解释了 CS 190 的「编码—严审—重写」训练方式。

- **致谢与讨论组**：致谢名单涵盖斯坦福师生、其他高校学者（包括后来写过反驳书评的 James Koppel）、作者的两位女儿以及工业界人士。本书的 [Google Group 讨论组](https://groups.google.com/g/software-design-book) 截至 2026 年 12 月仍保持活跃，累计 245 个主题，作者在 2026-12-09 仍有回复。

### 核心争论与查证

- **高校是否教软件设计**：核对原文后，作者承认敏捷、OOP、设计模式与 Parnas 1971 的既有讨论，他的原话是「没找到以问题分解为中心的课程」。但对照初版前的公开课表，[MIT 6.005（2016 秋）](https://web.mit.edu/6.005/www/fa16/) 与 [CMU 15-214（2017 秋）](https://www.cs.cmu.edu/~charlie/courses/15-214/2017-fall/) 都系统讲授接口规约、信息隐藏与职责分配，说高校「只教循环和 OOP」过于狭窄。

- **缺乏文献支撑的断言**：作者声称「自 Parnas 后 45 年没有明显超越」以及「几乎没人研究顶尖程序员为何更强」，这两处均缺少实证文献依据。

- **作者履历核对**：公开页面已核实 Medusa、Sprite、LFS、Zebra、RAMCloud、Tcl/Tk、`pmake`、Caesar/Magic、`mx`/`tx` 等项目；其余未公开项目及 CS 190 学生名单未核实。

### 带去下一章的问题

作者把「降低复杂性」置于全书所有原则之上。进入第 1 章后，重点检验他如何将复杂性、增量设计与 Red Flags 串联成具体的判断标准。

---

## 02: 第 1 章 介绍 (2026-12-22)

### 盲区与背景澄清

- **现实世界不存在的行为**：指无损撤回、时间分叉、状态快照等脱离物理定律的软件机制。

- **微妙依赖的来源**：这类依赖未必需要全局可写状态或共享可变缓存。即便缓存完全归单个模块私有，只要跨组件的隐含假设（例如 `user_id` 唯一性范围、返回顺序、报错文案或编码规则）失效，一样会引发连带故障。

- **类与服务的边界代价**：模块化原则可以迁移到网络服务，但跨进程边界的延迟、部分失败与部署成本远高于同进程类内调用。

- **译者增补内容**：章末「解决复杂性的方法」两行为译者自行补充，英文原版没有这段文字。

### 核心争论与查证

- **复杂性必然增长**：对应 Lehman 第二定律，仅针对持续演化的 E-type 系统，且带有「除非主动投入治理」的前提。

- **软件比物理系统更复杂**：需要补上 Brooks（1986）的限定条件——在同等规模下，软件缺少大量相同的重复部件。

- **瀑布模型的局限**：难以一次预见全部后果的观点，早见于 Royce（1970）与 Parnas & Clements（1986）。

- **建筑类比与坏味道谱系**：软件与建桥的对比以及演进式设计，早有 Jack Reeves（1992）、Martin Fowler（2000）与 Neal Ford（2010 演讲 / 2017 著作）讨论在前。书中的 Red Flags 也承接了 Kent Beck 与 Fowler（1999）的 Code Smells 脉络。

- **通用模块划分无保底配方**：延续前言对 Parnas（1971/1972）的讨论，实际划边界受简洁性、扩展性、性能与团队分工多重拉扯。

### 带去下一章的问题

第 1 章提出要界定「不必要的复杂性」。进入第 2 章后，检验作者的定义框架是否比 Brooks 的本质/偶然复杂性给出了更易操作的判据。

---

## 03: 第 2 章 复杂性的本质 (2026-12-23)

### 盲区与背景澄清

- **隔离复杂性的成立前提**：作者用加权公式 $C = \sum_p c_p t_p$ 说明「隔离复杂性几乎等同于消除」。这要求高复杂模块几乎不被修改（$t_p \approx 0$），且运行时没有抽象泄漏。一旦遇到安全漏洞或依赖升级，$t_p$ 会突然增大，长期无人维护的黑盒反而会放大未知风险。

- **同一模块负责分配与释放**：指 C 语言语境下的所有权闭环（例如内存池/arena、调用方自备缓冲区或 RAII），未必依赖垃圾回收（GC）。

- **代码更长反而更省脑力**：典型例子是显式路由与权限装配对比隐式注解魔法——多写几行直白代码，认知负荷反而更低。

- **显而易见与 CoC 的冲突**：本章强调局部代码自明，与 [Ruby on Rails 的约定优于配置（CoC）理念](https://rubyonrails.org/doctrine) 在新手视角下存在张力，隐式约定对陌生人往往变成新的晦涩。

- **渐进累积的典故对照**：复杂性随微小妥协累积的观点，对应《三国志·先主传》注引刘备遗诏「勿以善小而不为，勿以恶小而为之」。

### 核心争论与查证

- **「识别简单比创造简单容易」缺少实证**：[Palomba 等（ICSME 2014）](https://people.lu.usi.ch/bavotg/papers/icsme2014_smells.pdf) 与 [Sousa 等（SBES 2017）](https://eprints.lancs.ac.uk/id/eprint/88729/1/SBES_2017.pdf) 的研究表明，开发者识别设计异味的准确率明显受经验、系统熟悉度与异味类型影响。

- **与 Fowler 概念谱系的区分**：[Ralph Johnson（引于 Martin Fowler 2003）](https://martinfowler.com/ieeeSoftware/whoNeedsArchitect.pdf) 将难改归因于复杂性与重复；Fowler 用 `hard to change` 中性界定架构，用 [`cruft`](https://martinfowler.com/architecture/) 指代低于理想状态的内部质量缺陷，用 [`Technical Debt`](https://martinfowler.com/bliki/TechnicalDebt.html) 形容其经济后果。三者都与本书覆盖全部结构阻力的 `Complexity` 概念不同。

- **与 Cynefin 框架的术语错位**：[Dave Snowden 的 Cynefin 框架（HBR 2007）](https://hbr.org/2007/11/a-leaders-framework-for-decision-making)（另见 [Cynefin Domains](https://cynefin.io/wiki/Cynefin_Domains)）按因果可预测性区分 Clear、Complicated、Complex、Chaotic 与 Confused。本章混用了 complicated 与 complex，只按修改阻力与功能精深（`sophisticated`）做了对照。

- **「他人觉得复杂即复杂」缺基线前提**：这一说法省略了阅读者的合理技术基线，实际判断要区分「缺通用前置知识」和「代码藏着特有隐含前提」。

- **回测第 1 章未决问题**：本章的「三症状、两原因」比 Brooks（1986）更适合日常排障，但绕开了「必要与不必要复杂性」的直接判据，改用「对比更简单的替代方案」来事后检验。

### 带去下一章的问题

作者从复杂性渐进累积直接推导出「零容忍」态度。进入第 3 章后，检验他如何处理「零容忍」与现实交付节奏、PR 范围控制之间的成本冲突。

---

## 04: 第 3 章 工作代码是不够的 (2026-12-23)

### 盲区与背景澄清

- **术语撞名**：本章的 Strategic 与 Tactical 指时间视野和投资心态的对立，与 [Eric Evans《DDD Reference》](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf) 里宏观边界与微观建模互补分工的 Strategic/Tactical Design 只是同名。

- **`kludge` 的词义边界**：指拼凑丑陋但当下能跑的权宜实现（OED 引 Jackson W. Granholm 1962 *Datamation*，见 [Wikipedia: Kludge](https://en.wikipedia.org/wiki/Kludge)），区别于直接出错的 `bug` 和有计划的 `workaround`。

- **`reactive` 与 `proactive` 投资**：原文 `reactive` 指设计缺陷暴露后由问题触发的即时重构，与事前投入的 `proactive` 按触发时机区分。

### 核心争论与查证

- **纯战术能否长出好设计**：作者断言纯战术几乎不可能产出好设计，但忽略了 [Richard Gabriel（1989）的 Worse is Better](https://www.dreamsongs.com/WIB.html) 以及先探路再收敛重构的演化路径。

- **「扩展现有代码占多数」的适用范围**：对长期演化系统，[Bennett & Rajlich（2000）](https://www.cs.kent.edu/~jmaletic/cs63902/Papers/Bennett00.pdf) 与 [Glass 60/60 法则](http://bfwa.com/cs428/2023w/cs428-230320-factsfallacies03.pdf) 支持这一说法，但原文写成「任何系统」过满。

- **第 3.3 节双曲线的前身与前提**：本质上是「磨刀不误砍柴工」，同款手绘曲线见 [Martin Fowler（2007）的 Design Stamina Hypothesis](https://www.martinfowler.com/bliki/DesignStaminaHypothesis.html)。该曲线成立的前提是项目能活过回本交点，在 Kent Beck 3X 模型的 Explore 期提前大投入并不划算。

- **「意大利面条代码几乎无法修复」的反例**：业界已有 [Fowler 的 Strangler Fig 模式](https://martinfowler.com/bliki/StranglerFigApplication.html)、Facebook 推出 [Hack/HHVM](https://hhvm.com/blog/4223/introducing-hack-a-programming-language-for-hhvm) 与 [2020 前端重建](https://engineering.fb.com/2020/05/08/web/facebook-redesign)，以及 [Dropbox 400 万行 Python 迁移 mypy](https://dropbox.tech/application/our-journey-to-type-checking-4-million-lines-of-python) 等渐进治理案例。

- **创业成败与 10x 工程师薪酬假设**：创业归因统计中，Bill Gross 将 Timing 排在首位（42%），[CB Insights 统计](https://www.cbinsights.com/research/why-startups-die/) 将无市场需求排在最前。关于个人 10 倍差距，[CMU SEI 的 Nichols（2019）](https://www.computer.org/csdl/magazine/so/2019/05/08804291/1cFTozWZh3G) 已证伪经典 10x 神话；[Levels.fyi 2025 数据](https://www.levels.fyi/2025/) 显示仅从 Entry（$155K）到 Senior（$312K）薪酬就已超过 2 倍，与原文「优秀工程师成本没高多少」不符。

- **Facebook 改口号原词**：2014 年 F8 的原词为 `"Move fast with stable infra"`（见 [TechCrunch 报道](https://techcrunch.com/2014/04/30/facebook-api-guarantee/)），原文记岔了两词。

- **Google / VMware 与 Facebook 的可比性**：[Google（1998-09 注册 / 2004-08 IPO）](https://www.sec.gov/Archives/edgar/data/1288776/000119312504138034/ds1a.htm) 与 [VMware（1998 注册 / 2004-01 被 EMC 收购）](https://www.sec.gov/Archives/edgar/data/1124610/000119312507090409/0001193125-07-090409.txt)（联创 Mendel Rosenblum 曾与作者合研 LFS，见 [Stanford Engineering](https://engineering.stanford.edu/news/computer-science-professors-honored-work-storage-systems)）比 [Facebook（2004-07 注册 / 2012 IPO）](https://www.sec.gov/Archives/edgar/data/1326801/000119312512240111/d287954d424b4.htm) 早 6 年，且基础设施与社交产品的容错结构差异很大。

- **组织激励缺位与滑坡警告**：本章谈投资心态时缺少组织激励视角。章末赶工期的滑坡警告也没有引入 [Fowler Technical Debt Quadrant](https://www.martinfowler.com/bliki/TechnicalDebtQuadrant.html) 里「有意且审慎借债」的止滑机制，对照 [SEP 谬误条目](https://plato.stanford.edu/entries/fallacies/) 与 [Walton（1993）](https://doi.org/10.22329/il.v15i3.2489)，半脚踩进了滑坡谬误。

- **回测第 2 章未决问题**：本章没有给出刚性工期与 PR 范围控制的解法。

### 带去下一章的问题

「顺手做 `reactive` 清理时如何控制 PR 范围、工期节奏与组织成本」留待存量代码演化章节续验。同时前 3 章仍停留在心态与宏观症状层面，进入第 4 章后检验作者如何把「降低复杂性」转化为具体的模块设计判据。

---

## 05: 第 4 章 模块应该是深的 (2026-12-25)

### 盲区与背景澄清

- **逻辑概念的命名冲突**：本章的 `module` 与 `interface` 都指逻辑设计概念，与 Maven 构建包和 Java `interface` 关键字属于不同层面。「深模块」是在封装的基础上，衡量功能体量、常见入口宽度以及吞掉外部负担的性价比标尺。

- **形式化与非形式化接口**：按编译器能否自动检查来划分。只要编译器拦不住、调用方又必须遵守的规则，无论有没有写进注释，都属于非形式化接口。文中「明确指定接口」原意是把接口规约写清楚。

- **造词与形式化验证语言**：`Classitis` 是 `class` 加 `-itis` 的自造词。脚注核实了四类公开代表语言，主要适用于故障代价高、规范稳定且核心逻辑紧凑的领域：
  - [Dafny](https://dafny.org/)：用于 [AWS Cedar 授权引擎验证与差分测试](https://www.amazon.science/blog/how-we-built-cedar-with-automated-reasoning-and-differential-testing)。

  - [SPARK Ada](https://docs.adacore.com/spark2014-docs/html/ug/en/tutorial.html)：用于 [NVIDIA 裸机安全固件与 SPDM 认证协议](https://www.adacore.com/case-studies/nvidia-adoption-of-spark-new-era-in-security-critical-software-development)。

  - [F*](https://fstar-lang.org/)：用于 [HACL* 与 EverCrypt 密码学库](https://hacl-star.github.io/)。

  - [OpenJML](https://www.openjml.org/)：用于 Java Card 智能卡验证与高校教学。

### 核心争论与查证

- **同进程默认前提**：作者的定义包含跨进程服务，但案例默认是同进程类；跨进程需要额外算上网络延迟、部分失败与部署代价。

- **实现改动也会穿透边界**：受 [Hyrum's Law](https://www.hyrumslaw.com/)（对应本仓 `wiki/software-fundamentals-reading/ai-era-fundamentals-book-list.md` 第 10 项）与同进程共享资源争用影响，不改签名并不等于不影响调用方。

- **大上下文 LLM 时代的抽象价值**：即便 LLM 有效窗口大于人脑、浅封装价值下降，变更隔离、挡住外部意外依赖，以及给人类验收留底（见本仓 `wiki/harness-engineering/documentation-and-cognitive-debt.md`）仍然离不开深模块。

- **Unix I/O 案例有所美化**：相比 [IBM z/OS DCB](https://www.ibm.com/docs/en/zos/3.2.0?topic=parameter-dcb-subparameters)（另见 [Ritchie 1978 回顾](https://www.nokia.com/bell-labs/about/dennis-m-ritchie/retro.html)）和 [Win32 `CreateFileW`](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilew)，Unix 5 个调用确实简洁，但原文隐去了位掩码、短读写、`ioctl` 与多套异步接口。

- **GC「无接口」自相矛盾**：称 GC「无接口」与前文定义直接冲突，且忽略了调优参数、STW 停顿与内存占用约束。

- **SoC/SRP 与公开辩论**：[Dijkstra EWD447 的 SoC](https://www.cs.utexas.edu/~EWD/transcriptions/EWD04xx/EWD447.html) 与 [Uncle Bob 的 SRP](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html)（单一变更来源；*Clean Architecture* p. 62 将 `module` 界定为源码文件或内聚的函数与数据结构集合）都不等于按行数切小类。Ousterhout 与 Uncle Bob 的「深 vs 小」书面辩论见 [aposd-vs-clean-code 仓库](https://github.com/johnousterhout/aposd-vs-clean-code/)。

- **Java 类炎的成因**：原文说「语言不要求小类」，低估了 Java 8 之前没有 Lambda、没有顶层函数且强制一类一文件的推力；再叠加 `java.io` 装饰器范本、EJB/Spring 代理分层（如 `AbstractSingletonProxyFactoryBean`）和教材畅销书，共同养成了小类文化。

### 带去下一章的问题

回测第 3 章未决问题，第 4 章交出了「模块深度（功能与接口比）」判据，但矩形面积和顶边宽度仍是定性比喻。面对多个都不算浅的候选方案时，按什么准则划定模块边界，带入第 5 章继续检验。

---

## 06: 第 5 章 信息隐藏(和泄漏) (2026-12-25)

### 盲区与背景澄清

- **封装与部分信息隐藏**：语法层面的 `private` 不等于真正的信息隐藏。部分信息隐藏指把罕见选项挪到独立方法，保持常见主入口极窄。

- **接口泄漏与时间分解**：「用接口泄漏替换后门泄漏」指抽出的 Helper 类没有抬高抽象层，只是把暗处格式耦合搬到了公有签名里。时间分解陷阱源于同一份会变化的私有知识在多个阶段反复出现；执行顺序应当留在上层编排。

- **译文校对**：读前校对本地译文，修正 15 处明显错译。

### 核心争论与查证

- **恰当封装与模块深度**：恰当封装是变深的手段，但深度还取决于被隐藏机制的体量与对外接口宽度，同时受第 5.9 节「外部必需信息不得强行隐藏」约束。

- **三个 HTTP 案例的反方边界**：日常评审容易放过标头重复解析、返回可变 `Map` 与手传协议版本。逐条分析确认泄漏代价的同时，也补齐了合法例外：
  - 有独立帧定界的协议或无 I/O 状态机可以分开读与解析。

  - 通用签名或脱敏需要只读枚举参数。

  - 没有公认安全默认值的关键参数仍需显式传入。

- **与 Uncle Bob 的切分辩论**：核对 [aposd-vs-clean-code README](https://github.com/johnousterhout/aposd-vs-clean-code/blob/main/README.md) 后，Uncle Bob 依据「One Thing」原则宁可切分过头（`err on the side of decomposition`）以换取方法名自述；Ousterhout 则用全 `private` 的约 60 行 `PrimeGenerator` 批评切碎后产生浅接口纠缠与隐蔽状态修改。我们的共识是：对着教科书小算法争论 `private` 切几段像「茴香豆」，真正制造维护代价的是跨边界泄漏，以及迫使读者在脑中重建隐含状态与约束。

- **配置热更新跨章演练**：来源 I/O 与成对格式解码（本地 TOML / 远端 JSON）应收进下层 `ConfigSource`；上层 `ConfigStore` 剥离 `File` 概念，并分开只读快照与重载入口。

### 带去下一章的问题

回测第 4 章未决问题，第 5 章交出了「按需隐藏的私有知识划边界」的判据。接下来进入第 6 章，检验单个模块对外接口究竟该做得通用还是贴合当下场景。

---

## 07: 第 6 章 通用模块更深入 (2026-12-25)

### 盲区与背景澄清

- **多窗口同时视图**：指分屏共享同一内存文本、各自维护光标与选区，这是把交互状态留在 UI 层的核心约束。

- **两个易混概念**：为猜不准的未来提前造功能属于 Over-engineering / Speculative Generality，不同于 Knuth（1974）批评的 Premature Optimization。

- **译文校对**：读前校对本地译文，修正 15 处明显错译。

### 核心争论与查证

- **相对前两章的新增一刀**：底层论据延续第 4–5 章，新视角在于把「功能范围（只做当前所需）」和「接口形态（做成通用）」分开，押注即便不复用也能更简练。但在上层业务域，这会受领域不变量限制。

- **「适度通用」的边界**：这个提法像菜谱一样难以证伪，第 6.5 节三问只能收窄两端极端。像 `backspace` 这类放进文本存储类的方法，既是 GUI 概念泄漏，也是 `false abstraction`。

---

## 08: 第 7 章 不同的层，不同的抽象 (2026-12-25)

### 盲区与背景澄清

- **分层闸门的方向**：本章原则是针对既有层级的准入门槛，而非鼓励多叠层；相邻层抽象雷同恰恰是 `classitis` 信号。

- **装饰器替代路径**：第 7.3 节上方列出了四条替代路——并入基础类、并入调用方、合并装饰器、改为独立并列组件。

- **译文校对**：读前校对本地译文，修正 13 处明显错译。

### 核心争论与查证

- **与 DDD 的交集和冲突**：第 7.4 节与 DDD 防腐层方向一致，但本章砍透传层的立场直接反对教条化 DDD 里的多层 DTO 转发。

- **装饰器批评的语言边界**：第 7.3 节火力主要命中宽接口对象包装的样板税，对单函数中间件（如 Go `http.Handler` 或 Python 装饰器）约束力很弱。

- **大 `Context` 与 Spring DI**：第 7.5 节把大 `Context` 传进各构造函数的做法属于 Service Locator。Spring 构造器 DI 可以保持依赖显式，但请求级上下文仍要退回 `ThreadLocal` 或显式 `context.Context`。

---

## 09: 第 8 章 降低复杂性 (2026-12-25)

### 盲区与背景澄清

- **术语方向更正**：读前校对修正 6 处明显错译，把全章误译为「降低复杂性」的 `pull complexity downwards` 还原为「把复杂性向下拉」的方向语义，并补回了第 8.3 节漏译的 `(c)` 条件残句。

### 核心争论与查证

- **配置参数与应急边界**：第 8.2 节以系统管理员为例带有传统 Dev/Ops 分家印记。即便 DevOps 合一，跨时间交接与多环境静态配置漂移仍会让多余参数添乱；真正的反方边界在于自适应算法震荡风险与生产应急覆写权。

- **跨章边界演练**：自动换行属于纯展示层；`findNext` 应将无状态内容查询与视图搜索状态分开；完整正则引擎架在通用字符序列抽象之上。

### 带去下一章的问题

回测第 5 章未决问题，第 6–8 章交出了「接口适度通用、相邻层换抽象、贴近核心且简化接口的复杂性向下拉」的组合判据。面对两段具体代码该合并还是切分、通用与专用交错时怎么归属，带入第 9 章继续检验。

---

## 10: 第 9 章 在一起更好还是分开更好？ (2026-12-26)

### 盲区与背景澄清

- **服务层对照**：订单主流程与强绑定计价宜合回同一服务，跨业务复用的风控才单独立服务。

- **合并对象反例**：对比了第 9.5 节合并选区与光标后出现的 4 个耦合字段，以及修订版改用底层 `Position` 值对象后的简化效果。

- **译文校对**：读前校对本地译文，修正 18 处明显错译。

### 核心争论与查证

- **通用与专用交错的归属**：借「内嵌图片缩放撤销归图片模块」收口第 6–8 章遗留问题——「分离通用与专用」约束的是同一机制内部，跨机制则按私有知识归属聚合。

---

## 11: 第 10 章 通过定义规避错误 (2026-12-26)

### 盲区与背景澄清

- **格言与论文核实**：文中格言意指未跑过的异常处理分支多半藏有缺陷。核对作者引用的 [Ding Yuan 等（OSDI 2014）](https://files.usenix.org/s3fs-public/cdn/osdi14-paper-yuan.pdf)：92% 灾难性故障中有 35% 属于低级失误，占比最高（约 25%）的是空 `catch` 或吞掉错误。

- **类型理论对照脉络**：延伸梳理了 [James Koppel 的书评](https://www.pathsensitive.com/2018/10/book-review-philosophy-of-software-design.html) 与 `Make illegal states unrepresentable` 脉络（Yaron Minsky 2010/2011、Scott Wlaschin、Richard Feldman、Alexis King、SML / Scala ADT），并建档记入 `reading/wishlist.md`。

- **译文校对**：读前校对本地译文，修正 19 处明显错译。

### 核心争论与查证

- **幂等语义 vs 静默容错**：区分了 `unset` 的幂等后置条件与 `substring` 的静默越界容错，并指出原文拿 Python 切片作正面例子时忽略了负下标倒数取值的陷阱。

- **宽容定义缺少实证**：原文称「宽容定义比抛异常总体 bug 更少」，书内无实证。结合 [Jim Shore 的 Fail Fast（2004）](https://martinfowler.com/ieeeSoftware/failFast.pdf) 与 [IAB RFC 9413](https://www.rfc-editor.org/info/rfc9413/) 补全了反方边界。

- **Unix 延迟删文件与 NFS 挂载风险**：Unix `unlink` 延迟释放存在长期守护进程占满磁盘及异步失败无通知的风险。同时厘清了异常屏蔽（架构角色）与自动重试（手段之一）的区别，并指出 NFS 默认 `hard` 挂载卡入 `D` 状态与原文「用户可手动中止」的说法冲突。

---

## 12: 第 11 章 设计两次 (2026-12-26)

### 盲区与背景澄清

- **译文校对**：读前校对修正 8 处明显错译；讨论中又发现并补修 1 处漏网错译（`an easy problem` 原被误译为「难题」）。

### 核心争论与查证

- **耐心与探索期信息约束**：人的耐心有限，且探索期在未知约束下纸上构思两套方案，容易一起陷进同一套错误假设。更划算的时机是在摸清约束后、定型长期接口前做「设计两次」。

### 带去下一章的问题

前 11 章已走完模块结构、边界、错误处理与双方案对比的主体判据。进入后续章节后，检验作者如何把「降低认知负荷与模糊性」延续到代码可读性与多人协作层面。

---

## 13: 第 12 章 为什么要写注释？四个借口 (2026-12-26)

### 盲区与背景澄清

- **注释、接口与指代**：「无注释则无抽象」的因果在于缺少非正式规约会迫使调用方去读实现源码。文中区分了正式接口（编译器可查）与非正式接口（语义与边界），且 `users` 指调用该模块的其他开发者。

- **标题与译文校对**：读前校对修正 9 处明显错译，并将 H1 标题里的 `The Four Excuses` 从「有四个理由」更正为「四个借口」。

### 核心争论与查证

- **ADR 与代码注释的分工**：ADR 记录架构级权衡，代码内注释记录局部约束与具体 why，两者互补。本章与 *Clean Code*「极短函数自解释」冲突的根源，在于调用方是否应该阅读函数实现。

- **类型系统边界与防过时**：原文称「自然语言更有表达能力」措辞不够严谨——Rust `Range`/`RangeInclusive`、newtype、`Option` 与所有权可以把大量精确边界前移到编译期，自然语言注释的核心价值在于压缩高层意图与外部背景。同时，原文靠人工审查防止过时注释，在几行小修补的场景下依然脆弱。

---

## 14: 第 13 章 注释应该描述代码中不明显的内容 (2026-12-26)

### 盲区与背景澄清

- **实用骨架**：标题看似口号，核心操作坐标是错开代码当前抽象层——向下补精度，向上给直觉，实现注释写 what 和 why 而省去 how，并以首次阅读者的视角判断明显与否。

- **译文校对**：读前校对本地译文，修正 25 处明显错译（包含第 13.5 节漏译 `out of existence` 等）。

### 核心争论与查证

- **跨模块同步约束**：第 13.7 节用枚举末尾清单注释或独立 `designNotes` 维护跨多文件修改，与「注释靠近代码」的原则互相冲突。可机械检查的结构与映射一致性，应优先交给架构测试（如 ArchUnit）、编译期穷尽匹配或单一 schema 代码生成，取代纯人工清单注释。

---

## 15: 第 14 章 选择的名字 (2026-12-26)

### 盲区与背景澄清

- **Go 短名文化核实**：对照 [Andrew Gerrand 2014 演讲原稿](https://go.dev/talks/2014/names.slide)、[Go Wiki](https://go.dev/wiki/CodeReviewComments#variable-names) 与 [Google Go Style Guide](https://google.github.io/styleguide/go/decisions#variable-names)，Go 确有跨类型复用单字母的惯例（如 `r`、`w`），但限定极短作用域（1–7 行）、要求相似概念加长消歧，且有强静态类型保护。另外，现存官方 `names.slide` 的 `RuneCount` 正面示例用的是 `count`，与书中所引的 `n` 不一致。

- **译文校对**：读前校对本地译文，修正 13 处明显错译。

### 核心争论与查证

- **个人口味 vs 客观歧义**：区分了「个人认知习惯差异」与「客观信息缺失或同类型同名异义（如 `block` 事故）」。遇到没有客观高下的风格分歧，团队选定一套约定全库一致即可降低跨人阅读摩擦。

### 带去下一章的问题

第 12–14 章把降低认知负荷延伸到了注释与命名层，还留着两个现实难题：如何让注释从写完代码后补交的负担变成正向设计辅助，以及代码持续演化和多人协作时如何让约定不漂移。

---

## 16: 第 15 章 先写注释 (2026-12-27)

### 盲区与背景澄清

- **译文校对**：读前校对本地译文修正 9 处明显错译（如 `unwritten comments` 误译为「书面注释」、`hacking code` 误译为「破解代码」、`a long comment` 误译为「很长的时间」、`only ... if` 逻辑翻反等）；全章无配图引用。

### 核心争论与查证

- **增量有限**：用户批注本章未学到新东西并直接拍板。核对全章，只有第 15.2–15.3 节「把先写接口注释当作写实现前的抽象复杂性测试」算方法论补充，其余小节基本是动机说服。另外，章末按敲键盘时间占比估算返工成本，忽略了探索期同步更新注释的心智摩擦。

---

## 17: 第 16 章 修改现有的代码 (2026-12-27)

### 盲区与背景澄清

- **译文校对**：读前校对本地译文修正 13 处明显错译（如漏译主语「复杂性」、翻反 `resist the temptation to make a quick fix`、漏译 `minor` 且将 `comments` 译作「评论」等）；全章无配图引用。

### 核心争论与查证

- **明显复述前文**：第 16.1 节复述第 3 章战略编程，第 16.4 节回引第 13.7 节，第 16.6 节复述第 13 章高层注释；只有第 16.2–16.5 节补充了防注释过期的具体做法。

- **对 Git 历史的价值估低**：第 16.3 节提醒「别把防踩坑约束只写进提交日志」有一定意思，但原文按手工扫描日志估算成本，低估了 `git blame` 与版本演进上下文的价值。

---

## 18: 第 17 章 一致性 (2026-12-27)

### 盲区与背景澄清

- **译文校对**：读前校对本地译文修正 7 处明显错译（如 `beyond the rules` 翻反方向、`while` 时间状语误译、定语从句挂错对象等）；全章无配图引用。

### 核心争论与查证

- **零批注直通**：用户整体拍板，第 15–17 章在前文基础上新增启发有限（未展开第 17.2 节「入乡随俗 vs 第 16 章重构」与「挑剔 Code Review vs 自动化边界」两道检验题）。

### 带去下一章的问题

第 15–17 章主要是既有原则的维护延展，新信息密度下降。进入第 18–21 章与总结时，重点检验作者在显而易见性、软件发展趋势与设计性能上能否给出超出前半本的新判据。

---

## 19: 第 18 章 代码应该是显而易见的 (2026-12-27)

### 盲区与背景澄清

- **译文校对与重复标记**：读前校对修正 10 处明显错译（如误译 `"Obvious" is in the mind of the reader`、`Different types for declaration and allocation`，以及将 `Pair` 和 `currentTerm` 译作「配对」和「当前项」等），并按要求用 Plannotator 原生 GitHub Alert 标出 4 处复述前文的小节；全章无配图引用。

### 核心争论与查证

- **事件驱动的取舍**：用户认同事件驱动控制流难跟踪。对线补出它的取舍本质——用阅读跳转成本换取发布方与订阅方解耦，同时指出在多跳级联下仅靠 handler 接口注释极易漂移。

---

## 20: 第 19 章 软件发展趋势 (2026-12-27)

### 盲区与背景澄清

- **译文校对与术语回指**：读前校对修正 9 处明显错译（如 QA 团队同义反复、部署后 `where` 从句误译、将 `tempting to just hack in` 翻成正面语气等），标出 6 处重复前文的小节，并说明文中「反对投资方法」回指第 3 章的战略编程投入；全章无配图引用。

### 核心争论与查证

- **多态、组合与小型辅助类**：用户概括接口继承本质为多态并认可组合优先，同时抓出文中「小型辅助类」建议与第 4 章深模块之间的张力。

- **敏捷「推迟决策」的出处核实**：核对了 Robert C. Martin（2011/2016/2017）、Poppendieck（2003）、Martin Fowler *Is Design Dead?* 与《敏捷宣言》第 9 条原则，原话推迟的是数据库、框架等不可逆外部细节，反而要求提前做好边界隔离。

- **批评 TDD 漏掉 Refactor 步骤**：核对 [aposd-vs-clean-code 公开辩论](https://github.com/johnousterhout/aposd-vs-clean-code/blob/main/README.md)，作者承认自己没有个人 TDD 经验，并补强了「变绿后重构容易被省掉、导致结构失衡」的论点。

---

## 21: 第 20 章 设计性能 (2026-12-27)

### 盲区与背景澄清

- **译文校对与配图核验**：读前校对修正 13 处明显错译（如将 `new` 译作「新增功能」、将 `defined away` 翻反为「定义好了」、误译 `has any allocations`、将 `class` 译作「课程」等），标出 1 处章末复述，确认 3 张配图（`00022.jpeg`、`00023.gif`、`00024.gif`）均存在。

- **性能概念澄清**：明确了第 20.1 节「二级存储」（HDD/SSD 与 RAM 的延迟量级差异），以及第 20.1 节微基准测试相对 JMeter/Gatling 系统压测的粒度区别，同时说明无用代码消除（DCE）、JIT 预热与缓存常驻导致的失真边界。

---

## 22–23: 第 21 章 结论 & 总结 (2026-12-27)

### 盲区与背景澄清

- **译文校对与复盘标记**：读前校对第 21 章结论（修正 3 处，含 `defining errors out of existence` 错译）与总结（修正 6 处，含规避错误、接口/实现误译，以及将 `so imprecise` 翻反为「过于精确」），各自用 Alert 标出 2 处全书复盘与速查清单块；两节均无配图引用。

### 全书收尾

用户对最后两节的复盘速查零批注通过并确认直接收尾，全书 23 节精读完毕。
