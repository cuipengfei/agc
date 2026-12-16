# sip Worker engine 宽 Nerd 图标被横向压窄与 Maple Mono NFM 组合

> Source: 本机 sip v0.10.0 源码与隔离 Chromium 实测；Gaurav-Gosain/webterm 提交 016f9ef5ab6a03873f7bb25d2d0d6bdb99d61787 源码；Maple Font 官方文档与 release 资产；Chrome DirectWrite 字体代理文档；2026-12-16
> Collected: 2026-12-16
> Published: Unknown

## 现象与触发条件

- 在 sip v0.10.0 的 Worker engine 页面里，通过 Chrome Console 执行 `window.sipTerm.webterm.setOptions({ fontFamily: "'Maple Mono NF CN', monospace" })` 后，OMP 状态栏的 Nerd 图标显得纵向拉高；刷新前和刷新后的普通字符尺寸没有其他异常。
- 对应用例包含 `icon.omp`（`U+F0D57`）、`icon.model`（`U+EC19`）、`icon.folder`（`U+F115`）、`icon.git`（`U+F1D3`）、`icon.branch`（`U+F126`）、`icon.pr`（`U+EA64`）、`icon.context`（`U+E70F`）、`icon.tokens`（`U+E26B`）、`icon.cache`（`U+F1C0`）、`icon.cacheWarm`（`U+F1632`）、`icon.session`（`U+F0051`）、`icon.vimNormal`（`U+F0C8`）、`thinking.xhigh`（`U+F0AA5`）。
- 在 14px、dpr=1 的隔离 Chromium 里，单元格 `cw=8`、`ch=18`。使用 `Maple Mono NF CN` 时 `U+F0D57` 画成 `8x12`、`U+F115` 画成 `8x12`、`U+EA64` 画成 `8x14`；同条件下的 `webgl`、`canvas`、`dom` 渲染器分别是 `12x12`、`16x12`、`13x14` 附近，只有 Worker engine 出现明显纵向变形。

## 字体本身的事实

- Windows 宿主字体目录 `/mnt/c/Users/39764/AppData/Local/Microsoft/Windows/Fonts/MapleMono-NF-CN-Regular.ttf` 的 name table：`nameID=1` 为 `Maple Mono NF CN`，`nameID=5` 为 `Version 7.900`。
- 该 TTF 解析结果：`upm=1000`、`asc=1020`、`desc=-300`、`linegap=0`；普通 `M` 的 advance width 为 `600`，`U+F0D57` 的 advance width 为 `600`、bbox 为 `(0,-56..832,776)`（宽 `832`、高 `832`，高宽比 `1.00`）；`U+F115` bbox 宽 `1047`、高 `808`（高宽比 `0.77`）；`U+EA64` bbox 宽 `883`、高 `947`（高宽比 `1.07`）。
- 官方文档 `https://github.com/subframe7536/maple-font/blob/variable/documentation/choose.md` 区分 `NF` 默认间距、`NFMono` 固定单格图标和 `NFPropo` 比例图标。官方 `https://github.com/subframe7536/maple-font/blob/variable/scripts/pipeline/README.md` 说明发布任务只发布默认 `NF` 的 CJK 配置，`Mono` 和 `Propo` 的 CJK/VF 输出需要自定义构建；release `v8.0-beta.4` 的资产列表含 `MapleMono-NFMono-unhinted.zip`，也含 `MapleMono-NF-CN-unhinted.zip`。
- Windows 注册表 `HKCU\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts` 中可见 16 个 `Maple Mono NFM` 字重登记；新装文件 `/mnt/c/Users/39764/AppData/Local/Microsoft/Windows/Fonts/MapleMono-NFM-Regular.ttf` 的 `nameID=1` 为 `Maple Mono NFM`，`nameID=5` 为 `Version 8.004`。逐码位检查 OMP 的 Nerd 符号表中私有区码位，在这份 `MapleMono-NFM-Regular.ttf` 中缺失数为 0，`xmax` 超过 650 的私有区图标数也为 0。

## 源码位置与机制

- sip v0.10.0 的 Worker engine 字体光栅化在 `/home/cpf/go/pkg/mod/github.com/!gaurav-!gosain/sip@v0.10.0/static/engine/worker.js` 第 491 到 512 行的 `fillGlyph`。
- 第 497 行只处理私有区码位（`0xe000` 到 `0xf8ff` 或 `0xf0000` 以上）且 `text.length <= 2` 的文本；第 500 行判断 `right > w`；第 505 行执行 `ctx.scale(w / (right - shift), 1)`，只对 X 轴按比例缩放，Y 轴保持 `1`。第 491 到 494 行注释的假设是图标“只比单元格宽一两个像素”，但 `Maple Mono NF CN` 的 `NF` 图标本身可达 1.35 到 1.75 个单元格宽。
- 同一份代码在 webterm 仓库提交 `016f9ef5ab6a03873f7bb25d2d0d6bdb99d61787` 的 `engine/src/worker.js` 第 491 到 512 行；`https://github.com/Gaurav-Gosain/sip/blob/v0.10.0/engine-vendor.json` 记录的 vendored 来源正是 `https://github.com/Gaurav-Gosain/webterm` 的 `engine` 目录和该提交。
- 用浏览器 `OffscreenCanvas.measureText` 在 14px 下测 `Maple Mono NF CN`：`icon.omp` 的 `right=12`、纵向边界 `asc=11,desc=1`，横向缩放系数 `0.667`；`icon.folder` 的 `right=15`、`asc=11,desc=1`，横向系数 `0.533`；`icon.pr` 的 `right=13`、`asc=13,desc=2`，横向系数 `0.615`。高度仍按原字形绘制，因此横向被压到约一半后看起来就是纵向拉高。
- 同样测量下，`JetBrainsMono Nerd Font Mono` 的上述图标 `right` 多为 `9`，横向系数约 `0.889`，形变很轻；`Maple Mono NFM` 的 `right` 多为 `9`，14px 下渲染为 `icon.omp 8x10`、`icon.folder 8x6`、`icon.git 8x8`、`icon.pr 8x8` 等。

## 修复预测与已验证替代方案

- 在隔离 HTTP 代理中仅把 `worker.js` 第 505 行的单轴缩放改成保持比例的等比缩放后，`Maple Mono NF CN` 的 14px 图标列表测得 `[(8,8),(8,9),(8,7),(8,6),(8,9),(8,8),(8,9),(8,4),(8,9),(8,10)]`（顺序为 `icon.omp`、`icon.model`、`icon.folder`、`icon.git`、`icon.branch`、`icon.pr`、`icon.context`、`icon.tokens`、`icon.cache`、`icon.cacheWarm`），图标恢复合理比例；这只是验证预测，本机 sip 二进制未改源码。
- 零补丁替代方案：在 Windows 安装官方 `MapleMono-NFMono-unhinted.zip`（v8.0-beta.4）得到 `Maple Mono NFM`，然后在 sip 页面 Console 执行 `window.sipTerm.webterm.setOptions({ fontFamily: "'Maple Mono NFM', 'Maple Mono NF CN', monospace" })`。英文与 Nerd 图标命中固定单格的 `Maple Mono NFM`，中文回退到 `Maple Mono NF CN`；安装后在隔离 Chromium 测到 `Maple Mono NFM` 的图标框为 `8x10`、`8x6`、`8x8` 等，用户在恢复 Chrome 后确认状态栏显示正常。
- Chrome 字体缓存现象：安装新字体后，在仍开着的 Chrome 页面里执行检测脚本得到 `combined=15`、`nfcn=15`（表示第一项 `Maple Mono NFM` 未被解析，回退到了 `Maple Mono NF CN`）；用户执行 `chrome://restart` 重启 Chrome 后，重新应用同一字体栈并确认显示恢复正常。Chrome 字体代理文档见 `https://new.chromium.org/developers/design-documents/directwrite-font-proxy/`；重启后的具体 `combined` 数值未再记录。

## 上游处理

- 已检查 `Gaurav-Gosain/webterm` 的已有 issue（当时为 0 条，只有历史 PR），并新建 issue `https://github.com/Gaurav-Gosain/webterm/issues/8`，状态 OPEN：`fix(engine): preserve glyph aspect ratio when squeezing wide Nerd Font icons`。
- 本次实测使用本机 headless Chromium 与本地 sip，真实 Windows Chrome 的切换结果由用户目视确认；重启 Chrome 后的像素数值没有重新采集。
