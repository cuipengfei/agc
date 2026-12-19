# VS Code 托管语音的 MAI 端点（falcon-caas）与 Copilot 边界

> Sources: GitHub Docs, Unknown; VS Code Docs, Unknown; microsoft/vscode Source & Issues, 2026-12-07 至 2026-12-19; 本机 copilot-api 核查与 falcon-caas 实测, 2026-12-19; Artificial Analysis / Speko, 2026-10 至 2026-12; GitHub sglwsjxh/stt-input, Unknown
> Raw: [GitHub Copilot 语音模型目录、VS Code MAI 源码链路与 falcon-caas 实测摘录](../../raw/copilot-gateway/2026-12-19-vscode-mai-voice-source-and-live-probe.md); [falcon-caas 第三方生态、中英文环回实测与 MAI 语音模型榜单摘录](../../raw/copilot-gateway/2026-12-19-mai-voice-third-party-and-benchmarks.md); [GitHub Copilot computer use 与 VS Code Voice Mode 摘录](../../raw/ai-coding-agents/2026-12-19-copilot-computer-use-and-voice-mode.md)
> Updated: 2026-12-19

## Overview

GitHub Copilot 的模型目录里没有任何语音/转写模型，但 VS Code 的托管语音功能另走 Microsoft AI（MAI）的 WebSocket 服务 `falcon-caas.mai.microsoft.com`，用 GitHub OAuth `ghu_` token 鉴权。本机 `copilot-api` 不转发这条链路；VS Code 前端按 Copilot 计划拦截 Business、Enterprise、Free 与过期个人订阅，而 2026-12-19 直连后端实测显示服务端只校验 GitHub 登录态，语音层本身不扣 Copilot credits，响应头与帧中无任何计费字段。对 `falcon-caas` 的质量判断要分三层：端点实测、家族级归属、商用榜单参照。

## 一、GitHub Copilot 模型目录与 `copilot-api` 边界

- GitHub Docs `supported-models`（2026-12-19）：24 个模型全部为文本与代码模型，无 GPT-Live、GPT-Transcribe、GPT-Realtime、Gemini Live 或 Gemini 3.5 Transcribe。
- 本机 `http://127.0.0.1:4140/v1/models`（2026-12-19）：19 个条目，无语音相关项。
- 本机 `/home/cpf/code-inside/copilot-api` 源码：无 `falcon-caas.mai.microsoft.com` 或 Voice Mode 代理路由，仅处理常规 Copilot CAPI 请求。
- Copilot 自身语音入口走别的通道：
  - VS Code 桌面听写默认本地 `nemotron-3.5-asr-streaming-0.6b`（可切 Whisper）；网页版走 `dictation.model: "mai"`；`dictation.experimental.llmCleanup` 默认开启，转写文本交给 Copilot 聊天模型（`auto`、`copilot-utility-small` 或 `gpt-5.6-luna`）清理标点口癖。
  - Copilot CLI `/voice` 端侧转写，`/refine` 调聊天模型润色。
  - VS Code Hosted Voice Mode 官方文档：`Hosted Voice Mode requires an eligible individual GitHub Copilot plan and is not available with Copilot Business or Copilot Enterprise.`；BYOK 选项填 `agents.voice.useBYOKVoiceModel` 走自己的 OpenAI key + WebRTC（PR #339150），可用条件为组织允许 client BYOK。
  - 托管版无可选语音模型：issue #352392（2026-12-07）记载 `Hosted Voice Mode offers no choice of voice model, and BYOK is limited to OpenAI Live models.`。

## 二、`falcon-caas` 双端点协议与职责

| 端点 | 语音输入 | 语音输出 | 协议要点 |
|---|---|---|---|
| `/voice-code/api/v1/realtime/transcription`（`dictation.model: "mai"`） | 有：`ptt_start`、`ptt_audio_chunk`（16kHz PCM16）、`ptt_end` → `transcription` | 无：仅处理 `pong`、`session_init`、`transcription`、`error` 四类帧（`audio_codec: "wav"` 为共用握手字段） | 单向听写 |
| `/voice-code/api/v1/realtime/voice`（Hosted Voice Mode） | 有：上行 16kHz PCM16 流 → `speech_started`、`barge_in`、`transcription`、`turn_auto_ended`、`tool_call` | 有：`request_narration` 或服务端主动播报 → `narration_ack`、`audio_response`（24kHz 16-bit 单声道 WAV + 播报文本），支持 `set_voice` | 双向语音会话，可委派 coding session |

- **鉴权**：WebSocket URL `?token=` 直接传 GitHub OAuth token（`ghu_`），不是 `/copilot_internal/v2/token` 换出的 Copilot token。
- **模型归属**：`micButtonHovers.ts` 与 issue #328799 只说明是 MAI 语音模型，微软未公开 `falcon-caas` 线上绑定的 checkpoint。
- **闭源服务端码表**：`voiceCloseCodes.ts` 注释 `Close codes mirrored from voice_code/core/close_codes.py.`，定义 `4001`（未登录）、`4003`（Forbidden，客户端标 `fatal`）、`4008`（会话被顶掉）、`4029`（ServerBusy）、`4500`（内部错误）、`4503`（鉴权不可用）。
- **已知社区问题**：issue #334561 报告 Voice Mode 回复断续；issue #342796 报告云端 `mai` 听写偶发 `Final transcription failed`（已关闭）。

## 三、鉴权、前端拦截与计费边界（2026-12-19 实测）

- **无效 token 与 Copilot token 均被拒**：无效 token 1068ms 后以 `4001 Sign in to GitHub to use Voice Mode` 关闭；传换出的有效 Copilot token 给 `?token=` 同样约 1 秒后被 `4001` 关闭。
- **后端放行 Business 与订阅已结束的个人账号**：
  - `<ACCOUNT_BUSINESS>` 与 `<ACCOUNT_EXPIRED_INDIVIDUAL>` 在 `/realtime/voice` 均跑通 `session_init` → `narration_ack` → TTS（首块 `metric_tts_first_chunk` 分别为 1463ms、1553ms，返回文本 `"The build succeeded."` 与 `"The build succeeded. Everything is idle now and ready for you."`）；在 `/realtime/transcription` 均返回 `transcription`（`status: "final"`）。
  - 人声环回：先合成 24kHz WAV（124,608 字节，2596ms，播报文本 `"I’ll have the coding agent check the git status."`），重采样为 16kHz 单声道 PCM16 后送回两端点，两账号均跑通 `/realtime/transcription` 完整识别与 `/realtime/voice` 的 `tool_call: get_session_info`。
- **过期账号含义**：`<ACCOUNT_EXPIRED_INDIVIDUAL>` 的 GitHub OAuth token 本身有效（`GET https://api.github.com/user` 返回 HTTP 200），但 Copilot 订阅已结束：`/copilot_internal/user` 返回 `copilot_plan: "individual"`、`access_type_sku: "subscription_ended"`、`chat_enabled: false`、无 `quota_snapshots`；`/copilot_internal/v2/token` 返回 HTTP 403（`"Your subscription has ended"`）。
- **前端 vs 后端**：`voiceSessionController.ts`（第 76–81 行 `isVoiceEntitled`）联合 `agentsVoice.ts` 与 `chatEntitlementService.ts`（`AGENTS_VOICE_ENTITLED` / `isProUser`）在前端拦截 Business、Enterprise、Free 及过期个人订阅；后端协议预留 `4003`，但对已测账号均未返回。**推断**：`falcon-caas` 当前只校验 GitHub 登录态；**未验证**：从未开通过 Copilot 的全新 GitHub 账号是否会触发 `4003`。
- **计费**：
  - 语音层本身不扣 Copilot premium requests。对照 `<ACCOUNT_BUSINESS>` 探测前后 `/copilot_internal/user` 快照数值未变，但 `timestamp_utc` 停在同一时刻（`2026-12-19T14:00:33.164Z`），非实时刷新，主要依据仍是无订阅账号可直接调通。
  - 响应头与帧内无计费字段：HTTP 101 Upgrade 头仅含 `date`、`connection: upgrade`、`upgrade: websocket`、`sec-websocket-accept`、`strict-transport-security`、`x-azure-ref`、`x-cache: CONFIG_NOCACHE`；全部 WebSocket 帧（`session_init`、`narration_ack`、`metric`、`audio_response`、`tool_call`、`transcription`）及客户端解析器中均无 `cost`、`credit`、`quota`、`usage`、`billing` 字段。
  - 在 VS Code 里使用时，下游两处仍走 Copilot 额度：Voice Mode 委派 coding agent 的编码模型调用，以及 `dictation.experimental.llmCleanup` 的聊天模型整理。

## 四、`falcon-caas` 的中英文表现与三层证据边界

### 2026-12-19 三组合成语音环回实测

| 用例 | `metric_tts_first_chunk` / `firstChunkWallMs` | `/realtime/transcription` 终态输出 | `finalizeMs` |
|---|---|---|---|
| `en_tech`（OAuth2/PKCE/Kubernetes/OIDC） | 1679ms / 3212ms | `The OAuth2 middleware in Auth.ts was refactored to support PKCE and Kubernetes OIDC tokens.` | 1142ms |
| `zh_pure`（纯中文） | 2662ms / 5160ms | `我已经收到，要帮你检查昨天的提交记录，找出数据库连接池超时的原因。` | 1139ms |
| `zh_en_mix`（`strictNullChecks` + `bun test`） | 1336ms / 4281ms | `现在进入空闲状态。这次任务是把strict null checks打开，然后跑一遍bun test，看哪些单测失败。` | 1431ms |

- 输出：`/realtime/voice` 返回 24kHz 16-bit 单声道 WAV，支持中文、英文与中英混说；会先经后端对话模型改写再合成播报，不是逐字朗读，客户端首块到达 3212–5160ms。
- 输入：常用工程词与中文原句准确；`strictNullChecks` 被断为空格分词，`auth.ts` 首字母大写；协议无自定义热词字段；本机跨区终态延迟 1139–1431ms。
- 局限：三组输入均为 MAI 自己合成的干净语音，未覆盖真实麦克风、环境噪声与真实口音，也未听辨中文音色自然度。

### 三层证据各归各位

1. **端点直接实测**：以上三组环回、TTS 延迟与中文输出能力，仅说明该端点在干净合成语音下的表现。
2. **家族级归属**：公开来源只到「背后是 MAI 语音模型」，无法确认 `falcon-caas` 是否部署了商用同款模型。
3. **商用 Foundry 榜单参照（同族参照，不是本端点分数）**：`MAI-Transcribe-2.5` AA 非流式 WER 1.88%（第 3）、`2-Streaming` 流式 WER 2.5%（第 1，语末 0.13s）；`MAI-Voice-2.1` 与 `MAI-Realtime-1` 未入独立盲测榜，旧代 `MAI-Voice-1` 排第 91（Elo 1028）；AA 榜上的 `Falcon 2 / 2.1` 属 Murf AI，与微软 MAI 无关。

## 五、第三方生态与接入边界

- 公开第三方客户端仅查到 `sglwsjxh/stt-input`（Rust，GPL-3.0，1 star，2026-11-05 更新）：Windows 按住右 Ctrl 采集 16kHz 单声道 PCM16，直连 `/realtime/transcription`，按 `src/stt.rs` 实现 `start_session` / `ptt_start` / `ptt_audio_chunk` / `ptt_end`；`src/auth.rs` 四级取 token（`STT_GITHUB_TOKEN` → 同目录 `token.json` → `gh auth token` → VS Code OAuth Client ID device flow）；未接 `/realtime/voice`。
- `andremjr/contentflow` 的 `mai-playground-browser` 插件仅把 `falcon-caas.mai.microsoft.com` 列入 `networkHosts` 白名单，无直连协议代码。
- 其余代码命中为 VS Code 派生 fork 继承的 `product.json` 与语音客户端文件；网页与主流社区无其他讨论。
- 风险：该端点归微软所有，协议已预留 `4003` / `4029`；个人脚本复用 VS Code 听写通道随时可能被限流或停用。

## See Also

- [Coding Agent 语音输入生态、主流入口模型与 Windows 听写选型](../ai-coding-agents/coding-agent-voice-models-and-dictation-landscape.md) — 主流 ASR/TTS/S2S 横向排序、Wispr Flow vs `Win+H` 与 Windows 选型
- [Skydive：实时计算机使用的模型、WebRTC 链路与 Copilot 边界](../openai-api/skydive-realtime-computer-use.md) — Copilot computer use 与 Voice Mode BYOK WebRTC 边界
- [OMP 原生语音架构、模型评测与 Windows Voice Access 对照](../omp/native-voice-and-windows-comparison.md) — OMP 本地/云端 STT 与离线 Windows Voice Access 对照
