# 对象存储、底层文件系统（BlueStore / Zoned XFS）、POSIX 边界与云网盘官方资料摘录

> Source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html ; https://docs.aws.amazon.com/AmazonS3/latest/userguide/DataDurability.html ; https://docs.aws.amazon.com/AmazonS3/latest/API/API_ListObjectsV2.html ; https://docs.aws.amazon.com/AmazonS3/latest/userguide/mountpoint.html ; https://docs.cloud.google.com/storage/docs/hns-overview.md ; https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blobs-introduction ; https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-pageblob-overview ; https://docs.ceph.com/en/latest/rados/configuration/bluestore-config-ref/ ; https://zonedstorage.io/docs/filesystems ; https://zonedstorage.io/docs/filesystems/xfs ; https://cloud.google.com/blog/products/storage-data-transfer/a-peek-behind-colossus-googles-file-system ; https://status.cloud.google.com/incidents/sNn76nnGui6H9Mp7gxoW ; https://learn.microsoft.com/en-us/compliance/assurance/assurance-sharepoint-onedrive-data-resiliency ; https://learn.microsoft.com/en-us/compliance/assurance/assurance-encryption-for-microsoft-365-services ; https://learn.microsoft.com/en-us/sharepoint/sync-process
> Collected: 2026-12-25
> Published: Multiple (2019-03-12 to 2026-12-16)

## 一、Amazon S3 官方语义、持久性、列举上限与 Mountpoint 边界

### 1. S3 持久性与跨可用区冗余（`DataDurability.html`）

- S3 Standard、S3 Intelligent-Tiering、S3 Standard-IA、S3 Glacier Instant Retrieval、S3 Glacier Flexible Retrieval、S3 Glacier Deep Archive 将对象冗余存储在同一 AWS Region 至少 3 个 Availability Zones（AZ，彼此相隔数公里且均在 `100 km (60 miles)` 以内）的多台设备上，并设计为可承受整个 AZ 丢失；S3 One Zone-IA 存储在单一 AZ 内多台设备上。
- S3 Standard 设计提供 `99.999999999%` durability 与 `99.99%` availability of objects over a given year。

### 2. S3 桶类型、对象模型与一致性（`Welcome.html`）

- 核心模型：Bucket 为对象容器，Object 由数据与 metadata（name-value pairs，含标准 HTTP metadata 与自定义 metadata）组成，通过 `bucket + key + (optional version ID)` 与 HTTP REST API 寻址。
- 4 类 bucket：
  - General purpose buckets：原始扁平命名空间，跨多 AZ 冗余存储。
  - Directory buckets：面向低延迟与数据驻留，按层级目录（前缀）组织，支持单 AZ 的 S3 Express One Zone（single-digit millisecond `PUT`/`GET` latencies）。
  - Table buckets：面向 Apache Iceberg 表格式分析与机器学习负载。
  - Vector buckets：面向向量存储与相似度检索。
- 一致性模型：对新写、覆盖 `PUT` 与 `DELETE` 以及 `HEAD`/tags/ACLs 提供强 read-after-write consistency；单 key 更新原子。**明确限制**："Amazon S3 does not support object locking for concurrent writers. If two PUT requests are simultaneously made to the same key, the request with the latest timestamp wins." 且不支持跨 key 原子更新（"There is no way to make atomic updates across keys"）。

### 3. `ListObjectsV2` 分页上限（`API_ListObjectsV2.html`）

- 每次请求默认最多返回 `1,000` 个对象键（"By default, the action returns up to 1,000 key names. The response might contain fewer keys but will never contain more."），通过 `ContinuationToken` / `NextContinuationToken` 分页，`Prefix` 限定前缀，`Delimiter`（如 `/`）将共享前缀的键折叠为 `CommonPrefixes`。

### 4. Mountpoint for Amazon S3 的 POSIX 限制（`mountpoint.html`）

- 开源 Linux 文件客户端，可读取最大 `50 TB` 文件、列举和读取既有文件及创建新文件。
- 官方原文边界："It cannot modify existing files or delete directories, and it does not support symbolic links or file locking." 若负载需要完整 POSIX 支持，AWS 建议使用 Amazon FSx for Lustre。

---

## 二、GCP Cloud Storage Hierarchical Namespace（`hns-overview.md`）

- 必须在创建 bucket 时启用，建后不可更改，且须同时开启 uniform bucket-level access。
- 能力与对比：提供最高 `8` 倍（"up to 8 times higher"）初始读写 QPS，支持原子文件夹重命名（`RenameFolder`）与独立目录管理。
- 官方明确对比平命名空间（flat namespace）改名代价：flat namespace 改名必须逐个复制对象到目标路径并删除源对象，导致对象创建时间重置，进而影响按年龄触发的生命周期规则；启用 HNS 后重命名仅在文件夹层级完成，保留对象创建时间。
- 限制：文件夹嵌套上限 `50` 层（带 associated managed folder 时上限 `15` 层）；不支持 Bucket Lock、Cross-bucket replication、Object holds、Object-level ACLs、Object Retention Lock、Object Versioning。

---

## 三、Azure Blob Storage 与 Page Blob（`storage-blobs-introduction` & `storage-blob-pageblob-overview`）

- 文档标题：`Introduction to Blob (object) Storage - Azure Storage`（updated_at `2026-05-16`），首句定义："Azure Blob Storage is Microsoft's object storage solution for the cloud. Blob Storage is optimized for storing massive amounts of unstructured data."
- 资源层级：storage account → container → blob（HTTP/HTTPS 访问）。
- 3 种 blob 类型（`storage-blobs-introduction` 与 `storage-blob-pageblob-overview`，后者 updated_at `2026-06-16`）：
  - **Block blobs**：存文本与二进制文件，最高约 `190.7 TiB`。
  - **Append blobs**：按块构成，针对追加操作优化，适合虚拟机日志写入。
  - **Page blobs**：由 `512-byte` 页组成，总大小最高 `8 TiB`（overview 页亦写作 `8 TB`），专为频繁随机读写设计，仅支持 Hot 层。写入须对齐 `512-byte` 边界（`startingOffset % 512 == 0`），单次顺序页写入上限 `4MB`；支持 Lease Blob 写/删锁（15 至 60 秒或无限期）。用于承载 Azure IaaS 虚拟机 VHD 磁盘与 Azure SQL DB 持久化存储。

---

## 四、Ceph BlueStore 裸盘架构（`bluestore-config-ref`）

- 官方原文："BlueStore does not create or mount a conventional file system on devices that it uses; BlueStore reads and writes to the devices directly in a 'raw' fashion."
- 设备分工：
  - `block`（primary device）：整盘、分区或逻辑卷，存放实际对象数据。
  - `block.db`（DB device）：存放嵌入式 **RocksDB** 管理的内部元数据，建议放在更快的 SSD 上，写满后自动溢出回 `block`。
  - `block.wal`（WAL device）：存放内部 write-ahead log；配置 `block.db` 而未单独指定 `block.wal` 时，WAL 与 DB 共存于快速设备。
- 容量建议：混用慢盘（HDD）与快盘（SSD）时，建议 `block.db` 至少为主盘 `block` 容量的 `2.5%`；Squid 之前未开压缩的版本，RGW 对象网关负载建议至少 `4%`（如 1TB `block` 配 40GB `block.db`），RBD 块设备负载通常仅需 `1%` 到 `2%`。

---

## 五、Linux Zoned Storage 与 XFS 原生支持（`zonedstorage.io/docs/filesystems` & `filesystems/xfs`）

- 支持清单：Linux 原生支持 zoned block device（顺序写约束设备，如 Host-Managed SMR 机械盘、NVMe ZNS SSD）的通用文件系统为 **XFS**、**Btrfs**、**F2FS**；另提供将 zone 直接暴露为文件的 `zonefs`。不支持原生 zoned 的文件系统（包括 **ext4**）需搭配 `dm-zoned` device mapper 使用。
- **XFS 原生 zoned 支持演进**：
  - XFS 最初为常规设备的原地覆写设计，自 Linux kernel `6.15` 起引入原生 zoned block device 支持（须启用 `CONFIG_XFS_FS`、`CONFIG_XFS_RT` 并安装 `xfsprogs 6.15+`）。
  - 该支持在 kernel `7.1` 及之前标为 experimental；自 kernel `7.2+` 起不再标为 experimental（官方推荐 `7.2+`）。
- 实现机制与约束：
  - 元数据仍需可随机改写的常规空间（主设备 main device，至少约 `1%` 总容量——多数 SMR 机械盘盘头自带约 1% conventional zones，NVMe ZNS SSD 则需单独常规块设备或常规 namespace）；文件数据默认存入 zoned realtime 设备，每个 realtime group 对应 1 个硬件 zone，以 Zone Append（无原生支持设备走 Linux 块层 Zone Write Plugging 模拟）写入。
  - 当前限制：不支持 persistent preallocations，暂不支持 disk quotas 与 reflink。

---

## 六、Google 基础设施（Colossus / Blob Storage）与 Google Drive 官方披露边界

### 1. Google Cloud 官方博客《Colossus under the hood》（2021-04-20，Dean Hildebrand & Denis Serenyi）

- 链接：`https://cloud.google.com/blog/products/storage-data-transfer/a-peek-behind-colossus-googles-file-system`
- 三大基础设施积木：
  - **Colossus**：集群级文件系统，Google File System（GFS）继任者；明确支撑 YouTube、Drive、Gmail 与 Google Cloud 存储服务（Cloud Storage、Firestore、Cloud SQL、Filestore）。单集群可扩展至 exabytes 级存储与数万台机器（"exabytes of storage and tens of thousands of machines"）。
  - **Spanner**：全局一致、可扩展的关系型数据库；文中写明 Google Cloud 存储服务使用 Spanner 存储访问权限与数据位置元数据（"Spanner stores all the metadata about access permissions and data location"）。
  - **Borg**：可扩展作业调度器。
- Colossus 内部组件：Client library（承担软件 RAID/多种编码以权衡性能与成本）、Curators（横向扩展的控制面元数据服务，文件系统元数据存入 BigTable，使规模较最大 GFS 集群提升 `100x` 以上）、D File Servers（网络附着盘，客户端与 D 服务器直传减少网络跳数）、Custodians（后台盘均衡与 RAID 重建）。底层混用 flash 与 spinning disk：热数据放 flash，冷数据随时间再平衡迁往大容量机械盘。

### 2. Google Cloud Service Health 官方故障报告（2019-03-12，发布 2019-03-14）

- 链接：`https://status.cloud.google.com/incidents/sNn76nnGui6H9Mp7gxoW`
- 原文摘录："User-visible Google services including Gmail, Photos, and Google Drive, which make use of the blob storage service also saw elevated error rates, although (as was the case with GCS) the user impact was greatly reduced by caching and redundancy built into those services."
- 证据边界记录：上述两份官方来源确认 Google Drive 底层文件使用 Google 内部 blob storage service 并依托 Colossus；Google 未在上述官方来源中披露消费版 Google Drive 自身业务目录树与共享权限元数据表的具体数据库选型，外界系统设计网站常见将 Drive 元数据归为 Spanner 或 Bigtable，属未见 Google 官方证实的外部推测。

---

## 七、Microsoft 365（SharePoint Online 与企业版 OneDrive）官方披露与边界

### 1. 数据韧性与双层存储（`assurance-sharepoint-onedrive-data-resiliency`，updated_at `2026-01-27`）

- 适用范围声明："Within Microsoft 365, OneDrive is built on top of the SharePoint file platform."
- 两大核心存储资产：
  - **Blob storage（Azure Storage）**：每个文件同时写入主、备两个 Azure 区域（active/active，任一区域写入失败则整次保存失败），区域内依托 Azure LRS；采用 **Append-Only** 存储（只追加新 blob、绝不改写旧 blob 直至永久删除），保障历史版本完整与防勒索；Azure Blob 删后保留 `14 days` soft delete。
  - **Metadata（Azure SQL Database）**：存文件元数据、Azure Storage 位置、文件级与 blob 级校验和（checksum/hash）及访问密钥；Azure SQL 提供 `14 days` Point in Time Restores（PITR，备份约 `5-10` 分钟节奏同步）。每 `14 days` 运行数据完整性扫描比对 SQL 记录与 Azure Blob。
- 版本与恢复默认值：新建文档库默认保留 `500 versions`（UI 下限 `100 versions`），Files Restore 可回退过去 `30 days` 内任意一秒，回收站保留 `93 days`。

### 2. 分块加密与三层物理隔离（`assurance-encryption-for-microsoft-365-services`，updated_at `2026-12-16`）

- 每个文件按大小切成 1 个或多个 chunks，更新时仅将变更切分为 1 个或多个 update delta chunks；每个 chunk 使用独立 AES `256-bit` 密钥加密（FIPS 140-2 Level 2 验证），作为 blob 随机分散存在多个 Azure 存储账号中。
- 三类组件物理隔离，缺一无法重构与解密：
  1. Azure Blob Store：存加密后的文件碎片与增量。
  2. SharePoint Content Database（Azure SQL Database，启用 TDE 透明数据加密）：存碎片重组清单（map）与已加密的碎片密钥。
  3. 独立 Key Store（选用 Customer Key 时根密钥存 Azure Key Vault）：存主密钥与各 Azure 存储容器访问凭据（读写权限分离的 SAS 签名，每 `60 days` 自动过期，SharePoint farm 不具备容器列举权限）。

### 3. 同步链路（`sync-process`，updated_at `2025-11-17`）

- 使用 Windows Push Notification Services（WNS）推送变更，元数据变更（如重命名、删除）即时发生；非 Office 文件小于 `8 MB` 经单次 HTTPS 内联发送，`8 MB` 及以上按块切分经 BITS 会话逐块传输。
- 证据边界记录：上述 3 份 Microsoft Learn 文档均明确限定于 Microsoft 365（SharePoint Online 与企业版 OneDrive）。消费级个人版 OneDrive 底层实际沿用该架构的范围未查得微软一手官方资料。

---

## 八、通用标准与基础机制口径注记

- **POSIX**：IEEE Std 1003 标准家族名称，全称 **Portable Operating System Interface**，末尾 `X` 致敬 Unix（由 Richard Stallman 提议），规范类 Unix 系统的目录树、原地字节改写、追加写、权限位与文件锁等接口语义。
- **Block Storage（代表 Amazon EBS）与 Object/Blob Storage 差异**：块存储对外暴露固定大小裸块设备供操作系统格式化（如 ext4/XFS/NTFS）与高频随机原地改写；对象/Blob 存储放弃全局目录树与原地改写，面向不可变整体、扁平命名空间与 HTTP 访问，物理盘层适合顺序追加（append-only），可适配大容量 SMR（叠瓦式磁记录）机械盘等顺序写介质。
