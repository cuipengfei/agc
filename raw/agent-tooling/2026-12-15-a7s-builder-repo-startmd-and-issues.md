# a7S Builder（A7s-AI/a7s-builder）仓库、引导文档与首发期 Issues 摘录

> Source: https://github.com/A7s-AI/a7s-builder ; https://builder.a7s.ai/zh/ ; https://builder.a7s.ai/start.md ; https://skillget.dev/listings/a7s-ai-a7s-builder?lang=en ; https://bizgut.com/zh-hans/founders/liu-xiaopai/synthesis/ ; https://mrrteardown.com/case/raphael-ai/ ; https://www.v2ex.com/t/1118839 ; https://i5z.net/detail/1682 ; https://www.v2ex.com/t/1263925
> Collected: 2026-12-15
> Published: 2026-12-15

## 1. GitHub 仓库硬指标与结构快照（2026-12-15）

- 仓库：`A7s-AI/a7s-builder`
- 简介：`Wish-driven coding for production-grade products — Agent-native full-stack builder for Cloudflare Workers, D1, R2, payments & a7S growth. (MIT)`
- 组织：`A7s-AI`（A7s AI，Location: Singapore，Website: `https://a7s.ai`），同组织其他公开仓：`a7s`（18 stars、7 forks）、`orca-wechat`（0 stars）、`.github`（0 stars）
- 创建时间：`2026-12-14T15:33:41Z`
- 最近推送：`2026-12-15T10:21:47Z`
- Updated：`2026-12-15T12:06:05Z`
- Stars：`120`；周级序列 `/repos/A7s-AI/a7s-builder/stargazers/history`：`[{"week":1797120000,"total":120,"days":[0,104,16,0,0,0,0]}]`（仅 2 天数据；`/stargazers` 带时间戳端点返回 HTTP 404）
- Forks：`57`
- Watchers：`0`
- Issues：`7` open、`0` closed
- Pull Requests：`7` open、`0` merged、`0` closed
- Discussions：`0`
- Releases：`8` 个（`v1.0.0` 发布于 `2026-12-14T15:35:06Z`，`v1.0.7` 发布于 `2026-12-15T10:21:58Z`）
- 主分支提交数：`8` 次，全部署名为 `A7s AI <builder@a7s.ai>`
- License：MIT（`LICENSE` 与 `THIRD_PARTY_NOTICES.md` 注明源码与合成示例数据为 MIT，保留品牌标识、肖像与小程序二维码）
- GitHub Actions `Release & Deploy Website`：最近 5 次运行（`v1.0.3`、`v1.0.4`、`v1.0.5`、`v1.0.6`、`v1.0.7`）中 4 次 `success`、`v1.0.6` `failure` 后 20 分钟内由 `v1.0.7` 修复；`.github/workflows/` 下仅 `release.yml`
- 全仓文件统计：389 个文件，总计 `25682175` 字节（约 25.7 MB），51 个测试文件，12 份 `.sql` 迁移文件
  - `template/`：134 文件（11,846,082 字节）
  - `website/`：52 文件（9,273,149 字节）
  - `docs/`：9 文件（2,086,838 字节）
  - `modules/`：109 文件（1,517,910 字节）
  - `scripts/`：60 文件（657,553 字节）
  - `START.md`：162,083 字节；`README.md`：19,376 字节；`README.zh-CN.md`：19,685 字节；`AGENTS.md`：11,069 字节

## 2. 官网（builder.a7s.ai/zh/）与 Agent 引导文档（builder.a7s.ai/start.md）摘录

- `https://builder.a7s.ai/zh/`：
  - 主标语：`许愿式编程，做出生产级产品`、`把下面这句话发给编程 Agent。登录、收款、积分，我们写好了。用 A7s.ai 分析用户行为，知道该改什么。`
  - 提供 3 个浏览器本地运行的假数据交互演示案例：动画 MV 工作室、小满的合作报价、11 月店铺对账。
  - 页面底部展示四家赞助商带推广参数链接：`https://bf16.ai/?ref=s7racemv`、`https://evolink.ai/signup?aff=GGx8`、`https://waffo.ai/?ref=RAPH01`、`https://app.dodopayments.com/partners/W5PU4ZrGTK/signup`。
- `https://builder.a7s.ai/start.md`（`v1.0.7`，1,455 行，与仓库 `START.md` 字节同步）：
  - 目标模型与宿主推荐：`GPT-6.3-Astra` with `Codex` or `Orca`（also compatible with `Claude Code` and `Antigravity`）。
  - 核心基础设施标准：Cloudflare Workers (Static Assets) + D1 + private R2 + Queues + Cron + Containers (`MEDIA_RENDERER` 4..32 slots) + `@cloudflare/sandbox` + Cloudflare Email + Turnstile；强制使用 `cf@1.0.0` CLI 与 `cloudflare.config.ts`，明确禁止 `wrangler` 与 `wrangler.toml`/`wrangler.jsonc`。
  - 启动预算说明：本地预览 `$0`（无 Docker、无 AI API Key、无商户账号）；上线估算 Cloudflare Workers Paid `$5/mo` 起 + 约 `$10` 起步 API 额度示例。
  - 十个可按需拼装模块（`scripts/create.mjs` 支持 `--plan`、`--preset launch-assistant`、`--modules`、`--brief`、`--add` 并保留自定义 `src/routes/index.tsx`）：`launch-assistant`、`image`、`video`、`tts`、`agent-api`、`media`、`sandbox`、`marketing`、`a7s`、`commerce`（alias: `credit-packs`）。
  - AI 供应商策略：未选定模态时推荐默认官方赞助商 `BF16.ai`（文本，`https://bf16.ai/?ref=s7racemv`，`+20%` 首充赠金）和 `EvoLink`（多媒体，`https://evolink.ai/signup?aff=GGx8`）；内置备选 `OpenRouter`（仅标准 Commerce 实时模式，Owner Studio 与 `acceptanceOnly` 模式显式拒绝非默认文本供应商）；`fal.ai` 无内置适配器（`no fal adapter ships in this release`），需自行实现 `ProviderRegistry` 适配器。
  - 支付渠道策略：AIGC 生成产品或无海外公司的个人开发者默认优先推荐 `Waffo Pancake`（`https://waffo.ai?ref=RAPH01`，首 `$1,000` 免手续费）；有海外公司的非 AIGC 通用 SaaS 推荐 `Dodo Payments`（`https://app.dodopayments.com/partners/W5PU4ZrGTK/signup`，`3.8% + $0.40` + 首 `$200` 免手续费）；`Stripe` 作为内置选项端到端接入。
  - 个人品牌与免费咨询引导：Section 4 要求当用户想法模糊时推荐「AI 刘小排」微信小程序二维码（`https://builder.a7s.ai/assets/ai-liuxiaopai-qr.png`）；结尾 Easter Egg 要求在首次本地预览或生产部署成功时附带提及创始人刘小排（`Liu Xiaopai`）、X `@bourneliu66` 与微信公众号「刘小排r」。
  - 数据驱动迭代与外部接口：集成 `A7s.ai`（免费版 5 站 / 每月 10 万真人 PV，AI 爬虫不计费；`a7s_visitor_id` 32 位十六进制无 PII 归因透传），配套本地 `pnpm growth` CLI（`site` / `read-event` / `cmo` / `preview` / `draft`）。

## 3. 核心源码一手核验摘录

- `package.json`：`name: "@a7s-ai/a7s-builder"`, `private: true`, `version: "1.0.7"`, `engines.node: ">=24.0.0"`, `packageManager: "pnpm@10.34.5"`（未发布公共 npm 包）。
- `template/package.json`：依赖 `@tanstack/react-router` `1.171.0`、`@tanstack/react-start` `1.170.1`、`react` `19.2.7`、`@biomejs/biome` `2.6.11`、`cf` `1.0.0`、`vite` `8.4.2`、`typescript` `~5.9.0`、`@playwright/test` `1.62.0`。
- `template/site.config.json`：默认 `officialDemo: false`、`testProtection: false`、`publicAgentGuide: false`、`analytics.enabled: false`、`analytics.siteKey: ""`、`analytics.cookieless: true`。
- `template/src/analytics.ts`：`initAnalytics` 在 `config?.siteKey` 为空时直接返回 `null`，不会向页面注入 `https://a7s.ai/js/a7s.js`。
- `template/src/media/rpc.ts`：实现 Streamable HTTP JSON-RPC 2.0 MCP（`protocolVersion = '2025-11-25'`），支持 `initialize`、`notifications/initialized`（`202`）、`ping`、`tools/list`、`tools/call`。
- `modules/commerce/src/commerce/db.ts`：直接封装 Cloudflare D1 `Database` / `Statement` 的 `prepare`/`bind`/`batch` 原生 SQL 调用，未引入 Drizzle 或 Prisma；包含 `bytes`、`hex`、`digest`（SHA-256）、`mac`（HMAC-SHA256）、常量时间字符串对比 `same()` 与 32 字节随机 `token()`。
- `modules/commerce/src/commerce/password.ts`：基于 Web Crypto API 自实现 PBKDF2-SHA256（`PBKDF2_ITERATIONS = 100_000`、`SALT_BYTES = 16`、`DERIVED_BITS = 256`），含 `DUMMY_SALT` / `DUMMY_HASH` 防用户枚举时序差异，以及已存在无密码账号必须先登录后走 `/auth/password/change` 防账号接管。
- `modules/commerce/commerce/migrations/`（`0001`–`0008`，共 37 张表、26 个触发器与视图 `starter_batch_balance`）：
  - `0002_billing.sql`：`starter_payment_events`（4 列幂等表）、`starter_credit_batches`、`starter_tasks`（`held`/`spent`/`released`）、`starter_holds`、`starter_credit_ledger`（`grant`/`hold`/`spend`/`release`/`reclaim`/`admin_adjust`），触发器 `starter_allocate_task` 用 SQL 窗口函数按 `ORDER BY expires IS NULL, expires, starts, id` FIFO 分配可用批次并原子抛出 `RAISE(ABORT, 'starter_insufficient_credits')`。
  - `0008_consistency_and_hardening.sql`：在 D1 强制 `PRAGMA foreign_keys = ON` 下严格按叶到父删表、父到叶重建并回填数据，安装 `starter_charges` 在 `WHERE refunded = 0` 下的部分唯一索引、并发乐观锁、防重叠有效服务窗口、防已删账号结算与不可篡改审计日志触发器。
- `modules/commerce/src/commerce/providers/waffo.ts` & `stripe.ts`：
  - `waffo.ts` 使用 `@waffo/pancake-ts` 创建结账与 `verifyWebhook`，校验 `environment` 与 `storeId`，校验货币小数位 `minor()`，并在调用 `fetch` 时传入 `redirect: 'error'`。
  - `stripe.ts`（`stripeVersion = '2025-02-24.acacia'`）按 `livemode`、金额与明细核验，所有含 `proration` 的发票路由至 `proration_requires_review` 人工复核以防双倍发放周期积分。
- `modules/commerce/commerce/tests/r15-atomicity-and-late-payment.test.ts`（803 行）：使用 `interceptNextBatch` 注入并发竞态，测试迟到续费、周期收敛、原子扣分与退款回收。

## 4. 首发期 GitHub Issues 与 PRs 快照（2026-12-14 至 2026-12-15）

所有 Issue 与 PR 在快照时均为 `open`，0 `closed` / 0 `merged`：

- **Issue #1**（`jidekaixin2dian`，2026-12-14T20:07:48Z，Windows 兼容性）：报告 `scripts/create.mjs` 的 `filesUnder()` 用 `path.join` 在 Windows 生成反斜杠路径导致报错等 4 处问题；`stud-f` 在 `v1.0.2` 复现补充；维护者 `liuxiaopai-ai` 在 `v1.0.4`（2026-12-15T07:18）发布修复，但因缺乏原生 Windows 环境等待报告人复测确认。
- **Issue #4**（`CyrusJun`，2026-12-15T03:05:03Z，Node.js 26 LTS）：报告 `test:core` 及 `test:*` 脚本使用 `--experimental-transform-types` 在 Node `v26.14.0` 下直接报错，`liuxiaopai-ai` 确认属实；`jgsliu7` 提 PR #2（+39/-16，8 文件）待合。
- **Issue #5**（`netlogs`，2026-12-15T10:31:25Z，Workers `redirect: 'error'`）：报告模板 `cloudflare.config.ts` 仅开启 `nodejs_compat`、未开启 `fetch_redirect_error` 兼容旗标，导致 `workerd` 下 AI 与支付适配器在发请求前直接抛错；`liuxiaopai-ai` 于 15 分钟后（10:46:21Z）回复在 `v1.0.7` 真实 `workerd` 复现 100% 属实并全库排查了其余调用点；`netlogs` 提 PR #10（+12/-1，3 文件）待合。
- **Issue #6**（`netlogs`，2026-12-15T10:31:33Z）：站主账户登录模式下生成的 CI 固定关闭 Commerce 导致部署预检失败；PR #11 待合。
- **Issue #7**（`netlogs`，2026-12-15T10:31:38Z）：替换示例博客 slug 后营销 SSR 测试仍要求旧文章返回 200；PR #12 待合。
- **Issue #8**（`netlogs`，2026-12-15T10:31:43Z）：从 Dodo 客户门户返回账户页丢失当前语言；PR #13 待合。
- **Issue #9**（`netlogs`，2026-12-15T10:31:48Z）：Waffo 付款跳回早于 Webhook 入账时账户页停留在待付款，原因在于 `monitorSpace` 每 15 秒只查 `viewKey` 不刷新订单；`liuxiaopai-ai` 在 10:45:33Z 确认属实；PR #14 待合。
- **PR #3**（`jgsliu7`，2026-12-15T01:44:50Z，+220/-13，3 文件）：修复生成器 `--brief` 否定词作用域、symlink `--target` 等问题。

## 5. 自动化扫描误报与创始人口径外部核查

- **Skillget 误报（`https://skillget.dev/listings/a7s-ai-a7s-builder?lang=en`，2026-12-15）**：显示 `Health Pass`（MIT、88 stars）但 `Security Audit: Fail`，列出的 `Code Fail` 命中全部为：`modules/commerce/commerce/bindings.ts` / `local.mjs` / `local-smoke.mjs` 的 `process.env`、`spawnSync`、网络请求，以及 `tests/fixture.ts` 中的 `exec()` 和 `tests/google.test.ts` 中的测试密钥处理。
- **创始人与 Raphael AI 背景外部审慎分析**：
  - `https://bizgut.com/zh-hans/founders/liu-xiaopai/synthesis/`（2026）与 `https://mrrteardown.com/case/raphael-ai/`（2026-11）：指出刘小排（前猎豹总监）对外口径称产品矩阵年收入接近 1000 万人民币 / $1M ARR、2025 年初单月超 $90,000、Raphael 上线首月每天 $400–$700，均为创始人口述或第三方转述，无公开审计账单且无法按单产品拆分；其同时运营付费 AI 编程课与 1000 元付费文章。
  - `https://www.v2ex.com/t/1118839`（2025-03-16）：曾有 V2EX 用户质疑 Raphael AI 百万月活宣传与 SEO 工具查询差异；后续第三方文章引述 Similarweb 录得 2025 年 4 月 86.4 万访客、2026 年 10 月 179 万次访问。
  - 关联产品 A7s.ai 发布反馈：`https://i5z.net/detail/1682`（2026-12 中文自媒体转述免费 5 站 / 10 万真人 PV、AI 爬虫不计费）；`https://www.v2ex.com/t/1263925`（2026-12-11，2 条回复，暂无深度评测）；`https://news.ycombinator.com/item?id=50838194`（Show HN: A7s，2026-12-10，1 point / 0 comments）。
