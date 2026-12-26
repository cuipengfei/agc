# 黑板模式（Blackboard Pattern）历史溯源与 POSA 丛书五卷书目核验

> Source: H. Penny Nii (AI Magazine, 1986) https://onlinelibrary.wiley.com/doi/abs/10.1609/aimag.v7i2.537 ; POSA1 O'Reilly Chapter 2 https://www.oreilly.com/library/view/pattern-oriented-software-architecture/9781118725269/9781118725269_c02.xhtml ; Douglas C. Schmidt POSA 系列页 https://www.cs.wm.edu/~dcschmidt/POSA/ ; Wiley Software Patterns Series https://www.wiley.com/en-us/Wiley+Software+Patterns+Series-c-7544 ; O'Reilly POSA2/POSA5 书目页; ACCU POSA2 精装书评 https://accu.org/bookreviews/2000/glassborow_1219/ ; Wikipedia Pattern-Oriented Software Architecture
> Collected: 2026-12-26
> Published: 1986; 1996-2007

## 一、黑板模式（Blackboard Pattern）的起源与教材地位

- **第一个落地系统（HEARSAY-II）**：H. Penny Nii 1986 年在 *AI Magazine*（Vol. 7 No. 2）发表的综述 *PART ONE: The Blackboard Model of Problem Solving and the Evolution of Blackboard Architectures* 记载："The first blackboard system was the HEARSAY-II speech understanding system (Erman et al, 1980) that evolved between 1971 and 1976." 该系统由卡内基梅隆大学（CMU）研制，声学、音节、词汇与短语等独立知识源在分层的公共黑板上发布并不断细化假设，由调度器决定执行顺序，用于解决没有确定性单步解法的问题。
- **经典三组件定义（Nii 1986 / Stanford CS-TR-86-1123）**：
  1. **Blackboard（黑板）**：分层的全局共享数据结构，存放求解空间中的问题状态与中间假设。
  2. **Knowledge Sources（知识源，KS）**：彼此独立的专业子系统/模块，不直接互相调用，只通过对黑板的读写贡献部分解。
  3. **Control（控制/调度器）**：监控黑板变化并按机会主义推理（opportunistic reasoning）策略排定下一轮激活哪个知识源。
- **进入软件架构正统教材（1996）**：
  - Frank Buschmann、Regine Meunier、Hans Rohnert、Peter Sommerlad、Michael Stal 合著 *Pattern-Oriented Software Architecture, Volume 1: A System of Patterns*（简称 **POSA1**，Wiley，1996）第 2 章（*Architectural Patterns*）仅收录了 **8 个架构模式**：Layers、Pipes and Filters、**Blackboard**、Broker、Model-View-Controller（MVC）、Presentation-Abstraction-Control（PAC）、Microkernel、Reflection。
  - 同年软件架构文献（Mary Shaw & David Garlan 等）亦将 Blackboard 归类为 Repository（共享仓库）架构风格的两大子类型之一。

## 二、POSA 丛书五卷书目、出版时间与页数核验

*Pattern-Oriented Software Architecture*（POSA）由 John Wiley & Sons 出版，全系列共 **5 卷**，原版出版跨度为 **1996 年至 2007 年**（全套合计约 **2,600 页**），截至 2026-12-26 核查无第 6 卷。以下为 Wiley 官方书目、O'Reilly 书目、Google Books、Open Library、Hillside、ACCU 精装书评与联合作者 Douglas C. Schmidt 个人系列页（`https://www.cs.wm.edu/~dcschmidt/POSA/`）交叉核对结果：

### POSA1 — *A System of Patterns*
- **作者**：Frank Buschmann, Regine Meunier, Hans Rohnert, Peter Sommerlad, Michael Stal
- **ISBN**：978-0-471-95869-7（ISBN-10: 0-471-95869-7）
- **出版时间**：1996 年 8 月（Wiley 官方标 August 1996；Amazon 标 1996-08-16；2013 年 4 月另有电子书再版条目标 April 2013）
- **页数口径**：Wiley 官方商品页与 Goodreads 精装条目标 **496 页**（含前置页与后附）；Hillside 目录标 **476 页**；Open Library 正文页码记录为 **457 页**。
- **定位**：系列总纲，跨高层架构模式、中层设计模式与底层编程惯用法（idioms），Blackboard 收录于第 2 章。

### POSA2 — *Patterns for Concurrent and Networked Objects*
- **作者**：Douglas C. Schmidt, Michael Stal, Hans Rohnert, Frank Buschmann
- **ISBN**：精装 978-0-471-60695-6（ISBN-10: 0-471-60695-2）；电子版 978-1-118-72517-7
- **出版时间**：2000 年 9 月（Wikipedia 与 O'Reilly 标 September 2000；Wiley 2013 重排电子书页面另标 April 2013）
- **页数口径**：O'Reilly 书目页标 **666 页**（含前置页）；ACCU 2000 年针对精装版 ISBN `0471606952` 的书评及印刷本记录正文为 **633 页**；Wiley 官网 2013 年电子版条目（`9781118725177`）另标 **450 页**（与原精装页数差异显著，引用时须注明版本口径）。
- **定位**：收录 **17 个模式**，覆盖服务访问与配置（service access and configuration）、事件处理（event handling）、同步（synchronization）与并发（concurrency），以 C++、C、Java 举例。

### POSA3 — *Patterns for Resource Management*
- **作者**：Michael Kircher, Prashant Jain
- **ISBN**：精装 978-0-470-84525-7；电子版 978-1-118-72523-8
- **出版时间与来源差异**：Wiley 官方目录与 O'Reilly 均标 **2004 年 6 月**（June 2004）；联合作者 Douglas C. Schmidt 的系列目录页（`https://www.cs.wm.edu/~dcschmidt/POSA/`）旧记为 **2003**。以出版社官方 2004 年 6 月为准，并留存两源差异说明。
- **页数口径**：Wiley 精装页与 2013 电子版页一致标为 **320 页**，是全套五卷中最薄的一卷。
- **定位**：围绕系统资源的获取（acquisition）、协调（coordination）与释放（release）全生命周期，附 ad hoc 网络与移动无线网络两个案例研究。

### POSA4 — *A Pattern Language for Distributed Computing*
- **作者**：Frank Buschmann, Kevlin Henney, Douglas C. Schmidt
- **ISBN**：978-0-470-05902-9
- **出版时间**：2007 年 4 月（Wiley 官方标 April 2007；Google Books 标 2007-04-04）
- **页数口径**：Wiley 官方商品页与 Google Books 均标 **640 页**。
- **定位**：分布式计算模式语言，把 POSA 前几卷与既有文献中的数百个独立模式、模式集合与模式语言串成统一整体视图。

### POSA5 — *On Patterns and Pattern Languages*
- **作者**：Frank Buschmann, Kevlin Henney, Douglas C. Schmidt
- **ISBN**：978-0-471-48648-0（ISBN-10: 0-471-48648-5）
- **出版时间**：2007 年 4 月至 5 月（Wiley 标 April 2007，Amazon UK 标 2007-04-13，Google Books 与 O'Reilly 标 May 2007 / 2007-05-21）
- **页数口径**：Wiley 官方商品页、Google Books 与 O'Reilly 均一致标为 **490 页**。
- **定位**：模式方法论专著，探讨什么是模式、什么不是模式、如何用好模式，并比较模式复合体、模式互补、模式集合、模式故事与模式序列等概念。
