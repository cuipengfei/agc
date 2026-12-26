# 域名定向代理规则：把指定域名固定到代理组

> Sources: Clash Verge Rev Docs、mihomo docs；本机 Clash Verge Rev 与 mihomo 配置实测，2026-10-26；Antigravity 域名分流会话，2026-11-17 至 2026-11-18；地区自动选线实测，2026-11-19；Gemini 应用页面分流与地区提示诊断，2026-12-02；AI Studio 域名分流与 agy 组注入，2026-12-09；Gemini /agent 地区拦截分流与 clients6 后缀改写，2026-12-26
> Raw: [Clash Verge Rev 域名定向规则](../../raw/proxy-ops/2026-10-26-domain-rule-clash-verge-rev.md); [Antigravity 出口与域名对照](../../raw/proxy-ops/2026-11-18-antigravity-egress-and-domain-routing.md); [2026-11-18 用量与错误实测](../../raw/ai-coding-agents/2026-11-18-antigravity-cli-usage-quota-routing.md); [地区自动选线与测速判定实测](../../raw/proxy-ops/2026-11-19-regional-url-test-auto-fallback.md); [2026-11-29 节点地区可用性探测](../../raw/proxy-ops/2026-11-29-node-region-acceptance-probe.md); [Gemini 应用页面分流不一致诊断](../../raw/proxy-ops/2026-12-02-gemini-app-egress-split.md); [AI Studio 域名分流与 agy 组注入](../../raw/proxy-ops/2026-12-09-ai-studio-domain-routing-and-agy-group.md); [Gemini /agent 地区拦截分流与 clients6 后缀改写](../../raw/proxy-ops/2026-12-26-gemini-agent-egress-split-and-clients6-suffix.md)
> Updated: 2026-12-26

## Overview

要让某个域名稳定走代理，做法是在订阅的规则增强文件里加一条前置 `DOMAIN` 规则，第三项填代理组名称。规则把连接交给该组，再使用该组当前选中的节点，因此组内切换节点不需要改规则。第三项填节点名称时，连接固定到那个节点，不跟随选择。规则按从上到下的顺序匹配，命中第一条即停止，所以前置位置决定它是否被订阅自带的规则抢先。

## 规则语义

`DOMAIN` 匹配完整主机名，不做后缀扩展。`DOMAIN-SUFFIX` 才匹配子域。要覆盖下载过程可能跳转的其他主机名，需要按实际连接记录补规则。

匹配顺序在两个层面一致：mihomo 内核自上而下匹配、顶部优先；Clash Verge Rev 的界面说明同样写明「规则从上到下依次匹配，匹配到第一条符合条件的规则后停止」。

插入位置分前置与后置。前置规则排在订阅规则之前，优先级最高；后置规则在订阅规则之后生效。界面文档推荐使用前置规则。

第三项可填 `DIRECT`（直连）、`REJECT`（阻断）或代理组名称。填组名时，该组当前选中的节点决定实际出口；组内如果包含 `DIRECT` 作为可选项且当前选中它，规则会走直连。

## 配置位置

界面入口：在配置文件的订阅条目上右键，选择「编辑规则」。界面文档明确说明此处编辑的规则不会随订阅更新失效。

文件层有三段关联：

```mermaid
graph LR
    A["profiles.yaml<br/>current → items[]"] --> B["option.rules<br/>= 规则增强文件 UID"]
    B --> C["profiles/&lt;UID&gt;.yaml<br/>prepend / append / delete"]
    C --> D["clash-verge.yaml<br/>生成配置，含 rules 全量"]
```

- `profiles.yaml` 的 `current` 指向当前条目，该条目的 `option.rules` 是规则增强文件的 UID。
- 规则增强文件顶层就三个键：`prepend`、`append`、`delete`。界面里的「前置规则」对应 `prepend`，「后置规则」对应 `append`。
- 生成给内核的配置是 `clash-verge.yaml`，`rules` 在里面是完整列表；同目录的 `config.yaml` 的 `rules` 为空，不能用它判断规则。

本机核对（2026-10-26）：`option.rules` 为 `rNBxcSZKEHaF`，对应 `profiles/rNBxcSZKEHaF.yaml`，`prepend` 有 2 条；`clash-verge.yaml` 含 627 条规则。controller 为 `127.0.0.1:9097`，`mixed-port` 为 `7897`。

> **Status: Outdated** (2026-11-17)
> 上述 UID 已被后续写入替换。当前规则增强文件 UID 需按 `profiles.yaml` 的 `current` 条目实时读取，不写死；`clash-verge.yaml` 由 Clash Verge 在规则变更后重新生成。

## 组名与节点名

本机同一个 `prepend` 列表里两种写法并存，可以直接对照：

```yaml
prepend:
  - DOMAIN,vscode.download.prss.microsoft.com,红魔馆网络
  - DOMAIN,agents.stackoverflow.com,日本01-海外中转-0.6倍率
```

第一条第三项是组名 `红魔馆网络`，类型为 `select`，`proxies` 列表不含 `DIRECT`。这个组当前选中 `香港07-晚高峰分流-海外中转`，该节点运行时类型为 `AnyTLS`。在这里换组内节点，规则自动跟随。

第二条第三项是节点名 `日本01-海外中转-0.6倍率`，锁定到该节点，与任何组的选择无关。

选择依据：需要保留手动切换能力时填组名；需要无论组怎么选都固定出口时填节点名。

## WSL 到 mihomo 的路径

本机 WSL 使用 `mirrored` 网络模式，六个代理环境变量（`HTTP_PROXY`、`HTTPS_PROXY`、`ALL_PROXY` 及小写形式）全为空，`ip route get 1.1.1.1` 经 `198.18.0.2 dev eth1`。宿主的 `Mihomo` 网卡状态为 `Up`，系统代理开关 `proxyEnable` 为 `0`，默认路由首条为 `Mihomo nextHop=198.18.0.2`。

含义：WSL 里没有代理环境变量也会经过 mihomo。内核侧 `mode` 为 `rule`，`tun.enable` 为 `True`，`tun.stack` 为 `gvisor`，宿主系统代理开关为 `0`，流量经 TUN 路由。WSL 内访问 `127.0.0.1:7897` 可用，说明 mirrored 模式下 loopback 与宿主共享。

因此在这台机器上，域名规则的生效范围覆盖 WSL 内的程序，不需要额外设置代理变量。

## 核对方法

controller 需要鉴权：不带 `Authorization: Bearer <secret>` 请求 `/configs` 得 `HTTP 401 Unauthorized`。secret 在 `clash-verge.yaml` 里。

`GET /rules` 返回内核实际加载的规则与顺序。本机返回 627 条，前三条：

```text
0 | Domain | vscode.download.prss.microsoft.com | 红魔馆网络
1 | Domain | agents.stackoverflow.com | 日本01-海外中转-0.6倍率
2 | DomainKeyword | openai | 💬AI代理
```

目标规则在第 0 位，说明它没有被订阅规则抢在前面。

`GET /connections` 用来确认单条连接的命中情况。一次经 `127.0.0.1:7897` 的 CONNECT 隧道（响应 `HTTP/1.1 200 Connection established`）对应记录为 `rule=Domain`、`rulePayload=vscode.download.prss.microsoft.com`、`chains=["香港07-晚高峰分流-海外中转", "红魔馆网络"]`，即先经组再经该节点。

界面侧对应位置是连接的规则与链路显示。

## Antigravity 域名分流观察

2026-11-17 至 2026-11-18，本机 `agy` 连接记录覆盖 `daily-cloudcode-pa.googleapis.com` 和 `aicode.googleapis.com`；前者可被前置 `DOMAIN` 规则指定到节点，后者需按自身规则匹配。Google 公共部署文档另外列出 `cloudcode-pa.googleapis.com`；该账号的生成请求是否使用它尚未确定。

### 规则命中与出口合规

2026-11-17 至 2026-11-18 实测：`/rules` 显示 daily 域名命中新加坡节点规则，`/connections` 显示链路为该节点，隔离测量确认该节点出口为新加坡，`agy -p "/usage"` 仍返回 `403 UNSUPPORTED_LOCATION / 1008`；换成美国节点后成功。规则命中只证明路由，不证明出口被服务端接受。详细记录见 [Antigravity CLI 用量查询与配额/许可证错误分层](../ai-coding-agents/antigravity-cli-usage-and-quota-errors.md)。

登录及账号信息涉及 `accounts.google.com`、`oauth2.googleapis.com`、`www.googleapis.com`。对这些共享域名设置规则时，其他程序访问同一主机也会使用指定节点。用户提供的规则包含这些域名；当次只核验 YAML 格式，未再次核对整组规则在内核中的加载状态。

规则直接引用订阅节点名时，订阅更新若移除或更改该节点名，引用可能失效并使配置加载失败。长期需要切换节点时，可使用稳定名称的代理组承接规则。2026-11-19 实测迁移案例：本机七条指定美国出口的域名规则（`antigravity.google` 后缀与六个 Google 域名）第三项由节点名 `美国01-海外中转-0.6倍率` 改为 url-test 组名 `美国自动`（`filter: 美国`），节点失效时组内自动切换，规则无需改动；迁移方式为规则增强文件改目标，controller `PUT /configs` 热加载后 `/rules` 核对。选点与回退行为见 [地区自动选线与测速判定：url-test 组的实测行为](regional-url-test-auto-fallback.md)。

截至 2026-11-29，该组已更名为 `agy`，`filter` 从地区名改为显式节点清单，承接七条 Google 域名规则。

规则第三项写组名时，组内成员怎么圈定由组自己决定，规则不关心候选是全部同地区还是跨地区；只要组内只剩服务端接受的节点，规则目标无需改动。

## 同一服务的域名要同组

单条规则命中只证明对应域名按该规则路由，不等于同一服务使用的全部域名都走同一出口。页面还可能请求登录、静态资源和其他接口域名，它们各自匹配规则。

2026-12-02 的症状是：同一账号、同一浏览器访问 `gemini.google.com/` 显示地区不支持，对话深链接却正常；在将全部请求强制走单一代理的测试浏览器中，两个地址都正常。

实测分流中，`gemini.google.com` 与 `accounts.google.com` 命中 `agy`，其余 15 个页面域名命中 `📺YouTube`，链路到香港。观察到的 17 个域名如下：

```text
accounts.google.com
gemini.google.com
gemini.gstatic.com
waa-pa.clients6.google.com
www.gstatic.com
fonts.gstatic.com
ogads-pa.clients6.google.com
lh3.googleusercontent.com
www.google.com
www.googletagmanager.com
ssl.gstatic.com
ogs.google.com
signaler-pa.clients6.google.com
play.google.com
analytics.google.com
www.google-analytics.com
ad.doubleclick.net
```

修复与验证顺序：将这些域名的规则写入订阅的 `prepend`，目标统一为 `agy`；用 `-t` 做原生配置校验；通过 `PUT /configs?force=true` 热重载；在 `/rules` 逐条核对规则及命中顺序；确认组仍是自动选线；最后删除旧连接，让新连接按新规则建立。上述现象只是观察到的相关性，地区判定的服务端依据未抓取。

## AI Studio 域名补全与组注入（2026-12-09）

2026-12-09 的症状是 `aistudio2api` 生成服务报 `HTTP 403、协议错误码 7: Region not supported`。当时订阅为 `RUknitOCY0wZ`（`红魔馆网络`），规则增强文件为 `rSaJ1SEfKznp.yaml`，扩展脚本为 `sp3Cp6NUswJp.js`；`merge` 与 `groups` 增强文件为空。

`/rules` 返回 670 条。修改前：`alkalimakersuite-pa.clients6.google.com`、`generativelanguage.googleapis.com`、`waa-pa.clients6.google.com` 已命中 `[24]`、`[25]`、`[10] Domain`，走 `agy`（美国）；`aistudio.google.com`、`alkalimakersuiteapplets.pa.clients6.google.com`、`webchannel-alkalimakersuite-pa.clients6.google.com`、`apis.google.com`、`clients6.google.com`、`people-pa.clients6.google.com`、`feedback-pa.clients6.google.com` 命中 `[89] DomainSuffix, google.com`，走 `📺YouTube` → `红魔馆网络` → `香港自动` → 香港节点；`makersuite.google.com` 命中 `[48] Domain`，走 `💬AI代理` → 香港；`auditrecording-pa.googleapis.com` 命中 `[91] DomainSuffix, googleapis.com`。

修改两处：

- `rSaJ1SEfKznp.yaml` 的 `prepend` 增加 9 条 `DOMAIN,...,agy`：`aistudio.google.com`、`alkalimakersuiteapplets.pa.clients6.google.com`、`webchannel-alkalimakersuite-pa.clients6.google.com`、`makersuite.google.com`、`apis.google.com`、`clients6.google.com`、`people-pa.clients6.google.com`、`feedback-pa.clients6.google.com`、`auditrecording-pa.googleapis.com`。
- `sp3Cp6NUswJp.js` 给 `💬AI代理` 的 `select` 组注入 `agy` 并放在首位；`📺YouTube` 与 GitHub/Copilot 保持走香港。

验收：`node --check` 通过；`verge-mihomo.exe -t` 返回 `rc=0`；`PUT /configs?force=true` 返回 `HTTP 204`；`/connections` 抓到 Copilot 链路 `['香港01-海外中转', '香港自动', '红魔馆网络']`；AI Studio 域名落在 `[24]`–`[34] Domain`，出口 `agy`；YouTube 落在 `[88]`/`[94]`，出口香港。热重载后 `agy` 选中 `美国04|日沪专线|NF`；若该节点再次报 `Region not supported`，从 `agyNodes` 剔除。

这次修改把域名级分流和组选择分开：补 `DOMAIN` 规则解决 `google.com` 后缀把 AI Studio 带进 YouTube 组的问题；给 `💬AI代理` 注入 `agy` 解决其他 AI 域名的香港错配。规则命中仍只证明路由，出口是否被服务端接受要另测。

## Gemini `/agent` 地区拦截与 `clients6.google.com` 后缀化（2026-12-26）

2026-12-26 Windows Chrome 打开 `https://gemini.google.com/agent` 提示「Gemini 目前不支持你所在的地区。敬请期待！」，同机 OMP 经本地 `gemini-web2api-go` 正常对话。Google 官方文档（`19051148`）写明 `/agent` 地区范围为 `"Available in the US, Australia, Canada, and South Korea"`，模型 `"automatically uses Gemini 4 Hydrogen"`，并发上限 `"limit of up to 15 concurrent running tasks"`，前置条件含年满 18 岁、个人账号、开启 History 与 tasks in Gemini，并通过 Personal Intelligence 连接 Google Workspace。

直读 `/agent` 静态资源显示，`i18n-chat-messages-QGzECydk.js` 与 `shared-a0cedf55-BWYqR-_d.js`（295139 字节）把错误码 `1060` 和 `"NOT_AVAILABLE_IN_LOCATION"` 映射到文案 `UKZucZ`；遍历 `islands-Cktbe5V0.js` 的 1375 个非 i18n islands JS chunk，只有 `shared-8903bd89-I5HVfjDJ.js` 与 `shared-599547a0-CPCvgNMX.js` 在 `feature: "SEND_MESSAGE"` 路径调用该格式化函数。`boq-gemini-web-uiserver` 的 `m=xqG9Nd`（2992892 字节）把 `otAQ7b` 第 15 字段 `1060` 映射为 `"LOCATION_REJECTED"`，并映射至 `GQe`（`code:8`）。

`/agent` HTML 的 `WIZ_global_data` 将 `GK6dn`、`HUGLxb`、`ZT1yof` 均指向 `"https://geminiweb-pa.clients6.google.com"`（承担 `/v1/conversations:streamGenerate?alt=sse`、`/v1/processSession` 与 `/v1/executeGraphqlStream`），`h1eoVe` 指向 `"https://push.clients6.google.com/upload/"`。登录态无头 Chromium 首次打开 `/agent` 命中的 17 个域名均走 `agy`（`美国01-海外中转-0.6倍率`，页面 `vXmutd` 返回 `"US"`）；聚焦 `[role="textbox"]` 并输入 `"hi"`（未按回车）后，前端立即向 `geminiweb-pa.clients6.google.com/v1/executeGraphqlStream` 发起 WebChannel 预热（`HTTP 200`）。因 `rSaJ1SEfKznp.yaml` 第 33 行为精确匹配 `DOMAIN,clients6.google.com,agy`，未逐条列出的 `*.clients6.google.com` 子域与侧边栏 `库` 触发的 `lh3.google.com` 均继续命中 `#202` 条 `DOMAIN-SUFFIX,google.com,📺YouTube` → `红魔馆网络` → `香港自动`。同机 `gemini-web2api-go` 配置 `web_channel: false`，OMP 继续走 `gemini.google.com` 传统 `StreamGenerate` 并命中 `agy`。

隔离 `verge-mihomo.exe`（无 TUN）探测显示，`香港自动` 16 个节点中 11 个可达节点访问 `/agent` 均返回 `vXmutd="SG"`（5 个节点报 `SSL: UNEXPECTED_EOF_WHILE_READING`），新加坡不在 `/agent` 官方支持名单；`agy` 4 个节点中 3 个可达节点返回 `"US"`（`美国02|日沪专线|NF` 在极简探测中报 `SSL: UNEXPECTED_EOF_WHILE_READING`，同刻生产 mihomo 显示 `alive=True`，延迟 `333`/`344`/`343` ms）。

修改同步写入 `rSaJ1SEfKznp.yaml`（`prepend` 共 42 条、0 重复）与 `clash-verge.yaml`：

- 将 `DOMAIN,clients6.google.com,agy` 改为 `DOMAIN-SUFFIX,clients6.google.com,agy`。
- 追加 7 条 `agy` 规则：`DOMAIN,oxygen.pa.googleapis.com,agy`、`DOMAIN,content-push.googleapis.com,agy`、`DOMAIN-SUFFIX,usercontent.google.com,agy`、`DOMAIN-SUFFIX,usercontent.goog,agy`、`DOMAIN,lh3.google.com,agy`、`DOMAIN,notebooklm.google.com,agy`、`DOMAIN,csp.withgoogle.com,agy`。

校验与验收：`verge-mihomo.exe -t` 返回 `rc=0`；经 `PUT /configs?force=true` 的 `payload` 模式重载返回 `HTTP 204`，运行态 `/rules` 从 772 条增至 779 条（新增规则位于 `[31]` 至 `[41]`）；选择组维持 `💬AI代理=agy`、`📺YouTube=红魔馆网络`、`红魔馆网络=香港自动`、`Copilot故障转移=香港自动`（`agy` 重载后 `type=URLTest`、`now=美国01-海外中转-0.6倍率`、`fixed=美国01-海外中转-0.6倍率`，重载前未采样 `fixed`），并手动关闭 7 条存量 `clients6.google.com` 连接。生产 TUN TLS 443 与 `/connections` 实测中，22/22 个目标域名均 `TLS_OK` 并命中 `['美国01-海外中转-0.6倍率', 'agy']`，3/3 个对照域名（`www.youtube.com`、`youtubei.googleapis.com`、`api.business.githubcopilot.com`）均 `TLS_OK` 并保持走香港（`香港03-海外中转-油管免广`）。

伴随观察：`clash-verge.yaml` 的 `dns.nameserver` 设为 `https://dns.google/dns-query#红魔馆网络` 且 `respect-rules: false`，使 Chrome 到 `gemini.google.com` 的 HTTP/3（UDP/443）先经香港解析出亚洲边缘 IP（如 `142.251.151.2`）再经 `agy` 转发；Chrome `Local State` 记录 `variations_country: cn`（因 `clientservices.googleapis.com` 命中 `DomainSuffix(googleapis.com) -> 📺YouTube`）。

## 证据边界

规则已加载有两处依据：生成配置 `clash-verge.yaml` 的第 0 条，以及 `/rules` 的第 0 条。连接命中只有一次隧道观察，未做重复测量。要进一步确认长期行为，可以在一段时间内多次采样 `/connections` 的 `chains`，检查是否持续显示 `红魔馆网络` 与该节点。

订阅更新后规则文件的保留行为来自界面文档的说明，本机未做更新触发验证。若下载过程跳转到其他主机名，那些连接按各自规则处理，不受这条 `DOMAIN` 规则覆盖。

2026-12-26 测试在 `/agent` 仅输入 `"hi"` 触发预热，未按回车发送消息，修改前后的原始 `1060` 响应帧与修改后 Chrome `/agent` 实际发消息结果均未捕获；`美国02|日沪专线|NF` 的 `vXmutd` 与重载前 `agy` 的 `fixed` 字段未采样；`payload` 热重载仅更新 mihomo 内存，Service 的 `runtime` 磁盘缓存同步见 [WSL mirrored 模式下的 TUN 栈与 Clash Verge Rev 配置持久化](wsl-mirrored-tun-stack-and-config-persistence.md)。

## See Also

- [LLM API SSE 流式调用：Clash Verge/mihomo + 机场链路的机制、影响与配置](../llm-proxy-sse/llm-api-sse-proxy-chain.md) — select 组固定出口对长连接的意义
- [Antigravity CLI 用量查询与配额/许可证错误分层](../ai-coding-agents/antigravity-cli-usage-and-quota-errors.md) — 用量入口与错误分层
- [专有代理客户端迁移到标准 Clash：通用取证方法](proprietary-client-to-clash-migration.md) — 本机订阅形态来源
- [代理出口 IP 指纹批量测量与形态分类](exit-ip-fingerprint-measurement.md) — 同用 controller 与 secret，以及切换组内节点时的测量注意事项
- [WSL mirrored 模式下的 TUN 栈与 Clash Verge Rev 配置持久化](wsl-mirrored-tun-stack-and-config-persistence.md) — `PUT /configs` 的 `SAFE_PATHS` 限制与 `payload` 热重载的持久化边界
- [Gemini 网页池反代项目对照与工具调用机制](../ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md) — `gemini-web2api-go` 的 `web_channel: false` 路径与网页 `/agent` 的 `geminiweb-pa` 通道差异
