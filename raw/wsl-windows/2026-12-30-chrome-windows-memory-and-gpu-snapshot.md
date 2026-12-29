# Windows Chrome 进程、标签页、内存和显卡快照

> Source: 2026-12-30 本机 PowerShell、Windows UI Automation 与图形适配器枚举；[Chromium 158.0.8127.108 `prefs.h`](https://chromium.googlesource.com/chromium/src/+/refs/tags/158.0.8127.108/components/performance_manager/public/user_tuning/prefs.h#27)；[同版本 `prefs.cc`](https://chromium.googlesource.com/chromium/src/+/refs/tags/158.0.8127.108/components/performance_manager/user_tuning/prefs.cc)；[Microsoft DirectX：GPUs in the Task Manager](https://devblogs.microsoft.com/directx/gpus-in-the-task-manager/)
> Collected: 2026-12-30
> Published: Unknown

## 进程和标签页采样

PowerShell 从 `Win32_PerfFormattedData_PerfProc_Process` 汇总 Chrome 进程的 `WorkingSetPrivate`、`WorkingSet` 和 `PrivateBytes`，用 `/ 1MB` 将字节换算为 MiB，原输出仍写作 `MB`。同一命令同时读取 Windows 内存总量和空闲量。原始汇总：

```text
SNAPSHOT: host_total=31.73GB host_free=2.41GB chrome_procs=36 privWS=3462.8MB ws=6233.7MB commit=5106MB
```

这次快照有 36 个 Chrome 进程；专用工作集为 3462.8 MiB（3462.8 / 1024 ≈ 3.38 GiB），各进程工作集之和为 6233.7 MiB，进程私有提交量为 5106 MiB。相加的工作集可以重复计算共享驻留页。

另一次按进程类型采样如下。它不与上一行快照混算，扩展进程合计也未归因到某个扩展或某个网页。

```text
CHROME_TOTAL: procs=36 PrivateWorkingSet=3444.3MB WorkingSet=6204.2MB CommitPrivateBytes=4974MB
renderer                                             count=21  PrivWS=2,318.7MB  WS=4,100.4MB  Commit=2,649.2MB
browser(main)                                        count= 1  PrivWS=  435.8MB  WS=  662.3MB  Commit=  466.7MB
gpu-process                                          count= 1  PrivWS=  355.7MB  WS=  654.5MB  Commit=1,381.1MB
```

Windows UI Automation 枚举 Chrome 顶层窗口的 `TabItem`；脚本用可访问名称上的已释放标记分类。仅保留汇总行：

```text
ALL_CHROME_TOP_WINDOWS: 8
GRAND_TOTAL: windows=8 tabs=36 active=26 discarded=10
```

共 8 个窗口、36 个标签页；其中 10 个带已释放标记，`active=26` 表示 **26 个未标记为已释放**，未测各页面的 CPU 活动。

## Memory Saver：开关、档位和默认值

2026-12-30 从本机 Chrome `Local State` 读取，保留下列两个字段，省略其他内容：

```json
{"aggressiveness": 2, "state": 2}
```

Chromium 158.0.8127.108 的 `prefs.h` 将 `performance_tuning.high_efficiency_mode.state` 和 `performance_tuning.high_efficiency_mode.aggressiveness` 分开定义。相关原文：

```cpp
enum class MemorySaverModeState {
  kDisabled = 0,
  // This option is now deprecated. It was only ever available behind an
  // unlaunched experiment.
  kDeprecated = 1,
  kEnabled = 2,
};

enum class MemorySaverModeAggressiveness {
  kConservative = 0,
  kMedium = 1,
  kAggressive = 2,
  kMaxValue = kAggressive,
};
```

`prefs.cc` 的 `RegisterLocalStatePrefs` 将档位注册为 `kMedium`。本次 `state = 2` 对应 `kEnabled`（已开启），`aggressiveness = 2` 对应 `kAggressive`（最高档）；`kMedium = 1` 是注册默认值。2026-12-29 的 [独立记录](2026-12-29-wsl-interop-order7-fragmentation-and-buffer-bench.md) 记下 `state = 2`，未列出当时 `aggressiveness` 的实际读数。

## 显卡偏好和实际占用

Windows `HKCU\Software\Microsoft\DirectX\UserGpuPreferences` 对 `chrome.exe` 的设置为 `GpuPreference=2;`。另外采集 Chrome GPU 进程在各适配器的 WDDM 内存计数器，用 `D3DKMTEnumAdapters2` 将两个适配器 ID 对应到设备名。原输出中进程和适配器 ID 已替换为占位符：

```text
CHROME_GPU_MEM: name=pid_<PID>_luid_<INTEL>_phys_0 dedicated_mb=0 shared_mb=123.4 local_mb=73.5 nonlocal_mb=0 commit_mb=173.5
CHROME_GPU_MEM: name=pid_<PID>_luid_<NVIDIA>_phys_0 dedicated_mb=640.9 shared_mb=218.8 local_mb=353.7 nonlocal_mb=115.9 commit_mb=1071.3
LUID=<NVIDIA> sources=4 name=NVIDIA GeForce RTX 3050 Laptop GPU
LUID=<INTEL> sources=4 name=Intel(R) Iris(R) Xe Graphics
```

该样本中，Chrome GPU 进程在 NVIDIA GeForce RTX 3050 Laptop GPU 有 640.9 MiB 专用显存，在 Intel Iris Xe Graphics 也有 123.4 MiB 共享内存。显示枚举还将两块显示设备列在 Intel 适配器下。GPU 提交和进程 `PrivateBytes` 是分别采集的计数，没有拆分或相加来解释进程的提交量。

## 实测范围

这组采样没有在同机以相同标签页、扩展和内存节省策略横测其他浏览器，也没有测量合并窗口或用 uBlock Origin Lite 替换 AdBlock 后的占用。
