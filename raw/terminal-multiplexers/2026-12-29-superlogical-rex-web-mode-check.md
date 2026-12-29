# Superlogical Rex 是否提供 Web 模式：官方客户端、WebSocket 白名单与社区 Web 方案

> Source: `https://superlogical.com/rex/docs/`（What's Rex / The Server and the Apps）、`https://superlogical.com/rex/changelog`、`https://superlogical.com/rex/docs/reference/cli`、`https://superlogical.com/rex/docs/reference/mac-settings`、`https://superlogical.com/rex/docs/server/device-policy`；GitHub 仓库 `vinhthang/rex-webui`、`rcarmo/rexweb`、`pentaoa/rexweb`、`lexlapax/rweb`
> Collected: 2026-12-29
> Published: Unknown

## 1. 官方客户端清单与架构

官方文档 What's Rex 原文（The Server and the Apps）：

```text
A Rex client connects to servers and shows what’s running on them. The clients are: Rex for Mac. Rex for iOS, on iPhone and iPad. Rex for Windows, in beta. The rex CLI, which scripts and agents use too. A client can connect to several servers at once, over a Unix socket on the same machine, over SSH, or over Tailscale.
```

官方列出的原生客户端为 macOS、iOS/iPadOS、Windows（Beta）以及 `rex` CLI，没有自带独立的内置网页终端。

## 2. Rex Server 的浏览器 WebSocket 白名单

- CLI 参考（`/rex/docs/reference/cli`）选项原文：`--websocket-origin-pattern PATTERN Allow browser WebSockets from cross-origin PATTERN (repeatable).`
- macOS 设置参考（`/rex/docs/reference/mac-settings`）把 `Web Client Origins` 列为 `Settings > Developer > Web Client Origins`：「Manage browser origins allowed to open Rex WebSocket streams.」含 `Allowed origins`（查看并移除）与 `Origin pattern`（输入浏览器 origin 或通配子域，重启 Rex server 后生效）。
- 设备策略（`/rex/docs/server/device-policy`）：`websocket_origins` 为设备策略键，限制服务器可通过 `--websocket-origin-pattern` 允许的 origin 模式；空数组表示不允许任何浏览器页面打开 WebSocket 到 Rex。
- Changelog 原文：
  - `The embedded server no longer always allows https://rex.superlogical.com as a web client origin. Web Client Origins under Settings → Developer now starts empty, you can delete any origin, and the footer says changes apply after the Rex server restarts.`
  - `Security: servers that listen on plain HTTP, such as loopback with --allow-anonymous or a tailnet:// listener, now refuse browser connections that come from a DNS name over plain HTTP. This stops a DNS rebinding web page from taking control. A plain HTTP reverse proxy that serves a web client under a name now needs --websocket-origin-pattern.`
  - 更早的条目曾将 `https://rex.superlogical.com` 加为 web client origin。

## 3. 社区 Web 方案

| 仓库 | 类型 | 说明与元数据（2026-12-29） |
| --- | --- | --- |
| `vinhthang/rex-webui` | 连接官方 Rex 的 Web 工作台 | 描述 `Multi-host web workbench for Superlogical Rex (Go BFF + WASM GHOSTSNP + xterm.js WebGL2)`；`pushed_at` `2026-12-08T09:45:19Z`；README：Go gateway 经 SSH 或 Unix socket 连接 Rex，代理 control/terminal/file-transfer WebSocket，SSE 上报 fleet 状态 |
| `lexlapax/rweb` | 连接官方 Rex 的 Web 客户端 | 描述 `Rex sessions in a web browser`；`pushed_at` `2026-12-17T05:57:32Z`；README：静态单二进制，只连 Rex 本地 socket/pipe，经 Tailscale Serve 或 SSH tunnel 访问；要求 Rex `0.1.0-preview.25`–`preview.27`、API revisions 18–31 |
| `rcarmo/rexweb` | 兼容 Rex 协议的独立 Web 终端服务端 | 描述 `A rex-compatible server, but focused on providing a set of web terminals based on rcarmo/webterm`；40 stars，`pushed_at` `2026-12-27T10:04:27Z`；README：单个 Go 二进制内嵌 web client，兼容 Rex 客户端共享会话/标签/窗格；重启服务会结束 shell 并丢弃布局与输出 |
| `pentaoa/rexweb` | `rcarmo/rexweb` 衍生 | 描述同为 `A rex-compatible server, but focused on providing a set of web terminals based on rcarmo/webterm`；`pushed_at` `2026-11-23T20:49:56Z`；README：基于 `rcarmo/rexweb`，声明 `Independent of Superlogical Rex. No proprietary Rex executable is bundled.` |

## 4. 排除项与边界

- `acoyfellow/rexweb` 描述为 `Native WebKit browser panes for Rex`（`updated_at` `2026-12-29T11:02:59Z`），用途是 Rex 内嵌 WebKit 浏览器 pane，不是 Web 终端，不列入上表。
- Rex 本身提供浏览器 WebSocket 接入的 origin 白名单，但不自带 `ttyd` 式开箱网页终端；浏览器访问依赖外部 Web 客户端/服务端加相应 origin 配置。
