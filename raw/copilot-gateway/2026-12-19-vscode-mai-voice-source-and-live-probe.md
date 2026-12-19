# GitHub Copilot 语音模型目录、VS Code MAI 源码链路与 falcon-caas 实测摘录

> Source: https://docs.github.com/en/copilot/reference/ai-models/supported-models
> Source: https://code.visualstudio.com/docs/configure/accessibility/voice
> Source: https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/voice-input
> Source: https://github.com/microsoft/vscode/issues/352392
> Source: https://github.com/microsoft/vscode/issues/342875
> Source: https://github.com/microsoft/vscode/issues/328799
> Source: https://github.com/microsoft/vscode/issues/334561
> Source: https://github.com/microsoft/vscode/issues/342796
> Source: https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/chat/browser/voiceClient/voiceEndpoint.ts
> Source: https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/chat/browser/voiceClient/voiceClientService.ts
> Source: https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/chat/browser/voiceClient/voiceSessionController.ts
> Source: https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/chat/common/voiceClient/voiceCloseCodes.ts
> Source: https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/chat/browser/speechToText/voiceCodeTranscriptionClient.ts
> Source: https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/chat/browser/speechToText/micButtonHovers.ts
> Source: 本机 copilot-api 仓库与 127.0.0.1:4140/v1/models 核查及 falcon-caas.mai.microsoft.com WebSocket 实测（2026-12-19，已脱敏）
> Collected: 2026-12-19
> Published: 2026-12-07 (issue #352392); 2026-12-19 (本机实测); 其他页面日期 Unknown

## 一、GitHub Copilot 模型目录与本机 `copilot-api` 现状

- GitHub Docs `supported-models`（2026-12-19 抓取）：共列出 24 个模型（GPT-5.3-Codex 至 GPT-6.3 Astra、Claude、Gemini 4 Carbon/Hydrogen/Helium/Neon、MAI Code、Kimi、Grok），全部为文本与代码模型，不含 GPT-Live、GPT-Transcribe、GPT-Realtime、Gemini Live 或 Gemini 3.5 Transcribe。
- 本机 `copilot-api` 网关 `http://127.0.0.1:4140/v1/models`（2026-12-19 快照）：返回 19 个条目（文本模型、图像、embedding 与决策模型），无任何语音/音频/转写模型。
- 本机 `/home/cpf/code-inside/copilot-api/src` 与 `packages` 核查：无任何 `falcon-caas.mai.microsoft.com` 或 Voice Mode 代理路由。
- VS Code 与 Copilot CLI 语音入口（官方文档 + issue #342875 / #352392）：
  - VS Code 桌面听写默认本地 `nemotron-3.5-asr-streaming-0.6b`（可切换 Whisper）；网页版走 `dictation.model: "mai"`；开启 `dictation.experimental.llmCleanup`（默认开启）后交由 Copilot 聊天模型（`auto`、`copilot-utility-small` 或 `gpt-5.6-luna`）清理标点与口癖。
  - Copilot CLI `/voice` 通过本地下载的模型在端侧转写，输入后可用 `/refine` 调聊天模型润色。
  - VS Code Hosted Voice Mode 官方文档写明：`Hosted Voice Mode requires an eligible individual GitHub Copilot plan and is not available with Copilot Business or Copilot Enterprise.`；issue #352392（2026-12-07）记录：`Hosted Voice Mode offers no choice of voice model, and BYOK is limited to OpenAI Live models.`。

## 二、`microsoft/vscode` 源码里的 MAI WebSocket 链路

- **实时语音会话（Hosted Voice Mode）**：`wss://falcon-caas.mai.microsoft.com/voice-code/api/v1/realtime/voice`（`voiceEndpoint.ts`、`voiceClientService.ts`）。
  - 双向职责：上行 16kHz PCM16 麦克风音频流，返回 `speech_started`、`barge_in`、`transcription`、`turn_auto_ended` 与 `tool_call`；下行在客户端发 `request_narration` 或服务端主动播报时返回 `narration_ack` 与 `audio_response`（24kHz 16-bit 单声道 WAV + 播报文本），支持 `set_voice` 切音色。
- **云端实时听写（`dictation.model: "mai"`）**：`wss://falcon-caas.mai.microsoft.com/voice-code/api/v1/realtime/transcription`（`voiceCodeTranscriptionClient.ts`）。
  - 单向职责：客户端发 `ptt_start`、`ptt_audio_chunk`（16kHz PCM16）、`ptt_end`，服务端仅处理并返回 `pong`、`session_init`、`transcription`、`error` 四种帧，无音频输出（`session_init` 中的 `audio_codec: "wav"` 为共用握手字段）。
- **鉴权方式**：WebSocket URL `?token=` 直接传 GitHub OAuth token（`ghu_` 前缀），不经 `/copilot_internal/v2/token` 换取 Copilot token。
- **客户端门槛与闭源服务端码表**：
  - `voiceSessionController.ts`（第 76–81 行 `isVoiceEntitled`）联合 `agentsVoice.ts` 与 `chatEntitlementService.ts`（`AGENTS_VOICE_ENTITLED` / `isProUser`）在前端拦截 Business、Enterprise、Free 及无有效个人订阅的账号。
  - `voiceCloseCodes.ts` 注释写明：`Close codes mirrored from voice_code/core/close_codes.py.`，定义了 `4001`（未登录）、`4003`（Forbidden，客户端标 `fatal` 不重试）、`4008`（会话被顶掉）、`4029`（ServerBusy）、`4500`（内部错误）、`4503`（鉴权不可用）。
  - `micButtonHovers.ts` 与 issue #328799 仅说明背后为 MAI 语音模型，未公开具体模型版本或 checkpoint。
  - 已知社区问题：issue #334561 报告 Voice Mode 回复断续；issue #342796 报告云端 `mai` 听写偶发 `Final transcription failed`（已关闭）。

## 三、2026-12-19 `falcon-caas.mai.microsoft.com` 双端点实测（已脱敏）

测试在 WSL2 环境内存处理凭据、不打印 token；账号以 `<ACCOUNT_BUSINESS>`（运行中 Business 席位）与 `<ACCOUNT_EXPIRED_INDIVIDUAL>`（个人 Copilot 订阅已结束）代称：

- **账号前置状态核查**：
  - `<ACCOUNT_EXPIRED_INDIVIDUAL>`：`GET https://api.github.com/user` 返回 HTTP 200（GitHub OAuth `ghu_` token 本身有效）；`GET https://api.github.com/copilot_internal/user` 返回 HTTP 200，`copilot_plan: "individual"`、`access_type_sku: "subscription_ended"`、`chat_enabled: false`、无 `quota_snapshots`；`GET https://api.github.com/copilot_internal/v2/token` 返回 HTTP 403（`"Your subscription has ended"`）。
  - `<ACCOUNT_BUSINESS>`：探测前后查询 `/copilot_internal/user`，`quota_snapshots.premium_interactions` 数值未变化，但两次响应 `timestamp_utc` 停在同一时刻（`2026-12-19T14:00:33.164Z`），说明该快照非实时刷新。
- **基线与双端点连通结果**：
  - 无效 token 对照：1068ms 后被服务端以 `4001 Sign in to GitHub to use Voice Mode` 关闭；传换出的有效 Copilot token 给 `?token=` 同样约 1 秒后被 `4001` 关闭。
  - 初轮探测：`<ACCOUNT_BUSINESS>` 在 `/realtime/voice` 收到 `session_init`（`wav`）→ `narration_ack`（`accepted`）→ 首块 TTS `metric_tts_first_chunk: 1463` ms，返回 2 块共 67,821 字节音频及文本 `"The build succeeded."`；`<ACCOUNT_EXPIRED_INDIVIDUAL>` 首块 TTS `1553` ms，返回 2 块共 279,405 字节音频及文本 `"The build succeeded. Everything is idle now and ready for you."`；两账号在 `/realtime/transcription` 发送 0.25 秒静音 PCM16 均返回 `transcription`（`status: "final"`）。
  - 人声环回实测：先由 `/realtime/voice` 对 `"Please check the git status."` 合成 24kHz 16-bit 单声道 WAV（124,608 字节，2596ms，播报文本 `"I’ll have the coding agent check the git status."`），重采样为 16kHz 单声道 PCM16 后分别送回两个端点，`<ACCOUNT_BUSINESS>` 与 `<ACCOUNT_EXPIRED_INDIVIDUAL>` 全部跑通：`/realtime/transcription` 完整识别出 `"I'll have the coding agent check the git status."`（`status: "final"`）；`/realtime/voice` 理解意图并返回 `tool_call: get_session_info`。
- **HTTP 101 响应头与全量帧字段（无任何计费/额度字段）**：
  - 两个端点的 HTTP 101 Upgrade 响应头一致，仅含：`date`、`connection: upgrade`、`upgrade: websocket`、`sec-websocket-accept`、`strict-transport-security`、`x-azure-ref`、`x-cache: CONFIG_NOCACHE`；无 `x-ratelimit-*`、`x-quota-*`、`x-cost-*`。
  - `/realtime/voice` 帧字段：`session_init`（`type`、`session_id`、`audio_codec`）、`narration_ack`（`type`、`narration_id`、`coding_session_id`、`disposition`）、`metric`（`type`、`name: "metric_tts_first_chunk"`、`value_ms`）、`audio_response`（`type`、`audio`、`sample_rate`、`is_first_chunk`、`is_final`、`codec`、`coding_session_id`、`transcript`、`narration_id`）、`tool_call`（`type`、`call_id`、`name`、`args`）。
  - `/realtime/transcription` 帧字段：`session_init`（`type`、`session_id`、`audio_codec`）、`transcription`（`type`、`text`、`status`、`committed`、`turn_id`、`revision`）。
  - `voiceClientService.ts` 与 `voiceCodeTranscriptionClient.ts` 解析器中亦无 `cost`、`credit`、`quota`、`usage`、`billing` 字段。
- **未验证边界**：未测试从未开通过 Copilot 的全新 GitHub 账号是否会触发服务端 `4003`。
