# ByteByteGo: The Different Database Shapes and Why They Exist & DB-Engines 2026-12 分类排名核验

> Source: https://blog.bytebytego.com/p/the-different-database-shapes-and ; https://db-engines.com/en/ranking/object+oriented+dbms ; https://db-engines.com/en/ranking/vector+dbms
> Collected: 2026-12-25
> Published: 2026-12-24

## 一、ByteByteGo 原文摘录与配图实读

- 标题：The Different Database Shapes and Why They Exist
- 作者 / 出版方：ByteByteGo（ByteByteGo Newsletter）
- 发布日期：2026-12-24（`datePublished: 2026-12-24T16:30:54+00:00`）
- 规范链接：`https://blog.bytebytego.com/p/the-different-database-shapes-and`（原始邮件跳转参数已剥离）
- 访问状态：`isAccessibleForFree: true`，当日由 Google Antigravity 赞助免费开放（原价 `$150/year`），正文 15,440 字符完整无截断，0 脚注，0 评论，包含 7 张配图（HTML 中 `alt` 与 `caption` 均为空，已逐张实读）。

### 1. 开篇与索引权衡（When Do You Need an Index?）

- 音乐 App 教学算例：10 million playlists（1000 万份歌单），按歌单存储有序 song ID 列表；当唱片公司下架某首歌、需通知所有收录该歌曲的听众时，无索引需扫描全部 10 million lists。
- 反向查找（song → playlists）即索引（index）：节省读开销，但增加写开销、占用存储空间，每次增删记录都需更新。
- 决定是否建索引的核心是 **access pattern**（请求到达时已知条件、期望返回内容、请求频次、延迟容忍度以及写入频次）：
  - 一年只下架一次可采用 overnight scan；
  - 若每张歌曲页都展示收录歌单，则需常备索引；
  - 直播活动期间数千人同时编辑共享歌单会让索引写入非常繁忙。
- 对标签的评价：SQL 是查询与修改数据的语言，NoSQL 把工作机制迥异的系统归为一类，两者都不能说明业务访问需求。数据库类型指“如何组织数据，以及该布局让哪些操作变容易”。

### 2. 关系型 vs 文档型（When Should Two Data Points Live Together?）

- 场景：客户从 New York 搬到 San Francisco，客户记录里的地址更新，但去年开出的 invoice 账单地址不应随之改变。
- 关系型数据库（Relational database）：以表表示事实，通过 ID 与 join 关联数据，让开发者独立于物理存储布局工作，并由数据库执行外键约束与跨表事务（invoice 与 line items 同成同败）。若每次打印发票都 join 当前客户地址，历史发票会错误显示新地址。
- 文档数据库（Document database）：将嵌套字段与列表（账单地址、商品、数量、当时价格、可选配送说明）存于单条 invoice document，一次操作取全且仍可按字段查询。部分文档库支持单文档原子写，跨文档事务通常成本更高；若把客户当前手机号复制到每张发票，修改手机号时需更新数百份副本。
- 核心建模问题：关系表同样可保存发票地址快照；关键判断在于“两个今天恰好相等的值，是否应当始终同步变化”。

### 3. 键值存储与对象存储（When is a Key Enough）

- 键值数据库（Key-value database）：短链场景，已知短码（如 `k7p`）查目标 URL，分布式键值库可按 key 路由到对应节点并分散存储。
  - 局限 1：域名埋在 value 中，查询指向某域名的全部链接在无索引时需全量扫描。
  - 局限 2：爆款短链（viral link）导致热点 key，即使将一百万个 key 均匀分布也无法分摊单个热门 key 的流量。
  - 局限 3：读一致性（read consistency）——作者修改目标地址后立即点击，默认读可能短暂返回旧值，需按需请求强一致读；单独提取域名建立的 global secondary index 通常仅提供 eventual consistency，网络同步期间会滞后。
- 对象存储（Object storage）：视频点播场景按 key 存大文件内容与 metadata，并可将旧录像迁移至更便宜的存储层；提供 strong read-after-write consistency（上传成功后立即可读）。但若应用在上传完成后、写入独立目录库前崩溃，该录像无法被发现，需通过定期巡检补发或清理未登记文件。

### 4. 宽列数据库与 Quorum（What If One Key Leads to Millions of Records）

- 聊天场景：20 messages 小群把对话存在单个 channel ID 下很方便，但从 5 years 历史中仅读最新 50 messages 时，需要定位对话后读取有序小切片。
- 宽列数据库（Wide-column database）：源自跨机器分布超大表的需求；同一表中有的行仅有几列、有的行有数千列，相关列归属 column family，未用列不占空间。
  - partition key 决定哪些行聚在一起以及由哪些机器存储；clustering columns 决定分区内行顺序。
  - 活跃频道最新分区仍可能过载形成 hot partition；跨所有频道按作者查消息，往往需建第二张按作者组织的表并双写。
- 副本与 Quorum：以 3 replicas（three replicas）为例：
  - `W = 1, R = 1`：写入 1 个副本确认即成功，读请求命中其他副本可能读到旧值 `v1`。
  - `W = 2, R = 2`（quorum）：读写各等 2 份响应，确保至少 1 个接受写入的副本参与读取，从而看到新值 `v2`；代价是仅剩 1 个副本可达时请求失败，可用性下降。

### 5. 时序数据库（The Spike Inside an Average Case）

- 工厂场景：1K sensors（1000 个传感器）每秒上报 1 次，每天产生 86.4 million readings a day（8640 万条读数），而月度图表仅能容纳几百个点。
- 时序数据库（Time-series database）：面向持续写入流与时间区间查询（例如每台电机每小时峰值温度变化）；查前一天可跳过上月数据块，提前算好小时级汇总并配合 retention policy 淘汰明细。
- 两个核心工程坑：
  - 均值掩盖尖峰：传感器 59 seconds 记录 20°C、1 second（one second）飙升至 80°C，该分钟 average 仅 21°C，单留均值会丢失过热事件；同时保留 maximum 可留住 80°C 尖峰证据，但仍丢失精确发生秒数。
  - 采集时间与到达时间错位：断网传感器在 10:12 才补发 10:03 的读数，原始点可安全入库，但图表仍显示过时的最大值；系统需决定迟到读数回溯重算多远的历史汇总。

### 6. 对象数据库与图数据库（Tracing a Faulty Item Using Database Queries）

- 故障追溯场景：定位过热源头为缺陷轴承（faulty bearing），供应商召回时需反查所有多层嵌套包含该轴承的成品。
- 对象数据库（Object database）：在面向对象设计应用里，泵对象引用电机对象、电机引用轴承对象，多个设计可共用同一电机规格；对象数据库直接保存类实例与引用，重开设计图免去翻译成关系表的过程，但顺着引用向下查容易、反向查难。
- 图数据库（Graph database）：以节点表示零件与产品、以关系表示“contains”连接；从轴承出发沿入边遍历直至成品，同时解释每款产品进召回名单的路径原因。关系型数据库可用递归查询实现，但高频常规探路时图数据库更合适。
- 查询设计陷阱：若某产品在 12 places（twelve places）用到该轴承，按全部路径返回会吐出 12 条结果，而召回团队只需要 1 条去重成品记录。

### 7. 全文搜索与向量数据库（Searching by Words and Meaning）

- 客服搜索场景：用户输入 “my headphones keep cutting out”，目标帮助文档标题为 “Troubleshooting intermittent Bluetooth audio”。
- 全文搜索引擎（Full-text search engine）：将文章分词建 inverted index（与开篇 song → playlists 同理），结合词项在语料中的稀有度排序（仅在少数文章出现的词比普遍出现的词更有区分度）。
- 向量数据库（Vector database）：通过 embedding model 将文本段落转为数值向量，语义相近的段落位置靠近，从而跨措辞命中蓝牙故障文档。文档编辑后须同步更新向量。
- 近似检索权衡：为省时采用近似检索可能漏掉最相近结果；以精确前 10 结果为基准对比近似前 10 结果，命中 8 个即 80% recall at 10（`80%` / `recall@10`）；检查更多候选可提升召回率但增加耗时。

### 8. 何时值得运行第二套数据库（When Is a Second Database Worth Running?）

- 多存储并存（polyglot persistence）：单产品往往已支持多种模型；每多一套数据库都会增加监控、升级、故障恢复与双系统同步成本，少数带可选字段的发票不值得单开一套文档库。
- 招聘网站演进示例：起步将职位发布与搜索均放入单一关系型数据库；搜索变慢先查查询、补索引、拿真实流量测试；仅当早高峰搜索拖慢职位发布且测试证实独立搜索能解决瓶颈时，再引入第二套系统。
- 双系统同步关键设计：
  - 官方状态权威（source of truth）：关系型数据库保留职位开放状态；搜索结果允许短暂显示已关闭职位，但应用在接受求职提交的事务内去主库核验状态。
  - **Transactional Outbox** 模式：解决主库写入关闭状态后、更新搜索引擎前应用崩溃导致已关职位长期滞留搜索结果的问题。在同一数据库事务中同时写入状态变更与待发送事件记录，提交后由后台 worker 拉取待发记录并重试投递。
  - 版本号防乱序与可观测演练：每次变更递增编号，搜索侧仅应用更新版本，防止延迟送达的旧事件重新打开已关闭职位；同时监控搜索滞后程度、演练重建索引，并在测试环境验证关停搜索 1 小时后雇主是否仍能关闭职位以及恢复追平耗时。

### 9. 7 张配图人工实读记录

- **Figure 1**（`Key Database Types and Their Uses`）：后文 6 张单图的合集总览。
- **Figure 2**（`A Reverse Index: From Song to Playlists`）：`Song S7 withdrawn` → 查索引 `song -> playlists`（`S1 -> A`、`S3 -> A, C`、`S7 -> A, B`、`S9 -> C`）直接通知 `Playlist A` 与 `Playlist B`；无索引则需打开全部 `10M playlists`；标注 `Every add / remove updates it too`。
- **Figure 3**（`Wide-Column: Partition by Channel + Time Window`）：Partition Key 采用频道加周组合键 `#ch42 · week 48`（Node 1）、`#ch42 · week 49`（Node 2）、`#ch42 · week 50`（Node 3），分区内 Clustering 按 `newest ID first` 排序，`read newest -> older`；`#ch42 · week 50` 标注为 `Hot Partition`。
- **Figure 4**（`Quorum Reads and Writes Across Three Replicas`）：左图 `W = 1 · R = 1`，`write v2` 写 1 节点、`read` 读另一节点返回旧 `v1`；右图 `W = 2 · R = 2 (quorum)`，中间节点形成 `overlap`，`read sees new v2`。
- **Figure 5**（`Rollups: An Average Can Hide the Spike`）：`RAW · 60 READINGS`（0s–60s，59s 为 20°、1s 尖峰为 80°），`1-min rollup` 后 `AVERAGE 21 °C (spike lost)`，`MAXIMUM 80 °C (spike kept · exact second lost)`。
- **Figure 6**（`Graph Recall: From One Bearing to Every Product`）：4 层结构 `PART`（`Bearing B-17 recalled`）← `COMPONENT`（`Motor M2`、`Motor M5`）← `ASSEMBLY`（`Fan F3`、`Pump P1`、`Compressor C4`）← `PRODUCT`（`Air unit Y`、`Cooler X`、`Fridge Z`），反向遍历标出 `Cooler X` 经 `Pump P1` 同时经过 `Motor M2` 与 `Motor M5` 有 `2 paths`。
- **Figure 7**（`Transactional Outbox: Keeping Search in Sync`）：角色为 `Employer`、`App`、`PostgreSQL`、`Worker`、`Search`。`Employer` 发 `close job` 给 `App`；`App` 在 `ONE TRANSACTION` 内向 `PostgreSQL` 同写 `vacancy: closed, v7` 与 `outbox: event v7` 并 `commit`；标注 `crash here? the event is already saved`；`Worker` `fetch pending`、向 `Search` 发 `upsert job v7`（`retry`，规则 `apply if v7 > current`），完成后 `mark sent`。

---

## 二、DB-Engines 2026 年 12 月分类排名直读摘录

采集方式：2026-12-25 通过 `read` 工具渲染直读 DB-Engines 官方页面（本机直连 Python/curl 遇 SSL 中间证书链错误 `curl rc=60`，改用渲染读取成功获取完整榜单）。

### 1. Object Oriented DBMS（22 systems, December 2026）

来源：`https://db-engines.com/en/ranking/object+oriented+dbms`

- Rank 1：`InterSystems IRIS`（Multi-model：Document store / Key-value store / Object oriented DBMS / Relational DBMS），Score `2.22`（Dec 2026）
- Rank 2：`GridGain`（Multi-model：Columnar / Key-value store / Object oriented DBMS / Relational DBMS），Score `1.37`
- Rank 3：`Actian NoSQL Database`（Object oriented），Score `1.25`
- Rank 4：`ObjectBox`（Multi-model：Object oriented DBMS / Vector DBMS / Time Series DBMS），Score `1.18`
- Rank 5：`Db4o`（Object oriented），Score `1.14`

### 2. Vector DBMS（27 systems, December 2026）

来源：`https://db-engines.com/en/ranking/vector+dbms`

- Rank 1：`Elasticsearch`（Multi-model：Search engine / Vector DBMS / Document store / Spatial DBMS），Score `87.83`（Dec 2026）
- Rank 2：`OpenSearch`（Multi-model：Search engine / Vector DBMS），Score `22.60`
- Rank 3：`Couchbase`（Multi-model：Document store / Vector DBMS / Key-value store 等），Score `10.53`
- Rank 4（纯 Vector DBMS 第 1）：`Pinecone`（Vector），Score `9.10`
- Rank 5（纯 Vector DBMS 第 2）：`Milvus`（Vector），Score `7.93`
- Rank 6：`Kdb`（Multi-model：Time Series DBMS / Vector DBMS / Relational DBMS），Score `7.69`
- Rank 7：`Qdrant`（Vector），Score `7.03`
- Rank 8：`Weaviate`（Vector），Score `4.71`
