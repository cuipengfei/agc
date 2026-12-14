# OMP 语音输出：纯本地中文播报的可行路径与引擎选择

> Sources: 本机 `omp/19.6.1` `dist/cli.js` 直读与 CLI/`pactl` 实测, 2026-12-14; GitHub Releases API 与 sherpa-onnx 官方文档、Kokoro 模型卡, 2026-12-14
> Raw: [omp-voice-output-local-chinese-tts](../../raw/omp/2026-12-14-omp-voice-output-local-chinese-tts.md); [omp-voice-architecture-and-benchmarks](../../raw/omp/2026-12-14-omp-voice-architecture-and-benchmarks.md); [fluid-speech-pro-github-install-and-docker-audio](../../raw/omp/2026-12-14-fluid-speech-pro-github-install-and-docker-audio.md)
> Updated: 2026-12-14

## 概述

OMP `19.6.1` 唯一内置的本地 TTS 是纯英文的 `local/phonon-31m`，所以「纯本地 + 中文播报」需要在本机起一个 OpenAI 兼容的中文 TTS 服务，再用自定义 `openai-speech` 模型把它接进 `modelRoles.speech`。这条路径不需要改动 OMP 源码：协议、模型 schema、WAV 解码与 `AudioPlayback` 播放链路都在原生代码里，`speech.cloud: true` 只负责放行 HTTP 协议，不校验端点是否为外网，因此 `baseUrl` 指向 `127.0.0.1` 时全部流量留在回环。

## 为什么必须绕开内置模型

`local/phonon-31m` 的 12 个音色全部是美式/英式英语（默认 `harper`），模型定义里也没有中文能力；它由 Rust `omp-natives` 直接推理，无需额外 npm 运行时。中文回复时它没有可用输出，只能走外部 TTS 端点或换成 `/live` 通话通道。

## 接线四要素

1. **在 `~/.omp/agent/models.yml` 注册本地端点**：provider 级给 `baseUrl`、`apiKey`（本地服务可填占位值）、`api`，模型条目给 `id`、`voice`、`speechFormats: [wav]`。`voice` 与 `speechFormats` 都是模型条目的合法字段，`openai-speech` 会被映射为 `tts` kind。

```yaml
providers:
  local-tts:
    baseUrl: http://127.0.0.1:8880/v1
    apiKey: local
    api: openai-speech
    models:
      - id: kokoro-zh
        name: Kokoro v1.1 zh
        voice: <服务端音色 id>
        speechFormats: [wav]
```

2. **在 `~/.omp/agent/config.yml` 改四处**：`modelRoles.speech` 指向新模型，`speech.enabled: true`，`speech.cloud: true`，`speech.mode: yield`。`modelRoles.*` 不能靠 `omp config set` 写入（此前 `modelRoles.dictation` 实测报 `Unknown setting`），必须直接编辑文件。

```yaml
modelRoles:
  speech: local-tts/kokoro-zh
speech:
  enabled: true
  cloud: true
  mode: yield
  enhanced: false
```

3. **`mode` 选 `yield` 的理由**：`SpeakableStream` 的分句正则只认英文标点加空格，不识别中文全角 `。！？，；`。流式模式下中文段要攒到 140 字符（首段）或 280 字符（后续），或等 1000 毫秒停顿才送合成；`yield` 在轮末一次性按换行与同样阈值切段，既避免碎读，也让每段远低于 `openai-speech` 的 60 秒单请求超时。

4. **`enhanced` 保持关闭**：内置改写提示词是英文，中文输出用它有被改写成英文的风险；关闭后 `SpeakableStream` 仍会跳过代码块、表格、HTML 与分隔线，链接只读标签。

## 中文引擎选型

| 引擎 | 获取方式与体积 | 纯 CPU 表现 | 适用判断 |
|---|---|---|---|
| **`kokoro-int8-multi-lang-v1_1`（首选）** | `k2-fsa/sherpa-onnx` release `tts-models`，`kokoro-int8-multi-lang-v1_1.tar.bz2` 147,052,523 字节，纯 GitHub 下载 | 82M 参数 int8；社区封装在 2 核 CPU 上限下约 1.6 秒音频/秒 | v1.1-zh，103 个说话人、24000 Hz，中英混读适合夹代码标识符的回复；体积与速度都适合 20 核 / 15 GiB 的本机 |
| `matcha-icefall-zh-en`（轻量备选） | 同 release，`matcha-icefall-zh-en.tar.bz2` 79,033,838 字节 | 同为非自回归声学模型，CPU 友好 | 只要更小体积、音色要求不高时选它 |
| 自回归类（Qwen3-TTS-0.6B 等） | 权重约 1.7 GB、9 个 ONNX 子模型 | CPU 上慢于实时 | 无可用 GPU 时不选；本机缺 CUDA 13 运行时库，`nvidia-smi` 存在也不代表能跑 |

`sherpa-onnx` 只提供推理运行时，不提供 HTTP 服务，需要自写约几十行的 `/v1/audio/speech` 包装（校验请求体、`response_format: wav`、返回 RIFF 头）；不想自写包装时可用社区 `Kokoro-FastAPI-zh`，代价是运行体量更大。

## 运行时边界

- **一个自管后台进程**：Phonon 由 OMP 的 `__omp_worker_tts` 托管，空闲 15 分钟停止；本地中文 TTS 服务要自己启动与保活（可做 systemd 用户服务或空闲卸载权重）。
- **录音不自动静音**：Vocalizer 有 `duck()`/`unduck()`，但 STT 录音路径不调用它，按住 `Space` 说话时扬声器仍在播。中文输出与英文输入混用时建议带耳机，或先按一次 `Esc`。
- **`Esc` 是即时停播键**：朗读中按 `Esc` 会先清空播报队列并重置连按计时，不会触发 `doubleEscapeAction`；发新消息、`stopReason === "aborted"` 同样会清空。
- **请求形状是固定的**：`openai-speech` 只发 `{model, input, response_format, voice, speed, instructions}`，不支持 `sampleRate`/`bitRate`，响应必须是 WAV（JSON 响应直接判错）。

## 音频链路

播放走 `omp-natives` 的 `AudioPlayback`，与语音输入共用 PulseAudio → ALSA 回退。WSL2 本机实测 `Default Sink: RDPSink`（`module-rdp-sink.c`、`s16le 2ch 44100Hz`），装好权重即可直接出声；Hyper-V Docker 容器复用 [语音输入部署手册](voice-input-docker-hyperv-setup.md) 的分支 A1（PulseAudio TCP 4713 的 `sink_name=output` 同时承担播音），A2 与 USB/IP 分支只传麦克风输入，播放需另开通道。

## 未验证清单

- `127.0.0.1` 端点注册与试听的端到端链路。
- Kokoro int8 在本机的首音延迟与 RTF（现有数据来自他人 2 核环境）。
- `gucinc/phonon-31m` 转存包与 OMP 锁定 revision 的逐文件哈希一致性；离线预装 Phonon 时仍以 OMP 自身 `.omp-ready` 的 SHA-256 校验为准。

## See Also

- [OMP 原生语音架构、模型评测与 Windows Voice Access 对照](native-voice-and-windows-comparison.md) — 三通道隔离、TTS 全量清单、Vocalizer 生命周期与 Phonon 固定文件校验
- [OMP 本地英文语音输入部署手册（无 Hugging Face / Docker Desktop Hyper-V）](voice-input-docker-hyperv-setup.md) — 音频桥三分支与无 HF 预装流程
- [OMP /model 内置端侧模型目录（local-inference）](bundled-local-models.md) — `local` provider 的模型登记与设备回退
