# 中文原创技术书与 Thoughtworks 中国社区作者书目核验记录

> Source: 本会话三个只读核验 agent 的报告汇编（CnNativeTechBooks 初查；GapCnNativeDisputed 年份冲突与新版核查；GapTwCnBooks 出版社与版次核查），各条证据 URL 见表内
> Collected: 2026-12-21
> Published: Unknown

## 记录口径

- 标记：`[verified]` 多个独立来源支持；`[likely]` 有书目或一手记录支持但版本边界或来源仍有不确定性；`[single-source]` 仅一个来源；`[conflicting]` 来源之间存在未解决差异；`[unknown]` 未找到足够证据。
- 版次不等于印次；未核对实体书版权页的冲突保留待核。"未查到"不等于证明不存在。
- 初查报告称：用户明确允许双语合作例外，因此《动手学深度学习》单列；其他条目为中文原创写作。
- Tavily 因额度限制不可用；文泉书局部分字段只能从搜索索引取得。

## 一、中文原创技术书

### 系统底层、调试

| ID | 书名 | 作者 | 出版社 | 出版年／版次 | 标记 | 证据与冲突说明 |
|---|---|---|---|---|---|---|
| C1 | 《程序员的自我修养：链接、装载与库》 | 俞甲子、石凡、潘爱民 | 电子工业出版社 | 2009，第1版 | [single-source] | [博文视点书讯](https://www.cnblogs.com/bvbook/archive/2009/04/15/1436660.html)列 2009 年 4 月上市；确认年份，不将上市日等同版权页日期 |
| C2 | 《操作系统：原理与实现》（旧名《现代操作系统：原理与实现》） | 陈海波、夏虞斌等 | 机械工业出版社 | 2020，2023 改名新版 | [single-source] | [作者团队页](https://ipads.sjtu.edu.cn/ospi/)；新版不是简单地在原书名后加"第二版"；团队提供课程和实验 |
| C3 | 《汇编语言》（第4版） | 王爽 | 清华大学出版社 | 2019，第4版 | [likely] | [清华社电子书记录](https://wqbook.wqxuetang.com/book/3213288)记 2019-11；[北航馆藏](https://space.lib.buaa.edu.cn/space/searchDetailLocal/me2a5ad8e36999a8a9d8199e6907c29a0)记 2019；同 ISBN 9787302539414 的[豆瓣](https://book.douban.com/subject/35038473/)记 2020-01；月份另有 2019-12 说法，原因未证实；初版 2003 |
| C4 | 《软件调试》 | 张银奎 | 电子工业出版社（初版）／人民邮电出版社（第2版） | 初版 2008；第2版卷1 2018、卷2 2020 | [likely] | [豆瓣](https://book.douban.com/subject/30379453/) |
| C5 | 赵炯的 Linux 内核系列（见下表，系列按 1 项计） | 赵炯 | 机械工业出版社 | 见下表 | [likely] | 区分 0.11 与 0.12 |

赵炯 Linux 内核系列（C5）：

| 子项 | 书名 | 出版年／版次 | 标记 | 证据与说明 |
|---|---|---|---|---|
| C5a | 《Linux内核完全注释》 | 2004-09，第1版第1次印刷 | [likely] | [作者网站存档](https://mirror.math.princeton.edu/pub/oldlinux/book_cn.html)；[当当](https://product.dangdang.com/8914120.html)；此纸书分析 0.11，不是书名中的"0.12"；同 ISBN 的[豆瓣](https://book.douban.com/subject/1231236)记为 2005-08 |
| C5b | 《Linux内核完全注释》（20周年版） | 2024-01，第2版 | [likely] | [苏宁](https://product.suning.com/0070172873/12450184411.html)；[同济馆藏](https://opac.tongji.edu.cn/opac/opac/search.action?q=%E8%B5%B5%E7%82%AF%E7%BC%96%E8%91%97&t=03)；ISBN 9787111740650；仍是 0.11 注释书 |
| C5c | 《Linux内核完全剖析：基于0.12内核》 | 2009-01，第1版 | [likely] | [豆瓣](https://book.douban.com/subject/3229243/)；[书目记录](https://www.dushu.com/book/11935057/)；ISBN 9787111250470；已核实的 0.12 纸书，不能套用 2004 年 0.11 纸书的年份 |
| C5d | 《Linux内核完全剖析：基于0.12内核》（15周年版） | 2024-02，第2版 | [likely] | [新华书目](https://www.yuntaigo.com/weixin/bookInfo4Weixin.action?bookID=6584007)；ISBN 9787111744191 |
| C5e | 《Linux内核0.12完全注释》V5.0 电子稿 | 日期 2019-01-24 | [single-source] | [作者电子稿](https://download.oldlinux.org/CLK-5.0-WithCover.pdf)；电子稿修订号不等于纸书版次；讲的是历史小内核，不是现代 Linux 行为参考手册 |

### Linux、网络与高性能服务

| ID | 书名 | 作者 | 出版社 | 出版年／版次 | 标记 | 证据与冲突说明 |
|---|---|---|---|---|---|---|
| C6 | 《Linux 多线程服务端编程：使用 muduo C++ 网络库》 | 陈硕 | 电子工业出版社 | 2013 初版，作者列出多次重印 | [single-source] | [作者原文](https://www.chenshuo.com/book/)；作者明确说书中"现代 C++"并非 C++11；[勘误](https://www.chenshuo.com/book/errata.html)展示内核行为随版本变化 |
| C7 | 《Linux高性能服务器编程》 | 游双 | 机械工业出版社 | 2013，第1版 | [likely] | [书目](https://www.dushu.com/book/12622898/)；[同期书讯](https://www.cnblogs.com/china-pub/p/archive/2013/05/31)；5 月或 6 月有差异，年份一致 |
| C8 | 《深入理解Linux网络：修炼底层内功，掌握高性能原理》 | 张彦飞 | 电子工业出版社 | 2022 初版 | [single-source] | [出版社与作者前言](https://www.phei.com.cn/module/goods/wssd_content.jsp?bookid=60417)；作者说明写作受其公众号文章积累启发，文章积累不等于已证实"注水" |

### 编译、语言、运行时

| ID | 书名 | 作者 | 出版社 | 出版年／版次 | 标记 | 证据与冲突说明 |
|---|---|---|---|---|---|---|
| C9 | 《程序设计语言——编译原理》 | 陈火旺、刘春林等 | 国防工业出版社 | 第3版：2000；后续有重印；原教材可追至 1984 | [likely] | [北大馆藏](https://opac.bjmu.edu.cn/record/763068386)；[教材采选记录](https://aijiaocai.com/textbook/details?textbook_id=474814)；未查到第4版；采选记录为版印次 3-6、2022 年信息，不能称 2022 年第4版 |
| C10 | 《深入理解Java虚拟机：JVM高级特性与最佳实践》 | 周志明 | 机械工业出版社 | 初版 2011，第3版 2019 | [likely] | [作者作品列表](https://icyfenix.cn/introduction/about-me.html)；第3版对应的具体技术版本不能无条件套到今天 |
| C11 | 《Go语言设计与实现》 | 左书祺（网名 Draveness） | 人民邮电出版社 | 纸质版 2021，由同名开源电子书整理 | [verified] | [作者原文](https://draven.co/golang-book-release/)；作者称纸书和博客主题相近，但经过编辑强化衔接与严谨性 |
| C12 | 《Go 语言原本》 | 欧长坤 | 在线中文书 | 项目可追至 2018；当前在线稿按 Go 1.26 系统重写，涉及 1.27；纸书出版社与年份 [unknown] | [unknown] | [作者在线书](https://golang.design/under-the-hood/zh-cn/preface/)；已查作者网站及书名、作者、ISBN、出版社组合，未找到可核实纸书记录 |
| C13 | 《STL源码剖析》 | 侯捷 | 华中科技大学出版社（简体） | 2002-06 | [likely] | [豆瓣](https://book.douban.com/subject/1110934/)；[高校馆藏](https://libfwh.bigc.edu.cn/space/searchDetailLocal/me994defacef4275d608f92a02f951a33)；馆藏题名含"SGI"，封面题名为《STL源码剖析》；繁体版 2002 |
| C14 | 《Rust编程之道》 | 张汉东 | 电子工业出版社 | 2019-01，第1版 | [likely] | [作者新版说明](https://zhanghandong.github.io/the-tao-of-rust-programming-v2/)；[当当](http://product.dangdang.com/26475568.html)；作者计划重写第2版，未查到新版已出版的书目记录；作者公开承认初版有错误，建议结合勘误 |

### 数据库与存储

| ID | 书名 | 作者 | 出版社 | 出版年／版次 | 标记 | 证据与冲突说明 |
|---|---|---|---|---|---|---|
| C15 | 《Redis设计与实现》 | 黄健宏 | 机械工业出版社 | 纸书 2014-06，第1版；网络初版 2013 | [likely] | [作者前言](https://huangz.works/redisbook1e/preview/preface.html)；[豆瓣](https://book.douban.com/subject/25900156/)；未查到更新纸书版；网上"第二版"可能指相对 2013 年网络初版的重写版，不应直接记作纸书第2版 |
| C16 | 《MySQL技术内幕：InnoDB存储引擎》 | 姜承尧 | 机械工业出版社 | 初版 2010，第2版 2013 | [likely] | [豆瓣书目](https://book.douban.com/works/1051788?order=time)；第2版以当时的 MySQL 版本为背景 |
| C17 | 《MySQL是怎样运行的：从根儿上理解MySQL》 | 小孩子4919 | 人民邮电出版社 | 纸书 2020 | [single-source] | [作者原文](https://juejin.cn/post/6889282654295113735)；2018 年掘金小册是初稿，纸书重写多个章节，源码基准 MySQL 5.7.22 |
| C18 | 《大规模分布式存储系统：原理解析与架构实战》 | 杨传辉 | 机械工业出版社 | 2013 | [single-source] | [中科院馆藏](https://www.las.ac.cn/front/book/detail?id=3e7d56d211c64bb513f4b3dea8040c4e)；ISBN 9787111430520；月份有差异；OceanBase 作者介绍页将副标题写作"原理与实践"，此处采用书目所载完整标题 |

### 架构与分布式

| ID | 书名 | 作者 | 出版社 | 出版年／版次 | 标记 | 证据与冲突说明 |
|---|---|---|---|---|---|---|
| C19 | 《凤凰架构：构建可靠的大型分布式系统》 | 周志明 | 机械工业出版社 | 纸书 2021；作者维护在线版本 | [single-source] | [作者原文](https://icyfenix.cn/introduction/about-book.html)；在线内容和 2021 纸书应分别标版本 |
| C20 | 《从零开始学架构：照着做，你也能成为架构师》 | 李运华 | 电子工业出版社 | 2018-09 | [likely] | [博文视点](http://www.broadview.com.cn/book/5419)；[馆配记录](http://www.tsxcfw.com/bookshow.asp?id=1508313)；官方出品方页面列 9 月 21 日，馆配记 9 月 1 日；作者明确表示内容与极客时间专栏有关 |

### 软件工程、算法与工程思维

| ID | 书名 | 作者 | 出版社 | 出版年／版次 | 标记 | 证据与冲突说明 |
|---|---|---|---|---|---|---|
| C21 | 《构建之法——现代软件工程》 | 邹欣 | 人民邮电出版社 | 初版 2014，第4版 2026 | [likely] | [作者课程仓库](https://github.com/xinase/ASE)；第4版配套开放练习 |
| C22 | 《软件工程：经典、现代和前沿》 | 孙艳春、黄罡、邓水光 | 北京大学出版社 | 2024-02 | [likely] | [北大计算机学院](https://cs.pku.edu.cn/info/1264/2921.htm)；[课程书目](https://www.icourse163.org/course/ZHGJ-1472760177)；ISBN 9787301348017；北大称孙艳春、黄罡牵头编著，课程书目列三人；"首次引入"等宣传性判断未独立核验 |
| C23 | 《算法竞赛入门经典》 | 刘汝佳 | 清华大学出版社 | 初版 2009，第2版 2014-06；第3版纸书 [unknown] | [likely] | [清华社第2版](https://wqbook.wqxuetang.com/book/10715)；[第3版项目](https://gitee.com/aoapc/aopac3ed)；有名为第3版的项目，但未查到纸书出版记录；2021 年《[算法竞赛入门经典——训练指南](https://www.tup.com.cn/wap/tsxqy.aspx?id=08256901)》是另一本书 |
| C24 | 《编程之美：微软技术面试心得》 | 《编程之美》小组 | 电子工业出版社 | 2008-03 | [likely] | [出版社提供的电子书](https://read.douban.com/ebook/1523295/)；[暨南大学馆藏](https://m.ourjnu.com/zhlib/187195)；ISBN 9787121060748；问题集，不是完整计算机科学教材 |
| C25 | 《暗时间：思维改变生活》 | 刘未鹏 | 电子工业出版社 | 初版 2011，第2版 2022-05 | [likely] | [出版社](https://www.phei.com.cn/module/goods/wssd_content.jsp?bookid=60319)；[豆瓣](https://book.douban.com/subject/35858123/)；第2版 ISBN 9787121432408；另有不同 ISBN 的纪念版，不能混同；不是系统技术教材，且源自文章积累 |
| C26 | 《左耳听风：传奇程序员练级攻略》 | 陈皓 | 电子工业出版社 | 2023-11，第1版 | [likely] | [出版社](https://www.phei.com.cn/module/goods/wssd_content.jsp?bookid=63833)；[豆瓣](https://book.douban.com/subject/36667269/buylinks?sortby=price)；同 ISBN 9787121466809 的豆瓣记录为 2024-01，差异原因未证实；文章选集，不等同于同名付费专栏全文，平台称与专栏重合度不超过 30%，该比例未独立核验 |

### 机器学习、深度学习与大语言模型

| ID | 书名 | 作者 | 出版社 | 出版年／版次 | 标记 | 证据与冲突说明 |
|---|---|---|---|---|---|---|
| C27 | 《机器学习》 | 周志华 | 清华大学出版社 | 2016；作者列有第一版持续重印和勘误 | [single-source] | [作者原文](https://cs.nju.edu.cn/zhouzh/zhouzh.files/publication/MLbook2016.htm)；作者明确说它是入门教材，不是无所不包的前沿手册 |
| C28 | 《统计学习方法》与后续《机器学习方法》（李航，按 1 项计） | 李航 | 清华大学出版社 | 见下表 | [likely] | 后续书改名，不能误写为《统计学习方法》第3版 |
| C29 | 《神经网络与深度学习》 | 邱锡鹏 | 机械工业出版社 | 纸书第1版：2020-04-20；第2版纸书 [unknown] | [likely] | [出版社第1版](http://www.cmpedu.com/books/book/5610213.htm)；[作者第2版页面](http://nndl.ai/nndl/nndl-v2/)；作者明确称第2版为出版前电子稿；[作者仓库](https://github.com/nndl/nndl) |
| C30 | 《大规模语言模型：从理论到实践》 | 张奇、桂韬、郑锐、黄萱菁 | 电子工业出版社 | 第1版 2024-01；第2版 2025-04 | [likely] | 第1版[出版社](https://phei.com.cn/module/goods/wssd_content.jsp?bookid=63826)，ISBN 9787121467059；第2版[出版社](https://cbjj.phei.com.cn/module/goods/wssd_content.jsp?bookid=67177)、[作者书站](https://intro-llm.github.io/)，ISBN 9787121500572；作者站引用信息的 2023 年指在线书，不是纸书第2版出版年；[复旦团队](https://nlp.fudan.edu.cn/28697/list.htm)提供电子稿 |
| C31 | 《大模型基础》 | 毛玉仁、高云君等（浙江大学团队） | 开放电子书；纸书出版社 [unknown] | 2024 起可查，仓库标 1.0.0；纸书出版年／版次 [unknown] | [unknown] | [团队项目](https://github.com/ZJU-LLMs/Foundations-of-LLMs)；部分电子书聚合站标"浙江大学出版社"，缺出版社或馆藏佐证，暂不采纳 |
| C32 | 《大语言模型》 | 赵鑫、李军毅、周昆、唐天一、文继荣 | 高等教育出版社 | 2024-12 | [single-source] | [出版社](https://xuanshu.hep.com.cn/front/book/findBookDetails?bookId=67338a89e4efbc722ba48736)；[作者团队原文](https://llmbook-zh.github.io/)；ISBN 9787040634969；勿把后续印次日期记为出版年；团队先写英文综述及中文翻译，再于 2023 年底启动中文书并大幅重组，不是直接翻译 |
| C33 | 《动手学深度学习》（双语合作例外） | 阿斯顿·张、李沐、扎卡里 C. 立顿、亚历山大 J. 斯莫拉及贡献者 | 人民邮电出版社 | 中文版初版 2019；第二版纸书 2023 | [verified] | [中文第一版站点](https://zh-v1.d2l.ai/)；[版本发布记录](https://github.com/d2l-ai/d2l-zh/releases)；作者仓库明确说新版以英文编写后搬回中文版，第二版预览发布记录也称译自英文版本 |

李航系列（C28）：

| 子项 | 书名 | 出版年／版次 | 标记 | 证据与说明 |
|---|---|---|---|---|
| C28a | 《统计学习方法》 | 初版 2012；第2版 2019-05 | [likely] | [清华社记录](http://www.tup.tsinghua.edu.cn/booksCenter/book_08132901.html)；[中科院馆藏](https://www.las.ac.cn/front/book/detail?id=5e904be5616bc5822a127b48738da9a0)；[作者仓库](https://github.com/hangli-hl/Machine-Learning-Book/blob/3ac048b95601c2645ffa81fe2b2647bf6bd2b60a/README.md)写 2018，但其[2022年书序](http://www.tup.tsinghua.edu.cn/booksCenter/book_09353201.html)也写第2版于 2019 年出版；仓库差异原因未证实；[出版社资料页](https://www.tup.com.cn/bookscenter/bookpreface?id=10948801) |
| C28b | 《机器学习方法》 | 2022-03-01，第1版（版印次 1-1） | [likely] | [出版社](http://www.tup.tsinghua.edu.cn/booksCenter/book_09353201.html)；[高校教材书目](https://www.sinobook.com.cn/b2c/scrp/bookdetail.cfm?iBookNo=1086847)；承续《统计学习方法》，但正式书名不带"第3版" |
| C28c | 《机器学习方法》（第2版） | 2025-07-01，第2版 | [likely] | [出版社](https://www.tup.com.cn/bookscenter/book_10948801.html)；[作者主页](https://hangli-hl.github.io/)；出版社页面的 2026 年日期是后续印刷日期；作者称第3版仍在撰写 |

## 二、Thoughtworks 中国社区作者的书

| ID | 书名 | 作者 | 出版社 | 出版年／版次 | 标记 | 证据与说明 |
|---|---|---|---|---|---|---|
| T1 | 《解构领域驱动设计》 | 张逸（Thoughtworks 前员工） | 人民邮电出版社 | 2021-09，第1版 | [likely] | [微信读书版权](https://weread.qq.com/web/reader/4fc328a0729350754fc56d4)；[书目记录](http://www.xlantai.com/e2336431.html)；[作者公告](http://zhangyi.xyz/presale-of-DDDE/)；不是电子工业出版社；提出作者自己的领域驱动设计统一过程 |
| T2 | 《全栈应用开发：精益实践》 | 黄峰达（曾为 Thoughtworks 咨询师） | 电子工业出版社 | 2017-05，第1版 | [likely] | [博文视点](http://www.broadview.com.cn/book/4862)；[孔网书目](https://book.kongfz.com/547167/10617923761/)；博文视点日期为 5 月 11 日，其他记录常列 5 月 1 日；[作者页](https://www.thoughtworks.com/zh-cn/profiles/p/phodal) |
| T3 | 《前端架构：从入门到微前端》 | 黄峰达 | 电子工业出版社 | 2019，第1版 | [likely] | [微信读书版权](https://weread.qq.com/web/reader/b9e32d007192169bb9e012d)；[孔网书目](https://book.kongfz.com/1131132/9777553242/)；[豆瓣](https://book.douban.com/subject/33477112/)；微信读书及孔网列 6 月，豆瓣列 5 月，月份未消歧 |
| T4 | 《深入核心的敏捷开发：ThoughtWorks五大关键实践》 | 肖然、张凯峰 | 清华大学出版社 | 2019-10，第1版 | [verified] | [出版社官方书店](https://wqbook.wqxuetang.com/book/3210597)；[三民书目](https://www.sanmin.com.tw/product/index/007548263)；[豆瓣阅读](https://read.douban.com/reader/ebook/127495424?from=book)；涵盖需求、测试、持续集成和团队 |
| T5 | 《驯服烂代码：在编程操练中悟道》 | 伍斌（Thoughtworks 中国咨询师） | 机械工业出版社 | 2014-11，第1版 | [likely] | [图书馆](http://tsg.wtbu.edu.cn:8083/SJXQ/sjxq?refcode=470011)；[孔网记录](https://shop.kongfz.com/4246/cat_31/)；版次来自卖家记录 |
| T6 | 《精益软件度量：实践者的观察与思考》 | 张松（曾任 Thoughtworks 中国咨询总监） | 人民邮电出版社 | 2013-05，第1版 | [likely] | [孔网书目](https://book.kongfz.com/162526/8029907241/)；[图书馆](https://libopac.sicnu.edu.cn/book/1879318)；[书目](https://www.dushu.com/book/12602074/)；另有早期销售信息列 4 月；读书雷达 2.0 推荐 |
| T7 | 《软件开发践行录：ThoughtWorks中国区文集》 | ThoughtWorks中国；撰稿者包括熊节、徐昊、郑晔、张逸、胡凯等 | 人民邮电出版社 | 2014-07，第1版 | [likely] | [出版社提供的电子版](https://read.douban.com/ebook/12765114/)；[署名目录](https://www.dedao.cn/ebook/detail?id=vExPL6aYQPjadpoZxR5r6KDkbNJVO0o61X8w84GeXyLElm92gnMA1zvB7qMKpBGk)；[版次记录](https://shop.kongfz.com/508078/cat_31/)；[书目](https://www.dushu.com/book/12790104/)；电子书另列 2014-09 发行；共同文集，其中可定位郑晔"软件开发地基"、熊节"企业系统集成点测试策略"等原创文章，不要把他们翻译的外文书误记成原创书 |

## 三、2024–2026 年中文作者与实践者的公开看法（初查报告）

1. 周志明，2026：并非每个程序员都需要推导注意力或反向传播；其开放文档主要面向希望从"会使用"走向"理解机制并能设计系统"的工程师。[single-source] https://ai.icyfenix.cn/introduction/about-dmla
2. 邹欣，2026：读正文建立框架，再独立练习、讨论并应用；第4版配套仓库强调开放问题、项目实践和 AI 环境下的责任。[single-source] https://github.com/xinase/ASE
3. 复旦大学彭鑫，2026：鼓励用 AI，但要求解释并手工修改代码；认为需求、设计和验证的重要性提高；过早脱离设计与编码推敲，可能难以形成判断力。教学者观察，不是受控实验结论。[single-source] https://paper.people.com.cn/rmrb/pc/content/202604/19/content_30151885.html
4. 程序员罗尼，2026：用 AI 辅助读书，但仍需基础与代码判断力；对国内教材质量作了明显负面评价，同时推荐中文原创软件工程著作；个人书单观点，不能推广成国产教材整体质量测量。[single-source] https://ronnie.wang/posts/ai-era-software-engineer-books/

## 四、反方与反查日志（初查报告）

命中数是 Exa 本次返回的结果条数，上限 8 条，包含不相关结果，不是全网总命中数。

| query | 命中数 | 结论 |
|---|---|---|
| `2025 AI 生成 技术书 图书 注水 侵权 出版社 程序员 AIGC 编程书 水书` | 8 | 找到读者对一本具体技术书疑似直接使用 AI 生成的投诉，但原帖直读被 403 阻断；只能记为投诉，未证实，不能推断被点名作者或入选书有此问题 |
| `2025 技术书 专栏 改编 出版 注水 缺点 专栏 内容 重复 书评` | 8 | 找到针对陈逸鹤同名书的[书评](https://www.montylee.cn/2025/03/30/%E3%80%8A%E7%A8%8B%E5%BA%8F%E5%91%98%E7%9A%84%E8%87%AA%E6%88%91%E4%BF%AE%E5%85%BB%E3%80%8B%E2%80%94%E2%80%94%E9%99%88%E9%80%B8%E9%B9%A4%E4%B9%A6%E8%AF%84/)，批评博客结集重复；不是俞甲子等人的《程序员的自我修养：链接、装载与库》；左书祺、小孩子4919 均解释了纸书重写和编辑过程，结集本身不能判定注水 |
| `2025 架构 八股文 高并发 书 过时 脱离实际 程序员 互联网` | 8 | 找到对背题脱离实践的批评；不足以证明具体入选架构书属于"八股水书" |
| `2025 源码分析 书 版本 过时 不再适用 源码剖析 Redis Go` | 8 | 找到版本老化的具体讨论；陈硕本人勘误展示旧内核结论需更新；有实例支撑的风险，不是整本书失效 |
| `2025 中国 计算机 教材 原创 基础理论 翻译教材 原创 缺乏 软件 工程` | 8 | 未找到足以量化"中文教材普遍缺乏理论源头"的系统比较；该概括标 [unknown] |
| `动手学深度学习 2019 中文版 最初 英文新版 再翻译 源头 作者 第一版 2018` | 8 | 作者项目明确说明新版英文先写、再搬回中文版，因此按双语例外处理 |
| `"Redis设计与实现" "黄健宏" "第二版" 2026 2025` | 8 | 作者前言对 2013 网络初版、后续纸书改写的说明；"第二版"可能指内容谱系，不能未经版权页核实就写成 2026 纸书新版 |

## 五、核验边界

- 已针对争议年份和新版做反向查询；部分第1版信息仅由书商书目支持，尚未核对实体书版权页。
- 初查报告：本次未逐本通读，也没有独立复现各书代码；口碑排序与最新版本完整性仍需进一步核验。
