# Windows Chrome 扩展磁盘盘点实测（Local State、manifest.json 与 Secure Preferences）

> Source: 2026-12-30 WSL2 侧读取 Windows 宿主 `/mnt/c/Users/<USER>/AppData/Local/Google/Chrome/User Data/` 下 `Local State`、`Default/Extensions/*/manifest.json`、`Default/Preferences` 与 `Default/Secure Preferences`
> Collected: 2026-12-30
> Published: Unknown

## 1. 活跃配置目录（Local State）

读取 `User Data/Local State` 的 `profile` 字段：

```text
last_used: Default
last_active_profiles: ['Default']
```

## 2. Default/Extensions/ 中的 4 个 MV2 条目实为 Hosted Apps

检查 `Default/Extensions/` 下 4 个在 `chrome://extensions/` 页面不可见的 MV2 目录，读取各自版本目录内的磁盘 `manifest.json`：

```text
baolodbihgboogdhkikimhadihambecp (1.0.1.2_0): app=['launch', 'urls'] background=False content_scripts=False
edebbhkhcaafmolanelponjjanocpacd (1.8.0.4_0): app=['launch', 'urls'] background=False content_scripts=False
fedokkaolmkkoeedicihicdeppjjeamj (12_0): app=['launch', 'urls'] background=False content_scripts=False
mhfdnafbhfglkcjgkgoopjoadaopcomi (2.1.0_0): app=['launch', 'urls'] background=False content_scripts=False
```

对应名称：

- `baolodbihgboogdhkikimhadihambecp` (`1.0.1.2_0`)：Drive Multiple Downloader
- `edebbhkhcaafmolanelponjjanocpacd` (`1.8.0.4_0`)：Timer
- `fedokkaolmkkoeedicihicdeppjjeamj` (`12_0`)：Typing Scout - Better Typing! :)
- `mhfdnafbhfglkcjgkgoopjoadaopcomi` (`2.1.0_0`)：Slides - Presentation Remote（`Slides - 讲演遥控器`）

四者均只声明 `app`（含 `launch` 与 `urls`），不包含 `background` 或 `content_scripts`。

## 3. Preferences 与 Secure Preferences 的状态字段缺失

1. 读取 `Default/Preferences` 中的 `extensions.settings`，输出为空（0 条记录，退出码 0）。
2. 针对 7 个用户扩展 ID 定向查询 `Default/Secure Preferences` 的 `extensions.settings`，实测输出如下：

```text
aapbdbdomjkkjkaonfhkkikfgjllcleb | Google 翻译 | state: None | active_bit: False | disable_reasons: []
ddimbahoccjbdgehonclhkoicbffmbii | None | state: None | active_bit: None | disable_reasons: None
ddkjiahejlhfcafbddmgiahcphecmpfh | uBlock Origin Lite | state: None | active_bit: False | disable_reasons: []
dhdgffkkebhmkfjojejmpbldmpobfkfo | None | state: None | active_bit: None | disable_reasons: None
ghbmnnjooekpmoecnnnilnnbdlolhkhi | Google 文档的离线功能 | state: None | active_bit: False | disable_reasons: []
hjmaofemacmdgkpjmcpffilbfmmfolcf | None | state: None | active_bit: None | disable_reasons: None
inhijphlncejiiihgaifokadcdicjahm | None | state: None | active_bit: None | disable_reasons: None
```

- 已读出名称的 3 项（Google 翻译、uBlock Origin Lite、Google 文档的离线功能）均缺少 `state` 字段（`None`），`active_bit` 为 `False`，`disable_reasons` 为 `[]`。
- 其余 4 项（极客时间、Tampermonkey、GeminiWeb2API-CookieSync、HSBC-China Personal Online Banking extension）在该次查询中名称与状态字段均为 `None`。

## 4. 未验证边界

本次仅从 WSL2 侧离线读取磁盘文件，未直接打开 Windows Chrome 的 `chrome://extensions/` 与 `chrome://apps/` 页面核对实时启用状态、托管应用显示位置或右键移除入口。
