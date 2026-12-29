# WSL 页缓存回收实测与守卫冷却拆分

> Source: 2026-12-30 本机 `/proc`、Windows 性能计数器、systemd 日志与隔离测试；[Microsoft `.wslconfig` 配置参考](https://learn.microsoft.com/en-us/windows/wsl/wsl-config)；[Microsoft WSL `util.cpp` 固定版本](https://github.com/microsoft/WSL/blob/0629695b0169b6148a5c7213688db8305aadbc83/src/linux/init/util.cpp)；[同版本 `WslCoreConfig.h`](https://github.com/microsoft/WSL/blob/0629695b0169b6148a5c7213688db8305aadbc83/src/windows/common/WslCoreConfig.h#L395)；[Linux 6.18 cgroup v2](https://www.kernel.org/doc/html/v6.18/admin-guide/cgroup-v2.html#memory-interface-files)；[Linux 6.18 `compact_memory` 和 `drop_caches`](https://www.kernel.org/doc/html/v6.18/admin-guide/sysctl/vm.html#compact-memory)
> Collected: 2026-12-30
> Published: Unknown

## 本机配置与上游判断条件

本机 `wsl.exe --version` 报 WSL 3.0.5.0，`uname -r` 为 `6.18.58.1-microsoft-standard-WSL2`。Windows 用户目录的 `.wslconfig` 保持 `memory=16GB`、`processors=20`、`swap=8GB`，未显式覆盖 `autoMemoryReclaim`。16 GB 是内存上限，非启动时预占。

Microsoft 配置参考把 `dropCache` 列为默认值。固定源码中的 `WslCoreConfig.h` 与 `src/linux/init/util.cpp` 摘录如下，分属不同位置：

```cpp
MemoryReclaimMode MemoryReclaim = MemoryReclaimMode::DropCache;
```

```cpp
static constexpr size_t c_windowIntervals = 12;                  // 2 minutes
static constexpr unsigned long long c_busyThresholdPerMille = 5; // 0.5%
```

```cpp
constexpr auto c_pollInterval = std::chrono::seconds(10);
```

```cpp
const auto idleState = idleTracker.AddSample(busyDelta, totalDelta);
if (!idleState.WindowIdle)
{
    droppedThisIdlePeriod = false;
    compactedThisIdlePeriod = false;
    continue;
}

//
// A short burst blocks this tick but does not discard the preceding idle history.
//

if (!idleState.IntervalIdle)
{
    continue;
}
```

固定源码先检查最近 2 分钟的整体 CPU 忙碌比例，再看当前 10 秒采样。两个比例都需不高于 0.5%，之后才分 `dropCache` 和 `gradual` 处理。`gradual` 优先走 `memory.reclaim`，接口不可写时可退回 `drop_caches`；`dropCache` 直接走 `drop_caches`。这是对已读源码的核验，没有用短时 CPU 采样推定本机全天不会满足空闲条件。

## 一次手动清缓存和整理的前后采样

经授权执行一次：

```bash
sudo sh -c 'echo 1 > /proc/sys/vm/drop_caches && echo 1 > /proc/sys/vm/compact_memory'
```

Windows 侧使用 `Win32_OperatingSystem.FreePhysicalMemory` 及 `Win32_PerfFormattedData_PerfProc_Process` 的 `WorkingSetPrivate`、`PrivateBytes`。原输出 `_MB` 的换算单位为 MiB。选摘：

```text
HOST_TOTAL_MB=32492.5 HOST_FREE_MB=2770.6 VMMEM_PrivWS_MB=14961.7 VMMEM_WS_MB=14961.7 VMMEM_Commit_MB=15997.9
T5_HOST_FREE_MB=5663.3 T5_VMMEM_PrivWS_MB=11773.9 T5_VMMEM_Commit_MB=15983.5
T10_HOST_FREE_MB=7558.7 T10_VMMEM_PrivWS_MB=9541 T10_VMMEM_Commit_MB=15983.5
T20_HOST_FREE_MB=8383.7 T20_VMMEM_PrivWS_MB=9168.6 T20_VMMEM_Commit_MB=10180.7
```

约 20 秒时，`vmmemWSL` 专用工作集从 14961.7 MiB 到 9168.6 MiB，下降 5793.1 MiB（约 5.66 GiB）；进程私有提交从 15997.9 MiB 到 10180.7 MiB，下降 5817.2 MiB。同期 Windows 空闲物理内存从 2770.6 MiB 到 8383.7 MiB，增加 5613.1 MiB（约 5.48 GiB）。5 秒和 10 秒样本中，专用工作集先下降，私有提交只略降；两项指标没有同步变化。

WSL 内 `free -m` 的三次摘录，行首标注采样阶段：

```text
BEFORE Mem: 15991 8277 635 277 7905 7714
T+0s   Mem: 15991 8200 7249 267 1332 7791
T+10s  Mem: 15991 8170 7241 267 1370 7820
```

各列依次是 `total used free shared buff/cache available`。`buff/cache` 为清理前 7905 MiB、约 10 秒时 1370 MiB；`used` 是 `free` 的统计列，不当作逐进程物理内存之和。此实验同时执行两条内核操作，没有单独测量各自贡献，也未关闭 WSL。

## 复用 `wsl-memory-guard` 回收页缓存

`/usr/local/sbin/wsl-memory-guard` 由 `wsl-memory-guard.timer` 每 5 分钟启动。既有碎片救急保留：`Normal` 区的 order-7 等价块数低于 16 时先整理；仍不足才在救急冷却允许时执行 `drop_caches=1` 后再整理。

日常回收只看 WSL 内部的 `Active(file) + Inactive(file) + SReclaimable`，没有从 WSL 启动 Windows 程序来读宿主空闲内存。可回收量超过 4 GiB 且日常冷却允许时，向根 cgroup 的 `/sys/fs/cgroup/memory.reclaim` 请求「当前可回收量减去 2 GiB」的字节数并附 `swappiness=0`，然后整理内存。2 GiB 是计算目标，不是热缓存保底；当前脚本不设单次请求上限。[内核接口](https://www.kernel.org/doc/html/v6.18/admin-guide/cgroup-v2.html#memory-interface-files)允许回收量高于或低于请求，回收不足返回 `EAGAIN`。全局整理会移动内存页，可能有延迟尖峰；文件缓存被回收后，再访问可能需要读盘。

首次真机试运行是手动 `systemctl start wsl-memory-guard.service`，触发了按水位回收分支。摘录服务日志正文及宿主采样：

```text
order7_equivalent=65 reclaimable_cache_kib=5171976 target_bytes=3148619776 action=reclaim_cold_cache
after_cache_reclaim_order7=3001 after_cache_reclaim_kib=2172964 reclaim_status=success
wsl-memory-guard.service: Consumed 1.533s CPU time over 1.601s wall clock time, 8.2M memory peak.
BEFORE_WIN: HOST_FREE_MB=4909 VMMEM_PrivWS_MB=12916.3 VMMEM_Commit_MB=13930.9
AFTER_RUN1_WIN: HOST_FREE_MB=5942.1 VMMEM_PrivWS_MB=11480.4 VMMEM_Commit_MB=12676.6
order7_equivalent=2565 reclaimable_cache_kib=3832696 action=skip
```

本次可回收量从 5171976 KiB（4.93 GiB）到 2172964 KiB（2.07 GiB），服务耗时 1.601 秒。前后 `pswpout` 均为 54118；`Active(file)` 从 2239324 KiB 到 1728500 KiB。约 12 秒后，宿主采样显示专用工作集从 12916.3 MiB 到 11480.4 MiB，Windows 空闲内存从 4909 MiB 到 5942.1 MiB。紧接着第二次服务日志记下可回收量已回涨到 3832696 KiB（3.65 GiB），低于触发水位，记录 `action=skip`。这次耗时和占用差额是单次结果，未用于保证长期收益。

## 冷却冲突、修复和验收

首次实现共用 `/run/wsl-memory-guard.last-drop`。隔离回归模拟日常回收 5 分钟后，碎片救急整理仍只剩 4 个等价块：

```text
after_compact=4 action=drop_clean_cache_then_compact
```

上面是没有先做日常回收的对照组。先做日常回收后，成功与 `partial_eagain` 两种情况均得到：

```text
after_compact=4 action=skip_drop_cooldown remaining_s=1500.0
```

共享时间戳挡住了本轮救急，显示仍需等待 25 分钟。这个分支由隔离测试复现，没有在真机制造碎片或实测持续超时。

最终系统脚本让日常回收读写 `/run/wsl-memory-guard.last-reclaim`，碎片救急仍读写 `/run/wsl-memory-guard.last-drop`，两边各保留 30 分钟冷却。部署时从日志与文件时间核对旧记录由日常回收写入，将该记录移至新路径，未误用为救急记录；`.wslconfig` 的 16 GB 上限和定时器的 5 分钟周期不变。

隔离测试输出：

```text
success: 8 checks passed; both cooldowns expire independently, no kernel writes
EAGAIN: 8 checks passed; both cooldowns expire independently, no kernel writes
Unexpected kernel failure stays visible and leaves both cooldowns untouched.
```

验证覆盖日常回收后 5 分钟仍可救急、两个冷却各自到期前 1 秒仍跳过并在到期时放行，以及额外内核错误不记任一冷却。安装后比对了脚本与已测版本，确认 `root:root 755`，日常时间记录已迁移，定时器为 `active (waiting)`。拆分后未手动触发真机回收，也未等待再跑完整冷却周期。
