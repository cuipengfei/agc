# WSL2 互操作 `order:7` 连续内存碎片超时、本机缓解与缓冲区四档实测

> Sources: `microsoft/WSL` `v3.0.5`、`microsoft/WSL2-Linux-Kernel` `linux-msft-wsl-6.18.58.1`、`microsoft/WSL#40795`、`microsoft/WSL#41690`、`microsoft/WSL#42537`、`herdrdev/herdr` `v0.9.5`、`can1357/oh-my-pi` `v19.8.15` 与本机实测，2026-12-29; 本机 WSL 缓存回收与冷却隔离测试, 2026-12-30
> Raw: [WSL2 互操作 order-7 内存碎片超时、本机缓解与缓冲区四档实测](../../raw/wsl-windows/2026-12-29-wsl-interop-order7-fragmentation-and-buffer-bench.md); [Herdr v0.9.5 渲染节流与本机高频匿名映射实测](../../raw/herdr-plannotator/2026-12-29-herdr-0-9-5-render-mmap-churn.md); [OMP v19.8.15 pi-fs-worker 线程读取归因与 /proc/pid/io 口径边界](../../raw/omp/2026-12-29-omp-19-8-15-pi-fs-worker-io-and-proc-accounting.md); [WSL 页缓存回收实测与守卫冷却拆分](../../raw/wsl-windows/2026-12-30-wsl-page-cache-reclaim-and-cooldowns.md)
> Updated: 2026-12-30

## Overview

WSL2 从 Linux 调用 Windows 可执行文件时，会通过 `AF_VSOCK`（`hv_sock`）建立 `4` 条通信连接，并由内核 `vmbus_alloc_ring` 为每条连接申请连续的物理内存环。在本机默认值 `net.core.rmem_default = 212992`、`net.core.wmem_default = 212992` 下，每条连接对应 `(208896, 208896)` 字节数据环，需要连续 `512 KiB`（`order:7`、`128` 页）；当内存虽总量充裕（如数 GiB 可用）但碎片化使 `order:7` 耗尽时，`UtilAcceptVsock` 等待 `10` 秒即报 `accept4 failed 110`。本机通过「`wsl-open` 单次拉起并重试 + `99-wsl-compaction.conf` + 每 5 分钟检查、日常回收和碎片救急分别冷却的 `wsl-memory-guard`」缓解；临时四档缓冲区实测显示全局调小至 `32768`（与 `PR #41690` `16384` 内核翻倍同阶）会导致 `2 MiB` 双向传输 `0/3` 全超时，因此本机维持默认 `212992`。

## 为什么会临时建通道，为何报错在 `accept4 failed 110`

`microsoft/WSL` `v3.0.5` 的 `src/linux/init/binfmt.cpp` 表明，Linux 侧拉起任意 Windows `.exe`（例如通过 `wslview` 或 `powershell.exe`）时，初始化 `LX_INIT_CREATE_NT_PROCESS_SOCKETS = 4` 条 `hv_sock` 连接（分别承载 stdin、stdout、stderr 与 control），并设 `ACCEPT_TIMEOUT = 10 * 1000` 毫秒。若内核未能在 10 秒内完成通道建立，`src/linux/init/util.cpp` 第 281 行在置 `errno = ETIMEDOUT`（`110`）后输出 `LOG_ERROR("accept4 failed {}", errno)`。建立临时通道属于正常机制，异常在于连续内存分配失败。

## 微软内核分配链路、上游状态与本机故障对账

`microsoft/WSL2-Linux-Kernel` `linux-msft-wsl-6.18.58.1` 的 `net/vmw_vsock/hyperv_transport.c` 与 `drivers/hv/channel.c` 明确 `hv_sock` 要求 VMBus 收发环物理连续：`net/core/sock.c` 读取 `sysctl_rmem_default` 与 `sysctl_wmem_default` 后，`vmbus_alloc_ring` 按 `get_order(send_size + recv_size)` 调用 `alloc_pages_node` / `alloc_pages` 申请连续页。

本机 2026-12-29 的两次真实报错与内核日志秒级吻合：

| 故障时刻 | 互操作报错 | 同秒 `dmesg` 失败事件 | `Normal` 区 `64 KiB` (`order:4`) 空闲块 | `Normal` 区 `512 KiB` (`order:7`) 空闲块 |
|---|---|---|---:|---:|
| `03:47:50` | `accept4 failed 110` | `vmbus_alloc_ring` `order:7` `ENOMEM` | `1,065` | `0` |
| `03:52:07` | `accept4 failed 110` | `vmbus_alloc_ring` `order:7` `ENOMEM` | `577` | `0` |

相关上游进展截至 2026-12-29：

- **`microsoft/WSL#40795`（Open）**：内存压力下 `vmbus_alloc_ring` 分配失败导致新会话或互操作挂起，即便升级到最新渠道（本机运行 `wsl --update` 已为最新，WSL `3.0.5.0` / 内核 `6.18.58.1-microsoft-standard-WSL2`）仍会复现。
- **`microsoft/WSL#41690`（Open / Blocked）**：仅将控制与 stdio 监听 socket 通过 `LX_INIT_HVSOCKET_LISTEN_BUFFER_SIZE (16384)` 降到 64 KiB（`order:4` / 16 页），因维护者在评审中顾虑吞吐影响尚未合入。
- **`microsoft/WSL#42537`（Open）**：同样跑在 WSL `3.0.5.0` + 内核 `6.18.58.1` 上，但症状是冷缓存遍历大量目录加 `inotify_add_watch` 时已建 `AF_VSOCK` 停顿 15–20 s，需与连接建立阶段的 `vmbus_alloc_ring` 分配失败区分。

## 实测否决项：为何不全局调小 `rmem_default` / `wmem_default`

在保持默认 `212992` 与临时下调三档后，通过 `powershell.exe` 每档执行 3 次 `2 MiB` 顺序回显与 3 次 `2 MiB` 双向同时收发（并在结束时恢复原值 `212992`），同时从 `/sys/bus/vmbus/drivers/hv_sock/` 核验新建连接的实际数据环字节数：

| `rmem_default` = `wmem_default` | 实测新建连接数据环 `(in, out)` | 对应连续内存 | 顺序传输成功 | 双向传输成功 | 顺序中位耗时 | 双向中位耗时 |
|---|---:|---|---:|---:|---:|---:|
| `212992`（原值） | `(208896, 208896)` | `512 KiB` (`order:7`) | `3/3` | `3/3` | `87.8 ms` | `80.0 ms` |
| `131072` | `(126976, 126976)` | `256 KiB` (`order:6`) | `3/3` | `2/3` | `80.0 ms` | `77.4 ms` |
| `65536` | `(61440, 61440)` | `128 KiB` (`order:5`) | `3/3` | `2/3` | `83.3 ms` | `82.0 ms` |
| `32768` | `(28672, 28672)` | `64 KiB` (`order:4`) | `3/3` | `0/3` | `94.0 ms` | `None` |
| `212992`（恢复复测） | `(208896, 208896)` | `512 KiB` (`order:7`) | `3/3` | `3/3` | `74.9 ms` | `67.2 ms` |

`32768` 档经内核翻倍并对齐后与 `PR #41690` 设置的 `16384` 同属 `order:4`（`(28672, 28672)` 字节数据环），在 `2 MiB` 双向传输中出现 `0/3` 全 5 秒超时（分别只收到 `626,688`、`57,344`、`1,154,576` 字节），而 `131072` 与 `65536` 也各自出现 1 次 5 秒超时。**结论：在微软解决非连续环或合入针对性方案前，不建议为缓解碎片而在宿主机内全局调小 `rmem_default` / `wmem_default`。**

## 本机已落地的三层缓解与分工

1. **减少 `.exe` 调用倍数并加超时重试（`wsl-open` 取代 `wslu`）**：
   - 本机原由第三方 PPA `ppa:wslutilities/wslu` 安装的 `wslview`（`4.1.3-1ubuntu1~24.04`，上游于 2025-02-16 停更归档）每次开链接连调 6 次 `.exe`（测试失败率 ~`1/8`–`2/8`），且 Plannotator `0.29.59` 用 `{ detached: true, stdio: "ignore" }` 拉起而吞掉 10 秒超时错误；另原 `~/.zshrc` 缺失 `/mnt/c/Windows/System32`，导致无 `explorer.exe` 时 `xdg-open` 在 WSLg 下会误调 Linux `chromium`。
   - 改由 `/home/cpf/.local/bin/wsl-open`（通过 `System32/cmd.exe /d /v:on /c start '' '!WSL_OPEN_TARGET!'` + `WSLENV` 延迟展开保护特殊字符）把每次拉起压成 `1` 次 `.exe` 调用并在匹配 `UtilAcceptVsock...accept4 failed 110` 时最多重试 3 次；同步设 `BROWSER=wsl-open`、补齐 `System32` PATH、迁移 `/usr/local/bin/vsc`（同步仓库 `agents/vsc.py`、`tests/test_vsc.py`、`README.md`）、卸载清除 `wslu` 及其 PPA 源并保留 `xdg-utils`（`1.2.1-2ubuntu2`）。
2. **后台内核防碎片旋钮（`/etc/sysctl.d/99-wsl-compaction.conf`）**：设 `vm.compaction_proactiveness = 50` 与 `vm.min_free_kbytes = 131072`（128 MiB），但 03:24 复现证实单靠提高整理强度无法独自稳住高负载下的连续块。
3. **按水位与冷却兜底（`/usr/local/sbin/wsl-memory-guard` + `wsl-memory-guard.timer`）**：
   - 每 5 分钟把 `Normal` 区 `order >= 7` 折算为 `order7_equivalent`（1 MiB 计 2、2 MiB 计 4、4 MiB 计 8），低于 `16` 时先跑 `compact_memory=1`；仍不足 `16` 且超过 30 分钟冷却（`/run/wsl-memory-guard.last-drop`）才执行 `drop_caches=1` 后再次整理，并同步采集 `meminfo`/`vmstat` 与 `omp`/`bun`/`node`/`herdr` 汇总指标。
   - **不宜继续高频缩短冷却**：清缓存后 `25` 秒即观测到 `Cached` 回涨 `1,807 MiB`（`pgpgin` `+1,448 MiB`）；且连续块在 `04:05`（`7`）、`04:10`（`11`）冷却期内未清缓存，到 `04:15` 仍自然回升至 `205`，说明物理页碎片受负载周期影响大幅波动，高频 `drop_caches` 得不偿失。

### 日常页缓存回收与碎片救急分开计时

日常回收只看 WSL 内的 `Active(file) + Inactive(file) + SReclaimable`。连续块够用时，缓存超过 4 GiB 就按日常冷却决定是否向根 cgroup 的 `memory.reclaim` 写入请求，带 `swappiness=0`，完成后整理内存。请求量按「当前可回收量减去 2 GiB」计算。当前没有单次请求上限，也没有为热缓存预留固定容量。

首次真机试运行将可回收量从 4.93 GiB 降到 2.07 GiB，随后第二次日志已回涨到 3.65 GiB；前后 `pswpout` 没变。清掉的缓存随后可能重新读取。整个虚拟机的内存整理也可能增加应用延迟。

两条路径各有 30 分钟冷却：日常回收用 `/run/wsl-memory-guard.last-reclaim`，碎片救急用 `/run/wsl-memory-guard.last-drop`。隔离测试用「日常回收 5 分钟后仍缺连续块」验证救急继续执行，也覆盖两个计时分别到期。已确认部署和定时器状态；拆分后没有人为制造碎片触发真机救急。

## 与宿主机内存、Herdr 及 OMP 负载的归因边界

- **与 Windows 宿主内存独立**：03:23–03:24 Windows 尚有 `15904` MB（约 15.5 GiB）可用内存且 RAMMap 已退出时，WSL `order7_equivalent` 仍跌至 `1`；多次检查 `/sys/kernel/debug/hv-balloon` 与 Windows Hyper-V 计数器显示 `pages_ballooned = 0`、`MemoryRemoveOperations = 0`。因此不应靠调大宿主端清理工具或缩减页文件来治 WSL `order:7` 碎片。
- **Herdr 画面刷新负载**：`herdr v0.9.5` 服务端 `15078` 在 4 秒内匿名 `mmap` `473 MiB` / `munmap` `468 MiB`，客户端反复申请大小精确为 `cols * rows * 40 + 20` 字节，但 15 分钟 `PSS+SwapPss` 净增仅 `+2.7 MiB`（详见 [Herdr 配置项与用户体验](../herdr-plannotator/herdr-config-user-experience.md)）。这揭示了显著的缓冲区分配开销，但是否主因仍待「减少客户端后测 `order:7` 衰减斜率」的对照实验验证。
- **OMP 存储读取与 `/proc/<pid>/io` 口径坑**：`man 5 proc_pid_io` 与内核 `kernel/exit.c` 规定 `/proc/<pid>/io` 累加已等待回收子进程的读取（`9p` 读取亦经 `fs/netfs/read_collect.c` 计入）。清缓存前后 `1895098` 在 `72.3s` 整进程 `read_bytes +1,805.12 MiB` 与同期全机 `Cached +1,807 MiB` 不能直接画等号；另一次 `928.98 MiB` 读取突发中，按线程拆分确认 `879.75 MiB`（`94.7%`）来自 `pi-fs-worker`（见 [OMP Rust/TS architecture and pi-natives](../omp/rust-ts-architecture.md)），尚未抓到具体命中目录。

## See Also

- [Windows 内存回收工具与 WSL swap](windows-memory-reclamation-and-wsl-swap.md)
- [WSL2 内存与 swap 配置（`.wslconfig`）](wsl2-memory-and-swap-config.md)
- [WSL 服务排障手法](wsl-service-debug-playbook.md)
- [Herdr 配置项与用户体验](../herdr-plannotator/herdr-config-user-experience.md)
- [OMP Rust/TS architecture and pi-natives](../omp/rust-ts-architecture.md)
