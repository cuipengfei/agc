# 节点地区可用性探测：最小生成请求法（本机实测）

> Source: 本机会话记录，agy 1.5.19，本机 Clash Verge Rev 运行时 controller 查询、本地 TLS 抓包与服务端原始响应，2026-11-29
> Collected: 2026-11-29
> Published: Unknown

## 背景与既有结论

agy 生成失败返回 `User location is not supported for the API use.`。同段日志另有两处记录：`aicode` 的许可证查询返回 `Detected location: IR.`，错误号 `1008`；本地 TLS 抓包显示真实生成请求发往 `daily-cloudcode-pa.googleapis.com`。

控制器侧证据表明路由已生效：前置域名规则命中、`/connections` 的链路为「节点 → 目标组」。既有 wiki 结论是规则命中只证明路由，不证明出口被服务端接受。

## 三种失败的探针尝试

**1. `aicode.googleapis.com/v1alpha:fetchConfig`**

不带认证请求返回 `401`，正文为缺少认证凭据（`Request is missing required authentication credential`）。

**2. 裸 `generateContent`**

`daily-cloudcode-pa.googleapis.com/v1internal:generateContent`，两个模型名、带与不带 `project` 各测一次，全部返回：

```
403  You do not have a valid license of this product.
```

失败发生在 license 校验，没有进入地区检查。

**3. `aicode.googleapis.com/v1alpha:fetchLicenses`**

带账号 token 返回 `200` 与许可证列表（`userTier: g1-pro-tier`）。对三个节点各测一次全部 `200`，其中一个节点随后在生成接口返回 `400` 地区拒绝。该接口不按生成接口的口径判定地区。

## 抓包得到的请求契约

本地 TLS 中间人只监听回环端口，addon 只输出字段名与键名，不保存请求正文；代理与 CA 环境变量只对那一次 agy 子进程生效。

| 项 | 值 |
|---|---|
| 方法 | `POST` |
| 端点 | `https://daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse` |
| 顶部字段 | `model`、`project`、`requestType`、`userAgent`、`requestId` |
| 生成参数位置 | `request.contents`、`request.generationConfig` |
| User-Agent 头 | `antigravity/cli/1.5.19 (aidev_client; os_type=linux; arch=amd64; cl=1031513713; auth_method=consumer)` |

抓到的固定取值为 `model` 为 `gemini-4-hydrogen-medium`、`project` 为 `aicode-consumers`、`requestType` 为 `agent`、`userAgent` 为 `antigravity`。这些是客户端与服务端的契约常量，不是账号标识；客户端升级后可能变化，复跑前按版本重新抓包确认。

补齐 `model` 与 `project` 后同一端点返回 `200`，`promptTokenCount` 为 `32`，`candidatesTokenCount` 为 `1`，`finishReason` 为 `MAX_TOKENS`。

## 探针配方

**输入，全部运行时读取，不落文件**

| 输入 | 来源 |
|---|---|
| controller 地址 | 生成配置的 `external-controller` |
| controller 密钥 | 生成配置的 `secret`，只用于内存构造 `Authorization` 头，记录中写 `<CONTROLLER_SECRET>` |
| 访问令牌 | agy 的 token 文件，只用于内存构造请求头 |
| 候选节点 | `GET /proxies`，按代理类型排除 `Selector`、`URLTest`、`Fallback`、`LoadBalance` 等组 |

**循环**

1. 记录目标 url-test 组的 `now` 与 `fixed`。
2. `PUT /proxies/<group>`，正文 `{"name": <节点名>}`，固定节点，等 1 秒。
3. `GET /proxies/<group>` 核对 `now` 等于目标节点；不等则记为归属未确认，清除固定后继续下一个候选。
4. 发一次最小生成请求。
5. 请求后 `GET /connections`，确认该请求的链路末两个元素为「已固定节点 → 组名」；链路对不上则本轮结果记为归属未确认。
6. `DELETE /proxies/<group>` 清除固定，进入下一个候选。

结束后恢复 filter 并重载配置，恢复 `now`，核对组成员与规则。

**最小请求**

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

**判定**

| 响应 | 含义 |
|---|---|
| `200` | 该请求封装被接受 |
| `400` 且正文含 `User location is not supported for the API use.` | 地区拒绝，`status` 为 `FAILED_PRECONDITION` |
| `403` 且正文含 `You do not have a valid license of this product.` | 缺 `model` 或 `project`，请求构造错 |
| 连接异常或超时 | 节点不可达 |

归属未确认的结果不计入通过集合。url-test 组会被周期性重选覆盖，切换后 `now` 可能已经漂移，单靠 `PUT` 成功不能证明请求走的是目标节点。

## 全量扫描结果

本节 46 / 1 / 5 的分布来自一次未做逐请求链路核对的扫描，按上述标准应整体标为归属未确认，只作候选范围参考。

52 个叶子候选，单次请求的分布：

| 结果 | 数量 |
|---|---|
| `200` | 46 |
| `400` 地区拒绝 | 1 |
| 连接失败 | 5 |

46 个 `200` 按地区归类：加拿大 2、印尼 1、印度 1、台湾 1、新加坡 9、日本 6、泰国 1、美国 6、越南 3、韩国 2、香港 13、马来西亚 1。6 个未通过：俄罗斯 1、迪拜 1、香港 4（其中 1 个为 `400`，3 个连接失败）。

节点名以地区前缀与命名结构记录，具体变体编号不入库。

## 重复采样

对两个节点各连发 8 次：

| 节点 | `200` | `400` |
|---|---|---|
| 日本节点（原生 IP 线路） | 2 | 6 |
| 美国节点（海外中转线路） | 8 | 0 |

同一节点在单次全量扫描中返回过 `200`，真实 agy 完整请求又返回过 `400`。美国节点另有早期日志中的 `IR` 记录，与本次 8 次全通过并存，两者未收敛。

## 组收敛与核对

**第一次收敛**：46 个 `200` 中剔除重复采样 6 次 `400` 的节点与一个测试节点，得 44 个。

**第二次收敛**：只留 Google 公开支持地区中已有通过记录的地区，得 20 个，其中美国 6、新加坡 9、日本 5。香港因不在公开支持地区列表且既有记录显示香港出口仍返回 `1008`，整批剔除；其余地区没有本地通过率证据，同时剔除。

**落盘方式**

- 组名 `agy`，类型 `url-test`，`include-all-proxies: true`，`filter` 为 `^(节点名|节点名|...)$`，节点名做正则转义。
- 组参数：`url` 为 `https://daily-cloudcode-pa.googleapis.com/`，`interval` 为 `180`，`timeout` 为 `5000`，`tolerance` 为 `0`，`max-failed-times` 为 `3`，`lazy` 为 `false`。
- 节点清单写在扩展脚本数组里，用脚本拼 filter；生成配置同步改同一段 `filter`。
- `PUT /configs` 热加载返回 `204`；随后比对 `/proxies/<group>` 的成员集合与脚本计算出的集合，并核对 `/rules` 前八条（1 条 VS Code 域名规则 + 7 条 Google 域名规则）的目标。

## 证据边界

- 极简请求缺真实请求中的 `labels`、`sessionId`、`systemInstruction`、`tools`，`200` 只说明该封装被接受。
- 切换 url-test 的固定成员会改变经过该组的所有流量，包括同机正在运行的客户端会话。
- url-test 组被周期性重选覆盖：切换后 `now` 可能已漂移，逐节点归属存在不确定性。
- 地区判定的具体依据未公开，同一出口在不同封装下得到不同判定的原因未确定。
