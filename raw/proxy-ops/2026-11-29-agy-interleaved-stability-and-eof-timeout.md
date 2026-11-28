# agy 候选池交错稳定性探测与 5 秒 EOF 排查（本机实测与源码核对）

> Source: 本机隔离 verge-mihomo.exe v1.19.33 探测输出、agy 1.5.19 日志 cli-20261129_021757.log 至 cli-20261129_022346.log、MetaCubeX/mihomo Meta 分支源码、Clash Verge Rev 配置变更与 5 次 /usage 复测，2026-11-29
> Collected: 2026-11-29
> Published: Unknown

## 一、隔离内核 20 节点 × 3 轮横向交错稳定性测试

基于同日此前收敛的 20 节点 `agy` 组（美国 6、新加坡 9、日本 5），使用独立 `verge-mihomo.exe`（混合端口 `17897`、控制端口 `19097`，关闭 TUN，临时配置存于 `/tmp` 并在结束后删除）执行 3 轮横向交错测试：每轮依次遍历 20 个节点各发 1 次 `POST https://daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse`（`maxOutputTokens: 1`），共 60 次请求。

汇总结果：

| 结果档位 | 节点数 | 构成与耗时特征 |
|---|---|---|
| 3/3 全通过 | 13 | 全部返回 HTTP `200`，无 `400`/`403` 地区拒绝；涵盖新加坡海外中转 3（AnyTLS）、新加坡专线 2（VLESS）、日本海外中转 1（AnyTLS）、日本融合/专线 3（VLESS）、美国海外中转 1（AnyTLS）、美国专线 3（VLESS），单次耗时在 `1963ms–6229ms` 之间 |
| 2/3 部分通过 | 1 | 新加坡专线 1（VLESS）：R1 `3931ms` 通过、R2 在 `5002ms` 报 `SSL: UNEXPECTED_EOF_WHILE_READING`、R3 `2835ms` 通过 |
| 0/3 全失败 | 6 | 全部 4 个 `CF优选`（VLESS：新加坡 2、日本 1、美国 1）与 2 个 `直连`（AnyTLS：新加坡 1、美国 1），18 次请求全部在 `5001–5003ms` 报 `SSL: UNEXPECTED_EOF_WHILE_READING`；在运行中 Clash 的 `url-test` 历史中也持续为 `delay=0` |

稍早 `02:24` 被中止的一轮探针中，上述 13 个 3/3 节点里另有 3 个新加坡节点出现过超时：2 个新加坡海外中转节点各 1 次 `5002–5006ms` `SSL EOF`，1 个新加坡专线节点 1 次 `25` 秒 TLS 握手超时。剔除上述 6 个 0/3 节点、1 个 2/3 节点以及 3 个在 `02:24` 出现过超时的新加坡节点后，两批测试均零失败的节点共 10 个：新加坡 2 个（海外中转 1、专线 1）、日本 4 个（海外中转 1、融合/专线 3）、美国 4 个（海外中转 1、专线 3）。

节点名按地区、线路类型与协议记录，具体编号、凭据与机场名称已脱敏。

## 二、`02:17–02:23` 期间 `agy -p '/usage'` 间歇 `EOF` 日志摘录

在配置缩窄前，`02:17–02:22` 连续运行 6 次 `agy -p '/usage'`：2 次成功（`02:17`、`02:20`），4 次失败并输出：

`error: Eligibility check failed: Post "https://daily-cloudcode-pa.googleapis.com/v1internal:loadCodeAssist": EOF`

核对 `~/.gemini/antigravity-cli/log/` 中对应的 8 份日志（`cli-20261129_021757.log`、`cli-20261129_021930.log`、`cli-20261129_021945.log`、`cli-20261129_022012.log`、`cli-20261129_022137.log`、`cli-20261129_022154.log`、`cli-20261129_022239.log`、`cli-20261129_022346.log`）：

- 4 次失败（`021930`、`021945`、`022137`、`022154`）具有相同时间线：`applyAuthResult` 后约 `+5.02s–+5.04s`，并发请求的 `www.googleapis.com/oauth2/v2/userinfo`、`daily-cloudcode-pa.googleapis.com/v1internal:loadCodeAssist` 与 `play.googleapis.com/log` 同时返回 `EOF`；随后 `doRefreshQuota` 再次请求 `loadCodeAssist`，又在 `+5.02s` 返回 `EOF`，`server_oauth.go:112` 打印 `Validation failed: Post "...:loadCodeAssist": EOF` 后直接退出，不触发重试。
- `cli-20261129_022239.log` 中，`02:22:39.84` 鉴权后前几轮请求同样每隔 `5.02` 秒报 `EOF`（`02:22:44.88`、`02:22:49.90`、`02:22:54.92`、`02:22:59.94`）；到 `02:23:01.07` 收到 `read tcp 198.18.0.1:43820->198.18.1.214:443: read: connection reset by peer` 时，`server_oauth.go:350` 打印 `Eligibility check attempt 1 failed transiently, retrying in 1s`，1 秒后重试成功并返回配额。
- 同期运行中 Clash 的 `url-test` 历史记录显示：`02:19:55` 时 1 个日本中转节点与 3 个新加坡中转节点记为 `delay=0`，`02:20:00` 时 1 个美国中转节点记为 `delay=0`，随后于 `02:20:07–02:20:10` 恢复为 `104–320ms`。
- 本机 Clash Verge Rev 的 `logs/` 目录未记录 `02:17–02:22` 的连接级 dial 日志，且当时未实时抓取 `/connections`。

## 三、`MetaCubeX/mihomo` 源码核对（`Meta` 分支，本机运行 `v1.19.33`）

- `component/dialer/dialer.go` 定义 `DefaultTCPTimeout = 5 * time.Second`、`DefaultUDPTimeout = DefaultTCPTimeout`。
- `constant/adapters.go` 中 `DefaultTCPTimeout = dialer.DefaultTCPTimeout`。
- `tunnel/tunnel.go` 的 `handleTCPConn(connCtx C.ConnContext)` 在函数入口注册 `defer func(conn net.Conn) { _ = conn.Close() }(connCtx.Conn())`，随后创建 `ctx, cancel := context.WithTimeout(context.Background(), C.DefaultTCPTimeout)` 调用 `retry(ctx, proxy.DialContext)`；当上游代理在 5 秒内未建立连接并报错返回时，`handleTCPConn` 直接 `return` 并关闭已接入的 TUN 本地连接。

## 四、`agy` 组二次收敛与热重载验证

- 扩展脚本 `profiles/sp3Cp6NUswJp.js` 与生成配置 `clash-verge.yaml` 同步调整：
  - `agyNodes` 从 20 个缩窄为上述 10 个零失败节点。
  - `auto()` 增加可选参数，仅把 `agy` 组调整为 `tolerance: 100`、`max-failed-times: 1`；`香港自动` 维持原有 `tolerance: 0`、`max-failed-times: 3`。
- 验证过程：
  - `bun -e` 执行 `sp3Cp6NUswJp.js` 中的 `main()`，核对输出的 `agy` 组正则、10 个候选名称、`tolerance: 100`、`max-failed-times: 1` 与 `香港自动` 字段无误。
  - 经本地 controller（认证已配置，密钥已脱敏）`PUT /configs` 热重载，返回 HTTP `204`；随后查询 `/proxies/agy` 确认成员数为 `10`、`fixed` 为空，主选择组保持 `香港自动`，前 `8` 条 `/rules` 未变。
  - 改后连续执行 5 次 `agy -p '/usage'`：5 次均 `exit=0`，耗时分别为 `9s`、`8s`、`7s`、`10s`、`9s`，均正常输出配额，未出现 `EOF`。

## 五、证据边界

- 隔离交错探测仅测试 `streamGenerateContent`，未逐节点复测 `loadCodeAssist` 与 `aicode.googleapis.com`；历史 `IR` 拒绝对应的具体节点仍未知。
- `02:18–02:22` 期间缺少连接级 dial 日志与 `/connections` 抓取，mihomo 的 5 秒拨号超时在源码机制与 `+5.02s–+5.04s` 时间点上与日志吻合，但是否逐条由该超时触发、以及当时每次失败经过的具体节点仍待连接级记录核实。
- `agy` 对 `EOF` 不重试、对 `connection reset by peer` 间隔 1 秒重试的差异来自运行日志直接观察，未对二进制做反汇编核对 `server_oauth.go` 的全部重试分支。
