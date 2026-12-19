# Gemini 网页反代两仓复核：Sophomoresty/gemini-web2api 与 zexadev/gemini-web2api-go（2026-12-19）

> Source: https://github.com/Sophomoresty/gemini-web2api ; https://github.com/zexadev/gemini-web2api-go ; 两仓 GitHub API 元数据、README、最近提交、release 与 issue；本机 http://127.0.0.1:8083/ 健康接口
> Collected: 2026-12-19
> Published: Unknown

## 1. GitHub 仓库元数据（2026-12-19 查询）

| 仓库 | stars | forks | 语言 | license | 最近推送 | 开放 issue | release |
|---|---:|---:|---|---|---|---:|---|
| Sophomoresty/gemini-web2api | 3697 | 801 | Python | MIT | 2026-08-14 | 25 | 无 release |
| zexadev/gemini-web2api-go | 1316 | 240 | Go | MIT | 2026-12-17 | 37 | v4.37.0（2026-12-17） |

两仓均创建于 2026-05 月底：Sophomoresty/gemini-web2api 为 2026-05-28，zexadev/gemini-web2api-go 为 2026-05-29。

## 2. Sophomoresty/gemini-web2api

### README 与定位

- 描述：Convert Google Gemini web into OpenAI-compatible API. Zero auth, cross-platform, single file.
- Python 单文件，Python 3.8+，唯一可选依赖 `httpx`（流式）。
- 接口：OpenAI 兼容 `/v1/chat/completions`、`/v1/models`；Codex CLI 使用 `/v1/responses`；Gemini 原生 `/v1beta/models`、`:generateContent`、`:streamGenerateContent`。
- 功能：工具调用、SSE 流式、图片输入（HTTP(S) URL 或 base64 data URL）、Gemini 原生搜索、`@think=N` 思考深度后缀（0 最深，4 最浅）。
- 模型清单仍为 3.x 代：`gemini-3.6-flash`、`gemini-3.5-flash`、`gemini-3.5-flash-thinking`、`gemini-3.5-flash-thinking-lite`、`gemini-3.1-pro`、`gemini-auto`、`gemini-flash-lite`。
- 认证：单个 `cookie_file` 加 `auth_user`、`xsrf_token`；单个代理配置。
- 限制（README 原文要点）：
  - `Single-turn only: Each request is an independent conversation. Multi-turn context is simulated by including previous messages in the prompt.`
  - `Not real Pro/Ultra: Without a paid subscription cookie, gemini-3.1-pro routes to the same Flash model.` 免费账号 Cookie 请求 Pro 会静默回落到 Flash。
  - 图片上传在匿名状态下可能需要 Cookie；高频请求会被 Google 限流。

### 最近提交与 release

- 最近提交停在 2026-08-14：
  - `2bb988b` 2026-08-14：`feat(models): 新增 gemini-3.7-flash 并调整 3.6 版本描述 (#77)`
  - `9d2be02` 2026-08-14：`feat: add OpenAI multimodal input support (#75)`
  - `6824cca` 2026-08-11：`fix: prevent silent prompt truncation with large tool lists`
- GitHub releases 为空，无发布版本。

### 开放 issue 记录（均为提交者报告）

- `#110`，标题 `[Bug] Generation moved to processSession (WebChannel + protobuf): X-Goog-Ext-525001261-Jspb model routing no longer selects the model`，创建于 2026-10-18，更新时间 2026-10-18，评论数 0，状态 open。
- `#111`，标题 `SSRF via chat-completion image_url (fetch_image_bytes has no internal/private-range blocklist); default API key also baked into official Docker image`，更新时间 2026-10-21，状态 open。
- `#112`，标题 `没办法及时响应，每次网页端回应要等一两分钟甚至超时`，更新时间 2026-10-27，状态 open。

## 3. zexadev/gemini-web2api-go

### README 对照表与功能

- 形态：Go 单二进制，distroless 容器镜像，交叉编译 6 平台；单端口同时提供 OpenAI 兼容 API、Gemini 原生接口、`/v1/videos` 与 MCP 工具。
- 与 Sophomoresty/gemini-web2api 的 README 自述差异：
  - 多账号：Cookie 池轮转、自动续期与保活，每个账号粘住自己的出口；Sophomoresty 为单个 cookie 文件（`cookie_file` + `auth_user`）。
  - 出口 IP：代理池支持运行时增删改、失败熔断、轮转调度，每个代理是独立限流槽；Sophomoresty 为单个代理。
  - 静默降级：`strict_model` 将降级回答判为失败并换号重试，全池降级返回 429；Sophomoresty README 注明免费号请求 Pro 会落到 Flash。
  - 管理面板：内置中文面板；持久化支持 SQLite / MySQL / PostgreSQL，默认 SQLite，记录 30 天请求明细与永久聚合统计，prompt 和回复内容不入库。
- 模型：`gemini-4-hydrogen` 挂任意 Google 账号 Cookie 可用；`gemini-4-neon` 与 `gemini-4-carbon`（原 4 Argon）需要付费 / Ultra 账号 Cookie；各模型有 `-thinking` 版；旧名 `gemini-3.1-pro`、`gemini-4-argon` 仍可用。
- 接口：OpenAI 兼容 `/v1/chat/completions`、`/v1/models`、`/v1/responses`；Gemini 原生 `/v1beta/models/{model}:generateContent` / `:streamGenerateContent`；`/v1/videos` 异步视频生成；MCP 工具；Bearer token / `x-api-key` / `x-goog-api-key` 鉴权。
- 限制（README 原文要点）：
  - 单 IP 突发请求实测 80-180 次后会被重定向到 sorry 页（连接复用时并发 10 可到 172/177，每次新建为 106/109）；静态 IP 上 10 次/分钟连打 800 次未被拦；默认 `per_ip_rph=80` 取区间下沿。
  - `Function calling：prompt 级实现，模型不一定每次都按格式返回（OpenAI 真协议层我们做不到）`
  - 匿名与免费号可见上下文约 11 万 token，超过约 9 万 token 直接报 400；付费号（只测过 Ultra）转附件可读到约 100 万 token。
  - Chrome 导出的 Cookie 可能续不了：新版 Chrome 的 Device Bound Session Credentials 把会话绑在设备上，`__Secure-1PSIDTS` 换发会 401，建议用 Firefox 导出。

### 最近提交与 release

- 最新 release：`v4.37.0`，发布时间 2026-12-17。
- 最近提交：
  - 2026-12-17：`chore: 版本 4.37.0 + CHANGELOG（#148 #132 #138 #128，token 计数改 o200k）`
  - 2026-12-17：`feat: 多轮会话不再续接时删掉网页上那条（#128）`
  - 2026-12-17：`fix: o200k 词表编进程序，启动不再联网下载`
  - 2026-12-17：`fix: 免费号 / 匿名的上下文上限从 9.5 万 o200k token 降到 9 万：Go 代码到 9.4 万就丢末尾`

### 开放 issue 记录（提交者报告）

- `#91`，标题 `[Bug] Agent 工具循环：首步工具成功后模型输出“工具额度耗尽/本轮工具调用次数已耗尽”拒绝文案（4.12.0 STOP 条款过度纠偏）`，创建于 2026-11-21，更新时间 2026-12-18，状态 open。

## 4. 本机 8083 健康检查（2026-12-19）

请求：`GET http://127.0.0.1:8083/`

返回：`status: ok`，`version: 4.37.0`，`models` 共 23 项：

- `gemini-4-carbon`
- `gemini-4-neon-thinking`
- `gemini-4-argon-thinking`
- `gemini-image`
- `gemini-3.6-flash-thinking`
- `gemini-3.5-flash-lite`
- `gemini-3.6-flash`
- `gemini-gif`
- `gemini-3.8-flash-thinking`
- `gemini-3.7-flash-thinking`
- `gemini-4-hydrogen`
- `gemini-music`
- `gemini-3.5-flash-lite-thinking`
- `gemini-4-neon`
- `gemini-3.1-pro-thinking`
- `gemini-video`
- `gemini-3.7-flash`
- `gemini-4-hydrogen-thinking`
- `gemini-canvas`
- `gemini-3.8-flash`
- `gemini-4-argon-thinking-medium`
- `gemini-3.1-pro`
- `gemini-4-argon`

2026-12-15 该文章记录本机探测仍为 `v4.34.1`；2026-12-19 复测健康接口已返回 `4.37.0`，模型清单包含 `gemini-4-neon`、`gemini-4-carbon`、`gemini-4-hydrogen`、`gemini-4-argon` 及对应思考变体。

## 5. 比较结论与证据边界

- 面向 agentic 与多账号使用，选 zexadev/gemini-web2api-go：活跃维护、Cookie 池与代理池、每账号出口绑定、静默降级检测、管理面板和持久化都更完整。
- Sophomoresty/gemini-web2api 仅在单账号、单文件 Python 小脚本、接受停更与模型清单停留在 3.x 的场景还有价值。
- 两仓都是逆向 `gemini.google.com` 网页协议，协议层都没有原生 function calling；工具调用均为提示词级模拟。
- 证据边界：两仓能力依据 GitHub 元数据、README、issue 与 release；本机只请求了 `http://127.0.0.1:8083/` 健康接口，未发起真实生成请求，未复现 issue #110、#111、#91。
