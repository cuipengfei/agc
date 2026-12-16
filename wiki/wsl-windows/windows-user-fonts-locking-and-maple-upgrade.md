# Windows 宿主用户级字体排查、Maple Mono 版本对照与锁定升级

> Sources: 本机 WSL2 + Windows 宿主实测（2026-12-16）；`subframe7536/maple-font` Release `v8.0-beta.4`（2026-11-22）
> Raw: [2026-12-16-windows-maple-font-audit-and-runonce-upgrade.md](../../raw/wsl-windows/2026-12-16-windows-maple-font-audit-and-runonce-upgrade.md)
> Updated: 2026-12-16

在 Windows 宿主上通过用户级安装部署 Maple Mono 时，字体不会进入系统目录 `C:\Windows\Fonts` 或 `HKLM`，而是落在用户目录 `%LOCALAPPDATA%\Microsoft\Windows\Fonts` 与 `HKCU` 注册表中。重复安装会留下同内容 `*_0.ttf` 副本与双份斜体键名；而正在被终端、浏览器和字体缓存映射的常用字重在热态下无法直接覆盖，需要通过 Restart Manager 确认占用方后改由 `HKCU\...\RunOnce` 在下次登录进入桌面时收尾。

## 用户级字体布局与重复安装残留

本机 2026-12-16 盘点确认，`C:\Windows\Fonts` 与 `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts` 不含 Maple 条目；两套 16 字重静态字体（`Maple Mono NF CN` 与 `Maple Mono NFM`）全部位于 `%LOCALAPPDATA%\Microsoft\Windows\Fonts`，并在 `HKCU\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts` 注册。

重复安装 `Maple Mono NF CN` 产生了三类可清理残留：

- **同内容 `*_0.ttf` 副本**：16 个 `MapleMono-NF-CN-*_0.ttf` 经 SHA-256 逐一核对，与同名无后缀 `.ttf` 字节完全一致（如 `Regular` `8b4f149beaea`、`Bold` `25a3c344f0d9`），额外占用约 330 MB。
- **双份斜体注册表键**：`HKCU` 中同时存在 7 条无空格键名（`BoldItalic`、`ExtraBoldItalic`、`ExtraLightItalic`、`LightItalic`、`MediumItalic`、`SemiBoldItalic`、`ThinItalic`）与 7 条带空格键名（`Bold Italic` 等），且带空格项指向 `*_0.ttf`。删除 7 条无空格键并将 7 条带空格项改回正式 `.ttf` 后，`HKCU` 恢复为干净的 16 条。
- **历史备份目录**：用户字体目录下还留有 3 个备份目录（`MapleMono-NF-CN-backup-v7.700-20260523-224529` 含 16 个文件、`MapleMono-NF-CN-backup-runonce-20260523-225802` 含 16 个文件、`MapleMono-NF-CN-backup-runonce-20260527-140122` 含 32 个文件）。

## Maple Mono NF CN（v7.900）与 Maple Mono NFM（v8.004）对照

以下为 2026-12-16 对两套字体 Regular 文件直接解析 TTF 二进制表（`maxp`、`head`、`hhea`、`hmtx`、`cmap`、`name`、`GSUB`、`post`）的结果：

| 指标 | Maple Mono NF CN | Maple Mono NFM |
| --- | --- | --- |
| 版本（`nameID=5`） | `Version 7.900` | `Version 8.004` |
| Regular 文件大小 | `20564436` 字节（16 字重 20.5–21.3 MB） | `2450316` 字节（16 字重 2.45–2.48 MB） |
| 总字形数（`numGlyphs`） | `33637` | `13005` |
| 总码位数（`cmap`） | `33091` | `12408` |
| 基本区汉字（`U+4E00–U+9FFF`） | `20976`（`中` 宽 `1200`，与 `A` 宽 `600` 严格 2:1） | `0`（需依赖系统字体回退） |
| Nerd Font PUA 图标数 | `10379`（advance width 全为 `600`） | `10505`（advance width 全为 `600`，多 126 个） |
| Hinting 表 | `['gasp']`（无 TrueType hinting） | `['gasp']`（无 TrueType hinting） |
| 独有 GSUB 特性 | `cv96`、`cv97`、`cv98`、`cv99` | `cv12`、`cv13`、`cv45`、`cv46`、`cv67`、`cv68`、`cv69`、`ss12`、`ss13` |

两套字体共享 `calt`、`zero`、`ss01`–`ss11`、`cv01`–`cv11`、`cv31`–`cv44`、`cv61`–`cv66` 等基础特性。

需要注意测量口径边界：上表确认的是 `hmtx` 的 `advance width`（两套字体的 Nerd Font PUA 图标均为 `600`），并不等同于实际绘制包围盒（bbox）宽度一致；`NF` 与 `NFM` 在浏览器 Canvas 里的图标 bbox 溢出与渲染差异见 See Also 所列文章。

## 大型 Release 下载与锁定字体升级手法

### 分片下载大体积 Release 资产

为与无 hinting 的 `Maple Mono NFM`（`Version 8.004`）保持构建一致，升级选用 `subframe7536/maple-font` `v8.0-beta.4`（发布于 `2026-11-22T16:40:43Z`）的 `MapleMono-NF-CN-unhinted.zip`（`176651426` 字节）。在 WSL 环境下，单连接 `gh release download` 在 300 秒内仅下载 `21.6M` 即超时；由于目标下载地址支持 `Accept-Ranges: bytes`，改用 Python 12 线程 HTTP `Range` 分片下载，耗时 `262.4s` 下完并校验完整字节数与 `Version 8.004`、`hint_tables=['gasp']`。

### 为何热替换只成功一半：字体文件锁与排查

在当前桌面会话直接调用 `RemoveFontResourceW` 后，未被引用的字重与副本可立刻替换或删除，但正在被屏幕窗口使用的字重无法热覆盖，连同盘 `Move-Item` 改名也会报「另一个进程正在使用此文件」：

- 本次热操作直接完成了 7/7 重复注册表清理、15/16 个 `*_0.ttf` 删除与 9/16 个主文件升级（`BoldItalic`、`ExtraBoldItalic`、`ExtraLight`、`ExtraLightItalic`、`LightItalic`、`MediumItalic`、`SemiBoldItalic`、`Thin`、`ThinItalic`）。
- 其余 7 个常用主文件（`Regular`、`Bold`、`ExtraBold`、`Italic`、`Light`、`Medium`、`SemiBold`）与 `MapleMono-NF-CN-BoldItalic_0.ttf` 全部被锁定。
- 调用 Windows Restart Manager API（`rstrtmgr.dll` 的 `RmStartSession`、`RmRegisterResources`、`RmGetList`）查锁，确认占用方为 `System`（PID `4`）、`WindowsTerminal.exe`（PID `14384`）、`29` 个 `Google Chrome` 进程与 `Windows Font Cache Service`（`FontCache`，PID `4388`）。

由于内核与当前终端进程本身持有内存映射锁，强杀进程会中断当前工作会话且无法释放 `System` 占用，因此热态下只能完成未锁定子集，剩余文件需要移到登录前执行。

### `RunOnce` 一次性收尾与待验证边界

收尾方案是将剩余 7 个 v8.004 字体文件与脚本 `finish-upgrade.ps1`（`2827` 字节）暂存在 `%TEMP%\maple-v8-upgrade\`，并在 `HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\RunOnce` 写入 `MapleMonoNFCNv8Upgrade` 执行该脚本。脚本在下次 Windows 注销重登或重启进入桌面时运行：

1. 对剩余 7 个 `.ttf` 逐一执行 `RemoveFontResourceW`、`Copy-Item -Force`、`AddFontResourceW`，单文件最多重试 5 次、每次间隔 2 秒。
2. 卸载并删除残留的 `MapleMono-NF-CN-BoldItalic_0.ttf`。
3. 广播 `WM_FONTCHANGE`（`0x001D`），把逐项结果写入 `%TEMP%\maple-v8-upgrade.log`；当 `failed=0` 时自动删除 `%TEMP%\maple-v8-upgrade`。

**尚未验证**：截至 2026-12-16 入库时，`RunOnce` 键与脚本已回读确认，但尚未经历一次实际 Windows 注销重登或重启；剩余 7 个字重是否全部切换为 `Version 8.004` 以及 `BoldItalic_0.ttf` 是否彻底清除，需重启后查看 `%TEMP%\maple-v8-upgrade.log` 并重跑版本核对脚本确认。

## See Also

- [sip Worker engine 宿主字体解析与宽 Nerd 图标处理](../terminal-multiplexers/sip-worker-engine-host-font.md)
