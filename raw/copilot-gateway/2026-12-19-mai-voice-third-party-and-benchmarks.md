# falcon-caas 第三方生态、中英文环回实测与 MAI 语音模型榜单摘录

> Source: https://github.com/sglwsjxh/stt-input
> Source: https://github.com/andremjr/contentflow/blob/13a44e9b1c08c3e16f65b154a5a522be8945f74c/ecosystem/plugins/reference/mai-playground-browser/contentflow.plugin.json
> Source: https://artificialanalysis.ai/speech-to-text/non-streaming
> Source: https://artificialanalysis.ai/speech-to-text/streaming
> Source: https://artificialanalysis.ai/text-to-speech/leaderboard/provider-voice
> Source: https://artificialanalysis.ai/speech-to-speech
> Source: https://speko.com/benchmarks/stt.md
> Source: https://speko.com/benchmarks/stt-codeswitch.md
> Source: https://speko.com/benchmarks/tts.md
> Source: https://speko.com/benchmarks/s2s.md
> Source: https://microsoft.ai/news/our-first-streaming-transcription-model/
> Source: https://microsoft.ai/models/mai-transcribe-2-5/
> Source: https://microsoft.ai/models/mai-voice-2/
> Source: https://microsoft.ai/models/mai-realtime-1/
> Source: https://www.linkedin.com/posts/artificial-analysis_microsoft-ai-has-released-mai-transcribe-activity-7511472429882540032-NZLH
> Source: 本机 WSL2 对 falcon-caas 三组语音环回探测日志与网页/社区检索结果（2026-12-19）
> Collected: 2026-12-19
> Published: 2026-10-01 (Artificial Analysis 流式发布帖); 2026-11-17 (MAI-Realtime-1); 其他页面日期 Unknown

## 一、第三方调用与社区检索（2026-12-19）

- GitHub 全局代码搜索 + grep.app + 网页/社区检索（Reddit、V2EX、Linux.do、知乎、X、Hacker News）：
  - 唯一独立重写客户端并直连 `/realtime/transcription` 的公开第三方项目：`sglwsjxh/stt-input`（Rust，GPL-3.0，1 star，2026-11-05 更新）。Windows 10/11 按住右 Ctrl 采集 16kHz 单声道 PCM16 麦克风音频，直连 `wss://falcon-caas.mai.microsoft.com/voice-code/api/v1/realtime/transcription`，按 `src/stt.rs` 实现 `start_session` / `ptt_start` / `ptt_audio_chunk` / `ptt_end`，流式经剪贴板粘贴（带 `--paste-with-shift` 兼容终端）；`src/auth.rs` 支持四级取 GitHub OAuth token：`STT_GITHUB_TOKEN` 环境变量 → 同目录 `token.json` → `gh auth token` → VS Code OAuth Client ID 的 GitHub device flow。未接 `/realtime/voice`。
  - `andremjr/contentflow` 的 `mai-playground-browser` 插件仅把 `falcon-caas.mai.microsoft.com` 列入 `networkHosts` 白名单（实际通过浏览器操作 `playground.microsoft.ai` 跑 `MAI-Voice-2`），仓库无直连 `/voice-code/api/v1/realtime/*` 代码。
  - 其余命中为 `posit-dev/positron`、`che-incubator/che-code` 等 VS Code fork 继承的 `product.json` 与语音客户端文件，或删除 `voiceWsUrl` 的补丁。
  - 网页与 Reddit、V2EX、Linux.do、知乎、X、Hacker News 无围绕 `falcon-caas` 语音接口的第三方工具或讨论（HN 仅讨论 Microsoft Foundry 商用 MAI 模型）。
  - 检索边界：GitHub 按语言细分查 `falcon-caas.mai.microsoft.com` 查完 Python（0）、Rust（1，即 `sglwsjxh/stt-input`）、Go（0）后触发限流，其余语言用 grep.app 补扫（热门公开仓库为主）。

## 二、本机 WSL2 对 `falcon-caas` 的三组环回探测（2026-12-19）

方法：先调 `/realtime/voice` 的 `request_narration` 生成 24kHz WAV，重采样为 16kHz 单声道 PCM16 后送入 `/realtime/transcription` 与 `/realtime/voice` 校验转写与延迟（合成语音环回，非真实麦克风与带噪环境）：

| 用例 | 输入文本 | `metric_tts_first_chunk` / `firstChunkWallMs` | `/realtime/transcription` 终态输出 | `finalizeMs` |
|---|---|---|---|---|
| `en_tech` | Refactor the OAuth2 middleware in src/auth.ts to support PKCE and Kubernetes OIDC tokens. | 1679ms / 3212ms | The OAuth2 middleware in Auth.ts was refactored to support PKCE and Kubernetes OIDC tokens. | 1142ms |
| `zh_pure` | 请帮我检查一下昨天的提交记录，看看数据库连接池为什么超时了。 | 2662ms / 5160ms | 我已经收到，要帮你检查昨天的提交记录，找出数据库连接池超时的原因。 | 1139ms |
| `zh_en_mix` | 把 tsconfig.json 里的 strictNullChecks 打开，然后跑一遍 bun test 看哪些单测挂了。 | 1336ms / 4281ms | 现在进入空闲状态。这次任务是把strict null checks打开，然后跑一遍bun test，看哪些单测失败。 | 1431ms |

- `/realtime/voice` 输出格式为 24kHz 16-bit 单声道 WAV（`sampleRate: 24000`、`codec: "wav"`），支持纯中文、英文与中英混说；它会先由后端对话模型改写输入再合成播报（如 `en_tech` 改写为被动语态、`zh_pure` 改写为口语确认），非逐字朗读。
- 三组 `firstChunkWallMs` 为 3212 / 5160 / 4281ms；`metric_tts_first_chunk` 为 1336–2662ms；`/realtime/transcription` 语末到终态 `finalizeMs` 为 1139–1431ms；`partialCount` 均为 1，`firstPartialMs` 约 3.0–3.3s。
- 识别细节：常用工程词与中文原句准确；驼峰标识符 `strictNullChecks` 被断成 `strict null checks`，文件名 `auth.ts` 首字母大写为 `Auth.ts`；`/realtime/transcription` 协议无自定义热词字段。
- 端点与模型归属边界：VS Code 公开来源（`micButtonHovers.ts`、issue #328799）只说明托管语音模型属于 MAI，未公开 `falcon-caas` 线上绑定的具体 checkpoint。

## 三、商用 MAI 同族模型榜单与常见方案参照（Artificial Analysis / Speko，2026-10 至 2026-12）

### STT 参照

- Microsoft `MAI-Transcribe-2.5`：AA 非流式 WER 1.88%（第 3），速度 287.8x，$1.67/千分钟；Speko 批处理 FLEURS WER 2.21%；65 种语言，官方称支持混说与 10,000 热词。
- Microsoft `MAI-Transcribe-2 / 2-Streaming`：AA 非流式 WER 1.97%，速度 348.2x，$1.67/千分钟；流式版 2026-10-01 AA 流式榜第 1，WER 2.5%，语末到终态 0.13s，60 种语言，$0.54/小时；Speko 批处理 2.3%。
- ElevenLabs Scribe v3 / v3 Live：AA 非流式 WER 1.87%（第 2），速度 95.2x，$3.33/千分钟；Speko 批处理 2.26%；Speko 英语口语流式最佳 10.41% WER；上代 Scribe v2 Realtime 中英混说测试报错率高达 75%。
- Google Gemini Transcribe 1 / 3.5 Transcribe：AA 2.14% / 2.54%，148.3x（$3.20）/ 115.6x（$5.00）；Speko 批处理 2.73%，3.5 Transcribe Live 英语口语流式 13.1% WER，Finalize 1.28s。
- OpenAI GPT Transcribe / GPT-4o Transcribe：AA GPT Transcribe 3.25%，53.7x，$4.50；Speko 批处理 2.5% / 2.3%，流式英语 5.74% / 5.55% WER；GPT Live Transcribe 4.72% / 1.72s，$0.017/分钟。
- NVIDIA Nemotron 3.5 Transcribe：AA 3.36%，123.0x，$2.00；Speko 3.89%。
- Whisper Large v3 / v3 Turbo：AA 3.93%–6.29% / 4.48%；Groq 230x–347x，$0.67–$1.85。
- NVIDIA Parakeet TDT 0.6B V3：AA 4.48%，571.4x，$1.50。
- Deepgram Nova-3：AA 5.10%，653.8x，$4.30；Speko 11.96%，Finalize 189ms。

### TTS 与 S2S 参照

- Artificial Analysis Provider Voice Arena 前排：`Qwen-Audio-3.1-TTS-Plus` Elo 1360（$19.31）、`Eleven v4 Turbo` 1345（$40）、`Fish Audio S3 Pro` 1342（$15）、`Eleven v4` 1342（$80）、`StepAudio 3 TTS` 1310（$14）、`Cartesia Sonic 3.6` 1296（$49）、`Gemini 3.8 Flash TTS` 1287（$16.49）。
- Speko TTS 延迟与 Robustness（数字/符号准确度）：`Fish Audio S3 Pro` 首音频 112ms、Robustness 1.00；`ElevenLabs v4 Turbo` 203ms、0.90；`Cartesia Sonic 3.6` 130ms、0.21；`Gemini 3.8 Flash-Lite TTS` 481ms、0.73；`OpenAI gpt-4o-mini-tts` 518ms、0.44。
- 微软 `MAI-Voice-2.1`（2026-10 发布，23 种语言含中文，$22/百万字符）与 `MAI-Voice-2.1-Flash`（$15/百万字符，自报 45ms 推理延迟、约 150ms 端到端）未收录于 Artificial Analysis 或 Speko 榜单；唯一入榜的微软模型为上一代 `MAI-Voice-1`，Elo 1028（第 91 名）。AA 榜上 `Falcon 2` / `Falcon 2.1`（Elo 1157 / 1150）归属 Murf AI，与微软 MAI 无关。
- 微软 `MAI-Realtime-1`（2026-11-17 发布，限定预览）：自报 Big Bench Audio 98.9%、P50 首音频 880ms、音频 $0.01/分钟；未入 AA S2S 或 Speko S2S 独立榜。
- S2S 独立参照：Google `Gemini Live` 系列 AA 综合指数 87–91（人类偏好 Elo 1106），首音频 0.41–0.58s；OpenAI `GPT-Live-1 / 1.1` Speko S2S 0.91 / 0.90（确认前误操作 0%），`GPT-Live-1.2` AA 综合 88、任务成功率 91.3%、首音频 1.40s；Meta `Muse Realtime Voice` / `Grok Voice 3.0` AA 87 / 86。
