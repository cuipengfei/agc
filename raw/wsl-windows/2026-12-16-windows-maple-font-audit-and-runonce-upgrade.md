# Windows 宿主 Maple 字体盘点、重复残留清理与 RunOnce 升级实测

> Source: 本机 WSL2 + Windows 宿主 PowerShell / Python TTF 解析 / Restart Manager (`rstrtmgr.dll`) 实测；`subframe7536/maple-font` GitHub Release `v8.0-beta.4`（2026-11-22）；2026-12-16
> Collected: 2026-12-16
> Published: Unknown

## 宿主字体盘点与重复残留

- 系统字体目录 `C:\Windows\Fonts` 与 `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts` 中无任何 Maple 字体条目。
- 所有 Maple 字体均安装在用户级目录 `%LOCALAPPDATA%\Microsoft\Windows\Fonts`（`C:\Users\<USER>\AppData\Local\Microsoft\Windows\Fonts`）并登记在 `HKCU\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts`。
- 盘点时已安装两套 16 字重静态字体：`Maple Mono NF CN`（`Version 7.900`）与 `Maple Mono NFM`（`Version 8.004`）。
- `Maple Mono NF CN` 存在三类重复残留：
  - 16 个 `MapleMono-NF-CN-*_0.ttf` 副本，经 SHA-256 逐一核对，全部与同名无后缀 `.ttf` 字节完全一致（例如 `Regular` `8b4f149beaea`、`Bold` `25a3c344f0d9`、`BoldItalic` `f53c924bab11`、`SemiBoldItalic` `8c7595575d35`），多占约 330 MB。
  - `HKCU` 注册表中存在 7 组重复斜体项：无空格键名（`BoldItalic`、`ExtraBoldItalic`、`ExtraLightItalic`、`LightItalic`、`MediumItalic`、`SemiBoldItalic`、`ThinItalic`）与带空格键名（`Bold Italic`、`ExtraBold Italic`、`ExtraLight Italic`、`Light Italic`、`Medium Italic`、`SemiBold Italic`、`Thin Italic`）并存，且带空格斜体项指向 `*_0.ttf`。
  - 用户字体目录下存在 3 个历史备份目录：`MapleMono-NF-CN-backup-v7.700-20260523-224529`（16 个文件）、`MapleMono-NF-CN-backup-runonce-20260523-225802`（16 个文件）、`MapleMono-NF-CN-backup-runonce-20260527-140122`（32 个文件）。

## Maple Mono NF CN（v7.900）与 Maple Mono NFM（v8.004）实测对比

通过 Python 直接解析 TTF 二进制表（`maxp`、`head`、`hhea`、`hmtx`、`cmap`、`name`、`GSUB`、`post`）：

- `MapleMono-NF-CN-Regular.ttf`：
  - `nameID=1`: `Maple Mono NF CN`，`nameID=5`: `Version 7.900`，`size=20564436` 字节（16 个字重范围 `20257960`–`21289212` 字节，约 20.5–21.3 MB）。
  - `numGlyphs=33637`，`unitsPerEm=1000`，`isFixedPitch=1`，`hint_tables=['gasp']`（无 `fpgm`/`prep`/`cvt ` TrueType hinting 表）。
  - `total_codepoints=33091`，`CJK_unified=20976`（`U+4E00–U+9FFF`），`NF_PUA=10379`。
  - `hmtx` advance width 样本：`A=600`、`中=1200`（严格 2:1），10379 个 Nerd Font PUA 图标的 advance width 全部为 `600`。
  - 独有 GSUB 特性：`cv96`、`cv97`、`cv98`、`cv99`。
- `MapleMono-NFM-Regular.ttf`：
  - `nameID=1`: `Maple Mono NFM`，`nameID=5`: `Version 8.004`，`size=2450316` 字节（16 个字重范围 `2450316`–`2476800` 字节，约 2.45–2.48 MB）。
  - `numGlyphs=13005`，`unitsPerEm=1000`，`isFixedPitch=1`，`hint_tables=['gasp']`。
  - `total_codepoints=12408`，`CJK_unified=0`，`NF_PUA=10505`（比 `NF CN` v7.900 多 126 个）。
  - `hmtx` advance width 样本：`A=600`、`中=None`，10505 个 Nerd Font PUA 图标的 advance width 全部为 `600`。
  - 独有 GSUB 特性：`cv12`、`cv13`、`cv45`、`cv46`、`cv67`、`cv68`、`cv69`、`ss12`、`ss13`（共 9 个）。
- 两套字体共有核心 GSUB 特性：`aalt`、`calt`、`case`、`ccmp`、`cv01`–`cv11`、`cv31`–`cv44`、`cv61`–`cv66`、`dnom`、`frac`、`locl`、`numr`、`ordn`、`sinf`、`ss01`–`ss11`、`subs`、`sups`、`zero`。
- 测量口径区分：本次测量的是 `hmtx` advance width（均为 `600`），不反映字形包围盒（bbox）是否溢出单元格；bbox 宽度差异见 `raw/terminal-multiplexers/2026-12-16-sip-worker-engine-wide-nerd-glyph-aspect.md`。

## v8.0-beta.4 下载与分片提速实测

- 通过 `gh release list -R subframe7536/maple-font` 确认最新 v8 预发布为 `v8.0-beta.4`（Pre-release，发布时间 `2026-11-22T16:40:43Z`），与本机 `Maple Mono NFM` 的 `Version 8.004` 对应。
- 与无 hinting 的 `NFM` 匹配的资产为 `MapleMono-NF-CN-unhinted.zip`，大小 `176651426` 字节，重定向后的下载地址支持 `Accept-Ranges: bytes`。
- 单连接 `gh release download` 在 300 秒超时时仅下载 `21.6M`。
- 改用 Python 12 线程 HTTP `Range` 分片下载并校验字节数，耗时 `262.4s` 下完 `176651426` 字节；解压得 16 个 `.ttf`，核验 `MapleMono-NF-CN-Regular.ttf` 的 `nameID=1` 为 `Maple Mono NF CN`、`nameID=5` 为 `Version 8.004`、`hint_tables=['gasp']`。

## 热态清理、升级结果与文件锁排查

- 注册表清理与修正（7/7 完成）：删除全部 7 条无空格重复斜体键，并将 7 条带空格斜体键统一改回指向正式 `.ttf` 路径；复核 `HKCU` 下 `Maple Mono NF CN` 登记数为 `16`。
- `*_0.ttf` 副本删除（15/16 完成）：15 个直接删除成功；仅 `MapleMono-NF-CN-BoldItalic_0.ttf`（`Version 7.900`）即使在调用 `RemoveFontResourceW` 且注册表不再引用后，仍报「正由另一进程使用，因此该进程无法访问此文件」。
- 主文件热替换（9/16 完成，7/16 失败）：
  - 已升级到 `Version 8.004`（9 个）：`BoldItalic`、`ExtraBoldItalic`、`ExtraLight`、`ExtraLightItalic`、`LightItalic`、`MediumItalic`、`SemiBoldItalic`、`Thin`、`ThinItalic`。
  - 仍停留在 `Version 7.900`（7 个）：`Regular`、`Bold`、`ExtraBold`、`Italic`、`Light`、`Medium`、`SemiBold`。调用 `RemoveFontResourceW` 后执行 `Copy-Item -Force` 与同盘 `Move-Item` 改名均报「另一个进程正在使用此文件」。
- 使用 Windows Restart Manager API（`rstrtmgr.dll`：`RmStartSession`、`RmRegisterResources`、`RmGetList`）对上述 7 个主文件与 `MapleMono-NF-CN-BoldItalic_0.ttf` 查锁，返回占用者：
  - `System`（PID `4`）
  - `WindowsTerminal.exe`（PID `14384`）
  - `Google Chrome`（`29` 个进程）
  - `Windows Font Cache Service`（服务名 `FontCache`，PID `4388`）

## RunOnce 一次性收尾部署与未验证边界

- 在 `%TEMP%\maple-v8-upgrade\` 保留待替换的 v8.004 字体文件（确认 7 个目标字重均存在且非空），并写入收尾脚本 `%TEMP%\maple-v8-upgrade\finish-upgrade.ps1`（`2827` 字节）。
- 在 `HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\RunOnce` 写入 `MapleMonoNFCNv8Upgrade` 并回读确认，值为：
  `powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "C:\Users\<USER>\AppData\Local\Temp\maple-v8-upgrade\finish-upgrade.ps1"`
- 脚本设计行为：下次 Windows 注销重登或重启进入桌面时，逐个处理剩余 7 个 `.ttf`（调用 `RemoveFontResourceW`、覆盖写入、调用 `AddFontResourceW`，单文件最多重试 5 次、间隔 2 秒），删除 `MapleMono-NF-CN-BoldItalic_0.ttf`，广播 `WM_FONTCHANGE`（`0x001D`），把结果写入 `%TEMP%\maple-v8-upgrade.log`；当 `failed=0` 时自动删除 `%TEMP%\maple-v8-upgrade`。
- 尚未验证项：本次会话结束时用户尚未注销重登或重启 Windows，`RunOnce` 实际执行日志与 16 个字重全部变为 `Version 8.004` 的最终状态待重启后复核。
