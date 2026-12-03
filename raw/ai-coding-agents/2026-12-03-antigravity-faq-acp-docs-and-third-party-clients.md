# Antigravity 官方 FAQ、ACP 文档与第三方客户端实现机制

> Source: Google Antigravity FAQ（`https://antigravity.google/docs/faq.md`），2026-12-03 抓取；Google Antigravity Other editors (ACP) 文档（`https://antigravity.google/docs/ide/extensions/acp.md`），2026-12-03 抓取；Google AI Developers Forum 帖 `204308/22`（https://discuss.ai.google.dev/t/tos-ban-what-am-i-doing-wrong/204308/22）与 `204969`（https://discuss.ai.google.dev/t/repeated-antigravity-account-suspension-despite-using-officially-permitted-t3-code-request-for-investigation/204969）；GitHub 仓库与 PR/Issue 直读（`pingdotgg/t3code`、`stablyai/orca`、`getpaseo/paseo`、`patlux/pi-antigravity-thin-client`、`JoseGalRe/opencode-plugin-antigravity-acp`、`system1970/opencode-antigravity-acp`、`simplybychris/antigravity-plugin-cc`、`Besty0728/sub-agy`、`aaif-goose/goose`、`OpenHands/OpenHands`、`NoeFabris/opencode-antigravity-auth`、`cortexkit/antigravity-auth`），2026-12-03/04 抓取
> Collected: 2026-12-03
> Published: 2026-12-03

## 1. 官方 FAQ 同步更新内容（`https://antigravity.google/docs/faq.md`）

### Can I use third-party software (such as Claude Code, OpenClaw, or OpenCode) with my Antigravity account?

> Under our Terms of Service (`/terms`), you may not use Antigravity entitlements or credentials (such as OAuth tokens) directly inside third-party software, tools, or services outside the official Antigravity runtime. You also may not modify or bypass the Antigravity runtime, repurpose the Antigravity harness as a raw model proxy for an external agent loop or inference backend, or share, pool, or resell individual entitlements across multiple users.
>
> Running the unmodified Antigravity harness through its supported interfaces is permitted—including wrapping it with a third-party UI (for example, via Agent Client Protocol `/docs/cli/acp`), calling it as a tool or subagent from another harness, using the Antigravity CLI in headless mode (`/docs/cli/headless`), or configuring it through supported customization and extension mechanisms (such as custom agents, MCP servers, skills, rules, hooks, plugins, or supported prompt extensions).
>
> Violations may result in suspension of your Antigravity access with an appeal path for re-enablement, and have no impact on your broader Google account. To connect a third-party coding agent directly to Gemini models outside Antigravity, use a Gemini API key from Google AI Studio or Gemini Enterprise Agent Platform.

### Can I use Antigravity CLI headless mode from another harness or share accounts?

> Yes, running the unmodified Antigravity CLI in headless mode (`agy -p`)—including calling it as a tool or subagent from another harness—is permitted under our Terms of Service (`/terms`). However, repurposing the Antigravity harness as a raw model proxy for an external agent loop or sharing, pooling, or reselling individual entitlements across multiple users is not permitted.

## 2. 官方 ACP 文档关键规定（`https://antigravity.google/docs/ide/extensions/acp.md`）

- 支持的编辑器配置：
  - 原生支持：Zed（`agent_servers.Antigravity` 执行 `agy` + `["acp"]`）、JetBrains IDEs（`~/.jetbrains/acp.json`）、Android Studio（ACP Registry）、Xcode（Settings > Intelligence > Agents）。
  - 社区扩展：VS Code 可安装 `formulahendry.acp-client`，配置 `acp.agents.Antigravity`。
  - 通用 ACP 客户端：在项目工作目录运行 `agy acp`，ACP 协议版本 1 over `stdio`，服务端标识 `Antigravity ACP Server`。
- 模型与思考等级暴露边界：
  - Thinking level：`Low`、`Medium`、`High`、`Extra`、`Max`。
  - 原文：「Gemini models are available in every client. Third-party models are only offered to JetBrains IDEs (including JetBrains Air), Android Studio, Android Performance Analyzer, Zed, and Xcode.」
- 认证方式（Authentication 表）：

| Method | ID | Notes |
|---|---|---|
| Log in with Google | `oauth-personal` | Opens a browser sign-in for a personal Google account |
| Log in with Gemini Enterprise | `oauth-business` | Opens a browser sign-in for a Gemini Enterprise account |
| Gemini API key | `gemini-api-key` | Reads `GEMINI_API_KEY` from the agent's environment |
| Gemini Enterprise Agent Platform | `agent-platform` | Formerly Vertex AI. Uses Application Default Credentials with `GOOGLE_CLOUD_PROJECT` and `GOOGLE_CLOUD_LOCATION`, or `gcp.project` and `gcp.location` in `settings.json` |
| Log in from the terminal | `terminal-login` | Signs in with your Google account by pasting a code in a terminal. Works over SSH. |

- 常用 flags：`--add-dir`、`--agent`、`--sandbox`、`--dangerously-skip-permissions`、`--process-per-session`（编辑器配置 HTTP MCP server 时必需）、`--ide-mcp-port`（需 `PATH` 上有 `nc`）、`--login`、`--log-file`、`--disable-telemetry`。

## 3. 官方论坛员工回复（2026-12-02，帖 `204308/22`）

URL：`https://discuss.ai.google.dev/t/tos-ban-what-am-i-doing-wrong/204308/22`
作者：`Jagadeesh_Vadapalli`（Google），发布时间：`2026-12-02T05:45:51.000Z`：

> 1. Which Parts of the Setup Fit the Terms
> - mattboard driving `agy acp` over stdio: The FAQ explicitly permits running the unmodified Antigravity harness through its supported interfaces, including wrapping it with a third-party UI via the Agent Client Protocol, or calling it as a tool or subagent from another harness. A personal dashboard talking to an unmodified `agy acp` fits that.
> - CLIProxyAPI: This is the part that doesn’t fit. The proxy signs in with your Antigravity OAuth login and sends requests to Google itself, and `agy` was redirected to it. The FAQ says you may not use Antigravity credentials (such as OAuth tokens) inside third-party software outside the official Antigravity runtime, or modify or bypass the runtime.
> - “Council” runs: Having `agy` participate as a tool or subagent is permitted. What isn’t permitted is repurposing the harness as a raw model proxy for an external agent loop or inference backend.

关于代理重定向的纠正要求（同一回复第 3 节）：

> Sign CLIProxyAPI out of your Google account, remove the `GOOGLE_GEMINI_BASE_URL` and `GEMINI_API_KEY` overrides from your `agy` alias so it signs in on its own, and revoke any remaining third-party OAuth access at `https://myaccount.google.com/permissions` so no background traffic triggers a second, permanent suspension.
>
> If you want to route Gemini through your own proxy or use it in a multi-model setup, use a Google AI Studio or Vertex AI API key rather than your Antigravity login.

论坛帖 `204969`（`https://discuss.ai.google.dev/t/repeated-antigravity-account-suspension-despite-using-officially-permitted-t3-code-request-for-investigation/204969`）记录用户使用 T3 Code 于 November 25, 2026 再度被停用；员工 `Jagadeesh_Vadapalli` 重申使用 T3 Code 的条件为：运行官方未修改 `antigravity-acp` 二进制、走原生 `oauth-personal`、单用户交互式开发。

## 4. 第三方 ADE、编辑器与插件源码核查

### 4.1 T3 Code（`pingdotgg/t3code`）

- 发布包下载（`apps/server/src/provider/antigravityRelease.ts`）：`ANTIGRAVITY_RELEASE_VERSION = "agy_acp_server_1.1.1"`，从 `https://dl.google.com/agy-extensions/releases/...` 下载官方 `agy_acp_server.par` 与 `localharness_external`。
- ACP 身份（`apps/server/src/provider/acp/AntigravityAcpSupport.ts`，commit `083fc208e2f6`）：握手 `clientInfo: { name: "t3-code", title: "T3 Code", version: packageJson.version }`，替换早期的 `zed` 身份（最低要求 `1.5.1+`）。
- 内部 quota 探测移除（PR `#43026`，merge commit `96423cb5e2`，2026-11-25 合并，随 `0.1.13` 发布）：
  - 原文说明：「Antigravity supports only ACP for external clients. Google told us that calling its internal APIs can get an account flagged. T3 Code was reading Antigravity quotas from `cloudcode-pa.googleapis.com` (`retrieveUserQuotaSummary` / `fetchAvailableModels`) in two places: the local provider probe and the CLIProxyAPI hub reader.」
  - 删除 `antigravityUsageLimits.ts` 与相关调用。
- 后续恢复用量建议（Issue `#43955`，2026-12-01）：`@rodydavis`（comment `#issuecomment-7328615942`, `2026-12-01T22:59:50Z`）回复：「It should be possible to use this now: `agy -p "/usage" --output-format json`」。

### 4.2 Orca（`stablyai/orca`）

- 每次对话启动 `agy acp`（主目录 `oauth-personal` 用本机 `agy` 登录，或通过 `--gemini-dir` 隔离）。
- 客户端身份修正（PR `#54404`，`2026-12-01T22:24:15Z` 合并，commit `26590503`）：停止发送 `zed` 身份，改为 `ORCA_ACP_CLIENT_INFO`（`{ name: 'orca', version: '1' }`）与 `NAMING_CLIENT_INFO`（`{ name: 'orca-chat-naming', version: '1' }`）。
- 后台用量读取移除（PR `#50137`，`2026-11-26T22:47:24Z` 合并，`fix(antigravity): stop reading Antigravity usage, which runs agy outside ACP`）：移除后台 `agy -p /usage` 轮询；另按 `#49165`（Nov 25）减少后台探针。
- 残留边界：社区排查指出 `google-userinfo-identity.ts`（`fetchGoogleIdentity`）在 Accounts vault 缺失 `id_token` 时仍会用 `Authorization: Bearer ${accessToken}` 请求 `https://openidconnect.googleapis.com/v1/userinfo`。

### 4.3 Paseo（`getpaseo/paseo`）

- 源码 `plugins/antigravity-provider/server/provider.ts` 已采用 `runAcpProvider`（`@getpaseo/plugin/server/acp`），并保留注释 `// COMPAT(antigravityStreamJson): added in v0.16.2, remove after 2027-11-19.` 以兼容旧 `stream-json` 会话 `conversationId` 恢复；在 `agentMetadata` 支持 `antigravity.systemPrompt.append` 时追加 `systemPrompt`。

### 4.4 Pi 生态：`patlux/pi-antigravity-thin-client`

- 文件 `src/thin-client-policy.ts`（2026-12-03 直读）：
  - `enforceThinClientPolicy` 固定返回 `toolMode: "agy-tools"`、`bridgePiMcp: false`、`bridgePiSkills: false`、`bridgePiAgentsMd: false`、`enableSqliteFork: false`。
  - 注释明示：Antigravity 自己拥有登录、系统提示词、工具、agent 循环与会话历史，不桥接 Pi 的工具、MCP、skills、rules，不写入 `agy` 私有会话库，不重放 Pi transcript 或压缩摘要，不发无状态辅助推理请求（compaction、titles、recaps），无新用户消息时不构造 prompt。

### 4.5 OpenCode ACP 插件：`JoseGalRe` 与 `system1970`

- `JoseGalRe/opencode-plugin-antigravity-acp`（2026-11-25 创建）：
  - 启动 `agy acp --disable-telemetry`，握手 `initialize` 传 `@josegalre/opencode-plugin-antigravity-acp`；`agy` 自跑工具，OpenCode 只处理 `request_permission` 授权规则；只列 Gemini 模型；titles 留本地、compaction 交给 `agy`，拒绝子代理与后台生成及 `/schedule`、`/goal` 等后台指令；源码禁止直接引入网络模块请求 Google。
- `system1970/opencode-antigravity-acp`：
  - 走本机 `agy acp`，提供两种模式：`+ Code Mode`（默认，仅挂载单个 `oc` Code Mode MCP server）与 `Pure ACP`（`mcpServers: []`，零桥接 MCP）；提供 `/agy-reset` 与 `/agy-reload`。

### 4.6 Claude Code / Codex 任务委派插件（补充）

- `simplybychris/antigravity-plugin-cc`：Bash + `agy` 薄包装，提供 `/agy:setup`、`/agy:ask`（单次 `agy -p`）、`/agy:delegate`（交由 `agy:runner` 子代理）、`/agy:research`；无 Node 运行时与独立 broker。
- `Besty0728/sub-agy`：Python CLI + Claude Code/Codex 插件（`uv tool install git+https://github.com/Besty0728/sub-agy`），仅做官方 CLI 进程编排与 git worktree 隔离；启动 `agy` 时固定带 `--dangerously-skip-permissions`，不接触模型 API、不存储也不代理 API key。

### 4.7 Goose 与 OpenHands 的原生提案关闭

- `aaif-goose/goose#13578`（`feat: Add Antigravity CLI (agy) as an ACP provider`，2026-11-16 创建，2026-11-23 关闭为 `NOT_PLANNED`）：即使已有实现 PR `#13587`（含 `--process-per-session` 与 MCP 名称清洗），维护者 `@lifeizhou-ap` 引用 `discussions/11384` 回复因重叠 agent 循环增加维护复杂度而不再新增 ACP provider。
- `OpenHands/OpenHands#17713`（`Support Google Antigravity via ACP`，2026-09-25 创建，2026-10-09 关闭为 `NOT_PLANNED`）：用户需在 Agent Canvas 中手工配置通用 `ACP (external subprocess)`。

### 4.8 OAuth 抽取与反代项目

- `NoeFabris/opencode-antigravity-auth`：11k+ 星标，通过 OAuth 在 OpenCode 内直接调用 Antigravity 模型，凭据存 `~/.config/opencode/antigravity-accounts.json`；仓库已于 `Aug 27, 2026` 被作者 archive 为只读。
- `cortexkit/antigravity-auth`（84 星）：README 自述同时触犯第 6(a) 与 6(b) 条：「Since 1 December 2026, section 6 of the Antigravity terms forbids (a) using Antigravity credentials such as OAuth tokens directly in third-party software, and (b) repurposing Antigravity as a raw model proxy for another agent loop. This plugin does both.」
