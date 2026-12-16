# sip 宿主字体持久化：逗号占位 `--font-family` 前缀与隔离 Chromium 对照

> Source: 本机 sip v0.10.0 与 Go 模块缓存源码、上游 Gaurav-Gosain/sip main 分支核对、隔离 headless Chromium 实测、本机 systemd 用户单元与用户 Windows Chrome 目视确认，2026-12-16；保留最早 2026-11-20 历史关联补充：系统字体路径与 systemd 单元旧状态
> Collected: 2026-12-16
> Published: Unknown

## 背景与用户问题

- 用户在刷新 `sip` 标签页、机器重启或 Chrome 升级后，`window.sipTerm.webterm.setOptions({ fontFamily: "'Maple Mono NFM', 'Maple Mono NF CN', monospace" })` 都会失效，需要每次在浏览器 Console 手动重跑。目标是让这套宿主字体组合持久生效。
- 用户补充确认目标就是 `sip`（不是泛指全部终端复用器），并询问是否有比自建 Go 薄包装器更好的办法。
- 后续用户询问新 `ExecStart` 各段含义，确认：`\033c` 是否用于防止休眠断链重连后的乱码、默认 shell 是否仍是 `zsh`、字体是否必须装在 Windows 宿主而不是 WSL。
- 最后用户批准修改 `/home/cpf/.config/systemd/user/sip.service` 并在 Windows Chrome 刷新验收，反馈 `looking ok`。

## 源码核对与上游状态

- 本机模块路径：`/home/cpf/go/pkg/mod/github.com/!gaurav-!gosain/sip@v0.10.0`。
- `static/terminal.js` 中浏览器存储键为 `sip-web-settings`（第 69 行）；`DEFAULT_SETTINGS` 只有 `transport`、`renderer`、`fontSize`、`cursorBlink`、`copyOnSelect`、`browserContextMenu`、`captureReservedKeys` 这 7 项，不含 `fontFamily`。
- `static/terminal.js` 第 1541 行 URL 查询参数只读取 `renderer`；`vtgl` 调试参数另见 `vtglShaper`、`vtglBackend`（第 1815 行附近）。没有字体名的 URL 入口。
- `cmd/sip/main.go` 暴露的字体/渲染参数为 `--font`、`--font-family`、`--renderer`、`--ctrl-v-to-program`、`--enable-kitty-transcoder`，没有暴露 Go 库的 `ExtraJS`、`PageAPI` 字段。
- `server.go` 的 `renderIndex`（第 509 至 593 行）：`FontPath` 非空时注入自定义 `@font-face` 并把 `cfg["fontFamily"]` 写成 `"'<family>', 'JetBrainsMono Nerd Font Mono', monospace"`；否则 `FontFamily` 非空时直接写入；并依次支持 `Appearance`、`PageAPI` 与 `ExtraCSS`/`ExtraJS`（分别以 `static/sip-extra.css`、`static/sip-extra.js` 注入）。
- Go 库的备选路径：用 `sip.NewServer(config)` 设置 `PageAPI: sip.PageAPI{Grant: []sip.Capability{sip.CapAppearance}}` 与 `ExtraJS` 调用 `window.sip.appearance.set(...)`；按 `terminal.js` 执行时序（`DOMContentLoaded` 中 `init()` 在 `openEngine` 返回后第 1713 行调用 `applyPagePatch()`，`applyPagePatch` 在第 787、794 行将 `pagePatch.fontFamily` 传入 `webterm.setOptions`），该路径仅完成源码静态追踪，尚未编译运行实测。
- Worker engine 的 `static/engine/worker.js`：
  - 第 160 至 165 行注释说明 `fontFamily` 可以是单个名称或 CSS 字体列表；`familyList()` 用 `/[,'"]/.test(fontFamily)` 决定是否加引号；`firstFamily()` 在第 162 行执行 `fontFamily.split(',')[0].trim().replace(/^['"]|['"]$/g, '')`。
  - `measure()` 在第 167 至 188 行，用 `OffscreenCanvas` 测量 `M` 与 32 个 `W` 的宽和高，写入 `cw`、`ch`、`baseline`。
  - `loadFonts(fonts)` 在第 985 至 992 行，对每个字体用 `f.family || firstFamily()` 创建 `new FontFace(...)` 并 `self.fonts.add(face)`。
- xterm.js 打包副本 `static/webterm.js` 第 91 行有同一首族提取逻辑（`Id(e)`：`e.split(",")[0]?.trim()?.replace(/^['"]|['"]$/g,"")`）。
- 上游核对：`https://github.com/Gaurav-Gosain/sip` 的 `main` 分支最新提交为 `569e05a3ad31`（2026-11-25，`fix: raise the keyboard on a tap only when the program has no mouse on`）；`cmd/sip/main.go` 第 120 至 165 行、`static/engine/worker.js` 第 158 至 170 行与第 980 至 995 行与本机 `v0.10.0` 一致，尚未增加原生字体持久化参数，也未给内嵌字体显式指定 `family`。

## 关键发现：逗号占位前缀如何绕过内嵌字体劫持

- 直接把 `--font-family` 设为 `"'Maple Mono NFM', 'Maple Mono NF CN', monospace"` 时，`firstFamily()`/`Id()` 解析出的第一个名称 `Maple Mono NFM` 会被 4 个内嵌 JetBrains WOFF2 登记占用，导致渲染命中内嵌 JetBrains。
- 使用 `--font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"` 时：
  1. JS 侧按逗号切分 `fontFamily.split(',')[0]`，得到 `'sip-ignore`，去掉首尾引号后登记名为 `sip-ignore`；4 个内嵌 JetBrains 登记在 `sip-ignore` 名下，合法不占用 `Maple Mono NFM`。
  2. CSS 侧把带引号的 `'sip-ignore,x'` 解析为一个含逗号的完整族名 `sip-ignore,x`，既找不到 `self.fonts` 里的 `sip-ignore`，也找不到系统字体，于是顺序回退到 `'Maple Mono NFM'`（英文、数字、单格宽 Nerd 图标），中文再回退到 `'Maple Mono NF CN'`。

## 隔离 headless Chromium 四组对照

- 浏览器：`/home/cpf/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome`，无头模式，独立临时 `--user-data-dir`，CDP 驱动；设备指标 `800x300`、`deviceScaleFactor=1`。
- 被测服务：本机原版 `/home/cpf/go/bin/sip`，在临时端口 `17691–17694` 启动；测试命令用 `node -e` 输出 `0gM 󰵗 汉字`（含 ASCII `0gM`、空格、Nerd 图标 `U+F0D57` 与中文 `汉字`，DOM 字体计数共 7 个拉丁/空格/图标字形 + 2 个中文字形）并保持 30 秒。
- Worker engine 路径用 `?renderer=engine`，取左上角 `300x40` 区域 PNG 的 SHA-256 前 16 位；同时记录控制台报错数。另用 `?renderer=dom` 通过 `CSS.getPlatformFontsForNode` 统计 `postScriptName` 与 `isCustomFont`。
- 注：此前一次使用 `/bin/sh -c 'printf "0gM \xF3\xB0\xB5\x97 \xE6\xB1\x89\r\n"; sleep 30'` 只含 1 个图标 + 1 个汉字（DOM 计数 8 + 1），结果同向；首批采样中 `plain_direct` 因手动多一次重排事件曾出现与默认不同的 PNG 哈希，后续统一改用 `node` 命令后得到下表稳定结果。最终对照以本表为准。

| 对照组 | `--font-family` / 操作 | Worker 画面 PNG SHA-256 前 16 位 | 控制台错误 | DOM 物理字体命中 |
|---|---|---|---|---|
| A 默认 | 不传 `--font-family` | `ba95494f071eee45` | 0 | `JetBrainsMonoNFM-Regular`（custom=true）×7、`WenQuanYiZenHei`（custom=false）×2 |
| B 手动 `setOptions` | 不传 `--font-family`，加载后调用 `window.sipTerm.webterm.setOptions({ fontFamily: "'Maple Mono NFM', 'Maple Mono NF CN', monospace" })` | `302322ab3138ab8a` | 0 | 未在 DOM 侧切 |
| C 直传目标字体 | `--font-family "'Maple Mono NFM', 'Maple Mono NF CN', monospace"` | `5d944b25005da611` | 0 | `JetBrainsMonoNFM-Regular`（custom=true）×7（被劫持）、`MapleMono-NF-CN-Regular`（custom=false）×2 |
| D 逗号占位前缀 | `--font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"` | `302322ab3138ab8a` | 0 | `MapleMono-NFM-Regular`（custom=false）×7、`MapleMono-NF-CN-Regular`（custom=false）×2 |

- 对照结论：D 的 Worker 渲染 PNG 哈希与 B（手动 `setOptions`）完全一致，且 DOM 侧直接命中宿主 `Maple Mono NFM` 与 `Maple Mono NF CN`，错误数为 0。
- 更早的首轮简单采样（2 字符样本）中，D 同样与 B 哈希一致，而 C 被劫持；D 的 DOM 侧命中 `MapleMono-NFM-Regular` 且 `isCustomFont=false`。
- 隔离环境浏览器为 fontconfig 的 Canvas2D Worker engine；Windows 宿主 Chrome（DirectWrite + WebGL2）未采集像素哈希，仅由用户刷新后目视确认正常。

## 本机服务配置与验收输出

- 目标文件：`/home/cpf/.config/systemd/user/sip.service`（完整内容如下，`ExecStart=` 为单行，不能在其中折行）：

```ini
[Unit]
Description=sip browser terminal on localhost:7682
After=network.target
StartLimitIntervalSec=0

[Service]
Type=simple
KillMode=process
WorkingDirectory=/home/cpf
Environment="HOME=/home/cpf" "USER=cpf" "LOGNAME=cpf" "SHELL=/usr/bin/zsh" "LANG=C.UTF-8" "TERM=xterm-256color" "COLORTERM=truecolor"
ExecStart=/home/cpf/go/bin/sip -H localhost -p 7682 --font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace" -- /bin/sh -c 'printf "\\033c"; exec /usr/bin/zsh -l'
Restart=always
RestartSec=2

[Install]
WantedBy=default.target
```

- 重启前现场：`systemctl --user show sip -p ActiveState -p MainPID -p KillMode` 返回 `ActiveState=active`、`MainPID=1063981`、`KillMode=process`；`ps` 显示 `herdr server` PID `3302`、`6381`、`7371`，`omp` 相关 PID `948582`、`1010843`、`1355133`。
- 执行验证命令：

```bash
systemd-analyze --user verify /home/cpf/.config/systemd/user/sip.service
systemctl --user daemon-reload
systemctl --user restart sip
```

- 重启后结果：
  - `ActiveState=active`、`MainPID=1410012`（由旧 `1063981` 切换）、`KillMode=process`。
  - `/proc/1410012/cmdline` 解析出的 argv 为：`/home/cpf/go/bin/sip`、`-H`、`localhost`、`-p`、`7682`、`--font-family`、`'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace`、`--`、`/bin/sh`、`-c`、`printf "\033c"; exec /usr/bin/zsh -l`。
  - `curl -fsS http://localhost:7682/health` 返回 `OK`。
  - 首页输出包含：`window.__sipConfig={"fontFamily":"'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"};`。
  - 连接 `ws://127.0.0.1:7682/ws` 发送 resize 消息后，收到首条输出消息的首批数据字节为 `1b 63`（`\x1bc`）。
  - `ps` 核对三个 `herdr server`（PID `3302`、`6381`、`7371`）与三个 `omp` 进程（PID `948582`、`1010843`、`1355133`）全部仍存活。
- 用户随后在 Windows Chrome 刷新 `sip` 标签页，反馈 `looking ok`。

## `ExecStart` 各段说明（对应用户提问）

- `/home/cpf/go/bin/sip`：systemd 要求绝对路径，直接使用原版二进制。
- `-H localhost`：只监听回环地址，不暴露到局域网；配合 `sip` 的 loopback 边界允许无 TLS 运行并启用 Host 检查。
- `-p 7682`：指定端口，避开本机 `ttyd.service` 使用的 `7681`。
- `--font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace"`：把字体族持久写入首页 `window.__sipConfig.fontFamily`；外层双引号由 systemd 按词法分组去掉后作为单个参数传给 `sip`。
  - `'sip-ignore,x'`：给内嵌 JetBrains 用的占位首族名，避开与 `Maple Mono NFM` 重名。
  - `'Maple Mono NFM'`：英文、数字与单格宽 Nerd 图标的首选宿主字体。
  - `'Maple Mono NF CN'`：中文回退宿主字体。
  - `monospace`：通用等宽字族兜底。
- `--`：终止 `sip` 参数解析，后续全部作为要运行的程序与参数。
- `/bin/sh -c 'printf "\\033c"; exec /usr/bin/zsh -l'`：
  - `/bin/sh -c` 提供单条命令行内执行顺序语句的外壳。
  - `printf "\\033c"`：systemd 吃掉一层反斜杠后，shell 收到 `printf "\033c"`，输出 `0x1B 0x63`（`ESC c`，RIS 终端完全复位），用于清除休眠/断链自动重连后浏览器终端里残留的鼠标上报、焦点上报、备用屏幕、Kitty 键盘协议等模式，防止乱码。
  - `exec /usr/bin/zsh -l`：复位后原地替换 `/bin/sh` 为登录态 `zsh`，不额外残留临时 shell 进程，交互体验与此前直接启动 `zsh -l` 一致。
- 字体安装位置：`--font-family` 只传 CSS 名称，不传字体文件；字体必须安装在运行浏览器的客户端机器上（本机为 Windows 宿主），在 WSL 内安装字体对 Windows Chrome 渲染不生效。
- 历史前序记录保留：此前 `wiki/terminal-multiplexers/sip-worker-engine-host-font.md` 记录的“去掉 `--font-family` + 每页面手动 `setOptions`”以及 2026-11-20 的旧 `ExecStart=/home/cpf/go/bin/sip -H localhost -p 7682 -- /usr/bin/zsh -l` 为本次改动前状态；2026-12-16 的另一项改动 `printf "\033c"; exec /usr/bin/zsh -l` 先行写入服务，随后本次合入 `--font-family` 占位前缀，形成上面的最终单行 `ExecStart`。
- 历史关联路径（旧阶段记录）：`/home/cpf/.local/share/fonts/maple-win/MapleMono-NF-CN-Regular.ttf` 在 WSL 内存在但不参与 Windows 浏览器染字；Chrome 宿主安装的 `Maple Mono NFM` 与 `Maple Mono NF CN` 已生效。

## 证据边界与后续风险

- 隔离 Chromium 实测覆盖 WSL headless Chromium（fontconfig + Canvas2D Worker engine）；Windows 宿主 Chrome（DirectWrite + WebGL2）由用户刷新目视确认，未测像素哈希或真实 DirectWrite 平台字体记录。
- 上游未来变化（推断）：
  - 若上游给内嵌字体显式传 `family: 'JetBrainsMono Nerd Font Mono'`，占位前缀 `'sip-ignore,x'` 仍会跳过并命中 `'Maple Mono NFM'`。
  - 若上游把 `firstFamily()`/`Id()` 改成完整支持引号内逗号的 CSS 解析器而仍未处理 `f.family`，占位前缀将失效并退回 JetBrains；届时可改用 Go 库包装器（`PageAPI` + `ExtraJS`）。
- 需要保留的边界：`window.sipTerm` 是内部接口；Go 包装器路径仅静态追踪未运行；内嵌 JetBrains WOFF2 首次访问仍会下载并登记在无用的 `sip-ignore` 名称下，网络开销与之前不传 `--font-family` 时一致。
