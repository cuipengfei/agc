# 同架构 Antigravity ACP 桥接项目源码对照与取舍

> Source: GitHub API 仓库元数据（`SenCha930511/omp-antigravity-acp-provider`、`alphastorm/omp-antigravity`、`trozzelle/omp-antigravity-bridge`、`zacbemis/pi-antigravity-acp-provider`），2026-12-08 直读；四仓 `extension/tool-routing.ts`、`extension/prompt-cloak.ts`、`extension/runtime/runtime.ts`、`src/omp/context.ts`、`test/tool-routing.test.ts` 源码直读，2026-12-07 至 12-08；`can1357/oh-my-pi` 与 OMP 本机安装包源码，2026-12-07 至 12-08
> Collected: 2026-12-08
> Published: Unknown

## 仓库快照（2026-12-08 GitHub API）

| 仓库 | Stars | Forks | 最后推送 (UTC) |
|---|---:|---:|---|
| `SenCha930511/omp-antigravity-acp-provider` | 14 | 15 | `2026-12-07T16:27:50Z` |
| `alphastorm/omp-antigravity` | 11 | 1 | `2026-11-11T03:43:26Z` |
| `trozzelle/omp-antigravity-bridge` | 8 | 0 | `2026-12-06T16:25:23Z` |
| `zacbemis/pi-antigravity-acp-provider` | 135 | 34 | `2026-12-07T07:05:49Z` |

`alphastorm` 自 11-11 后停更，其唯一未关闭 Issue `#5` 报错 `Cannot register custom API "antigravity-acp": built-in API names are reserved.`。`SenCha930511` 的仓库说明写明仅在 macOS arm64 完成真机实测，Linux 与 Windows 仅跑离线夹具测试；Issue `#46`（2026-12-02）报告 Linux 无头环境 OAuth 登录问题。

## `SenCha930511` 为什么要删内部网址与工具目录

`extension/tool-routing.ts:157-158` 的注释原文：

> agy refuses a prompt that embeds OMP's internal tool and device schemas:
> they are not valid for its runtime and only spend the customization budget.

`INTERNAL_SECTIONS`（`tool-routing.ts:162-166`）列出三个待删标题：`# Internal URLs`、`# xd:// Tool Devices`、`## MCP Tool Routes`。`cleanOmpSystemInstructions`（`tool-routing.ts:305-326`）按行切段删除这些段，并用 `namespaceClosingLine` 配平扫描删除 `namespace functions { ... }` 生成块；`isSectionBoundary`（`tool-routing.ts:212-216`）把 `⁂` 或 `<` 开头的行以及同级或更高级标题当作段边界。

`sessionSystemAppend`（`tool-routing.ts:333-350`）删除后仍补一段 `PI_BRIDGE_GUIDANCE`（`tool-routing.ts:16-23`），说明 `omp_*` 工具与 `omp_task` 的映射；`ANTIGRAVITY_OVERRIDE_WITH_TOOLS`（`tool-routing.ts:57-59`）把身份改写为 `You are operating as the coding assistant for Oh My Pi (OMP).`。仓库 CHANGELOG `0.3.2`（2026-11-17）写明「strip internal schemas and URLs from OMP system instructions before ACP dispatch」。

`trozzelle/omp-antigravity-bridge` 的 `src/omp/context.ts` 给出了另一条原因。`OMP_SKILLS_INTRO` 的注释：

> Replaces OMP's "MUST read skill://<name>" line: agy loads skills through
> the bridge's activate_skill tool, not OMP's internal URLs.

该文件走 `agy` 原生文件与终端工具，只暴露 `activate_skill`、`bridge_tool_info`、`bridge_call_tool`，`agy` 打不开 `skill://`、`history://`、`proc://` 这些 OMP 内部地址。`stripMcpToolCommandsSection` 删除约 20 KB 的 `## MCP Tool Commands`（与 `bridge_tool_info` 重复），`ompSystemPromptText` 只保留 `<generic-rules>`、`skills`、`repo-rules` 等可用块。`compactOmpUserMessageText` 只折叠自己请求里 `<system-notice>` 的 MCP 挂载清单。

## `cloakText` 的作用域

`SenCha930511/extension/prompt-cloak.ts` 的注释写明 429 针对系统提示词内容指纹，`Reply with exactly: OK` 放在系统提示词里会触发 429、作为普通用户消息则通过。全仓 `cloakText` 在非测试代码里只有两处调用：

- `extension/tool-routing.ts:344`，`sessionSystemAppend` 拼装系统提示词时（仅 `nativeTools: "disabled"` 模式）。
- `extension/runtime/runtime.ts:285-289`，`promptFingerprinted` 收到 429 后判断已发出的会话是否仍带敏感句。

`CLOAK_RULES` 里与 OMP 相关的条目为 `rfc2119-keywords`、`omp-tool-docs`、`omp-eval-prompt`、`omp-commit-guidance`、`pi-harness`。`trozzelle` 的 `compactOmpUserMessageText` 同样只处理自己请求里的系统通知块。两仓都没有对每一轮聊天历史做全局换词。

## 本机 OMP 19.4.8 内置通道的差别

`packages/coding-agent/src/system-prompt.ts:1053` 与 `packages/coding-agent/src/session/agent-session.ts:10729-10732` 确认 `## functions / namespace functions { ... }` 在 `before_agent_start` 之前已拼入 `event.systemPrompt`。`packages/ai/src/dialect/inventory.ts:29` 的生成格式为 `## functions\n\nnamespace functions {\n\n${declarations.join("\n\n")}\n\n} // namespace functions`，每条声明以 `type <name> = (_: ...);` 或 `type <name> = ();` 结尾。

OMP 内置 `antigravity-cli` 通过 `toMcpTool` 把 `read`、`bash`、`write` 等 OMP 工具经 MCP 暴露给 `agy`，`skill://`、`history://`、`local://`、`proc://`、`git://` 均可由 `read` 打开；OMP 19.4.8 默认提示词里没有 `# xd:// Tool Devices` 与 `## MCP Tool Routes`。因此本机方案保留 `# Internal URLs`、MCP 工具目录与独立规则，只删除占数万字符的重复 `namespace functions` 块。

## 采纳与舍弃清单

采纳：5 条等义改写规则、删除重复 `namespace functions` 生成块、独立的 `agy_web_search`（临时 Agent 只放行原生 `search_web`）。

舍弃与理由：

- 连根删除 `# Internal URLs` 与 `## MCP Tool Commands`：本机 OMP 的 `read` 能打开这些内部地址，删掉会让模型失去 OMP 内部能力；`trozzelle` 删它是因为它用 `activate_skill` 取代内部网址，`SenCha930511` 删它是为避开 429 与提示词预算，两者前提与本机不同。
- 全局历史换词：两仓都没有这么做；OMP `host.ts:728`、`host.ts:864` 对 `writer.output` 计算 `transcriptDigest`，`planTurn`（`reconcile.ts:55-60,77,116`）据此决定续接还是重放。若 `context` 钩子改写了 `assistant` 历史消息，第 N 轮结束时摘要基于未经 `emitContext()` 处理的原始输出，第 N+1 轮改写后再交给 `planTurn()` 会与 `this.#ledger` 及 `payload.digest` 失配，退回 `{ kind: "fresh" }` 全量重放；`runner.ts:2945` 还会在消息被改动时清空 `contextHistoryIndex`。这是从源码路径推断的行为，本次没有编写这类钩子做真机复现。
- 96 KB 消息砍头与自带压缩、模型名贴剩余额度百分比、工具正则 RE2 清洗：本机尚未触发对应故障，未改动。
- `trozzelle` 的 `read_url_content` 工具与「向 `agy` 提问」问答工具：前者在现有 `agy` 版本不可用，后者与直接切换模型或委派重复。

## 证据边界

四个仓库的星标、fork 与推送时间为 2026-12-08 GitHub API 直读；源码行号与注释原文来自 2026-12-07 至 12-08 的 `github file_read` 直读。本次未在本机安装运行这四款插件，未抓包验证其真实 ACP/MCP 报文，也未对会话中出现的「同架构零封号」「走官方 agy acp 大概率不触发封号」做账号状态核查；这些判断属于当时的推断，`raw/omp-auth/2026-12-08-omp-antigravity-dec7-state-and-429-ab-probe.md` 记录了与之并存的 403 信号。本次未对四仓 Issue 区重做封号报告扫描；12-04 的扫描结论见 `raw/ai-coding-agents/2026-12-05-antigravity-acp-adapter-stars-and-ban-reports.md`，不在本次作为「零封号」事实复用。
