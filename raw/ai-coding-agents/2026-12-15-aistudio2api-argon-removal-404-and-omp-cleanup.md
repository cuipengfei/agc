# AIStudio2API gemini-4-argon 下架 404 排查、目录缓存残留与 OMP 配置清理

> Source: 本机 http://127.0.0.1:2048/ 面板日志、/api/status、/api/models、/api/accounts、/home/<USER>/code-inside/aistudio2api/runtime/logs/aistudio2api.log、requests.db；https://github.com/Mag1cFall/AIStudio2API/issues/414；https://github.com/Mag1cFall/AIStudio2API/issues/408；本机 omp models aistudio-local 与 ./sync.py status 验收输出
> Collected: 2026-12-15
> Published: 2026-12-15

## 1. 本机服务启动与代理超时日志（2026-12-15 19:26–19:31 +08:00）

服务版本 `AIStudio2API v0.4.0`，监听 `http://127.0.0.1:2048`，配置出口代理 `http://127.0.0.1:7897`，WAA 后端为 Camoufox。账号标识已脱敏为 `<USER_EMAIL>`。

- `19:26:16`：管理服务与生成服务启动完成，生成服务加载本地缓存模型 `53` 个，目标 Worker `0/1`。
- `19:26:16` 与 `19:26:23`：两次 WAA Worker 启动均卡在第 `5/7` 步（载入 AI Studio）失败，分别耗时 `6.525s` 与 `4.844s`，报错 `代理不可达 127.0.0.1:7897: dial tcp 127.0.0.1:7897: i/o timeout`。
- `19:26:23`：`模型目录后台同步完成`（面板英文 `Model catalog background sync completed From cache 1 Synced 0 With models 0 Models 53 Accounts to retry 0`），因代理不可达未同步到线上新目录，直接沿用本地旧缓存的 `53` 个模型。
- `19:26:28`：`WAA Worker 预热失败`（`Proxy unreachable 127.0.0.1:7897`）。
- `19:31:28`：`账户由配对电脑续签`（`Account renewed by paired computer`）。

## 2. gemini-4-argon 连续 404 与 gemini-4-neon 200 对照（2026-12-14 vs 2026-12-15）

### 2026-12-14 基线（`aistudio2api.log` 第 2272–2277 行与 `requests.db`）

- `2026-12-14 23:20:34`：`<USER_EMAIL>` 经 `playground` 通道调用 `POST /v1beta/models/gemini-4-argon:streamGenerateContent`，参数 `max_output_tokens: "32768"`、`thinking: "预算16384"`，返回 HTTP `200`（`completed`），耗时 `24429ms`，`input_tokens=113909`、`reasoning_tokens=109`、`reply_tokens=84`。当晚 `23:13`–`23:20` 共 6 次 `gemini-4-argon` 请求全部返回 HTTP `200`。

### 2026-12-15 故障窗口与对照组（`aistudio2api.log` 与 `requests.db`）

- `19:50:29`：首个 `POST /v1beta/models/gemini-4-argon:streamGenerateContent`（参数相同：`max_output_tokens: "32768"`、`thinking: "预算16384"`、`input_messages: 27`、`input_text_chars: 152888`）进来时代理已恢复，触发 Camoufox WAA Worker 冷启动，耗时 `23.567s` 完成 `7/7` 步就绪（`page_model: gemini-4-hydrogen`）。随后请求发往上游，于 `19:50:54` 失败，总耗时 `25721ms`（排队 `23638ms`，`proof_ms: 545ms`），返回 HTTP `502`，错误 `AI Studio GenerateContent 返回 HTTP 404、协议错误码 5: Requested entity was not found.`。
- `19:50:55`–`19:51:26`：随后客户端继续重试 `11` 次相同 `gemini-4-argon` 请求（累计 `12` 次），因 Worker 已就绪，每次耗时 `1243ms`–`2010ms`（WAA 证明 `682ms`–`813ms`，其中 `compute_ms` 为 `2`–`7ms`），全部返回 HTTP `502` 与相同上游错误 `AI Studio GenerateContent returned HTTP 404, protocol error code 5: Requested entity was not found.`。
- `19:51:45`：同账号 `<USER_EMAIL>` 切换至 `POST /v1beta/models/gemini-4-neon:streamGenerateContent`（`playground` 通道、`max_output_tokens: "65536"`、`thinking: "high"`），于 `19:52:17` 返回 HTTP `200`（`completed`），耗时 `31729ms`，输出 `2,897` tokens（`reasoning_tokens=1793`、`reply_tokens=1104`，平均速度 `105.5 tokens/s`，首字 `4.8s`）。
- `19:58:06`–`19:58:57`：同一会话继续发出的 `5` 次 `gemini-4-neon` 流式请求全部返回 HTTP `200`（`state: tool_calls`，`cached_tokens` 命中 `73,955`–`96,316`）。
- `19:58:17` 实测 `GET /api/status` 返回 `state: RUNNING`、`accounts: {total: 1, ready: 1, cooldown: 0, auth_required: 0}`；`GET /api/cooldowns` 返回空数组；`GET /api/models` 仍列出缓存中的 `gemini-4-argon`（`channels: ["playground"]`、`access_modes: [1, 3]`、`paid: true`、`deprecated: null`、`hidden: null`）。本次未手动触发 Model catalog 刷新。

## 3. 上游仓库 Mag1cFall/AIStudio2API 确认（GitHub Issues）

- **Issue #414**（https://github.com/Mag1cFall/AIStudio2API/issues/414 ，创建于 `2026-12-15T01:46:04Z`，标题 `gemini-4-argon是崩了吗`，状态 `closed`）：
  - 提报正文：`Requested entity was not found. 一直报这个错误`
  - 作者 `Mag1cFall` 于 `2026-12-15T03:05:03Z` 回复：`Argon在今天下架了`
- **Issue #408**（https://github.com/Mag1cFall/AIStudio2API/issues/408 ，创建于 `2026-12-13T12:11:50Z`，标题 `关于 Gemini 4Argon（4a）下架后的调用问题`，状态 `closed`）：
  - 提问者询问 `4a` 在 15 日被官方下架后继续调用原模型 ID 的行为，以及是否会自动转接至 `4C`。
  - 作者 `Mag1cFall` 于 `2026-12-13T22:24:58Z` 回复：`届时会自动消失，因为取的是动态模型列表。或者小概率AIStudio仍然保留gemini-4-argon能调用，但是自动route到carbon，那也是官网行为，我们会原样转发`；并备注：`所以以后只在Vertex或者GCP能用了，至少目前其官方文档标注的Deprecated日期是2027-10-13`（本会话未直接核验 Google Vertex/GCP 官方文档原文）。

## 4. 本机 OMP 配置清理与同步验收（2026-12-15）

- 从本机 `~/.omp/agent/models.yml` 与仓库副本 `omp/agent/models.yml` 的 `aistudio-local` 节删除 `gemini-4-argon` 条目（12 行），`copilot-api-chat` 下的 `gemini-4-argon` 保留不变。
- `omp models aistudio-local` 验收输出：`aistudio-local (2)`，仅余 `gemini-4-hydrogen`（`1M` / `66K` / `minimal,low,medium,high` / `yes`）与 `gemini-4-neon`（`1M` / `66K` / `minimal,low,medium,high` / `yes`）。
- `./sync.py status` 显示 `pull: unchanged: omp-models: /home/<USER>/code-inside/agc/omp/agent/models.yml`；`git diff omp/agent/models.yml` 为纯删除 12 行，`git diff --check` 无告警。
