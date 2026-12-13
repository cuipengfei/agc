# GitHub Copilot 决策模型公开预览、本机实测与 OpenCode Go 价格变更

- 日期：2026-12-13
- 来源：GitHub Changelog 官方公告（2026-12-12）、`info-tracker` 运行产物 `.agents/skills/info-tracker/state/runs/20261213T034050.533703Z.json`、本机 `/home/cpf/code-inside/copilot-api` 源码核查、脱敏后的 `~/.omp/agent/models.yml` 以及 OMP `19.6.0` `createNativeJudge` 实测

## 1. GitHub Copilot 决策模型公开预览（2026-12-12）

- 公告标题：`Decision models in GitHub Copilot`
- 公告 URL：`https://blog.github.com/changelog/2026-12-12-decision-models-in-github-copilot-cli-and-sdk/`
- 核心说明：
  - 面向所有 GitHub Copilot 订阅计划开放公开预览（Public preview），定位为程序化与无头调用场景，不出现在交互式模型选择器中。
  - 两个入口：
    1. Copilot SDK `decisions.ask` RPC：可在单次请求中基于共享上下文提交最多 32 个结构化判别问题；通过 `models.list` 可发现 `gpt-6-luna-decisions` 与 `microsoft-decision-1-1`。
    2. CLI 命令 `copilot -p --decision`：支持通过管道标准输入（stdin）传入内容，输出布尔或多选判别结果，支持文本与 JSONL 输出格式。
- OMP `v19.6.0` 对接（#22722）：
  - 新增原生判别（native judge）支持 `github-copilot/gpt-6-luna-decisions` 与 `github-copilot/microsoft-decision-1-1`，复用已登录的 Copilot 凭据并遵循 `COPILOT_INTEGRATION_ID`。

## 2. 本机 `copilot-api` 路由与服务核查

- 仓库路径：`/home/cpf/code-inside/copilot-api`
- 路由挂载（`src/server.ts:208-209,225-226`）：
  - `/decisions`、`/v1/decisions`
  - `/systemone`、`/v1/systemone`
- 透传实现：
  - `src/routes/decisions/route.ts` + `src/services/copilot/create-decisions.ts`：将请求 JSON 原样转发到 `${copilotBaseUrl(state)}/v1/decisions`。
  - `src/routes/systemone/route.ts` + `src/services/copilot/create-systemone.ts`：将请求 JSON 原样转发到 `${copilotBaseUrl(state)}/v1/systemone`。
- 模型缓存过滤（`models-cache.ts:42`）：无条件保留 `capabilities?.type === "decisions"` 的模型。
- 核查结论：REST 请求与响应结构未发生变化，本机 `copilot-api` 仓库与 OMP 配置均无需改动。

## 3. 本机 OMP `models.yml` 配置（已脱敏）与 OMP `19.6.0` `createNativeJudge` 实测

- 测试时间：2026-12-13
- 测试方法：使用 OMP `19.6.0` 的 `createNativeJudge` 对 `preciseStopQ`（`corner_cut` 等判别项）发起端到端连通性测试。
- 模型配置与实测结果：
  1. `copilot-api/microsoft-decision-1-1`
     - 配置：`api: typesafe`，`baseUrl: http://localhost:4140`（凭据已脱敏：`<REDACTED>`）
     - 实测返回：HTTP `200`，耗时 `523ms`，响应 `model: "microsoft-decision-1.1"`，`corner_cut noul: 0.07394662440749998`，`usage: {input: 173, output: 1, totalTokens: 174, cost: 0}`
  2. `copilot-api/gpt-6-luna-decisions`
     - 配置：`api: openai-decisions`，`baseUrl: http://localhost:4140/v1`（凭据已脱敏：`<REDACTED>`）
     - 实测返回：HTTP `200`，耗时 `598ms`，响应 `model: "gpt-6-luna"`，`corner_cut noul: 0.38`，`usage: {input: 283, output: 0, totalTokens: 283, cost: 0}`

## 4. `info-tracker` 抓取：OpenCode Go 与 GitHub Copilot 价格核查

- 运行产物：`.agents/skills/info-tracker/state/runs/20261213T034050.533703Z.json`（4 个源全部 `ok`，0 错误）
- `opencode_go_pricing`（`https://opencode.ai/go/`）变化：
  - 移除限时条目：`DeepSeek V4.1 Flash FastNewLimited time | 4,330 17,300 Go: 4,330; Go Plus: 17,300 | $20 $80 Go: $20; Go Plus: $80`
  - `Beam` 标签格式微调：由 `Limited regions · Limited time` 变为 `Limited regionsLimited time`，额度仍为 `∞`。
- `github_copilot_pricing`：0 项变更。
