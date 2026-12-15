# Agent 时代的 SaaS 与 Cloudflare 建站模板格局（2026-12）

> Sources: 2026-12-15 多源研究（[A7s-AI/a7s-builder](https://github.com/A7s-AI/a7s-builder)、[qianshuixia/shrimpreel](https://github.com/qianshuixia/shrimpreel)、[AllureCurtain/sextant](https://github.com/AllureCurtain/sextant)、[saasyland/saasyland.com](https://github.com/saasyland/saasyland.com)、[FlareStarter/flarestarter](https://github.com/FlareStarter/flarestarter)、[supermemoryai/cloudflare-saas-stack](https://github.com/supermemoryai/cloudflare-saas-stack)、[wasp-lang/open-saas](https://github.com/wasp-lang/open-saas)、[nextjs/saas-starter](https://github.com/nextjs/saas-starter)、[kriasoft/react-starter-kit](https://github.com/kriasoft/react-starter-kit)、MakerKit、Supastarter、ShipFast、ShipAny 官方文档与 Reddit/HN/V2EX 讨论）
> Raw: [2026 年底 SaaS 与 AI 建站模板生态横向对比及反方核验](../../raw/agent-tooling/2026-12-15-saas-starter-ecosystem-comparison.md); [a7S Builder 仓库、引导文档与首发期 Issues 摘录](../../raw/agent-tooling/2026-12-15-a7s-builder-repo-startmd-and-issues.md)
> Updated: 2026-12-15

## Overview

在编程助手普及后，SaaS 模板包在社区（Reddit 与 Hacker News）的定位已从省去手写样板代码转向为 AI Agent 提供目录结构、类型边界以及支付、多租户与账本防漏洞护栏。截至 `2026-12-15`，市场上已有大量开源及商业同类产品；**提供 `AGENTS.md` / `CLAUDE.md` 与 skills 已是活跃模板的普遍配置，而非某一家独有**。真正拉开工程差距的指标，在于**积分账本的事务原子性、多租户权限校验是否完整、以及长期维护与测试体系是否真实可用**。

## 四大阵营与代表产品横向对比

以下对比基于 `2026-12-15` 开源仓库源码与公开官方文档快照（闭源商业产品未审计私有代码）：

| 项目 | 价格与协议 | 技术组合与部署 | 积分账本深度 | 认证与数据库方案 | 测试与成熟度现状 |
| --- | --- | --- | --- | --- | --- |
| **a7s-builder** | 免费 MIT（品牌素材除外） | TanStack Start + CF Workers/D1/R2 + `cf` CLI | 极深：37 表 26 触发器，FIFO 预占/失败退回/退款回收/审计 | 手写 PBKDF2 与会话 + 原生 SQL | 51 个测试含并发竞态；刚公开 1 天，多个首发 bug 待合（Issue #1/#4/#5/#9） |
| **ShrimpReel** | 免费 MIT | TanStack Start + Hono + CF Workers/D1/R2 + Wrangler | 很深：批次过期、生成前扣款、失败原路退回、按比例回收（扣至零）、并发防超扣 | Google OAuth 自研 session + D1 手写 SQL | 497 stars；Vitest + Playwright 并发测试；文档诚实记录 `refund.failed` 缺口 |
| **Sextant** | 免费 MIT | TanStack Start + Hono + Astro + D1/PG + Wrangler | 很深：触发器实现 reserve/commit/release、退款回收与欠额记录 | Better Auth + Drizzle（关键账务混用触发器） | 1 star；CI 含双库测试；`create-sextant@0.1.1` 滞后于主分支，PG 丢邮件 Issue #251 未解 |
| **SaaSy Land** | 网站代码 MIT（商业 CLI 除外） | TanStack Start + CF D1 + `cf` CLI | 无积分账本（Polar 订阅与许可证） | Better Auth + Drizzle | 448 stars；多浏览器 Playwright E2E CI 通过；Issue #685 指 GitHub OAuth 测试用替身 |
| **Open SaaS** | 免费 MIT | Wasp（`^0.27.0`）+ React + Node + Prisma | 仅用户余额字段与扣减退款示例，非逐笔流水账本 | Wasp 内置认证 + Prisma | 16,596 stars；多年维护；无组织/团队模型，升级建议人工移植 |
| **MakerKit** | 付费 `$199`–`$421.85` | 多套件分售；CF 版用 Workers + R2 + Postgres/Hyperdrive | 官方写明积分账本仅教程，非内置 | Better Auth / Supabase + Drizzle/Prisma | 商业长期维护；企业多团队组织与 RBAC 成熟；有单测与 Playwright E2E |
| **ShipAny** | 付费 `$199`–`$249` | Next / Vinext / TanStack + CF Workers/D1/R2 | 文档列按过期顺序消耗、流水与退款 | 后台 RBAC（组织级团队隔离未查实） | 文档列 D1 原子写测试；历史版曾修复扣款漏发分与非原子写；V2EX 反馈配置仍费时 |

其余常见参考项目的实际边界：
- **FlareStarter**（476 stars，Apache-2.0）：TanStack Start + D1 + Drizzle + Better Auth，仅覆盖 Stripe 订阅与买断、无积分账本，主分支自 `2026-08-07` 后近四个月无提交，CI 未跑 E2E。
- **Kriasoft React Starter Kit**（23,745 stars，MIT）：虽常被当作通用 React 模板，实际生产架构是三组 Cloudflare Workers + Better Auth 组织插件 + Stripe，具备 Vitest + PGlite 测试，但文档注明同一邮箱重新邀请受唯一约束限制。
- **Next.js SaaS Starter**（16,298 stars，MIT）：定位为精简学习模板，主分支停在 `2025-12-11`，源码中移除/邀请成员未检查调用者是否为 Owner 且邀请发信为 TODO（PR #266 未合），不能直接照搬上线。
- **Supermemory Cloudflare SaaS Stack**（3,760 stars）：高星陷阱代表——主分支停更于 `2024-11-05`，依赖的 `@cloudflare/next-on-pages` 已于 `2025-09` 被 Cloudflare 官方废弃，迁移 Issue `#62` 长期未完。
- **Supastarter**（`$249`–`$1,499`）与 **ShipFast**（`$199`–`$299`）：前者侧重组织、RBAC 与多框架商业售后（已移除 Lemon Squeezy，未见 Workers+D1 原生部署）；后者面向个人消费场景的快速宣传页与营销套件，缺少多租户、积分账本与 Agent 适配文档，且 Reddit 上存在购买者对代码与文档差距的负面反馈。

## 核心工程维度对照与选型结论

1. **积分账本深度分水岭**：多数模板只有订阅开关或单字段余额，难以应对 AI 任务异步渲染失败、网络连点重发和全额退款后追回余分。在已核验源码的开源 Cloudflare 模板中，**`a7s-builder`、`ShrimpReel` 与 `Sextant` 处于第一梯队**，均实现了数据库层的并发防超扣、失败释放与退款回收。
2. **手写原生 SQL vs Drizzle + Better Auth**：`a7s-builder` 与 `ShrimpReel` 在核心账本上采用手写 SQL，更容易用数据库触发器和批处理守住资金不变量，但全盘手写认证（如 `a7s-builder` 自研 PBKDF2 与会话）会提高长期二次开发成本；`SaaSy Land` 采用 `Drizzle + Better Auth` 对齐主流生态，`Sextant` 则同时采用 Drizzle 与账务触发器，证明两类工具并非互斥。
3. **MCP 定位差异**：`Open SaaS`（`wasp-agent-plugins` 内置 Chrome DevTools MCP）与 `Kriasoft`（`scripts/mcp.ts`）的 MCP 服务于开发者本地调试；`a7s-builder` 的 `/mcp`（与 `ShipAny` 管理员 API/MCP）面向外部终端客户或运营调用。
4. **场景选型**：
   - 跑通 Cloudflare 生态 AI 积分收费业务且零预算：优先参考 `a7s-builder`（建议待首发期 Issues #1/#4/#5/#9 收口，或直接抽取其 D1 账本与支付源码模块）与 `ShrimpReel`；注意跳过 `start.md` 里的商业推荐导流话术。
   - 做 Cloudflare 普通订阅 SaaS、追求主流可维护性：优先看 `SaaSy Land`（已采用 `cf` CLI 且 CI 跑通多浏览器 E2E）；需要 D1/Postgres 双库与账本可继续观察极早期的 `Sextant`。
   - 不绑定 Cloudflare、零预算通用 Web SaaS：选 `Open SaaS`（需接受 Wasp 框架与手工移植升级模式）。
   - 预算充足且要求成熟企业多团队权限与售后：选 `MakerKit`（含独立 Cloudflare + Postgres/Hyperdrive 套件）或 `Supastarter`。

## See Also

- [a7S Builder：Cloudflare AI SaaS 模板底座的源码深度、商业结构与首发边界](a7s-builder.md)
