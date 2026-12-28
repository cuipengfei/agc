# WSL2 互操作 `vmbus_alloc_ring` order-7 内存碎片超时、本机缓解与缓冲区四档实测

> Source: 本机排障与实测记录（2026-12-29 02:09–04:32）；`microsoft/WSL` `v3.0.5`、`microsoft/WSL2-Linux-Kernel` `linux-msft-wsl-6.18.58.1`、`microsoft/WSL#40795`、`microsoft/WSL#41690`、`microsoft/WSL#42537`；`wslu` 停更公告与本机 `Chrome 158.0.8127.108` / Chromium 源码对照
> Collected: 2026-12-29
> Published: 2026-12-29

## 1. 上游源码与 Issue 核查

### `microsoft/WSL` (`3.0.5`) 与 `PR #41690`

- `src/linux/init/binfmt.cpp`（lines 27, 151-191）：
  - `#define ACCEPT_TIMEOUT (10 * 1000)`
  - 启动 Windows 可执行文件时，通过 `UtilListenVsockAnyPort` 监听并发起 `LX_INIT_CREATE_NT_PROCESS_SOCKETS`（`src/shared/inc/lxinitshared.h` 定义为 `4`，分别对应 stdin、stdout、stderr 与 control 通道），逐个调用 `UtilAcceptVsock`。
- `src/linux/init/util.cpp`（lines 264-284）：`poll` 超时或无 `POLLIN` 时置 `errno = ETIMEDOUT`，`accept4` 失败在第 281 行输出 `LOG_ERROR("accept4 failed {}", errno)`（Linux 上 `ETIMEDOUT = 110`）。
- `microsoft/WSL#40795`（Open）：*New WSL sessions hang under memory pressure with vmbus_alloc_ring allocation failure*。`microsoft/WSL#42537`（Open，同报 WSL `3.0.5.0` + 内核 `6.18.58.1-microsoft-standard-WSL2`）：在冷缓存递归遍历大量目录并 `inotify_add_watch` 时，已建立的 `AF_VSOCK` gRPC 连接停顿 15–20 s（与新建连接时的 `vmbus_alloc_ring` 分配失败属不同现象）。
- `microsoft/WSL#41690`（Open / Blocked）：*init: size the control and stdio hvsocket listeners so their connections avoid order-7 rings*。
  - `src/shared/inc/lxinitshared.h` 新增 `#define LX_INIT_HVSOCKET_LISTEN_BUFFER_SIZE (16384)`，用于 `binfmt.cpp:153` 与 `util.cpp:3495` 的 `UtilListenVsockAnyPort`（对监听 socket 设 `SO_SNDBUF` / `SO_RCVBUF` 为 `16384`，内核翻倍到 32 KB，双环合计 64 KB = `order-4` / 16 页，而非默认 `order-7`）。
  - 维护者在 `#issuecomment-7371615956` 提出吞吐量方面的顾虑，PR 尚未合入。

### `microsoft/WSL2-Linux-Kernel` (`linux-msft-wsl-6.18.58.1`)

- `net/vmw_vsock/hyperv_transport.c`（lines 20-25, 363-396）：
  - `hv_sock` VMBus ring buffer 当前要求物理连续分配；当 `vmbus_proto_version >= VERSION_WIN10_V5` 时，`sndbuf`/`rcvbuf` 按 `sk->sk_sndbuf`、`sk->sk_rcvbuf` 与 `RINGBUFFER_HVS_SND_SIZE`/`RCV_SIZE`（6 * 4096）取大值、上限 `RINGBUFFER_HVS_MAX_SIZE`（64 * 4096 = 256 KiB），再套用 `VMBUS_RING_SIZE`。
- `drivers/hv/channel.c`：`vmbus_alloc_ring` 按 `order = get_order(send_size + recv_size)` 调用 `alloc_pages_node(..., GFP_KERNEL|__GFP_ZERO, order)` 与 `alloc_pages(GFP_KERNEL|__GFP_ZERO, order)`，分配失败返回 `-ENOMEM`。
- `net/core/sock.c`：`sk->sk_rcvbuf = READ_ONCE(sysctl_rmem_default)`、`sk->sk_sndbuf = READ_ONCE(sysctl_wmem_default)`。
- 本机默认 `net.core.rmem_default = 212992`、`net.core.wmem_default = 212992`，经内核翻倍及环对齐后实测对应每条新 `hv_sock` 连接的 `(in, out)` 可用数据环为 `(208896, 208896)` 字节（每连接需 512 KiB 连续物理内存，即 `order:7` / 128 个 4 KiB 页）。

## 2. 本机故障时间线与现场取证（2026-12-29）

- 环境：WSL `3.0.5.0`、内核 `6.18.58.1-microsoft-standard-WSL2`、`MemTotal = 16375656 kB`（约 16 GB）、`.wslconfig` 配 `memory=16GB`、`swap=8GB`、`autoMemoryReclaim=dropCache`、`networkingMode = mirrored`；Windows 11 专业版 Build `26300`（物理总内存 `31.73 GiB`）；用户于 04:07 运行 `wsl --update` 显示已为最新稳定渠道版本。
- 浏览器不弹窗链路排查（02:09 起）：
  - `@plannotator/pi-extension` `0.29.59` 在本机读取 `BROWSER=wslview` 后以 `{ detached: true, stdio: "ignore" }` 调起 `wslview`，不走 `xdg-open`；子进程若在 10 秒后因 `accept4 failed 110` 退出，扩展无报错提示。
  - `wslu`（本机 `4.1.3-1ubuntu1~24.04`，来自第三方 PPA `ppa:wslutilities/wslu`）上游作者已于 2025-02-16 宣布停更归档；`wslview` 单次打开 URL 会连调 6 次 Windows `.exe`（本机实测 `wslview` 失败率约 1/8 至 2/8，单次 `.exe` 约 3–4%，40 次对照 `cmd.exe` 全通）。
  - 本机原 `~/.zshrc` 仅加了 `WindowsPowerShell/v1.0` 而缺 `/mnt/c/Windows/System32`。`xdg-open` 在 `PATH` 无 `explorer.exe` 且开启 WSLg（`WAYLAND_DISPLAY=wayland-0`）时会跌入 `generic` 分支并调起 Linux 版 `chromium`；补全 `System32`（`/mnt/c/Windows` 已在 `PATH` 或补充后）则走自带 `open_wsl` 分支调 1 次 `rundll32.exe`，但仍无 `110` 重试。
- 两次记录在案的互操作超时与内核页分布：
  - `03:47:50`（`[321215.757034]`）与 `03:52:07`（`[321472.624217]`）两次从 WSL 调用 Windows PowerShell 均报错 `<3>WSL (...) ERROR: UtilAcceptVsock:281: accept4 failed 110`。
  - `dmesg` 同秒出现 `page allocation failure: order:7, mode:0xdc0(GFP_KERNEL|__GFP_ZERO)` 及 `hvs_probe` -> `vmbus_open` -> `vmbus_alloc_ring` 失败：
    - `03:47:50` Normal 区空闲块：`21531*4kB 8692*8kB 3647*16kB 1734*32kB 1065*64kB 324*128kB 0*256kB 0*512kB 0*1024kB 0*2048kB 0*4096kB = 379132kB`（`order:4` 即 64 KiB 有 `1,065` 块，`order:7` 即 512 KiB 为 `0`）。
    - `03:52:07` Normal 区空闲块：`28149*4kB 6563*8kB 4102*16kB 1934*32kB 577*64kB 133*128kB 7*256kB 0*512kB 0*1024kB 0*2048kB 0*4096kB = 348364kB`（`order:4` 有 `577` 块，`order:7` 为 `0`）。
- 宿主机与 WSL 碎片独立性及波动实测：
  - 03:23–03:24 Windows 宿主机仍有 `AvailableMBytes = 15904`（约 15.5 GiB 可用内存，`CommitTotal = 38.16 GiB / CommitLimit = 55.99 GiB`，`CommitPeak = 42.65 GiB`）且 RAMMap 已经退出（实例数 `0`）时，WSL `Normal` 区 `order7_equivalent` 仍跌至 `1`（先运行 `compact_memory` 仍为 `1`，执行 `drop_caches=1` 后再次 `compact_memory` 在 `2.373s` 内恢复到 `3,673`）。
  - 03:54:15 另一次触发清缓存后，25 秒内 `Cached` 从 `1,391,820 kB` 升至 `3,242,460 kB`（增加约 `1,807 MiB`），同期内核 `pgpgin` 从 `331,229,947` 升至 `332,678,037`（`1,448 MiB`）；`order7_equivalent` 从 03:54:15 的 `241`、03:55 的 `452`、04:00 的 `371` 跌至 04:05 的 `7` 与 04:10 的 `11`（均处于 30 分钟冷却期内，仅作 `compact_memory`，未清缓存），随后在 04:15 未额外清缓存下自然回升到 `205`。
  - 03:46–03:54 多次采样 `/sys/kernel/debug/hv-balloon` 与 Windows Hyper-V 计数器显示 `pages_ballooned = 0`、`MemoryRemoveOperations = 0`，未观测到宿主机动态回收 WSL 内存。

## 3. 本机已落地的缓解与监控措施

1. **`/home/cpf/.local/bin/wsl-open` + `BROWSER=wsl-open`**：
   - 经 `System32` 下 `./cmd.exe /d /v:on /c start '' '!WSL_OPEN_TARGET!'`（`WSLENV` 延迟展开保留特殊字符与 `%` 转义）单次拉起 Windows 默认浏览器，遇到 `UtilAcceptVsock...accept4 failed 110` 时最多重试 3 次（每次间隔 `0.2s`）。
   - 同步补齐 `~/.zshrc`、`~/.bashrc` 与 `~/.config/environment.d/zz-terminal-path.conf` 的 `/mnt/c/Windows/System32`；迁移 `/usr/local/bin/vsc`（并同步仓库 `agents/vsc.py`、`tests/test_vsc.py`、`README.md`）；`dpkg --purge wslu` 并清除 `/etc/apt/sources.list.d/wslu.sources` 与 `/etc/apt/keyrings/wslu.gpg`，保留 `xdg-utils`（`1.2.1-2ubuntu2`）。
   - 卸载 `wslu` 后调用 Plannotator `openBrowser()` 端到端实测通过，Windows Chrome 收到完整转义 URL。
2. **内核防碎片参数 `/etc/sysctl.d/99-wsl-compaction.conf`**：
   - `vm.compaction_proactiveness = 50`（默认 `20`）与 `vm.min_free_kbytes = 131072`（128 MiB，原约 44 MiB）。实测表明单独提高主动整理不能阻止高速碎片化复发。
3. **按水位触发的守卫 `/usr/local/sbin/wsl-memory-guard` + `wsl-memory-guard.timer`**：
   - 每 5 分钟检查 `/proc/buddyinfo` `Normal` 区 `order >= 7` 折算等价块数 `order7_equivalent`（`sum(n << i for i, n in enumerate(counts[7:]))`）。
   - 低于 `16` 时先写 `compact_memory=1`；仍不足 `16` 且距 `/run/wsl-memory-guard.last-drop` 超过 `1800s`（30 分钟冷却）才写 `drop_caches=1` 后再次整理；每轮同时记录 `meminfo`、`vmstat` 与 `omp`/`bun`/`node`/`herdr` 汇总计数（不记录命令行或敏感环境变量）。
4. **Windows 原生检查与监控**：
   - 核实 Google Chrome `158.0.8127.108` `Default` Profile 已启用 Memory Saver（`performance_tuning.high_efficiency_mode.state = 2`，默认均衡档 `kMedium`，0 条例外），对照 Chromium tag `158.0.8127.108` `prefs.h` / `prefs.cc` 一致。
   - 使用 Windows 原生 `logman` 创建并启动 `WSL-Memory` 数据收集器：60s 采样、D 盘 `512 MiB` 循环 `.blg` 日志、18 项内存/分页/磁盘计数器，已验证停止重开首段 `.blg` 可回放。

## 4. `net.core.rmem_default` / `wmem_default` 四档临时对照实测

测试方法：使用临时脚本通过 `WindowsPowerShell\v1.0\powershell.exe` 启动读标准输入回显至标准输出的测试命令，每档测 3 次顺序传输（收完 2 MiB 再回发）与 3 次双向同时传输（边收边回发 `2 MiB` = `bytes(range(256)) * 8192`），每档核验 `/sys/bus/vmbus/drivers/hv_sock/*/in_*_bytes_avail` 与 `out_*_bytes_avail` 的新建连接环字节数；启动定时回滚并在测试后全部恢复至默认值 `212992` 并清理临时文件。

| `rmem_default` = `wmem_default` | 实测新建连接数据环 `(in, out)` 字节 | 理论对应连续内存 | 顺序传输成功 | 双向传输成功 | 顺序中位回显+退出耗时 | 双向中位回显+退出耗时 |
|---|---|---|---:|---:|---:|---:|
| `212992`（原值，恢复前） | `(208896, 208896)` × 4（首次含 1 个 `(126976, 126976)` 控制/辅助环） | 512 KiB (`order:7`) | 3/3 | 3/3 | 87.8 ms | 80.0 ms |
| `131072` | `(126976, 126976)` × 4 | 256 KiB (`order:6`) | 3/3 | 2/3（1 次 5s 超时，已收 983,032 B） | 80.0 ms | 77.4 ms |
| `65536` | `(61440, 61440)` × 4 | 128 KiB (`order:5`) | 3/3 | 2/3（1 次 5s 超时，已收 589,824 B） | 83.3 ms | 82.0 ms |
| `32768`（对应 `PR #41690` `16384` 内核翻倍值） | `(28672, 28672)` × 4 | 64 KiB (`order:4`) | 3/3 | 0/3（3 次均 5s 超时，分别收 626,688 / 57,344 / 1,154,576 B） | 94.0 ms | None |
| `212992`（恢复原值后复测） | `(208896, 208896)` × 4 | 512 KiB (`order:7`) | 3/3 | 3/3 | 74.9 ms | 67.2 ms |

所有档位均成功拉起 PowerShell（无 `accept4 failed 110`），但所有调小档位在 2 MiB 双向传输均出现 5 秒超时，其中 `32768`（与 `PR #41690` 的 `16384` 翻倍后同阶）3/3 全超时。
