# 家庭 Wi-Fi 与光猫诊断会话实测记录（2026-12-06）

> Source: 本会话只读实测记录（WSL2 + Windows 侧命令、光猫管理接口、curl 吞吐测试）
> Collected: 2026-12-06
> Published: 2026-12-06

## 测量环境

- Windows 11 + WSL2（mirrored 网络模式），WSL 内可调用 powershell.exe 读取 Windows 侧状态。
- 无线网卡：Intel Wi-Fi 6E AX211，2×2。
- 默认出口处于本机 TUN 代理：Clash Verge + Mihomo，Fake-IP 段 198.18.0.0/15；Windows 默认路由 0.0.0.0/0 指向 198.18.0.2；局域网 192.168.1.0/24 直连物理 WLAN。
- WSL 的 eth1 与 Windows WLAN 共享同一 MAC（记为 `<WLAN-MAC>`），MTU 1400；eth0 MTU 1500；tailscale0 存在，MTU 1280。
- 网关（光猫）：192.168.1.1，LAN 内无第二台路由设备，无家内双层 NAT。
- 互联网接入：中国移动 GPON 光纤到户。

## 1. 射频层

连接信息（2.4GHz，切频段前）：

- SSID `<SSID-24G>`，802.11ax，信道 6，频宽 20MHz，RSSI -26 dBm，信号 99%，收发协商速率 287 / 287 Mbps。
- 周边扫描共 17 个可见网络，其中 2.4GHz 占 10 个；信道 6 上同时存在 3 个 BSSID（含本网自身），另有信道 3、4、5 的强信号邻频重叠；本网频道利用率 35%。
- 同路由器 5GHz `<SSID-5G>` 在信道 40，信号 94%，频道利用率 0%，仅 1 台设备连接。双频合一（Band Steering）关闭。
- 网卡侧：Auto SMPS 省电开启，Packet Coalescing 开启；物理网卡收包错误 0；Mihomo 累计收包错误 32。

切 5GHz 后：

- 信道 40，160MHz，802.11ax，RSSI -38 dBm，信号 95%，收发协商速率 2402 / 2042 Mbps。

## 2. 空载延迟（纯 IP，不用域名）

2.4GHz 期间（30 包）：

- 网关 192.168.1.1：平均 3.20 ms，最大 16 ms，丢包 0。
- 223.5.5.5：平均 28.13 ms，最大 49 ms，丢包 0。
- 119.29.29.29：平均 32 ms，最大 62 ms，丢包 0。
- 公网延迟标准差 6.5–6.9 ms，约为网关侧（3.2–3.7 ms）的两倍。
- Windows 事件日志：最近 24 小时无断连、无漫游事件。
- IPv6：设备有全局地址，但 Windows 与 WSL 都没有 ::/0 默认路由。

切 5GHz 后：

- 网关空载平均 2 ms。
- 公网（223.5.5.5）空载平均 30 ms。

TUN 开启时 tracert 的第 1 跳直接到达目标，中间跳被折叠，不能用于定位光猫/运营商链路。

## 3. DNS 链路

- 默认解析链路：WSL `/etc/resolv.conf` 指向 10.255.255.254 → Windows 首选 DNS（Mihomo 虚拟网卡 198.18.0.2）→ 返回 198.18.0.0/15 Fake-IP，耗时 0–4 ms。
- 显式 `dig @223.5.5.5`、`dig @119.29.29.29` 同样被劫持：返回 198.18.3.42，Query time 0 ms。
- 只有直连 `dig @192.168.1.1` 得到真实应答：存在的国内域名缓存命中 28–32 ms；随机不存在的子域名回源 76–120 ms，返回 NXDOMAIN 或真实地址。
- 光猫 WAN 侧 DNS：223.5.5.5、180.76.76.76。

## 4. 吞吐与缓冲膨胀

2.4GHz 期间：

- 单流 curl 下载：91.6–94.7 Mbps。
- 三流并发：应用层 183–189 Mbps，Windows 物理网卡接收 185.9 Mbps（约为 287 Mbps 协商速率的 64.8%）。
- 空载网关延迟 2.2 ms；三流下载期间网关 ping 平均 44.35 ms、最大 106 ms。
- 上行经香港节点：约 15 Mbps；物理发送字节比应用层多 74%。

切 5GHz 后：

- 三流并发下载 223 Mbps。
- 三流下载期间网关 ping 平均 2 ms、最大 6 ms。

## 5. 光猫（FiberHome HG6045F3，中国移动定制）

设备信息：

- 型号 HG6045F3；硬件版本 WKE2.094.476；软件版本 RP02M0。
- 接入：GPON，对端 OLT 为华为。
- 管理页：`http://192.168.1.1`（HTTP，非 HTTPS），中国移动定制前端。
- 普通账号权限；凭据经用户临时提供，仅存在于本次会话内存，未写入任何文件。

WAN：

- 光猫自身 PPPoE 拨号，VLAN 41，连接名形式 `2_INTERNET_R_VID_41`，状态 Connected，MTU 1492。
- WAN 地址为运营商私网：`<WAN-IP>`，网关 `<WAN-GW>`（属运营商上游 NAT，无公网 IP）。
- PPPoE 账号 `<PPPOE-ACCOUNT>`（密码从未进入任何文件）。

IPv6：

- `IPv6ConnStatus: Connecting`；`IPv6Prefix: NULL`；前缀委托（PD）关闭。光猫未取得 IPv6 前缀，这是终端侧“有地址、无默认路由”的根因。

光功率（PON 模块）：

- 发送 2.38 dBm；接收 -25.09 dBm。
- 接收参考窗口 -8 至 -27 dBm（通用 GPON 工程范围，非本机模块规格实测）：高于 -8 可能过载，低于 -27 可能丢包掉线；当前距下限约 1.9 dB，判定阈值以设备规格为准。
- 六次重复采样（间隔 10 秒，22:16–22:17）：接收功率六次均为 -25.086383 dBm；发送 2.415–2.494 dBm；模块温度 38.66–39.32 °C；供电 3.251–3.256 V。

Wi-Fi 配置：

- 2.4GHz 信道 6；5GHz 信道 40，160MHz；双频合一关闭。
- 加密 WPA/WPA2，TKIP+AES 混合。

区域与管理平台：

- 固件 `area_code` 返回 `Shanxi`；TR-069 ACS 地址为 `itms.netyiyang.com`（另一省份平台）。两者不一致，说明设备可能为跨省调拨；该字段不能作为用户实际所在地的证据，实际地区应以关闭代理后的真实出口 IP 为准。

## 6. 光猫管理接口（本次使用）

登录流程：

1. `GET http://192.168.1.1/cgi-bin/ajax?ajaxmethod=get_login_user` → 返回 `{"sessionid": "..."}`，同时下发 cookie。
2. `POST http://192.168.1.1/cgi-bin/ajax`，表单字段：`ajaxmethod=do_login`、`username=<普通账号>`、`password=<base64 编码后的密码>`、`page=1`、`sessionid=<上一步>`。
3. 成功后复用 cookie 调用各 `ajaxmethod`；失败返回 `login_result` 非 0（本次观察到 4 表示用户名或密码不正确）。
4. 密码只做 base64 编码，不是加密。

本次用到的 ajaxmethod：

- `get_base_info`：PON 状态、光功率 rxpower/txpower、模块温度 transceivertemperature、供电 supplyvottage、偏置电流 biascurrent。
- `get_allwan_info`：WAN 连接、PPPoE、IPv6 状态与前缀。
- `get_wifi_status`、`wlanAdvancedSettingsAll_5G`：无线状态与 5G 高级参数。
- `get_ipv4_lan_info`：LAN 地址与 DHCP。
- `get_areacode`、`show_device_info`、`get_factory_mode`：区域、设备信息与工厂模式。

凭据处理过程：

- 首次尝试时密码未提供，仅用户名，两次错误后停止，避免触发锁定或顶掉浏览器已有会话。
- 采样脚本第一版把明文密码写进了脚本文件，违反“凭据只在内存处理”的边界；已删除，改为环境变量传入（脚本文件无明文），完成后删除脚本、cookie 与登录响应文件。

## 7. 诊断方法要点

- 测量顺序：射频层 → 空载延迟 → DNS → 满载吞吐，ping 与测速不并行，避免负载污染空闲延迟。
- Fake-IP 环境下禁止 ping 域名：会命中本机虚拟网卡的 0 ms 假应答；必须用纯 IP。
- 公网数字都经过 TUN 转发，包含代理开销；要区分物理链路与代理链路，需临时关 TUN 复测。
- 光功率的分钟级稳定不代表季节级稳定；接头氧化、温度变化要数周才显形。
- 结论：本次主要瓶颈是 2.4GHz 空口拥塞与选错频段；切 5G 后满载延迟从 44.35（最大 106）ms 降至 2（最大 6）ms，三流吞吐从 185.9 升至 223 Mbps。剩余待办在运营商侧：IPv6 前缀未下发、无公网 IP、光功率余量不足 2 dB。
