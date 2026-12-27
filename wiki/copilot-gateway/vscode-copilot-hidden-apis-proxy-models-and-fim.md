# VS Code Copilot 隐藏上游 API、`proxy/models` 与 FIM / 配额头实测评估

> Sources: VS Code `extensions/copilot` (`cf7f2fc4` / `copilot-chat 0.80.0` / `@vscode/copilot-api ^0.5.2`) 源码盘点, 2026-12-27; Copilot Business 上游 `proxy/models`、配额头与 `gpt-41-copilot` FIM 实测及 OMP 源码核查, 2026-12-27 至 2026-12-28
> Raw: [VS Code Copilot 隐藏上游 API 盘点、proxy/models、配额头与 FIM 实测记录](../../raw/copilot-gateway/2026-12-28-vscode-copilot-hidden-apis-proxy-models-fim-and-quota-probe.md)
> Updated: 2026-12-28

## Overview

对比 `2026-12-27` 更新至 `cf7f2fc4`（`copilot-chat 0.80.0`）的 VS Code 官方 Copilot 源码（1,576 个非测试 TypeScript 文件、31 种 `RequestType`）与 `copilot-api` 现有能力后，核心生成链路（`/auto`、Fusion、WebSocket Responses、Chat Attachment Upload、Anthropic beta 白名单、`x-usage-ratelimit-session/weekly`、`tool_search` 桥接）均已覆盖。真正尚未主动接入的增量集中在少量既有协议省钱参数（如 `messages-responses` 桥接层的 `prompt_cache_breakpoint` 翻译与 Anthropic `1h` 扩展缓存/上下文裁剪）以及独立 `proxy` 域名下的 FIM 与 Fast Apply 接口；对以 OMP 与通用 coding agent 为主的代理用法而言，整体收益有限，无需为此大幅扩张网关端点。

## 与 `copilot-api` 现有能力的增量差距

### 已有主协议里的未利用特性

- **Responses API 显式缓存断点**：VS Code 对 `gpt-5.6` 与 `gpt-6*` 发送顶层 `prompt_cache_options: { mode: "explicit" }` 与块尾 `prompt_cache_breakpoint: { mode: "explicit" }`（`responsesApi.ts:154-160, 630-650`）。`copilot-api` 原生 `/v1/responses` 已原样透传上述字段；仅当客户端经 Anthropic `/v1/messages` 桥接去调用 Responses API 上的 GPT-6 时，才需要 `src/protocols/messages-responses/responses-adapter/request.ts` 补做 `cache_control` 到 `prompt_cache_breakpoint` 的翻译，收益取决于实际走该桥接路径的流量占比。
- **Anthropic Messages 扩展缓存与服务端裁剪**：VS Code 支持 `extended-cache-ttl-2025-04-11`（在 tools + system 断点放 `cache_control: { type: "ephemeral", ttl: "1h" }`，长 TTL 排在短 TTL 前面且子代理不开启 1h 免付 2× 写入溢价）与 `context-management-2025-06-27`（`clear_thinking_20251015`、`clear_tool_uses_20250919`），并支持 `X-Model-Provider-Preference` 请求头及硬限最多 20 张图。`src/services/copilot/messages-compat.ts:148-155` 已在 beta 白名单放行，但网关不主动注入。
- **Kimi K2.6+ 与 Responses 自动压缩**：VS Code 对 Kimi K2.6+ 重写 `tool_call_id`（`functions.<name>:<idx>` / `<name>:<idx>`）并固定 `temperature: 1`、`top_p: 0.95`；对非排除模型在 Responses 达到 90% `max_prompt_tokens` 时发送 `context_management: [{ type: "compaction", compact_threshold }]`。

### 独立副接口与可忽略项

| 类别 | 官方 `RequestType` / 端点 | 用途与认证位置 | 对 `copilot-api` 价值 |
|---|---|---|---|
| 远端代码分块 / 向量 / 搜索 | `Chunks`、`DotcomEmbeddings`、`EmbeddingsCodeSearch`、`EmbeddingsIndex`、`ExternalIngestClient` | 走 GitHub Token + `api.github.com`（如 `/repositories/{id}/embeddings/code/search`、`/external/code/ingest*`），含 `metis` 嵌入模型 | 中等偏低；仅当为无本地索引的外部 agent 封装云端代码检索时有意义 |
| 托管 Code Review | `CodeReviewAgent` | CAPI 流式返回结构化行级 `suggestion` 补丁 | 低；强偏 GitHub PR 评论结构，通用代理需求弱 |
| 托管 MCP 与内容合规 | `https://api.githubcopilot.com/mcp/`、`SnippyMatch`、`ContentExclusion` | 支持 `X-MCP-Toolsets`、`X-MCP-Readonly`、`X-MCP-Lockdown`、`X-MCP-Insiders` | 低；客户端可直连，网关代理仅省 token 重复配置 |
| 产品强耦合接口 | `AgentTask`、`Chronicle`、`CopilotNLToken`、A/B `assignments`、`RemoteAgent` / `ListSkills` | 绑定 GitHub 网页或 VS Code 内部状态 | 无复用价值，不接入 |

- **证据边界**：`.vendor/vscode` 未安装 `node_modules`，封装在 `@vscode/copilot-api ^0.5.2` 内的部分 `RequestType` 精确 URL path 未从工作树展开。

## 独立 `proxy/models` 专用模型表（Business 上游实测）

VS Code 通过 `copilot_internal/v2/token` 拿到的 `endpoints.proxy`（Business 账户为 `https://proxy.business.githubcopilot.com`）维护着一套完全独立于主 `/models` 的专用模型目录（`GET ${proxyBaseURL}/models`）。实测返回 7 个专用模型（全部托管在 `azure_openai`），对应三类高频编辑器改码动作：

1. **FIM（Fill-in-the-Middle）**：在光标停顿处打包上下文填空续写灰字，对应主 `/models` 下的 `gpt-41-copilot`（请求发往 `${proxy}/v1/engines/gpt-41-copilot/completions`）。
2. **NES（Next Edit Suggestions）+ Cursor Jump**：根据最近 edit diff 预测文件中下一处连带修改（长文件先用 Cursor Jump 定位目标行）。
3. **Fast Apply（Instant Apply）**：拿聊天模型输出的改动片段 + 原文件全文作为 `prediction` 草稿 + `Copilot-Edits-Session` 令牌，靠推测解码极速重写整文件。

| 逻辑分组 | 模型名 | 分类与默认 / 当前状态 | 实际行为影响 |
|---|---|---|---|
| **NES 主模型** | `copilot-nes-pandia-4` | `NESChat`；`promptStrategy: xtab275Aggressiveness`；动态列表第 1 项 | 走 xtab275 提示词协议并带激进程度控制；不在当前文件插内联标签 |
| | `copilot-nes-pandia-4-notags` | `NESChat`；`promptStrategy: xtab275`；同族备用 | 标准 xtab275 策略、无额外标签 |
| | `copilot-nes-oct` | `NESChat`；`promptStrategy: xtab275`；VS Code 未登录/未知套餐源码默认 | 旧版通用 xtab275 兜底 |
| | `copilot-nes-xtab` | `NESChat`；`promptStrategy: copilotNesXtab`；仅 FCV1 账号硬编码默认 | 唯一 `includeTagsInCurrentFile: true` 模型 |
| *(源码默认，未下发)* | `copilot-nes-lysithea-24` / `nes-callisto` | 源码中付费默认 `lysithea-24`、免费默认 `callisto`；实测未返回 | 开启动态 `proxy/models` 拉取时被服务端实时列表取代 |
| **Fast Apply** | `gpt-4o-instant-apply-full-ft-v66` | `InstantApplyChat`；动态列表第 1 项，且为长上下文 endpoint 的配置兜底默认 | 动态列表非空时被 `getInstantApplyModel()` 选为首位模型；配合 `prediction` 草稿与 `Copilot-Edits-Session` 重写整文件；声明 `tool_calls: false` |
| | `gpt-4o-instant-apply-full-ft-v66-short` | `InstantApplyChat`；动态列表第 2 项，仅作短上下文 endpoint 的配置兜底默认 | 仅当动态 `InstantApplyChat` 列表不可用或为空时才作为短文件兜底生效（可由 `InstantApplyShortModelName` 覆盖）；合并失败时回退聊天模型 |
| **Cursor Jump** | `copilot-suggestions-himalia-001` | 源码按 `CursorJumpChat` 过滤兜底；实测归类为 `NESChat` 且 `promptStrategy` 为空 | 预测下一跳行号；因策略为空不会被 NES 主模型过滤逻辑误选 |

`CodeMapper` 按可配置的 `chat.advanced.instantApply.shortContextLimit`（默认 `8000`）切换长 / 短两个 endpoint，但两者都调用 `getInstantApplyModel()`（`proxyModelHelper.ts:17-24`）：只要动态 `InstantApplyChat` 列表非空，两个 endpoint 都会取列表首项 `instantApplyModels[0].name`。因此加载动态列表后长短阈值只切换 endpoint，实际可能使用同一模型。

NES 与 Cursor Jump 强耦合 VS Code 私有 `xtab` XML 编辑历史协议，不适合作为通用网关端点对外暴露。

## 配额响应头与 FIM 补全接口实测

### 配额头：`x-quota-snapshot-premium_models` vs `premium_interactions`

VS Code `chatQuotaServiceImpl.ts:87, 107, 198` 在单次生成响应头与 WS 快照里优先读 `x-quota-snapshot-premium_models`、缺失再回退 `x-quota-snapshot-premium_interactions`（同解析 `ent`、`ov`、`ovPerm`、`rem`、`rst`、`totRem`），但在 `/copilot_internal/user` 仍只读 `premium_interactions`。

对 Copilot Business 上游实测 `/copilot_internal/user`、`POST /responses`（`gpt-6-luna`）与 `POST /chat/completions`（`gpt-4o-mini`）：**三者均未返回 `premium_models` 键或 `x-quota-snapshot-premium_models` 响应头**，当前仅下发 `premium_interactions`、`chat` 与 `completions`。（该账户无可用 `/v1/messages` Claude 模型，该路径未测到 `200` 响应头。）`copilot-api` 现有 `src/lib/logger.ts:421` 在当前上游下正常有效，如需防御后续切名只需补一层 fallback 读取。

### FIM 接口实测与三条硬约束

对 `POST ${proxy}/v1/engines/gpt-41-copilot/completions` 实测 4 次流式与 1 次非流式请求：

- `stream: true`：TypeScript `clamp` 中间填空冷测首字 `1820ms` / 总耗时 `1916ms`，`sum` `reduce` 热测两次 `556ms`、`571ms`（均准确补全）；英文 Markdown 续写耗时 `622ms` / `630ms`，输出偏向教程回答口吻。
- `stream: false`：返回 HTTP `400`（`non streaming requests are not supported by this proxy`）。
- 网关适配约束：若做标准 OpenAI `/v1/completions` 代理，网关必须**内部强制 `stream: true` 并在非流式时聚合 SSE**、**补齐标准字段**（上游 chunk 仅含 `choices[].text/index/finish_reason`，缺 `id`/`object`/`created`/`model`/`usage`），且接口不回传 `copilot_usage` 或 `x-quota-snapshot-*`（单次扣费未在隔离静默窗口下验证）。

## 对 OMP 的适用性收口

- **不适用于 OMP 打字自动补全**：OMP 的 `spelling.autocomplete` 在英文词尾触发、由本地 Rust `omp-predict`（`ngram` / `SmolLM` / macOS）毫秒级响应且无远端 HTTP 扩展口；`composer.predictions` 则需完整多轮对话上下文。Copilot FIM `556ms`–`630ms` 延迟与回答腔续写两头都不适配，只适合 Continue / Neovim / Tabby 等代码编辑器补全插件。
- **Fast Apply 与 OMP Magic Edit 接法不匹配且收益未知**：OMP `magic` 模式依赖辅助模型执行多轮 `read` / `search` / `replace` 工具调用循环，无法直接换用声明 `tool_calls: false` 的 `gpt-4o-instant-apply-full-ft-v66*`；而改用整文件 `prediction` 重写路线在脱离 VS Code 后的放行条件、`Copilot-Edits-Session` 强制校验、是否拒绝 `tools` 参数以及同题对比 `gpt-6.1-terra:low` 的通过率、延迟与成本均尚未实测。

## 探测与凭据合规边界

提取上游响应头时必须使用精确白名单字段（如配额头、请求 ID），严禁打印全量响应头或用宽正则匹配，防止把来自 `chatMLFetcher.ts` 持久保存、无本地过期时间的可复用会话令牌（`Copilot-Edits-Session`）写入日志或共享输出。

## See Also

- [Copilot Business 上游全量目录、本地过滤与新模型实测定位](copilot-business-catalog-hidden-models-and-mai-code-2.md)
- [OpenAI 显式缓存断点：OMP 静态前缀共用、Copilot 实测与并行子代理领跑](../prompt-caching/openai-explicit-breakpoints-copilot-and-fanout.md)
- [OMP predictive text engine](../omp/predictive-text-engine.md)
- [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)
