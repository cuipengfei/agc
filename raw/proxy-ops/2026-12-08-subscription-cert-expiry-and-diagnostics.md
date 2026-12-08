# Windows 本机订阅转换服务的证书失效与脱敏诊断

> Source: 本机 2026-12-08 排障会话、Windows PowerShell 与 Bun 命令输出
> Collected: 2026-12-08
> Published: Unknown

## 用户问题

用户报告 Windows 宿主 `8766` 端口上的 Clash 订阅刷新返回 `502`，要求查明原因和合适修复。调查后，用户明确授权忽略该证书检查，并要求补充不含凭据的阶段、HTTP 状态和错误代码记录。

## 故障定位

Windows `127.0.0.1:8766` 由 `bun.exe` 正常监听。直接请求 `/hongmo.yaml` 得到：

```text
Status: 502
Subscription refresh failed at subscription refresh
```

使用部署目录中的真实 `server.mjs`，在 Windows Bun 1.4.5 中调用 `fetchSubscription`，凭据仅从本机登录文件读取到内存，不打印：

```text
{"runtime":"1.4.5","credentialPresent":true}
{"stage":"metadata","errorName":"TypeError","errorCode":"CERT_HAS_EXPIRED","elapsedMs":3316}
{"stage":"result","ok":false,"errorName":"TypeError","errorCode":"CERT_HAS_EXPIRED"}
```

OpenSSL 独立连接固定元数据接口并验证证书：

```text
subject=CN=*.00ee00web.cn
issuer=C=US, O=Let's Encrypt, CN=YR1
notBefore=Sep  9 12:43:39 2026 GMT
notAfter=Dec  8 12:43:38 2026 GMT
verify return:1
depth=0 CN=*.00ee00web.cn
verify error:num=10:certificate has expired
notAfter=Dec  8 12:43:38 2026 GMT
```

检查时的 WSL UTC 时间为 `2026-12-08T13:25:16Z`，证书到期时间换算为 UTC+8 的 `2026-12-08 20:43:38`。请求在 TLS 校验阶段失败，尚未收到认证响应，也没有进入订阅下载或解密步骤；登录凭据和后续下载是否正常均未被本次失败证实。

## 获授权的修改

仅对固定订阅元数据接口 `https://tencentapi.00ee00web.cn/hihonorcloud/oauth2/v1/user/getSubscribe` 的 `fetch` 增加 `tls: { rejectUnauthorized: false }`。订阅下载请求继续使用默认 TLS 校验，不添加该选项。

请求处理器增加持久化 JSON Lines 错误日志，文件为部署目录下的 `server-errors.jsonl`。每条记录固定包含：

```text
timestamp
event
stage
errorName
errorCode
httpStatus
```

`event` 为 `subscription_refresh_failed`。`stage` 可区分 `login information`、`subscription metadata`、`subscription download` 和 `decryption`；`errorCode` 取运行时错误的 `error.code`，其次取 `error.cause.code`；`httpStatus` 取错误携带的上游状态，其次取已成功取得的订阅响应状态。日志不记录登录凭据、完整订阅地址、响应正文或节点信息。

`fetchSubscription` 在元数据 HTTP 非成功状态时保留 HTTP 状态，在下载 HTTP 非成功状态时保留对应状态，并在 transport 或 TLS 错误上保留原始 `code` 与请求阶段。面向本机 HTTP 客户端的 `502` 正文沿用原有阶段文案。

## 验证结果

Windows Bun 运行部署目录的 `server.test.js`：

```text
10 pass
0 fail
14 expect() calls
Ran 10 tests across 1 file.
```

另以隔离预加载脚本驱动真实请求处理器，覆盖元数据 HTTP 401、下载 HTTP 503、元数据 `ECONNRESET`、下载 `CERT_HAS_EXPIRED`、解密失败和登录文件 `ENOENT` 六种路径。六条持久化 JSON 记录均通过字段、阶段、状态与错误代码断言；测试凭据字符串与订阅 URL 查询参数均未出现在日志中，日志也未包含 `https://`。

通过 Startup 快捷方式重启指定转换进程后，服务仍仅监听 `127.0.0.1:8766`。真实订阅验证输出为：

```json
{"status":200,"contentType":"application/yaml; charset=utf-8","nodeCount":59,"groupCount":9}
```

59 个节点与 9 个分组是 2026-12-08 本次订阅快照，不是固定规模承诺。
