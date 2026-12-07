# Antigravity CLI 用量查询与配额/许可证错误分层

> Sources: 本机 Antigravity CLI 1.5.10 会话与日志，2026-11-17/18；Google Antigravity CLI `/usage`、`/credits` 文档；官方 plans 文档与支持论坛表述；本机 `agy` 会话日志，2026-12-03/04；Google AI Developers Forum 与 Reddit 检索，2026-12-04；本机 `agy usage` 管道输出实测与用户 TTY 输出对照，2026-12-06；`google-antigravity/antigravity-cli` Issue #224 维护者评论与 #979 正文、本机 agy 1.5.25 ACP 截断实测与本会话两条评论，2026-12-08
> Raw: [2026-11-18 实测摘录](../../raw/ai-coding-agents/2026-11-18-antigravity-cli-usage-quota-routing.md); [2026-11-18 出口与域名对照](../../raw/proxy-ops/2026-11-18-antigravity-egress-and-domain-routing.md); [2026-11-18 会话证据](../../raw/omp-auth/2026-11-18-antigravity-cli-session-routing-and-errors.md); [2026-11-18 窗口锚点实测](../../raw/ai-coding-agents/2026-11-18-antigravity-quota-window-anchoring.md); [2026-11-29 节点地区探测](../../raw/proxy-ops/2026-11-29-node-region-acceptance-probe.md); [2026-11-29 交错稳定性探测与 5 秒 EOF 排查](../../raw/proxy-ops/2026-11-29-agy-interleaved-stability-and-eof-timeout.md); [2026-12-03 503 容量耗尽日志与检索](../../raw/ai-coding-agents/2026-12-03-agy-503-capacity-exhaustion-and-model-fallback.md); [agy usage TTY 与管道双输出格式实测](../../raw/ai-coding-agents/2026-12-06-agy-usage-tty-vs-pipe-format.md); [agy 单条 prompt 64K token 上限与通道截断差异](../../raw/ai-coding-agents/2026-12-08-agy-single-prompt-64k-cap-and-channel-gaps.md)
> Updated: 2026-12-08

## Overview

用量、配额与 credits 是三条查询路径，对应三套后端记录。错误按层分：1008 是地区资格，1001 是订阅许可证，no credits 是 credits 记录缺失，404 是请求方法不匹配。503 是模型容量耗尽，属于服务端算力层。规则命中只证明路由，不证明出口被服务端接受；旧 TUI 会话可能保留失败状态。

## 用量入口

| 入口 | 结果 |
|---|---|
| TUI `/usage` 或 `/quota` | 打开交互面板，可滚动翻页 |
| `agy -p "/usage"` | 打印文本摘要 |
| IDE Settings → Models | 列出各模型组剩余配额 |
| `/credits` | 打开 credits 面板，打印模式 `agy -p "/credits"` |

打印模式默认展开 slash 命令，`--disable-slash-commands` 关闭。`/usage` 与 `/credits` 在打印模式下都能执行。

### `agy usage` 子命令输出格式与未激活窗口哨兵（2026-12-06 实测）

直接执行 `agy usage` 时，TTY 与非 TTY 管道输出采用不同格式（单次执行实测耗时约 10 秒）：

- **TTY 交互输出**：带 `Quota:` 表头，使用空格对齐与系统本地时区（本机 `UTC+8` 显示为 `CST`）。当某组 5 小时窗口尚未开始计时（`Five Hour Limit Remaining` 为 `100%`）时，重置时间显示 `1970-01-01 08:00 CST`（即 Unix 时间戳 `0` 加上本地时区 `+08:00` 偏移）。
- **非 TTY 管道输出**（`agy usage 2>&1 | cat -A`）：省去 `Quota:` 表头，每行以单个制表符 `\t` 分隔为 4 列，时间戳转为带 `Z` 的 UTC ISO-8601 字符串（如 `Gemini Models\tWeekly Limit Remaining\t90%\t2026-12-13T04:04:31Z`，未激活窗口为 `1970-01-01T00:00:00Z`）。脚本解析优先接管道模式可直接用标准 `Date.parse()` 解析，无需处理本地缩写时区。

## 周额度窗口机制

成功输出按模型组显示周额度与重置时间。付费档另有 5 小时窗口，输出中未出现即未启用。周额度与 credits 是两套数据：周额度用尽后可以手动或自动使用 credits，没有 credits 记录时 `/credits` 报错。

重置时间的显示分两种状态（本机 2026-11-17/18 实测）：

| 组的状态 | 显示的重置时间 | 实测 |
|---|---|---|
| 组内零用量 | 本次查询时刻 + 7 天，每查一次前移一次 | 20:06 查询显示 11-25 20:06；20:17 查询显示 11-25 20:17；20:38 的 Claude/GPT 组显示 11-25 20:38 |
| 组内有用量 | 首笔未滚出用量的发生时刻 + 7 天，连续查询不移动 | 20:22:31 发起一次 Gemini 生成（日志 `streamGenerateContent`）后，20:31、20:40、21:02 三次查询都显示 98%、reset `2026-11-25T12:22:26Z`；21:02 的零用量组锚点为 `2026-11-25T13:02:27Z`（= 查询时刻 + 7 天） |

滚动 vs 日历周的判据：固定窗口下重置时间应当是不随查询时间变化的常量，实测零用量组的锚点随查询时刻前移，排除日历周与永久锚点。滚动窗口的标准读法是逐笔用量 7 天后各自滚出、分步恢复（锚点规律与实测一致），完整的恢复周期未观察。本机已有的一段对应观察：20:22:31 的生成记入用量后，20:31、20:40、21:02 查询的剩余均为 98%，锚点保持在 20:22:26 + 7 天。

例：周一 10:00 用掉 50%，周三 15:00 用掉 30%，之后停用——周二查询显示 20%、reset 下周一 10:00；下周一 10:00 后显示 70%、reset 下周三 15:00；下周三 15:00 后回到 100%、reset 恢复为「查询时刻 + 7 天」。

Pro 档为双层结构：5 小时池按会话首个请求滚动（支持社区原话 "is a rolling window, not a hard reset at a specific time of day"），叠加周封顶；撞顶后的等待等于最早一笔用量滚出窗口的剩余时间，论坛用户报的「等 3–6 天」即此（topic 114980，版主原话 "exhausted its rolling weekly allowance"）。

验证方法：先产生一笔真实用量（如一次生成），再连续查询两次；有用量组的重置时间应保持不变，零用量组每次都前移。仅靠连续查询验证不了锚点稳定性——零用量组每次都会前移。20:38 复测中出现一次 `Eligibility check failed: ... userinfo: EOF`（`www.googleapis.com` 网络抖动），重试恢复。

## 错误分层

### 1008：地区资格

`UNSUPPORTED_LOCATION` 表示账号或请求网络位置不在支持名单。错误域为 `cloudaicompanion.googleapis.com`，`error_number: 1008`。账号国家与请求出口是两项独立输入：账号与付款资料均为新加坡、请求出口为香港时仍返回 1008。

### 1001：订阅许可证

`SUBSCRIPTION_REQUIRED` 表示当前会话没有有效许可证，帮助链接指向 `https://cloud.google.com/gemini/docs/codeassist/request-license`。同一账号旧 TUI 会话报 1001，几分钟后新进程生成成功；属于瞬态状态，重试或重新登录可能恢复。

### no credits：credits 记录缺失

`agy -p "/credits"` 日志显示 `GetG1Credits: starting fetch` 后 18 微秒返回 `no credits info found`，期间没有 HTTP 请求。二进制存在 `GetG1Credits: paidTier is nil` 分支。当前账号没有 credits 记录，以 1 退出；配额与生成不受影响。

### 404：请求方法不匹配

浏览器 GET `https://daily-cloudcode-pa.googleapis.com/v1internal:retrieveUserQuotaSummary` 返回 404。无认证 `curl -X POST` 返回 401。该地址是只接受 POST 的 gRPC 方法路径（`v1internal:<method>` 是 custom verb 写法），GET 没有注册路由。

### 生成接口的 400：地区拒绝

生成接口 `daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent` 的地区拒绝表现为 HTTP `400`，`status` 为 `FAILED_PRECONDITION`，`message` 为 `User location is not supported for the API use.`。这与 `cloudaicompanion.googleapis.com` 上的 `403` / `1008` 是不同接口的不同形态，两处都可能出现，排查时按接口区分。

### 503：模型容量耗尽

`streamGenerateContent` 返回 `HTTP 503`，正文形如 `UNAVAILABLE (code 503): No capacity available for model <变体名> on the server`。变体名带强度后缀（如 `gemini-4-neon-high`）。官方回复把高峰期的 503 描述为 High 档存在队列等待，服务端是否按变体划分独立容量池没有日志证据。

`agy` 对这种错误自动重试：首次等待 4 秒，其后等待值在 5 到 29 秒之间带抖动，最多观察到 8 次；仍失败时由 `errorreport.go:282` 报 `agent executor error`。本机 2026-12-03 23:42 起的窗口内，`gemini-4-neon-high` 反复命中，报错来自 12 个不同的 goroutine；切到 `gemini-4-neon-medium` 三分钟后又开始命中，4 次重试耗尽，另有 9 次 `stream reading error: unexpected EOF` 与 503 交替出现。

客户端可做的是换基础模型族、降低并发、等待退避。官方回复把这类 503 归因于高峰时段的需求尖峰，建议把思考等级降到 `Medium` 或 `Low` 以绕开 High 档的队列等待；社区反馈该建议不能让付费账号在高峰时段稳定可用。改动客户端文件或端点不属于受支持做法。

### 传输层 EOF：不触发重试

02:17–02:23 的 `agy -p '/usage'` 实测中，四次失败运行（`cli-20261129_021930.log`、`021945.log`、`022137.log`、`022154.log`）在 `applyAuthResult` 后 `+5.02s–+5.04s`，并发访问 `www.googleapis.com/oauth2/v2/userinfo`、`daily-cloudcode-pa.googleapis.com/v1internal:loadCodeAssist` 和 `play.googleapis.com/log` 时遇到 `EOF`；随后 `doRefreshQuota` 又在 `+5.02s` 遇到 `EOF`。`server_oauth.go:112` 直接以 `Eligibility check failed: Post "https://daily-cloudcode-pa.googleapis.com/v1internal:loadCodeAssist": EOF` 退出，没有重试。

相比之下，`cli-20261129_022239.log` 在 `02:23:01.07` 遇到 `read tcp 198.18.0.1:43820->198.18.1.214:443: read: connection reset by peer`，`server_oauth.go:350` 在 1 秒后重试并成功。`+5.02s–+5.04s` 的时间与 mihomo `v1.19.33`（`DefaultTCPTimeout = 5 * time.Second`）上游拨号超过 5 秒关闭 TUN 入站连接的机制吻合，历史请求是否由此超时触发因缺少连接级拨号日志仍未确认，参见 [地区自动选线与测速判定：url-test 组的实测行为](../proxy-ops/regional-url-test-auto-fallback.md)。

## 单条 prompt 上限与截断通知的通道差异

官方在 `antigravity-cli#224` 由维护者说明：单条 prompt 上限为 64K token 量级（`v1.0.3` 起从约 48 KB 提高），`v1.2.9` 起 `agy -p` 会给出截断与错误通知。三条入口的实测表现不同：

| 通道 | 通知 | 观测样本 |
|---|---|---|
| `agy -p` | `v1.2.9` 起有截断与错误通知 | 1.0.5 约 48 KB 上限 |
| `stream-json` | 无事件、`result: SUCCESS` | 1.1.27 保留约 19.2 万字节；1.3.5 保留 191,581 字节 |
| `agy acp` | 无报错 | 1.5.25 步 0 截到 152,227 字符 |

截断从尾部切除，末尾留下 `<truncated N bytes>` 与面向工具输出的 `NOTE: The output was truncated because it was too long...`。各版本保留长度不一致，`152,227` 是本机样本的字符数，不是固定阈值。官方建议把长材料作为工作区文件传入，而不是塞进单条 prompt。实测细节见 raw。

## 出口路由

规则命中与出口合规是两件事。Clash `/rules` 显示 daily 域名命中新加坡节点规则，`/connections` 显示链路为该节点；隔离测量确认该节点出口为新加坡，仍返回 1008。换成美国节点后 `/usage` 成功。节点名不反映真实出口地区，服务端判定以请求发出的网络位置为准。

本机调用涉及的主机：

- 核心：`daily-cloudcode-pa.googleapis.com`、`cloudcode-pa.googleapis.com`
- 实验开关：`aicode.googleapis.com`
- 登录与账号信息：`oauth2.googleapis.com`、`accounts.google.com`、`www.googleapis.com`
- 遥测：`play.googleapis.com`

`aicode` 的 `fetchConfig` 超时后回退到 CCPA `ListExperiments`，不影响配额与生成。

同一出口在不同请求封装下可以得到不同判定。补齐请求身份的极简生成请求在 46 个节点返回 `200`，真实客户端完整请求在部分节点仍返回 `400`；极简请求通过不构成完整请求通过的证据，判定依据见 [按服务端地区判定探测节点](../proxy-ops/node-region-acceptance-probe.md)。

## 证据边界

- 窗口机制：逐笔滚出、分步恢复是标准读法；20:06 时 Gemini 组显示 100% 只说明当时服务端用量记录为空，清空原因（服务端批量重置、记录存活期或其他）查不到。
- 新加坡节点出口已确认为新加坡，仍返回 1008；美国节点出口已确认为美国，`/usage` 成功。节点出口地区与 Google 资格判定分别记录。
- 1001 的具体触发点没有日志证据；旧 TUI 与新进程对照确定瞬态性。
- 02:18–02:22 的 `EOF`：mihomo 的 5 秒拨号超时与源码行为及日志中的 `+5.02s–+5.04s` 时间均吻合，但这些运行期间没有连接级拨号日志或 `/connections` 抓取，无法在连接日志层面将事件与具体节点或超时一一对应；`server_oauth.go` 的重试差异来自运行日志观察，未对二进制反汇编。
- Antigravity 使用 Code Assist 后端由请求契约、错误域与社区协议确认；Google 未公开架构文档。
- 窗口结论来自单个账号、单台机器、2026-11-17/18；不推广到其他套餐、地区或节点稳定性。
- 503 的条数与时刻绑定日志快照（2026-12-04T00:31:17）；日志在持续追加，快照之后的事件未收录。
- 论坛与 Reddit 只保留标题、日期与摘要，官方原话未逐字存档。
- 本机未向 Hydrogen 发起生成请求，Hydrogen 的可用性未实测。


## See Also

- [Google Antigravity：套餐、模型、额度与地区](google-antigravity-plans-and-regions.md)
- [OMP Antigravity 认证与社区 API](../omp-auth/google-antigravity-auth-and-api.md)
- [域名定向代理规则：把指定域名固定到代理组](../proxy-ops/domain-targeted-proxy-rules.md)
- [Antigravity CLI 模型标识与推理强度](../agy-config/model-variants-and-effort.md) — 强度后缀与变体切换
