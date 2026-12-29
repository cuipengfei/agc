# OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider

> Sources: `can1357/oh-my-pi` v18.20.2 `docs/providers.md` 与 provider 源码、Google Antigravity CLI 官方文档，2026-11-15 查阅；OMP 18.22.2 源码、agy 1.5.10 至 1.5.11 日志与本机 TUI 输出，2026-11-17 至 2026-11-18；OMP 19.3.0 源码与直接 API 对照，2026-11-29；can1357/oh-my-pi PR 21239／21383、Issue 21331／21352／21048／19688／20351／20891／21491／21519 与提交 `3c7c414`／`b883264`，google-antigravity/antigravity-cli Issue 1890 评论，2026-12-03 直读；can1357/oh-my-pi Issue 21554／21562 与 PR 21239 源码、earendil-works/pi PR 12614（google-ai-plan 分支）源码、2026-12-01 Antigravity 负责人公开说明，2026-12-03 直读；GitHub API 仓库元数据、README、`docs/SECURITY.md` 与 Issue 评论（`SenCha930511/omp-antigravity-acp-provider`、`alphastorm/omp-antigravity`）、Pi Packages 目录与 Google 官方论坛 199753 摘录，2026-12-04 采集；can1357/oh-my-pi v19.4.1–v19.4.5 发布说明与 GitHub API Issue/PR/主分支快照，2026-12-06 采集；can1357/oh-my-pi v19.4.6–v19.4.8 发布说明、PR 21784／21940／22085 与提交 36268ced 的 GitHub API 核对、`antigravity-cli.kdl` 登录警告与 agent.md 源码、12-07 系统提示词 429 A/B 复测与本机 acp-server 日志、本机兼容扩展实现，2026-12-07 至 12-08 直读; 本机 `@oh-my-pi/pi-ai 19.4.8` `host.ts`/`mcp-bridge.ts` 与 `SenCha930511`（`200f1f72`）、`trozzelle`（`ede47e0`）源码直读，2026-12-07 至 12-08；OMP 19.4.8 的 `reconcile.ts`／`session-maintenance.ts`／`shake.ts` 直读与 `bun` 合成的 `planTurn` 重现、本机 agy 1.5.25 ACP 截断日志、can1357/oh-my-pi Issue #22164，2026-12-08；can1357/oh-my-pi v19.4.9 发布说明，2026-12-08; `google-ai-ultra` auth/provider kdl 与 `registry/oauth/google-ai-ultra.ts` 直读、Issue #21519/#22207 与 PR #22386/#22434/#22388 状态, 2026-12-10；本机 OMP 19.4.11 安装包与 agy 1.5.28 二进制直读，2026-12-10；OMP 19.6.0 `ProviderHooks`／`antigravityCliReplayedDigests` 源码与本机扩展迁移实测、15 次重放上限命中日志，2026-12-13; 本机 OMP 19.7.1 `antigravity-cli` 与 `session/settings.ts` 源码直读及 v19.7.1 Release Notes, 2026-12-17; 本机 omp/19.8.2 与上游 packages/catalog/CHANGELOG.md 核查（2026-12-19）；本机 OMP 19.8.11 antigravity-cli 源码、can1357/oh-my-pi Issue #23253/#23932/#23945 与 PR #20585/#21239/#23629/#17835/#22168、本机 antigravity-prompt-adapter.ts、DeprecatedLuke/pi-native-agy 源码，2026-12-23 直读；installed `@oh-my-pi/pi-ai` 与 `@oh-my-pi/pi-coding-agent` 19.8.16 `antigravity-cli/binary.ts`、`~/.omp/agent/.env` 目标行与 `pi-utils/src/env.ts` 运行时加载实测、v19.8.16 release notes, 2026-12-29
> Raw: [OMP antigravity-cli provider 摘录](../../raw/omp-auth/2026-11-15-omp-antigravity-cli-acp-provider.md); [本机会话：接入与错误](../../raw/omp-auth/2026-11-18-antigravity-cli-session-routing-and-errors.md); [单句 429 逐词对照实验](../../raw/omp-auth/2026-11-18-antigravity-system-prompt-429-word-probe.md); [扩展模型接口与提示词改写](../../raw/omp-extensibility/2026-11-18-before-agent-start-model-context-and-adapter.md); [提交说明 429 对照](../../raw/omp-auth/2026-11-18-antigravity-commit-line-429-probe.md); [可空枚举与工具声明投影](../../raw/omp-auth/2026-11-18-antigravity-nullable-enum-tool-400.md); [19.3.0 兼容扩展与直连对照](../../raw/omp-auth/2026-11-29-antigravity-compatibility-direct-probe.md); [OMP Antigravity ACP 相关提案与议题现状](../../raw/omp-auth/2026-12-03-omp-antigravity-acp-issues-and-prs.md); [OMP 宣布淘汰现有 Antigravity 集成与 Google AI Plan 渠道边界](../../raw/omp-auth/2026-12-03-omp-antigravity-retirement-and-google-ai-plan.md); [OMP Antigravity ACP 现状、近期故障与 PR 21239 源码摘录](../../raw/omp-auth/2026-12-03-omp-antigravity-acp-status-and-pr21239.md); [上游 pi PR #12614 与 Google Interactions 每用户配额通道源码摘录](../../raw/omp-auth/2026-12-03-pi-pr12614-google-interactions-oauth.md); [OMP 社区 Antigravity ACP Provider 扩展机制与仓库记录](../../raw/ai-coding-agents/2026-12-05-omp-antigravity-acp-provider-extensions.md); [Antigravity ACP 适配器星标快照与封号报告汇总](../../raw/ai-coding-agents/2026-12-05-antigravity-acp-adapter-stars-and-ban-reports.md); [OMP v19.4.1–v19.4.5 发布说明摘录](../../raw/omp/2026-12-06-omp-19-4-1-to-19-4-5-release-notes.md); [OMP 仓库 Antigravity 封号报告、近期 Issue/PR 与主分支状态](../../raw/omp-auth/2026-12-06-omp-antigravity-issues-bans-and-main-state.md); [12-07 上游状态与 429 A/B 复测](../../raw/omp-auth/2026-12-08-omp-antigravity-dec7-state-and-429-ab-probe.md); [同架构 ACP 桥接项目源码对照与取舍](../../raw/ai-coding-agents/2026-12-08-antigravity-acp-bridges-audit-and-adoption.md); [本机兼容扩展实现与 Babel 修复](../../raw/omp-extensibility/2026-12-08-antigravity-extensions-implementation-and-babel-fix.md); [`agy 1.5.25` Agent 发现路径与 Hook 实测](../../raw/ai-coding-agents/2026-12-08-agy-1-5-25-agent-hooks-and-bridge-safety.md); [OMP 19.4.8 `antigravity-cli` Host 机制与社区对照](../../raw/omp-auth/2026-12-08-omp-19-4-8-antigravity-host-and-schema-gaps.md); [OMP `registerTool` `loadMode: "essential"`](../../raw/omp-extensibility/2026-12-08-omp-registertool-essential-loadmode.md); [/shake 触发 antigravity-cli 账本失配与截断](../../raw/omp-auth/2026-12-08-omp-shake-antigravity-ledger-reseed-and-truncation.md); [agy 单条 prompt 64K token 上限与通道截断差异](../../raw/ai-coding-agents/2026-12-08-agy-single-prompt-64k-cap-and-channel-gaps.md); [OMP v19.4.9 发布说明摘录](../../raw/omp/2026-12-08-omp-19-4-9-release-notes.md); [OMP `google-ai-ultra` 白名单通道与 `antigravity-cli` 现状（2026-12-10）](../../raw/omp-auth/2026-12-10-omp-google-ai-ultra-and-antigravity-cli-status.md); [bridge 工具配置面与 agy 1.5.28 二进制线索](../../raw/omp-auth/2026-12-10-antigravity-cli-bridge-tool-config.md); [ProviderHooks.stream 与按 api 判定逻辑](../../raw/omp-extensibility/2026-12-13-provider-hooks-stream-and-api-keyed-consumers.md); [15 次命中与五类触发路径](../../raw/omp-auth/2026-12-13-antigravity-replay-limit-15-hit-taxonomy.md); [OMP 19.7.1 `antigravity-cli` 凭据托管、自刷新归属与 14 天清理源码摘录](../../raw/omp-auth/2026-12-17-antigravity-cli-grant-staging-and-sweep.md); [Gemini Helium 在本机 OMP 与关联渠道的可用性核查（2026-12-19）](../../raw/ai-coding-agents/2026-12-19-gemini-helium-omp-and-local-channels.md); [OMP antigravity-cli 合规时间线与 19.8.11 摘录](../../raw/omp-auth/2026-12-23-omp-antigravity-cli-tos-timeline-and-19-8-11.md); [Antigravity 提示词 cloak 与假 429 核查摘录](../../raw/omp-auth/2026-12-23-antigravity-prompt-cloak-and-429-audit.md); [OMP 19.8.16 配置增量与相关源码审计（SnapCompact 归档、OSC 7501、PI_AGY_PATH）](../../raw/omp-config/2026-12-29-omp-19-8-16-config-and-source-audit.md)
> Updated: 2026-12-29

## 它解决什么

`antigravity-cli` 让 OMP 使用 Google Antigravity 账号提供的模型。OMP 负责当前对话、工具执行与权限确认；模型请求经由本机的 Google Antigravity CLI（`agy`）发出。它和 OMP 内置的直连 OAuth provider `google-antigravity` 是两个独立条目。

适合已有 Antigravity 账号、希望在 OMP 里用该账号模型的人。文档写明模型目录跟随 `agy` 1.5.9 的模型选择器，实际可用范围仍取决于登录账号。

## 使用流程

1. 运行 `/login antigravity-cli` 或 `omp login antigravity-cli`。
2. 完成 `agy` 的 Google 登录，粘贴授权码或回调地址。
3. 选择模型，例如 `antigravity-cli/gemini-4-carbon` 或 `antigravity-cli/claude-sonnet-5-5`。

## 二进制与凭据

OMP 从 Google 的发布清单下载 `agy`，用 SHA-512 校验，把带版本号的程序放在数据目录下（通常是 `~/.omp/antigravity-cli/bin`）。最多每 24 小时检查一次更新，不改动 shell 配置。设置环境变量 `PI_AGY_PATH` 可以改用已有的可执行文件。CLI 的 IDE 工具通道要求 `PATH` 上有 `nc`（netcat）。

清单地址为 `https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests`，只接受指向 `storage.googleapis.com` 的 HTTPS 下载链接。压缩包里取名为 `antigravity` 的可执行文件，保存到磁盘时命名为 `agy`（Windows 为 `agy.exe`）。

登录结果进入 OMP 的凭据库，之后由常规刷新与 broker 分发管理。ACP 子进程使用独立、按账号隔离的原生凭据文件，不改动你平时使用的 `agy` 登录。文档明确不要用 `--api-key` 传入访问令牌。

## 指令与工具怎么归属

这是这套接入最需要注意的部分。

OMP 通过 ACP 与 IDE MCP 桥把 system prompt 和工具 schema 交给 `agy`。工具名在 OMP 内保持原名，`agy` 呈现给模型时加前缀，形如 `mcp_ide-tools_<name>`。

OMP 写入一个专用 agent 定义，字段为 `name: bridge`、`mainAgent: true`、`subagent: false`、`tools: []`、`inheritCustomizations: false`、`excludeDefaultComponents: true`。该定义写到 `agy` 配置目录下的 `config/agents/bridge.md`。

效果是按设计让模型主要遵循 OMP 的指令、使用 OMP 的工具：内置 agent prompt 与 coding tools 被排除。`agy` 的 `manage_task` 与 MCP resource 工具仍由 `agy` 内部处理。交给 OMP 的工具，其执行与审批留在 OMP 侧。

system prompt 通过 ACP 元数据传入，形状为 `{ antigravity: { systemPrompt: { append: system } } }`。

### 配置面补充（2026-12-10）

本机 OMP `19.4.11` 安装包与 `agy` `1.5.28` 的核对结果：OMP 侧只传通用载荷（新建与加载会话只带 `mcpServers: []` 与 `_meta.antigravity.systemPrompt.append`；子进程参数为 `agy acp --agent bridge --gemini-dir <目录> --ide-mcp-port <端口> --dangerously-skip-permissions`，环境带 `AGY_CLI_DISABLE_AUTO_UPDATE=1`；没有针对单个工具的禁用参数）；`agy` 二进制里有 `NewSessionParams.DisableBuiltInTools`（JSON 标签 `disable_built_in_tools` 与 `disableBuiltInTools`）、`core.addFundamentalComponents`、`manage_task_force_disable` 与三个工具的构造器符号；三者由哪一层保留、能否用 `disable_built_in_tools` 去掉，均未验证；2026-12-10 会话里模型自述跑通这三个工具并给出一组返回文本，但该会话调用记录只有 `todo`、`eval`、`bash`，本页不把那些文本当作测量结果。

## 会话保持与工具超时

传输层在多步模型调用之间保留 `agy` 的会话，包括 OMP 执行工具的期间。编辑、分支或上下文变化时，尽量恢复到匹配的已保存 turn 边界；恢复不了就把保留的 transcript 交给一个新会话。

`agy` 的 MCP 超时为三分钟。更长的工具操作需要取消它正在等待的 turn，把完成的结果作为后续消息交付。

OMP 源码里的相关常量为：启动超时 `60_000` 毫秒、工具宣告等待 `2_000` 毫秒、工具挂起上限 `HOLD_LIMIT_MS = 165_000` 毫秒、取消确认超时 `5_000` 毫秒。构造器拒绝 `holdLimitMs + cancelTimeoutMs >= 180_000` 的配置，报错原文为 `Antigravity CLI cancellation must finish before its 180s MCP deadline`。

启动参数为 `agy acp --agent bridge --gemini-dir <目录> --ide-mcp-port <端口> --dangerously-skip-permissions`，环境里带 `AGY_CLI_DISABLE_AUTO_UPDATE=1`。

## 模型与思考等级

目录列出七个模型：

| model id | 上下文 | 输出上限 | 思考 |
|---|---:|---:|---|
| `gemini-4-carbon` | 1048576 | 262144 | low/medium/high |
| `gemini-4-argon` | 1048576 | 65536 | low/medium/high |
| `gemini-4-hydrogen` | 1048576 | 262144 | low/medium/high/xhigh |
| `gemini-3.8-flash` | 1048576 | 65536 | low/medium/high |
| `claude-opus-5-5` | 1000000 | 128000 | low/medium/high |
| `claude-sonnet-5-5` | 1000000 | 128000 | low/medium/high |
| `gpt-oss-120b-medium` | 131072 | 32768 | 无（id 固定 medium） |

默认模型为 `gemini-4-carbon`。所有模型价格字段为零，来源说明为套餐用量、无 token 单价。`gpt-oss-120b-medium` 标记为不支持推理参数。

2026-12-19 核查本机 `omp/19.8.2`（`omp models --json`），`antigravity-cli` 共列出 `8` 项（含 `gemini-4-carbon`、`gemini-4-hydrogen`、`gemini-4-neon`），尚未收录 `gemini-helium`；上游 `can1357/oh-my-pi` `packages/catalog/CHANGELOG.md` 的 `[Unreleased]` 段已将 `gemini-helium`（兼容别名 `gemini-4-helium`，`1M` 上下文、`minimal` 至 `xhigh` 思考档、默认 `high`）加入 `google`、`google-ai-ultra` 与 `antigravity-cli` 目录，但尚未进入已发布的 `v19.8.2`。

## 限制

- ACP 支持模型与思考等级选择，不支持由调用方指定 temperature、stop sequence 或输出 token 上限。
- token 统计在原生 turn 结束时才到达；中间步骤报告的是已占用上下文。
- 登录前会显示 Google 的账号政策提示。
- Google FAQ 称第三方软件访问 Antigravity 违反其服务条款，可能导致账号被暂停或终止；这一点与 OMP 内置的直连 provider 相同，见 [OMP Antigravity 认证与社区 API](google-antigravity-auth-and-api.md)。

## 本机状态（2026-11-15 至 2026-11-17）

2026-11-15 核对时 OMP 为 `18.20.2`，`enabledModels` 未包含 `antigravity-cli/*`，`nc` 存在。2026-11-17 核对时 OMP 为 `18.22.0`、`agy` 为 `1.5.10`；用户授权加入 `enabledModels` 和 `PI_AGY_PATH`，配置读取与 `resolveAgyBinary()` 返回结果均已检查。

## 本机调用与错误观察（2026-11-17 至 2026-11-18）

OMP 启动本机 `agy acp` 子进程，经 stdin/stdout 发送 ACP `connection.prompt(...)`；`agy` 向模型服务发起请求。OMP 自身还向 `oauth2.googleapis.com/token` 刷新凭据。普通 `agy` 与 OMP 的 ACP 子进程使用隔离的原生凭据目录。

| 观察 | 当次证据与范围 |
|---|---|
| `403 UNSUPPORTED_LOCATION / 1008` | ACP 登录成功后的服务端拒绝；响应未提供最终采用的国家代码 |
| `429 RESOURCE_EXHAUSTED` | Gemini 3.8 Flash 的流式生成返回通用资源耗尽消息；日志未给出具体限流指标或重置时间 |
| `403 SUBSCRIPTION_REQUIRED / 1001` | 原生 CLI 提示 `#3501`；当次日志同时记录 AICode `FetchConfig` 超时，两者因果关系未知 |
| `400 INVALID_ARGUMENT` | OMP 最小请求进入 MCP 工具参数 schema 校验；`--no-tools` 未阻止 MCP 工具参与，完整生成未成功 |

用户随后报告两次原生 `agy -p` 得到英文和中文回复，其中一次退出码为 `0`。原生成功对应这两次请求；OMP 的完整工具调用尚未验证。`/usage` 曾报告 Gemini 与 Claude/GPT 每周剩余均为 `100%`；另一次 `/credits` 返回 `no credits info found`。

## 系统提示词文本触发 429

2026-11-18 的定位结果：把渲染后提示词里的身份声明单句

```text
You are omp's trusted coding assistant.
```

单独放进 `_meta.antigravity.systemPrompt.append`，经 `agy acp` 发出的生成请求返回 `429 RESOURCE_EXHAUSTED`；同一位置的相邻文本（`# Engineering`、`- Correctness, then six-month maintainability.` 等）返回 `OK`。安装包模板 `prompts/system/system-prompt.md` 为 13,550 字节，第 1 行即该句。

固定条件：真实 `@agentclientprotocol/sdk` 客户端、模型 `gemini-3.8-flash`、思考等级 `High`、用户消息 `Say OK only.`、不加载 OMP 扩展、不传 `--ide-mcp-port`；每个候选独立 `agy acp` 子进程，收到首条 429 即终止该子进程。

15 条对照的结果：完整原句两次均 429（5.13 秒、5.18 秒，通知 105 字符）；`omp`、`omp's`、`omp's trusted` 分别单独发送均 OK；`You are pi's trusted coding assistant.` 与 `You are omp's helpful coding assistant.` 均 OK；逐个删除 `You`、`are`、`omp's`、`trusted`、`coding`、`assistant` 的六个变体均 OK；首尾两次中性句对照均 OK。命中需要完整句子组合，不存在单独命中的词。

槽位边界：15 条记录的 `role` 全部为 `system`。本次只覆盖系统指令追加槽位，用户消息槽位未在本脚本中对照。

同型现象在 2026-09-11 至 2026-11-15 期间被多个第三方客户端记录，触发文本随上游调整而更换：`<system-conventions>` 块、`RFC 2119 keywords: …` 行、`Read xd://<tool> for full docs + JSON schema before first use.`、工具描述块，以及本次的身份句。各例均表现为改写或删除命中文本后恢复 200，服务端返回体只给通用 `RESOURCE_EXHAUSTED`。

### 2026-11-29 直接 API 复测

使用当日 agy 1.5.19 抓包的客户端封装，直接 POST 到 `https://daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse`，在 `request.systemInstruction.parts[].text` 放候选句；中性对照为 `You are a helpful coding assistant.`，用户消息 `Say OK only.`，输出上限 `16`。

| 实际模型 ID | 中性对照 | 原始身份句两次 |
|---|---|---|
| `gemini-4-hydrogen-medium` | `200` | `429 / 429` |
| `gemini-3.8-flash-high` | `200` | `429 / 429` |

相同账号、JP-03 节点与请求结构下，原始身份句仍稳定触发 429，身份句替换继续保留。该结果覆盖直接 API 的系统指令槽位，真实 ACP 的完整请求由 agy 生成。裸 flash ID 在本次门槛中未通过，实际使用带 `-high` 后缀的模型 ID。这一结果适用于本直接 API 封装；agy 对 `systemInstruction` 的实际映射没有抓包核对。

### 提交说明整行

2026-11-18 的另一组对照把 OMP 系统提示词里的提交说明整行单独放入同一槽位。该行 271 字符，发送两次均返回 `429`；重复轮 5.10 秒。改写为 194 字符的等义说明后返回 `OK`（4.39 秒）。身份句已替换的完整 system 在零工具条件下仍返回 `429`（6.20 秒），中性 system 对照返回 `OK`（10.07 秒）。该组没有逐词隔离，不能判定具体命中片段。该组 ACP 配置为 `model=gemini-3.8-flash`、`thought_level=medium`；`503` 文本里的 `gemini-3.8-flash-medium` 是服务端模型变体名，`-medium` 不是思考等级字段。一次整份改写无工具请求返回 `503` 容量错误（4.83 秒），未计入 `429` 对照。

OMP `19.3.0` 的提交指导已使用 `When committing, use the eval` 开头的当前文本。当前 prompt 扩展仅处理身份句；本次直连实验没有测试新版提交指导。

## 工具声明与可空枚举

`search-tavily` 的 `topic`、`search_depth`、`time_range` 使用 `anyOf: [字符串枚举, null]`。OMP 18.22.2 的 `toolWireSchema` 在 `copyNullableScalarConstraints`（`src/utils/schema/wire.ts:161-175`）中把可空标量合并，生成的 `enum` 数组包含 `null`。`agy` 返回 `400 INVALID_ARGUMENT`，错误点名 `topic.enum[2]`、`search_depth.enum[4]`、`time_range.enum[4]`，并包含 `cannot be empty`。

中性 system 加 54 个原工具声明时返回 `400`（6.38 秒）；同一批工具仅从模型声明的 `enum` 移除 `null` 后返回 `OK`（6.02 秒）。原始工具参数对象没有改变，工具执行与参数校验仍使用 OMP 原来的定义。

上游的对应投影在 `src/providers/antigravity-cli/host.ts:854-858`：`toMcpTool` 调用 `normalizeSchemaForMCP(toolWireSchema(tool))`。provider 的 `runStep` 不调用 `onPayload`，`before_provider_request` 无法修改这份声明；可用的修改点是扩展的 `streamSimple` 代理。

OMP `19.3.0` 的 `toMcpTool` 仍调用 `normalizeSchemaForMCP(toolWireSchema(tool))`。本次 `search-tavily` 结构检查中，这三个枚举字段仍显示 `enumIncludesNull: true`，因此继续保留 schema 投影。退场需确认上游 `toMcpTool` 自行移除 enum 中的 null；另一条验收路径是检查全部实际启用的内建、扩展和 MCP 工具声明，并通过真实 ACP 会话验证。单个服务的检查结果仅用于该服务的升级观察。

## 本机兼容扩展

提示词适配与工具声明投影处理两类独立故障，凭据护栏用于阻断配置误读。

1. 系统提示词替换：`antigravity-prompt-adapter.ts` 在 `before_agent_start` 中按 `ctx.model?.provider` 限定 `antigravity-cli`，遍历全部提示片段做两类处理：按忽略大小写、折叠空白、剔除零宽字符的规则等义改写五条已知会触发 429 的句子（身份句、RFC 2119 keywords、工具文档提示、`Reply with exactly: OK`、旧提交说明从句）；用精确起止标记定位 `## functions / namespace functions { ... } / // namespace functions` 生成块，经 Babel 校验结构后整段删除，保留 `# Internal URLs`、MCP 工具目录、独立规则、技能与项目规则。目标缺席时只警告一次。其余渲染内容原样保留。
2. 工具声明投影：`antigravity-schema-adapter.ts` 通过 `registerProvider("antigravity-cli", { stream })` 注册 `ProviderHooks.stream`，原位拦截请求并在代理官方 `streamAntigravityCli` 前移除工具声明枚举中的 `null`；`model.api` 保持 `antigravity-acp`，选项映射、reasoning 与凭据路径都由宿主原样处理。可空枚举在 OMP `19.6.0` 的 `normalizeSchemaForMCP(toolWireSchema(tool))` 输出中仍含 `null`，所以投影仍需保留，只是不再需要改 `api`。
3. 早期的 `disabledServers` 抑制把 `search-tavily` 整体禁用，用来绕过该 `400`；当前 schema 扩展保留该服务器启用。真实 TUI 中一次仅带 query 的 `tavily_search` 返回 10 条结果并完成回答。
4. 凭据误读护栏：`agy-sensitive-guard.ts` 在 `tool_call` 阶段阻断 `read`、`grep` 读取七个已知凭据文件及其父目录，支持路径选择器、多路径和 symlink；无关断链文件交由工具处理。grep 省略 path 与纯排除项按 cwd 判定。另阻断直接或通过 `env` 执行的 `agy mcp list/add`。OMP 内置 secrets 混淆不提供这些路径的读取前阻断。

上面第 2 条的旧形态已作废：

> **Status: Outdated** (2026-12-13)
> 早期形态是注册自定义 api `antigravity-schema-compat`，并在 `before_agent_start` 中用 `pi.setModel` 做会话级切换（`setModel` 的 `persist` 默认为 `false`）。该形态在 OMP `19.4.9` 之后会击穿 `antigravityCliReplayedDigests()`：它第一行判断 `model?.api !== "antigravity-acp"` 即返回 `undefined`，于是 `/shake` 不再跳过活跃会话已持有的 `thinking` 块。本机因此出现单次 `/shake` 删除 30 至 101 个 `thinking` 块。

三个扩展加下面这个搜索工具放入 `~/.omp/agent/extensions/` 后由新进程自动发现；prompt 扩展没有显式配置条目。

OMP `19.3.0` 的 host 识别 agy 的 quota 重试横幅，取消当前 turn 并生成 rate-limit error，再交由 OMP 处理凭据轮换或 fallback。

`antigravity-web-search.ts` 注册独立工具 `agy_web_search`，`approval: "read"`、`loadMode: "essential"`，通过官方 `agy` 的原生 `search_web` 搜索并返回来源链接。`agy` 1.5.25 只发现平铺的 `~/.gemini/config/agents/<name>.md`，`inheritCustomizations: false` 会排除 ambient hook，因此临时 Agent 的 frontmatter 必须显式 `hooks:` 挂载自有前置规则；普通 PreToolUse hook 在异常或超时时会放行，这项限制依赖 `agy` 的执行行为。扩展不读取、不复制凭据，临时 cwd、Agent 文件与审计日志在结束时清理。

Babel 校验层修过两次：`sourceType: "module"` 的严格模式遇到内置 `eval` 工具声明 `type eval = (_: ...);` 会抛 `Binding 'eval' in strict mode`，使整段清理静默失效；改 `sourceType: "script"` 后，又在只用于校验的副本上把每个 `type <name> = (` 归一化为 `type _t${index++} = (`，同时规避 JavaScript 保留字与带连字符的工具名。重启 OMP 后从当前会话收到的系统提示词确认：`You are a helpful coding assistant.` 生效、`# Internal URLs` 与 `⁂ Tool Policy` 保留、`namespace functions` 生成块已清空。相关测试最后一次运行为 40 pass、0 fail；改动以 `0ed13ec2` 提交，含 6 个文件、670 行新增、10 行删除。

## 仓库现状：委派提案与 ACP 议题（2026-12-03 直读）

PR 21239 的 updatedAt 为 2026-12-02T13:41:22Z，状态 OPEN 且有冲突，提案新增 opt-in 的子代理执行器（`task.agySubagents` + `task.agyBinary`），按 `agy -p --output-format stream-json --input-format stream-json` 运行官方 CLI，保留 `agy` 自己的工具与 agent 循环；它与本页把 `agy` 当模型来源的 provider 是两条路径，前者对应改写后条款允许的子代理调用形态。源码（`agy-cli-runner.ts`）中 `task.agySubagents`（支持 `default`、`off` 或 `gemini-4-neon-medium` 等模型选择器）与 `task.agyBinary` 默认关闭；路由守卫将 `vibe` worker、只读、离线、设成本上限及依赖 OMP 专属工具的派发留在原生 OMP，程序化调用支持 `disableAgySubagent` 强制回退。执行器以 detached 方式启动 `agy --input-format stream-json --output-format stream-json --dangerously-skip-permissions [--model <id>] [--conversation <id>] [--add-dir ...]`，stdin 写入单行 JSON 用户消息，stdout 逐行输出 `init`、`step_update`、`result` 事件并映射到 OMP 的 `SingleResult`、`AgentProgress`、HUD、token 统计与结构化结果校验；保留子会话 JSONL、产物、`cancel_subagent` 与进程树清理；中途追加消息直接写 stdin，立即插话时关闭 stdin、发 `SIGINT`（`STEER_INTERRUPT_GRACE_MS = 500` ms 宽限）并以 `--conversation <id>` 续接。该实现固定传入 `--dangerously-skip-permissions` 自动批准全部工具请求。

PR 21383 的 updatedAt 为 2026-12-02T13:41:21Z，状态 OPEN draft 且有冲突，标题为 Google AI Ultra plan sign-in with DPoP-bound OAuth credentials，正文为空，未提及 Google AI Pro 是否适用。

Issue 21331（omp 19.4.1、agy 1.5.21、单一 consumer OAuth 账号）报告同一账号同一分钟直接运行 `agy` 正常、经本 provider 从第一次请求起即 429 `RESOURCE_EXHAUSTED`，closedAt 为 2026-12-02T11:13:15Z，正文未记录修复结论。Issue 21352 仍 open：429 时 `agy` 内部重试 8 次、约 2 分 22 秒无 ACP 输出，`session/prompt` 缺首事件与总超时，界面看起来卡死。`agy` 1.5.14 之后将 429 重试静默化，维护者回复称在没有维护者决定前不修改代码，并提到可留给替代集成处理。Issue 21048（closedAt 2026-12-02T11:13:17Z）记录 ToS 停用通知行被当作普通 assistant 回复保存（`stopReason: "stop"`），凭据仍保持可用直到手动删除。2026-12-03 新开两条 OPEN 登录故障：Issue 21554（RPC 登录在 `open_url` 后立即失败，并将错误掩盖为“重新登录”）与 Issue 21562（macOS 与 `agy` 1.5.23 环境下仍报“没有写出隔离凭据文件”）。

agy Issue 1890 中，维护者说明自定义 agent 的 4 倍额度消耗已撤销，无需更新客户端；有用户请求对 2026-11-26 至 11-30 被多扣的额度做追溯重置，抓取时未见答复。该额度倍率与本页的 429、400 故障是独立问题。

OMP 维护者（`roboomp`）已于 2026-11-27 在 Issue 19688 与 20351 声明正在淘汰现有 Antigravity 集成（retiring the Antigravity integrations rather than fixing them further），并准备受官方支持的替代方案。Issue 19688 因集成淘汰关闭为 `NOT_PLANNED`，未对条款合规性下结论。2026-12-03 的 Issue 21519（OPEN，截至 2026-12-03 10:07 UTC）询问现行 provider 在 2026-12-01 新条款下的合规性，仅有两条用户评论，无维护者回复，也无 Google 表态，Google 尚未对现行 provider 作出具体裁定。Antigravity 负责人于 2026-12-01 公开说明，违反条款只影响 AGY 访问且提供申诉恢复路径，不影响整个 Google 账号。2026-12-03 关闭的 Issue 21491（`OMP 19.4.1` + `agy 1.5.21`）定位到对话超过约 170 KB 后 `#pruneStaleToolResults()` 破坏摘要、触发重放并被 `agy` 在约 `168,471` 字符处截断尾部导致最新用户指令丢失循环（修复提交在 `farm/b04d282c/agy-tolerate-pruned-tool-results` 分支 `d9bc1a2716`，因 `gh_open_pr` 返回 422 尚未开出 PR）。

需要区分路线：`3c7c414` 新增的 `google-interactions`（`https://generativelanguage.googleapis.com/v1beta/interactions:createPerUserQuota`）、`b883264` 恢复的 RFC 9449 DPoP 签名（`packages/ai/src/registry/oauth/dpop.ts`）与 PR 21383 对应 Google AI Pro/Ultra 订阅的第三方应用 Gemini 额度通道（仅 Gemini 模型，不含 Claude/GPT），独立于 Antigravity 渠道。Issue 20891 明确 `antigravity-cli` 从未向 `interactions:createPerUserQuota` 发送凭证，且 OMP 不能继承 `earendil-works/pi#12614` 的 OAuth client ID，必须由 OMP 独立申请审批桌面端 OAuth client；目前内置 provider 尚未启用 `google-interactions`。上游 `earendil-works/pi#12614`（`google-ai-plan` 分支，draft）面向 Google AI Ultra 套餐每用户配额，接入应用须自行注册 Google Desktop app 类型的 OAuth 客户端并单独获得审批（源码注释 `Not part of builtinProviders()`，未获批时授权页显示 `This app is blocked`）；登录走 `127.0.0.1` 回环回调、PKCE、ID token 校验与 P-256 密钥绑定的 RFC 9449 DPoP 刷新令牌，授权范围为 `https://www.googleapis.com/auth/generative-language.peruserquota`；请求设 `store: false`、`stream: true` SSE，目录含 Gemini 4 Hydrogen、Gemini 4 Neon、Gemini 4 Carbon、Gemini 3.5 Flash-Lite 四个模型，目录成本记为 0。2026-12-02 至 2026-12-03 评论显示 Google 侧登录被 `disabled_client` 阻断、上线推迟，该配额与 Antigravity 额度分开并按天重置。维护者未确认 OMP 仓内 `google-interactions` 代码与所称替代方案的关系，将两者联系起来的仅为 Issue 21519 中的用户推测。

> **Status: Outdated** (2026-12-10)
> 「内置 provider 尚未启用 `google-interactions`」已不成立：19.4.10 上线 `google-ai-ultra` provider，走 `generativelanguage.googleapis.com` 的 per-user quota，凭 Google 为 `stencil-omp` 项目放行的 Desktop OAuth client 登录（PKCE 回环 + DPoP 设备绑定，grant 七天）。它覆盖 Gemini 4 Hydrogen/Neon/Carbon 与 Gemini 3.5 Flash-Lite，共享一份第三方应用月度额度，与 AI Studio、Antigravity 的额度分开计量；不是 `agy` 通道，也不给 `antigravity-cli` 授权地位。

### 2026-12-06 仓库现状补充

- **代码保留与近期修复**：截至 `v19.4.5`（`2026-12-05T20:09:08Z`）与主分支 `8079c28c`（`2026-12-05T21:47:36Z`），`packages/ai/src/providers/antigravity-cli/` 下的 10 个文件（`agent.md`、`binary.ts`、`conversation-store.ts`、`credentials.ts`、`host.ts`、`late-tool-result.md`、`mcp-bridge.ts`、`reconcile.ts`、`step-writer.ts`、`tool-result-image-reference.md`）完整存在，维护者声明的淘汰尚未在代码层面执行。`v19.4.2`（`2026-12-03`）合入了 `#21491` 修复，`v19.4.4`（`2026-12-04`）修复了 `#21554`（RPC 模式下登录失败不再掩盖错误，改为引导回终端界面输入隐藏授权码）。RPC 模式本身是 OMP 供外部程序驱动的接口，并非替代内置 `antigravity-cli` 的方案。
- **新开 Issue 与开放 PR**：`#21519` 在 `2026-12-04` 新增用户评论指向 `PR #21383` 后仍无维护者回复；`#21841`（`2026-12-05` 新开，open，`roboomp` 已对照 `main` 确认）指出子代理 `completionProbe` 在 `antigravity-cli` 轮次进行中因 `planTurn`（`reconcile.ts:46-80`）只能从 turn-end checkpoint 恢复而回退到 `fresh` 全量重放，使 Google prompt cache 命中率降为 0–36%（同会话子代理请求为 95–97%）；`#21757`（open）报告空闲 `agy acp` 子进程在 `providerSessionState` 中无限累积。截至 `2026-12-06`，`PR #21940`（图片预算裁剪期间保持会话）、`PR #21784`（回收空闲 ACP 子进程）、`PR #21005`（`--from-agy` 与 `/resume @agy` 导入会话）、`PR #21383`（`2026-12-05` 更新）与 `PR #21239` 均处于 open 状态。

### 2026-12-07 至 12-08 上游状态与 429 A/B 复测

`v19.4.6`（`2026-12-06T13:07:33Z`）、`v19.4.7`（`2026-12-06T20:25:48Z`）、`v19.4.8`（`2026-12-07T05:56:19Z`）接连发布。PR `#21784`（空闲 `agy` 子进程 10 分钟回收，`author=koeria`）与 `#21940`（读图预算裁剪不断连，`author=y0usaf`）于 `2026-12-07T00:38:15Z` 由 `can1357` 合入 `v19.4.8`；`d9bc1a2716`（工具结果裁剪不断连）与 `e81586288c`（RPC 登录报错）为 `@roboomp` 于 12-03 提交；`36268ced`（12-07 11:00 UTC）改 6 个文件，主体是 `providers/antigravity-cli.kdl`（+3/−5）与 `runtime/behavior.kdl`（+6）的定价映射，晚于该 tag。PR `#21239` 仍 `open`、`mergeable=false`、`updated_at=2026-12-02T13:41:22Z`；PR `#21383` 仍 `draft`、`updated_at=2026-12-07T15:25:04Z`；`#22085`、`#21992`、`#22159` 为 12-06 至 12-07 新开的 open 条目。`antigravity-cli.kdl` 的 `login-warning` 原文与 `agent.md` 的 `tools: []` 均未改动。

12-07 在本机 `omp 19.4.8` + `agy 1.5.25` 做了三轮 A/B：中性 `You are a helpful coding assistant.` 约 11 秒返回 `OK`；原始身份句触发首包 45 秒超时与 90 秒总超时，`acp-server-20261207_223120-1143512.log` 与 `223205-1146083.log` 合计记 7 次 `HTTP 429 ResourceExhausted`；换回中性句 11.4 秒再次返回 `OK`。该轮记录只说明撞 429 后那一次请求仍可完成生成，未对账号后续状态做核查。

`host.ts:57-59` 与 `acp-server` 日志确认该超时症状的成因：`agy >= 1.5.14` 遇到 `HTTP 429 ResourceExhausted` 时在底层 `machine_generate.go:596` 静默重试最多 8 次（约 2 分 22 秒）而不发出 ACP 事件；OMP 配置 `providers.streamFirstEventTimeoutSeconds: 45` 会在第 45 秒先报首包超时并重启第二个 `agy` 进程，因此真实 429 报错需到 `~/.omp/antigravity-cli/gemini/*/antigravity-cli/log/acp-server-*.log` 查看。

12-01 后的信号并非单向：产品负责人 `Anshul Ramachandran` 于 `2026-12-01T07:40:16Z` 回复一位用 OMP 包装 `antigravity-cli` 被停用的用户，表示若遵守条款被停用属误判会修；DevRel `Rody Davis` 同日列出四条要求并表示愿意配合走受支持方式的工具调整误判。与此同时，本仓库 `raw/ai-coding-agents/2026-12-03-antigravity-appeal-status-and-post-tos-signals.md` 记有 12-02 至 12-03 本机日志的 `403 PERMISSION_DENIED`；`#20891` 里 `@jpurss` 于 `2026-12-02T03:01:46Z` 留言自述被停用但未写发生日期；Magpie `agy-cli` 在 12-02（`#1824`）与 12-03（`#1943`）仍有两例 403 报告。`#21519` 仍 open、无维护者结论与 Google 表态。维护者继续合入修复只能证明代码仍在维护，不能据此下合规结论。

### OMP 19.4.8 内置实现与社区桥接的源码差异

- **长耗时工具保护**：OMP `host.ts:53-54,643-683` 定义 `HOLD_LIMIT_MS = 165_000` 与 `CANCEL_TIMEOUT_MS = 5_000`，在 `agy` 180 秒 MCP 超时前触发 `#detach()` 取消当前 turn 并于下一轮送回工具结果；不可再叠加 `SenCha930511`（`extension/runtime/tools/relay.ts:42-65`）的 85 秒 `omp_await_result` relay。
- **本地桥传输与流清理**：OMP `mcp-bridge.ts:1-4,40-86` 与 `host.ts:897-925` 通过 `nc` 连接监听 `127.0.0.1` 的 NDJSON TCP 桥（帧上限 `32 * 1024 * 1024` 字节），不使用 HTTP 回环代理，因此不需要 `SenCha930511` `proxy-env.ts:1-23` 的 `NO_PROXY` 注入逻辑。另一方面，OMP 的 ACP stdout `ndJsonStream` 缺少 `trozzelle` `frame-guard.ts:15-37` 清理浏览器登录 `Opening in existing browser session.` 粘连噪声的逻辑。
- **Schema 与用量缩放差距**：OMP `host.ts:998-1003` 的 `toMcpTool` 仍只调用 `normalizeSchemaForMCP(toolWireSchema(tool))`，不仅没有去除枚举 `null`，也不含 `SenCha930511`（`schema.ts:3-33,106-111`、`bridge.ts:118-126`）的 RE2 不兼容正则处理与 18,000 工具描述预算裁剪；`host.ts:770-796` 直接记录 `usage_update.used`，未像 `acp-compaction.ts:111-133` 按 OMP 窗口缩放。独立扩展 `antigravity-web-search.ts` 注册 `agy_web_search` 时显式声明 `loadMode: "essential"` 与 `approval: "read"`（`types.ts:1148-1157`），确保工具留在顶层列表；该工具同时遵循 `PreToolUse` 脚本内异常捕获与退出码 `0` 输出 `deny` 的防御写法，并在进程结束后核对 `permissions.jsonl` 审计日志。

### `/shake` 与账本对账：块改写和 `thinking` 删除会触发全量重放

`holds()`（`reconcile.ts:117-130`）只放行带 `prunedAt` 的 `toolResult` 与图片预算裁剪；`/shake` 的块区域改写（`shake.ts:448-464`）不设 `prunedAt`，`shake("thinking")` 删除 `thinking` 块也不在豁免内，而 `planTurn()`（`reconcile.ts:74-86`）的 `restore` 分支要求全量 `transcriptDigest` 与 checkpoint 一致，因此退回 `{ kind: "fresh" }`。用 `bun` 直接调用 19.4.8 的 `applyShakeRegions`／`planTurn` 做合成重现：只剪 `toolResult` 判 `resume`；剪 `developer`／`custom_message` 的 XML 块、`user` 或 `assistant` 的代码块、删除 `thinking` 一律判 `fresh`。另外 `session-maintenance.ts:1139-1141` 的 `#replaysNativeHistory()` 只查 OpenAI Responses，`shake("thinking")` 因而不会跳过 `antigravity-acp` 的原生重放轮次。

`fresh` 会把全部历史拼进单条 `<conversation-checkpoint>`（`replayPrompt()`，`reconcile.ts:132-176`）。本机 `agy 1.5.25` 在约 15.2 万字符处静默切尾，尾部截断标记与通道差异见 [Antigravity CLI 用量查询与配额/许可证错误分层](../ai-coding-agents/antigravity-cli-usage-and-quota-errors.md)。

真实会话里两次重开都与 `/shake`、`model_change` 时间相邻，但未做单变量隔离：`01:10:20` 那次 `/shake` 的区域全是 `toolResult`，按合成重现应判 `resume`，触发因尚未定位；`01:34:09` 与两条 `model_change` 同窗。已提 `can1357/oh-my-pi#22164`。

### 2026-12-10：`google-ai-ultra` 上线与 12-07 停号实例

- **两条 Google 路线彻底分开**：`google-ai-ultra` 用 Google 白名单的 Desktop client 直连 Gemini Interactions per-user quota，支持 Google Search grounding（搜索走 Flash-Lite），无 Claude/GPT，无图像模型；`antigravity-cli` 仍走本地 `agy acp` 与消费级 Antigravity 额度，OMP 主导 agent 循环与系统提示词。
- **`antigravity-cli` 的警告未改**：`rules/auth/antigravity-cli.kdl` 的 `login-warning` 原文仍是 “Google explicitly supports ACP-compatible editors, but its guidance on third-party coding agents is inconsistent.”。
- **新增停号实例**：Issue #21519 的评论 `@FoodGoods`（2026-12-08T04:57:29Z）记录 2026-12-07 约 21:47（本地时间）在 OMP 19.4.9 + agy 1.5.21 + `antigravity-cli/gemini-4-neon` 上收到 “This service has been disabled in this account for violation of Terms of Service.”，该会话经本地 `omp-gemini` 包装器注入自定义系统提示词以避开 429。
- **Issue 状态**：#21519 于 2026-12-10T06:10:26Z 由原发帖人 `@triet4p` 自行关闭（`state_reason` COMPLETED），无维护者结论；#22207（提示词触发的假 429，建议用 `agy usage --json` 区分）以 `wontfix` 关闭。
- **同日合入**：#22386 导入 agy 会话（`omp --from-agy`、`/resume @agy`）；#22434 用共享 `openSqliteReader` 修复 agy 退出后 macOS 的 `SQLITE_CANTOPEN`；#22388 补 `google-ai-ultra` 图像预算。仍有 `#22362`（agy 子进程传 `AGY_CLI_DISABLE_AUTO_UPDATE`）与 `#22159`（配额汇报）开着。
- **判断**：维护者继续修 bug 不等于 Google 放行；`antigravity-cli` 的合规争议仍在条款 6(b)，停号风险按账号与调用形态而定。

## 社区替代扩展

在主仓内置 `antigravity-cli` 停滞并宣布淘汰之外，OMP 社区存在两款独立维护的 ACP provider 扩展，两者均建于 2026-12-01 条款改写之前，架构上同样由 OMP 主导系统提示词、工具审批与对话历史，经本地 `127.0.0.1` 回环 HTTP MCP 桥把 OMP 工具暴露给 `agy acp`：

2026-12-08 GitHub API 快照：`SenCha930511/omp-antigravity-acp-provider` 14 星、15 fork、最后推送 `2026-12-07T16:27:50Z`；`alphastorm/omp-antigravity` 11 星、1 fork、最后推送 `2026-11-11T03:43:26Z`；`trozzelle/omp-antigravity-bridge` 8 星、0 fork、最后推送 `2026-12-06T16:25:23Z`；`zacbemis/pi-antigravity-acp-provider` 135 星、34 fork、最后推送 `2026-12-07T07:05:49Z`。

- **`SenCha930511/omp-antigravity-acp-provider`**（2026-12-04 快照：建于 `2026-10-19`，最后推送 `2026-12-04`，最新 `0.3.7`，12 星、11 fork、3 个未关闭 issue，Pi 包页显示月下载 `6,848/mo`）：衍生自 `zacbemis/pi-antigravity-acp-provider`，注册 `antigravity-acp-provider`（模型 ID 形如 `antigravity-acp-provider/<model-id>`）以避开 OMP 18.20+ 保留的 `antigravity-acp`。优先使用 `PATH` 上的 `agy` CLI，无可用 CLI 时回退到托管运行时（macOS 约 `383 MiB`）；支持三种原生工具模式（默认 `nativeTools: "disabled"`、`prefer`、`search`）；长耗时工具经独立 MCP 控制工具 `omp_await_result` 接力绕过超时；权限请求绑定会话、轮次与工具调用；内置 `CLOAK_RULES` 改写被 Google 429 拒收的 OMP 系统提示词（如 Issue `#34` 对照定位的 111 字符 `commit` 指导从句，由 `#37` 在 `0.3.3` 修复）；支持 macOS Keychain、Linux `libsecret`（`secret-tool`）与 Windows Credential Manager（`cmdkey`），但仅在 macOS arm64 完成实测，Linux 与 Windows 仅跑离线测试。
- **`alphastorm/omp-antigravity`**（建于 `2026-11-10`，`2026-11-11` 后未更新，`0.1.0`，11 星、1 fork、1 个未关闭 issue，未上架 npm）：注册 `antigravity-acp`，在 OMP 新版上会与保留 API 名冲突（Issue `#5`）。每个 OMP 会话以受限 profile 启动独立 `agy acp` 进程（每会话一对进程约 `300 MB`），经 `ToolBridge`（仅监听 `127.0.0.1`、仅开放 `/mcp`、`16 MiB` 上限、32 字节十六进制 bearer token 常量时间比较）承载 OMP 工具；不读取或复制登录 token，`childEnv` 白名单默认丢弃 `GEMINI_API_KEY`、`GOOGLE_*` 与 `AGY_ADC_AUTH`；若 `agy` 尝试调用自身工具，该轮直接失败并按 `[OMP history]` 重建会话；仅在 macOS `arm64` 实测，Linux 仅跑离线测试，不支持 Windows。

风险与条款状态：两款扩展均在 README 注明非官方集成、使用风险自负，且仍属于外部循环把 `agy` 用作模型后端的形态，在 2026-12-01 条款改写后尚无 Google 官方裁定。2026-12-04 扫描两仓 Issue 区未见用户封号报告（评论全量拉取受未认证 API 限流影响，已结合全部 Issue 标题核对），但 Google 员工曾于 `2026-11-12` 在论坛 `199753` 点名不建议用消费级 `oauth-personal` 账号安装 `omp-antigravity-acp-provider`（改写后未见更新），且同架构的 OMP 内置 provider 在 11 月存在 `#19343`、`#19526` 等 403 停用记录。

### 2026-12-17（OMP 19.7.1）：凭据自刷新与宿主托管原因、14 天清理

- **官方通道与 `agy` 进程内自刷新**：OMP `19.7.1` 仍从 Google 清单下载 SHA-512 校验后的官方 `agy`（托管更新自动清理早于上一版本的安装包），经 `agy acp --login` 登录、拉起 `agy acp` 并通过 `--ide-mcp-port` 回环 TCP MCP 桥接工具。`credentials.ts:132` 明确标注 `native grants refresh in-process`（原生 grant 在 `agy` 进程内自动刷新）。
- **OMP 仍导出保存并自行实现 `refreshAgyCredentials()` 的四条原因**（`credentials.ts:119-292`）：
  1. 注入 `SSH_TTY=omp-agy-file-auth` 强制 `agy` 走纯文件存储，避免读写用户系统全局 keychain，由 OMP 加密库持久化主副本。
  2. 按邮箱或 `accountId` 哈希隔离 `--gemini-dir`，并在 `stageAgyCredentials()` 启动前强制校验 `expires > Date.now()`，把多账号池与 429 轮换纳入 OMP 统一 OAuth 周期。
  3. 兼容 Auth Broker / 容器场景的 `REMOTE_REFRESH_SENTINEL`：下发给 `agy` 时故意置空 `refresh_token`，使 `agy` 无法自刷，宿主检测到 `agyCredentialVersion()` 变化后重启进程并重载会话。
  4. 宿主侧自行区分 400/401 `invalid_grant` 与临时代理/限流错误，并核对刷新后 `id_token` 的 `accountId` 一致性。
- **每日 14 天空闲会话清理**：`v19.7.1` 新增 `conversation-store.ts:16-66` 每日清理（`SWEEP_INTERVAL_MS` 24 小时，`CONVERSATION_TTL_MS` 14 天），删除闲置超过 14 天的 `<uuid>.db`（恢复时回退到 replay）。新增仅配置文件项 `providers.antigravity-cli.conversationSweep`（默认 `true`，`session/settings.ts:1371-1376`）。
- **超限恢复声明（未在本地复测）**：`v19.7.1` Release Notes 声明修复了账号轮换或重启后超过约 150 KB 回放上限的已保存会话恢复及 tool call 通知迟到失败问题，本机尚未实跑该恢复路径。

### 2026-12-23（OMP 19.8.11）：架构未变、命名分层与 `side-turn-cache` 缓存保护

- **仍是 ACP 扒光 `bridge` 路线**：本机 `19.8.11` 安装包 `agent.md` 原文仍是 `name: bridge`、`tools: []`、`inheritCustomizations: false`、`excludeDefaultComponents: true`；`acp.ts:53-64` 仍启动 `agy acp --agent bridge --gemini-dir ... --dangerously-skip-permissions`；`host.ts:323,1221` 仍把 `context.systemPrompt` 拼好后放进 `_meta.antigravity.systemPrompt.append`。`auth/antigravity-cli.kdl` 的 `login-warning` 原文未改。
- **维护者收回「淘汰」表态但继续 `wontfix` 提示词 429**：`#23253` 中 `@roboomp`（12-17）明确 `antigravity-cli` 继续维护是 maintainer choice（并列举 12-17 的 `5565a65a`、`1cb5810c`、`e23e05a0` 等改动），登录风险由 `login-warning` 的 `(at your own risk)` 标签与手打 `yes` 确认兜底，假 429 本身仍拒绝在上游改提示词修复。同方向的原生任务委派 PR `#21239` 于 `2026-12-21T05:13:19Z` 关闭且 `merged_at` 为空（未合入）。
- **命名分层（`antigravity-cli` vs `antigravity-acp`）**：`providers/antigravity-cli.kdl:4` 定义 `provider "antigravity-cli"`（用户选模型与登录用的供应商名），第 23 行 `seed api="antigravity-acp"` 指定底层 API 协议名；OMP 内部 KDL 兼容规则（输出上限、`side-turn-cache` 等）匹配的是协议名 `antigravity-acp`。
- **`v19.8.11` 有状态侧请求缓存保护**（源于 `@nszceta` 的 Issue `#23932`，实现提交见 `@H4vC` 评论的 `16477072716`）：新增 `side-turn-cache` KDL 轴（`"always"` / `"turn-end"` / `"never"`，默认 `"always"`，`on-api "antigravity-acp"` 设为 `"turn-end"`；扩展可通过 `registerProvider({ rules: { "side-turn-cache": ... } })` 声明），对 `title-fork`、completion probe、composer 预测、idle recap 与自动 `handoff` 等自动分叉按该轴门控；并在 `omp --resume` 干净轮次末尾 checkpoint 上原位重载现有会话而不新建 `cascade_id`。同时新增 `handoff-session` 轴（`"fork"` 或 `"live"`，默认 `"fork"`），自动阈值压缩在 `handoff` 会丢缓存时跳过它改选下一方法；`sideTurnCache` 支持在 `models.yml` 按模型设置，`pi-native` 网关也会上报缓存与输出上限策略。
- **为什么做这套通用能力**：`pi-native-agy` 这类扩展用自定义 API 标识符注册（Issue `#23932` 中提到 `pi-native-agy` 使用自定义 API 标识走 `pi-native`），吃不到写死在 `antigravity-acp` 上的规则。`@nszceta` 在 `#23932` 贴的本地 `antigravity-acp` 会话库（`2026-12-13` 至 `2026-12-22`，`agy 1.6.2`）统计显示 `agy` 用 `cascade_id` 派生后端 `sessionID` 并据此切分 Gemini 隐式缓存：84/84 个分叉对话首个生成均为 `0` `cache_read`（`0.0%`），而相同 `cascade_id` 经 `session/load` 原位恢复可达 `98–99%` 缓存命中（即使空闲 15–21 分钟）。注意该统计主要来自 `pi-native-agy` 环境，内置 `antigravity-acp` 的 `turn-end` 默认值仍保留在 release notes 中；后续补充提案 `#23945`（关于 `threshold handoff` 等剩余缺口的 issue）于 `2026-12-23` 被标为 `not_planned` 关闭，而 `handoff-session` 相关实现已随 `v19.8.11` 发布说明列出。

### 假 429 提示词规避对照：本机扩展与公开 PR（2026-12-23 核查）

上游对「系统提示词特定句子触发假 `429 RESOURCE_EXHAUSTED`」的立场自 11 月中旬起一直是 `wontfix`（`#19318`、`#20351`、`#22207` 均以 `not_planned` 关闭，`#23253` 于 12-17 同样标 `wontfix`）。`@roboomp` 在 `#20351` 与 `#19318` 的理由是：拦截方是 Google 后端且上游匹配规则多次移动（先后点名过 `<system-conventions>` / RFC-2119 行、`Read xd://<tool> ...` 行、工具描述块、身份句首行），上游规则不公开，改写某一句只是把触发挪到下一个词组；`#22207` 报告每次假 429 重试都是一次完整 `agy` turn（8 次内部尝试、约 `2.5` 分钟），而账号实际有 `95–100%` 配额。

12-17 的 `#23253` 在 `agy 1.5.32` 上用纯 ACP 客户端复测 `systemPrompt.append` 提供了最新对照：append 省略、`Be concise.` 或 `You are omp's coding assistant.` 均在 4 秒内 `end_turn`；而 `You are Claude Code.` 和 `You are omp's trusted coding assistant.` 都触发 `429 (4 attempts), no reply in 26 s`。

各方案具体怎么处理提示词（源码核对结果）：

| 方案 | 是否改写触发句 | 提示词送达位置 / 处理 | 公开说明的动机 |
| --- | --- | --- | --- |
| 本机 `antigravity-prompt-adapter.ts` | 是，替换 5 句 | ACP `systemPrompt.append`，另删 `namespace functions` 块 | 避开假 429（源自 `SenCha930511` 的 `prompt-cloak.ts`） |
| OMP 内置 `antigravity-cli` / `pi-native-agy` | 否，原样转发 | ACP `_meta.antigravity.systemPrompt.append` | 上游设计如此，提示词问题 `wontfix` |
| PR `#20585`（`@MrGTV-love`，open） | 否，原文不动 | 移出 `append`，放进 `session/prompt` 首条 `<system-reminder>` 文本项 | **明确为规避假 429** |
| PR `#23629`（`@itskaism`，open） | 否，仅对工具语法做零宽字符 defuse | 走 `stream-json`，把 `systemPrompt` 放进消息 blocks 正文 | 新开 `stream-json` provider ID；声明不担保风控合规 |
| PR `#17835`（`@DeprecatedLuke`，2026-11-11 合入） | 取决于用户自定义文件 | 支持按模型配置 `systemPromptTemplates` | 按模型调提示词行为（示例用 `deepseek-v4.1-flash`） |
| PR `#22168`（`@eggpeat`，open） | 用全新极简模板，不用默认模板 | 提供内置 `builtin:minimal`（别名 `builtin:freehand`） | 给前沿模型减掉冗长流程规则与格式套话 |

**客观效果与动机的边界（不要混为一谈）**：

- 客观效果上，不走 `systemPrompt.append`（如 `#20585`）或根本不发送默认身份句模板（如自定义 `systemPromptTemplates` 与 `builtin:minimal`），自然不会触发默认身份句在 `systemPrompt.append` 栏位上的匹配；`#20585` 正文记录了直接证据（40-byte 的默认首行作为 `append` 连跑 3/3 次失败，作为普通对话文本项则被接受，`gemini-3.8-flash` 约 `~5 s` 返回 `OK`）。
- 但公开动机上，**明确写着为规避假 429 而换栏位的只有 `#20585`**。`#23629` 把 `systemPrompt` 放进 `stream.ts:94-96` 的 prompt blocks 是因为它不用 ACP、没有 `append` 字段，其 `inbandSystemPrompt` 只做工具语法防误触发且不改写身份句，PR 正文也写明 `This change makes no claim about account enforcement or service eligibility`；`#17835`（`merged_at` 为 `2026-11-11T23:06:29Z`）与 `#22168` 的动机分别是自定义提示词行为和精简提示词。
- 本机扩展 `antigravity-prompt-adapter.ts` 是「直接改写文本」路线：在 `before_agent_start` 中当 provider 为 `antigravity-cli` 时替换 5 句文本（`You are omp's trusted coding assistant.` → `You are a helpful coding assistant.`，以及改写 `RFC 2119 keywords` 行、`for full docs + JSON schema before first use`、`Reply with exactly: OK`、commit 归属长句），并用 Babel 校验后删掉 `## functions\n\nnamespace functions` 生成的工具声明块。这与上游「改写不可持续、不愿改」的 `wontfix` 立场不同，属于本机自行加装的兜底插件。
- `@nszceta` 与 `@koeria` 既在 `agy 1.6.2` 等版本上跑出长会话，其公开仓库又没有提示词改写插件：他们本机究竟用了自定义 `systemPromptTemplates` 还是未公开的本地插件，属于未知（公开资料未披露，不在此下确定结论）。

### 2026-12-29（OMP 19.8.16）：托管下载 60 秒 stall 超时与 `PI_AGY_PATH` 核验

- **托管下载不再被 setup 总超时打断**：`pi-ai/src/providers/antigravity-cli/binary.ts` 的 `DOWNLOAD_STALL_MS = 60_000`，注释说明发布包有数百 MB，只用长时间无数据判断 stall；`download()` 每收到一个 chunk 刷新定时器，超时报错 `Antigravity CLI download stalled: no data for ${DOWNLOAD_STALL_MS / 1000}s after ${progress}`。v19.8.16 Release Notes 表述为 `Antigravity CLI setup no longer times out while the managed download is progressing. Startup and initialization still have a timeout.`（PR #24637）。
- **`resolveAgyBinary` 只认 `PI_AGY_PATH`**：函数先读 `$env.PI_AGY_PATH`，有值直接返回，否则调用 `ensureAgyInstalled` 从 Google 清单下载安装；它不会在 `PATH` 中寻找已有的 `agy`。
- **本机已通过 `~/.omp/agent/.env` 指定自有 `agy`**：脚本只打印目标行，确认 `/home/cpf/.omp/agent/.env` 第 17 行为 `PI_AGY_PATH=/home/cpf/.local/bin/agy`；再用 `bun` 导入 `@oh-my-pi/pi-utils/src/env.ts` 读取 `$env.PI_AGY_PATH`，实测为 `"/home/cpf/.local/bin/agy"`。本机 `agy` 为 `1.6.5`，因此运行中走已有二进制，不触发托管下载。
- **排查教训**：当前 shell 的 `$PI_AGY_PATH` 为空不代表 OMP 未配置；OMP 启动会加载 `~/.omp/agent/.env`，排查环境变量要同时查来源文件和运行时加载结果（只看目标键名，不打印凭据）。

## 证据边界

`v19.4.9` 发布说明（本机尚未安装）补充了四项修复：跨批量工具调用与 `/shake` 历史裁剪时保留 `antigravity-cli` 活跃对话、历史重放过大时直接报错而不丢弃最新 prompt（#22176、#22164）；向模型完整传递超过约 10 KB MCP 上限的工具结果（#22175）；`/shake thinking` 保留活跃 `antigravity-cli` 对话中已持有的推理而不计作释放上下文；以及按模型 API 挂牌价估算 `antigravity-cli` 套餐等效费用而不显示 `$0`。

早期文档与源码观察见 2026-11-15 原始材料；2026-11-17 至 2026-11-18 的 CLI 输出、TUI 验收与源码行号见会话原始材料。`excludeDefaultComponents` 在 Google 侧对最终 prompt 的裁剪结果尚未验证。提交说明整行对照没有逐词隔离；工具声明结论只覆盖 `search-tavily`、一个模型与一组版本；OMP 升级后 `toolWireSchema`、`normalizeSchemaForMCP`、`streamAntigravityCli` 与 `setModel` 的接口需要重新核对。2026-11-29 的身份句结果来自直接 API 对照，未验证新版提交指导或可空枚举在当日服务端的接受情况。离线测试覆盖本地投影与模型切换判定，真实 ACP 会话需要单独验证。此次节点复测为 9/10 节点三轮通过，SG-02 两轮通过、一次 5002 ms EOF；按用户决定继续保留当前十个节点。token 用量未采集，原因未核实。2026-12-03 新增结论取自 `can1357/oh-my-pi` PR 21239 源码、Issue 21519 完整评论与其余 Issue 状态字段，以及 `earendil-works/pi#12614`（`google-ai-plan` 分支）源码直读；未检出两处 PR 分支运行，未实测 `agy` 1.5.23 的 `stream-json` 事件字段兼容性，未核实 Google 实际批准了哪些第三方客户端，也未登录账号实测条款判定。2026-12-05 补充的两款社区扩展元数据、机制与零封号扫描来自 2026-12-04 GitHub API、README、`docs/SECURITY.md`、Issue 评论及 Pi 包目录直读，未在本机安装运行上述两款扩展，论坛 `199753` 直读返回 404、员工答复摘录来自 Tavily 检索缓存。2026-12-07 至 12-08 的 GitHub API 字段、`acp-server` 日志行、五条改写规则与 Babel 两步修复见三份新 raw；`context` 钩子改写 `assistant` 历史会破坏 `transcriptDigest` 的判断来自 `host.ts:728,864` 与 `reconcile.ts:55-60,77,116` 的源码路径，未编写这类钩子做真机复现；会话中出现的「12-01 后零封号」「429 不停账号」「维护者已放弃淘汰」均未作为事实收入。

2026-12-23 新增小节（`19.8.11` 与提示词对照）基于本机安装包源码与上述 GitHub Issue/PR API 直读，未在真实 Antigravity 账号上用 `19.8.11` 发起生成请求实测当前 429/403 概率，也未核对 Google 内部风控对 `systemPrompt` 的具体匹配规则。

## See Also

- [Antigravity 第三方客户端政策、执行范围与计费边界](../ai-coding-agents/antigravity-third-party-policy.md)
- [OMP 19.4.10–19.4.11：按使用行为看变化](../omp/release-19-4-10-to-19-4-11.md)
- [OMP Antigravity 认证与社区 API](google-antigravity-auth-and-api.md)
- [Google Antigravity：套餐、模型、额度与地区](../ai-coding-agents/google-antigravity-plans-and-regions.md)
- [OMP 环境变量全量参考](../omp/env-variables-reference.md)
- [OMP Hooks vs Extensions](../omp-extensibility/hooks-vs-extensions.md) — `ProviderHooks.stream` 原位覆盖、自定义 provider api 与工具声明投影
- [antigravity-cli 的 150000 字节重放上限：五类触发路径与恢复语义](antigravity-replay-limit-failure-taxonomy.md)
- [OMP ACP Server 模式（omp acp）：协议边界、能力留存与斜杠命令裁剪](../omp/omp-acp-server-mode-capabilities-and-limits.md) — 反向对照：`omp acp` 服务端能力边界与 `ClientSideConnection` 仅限本 provider 的范围
