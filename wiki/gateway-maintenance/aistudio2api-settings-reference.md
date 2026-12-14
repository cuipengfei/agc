# AIStudio2API v0.4.0 全量设置参考与单账号配置取舍

> Sources: Mag1cFall/AIStudio2API v0.4.0 源码（internal/config/config.go、internal/app/worker_manager.go），2026-12-14；本机 AIStudio2API v0.4.0 `/api/config`、前端 SettingsPanel 与进程观测，2026-12-14
> Raw: [2026-12-14-aistudio2api-v040-settings-and-config-source.md](../../raw/ai-coding-agents/2026-12-14-aistudio2api-v040-settings-and-config-source.md)
> Updated: 2026-12-14

## Overview

AIStudio2API `v0.4.0` 的 Web 控制台设置页（`/?tab=settings`）把全局配置分为 8 组、52 个界面配置项（另含面板外由模型页管理的 `hide_models` 1 项），全部映射到 `.env` 键。对于 WSL 单 Pro 账号加 Camoufox、主要服务 OMP 编码代理的用法，多数配置面向多账号池或 SillyTavern 角色扮演；真正值得按需微调的只有 3 项（`warm_worker_limit`、`request_body_log`、`per_account_concurrency`），其余高风险或场景不符的开关应保持关闭。

## 本机与官方默认值的差异及动态默认机制

对照 `internal/config/config.go` 的 `Default()` 与本机 `GET /api/config`（`environment` 为空，无环境变量锁定项），本机共有 7 处与基础默认值不同：

- `.env` 显式设置了 5 处：`AUTO_START=true`（默认 `false`）、`PROXY_API_KEY` 已设 1 个密钥（默认空）、`PROXY=http://127.0.0.1:7897`（默认空）、`WAA_BACKEND=camoufox`（默认 `spidermonkey`）、`BUILD_CHAT_MODELS=false`（默认 `true`）。
- 随 `WAA_BACKEND` 动态变更 2 处：`defaultsFor(backend)` 在 `WAA_BACKEND=camoufox` 时自动将 `WARM_WORKER_LIMIT` 与 `MAX_ACTIVE_WORKERS` 从 `spidermonkey` 的 `10` / `20` 降至 `5` / `10`。保存 `.env` 时，未显式改过且等于对应后端默认值的这两项不会写入文件，以便继续随切换后端自动调整。

### 单账户下 `warm_worker_limit=5` 只常驻 1 个 Camoufox 的机制

`internal/app/worker_manager.go`（L34、L71–85）中，`accountWorkerManager` 以 `accounts map[string]*accountWorker` 按账户 ID 维护运行态，每个账户最多对应 1 个常驻 WAA Worker；`internal/config/config.go`（L559）也将 `WARM_WORKER_LIMIT` 定义为常驻预热账户数上限，而非单账户开启多个浏览器。

2026-12-14 本机 `ps aux` 核对：单账户下仅运行 1 个 Camoufox 主进程（RSS `376068` KB）及其 3 个 Firefox 子进程（`forkserver` `29884` KB、`rdd` `80092` KB、`tab` `399420` KB），4 个进程合计 RSS 约 `885 MB`（`885464 KB`，高于 UI 标注的约 `0.5 GB`）。因此单账户下将 `warm_worker_limit` 设为 `1` 或 `5` 效果完全等价，只有设为 `0` 才关闭预热、按需冷启动并在空闲后回收。

## 全量设置参考（按逻辑顺序 8 组）

生效时机标注：**立即**为保存即生效，**重启服务**为重启生成服务后生效，**重启程序**为重启管理进程后生效，**下次启动**为下次启动管理程序时生效。

### 组 1：服务（`service`）

| 配置项（环境变量） | 含义 | 官方默认值 | 本机生效值 | 允许值 / 枚举及各值含义 | 生效时机 |
|---|---|---|---|---|---|
| `auto_start`（`AUTO_START`） | 管理程序启动后是否直接拉起生成服务 | `false` | `true` | `true`：启动即开生成服务；`false`：启动后手动开启 | 下次启动 |
| `hide_dock_icon`（`HIDE_DOCK_ICON`） | 仅 macOS 显示（WSL 隐藏）：是否隐藏 Dock 图标 | `false` | `false` | `true`：仅留菜单栏图标；`false`：正常显示 Dock 图标 | 立即 |
| `listen_addr`（`LISTEN_ADDR`） | 管理页与公开 API 共用监听地址 | `127.0.0.1:2048` | `127.0.0.1:2048` | `host:port`（端口 `1`–`65535`，不可与预览端口相同） | 重启程序 |
| `preview_listen_addr`（`PREVIEW_LISTEN_ADDR`） | API 试用页 HTML 预览独立监听地址 | `127.0.0.1:2050` | `127.0.0.1:2050` | `host:port`（端口 `1`–`65535`，须与 `listen_addr` 不同） | 重启程序 |
| `proxy_api_key`（`PROXY_API_KEY`） | 公开 API 鉴权密钥 | 空 | 已设 1 个 | 逗号分隔字符串；留空仅本机页面可调，填写后对外鉴权 | 立即 |
| `api_key_accounts`（`API_KEY_ACCOUNTS`） | 为每个本地密钥指定可用账户 | 空 | 空 | 逗号分隔 `API key:账户ID\|账户ID`；空或未指定则可用全部账户 | 立即 |
| `auth_states`（`AISTUDIO_AUTH_STATES`） | 账户状态文件或目录路径 | `auth` | `auth` | 非空字符串，单个路径或逗号分隔多路径 | 重启服务 |
| `media_output`（`MEDIA_OUTPUT`） | Chat / Messages 正文引用生成图片与音频的方式 | `inline` | `inline` | `inline`：内联 data URI；`url`：存本地并在正文给服务链接 | 立即 |
| `media_base_url`（`MEDIA_BASE_URL`） | 仅 `media_output=url` 显示：媒体链接基地址 | 空 | 空 | 空（跟随请求访问地址）或合法 `http://` / `https://` 地址 | 立即 |

### 组 2：网络（`network`）

| 配置项（环境变量） | 含义 | 官方默认值 | 本机生效值 | 允许值 / 枚举及各值含义 | 生效时机 |
|---|---|---|---|---|---|
| `proxy`（`PROXY`） | 访问上游的默认代理或代理池 | 空 | `http://127.0.0.1:7897` | 空（跟随系统代理），或逗号分隔 `http`/`https`/`socks5` URL（不可含路径、查询或片段） | 立即 |

### 组 3：运行与通道（`runtime`）

| 配置项（环境变量） | 含义 | 官方默认值 | 本机生效值 | 允许值 / 枚举及各值含义 | 生效时机 |
|---|---|---|---|---|---|
| `waa_backend`（`WAA_BACKEND`） | 运行生成前 WAA 验证程序的方式 | `spidermonkey` | `camoufox` | `spidermonkey`：进程内运行，约 `150 MB`/账户；`camoufox`：后台开官网页面运行，约 `0.5 GB`/账户（本机约 `885 MB`） | 重启服务 |
| `upstream_channels`（`UPSTREAM_CHANNELS`） | 启用的上游生成通道 | `["playground"]` | `["playground"]` | `playground`、`build` 非空无重复组合；`playground` 为默认通道，`build` 已被上游停用生成 | 立即 |
| `build_native_nonstream`（`BUILD_NATIVE_NONSTREAM`） | 仅启用 `build` 通道显示：非流式是否优先走 Build | `true` | `true`（隐藏） | `true`：优先 Build，不可用退回 Playground；`false`：不优先 Build | 立即 |
| `build_chat_models`（`BUILD_CHAT_MODELS`） | 是否在 API 暴露 `<模型>-build` 型号 | `true` | `false` | `true`：暴露 `-build`（由 Build 助手带系统提示词回复、计 Build 额度、有受限风险）；`false`：隐藏 | 立即 |
| `build_chat_protocol`（`BUILD_CHAT_PROTOCOL`） | 仅开启 `build_chat_models` 显示：`-build` 上游协议 | `auto` | `auto`（隐藏） | `auto`：按账户页面标志 `45831005` 自适应；`agency`：新协议 `StreamRunAgentTask`；`legacy`：旧接口 `CodeAssistantOffline` | 立即 |
| `build_chat_accounts`（`BUILD_CHAT_ACCOUNTS`） | 仅开启 `build_chat_models` 显示：`-build` 专用账户 | 空 | 空（隐藏） | 逗号分隔账户 ID；空表示全部共用，指定后所选账户仅跑 `-build` 以隔离受限风险 | 立即 |
| `generate_content_accounts`（`GENERATE_CONTENT_ACCOUNTS`） | 对迁到后台任务接口的账户强制沿用迁移前发送方式 | 空 | 空 | 逗号分隔账户 ID；空表示与官网一致 | 立即 |
| `init_timeout`（`INIT_TIMEOUT`） | 单账户 WAA 初始化最长等待时间 | `2m0s` | `2m0s` | Go 正数时长字符串 | 立即 |
| `request_timeout`（`REQUEST_TIMEOUT`） | 上游连续无数据最长等待时间（含首字，持续输出不限总时长） | `30m0s` | `30m0s` | Go 正数时长字符串 | 立即 |
| `first_event_timeout`（`FIRST_EVENT_TIMEOUT`） | 单次尝试从拿到账户起等待首个事件的最长时间 | `off` | `off` | `off`：不限；正整数秒：超时取消并换号（计入换号上限、不冷却），无号可换返回 504 | 立即 |
| `first_event_hedge`（`FIRST_EVENT_HEDGE`） | 原请求迟迟无首字时用空闲账户发起备用请求的时机 | `off` | `off` | `off`：关闭；`auto`：按近 24 小时同模型通道 p95（满 20 次样本触发）；正整数秒：固定秒数触发 | 立即 |
| `first_event_hedge_models`（`FIRST_EVENT_HEDGE_MODELS`） | 允许发起备用请求的模型列表（取消亦耗额度） | `gemini-4-argon` | `gemini-4-argon` | 逗号分隔模型 ID；留空不选中模型 | 立即 |

### 组 4：容量（`capacity`）

| 配置项（环境变量） | 含义 | 官方默认值 | 本机生效值 | 允许值 / 枚举及各值含义 | 生效时机 |
|---|---|---|---|---|---|
| `warm_worker_limit`（`WARM_WORKER_LIMIT`） | 启动后预热并常驻的账户 Worker 上限 | `spidermonkey` `10`；`camoufox` `5` | `5` | 非负整数且 `<= max_active_workers`；`0` 表示不预热、按需冷启动且空闲回收 | 立即 |
| `max_active_workers`（`MAX_ACTIVE_WORKERS`） | 高峰期允许同时运行的 Worker 总上限 | `spidermonkey` `20`；`camoufox` `10` | `10` | 正整数且 `>= warm_worker_limit` | 立即 |
| `warm_startup_concurrency`（`WARM_STARTUP_CONCURRENCY`） | 同时冷启动的 Worker 并发数 | `5` | `5` | 整数 `1` 到 `max_active_workers` | 立即 |
| `per_account_concurrency`（`PER_ACCOUNT_CONCURRENCY`） | 单个账户同时执行的请求并发数 | `2` | `2` | 正整数 | 立即 |
| `routing_strategy`（`ROUTING_STRATEGY`） | 多账户选择策略 | `round-robin` | `round-robin` | `round-robin`：轮询依次分摊；`fill-first`：账户粘性优先，满载或不可用再切换 | 立即 |
| `account_order`（`ACCOUNT_ORDER`） | `fill-first` 粘性优先时的优先账户顺序 | 空 | 空 | 逗号分隔账户 ID；空则按账户 ID 依次使用 | 立即 |
| `max_account_switches`（`MAX_ACCOUNT_SWITCHES`） | 非额度错误（403、5xx 等）单次请求最多换号次数 | `3` | `3` | 非负整数；`0` 表示不换号 | 立即 |
| `max_quota_switches`（`MAX_QUOTA_SWITCHES`） | 账户额度用尽时单次请求最多换号次数 | `off` | `off` | `off`：不限；`0`：不换号；正整数：最多换号次数 | 立即 |
| `account_switch_interval`（`ACCOUNT_SWITCH_INTERVAL`） | 同请求换号重试前的最短等待间隔 | `off` | `off` | `off`：立即换号；正整数秒：等待该秒数后再请求下一个账户 | 立即 |

### 组 5：模型与协议（`models`）

| 配置项（环境变量） | 含义 | 官方默认值 | 本机生效值 | 允许值 / 枚举及各值含义 | 生效时机 |
|---|---|---|---|---|---|
| `model_mapping`（`MODEL_MAPPING`） | 客户端模型别名到目录模型 ID 的映射 | 空 | 空 | 逗号分隔 `别名:模型ID`（以最后一个冒号分隔） | 立即 |
| `model_channels`（`MODEL_CHANNELS`） | 限定特定模型只走单个通道 | 空 | 空 | 逗号分隔 `模型ID:playground` 或 `模型ID:build`（模型不重复） | 立即 |
| `model_accounts`（`MODEL_ACCOUNTS`） | 限定特定模型仅由指定账户处理 | 空 | 空 | 逗号分隔 `模型ID:账户ID\|账户ID`；所选不可用时报错不借用其他账户 | 立即 |
| `nonstream_keepalive`（`NONSTREAM_KEEPALIVE`） | 非流式请求等待结果时是否保活 | `true` | `true` | `true`：每 10 秒写出换行防反代断连；`false`：静默等待 | 立即 |
| `fake_stream`（`FAKE_STREAM`） | 流式请求是否改为假流式 | `false` | `false` | `true`：先拿完整结果再模拟流式输出、等待发心跳、失败可换号；`false`：真流式 | 立即 |
| `youtube_links`（`YOUTUBE_LINKS`） | 是否把文本中的 YouTube 链接转视频输入 | `false` | `false` | `true`：识别为视频发给模型；`false`：保持纯文本 | 立即 |
| `search_model_aliases`（`SEARCH_MODEL_ALIASES`） | 是否为支持搜索的模型提供 `-search` 变体 | `true` | `true` | `true`：派生 `<模型>-search` 并自动开搜索；`false`：不派生 | 立即 |
| `discover_hidden_models`（`DISCOVER_HIDDEN_MODELS`） | 是否从官网前端探测隐藏模型 | `false` | `false` | `true`：探测并经上游确认可用后加入目录；`false`：仅官方列表 | 立即 |
| `google_search`（`GOOGLE_SEARCH`） | 是否对全部请求强制开 Google 搜索 | `false` | `false` | `true`：包含普通型号与带函数工具请求一律开搜索；`false`：按请求决定 | 立即 |
| `continuation_rewrite`（`CONTINUATION_REWRITE`） | 末尾为 assistant 消息时是否改写为续写请求 | `true` | `true` | `true`：在不支持原生续写的模型上改写；`false`：原样发送 | 立即 |
| `continuation_prompt`（`CONTINUATION_PROMPT`） | 改写续写时写入系统指令的提示词 | 英文默认续写句 | 同默认 | 任意文本（随末尾 assistant 轮进系统指令）；留空则改作 user 消息发送 | 立即 |
| `strip_thought_signatures`（`STRIP_THOUGHT_SIGNATURES`） | 发往上游前是否剥离历史思考签名 | `false` | `false` | `true`：去签名且函数调用带 `skip_thought_signature_validator`（省长对话 token）；`false`：保留 | 立即 |

注：`continuation_prompt` 默认值为 `"Continue the assistant response after the following prefix. Return only the continuation, without repeating the prefix."`。另有一项面板外配置 `hide_models`（`HIDE_MODELS`，默认空、本机空，逗号分隔模型 ID），由模型列表页管理。

### 组 6：安全与记录（`security`）

| 配置项（环境变量） | 含义 | 官方默认值 | 本机生效值 | 允许值 / 枚举及各值含义 | 生效时机 |
|---|---|---|---|---|---|
| `admin_auth_enabled`（`ADMIN_AUTH_ENABLED`） | 访问管理控制台是否需要登录 | `false` | `false` | `true`：需管理员账号密码登录；`false`：免登录直接访问 | 立即 |
| `admin_username`（`ADMIN_USERNAME`） | 开启登录后的管理员用户名 | `admin` | `admin` | 非空字符串 | 立即 |
| `admin_password`（`ADMIN_PASSWORD`） | 开启登录后的管理员密码 | 空 | 未设置 | 非空字符串（网页留空保留现有密码） | 立即 |
| `request_body_log`（`REQUEST_BODY_LOG`） | 是否保存最近请求与响应正文 | `false` | `false` | `true`：保留最近 1000 条正文供日志详情查看；`false`：不保存 | 立即 |
| `log_file`（`LOG_FILE`） | 是否将日志写入 `runtime/logs/` | `true` | `true` | `true`：写文件并每 10 MB 轮转；`false`：不写文件 | 立即 |
| `log_max_total_mb`（`LOG_MAX_TOTAL_MB`） | 日志目录总大小上限（MB） | `500` | `500` | 整数 `>= 20`（两倍单文件 10 MB 轮转大小），超限删最旧文件 | 立即 |

### 组 7：高级（`advanced`，仅 `waa_backend=camoufox` 可用）

| 配置项（环境变量） | 含义 | 官方默认值 | 本机生效值 | 允许值 / 枚举及各值含义 | 生效时机 |
|---|---|---|---|---|---|
| `camoufox_headed`（`CAMOUFOX_HEADED`） | 是否以可见窗口运行 Camoufox 排查问题 | `false` | `false` | `true`：开可见窗口（覆盖系统剪贴板、关窗中断请求、无图形界面仍回退无头）；`false`：后台无头 | 重启服务 |
| `camoufox_browser_mode`（`CAMOUFOX_BROWSER_MODE`） | Camoufox 进程组织方式（有头模式下暂不生效） | `isolated` | `isolated` | `isolated`：每账户独立浏览器，1–2 账户更省更快；`shared`：多账户共享进程内部隔离，3 账户以上省内存但并发稍慢 | 重启服务 |

### 组 8：For SillyTavern（`sillytavern`）

| 配置项（环境变量） | 含义 | 官方默认值 | 本机生效值 | 允许值 / 枚举及各值含义 | 生效时机 |
|---|---|---|---|---|---|
| `sillytavern_api_keys`（`SILLYTAVERN_API_KEYS`） | 限定本组仅对指定 API 密钥生效 | 空 | 空 | 逗号分隔密钥（须属于 `PROXY_API_KEY`）；空或无交集时对全部请求生效 | 立即 |
| `reply_tool`（`REPLY_TOOL`） | 角色扮演防流式截断：声明内部 `final` 工具按自然段交付正文 | `false` | `false` | `true`：启用（对结构化输出、强制工具调用、非文本模型不生效）；`false`：关闭 | 立即 |
| `thinking_guard`（`THINKING_GUARD`） | 角色扮演思考防过滤：简洁思考并将思考强度上限压到低档 | `false` | `false` | `true`：启用；`false`：关闭 | 立即 |
| `user_message_rewrite`（`USER_MESSAGE_REWRITE`） | 角色扮演防过滤：改写用户中文输入并要求模型用简体回复 | `off` | `off` | `off`：不改写；`traditional`：简体转繁体中文；`martian`：中文转火星文 | 立即 |

## 单账号 + OMP 编码代理的配置取舍

适用前提：WSL2 本机回环 `127.0.0.1:2048`、单个刚过验证的 Pro 账号、`WAA_BACKEND=camoufox`、面向 OMP 编码代理。

- **可按需微调的 3 项**：`warm_worker_limit`（频繁用保持 `5` 免冷启动，少用且在意约 `885 MB` 内存则改 `0`）；`request_body_log`（平时关闭省空间，排查 OMP 工具调用或协议问题时临时开，排完关）；`per_account_concurrency`（当前 `2` 够用，未来多并发 sub-agent 排队再小幅调至 `3`–`4`）。
- **明确保持关闭的 6 项（按三类风险归类）**：
  - 账号受限风险：`build_chat_models`（前端明确提示有被 Google 限制风险，且掺入 Build 助手系统提示词）。
  - 破坏编码对话与工具调用质量：`google_search`（强制给带函数工具请求开搜索，需联网改用 `-search` 变体）、`For SillyTavern` 全组（压低思考档位、改写中文或注入内部工具）、`strip_thought_signatures`（移除历史思考签名可能影响 Gemini 3/4 多轮工具调用连续推理；属推断，未在本机验证）。
  - 干扰桌面与稳定性：`camoufox_headed`（覆盖系统剪贴板且关窗中断请求）、`upstream_channels` 中 `build`（上游已停用生成）。
- **保持现状即可的项**：`proxy`（`http://127.0.0.1:7897`，刚过验证尽量稳定出口）、`listen_addr` 与 `admin_auth_enabled=false`（仅本机回环监听且已配 `proxy_api_key`，对外暴露再开登录）、`first_event_timeout=off` 与 `first_event_hedge=off`（单账号无号可换，慢思考超时交由 OMP 客户端控制）、其余多账号调度项（增至多账号后再调）。

## See Also

- [AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）](aistudio2api-dual-process-runbook.md) — 双端健康检查、故障修复、升级配对与模型口径
- [AIStudio2API 的账户状态与 Windows 远程续签](../ai-coding-agents/aistudio2api-account-state-and-pairing.md) — 受限状态机、设备验证与放行归因边界
