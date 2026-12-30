# Windows 宿主开机时键鼠掉线、托盘异动与磁盘满载：会话摘录

> Source: 2026-12-30 本机 Windows 排障会话、用户 Plannotator 批注及 PowerShell 命令输出
> Collected: 2026-12-30
> Published: Unknown

以下仅摘与判断有关的内容。时间为 Windows 宿主本地时间（UTC+08:00）。设备实例使用角色占位符；用户目录、安装标识及无关日志已省略。没有采集完整启动跟踪。

## 用户报告与授权

- 开机后键盘和鼠标一度都无响应，磁盘使用率冲高，托盘区域可见移动，但没看到新增图标；恢复片刻后再次卡住。
- 现场更新：“and now the mouse is totally not moving anymore, keyboard ok though”。随后追问：“but why, root cause?”
- 用户要求用命令执行 USB 电源设置、Lenovo Vantage 服务调整和诊断文件清理。随后报告：“switched the dongle to another type c port, look ok now”。用户报告未给出精确拔插时刻。
- 对启动项的批注：“disable auto start of edge. leave chrome alone”；“i do not think i have it, if i do, uninstall it”；“no need to auto start it, disable its auto start”。后两条分别指 Microsoft Teams 和 Docker Desktop。

## USB 移除记录与换口后复查

宿主输出为 Microsoft Windows 11 专业版 `10.0.26300`，`Build 26300`。`LastBootUpTime` 为 `10:48:47`。`Get-WinEvent` 查询 `Microsoft-Windows-Kernel-PnP/Device Management` 的 `Event 1010`，首轮从开机到 `11:16:15` 共返回 79 条记录：集线器 41 条，鼠标接收器 16 条，键盘接收器 13 条，其余来自其他设备节点。设备属性输出显示两个接收器的父节点都是该集线器。个别集线器事件的 `Count of devices removed` 为 22，另一些为 1。

后续查询 `11:15:00` 起的事件，返回下列旧路径记录（按输出倒序）：

```text
11:28:18 Device <OLD_SUPERSPEED_HUB> has been surprise removed as it is reported as missing on the bus. Count of devices removed: 1
11:28:14 Device <OLD_USB_HUB> has been surprise removed as it is reported as missing on the bus. Count of devices removed: 22
11:27:29 Device <OLD_MOUSE_RECEIVER> has been surprise removed as it is reported as missing on the bus. Count of devices removed: 10
```

读到的最后一条旧路径记录是 `11:28:18`。管理员脚本在写入 USB 电源设置前，查询 `11:28:19` 起的记录，输出 `Count after 11:28:18: 0`。`11:36:02` 的复查输出 `USB Event 1010 drops since 11:28:19 (after switching Type-C port): 0`。括号内文字是脚本标签，实际筛选条件为日志频道、事件 ID 和起始时间。

鼠标无响应后的一次查询中，`Win32_PointingDevice` 与即插即用设备列表仍返回鼠标节点，状态显示 `OK`；设备状态输出里没有鼠标位移数据。

按用户要求，以管理员权限执行 `powercfg`，将当前电源方案 USB 选择性暂停的交流和直流值设为 `0`，回读均显示 `0x00000000`。随后经 `MSPower_DeviceEnable` / CIM 写入并回读，所选 9 个设备实例的 `Enable` 均从 `True` 变成 `False`，涉及根集线器、外接集线器和接收器的接口节点。

## Lenovo Vantage 与托盘线索

进程快照在不同时间抓到 `BatteryWidgetAddin`，也抓到其他 Lenovo Vantage 加件进程。`Microsoft-Windows-WMI-Activity/Operational` 中按 `5858` 和 `LENOVO` 筛选的开机后查询输出为 166 条。

停止 `LenovoVantageService` 并将其启动类型设为手动后，回读输出为 `Stopped` / `Manual`，剩余进程表仍列有 `VantageBridgePlugin`。随后从 `11:35:40` 查到 `11:36:02`，相隔 22 秒，脚本报告 0 条 `5858`；这次查询按频道、事件 ID 和时间过滤，未再按 `LENOVO` 过滤。会话未记录停服务后托盘的视觉观察。

## Windows 诊断策略服务与磁盘证据

进程快照从 `Win32_Process.ReadTransferCount` 取值，脚本用 `/1MB` 换算。PID `5896` 的 `svchost.exe` 读计数为 `11924.1` MiB；`Win32_Service` 输出中 `DPS`（`Diagnostic Policy Service`）当时使用 PID `5896`。此查询提供进程累计计数，未按文件分解，也未采到用户所见磁盘满载瞬间的磁盘跟踪。

管理员查询在 `C:\Windows\System32\WDI` 读到合计 `130.3 MB`，其中 `BootPerfDiagLogger.etl` 为 `52.93 MB`。`C:\Windows\System32\sru` 的快照合计 `277.23 MB`，`SRUDB.dat` 为 `276.75 MB`。这里保留 PowerShell 输出中的 `MB` 标签。脚本停 `DPS`，删除 WDI 的两份 `.etl` 以及已记录的 SRU 目录文件，再启动 `DPS`。以下是清理后的回读：

```text
DPS            Running Auto           3592
WDI After: 67.31 MB | SRU After: 0.59 MB
New DPS (PID 3592) ReadMB: 0.07 WriteMB: 0.73
```

新 PID 的读计数 `0.07` 来自服务重启后的短时快照，没有记录下一次开机的同条件结果。脚本未记录清理前的文件备份。

## Windows 登陆自启与服务调整

- **Microsoft Edge、Google Chrome**：修改前 `HKCU` 的 `Run` 同时列有 `MicrosoftEdgeAutoLaunch_*` 与 `GoogleChromeAutoLaunch_*`。移除 Edge 对应的 `Run`、`StartupApproved` 条目后，`HKLM\SOFTWARE\Policies\Microsoft\Edge` 回读 `StartupBoostEnabled = 0`、`BackgroundModeEnabled = 0`；`Run` 回读仍有原来的 Chrome 条目。此次没有关闭现有 Edge 进程。
- **Microsoft Teams**：管理员查询输出 `No Teams AppxPackage installed for any user.` 和 `No provisioned Teams AppxPackage found.`。旧的 `Teams` 登陆项指向未找到的可执行文件。卸载现存 `Microsoft Teams Meeting Add-in for Microsoft Office`，`msiexec` 返回 `0`；移除残留自启项。回读输出 `Remaining Teams Appx count: 0 | Win32 Teams count: 0`。
- **Docker Desktop**：修改前用户配置 `settings-store.json` 已有 `"AutoStart": false`，`Run` 仍有条目，`com.docker.service` 为 `Running` / `Auto`。清除对应自启条目并改服务启动类型后，回读 `Run` 已无该条目，服务为 `Running` / `Manual`，应用配置仍显示 `"AutoStart": false`。

这次只核对了配置与即时进程、服务状态，没有重新登录或冷开机验证启动行为。
