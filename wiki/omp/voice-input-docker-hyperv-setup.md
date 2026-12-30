# OMP 本地英文语音输入部署手册（无 Hugging Face / Docker Desktop Hyper-V）

> Sources: `can1357/oh-my-pi@0bc4fde7` 源码与官方文档, 2026-12-14; Hugging Face / npm / GitHub Releases 哈希核验与本机 `omp/19.6.1` 实测, 2026-12-14; PulseAudio 与 Docker Desktop 官方文档, 2026-12-14; OMP 19.9.0 发布说明及本机源码核对, 2026-12-30
> Raw: [fluid-speech-pro-github-install-and-docker-audio](../../raw/omp/2026-12-14-fluid-speech-pro-github-install-and-docker-audio.md); [omp-voice-architecture-and-benchmarks](../../raw/omp/2026-12-14-omp-voice-architecture-and-benchmarks.md); [OMP 19.9.0 发布说明](../../raw/omp/2026-12-30-omp-release-19-9-0.md); [OMP 19.9.0 本机源码核对](../../raw/omp-config/2026-12-30-omp-19-9-0-config-delta-and-yield-to-ask-audit.md)
> Updated: 2026-12-30

## 适用场景与前置条件

本手册面向 **Windows 宿主机 + Docker Desktop（Hyper-V 后端、无 WSL）** 且 **无法访问 `huggingface.co`、可以访问 GitHub** 的机器，目标是给容器内的 OMP 配好**纯本地离线、纯英文语音输入（`local/fluid-speech-pro`）**，保持语音输出关闭。

- 运行边界：`local/fluid-speech-pro`（0.63B，25 种欧洲语言不含中文）在 OMP 中固定纯 CPU 推理（`provider: "cpu"`，最多 4 线程，不调用 GPU，源码 `packages/coding-agent/src/stt/asr-worker.ts:415,422`）。
- 磁盘预算：合计约 837 MB（模型 7 文件 800.84 MB + Silero VAD 2.20 MB + 首次录音自动安装的 `sherpa-onnx-node@2.0.3` 33.92 MB）。
- 内存基线：本机 `omp/19.6.1` 实测常驻 RSS 1223624 kB（约 1.17 GiB）、PSS 1174984 kB（约 1.12 GiB），其中不可回收匿名堆 `Pss_Anon` 为 504904 kB（约 493 MiB），其余 670080 kB（约 654 MiB）为 `mmap` 只读权重文件页缓存；空闲瞬时 CPU 实测 0.0%；连续 15 分钟不用语音输入时，OMP daemon 自动停止 `__omp_worker_stt` 释放内存（`packages/coding-agent/src/daemon/modules/speech.ts:21-27`）。
- 缓存前提：OMP 将模型基址固定为 `https://huggingface.co`（`asr-worker.ts:58`，不读取 `HF_ENDPOINT`），但 `ensureHubFile`（`asr-worker.ts:343-349`）检测到缓存目标路径存在且字节数大于 0 即直接跳过联网。因此预先放入原版 8 个文件即可完全绕过 Hugging Face。

---

## Step 1：从已核验的 GitHub 源预装模型与 Silero VAD

默认缓存根由 `getTinyModelsCacheDir()` 返回 `~/.omp/agent/cache/tiny-models`（启用 XDG 缓存分流时改为 `$XDG_CACHE_HOME/omp/cache/tiny-models`，见 `packages/utils/src/dirs.ts:1219-1221`）。以下路径以容器内 OMP 运行用户的 `$HOME` 为准。

1. 创建两个目标目录：
   - 模型目录：`~/.omp/agent/cache/tiny-models/FluidVoice-Labs/fluid-speech-pro-onnx/`
   - VAD 目录：`~/.omp/agent/cache/tiny-models/istupakov/silero-vad-onnx/`

2. 下载并校验原版包（仅使用下方两个已验真 GitHub 源；`TypeWhisper/typewhisper-win` 的 `model-fluid-speech-pro-int8-v1` 为自写脚本重导出的合并单文件，缺少 `.onnx.data` 外置分片且文件名和哈希均不匹配 OMP，不可选用）：
   - **Fluid Speech Pro 本体（723,914,004 bytes，整包 SHA-256 `b1446040b4ea056e1dc500d8e9271f87d36b5068e12c37c03286c7bdb388df4f`）**：
     `https://github.com/Loquela-Public/loquela-models/releases/download/models-1/fluid-speech-pro-1.0-int8.tar.bz2`
   - **Silero VAD（2,204,103 bytes，原作者官方仓）**：
     `https://raw.githubusercontent.com/snakers4/silero-vad/master/src/silero_vad/data/silero_vad.onnx` → 保存为 `~/.omp/agent/cache/tiny-models/istupakov/silero-vad-onnx/silero_vad.onnx`
   - 速度提示：高延迟链路下单连接拉取 GitHub Release 可能只有 58–60 KB/s；可用 12 路 HTTP Keep-Alive Range 分片下载（4 MiB/片，共 173 片，每 180 秒或遇 401/403/410 时重新 HEAD 刷新 302 预签名链接，本机实测 2.15–2.26 MiB/s）。

3. 解压并修正词表文件名：
   - 将 `fluid-speech-pro-1.0-int8.tar.bz2` 解压到 `~/.omp/agent/cache/tiny-models/FluidVoice-Labs/fluid-speech-pro-onnx/`，剥离压缩包内顶层目录 `fluid-speech-pro-1.0-int8/`（如 `tar -xjf ... --strip-components=1`）。
   - 该压缩包按其 `NOTICE` 将官方 `vocab.txt` 命名为 `tokens.txt`（内容与 SHA-256 逐位一致）；将其重命名为 `vocab.txt`。
   - 删除临时 `.tar.bz2` 压缩包与断点文件。

4. 运行 `sha256sum -c` 对全部 8 个文件逐位校验，对照下表（直接取自 Hugging Face 官方 API，2026-12-14）：

| 相对缓存根路径（位于 `tiny-models/` 下） | 精确大小（bytes） | 官方 SHA-256 |
|---|---|---|
| `FluidVoice-Labs/fluid-speech-pro-onnx/encoder-model.int8.onnx` | 955,592 | `07ad77459bd3bb165c2c53e978ed1dfd64c6e129b18af2ec5ee38343be1d4451` |
| `FluidVoice-Labs/fluid-speech-pro-onnx/encoder-model.int8.onnx.data` | 745,971,712 | `d2f8bfbb1fa399f207cde85aa3fabee0d67f6730cb31cbf31832c10de69f9c3c` |
| `FluidVoice-Labs/fluid-speech-pro-onnx/decoder.int8.onnx` | 4,797 | `0bd3e225124a8a90373e500f62516270fd85fdf42237aa569489b232d21cac08` |
| `FluidVoice-Labs/fluid-speech-pro-onnx/decoder.int8.onnx.data` | 47,251,456 | `632c3cbf59d3e52d2f7f4dda3bf8e28c045f7a3bb3dbef0f44529ba63926efaa` |
| `FluidVoice-Labs/fluid-speech-pro-onnx/joiner.int8.onnx` | 2,754 | `c0e995b659ed5e15fc0c38408ee56cd9a03e6d3329f304c32b9d5017c8cdd381` |
| `FluidVoice-Labs/fluid-speech-pro-onnx/joiner.int8.onnx.data` | 6,564,352 | `7473427ab99417fae8cf7025ba11507cb5dcc223194bae2f79064dde0936d0af` |
| `FluidVoice-Labs/fluid-speech-pro-onnx/vocab.txt` | 93,939 | `d58544679ea4bc6ac563d1f545eb7d474bd6cfa467f0a6e2c1dc1c7d37e3c35d` |
| `istupakov/silero-vad-onnx/silero_vad.onnx` | 2,204,103 | `f6f4407b41e05e277e7f5cfd9b9ae957b1dfe763c6076a934734c0b448e09b31` |

**Step 1 完成判据**：`sha256sum -c` 输出 8/8 全部 `OK`；目录中是 `vocab.txt`（无残留 `tokens.txt`）；临时压缩包已清除。

---

## Step 2：配置 Windows 宿主机 ↔ Docker Desktop（Hyper-V）麦克风音频桥

**验证边界**：本节三个 Hyper-V Docker 分支依据 `crates/voice/src/device/linux.rs` 源码及 PulseAudio / Docker 官方文档整理，**尚未在无 WSL 的目标 Hyper-V 宿主机上实跑验收**。执行时按本节判据实测确认。

OMP Linux 后端按顺序尝试运行时动态加载 `libpulse-simple.so.0`（PulseAudio），失败才回退 `libasound.so.2`（ALSA `default` / `plug:default`）。当环境变量 `PULSE_SERVER` 非空时，OMP 自动启用 `REMOTE_PULSE_LATENCY_MS = 200`（200 ms 缓冲）抵抗跨宿主机网络抖动（`crates/voice/src/device/linux.rs:254-322,585-605`）。

按宿主机麦克风形态选一个分支执行：

### 分支 A1（默认首选，内置麦与外接麦通用、不独占宿主机麦）：Windows PulseAudio TCP

1. **Windows 宿主机侧**：
   - 运行 Windows 版 `pulseaudio.exe`，编辑 `etc/pulse/default.pa`：
     - 启用录音模块：`load-module module-waveout sink_name=output source_name=input record=1`（确保 `record=1`，勿沿用纯播音教程的 `record=0`）。
     - 仅对本机与 Hyper-V 虚拟网段开放 TCP 4713，避免对局域网无鉴权开放：`load-module module-native-protocol-tcp auth-ip-acl=127.0.0.1;172.16.0.0/12`（收窄至实际 Hyper-V vSwitch 子网更佳）。
   - Windows 防火墙仅对该 Hyper-V 虚拟交换机网卡放行 TCP `4713`，并在 Windows 隐私设置中允许桌面应用访问麦克风。
2. **容器侧**：
   - 安装 PulseAudio 客户端库与探测工具：`libpulse0`（提供 `libpulse-simple.so.0`）与 `pulseaudio-utils`（提供 `pactl`）。
   - 启动容器传入：`-e PULSE_SERVER=tcp:host.docker.internal:4713`（若为独立 Hyper-V Linux VM，改用宿主机在该 Hyper-V vSwitch 上的网关 IP）。

### 分支 A2（若 Windows 11 下 `pulseaudio.exe` 开启 `record=1` 崩溃或无声）：Windows FFmpeg 推流 → 容器内 Linux PulseAudio

1. 容器内运行现代 Linux `pulseaudio`，加载 `module-pipe-source` 或 `module-simple-protocol-tcp` 建立 16000 Hz 单声道虚拟录音源并设为默认 Source。
2. Windows 宿主机运行 `ffmpeg -f dshow -i audio="<麦克风名>" -ac 1 -ar 16000 -f s16le tcp://<目标IP>:<端口>` 推送原始 PCM 流。
3. 容器内 OMP 照常读取本地默认 PulseAudio 源，绕开老旧 Win32 `pulseaudio.exe` 驱动兼容性且不独占宿主机麦。

### 分支 B（仅限外接 USB 麦克风，且允许容器独占该设备）：USB/IP 直通

1. 笔记本主板内置麦（HDA / Intel SST）不可用此路；仅外接 USB 麦适用。
2. Windows 装 `usbipd-win` 绑定并共享 USB 麦；按 Docker 官方 USB/IP 指南（`https://docs.docker.com/desktop/features/usbip/`）或自建 Hyper-V VM 中的 `vhci-hcd` + `snd-usb-audio` 挂出 `/dev/snd/*`。
3. 容器安装 `libasound2t64`（旧发行版为 `libasound2`）并挂载 `--device /dev/snd`；不设 `PULSE_SERVER` 时 OMP 自动回退 ALSA 录音。

**Step 2 完成判据**：
- 分支 A1 / A2：容器内执行 `pactl info` 与 `pactl list sources short` 成功返回服务端信息，且存在非 `.monitor` 的可用录音源（`Default Source` 指向对应输入源）；用 `parecord --rate=16000 --channels=1 --format=s16le` 录 2 秒能写入非静音音频。
- 分支 B：容器内存在 `/dev/snd/pcmC*c` 录音节点，且 `arecord -l` 列出目标 USB 麦克风。

*(对照注：WSL2 环境下无需执行 Step 2；本机 WSL2 实测 WSLg 已自动提供 `/run/user/1000/pulse/native` 并绑定 `Default Source: RDPSource`、`libpulse0` 已安装。)*

---

## Step 3：配置 OMP 仅启用本地英文语音输入

1. 通过 CLI 开启听写并设置发送策略（`never` 表示松手先入输入框草稿，便于检查与改错后再按 `Enter`；也可按需设 `say-submit`、`release-complete` 或 `release`）：

```sh
omp config set stt.enabled true
omp config set stt.submitTrigger never
omp config set stt.language en
```

2. 显式固定听写模型角色：`omp config set` 不接受 `modelRoles.*`（实测报错 `Unknown setting: modelRoles.dictation`），直接编辑 `~/.omp/agent/config.yml`，在 `modelRoles:` 下加入：

```yaml
modelRoles:
  dictation: local/fluid-speech-pro
```

   注：`roleCandidatePool("dictation", ...)` 读取 `registry.getAvailable("all")`（`packages/coding-agent/src/config/model-roles.ts:105-107`），`enabledModels` 列表中无需额外加入 `local/*`。
3. 核对语音输出保持关闭：确认 `~/.omp/agent/config.yml` 中 `speech.enabled: false` 与 `speechgen.enabled: false`（不触发任何本地 TTS 下载）。
4. 快捷键分支（仅在终端不发送长按重复键时配置）：默认长按 `Space`（`app.stt.pushToTalk`）录音。若在容器终端里长按 `Space` 连续打出空格而不触发录音，创建 `~/.omp/agent/keybindings.yml` 改用按一下开关录音：

```yaml
app.stt.pushToTalk: []
app.stt.toggle: Ctrl+Shift+S
```

**Step 3 完成判据**：
- `omp config get stt.enabled` 返回 `true`，`omp config get stt.submitTrigger` 返回 `never`（或用户选定值），`omp config get stt.language` 返回 `en`。
- `omp config list --scope global --json` 正常解析无报错；`~/.omp/agent/config.yml` 的 `modelRoles.dictation` 为 `local/fluid-speech-pro`，`speech.enabled` 与 `speechgen.enabled` 均为 `false`。

> **Status: Outdated** (2026-12-30)
>
> Step 3 及上述完成判据中对 `speechgen.enabled` 的检查适用于旧版本。OMP 19.9.0 中，检查 `speech.enabled: false` 以关闭自动朗读。若部署需要禁用全部 Eval 媒体功能（包括文件语音合成、图像和视频），检查 `media.enabled: false`；若要保留图像生成，则保持 `media.enabled: true`，且不要调用语音合成 action。详见 [OMP 19.9.0 版本综述](release-19-9-0.md)。

---

## Step 4：触发一次性 npm 运行时安装与端到端验收

1. 在容器内新开 OMP 会话，按住 `Space`（或所绑 `app.stt.toggle` 键）说一句英文后松手。
2. 首次录音时，OMP 通过 Bun 从 npm registry 自动安装 `sherpa-onnx-node@2.0.3` 与 `sherpa-onnx-linux-x64@2.0.3`（共 33.92 MB）至 `~/.omp/agent/cache/stt-runtime/sherpa-2.0.3/`（`packages/coding-agent/src/stt/sherpa-runtime.ts:12-14,112-119`）。此步访问 npm 而非 Hugging Face；若默认 npm 源不可达，可在启动前设 `NPM_CONFIG_REGISTRY=https://registry.npmmirror.com`。
3. 如使用自编译/非 FHS Linux 镜像缺少 `libstdc++.so.6` / `libgcc_s.so.1` 加载路径，按 `docs/local-models.md` 设置 `OMP_NATIVE_LIBRARY_PATH` 指向包含上述动态库的目录。

**Step 4 完成判据**：
- `~/.omp/agent/cache/stt-runtime/sherpa-2.0.3/node_modules/` 中存在 `sherpa-onnx-node/` 与 `sherpa-onnx-linux-x64/`。
- 说出的英文测试句成功转为文本进入 OMP 输入框（且按 `never` 策略停留在草稿中未误发）。
- `ps` 中可见 `__omp_worker_stt` 子进程（由 `__omp_worker_daemon` 托管），其 `/proc/<pid>/maps` 映射 3 个 `.onnx.data` 权重，且停止说话后瞬时 CPU 降至 `0.0%`。

---

## 已知功能边界（避免无效排查）

核查 `packages/coding-agent/src/stt/` 全部 14 个源码文件（2026-12-14）：

- **无自定义词表 / 热词增强 / 输入后置润色**：全目录搜索 `hotword`、`initial_prompt`、`rewrite`、`process.env` 均为 0 命中。口癖（`uh`）与近音错词会原样进入草稿，因此推荐 `stt.submitTrigger: never` 先看稿再发；`speech.enhanced` 仅作用于 TTS 朗读输出，不作用于 STT 输入。
- **Silero VAD 阈值固定**：`threshold: 0.5`、`minSilenceDuration: 0.5`（0.5 秒停顿切句）、`minSpeechDuration: 0.25`、`maxSpeechDuration: 20`（20 秒强切）以常量固定在 `asr-worker.ts:67-73`，无配置项可调。
- **维护频率低**：上游 `FluidVoice-Labs/fluid-speech-pro-onnx` 自 `2026-11-13` 后无权重更新；OMP 不对 `fluid-speech-pro` 绑定 commit revision，升级 OMP 不会强制重下已有缓存。

---

## See Also

- [OMP 原生语音架构、模型评测与 Windows Voice Access 对照](native-voice-and-windows-comparison.md) — 需要更换其他本地/云端 STT 模型、启用中文或语音输出（TTS / `/live`）、或对比 Windows 11 原生 Voice Access 时查阅
- [OMP /model 内置端侧模型目录（local-inference）](bundled-local-models.md) — 端侧文本模型（tiny/memory/judge）与设备/CUDA 回退机制参考
- [OMP 快捷键与 `@` 引用面](../omp-config/keybindings-and-mentions.md) — 完整 `keybindings` 机制与全部按键名参考
