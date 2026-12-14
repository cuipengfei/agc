# OMP 19.6.1 语音输出：设置项、Phonon 固定清单、`openai-speech` 客户端与纯本地中文 TTS 候选证据

> Source: 本机 `omp/19.6.1` 的 `dist/cli.js` 直读（`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/dist/cli.js`）、`omp` CLI 与 `pactl` 实测；Hugging Face 镜像与 ModelScope 探活；GitHub Releases API（`gucinc/phonon-31m`、`ardia-browser/ardia-voices`、`k2-fsa/sherpa-onnx`）；sherpa-onnx 官方文档、Kokoro 模型卡与第三方 CPU 测速
> Collected: 2026-12-14
> Published: 2026-12-14

## 1. 语音输出设置项与默认值（`dist/cli.js`）

- `speech.enabled`：boolean，默认 `false`，描述原文 “Speak the assistant's output aloud through the speakers as it streams”。
- `speech.cloud`：boolean，默认 `false`，描述原文 “Vocalize through the configured cloud speech models (openai-speech/xai-tts) in modelRoles.speech and its fallbacks, sending each spoken segment to that endpoint. Off keeps vocalization on local Phonon”。
- `speech.mode`：enum `all` / `assistant` / `yield`，默认 `assistant`；`all` = 正文 + thinking，`assistant` = 仅正文，`yield` = 只在轮末读最终消息。
- `speech.enhanced`：boolean，默认 `false`，用 `tiny`/`smol` 文本模型把回复改写成口语稿。
- `speech.voice`：enum，默认 `harper`；`speech.speed`：number，默认随 `speedCurve`，范围 `0.8–1.3`。
- `tts.localVoice`：enum，默认 `harper`，供 `tts` 工具与 `omp say` 使用；`tts.localSpeed`：number，范围同样 `0.8–1.3`。
- `speechgen.enabled`：boolean，默认 `false`，控制 agent 可调用的 `tts` 文件合成工具。
- Phonon 12 个音色 id：`harper`、`hadley`、`delia`、`everly`、`easton`、`preston`、`miles`、`trevor`、`maeve`、`bryony`、`edwin`、`hugh`；`speedCurve` 端点 `[0.8]` 与 `[1.3]`。
- 本机 `~/.omp/agent/config.yml` 现值：`speech.enabled: false`、`speech.mode: assistant`、`speech.enhanced: false`、`speech.voice: harper`、`tts.localVoice: harper`、`speechgen.enabled: false`、`modelRoles.tiny: sensenova/glm-5.3:max`、`modelRoles.dictation: local/fluid-speech-pro`。

## 2. `local/phonon-31m` 固定文件清单与下载器

模型定义内嵌于 `dist/cli.js`，两个仓库 revision 固定：

- `gradium/phonon-31m-en` revision `92741c5b07d085ff840e26fea8ce43110b87852f`
- `gradium/phonon-voices` revision `0ee17205f254b5abc43b266c8a0f215565c352f7`

每个音色向量的 `size` 均为 256,136 字节，目标路径 `voices/<id>.safetensors`。文件清单：

| 目标路径 | 字节 |
|---|---|
| `config.json` | 4,634 |
| `tokenizer.json` | 277,967 |
| `model.q8.gguf` | 64,512,352 |
| `voices/*.safetensors` × 12 | 256,136 每个，合计 3,073,632 |

四项相加（64,512,352 + 4,634 + 277,967 + 3,073,632）= 67,868,585 字节。12 个声线 + 3 个模型文件 = 15 个文件。

下载器行为（`pinned-hub-files`）：

- 基址硬编码 `const YUp="https://huggingface.co"`，不使用 `HF_ENDPOINT`。
- 每个文件先比 `stat` 字节数，再算 SHA-256；两者都对才跳过下载，否则写 `<target>.part` 后校验字节数与 SHA-256 再 `rename`。
- 全部通过后写标记文件 `.omp-ready`，内容为 `target sha256` 列表；`wQt(dir, files)` 直接比对标记文本，命中即整批跳过。
- 单文件下载超时 `JUp=1800000`（30 分钟）。

## 3. 自定义模型 schema 与 `openai-speech` 客户端

模型条目 schema 允许的语音相关字段：`voice?: string`、`speechFormats?: string[]`，以及 provider 级 `baseUrl`、`apiKey`、`api`。`vX(api)` 把 `openai-speech` / `xai-tts` 都映射为 `tts` kind。

`openai-speech` 实现（`YPt`）：

- 拒绝 `sampleRate` 与 `bitRate` 参数（报错文本 “openai-speech does not support sampleRate” / “... does not support bitRate”）。
- 请求体：`{model, input, response_format, voice?, speed?, instructions?}`，POST 到 `${baseUrl}/audio/speech`，带 `Authorization: Bearer <apiKey>` 与 `Content-Type: application/json`。
- 超时 `Nwd=60000`（60 秒），与调用方 signal 合并；非 2xx 抛 `SpeechApiError` 并带状态码；响应 `content-type` 含 `json` 时直接判错。
- 返回字节按 RIFF/WAVE 解析（`Kor`）：校验 `RIFF` / `WAVE` 头，读 `fmt ` 与 `data`，转 Float32 交给 `AudioPlayback`。

Vocalizer 侧选择模型的函数 `F7a`：只在 `api === "local-inference"`，或 `speech.cloud` 为真且该模型 `api` 属于 TTS 协议并声明支持 `wav` 时才纳入候选。即 `speech.cloud: true` 只放行 HTTP 协议，不校验地址是否为外网。

## 4. Vocalizer 运行时生命周期与 `SpeakableStream` 分块

生命周期（`dist/cli.js` 中的 `Cg` 实例）：

- 朗读中按 `Esc`：`if(Cg.isSpeaking()){Cg.clear(),this.ctx.lastEscapeTime=0;return}`，先清空播报且不触发 `doubleEscapeAction`。
- 收到新的 user 消息：`Cg.clear()`。
- 助手消息 `stopReason === "aborted"`：`Cg.clear()`；否则按 `speech.mode` 决定 `flush()`。
- `/live` 通话期间：`this.#a=Cg.suspend()`，通话结束再恢复。
- 存在 `duck()` / `unduck()`（把播放增益降到 `Mqo`），但没有在 STT 录音时自动调用；即按住 `Space` 录音不会自动静音正在播报的音频。
- 本地 TTS 由 `__omp_worker_tts` 子进程执行，`K7t` 封装；daemon 侧共享 speech 模块的策略为 `idleMs: 15 * 60_000`、`onIdle: "stop"`（沿用既有 STT 记录的 `daemon/modules/speech.ts` 条目）。

`SpeakableStream`（`OSe`）：

- 首段攒到 140 字符强制切分，之后每段 280 字符；停顿 `IDLE_FLUSH_MS = 1000` 触发 `flushIdle`。
- `flushIdle` 要求文本以 `.!?…` 等句末标点结尾，或长度已达 24 字符，否则不送合成。
- 过滤围栏代码块、表格、HTML、分隔线；分句正则只匹配英文标点加空格，不识别中文全角 `。！？，；`。

## 5. 本机现状实测

- `omp models --kind tts`：`local (1)`，仅 `phonon-31m` 一行，无云端 TTS。
- `~/.omp/agent/cache/tiny-models/`：只有 `FluidVoice-Labs/` 与 `istupakov/`，无 `tts/` 目录（Phonon 尚未下载）。
- `pactl list sinks short`：`RDPSink`，`module-rdp-sink.c`，`s16le 2ch 44100Hz`；`pactl info` 的 `Default Sink: RDPSink`、`Default Source: RDPSource`、`Server String: /run/user/1000/pulse/native`。
- 硬件：`nproc` 为 20；`free -h` 显示 `Mem: 15Gi`；`/usr/lib/wsl/lib/nvidia-smi` 存在，但缺 CUDA 13 运行时库（沿用既有结论：`libcublas`/`libcurand`/`libcudart` 缺失）。

## 6. 无 Hugging Face 备用源探测

- `hf-mirror.com`：对 `gradium/phonon-31m-en` 的 `config.json`、`model.q8.gguf`、`gradium/phonon-voices` 的 `voices/4SZHfMpw-p46Ywgs.safetensors`，以及 `FluidVoice-Labs/fluid-speech-pro-onnx` 的 `vocab.txt`，全部返回 `HTTP/2 308`，`location: https://huggingface.co/...`（`server: Caddy`）。即该镜像在本次代理出口下不提供替代内容。
- `modelscope.cn`：`https://modelscope.cn/api/v1/models/gradium/phonon-31m-en` 返回 `HTTP/1.1 404 Not Found`。
- GitHub `gucinc/phonon-31m` release `phonon-31m-1` 资产：`hf-gradium-phonon-31m-en-92741c5b.zip` 87,603,225 字节；`hf-gradium-phonon-voices-da6c9ec0-en-us-gb.zip` 5,931,612 字节；另有 `PhononModel-phonon-31m-en-25voices.zip` 91,418,695 字节。声线包 commit 前缀 `da6c9ec0` 与 OMP 锁定的 `0ee17205...` 不同，需按 OMP 清单逐一核对 SHA-256 才能使用。
- `ardia-browser/ardia-voices` release `phonon-31m-en-v0.7.1`：`phonon-31m-en-android.zip` 55,915,832 字节、`phonon-31m-en.aar` 132,936,282 字节（移动端产物，不是桌面 GGUF 清单）。

## 7. 中文 TTS 候选与纯 CPU 证据

`k2-fsa/sherpa-onnx` release `tts-models` 资产：

| 资产 | 字节 | 说明 |
|---|---|---|
| `kokoro-int8-multi-lang-v1_1.tar.bz2` | 147,052,523 | v1.1-zh int8，中文 + 英文 |
| `matcha-icefall-zh-en.tar.bz2` | 79,033,838 | 中英混读，更小 |
| `kokoro-multi-lang-v1_1.tar.bz2` | 364,855,331 | v1.1-zh 未量化 |

- `kokoro-multi-lang-v1_1` 来自 `hexgrad/Kokoro-82M-v1.1-zh`，支持中文与英文，103 个说话人，采样率 24000 Hz；中文数据由 LongMaoData 提供，专门加训了 100 个中文说话人。
- Kokoro-FastAPI 第三方测速（2 核 CPU 上限）：约 1.6 秒音频/秒；作者注明核数多于上限时差距更大，未测。
- Qwen3-TTS-0.6B INT8 在 CPU 上的对照：约 1.7 GB 权重、9 个 ONNX 子模型，自回归解码在 CPU 上慢于实时（sherpa-onnx issue 与第三方实测）。
- 社区封装 `https://github.com/hsiang-han/Kokoro-FastAPI-zh` 已迁移到 `Kokoro-82M-v1.1-zh` 并提供 OpenAI `/v1/audio/speech` 接口。

## 8. 未验证边界

- 示例配置里的 127.0.0.1:8880 是提案选定的本地端口，本次未实测占用。
- 把 `openai-speech` 指向 `http://127.0.0.1:<端口>/v1` 的端到端接线：协议、schema、WAV 解码路径均已核实，但本次未注册模型、未试听。
- Kokoro int8 在本机 20 核下的首音延迟与 RTF：只有他人 2 核数据。
- `gucinc` 声线包与 OMP 锁定 revision 的逐文件哈希一致性未核。
- Hyper-V Docker 容器的播放链路未实跑（仅 WSL2 本机 `RDPSink` 实测）。
