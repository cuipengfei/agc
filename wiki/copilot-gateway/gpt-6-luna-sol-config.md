# GPT-6 Luna 与 Sol（8787 Copilot 网关）三宿主接入记录

> Sources: 本机 8787/4140 `/v1/models` 实测与三宿主配置校验, 2026-09-25; OMO native models.json 校验, 2026-09-27; 8787 `/v1/models` 复测, 2026-10-01; 三宿主 provider 改名与模型清单复核, 2026-12-13; 4140 模型目录刷新与 OMP 配置增删, 2026-12-17; 4142/4140 目录比对（2026-12-19）
> Raw: [gpt6-three-host-config](../../raw/copilot-gateway/2026-09-25-gpt6-three-host-config.md); [OMO native 模型配置结构与 senpi adapter 集合](../../raw/oh-my-openagent-omo/2026-09-27-omo-native-model-config.md); [8787 实测 limits 与 maxTokens 调整](../../raw/copilot-gateway/2026-10-01-v1-models-live-limits.md); [OMP 本机 provider 端点切换](../../raw/omp-config/2026-11-28-local-provider-8787-to-4140-switch.md); [OpenCode V2 2.5.1：provider、decision 模型与 MCP 的实测结构](../../raw/opencode/2026-12-13-opencode-v2-provider-decision-and-mcp-schema.md); [OMO Native 的 provider 结构、认证绑定与路由改动](../../raw/oh-my-openagent-omo/2026-12-13-omo-native-provider-and-api-boundary.md); [4140 网关模型目录刷新与本机 OMP models.yml 增删](../../raw/copilot-gateway/2026-12-17-4140-omp-model-refresh.md); [4142 usage-viewer Models 标签页逻辑与 mai-code-1.1-flash 下线实测（2026-12-19）](../../raw/copilot-gateway/2026-12-19-4142-usage-viewer-models-and-mai-code-1-1-flash-removal.md)
> Updated: 2026-12-19

## 一句话

`gpt-6-luna` 与 `gpt-6-sol` 已在 Codex、OpenCode、OMP 三宿主登记为仅走 Responses 通道的 Copilot 网关模型；两个网关端点返回同一份模型目录，且冒烟调用均成功。

## 网关实测规格（2026-09-25）

- `http://localhost:8787/v1/models` 与 `http://localhost:4140/v1/models` 均返回 HTTP 200。
- 两个返回体均为 33102 字节，`cmp` 判定一致。
- `gpt-6-luna` 与 `gpt-6-sol` 的 `supported_endpoints` 均只有 `/responses` 与 `ws:/responses`。
- 两个模型的 `max_context_window` 均为 1000000。
- 两个模型的 `max_output_tokens` 均为 128000。
- 两个模型的 `max_prompt_tokens` 均为 872000。
- reasoning effort 档位均包含 `none`、`low`、`medium`、`high`、`xhigh`、`max`。

## 三宿主配置

| 宿主 | 落点 | 数值 |
|---|---|---|
| Codex catalog | `gpt-6-luna` / `gpt-6-sol` | Luna: context 306667，auto compact 276000；Sol: context 500000，auto compact 400000 |
| OpenCode provider `4140` | `gpt-6-luna` / `gpt-6-sol` | context 272000，output 16000 |
| OMP provider `c8787` | `gpt-6-luna` | contextWindow 1000000，maxTokens 128000 |
| OMP provider `c8787` | `gpt-6-sol` | contextWindow 292000，maxTokens 16000 |

- OMP 两个模型均配置 `compactionModel: c8787/gpt-5.6-luna`、`reasoning: true`、`input: [text, image]`。
- OpenCode `4140-chat` 与 OMP `c8787-chat` 未加入这两个模型。

> **Status: Outdated** (2026-12-13)
> 上两表的 provider 名与端口已过时。三宿主的本地网关 provider 现统一为 `copilot-api`（openai-responses）与 `copilot-api-chat`（openai-completions），`baseUrl` 直连 `http://localhost:4140/v1`；`4140`、`c8787` 只是历史名。

## 2026-12-13 的三宿主 provider 快照

| 宿主 | 普通模型 | chat 通道模型 |
|---|---|---|
| OMP | `copilot-api`：`gpt-5.3-codex` 272000/24000、`gpt-6-luna` 1000000/128000、`gpt-6.1-sol` 400000/55000、`gpt-6.1-terra` 400000/55000、`gpt-6-astra` 400000/58000 | `copilot-api-chat`：`gemini-3.8-flash`、`gemini-4-argon`，均 1048576/65536 |
| OMO Native | 与 OMP 相同的 5 个模型 | 与 OMP 相同的 2 个模型 |
| OpenCode V2 | 与 OMP 相同的 5 个，另加 2 个 `type: "decision"` 模型 | 与 OMP 相同的 2 个 |

OpenCode 的 decision 模型是 `gpt-6-luna-decisions` 与 `microsoft-decision-1-1`；OMO 侧不放这两个，因为 Senpi 的 `api` 不是取值枚举，未知取值能过解析但没有运行时实现。详见 [OpenCode V2 迁移](../opencode/opencode-v2-migration.md) 与 [OMO 独立版](../ai-coding-agents/omo-native-vs-plugin.md)。

## 验证

- Codex JSON 解析通过；13 个原有模型条目与备份一致。
- 四条 5.6/6 条目的 `instructions_template` 逐字节一致。
- OpenCode JSONC 解析通过，未产生重复模型 ID。
- OMP YAML 解析通过，未产生重复模型 ID。
- `/v1/responses` 分别调用 `gpt-6-luna` 与 `gpt-6-sol`，HTTP 均 200，正文均返回 `OK`，usage 均显示 `output_tokens: 5`。

## 注意

OMP 进程在启动时读取 `models.yml`；当前 OMP 会话需重启后才能选到这两个新模型。OpenCode 与 Codex 在下次启动时读取新配置。

## OpenCode provider `4140` 实指 8787

OpenCode 里名为 `4140` 的 provider，其 `baseURL` 指向 `http://localhost:8787/v1`——`4140` 只是 provider 标识。上文两个 `/v1/models` 端点返回同一份 33102 字节目录、`cmp` 一致，也印证 8787 与 4140 是同一网关的两个入口。

> **Status: Outdated** (2026-11-28)
> 8787 是 Headroom proxy，4140 是 copilot-api；目录字节相同是因为转发，「同一网关的两个入口」不成立。

## OMO native 作为第四宿主（2026-09-27）

OMO 独立版（omo-ai）的 `~/.omo/agent/models.json` 同样按 API 协议分别配置：`c8787`（openai-responses）挂含 `gpt-6-luna`、`gpt-6-sol` 的 9 个 gpt 系模型，`c8787-chat`（openai-completions）挂 gemini/kimi。分组与模型上限经真解析库校验，与 OMP、opencode 源一致。详见 [OMO 独立版模型配置](../ai-coding-agents/omo-native-vs-plugin.md)。

## 网关目录复测与 OMP maxTokens 调整（2026-10-01）

- `/v1/models` 响应形态已变为 `limits.{context_window, max_output, max_prompt}` 嵌套对象（09-25 抓取时是平铺的 `max_context_window` 等字段）。
- 复测 18 个模型，gpt 系 `context_window` 均为 1050000（gpt-6 系 1000000，gpt-5.3-codex/gpt-5.4-mini 400000），`max_output` 全部 128000。与当时 OMP 配置对比：gpt-5.6-luna、gpt-6-luna 及 c8787-chat 三个模型（gemini-3.7/3.8-flash、kimi-k2.7-code）已一致；c8787 下其余 8 个模型的 contextWindow 配的是 272000/292000（与网关 `max_prompt` 或旧目录值吻合）。
- **用户决策：只按原占比等比提升 maxTokens，contextWindow 一律不动**（"do not move context window up"、"only move output tokens up, to align percentage"）。16000 占 272000 的 5.88%、占 292000 的 5.48%，等比放大到真实窗口后取千位落入 `~/.omp/agent/models.yml`：

| 模型 | contextWindow（未动） | maxTokens 原值 → 新值 |
|---|---|---|
| gpt-5.4 / 5.5 / 5.6-terra | 272000 | 16000 → 62000 |
| gpt-5.6-sol / 6-astra | 292000 | 16000 → 58000 |
| gpt-6-sol | 292000 | 16000 → 55000 |
| gpt-5.3-codex / 5.4-mini | 272000 | 16000 → 24000 |

- 注意与 [GPT-5.6 Luna 真实规格](gpt-5.6-luna-specs.md) 记录的教训（contextWindow 应配总窗口）的张力：本次为用户明确指令，阈值基数偏小是已知且接受的后果（阈值机制见 [OMP Compaction 阈值解析机制](../omp-config/compaction-threshold.md)）。

## 2026-12-17 的 4140 目录刷新与本机 OMP 增删

4140 目录新增 Responses 通道的 `gpt-6.2-sol`、`gpt-6.3-astra`、`mai-code-2`、`mai-code-2-flash`，以及 Chat Completions 通道的 `gemini-4-hydrogen`、`gemini-4-neon`、`gemini-4-carbon`。`gemini-3.8-flash` 与 `gemini-4-argon` 已不在目录中，从 OMP 配置删除；`mai-code-1.1-flash` 带 `model_pending_deprecation` 通知（计划下线日 `2026-12-18`），未加入。

本机 OMP 配置按通道分别登记：`copilot-api` 加 4 个 Responses 模型，`copilot-api-chat` 留 3 个 Gemini 模型。新增条目均带 `compactionModel: copilot-api/gpt-6.1-terra`。删除后 `copilot-api` 共 11 条、`copilot-api-chat` 共 3 条，YAML 解析和 ID 唯一性校验通过；未做推理调用。

`gpt-6.2-sol` 的目录外层字段 `supports_parallel_tool_calls` 为 `false`，来源是内层 `capabilities.supports` 缺 `parallel_tool_calls` 后由 `http://localhost:4140` 背后的 copilot-api 用 `?? false` 补值，详见 [Gateway catalog 是客户端配置的权威源](../model-gateway-mismatch/gateway-catalog-as-config-authority.md)。本机 OMP 默认的 `plan`、`slow`、`architect` 角色继续使用 `gpt-6.1-sol:high`，`gpt-6.2-sol` 只加入列表供手选；依据为第三方评测中代码库问答项退步的摘要，未做本机同任务对照。

2026-12-19 核对实例与路由目录：`mai-code-1.1-flash` 已按计划从 `4142`–`4146` 实时 `/v1/models` 移除（各返回 `18` 项），未重启的 `4140` 路由器仍保留启动时的 `19` 项快照，详见 [sticky-router 模型目录与重启状态](sticky-router-model-discovery-and-restart.md)。

## See Also

- [Copilot Business 上游全量目录、本地过滤与新模型实测定位](copilot-business-catalog-hidden-models-and-mai-code-2.md)
- [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)