# OMP 原生语音架构、模型评测与 Windows Voice Access 对照

> Sources: `can1357/oh-my-pi@0bc4fde7` 源码与官方文档, 2026-12-14; 本机 `omp/19.6.1` CLI 与 `dist/cli.js` 核查, 2026-12-14; Open ASR Leaderboard / Cekura / Coval / Artificial Analysis / Gradium 模型卡与第三方评测, 2026-11 至 2026-12; Microsoft Support & Windows Insider 官方文档, 2025-03 至 2026-08; 本机 dist/cli.js 语音输出设置、Vocalizer 生命周期与 openai-speech 客户端核查, 2026-12-14; 本机源码 interactive-mode.ts stt.enabled 停用边界核查, 2026-12-15; 本机 omp/19.8.4 语音输出实用性核查, 2026-12-19; OMP 19.9.0 发布说明及本机源码核对, 2026-12-30
> Raw: [omp-voice-architecture-and-benchmarks](../../raw/omp/2026-12-14-omp-voice-architecture-and-benchmarks.md); [fluid-speech-pro-github-install-and-docker-audio](../../raw/omp/2026-12-14-fluid-speech-pro-github-install-and-docker-audio.md); [omp-voice-output-local-chinese-tts](../../raw/omp/2026-12-14-omp-voice-output-local-chinese-tts.md); [OMP cfg:// 写入保存实测与 stt.enabled 停用源码摘录](../../raw/omp-config/2026-12-15-cfg-save-runtime-and-stt-disable.md); [omp-speech-output-practicality-check](../../raw/omp/2026-12-19-omp-speech-output-practicality-check.md); [OMP 19.9.0 发布说明](../../raw/omp/2026-12-30-omp-release-19-9-0.md); [OMP 19.9.0 配置对比与源码摘录](../../raw/omp-config/2026-12-30-omp-19-9-0-config-delta-and-yield-to-ask-audit.md)
> Updated: 2026-12-30

## 概述

截至 OMP `19.6.1`（上游 `can1357/oh-my-pi@0bc4fde7`），原生语音由三条相互独立的通道构成：**语音听写（Dictation / STT）**、**语音输出（Vocalizer / `omp say` / `tts` 工具）**与**实时双工通话（`/live`）**，三者绑定各自独立的模型角色与协议，不共用同一套模型。本地语音组件已从早期（2026-10-25）的 `parakeet-tdt-0.6b-v3` + `kokoro` 升级为 **7 档本地 STT（默认 `local/fluid-speech-pro` 配 Silero VAD）** 与 **原生 Rust `local/phonon-31m`**。

纯英文离线语音输入场景下，OMP 本地 `local/parakeet-tdt-0.6b-v2` 与 `local/fluid-speech-pro` 属 0.6B 端侧顶尖水准（WER 3.2%–6.06%）；中文场景下 OMP 默认本地组合不可用，须切换 `local/whisper-large-v3-turbo`、云端模型或改用 Windows 11 原生 Voice Access。

---

## 一、三条独立通道与角色隔离

| 通道 | 绑定角色 / 协议 | 默认模型 | 触发方式与边界 |
|---|---|---|---|
| **语音输入（Dictation）** | `modelRoles.dictation`（只收 `stt` kind，`config/model-roles.ts:83-89`） | `local/fluid-speech-pro`（`behavior.kdl:615-617`） | `stt.enabled: true` 后长按 `Space`（`app.stt.pushToTalk`）或按 `app.stt.toggle` 录音；本地非流式模型配 Silero VAD 边说边预览，云端模型录完整段 16-bit PCM 后 HTTP 上传 |
| **语音输出（Vocalizer / `omp say` / `tts` 工具）** | 共用 `modelRoles.speech`（只收 `tts` kind，`config/model-roles.ts:76-82`） | `local/phonon-31m` → `xai/grok-tts` → `xai-oauth/grok-tts`（`behavior.kdl:610-614`） | 三入口职责分化（见下表）；开启 `speech.enhanced` 改写 Markdown 时另借用 `tiny`/`smol` 文本模型，不替代 TTS 模型本身 |
| **实时双工通话（`/live`）** | 独立 WebRTC + Opus（`crates/voice/src/lib.rs`、`live/transport.ts`） | `gpt-live-1.1-codex`（`live/protocol.ts:4`，经 Codex OAuth，26 音色默认 `sol`） | `Ctrl+L` 或 `/live` 开启通话面板，单模型同时听、说，遇到项目操作经 `delegation` 委派主会话；也可设 `live.endpoint` 与 `live.apiKey` 接兼容 OpenAI Realtime WebRTC 的自建服务 |

注：关闭语音输入时只需将 `stt.enabled` 设为 `false`（`interactive-mode.ts:2107-2110, 7825-7842`）：订阅回调把 `#frame.dictation` 置为 `undefined` 以隐藏输入框麦克风控件，`dictationSpaceHold` 放行常规空格输入，触发 `app.stt.toggle` 则提示 `"Speech-to-text is disabled. Enable it in settings: stt.enabled"`；保留 `stt.language`、`stt.submitTrigger` 与 `modelRoles.dictation` 不影响停用。

### 语音输出三入口差异

| 维度 | Speech Output（Vocalizer） | `omp say` CLI 子命令 | `tts` 工具（Speechgen） |
|---|---|---|---|
| **触发主体** | OMP 对话界面在助手回复时自动触发 | 用户在终端命令行手动执行 | Agent 模型在对话中主动调用 |
| **输出去向** | 扬声器流式播报，不写文件 | 扬声器流式播报，加 `--out` 写 WAV | 只写 WAV / MP3 文件（上限 15000 字符），不播音 |
| **功能开关** | `speech.enabled`（默认 `false`） | 无需开关 | `speechgen.enabled`（默认 `false`） |
| **云端支持** | 默认仅本地；须开 `speech.cloud: true` 且显式排入支持 WAV 的云端模型（`tts/vocalizer.ts:101-113`） | 仅本地（调用 `resolveLocalSpeechModelId`，`commands/say.ts`） | 按 `modelRoles.speech` 链执行；请求 `.mp3` 时非显式链路自动将云端提到本地之前（本地无 MP3 编码器） |
| **声线与语速键** | `speech.voice` / `speech.speed`（0.8–1.3，仅本地） | `tts.localVoice` / `tts.localSpeed`（可用 flag 覆盖） | 本地读 `tts.localVoice` / `tts.localSpeed`；云端可按次传 `voice_id` / `language` |

> **Status: Outdated** (2026-12-30)
>
> 表中旧版 `tts` 工具及 `speechgen.enabled` 适用于当时的实现。OMP 19.9.0 移除了这两个入口。现在由 `eval` 的 `media.speech.speak` 生成音频文件，受整个 `media.enabled` 开关控制（默认 `true`）。自动朗读仍由 `speech.enabled` 单独控制，`omp say` 仍是手动命令。详见 [OMP 19.9.0 版本综述](release-19-9-0.md)。

注：内嵌 shell 环境另有 `say` 内置命令（`packages/coding-agent/src/tts/shell-speech.ts`），供 agent 执行 shell 脚本时复用 `speech` 角色链并可回退系统语音合成器，与外部终端敲击的 `omp say` 是独立路径。

### 流式朗读边界：`speech.mode` 与 `SpeakableStream`

经本机 `omp/19.6.1` `dist/cli.js`（对应 `event-controller.ts`）与 `tts/speakable.ts:28-71` 核实：

- **不读工具调用与工具输出**：事件分发只接收 `text_delta` 与 `thinking_delta`，不将 tool calls 参数或结果送入朗读器（仅 `tools/ask.ts` 弹出提问时单独调用 `vocalizer.speak` 读出问题）。
- **`speech.mode` 三档行为**：
  - `assistant`（默认）：流式朗读 `text_delta`（正文），跳过 `thinking_delta`。
  - `all`：流式朗读 `thinking_delta`（思考过程）与 `text_delta`（正文）。
  - `yield`：流式阶段静音，在每次 `turn_end`（单次模型回复结束且 `stopReason !== "aborted"`）时提取该条 `assistant` 消息的纯正文一次性朗读。注意其触发点是单步 `turn_end`，不是整个多步工具链的最终 `agent_end`；若中间某步带正文文本后调工具，该步结束时也会一次性读出。
- **中文朗读分句限制**：`SpeakableStream` 过滤围栏代码块、表格、HTML 与分隔线，链接只读标签、裸 URL 只读域名、多级路径缩为文件名。其字符门 `HAS_SPEAKABLE_RE = /[\p{L}\p{N}]/u` 放行中文，但分句正则仅匹配英文标点加空格（`[.!?…]+…\s` 与 `[,;:—–]\s`），**不识别中文全角标点 `。！？，；`**；即使开启 `speech.cloud: true` 使用云端中文 TTS，连续无换行的中文段落仍须攒满 140 字符（首段）/ 280 字符（后续段）强制截断或等待 1000 毫秒停顿才送出合成。

### Vocalizer 运行时行为与打断

- 按 `Esc` 清空播报，不触发 `doubleEscapeAction`。
- 收到新的 user 消息时清空播报；`stopReason` 为 `aborted` 时也清空。
- `/live` 期间暂停（suspend）Vocalizer。
- 虽有 duck / unduck 能力，STT 录音并不调用。
- `__omp_worker_tts` 空闲 15 分钟后停止。

---

## 二、STT、TTS、Live 模型清单与分语种质量评级

### 1. 语音输入（STT）全量清单

本地内置 7 个模型（均经本机 `omp models --kind stt` 与 `packages/coding-agent/src/stt/models.ts` 核实）：

| Selector | 引擎、体积与运行位置 | 语种覆盖 | 质量评级 | 基准与实测证据 |
|---|---|---|---|---|
| `local/fluid-speech-pro`（默认） | sherpa-onnx int8，约 800 MB（精确 800.84 MB + VAD 2.20 MB），纯 CPU | 25 种欧洲语言自动检测（**不含中文**） | 英文/欧语：**高**；中文：**不可用** | 0.63B（Parakeet TDT 0.6B v3 后训练）。Open ASR 英文均值 WER 6.06%；OMP 2026-11-26 M4 Max CPU 4 线程实测 clean 4.1%、mic 5.0%、8 dB 音乐 8.7%（配 Silero VAD 降至 mic 4.6% / music 7.1%，对比旧音量门限 music 79.3%），速度 37× 实时 |
| `local/parakeet-tdt-0.6b-v2` | sherpa-onnx int8，约 650 MB，纯 CPU | **仅英文** | 英文：**高**（本地纯英文最高）；中文：**不可用** | Open ASR 英文短音频均值 WER 6.05%；OMP 同批实测 clean 3.2%、mic 3.8%、music 9.7%，速度 49× 实时 |
| `local/nemotron-streaming-en-0.6b` | sherpa-onnx 在线流式 160 ms 块 int8，约 630 MB，纯 CPU | **仅英文** | 英文：**中**；中文：**不可用** | OMP 同批实测 clean 10.2%、mic 14.8%、music 31.0%，速度 6× 实时；牺牲精度换逐词流式 |
| `local/gigaam-multilingual-v2` | sherpa-onnx int8（固定 commit `9a5fe011966fc4a9292e800bd00522a9ebb75de0`），约 800 MB，纯 CPU | 21 种欧亚/独联体语言（俄、哈、乌、鞑靼等，不含中文） | 目标语种：**中至高（推断）**；中文：**不可用** | 忽略 `stt.language`，单窗上限 30 s，缺同口径统一第三方基准 |
| `local/whisper-large-v3-turbo` | transformers.js ONNX q4，标称 ~600 MB（实测 763.2 MB），默认 CPU | **99 种语言（含中文）** | 英文：**中高**；中文：**中高** | Open ASR 英文均值 WER 7.83%（部分新版汇总 8.68%）；OMP 本地唯一可用中文主力，但 CPU 速度明显慢于 sherpa 系列 |
| `local/whisper-small` | transformers.js q8，标称 ~190 MB（实测 253.3 MB） | 99 种语言（含中文） | 英文：**中**；中文：**中低** | 内存较轻，长句与中文技术词明显弱于 large-v3-turbo |
| `local/whisper-base` | transformers.js q8，标称 ~60 MB（实测 81.1 MB） | 99 种语言（含中文） | 整体：**低** | AMI 英文会议集 WER 超过 21%，仅作低配机器应急 |

云端内置 18 个 STT 模型（均走 `openai-transcriptions` 或 `xai-stt`，默认链不包含，须手动配 `modelRoles.dictation`）：

- `openai`（4 个）：`gpt-transcribe`（现役主推）、`gpt-4o-transcribe`、`gpt-4o-mini-transcribe`、`whisper-1`（`openai.kdl:55-57` 注明后三者已弃用并将于 2027-02-26 下线）。
- `xai-oauth`（1 个）：`xai-oauth/grok-voice-transcribe-2.0`（`xai-stt`）。
- `openrouter`（13 个）：`assemblyai/universal-3-6-pro`、`nvidia/nemotron-3.5-transcribe`、`elevenlabs/scribe-v2`、`deepgram/nova-3`、`qwen/qwen3-asr-1.7b`、`microsoft/mai-transcribe-2`、`microsoft/mai-transcribe-1.5`（OpenRouter 标注 2026-12-22 过期）、`x-ai/grok-stt-2.0`、`openai/gpt-transcribe`、`openai/gpt-4o-transcribe`、`openai/whisper-large-v3`、`openai/whisper-large-v3-turbo`、`openai/whisper-1`。
- **云端最高质量选型**：
  - **纯英文**：`openrouter/nvidia/nemotron-3.5-transcribe`（Cekura 2026-09 31 模型综合 WER 2.28%、Pipecat 1.89%、Ocular 3.03%）与 `openrouter/assemblyai/universal-3-6-pro`（Cekura 综合 2.71%、Pipecat 1.77%，Coval 全集 1.5%）位于第一梯队，`openrouter/elevenlabs/scribe-v2`（AA-WER v2.0 语音 agent 集 1.6%）紧随其后；旧版 `gpt-4o-transcribe` 在 Cekura 综合 6.85%（延迟 652 ms）且即将弃用，不再首选。
  - **中文 / 中英混说**：首选 `openrouter/qwen/qwen3-asr-1.7b`（Open ASR 2026-10 开源第一 4.31%，GigaSpeechBench 多语种与中式英文口音领先 Scribe v2 与 GPT-4o Transcribe）。

### 2. 语音输出（TTS）与实时对话（Live）清单

| 模型 / 通道 | 运行方式与下载来源 | 语种 | 质量评级与选型结论 |
|---|---|---|---|
| `local/phonon-31m`（本地默认） | 原生编译进 Rust `omp-natives`（纯 CPU 24 kHz 流式，无需额外 npm 运行时）。固定 commit 从 `https://huggingface.co` 下载 `gradium/phonon-31m-en`（`92741c5b07d085ff840e26fea8ce43110b87852f`，`model.q8.gguf` 64.5 MB）与 `gradium/phonon-voices`（`0ee17205f254b5abc43b266c8a0f215565c352f7`，12 音色共约 68 MB）至 `~/.omp/agent/cache/tiny-models/tts/phonon-31m/`，逐文件校验 SHA-256 | **仅英文**（12 音色，默认 `harper`） | 英文：**中高**（按 68 MB CPU 端侧为**高**）；中文：**不可用**。Gradium 厂商自测首帧 6.9 ms、Elo 2098（同测 Pocket TTS 2056、Kokoro-82M 2043）、硬句 WER 1.5%–1.7%、Seed-TTS 0.51%；第三方指出其博客与模型卡存在 1.70% vs 1.5% 口径差异且尚未进独立榜单 |
| `deepinfra/Qwen/Qwen3-TTS` | 云端 `openai-speech` API，不下载本地权重 | 中英等 10 语种 | **中文单向 TTS 首选（高）**：Seed-TTS 中文 CER 0.77%–1.33%，Open TTS Leaderboard 中文榜前列；同平台 `sesame/csm-1b` 主打英文且慢，`hexgrad/Kokoro-82M` 中文 CER 约 17% |
| `xai/grok-tts` / `xai-oauth/grok-tts` | 云端 `xai-tts` API（5 音色，支持 20 语言与 `language: auto`） | 含中英文 | **高（擅长代码准确度与低延迟）**：Coval 均值首音 248 ms、WER 1.5%；Cekura 读代码和地址 100%，但自然度排 38/39 |
| `/live`（`gpt-live-1.1-codex`） | 云端 WebRTC + Opus（Codex OAuth），不下载本地权重 | 多语种（含中文与中英混说） | **中文双向语音交互首选（高）**：端到端听与说，绕开 `SpeakableStream` 不认中文全角句号的短板 |

Phonon 固定清单共 15 个文件（3 个模型文件 + 12 个各 256,136 字节的声线向量），合计 67,868,585 字节；逐文件比对字节数与 SHA-256，全部通过后写入 `.omp-ready`。下载基址硬编码为 `https://huggingface.co`，不读取 `HF_ENDPOINT`。

### 3. 上游与 OMP 更新频率

- `FluidVoice-Labs/fluid-speech-pro-onnx` 于 `2026-11-13` 上传权重后至 `2026-12-14` 零提交；主仓 `FluidVoice-Labs/fluid-speech-pro` 11 月 13 日后同样无更新。
- OMP `packages/coding-agent/src/stt/models.ts` 半年仅 5 次提交（`2026-06-14` 引入 → `2026-09-20` 角色化 → `2026-10-14` 流式 → `2026-11-27` 默认升至 `fluid-speech-pro` → `2026-12-02` 增 `gigaam-multilingual-v2`），且未对 `fluid-speech-pro` 设 commit revision，已有非空缓存不会随 OMP 升级被迫重下。
- `sherpa-onnx-node` 运行时版本固定在 `2.0.3`，仅在 OMP 显式升级该版本号时才需从 npm 重装约 33.92 MB。

---

## 三、与 Windows 11 原生 Voice Access 对比

先区分两个 Windows 内置入口：

- **Voice Access（语音访问）**：Windows 11 内置无障碍组件，下载离线语音包后**完全离线端侧运行**，兼顾全系统 UI 操控与任意窗口听写。
- **Voice Typing（`Win+H`）**：默认走 **Azure Speech 云端在线识别**，仅做听写、无桌面操控。

下表聚焦**纯本地离线 + 纯英文 + 语音输入**场景，把 OMP 本地主力（`parakeet-tdt-0.6b-v2` / `fluid-speech-pro`）与 Windows 11 原生 Voice Access（离线英语包）放在同一把尺子下对照：

| 对比维度 | OMP 本地英文 STT（Parakeet v2 / Fluid Speech Pro） | Windows 11 原生 Voice Access（离线英语） |
|---|---|---|
| **原始识别准确度** | 有公开基准：Open ASR 6.05%–6.06%，OMP 实测干净 3.2%–4.1%、噪声麦 3.8%–5.0% | 微软未公开参数与标准化 WER，全网亦无同录音控制变量并排基准；基于无障碍通用定位与公开评测推断，无 NPU 模式下原始识别略逊于 Parakeet 0.6B 级 |
| **抗背景噪声与音乐** | `fluid-speech-pro` + Silero VAD 在 8 dB 背景音乐下实测 WER 7.1% | Windows 11 26H1（2026-08-27 KB5120996）新增 Voice Isolation（需一次性声纹录制过滤旁人与背景噪） |
| **去口癖与语法润色** | 无（忠实输出原始识别文字与 `uh` 等口癖） | 按硬件分化：Copilot+ PC（40+ TOPS NPU）开启 **Fluid Dictation** 后由端侧 SLM 实时删口癖、顺语法、补标点；普通无 NPU PC 仅基础标点，无 SLM 改写 |
| **专业词典与纠错** | 无自定义热词表；出错靠键盘在草稿箱修改 | 支持「Add to vocabulary」自定义词典与「Correct that / Spell that」局部语音纠错 |
| **交互节奏** | Push-to-Talk（长按 `Space`）或 `app.stt.toggle`，贴合给 coding agent 下短指令 | 常驻监听（需口令休眠/唤醒），全免提顺手，但与频繁打字交替时易误收杂音 |
| **作用范围与宿主机链路** | 仅限 OMP（或 Tern 麦克风按钮）；WSL2 有 WSLg 零配置，Docker Desktop Hyper-V 需额外配音频桥 | 全 Windows 桌面任意窗口通用（IDE、浏览器、终端均可直接输入），直接用宿主机麦克风 |
| **中文离线支持（补充边界）** | 默认模型不支持；须改配 `whisper-large-v3-turbo`（CPU 较慢） | 原生离线支持简体中文（`zh-CN`）与繁体中文（`zh-TW`），但截至 2026 年文档 Fluid Dictation 主要覆盖英语及预览扩展的法/德/西语 |

### 选型结论（纯本地离线 + 纯英文输入）

- **非 Copilot+ PC（无 NPU）、主要在 OMP 内按住即说写英文指令、或环境有背景音乐/噪声**：优先用 **OMP 本地 `local/parakeet-tdt-0.6b-v2`**（嘈杂环境用默认 **`local/fluid-speech-pro`**），原始识别精度、抗噪和按键节奏均占优。
- **Copilot+ PC（可开 Fluid Dictation）或需要跨全 Windows 桌面通用并维护自定义项目词表**：优先用 **Windows 11 原生 Voice Access**，省去容器音频桥且有端侧 SLM 润色与词典纠偏。

---

### 纯语音输出实用性评估（本机 `19.8.4` 核查）

- **通道选择**：只听回复不碰麦克风时，使用独立于 `stt.enabled` 的 Speech Vocalizer。`/live`（GPT-Live）活跃期间会暂停 Vocalizer；其 `toggleMute()`（`src/live/controller.ts:364-365`）可在通话中静音麦克风并保留输出，但仍属双向通话会话，不是普通回复朗读模式。
- **长内容 + 表格 + 列表 + 代码的实用性（机制推断，未实测试听）**：
  - **短回复 / 状态汇报**：一两段自然语言结论配合 `speech.mode: yield`（轮末播报）适合边看别处边听。
  - **长内容 / 表格 / 列表 / 代码**：实用性低。`SpeakableStream` 会跳过行首 `|` 的表格行与行首代码围栏（```` ``` ```` / `~~~`；无前导竖线或缩进的格式不一定跳过），工具调用与工具输出也不读；剩余正文在 `speech.enhanced: false` 下不做全文摘要，按最多 280 字符分段连续读到底；开启 `speech.enhanced` 时按 Markdown 块由 tiny/smol 改写，单块超 4000 字符只把首尾各 2000 字符交给模型（中间省略），改写也可能精简内容。线性听取无法跳读或定位。
- **中文输出避坑**：本机默认 `speech.cloud` 关闭且未配 `modelRoles.speech`，直接打开只走纯英文 `local/phonon-31m`，中文不出声。配好中文 TTS 后仍应保持 **`speech.enhanced: false`**，因为内置 `src/prompts/system/speech-rewrite.md` 是全英文提示词且无保留原语言约束，开启后中文可能被改写成英文再送 TTS（详见 [OMP 语音输出与本地中文 TTS](voice-output-local-chinese-tts.md)）。

## See Also

- [OMP 语音输出与本地中文 TTS](voice-output-local-chinese-tts.md) — 语音输出配置、运行时行为与本地中文 TTS 部署
- [OMP 本地英文语音输入部署手册（无 Hugging Face / Docker Desktop Hyper-V）](voice-input-docker-hyperv-setup.md) — 面向无 WSL / Docker Desktop Hyper-V / HF 受阻环境的分步安装、SHA-256 校验与音频桥实操手册
- [OMP /model 内置端侧模型目录（local-inference）](bundled-local-models.md) — 早期 14 模型目录与 tiny/memory/judge 本地文本模型、CUDA 回退机制
- [OMP 快捷键与 `@` 引用面](../omp-config/keybindings-and-mentions.md) — 完整快捷键配置机制
- [Coding Agent 语音模型与听写生态](../ai-coding-agents/coding-agent-voice-models-and-dictation-landscape.md)
- [VS Code MAI 语音端点与 Copilot 边界](../copilot-gateway/vscode-mai-voice-endpoints-and-copilot-boundaries.md)
