# OMP 19.6.1 原生语音架构、模型清单、质量基准与 Windows 11 Voice Access 对照证据

> Source: `can1357/oh-my-pi@0bc4fde72f813bbefc64acde1da22ae4cbc36b25` 源码与文档, 本机 `omp/19.6.1` CLI 输出与 `dist/cli.js` 核查, Hugging Face Open ASR Leaderboard / 模型卡, Cekura / Coval / Artificial Analysis / OrcaRouter 评测, Microsoft Support & Windows Insider 官方文档
> Collected: 2026-12-14
> Published: 2026-12-14

## 1. OMP 原生语音三通道与角色隔离（`voice.mdx`, `local-models.md`, `tools/tts.md`, `behavior.kdl`）

- OMP 提供三条独立语音功能，绑定互不重叠的模型角色与协议：
  1. **Dictation（语音输入 / STT）**：绑定 `modelRoles.dictation`（只接受 `kind: "stt"`，`config/model-roles.ts:83-89`）。内置默认链仅 `local/fluid-speech-pro`（`packages/catalog/src/compat/rules/runtime/behavior.kdl:615-617`）。
  2. **Speech Output（Vocalizer 流式朗读） / `omp say` CLI / `tts` 工具（Speechgen）**：共用 `modelRoles.speech`（只接受 `kind: "tts"`，`config/model-roles.ts:76-82`）。默认链：`local/phonon-31m` → `xai/grok-tts` → `xai-oauth/grok-tts`（`behavior.kdl:610-614`）。
     - Vocalizer（`speech.enabled`，默认 `false`）：自动流式朗读助手回复，不写文件；读取 `speech.voice`、`speech.speed`（0.8–1.3）；默认强制走本地 Phonon，仅在 `speech.cloud: true` 且显式配置支持 WAV 的云端模型时走云端（`packages/coding-agent/src/tts/vocalizer.ts:101-113`）。开启 `speech.enhanced: true` 时先用 `tiny`/`smol` 文本模型将 Markdown 改写为口语稿。
     - `omp say`（`packages/coding-agent/src/commands/say.ts`）：用户手动命令行朗读或 `--out` 输出 WAV；强制走本地 TTS（调用 `resolveLocalSpeechModelId`），读取 `tts.localVoice` / `tts.localSpeed`。内嵌 shell 另有 `say` 内置命令（`packages/coding-agent/src/tts/shell-speech.ts`），复用 `speech` 角色链并可回退系统合成器。
     - `tts` 工具（`speechgen.enabled`，默认 `false`，`docs/tools/tts.md`）：agent 主动调用写 WAV/MP3 文件，文本上限 1 到 15000 字符（源码 `1..15_000`）；支持本地与云端，请求 `.mp3` 时非显式链路自动把云端排到本地之前（本地无 MP3 编码器）。
  3. **Live Voice（`/live` / `Ctrl+L`）**：独立 WebRTC + Opus 双工通话（`crates/voice/src/lib.rs`、`packages/coding-agent/src/live/transport.ts`、`protocol.ts:4`），默认通过 ChatGPT / Codex OAuth 调用固定模型 `gpt-live-1.1-codex`，26 种音色（默认 `sol`），遇到真实工程任务经 `delegation` 委派给主会话；也可设 `live.endpoint` 与 `live.apiKey` 连自建 OpenAI Realtime WebRTC 端点。

## 2. `speech.mode` 与 `SpeakableStream` 源码行为边界

- 本机 `omp/19.6.1` `dist/cli.js`（对应 `packages/coding-agent/src/modes/controllers/event-controller.ts`）与 `packages/coding-agent/src/tts/settings.ts:45-75` 核实：
  - `message_update` 仅在 `text_delta`（`mode === "assistant" || mode === "all"`）与 `thinking_delta`（`mode === "all"`）时调用 `vocalizer.pushDelta`；不向朗读器发送工具调用参数或工具结果（仅 `packages/coding-agent/src/tools/ask.ts` 弹交互提问时单独调用 `vocalizer.speak`）。
  - `turn_end` 时：若 `mode !== "yield"` 调用 `vocalizer.flush()`；若 `mode === "yield"` 则在单次回复结束且 `stopReason !== "aborted"` 时提取该条 `assistant` 消息纯正文调用 `vocalizer.speak`。注意 `yield` 挂在单步 `turn_end`，不是整个多步任务的 `agent_end`。
- `packages/coding-agent/src/tts/speakable.ts:28-71`：`SpeakableStream` 跳过围栏代码块、表格、HTML 标签、水平线；链接读标签、裸 URL 读域名、多级路径缩为文件名；`HAS_SPEAKABLE_RE = /[\p{L}\p{N}]/u` 放行中文，但分句正则 `SENTENCE_BOUNDARY_RE = /[.!?…]+[)\]"'»”’]*\s/g` 与 `CLAUSE_BOUNDARY_RE = /[,;:—–]\s/g` 不匹配中文全角标点（`。！？，；`），连续无换行中文段须攒至 `FIRST_FORCED_MAX = 140` / `MAX_SEGMENT = 280` 字符或等待 `IDLE_FLUSH_MS = 1000` 毫秒才送出合成。

## 3. STT 全量模型清单、配置边界与基准（`stt/models.ts`, `stt/settings.ts`, `submit-trigger.ts`）

### 本地内置 7 个 STT 模型（均经本机 `omp models --kind stt` 核实）

1. `local/fluid-speech-pro`（默认）：`FluidVoice-Labs/fluid-speech-pro-onnx`，0.63B，Parakeet TDT 0.6B v3 后训练，sherpa-onnx int8，约 800 MB，25 种欧洲语言自动检测（含英、法、德、西、意、荷、波、俄等，**不含中文、日文、韩文**）。Open ASR Leaderboard 英文均值 WER 6.06%；OMP 2026-11-26 M4 Max CPU 4 线程实测：clean 4.1%、mic（−36 dBFS 混响 + 18 dB SNR 噪声）5.0%、music（加 8 dB SNR 流行歌）8.7%（配 Silero VAD 降至 mic 4.6% / music 7.1%，对比旧音量门限 music 79.3%），速度 37× 实时。
2. `local/parakeet-tdt-0.6b-v2`：`csukuangfj/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8`，sherpa-onnx int8，约 650 MB，**仅英文**。Open ASR 英文短音频均值 WER 6.05%；OMP 同批实测 clean 3.2%、mic 3.8%、music 9.7%，速度 49× 实时。
3. `local/nemotron-streaming-en-0.6b`：`csukuangfj2/sherpa-onnx-nemotron-speech-streaming-en-0.6b-160ms-int8-2026-04-25`，sherpa-onnx 在线流式 160 ms 块 int8，约 630 MB，**仅英文**。OMP 同批实测 clean 10.2%、mic 14.8%、music 31.0%，速度 6× 实时。
4. `local/gigaam-multilingual-v2`：`mercxry/sherpa-onnx-gigaam-multilingual-v2-e2e-int8`（固定 commit `9a5fe011966fc4a9292e800bd00522a9ebb75de0`），sherpa-onnx int8，约 800 MB，21 种欧亚/独联体语言（俄、哈、乌、鞑靼等，不含中文），忽略 `stt.language`，单窗上限 30 s。
5. `local/whisper-large-v3-turbo`：`onnx-community/whisper-large-v3-turbo`，transformers.js ONNX q4，标称 ~600 MB（2026-10-25 实测 763.2 MB），99 种语言含中文。Open ASR 英文均值 WER 7.83%（部分新版汇总口径 8.68%）。
6. `local/whisper-small`：`onnx-community/whisper-small`，transformers.js q8，标称 ~190 MB（实测 253.3 MB），99 种语言含中文。
7. `local/whisper-base`：`onnx-community/whisper-base`，transformers.js q8，标称 ~60 MB（实测 81.1 MB），99 种语言含中文；AMI 英文会议集 WER 超过 21%。

### 云端内置 18 个 STT 模型（`packages/ai/src/transcription/index.ts`, `openai.kdl`, `openrouter.kdl`, `xai-oauth.kdl`）

- 协议仅两条：`openai-transcriptions`、`xai-stt`；录完整段 16-bit PCM 后 HTTP 上传（`STTController.#startBuffered`），无流式预览；默认角色链不含任何云端模型。
- `openai`（4 个）：`gpt-transcribe`、`gpt-4o-transcribe`、`gpt-4o-mini-transcribe`、`whisper-1`（`openai.kdl:55-57` 注释指出后三者已弃用并将于 2027-02-26 下线）。
- `xai-oauth`（1 个）：`xai-oauth/grok-voice-transcribe-2.0`（`xai-stt`）。
- `openrouter`（13 个）：`assemblyai/universal-3-6-pro`、`nvidia/nemotron-3.5-transcribe`、`elevenlabs/scribe-v2`、`deepgram/nova-3`、`qwen/qwen3-asr-1.7b`、`microsoft/mai-transcribe-2`、`microsoft/mai-transcribe-1.5`（标注 2026-12-22 过期）、`x-ai/grok-stt-2.0`、`openai/gpt-transcribe`、`openai/gpt-4o-transcribe`、`openai/whisper-large-v3`、`openai/whisper-large-v3-turbo`、`openai/whisper-1`。
- 云端公开基准摘录：Cekura 2026-09 跨 31 模型横评中 `nvidia/nemotron-3.5-transcribe` 综合 WER 2.28%（Pipecat 1.89%、Ocular 3.03%），`assemblyai/universal-3-6-pro` 综合 WER 2.71%（Pipecat 1.77%，Coval 全集 1.5%），`gpt-4o-transcribe` 综合 WER 6.85%（延迟 652 ms）；Artificial Analysis AA-WER v2.0 语音 agent 集 `elevenlabs/scribe-v2` 1.6%、`Universal-3 Pro` 2.3%；Open ASR 2026-10 快照 `qwen/qwen3-asr-1.7b` 开源第一 4.31%，且在 GigaSpeechBench 多语种及口音集领先 Scribe v2 与 GPT-4o Transcribe。

### STT 配置项、快捷键与源码不存在的能力（全目录核查）

- 全仓搜索 `"stt.` 仅命中 `packages/coding-agent/src/stt/settings.ts:9-38` 的 3 个生效键：`stt.enabled`（默认 `false`）、`stt.language`（默认 `en`）、`stt.submitTrigger`（默认 `never`）与旧迁移键 `stt.modelName`。
- `packages/coding-agent/src/stt/submit-trigger.ts:5-74` 定义 4 档：`never`（只填草稿）、`release`（空格分词 ≥2 词松手即发）、`release-complete`（带句末标点 `. ? ! … 。？！` 才松手即发）、`say-submit`（句尾含 `submit` 词时删除该词并发送）。
- 快捷键仅 2 个（`config/keybindings/app-keybindings.ts`、`voice.mdx`）：`app.stt.pushToTalk`（默认长按 `Space`，依赖终端持续发送按键重复）与 `app.stt.toggle`（默认未绑定）。
- 核查 `packages/coding-agent/src/stt/` 全部 14 个文件：搜索 `process.env`、`hotword`、`initial_prompt`、`rewrite` 均为 0 命中。Silero VAD 常量固定在 `asr-worker.ts:67-73`（`threshold: 0.5`、`minSilenceDuration: 0.5`、`minSpeechDuration: 0.25`、`windowSize: 512`、`maxSpeechDuration: 20`），未暴露配置项。

## 4. TTS 模型清单、精确下载地址与基准（`tts/models.ts`, `tts/checkpoint.ts`, `pinned-hub-files.ts`）

- **本地唯一内置 TTS：`local/phonon-31m`**（Gradium，Apache-2.0，基于 Kyutai Pocket TTS 与 Mimi 声码器，flow-matching，31M 参数，24 kHz 流式，纯英文 12 音色，默认 `harper`，原生编译进 Rust `omp-natives` 的 `PhononTts`/`ptts`，无需额外 npm 运行时）。
  - 保存目录：`~/.omp/agent/cache/tiny-models/tts/phonon-31m/`（声线存为 `voices/<id>.safetensors`），逐文件校验字节与 SHA-256。
  - 模型权重与配置（`gradium/phonon-31m-en`，固定 commit `92741c5b07d085ff840e26fea8ce43110b87852f`）：`model.q8.gguf`（64,512,352 bytes / 64.5 MB）、`config.json`、`tokenizer.json`。
  - 12 个声线向量（`gradium/phonon-voices`，固定 commit `0ee17205f254b5abc43b266c8a0f215565c352f7`，每个 256,136 bytes，共约 68 MB 含权重）：如默认 `harper` 来自 `voices/4SZHfMpw-p46Ywgs.safetensors`。
  - 质量与边界：厂商自测首帧延迟 6.9 ms、盲听 Elo 2098（同测 Pocket TTS 2056、Kokoro-82M 2043）、硬句集 WER 1.5%–1.7%、Seed-TTS 0.51%；第三方评测（OrcaRouter 等）指出博客 1.70% 与模型卡 1.5% 存在口径差异、均为厂商自测且未进入 Artificial Analysis Speech Arena 独立榜。
- **云端内置 TTS**：
  - `xai/grok-tts` / `xai-oauth/grok-tts`（`xai-tts` 协议，5 内置音色 `ara`/`eve`/`leo`/`rex`/`sal`，支持 20 语言含中文与 `language: auto`）：Coval 实测均值首音 248 ms、WER 1.5%；Cekura 读代码和地址 100%，但自然度排 38/39。
  - `deepinfra`（`openai-speech` 协议）：`Qwen/Qwen3-TTS`（中英等 10 语种，Seed-TTS 中文 CER 0.77%–1.33%，Open TTS Leaderboard 中文榜前列）、`sesame/csm-1b`（英文为主、较慢）、`hexgrad/Kokoro-82M`（中文 CER 约 17%）。

## 5. 上游与 OMP 更新频率核查（2026-12-14）

- `FluidVoice-Labs/fluid-speech-pro-onnx`：共 4 次提交，全部发生于 `2026-11-13`（`b70c31fdf9` 上传权重，`fa588e9f87` 补多语榜单表格），之后至 `2026-12-14` 零提交。
- `FluidVoice-Labs/fluid-speech-pro`：共 12 次提交（`2026-10-30` 至 `2026-11-13`），之后零提交。
- `istupakov/silero-vad-onnx`：共 10 次提交（`2026-03-22` 建仓，`2026-12-07` 至 `2026-12-13` 同步 v6.3 权重与卡片）。
- `can1357/oh-my-pi` 的 `packages/coding-agent/src/stt/models.ts`：共 5 次提交——`2026-06-14` 引入本地 STT/TTS、`2026-09-20` 角色路由、`2026-10-14` 麦克风控制与流式 Nemotron、`2026-11-27`（commit `4768223b0e`）将默认听写从 `parakeet-tdt-0.6b-v3` 升级为 `fluid-speech-pro`、`2026-12-02`（`89f87d64da`）新增 `gigaam-multilingual-v2`。

## 6. Windows 11 原生 Voice Access 官方机制与证据边界（Microsoft Support & Insider）

- **Voice Access vs Voice Typing (`Win+H`)**：Voice Access 为 Windows 11 内置离线端侧无障碍语音控制与听写工具（首次下载语言包后完全离线）；Voice Typing (`Win+H`) 默认走 Azure Speech 云端在线听写，无系统 UI 控制。
- **官方语言支持**：含英文多地区、法、德、西、简体中文（`zh-CN`）、繁体中文（`zh-TW`）、日语及 2026-08-27 KB5120996（Build 28000.2804）新增的韩语。
- **自定义词典与纠错**：2025 年起官方支持「Add to vocabulary」自定义词典及「Correct that / Spell that」局部语音纠错（`https://support.microsoft.com/en-us/accessibility/windows/voice-access/history-of-voice-access-updates`）。
- **抗噪**：KB5120996（2026-08-27）为 Voice Access 新增 Voice Isolation（需一次性声纹录制，压制旁人声与背景噪声）。
- **Copilot+ PC 专属能力**：**Fluid Dictation**（端侧 NPU 小型语言模型 SLM 实时纠语法、补标点、去口癖）与自然语言灵活命令限定 Copilot+ PC（40+ TOPS NPU）；截至 2026 年官方文档覆盖所有英语区域设置及预览扩展的法/德/西语，未见官宣中文。无 NPU 的普通 Windows 11 电脑仅具备基础离线听写与标点，无 SLM 改写。
- **标准化 WER 缺口**：微软未公开 Voice Access 离线语音包的架构参数或 Open ASR WER；检索 `yapapp.cc` 与 `rcourtman.github.io/presspeech` 亦确认无同录音控制变量并排基准将 Voice Access 与 Parakeet / Fluid Speech Pro 直接对照。
