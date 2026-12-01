# 按服务端地区判定探测节点：最小生成请求法

> Sources: 本机 agy 1.5.19 服务端原始响应、本地 TLS 抓包与 Clash Verge Rev 运行时核对，2026-11-29；Gemini 应用页面级验证与隔离浏览器搭建，2026-12-02
> Raw: [2026-11-29 节点地区可用性探测](../../raw/proxy-ops/2026-11-29-node-region-acceptance-probe.md); [2026-11-29 交错稳定性探测与 5 秒 EOF 排查](../../raw/proxy-ops/2026-11-29-agy-interleaved-stability-and-eof-timeout.md); [2026-11-29 兼容扩展与直连身份句对照](../../raw/omp-auth/2026-11-29-antigravity-compatibility-direct-probe.md); [扩展护栏与探测脚本健壮性](../../raw/agent-tooling/2026-11-29-extension-guard-scope-and-probe-script-robustness.md); [Gemini 应用页面分流不一致诊断](../../raw/proxy-ops/2026-12-02-gemini-app-egress-split.md)
> Updated: 2026-12-02

## Overview

判断某个节点能不能被目标服务接受，唯一可靠的办法是用该服务真实的生成接口发一次请求。出口 IP 的 GeoIP 归属、节点名里的地区标签、许可证类接口的返回码都不能替代这一步。本文给出一个最小请求的构造方式，它每次只消耗一条极短提示和 1 个输出 token；再给出结果怎么读、怎么落进 `url-test` 组。

适用场景：客户端报地区不支持，而路由与出口地区都正常；或者需要在一批节点里挑出服务端接受的子集。

## 出口 IP 与节点名都不是判据

同一批节点里出现过：出口 IP 被多个公开库判为美国，生成请求返回地区拒绝；节点名标着某地区，实际出口在另一地区。抓包还显示，请求封装变化会改变同一出口的判定结果。

所以探测必须观测目标服务自己的响应码，不能观测中间派生指标。

## 不能当探针的接口

| 接口 | 表现 | 为什么不能用 |
|---|---|---|
| `aicode.googleapis.com/v1alpha:fetchConfig` | 不带认证返回 `401` | 本地 TLS 抓包里该请求本身超时，没有拿到判定结果 |
| `aicode.googleapis.com/v1alpha:fetchLicenses` | 带 token 对全部被测节点返回 `200` | 其中包含随后在生成接口返回 `400` 的节点 |
| `daily-cloudcode-pa.googleapis.com/v1internal:generateContent`（裸调用） | `403 You do not have a valid license of this product.` | 失败在 license 校验，未进入地区检查 |

第三种失败是构造问题，不是节点问题。补齐请求身份后同一端点即可返回 `200`。

## 最小请求的构成

真机抓到的生成请求是 `POST https://daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse`，生成参数放在 `request` 下，请求身份放在顶层五个字段里。

```
POST https://daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json
User-Agent: antigravity/cli/1.5.19 (aidev_client; os_type=linux; arch=amd64; cl=1031513713; auth_method=consumer)

{
  "model": "gemini-4-hydrogen-medium",
  "project": "aicode-consumers",
  "requestType": "agent",
  "userAgent": "antigravity",
  "requestId": "agent/<uuid>/<毫秒时间戳>/<uuid>/1",
  "request": {
    "contents": [{"role": "user", "parts": [{"text": "hi"}]}],
    "generationConfig": {"maxOutputTokens": 1}
  }
}
```

这四个值与该标识串是客户端契约常量，取自 agy 1.5.19；升级后可能变化，复跑前重新抓包。

一次这样的请求的用量是 `promptTokenCount` 为 `32`、`candidatesTokenCount` 为 `1`，正文返回 `finishReason: MAX_TOKENS`。

`model`、`project`、`requestType`、`userAgent` 这四个值从客户端自己的请求里取。取法只有一种可靠途径：对该客户端做一次本地 TLS 抓包，中间人只监听回环端口，只输出字段名与键名，不保存请求正文，代理与证书环境变量只对那一次子进程生效。

## 探针配方

**输入**

| 输入 | 来源 |
|---|---|
| controller 地址与密钥 | 生成配置的 `external-controller` 与 `secret`；密钥只用于在内存构造认证头 |
| 访问令牌 | 客户端自己的 token 文件，只在内存构造请求头 |
| 候选节点 | `GET /proxies`，按代理类型排除 `Selector`、`URLTest`、`Fallback`、`LoadBalance` 等组，只留叶子节点 |

**循环**

1. 记录目标 `url-test` 组的 `now` 与 `fixed`。
2. `PUT /proxies/<group>`，正文 `{"name": <节点名>}`，等 1 秒。
3. `GET /proxies/<group>`，核对 `now` 等于目标节点。
4. 发一次上面的最小请求，按响应码归类。
5. `GET /connections`，核对请求链路为「目标节点 → 组名」。
6. `DELETE /proxies/<group>` 清除固定，进入下一个候选。

两次核对任一不符，本轮结果记为归属未确认。

**判定**

| 响应 | 含义 |
|---|---|
| `200` | 该请求封装被接受 |
| `400`，正文含 `User location is not supported for the API use.`，`status` 为 `FAILED_PRECONDITION` | 地区拒绝 |
| `403`，正文含 `You do not have a valid license of this product.` | 请求构造缺字段 |
| 连接异常或超时 | 节点不可达 |

**收尾**

恢复 filter、重载配置、恢复 `now`，然后比对 `/proxies/<group>` 的成员集合与预期集合，并核对 `/rules` 里各条域名规则的目标。成员集合对不上说明配置没有恢复干净。

## 结果怎么读

未做链路核对的结果不能计入通过集合，只能作候选范围参考。

一次 52 个候选的全量扫描给出的是「单次快照」：46 个 `200`、1 个 `400`、5 个连接失败。

单次结果不足以判断稳定性。对两个节点各连发 8 次，一个通过 2 次、被拒 6 次，另一个 8 次全通过。同一节点在不同时刻得到不同判定，说明地区判定不是稳定的开关。

因此：

- 单次 `200` 只能说明「此刻通过」。
- 要判断长期可用，对候选重复采样，按通过率排序。
- 被拒过多次的节点即使某次通过，也不放进主力组。

后续对 20 节点 `agy` 组使用隔离的 `verge-mihomo.exe`（`v1.19.33`，端口 `17897`/`19097`，关闭 TUN）做了 3 轮交错稳定性探测，共 60 次请求：13 个节点以 HTTP `200` 通过 3/3，未出现 `400`/`403`；1 个节点通过 2/3，另一次在 `5002ms` 出现 `SSL: UNEXPECTED_EOF_WHILE_READING`；6 个节点（全部 4 个 `CF优选` 和 2 个 `直连`）均为 0/3，在 `5001–5003ms` 出现相同的 `SSL EOF`，Clash `url-test` 历史中也为 `delay=0`。结合此前中止的 `02:24` 一轮探测中 3 个新加坡节点超时（2 个在 `5002–5006ms` 出现 `SSL EOF`，1 个 TLS 握手超时为 `25` 秒），候选清单从 20 个收窄至 10 个零失败节点：新加坡 2、日本 4、美国 4。

## 隔离实例上的 10 节点复测与在途核对

2026-11-29 对收敛后的 10 个节点再跑一次，每节点 3 轮横向交错，共 30 个最小请求。隔离实例复用生产同一个 `verge-mihomo.exe` 二进制另起进程，`mixed-port` 为 17897、`external-controller` 为 19097、TUN 关闭、规则只有 `MATCH,PROBE`；节点定义取自 Clash Verge 已展开的配置文件，不重新拉订阅，也不经过生产进程。

切换用 `PUT /proxies/PROBE`，随后 GET 核对 `now`；链路归属在请求在飞期间每 0.4 秒采样 `/connections`，同时匹配目标 host 与节点 `chains`。响应读完再查时连接记录已被剪除，必然失配。

9 个节点 3/3 通过且链路比对一致；`SG-02` 前两轮通过，第三轮在 5002 毫秒出现 `net:eof`，与前述 5 秒超时形态一致。按单次异常不足以剔除的判断保留全部 10 个节点。

这一类长时脚本要自带 `signal.alarm` 硬闹钟、逐条增量日志与请求级看门狗，否则外层截止杀进程会跳过清理，留下隔离进程与含节点凭据的临时配置。

## 落进 url-test 组

把候选圈定成显式节点清单，写在扩展脚本的数组里，用脚本转义拼成 `^(节点名|节点名|...)$`，`filter` 引用这个正则：

| 字段 | 值 |
|---|---|
| `type` | `url-test` |
| `include-all-proxies` | `true` |
| `filter` | 由节点数组生成的正则 |
| `url` | 目标服务的域名，使测速即连通性检查 |
| `interval` | `180` |
| `timeout` | `5000` |
| `tolerance` | `0` |
| `max-failed-times` | `3` |
| `lazy` | `false` |

后续将 `agy` 组调为 `tolerance: 100`、`max-failed-times: 1`，`香港自动` 则保持 `0` 和 `3`。经 `PUT /configs` 返回 `204` 后，连续运行 5 次 `agy -p '/usage'` 验证，均为 `exit=0`、耗时 `7s–10s`，无 `EOF`。

用显式清单而不是地区名正则，理由是候选集要按服务端接受度圈定。按地区名圈会把没有通过记录的节点带进来。

`url-test` 的选点是延迟最低者，它不检查服务端地区判定。组里全是已通过节点时，选点只在通过过的节点之间移动，这正是想要的；组里混进未通过节点时，会周期性把流量送到被拒的出口。

热加载用 `PUT /configs` 推送完整配置正文，返回 `204` 后 `/proxies` 立即反映新成员。

### 页面级验证：可显 Chrome + 隔离 mihomo

当最小生成请求能拿到 `200`，但真实页面仍报地区不支持时，需要在登录态下做页面级验证，不能用接口通过结果替代页面表现。

搭建与验证步骤：

1. 复制生产节点定义，启动独立 mihomo；只开 `mixed-port` 与 `external-controller`，关闭 TUN，只留一个 `select` 组 `PROBE`，规则设为 `MATCH,PROBE`。
2. Windows Chrome 使用独立临时 profile，带 `--remote-debugging-port`，并用 `--proxy-server` 指向隔离实例；登录一次以保留会话，再由 OMP 经 CDP 接管。
3. 每个节点对每个页面重复测试三次，用 `/connections` 的 `chains` 核对链路归属。

踩坑：

- `browser.open` 的 `argv` 代理参数在复用共享 Chromium 进程时会被忽略，需使用 `createBrowserContext({proxyServer})`。
- `browser.pages()` 返回的对象与回调中的 `page` 不保证是同一引用，按 `!==` 过滤可能误关受管标签。
- WSL 下运行 headed 浏览器需要图形显示，否则改用 Windows Chrome + CDP。

匿名逐节点测试未出现该提示；登录态下的复现条件未单独隔离。

## 证据边界

- 极简请求缺真实请求中的 `labels`、`sessionId`、`systemInstruction`、`tools`，`200` 只说明该封装被接受。
- 一次全量扫描是单次快照；重复采样只为两个节点做过。
- 切换 `url-test` 的固定成员会改变经过该组的所有流量，扫描期间同机的客户端会话会跟着换出口。
- `url-test` 组被周期性重选覆盖，切换后 `now` 可能已漂移。链路核对确认的是请求经过指定节点，不记录节点出口 IP 或远端机房分布。
- 地区判定的具体依据未公开；同一出口在不同封装下得到不同判定的原因未确定。
- 交错探测只测试了 `streamGenerateContent`，没有逐节点测试 `loadCodeAssist` 或 `aicode.googleapis.com`；此前的 `IR` 拒绝具体由哪个节点产生仍不明。

## See Also

- [代理出口 IP 指纹批量测量与形态分类](exit-ip-fingerprint-measurement.md) — 出口归属的测量方法，本文补服务端判定这一层
- [地区自动选线与测速判定：url-test 组的实测行为](regional-url-test-auto-fallback.md) — 选点、回退与测速地址的机制
- [域名定向代理规则：把指定域名固定到代理组](domain-targeted-proxy-rules.md) — 让指定域名走某个组的规则写法
- [Antigravity CLI 用量查询与配额/许可证错误分层](../ai-coding-agents/antigravity-cli-usage-and-quota-errors.md) — 该客户端的分层错误与 1008 记录
