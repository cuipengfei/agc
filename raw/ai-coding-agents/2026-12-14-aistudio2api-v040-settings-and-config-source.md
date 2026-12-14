# AIStudio2API v0.4.0 Settings 配置全量核查、源码默认值与本机状态（2026-12-14）

> Source: 本机 http://127.0.0.1:2048/api/config、前端 SettingsPanel-BHwOxPSS.js 与 zh-CN-DyxHJ-3l.js、/home/cpf/code-inside/aistudio2api/.env（脱敏键列表）、ps aux 进程观测，以及上游 https://github.com/Mag1cFall/AIStudio2API/tree/v0.4.0（internal/config/config.go、internal/app/worker_manager.go）
> Collected: 2026-12-14
> Published: 2026-12-14

## 1. 二进制版本与本机 .env 显式配置（2026-12-14）

`go version -m /home/cpf/code-inside/aistudio2api/aistudio2api` 摘要：

- 模块：`github.com/Mag1cFall/AIStudio2API` `v0.4.0+dirty`，Go 版本 `go1.27.5`。

`/home/cpf/code-inside/aistudio2api/.env` 显式写入的 10 个键（敏感字段已脱敏）：

- `AISTUDIO_AUTH_STATES=auth`
- `LISTEN_ADDR=127.0.0.1:2048`
- `PREVIEW_LISTEN_ADDR=127.0.0.1:2050`
- `PROXY_API_KEY=<REDACTED len=48>`
- `AUTO_START=true`
- `ADMIN_AUTH_ENABLED=false`
- `UPSTREAM_CHANNELS=playground`
- `BUILD_CHAT_MODELS=false`
- `WAA_BACKEND=camoufox`
- `PROXY=http://127.0.0.1:7897`

## 2. 本机 GET /api/config 脱敏快照（2026-12-14）

- `environment`: `[]`（无进程环境变量覆盖，无 UI 锁定项）
- `invalid`: `[]`
- `management_restart_required`: `false`
- `service_restart_required`: `false`
- `active_requests`: `0`
- `active_listen_addr`: `127.0.0.1:2048`、`reserved_listen_addr`: `""`
- `active_preview_listen_addr`: `127.0.0.1:2050`
- `active_proxy`: `http://127.0.0.1:7897`
- `proxy_pool`: 1 项（`proxy: "http://127.0.0.1:7897"`, `available: true`, `accounts: 1`）
- `camoufox_display_available`: `true`
- `admin_password_set`: `false`

各配置字段当前生效值：

- 服务（`service`）：`auto_start=true`、`hide_dock_icon=false`、`listen_addr="127.0.0.1:2048"`、`preview_listen_addr="127.0.0.1:2050"`、`proxy_api_key="<REDACTED len=48>"`、`api_key_accounts=""`、`auth_states="auth"`、`media_output="inline"`、`media_base_url=""`
- 网络（`network`）：`proxy="http://127.0.0.1:7897"`
- 运行与通道（`runtime`）：`waa_backend="camoufox"`、`upstream_channels=["playground"]`、`build_native_nonstream=true`、`build_chat_models=false`、`build_chat_protocol="auto"`、`build_chat_accounts=""`、`generate_content_accounts=""`、`init_timeout="2m0s"`、`request_timeout="30m0s"`、`first_event_timeout="off"`、`first_event_hedge="off"`、`first_event_hedge_models="gemini-4-argon"`
- 容量（`capacity`）：`warm_worker_limit=5`、`max_active_workers=10`、`warm_startup_concurrency=5`、`per_account_concurrency=2`、`routing_strategy="round-robin"`、`account_order=""`、`max_account_switches=3`、`max_quota_switches="off"`、`account_switch_interval="off"`
- 模型与协议（`models`）：`model_mapping=""`、`model_channels=""`、`model_accounts=""`、`nonstream_keepalive=true`、`fake_stream=false`、`youtube_links=false`、`search_model_aliases=true`、`discover_hidden_models=false`、`google_search=false`、`continuation_rewrite=true`、`continuation_prompt="Continue the assistant response after the following prefix. Return only the continuation, without repeating the prefix."`、`strip_thought_signatures=false`；面板外字段 `hide_models=""`
- 安全与记录（`security`）：`admin_auth_enabled=false`、`admin_username="admin"`、`request_body_log=false`、`log_file=true`、`log_max_total_mb=500`
- 高级（`advanced`）：`camoufox_headed=false`、`camoufox_browser_mode="isolated"`
- For SillyTavern（`sillytavern`）：`sillytavern_api_keys=""`、`reply_tool=false`、`thinking_guard=false`、`user_message_rewrite="off"`

## 3. 本机 Camoufox 进程实测（2026-12-14）

单账户常驻时 `ps aux` 仅观测到 1 个 Camoufox 主进程及其 3 个 Firefox 子进程（共 4 个进程），以及 1 个 `aistudio2api -open-ui=false` 服务进程（RSS 43808 KB）：

- 主进程 `camoufox-bin --remote-debugging-port=0 -no-remote -headless -profile /tmp/aistudio-camoufox-<PROFILE>`：RSS `376068` KB
- 子进程 `1 forkserver`：RSS `29884` KB
- 子进程 `3 rdd`：RSS `80092` KB
- 子进程 `4 tab`：RSS `399420` KB
- 4 个 Camoufox 进程合计 RSS 约 `885 MB`（`376068 + 29884 + 80092 + 399420 = 885464 KB`），高于 UI 说明中的约 `0.5 GB`。

## 4. 前端 SettingsPanel（SettingsPanel-BHwOxPSS.js 与 zh-CN-DyxHJ-3l.js）结构与说明摘录

### 8 个分组与 52 个界面字段（含按条件展开子项，另 `admin_password` 附于 `admin_auth_enabled` 下）

1. `service`（服务，9 项）：`auto_start`（下次启动生效）、`hide_dock_icon`（仅 `darwin` 显示，立即生效）、`listen_addr`（重启程序生效）、`preview_listen_addr`（重启程序生效）、`proxy_api_key`（立即生效）、`api_key_accounts`（立即生效）、`auth_states`（重启生成服务生效）、`media_output`（立即生效）、`media_base_url`（仅 `media_output==="url"` 显示，立即生效）。
2. `capacity`（容量，9 项，全部立即生效）：`warm_worker_limit`、`max_active_workers`、`warm_startup_concurrency`、`per_account_concurrency`、`routing_strategy`、`account_order`、`max_account_switches`、`max_quota_switches`、`account_switch_interval`。
3. `runtime`（运行与通道，12 项）：`waa_backend`（重启生成服务生效）；其余 11 项立即生效：`upstream_channels`、`build_native_nonstream`（仅 `upstream_channels` 含 `build` 显示）、`build_chat_models`、`build_chat_protocol`（仅 `build_chat_models` 开启显示）、`build_chat_accounts`（仅 `build_chat_models` 开启显示）、`generate_content_accounts`、`init_timeout`、`request_timeout`、`first_event_timeout`、`first_event_hedge`、`first_event_hedge_models`。
4. `models`（模型与协议，12 项，全部立即生效）：`model_mapping`、`model_channels`、`model_accounts`、`nonstream_keepalive`、`fake_stream`、`youtube_links`、`search_model_aliases`、`discover_hidden_models`、`google_search`、`continuation_rewrite`、`continuation_prompt`、`strip_thought_signatures`。
5. `sillytavern`（For SillyTavern，4 项，全部立即生效）：`sillytavern_api_keys`、`reply_tool`、`thinking_guard`、`user_message_rewrite`。
6. `network`（网络，1 项，立即生效）：`proxy`。
7. `security`（安全与记录，5 项 + 条件密码框，全部立即生效）：`admin_auth_enabled`、`admin_username`（开启登录显示）、`admin_password`（开启登录显示）、`request_body_log`、`log_file`、`log_max_total_mb`。
8. `advanced`（高级，仅 `waa_backend=camoufox` 可用，2 项，均重启生成服务生效）：`camoufox_headed`、`camoufox_browser_mode`。

### 关键中文帮助文案原话摘录（`zh-CN-DyxHJ-3l.js`）

- `settings.waaBackendHelp`：「WAA 是 AI Studio 官网每次生成前运行的验证程序；SpiderMonkey 在服务进程内运行它，不需要 Camoufox，每个账户约占 150 MB 内存；Camoufox 为每个账户在后台打开一个官网页面运行它，每个账户约占 0.5 GB 内存，首次使用时下载 Camoufox。两种方式登录账户都要用浏览器」
- `settings.upstreamChannelsHelp`：「Playground 为默认通道；Build 为旧版通道，上游已停用其生成，经此通道被拒的请求返回上游原因」
- `settings.buildChatModelsHelp`：「在 API 中提供 Build 对话面板可选模型的 -build 型号，由 Build 写代码助手连同其系统提示词回复，用量计入 Build 对话额度」
- `settings.buildChatAccountsHelp`：「选中的账户只用来回复 -build 模型，其余模型不再使用这些账户；使用 -build 模型的账户有被 Google 限制的风险，这样可以把它们与日常使用的账户分开」
- `settings.generateContentAccountsHelp`：「Google 把部分账户的 Gemini 4 等模型改成以后台任务的方式回复，本服务照官网发送。选中的账户改用迁移前的方式发送这些模型的请求；还没被迁移的账户也可以预先选中」
- `settings.workerCapacityHelp`：「滑块两端为常驻 Worker 数与峰值 Worker 上限：常驻数是服务启动后预热并保持运行的账户数（设为 0 时不预热，收到请求后按需启动并在空闲超时后关闭），峰值是高峰期最多同时运行的 Worker 数。Camoufox 启动并发是同时冷启动的 Worker 数，单账户请求并发是一个账户同时执行的请求数」
- `settings.firstEventTimeoutHelp`：「单次尝试从取得账户起等待首个事件的最长时间，到时取消并换号（计入换号次数上限，不冷却账户），没有可换账户时返回 504；慢思考请求的首字可能需要几分钟。」
- `settings.firstEventHedgeHelp` / `AutoHint` / `ModelsHelp`：「原请求迟迟没有首字时，用空闲账户再发一次，先出首字的一方继续，另一方取消」「每个模型与通道取近 24 小时首字等待的 p95，请求少于 20 次时不发起」「备用请求即使被取消也计入一次请求额度，会让额度更快耗尽」
- `settings.nonstreamKeepaliveHelp`：「等待结果时每 10 秒写出一个换行，避免反向代理因长时间无数据断开连接」
- `settings.fakeStreamHelp`：「流式请求先取得完整结果再按流式输出，等待期间发送心跳，生成失败时换账户重试」
- `settings.googleSearchHelp`：「为生成请求启用 Google 搜索，包括普通型号与携带函数工具的请求。」
- `settings.discoverHiddenModelsHelp`：「同步账户模型目录时，从 AI Studio 官网前端找出账户模型列表尚未列出的模型，经上游确认可用后加入目录，可直接用于请求；模型被正式列出后使用官方条目」
- `settings.stripThoughtSignaturesHelp`：「发往上游前去掉对话历史中的思考签名，函数调用带 skip_thought_signature_validator；之前各轮的思考内容不随签名发给模型，长对话的输入 token 较少」
- `settings.replyToolHelp`：「仅限角色扮演场景：声明内部 final 工具让模型按自然段连续交付正文以减轻流式截断，避免长回复超时，思考照常实时输出；对结构化输出、强制工具调用和非文本模型不生效」
- `settings.thinkingGuardHelp`：「角色扮演场景：引导模型在内部思考中保持简洁抽象、不复述敏感词，并将思考强度上限收敛到低档，降低思考阶段触发上游过滤截断的概率；可与用户消息改写、回复工具配合使用」
- `settings.userMessageRewriteHelp`：「发送前把用户消息中的中文改写为繁体中文或火星文（不改模型历史回答），并在系统指令中要求模型默认以简体中文回复」
- `settings.requestBodyLogHelp`：「保留最近 1000 条请求与响应正文，在日志详情查看」
- `settings.logFileHelp` / `logMaxTotalHelp`：「日志写入 runtime/logs/，每 10 MB 轮转」「日志目录超过该大小时删除最旧的文件，最小 20。」
- `settings.camoufoxHeadedHelp`：「开启后，每个在用的账户各打开一个浏览器窗口，可以实时看到 AI Studio 页面和对话过程，用来排查问题；关闭窗口会中断该账户正在处理的请求。开启期间服务会使用系统剪贴板粘贴提示词，你复制的内容可能被覆盖；窗口最小化时浏览器会放慢页面，请求会慢几秒。关闭此项时以无头方式在后台运行」
- `settings.camoufoxBrowserModeHelp`：「“每个账户一个浏览器”（默认）为每个账户单独打开一个浏览器；“多个账户共用一个浏览器”让各账户在同一个浏览器里彼此隔离运行，3 个以上账户时启动更快、内存占用更低。多个请求同时进行时，响应比每个账户一个浏览器更慢；只有 1 到 2 个账户时，每个账户一个浏览器更省」

## 5. 上游 v0.4.0 源码核对摘要

### `internal/config/config.go`（`Mag1cFall/AIStudio2API@v0.4.0`）

- 常量与默认配置（L17–29、L114–177、L251–294）：
  - `defaultAuthStates = "auth"`、`defaultListenAddr = "127.0.0.1:2048"`、`defaultPreviewListenAddr = "127.0.0.1:2050"`
  - `defaultInitTimeout = 2m0s`、`defaultRequestTimeout = 30m0s`
  - `defaultWarmWorkerLimit = 10`、`defaultMaxActiveWorkers = 20`；`camoufoxWarmWorkerLimit = 5`、`camoufoxMaxActiveWorkers = 10`（`defaultsFor(backend)` 在 `backend == "camoufox"` 时覆盖这两个默认值）
  - `defaultWarmConcurrency = 5`、`defaultAccountConcurrency = 2`
  - `LogFile = true`、`LogFileMB = 10`、`LogMaxTotalMB = 500`（校验要求 `>= 2*LogFileMB` 即 `>= 20`，L550–555）
  - `AdminUsername = "admin"`、`AdminAuthEnabled = false`、`AdminPassword = ""`、`AutoStart = false`、`HideDockIcon = false`、`RequestBodyLog = false`
  - `BuildNativeNonstream = true`、`BuildChatModels = true`、`BuildChatProtocol = "auto"`（允许 `auto`、`agency`（`StreamRunAgentTask`）、`legacy`（`CodeAssistantOffline`）；`auto` 按账户页面启动数据标志 `45831005` 自适应选择，L167–174、L532–539）
  - `NonstreamKeepalive = true`、`FakeStream = false`、`YouTubeLinks = false`、`StripThoughtSignatures = false`、`SearchModelAliases = true`、`DiscoverHiddenModels = false`、`GoogleSearch = false`
  - `ContinuationRewrite = true`、`DefaultContinuationPrompt = "Continue the assistant response after the following prefix. Return only the continuation, without repeating the prefix."`
  - `FirstEventHedge = "off"`（允许 `off`、`auto`、正整数秒，L693–705）、`DefaultFirstEventHedgeModels = "gemini-4-argon"`、`FirstEventTimeout = "off"`（允许 `off` 或正整数秒，L708–717）
  - `RoutingStrategy = "round-robin"`（允许 `round-robin` 或 `fill-first`，L461–466）
  - `DefaultMaxAccountSwitches = 3`（允许 `0` 或正整数，L391–401、L467–472）、`AccountSwitchInterval = "off"`（允许 `off` 或正整数秒，L720–729）、`MaxQuotaSwitches = "off"`（允许 `off`、`0` 或正整数，L732–741）
  - `UpstreamChannels = ["playground"]`（允许 `playground`、`build` 非空无重复组合，L900–913）
  - `WAABackend = "spidermonkey"`（允许 `camoufox` 或 `spidermonkey`，L498–503）、`CamoufoxHeaded = false`、`CamoufoxBrowserMode = "isolated"`（允许 `isolated` 或 `shared`，L504–509）
  - `MediaOutput = "inline"`（允许 `inline` 或 `url`，L518–523）、`MediaBaseURL = ""`（空或合法 `http`/`https` URL，L540–549）
  - `ReplyTool = false`、`ThinkingGuard = false`、`UserMessageRewrite = "off"`（允许 `off`、`traditional`、`martian`，L524–531）、`SillyTavernAPIKeys = ""`
  - 面板外配置 `HideModels = ""`（L239–240，逗号分隔不在公开 API 提供的目录模型 ID）
- 校验规则（L408–556、L680–690、L760–942、L1011–1036）：
  - `LISTEN_ADDR`、`PREVIEW_LISTEN_ADDR`：合法 `host:port`（端口 `1`–`65535`）且两端口不可相同。
  - `PROXY`：空或逗号分隔 `http`/`https`/`socks5` URL，不可含路径（除 `/`）、查询参数或片段。
  - `WARM_WORKER_LIMIT` 为非负整数；`MAX_ACTIVE_WORKERS >= WARM_WORKER_LIMIT`；`WARM_STARTUP_CONCURRENCY` 为 `1` 到 `MAX_ACTIVE_WORKERS`；`PER_ACCOUNT_CONCURRENCY` 为正整数。
  - `INIT_TIMEOUT`、`REQUEST_TIMEOUT` 为 Go 正数时长字符串。
  - `MODEL_MAPPING` 写成 `别名:模型 ID`（最后一个冒号分隔）；`MODEL_CHANNELS` 写成 `模型 ID:playground` 或 `模型 ID:build`（模型不重复）；`MODEL_ACCOUNTS` 写成 `模型 ID:账户|账户`（模型不重复）；`API_KEY_ACCOUNTS` 写成 `API key:账户|账户`（同一 key 不重复）。
  - `ADMIN_AUTH_ENABLED=true` 要求 `ADMIN_USERNAME` 与 `ADMIN_PASSWORD` 均非空。
- 保存规则（`Save`，L633–664）：只将与当前后端默认值不同的配置原子写入 `.env`；未显式设置且仍等于原后端默认值的 `WARM_WORKER_LIMIT` 与 `MAX_ACTIVE_WORKERS` 不写入，以便继续跟随 `WAA_BACKEND` 动态默认值。

### `internal/app/worker_manager.go`（`Mag1cFall/AIStudio2API@v0.4.0`）

- `accountWorkerManager`（L29–35）以 `accounts map[string]*accountWorker` 按账户 ID 维护单账户常驻 WAA Worker。
- `accountWorker`（L71–85）保存单个账户的 WAA Worker 运行态、跨进程 runtime 租约与占用退避状态。每个账户最多对应 1 个常驻 Worker，因此 `WARM_WORKER_LIMIT` 是常驻预热账户数上限（`config.go:559`），而非单个账户启动多个浏览器。
