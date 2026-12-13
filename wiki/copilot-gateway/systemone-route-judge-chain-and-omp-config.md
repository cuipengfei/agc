# Copilot 网关 systemone 路由与 OMP judge 主备链接入

> Sources: 本会话实测（copilot-api 改动与五道门禁、五账号 /v1/systemone 实测、systemd 重启、jevify 冒烟）, 2026-11-26; GitHub Copilot 决策模型公开预览公告、copilot-api 路由核查与 OMP 19.6.0 createNativeJudge 实测, 2026-12-13; OpenCode 2.5.1 decision 适配与路径实测, 2026-12-13
> Raw: [systemone 路由与重启流程](../../raw/copilot-gateway/2026-11-26-systemone-route-and-restart-procedure.md); [microsoft-decision-1-1 实测](../../raw/omp/2026-11-26-microsoft-decision-1-1-copilot-systemone-live-test.md); [GitHub Copilot 决策模型公开预览、本机实测与 OpenCode Go 价格变更](../../raw/copilot-gateway/2026-12-13-copilot-decision-models-ga-preview-and-live-check.md); [决策模型计费信号与额度实测](../../raw/copilot-gateway/2026-12-13-copilot-decision-models-billing-signals-and-quota-probe.md); [OpenCode V2 2.5.1：provider、decision 模型与 MCP 的实测结构](../../raw/opencode/2026-12-13-opencode-v2-provider-decision-and-mcp-schema.md)
> Updated: 2026-12-13

## 8787 网关新增 systemone 路由（2026-11-26）

copilot-api 新增两条等价路由 `POST/GET /systemone` 与 `POST/GET /v1/systemone`：把 `{state, model, questions}` 组装后转发到 Copilot 上游 `/v1/systemone`，响应原样返回。handler 无 model 白名单，直接转发 Copilot 全量 `models` 响应，Copilot 目录新增的判定模型自动可用。双路由的原因：chat-completions adapter 只对 `/v1/*` 前缀路由生效，`/systemone` 是裸路径别名。`token-usage` 类型新增 `"systemone"`。

改动落在 `src/services/copilot/create-systemone.ts`、`src/routes/systemone/route.ts`、`src/server.ts`、`src/lib/types/token-usage.ts`、`src/services/copilot/AGENTS.md`、`tests/decisions.test.ts`；lint:all / build / test（5256 项）/ typecheck / test:frontend 五道门禁全绿。

## 模型身份

Copilot 上游对该模型命名两端不一致：请求 ID 与目录名是 `microsoft-decision-1-1`（连字符），响应 body 的 `model` 字段回显 `microsoft-decision-1.1`（点号）。OMP models.yml 注册用连字符名。判定质量与图片限制见 [OMP judgment /v1/systemone 协议面](../omp/judgment-systemone-protocol.md)。

## 重启流程

配置改动后先按顺序重启五个实例（`copilot-api@4142` 至 `@4146`），再单独重启 `copilot-api-sticky-router`（4140）：sticky-router 不随实例重启，漏掉它会让 4140 继续跑旧配置。4142 / 4144 / 4145 的 disabled 状态（`/health` 404、0 rpm）在流程中保留。OMP 侧改完 `models.yml` / `config.yml` 重启后 ModelRegistry 加载零告警。

## OMP 接入形态

`modelRoles.judge` = `c8787/microsoft-decision-1-1`，`fallbackChains.judge` = `c8787/gpt-6-luna-decisions` → `typesafe-zen/jev-1.13-free` → `@tiny` → `@smol` → `@default`（链解析机制见 [OMP judge 角色链](../omp/judge-role-chain-and-jev-latest-400.md)）。jevify 冒烟：manifest 52 条预过滤剩 3 条（`omp-config` / `omp-models` / `omp-env`），3/3 判定；session `model_usage`（`purpose=judge_batch`、`role=typesafe`、`provider=c8787`）与 4140 网关 history 三方证实命中。

## 2026-12-13 复核：Copilot 决策模型公开预览与 OMP 19.6.0 实测

2026-12-12 GitHub Copilot 面向所有订阅计划开放决策模型公开预览（SDK `decisions.ask` RPC 单请求最多 32 个结构化问题，`copilot -p --decision` 支持管道 stdin），OMP `v19.6.0`（#22722）同期原生支持 `github-copilot/gpt-6-luna-decisions` 与 `github-copilot/microsoft-decision-1-1`（复用已登录凭据并遵循 `COPILOT_INTEGRATION_ID`）。

复核本机 `/home/cpf/code-inside/copilot-api`：`src/server.ts:208-209,225-226` 已挂载 `/decisions`、`/v1/decisions`、`/systemone`、`/v1/systemone`，`src/routes/decisions/route.ts` + `src/services/copilot/create-decisions.ts` 与 `src/routes/systemone/route.ts` + `src/services/copilot/create-systemone.ts` 均将 JSON 原样转发上游，`models-cache.ts:42` 无条件保留 `capabilities?.type === "decisions"`。REST 结构无变更，本机仓库与 OMP 配置均无需改动。

使用 OMP `19.6.0` 的 `createNativeJudge` 对 `preciseStopQ` 做端到端实测，两条链路均一次通过：

- `copilot-api/microsoft-decision-1-1`（`api: typesafe`，`baseUrl: http://localhost:4140`）：HTTP `200`，耗时 `523ms`，响应 `model: "microsoft-decision-1.1"`，`corner_cut noul: 0.07394662440749998`，`usage: {input: 173, output: 1, totalTokens: 174, cost: 0}`。
- `copilot-api/gpt-6-luna-decisions`（`api: openai-decisions`，`baseUrl: http://localhost:4140/v1`）：HTTP `200`，耗时 `598ms`，响应 `model: "gpt-6-luna"`，`corner_cut noul: 0.38`，`usage: {input: 283, output: 0, totalTokens: 283, cost: 0}`。
- 上面两条 `usage.cost: 0` 来自本机 `models.yml` 写死的配置，不是 Copilot 计费信号；同日另查 Copilot 目录两个条目四项单价均为 0，约 53 万输入 token 的调用前后账户额度未变（缺对照实验），见 [决策模型计费信号](copilot-decision-models-billing.md)。

## OpenCode 2.5.1 的 decision 适配（2026-12-13）

OpenCode 2.5.1 原生支持 `type: "decision"`，包名是 `@opencode/ai/providers/openai/decisions` 与 `openai-compatible/decisions`（另有 `typesafe-ai/decisions`）。它和 OMP 的差异只在路径拼接：OMP 的 typesafe wire 在 `baseUrl` 后追加 `/v1/systemone`，OpenCode 只追加 `/systemone`，所以同一网关模型的 `baseURL` 必须写成 `http://localhost:4140/v1`。

本机在该结构下注册了四个 decision 模型：`gpt-6-luna-decisions`、`microsoft-decision-1-1`、`jev-1.13`、`jev-1.13-free`。它们是独立模型类型，不参与主对话；OMO Native 则不放 decision 模型，因为 Senpi 的 `api` 不是取值枚举。
