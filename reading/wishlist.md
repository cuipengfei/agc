# 个人待读主题池（主索引外 / 待选书）

本文件用于登记尚未收录进 `wiki/software-fundamentals-reading/classified-master-reading-index.md`、或先按主题占位再挑具体读物的候选清单，不干扰 `render_shelf.py` 对 `reading/queue.md` 的编号校验。确定对应主索引条目后，可经 `render_shelf.py set` 迁入 `reading/queue.md`。

## Make illegal states unrepresentable（类型驱动设计 / 代数数据类型）

- **状态**：想读（待定具体读物）
- **加入日期**：2026-12-26
- **触发来源**：精读 *A Philosophy of Software Design* 第 10 章时，对照运行时「通过定义规避错误」与编译期「靠类型约束杜绝非法状态」两条路线的延伸兴趣
- **候选读物（按投入由轻到重）**：
  - 短文组合（约 20 分钟）：Yaron Minsky, *Effective ML Revisited*（2011，`https://blog.janestreet.com/effective-ml-revisited/`）+ Alexis King, *Parse, don't validate*（2019，`https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/`）
  - 工程入门专著：Scott Wlaschin, *Domain Modeling Made Functional: Tackle Software Complexity with Domain-Driven Design and F#*（Pragmatic Bookshelf, 2018，`https://www.pragprog.com/titles/swdddf/domain-modeling-made-functional/`）
  - 发源地实战教材：Yaron Minsky & Anil Madhavapeddy, *Real World OCaml*（2nd Edition, 2022，`https://dev.realworldocaml.org/`）
  - 进阶上限（依赖类型）：Edwin Brady, *Type-Driven Development with Idris*（Manning, 2017，`https://www.manning.com/books/type-driven-development-with-idris`）
  - 课程（ML 家族底座）：Dan Grossman（UW / Coursera）, *Programming Languages, Part A*（SML，`https://www.coursera.org/learn/programming-languages`）
- **主书目池邻近条目对照**：`#27` *Functional Programming in Scala*、`#58` *Programming TypeScript*、`C14` 《Rust 编程之道》

## Pattern-Oriented Software Architecture（POSA 丛书，Vol. 1–5）

- **状态**：想读（计划后续速览）
- **加入日期**：2026-12-26
- **触发来源**：阅读冯若航《其实没必要上 T3 Code 和 Orca》（`https://blog.vonng.com/ai/orca-overkill/`）提到黑板模式（Blackboard Pattern），溯源到 POSA1 收录的八大架构模式后延伸关注全套五卷
- **系列卷目（Wiley，1996–2007，全套约 2,600 页）**：
  - POSA1：Frank Buschmann, Regine Meunier, Hans Rohnert, Peter Sommerlad, Michael Stal, *Pattern-Oriented Software Architecture, Volume 1: A System of Patterns*（Wiley, 1996-08，496 页；正文页码至 457 页）— 全系列总纲，收录 Layers、Pipes and Filters、Blackboard、Broker、MVC、PAC、Microkernel、Reflection 等模式
  - POSA2：Douglas C. Schmidt, Michael Stal, Hans Rohnert, Frank Buschmann, *Pattern-Oriented Software Architecture, Volume 2: Patterns for Concurrent and Networked Objects*（Wiley, 2000-09，666 页；正文 633 页，2013 重排电子版条目另标 450 页）— 并发与网络编程 17 个模式（服务访问配置、事件处理、同步与并发）
  - POSA3：Michael Kircher, Prashant Jain, *Pattern-Oriented Software Architecture, Volume 3: Patterns for Resource Management*（Wiley, 2004-06，320 页；Schmidt 个人系列页旧记 2003）— 系统资源获取、协调与释放全生命周期模式
  - POSA4：Frank Buschmann, Kevlin Henney, Douglas C. Schmidt, *Pattern-Oriented Software Architecture, Volume 4: A Pattern Language for Distributed Computing*（Wiley, 2007-04，640 页）— 分布式计算模式语言，串联全系列与既有文献中的数百个模式
  - POSA5：Frank Buschmann, Kevlin Henney, Douglas C. Schmidt, *Pattern-Oriented Software Architecture, Volume 5: On Patterns and Pattern Languages*（Wiley, 2007-04/05，490 页）— 模式方法论与模式语言组织方式
  - 联合作者系列目录参考：`https://www.cs.wm.edu/~dcschmidt/POSA/`；出版社目录：`https://www.wiley.com/en-us/Wiley+Software+Patterns+Series-c-7544`
- **主书目池邻近条目对照**：`#67` *Design Patterns*、`#78` *Patterns of Enterprise Application Architecture*、`G1` *Enterprise Integration Patterns*、`#43` *Patterns of Distributed Systems*、`#9` *Fundamentals of Software Architecture*、`G4` *Software Architecture Patterns, Antipatterns, and Pitfalls*
