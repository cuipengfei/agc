# 跨虚拟桌面的 agent 状态浮窗：窗口、状态模型与发布验收

> Source: 本机会话实测；Herdr 0.9.5 官方源码 `src/client/shell.rs` 与 `src/app/state.rs`；.NET 单文件发布官方文档；GitHub Actions 运行日志
> Collected: 2026-11-30
> Published: Unknown

## 环境

Windows 11 宿主 + WSL2；Herdr 0.9.5；目标程序为 Windows x64 自包含 .NET 8 WPF 应用，仅监听 `127.0.0.1`。

## 窗口原生样式实测

- WPF 中 `ShowInTaskbar=False` 会产生隐式 owner；该状态下 `GetWindowDesktopId` 返回 `GUID_NULL`。
- 采用 `ShowInTaskbar=True`，在 `SourceInitialized` 中设置 `WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE` 并清除 `WS_EX_APPWINDOW`。
- 实测结果：`exStyle = 0x08080088`，owner = 0，`DWMWA_CLOAKED = 0`；在两个虚拟桌面之间来回切换后，`WindowFromPoint` 与 `GetAncestor(GA_ROOT)` 均命中该窗口，前台窗口未被抢占。

## 边条尺寸

- `ResizeMode="CanResize"` 时，最小跟踪尺寸把 `6×30` 拉成 `16×30`。
- `ResizeMode="NoResize"` 才能得到真实 `6×30`（贴左右边）与 `30×6`（贴上下边）。

## 计时与状态模型

| 参数 | 默认值 | 含义 |
|---|---|---|
| shrinkSeconds | 8 | 展开后静默多久收为紧凑列表 |
| retentionSeconds | 30 | 紧凑列表继续保留多久再收为边条 |
| staleSessionSeconds | 120 | 任意状态多久无刷新即移除该会话 |

- 只有不存在 `working` 或 `blocked` 会话时，才会走完 30 秒保留期收为边条。
- 同态心跳只刷新失联期限，不重启 8 秒与 30 秒计时，也不改变行排序。
- 行身份是 `(repo, sessionId)`；同一 repo 的多个根会话各占一行；子会话不单独显示。
- `seq` 高水位在会话移除后仍然保留，迟到的旧报告不能复活会话。
- 会话关闭、无会话、计时到达三种情况都停在极小边条，不彻底隐藏；用户手动点击收起后保持边条，直到再次点击。
- 列表输出全部根会话，不做数量截断；超出屏幕空间时滚动查看，刷新时保留滚动位置。

## Herdr 0.9.5 状态圆点（官方源码）

- dots 模式：`working`、`blocked`、`done` 为实心 `●`，`idle` 为空心 `○`，`unknown` 为小点 `·`。
- 颜色角色：yellow、red、teal、green、overlay0。
- gruvbox dark：`working` `#FABD2F`、`blocked` `#FB4934`、`done` `#8EC07C`、`idle` `#B8BB26`、`unknown` `#928374`。
- gruvbox light：`working` `#B57614`、`blocked` `#9D0006`、`done` `#427B58`、`idle` `#79740E`、`unknown` `#928374`。
- `done` 与 `idle` 的分界来自该 pane 是否已被查看（seen），与任务是否结束无关。
- 本浮窗没有终端窗格焦点感知，采用的取舍是：`idle` 与 `done` 统一绘制为直径 `9` px、描边 `1.5` px 的绿色空心环；`error` 作为兼容状态沿用红色实心点。

## 上报侧生命周期

- `session_start` 上报 `idle`。
- 所有打开状态（`working`、`blocked`、`done`、`error`、`idle`）每 30 秒发送一次心跳。
- `session_shutdown` 与切换会话上报 `closed`，并等待出站队列完成后退出。
- 守卫条件：`ctx.hasUI === true` 且 `OMPCODE !== "1"`。
- OMP 给其派生的 shell 设置 `OMPCODE=1`，因此在 OMP 内的 bash 里驱动该扩展必然静默，0 请求属于预期行为。
- 已部署的自动加载扩展不热重载，升级文件后必须重启 OMP 进程才生效。

## 本地 HTTP：拒绝超大请求时的连接收尾

- 请求体上限 `16 KiB`。
- 现象：服务端读取请求头发现 `Content-Length` 超限，即写入 `413` 并释放连接；Windows 的 `HttpClient` 报 `An error occurred while sending the request.`。
- 同一测试在 Linux 通过、在 Windows 失败；成因推断为客户端仍在发送正文时连接已被关闭，未做受控对照复现旧行为。
- 修复形态：先写完整响应，`Shutdown(SocketShutdown.Send)`，再在 5 秒请求超时内把剩余上传数据读掉丢弃。
- 回归测试：客户端先读完整 `413`，再发送剩余正文，断言 `/notify` 与 `/state` 两条路径都返回 `413`，且随后 `/health` 仍返回 `ok`。
- 测试运行器原先只打印 `ex.Message`，无法定位是哪次请求失败；改为打印完整异常后可直接定位。

## 自包含打包

- 官方文档 `single-file/overview` 的 Native libraries 节写明「Only managed DLLs are bundled with the app into a single executable」，原生二进制默认是独立文件；要嵌入并得到一个输出文件，需设置 `IncludeNativeLibrariesForSelfExtract` 为 `true`，启用后会在启动前解压到磁盘，Windows 落在 `%TEMP%/.net` 下的目录。
- 本次发布使用默认配置，未设置 `IncludeNativeLibrariesForSelfExtract`，因此单文件只嵌入托管程序集，核心运行时的原生二进制仍是独立文件。
- 发布目录中另有 WPF 原生 DLL：`D3DCompiler_47_cor3.dll`、`PresentationNative_cor3.dll`、`PenImc_cor3.dll`、`vcruntime140_cor3.dll`、`wpfgfx_cor3.dll`。
- 体积：ZIP `66,101,331` 字节；解压后 `76,189,801` 字节；其中 exe `67,898,407` 字节。
- 目标机不需要安装 .NET SDK、.NET Desktop Runtime 或 ASP.NET Core Runtime。

## 发布与 CI 记录

- 运行 `46449723712`：Test 步骤在 `NotifyRejectsOversizedPayload` 失败，其后的打包、冒烟与上传步骤未执行。
- 运行 `46452218769`：Build、Test、Publish and package 7z、Smoke packaged app、Upload 全部通过。
- 发布流程：先创建草稿并上传 ZIP，再回下载逐字节比对与 SHA-256 核对，最后取消草稿并设为最新版本。
- 版本字符串携带提交哈希，例如 `0.3.1+12f1096c132676e536e0f6d46d5154ec8717cfae`。

## 验收方法

- 隔离实例：用配置路径环境变量指向临时配置文件，使用独立端口，不触碰日常实例。
- 用 UIAutomation 按文本名统计行数，验证同一仓库的多个会话各自成行。
- 长列表：写入 128 个会话，滚动到 60%，再发送同态心跳与一次状态更新，断言滚动百分比差值不超过 0.25。
- 窗口属性：检查 `exStyle`、owner、DWM cloaked 标记，以及前台窗口是否被抢占。
- 打包产物：解压到临时目录，核对文件版本号与哈希，并确认缺少原生 DLL 时无法启动。
