# 对象存储底层机制、POSIX 边界与消费级网盘架构

> Sources: AWS Documentation; Microsoft Learn, 2025-11-17 to 2026-12-16; Google Cloud Documentation & Blog, 2019-03-12 to 2021-04-20; Ceph Documentation; Zoned Storage Documentation, 2026
> Raw: [对象存储、底层文件系统（BlueStore / Zoned XFS）、POSIX 边界与云网盘官方资料摘录](../../raw/database-storage/2026-12-25-object-storage-fs-zoned-and-cloud-drives.md)
> Updated: 2026-12-25

## Overview

对象存储（例如 Amazon S3、Google Cloud Storage、Azure Blob Storage）与块存储、文件存储以及传统数据库在最底层共享相同的物理介质，但上层立下的读写约束完全不同。对象存储主动放弃全局目录树、文件锁与原地字节改写，以不可变整体、扁平命名空间和无状态 HTTP 协议换取跨机房超高持久性、低成本介质适配、全网并发直连与存算分开。本文依据 AWS、Microsoft Learn、Google Cloud、Ceph 与 Zoned Storage 官方文档，辨析 Blob、Object 与 Block 三类概念，梳理物理盘与文件系统层真相、POSIX 用户面差异，以及 Google Drive 与 Microsoft OneDrive 的底层架构与公开证据边界。

## Blob Storage、Object Storage 与 Block Storage 辨析

在主流云产品层面，**Blob Storage** 与 **Object Storage** 基本指向同一类非结构化对象存储，名称侧重略有区别；**Block Storage** 则是完全不同的另一类存储。

| 类别 | 知名代表产品 | 核心模型与数据形态 | 是否支持原地改写中间字节 | 常见使用场景 |
| --- | --- | --- | --- | --- |
| Blob Storage | Azure Blob Storage | 无结构的二进制大对象（Binary Large Object），Microsoft 文档直称其为云对象存储方案 | 主力 Block blobs（最高约 `190.7 TiB`）不支持；Append blobs 专做追加；Page blobs 按 `512-byte` 页支持随机读写（最高 `8 TiB` / `8 TB`） | 存图片视频、备份归档、日志追加；Page blobs 专供 Azure IaaS VHD 磁盘与 Azure SQL DB 底层存储 |
| Object Storage | Amazon S3 | 扁平 Bucket + 唯一 Key + 不可变对象字节 + 自定义 metadata，全程 HTTP REST 存取 | 通用桶不支持原地局部改写，按整份 `PUT` 覆盖 | 全网静态资源分发、冷备份、数据湖与 AI 训练语料仓库 |
| Block Storage | Amazon EBS | 固定大小的裸磁盘块，无文件名与自定义 metadata，不暴露 HTTP 接口 | 支持低延迟高频随机原地改写 | 挂载到云服务器作系统盘，或承载自建 PostgreSQL/MySQL 等数据库磁盘 |

Azure Page Blobs 是一项常被混淆的特例：它虽然挂在 Azure Blob Storage 名下并通过 REST API 暴露，但由 `512-byte` 页组成（写入须对齐 `512-byte` 边界，单次顺序写上限 `4MB`，支持 15 至 60 秒或无限期 Lease 锁，仅支持 Hot 层），本质上是在对象服务内部为随机读写磁盘镜像开辟的专用页形态。

## 对象存储的底层本质与三项核心能力

块存储允许操作系统原地改写中间任意几 KB，容量绑定于预划磁盘且默认挂单机；共享文件存储（如 NFS、EFS）虽支持多机并发，但所有读写与改名都要穿过全局目录树并协调文件锁；传统数据库则把昂贵的内存缓冲和高速磁盘留给逐行索引与事务。

对象存储把每份数据定为不可变整体，放入无全局锁的扁平空间并通过 HTTP 服务，解锁了三项核心能力：

1. **跨可用区超高持久性与成本分层**：对象写完不再原地局部改写，后台可以低成本做跨可用区冗余或纠删码切片并定期校验和巡检。以 Amazon S3 Standard 为例，官方将对象冗余存储在同一 AWS Region 至少 3 个 Availability Zones（相隔数公里且均在 `100 km (60 miles)` 以内），设计达到 `99.999999999%` durability 与 `99.99%` availability，可承受整个 AZ 丢失；同时支持按访问频次自动迁移至更低成本存储层。
2. **公网海量客户端并发直传直下**：对象存储原生走 HTTP/HTTPS，业务服务器只需签发限时授权链接，客户端即可直接上传下载大文件或经 CDN 分发，大流量绕开业务服务器带宽与内存。
3. **存算分开的数据湖底座**：读取支持按字节区间拉取切片，分析引擎或 AI 训练任务可以临时拉起大批计算节点并行直读对象存储中的大文件，算完释放计算节点，海量数据留在低价对象层（S3 如今也针对性扩展出了 General purpose、Directory、Table、Vector 4 类 bucket）。

## 物理磁盘层与文件系统（FS）层真相

四类存储最底层都是物理介质（SSD、机械盘 HDD，冷归档层可用磁带库），没有特殊物理介质；差距来自写入姿势、介质价位与是否经过通用 Linux 文件系统：

- **写入姿势与廉价介质适配**：数据库与块存储产生高频随机小改写，机械盘寻道与闪存写放大迫使底层选用高速企业级 SSD。对象存储整块顺序追加（append-only）、删除时标记元数据后整块回收，因此能顺畅适配大容量 SMR（叠瓦式磁记录）机械盘等顺序写低价介质（SMR 磁道叠压，顺序写快而原地改写中间扇区会破坏邻道）。
- **四类存储在存储节点底层的文件系统形态**：
  - **传统数据库（PostgreSQL、MySQL）**：绝大多数跑在普通 Linux XFS 或 ext4 上，常通过 Direct IO（`O_DIRECT`）绕开系统页面缓存；仅少数重型商业库（如 Oracle ASM）直接接管裸盘。
  - **文件存储（NFS、AWS EFS、CephFS、Lustre）**：小规模单机 NFS 底层为 ext4 / XFS / ZFS；超大规模分布式文件存储分成独立元数据服务与底层对象或块存储引擎，仅对外模拟 POSIX 接口。
  - **云块存储（AWS EBS、GCP Persistent Disk）**：用户在云服务器内自行在逻辑盘上格式化 ext4 / XFS；云端存储节点底层运行专用分布式块引擎直管裸盘切片与块映射表。
  - **对象存储（Ceph BlueStore、MinIO 与各大云厂）**：轻量自建（如 MinIO、早期 Ceph FileStore）常用 XFS；超大规模引擎则倾向于彻底拿掉通用 Linux 文件系统，消除双重日志写放大与海量小对象 inode 及目录树开销。以 **Ceph BlueStore** 官方架构为例，它不在设备上创建或挂载常规文件系统，直接以 raw 方式读写 `block` 裸盘，同时将内部元数据交由嵌入式 **RocksDB** 放在高速 SSD 设备 `block.db`（及可选 `block.wal`）上；混用慢盘与快盘时官方建议 `block.db` 至少占 `block` 容量的 `2.5%`（Squid 之前未开压缩的 RGW 场景建议 `4%`，RBD 场景通常 `1%` 到 `2%`）。

### Linux 通用文件系统对 Zoned / SMR 设备的最新支持状态

对照 Zoned Storage 官方文档，过去认为通用 Linux 文件系统普遍无法直接管理 SMR zoned 区域的说法对 XFS 已过时：

- **原生支持清单**：Linux 原生支持 zoned block device（Host-Managed SMR 机械盘、NVMe ZNS SSD）的通用文件系统包括 **XFS**、**Btrfs** 与 **F2FS**（另提供把 zone 暴露成文件的 `zonefs`）。
- **ext4 现状**：仍无原生 zoned 支持，需额外叠加 `dm-zoned` 映射层。
- **XFS 演进与约束**：XFS 自 Linux kernel `6.15` 起引入原生 zoned 支持（需开启 `CONFIG_XFS_FS`、`CONFIG_XFS_RT` 与 `xfsprogs 6.15+`），到 kernel `7.1` 标为 experimental，自 kernel `7.2+` 起正式转为稳定支持。其实现依托 realtime device 机制，每个 realtime group 对应 1 个物理盘 zone 并以 Zone Append 顺序写文件数据，但随机改写的元数据仍须存放在至少约 `1%` 容量的常规可写区域（SMR 盘头 conventional zones 或独立常规盘）上，且当前不支持 persistent preallocations、disk quotas 与 reflink。

## POSIX 语义与 S3 / GCP Bucket 的用户面反差

**POSIX** 全称 **Portable Operating System Interface**（IEEE Std 1003 标准家族），末尾 **X** 致敬 Unix（由 Richard Stallman 提议）。在存储领域，POSIX 机制指层级目录树、原子文件夹重命名、任意位置改写、末尾追加、权限位与文件锁。

虽然云控制台展示了文件夹图标、CLI 模仿 Linux 命令，但默认对象存储 bucket 在用户面存在 4 项根本反差：

1. **改文件夹名并非原子指针修改**：在平命名空间（flat namespace）bucket 里，重命名“文件夹”实际是逐个复制全部对象到新前缀再删除旧对象，既慢且重置对象创建时间（影响按年龄触发的生命周期规则）。GCP Cloud Storage 提供建桶时可选开启的 **Hierarchical Namespace（HNS）** 弥补此缺口，提供最高 `8` 倍初始 QPS 与原子 `RenameFolder`，但嵌套上限 `50` 层（带 associated managed folder 时 `15` 层），且不支持 Object Versioning、Cross-bucket replication、Bucket Lock 与 Object-level ACLs 等特性。
2. **无独立空目录**：默认平命名空间没有真实目录节点，删光前缀下全部对象后目录即消失；控制台“新建文件夹”只是写入 `/` 结尾的空占位对象。
3. **不支持局部修改与并发写锁**：Amazon S3 提供强 read-after-write 一致性与单 key 原子覆盖，但明确不支持并发写者对象锁（并发 `PUT` 同一 key 遵循 last-writer-wins），也不支持跨 key 原子更新。
4. **列目录为分页前缀扫描，FUSE 亦仅局部兼容**：S3 `ListObjectsV2` 默认单次最多返回 `1,000` 个键，靠 `ContinuationToken` 分页并通过 `Delimiter`（`/`）折叠 `CommonPrefixes`。即便挂载 **Mountpoint for Amazon S3**（支持读最大 `50 TB` 文件与新建文件），官方文档仍明确指出其不支持修改既有文件、不支持删除目录、不支持 symbolic links 与 file locking，完整 POSIX 负载需改用 Amazon FSx for Lustre。

## 消费级网盘如何包装出文件夹体验：Google Drive 与 Microsoft OneDrive

Google Drive 与 Microsoft OneDrive 能在对象存储之上提供空文件夹、瞬间重命名与增量同步，核心架构是把元数据账本（目录树、权限与分块清单）交给数据库，把文件内容切片以只追加、不可变方式存进底层对象与 Blob 存储。重命名含海量文件的文件夹仅改数据库元数据记录，底层文件切片零搬迁。

### 1. Google Drive（官方证实边界 vs 外部推测）

- **官方已证实**：
  - Google Cloud 服务健康通告（2019-03-12 故障报告）明确指出 Gmail、Photos、Google Drive 与 Google Cloud Storage 共用 Google 内部 blob storage service。
  - Google Cloud 官方博客（2021-04-20）确认 Colossus（GFS 继任者，单集群可达 exabytes 与数万台机器）同时支撑 YouTube、Drive、Gmail 与 Google Cloud 存储服务；Colossus 内部由 Client library（客户端编码与 RAID）、Curators（控制面元数据存入 BigTable，规模超最大 GFS 集群 `100x` 以上）、D File Servers（网络附着盘）与 Custodians（后台均衡与重建）组成，底层混用 flash 与 spinning disk 并将冷数据迁至大容量机械盘。
- **未见官方证实的边界**：上述博客说明 Google Cloud 存储服务（Cloud Storage、Firestore、Cloud SQL、Filestore）由 Borg 调度、Spanner 存访问权限与数据位置元数据，但并未披露消费版 Google Drive 自身业务目录与权限元数据表的具体数据库选型；外界系统设计网站常见将 Google Drive 元数据归为 Spanner 或 Bigtable，属未见 Google 官方确认的外部推测。

### 2. Microsoft OneDrive（Microsoft 365 官方证实 vs 消费级个人版边界）

- **官方已证实（限定于 Microsoft 365：SharePoint Online 与企业版 OneDrive）**：
  - **双存储分工**：Microsoft Learn 明确记录 OneDrive 建在 SharePoint 文件平台上。用户文件内容经切片存入 **Azure Storage（Azure Blob Storage）**，双 Azure 区域 active/active 同步写（任一区域失败则保存失败，区域内靠 Azure LRS），采用 **Append-Only** 不可变写并配 `14 days` soft delete；文件元数据、位置、文件级与 blob 级校验和存于 **Azure SQL Database**（启用 TDE、`14 days` PITR 备份，每 `5-10` 分钟同步备份，每 `14 days` 跑全站完整性扫描）。新建文档库默认 `500 versions`（UI 下限 `100 versions`）、`30 days` Files Restore、`93 days` 回收站。
  - **逐块加密与三层物理隔离**：文件及更新增量（update deltas）按块切分，每块用独立 AES `256-bit` 密钥（FIPS 140-2 Level 2）加密后随机散存多个 Azure 存储账号。Azure Blob Store、SharePoint Content Database 与独立 Key Store 三者物理隔离，缺失任一层均无法解密或重组文件；容器访问使用读写分离的 SAS 凭据，每 `60 days` 自动过期且 SharePoint farm 无列举权限。
  - **同步机制**：采用 WNS 推送变更（元数据改名或删除即时生效）；非 Office 文件小于 `8 MB` 经单次 HTTPS 发送，`8 MB` 及以上按块切分经 BITS 传输。
- **尚未核实的边界**：微软上述一手架构文档明确限定于 Microsoft 365（SharePoint Online 与企业版 OneDrive）。消费级个人版 OneDrive 底层实际沿用上述企业版实现的范围，目前未查得微软一手官方资料核实。

## See Also

- [数据库形态、访问模式与多存储同步边界](database-shapes-and-access-patterns.md)
