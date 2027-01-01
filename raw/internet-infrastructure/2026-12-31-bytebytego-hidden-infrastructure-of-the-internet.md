# ByteByteGo: The Hidden Infrastructure of the Internet 原文摘录与本会话排障机制梳理

> Source: https://blog.bytebytego.com/p/the-hidden-infrastructure-of-the
> Collected: 2027-01-01
> Published: 2026-12-31

## 一、ByteByteGo 原文元数据与访问边界

- 标题：The Hidden Infrastructure of the Internet
- 作者 / 出版方：ByteByteGo（ByteByteGo Newsletter）
- 发布时间：`2026-12-31`（`datePublished: 2026-12-31T16:31:08+00:00`）
- 规范链接：`https://blog.bytebytego.com/p/the-hidden-infrastructure-of-the`（原始 Substack 邮件跳转参数及个人 `token` 已剥离，不入库）
- 访问状态：`isAccessibleForFree: true`，无付费墙截断；正文包含开篇引子、7 个主体章节与 Conclusion，内嵌 7 张静态配图（HTML 中 `alt` 与 `caption` 均为空，本次未下载识图）。

## 二、原文逐节摘录

### 开篇引子

- 两位用户同在纽约（New York）阅读同一新闻网站：一人使用办公室 Wi-Fi，另一人使用移动数据（mobile data）。两部手机解析网站域名后得到相同的 IP 地址，但一人可能连接到旧金山（San Francisco）的服务器，另一人可能连接到迈阿密（Miami）的服务器。
- 软件架构图常用单根箭头连接用户终端与应用服务器，掩盖了背后的网络、物理光缆、路由协议与基础设施。

### 1. How a Browser Finds a Website（DNS 与 TTL）

- 浏览器把可读域名（如 `www.example.com`）转成 IP 地址依赖 DNS（Domain Name System）。
- 本机无缓存时向 recursive resolver（递归解析器，可由 ISP 运营，也可使用 Google Public DNS 等公共服务）发起查询。
- 递归解析器空缓存起步时的层级委托链：先联系 root name server（根域名服务器）→ 指向负责 `.com` 的 top-level domain servers（TLD 服务器）→ 获取负责 `example.com` 的 authoritative name servers（权威域名服务器）信息 → 向权威服务器查得 `www.example.com` 的实际 IP。
- 层级委托允许网站团队变更自身 IP 而无需逐次通知 `.com` 域名服务器运营方。递归解析器不仅缓存最终 IP，也缓存解析路径，后续刷新时常可直接访问权威服务器而跳过中间步骤。
- TTL 迁移算例：假设递归解析器在 `9:55 AM` 学得某地址且 TTL 为 `30` 分钟（30 minutes）；即便网站团队在 `10:00 AM`（原文写 `10 AM`）将服务迁至他处，解析器仍可能继续返回旧地址直到 `10:25 AM`。在切换当下临时调低 TTL 无法缩短解析器里已缓存旧记录的寿命，因此需提前调低 TTL 并等待旧 TTL 过期后再切 IP。

### 2. How Independent Networks Connect（AS、Transit、Peering 与 IXP）

- 互联网由众多独立运营的网络组成（如移动运营商、大学、云厂商），遵循统一路由策略的网络集合称为 autonomous systems（AS，自治系统）。
- 数据以小单位 packets（数据包）传输，每包携带目标 IP；沿途 router（路由器）读取目标 IP 并查表决定转发路径。
- 跨网互联两种方式：
  - **Transit（转接）**：ISP 付费让另一网络代为把流量送往或取自更广的互联网。若同城学生所在 ISP 与大学恰好共用一家托管在境外的上游网络，同城请求也可能绕道出国再回到同城大学楼。
  - **Peering（对等互联）与 IXP（Internet Exchange Point）**：两家网络签约直接交换各自覆盖目的地的流量；与数百家网络分别拉专线成本高、耗时久，IXP 让众多网络把路由器接入共享交换机（switches），一条接入即可与大量网络互联。

### 3. How BGP Chooses a Route Across the Internet（BGP、Prefix、控制面与数据面）

- 网络之间使用 BGP（Border Gateway Protocol）通告可达路径。托管商宣告连续 IP 地址块，称为 prefix，例如 `192.0.1.0/24` 代表从 `192.0.1.0` 到 `192.0.1.255` 的 `256` 个地址。
- 托管商直连的 ISP 向相邻网络转告该 prefix 并附加上自己的 AS 号，远端 ISP 由此学到多条到达同一 prefix 的候选路径，每条路径附带沿途经过的 AS 列表。
- 选路逻辑：优先遵循本地配置、商业协议与运营策略（例如为省成本优先走本地 IXP 的 peer 路由而非付费 transit）；当策略优先级相同时，选经过中间网络数量最少的路径。
- BGP 不是延迟测量工具：单个 AS 就可能跨越大洋，而同城传输可能经过多个 AS。
- 两面分工与收敛：control plane（控制面）提前学习并筛选路由，写入转发表（forwarding table）；data plane（数据面）按转发表逐包查下一跳快速转发。某路径失效时运营商撤回（withdraw）该路由，其他网络重新选路并逐级扩散，称为 convergence（收敛），全网路由器学到变更需要时间。

### 4. Why Undersea Cables Are Important For Application Developers（海底光缆与 RTT）

- BGP 路由看不出数据包的真实物理路径：数百公里陆地光纤、沿海登陆站（coastal landing station）、海底光缆（undersea cable）、对岸登陆站与陆地网络。
- 物理传播速度与算例：光在光纤中传播速度约 `200 km/ms`（原文 `200 kilometers per millisecond`）。两台服务器相距 `6,000 km`（原文 `6000 kilometers`）时，单程传播约 `30 ms`，往返时间（round-trip time，RTT）约 `60 ms`，叠加沿途处理与排队延迟后更高。
- 应用层影响：若业务逻辑对 `6,000 km` 外的数据库连续发起 `3` 次串行查询（后一次依赖前一次结果），仅网络往返即耗约 `180 ms`；在查询逻辑允许的前提下合并为 `1` 次数据库调用可省去 `2` 个完整往返（约 `120 ms`）。
- Conclusion 补充风险：多条路径共享海底光缆也会形成共同单点故障（common points of failure）。

### 5. How Anycast Allows One IP Address to Serve Multiple Locations（Anycast）

- Google Public DNS 使用单一地址 `8.8.8.8`，靠 anycast 在全球多地同时提供同一 IP 服务，避免所有查询回加州单点机房。
- 机制：服务商在旧金山与迈阿密等多地同时宣告指向同一 IP prefix 的 BGP 路由。纽约两用户拿到同一 IP 时，办公室宽带运营商可能直连旧金山，移动运营商可能优先走迈阿密，数据包各自落到对应城市。Anycast 的「最近」取决于优选网络路由，未必是地图距离最近或响应最快。
- 故障切换与边界：旧金山节点异常时，自动健康检查可触发撤回该地 BGP 路由，收敛后新请求切往迈阿密且无需改 DNS。但对进行中的长连接（如下载），若数据包中途转往迈阿密，新节点缺乏原连接上下文，原文措辞为 `"the client may have to go through the reconnection process"`（客户端可能需要触发重连）。

### 6. How a CDN Actually Handles a Request（CDN、PoP 与多级缓存）

- CDN（content delivery network）在多地部署边缘服务器，每处称为 point of presence（PoP）或 edge location。
- 选点方式：
  - 基于 DNS：递归解析器查域名时，CDN 返回预计响应快的节点地址；因查询常来自服务大批用户的递归解析器，CDN 只能依据解析器地址估算用户位置，部分解析器会附带用户 IP 的一部分以提高估算精度。
  - 基于 Anycast，或 DNS 与 Anycast 组合（DNS 选定一组节点共享的地址，再由路由决定落到哪一处）。
- 缓存链路：请求到边缘节点后，若有新鲜副本立即返回（cache hit）；未命中（cache miss）时可能先查更大的区域缓存（regional cache），仍未命中再回源（origin server 或对象存储）拉取，并在缓存规则允许时保存副本供后续请求复用。

### 7. Cloud Regions, Availability Zones and Edge Locations（云区域、可用区与复制权衡）

- 网站可将静态资源铺在 `100s` 级边缘节点，但订阅者地址或票务库存等有状态数据仍需落在云厂商的中心基础设施。
- Cloud Region（地理区域，以 AWS 为例）包含多个 Availability Zones（AZ，可用区）；每个 AZ 由一个或多个拥有独立供电与网络的数据中心构成，降低局部故障同时影响多处的概率，同时彼此距离足够近、通信很快。
- 仅将 Web 服务器部署在两个 AZ 不足以确保高可用：若唯一数据库实例位于故障 AZ，两个 AZ 的 Web 服务都会失去数据访问，因此数据库需跨 AZ 复制。
- 售票系统跨区复制权衡：
  - **异步复制（Asynchronous replication）**：主区在数据复制到备区前即向用户确认订票；若主区在复制追赶窗口内故障，备区可能仍将已售座位显示为可售。
  - **同步复制（Synchronous replication）**：需等备区记录订票数据后再向用户确认成功或失败，每笔售票叠加跨区复制等待；若区际网络链路中断、复制停滞，原文措辞为 `"this rule can prevent new ticket sales"`（即使两边数据库都在运行，该规则也可能挡住新售票）。
  - 选型前需确认业务底线：用户可容忍的额外延迟、售票可暂停时长、业务能否承受丢失已确认订单数据。
- 原文笔误注记：第 7 节同步复制段首写作 `"With synchronous replication across the two regions"`，但紧接同句后半段写回 `"replicated to the other zone"`，且上下文均围绕两个 AZ 之间的售票复制展开，属作者措辞混写。

## 三、本会话机制延伸与排障视野梳理（基于协议机制推断，未在本机实跑验证）

- **物理实体与逻辑规则二分（本会话归纳）**：
  - 物理层仅包含三类实体：陆地与海底光纤网线、沿途路由器与交换机硬件（含 IXP 机房共享交换机）、各地边缘 PoP 与独立供电网络的中心 Region/AZ 机房服务器及硬盘；物理铁律是光速上限（约 `200 km/ms`）与硬件/线路故障。
  - 逻辑层涵盖 DNS 与 TTL、AS 边界与 Transit/Peering 商业协议、BGP 与 Prefix、Anycast 多地共享 IP、CDN 选点与缓存回源策略、数据库同步/异步复制规则。
- **`traceroute` 视野与 7 个环节的排障工具对应（本会话归纳，未实跑）**：
  - `traceroute` 通过将 IP 包 TTL 从 1 逐跳递增、诱发沿途三层路由器返回 `ICMP Time Exceeded`，视野仅覆盖公网三层转发跳点与单跳耗时（对应第 2–5 个环节的公网数据面片段）；进入代理 TUN 或云端防火墙入口后常折叠或显示 `* * *`。
  - 第 1 环节（DNS/TTL）：`traceroute` 看不到；排查用 `dig +trace www.example.com` 看完整委托链，`dig www.example.com +ttlid` 看剩余 TTL 秒数。
  - 第 2 环节（AS/IXP）：`traceroute` 部分可见；配合 `mtr -rwzbc 5 8.8.8.8`（`-z` 显式打印每跳 AS 号）或 `traceroute -A 8.8.8.8` 观察跨网跳点与绕路。
  - 第 3 环节（BGP 选路）：`traceroute` 只看数据面结果，看不到控制面商业策略与备选路由；查 Prefix 与宣告 AS 用 `curl -s "https://stat.ripe.net/data/prefix-overview/data.json?resource=8.8.8.8"`，看多运营商控制面路由表查 BGP Looking Glass（如 `bgp.he.net`）。
  - 第 4 环节（海底光缆与 RTT）：`traceroute -n <host>` 结合 `ping -c 5 <host>` 可测端到端 RTT 并凭相邻两跳延迟突增 `60–150 ms` 间接判断跨海/跨洲段，但看不到具体海缆与登陆站。
  - 第 5 环节（Anycast 落点）：分别在 Wi-Fi 与手机热点下跑 `dig +short CH TXT hostname.bind @1.1.1.1`（或对 `8.8.8.8` 跑 `traceroute`）可直接观测同一 IP 的落点分叉；本机开启代理或 TUN 网卡时看到的可能是代理出口城市的 Anycast 节点，测直连需绕过代理。
  - 第 6 环节（CDN/PoP 缓存）：`traceroute` 看不到；排查用 `curl -sI https://blog.bytebytego.com` 检查 `cf-ray`、`cf-cache-status`、`x-cache`、`age`、`via`、`server` 等 HTTP 响应头判别边缘机房代号与 `HIT`/`MISS`。
  - 第 7 环节（Cloud Region/AZ 数据库复制）：公网 `traceroute` 不可见（常呈 `* * *`）；排查依赖数据库自身复制视图（如 PostgreSQL 查询 `pg_stat_replication` 的 `client_addr`、`state`、`sync_state`、`replay_lag`，MySQL 执行 `SHOW REPLICA STATUS`）、应用延迟监控与云健康面板。
