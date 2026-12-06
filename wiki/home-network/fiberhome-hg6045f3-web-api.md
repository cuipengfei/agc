# 光猫 Web 接口与字段判据（FiberHome HG6045F3，中国移动定制）

> Sources: 本会话实测记录, 2026-12-06
> Raw: [家庭 Wi-Fi 与光猫诊断会话实测记录](../../raw/home-network/2026-12-06-home-wifi-ont-diagnosis-session.md)
> Updated: 2026-12-06

## Overview

中国移动定制的 FiberHome HG6045F3 用一套 `ajaxmethod` CGI 接口提供状态与配置。普通账号即可读到 WAN、IPv6、光功率、无线与设备信息；登录是两步：先取 `sessionid`，再提交 base64 编码的密码，之后复用 cookie。字段里有三个判据最有用：接收光功率的 -8 至 -27 dBm 窗口、IPv6 的 `IPv6ConnStatus` 与前缀是否下发、`area_code` 与 TR-069 ACS 域名是否一致。

## 访问入口与登录流程

- 管理页：`http://192.168.1.1`（HTTP；HTTPS 连不上），中国移动定制前端，有用户名、密码、注册三个入口。
- 第一步取会话：`GET /cgi-bin/ajax?ajaxmethod=get_login_user` → 返回 `{"sessionid": "..."}`，同时下发 cookie。
- 第二步登录：`POST /cgi-bin/ajax`，表单字段 `ajaxmethod=do_login`、`username=<普通账号>`、`password=<base64 编码后的密码>`、`page=1`、`sessionid=<上一步>`。
- 成功后带同一 cookie 调用各接口；失败返回 `login_result` 非 0（观察到 4 表示用户名或密码不正确）。密码只做 base64 编码，不是加密。
- 两次失败即停：继续试可能触发锁定，也可能顶掉浏览器里已登录的会话（锁定阈值本机未验证）。

## ajaxmethod 清单

| 接口 | 用途 | 关键字段 |
|---|---|---|
| `get_login_user` | 取会话 | `sessionid` |
| `do_login` | 登录 | `login_result` |
| `get_base_info` | PON 与光模块 | `rxpower`、`txpower`、`transceivertemperature`、`supplyvottage`、`biascurrent`、`authStatus`、`fecStatus` |
| `get_allwan_info` | WAN 连接 | PPPoE、VLAN、IPv4/IPv6 状态、前缀 |
| `get_wifi_status` | 无线状态 | 各频段信道、带宽、连接设备 |
| `wlanAdvancedSettingsAll_5G` | 5G 高级参数 | 信道、频宽、加密套件 |
| `get_ipv4_lan_info` | LAN | 地址、DHCP |
| `get_areacode` | 区域字段 | `area_code` |
| `show_device_info` | 设备信息 | 型号、硬件/软件版本 |
| `get_factory_mode` | 工厂模式 | 状态位 |

## 字段判据

### 接收光功率

- 单位 dBm，越接近 0 越强。通用的 GPON 参考窗口约 -8 至 -27 dBm：高于 -8 可能过载，低于 -27 可能丢包掉线。这是常见工程范围，本机光模块的接收灵敏度规格未从固件读取，判定阈值以设备规格或装维口径为准。
- 本次实测发送 2.38 dBm、接收 -25.09 dBm，距下限约 1.9 dB。六次重复采样接收值均为 -25.086383 dBm，发送 2.415–2.494 dBm，模块温度 38.66–39.32 °C，供电 3.251–3.256 V。
- 判据：六次采样值纹丝不动只说明这个窗口内稳定，间歇性接触问题可能落在采样窗口之外，不能据此排除；掉线时重测并记录当前值，报修时直接报数值，由装维按设备规格判断。
- 边界：分钟级稳定不代表季节级稳定，接头氧化与温度变化要数周才显形。

### IPv6

- 看 `IPv6ConnStatus`、`IPv6Prefix` 与前缀委托开关。本次为 `Connecting`、`IPv6Prefix: NULL`、PD 关闭——光猫没有取得前缀；终端侧出现“有地址、无默认路由”时，这一层是最近可查的原因，仍需在路由器侧确认 IPv6 配置与下发。
- 普通账号界面通常没有完整的 IPv6 开关，需要客服后台开通或超级管理员账号。

### WAN 与拨号

- 本次为光猫自身 PPPoE 拨号，VLAN 41，连接名形式 `2_INTERNET_R_VID_41`，状态 Connected，MTU 1492。
- WAN 地址落在运营商私网段（本次为 `<WAN-IP>`，网关 `<WAN-GW>`），说明上游还有一层运营商 NAT，没有公网 IP；端口映射、P2P、远程访问会受限。
- 家内只有这一台设备完成路由与拨号时，不存在家内双层 NAT，桥接没有收益。

### 无线与区域字段

- 本次 2.4GHz 信道 6、5GHz 信道 40 且 160MHz、双频合一关闭、加密 WPA/WPA2 混合（TKIP+AES）。TKIP 属旧标准，若界面有纯 AES 选项可切换。
- `area_code` 返回 `Shanxi`，而 TR-069 ACS 域名为 `itms.netyiyang.com`（另一省份平台），两者不一致说明设备可能为跨省调拨。该字段不能当作实际所在地证据；实际地区以关闭代理后的真实出口 IP 为准。

## 权限与安全边界

- 普通账号可读上述全部状态；WAN 参数、IPv6 完整开关、恢复出厂等改动通常在超级管理员层。
- 恢复出厂会清掉 PPPoE 与 VLAN 等个性化配置（本机未验证），普通账号补不回来，可能直接断网。
- 凭据只在内存中使用：密码经环境变量传给脚本，脚本文件不落明文；完成后删除脚本、cookie 与登录响应。`get_allwan_info` 与 WiFi 配置接口会返回明文密码字段，抓取结果不得写入知识库或报告。

## 本次实测值速查

| 项目 | 值 |
|---|---|
| 型号 / 硬件 / 软件 | `HG6045F3` / `WKE2.094.476` / `RP02M0` |
| 接入 | GPON，对端 OLT 华为 |
| 拨号 | PPPoE，VLAN 41，MTU 1492 |
| WAN DNS | 223.5.5.5、180.76.76.76 |
| IPv6 | Connecting，前缀 NULL，PD 关闭 |
| 光功率 | 发 2.38 dBm，收 -25.09 dBm |
| 5G | 信道 40，160MHz |
| 2.4G | 信道 6 |
| 双频合一 | 关闭 |

## See Also

- [家庭 Wi-Fi 诊断手册](home-wifi-diagnosis-playbook.md)
