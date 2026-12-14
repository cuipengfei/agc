# OMP `local/fluid-speech-pro` GitHub 原版安装、SHA-256 核验、本机实测与 Hyper-V Docker 音频桥证据

> Source: Hugging Face Blobs/Tree/Commits API (`FluidVoice-Labs/fluid-speech-pro-onnx`, `FluidVoice-Labs/fluid-speech-pro`, `istupakov/silero-vad-onnx`), npm registry (`sherpa-onnx-node@2.0.3`, `sherpa-onnx-linux-x64@2.0.3`), GitHub Releases (`Loquela-Public/loquela-models@models-1`, `snakers4/silero-vad`, `TypeWhisper/typewhisper-win@model-fluid-speech-pro-int8-v1`), `can1357/oh-my-pi@0bc4fde72f813bbefc64acde1da22ae4cbc36b25` 源码, 本机 `omp/19.6.1` 实测, PulseAudio/Docker Desktop 官方文档
> Collected: 2026-12-14
> Published: 2026-12-14

## 1. OMP 本地缓存与下载机制（源码 `can1357/oh-my-pi@0bc4fde7`）

- 模型缓存根目录函数 `getTinyModelsCacheDir()` 定义在 `packages/utils/src/dirs.ts:1219-1221`：默认返回 `~/.omp/agent/cache/tiny-models`（即 `/home/<USER>/.omp/agent/cache/tiny-models`）；若启用 XDG 缓存分流则返回 `$XDG_CACHE_HOME/omp/cache/tiny-models`。
- `packages/coding-agent/src/stt/asr-worker.ts:58` 固定常量 `const HF_RESOLVE_BASE = "https://huggingface.co";`，第 264 行拼接 `${HF_RESOLVE_BASE}/${repo}/resolve/${revision}/${filename}`，不读取 `HF_ENDPOINT` 环境变量。
- `packages/coding-agent/src/stt/asr-worker.ts:343-349` 的 `ensureHubFile` 检查目标路径是否存在且 `stats.size > 0`；文件存在且非空时直接跳过联网下载。
- `packages/coding-agent/src/stt/asr-worker.ts:313-331` 读取 `stt/models.ts` 中 `fluid-speech-pro` 的 `files`（`encoder-model.int8.onnx`、`decoder.int8.onnx`、`joiner.int8.onnx`、`vocab.txt`）与 `externalData`（`encoder-model.int8.onnx.data`、`decoder.int8.onnx.data`、`joiner.int8.onnx.data`），无 `revision` 字段，缓存目录为 `<tiny-models>/FluidVoice-Labs/fluid-speech-pro-onnx/`。
- Silero VAD 缓存路径见 `packages/coding-agent/src/stt/asr-worker.ts:63-64,355-367`：`<tiny-models>/istupakov/silero-vad-onnx/silero_vad.onnx`。
- 推理运行时安装路径见 `packages/coding-agent/src/stt/sherpa-runtime.ts:12-14,112-119`：固定版本 `sherpa-onnx-node@2.0.3` 及其平台原生包（Linux x64 为 `sherpa-onnx-linux-x64@2.0.3`），首次使用时由 Bun 从 npm registry 安装至 `path.join(path.dirname(getTinyModelsCacheDir()), "stt-runtime", "sherpa-2.0.3")`，即 `~/.omp/agent/cache/stt-runtime/sherpa-2.0.3/`。
- `packages/coding-agent/src/stt/asr-worker.ts:415,422` 与 `:396-401`：`loadSherpaModel` 固定 `provider: "cpu"`，线程数 `numThreads = Math.max(1, Math.min(4, os.availableParallelism()))`（最多 4 线程）；Silero VAD 固定 `provider: "cpu"`、`numThreads: 1`。不调用 GPU，且忽略 `providers.tinyModelDevice` / `PI_TINY_DEVICE`。
- `packages/coding-agent/src/daemon/modules/speech.ts:1-8,21-27`：OMP daemon 维护单一共享 warm worker（进程参数 `__omp_worker_stt`）供多会话复用；`SPEECH_POLICY` 设为 `idleMs: 15 * 60_000`、`onIdle: "stop"`，空闲 15 分钟自动退出释放内存。

## 2. 官方文件精确体积与 SHA-256（2026-12-14 API 实查）

直接查询 `https://huggingface.co/api/models/FluidVoice-Labs/fluid-speech-pro-onnx/tree/main`、`https://huggingface.co/api/models/istupakov/silero-vad-onnx/tree/main`、`https://huggingface.co/FluidVoice-Labs/fluid-speech-pro-onnx/resolve/main/vocab.txt` 与 `https://registry.npmjs.org/{sherpa-onnx-node,sherpa-onnx-linux-x64}/2.0.3`：

- `encoder-model.int8.onnx`：955,592 bytes（955.6 KB），SHA-256 `07ad77459bd3bb165c2c53e978ed1dfd64c6e129b18af2ec5ee38343be1d4451`
- `encoder-model.int8.onnx.data`：745,971,712 bytes（745.97 MB / 711.41 MiB），SHA-256 `d2f8bfbb1fa399f207cde85aa3fabee0d67f6730cb31cbf31832c10de69f9c3c`
- `decoder.int8.onnx`：4,797 bytes（4.8 KB），SHA-256 `0bd3e225124a8a90373e500f62516270fd85fdf42237aa569489b232d21cac08`
- `decoder.int8.onnx.data`：47,251,456 bytes（47.25 MB / 45.06 MiB），SHA-256 `632c3cbf59d3e52d2f7f4dda3bf8e28c045f7a3bb3dbef0f44529ba63926efaa`
- `joiner.int8.onnx`：2,754 bytes（2.8 KB），SHA-256 `c0e995b659ed5e15fc0c38408ee56cd9a03e6d3329f304c32b9d5017c8cdd381`
- `joiner.int8.onnx.data`：6,564,352 bytes（6.56 MB / 6.26 MiB），SHA-256 `7473427ab99417fae8cf7025ba11507cb5dcc223194bae2f79064dde0936d0af`
- `vocab.txt`：93,939 bytes（93.9 KB），SHA-256 `d58544679ea4bc6ac563d1f545eb7d474bd6cfa467f0a6e2c1dc1c7d37e3c35d`
- Fluid Speech Pro 本体 7 文件合计：800,844,602 bytes = 800.84 MB（763.75 MiB）。
- `silero_vad.onnx`：2,204,103 bytes = 2.20 MB（2.10 MiB），SHA-256 `f6f4407b41e05e277e7f5cfd9b9ae957b1dfe763c6076a934734c0b448e09b31`。
- `sherpa-onnx-node@2.0.3` 解压大小 `unpackedSize`: 74,362 bytes（74 KB）；`sherpa-onnx-linux-x64@2.0.3` 解压大小 `unpackedSize`: 33,840,972 bytes（33.84 MB）；运行时合计 33.92 MB（32.35 MiB）。
- 磁盘总计：800.84 MB + 2.20 MB + 33.92 MB = 836.96 MB（约 837 MB / 798 MiB）。

## 3. 替代下载源核验与避坑（2026-12-14 实测）

### 已验真 GitHub 原版源

1. **Fluid Speech Pro 本体**：`https://github.com/Loquela-Public/loquela-models/releases/tag/models-1`
   - 直链：`https://github.com/Loquela-Public/loquela-models/releases/download/models-1/fluid-speech-pro-1.0-int8.tar.bz2`
   - 压缩包精确大小：723,914,004 bytes（约 724 MB / 690.4 MiB），整包 SHA-256：`b1446040b4ea056e1dc500d8e9271f87d36b5068e12c37c03286c7bdb388df4f`。
   - 仓库 `README.md:46` 与包内 `NOTICE` 原文摘录：
     > Source: https://huggingface.co/FluidVoice-Labs/fluid-speech-pro-onnx at revision fa588e9f87f1b9ad0ca2e2d8f7eaf84dc3803581
     > Changes by Loquela: Repacked unchanged (the publisher's int8 sherpa-onnx files); vocab.txt is included as tokens.txt. The publisher's own NOTICE is NOTICE.upstream.
   - 包内目录结构：带一层顶目录 `fluid-speech-pro-1.0-int8/`，解压时需去掉顶目录（如 `--strip-components=1`）；内含 6 个原版 `.onnx`/`.onnx.data` 文件、改名为 `tokens.txt` 的原版 `vocab.txt`（93,939 bytes，SHA-256 为 `d58544679ea4bc6ac563d1f545eb7d474bd6cfa467f0a6e2c1dc1c7d37e3c35d`，须重命名为 `vocab.txt` 方可被 OMP 识别），以及 `LICENSE`、`NOTICE`、`NOTICE.upstream`。
   - Loquela `catalog.json` 中对 `fluid-speech-pro-1.0-int8` 标注：`size_mb: 724`、`ram_mb: 1202`。

2. **Silero VAD 官方 GitHub 原仓**：
   - 直链：`https://raw.githubusercontent.com/snakers4/silero-vad/master/src/silero_vad/data/silero_vad.onnx`（仓库 `https://github.com/snakers4/silero-vad`，2026-11-23 发布 `v6.3`）。
   - 实测大小 2,204,103 bytes，SHA-256 `f6f4407b41e05e277e7f5cfd9b9ae957b1dfe763c6076a934734c0b448e09b31`，与 `istupakov/silero-vad-onnx/silero_vad.onnx` 逐位完全一致。

3. **其他可用镜像（供不依赖 GitHub 时备选）**：
   - `https://hf-mirror.com`：2026-12-14 实测 `FluidVoice-Labs/fluid-speech-pro-onnx`（30 files）与 `istupakov/silero-vad-onnx`（6 files）均返回 HTTP 200，HEAD 探测 `vocab.txt`（93,939 bytes）与 `silero_vad.onnx`（2,204,103 bytes）均返回 `200`。

### 已排除的非原版 GitHub Release（不可直接用于 OMP）

- `https://github.com/TypeWhisper/typewhisper-win/releases/tag/model-fluid-speech-pro-int8-v1`（2026-11-14 发布）：
  - Release 说明原文：`TypeWhisper quantized its float files to int8 with eng/quantize_fluid_speech_pro.py (onnx 1.18.0, onnxruntime 1.22.1): dynamic quantization like csukuangfj/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8, with the encoder's convolutions left in float. tokens.txt is FluidVoice's vocab.txt.`
  - 资产清单为重新量化的合并单文件：`encoder.int8.onnx`（881,939,749 bytes，SHA-256 `44a0312c...`）、`decoder.int8.onnx`（11,845,274 bytes）、`joiner.int8.onnx`（6,355,277 bytes）、`tokens.txt`，无 `.onnx.data` 外置权重分片，文件名与哈希均不匹配 OMP。

## 4. 下载提速与本机 WSL2 端到端实测（2026-12-14，已脱敏）

- 高延迟透明代理链路上，`curl` 单连接拉取 `release-assets.githubusercontent.com` 仅约 58–60 KB/s；改用 Python 12 路 HTTP Keep-Alive Range（4 MiB 分片，173 片，定时每 180 秒或遇 401/403/410 刷新 GitHub 预签名 URL）实测吞吐升至 2.15–2.26 MiB/s。
- 解压并将 `tokens.txt` 改名为 `vocab.txt` 后，对目标目录内全部 8 个文件执行 `sha256sum -c`，8/8 全部返回 `OK`。
- OMP 配置命令行为实测（`omp/19.6.1`）：
  - `omp config set stt.enabled true` 成功写入 `~/.omp/agent/config.yml`。
  - `omp config set stt.submitTrigger release` / `never` 成功写入 `~/.omp/agent/config.yml`。
  - `omp config set modelRoles.dictation local/fluid-speech-pro` 返回 `Unknown setting: modelRoles.dictation`；需直接编辑 `~/.omp/agent/config.yml` 在 `modelRoles:` 块下添加 `dictation: local/fluid-speech-pro`。
  - `roleCandidatePool("dictation", ...)`（`packages/coding-agent/src/config/model-roles.ts:105-107`）调用 `registry.getAvailable("all")`，不受 `enabledModels` 列表过滤。
- WSL2 音频环境实测（Ubuntu + WSLg）：
  - `dpkg -S`：`libpulse-simple.so.0` 来自 `libpulse0:amd64`，`libasound.so.2` 来自 `libasound2t64:amd64`；`/mnt/wslg/PulseServer` 由 Windows WSLg 挂载。
  - `pactl info` 与 `pactl list sources short`（未设 `PULSE_SERVER`）：`Server String: /run/user/1000/pulse/native`、`User Name: wslg`、`Server Name: pulseaudio`（`17.0`）、`Default Sink: RDPSink`、`Default Source: RDPSource`（`module-rdp-source.c`, `s16le 1ch 44100Hz`）。
- 首次英文听写触发后实测：
  - `~/.omp/agent/cache/stt-runtime/sherpa-2.0.3/node_modules/` 自动安装了 `sherpa-onnx-node/` 与 `sherpa-onnx-linux-x64/`。
  - `__omp_worker_stt` 进程（由 `__omp_worker_daemon` 托管）`/proc/<pid>/maps` 映射了 `libonnxruntime.so`、`libsherpa-onnx-c-api.so`、`sherpa-onnx.node` 及 3 个 `.onnx.data` 文件。
  - `/proc/<pid>/smaps_rollup` 实测：`Rss: 1223624 kB`（约 1.17 GiB）、`Pss: 1174984 kB`（约 1.12 GiB）、`Pss_Anon / Private_Dirty: 504904 kB`（约 493 MiB，不可回收匿名堆）、`Pss_File: 670080 kB`（约 654 MiB，`mmap` 权重与共享库文件页缓存）。
  - 空闲状态下间隔 1.5 秒采样 `/proc/<pid>/stat`：累计 CPU 时间 221.39 s（冷启动与两次转写期间 4 线程累计），当前瞬时 CPU 为 `0.0%`。
  - 公开同架构对照参考：`gauravvij/parakeet-optimization` 报告 ONNX Runtime CPU 跑 Parakeet TDT 0.6B v3 int8 峰值 RSS 为 1.1–1.5 GB；`k2-fsa/sherpa-onnx#2626` 报告 int8 加载常驻 1.23 GB。

## 5. 无 WSL 环境（Windows 宿主机 + Docker Desktop Hyper-V）音频桥机制证据

- **OMP 远端 PulseAudio 原生支持**（`crates/voice/src/device/linux.rs:254-322`）：
  - `REMOTE_PULSE_LATENCY_MS = 200`；当环境变量 `PULSE_SERVER` 非空且未设 `PULSE_LATENCY_MSEC` 时，自动采用 200 ms 缓冲目标（3× backlog）抵御跨网络/跨 VM 抖动；若设置了正整数 `PULSE_LATENCY_MSEC` 则以其为准（不低于 `period_ms`）。
  - PulseAudio 不可用时自动回退 ALSA `default` / `plug:default`（`crates/voice/src/device/linux.rs:201-215,585-605`）。
- **分支 A1：Windows 宿主机 PulseAudio TCP**（PulseAudio 官方 Network Setup 与 `module-waveout` 文档，`https://freedesktop.org/wiki/Software/PulseAudio/Documentation/User/Network/`、`https://freedesktop.org/wiki/Software/PulseAudio/Documentation/User/Modules/`）：
  - `default.pa` 需启用录音 `load-module module-waveout sink_name=output source_name=input record=1`（旧播放教程常设为 `record=0` 导致无输入源）。
  - TCP 模块须用 `auth-ip-acl` 限制仅放行 `127.0.0.1` 与 Hyper-V 虚拟网段（例如 `172.16.0.0/12` 或精确 vSwitch 子网），并在 Windows 防火墙仅对该 Hyper-V 网卡放行 TCP `4713`，避免对 `0.0.0.0` 无鉴权开放。
  - 容器安装 `libpulse0` 并传入 `-e PULSE_SERVER=tcp:host.docker.internal:4713`（Docker Desktop on Hyper-V）或宿主机 Hyper-V 网关 IP。
  - 已知风险：经典 Win32 `pulseaudio.exe` 多年未维护，部分 Windows 11 声卡驱动启用 `record=1` 时可能不稳定或无声。
- **分支 A2：Windows FFmpeg (dshow) 推 16 kHz PCM 到容器内 Linux PulseAudio 虚拟源**：
  - 宿主机用 `ffmpeg -f dshow -i audio="<MIC_NAME>" -ac 1 -ar 16000 -f s16le tcp://<TARGET_IP>:<PORT>` 采集 Windows 默认麦，推入容器内现代 Linux PulseAudio（加载 `module-pipe-source` 或 `module-simple-protocol-tcp` 暴露为默认 Source），绕过 `pulseaudio.exe` 的 win32 驱动问题且不独占 Windows 麦克风。
- **分支 B：外接 USB 麦克风经 USB/IP 直通**（Docker 官方文档 `https://docs.docker.com/desktop/features/usbip/`）：
  - 仅适用外接 USB 麦/声卡（主板内置 HDA/Intel SST 麦不可用）。Windows 安装 `usbipd-win` 共享设备，Linux VM/容器通过 USB/IP 挂载（需内核支持 `vhci-hcd` 与 `snd-usb-audio`），容器加 `--device /dev/snd` 与 `libasound2t64` / `libasound2`；代价是挂载期间 Windows 宿主机失去该 USB 麦使用权。
- **验证状态标注**：上述 Hyper-V Docker 音频桥三分支在本会话中仅作源码与文档核查，尚未在无 WSL 的目标 Hyper-V Windows 宿主机上实跑验证。
