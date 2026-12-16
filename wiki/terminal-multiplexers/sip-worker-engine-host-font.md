# sip Worker engine 下使用宿主字体

> Sources: Gaurav-Gosain/sip v0.10.0 源码与隔离 Chromium 实验，2026-11-20；本机 sip systemd 单元与实测，2026-11-20；sip Worker engine 宽 Nerd 图标与 Maple NFM 组合实验，2026-12-16；sip 宿主字体持久化逗号占位前缀与隔离 Chromium 四组对照、本机服务验收，2026-12-16
> Raw: [sip v0.10.0 Worker engine：字体加载路径与宿主字体切换](../../raw/terminal-multiplexers/2026-11-20-sip-worker-engine-host-font.md); [sip 服务重启的 cgroup 波及范围](../../raw/terminal-multiplexers/2026-11-20-sip-service-cgroup-restart-blast-radius.md); [sip 的 KillMode=process 与 ttyd 对齐](../../raw/terminal-multiplexers/2026-11-20-sip-killmode-process-and-ttyd-parity.md); [sip Worker engine 宽 Nerd 图标被横向压窄与 Maple Mono NFM 组合](../../raw/terminal-multiplexers/2026-12-16-sip-worker-engine-wide-nerd-glyph-aspect.md); [sip 宿主字体持久化：逗号占位 `--font-family` 前缀与隔离 Chromium 对照](../../raw/terminal-multiplexers/2026-12-16-sip-font-family-comma-prefix-persistence.md)
> Updated: 2026-12-16

## Overview

sip v0.10.0 的 Worker engine 把终端解析与绘制放在浏览器 Worker 里，字体也在 Worker 内加载。sip 内嵌的 JetBrains 字体按配置中第一个字体名登记进 Worker 的字体集合，页面主线程的 `document.fonts` 里没有同名字体。页面内只操作 `document.fonts` 再调用 `setOptions` 的做法，不改变 Worker 实际使用的字形。

当前推荐的持久化做法：直接在 `sip.service` 的 `--font-family` 中使用带引号、含逗号的首项占位前缀 `'sip-ignore,x'`，后接宿主字体组合 `'Maple Mono NFM', 'Maple Mono NF CN', monospace`。该写法无需修改 sip 二进制或新增包装器，在刷新、休眠重连、重启与 Chrome 升级后都自动生效；同步保留了启动前 `\033c` 终端复位。

## 适用条件

- sip v0.10.0，渲染器为 Worker engine（xterm.js 路径共享同一首族切分逻辑，同样受益）。
- 浏览器所在的机器已安装目标字体；本机场景是浏览器在 Windows 宿主、sip 服务在 WSL。
- 不需要卸载或修改 sip 二进制。

## 改法

### 1. 在 `ExecStart` 中写入逗号占位 `--font-family`

在目标机器的 `~/.config/systemd/user/sip.service` 中保留原有可执行文件路径、监听地址、端口、shell 与其他参数，把 `ExecStart` 改为（必须为单行，不能折行）：

```ini
ExecStart=/home/cpf/go/bin/sip -H localhost -p 7682 --font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace" -- /bin/sh -c 'printf "\\033c"; exec /usr/bin/zsh -l'
```

各段作用：

- `-H localhost -p 7682`：只监听本机回环地址的 7682 端口，避开 `ttyd.service` 使用的 7681。
- `--font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"`：外层双引号由 systemd 剥掉，作为单个参数传给 sip 并注入首页 `window.__sipConfig.fontFamily`，刷新与重启后自动生效。
- `--`：终止 sip 参数解析，后面全部作为启动命令。
- `/bin/sh -c 'printf "\\033c"; exec /usr/bin/zsh -l'`：systemd 剥掉一层反斜杠后 shell 收到 `printf "\033c"`，输出 `0x1B 0x63`（`ESC c`，RIS 终端完全复位），清掉休眠或断链自动重连后浏览器终端里残留的鼠标上报、焦点上报、备用屏幕、Kitty 键盘协议等模式，防止新 shell 收到乱码；随后 `exec /usr/bin/zsh -l` 原地替换 `/bin/sh` 为登录态 `zsh`，不残留临时 shell 进程。

字体安装位置：`--font-family` 只传 CSS 字体名称，不传字体文件；运行 Chrome 的机器是 Windows 宿主，字体必须装在 Windows 侧，WSL 内安装字体对 Windows Chrome 渲染不生效。

### 2. 重载并重启

重启前先确认停止策略：`systemctl --user show sip -p KillMode`。本机生效值为 `process`（`sip.service:8`），2026-12-16 实测重启只结束 sip 主进程（旧 `MainPID=1063981` 切换为新 `MainPID=1410012`），三个 `herdr server`（PID `3302`、`6381`、`7371`）与三个 `omp` 进程（PID `948582`、`1010843`、`1355133`）全部存活。其他机器若为默认 `control-group`，按 [ttyd 与 sip 并存部署](ttyd-and-sip-side-by-side.md) 的“重启边界：两份服务的 KillMode”一节先处理。

```bash
systemd-analyze --user verify "$HOME/.config/systemd/user/sip.service"
systemctl --user daemon-reload
systemctl --user restart sip
```

### 3. 核对运行参数与首页配置

```bash
ps -p "$(systemctl --user show sip --property=MainPID --value)" -o args=
curl -s http://127.0.0.1:7682/ | grep __sipConfig
```

第一条用于确认实际运行参数包含 `--font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"`。第二条用于确认首页注入 `window.__sipConfig={"fontFamily":"'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"};`。

## 机制：首族切分与 CSS 解析的分歧

- Worker engine 的 `static/engine/worker.js` 第 162 行 `firstFamily()` 与 xterm.js 打包副本 `static/webterm.js` 第 91 行 `Id(e)` 都用逗号简单切分取首名：`fontFamily.split(',')[0].trim().replace(/^['"]|['"]$/g, '')`。
- `static/engine/worker.js` 第 988 行的 `loadFonts` 对缺少 `family` 的 4 个内嵌 JetBrains 字体使用该首名登记：`f.family || firstFamily()`。
- 把 `--font-family` 直接设为 `"'Maple Mono NFM', 'Maple Mono NF CN', monospace"` 时，JS 切分出 `Maple Mono NFM`，内嵌 JetBrains 被登记在该名下，渲染命中内嵌字体而非宿主 `Maple Mono NFM`。
- 改用 `"'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"` 时：
  1. JS 按逗号切分 `'sip-ignore,x'` 得到登记名 `sip-ignore`，4 个内嵌 JetBrains 挂到 `sip-ignore` 名下，不占用目标字体名。
  2. 浏览器按 CSS 语法把带引号的 `'sip-ignore,x'` 当成单个含逗号的字体族名 `sip-ignore,x`；`self.fonts` 里只有 `sip-ignore`、系统里也没有 `sip-ignore,x`，查找落空后顺序回退到 `'Maple Mono NFM'`（英文、数字、单格宽 Nerd 图标），中文再回退到 `'Maple Mono NF CN'`。

## 隔离 Chromium 四组对照（2026-12-16）

- 浏览器：`/home/cpf/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome`；
- 被测服务：本机原版 `/home/cpf/go/bin/sip`（临时端口 `17691–17694`）；测试命令用 `node -e` 输出 `0gM 󰵗 汉字`（ASCII、空格、Nerd 图标 `U+F0D57` 与中文共 9 个字形），保持 30 秒。
- Worker engine 路径用 `?renderer=engine`，取左上角 `300x40` 区域 PNG 的 SHA-256 前 16 位并记录控制台错误数；DOM 路径用 `?renderer=dom` 通过 `CSS.getPlatformFontsForNode` 统计 `postScriptName` 与 `isCustomFont`。

| 对照组 | `--font-family` / 操作 | Worker 画面 PNG SHA-256 前 16 位 | 控制台错误 | DOM 物理字体命中 |
|---|---|---|---|---|
| A 默认 | 不传 `--font-family` | `ba95494f071eee45` | 0 | `JetBrainsMonoNFM-Regular`（custom=true）×7、`WenQuanYiZenHei`（custom=false）×2 |
| B 手动 `setOptions` | 不传 `--font-family`，加载后执行 `setOptions({ fontFamily: "'Maple Mono NFM', 'Maple Mono NF CN', monospace" })` | `302322ab3138ab8a` | 0 | 未在 DOM 侧切 |
| C 直传目标字体 | `--font-family "'Maple Mono NFM', 'Maple Mono NF CN', monospace"` | `5d944b25005da611` | 0 | `JetBrainsMonoNFM-Regular`（custom=true）×7（被劫持）、`MapleMono-NF-CN-Regular`（custom=false）×2 |
| D 逗号占位前缀 | `--font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"` | `302322ab3138ab8a` | 0 | `MapleMono-NFM-Regular`（custom=false）×7、`MapleMono-NF-CN-Regular`（custom=false）×2 |

D 的 Worker 画面与 B（手动 `setOptions`）逐字节一致，且 xterm.js/DOM 路径直接命中宿主字体，控制台零报错。

## Maple 字体与宽 Nerd 图标

Maple Mono NF CN 使用默认 NF 间距：部分 Nerd 图标的字形边界框宽于普通字符的单元格。Windows 上实测的 `MapleMono-NF-CN-Regular.ttf` 为 Version 7.900，`U+F0D57` 的 bbox 为 832×832，`U+F115` 为 1047×808。Worker engine 的 `static/engine/worker.js` 第 491 到 512 行实现 `fillGlyph`，第 505 行 `ctx.scale(w / (right - shift), 1)` 只缩放 X 轴；14px、dpr=1、`cw=8`、`ch=18` 下，`U+F0D57` 被画成 8×12、`U+F115` 为 8×12、`U+EA64` 为 8×14，而 webgl/canvas 的对应图标为自然比例的 12×12、16×12、13×14。源码来自 webterm 提交 `016f9ef5ab6a03873f7bb25d2d0d6bdb99d61787` 的 `engine/src/worker.js`，上游问题记录在 [webterm issue #8](https://github.com/Gaurav-Gosain/webterm/issues/8)。

官方 `v8.0-beta.4` release 的 `MapleMono-NFMono-unhinted.zip` 安装后提供 `Maple Mono NFM` 8.004，含 16 个字重；本机检查 `MapleMono-NFM-Regular.ttf` 时 OMP 的 Nerd 私有区符号无缺失且 `xmax` 不超过 650。`Maple Mono NFM` 提供固定单格图标，中文回退到 `Maple Mono NF CN`。

使用占位前缀方案的完整字体参数即：

```ini
--font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"
```

隔离 Chromium 中 `Maple Mono NFM` 的 14px 图标框实测为 `U+F0D57` 8×10、`U+F115` 8×6、`U+F1D3` 8×8；仅改原版 `fillGlyph` 为等比缩放时，`Maple Mono NF CN` 的对应图标框恢复为 8×8、8×7、8×8。

安装后若 Chrome 字体缓存尚未更新，字体检测可能显示 `combined=15` / `nfcn=15`，说明组合尚未体现新字体。访问 `chrome://restart` 重启 Chrome，重新打开页面即可（本方案下一次打开即生效）。

### 页面内手动 `setOptions`（刷新即失效，仅作一次性验证）

若未改 `ExecStart`，临时切换可在 Chrome Console 执行：

```js
window.sipTerm.webterm.setOptions({
  fontFamily: "'Maple Mono NFM', 'Maple Mono NF CN', monospace"
});
```

字体会在 Worker 内重新测量、重建字形图集并重绘；但刷新页面或重启后失效，需要重新执行。由于 `window.sipTerm` 是内部接口，升级后可能变化；持久化请使用上面的 `--font-family` 占位前缀方案。

### 历史做法：去掉 `--font-family` + 每页手动 `setOptions`（已由占位前缀方案取代）

> **Status: Outdated** (2026-12-16)
> 2026-11-20 到 2026-12-16 间采用的做法：`ExecStart` 中去掉 `--font-family`，让内嵌字体回到默认名称 `'JetBrainsMono Nerd Font Mono'`，再由每个页面执行 `setOptions` 指向宿主字体。
> 2026-12-16 起改为在 `--font-family` 中使用逗号占位前缀 `'sip-ignore,x'` 持久化（见上文“改法”与隔离对照）。旧做法只在需要临时手工调试时保留参考；当时的 `ExecStart=/home/cpf/go/bin/sip -H localhost -p 7682 -- /usr/bin/zsh -l` 已不再使用。

## 两个字体集合的分工

| 字体集合 | 承载内容 | 页面脚本能否操作 |
|---|---|---|
| 页面主线程 `document.fonts` | 页面自己的 `@font-face`；Worker engine 下先加载内嵌 `JetBrainsMono Nerd Font Mono`，再按需加载字体 | 是 |
| Worker 的 `self.fonts` | Worker 加载的字体；sip 内嵌字体按配置的第一个名称登记（占位方案下为 `sip-ignore`） | 通过 `setOptions` 间接（持久化走 `--font-family`） |

sip v0.10.0 的 `loadFonts` 只向 `self.fonts` 追加 Face，没有移除分支。已登记的同名字体继续生效，新增其他名称不会替换它。要更换 Worker 使用的字体，改变 `fontFamily` 指向的名称。

## 原理：Worker 内的字体注册与字形图集

主线程通过 `init` 消息把 `fontFamily` 与 `fonts` 交给 Worker；`fonts` 条目只有 `url`、`weight`、`style`，没有 `family`。Worker 的 `loadFonts` 在缺少 `family` 时使用 `firstFamily()`，即 `fontFamily` 的第一个名称，把它登记为 `FontFace` 并加入 `self.fonts`。

`sip` 页面传给 Worker 的四个字体文件全部是内嵌 JetBrains，因此配置里写什么名称，内嵌字形就登记在什么名称下。直接传目标字体名会被内嵌 JetBrains 劫持；去掉 `--font-family` 时登记名回到 `JetBrainsMono Nerd Font Mono`，目标字体名留给系统；逗号占位前缀则把内嵌字体引到不存在的 `sip-ignore` 名称。

切换字体时，Worker 重新用 `OffscreenCanvas` 测量字符宽度与行高，重测 `cw`/`ch`，重建字形图集并下发 `metrics` 消息。终端据此重新计算列数与行数。

## 浏览器从哪里取字体

`setOptions` 只传字体名称，不传字体文件。浏览器在 Windows 宿主运行时，由宿主的字体系统解析该名称。WSL 内的 `fc-match 'Maple Mono NF CN'` 指向 `/home/cpf/.local/share/fonts/maple-win/MapleMono-NF-CN-Regular.ttf`，这个文件不参与 Windows 浏览器取字体。

需要让浏览器使用服务器上的字体文件时，用 `--font` 提供文件并配合 `--font-family`；此时 sip 注入 `@font-face`，Worker 仍按第一个名称登记。

## 可选持久化路径（备选：Go 库包装器）

若未来上游修改首族解析使占位前缀失效，且给内嵌字体显式指定 `family` 的修复尚未落地，可采用本机少量 Go 代码包装器调用 `github.com/Gaurav-Gosain/sip` 库：`FontFamily` 留空，设置 `PageAPI: sip.PageAPI{Grant: []sip.Capability{sip.CapAppearance}}` 与 `ExtraJS` 调用 `sip.appearance.set({ fontFamily: "'Maple Mono NFM', 'Maple Mono NF CN', monospace" })`。按 `server.go` 的 `renderIndex`、`terminal.js` 中 `applyPagePatch()` 与 `terminal.js:787`/`794` 的时序，该注入会在 Worker 启用后生效，并在重连 `MsgOptions` 后重新应用。本机未采用该路径，仅完成源码静态追踪，未编译运行实测。

## 回退

把 `ExecStart` 中的 `--font-family` 恢复为不带占位前缀的值或整段移除，并重载重启：

```ini
ExecStart=/home/cpf/go/bin/sip -H localhost -p 7682 -- /bin/sh -c 'printf "\\033c"; exec /usr/bin/zsh -l'
```

此时页面回到默认 `JetBrainsMono Nerd Font Mono` 渲染，仍保留启动前终端复位。

## 证据边界

- 隔离四组对照在 WSL headless Chromium（`chromium-1243`、fontconfig + Canvas2D Worker engine）下完成；Windows 宿主真机 Chrome（DirectWrite + WebGL2）未采集像素哈希或字体来源，仅由用户刷新后目视确认正常。
- 本机 `sip.service` 验证结果（`MainPID=1410012`、`/health` 返回 `OK`、首页 `__sipConfig`、WS 首批输出字节 `1b 63`、6 个 `herdr`/`omp` 进程存活）来自 2026-12-16 现场复核。
- 上游 `https://github.com/Gaurav-Gosain/sip` `main` 分支（2026-11-25 最新提交 `569e05a3ad31`）尚未增加原生持久化或显式 `family`。未来若上游将 `firstFamily()`/`Id()` 改成完整 CSS 解析器且未处理内嵌字体 `family`，占位前缀会失效并回退到内嵌 JetBrains（推断）；若上游给内嵌字体显式传 `family: 'JetBrainsMono Nerd Font Mono'`，占位前缀仍会正常跳到 `'Maple Mono NFM'`（推断）。
- 内嵌 JetBrains WOFF2 首次访问仍会下载并登记在 `sip-ignore` 名下，网络开销与此前不传 `--font-family` 时一致。
- 用户已目视确认 Windows Chrome 刷新后正常。

## See Also

- [sip v0.10.0 使用参考](sip-v0.10.0-usage-reference.md)
- [ttyd 与 sip 并存部署](ttyd-and-sip-side-by-side.md)
- [sip 休眠重连后的终端状态残留](sip-reconnect-terminal-reset.md)
- [焦点刷新期间的鼠标松开丢失](focus-refresh-mouse-release-loss.md)
