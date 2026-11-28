# 按服务端地区判定探测节点：最小生成请求法

> Sources: 本机 agy 1.5.19 服务端原始响应、本地 TLS 抓包与 Clash Verge Rev 运行时核对，2026-11-29
> Raw: [2026-11-29 节点地区可用性探测](../../raw/proxy-ops/2026-11-29-node-region-acceptance-probe.md)
> Updated: 2026-11-29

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

用显式清单而不是地区名正则，理由是候选集要按服务端接受度圈定。按地区名圈会把没有通过记录的节点带进来。

`url-test` 的选点是延迟最低者，它不检查服务端地区判定。组里全是已通过节点时，选点只在通过过的节点之间移动，这正是想要的；组里混进未通过节点时，会周期性把流量送到被拒的出口。

热加载用 `PUT /configs` 推送完整配置正文，返回 `204` 后 `/proxies` 立即反映新成员。

## 证据边界

- 极简请求缺真实请求中的 `labels`、`sessionId`、`systemInstruction`、`tools`，`200` 只说明该封装被接受。
- 一次全量扫描是单次快照；重复采样只为两个节点做过。
- 切换 `url-test` 的固定成员会改变经过该组的所有流量，扫描期间同机的客户端会话会跟着换出口。
- `url-test` 组被周期性重选覆盖，切换后 `now` 可能已漂移。
- 地区判定的具体依据未公开；同一出口在不同封装下得到不同判定的原因未确定。

## See Also

- [代理出口 IP 指纹批量测量与形态分类](exit-ip-fingerprint-measurement.md) — 出口归属的测量方法，本文补服务端判定这一层
- [地区自动选线与测速判定：url-test 组的实测行为](regional-url-test-auto-fallback.md) — 选点、回退与测速地址的机制
- [域名定向代理规则：把指定域名固定到代理组](domain-targeted-proxy-rules.md) — 让指定域名走某个组的规则写法
- [Antigravity CLI 用量查询与配额/许可证错误分层](../ai-coding-agents/antigravity-cli-usage-and-quota-errors.md) — 该客户端的分层错误与 1008 记录
