# Antigravity 第三方客户端与 ACP 桥接对照

> Sources: Google Antigravity FAQ 与 Other editors (ACP) 文档，2026-12-03 抓取；Google AI Developers Forum `204308/22`（2026-12-02）与 `204969`；GitHub 仓库 `pingdotgg/t3code`、`stablyai/orca`、`getpaseo/paseo`、`patlux/pi-antigravity-thin-client`、`JoseGalRe/opencode-plugin-antigravity-acp`、`system1970/opencode-antigravity-acp`、`simplybychris/antigravity-plugin-cc`、`Besty0728/sub-agy`、`aaif-goose/goose`、`OpenHands/OpenHands`、`NoeFabris/opencode-antigravity-auth`、`cortexkit/antigravity-auth`，2026-12-03/04 抓取；Magpie 官方 X 公告（2026-11-15）、订阅文档、`magpie-community/plugins` README 与 Issues `#1563`、`#1800`、`#1824`、`#1943`，2026-12-03 抓取；GitHub API 仓库元数据与 README/SECURITY/Issue（`SenCha930511/omp-antigravity-acp-provider`、`alphastorm/omp-antigravity`、`zacbemis/pi-antigravity-acp-provider`、`jiridanek/agy-acp`）及 Pi Packages 目录，2026-12-04 采集；`SenCha930511`、`trozzelle/omp-antigravity-bridge`、`alphastorm`、`zacbemis` 的 GitHub API 快照与 `tool-routing.ts`、`prompt-cloak.ts`、`runtime.ts`、`src/omp/context.ts` 源码直读，2026-12-07 至 12-08; Google 官方论坛 `209953`（`Devin Desktop` `3.16.16`）、`nightly-labs/openbot` 与 `trozzelle/omp-antigravity-bridge`（`ede47e0`）源码直读，2026-12-07 至 12-08；GitHub 源码与 API（DeprecatedLuke/pi-native-agy、can1357/oh-my-pi PR/Issue）及 Pi Packages 页面（pi-acp-antigravity、@estebanforge/pi-antigravity-bridge、agy-acp-pi），2026-12-23 直读
> Raw: [官方 FAQ、ACP 文档与第三方客户端机制](../../raw/ai-coding-agents/2026-12-03-antigravity-faq-acp-docs-and-third-party-clients.md); [Magpie agy-cli 桥接与停用报告](../../raw/ai-coding-agents/2026-12-03-magpie-agy-cli-bridge-and-ban-reports.md); [条款改写：允许跨 harness 调用 AGY](../../raw/ai-coding-agents/2026-12-01-antigravity-terms-harness-update.md); [OMP 社区 Antigravity ACP Provider 扩展机制与仓库记录](../../raw/ai-coding-agents/2026-12-05-omp-antigravity-acp-provider-extensions.md); [Antigravity ACP 适配器星标快照与封号报告汇总](../../raw/ai-coding-agents/2026-12-05-antigravity-acp-adapter-stars-and-ban-reports.md); [Pi 与 IDE 侧 Antigravity ACP 适配项目摘录](../../raw/ai-coding-agents/2026-12-05-pi-and-ide-antigravity-acp-projects.md); [同架构 ACP 桥接项目源码对照与取舍](../../raw/ai-coding-agents/2026-12-08-antigravity-acp-bridges-audit-and-adoption.md); [12-07 上游状态与 429 A/B 复测](../../raw/omp-auth/2026-12-08-omp-antigravity-dec7-state-and-429-ab-probe.md); [`agy 1.5.25` Agent 发现路径与 Hook 实测](../../raw/ai-coding-agents/2026-12-08-agy-1-5-25-agent-hooks-and-bridge-safety.md); [OMP 19.4.8 `antigravity-cli` Host 机制与社区对照](../../raw/omp-auth/2026-12-08-omp-19-4-8-antigravity-host-and-schema-gaps.md); [pi-native-agy 与 Hybrid ACP 桥源码及 Pi 包摘录](../../raw/ai-coding-agents/2026-12-23-pi-native-agy-and-hybrid-acp-bridges.md)
> Updated: 2026-12-24

## Overview

Google 在 2026-12-01 改写 Antigravity 条款第 6 条并同步更新官方 FAQ 后，第三方接入依据从“是否由第三方发起”转为“是否运行未修改的官方 `agy` 运行时、以及由谁驱动 agent 循环”。公开客户端与插件由此分成交互式 ACP 薄客户端、任务级子代理委派、把 `agy acp` 转成模型后端的翻译桥，以及直接抽取 OAuth 凭据的反代四类；底层同样启动 `agy acp` 的项目，在工具归属、提示词处理与实测 403 停用记录上存在显著差别。OMP 社区的两款独立 ACP provider 扩展（`SenCha930511/omp-antigravity-acp-provider` 建于 2026-10-19，`alphastorm/omp-antigravity` 建于 2026-11-10）均早于 2026-12-01 条款改写，属于外部循环模型后端路线。

## 官方 FAQ 与 ACP 文档新边界

2026-12-03 抓取的 `antigravity.google/docs/faq.md` 已同步 2026-12-01 条款改写口径。文档明确允许通过受支持接口运行未修改的 Antigravity harness，涵盖第三方 UI 经 ACP 包装、被其他 harness 作为工具或子代理调用、`agy -p` 无头模式，以及 custom agents、MCP servers、skills、rules、hooks、plugins 等扩展机制；同时继续禁止在官方运行时之外使用 OAuth 凭据、修改或绕过运行时、把 harness 用作外部 agent 循环的裸模型代理，以及跨用户共享或拼池。

官方 ACP 文档（`antigravity.google/docs/ide/extensions/acp.md`）列出 5 种认证方法 ID：`oauth-personal`、`oauth-business`、`gemini-api-key`、`agent-platform` 与 `terminal-login`。其中 `gemini-api-key` 从环境变量读取 `GEMINI_API_KEY`，走按量计费的 Gemini API。文档同时规定，所有 ACP 客户端均可调用 Gemini 模型，第三方模型仅向 JetBrains IDEs、Android Studio、Android Performance Analyzer、Zed 与 Xcode 开放。

论坛员工 `Jagadeesh_Vadapalli` 于 2026-12-02 在 `204308/22` 给出逐项执行划分：个人面板通过 stdio 驱动未修改 `agy acp` 符合条款；`agy` 作为 tool 或 subagent 参与多模型讨论符合条款；CLIProxyAPI 使用 Antigravity OAuth 登录直连 Google 并将 `agy` 通过 `GOOGLE_GEMINI_BASE_URL` 与 `GEMINI_API_KEY` 重定向过去则违反第 6 条。单设 `GEMINI_API_KEY` 走 Google AI Studio 按量计费属于官方支持通道，与把 `agy` 流量劫持到第三方代理属于两类不同行为。

## 第三方客户端与插件分类对照

按“谁持有凭据、谁提供工具与系统提示词、谁驱动循环”三个轴心，已核查的第三方方案如下：

| 类别 | 代表项目 | 接入机制与循环归属 | 条款与公开动态 |
|---|---|---|---|
| 官方基准 IDE | Zed / JetBrains / Android Studio / Xcode | 官方配置 `agy acp`，`agy` 自跑 | 官方 ACP 文档直接给出配置 |
| ADE 多工作台 | T3 Code (`pingdotgg/t3code`) | 官方 `agy_acp_server_1.1.1`，身份 `t3-code` | `0.1.13` 经 `#43026` 删内部 quota 探测 |
| ADE 多工作台 | Orca (`stablyai/orca`) | 本机 `agy acp`，`#54404` 改为 `orca` 身份 | `#50137` 移除后台 `agy -p /usage` |
| ADE 多工作台 | Paseo (`getpaseo/paseo`) | `provider.ts` 已迁至 `runAcpProvider` | 保留 `v0.16.2` `antigravityStreamJson` 兼容 |
| Pi 交互薄客户端 | `patlux/pi-antigravity-thin-client` | `thin-client-policy.ts` 锁死 `agy-tools` | 关闭 Pi 工具/MCP/skills 桥接与重放 |
| OpenCode ACP 客户端 | `JoseGalRe/opencode-plugin-antigravity-acp` | `agy acp --disable-telemetry`，自报包名 | `agy` 自跑工具；屏蔽后台与自动压缩 |
| OpenCode ACP 客户端 | `system1970/opencode-antigravity-acp` | `agy acp`，提供 `Pure ACP` 与 `+ Code Mode` | 默认仅挂单个 `oc` MCP；禁后台生成 |
| IDE 侧 SDK 适配器 | `jiridanek/agy-acp`（0 星） | Python 封装 `google-antigravity` SDK 经 stdio ACP 接入 JetBrains 与 Zed | 仅使用 `GEMINI_API_KEY`，完全避开订阅 OAuth |
| 任务级委派插件 | `simplybychris/antigravity-plugin-cc` / `Besty0728/sub-agy` | `agy -p` 或工作树内非交互编排 | 任务整体交给 `agy`；`sub-agy` 带跳过确认标志 |
| 拒绝新增的宿主 | Goose (`#13578`) / OpenHands (`#17713`) | 原生 ACP provider 提案 | 均已关闭为 `NOT_PLANNED` |
| 模型 provider 翻译桥 | Magpie + `agy-cli` (`opencode-agy-cli-auth`) | Messages 转 `agy acp`，关内置工具 | 条款未决；12 月初仍有 403 报告 |
| OMP 社区 Provider 扩展 | `SenCha930511/omp-antigravity-acp-provider`（12 星，月下载 `6,848/mo`） | stdio ACP + `127.0.0.1` HTTP MCP 桥接 `omp_*`，默认关闭原生工具 | 建于 2026-10-19；条款未决；含 `CLOAK_RULES` 改写拒收提示词，论坛 `199753` 曾于 2026-11-12 点名否定，仓库无封号报告 |
| OMP 社区 Provider 扩展 | `alphastorm/omp-antigravity`（11 星，`0.1.0`） | 受限 profile 启动 `agy acp` + `ToolBridge` 回环 MCP，OMP 掌循环 | 建于 2026-11-10（11-11 停更）；条款未决；注册 `antigravity-acp` 与 OMP 保留名冲突（`#5`），仓库无封号报告 |
| Pi 社区 Provider 扩展 | `zacbemis/pi-antigravity-acp-provider`（134 星，月下载约 4,552） | 官方 ACP v1 + Ed25519 校验 `agy_acp_server.par` + 回环 MCP 桥 | 条款未决；Pi 主导外部循环，支持 `default`/`auto-edit`/`yolo` 模式 |
| Pi ACP 桥（含委派） | `@estebanforge/pi-antigravity-bridge`（`1.24.1`） | 默认 `acp` 保留 `agy` 循环与工具，另有 `AskAntigravity` | 作者自评默认 `Grey area`；`acp.leanAgentOptIn` 风险自负 |
| OMP 替代插件与原生引擎 | `DeprecatedLuke/pi-native-agy`（`0` 星、`1` fork） | Node-API 原生加载 Rust 引擎，拉空壳 `agy acp` + stdio MCP | 同属 §6(b) 灰区；`2026-12-22` 建仓，无公开风控样本 |
| Pi Hybrid ACP 桥 | `ShrimpSoftware/pi-acp-antigravity`（`0.2.8`，月下载约 `3K`） | 保留 `agy` 循环与内置工具，`toolMode: "pi"` 优先用桥接工具 | 作者自称 ToS-compliant（自述非官方背书）；OMP 加载需移植 |
| Pi 任务委派包 | `ke4989/agy-acp-pi`（`0.1.3`，月下载 `769`） | `/agy` 面板 + `agy_delegate` 工具，走官方 `agy acp` 委派 | 符合 §6 委派范围（`agy` 自跑循环）；OMP 加载需移植 |
| OAuth 抽取与反代 | `NoeFabris/opencode-antigravity-auth` / `cortexkit/antigravity-auth` / CLIProxyAPI | 抽取 OAuth token 或模拟客户端直连后端 | 违反 6(a)/(b)；NoeFabris 已于 Aug 27, 2026 归档 |

### 交互式薄客户端与 ADE 控制面的合规边界改造

T3 Code 与 Orca 在 11 月底至 12 月初均主动移除了易触发标记的后台探测与伪装身份。T3 Code 在 2026-11-25 合并 PR `#43026`（随 `0.1.13` 发布），删除读取 `cloudcode-pa.googleapis.com` 的 `antigravityUsageLimits.ts`，说明 Google 告知调用内部 API 会标记用户账号；2026-12-01 条款改写后，DevRel 成员 `@rodydavis` 在 Issue `#43955` 建议可改用 `agy -p "/usage" --output-format json`。Orca 在 2026-11-26 合并 `#50137` 停止后台 `agy -p /usage` 轮询，并在 2026-12-01 合并 `#54404` 将 ACP 握手身份由 `zed` 改为 `orca`；不过其 `google-userinfo-identity.ts` 在缺少 `id_token` 时仍会在 Accounts vault 路径中持 `accessToken` 请求 `https://openidconnect.googleapis.com/v1/userinfo`。

Pi 与 OpenCode 的薄客户端分支通过代码策略隔离外部循环。`patlux/pi-antigravity-thin-client` 的 `enforceThinClientPolicy` 强制关闭 Pi 的 MCP、skills、AGENTS.md 桥接与 SQLite 会话分支，不重放 Pi transcript 与压缩摘要，也不发起标题或总结等辅助推理。`JoseGalRe/opencode-plugin-antigravity-acp` 在源码中禁止引入网络请求模块，使工具由 `agy` 自身运行而 OpenCode 仅响应权限请求；`system1970/opencode-antigravity-acp` 则提供零桥接 MCP 的 `Pure ACP` 选项。

Goose（`#13578`，含 PR `#13587`）与 OpenHands（`#17713`）均因重叠 agent 循环维护成本关闭了原生 ACP 集成提案，Goose 讨论显示若不传 `--process-per-session` 会导致 `agy` 不通告 HTTP MCP 能力，且含空格或特殊字符的 MCP server 名称需清洗为 `^[a-zA-Z0-9_-]{1,64}$` 才能避免请求 400。

### 外部循环 Provider 的回环 MCP 桥方向与交互流程

OMP 与 Pi 的 ACP provider 扩展由插件在本机 `127.0.0.1` 启动带 bearer token 的 HTTP MCP 服务，让 `agy acp` 作为客户端连接上来调用宿主工具。以 `SenCha930511/omp-antigravity-acp-provider` 与 `alphastorm/omp-antigravity` 为例，交互顺序如下：

1. **启动阶段**：OMP 加载插件并注册模型来源，插件在 `127.0.0.1` 启动回环 MCP 服务（将 OMP 工具映射为 `omp_*`，`alphastorm` 的 `ToolBridge` 仅开放 `/mcp`、限制 `16 MiB` 并以 `timingSafeEqual` 校验 32 字节十六进制 bearer token），再用受限 profile 拉起 `agy acp` 子进程（默认关闭 `agy` 自带工具、规则与技能）并传入该 MCP 端点。
2. **推理请求**：OMP 将自身系统提示词（经 `_meta.antigravity.systemPrompt.append`）、对话历史与用户输入通过 ACP `session/prompt` 发给 `agy acp`，由 `agy` 转发至 Google 后端。
3. **工具回流与审批**：模型请求调用 `omp_*` 工具时，`agy` 通过 `127.0.0.1` MCP 发回插件，插件将其转为 OMP 工具调用并绑定会话、轮次与调用标识，由 OMP 按自身审批策略询问用户并在本机执行，随后将结果经 MCP 返回 `agy` 继续推理。长耗时或大体积结果在 `SenCha930511` 中通过独立 MCP 控制工具 `omp_await_result` 中继绕过超时，在 `alphastorm` 中作为下一轮 prompt 完整送回。
4. **越界与重放**：若 `agy` 尝试调用自带工具，`alphastorm` 直接判该轮失败并按 OMP 记录重建会话；当 OMP 发生分支、回退、压缩或切换模型、思考等级、指令、工具导致历史与 `agy` 已见状态不一致时，插件重开 `agy` 会话并重放 OMP 历史（如 `[OMP history]`）。

## 2026-12-23 增量：pi-native-agy、Pi Hybrid 桥与命名分层

### 命名对照：`antigravity-cli`、`antigravity-acp` 与 `pi-native-agy`

| 名称 | 归属 | 所在层 | 实际运行链路 |
| --- | --- | --- | --- |
| `antigravity-cli` | OMP 内置 | Provider（供应商）名 | OMP → 本地 `agy acp`（`bridge` agent）+ TCP MCP 桥 |
| `antigravity-acp` | OMP 内置 | API / 协议名（`seed api`） | 同上，供 KDL 兼容规则（如 `side-turn-cache`）匹配 |
| `pi-native-agy` | 第三方开源项目 | 替代插件 + Rust 原生引擎 | OMP 插件 → Rust 引擎 → `agy acp` + stdio MCP 辅助进程 |

### `pi-native-agy`：同属 §6(b) 灰区的替代实现

`DeprecatedLuke/pi-native-agy` 建仓于 `2026-12-22T00:09:59Z`，2026-12-23 抓取时快照为 `0` 星、`1` fork。截至 `pushed_at` 为 `2026-12-23T15:14:33Z` 的 README，它现在的默认架构是 OMP 插件通过 Node-API 原生扩展（`native/`）直接把 Rust 引擎加载进 Bun（README 原话 `No gateway process, HTTP listener or gateway token is required`，同时保留 `PI_NATIVE_AGY_URL` 可选远程/HTTP 模式，仅限 `127.0.0.1`），经 `omp plugin link ./plugin` 安装后复用 `antigravity-cli/<model>` 选择器。

源码直读确认它与 OMP 内置版在核心模型后端结构上完全一致：

- **同样清空 `agy` 默认能力**：`src/mcp.rs:104` 生成的 agent 定义包含 `tools: []`、`excludeDefaultComponents: true`、`inheritCustomizations: false`；`src/acp.rs:144-154` 启动 `agy acp --include-default-customizations=false`，有工具桥时追加 `--agent pi-native-agy`。
- **同样由外部循环接管工具与提示词**：`src/acp.rs:280` 把收到的 `instructions` 原样放进 `_meta.antigravity.systemPrompt.append`（不删改提示词内容）；工具在 OMP 侧校验与执行，模型看到的是 `mcp_ide-tools_` 名称并映射为 `agy` 习惯名（如 `read_file` → `read`、`run_command` → `bash`）。
- **工程层差异（不改变条款归类）**：支持可选 Linux `bubblewrap`（`bwrap`）沙箱；不传 `--dangerously-skip-permissions` 而是靠暂扣 ACP 权限请求把带作用域会话的工具等待上限拉长到 30 分钟（已完成对话 10 分钟过期、最多保留 24 个空闲 worker）；对照 `agy` 本地 `transcript_full.jsonl` 核对并过滤被 `agy` 丢弃尝试产出的文本；默认沿用本机已登录的单一账号，不做多账号池轮换。

结论：它属于未修改二进制外壳下的「空壳 agent + 外部循环模型后端」，仍处条款 §6(b) 灰区；当前没有任何公开封号率样本（也无本机安装实测）。

### 不扒光 `agy` 的 Hybrid ACP 桥与任务委派（Pi 生态）

12 月中下旬 Pi 包目录新增活跃的两类不同思路方案（均未在 OMP 安装实测；README 声明依赖 Pi 宿主模块、`@earendil-works/pi-coding-agent` 或 Pi 专属 API，判断 `[likely]` 不能免改直接装进 OMP，需要移植适配）：

- **`ShrimpSoftware/pi-acp-antigravity`（`0.2.8`）**：主打保留 `agy` 自己的 agent 循环和内置工具。默认 `toolMode: "pi"` 把 Pi 工具经每会话回环 Streamable HTTP MCP 提供给 `agy`（`agy` 优先调桥接工具、原生工具留作兜底，另有 `hybrid` / `native` 模式）；明确不用 `--agent` 和 `excludeDefaultComponents`，不重放 Pi 系统提示词与对话历史（仅可选提取分隔的 persona/记忆块作为普通用户消息发送一次），工具引导走 `_meta.antigravity.systemPrompt.append`。压缩摘要指定一个非 Antigravity 模型来写，不让 `agy` 跑无状态摘要。页面自述 `ToS-compliant`，但这属于作者自述合规判断，官方条款对白名单之外的 Hybrid 桥没有逐案背书。
- **`@estebanforge/pi-antigravity-bridge`（`1.24.1`）**：默认 `engine: "acp"` 走 `agy acp` 并让 `agy` 运行自己的封闭工具循环（只读步骤在 Pi 重跑用于渲染卡片，另有可选 MCP tool bridge 与 `AskAntigravity` 委派工具；委派固定单独启动一次性 `agy -p`）。作者在 Terms of Service notice 中把默认模式的风险描述为 `practical risk is low, near zero. But not zero ... Grey area. Safe for now.`；同时提供配置文件专用的 `acp.leanAgentOptIn`（默认 `false`，无 UI 开关）——开启后用 `excludeDefaultComponents: true` 的 lean agent 清空 `agy` 默认组件只走桥接 MCP，作者专门标注小节为 `Lean agent mode (opt-in, at your own risk)` 并承认这是更窄的灰区。
- **`ke4989/agy-acp-pi`（`0.1.3`）**：属于干净的**任务级委派**形态（提供 `/agy` 面板与 `agy_delegate`、`agy_usage` 工具），走官方未修改的 `agy acp` 让 `agy` 自带上下文跑完整任务并返回结果。默认权限模式为 `Preauthorize + Agent`（先做白名单再由 Approval Agent 审未覆盖操作），支持 `strict`、`sandbox` 等模式。同类的 OMP 可用方案是任务委派 skill（如本机已装的 `agy-delegate`）或 `agy_web_search` 这类独立工具（详见 [在任意 coding agent 里调用完整 agy](agy-harness-delegation-tools.md)）。

### 高频修改 `antigravity-cli` 的贡献者公开使用方式

按公开仓库、PR 与 Issue 记录核对（个人私有配置无法从公开仓库直接证实）：

- **`@nszceta`**：使用 `pi-native-agy` 接 OMP。他的 fork `nszceta/pi-native-agy` 相对上游 `ahead_by=0`（本次 API 对比 `behind_by=6`，即无自有提交），并在 OMP `#23932` 贴出自己 `2026-12-13` 至 `2026-12-22` 期间基于 `agy 1.6.2` 的 84 次分叉会话缓存统计。他早先写的直连 OAuth 扩展 [nszceta/omp-antigravity](https://github.com/nszceta/omp-antigravity) 仓库简介明确写着 `Likely to get the Google account banned; prefer omp's official antigravity-cli (agy over ACP).`。
- **`@eggpeat`**：重度使用 OMP 内置 `antigravity-cli`，公开 PR 包括 `#23782`（已合入，压缩工具结果后保活）、`#23796`（open，工具循环中途侧请求分叉）与 `#23802`（open，切模型前检查重放上限）。
- **`@itskaism`**：既给内置 `antigravity-cli` 提交修复（如已合入的 `#22573`、`#23008` 与 open 的 `#22615`、`#22689`），也在 12-20 另提了基于 `stream-json` 的独立 provider PR `#23629`（代码同样使用 `tools: []` 的 `print-chat` profile）。
- **`@koeria`**：使用 OMP 内置 `antigravity-cli`（相关 PR 如已合入的 `#21784` 空闲 ACP 子进程回收、`#23238` steering 超时；另有未合入关闭的 `#20409` 钥匙串隔离），公开 fork 列表还包含多账号管理工具 `Antigravity-Manager`。
- **`@H4vC`**：OMP 核心协作者，负责合入与实现 `antigravity-cli` 底层能力（如 `#23932` 的 `16477072716`）；其个人日常主用哪条通道没有公开记录。

在「是否像本机提示词改写扩展一样 strip 系统指令」这一点上，核查结论与证据边界见 [OMP `antigravity-cli`](../omp-auth/antigravity-cli-acp-provider.md) 的假 429 对照小节。

## Magpie 与 `agy-cli` 专题分析

### 产品代际与同名混淆

Magpie 与 Antigravity 存在前后两代路线，且与社区独立项目存在同名混淆：

1. **Magpie 旧内置与旧官方插件**（公告写作 `opencode-antigravity-auth`）：模拟客户端直连 Google 内部接口并由 Magpie 管理 OAuth。Magpie 于 2026-11-15 公告自 `v0.1.4232` 起停止面向新用户安装，明确原因为账号容易被封。
2. **`@magpie-community/opencode-agy-cli-auth`（`agy-cli`）**：替代方案，在 Magpie 网关内以 provider 身份运行，调用本机已登录的 `agy acp`（要求 `1.5.19` 及以上）。
3. **`NoeFabris/opencode-antigravity-auth`**：独立第三方的 OpenCode OAuth 插件（11k+ 星，凭据存 `antigravity-accounts.json`），与 Magpie 所属项目没有关联。

### 模型 provider 翻译桥的技术实质

按 `packages/agy-cli/README.md` 与 GitHub issues 披露的实现，`agy-cli` 虽调用未修改的 `agy acp` 且在握手时自报 `opencode-agy-cli-auth`（不冒充 Zed），但运行架构属于「外部客户端驱动循环、把 `agy` 用作模型后端」的翻译桥：

- **工具与循环控制**：正常对话关闭 `agy` 内置工具，仅处理音视频/PDF 或原生联网搜索时临时放行特定内置读取/搜索工具。插件在 `agy` 的 `PATH` 最前方放置私有 `nc` 接管 `--ide-mcp-port` 连接，将客户端工具加 `_meta: {"antigravity/alwaysLoad": true}` 经回环 MCP 暴露给模型，由外部客户端系统提示词、历史与循环主导执行；`agy` 每次调用外部工具前仍执行约 `1.3–2.6 秒` 的 `sir_flash_lite` 安全检查并串行逐个返回。
- **提示词改写与会话重放**：`cloak.mjs` 会改写会被 Antigravity 拒绝的客户端系统提示词；当历史差异超过 `64 KiB` 或一半时触发重放，超过 `agy`（1.5.17 起）单条 `128 KiB` 上限的重放会分段发出并在模型回答前取消前面几段。
- **并发与凭据边界**：默认并发上限 `maxConcurrency` 为 `16`；登录缺少 `id_token_email` 时会用 `agy` 存储的 access token 请求一次 `https://www.googleapis.com/oauth2/v2/userinfo` 获取邮箱；多账号功能会将 `agy` 登录按原样复制到 `~/.local/state/magpie-agy-bridge/accounts/` 下的独立目录以便切换轮换。
- **额度读取**：`magpie v0.1.5339` / `agy-cli 0.1.186`（2026-12-02）起取消后台额度轮询，仅在用户手动刷新时执行一次 `agy usage`（旧版 `agy -p /usage`）。

按 2026-12-01 条款第 6 条判断，“风险低于旧直连路线”不等于合规：`agy-cli` 将 `agy` 降格为外部 Anthropic Messages 客户端循环的推理后端并伴随提示词改写，条款状态未决，应按第 6(b) 条风险对待。

### 11–12 月社区 403 停用实测与行为偏离

2026-11-26 至 11-28（Issue `#1563`）及 2026-12-01 条款更新后（Issues `#1800`、`#1824`、`#1943`），`magpie-community/plugins` 均记录了经 `agy-cli` 触发 `403 PERMISSION_DENIED`（`Terms of Service`）的一手报告：

- **无后台轮询条件下仍触发（12-02，`#1824`）**：用户 `@tianhuanyun` 在 `magpie 0.1.5295` 硬编码停读配额期间（无后台 `usage` 轮询）使用 `agy-cli 0.1.185` + `agy 1.5.21`，日志出现 218 条消息裁至 97 条（`1.19MB` 降至 `328KB`）的长会话重放后，两个账号同日被停用。
- **单对话低并发条件下仍触发（12-03，`#1943`）**：用户 `@chengshenyangtai` 在 `magpie 0.1.5538` + `agy-cli 0.1.204` 下全程仅开单个对话、连续自动写代码约 6 小时后第二个账号被停用；同帖 `@jiaoshifu` 报告个人 AI Pro 老号在 `agy-cli 0.1.204` 下被停用。
- **早期高频重放故障修复边界**：`agy-cli 0.1.138` 曾在重试时一分钟内为同一对话新开 5 个会话，且 Magpie 把 403 文本误判为 502 连试 10 次；`magpie v0.1.4905` 与 `agy-cli 0.1.149` 已改为立即中止并冷却 10 分钟。维护者 `@yetone` 明确表示该修复仅用于止损，Google 未公开停用规则，无法从外部确认具体触发因素，也无法保证不封号。

上述报告中的停用均停留在 Antigravity 服务层面，未见波及整个 Google 账号的一手案例。但这些案例表明，仅做到“通过本机 `agy acp` 发请求”并不足以使风险归零；长会话分段取消重放、`cloak.mjs` 提示词改写与长时间连续自动化调用均是与官方交互式会话显著不同的请求特征。

## 同架构项目的 12-07 源码对照与本机取舍

2026-12-08 GitHub API 快照：`SenCha930511/omp-antigravity-acp-provider` 14 星、15 fork、最后推送 `2026-12-07T16:27:50Z`；`trozzelle/omp-antigravity-bridge` 8 星、0 fork、最后推送 `2026-12-06T16:25:23Z`；`alphastorm/omp-antigravity` 11 星、1 fork、最后推送 `2026-11-11T03:43:26Z`；`zacbemis/pi-antigravity-acp-provider` 135 星、34 fork、最后推送 `2026-12-07T07:05:49Z`。`alphastorm` 自 11-11 后停更，其 Issue `#5` 报 `Cannot register custom API "antigravity-acp": built-in API names are reserved.`；`SenCha930511` 只在 macOS arm64 完成真机实测，Issue `#46` 报告 Linux 无头 OAuth 登录问题。

两家删 OMP 内部网址的原因不同。`SenCha930511/extension/tool-routing.ts:157-158` 的注释写明 `agy refuses a prompt that embeds OMP's internal tool and device schemas: they are not valid for its runtime and only spend the customization budget.`，`INTERNAL_SECTIONS`（`:162-166`）列出 `# Internal URLs`、`# xd:// Tool Devices`、`## MCP Tool Routes`，`cleanOmpSystemInstructions`（`:305-326`）按行切段删除并补 `PI_BRIDGE_GUIDANCE`。`trozzelle/src/omp/context.ts` 的 `OMP_SKILLS_INTRO` 注释写明它用 `activate_skill` 取代 OMP 的 `skill://` 内部网址，`stripMcpToolCommandsSection` 删除约 20 KB 与 `bridge_tool_info` 重复的 `## MCP Tool Commands`。本机 OMP 19.4.8 内置 `antigravity-cli` 把 `read` 等工具经 MCP 暴露给 `agy`，`skill://`、`history://`、`proc://` 仍可由 `read` 打开，因此只删重复 `namespace functions` 块、保留内部网址与 MCP 目录。

`SenCha930511` 的 `cloakText` 在非测试代码里只有两处调用（`tool-routing.ts:344` 拼装系统提示词、`runtime.ts:285-289` 判断 429 归因），`trozzelle` 的 `compactOmpUserMessageText` 也只折叠自己请求里的 `<system-notice>`；两仓都没有对每轮聊天历史做全局换词。会话中出现的「同架构零封号」「走官方 `agy acp` 大概率不触发封号」属于当时的推断：`#20891` 里 `@jpurss` 于 `2026-12-02T03:01:46Z` 留言自述被停用但未写发生日期，本仓库另有 12-02 至 12-03 本机日志的 `403 PERMISSION_DENIED` 记录，正面与负面信号并存。

同周期的插件更新与外围集成还包括：`SenCha930511` 于 2026-12-02 至 12-04 连发 `0.3.5`、`0.3.6`、`0.3.7`，其中 `0.3.5` 新增 `nativeTools: "search"` 模式（`extension/tool-routing.ts:7,398-400` 传 `enabledTools: ["search_web"]` 与 `disabledTools: []`）；`trozzelle` 于 12-01 至 12-06 连发 8 个版本（最新 `v1.21.1-omp.1`），新增 `src/lean-agent.ts:1-16`（在 `agy 1.5.22` 探测精简 surface 约 689 输入 token、默认组件约 19,300）与 `src/acp/message-budget.ts:9-18,54-79`（依据 `agy 1.5.22` 截断实验取 96,000 UTF-8 字节保守预算）。此外，Google 官方论坛帖 `209953`（2026-12-06）记录了 `Devin Desktop`（`3.16.16`）接入 `agy_acp_server` 的协议讨论，`nightly-labs/openbot` 于 12 月发布了基于 `agy acp` 与 `agy -p /usage` 的接入指南。

## 证据边界

本文档中 Google 政策、FAQ 与论坛回复为 2026-12-03 网页直读；第三方客户端、ADE 与 Magpie 的机制及 403 案例来自 GitHub 仓库源码、README 与公开 issue 直读，未在本地安装运行 T3 Code、Orca、Paseo、OpenCode 插件或 Magpie 网关，也未对各报告者的账号历史或网络环境做独立复核。OMP、Pi 与 IDE 社区扩展的星标、下载量及机制来自 2026-12-04 GitHub API、README、`docs/SECURITY.md`、Issue 评论与 Pi 包目录直读，未在本机安装运行上述扩展，也未抓包验证真实 ACP/MCP 报文。

## See Also

- [Antigravity 第三方客户端政策、执行范围与计费边界](antigravity-third-party-policy.md) — 第 6 条全文演进、申诉流程与计费分层
- [在任意 coding agent 里调用完整 agy：三种通用委派方案](agy-harness-delegation-tools.md) — 任务级子代理委派工具与 `agy-delegate` 实测
- [OMP `antigravity-cli`：Antigravity CLI 的 ACP provider](../omp-auth/antigravity-cli-acp-provider.md) — OMP 内置 `antigravity-cli` 实现、429/400 问题与淘汰进度
- [OpenCode v2 作为 ACP 客户端：外部桥接与三家 Provider 插件机制对照](../opencode/opencode-v2-acp-clients-and-provider-plugins.md) — 通用 OpenCode v2 ACP 外部桥接与三家 provider 插件机制对照
