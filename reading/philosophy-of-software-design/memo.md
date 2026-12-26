# A Philosophy of Software Design — Session Memo

## 01: 前言 (2026-12-22)

- **澄清盲区**：`local/reading/philosophy-of-software-design/chapters/01-前言.md:11`「这里描述的工作」指斯坦福 CS 190 课程与本书；`01-前言.md:23`「哲学上的边界」对应原文 `border on the philosophical`（原则较抽象、接近哲学层面），`01-前言.md:31`「通用线程」系 `common threads`（共同脉络）误译（本地 01-前言.md 译文已回填修正）。Parnas（1971 报告 / 1972 CACM）用 KWIC 索引对照「按处理流程切分」与「隐藏存储表示的信息隐藏模块」；Geoff Colvin《人才被高估》以刻意练习解释 CS 190 的「编码-严审-重写」机制，本书为该课教材而非与课程等价；致谢名单横跨斯坦福、其他高校（含写过反驳书评的 James Koppel）、作者两位女儿与工业界；`https://groups.google.com/g/software-design-book` 截至 2026-12 仍活跃（245 主题，作者 2026-12-09 仍有回复）。
- **核心争论**：用户质疑作者把软件设计说成无人问津的新话题且称高校不教设计。核对 `01-前言.md:5-11` 原文后，作者认可敏捷、OOP、模式与 Parnas 1971 的既有讨论，写的是自己「没找到以问题分解为中心的课程」；对照初版前课表，MIT 6.005（2016 秋，`https://web.mit.edu/6.005/www/fa16/`）与 CMU 15-214（2017 秋，`https://www.cs.cmu.edu/~charlie/courses/15-214/2017-fall/`）均系统讲授接口、信息隐藏与职责分配，故「只教循环和 OOP」说窄了高校教学面，而「45 年未超越 Parnas」与「几乎没人研究顶尖程序员为何更强」（`:13-15`，未核实实证文献）亦缺文献支撑；作者自述履历里 Medusa、Sprite、LFS、Zebra、RAMCloud、Tcl/Tk、`pmake`、Caesar/Magic、`mx`/`tx` 已在公开页核实，其余项目与 CS 190 学生名单未核实。
- **带去下一章的未决问题**：作者把「降低复杂性」置于全书所有原则之上（`01-前言.md:53`），进入 `02-第-1-章-介绍.md` 后检验他如何把复杂性、增量设计与 Red Flags 串成具体判断标准。

## 02: 第 1 章 介绍 (2026-12-22)

- **澄清盲区**：`02-第-1-章-介绍.md:8` 现实不存在的行为指无损撤回、时间分叉、状态快照等脱离物理定律的机制；`:12` 微妙依赖不仅来自全局可写状态或共享可变缓存，哪怕缓存完全归单模块私有、没有全局写状态，跨组件的隐含假设（如 `user_id` 唯一性范围、返回顺序、报错文案或编码规则）失效同样会触发；`:74` 模块化思想可跨类与网络服务迁移，但跨进程边界的延迟、部分失败与部署代价明显高于类内调用；`:80-82` 末尾「解决复杂性的方法」两行系译者增补，英文原版无此段。
- **核心争论**：用户对多处全称断言提出质疑并查证文献脉络——(1) 复杂性必增对应 Lehman 第二定律（E-type 演化系统，带「除非主动治理」前提）；(2) 软件较物理系统更复杂须加 Brooks（1986）同规模与缺少重复部件的限定；(3) 瀑布难以一次预见全部后果见 Royce（1970）与 Parnas & Clements（1986）；(4) 软件与建桥对比及演进设计由 Jack Reeves（1992）、Fowler（2000）与 Neal Ford（2010 演讲 / 2017 书）在前，Red Flags 承接 Kent Beck / Fowler（1999）的 Code Smells；(5) 模块化延续前言对 Parnas（1971/1972）的讨论，通用模块划分因多重目标拉扯暂无保底配方。
- **带去下一章的未决问题**：作者在第 1 章提出要界定什么是「不必要的复杂性」，进入第 2 章后检验他的界定与分析框架是否比 Brooks（本质/偶然复杂性）给出更可操作的判据。

## 03: 第 2 章 复杂性的本质 (2026-12-23)

- **澄清盲区**：`03-第-2-章-复杂性的本质.md:39`「隔离复杂性几乎等同于消除」依托加权式 $C = \sum_p c_p t_p$，前提是高复杂模块 $t_p \approx 0$ 且无运行时抽象泄漏，遇安全漏洞或依赖升级时 $t_p$ 突变会放大未知风险；`:57`「同一模块负责分配与释放」指 C 语言所有权闭环（内存池/arena、调用方自备缓冲区或 RAII），并非必须依赖 GC；`:61` 行数多反而认知负荷更低的典型对照是显式路由/权限装配对比隐式注解魔法；`:79` 的 `obvious` 指向局部代码自明，与 Ruby on Rails 的 Convention over Configuration（`https://rubyonrails.org/doctrine`）在陌生人视角下存在冲突（隐式约定会制造晦涩）；`:119` 渐进累积对应「勿以善小而不为，勿以恶小而为之」（《三国志·先主传》注引刘备遗诏）。
- **核心争论**：用户查证与质疑集中在四点——(1) `:11`「识别简单比创造简单容易」无书内实证，Palomba 等（ICSME 2014，`https://people.lu.usi.ch/bavotg/papers/icsme2014_smells.pdf`）与 Sousa 等（SBES 2017，`https://eprints.lancs.ac.uk/id/eprint/88729/1/SBES_2017.pdf`）显示复杂性识别率显著受经验、系统熟悉度与异味类型影响；(2) `:21` 对应谱系中，Ralph Johnson 原话（引于 Martin Fowler 2003，`https://martinfowler.com/ieeeSoftware/whoNeedsArchitect.pdf`）把难改归因于复杂性与重复，Fowler 用 `hard to change` 中性界定架构，用 `cruft`（`https://martinfowler.com/architecture/`）指低于理想状态的内部质量缺陷、用 `Technical Debt`（`https://martinfowler.com/bliki/TechnicalDebt.html`）作其经济后果比喻，均与本章覆盖全部结构阻力的 `Complexity` 不等价；(3) `:29` 对比 Dave Snowden 的 Cynefin 框架（HBR 2007，`https://hbr.org/2007/11/a-leaders-framework-for-decision-making`；`https://cynefin.io/wiki/Cynefin_Domains`），Cynefin 按因果可预测性区分 Clear/Complicated/Complex/Chaotic/Confused，本章混用 complicated 与 complex，仅按修改阻力对照 `sophisticated`；(4) `:43`「他人觉得复杂即复杂」缺阅读者能力基线前提，须结合卡点是否属代码特有隐含前提判断；回测第 1 章未决问题，本章三症状两原因比 Brooks（1986）更便于日常排障，但绕开了「必要 vs 不必要复杂性」的直接判据，改靠对比更简单替代方案事后检验。
- **带去下一章的未决问题**：作者从复杂性渐进累积直接推导出「零容忍」理念（`03-第-2-章-复杂性的本质.md:119`），进入第 3 章后检验他如何解决「对微小瑕疵零容忍」与现实交付节奏、PR 范围控制之间的成本冲突。

## 04: 第 3 章 工作代码是不够的 (2026-12-23)

- **澄清盲区**：`04-第-3-章-工作代码是不够的.md:8` 的 Strategic vs Tactical 指时间视野与投资心态对立，与 Eric Evans DDD（`https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf`）里宏观边界与微观建模互补分工的 Strategic/Tactical Design 撞名；`:18` `kludge` 指拼凑丑陋但当下能跑的权宜实现（OED 引 Jackson W. Granholm 1962 *Datamation*，`https://en.wikipedia.org/wiki/Kludge`），区别于报错的 `bug` 与有计划的 `workaround`；`:52` 原文 `reactive` 投资指暴露设计缺陷后由问题触发的事后即时重构，与 `:46` `proactive`（事前设计投入）按触发时机区分。
- **核心争论**：六项查证与两条观点对线——(1) `:14`「纯战术几乎不可能出好设计」忽略 Richard Gabriel（1989，`https://www.dreamsongs.com/WIB.html`）Worse is Better 与先探路后重构路径；(2) `:40`「扩展现有代码占多数」在长期系统上有 Bennett & Rajlich（2000，`https://www.cs.kent.edu/~jmaletic/cs63902/Papers/Bennett00.pdf`）与 Glass 60/60 法则（`http://bfwa.com/cs428/2023w/cs428-230320-factsfallacies03.pdf`）支撑，写成「任何系统」过满；(3) `:54-68` 3.3 节本质是「磨刀砍柴」，同款手绘曲线见 Martin Fowler 2007 Design Stamina Hypothesis（`https://www.martinfowler.com/bliki/DesignStaminaHypothesis.html`），须受限于项目能否活过回本交点（对应 Kent Beck 3X 的 Explore 期）；(4) `:78`「意大利面条几乎无法修复」有 Fowler Strangler Fig（`https://martinfowler.com/bliki/StranglerFigApplication.html`）、Facebook Hack/HHVM（`https://hhvm.com/blog/4223/introducing-hack-a-programming-language-for-hhvm`）与 2020 前端重建（`https://engineering.fb.com/2020/05/08/web/facebook-redesign`）、Dropbox 400 万行 Python mypy 迁移（`https://dropbox.tech/application/our-journey-to-type-checking-4-million-lines-of-python`）反例；(5) `:82` 创业成败见 Bill Gross（Timing 42%）与 CB Insights（`https://www.cbinsights.com/research/why-startups-die/`），个人 10x 差距被 CMU SEI Nichols（2019，`https://www.computer.org/csdl/magazine/so/2019/05/08804291/1cFTozWZh3G`）证伪，Levels.fyi 2025（`https://www.levels.fyi/2025/`）仅 Entry $155K 至 Senior $312K 已超 2 倍；(6) `:88` Facebook 2014 F8 改口号原词为 `"Move fast with stable infra"`（TechCrunch `https://techcrunch.com/2014/04/30/facebook-api-guarantee/`），`:98` Google（1998-09 / 2004-08 IPO，`https://www.sec.gov/Archives/edgar/data/1288776/000119312504138034/ds1a.htm`）与 VMware（1998 / 2004-01 EMC 收购，`https://www.sec.gov/Archives/edgar/data/1124610/000119312507090409/0001193125-07-090409.txt`；联创 Rosenblum 曾与作者合研 LFS，`https://engineering.stanford.edu/news/computer-science-professors-honored-work-storage-systems`）比 Facebook（2004-07 注册 / 2012 IPO，`https://www.sec.gov/Archives/edgar/data/1326801/000119312512240111/d287954d424b4.htm`）早 6 年且业务容错结构不同；(7) `:44` 投资心态缺组织激励视角，`:112` 赶工期滑坡警告缺 Fowler Technical Debt Quadrant（`https://www.martinfowler.com/bliki/TechnicalDebtQuadrant.html`）的审慎借债止滑阀，对照 SEP/Walton（`https://plato.stanford.edu/entries/fallacies/`；`https://doi.org/10.22329/il.v15i3.2489`）半脚踩进滑坡谬误；回测第 2 章未决问题，本章未给出刚性工期与 PR 范围控制解法。
- **带去下一章的未决问题**：第 3 章未解决「顺手做 `reactive` 清理时如何控制 PR 范围、工期节奏与组织成本」，该问题留待后续讨论存量代码演化时续验；同时前 3 章都停留在心态与宏观症状层面，进入第 4 章后检验作者如何把「降低复杂性」转化为具体的模块设计判据。

## 05: 第 4 章 模块应该是深的 (2026-12-25)

- **澄清盲区**
  - **概念划界**（`05-第-4-章-模块应该是深的.md:21`、`:29`、`:75`）：`module` 与 `interface` 均指逻辑设计概念，与 Maven 构建包和 Java `interface` 关键字撞名；「深模块」是在封装之上叠加功能体量、窄常见入口与改写协议吸收负担的性价比标尺。
  - **两类接口与规约**（`:37-47`）：按编译器能否校验区分 `formal` 与 `informal`；只要编译器查不住、调用方又绕不开的规则，无论是否写进注释都属非形式化接口；`:45-47`「明确指定接口」原意为把接口规约写清楚。
  - **词汇与形式化语言**（`:163`、`:207`）：`Classitis` 为 `class` + `-itis` 自造词。脚注核实四类公开代表，适用于高故障代价、规范稳定且核心逻辑紧凑的场景：
    - Dafny（`https://dafny.org/`）：AWS Cedar 授权引擎验证与差分测试（`https://www.amazon.science/blog/how-we-built-cedar-with-automated-reasoning-and-differential-testing`）。
    - SPARK Ada（`https://docs.adacore.com/spark2014-docs/html/ug/en/tutorial.html`）：NVIDIA 裸机安全固件与 SPDM 认证协议（`https://www.adacore.com/case-studies/nvidia-adoption-of-spark-new-era-in-security-critical-software-development`）。
    - F*（`https://fstar-lang.org/`）：HACL* 与 EverCrypt 密码学库（`https://hacl-star.github.io/`）。
    - OpenJML（`https://www.openjml.org/`）：Java Card 智能卡验证与高校教学。

- **核心争论**
  - **同进程默认前提**（`:17`）：定义涵盖跨进程服务，案例却默认同进程类，跨进程需额外计入延迟、部分失败与部署代价。
  - **实现改动穿透**（`:33`）：受 Hyrum's Law（`https://www.hyrumslaw.com/`，对应本仓 `wiki/software-fundamentals-reading/ai-era-fundamentals-book-list.md:33` `#10`）与同进程共享资源争用反制。
  - **大有效上下文与抽象**（`:53`）：假设 LLM 有效窗口大于人脑，浅封装价值下降，但变更隔离、防外部依赖与人类理解债兜底（`wiki/harness-engineering/documentation-and-cognitive-debt.md`）仍需深模块。
  - **Unix I/O 与 GC 反例**（`:89`、`:131`）：Unix 5 调用相对 IBM OS/360 z/OS DCB（`https://www.ibm.com/docs/en/zos/3.2.0?topic=parameter-dcb-subparameters`、Ritchie 1978 回顾 `https://www.nokia.com/bell-labs/about/dennis-m-ritchie/retro.html`）和 Win32 `CreateFileW`（`https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilew`）优势明显，但原文隐去了位掩码、短读写、`ioctl` 与多套异步接口；称 GC「无接口」与 `:29` 字面冲突且漏了显式参数与 STW/内存约束。
  - **SoC/SRP 与公开辩论**（`:171`）：Dijkstra EWD447 的 SoC（`https://www.cs.utexas.edu/~EWD/transcriptions/EWD04xx/EWD447.html`）与 Uncle Bob 的 SRP（单一变更来源，`https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html`；*Clean Architecture* p. 62 将 `module` 界定为源码文件或内聚的函数与数据结构集合）均不等同于按行数切小类；Ousterhout 与 Uncle Bob 的「深 vs 小」公开辩论见 `https://github.com/johnousterhout/aposd-vs-clean-code/`。
  - **Java 类炎文化成因**（`:177`）：原文「语言不要求小类」低估了 Java 8 前无 Lambda、无顶层函数与一类一文件的推力，叠加 `java.io` 装饰器范本、EJB/Spring 代理分层（如 `AbstractSingletonProxyFactoryBean`）与教材畅销书共同养成。

- **带去下一章的未决问题**
  - 回测第 3 章未决问题，第 4 章交出了「模块深度（功能/接口比）」这一判据，但矩形面积和顶边宽度仍是定性比喻。面对多个都不算浅的候选方案时，按什么准则划定模块边界尚未解答，带入第 5 章《信息隐藏(和泄漏)》继续检验。

## 06: 第 5 章 信息隐藏(和泄漏) (2026-12-25)

- **澄清盲区**
  - **封装与部分信息隐藏**（`06-第-5-章-信息隐藏-和泄漏.md:47`、`:49-51`）：区分语法 `private` 与信息隐藏；部分信息隐藏指把罕见选项挪到独立方法，保持常见主入口极窄。
  - **接口泄漏与时间分解**（`:61`、`:69-83`）：「用接口泄漏替换后门泄漏」指抽出的 Helper 类未抬高抽象层级，仅把暗处格式耦合搬到公有签名；时间分解陷阱源于同一份会变化的私有知识在生命周期多个时刻重复出现，执行顺序应留在上层编排。另于读前校对本地译文并修正 15 处明显错译。

- **核心争论**
  - **恰当封装与模块深度**（`:43`、`:185-187`）：恰当封装是变深手段，但深度还取决于被藏机制体量与对外接口宽度，且受 5.9 节「外部必需信息不得强藏」约束。
  - **三个 HTTP 案例与反方边界**（`:85-175`）：日常评审易放过标头重复解析、返回可变 `Map` 与手传协议版本，逐条剖解确认了泄漏代价，同时补齐帧定界协议/无 I/O 状态机、只读参数枚举与无安全默认值参数的合法边界。
  - **与 Uncle Bob 的切分辩论**（`:109`）：核对 `https://github.com/johnousterhout/aposd-vs-clean-code/blob/main/README.md`（`:100-450`），Uncle Bob 依「One Thing」原则宁可切分过头（`err on the side of decomposition`）以换取命名自述，Ousterhout 以全 `private` 的 `PrimeGenerator`（约 60 行）批评浅接口纠缠与隐蔽状态修改；用户认为对着教科书小算法争论 `private` 切分像「茴香豆」，真正产生维护代价的是跨边界泄漏与迫使读者在脑中重建隐含状态和约束。
  - **配置热更新跨章演练**：确认应将来源 I/O 与成对格式解码（本地 TOML / 远端 JSON）同收下层 `ConfigSource`，上层 `ConfigStore` 剥离 `File` 概念并分离只读快照与重载入口。

- **带去下一章的未决问题**
  - 回测第 4 章未决问题，第 5 章交出了「按需隐藏的私有知识划边界」的操作判据，但单个模块对外接口究竟该做得通用还是贴合当下场景尚未展开，带入第 6 章《通用模块更深入》继续检验。

## 07: 第 6 章 通用模块更深入 (2026-12-25)

- **澄清盲区**
  - **多窗口同时视图与概念区分**（`07-第-6-章-通用模块更深入.md:11`、`:27`）：多窗口同时视图即分屏共享同一内存文本、各自维护光标与选区，是把交互状态留在 UI 层的核心约束；为猜不准的未来提前造功能属 Over-engineering / Speculative Generality，区别于 Knuth 1974 的 Premature Optimization。另于读前校对本地译文并修正 15 处明显错译。

- **核心争论**
  - **新增增量与「适度」边界**（`:1`、`:13-21`、`:53`、`:127-137`）：底层论据延续第 4–5 章，新增一刀在于将「功能范围（仅当前所需）」与「接口形态（通用）」分开，主张哪怕不复用也更简练；但上层业务域受领域不变量限制。「适度通用」如菜谱难证伪，6.5 节三问仅收窄两端极端；`backspace` 类方法既是 GUI 概念泄漏，也构成 `false abstraction`。

## 08: 第 7 章 不同的层，不同的抽象 (2026-12-25)

- **澄清盲区**
  - **分层方向与装饰器替代**（`08-第-7-章-不同的层-不同的抽象.md:7`、`:114-128`）：`:5-7` 是针对既有层级的准入闸门而非鼓励多叠层，相邻层抽象雷同恰是 `classitis` 信号；装饰器四条替代路径紧列于 7.3 节上方（并入基础类、并入调用方、合并装饰器、改独立组件）。另于读前校对本地译文并修正 13 处明显错译。

- **核心争论**
  - **DDD、装饰器与 Spring 对照**（`:1`、`:128`、`:160-178`）：7.4 节与 DDD 防腐层同路，但本章砍透传层的立场与教条化 DDD 多层转发相冲突；7.3 节批评主要命中宽接口对象包装样板税，对单函数中间件约束力弱；7.5 节大 `Context` 属 Service Locator，Spring 构造器 DI 可保持依赖显式，但请求级上下文仍要退回 `ThreadLocal` 或显式 `context.Context`。

## 09: 第 8 章 降低复杂性 (2026-12-25)

- **澄清盲区**
  - **术语方向纠偏**：读前校对修正 6 处明显错译，将全章误译为「降低复杂性」的 `pull complexity downwards` 还原为向下拉方向语义，并补回 8.3 节漏译的 `(c)` 条件残句。

- **核心争论**
  - **配置参数与跨章边界演练**（`09-第-8-章-降低复杂性.md:15`、`:37-53`）：8.2 节以系统管理员为例带有 Dev/Ops 分家印记，但即便 DevOps 合一，跨时间交接与多环境静态配置漂移仍使多余参数添乱；真正反方边界在于自适应震荡与生产应急覆写权。跨章演练确认：自动换行归纯展示层，`findNext` 将无状态内容查询与视图搜索状态分开，完整正则引擎架在通用字符序列抽象之上。

- **带去下一章的未决问题**
  - 回测第 5 章未决问题，第 6–8 章交出了「接口适度通用、相邻层换抽象、贴近核心且简化接口的复杂性向下拉」的组合判据；但面对两段具体代码究竟该合在一个模块还是分开，以及通用与专用逻辑交错时如何取舍，带入第 9 章《在一起更好还是分开更好？》继续检验。

## 10: 第 9 章 在一起更好还是分开更好？ (2026-12-26)

- **澄清盲区**
  - **服务层对照与合并对象反例**（`10-第-9-章-在一起更好还是分开更好.md:7`、`:109-125`）：补齐服务层合并/切分对照（订单主流程与强绑定计价合回同服务，跨业务复用风控单独立服务），并对比 9.5 节合并选区与光标的 4 个耦合字段和修订版 `Position` 值对象。另于读前校对本地译文修正 18 处明显错译。

- **核心争论**
  - **通用与专用交错归属**（`:235`）：借「内嵌图片缩放撤销归图片模块」收口第 6–8 章遗留问题——「分离通用与专用」作用于同一机制内部，跨机制则按私有知识归属聚合。

## 11: 第 10 章 通过定义规避错误 (2026-12-26)

- **澄清盲区**
  - **格言、论文复核与概念谱系**（`11-第-10-章-通过定义规避错误.md:81`、`:105`）：`:81` 格言意为未跑过的异常处理分支多半藏有缺陷；复核 Ding Yuan 等（OSDI 2014，`https://files.usenix.org/s3fs-public/cdn/osdi14-paper-yuan.pdf`），92% 灾难性故障中有 35% 属低级失误，占比最高（约 25%）为空 `catch` 或吞错。另延伸梳理 James Koppel（MIT PhD / Path-Sensitive 书评，`https://www.pathsensitive.com/2018/10/book-review-philosophy-of-software-design.html`）与 `Make illegal states unrepresentable` 脉络（Yaron Minsky 2010/2011、Scott Wlaschin、Richard Feldman、Alexis King、SML / Scala ADT），并建档 `reading/wishlist.md`。读前校对本地译文修正 19 处明显错译。

- **核心争论**
  - **改定义、Unix 删除、容错假设与屏蔽边界**（`:7`、`:105`、`:119-127`、`:133-141`、`:147-167`）：区分幂等后置条件（`unset`）与静默越界容错（`substring`，且指出原文 Python 切片负下标倒数漏洞）；核对 `:141`「宽容比抛异常 bug 更少」无书内实证，以 Jim Shore Fail Fast（`https://martinfowler.com/ieeeSoftware/failFast.pdf`）与 IAB RFC 9413（`https://www.rfc-editor.org/info/rfc9413/`）补全反方边界；指出 Unix `unlink` 延迟释放存在守护进程占盘与异步失败无通知风险；厘清异常屏蔽（架构角色）与自动重试（手段之一）之别，并指出 NFS 默认 `hard` 挂载卡 `D` 状态的冲突。

## 12: 第 11 章 设计两次 (2026-12-26)

- **澄清盲区**
  - **漏网错译定位与修正**（`12-第-11-章-设计两次.md:53`）：读前校对修正 8 处明显错译；讨论中发现并补修 `:53` 漏网一处（`an easy problem` 误译为「难题」）。

- **核心争论**
  - **心理与信息约束**（`:15`、`:45`）：人的耐心有限，且探索期在未知约束下纸上构思两套方案易同陷错假设，适合在摸清约束后、定型长期接口前采用。

- **带去下一章的未决问题**
  - 前 11 章已走完模块结构、边界、错误处理与双方案对比的主体判据；进入后续章节后，检验作者如何把「降低认知负荷与模糊性」延续到代码可读性与跨人协作层面。

## 13: 第 12 章 为什么要写注释？四个借口 (2026-12-26)

- **澄清盲区**
  - **注释与抽象边界、术语指代与标题勘误**（`13-第-12-章-为什么要写注释-有四个理由.md:1`、`:7`、`:37`、`:41`）：理清「无注释则无抽象」的因果（缺非正式规约迫使调用方读源码）、正式接口（编译器可查）与非正式接口（语义与边界）之分，以及文中 `users` 指调用该模块的其他开发者。读前校对本地译文修正 9 处明显错译，另修正 `:1` 显示标题（`The Four Excuses` 原误译为「有四个理由」）。

- **核心争论**
  - **ADR 分工、与 *Clean Code* 冲突及类型系统边界**（`:30`、`:37`、`:41`、`:45`、`:65`）：ADR 承载架构级权衡，代码内注释承载局部约束与具体 why，两者互补；点出与 Uncle Bob「极短函数自解释」冲突的根源在于调用方是否应阅读实现。核查 `:45`「自然语言更有表达能力」为不严谨措辞——Rust `Range`/`RangeInclusive`、newtype、`Option` 与所有权可将大量精确边界前移到编译期，自然语言注释的核心价值在于压缩高层意图与外部背景；同时指出 `:65` 依赖人工审查防过时注释在几行小修补下依然脆弱。

## 14: 第 13 章 注释应该描述代码中不明显的内容 (2026-12-26)

- **澄清盲区**
  - **译文校对与操作坐标**（`14-第-13-章-注释应该描述代码中不明显的内容.md:3`、`:15`、`:155`、`:243`、`:563`、`:688`）：读前校对本地译文修正 25 处明显错译（含 13.5 节漏译 `out of existence` 等）。确认标题口号背后的实用骨架在于错开代码当前抽象层（向下补精度、向上给直觉，实现注释写 what/why 而省略 how）并按首次阅读者视角判断明显与否。

- **核心争论**
  - **跨模块同步约束与自动化检验**（`:601-678`）：13.7 节用枚举末尾清单注释或独立 `designNotes` 维护跨多文件修改，与「注释靠近代码」原则冲突；结论为对可机械校验的跨模块结构与映射一致性，优先采用架构测试（如 ArchUnit）、编译期穷尽匹配或单一 schema 代码生成，代替纯人工清单注释。

## 15: 第 14 章 选择的名字 (2026-12-26)

- **澄清盲区**
  - **译文校对与 Go 短名文化核实**（`15-第-14-章-选择的名字.md:174-207`、`:211`）：读前校对本地译文修正 13 处明显错译。核对 Andrew Gerrand 2014 演讲原稿（`https://go.dev/talks/2014/names.slide`）、Go Wiki（`https://go.dev/wiki/CodeReviewComments#variable-names`）与 Google Go Style Guide（`https://google.github.io/styleguide/go/decisions#variable-names`）：Go 指南确有跨类型复用单字母的惯例（如 `r`、`w`），但限定极短作用域（1–7 行）、要求相似概念加长消歧且受强静态类型保护，同时现存官方 `names.slide` 的 `RuneCount` 正面示例使用 `count` 而非书中所引的 `n`。

- **核心争论**
  - **个人认知习惯差异 vs 团队可读性定标**（`:7`、`:13`、`:15-21`、`:215`、`:219`）：区分「个人口味/认知习惯」与「客观信息缺失或同类型同名异义」（如 `block` 事故）；面对无客观高下的风格分歧，团队选定一套约定并全库统一即可降低跨人阅读摩擦。

- **带去下一章的未决问题**
  - 第 12–14 章把「降低认知负荷与模糊性」延伸到了自然语言注释与命名层，但仍遗留两个现实难题：注释如何从「写完代码后补交的负担」变成正向辅助设计、以及在代码持续演化和多人协作下如何维持约定不漂移，带入后续章节继续检验。

## 16: 第 15 章 先写注释 (2026-12-27)

- **澄清盲区**：读前校对本地译文 `local/reading/philosophy-of-software-design/chapters/16-第-15-章-先写注释.md` 修正 9 处明显错译（含 `:47` `unwritten comments` 误译为「书面注释」、`:57` `hacking code` 误译为「破解代码」、`:61` `a long comment` 误译为「很长的时间」、`:71` `only ... if` 逻辑翻反等）；全章无 `./figures/` 图片引用。
- **核心争论**（`:1`、`:23-71`、`:81`）：用户批注本章未学到新东西并直接拍板；确认全章仅 15.2–15.3 节「把先写接口注释用作写实现前的抽象复杂性测试」属方法论补充，其余段落（15.1、15.4、15.5）基本是动机说服，且 `:81` 按敲键盘占比估算返工成本未计入探索期同步心智摩擦。

## 17: 第 16 章 修改现有的代码 (2026-12-27)

- **澄清盲区**：读前校对本地译文 `local/reading/philosophy-of-software-design/chapters/17-第-16-章-修改现有的代码.md` 修正 13 处明显错译（含 `:7` 漏译主语「复杂性」、`:21` 翻反 `resist the temptation to make a quick fix`、`:51` 定语修饰对象错位、`:114` 漏译 `minor` 且将 `comments` 译作「评论」等）；全章无 `./figures/` 图片引用。
- **核心争论**（`:1`、`:9-33`、`:68-76`、`:110-114`）：用户指出本章明显复读前文（16.1 复述第 3 章战略编程，16.4 回引 13.7 节，16.6 复述第 13 章高层注释），仅 16.2–16.5 节补充了防注释过期的具体操作；针对 `:68-76`「注释放代码里、别只写进提交日志」，用户认可提醒有趣但强调 Git 历史同样提供有用信息（原文按手工扫描日志估算，低估 `git blame` 与演进上下文的价值）。

## 18: 第 17 章 一致性 (2026-12-27)

- **澄清盲区**：读前校对本地译文 `local/reading/philosophy-of-software-design/chapters/18-第-17-章-一致性.md` 修正 7 处明显错译（含 `:25` `beyond the rules` 翻反方向、`:59` `while` 时间状语误译、`:75` 定语从句挂错对象及病句等）；全章无 `./figures/` 图片引用。
- **核心争论**（`:1-87`）：零批注直通，用户整体拍板第 15–17 章在前文基础上新增启发有限（未展开 17.2「入乡随俗 vs 第 16 章重构」与「挑剔 Code Review vs 自动化边界」两道检验题）。
- **带去下一章的未决问题**：第 15–17 章侧重既有原则的维护延展、新增密度下降；进入剩余章节（第 18–21 章与总结）时，重点检验作者在「显而易见性」「软件发展趋势」与「设计性能」上能否给出超越前半本的新判据。

## 19: 第 18 章 代码应该是显而易见的 (2026-12-27)

- **澄清盲区**：读前校对 `local/reading/philosophy-of-software-design/chapters/19-第-18-章-代码应该是显而易见的.md` 修正 10 处明显错译（含 `:18` 误译 `"Obvious" is in the mind of the reader`、`:182` 误译 `Different types for declaration and allocation`、`:216` 将 `Pair` 与 `currentTerm` 译作「配对」与「当前项」等），并按用户要求用 Plannotator 原生 GitHub Alert 标出 4 处复述前文的段落；全章无 `./figures/` 图片引用。
- **核心争论**（`:138`、`:140-149`）：用户认同事件驱动控制流难跟踪；对线补出其「以控制流跳跃换模块解耦」的取舍，以及多跳级联下仅靠 handler 接口注释易漂移的边界。

## 20: 第 19 章 软件发展趋势 (2026-12-27)

- **澄清盲区**：读前校对 `local/reading/philosophy-of-software-design/chapters/20-第-19-章-软件发展趋势.md` 修正 9 处明显错译（含 `:74` QA 团队同义反复、`:82` 错译部署后 `where` 从句、`:100` 将 `tempting to just hack in` 翻成正面语气等），标出 6 处重复/沿用前文段落，并解释 `:64`「反对投资方法」回指第 3 章战略编程投入；全章无 `./figures/` 图片引用。
- **核心争论**（`:24`、`:32`、`:36`、`:64`、`:100`）：用户精准概括接口继承本质为多态并认可组合优先，同时抓出 `:36`「小型辅助类」与第 4 章深模块的张力、`:64` 敏捷推迟决策断言及原话出处（核实自 Robert C. Martin 2011/2016/2017、Poppendieck 2003、Martin Fowler *Is Design Dead?* 与《敏捷宣言》第 9 条原则），以及 `:100` 批 TDD 漏掉 Refactor 第 3 步（核实自 `https://github.com/johnousterhout/aposd-vs-clean-code/blob/main/README.md`，作者承认无个人 TDD 经验并补强结构失衡论点）。

## 21: 第 20 章 设计性能 (2026-12-27)

- **澄清盲区**：读前校对 `local/reading/philosophy-of-software-design/chapters/21-第-20-章-设计性能.md` 修正 13 处明显错译（含 `:28` 将 `new` 译作「新增功能」、`:53` 将 `defined away` 翻反为「定义好了」、`:125` 误译 `has any allocations`、`:139` 将 `class` 译作「课程」等），标出 1 处章末复述，核验 3 张配图（`00022.jpeg`、`00023.gif`、`00024.gif`）均存在；澄清 `:27` 二级存储的延迟量级含义与 `:33` 微基准测试相对 JMeter/Gatling 的粒度区别及 DCE/JIT/缓存失真边界。

## 22–23: 第 21 章 结论 & 总结 (2026-12-27)

- **澄清盲区**：读前校对 `22-第-21-章-结论.md`（修正 3 处，含 `:10` `defining errors out of existence` 错译）与 `23-总结.md`（修正 6 处，含 `:38` 规避错误、`:78` 接口/实现误译、`:79` 将 `so imprecise` 翻反为「过于精确」），各自用 Alert 标出 2 处全书复盘与速查清单块；两节均无 `./figures/` 图片引用。
- **全书收尾**：用户对两节复盘速查零批注通过并确认直接收尾，全书 23 节精读完毕。
