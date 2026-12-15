# OMP advisor fallback 链解析与 web 角色 effort 层级坑

> Sources: 本会话取证（本机 @oh-my-pi/pi-coding-agent 18.6.3 安装源码直读 + 探针复现）, 2026-10-07; 本机安装包 @oh-my-pi/pi-coding-agent 19.4.0 源码直读, 2026-12-01; 本机 cfg:// 读写、AGC `models.yml` 与 `pull.sh` 输出, 2026-12-15；本机 gemini-web2api-go 本地 IP slot 限流与 requests 表只读查询, 2026-12-15
> Raw: [advisor-web-fallback-chain-root-cause](../../raw/omp-config/advisor-web-fallback-chain-root-cause.md); [OMP retry 预算与 fallback 链语义源码摘录](../../raw/omp-config/2026-12-01-omp-retry-budget-and-fallback-chain.md); [OMP advisor 回退链加入 gemini-4-hydrogen 的本机改动与取证记录](../../raw/omp-config/2026-12-15-advisor-fallback-chain-gemini-hydrogen.md); [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据（2026-12-15）](../../raw/ai-coding-agents/2026-12-15-gemini-web2api-rph-local-slot-429.md)
> Updated: 2026-12-15

## Overview

18.4.5 起 OMP 给 `retry.fallbackChains` 加了 effort 层级（commit `5f012e314d`，修 #13789）。这个改动带来一个坑：advisor 角色没有自己的 fallback 链时，`resolveRetryFallbackChainKey` 的 step3 会按 effort 层级匹配到 web 角色键（同模型 :high），把 advisor 路由到 web 检索链。web 检索链的 provider 全是 `web-search` API，advisor 的 LLM 请求走 `mapOptionsForApi` 时全部报 `Unhandled API in mapOptionsForApi: web-search`，最终 `Advisor "default" unavailable for web/ollama`。

## 根因链

源码直读确认（18.6.3）：

1. `recoverAdvisorTurn` roleHint="advisor" 无链
2. `resolveRetryFallbackChainKey` step3 effort 层级命中 web 角色键（同模型 :high）
3. advisor 走 web 链，19 个 web-search provider 全部报 `Unhandled API in mapOptionsForApi: web-search`
4. 最终 `Advisor "default" unavailable for web/ollama`

探针复现输出：`resolved chain key for advisor: web`。

## effort 层级来源

commit `5f012e314d`（修 #13789），v18.4.5 起携带。安装版 18.6.3 = 本地 fork HEAD。

## 本地修法

- `modelRoles.web` 从 `c8787/gpt-6-luna:high` 改为 `web/firecrawl`
- `retry.fallbackChains.web` 显式链（删除与链头重复的 web/firecrawl 项）
- `retry.fallbackChains.advisor` 加 `c8787/gpt-5.6-luna`

有效链顺序探针验证：当前模型 = web/firecrawl 时，解析到 web 链，实际候选序列 `web/tavily → web/exa → c8787/gpt-6-luna → web/duckduckgo → …`。

## 上游 issue

- #13158：同机制，closed wontfix，维护者留话"复现就 reopen"
- #13789：5 天后加 effort 层级，使 #13158 原关闭理由失效
- #13187：同角色共享链为 by-design
- 无人报过 advisor+web 检索链形态

## 19.4.0 补充：web 链的消费路径

19.4.0 的 `web` 链由 `resolveRoleChain("web")` 从 `retry.fallbackChains.web` 构建候选，`executeSearch` 逐候选循环；429 的引擎按 `5 * 60 * 1000` 冷却。这条循环不读 `retry.enabled`、`retry.maxRetries`、`retry.baseDelayMs`、`retry.fallbackOn`、`retry.fallbackRevertPolicy`、`retry.rateLimitWalksChain`。本文的 18.6.3 advisor→web 链碰撞是链键解析问题，与 web 链自身的候选循环分开。

## 本机 advisor 链现状（2026-12-15）

`modelRoles.advisor` 是 `sensenova/glm-5.3:low`。`retry.fallbackChains.advisor` 经 `cfg://retry/fallbackChains/save` 由单项 `[copilot-api/gpt-6.1-terra]` 改为三项，按顺序：

1. `gemini-web-local/gemini-4-hydrogen`
2. `aistudio-local/gemini-4-hydrogen`
3. `copilot-api/gpt-6.1-terra`

两个 hydrogen 条目来自 `models.yml` 的 `gemini-web-local`（`http://127.0.0.1:8083/v1`，`openai-completions`）与 `aistudio-local`（`http://127.0.0.1:2048/v1beta`，`google-generative-ai`），都是本机服务；第三项走 copilot-api。`web`、`judge`、`tiny` 三条链改前改后相同。写入后 `./pull.sh` 把 `omp/agent/config.yml` 的两行新增同步进仓库，提交为 `05f5c553f5`。上文「本地修法」里的 `c8787/gpt-5.6-luna` 是当时的做法，不在当前链里。

2026-12-15 后续会话观察到链首项 gemini-web-local/gemini-4-hydrogen 返回本地 429 direct IP slot full: rph limit reached (configure proxies to scale)；当时 gemini-web2api-go 直连 slot 的 RPH 已到 80/80（最近 60 分钟 hydrogen 52 条 + neon 28 条 = 80），本地请求在发往 Google 前被拦，细节见 [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据](../gateway-maintenance/gemini-web2api-rate-limit-and-ip-slots.md)。

未核对与风险：

- 后续会话已观察到首项 gemini-web-local 返回本地 429 触发回退；第二项 aistudio-local/gemini-4-hydrogen 是否成功接替、两档 Gemini 能否接上仍未核对。
- `cfg://…/save` 经 `host.applied` 热更新（见 [OMP cfg:// 配置解析](cfg-url-resolution.md)），但 advisor 在失败时现读设置还是构造时缓存，本次没有核对。
- [Gemini 网页池反代项目对照与工具调用机制](../ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md) 记录过 `aistudio-local` 首次真实生成收到要求设备验证的 HTTP 错误；本次没有复核验证状态，第二档可能直接失败。
- 链条目 `gemini-4-hydrogen` 没带思考档位后缀，实际推理强度本次没有查。

## 证据边界

- 根因链、effort 层级来源、探针复现、本地修法、有效链顺序：源码直读 + 探针复现，已验证
- pull 方向异常（live 配置被剥掉多处 luna 条目）：来源无法确认，已补回
- 19.4.0 的 web 链消费路径：安装包源码直读，未做真实搜索请求
- 2026-12-15 的本机 advisor 链：`cfg://` 回显、`models.yml` 与 `pull.sh`/`gd` 输出，已核对；回退行为、热更新、aistudio 验证状态未核对

## See Also

- [长驻 OMP 进程的模型注册表陈旧：Provider 改名后备用链失效](model-registry-staleness.md)
- [OMP retry 预算与 fallback 链语义](retry-budget-and-fallback-chain-semantics.md)
- [OMP cfg:// 配置解析：合并视图与 source 归属](cfg-url-resolution.md)
