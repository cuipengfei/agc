# Orca deb 实装、serve 与浏览器 sidecar 现场核对（2026-11-28）

> Source: GitHub Releases API `repos/stablyai/orca/releases/tags/v1.4.281`；本机 apt/dpkg/ss/ps/文件列表；Orca main 分支源码 `orcad-bind-address.ts`、`orcad-command-arguments.ts`、`headless-serve-ozone-platform.ts`、`ensure-virtual-display.ts`、`static-web-client-handler.ts`、`runtime-rpc-pairing-types.ts`、`formatPairingOffer`、`electron-serve-browser-process.ts`；本机 serve 运行日志与 `DISPLAY=:0` 对照启动
> Collected: 2026-11-28
> Published: 2026-11-28

## 发布资产与校验

- 标签 `v1.4.281`，`published_at` 为 `2026-11-28T08:15:01Z`。
- 资产 `orca-ide_1.4.281_amd64.deb`：`225495568` bytes，GitHub digest `sha256:5155625ba9320909b43092e764c5e0b7fd6d2f175b55d1b458590e5bd116742d`。
- 本机下载后 `sha256sum` 输出 `5155625ba9320909b43092e764c5e0b7fd6d2f175b55d1b458590e5bd116742d`，与发布记录一致。
- `/opt/Orca/orca-ide --version` 输出 `1.4.281`，退出码 0。

## apt 实装

命令：`sudo apt-get install -y ~/Downloads/orca-ide_1.4.281_amd64.deb`。

安装日志原文：

```text
The following additional packages will be installed:
  gir1.2-atspi-2.0 libappindicator3-1 libdbusmenu-glib4 libdbusmenu-gtk3-4
Suggested packages:
  indicator-application
The following NEW packages will be installed:
  gir1.2-atspi-2.0 libappindicator3-1 libdbusmenu-glib4 libdbusmenu-gtk3-4
  orca-ide
0 upgraded, 5 newly installed, 0 to remove and 0 not upgraded.
Need to get 117 kB/226 MB of archives.
After this operation, 703 MB of additional disk space will be used.
```

实际拉取的依赖与版本：

- `gir1.2-atspi-2.0` `2.60.4-0ubuntu0.1`（resolute-updates）
- `libdbusmenu-glib4` `18.10.20180917~bzr492+repack1-4build1`（resolute）
- `libdbusmenu-gtk3-4` `18.10.20180917~bzr492+repack1-4build1`（resolute）
- `libappindicator3-1` `12.10.1+20.10.20200706.1-0ubuntu7`（resolute/universe）

apt 另打印 `N: Ignoring file 'ubuntu.sources.bak-http2https' in directory '/etc/apt/sources.list.d/' as it has an invalid filename extension`，与本包无关。

## 安装产物

- `dpkg -l orca-ide`：`ii  orca-ide  1.4.281  amd64`。
- `/opt/Orca/orca-ide` 大小 `223.8M`，权限 `755`；`/opt/Orca/chrome-sandbox` 大小 `14.9K`，权限 `4755`。
- desktop 入口：`/usr/share/applications/orca-ide.desktop`，`Exec=/opt/Orca/orca-ide %U`。
- 安装后没有 `/usr/bin/orca`，`which orca` 为空。后续以 serve/sidecar 方式运行时，应用自行写入 `~/.local/bin/orca` 与 `~/.local/bin/orca-ide` dispatcher。
- web 客户端目录 `/opt/Orca/resources/app.asar.unpacked/out/renderer/`：`web-index.html` 大小 `10.9K`，`.orca-web-client-files.json` 大小 `76.6K`，另有 `assets/`、`cmaps/`、`standard_fonts/`、`wasm/` 四个目录。

## indicator-application

- `apt-cache show indicator-application`：`Section: universe/gnome`，`Priority: optional`，`Installed-Size: 108`，`Size: 25340`。
- 描述原文：`An indicator to take menus from applications and place them in the panel.`
- Depends 含 `libappindicator3-1 (>= 0.2.92)`、`libdbusmenu-gtk3-4 (>= 0.5.90)`、`libindicator3-7`。
- 本机未安装该包：`dpkg-query: package 'indicator-application' is not installed`。

## serve 运行观察

命令：`/opt/Orca/orca-ide serve --json`，后台运行。日志从 `2026-11-28T14:38:20.931Z` 开始：

```text
[serve] running on orcad 0.1.0+ee1de0ca9616
2026-11-28T14:38:21.347Z [runtime] Accepting connections from localhost, LAN and Tailscale addresses; public addresses are refused (restart with --allow-public to accept them).
2026-11-28T14:38:21.359Z [orcad] orcad is bound to 0.0.0.0 and is reachable from the network. Anything that can reach this port can attempt pairing.
```

- `ss -ltnp 'sport = :6768'` 显示监听 `0.0.0.0:6768`（`MainThread`, pid 559475）。
- orcad 的命令行包含 `--bind 0.0.0.0 --json --web-client-root /opt/Orca/resources/app.asar.unpacked/out/renderer`，没有显式 `--port`。
- ready JSON 的顶层键：`type`、`schemaVersion`、`runtimeId`、`endpoint`、`boundEndpoint`、`advertisedEndpoint`、`managedWslCliReconciliation`、`pairing`、`health`。`endpoint` 为 `ws://0.0.0.0:6768`，`advertisedEndpoint` 为 `ws://127.0.0.1:6768`。
- 另一次实例显式传入 `--bind 127.0.0.1 --port 6768`，命令行与 `ss` 监听均为回环。

`serve --help` 原文：

> When the web client bundle is available, the server also prints a browser URL with the pairing data embedded.

> Without it, serve uses 6768 and moves to another port when 6768 is taken.

## 配对链接与静态资源

`formatPairingOffer` 对 runtime 作用域输出：

```text
Paste this link in Orca: Settings → Remote Orca Servers → Add Server.
orca://pair?code=...
Or open it in a browser: <webClientUrl>
The client will connect to <endpoint>.
Treat the link like a password: it grants access to this Orca.
```

实测配对链接以 `orca://pair?code=` 开头，令牌内容不收录；浏览器链接形如 `http://127.0.0.1:6768/web-index.html#pairing=...`。

`createWebClientUrl`：协议由 `ws` 改为 `http`、`wss` 改为 `https`；`pathname` 固定为 `/web-index.html`；`search` 清空；`hash` 为 `pairing=<encodeURIComponent(pairingUrl)>`。

`static-web-client-handler.ts`：

- 放行路径集合为 `/web-index.html`。
- 放行前缀为 `/assets/`、`/cmaps/`、`/standard_fonts/`、`/wasm/`。
- `.orca-web-client-files.json` 的列表必须包含 `web-index.html`，否则判为 invalid。
- 根目录名为 `renderer` 且缺少清单时，静态处理返回 404。

## 浏览器 sidecar 失败现场

同一 serve 实例在 `2026-11-28T14:42:48` 之后输出：

```text
[agent-session-journal] old chat journal: absent (reason none, defer none, error none, artifact unknown, keeps, unknown, chats unknown, size unknown, took unknown)
[orcad] Browser sidecar exited on its saved profile; using a temporary one: Error: Installed Electron browser provider did not become ready: no runtime metadata
[orcad] Installed Electron browser provider unavailable: Error: Installed Electron browser provider did not become ready: no runtime metadata
[runtime-rpc] client connected device=... scope=runtime transport=direct connection=...
```

sidecar 启动参数（`electron-serve-browser-process.ts`）：

```text
--serve --serve-port <port> --serve-json --serve-no-pairing ... --ozone-platform=x11 --user-data-dir=<profile>
```

`headless-serve-ozone-platform.ts` 原文：

> Headless serve needs X11 for hidden windows/Xvfb. Chromium selects its platform before main, so app.commandLine is too late.

> `HEADLESS_SERVE_OZONE_PLATFORM_SWITCH = '--ozone-platform=x11'`

orcad 进程环境（pid 575370）：

- `WAYLAND_DISPLAY=wayland-0`
- `XDG_RUNTIME_DIR=/run/user/1000`
- 无 `DISPLAY`

显示探测：

- `/tmp/.X11-unix/X0` 存在。
- `DISPLAY=:0 xdpyinfo` 退出码 0，输出 `1954` 行。

对照启动：

```bash
DISPLAY=:0 timeout 30 /opt/Orca/orca-ide --serve --serve-port 6799 --serve-json --serve-no-pairing --ozone-platform=x11 --user-data-dir=/tmp/orca-sidecar-probe
```

- `2026-11-28T14:53:51` 打印 `orca_server_ready`，endpoint 为 `ws://0.0.0.0:6799`，持续运行到 timeout，退出码 `124`。
- 同一数据目录上的第二次 serve 以 `--port 6798` 启动时退出码 `78`，日志为 `OrcadInstanceLockError: Another orcad (pid 575370, started 2026-11-28T14:42:44.784Z) already owns the data root /home/cpf/.config/orca`，因此没有在同一 profile 上完成无 `DISPLAY` 的受控 A/B。

## 绑定地址冲突

- `orcad-bind-address.ts`：`resolveOrcadBindHost(raw?: string)` 在 `raw === undefined` 时返回 `ORCAD_LOOPBACK_BIND_HOST = '127.0.0.1'`；`orcad --help` 写 `--bind <ip>` 默认 loopback。
- 打包应用以 `orca-ide serve --json` 启动时，orcad 命令行出现显式 `--bind 0.0.0.0`，日志也称 reachable from the network。
- 未定位到注入 `--bind 0.0.0.0` 的调用点；启动器分支待查。

## Xvfb 回退

- `ensure-virtual-display.ts`：serve 模式且 `DISPLAY` 为空时，从 `:99` 起搜索并启动 `Xvfb :99 -screen 0 1280x1024x24 -nolisten tcp -terminate`。
- 失败日志原文：`[serve] Xvfb did not take ownership of :99; browser panes are unavailable.` 与 `[serve] Xvfb failed to start:`。
- 本机失败日志里没有这些行；sidecar 的 stdout/stderr 由 provider `stream?.resume()` 丢弃，无法据此判断 Xvfb 是否尝试启动。
- 未做受控 A/B。

## 证据边界

- 一手直读：apt/dpkg/ss/ps 输出、文件列表、serve 日志、`DISPLAY=:0` 对照启动、上述源码文件。
- 推断：无 `DISPLAY` 是 sidecar 未就绪的根因；打包应用改写绑定地址的触发条件。
- 未验证：同一 profile 下无 `DISPLAY` 的对照；Xvfb 是否实际启动。
