# Gemini 网页池与 AI Studio 反代本机部署、OMP 端到端实测及设备验证门槛（2026-12-03）

> Source: WSL2 本机部署、systemd 服务状态、ss 监听核对、data/gemini.db 请求记录与 OMP 端到端实测；Google AI Studio 官方验证文档（https://aistudio.google.com/docs/verification 与 https://ai.google.dev/gemini-api/docs/verification）；Google AI Developers Forum 华为无 GMS 讨论帖（topic 198840、201176、201446）；Mag1cFall/AIStudio2API GitHub issues 检索
> Collected: 2026-12-03
> Published: Unknown

## 1. 本机部署与回环监听收紧

两套反代于 2026-12-03 部署在 WSL2 本机并注册为用户级 systemd 服务，部署路径与配置边界如下：

- **AIStudio2API（v0.3.16）**：下载 `aistudio2api-v0.3.16-linux-amd64.tar.gz` 解压至 `~/code-inside/aistudio2api`，通过 `~/.config/systemd/user/aistudio2api.service` 启动（`-open-ui=false`）。`.env` 权限 `0600`，配置 `LISTEN_ADDR=127.0.0.1:2048`、`PREVIEW_LISTEN_ADDR=127.0.0.1:2050`、`UPSTREAM_CHANNELS=playground`、`BUILD_CHAT_MODELS=false`、`WAA_BACKEND=spidermonkey`、`AUTO_START=true`、`ADMIN_AUTH_ENABLED=false`。`/v1beta/models` 返回 50 个模型且不含 `-build` 系列。
- **gemini-web2api-go（main 分支 0eafbdb，含 #121 解析修复）**：克隆并编译至 `~/code-inside/gemini-web2api-go`，通过 `~/.config/systemd/user/gemini-web2api.service` 启动。默认监听 `0.0.0.0:8083`，管理页与 API 经明文 HTTP 对局域网开放；核对 `internal/app/config.go` 后新增 `config.json`（`{"host": "127.0.0.1", "port": 8083}`）并在 service 中改为 `-config` 启动，经 `ss -tlnp` 核对仅监听 `127.0.0.1:8083`。`/v1/models` 返回 22 个模型（含 `gemini-4-neon`、`gemini-4-neon-thinking`、`gemini-4-hydrogen`、`gemini-4-hydrogen-thinking`、`gemini-4-carbon`、`gemini-4-argon`）。
- **WSL2 浏览器登录限制**：WSL2 下 `/tmp/.X11-unix` 权限为 `0777`（缺少 sticky bit），AIStudio2API 的「浏览器登录」调用 `Xvfb` 会报错，直接「粘贴 Cookie」可绕开该依赖。

## 2. OMP Provider 接入

- 两套服务的随机本地密钥写入 `~/.omp/agent/.env`（权限 `0600`），键名分别为 `AISTUDIO2API_KEY` 与 `GEMINI_WEB2API_KEY`。
- `~/.omp/agent/models.yml` 的 `providers:` 下新增两个自定义 provider：
  - `aistudio-local`：`baseUrl: http://127.0.0.1:2048/v1beta`，`api: google-generative-ai`，`apiKey: AISTUDIO2API_KEY`，挂 `gemini-4-neon` 与 `gemini-4-hydrogen`。
  - `gemini-web-local`：`baseUrl: http://127.0.0.1:8083/v1`，`api: openai-completions`，`apiKey: GEMINI_WEB2API_KEY`，挂 `gemini-4-neon` 与 `gemini-4-hydrogen`。
- 执行 `omp models` 实测识别出 `aistudio-local (2)` 与 `gemini-web-local (2)`。

## 3. WSL2 Clash Verge TUN 模式下的 unexpected EOF 记录

- 首次在 `http://127.0.0.1:2048/?tab=accounts` 导入账号时，AIStudio2API 报错：`Invalid account setting: Access AI Studio sign-in page: Get "https://aistudio.google.com/prompts/new_chat": unexpected EOF`；同批日志中访问 GitHub 检查更新亦出现 TLS `EOF`。
- 本机 Windows 侧 Clash Verge 运行 `gvisor` TUN 模式与 `sniffer`，`verge_mixed_port` 为 `7897`。
- 对照观测：直连 `curl`、Go 标准库与经 `http://127.0.0.1:7897` 的 `curl` 各连续 5 次请求 `https://aistudio.google.com/prompts/new_chat` 均返回 `HTTP/2 302`；未对照 mihomo 连接日志，因此「TUN 导致断流」属于待证推断而非已坐实因果。
- 处置结果：将 `PROXY=http://127.0.0.1:7897` 写入 `~/code-inside/aistudio2api/.env` 并重启服务，日志显示 `egress: "http://127.0.0.1:7897"`，随后重新粘贴 Cookie 导入账号成功。

## 4. OMP 端到端工具调用实测

### 4.1 gemini-web-local（端口 8083）

- 直测单工具调用（POST `/v1/chat/completions`，`gemini-4-neon`，`get_weather`）：HTTP 200，耗时 17.8 秒，返回有效 `tool_calls`。
- 精简工具 OMP 端到端闭环（`omp --no-session --tools read --model gemini-web-local/gemini-4-neon`，读取 `pull.sh` 第 1 行）：总耗时 66.2 秒，输出 `#!/usr/bin/env bash`。查询 `~/code-inside/gemini-web2api-go/data/gemini.db` 请求记录核实实际走了两轮：
  - 第 1 轮（`id=4`）：HTTP 200，输入 `155138` 字符，正文 `0` 字符（纯 `tool_calls`），耗时 23.5 秒。
  - 第 2 轮（`id=5`，26 秒后）：HTTP 200，输入 `155838` 字符（增加 `700` 字符为 `read` 调用与返回结果），正文 `19` 字符（`#!/usr/bin/env bash`），耗时 20.4 秒。
- 全量 OMP（加载全部 MCP 与 skills）单次请求体积达到 `222 KB`，超过 `gemini-web2api-go` 的 `128 KB` 内联上限，触发打包 `message.txt` 附件上传；第 1 轮（`id=1`）在 56.9 秒返回 HTTP 200 工具调用，第 2 轮被 60 秒命令超时截断。
- 边界：仅实测了单步 `read` 工具闭环，连续多步工具链（`#91`）与放宽超时后的全量 MCP 通过率尚未实测。

### 4.2 aistudio-local（端口 2048）

- OMP 首次真实请求已送达 `/v1beta/models/gemini-4-neon:streamGenerateContent`，上游直接返回 HTTP 503，要求访问 `https://aistudio.google.com/verify-account` 完成账号验证；`aistudio2api` 随即标记该账号受限，未跑通真实推理与工具调用。

## 5. AI Studio 账号验证门槛与无 GMS 手机边界

- 官方文档（https://aistudio.google.com/docs/verification ）原文要点：
  - 账号因异常活动触发验证时，需在已登录受影响 Google 账号的浏览器打开 `aistudio.google.com/verify-account`，点击 `Verify device` 并用受支持的 Android 手机或 iPhone 相机扫描二维码。
  - 限制条款：`Each mobile device can verify a limited number of projects or accounts within a rolling period.`；`Verification requires a supported Android phone or iPhone and does not support SMS, voice calls, or hardware security keys.`
  - 替代方案：`If you prefer not to verify your account, set up billing and use a paid tier API key in Google AI Studio instead.`；在同一未验证项目里新建 API key 不能绕过验证。
- Google AI Developers Forum 官方回复与华为无 GMS 案例：
  - https://discuss.ai.google.dev/t/request-for-alternative-account-verification-or-manual-review-for-ai-studio-access/198840 ：官方回复明确要求实体 Android 手机（未 root、bootloader 锁定、已更新 Google Play Services）或 iOS 16.4 及以上且开启 App Clips 的 iPhone；不支持短信、语音或音视频验证，无兼容手机时只能绑定账单改用付费层 Gemini API key。
  - https://discuss.ai.google.dev/t/unable-to-complete-verify-your-account-on-ai-studio-huawei-phone-without-google-play-services/201176 ：无原生 GMS / Play Integrity 的华为手机扫码会直接跳转通用 reCAPTCHA 帮助页，无法触发验证。
  - https://discuss.ai.google.dev/t/updated-account-verification-stuck-on-doesnt-meet-device-security-requirements-huawei-device-with-latest-google-play-services/201446 ：即便安装了最新 Google Play Services，华为设备仍报错 `doesn't meet device security requirements`。
- AIStudio2API 仓库检索 `"verify-account" OR "verify your account" OR "验证" repo:Mag1cFall/AIStudio2API` 返回 10 条 issue（含 `#137`、`#181`、`#193`、`#329`、`#331`），均为同类扫码验证或验证后权限问题。
