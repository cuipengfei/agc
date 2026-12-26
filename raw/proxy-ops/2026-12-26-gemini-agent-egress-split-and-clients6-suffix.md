# Gemini `/agent` 地区拦截分流诊断、`clients6.google.com` 后缀改写与热重载路径限制（2026-12-26）

> Source: Google Gemini Apps Help 官方文档（请求 URL `https://support.google.com/gemini/answer/19051148?co=GENIE.Platform%3DDesktop&hl=en`，canonical `https://support.google.com/gemini/answer/19051148?hl=en&co=GENIE.Platform%3DDesktop`）；`https://gemini.google.com/agent` 页面 HTML、1375 个非 i18n islands JS chunk、45 个 `zh/i18n-*.js` 与 2 份 `boq-gemini-web-uiserver` bundle（`_b`、`xqG9Nd`）直读；登录态无头 Chromium 网络捕获与 mihomo `/connections` 实时对照；隔离 `verge-mihomo.exe`（无 TUN）节点探测；本机 Clash Verge Rev 配置（`rSaJ1SEfKznp.yaml`、`clash-verge.yaml`）校验、controller 热重载与 TUN TLS 443 验收，2026-12-26
> Collected: 2026-12-26
> Published: Unknown

## 1. 症状与官方地区口径

2026-12-26 本机 Windows Chrome 访问 `https://gemini.google.com/agent` 显示「Gemini 目前不支持你所在的地区。敬请期待！」，同机 OMP 经本地 `gemini-web2api-go` 对话正常。

官方帮助文档 `Use & manage your agent in Gemini Apps - Computer - Gemini Apps Help`（请求 URL `https://support.google.com/gemini/answer/19051148?co=GENIE.Platform%3DDesktop&hl=en`，canonical `https://support.google.com/gemini/answer/19051148?hl=en&co=GENIE.Platform%3DDesktop`）写明：

- 地区范围：原文 `"Available in the US, Australia, Canada, and South Korea"`。
- 账号与开关前置条件：年满 18 岁、个人 Google 账号（不含 work/school/supervised 账号）、开启 History、开启 tasks in Gemini、通过 Personal Intelligence 连接 Google Workspace。
- 模型与并发：原文 `"automatically uses Gemini 4 Hydrogen"`；并发任务上限 `"limit of up to 15 concurrent running tasks"`。
- 仅限美国功能：Text with Gemini 与 purchases/payments 仅限美国。

## 2. 前端源码错误码映射与 API 端点

直读 `/agent` HTML、45 份 `zh/i18n-*.js`、1375 个非 i18n islands JS chunk 及 2 份 `boq-gemini-web-uiserver` bundle（`_b`、`xqG9Nd`）得到以下映射：

- `i18n-chat-messages-QGzECydk.js` 定义 `"UKZucZ":["Gemini 目前不支持你所在的地区。敬请期待！"]`。
- `shared-a0cedf55-BWYqR-_d.js`（长度 295139 字节）定义 `fh=new Set(["1060","NOT_AVAILABLE_IN_LOCATION"])` 并映射到消息 ID `UKZucZ`。
- 从 `islands-Cktbe5V0.js` 遍历的 1375 个非 i18n islands JS chunk 中，仅有 2 个文件导入该错误格式化函数：`shared-8903bd89-I5HVfjDJ.js`（snackbar `showSnack`，`feature: "SEND_MESSAGE"`）和 `shared-599547a0-CPCvgNMX.js`（行内错误卡片，`feature: "SEND_MESSAGE"`）。
- `boq-gemini-web-uiserver` 的 `m=xqG9Nd`（长度 2992892 字节）中，`otAQ7b`（`/BardFrontendService.GetUserStatus`）将第 15 字段值 1060 映射为 `"LOCATION_REJECTED"`；`CQe` 将 1060 映射为 3，对应 `GQe={PZ:"GeminiAppGeneric",code:8,message:"Gemini 目前不支持你所在的地区。"}`。
- `/agent` HTML 的 `WIZ_global_data` 字段：`GK6dn`、`HUGLxb`、`ZT1yof` 均为 `"https://geminiweb-pa.clients6.google.com"`；`h1eoVe` 为 `"https://push.clients6.google.com/upload/"`；`M9l3o`、`p8Eeve`、`dSupif`、`dMGH2c` 为 `""`；`sinjBf` 为 `false`；`TuX5cc` 为 `"zh-CN"`。
- `xqG9Nd` 与 islands JS 中的生成与订阅端点：`GK6dn` 用于 `/v1/conversations:streamGenerate?alt=sse` 与 `/v1/processSession`；`graphqlSubscriptionChatTransport-DGR9McOA.js` 使用 `/v1/executeGraphqlStream`。
- `xqG9Nd` 与 islands JS 引用的其余 Google 家族主机名：`oxygen.pa.clients6.google.com`、`webchannel-oxygen.pa.clients6.google.com`、`oxygen.pa.googleapis.com`、`clienttracing-pa.clients6.google.com`、`agenticpermission.pa.clients6.google.com`、`passbox-pa.clients6.google.com`、`save-pa.clients6.google.com`、`linkshortener.pa.clients6.google.com`、`content-push.googleapis.com`、`contribution.usercontent.google.com`、`drive.usercontent.google.com`、`safecontentframe.static.usercontent.goog`、`scf.usercontent.goog`、`lh3.google.com`、`notebooklm.google.com`、`csp.withgoogle.com`。

## 3. 登录态 `/agent` 抓包与本地反代对照

- 登录态无头 Chromium 首次打开 `https://gemini.google.com/agent` 命中 17 个主机名，全部经 `agy` → `美国01-海外中转-0.6倍率`，页面 `vXmutd` 为 `%.@."US","ZZ","n8MQGw\u003d\u003d"]`，完整渲染界面且未出现地区横幅。
- 聚焦 `[role="textbox"]` 并输入 `"hi"`（未按回车发送）后，前端立即发起 WebChannel 预热请求 `POST`/`GET https://geminiweb-pa.clients6.google.com/v1/executeGraphqlStream?VER=8&...`（`HTTP 200`）；同步查看 mihomo `/connections`，记录到 `geminiweb-pa.clients6.google.com:443` 的 TCP 与 UDP 连接，均命中 `DomainSuffix(google.com) -> ['香港05-海外中转|油管免广', '香港自动', '红魔馆网络', '📺YouTube']`。
- 点击侧边栏 `库` 触发 `lh3.google.com:443`（TCP 与 UDP），同样命中 `DomainSuffix(google.com) -> ['香港05-海外中转|油管免广', '香港自动', '红魔馆网络', '📺YouTube']`。
- 本机 `gemini-web2api-go` 配置 `web_channel: false`，OMP 对话继续经 `gemini.google.com` 传统 `StreamGenerate` 发出并命中 `agy`，未触发 `geminiweb-pa.clients6.google.com`。

## 4. 隔离 `verge-mihomo.exe` 节点探测（无 TUN）

在隔离 `verge-mihomo.exe`（关闭 TUN）中逐节点探测 `agy` 全部 4 个节点与 `香港自动` 全部 16 个节点：

- `agy` 组（4 个节点，3 个可达、1 个极简探测报 EOF）：
  - `美国01-海外中转-0.6倍率`（AnyTLS）：Cloudflare `loc=US colo=IAD`，Google `/agent` `vXmutd="US"`，`otAQ7b` 第 15 字段 `None`。
  - `美国01|日沪专线|NF`（Vless）：Cloudflare `loc=US colo=IAD`，Google `/agent` `vXmutd="US"`，`otAQ7b` 第 15 字段 `None`。
  - `美国04|日沪专线|NF`（Vless）：Cloudflare `loc=US colo=IAD`，Google `/agent` `vXmutd="US"`，`otAQ7b` 第 15 字段 `None`。
  - `美国02|日沪专线|NF`（Vless）：极简隔离探测报 `SSL: UNEXPECTED_EOF_WHILE_READING`，`vXmutd` 未测得；同刻生产 mihomo 显示 `alive=True`，最近三次延迟 `333`/`344`/`343` ms。
- `香港自动` 组（16 个节点，11 个可达、5 个极简探测报 EOF）：
  - 11 个可达节点访问 Google `/agent` 均返回 `vXmutd="SG"`、`otAQ7b` 第 15 字段 `None`（新加坡不在 `/agent` 官方支持名单）；其中 10 个节点 Cloudflare 返回 `loc=HK`，`香港01|广港专线` 访问 Cloudflare 报 `URLError` 但 `/agent` 仍返回 `"SG"`。
  - 5 个节点（`香港08|广港专线|家宽|油管免广`、`香港1|CF优选|电信联通推荐`、`香港2|CF优选|电信联通推荐`、`香港06|广港专线|家宽`、`香港07|广港专线|家宽`）在极简隔离探测中报 `SSL: UNEXPECTED_EOF_WHILE_READING`。

## 5. Clash Verge Rev 规则根因、修改、热重载与验收

### 5.1 配置与根因

- 订阅 `RUknitOCY0wZ`（`红魔馆网络`），规则增强文件 `rSaJ1SEfKznp.yaml`，扩展脚本 `sp3Cp6NUswJp.js`，生效配置 `clash-verge.yaml`（controller `127.0.0.1:9097`，`mixed-port: 7897`，TUN 网卡 `Mihomo`，`stack: mixed`）。
- 根因：`rSaJ1SEfKznp.yaml` 第 33 行为 `DOMAIN,clients6.google.com,agy`，仅匹配根主机名，不匹配 `*.clients6.google.com` 子域；所有未逐条列出的 `*.clients6.google.com` 子域继续匹配到 `#202` 条 `DOMAIN-SUFFIX,google.com,📺YouTube` → `红魔馆网络` → `香港自动`。

### 5.2 规则修改与校验

同步修改 `rSaJ1SEfKznp.yaml`（`prepend` 共 42 条，去重后 0 重复）与 `clash-verge.yaml`：

1. 将 `DOMAIN,clients6.google.com,agy` 改为 `DOMAIN-SUFFIX,clients6.google.com,agy`。
2. 追加 7 条 `agy` 规则：`DOMAIN,oxygen.pa.googleapis.com,agy`、`DOMAIN,content-push.googleapis.com,agy`、`DOMAIN-SUFFIX,usercontent.google.com,agy`、`DOMAIN-SUFFIX,usercontent.goog,agy`、`DOMAIN,lh3.google.com,agy`、`DOMAIN,notebooklm.google.com,agy`、`DOMAIN,csp.withgoogle.com,agy`。

校验：`verge-mihomo.exe -t` 返回 `rc=0`（`test is successful`）。

### 5.3 热重载 `SAFE_PATHS` 限制、`payload` 重载与持久化边界

- 调用 `PUT /configs?force=true` 传 Roaming 目录下配置文件 `path` 时，mihomo 返回 `HTTP 400`，错误提示 `SAFE_PATHS` 仅允许 `C:\ProgramData\clash-verge-service\users\<USER_HASH>\runtime`（原始 64 位十六进制哈希已脱敏为 `<USER_HASH>`）。
- 在 WSL 下对该 `ProgramData` 目录调用 `os.path.exists` 返回 `False`，实际原因是 Windows `SYSTEM` ACL 返回 `Permission denied`。
- 改用 `PUT /configs?force=true` 发送 `{"path": "", "payload": "<clash-verge.yaml 全文>"}` 返回 `HTTP 204`；运行态 `/rules` 从 772 条增至 779 条，新增规则位于 `[31]` `DomainSuffix,clients6.google.com,agy` 至 `[41]` `Domain,csp.withgoogle.com,agy`。
- 重载后各选择组保持：`💬AI代理=agy`、`📺YouTube=红魔馆网络`、`红魔馆网络=香港自动`、`Copilot故障转移=香港自动`。
- `agy` 组状态：重载前快照记录 `type=URLTest`、`now=美国01-海外中转-0.6倍率`（重载前未采样 `fixed` 字段）；重载后实测 `type=URLTest`、`now=美国01-海外中转-0.6倍率`、`fixed=美国01-海外中转-0.6倍率`。
- 手动关闭 7 条存量 `clients6.google.com` 连接。
- 持久化边界：`payload` 热重载仅更新 mihomo 内存运行态；Clash Verge Service 的 `runtime` 磁盘缓存需在 Clash Verge GUI 对 `红魔馆网络` 重新应用才能同步写入。

### 5.4 生产 TUN TLS 443 与 `/connections` 实时验收

- 22/22 个目标域名全部 `TLS_OK` 并命中 `['美国01-海外中转-0.6倍率', 'agy']`：`gemini.google.com`、`geminiweb-pa.clients6.google.com`、`push.clients6.google.com`、`signaler-pa.clients6.google.com`、`waa-pa.clients6.google.com`、`ogads-pa.clients6.google.com`、`oxygen.pa.clients6.google.com`、`webchannel-oxygen.pa.clients6.google.com`、`clienttracing-pa.clients6.google.com`、`agenticpermission.pa.clients6.google.com`、`passbox-pa.clients6.google.com`、`save-pa.clients6.google.com`、`linkshortener.pa.clients6.google.com`、`oxygen.pa.googleapis.com`、`content-push.googleapis.com`、`contribution.usercontent.google.com`、`drive.usercontent.google.com`、`safecontentframe.static.usercontent.goog`、`scf.usercontent.goog`、`lh3.google.com`、`notebooklm.google.com`、`csp.withgoogle.com`。
- 3/3 个对照域名全部 `TLS_OK` 并保持走香港（`香港03-海外中转-油管免广`）：`www.youtube.com`（`DomainKeyword(youtube)` → `📺YouTube`）、`youtubei.googleapis.com`（`DomainKeyword(youtube)` → `📺YouTube`）、`api.business.githubcopilot.com`（`DomainKeyword(github)` → `红魔馆网络`）。

## 6. 伴随观察（DNS 解析与 Chrome Variations）

- `clash-verge.yaml` 配置 `dns.nameserver` 为 `https://dns.google/dns-query#红魔馆网络` 且 `respect-rules: false`，使 Windows Chrome 到 `gemini.google.com` 的 HTTP/3（UDP/443）连接先经香港解析出亚洲边缘 IP（如 `142.251.151.2`），再经 `agy` 转发。
- Windows Chrome `Local State` 记录 `variations_country: cn`（`variations_permanent_consistency_country: ['158.0.8127.108', 'cn']`），因 `clientservices.googleapis.com` 命中 `DomainSuffix(googleapis.com) -> 📺YouTube`。

## 7. 未测项与证据边界

- 测试在 `/agent` 仅输入 `"hi"` 触发预热、未按回车发送消息，以避免污染生产账号会话：修改前后的原始 `1060` 响应帧，以及修改后 Windows Chrome `/agent` 实际发送消息的端到端结果均未捕获。
- `美国02|日沪专线|NF` 在极简隔离探测中报 `SSL: UNEXPECTED_EOF_WHILE_READING`，`vXmutd` 未测得。
- `agy` 组重载前未采样 `fixed` 字段，重载前后 `fixed` 是否变化未知。
- `PUT /configs` 的 `payload` 热重载仅更新内存；Service 侧 `runtime` 磁盘缓存需在 Clash Verge GUI 重新应用 `红魔馆网络` 同步。
