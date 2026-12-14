# AIStudio2API 换机扫码验证通过、双端健康、模型盘点与多模型冒烟实测（2026-12-14）

> Source: 本机 WSL2 `aistudio2api.service`（v0.4.0）`journalctl` 日志、`/api/status`、`/api/accounts`、`/v1beta/models?pageSize=200`、`.env` 非敏感配置、Windows `AIStudio2API-Pairing` `manage.ps1 -Action Status` 与 `renewal.log` 实测输出，以及 `~/.omp/agent/models.yml` `aistudio-local` 段结构；2026-12-14 实测采集
> Collected: 2026-12-14
> Published: Unknown

## 一、扫码验证通过与双端健康实测

### 1. WSL 服务端状态与配置

`systemctl --user is-active aistudio2api.service` 返回 `active`：

```text
WorkingDirectory=/home/cpf/code-inside/aistudio2api
ExecStart=/home/cpf/code-inside/aistudio2api/aistudio2api -open-ui=false
```

`GET http://127.0.0.1:2048/api/status`（22:07:50 与 22:10:33 +08:00 两次查询一致）：

```json
{"state":"RUNNING","running":true,"ready":true,"version":"v0.4.0","active_requests":0,"accounts":{"total":1,"ready":1,"busy":0,"cooldown":0,"auth_required":0},"camoufox":{"ready":true,"preparing":false},"chrome_import":false}
```

`/home/cpf/code-inside/aistudio2api/.env` 非敏感配置键值：

```text
UPSTREAM_CHANNELS=playground
BUILD_CHAT_MODELS=false
WAA_BACKEND=camoufox
```

（其余环境变量名：`ADMIN_AUTH_ENABLED`、`AISTUDIO_AUTH_STATES`、`AUTO_START`、`LISTEN_ADDR`、`PREVIEW_LISTEN_ADDR`、`PROXY`、`PROXY_API_KEY`，值略。）

### 2. 验证窗口与续签日志（journalctl 节选，已脱敏）

```text
Dec 14 22:02:06 <HOSTNAME> aistudio2api[2903540]: {"time":"2026-12-14T22:02:06.289653371+08:00","level":"INFO","msg":"Reading plan and models","event":"runtime.message","source":"<ACCOUNT>","stage":{"name":"Account refresh","step":1,"steps":2}}
Dec 14 22:02:20 <HOSTNAME> aistudio2api[2903540]: {"time":"2026-12-14T22:02:20.874348845+08:00","level":"INFO","msg":"Sending a generation request to check verification","event":"runtime.message","source":"<ACCOUNT>","stage":{"name":"Account refresh","step":2,"steps":2}}
Dec 14 22:02:22 <HOSTNAME> aistudio2api[2903540]: {"time":"2026-12-14T22:02:22.216817757+08:00","level":"INFO","msg":"Account refresh completed, account is still service restricted","event":"runtime.message","source":"<ACCOUNT>","stage":{"name":"Account refresh","state":"completed"},"duration":"15.929s"}
Dec 14 22:02:23 <HOSTNAME> aistudio2api[2903540]: {"time":"2026-12-14T22:02:23.900185026+08:00","level":"INFO","msg":"Waiting for account verification","event":"runtime.message","source":"<ACCOUNT>","stage":{"name":"Account verification","step":1,"steps":2}}
Dec 14 22:04:00 <HOSTNAME> aistudio2api[2903540]: {"time":"2026-12-14T22:04:00.454995853+08:00","level":"INFO","msg":"Verification window closed; account still requires verification","event":"runtime.message","source":"<ACCOUNT>","stage":{"name":"Account verification","state":"completed"},"duration":"1m36.555s"}
Dec 14 22:04:02 <HOSTNAME> aistudio2api[2903540]: {"time":"2026-12-14T22:04:02.359977502+08:00","level":"INFO","msg":"Waiting for account verification","event":"runtime.message","source":"<ACCOUNT>","stage":{"name":"Account verification","step":1,"steps":2}}
Dec 14 22:04:23–22:05:59 <HOSTNAME> aistudio2api[2903540]: Checking account verification status (7 次轮询)
Dec 14 22:06:06 <HOSTNAME> aistudio2api[2903540]: {"time":"2026-12-14T22:06:06.62882483+08:00","level":"INFO","msg":"Account verification completed","event":"runtime.message","source":"<ACCOUNT>","stage":{"name":"Account verification","state":"completed"},"duration":"2m4.269s"}
Dec 14 22:06:23 <HOSTNAME> aistudio2api[2903540]: {"time":"2026-12-14T22:06:23.587082369+08:00","level":"INFO","msg":"Account renewed by paired computer","event":"runtime.message","source":"<ACCOUNT>"}
```

说明：22:04:02 起用户改用另一部手机扫描 `http://127.0.0.1:2048/?tab=accounts` 的二维码，于 22:06:06 通过。

### 3. Windows 续签客户端状态

`manage.ps1 -Action Status` 输出：

```json
{"running":true,"installed":true,"paired":true}
```

`%LOCALAPPDATA%\AIStudio2API-Pairing\runtime\renewal.log` 末尾两行：

```text
保持此窗口打开，本机按时为这些账户续签
2026-12-14 22:06:23 账户 <ACCOUNT> 已续签，下次续签 23:46:22
```

## 二、账户模型清单与 `/v1beta/models` 口径差异

### 1. `/api/accounts` 非敏感元数据

```text
id: <ACCOUNT>
enabled: True
state: ready
proxy: ""
egress: http://127.0.0.1:7897
locale: zh-HK
timezone: Asia/Hong_Kong
benefit_tier: Pro
message: ""
added_at: 2026-12-09T14:11:29.022626746Z
pairing_renewed_at: 2026-12-14T14:06:23.586832715Z
active_requests: 0
models: 53
callable_models: 49
```

- **列出但不在 `callable_models`（4 个）：** `antigravity-preview-09-2026`、`gemini-4-carbon`、`gemini-4-carbon-build`、`genie-4`
- **`callable_models` 中的 `-build` 变体（5 个）：** `gemini-4-hydrogen-build`、`gemini-4-neon-build`、`gemini-3.5-flash-lite-build`、`gemini-flash-latest-build`、`gemini-flash-lite-latest-build`
- **`callable_models` 其余 44 个按能力分组：**
  - Gemini 4 旗舰（3）：`gemini-4-hydrogen`、`gemini-4-neon`、`gemini-4-argon`
  - Gemini 3.x 对话（6）：`gemini-3.8-flash`、`gemini-3.6-flash`、`gemini-3.5-flash-lite`、`gemini-3.1-pro-preview`、`gemini-3.1-flash-lite`、`gemini-3-flash-preview`
  - 最新别名（3）：`gemini-pro-latest`、`gemini-flash-latest`、`gemini-flash-lite-latest`
  - Gemma 开源（2）：`gemma-4-26b-a4b-it`、`gemma-4-31b-it`
  - 专用文本（5）：`deep-research-preview-04-2026`、`deep-research-max-preview-04-2026`、`gemini-robotics-er-2-preview`、`gemini-omni-1.2-flash`、`gemini-decision-1`
  - 图像（6）：`gemini-nano-banana-3`、`gemini-nano-banana-2.1`、`gemini-3.1-flash-image`、`gemini-3.1-flash-lite-image`、`gemini-3-pro-image`、`gemini-2.5-flash-image`
  - 语音合成（5）：`gemini-3.8-flash-tts`、`gemini-3.8-flash-lite-tts`、`gemini-3.1-flash-tts-preview`、`gemini-2.5-pro-preview-tts`、`gemini-2.5-flash-preview-tts`
  - 转写（4）：`gemini-transcribe-1`、`gemini-3.5-transcribe`、`gemini-transcribe-live-1`、`gemini-3.5-transcribe-live`
  - 实时对话（7）：`gemini-4-live`、`gemini-4-live-translate`、`gemini-3.8-live`、`gemini-3.8-live-extended-thinking`、`gemini-3.5-live-translate-preview`、`gemini-3.1-flash-live-preview`、`gemini-robotics-er-2-streaming-preview`
  - 音乐（3）：`lyria-3.5`、`lyria-3-pro-preview`、`lyria-3-clip-preview`

（校验：`3 + 6 + 3 + 2 + 5 + 6 + 5 + 4 + 7 + 3 = 44`，加 5 个 `-build` 为 `49`，再加 4 个不可调用为 `53`；`generateContent` 通用文本对话模型为 `3 + 6 + 3 + 2 = 14` 个。）

### 2. `/v1beta/models?pageSize=200`（共 67 项 = 45 基础 + 22 `-search` 变体）

- 由于 `BUILD_CHAT_MODELS=false`，5 个 `-build` 变体未暴露在 `/v1beta/models` 中。
- 44 个非 `-build` 可调用模型加上 `gemini-4-carbon` 构成 45 个基础模型，另有 22 个 `-search` 变体（描述均包含 `Automatically enables Google Search`）。
- 关键元数据样本：
  - `gemini-4-hydrogen`：`channels=['playground']`、`accessModes=None`、`paid=None`、`in 1048576 out 65536`
  - `gemini-4-neon`：`channels=['playground']`、`accessModes=[1, 3]`、`paid=True`、`in 1048576 out 65536`
  - `gemini-4-argon`：`channels=['playground']`、`accessModes=[1, 3]`、`paid=True`、`in 1048576 out 32768`
  - `gemini-4-carbon`：`channels=None`、`accessModes=[1, 4]`、`paid=True`、`in 1048576 out 32768`（未在账户 `callable_models` 内）
  - `gemini-3.8-flash`：`channels=['playground']`、`accessModes=None`、`paid=None`、`supportedGenerationMethods=['generateContent', 'countTokens', 'createCachedContent']`
  - `gemma-4-31b-it`：`channels=['playground']`、`accessModes=None`、`paid=None`、`in 262144 out 32768`
  - `gemini-decision-1`：`supportedGenerationMethods=['createDecision']`、`in 262144 out 1`
  - 7 个 live 模型（含 `gemini-transcribe-live-1` 与 `gemini-3.5-transcribe-live` 共 9 个流式/实时条目）：`supportedGenerationMethods=['bidiGenerateContent']`

## 三、真实生成请求与多模型冒烟实测

### 1. 1-token 对照（`gemini-4-hydrogen:generateContent`）

- 无 key 请求（仅测试缺凭据报错）：`HTTP 403`

```json
{"error":{"code":403,"message":"Method doesn't allow unregistered callers (callers without established identity). Please use API Key or other form of API consumer identity to call this API.","status":"PERMISSION_DENIED"}}
```

- 运行时加载 `~/.omp/agent/.env` 中的 `AISTUDIO2API_KEY`（请求 `"Reply with the single word: ok"`，`maxOutputTokens: 16`）：`HTTP 200`

```json
{"candidates":[{"finishReason":"MAX_TOKENS","index":0}],"usageMetadata":{"promptTokenCount":41,"totalTokenCount":57,"promptTokensDetails":[{"modality":"TEXT","tokenCount":41}],"thoughtsTokenCount":16},"modelVersion":"gemini-4-hydrogen"}
```

测后账户状态：`{'state': 'ready', 'message': '', 'enabled': True}`。

### 2. 八个对话模型冒烟测试

Prompt：`"Two quick questions, answer each on one line: (1) What is 17*23? (2) What is the capital of Australia?"`，`maxOutputTokens: 1024`。

```text
gemini-4-hydrogen          200   3.9s finish=STOP out=13 think=237 :: '(1) 391 | (2) Canberra'
gemini-4-neon              200   4.2s finish=STOP out=13 think=196 :: '(1) 391 | (2) Canberra'
gemini-4-argon             200   9.3s finish=STOP out=13 think=0 :: '(1) 391 | (2) Canberra'
gemini-3.8-flash           200   5.6s finish=STOP out=12 think=234 :: '(1) 391 | (2) Canberra'
gemini-3.6-flash           200   4.4s finish=STOP out=11 think=304 :: '(1) 391 | (2) Canberra'
gemini-3.1-pro-preview     200   6.7s finish=STOP out=12 think=395 :: '(1) 391 | (2) Canberra'
gemini-3-flash-preview     200   3.7s finish=STOP out=12 think=147 :: '(1) 391 | (2) Canberra'
gemma-4-31b-it             200   6.0s finish=STOP out=6 think=119 :: '391 | Canberra'
account after: {'state': 'ready', 'message': ''}
```

## 四、OMP `models.yml` 接入现状核对

读取 `~/.omp/agent/models.yml`（仅提取非敏感字段）：

```text
aistudio-local baseUrl: http://127.0.0.1:2048/v1beta api: google-generative-ai
  model: gemini-4-neon
  model: gemini-4-hydrogen
```

`gemini-4-argon` 尚未配置进 `aistudio-local`。
