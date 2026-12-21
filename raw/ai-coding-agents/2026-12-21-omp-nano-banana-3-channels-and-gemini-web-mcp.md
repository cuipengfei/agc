# 本机 OMP 19.8.6 接入 Nano Banana 3 三通道与 gemini-web MCP 实测记录

> Source: 本机只读核查与端到端生图冒烟（OMP 19.8.6、`aistudio2api.service` v0.4.1、`gemini-web2api.service` v4.37.0）
> Collected: 2026-12-21
> Published: Unknown

注：全部输出已脱敏，未读取或记录任何真实 API key、Bearer token 或 Cookie 字面值。

## 1. 凭据存储核查（`agent.db` vs `auth.db` 与 shell 变量）

- `/home/cpf/.omp/agent/auth.db` 的 `auth_credentials` 表：`0 rows`。
- `/home/cpf/.omp/agent/agent.db` 的 `auth_credentials` 表：`11 rows`（只查元数据列 `id, provider, credential_type, disabled_cause, created_at, updated_at`，未读 `data` 列）：
  - `id=11 provider=google type=api_key disabled=None created=1796221751 updated=1796221751`（对应 `2026-12-02` 登录记录）。
  - 同表另含 `kimi-code`、`deepseek`、`openrouter`、`tavily`、`nvidia`、`mcp_oauth:profile:default:https://agents.stackoverflow.com/mcp`、`opencode-zen`、`kiro`（disabled: 401）、`antigravity-cli`、`stencil`。
- 环境变量检查（仅输出存在性、长度与前缀布尔值）：
  - 当前进程环境：`GEMINI_API_KEY` 未设、`GOOGLE_API_KEY` 未设。
  - `/home/cpf/.omp/agent/.env`：无 `GEMINI_API_KEY`（键名含 `OPENCODE_API_KEY`、`TYPESAFE_API_KEY`、`AISTUDIO2API_KEY`、`GEMINI_WEB2API_KEY` 等）。
  - `/home/cpf/.bashrc` 与 `/home/cpf/.zshrc`：两处均导出了相同的 `GEMINI_API_KEY`，`len=5`、`prefix_AIza=False`；请求 `GET https://generativelanguage.googleapis.com/v1beta/models/gemini-nano-banana-3` 返回 HTTP `400`、`API_KEY_INVALID`（`API key not valid. Please pass a valid API key.`）。

## 2. `aistudio-local` 新增 `kind: image` 模型与 OMP 识别

在 `/home/cpf/.omp/agent/models.yml` 的 `providers.aistudio-local.models` 下追加：

```yaml
      - id: gemini-nano-banana-3
        name: Gemini Nano Banana 3 (AI Studio)
        kind: image
        input:
          - text
          - image
```

`omp models --kind image` 输出确认识别：

```text
aistudio-local (1)
gemini-nano-banana-3 | context: 131K | max-out: 66K | thinking: - | images: yes | audio: no
```

注：`omp models aistudio-local` 默认仅显示 3 个对话模型（`gemini-4-hydrogen`、`gemini-4-neon`、`gemini-helium`），`kind: image` 模型不在 chat scope。

## 3. `gemini-web2api-go` 同端口 `/mcp` 实测（`gemini-search-mcp` 4.37.0）

- 端点：`http://127.0.0.1:8083/mcp`（Streamable HTTP）
- 无鉴权请求：`POST /mcp` 返回 HTTP `401`，错误信息：`Invalid API key. Set Authorization: Bearer <key>, x-api-key or x-goog-api-key header.`
- 鉴权头实测（密钥从 `/home/cpf/.omp/agent/.env` 的 `GEMINI_WEB2API_KEY` 在内存读取，未打印）：
  - `Authorization: Bearer <REDACTED>` → HTTP `200`
  - `x-api-key: <REDACTED>` → HTTP `200`
  - `x-goog-api-key: <REDACTED>` → HTTP `200`
- `initialize` 返回（协议 `2025-03-26`，HTTP `200`，`has_session_id: False`）：
  ```json
  {
    "capabilities": { "tools": {} },
    "protocolVersion": "2025-03-26",
    "serverInfo": { "name": "gemini-search-mcp", "version": "4.37.0" }
  }
  ```
- `tools/list` 返回 5 个工具（无 `resources`、无 `prompts`）：
  1. `web_search` — required: `query`（通过 Google Gemini 联网检索并返回带来源链接的综合回答）
  2. `generate_image` — required: `prompt`; optional: `image_urls`（`data:` 或 `http(s)` 参考图链接；Nano Banana 生图/编辑，图片直接附在结果里）
  3. `generate_music` — required: `prompt`（Lyria 生成约 30 秒音乐片段，音频附在结果里）
  4. `create_video_task` — required: `prompt`; optional: `input_reference`, `size`（`1280x720` 或 `720x1280`；Veo 视频任务，说明注明 `Needs a paid account.`）
  5. `get_video_status` — required: `id`; optional: `include_video`（完成后附带 MP4）
- 写入 `/home/cpf/.omp/agent/mcp.json`（脱敏形态）：
  ```json
  "gemini-web": {
    "type": "http",
    "url": "http://127.0.0.1:8083/mcp",
    "headers": { "Authorization": "Bearer <REDACTED>" },
    "headerPolicy": "origin-locked"
  }
  ```
- 验收：
  - `bun tools/agy-acp-diagnose/cli.ts mcp-status` 显示 `{"name":"gemini-web","type":"http","enabled":true}`。
  - 仓库 `src/agc_sync/policy.py` 的 `redact()` 实测返回 `redacted_count: 4`，`gemini-web.headers.Authorization` 变为 `"Bearer <REDACTED>"`。

## 4. 三条生图通道端到端冒烟实测

| 通道 | 调用 | 耗时 | 产物路径与大小 |
| --- | --- | --- | --- |
| `google`（官方 API，`agent.db` `id=11`） | `generate_image --model google/gemini-nano-banana-3 --aspect-ratio 1:1` | `8.26s` | `/tmp/omp-image-c11bc0b9f62eb6ed.jpg`（`174.3K`）、`/tmp/omp-image-cdcfad8af887f462.png`（`271.4K`） |
| `aistudio-local`（本机 `aistudio2api`） | `generate_image --model aistudio-local/gemini-nano-banana-3 --aspect-ratio 1:1` | `16.96s` | `/tmp/omp-image-e10691b7ad8395e9.jpg`（`1.9M`）、`/tmp/omp-image-22c808a9c1ee7e32.png`（`4.2M`） |
| `gemini-web` MCP（本机 `gemini-web2api-go`） | `gemini_web.generate_image({ prompt })` | 未单独计时 | `local://mcp/gemini_web.generate_image-15fcf9ec235ad040.jpg` |

三条结果均在 OMP 会话中直接内联显示（`terminal.showImages: true`、`tui.maxInlineImages: 8`）。

## 5. 未实测项

- 未实测 `gemini-web` MCP 其余 4 个工具（`web_search`、`generate_music`、`create_video_task`、`get_video_status`）。
- 未实测 `generate_image` 的 `--image-size`、参考图编辑、`aistudio2api` 长期风控影响。
- 未核查 Google 账户当前剩余 `$10` 赠金余额。
