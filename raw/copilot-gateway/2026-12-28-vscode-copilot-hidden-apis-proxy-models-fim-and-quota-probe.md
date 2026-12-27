# VS Code Copilot 隐藏上游 API 盘点、proxy/models、配额头与 FIM 实测记录

> Source: 更新本地 `.vendor/vscode` 稀疏浅克隆至 `cf7f2fc4`（2026-12-27，`copilot-chat 0.80.0`，`@vscode/copilot-api ^0.5.2`）源码盘点、本仓 `copilot-api` 与 OMP 源码对照，以及 Copilot Business 上游脱敏实测
> Collected: 2026-12-28
> Published: 2026-12-28

## 1. VS Code Copilot (`cf7f2fc4` / `copilot-chat 0.80.0`) 源码更新与 CAPI 全貌

- `.vendor/vscode` 由 `fe444ae0`（2026-11-27）浅拉取更新至 `cf7f2fc4`（2026-12-27，`copilot-chat 0.80.0`，`@vscode/copilot-api ^0.5.2`）。
- 最近一个月源码改动中约 4.1 万行删除来自旧 `copilotcli` 集成迁出；接口层面实质增量集中在 `githubCodeSearchService.ts`（改为按数值 `repository.id` 请求 `/repositories/{id}/embeddings/code/search`）、`chronicle` 云端会话同步（`/agents/sessions`、`/agents/analytics/query`）、`copilotToken.ts` 计费归属字段以及遥测请求头 `X-GitHub-Copilot-Request-Te`。
- `extensions/copilot/src/` 共扫描 1,576 个非测试 TypeScript 文件、31 种 `RequestType`；`.vendor/vscode` 未安装 `node_modules`，因此封装在 `@vscode/copilot-api ^0.5.2` 内部的部分精确路径字符串（如 `CodeReviewAgent`、`Chunks`、`DotcomEmbeddings` 的精确 URL path）未能直接从工作树展开。

## 2. 上游能力与 `copilot-api` 现有能力对照

- **已覆盖部分**：`/auto`、Fusion、WebSocket Responses、Chat Attachment Upload、Anthropic beta 白名单、`x-usage-ratelimit-session/weekly`、`tool_search` 桥接在 `copilot-api` 中均已实现。
- **尚未在 `copilot-api` 主动封装的协议字段与特殊头**：
  - **Responses API 显式缓存断点**（`responsesApi.ts:154-160, 630-650`）：对 `gpt-5.6` 与 `gpt-6*` 发送顶层 `prompt_cache_options: { mode: "explicit" }` 与块尾 `prompt_cache_breakpoint: { mode: "explicit" }`。`copilot-api` 原生 `/v1/responses` 已原样透传上述字段，但 `src/protocols/messages-responses/responses-adapter/request.ts` 的 Anthropic Messages 到 Responses 桥接层尚未将客户端 `cache_control` 翻译成 `prompt_cache_breakpoint`（实际收益取决于真实走该桥接路径的流量占比）。
  - **Anthropic Messages 1h 扩展缓存 TTL 与服务端裁剪**（`chatEndpoint.ts:310-335`、`messagesApi.ts:250-300`、`networking/common/anthropic.ts:150-225`）：支持 `extended-cache-ttl-2025-04-11`（在 tools + system 断点放 `cache_control: { type: "ephemeral", ttl: "1h" }`，长 TTL 必须排在短 TTL 前面，且子代理不开 1h 以免多付 2× 写入溢价）与 `context-management-2025-06-27`（`context_management: { edits: [{ type: "clear_thinking_20251015", keep }, { type: "clear_tool_uses_20250919", ... }] }`）；`src/services/copilot/messages-compat.ts:148-155` 白名单已放行这两个 beta 头，网关未主动注入；Anthropic Messages 客户端图像上限在客户端硬限最多 20 张。
  - **Kimi K2.6+ 协议特化与 Responses 自动压缩**：`chatEndpoint.ts:49-80, 482-532` 对 Kimi K2.6+ 要求重写 `tool_call_id`（`functions.<name>:<idx>` / `<name>:<idx>`）并强制 `temperature: 1`、`top_p: 0.95`；`chatEndpoint.ts:302-306` 支持 `X-Model-Provider-Preference` 请求头；`responsesApi.ts:39-47, 162-167` 对非排除模型默认在 90% `max_prompt_tokens` 处发送 `context_management: [{ type: "compaction", compact_threshold }]`。
- **独立副接口分类**：
  - 有潜力但缺乏通用消费方：远端语义分块/嵌入与代码搜索（`Chunks`、`DotcomEmbeddings`、`EmbeddingsCodeSearch`、`EmbeddingsIndex`、`ExternalIngestClient`，走 GitHub Token + `api.github.com` 如 `/repositories/{id}/embeddings/code/search`、`/external/code/ingest*`，含 `metis` 嵌入模型）、托管代码审查 `CodeReviewAgent`（`githubReviewAgent.ts`，返回含 `path`、`line`、`start_line` 与 `suggestion` 补丁的 `github.generated-pull-request-comment`）、托管 GitHub MCP（`https://api.githubcopilot.com/mcp/`，支持 `X-MCP-Toolsets`、`X-MCP-Readonly`、`X-MCP-Lockdown`、`X-MCP-Insiders`）及 `SnippyMatch` / `ContentExclusion`。
  - 强绑 VS Code / GitHub 产品形态、无通用网关复用价值：`AgentTask`（`/agents/tasks/*`）、`Chronicle`（`/agents/sessions`、`/agents/analytics/query`）、`CopilotNLToken`、`exp.*.githubcopilot.com/api/v1/assignments`、`RemoteAgent` / `ListSkills`。

## 3. 独立 `proxy/models` 专用模型表（Copilot Business 上游脱敏核对）

`copilot_internal/v2/token` 返回的 `endpoints.proxy`（Business 账户对应 `https://proxy.business.githubcopilot.com`）下有独立于主 `/models` 之外的专用模型接口 `GET ${proxyBaseURL}/models`（`proxyModelsService.ts:154-185`）。实测返回 7 个专用模型（全部托管在 `azure_openai`）：

| 逻辑分组 | 模型名 | 分类与默认 / 当前状态 | 行为影响 |
|---|---|---|---|
| NES 主模型 | `copilot-nes-pandia-4` | `NESChat`；`promptStrategy: xtab275Aggressiveness`；动态列表第 1 项 | 走 xtab275 提示词协议并带激进程度控制；`includeTagsInCurrentFile: false` |
| NES 主模型 | `copilot-nes-pandia-4-notags` | `NESChat`；`promptStrategy: xtab275`；同族备用 | 标准 xtab275 策略、不带额外标签 |
| NES 主模型 | `copilot-nes-oct` | `NESChat`；`promptStrategy: xtab275`；VS Code 未登录/未知套餐源码默认 | 旧版通用 xtab275 兜底模型 |
| NES 主模型 | `copilot-nes-xtab` | `NESChat`；`promptStrategy: copilotNesXtab`；仅 FCV1 特殊标记账号硬编码默认 | 唯一 `includeTagsInCurrentFile: true` 的模型，使用旧版 `copilotNesXtab` 模板 |
| NES 源码默认（本次未下发） | `copilot-nes-lysithea-24` / `nes-callisto` | 源码中付费默认写 `lysithea-24`、免费默认写 `callisto`；实测未返回 | 开启动态 `proxy/models` 拉取且返回非空时被服务端实时列表取代 |
| Fast Apply / Instant Apply | `gpt-4o-instant-apply-full-ft-v66` | `InstantApplyChat`；动态列表第 1 项，且为长上下文 endpoint（`Proxy4oEndpoint` / `InstantApplyModelName`）在动态列表不可用时的配置兜底默认 | 基于 GPT-4o 微调；配合 `prediction` 原文草稿与 `Copilot-Edits-Session` 令牌走推测解码重写整文件 |
| Fast Apply / Instant Apply | `gpt-4o-instant-apply-full-ft-v66-short` | `InstantApplyChat`；动态列表第 2 项，仅作短上下文 endpoint（`ProxyInstantApplyShortEndpoint` / `InstantApplyShortModelName`）在动态列表不可用时的配置兜底默认 | 短上下文特化版；合并失败或拒载时 VS Code 回退给普通聊天模型 |
| Cursor Jump | `copilot-suggestions-himalia-001` | 源码按 `CursorJumpChat` 过滤并作兜底；实测返回中归类为 `NESChat` 且 `promptStrategy` 为空 | 在长文件编辑时先预测下一个目标行号；因 `promptStrategy` 为空，不会被 NES 列表误选中 |

- **Fast Apply 模型选择**（`proxyModelHelper.ts:17-24`、`codeMapper.ts:304`、`configurationService.ts:756-757,1009`）：`CodeMapper` 按可配置的 `chat.advanced.instantApply.shortContextLimit`（默认 `8000`）切换 `Proxy4oEndpoint` 与 `ProxyInstantApplyShortEndpoint` 两个 endpoint，但两者都通过 `getInstantApplyModel()` 解析模型名——当动态 `InstantApplyChat` 列表（`proxyModelsService.instantApplyModels`）非空时，**两个 endpoint 都会取 `instantApplyModels[0].name`**，因此动态列表加载后长短阈值只切换 endpoint 实例、实际可能落到同一模型（如实测列表首位 `gpt-4o-instant-apply-full-ft-v66`）；`gpt-4o-instant-apply-full-ft-v66` 与 `gpt-4o-instant-apply-full-ft-v66-short` 仅在动态列表为空或不可用时作为长/短配置兜底各自生效。
- NES 与 Cursor Jump 的输入强耦合 VS Code 内部私有 `xtab` XML 编辑历史模板（`xtab275` / `copilotNesXtab`），通用 OpenAI / Anthropic 客户端无法构造输入。

## 4. 配额响应头字段实测（`x-quota-snapshot-premium_models` vs `premium_interactions`）

- **VS Code 源码规则**（`chatQuotaServiceImpl.ts:87, 107, 198`）：读取单次生成 HTTP 响应头与 WebSocket 快照时，优先读 `x-quota-snapshot-premium_models`，缺失时回退读 `x-quota-snapshot-premium_interactions`（统一解析 `ent`、`ov`、`ovPerm`、`rem`、`rst`、`totRem` 字段）；而在解析 `/copilot_internal/user` 响应体时仍只读 `premium_interactions`。
- **Copilot Business 上游实测**（已隐去账户余额数值与会话凭据）：
  - `GET https://api.github.com/copilot_internal/user` 返回的 `quota_snapshots` 仅包含 `chat`、`completions`、`premium_interactions` 三个键，不存在 `premium_models`。
  - 对 `/responses`（`gpt-6-luna`）与 `/chat/completions`（`gpt-4o-mini`）各发一次最小生成请求，两次 `200` 响应头均**未返回 `x-quota-snapshot-premium_models`**，仅返回 `x-quota-snapshot-premium_interactions`、`x-quota-snapshot-chat`、`x-quota-snapshot-completions`（三者均携带 `ent`/`ov`/`ovPerm`/`rem`/`rst`/`totRem` 参数格式）。
  - 当前 `copilot_for_business_seat_quota` 账号上游 `/models` 中支持 `/v1/messages` 的 Claude 模型列表为空（调用 `claude-haiku-4.5` 报 `400 model_not_supported`，`claude-sonnet-4.6` 报 `400 model_deprecated`），因此未测到 `/v1/messages` 路径的 `200` 响应头。
  - `copilot-api` 当前 `src/lib/logger.ts:421` 仅读取 `x-quota-snapshot-premium_interactions`，在当前上游下正常有效，尚未出现字段缺失问题。

## 5. FIM 补全接口实测（`POST ${proxy}/v1/engines/gpt-41-copilot/completions`）

对 `gpt-41-copilot` 发往 `${proxy}/v1/engines/gpt-41-copilot/completions` 的 5 次实测结果（脱敏后记录结构与延迟）：

| 测试场景 | `stream` | HTTP 状态 | 首字 / 总耗时 | 结果与观察 |
|---|---:|---:|---:|---|
| TypeScript `clamp` 中间填空（冷启动） | `true` | `200` | `1820ms` / `1916ms` | 准确补全 `min;\n  if (value > max) return max;` |
| TypeScript `sum` `reduce`（热测 1） | `true` | `200` | `556ms` / `556ms` | 准确补全 `acc + n` |
| TypeScript `sum` `reduce`（热测 2） | `true` | `200` | `571ms` / `571ms` | 准确补全 `acc + n` |
| 英文 Markdown Prompt 续写 | `true` | `200` | `622ms` / `630ms` | 吐出文档/回答腔续写（`a 401 Unauthorized response instead of a 403 Forbidden response. Here's an example of how you can do that:`） |
| 非流式调用 | `false` | `400` | — / `334ms` | 返回 `{"error":{"message":"non streaming requests are not supported by this proxy"}}` |

- **工程硬约束**：
  1. 强制流式：`stream: false` 直接返回 HTTP `400`；若暴露标准 OpenAI `/v1/completions`，网关必须对上游强制 `stream: true` 并在非流式请求时内部聚合 SSE。
  2. 极简 SSE 载荷：上游每个 chunk 仅包含 `{"choices":[{"text":"...","index":0,"finish_reason":...}]}`，不含标准 OpenAI `id`、`object`、`created`、`model`、`usage`，也不含 `copilot_usage` 或任何 `x-quota-snapshot-*` 响应头。
  3. 计费增量未隔离验证：接口响应体与响应头不回传单次用量字段，且测试期间存在共享账户并发流量，单次 FIM 实际扣费归因尚未在静默隔离账号下验证。

## 6. OMP 输入预测与 Magic Edit 源码核查结论

- **OMP 输入预测（`src/daemon/modules/predict.ts`、`src/session/composer-prediction.ts`）**：
  - `spelling.autocomplete` / `omp predict` 在光标位于行尾且处于英文词尾时触发（跳过代码、路径与斜杠命令），由本地 Rust `omp-predict`（`ngram` 从 `history.db` 与 Claude Code / Codex 历史实时学习，或混合本地 `SmolLM` / macOS 引擎）驱动。`TextPredictor` 写死为本地 `auto`/`ngram`/`smollm`/`apple`，无远端 HTTP 补全扩展口；Copilot FIM 热测 `556–630ms` 延迟显著高于本地毫秒级预测且英文续写偏教程回答腔，不适合接入 OMP 打字补全。
  - 回合结束后的下一句预测（`composer.predictions`）调用当前会话聊天模型走 side-turn 读取多轮对话上下文，无对话上下文的 FIM 模型无法替代。
- **OMP Magic Edit（`src/edit/magic.ts`、`src/edit/magic-tools.ts`）vs Fast Apply**：
  - OMP `magic` 模式使辅助模型在单文件内存草稿上执行最多 `MAX_TURNS = 12` 轮 `read` / `search` / `replace` 工具调用循环，输入为自然语言修改描述。
  - VS Code `proxy4oEndpoint.ts`、`proxyInstantApplyShortEndpoint.ts`、`codeMapper.ts` 为 `gpt-4o-instant-apply-full-ft-v66*` 配置 `128000` 上下文 / `16000` 输出（单文件限制 `256_000` 字符、提示词上限 `64_000` tokens）、`supports.prediction: true`、`supports.tool_calls: false`，请求头携带无本地过期时间、来自 `chatMLFetcher.ts` 持久化存储（`authService.speculativeDecodingEndpointToken`）的可复用会话令牌 `Copilot-Edits-Session`。
  - **边界区分**：按 OMP 现有原生 `read`/`search`/`replace` 工具调用接法，Fast Apply 因能力声明 `tool_calls: false` 与整文件重写接口形态而直接不匹配；但若改用整文件 `prediction` 改写方案，脱离 VS Code 聊天流后服务端是否放行、是否强制校验 `Copilot-Edits-Session`、服务端本身是否拒绝 `tools`，以及在同题行为基准上对比 `gpt-6.1-terra:low` 的通过率、耗时与 AI Credits 成本均未实测，尚属未知。

## 7. 探测与凭据合规教训

- 未获用户明确授权时，不得读取本机运行中网关进程环境变量/命令行凭据或向外部上游发探测请求。
- 上游探测脚本提取响应头时必须使用精确白名单字段（如配额头、请求 ID），禁止打印全量响应头或用宽正则匹配，避免将可复用的会话令牌（如 `copilot-edits-session`）写入工具输出或持久化日志。
