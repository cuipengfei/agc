# Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据

> Sources: 本机会话与 `gemini-web2api-go` 源码、配置、请求数据库只读查询，2026-12-15；zexadev/gemini-web2api-go README 与 `internal/app` 注释，2026-12-15 读取
> Raw: [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据（2026-12-15）](../../raw/ai-coding-agents/2026-12-15-gemini-web2api-rph-local-slot-429.md)
> Updated: 2026-12-15

## Overview

`gemini-web2api-go` 返回的 `429 direct IP slot full: rph limit reached (configure proxies to scale)` 来自本机按 IP slot 实现的限流器，不是 Google 网页端额度拒绝。默认 `per_ip_rph=80` 是作者按「单 IP 突发 80-180 次会触发 `/sorry` 重定向」取的下沿保守值；2026-12-15 本机直连 slot 顶到 80/80 时，`gemini.google.com/usage` 同期只显示已用 26%。两者统计对象不同，靠调高 `per_ip_rph` 或增加代理 slot 可放宽本地限制。

## 本地 429 与 Google 额度的区分

- OMP 的 `gemini-web-local` provider 指向本机 `http://127.0.0.1:8083/v1`。请求在 `acquireSlot` 阶段拿不到 slot 时返回 `RateLimitError`，错误文本区分直连 slot 满与代理池满。
- OpenAI 兼容端点对 `*RateLimitError` 返回 HTTP 429，`type=rate_limit_exceeded`、`code=ip_slot_full`；但 `requests` 表落盘为 `status=502`，因为 `recordRequest` 在进入 `RateLimitError` 特判前已按默认 502 记账。
- Google 网页端用量页显示的是账号订阅池额度（每 5 小时刷新并叠加周上限）。本地 RPH 限制防的是 Google 对单出口 IP 突发的 `/sorry` 拦截；被本地拒绝的请求不会发往 Google。

## IP slot 与默认参数

- 每个 IP slot 独立维护并发的 `inflight` 与 60 秒、3600 秒滑动窗口计数；`proxy_id=0` 是直连主机 IP，代理池中每个代理是独立 slot。未配代理时，所有模型共用直连 slot。
- 默认值：`per_ip_concurrent=5`、`per_ip_rpm=30`、`per_ip_rph=80`、`proxy_cooldown_min=120`、`fallback_direct=false`。
- 本机 `config.json` 只有 `host` 和 `port`，未覆盖限流字段。2026-12-15 查询 `GET /admin/api/usage` 返回直连 slot：`rph=80`、`limit_rph=80`、`rpm=1`、`limit_rpm=30`、`inflight=0`、`limit_concurrent=5`。

## 80/h 的实测依据

- README 的代理池一节的判据是 `302 → /sorry/`：单 IP 突发被拦次数为 80-180，取决于连接策略、出口质量和请求节奏。实测档位：住宅复用连接池并发 10 为 151/172/177；住宅复用连接池并发 3 为 103/111；住宅每次新建连接并发 10 为 106/109；住宅每次新建连接并发 1、间隔 24s 为 81/166；静态复用连接池并发 10 为 188。
- 连接复用值约 60%（复用 172/177 vs 新建 106/109）；平缓节奏作用更大：同一静态 IP 突发 188 次被拦，改成 10 次/分钟连打 800 次、跨 110 分钟一次没被拦。
- 被拦后是硬拦：两次复测各 30 次、间隔 20s，合计 60 次零成功，继续探测在 106-121 分钟之间恢复；代理熔断冷却默认 120 分钟据此设定。
- 对照实验：10 个 IP 各打 50 次（418 请求）零次 Google 拒绝。默认 `per_ip_rph=80` 取的是突发档实测区间的下沿。
- `ratelimit.go` 注释写明滚动 1 小时窗口是保守假设而非实测结论，真正形态更接近「突发打满就拦、慢慢打不拦」，低速率部署可以把 RPH 调高很多；并发 5 对应实测 50 并发即时全过但中长期会触发 sorry，每分钟 30 留 2× 余量。

## 2026-12-15 本机现场

- 用户遇到 advisor 首项 `gemini-web-local/gemini-4-hydrogen` 失败，错误为 `429 direct IP slot full: rph limit reached (configure proxies to scale)`，同时 `gemini.google.com/usage` 显示当前用量 26%、每周限额 3%。
- 21:53:07 只读查询 `data/gemini.db` 的 `requests` 表：全表 730 条（`status=200` 682 条、`status=502` 48 条）；最近 60 分钟 107 条，其中 `200` 的 `gemini-4-hydrogen` 52 条、`200` 的 `gemini-4-neon` 28 条、`502` 的 `gemini-4-hydrogen` 27 条。52 + 28 = 80，与直连 slot 的 `rph=80` 吻合；可见的最早 `rph` 拦截在 21:43:14，最近一条在 21:52:40，期间仍有请求成功，说明窗口按每条请求年龄逐条滑出。
- 这些 27 条 502 记录的 `error` 字段均为本地 `rph limit reached` 文本，`ttfb_ms=0`、`total_ms=0`，符合「未发往 Google」的本地拒绝路径。

## 排查与处置

- 查当前槽位占用：用 `.env` 中的 admin token 请求 `GET http://127.0.0.1:8083/admin/api/usage`（不要输出 token 明文）；查历史请求：只读查询 `data/gemini.db` 的 `requests` 表。
- 等滚动窗口滑出：不重启服务，老请求按年龄离开 1 小时窗口。
- 调高限额：在 `config.json` 增加 `per_ip_rph`（例如 150–200），重启 `systemctl --user restart gemini-web2api.service`。配置是否支持热加载未核对。
- 增加容量：按 README 在代理池添加代理，每个代理成为独立 slot；全部代理满返回 HTTP 429，不消耗 Google 配额。
- 减少占用：把 advisor fallback 链首项换成不经 8083 的模型。

## 证据边界

- 80 条成功请求只按模型归类（Hydrogen 52、Neon 28），未逐条归因到主会话、advisor 或子代理。
- 「27 条本地 429 请求未到达 Google」由 `acquireSlot` 失败即返回的代码路径推断，未抓包核对；Google 用量页 26% 来自用户提供的页面文本。
- README 的 80-180、151/172/177、106/109、188、800、110、106-121 等数字是上游作者的实测记录，本会话未重测；限流参数是否需要重启服务未核对。

## See Also

- [Gemini 网页池额度：官方口径、社区估算与本机实测修正](../ai-coding-agents/gemini-web-pool-quota-measurement.md) — Google 订阅池额度与本地限流的区分
- [Gemini 网页池反代项目对照与工具调用机制](../ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md) — 两个网页池反代项目与认证形态
- [Gemini Web2API：Windows Chrome Cookie 自动同步与恢复](gemini-web2api-chrome-cookie-sync.md) — 同一服务的 Cookie 同步与账号恢复
- [OMP advisor fallback 链解析与 web 角色 effort 层级坑](../omp-config/advisor-web-fallback-chain.md) — advisor 链首项使用 gemini-web-local 的上下文
- [uv-bun 多目标网关更新器：三服务接入与安全替换](uv-bun-multi-target-updater.md) — 同一服务的版本升级与回滚
