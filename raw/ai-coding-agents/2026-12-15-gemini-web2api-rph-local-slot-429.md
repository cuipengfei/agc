# Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据（2026-12-15）

> Source: 本机会话与 `gemini-web2api-go` 源码/配置/数据库只读查询：`omp/agent/models.yml`、`/home/cpf/code-inside/gemini-web2api-go/internal/app/{ratelimit.go,gemini.go,config.go,server.go}`、`config.json`、`data/gemini.db`、`GET http://127.0.0.1:8083/admin/api/usage`、`README.md` 与 systemd 单元
> Collected: 2026-12-15
> Published: Unknown

## 1. 会话起点：两个用户问题

问题一：OMP 会话出现 advisor 请求失败与回退告警：

```
Warning: Fallback: gemini-web-local/gemini-4-hydrogen:low -> aistudio-local/gemini-4-hydrogen
Advisor request failed: 429 direct IP slot full: rph limit reached (configure proxies to scale) (type=rate_limit_exceeded param=ip_slot_full)
```

用户同时贴出 `https://gemini.google.com/usage` 页面：Pro 方案、当前用量 `已使用 26%`、重置时间 `2:19`、每周限额 `已使用 3%`、重置时间 `12月21日21:19`、额外用量已关闭，并追问为什么只用 26% 却报 429。

问题二：`GET /admin/api/usage` 显示滚动 1 小时计数正好顶在 80/80 后，用户追问为什么实现为 80/h、依据是什么。

本会话未改动任何仓库文件或本机服务配置；所有查询为只读。

## 2. 报错来源与限流实现

OMP 的 `omp/agent/models.yml` 把 `gemini-web-local` 指向 `http://127.0.0.1:8083/v1`（`api: openai-completions`），对应本机 `gemini-web2api-go`。

报错字符串在 `/home/cpf/code-inside/gemini-web2api-go/internal/app/gemini.go:376-380`：

```go
if e.ProxyID == 0 {
    return "direct IP slot full: " + e.Reason + " limit reached (configure proxies to scale)"
}
return "all proxy slots full: " + e.Reason + " limit reached"
```

`/home/cpf/code-inside/gemini-web2api-go/internal/app/ratelimit.go` 的说明与实现：

- 每个 slot 独立维护 `inflight`、`minuteWin`、`hourWin`；`proxy_id=0` 是直连主机 IP，代理池中的每个代理是独立 slot。
- `trySlotAcquire` 每次清理 60 秒和 3600 秒前的窗口时间戳，按 concurrent → rpm → rph 顺序判定；通过时同时把当前 Unix 秒追加到 `minuteWin` 与 `hourWin`。
- 默认值来自 `internal/app/config.go` 的 `defaultConfig()`：

```go
// 单出口实测 80-180 次不等（连接策略和出口质量决定），静态 IP 上 188。
// RPH 取下沿 80 保守留量；按低速率跑的部署可以调高很多 ——
// 10 次/分钟连打 800 次、跨 110 分钟一次没被拦。
PerIPConcurrent: 5,
PerIPRPM:        30,
PerIPRPH:        80,
// 实测被拦的出口 106-121 分钟自动恢复，冷却取 120 分钟。
ProxyCooldownMin: 120,
FallbackDirect:   false,
```

- `ratelimit.go` 顶部注释写明：并发 5（实测 50 并发即时全过，但中长期会触发 sorry）、每分钟 30（留 2× 余量给突发）、每小时 80（实测区间 80-180 的下沿）；并说明 `hourWin` 滚动 1 小时窗口「是保守假设而不是实测结论——真正的阈值形态更接近『突发打满就拦、慢慢打不拦』，而不是『每小时 N 次』。默认取区间下沿，宁可少发。明确按低速率跑的部署可以把 RPH 调高很多」。

本机配置状态：

- `config.json` 全文为 `{"host": "127.0.0.1", "port": 8083}`，未覆盖任何限流字段，因此生效值为默认的 concurrent=5 / rpm=30 / rph=80。
- `~/.config/systemd/user/gemini-web2api.service` 自 `Tue 2026-12-15 19:55:24 CST` 起运行，执行 `gemini-web2api-go -config /home/cpf/code-inside/gemini-web2api-go/config.json`，`EnvironmentFile` 指向 `.env`。
- 使用 `.env` 中的 admin token（未输出明文）查询 `GET /admin/api/usage`，当时返回：

```json
{"items":[{"inflight":0,"limit_concurrent":5,"limit_rph":80,"limit_rpm":30,"name":"直连","proxy_id":0,"rph":80,"rpm":1}]}
```

即直连槽位滚动 1 小时 80/80、1 分钟 1/30、并发 0/5。

## 3. 请求库统计（2026-12-15 21:53:07）

只读查询 `/home/cpf/code-inside/gemini-web2api-go/data/gemini.db` 的 `requests` 表，查询时刻为 `2026-12-15 21:53:07`：

- 全表 730 条：`status=200` 682 条，`status=502` 48 条。
- 最近 60 分钟共 107 条：
  - `200` + `gemini-4-hydrogen`：52 条
  - `200` + `gemini-4-neon`：28 条
  - `502` + `gemini-4-hydrogen`：27 条
- 成功通过的 52 + 28 = 80 条，与直连槽位 `rph=80` 一致。所有模型共用 `proxy_id=0` 这一个直连 slot。
- 27 条 `502` 记录的 `error` 字段均为 `direct IP slot full: rph limit reached (configure proxies to scale)`，输入字段包含 `106121` 等常见请求体量，`ttfb_ms=0`、`total_ms=0`。
- 可见的最早 `rph` 拦截发生在 21:43:14，最近一条被拦截记录在 21:52:40；同一时间段仍有部分请求成功，说明窗口按每条请求的年龄逐条滑出，而不是整点重置。
- 最近 2 小时共 139 条记录；其中占用过 slot 的请求 112 条，最早一条在 20:16:53。

为什么数据库记成 `502`、客户端看到 `429`：

- `/home/cpf/code-inside/gemini-web2api-go/internal/app/server.go:355-360` 与 `670-675` 对 `*RateLimitError` 调用 `writeJSON(w, 429, ...)`，返回体为 `type: rate_limit_exceeded`、`code: ip_slot_full`。
- 同一失败分支在进入 `RateLimitError` 特判前先调用 `recordRequest(..., status, err.Error(), stream)`，其中 `status` 初始为 502（仅 `ModelDowngradedError` 会改成 429）。所以响应实际是 429，`requests` 表落盘为 502。

## 4. README 中的默认值实测依据

`/home/cpf/code-inside/gemini-web2api-go/README.md` 的「代理池」一节记录：

- 单 IP 突发到一定次数会被重定向到 `google.com/sorry/index`，这个次数是 `80-180`，由连接策略、出口质量和请求节奏共同决定；判据只认 `302 → /sorry/`。
- 实测表（出口 / 连接策略 / 并发 / 节奏 / 被拦时的成功次数）：
  - 住宅 / 复用连接池 / 10 / 无间隔：`151 / 172 / 177`
  - 住宅 / 复用连接池 / 3 / 无间隔：`103 / 111`
  - 住宅 / 每次新建连接 / 10 / 无间隔：`106 / 109`
  - 住宅 / 每次新建连接 / 1 / 间隔 24s：`81 / 166`
  - 静态 / 复用连接池 / 10 / 无间隔：`188`
  - 静态 / 复用连接池 / 1 / `10 次/分钟`：`800 次没被拦`
- 连接复用值约 `60%`：并发 10、两臂同起跑、全程 80 秒，复用 172/177，新建 106/109。
- 平缓节奏：同一静态 IP 突发 188 次被拦，改成 10 次/分钟连打 `800 次、跨 110 分钟一次没被拦`。因此默认 `per_ip_rph=80` 是保守下沿，低速率部署可调高。
- 被拦之后是硬拦：两次复测、每次 30 次、间隔 20s，合计 60 次零成功；继续探测在 `106-121 分钟`之间恢复；代理熔断冷却默认 120 分钟据此设定。
- 对照：10 个 IP 各打 50 次（418 请求）零次 Google 拒绝。默认 `per_ip_rph=80` 落在突发档实测区间的下沿。
- 每个代理是独立 IP slot，享有独立并发/RPM/RPH 配额；配了代理后默认不退回直连；全部代理满返回 HTTP 429，不消耗 Google 配额；代理全部停用或熔断返回 HTTP 502 `proxy_unavailable`。

## 5. 两个限制的区分与处置选项

- Google 网页端用量页（26%、每周 3%）统计的是账号订阅池的算力额度，每 5 小时刷新并叠加周上限；`gemini-web2api-go` 的 `per_ip_rph=80` 防守的是 Google 对单出口 IP 突发的 `/sorry` 反爬拦截。两者不是同一套计数。
- 本次 27 条被本地 `RateLimitError` 拦下的请求在 `slot` 获取阶段就返回，没有发往 Google，所以 Google 用量页不会因它们增长。这一点由错误路径代码推断，未在本会话做抓包核对。
- 可选处置：
  1. 等待滚动窗口滑出，不重启服务；每过一秒/分钟会有相应老请求离开 1 小时窗口。
  2. 在 `config.json` 增加 `per_ip_rph`（例如 150–200），重启 `systemctl --user restart gemini-web2api.service` 生效。配置是否支持热加载未核对。
  3. 按 README 在管理面板「代理池」添加代理，每个代理成为独立 slot，总容量随代理数增加。
  4. 把 advisor fallback 链首项从本机反代换走，减少 8083 的请求占用。

## 6. 未核对与证据边界

- 80 条成功请求只按模型归类（Hydrogen 52、Neon 28），未逐条归因到主会话、advisor、子代理或其他调用方。
- 未抓包验证 27 条本地 429 请求完全未到达 Google；结论来自本地代码在 `acquireSlot` 失败即返回。
- 限流参数改动是否需要重启服务的结论未核对，仅知道服务启动命令读取 `-config config.json`。
- README 的 80-180、151/172/177、106/109、188、800、110、106-121 等数字是上游作者记录的实测，本会话未重新测。
- Google 用量页 26% 来自用户提供的截图文本，本会话未再登录网页核对。
