# OpenCode V2 迁移：发布、破坏变更与本机兼容性

> Sources: OpenCode docs, 2026-09-29; Local investigation, 2026-09-29; 本机 2.5.1 provider、decision 与 MCP 实测, 2026-12-13; OpenCode GitHub Releases / opencode-rune / Anomaly 公开资料与本机核对, 2026-12-14; `anomalyco/rune` 与 `anomalyco/opencode#70567`, 2026-12-22; 本机 OpenCode v2.6.7 provider 同步、集成凭据写入、插件托管、Advisor 双模式实测与缓存退役, 2026-12-29
> Raw: [从 V1 迁移（官方）](../../raw/opencode/2026-09-29-opencode-v2-migrate-v1-official.md); [本地迁移调查](../../raw/opencode/2026-09-29-opencode-v2-local-migration-audit.md); [OpenCode V2 2.5.1：provider、decision 模型与 MCP 的实测结构](../../raw/opencode/2026-12-13-opencode-v2-provider-decision-and-mcp-schema.md); [OpenCode Rust 客户端过渡与 Anomaly/Blood 背景](../../raw/opencode/2026-12-14-opencode-rust-clients-rune-and-native.md); [Anomaly Rune: Native GPU Rust UI Framework, Headless Agent Verification, and OpenCode Electron Cutover](../../raw/opencode/2026-12-22-anomalyco-rune-framework-and-electron-cutover.md); [OpenCode V2 2.6.7 Provider 与 Advisor 实测](../../raw/opencode/2026-12-29-opencode-v2-provider-sync-and-advisor-plugins.md); [OpenCode tanc/opencode-advisor 双模式与模型回退取证](../../raw/opencode/2026-12-29-opencode-advisor-dual-mode-and-model-fallback.md); [OpenCode V2 文本模型回退边界、限流重试缺口与技能调用语法](../../raw/opencode/2026-12-29-opencode-advisor-rate-limit-fallback-gap-and-v2-skill-syntax.md)
> Updated: 2026-12-29

## 概览

OpenCode V2 以新的 npm 包 `@opencode/cli` 发布（latest `2.0.18`，最近发布 `2026-09-28`）；V1 包 `opencode-ai` 无 `2.x` 线，停在 `1.18.33`。V2 自动归一化大部分 V1 配置（providers、models、agents、commands、skills、instructions、provider 过滤），但强制三个有意的破坏变更：插件 API、server API/client 合约、终端配置模型。它保留 `lsp` 配置但不运行语言服务器。迁移的真正阻碍是插件：本机 8 个插件文件用 V1 插件包，6 个第三方插件包中 5 个没有 V2 代码。启动一次 V2 会触发 V1→V2 会话数据库迁移并写入，所以这次切换不是纯配置替换。

## 包与二进制

- V2 包：`@opencode/cli`，npm latest `2.0.18`（627 个版本，主版本线 `0` 与 `2`，最近发布 `2026-09-28T12:38:24.793Z`）。
- V1 包：`opencode-ai`，npm latest `1.18.33`（主版本线 `0` 与 `1`，无 `2.x`）。迁移前全局安装是 `opencode-ai@1.18.33` + `@opencode-ai/cli@1.18.18`。
- `@opencode/cli` 安装两个二进制 `opencode` 与 `opencode2`。V1 的 `opencode-ai` 同样提供 `opencode`，两者同时全局安装会在 `opencode` 命令名上冲突。
- 官方安装说明：「OpenCode 1 and OpenCode 2 both use the `opencode` command and are no longer installed side by side by default. Remove a package-managed V1 installation before installing V2; the V2 curl installer replaces the V1 binary.」验证阶段官方建议「Keep a copy of your V1 setup while validating the migration.」

## 三个有意的破坏变更

官方把这三点定性为有意，而非回归：

1. **插件 API。**「V1 plugin implementations do not run in V2. Moving a file or renaming its config entry is not enough.」配置键 `plugin`→`plugins`；entrypoints、hooks、tools、events 与 package exports 都要按 plugin migration guide 移植。V2 入口是 `setup()` 函数，V1 用的是 `server()`（本机一个双模 herdr 插件注释可证：「V1 (1.18.29+) calls server(). V2 calls setup() instead.」）。
2. **server API / clients。**「OpenCode 2 has a revised, more ergonomic server API and a new set of clients. Integrations that call the V1 server API must migrate to the V2 API.」V1 顶层 `server` 字段现在被接受但忽略并告警。
3. **终端配置模型。** V2 用一个全局 `~/.config/opencode/cli.json` 取代分层的 `tui.json(c)`，该文件归终端 client 所有，后台服务不加载它。

架构上 V2 从 V1 的单进程模型改为后台服务 + client 模型（后台服务持有 sessions、plugins、permissions、tools 等共享状态；此因果框架为推断，官方页面只把三处列为有意破坏变更，未逐字陈述该动因）。本机可见 `opencode.exe serve --service` 脱离终端运行（PPID 1），另有一个终端 client。（`opencode.exe` 是原生 `ELF 64-bit LSB executable`；`.exe` 只是文件名，不是 Windows 二进制。）

## 配置兼容（多数自动）

无需重写、自动归一化：`shell`、`model`、`default_agent`、`watcher`、`formatter`、`instructions`、`enterprise`、`tool_output`；provider 过滤（`enabled_providers`、`disabled_providers`、`autoupdate`、`small_model`）映射到 policies；`provider`→`providers`、`reference`→`references`、模型字段改名（`id`→`modelID`、`cache_read/write`→`cache.read/write`、变体对象→数组）。agent/command/skill/AGENTS 文件在新旧目录名下都被发现。

**接受但忽略（会告警）：** `logLevel`、`server`、顶层 `subagent_depth`、`compaction.tail_turns` 与 `compaction.prune`（V2 用 `compaction.keep.tokens` 与 checkpoint 压缩），以及若干 V1 experimental/provider/model 字段。

### LSP 被保留但不生效

> "V2 accepts and preserves `lsp` configuration, but it does not run language servers, expose LSP tools, or produce LSP diagnostics. Replace workflows that depend on those capabilities with the project's lint, typecheck, or compiler commands."

官方没有说 LSP 无用，也没有宣布永久移除；只声明当前 V2 运行时不运行它。「为什么移除」在该来源中未说明。

### tui.json 迁移是有条件的

自动 `tui.json`→`cli.json` 迁移只在「When `cli.json` is absent」时发生。在已存在 `cli.json` 的机器上该条件不满足，现有 `tui.json*` 内容是否并入未确认。

## 本机插件兼容性

| 插件 | 版本 | 状态 | 证据 |
|------|------|------|------|
| `umans-status-tui`、`hello-world-tui`、`rtk`、`win-ntf-notify`、`chinese-compaction`、`auto-memory`、`prefer-background-subagent`、`claude-leaderboard` | 本地文件 | 需重写 | 导入 `@opencode-ai/plugin`（V1 包） |
| `herdr-agent-state.js`、`herdr-opencode/tui.js` | 本地文件 | 已双模 | 同时导出 `server()`/`setup()`；带 `opencode-tui-v2` 标记 |
| `@tarquinen/opencode-dcp` | `3.2.0` | 有 V2 代码 | 存在导入 `@opencode/plugin` 的文件 |
| `context-mode` | `1.0.169` | 仅 V1 | 无 `@opencode/plugin` 代码 |
| `oc-tweaks` | `0.11.3` | 仅 V1 | 无 `@opencode/plugin` 代码 |
| `@plannotator/opencode` | `0.27.21` | 仅 V1 | 无 `@opencode/plugin` 代码 |
| `@dietrichgebert/ponytail` | `4.10.0` | 仅 V1 | 无 `@opencode/plugin` 代码 |
| `oh-my-openagent` | 全局 `5.0.1` / 缓存 `4.19.0` | 仅 V1 | 无 `@opencode/plugin` 代码；实际加载副本未确认 |

官方建议的迁移验证：在一个项目里检查 model、provider credentials、agents、permissions、MCP servers、plugins，再依赖 V2。

## 启动触发会话数据库迁移（写入）

即便短暂启动 V2 也会运行 V1→V2 会话数据库迁移并写入：

- DB 写入时间（本地 +0800）：`opencode.db` `2026-09-29 00:55:10`，`opencode.db-wal`/`-shm` `2026-09-29 00:55:57`。
- 10 条 schema migration 在 `2026-09-28T16:54:14.980Z`–`2026-09-28T16:54:15.021Z` 完成（如 `import_legacy_credentials`、`clear_v1_session_permission`）。
- 581 行日志 `Skipped V1 migration row`（`reason=invalid-part`，多为 `-subagent-marker` part）——部分 V1 数据未迁入。
- 行数：`session` 4436，`message` 130564，`part` 531635。启动显示 `Migrating sessions 183/4438` 后被约 15 秒终止，完整度未确认。
- 配置目录唯一新文件：`service.json`（约 64 bytes，单个 `password` 服务凭据）。它是运行时 secret，不应纳入版本控制。`opencode.jsonc`/`cli.json`/`tui.json*` 的 mtime 未变（V2 归一化在读取时进行，不回写）。

实践含义：把任何 V2 启动都当作会写状态、需要授权的动作；若 V1 历史重要，先备份 `opencode.db*` 再让迁移运行。

## 本次迁移暴露的操作风险

- shell 默认带 `NODE_TLS_REJECT_UNAUTHORIZED=0`（TLS 校验关闭）。生效期间取得的任何 npm/registry 证据不可信；移除后需重新采集。
- 用文件读取工具读取未脱敏的 `opencode.jsonc`，把两个 MCP URL 的 API key（Exa、Tavily）泄漏进工具输出。读取 agent 配置只能走脱敏脚本，输出键名与结构，绝不输出原始值。

## 2.5.1 的 provider、decision 与 MCP 形态

2026-12-13 的实测补齐了前文只覆盖 2.0.x 的部分。

**provider 配置。** 顶层是 `providers.<名>`，每项有 `package`（如 `@opencode/ai/providers/openai/responses`）、`settings`（`baseURL`、`apiKey`）、`models`。模型上限用 `limit.context` 与 `limit.output`，推理档位用数组形态的 `variants`。凭据可以内联在 `settings.apiKey`，也可以写 `{env:VAR}` 引用。本机现在的 provider 是 `copilot-api`（5 个普通模型加 2 个 decision）、`copilot-api-chat`（2 个）、`kimi-claw`（3 个）、`sensenova`（覆盖 4 个 ID）、`typesafe-zen`（2 个 decision）、`aistudio-local`（2 个）、`gemini-web-local`（3 个），默认模型仍是 `opencode-go/deepseek-v4.1-flash`。

**decision 模型。** 2.5.1 原生认识 `type: "decision"`，对应 `@opencode/ai/providers/openai/decisions`、`openai-compatible/decisions`、`typesafe-ai/decisions` 三套包。这与「OpenCode 没有 Jev 集成」的旧说法不冲突也不等同：它提供了 decision 模型这一类，不代表 Jev 能当聊天模型。

**MCP。** 规范形态是 `mcp.servers.<名>` 加 `disabled: true`，`timeout` 为对象；旧的 `mcp.<名>` 加 `enabled` 会在读取时归一化迁移。OAuth 字段是 `oauth.redirect_uri` 与 `oauth.callback_port`。

**加载版本。** `/api/plugin?location[directory]=…` 返回实际加载的插件版本。全局安装的 `oh-my-openagent` 是 5.1.108，但早先服务加载的是 5.1.48；重启后该接口报 5.1.108。核对插件版本时以这个接口为准，不要只看全局安装目录。

## 2026-12 客户端 Rust 化分支与本机并存边界

OpenCode 核心后台服务仍为 TypeScript（最早用 Go，后为接入 Vercel AI SDK 改写为 TS），但 2026 年 11 月至 12 月 Anomaly（`anomalyco`，OpenCode / SST / `models.dev` 背后公司）加速将客户端与周边工具迁向 Rust：

- **桌面客户端 `anomalyco/opencode-rune`**：用 Rust 加自研 GPU 界面框架 `Rune` 从头重写，覆盖 macOS / Windows / Linux 与浏览器 WebGPU（含 Windfoil GPU 文本、按需加载 CEF sidecar、Ghostty-VT 终端标签与 `--plugin-hot` 热重载 Psychoscript 插件）；`2026-12-13` `anomalyco/opencode#70567` 合并删除 Electron，正式切换至基于 Rune 的桌面端。
- **终端 TUI 预览版 `opencode-native`**：以独立预览版形式发布在 `anomalyco/opencode/releases`（如 `cli-rs-v0.1.0-preview.3`，2026-12-09 至 2026-12-12）。压缩包同时包含 `opencode-native`（Rust 客户端）与配套 `opencode`（`2.5.1` 服务端）；发布说明要求两者留在同一解压目录、只将 `opencode-native` 链接到 PATH、不覆盖已有 `opencode`，前置条件是先将现有 `opencode` 升至 `v2.5.1` 及以上，之后可与旧 TUI 并存共用会话、配置和后台服务。
- **周边工具**：2026-11-16 报道 Dax Raad 已将浏览器自动化工具 `Browse` 改写为 Rust。

因新增的 Rust 客户端代码字节占比上升，GitHub 已将 `anomalyco/opencode`（`233k` stars）主语言标为 Rust，并不代表服务端已脱离 TypeScript。

本机核对（2026-12-14）：`where opencode` 返回 `/home/cpf/.bun/bin/opencode`，`opencode --version` 返回 `opencode v2.5.1`，属于 Bun 安装的 TS 主程序而非独立发版的 `opencode-native`，但已满足与 `opencode-native` 并存的 `v2.5.1` 版本前置条件。同期 Anomaly 工程师 Kit Langton（`@kitlangton`）于 2026-11-07 公布自研语言 `blood`（`blood-lang.org`），提出六个月内将 Anomaly 大部分项目改写为 Blood 的目标。

## 2026-12-29 v2.6.7 的 Provider 鉴权、插件托管与缓存退役

- **自定义 provider 鉴权。** 本机 `opencode.exe` daemon（`http://127.0.0.1:49374`）只带服务环境变量（如 `PI_TOOL_BRIDGE_TOKEN`），不继承 OMP `.env` 中的 `AISTUDIO2API_KEY`、`GEMINI_WEB2API_KEY`、`AWS_QUICK2API_KEY`、`OPENCODE_API_KEY`。移除 `settings.apiKey` 中失效的 `{env:VAR}` 占位符，通过 `POST /api/integration/{integrationID}/connect/key` 写入密钥，HTTP Basic Auth 使用 `~/.local/state/opencode/service.json` 中的服务凭据；未认证返回 `401`，认证后返回 `204`，`opencode auth list` 显示 `stored`。
- **Provider 与模型 schema。** `aws-quick-local` 可通过 `@opencode/ai/providers/anthropic-compatible` 配合 `"compatibility": { "requireSignature": false }` 使用。已退役的内置 `sensenova` 模型（如 `deepseek-v4-flash`、`deepseek-v4.1-flash`、`glm-5.2`、`sensenova-u1.5-lite`）可在 `opencode.jsonc` 中设置 `"disabled": true` 隐藏。
- **插件运行时与子会话循环。** v2.6.7 同时暴露顶层 `ctx.generate.text` 与 `ctx.experimental.generate.text`，`tanc/opencode-advisor` 可通过 `github:tanc/opencode-advisor` 无补丁运行。用 `parentID` 创建的子会话完成时会自动唤醒父会话，导致 `@vocweb/opencode-advisor@0.2.0` 无限循环。
- **Advisor 推送与拉取双通道。** `tanc/opencode-advisor`（`0.1.0` / `ccd35d1`）提供后台推送评审和按需调用的 `advisor` 工具。本机会话收到 `concern` 和 `nit` 各一条，插件也将意见写入 `~/.cache/opencode-advisor/notes/`。按源码与本机配置推断，`sensenova/deepseek-flash#high` 若无法解析，会回退到目录默认模型 `opencode-go/deepseek-v4.1-flash`（不带 `variant`）。调用期遇到 429、超时或 502 时不切换模型。
- **托管插件缓存与未固定版本升级。** 活跃的托管插件位于 `~/.cache/opencode/npm/`。未固定版本的 `oh-my-openagent` 曾从安装的 `5.1.108` 实际加载 `5.1.48`，升级后为 `5.1.201`，但仍只是 notice-only（`dist/index.js:144766`、`tui.js:151431`）；`opencode-dcp` 从 `3.2.0` 升至 `3.2.2`，`plannotator` 从 `0.29.59` 升至 `0.29.60`，`advisor` 为 `ccd35d1`。旧的 `~/.cache/opencode/packages/` 约 772 MiB、含 9 个 manifest；检查 `/proc/[0-9]*/{cwd,exe,fd/*}` 和配置后确认没有活跃使用者，归档 `.claude/settings.local.json` 与 `check-updates.sh` 后已退役。
- **恢复基线。** 恢复本地集成需要 `package.json`、`bun.lock` 和本地插件脚本（`herdr`、`orca`、`tuios`、`graphify`）。确认旧的 `rtk.ts`、`win-ntf-notify.ts` 副本与主机 `deprecated/` 原件字节相同后，已从仓库跟踪中移除。
- **文本模型回退边界。** 官方 Plugin Server 文档把 `ctx.generate.text`（及替代的 `ctx.experimental.generate.text`）定义为「selected model without creating a session」的单模型调用；Config 文档只对实验性 `image_generate` 与 `video_generate` 写明模型不可用时自动换模型。宿主没有通用文本模型 fallback chain，跨模型回退须由插件自己实现。
- **`tanc/opencode-advisor` 限流重试缺口。** `plugin/engine.ts` 的 `TRANSIENT_FAILURE` 正则匹配 `429` 等数字状态但漏掉 `tpm exhausted` / `rate limit` / `quota`，实际 `resource pool tpm exhausted` 只尝试一次就报 `(one attempt; not retried: not a transient failure)`。本机两处 advisor 配置（`opencode.jsonc` 与 `WATCHDOG.yml`）的模型已从 `sensenova/deepseek-flash#high` 改为 `copilot-api/gpt-6.1-terra`；已向上游提交 [`tanc/opencode-advisor#1`](https://github.com/tanc/opencode-advisor/issues/1) 请求 `fallbackModels` 链。notes JSONL 无 `model` 字段，运行时模型需用 `/advisor status` 确认。
- **手动加载 skill 语法。** V2 官方 Skills 文档规定手动加载写 `@<skill-id>`，不是 `/skill-name`；`/` 命令来自 `commands/` 目录或 `commands` 配置，需要包装时得另建命令文件。`@` 自动补全菜单是否列出 skill 尚未查 TUI 实现或实测，不能确认。

## See Also

- [Coding Agent 的短反馈闭环：逐轮 Advisor](../ai-coding-agents/short-feedback-loop-advisors.md)
- [uv-bun：工具更新、旧会话兼容与实装验收](../agent-tooling/uv-bun-orchestration-and-verification.md)
- [OMO Native vs plugin](../ai-coding-agents/omo-native-vs-plugin.md)
- [OpenCode v2 下的 OMO 替代方案与生态热度](opencode-v2-omo-alternatives.md)
- [面向 Agent 的语言演化与人类代码审美分裂](../software-factory/agent-native-languages-and-human-code-schism.md)
- [Anomaly Rune：面向 Agent 验收的 Rust GPU 跨平台原生 UI 框架](anomaly-rune-native-ui-framework.md)
- [OpenCode v2 作为 ACP 客户端：外部桥接与三家 Provider 插件机制对照](opencode-v2-acp-clients-and-provider-plugins.md)
- [Blood 与 Rattle：AI 时代两门新系统语言的工程验证与形式化证明路线](../software-factory/blood-and-rattle-agent-era-systems-languages.md)
