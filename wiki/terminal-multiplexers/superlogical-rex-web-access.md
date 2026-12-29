# Superlogical Rex 的 Web 访问边界

> Sources: Superlogical Rex 官方文档（What's Rex、CLI reference、mac-settings、device-policy）与 changelog，2026-12-29 查阅；GitHub `vinhthang/rex-webui`、`lexlapax/rweb`、`rcarmo/rexweb`、`pentaoa/rexweb` 仓库页面与 README，2026-12-29 采集
> Raw: [Superlogical Rex 是否提供 Web 模式：官方客户端、WebSocket 白名单与社区 Web 方案](../../raw/terminal-multiplexers/2026-12-29-superlogical-rex-web-mode-check.md)
> Updated: 2026-12-29

## 结论

Superlogical Rex 官方没有类似 `ttyd` 的内置独立网页终端。官方客户端为 Rex for Mac、Rex for iOS（iPhone/iPad）、Rex for Windows（Beta）和 `rex` CLI；Rex Server 提供浏览器 WebSocket 的 origin 白名单，使外部 Web 客户端可以接入。社区已有直接连接官方 Rex Server 的 Web 前端，也有兼容 Rex 协议的独立单二进制 Web 终端服务端。

## 官方客户端与 WebSocket 白名单

官方 What's Rex 列出的客户端为：

- Rex for Mac。
- Rex for iOS，运行于 iPhone 与 iPad。
- Rex for Windows，处于 beta。
- `rex` CLI，供脚本与 agent 使用。

一个客户端可通过 Unix socket、SSH 或 Tailscale 连接多台 Rex server。官方客户端清单中没有内置浏览器终端。

Rex Server 侧的浏览器接入控制：

- CLI 选项 `--websocket-origin-pattern PATTERN`：允许来自跨域 PATTERN 的浏览器 WebSocket，可重复传入。
- macOS 设置 `Settings > Developer > Web Client Origins`：管理允许打开 Rex WebSocket 流的浏览器 origin；可查看/删除已有 origin，并输入 origin 或通配子域（重启 Rex server 后生效）。
- 设备策略键 `websocket_origins`：限制服务器允许的 origin 模式，空数组表示不允许任何浏览器页面打开 WebSocket 到 Rex。
- changelog 明确：内嵌 server 不再总是允许 `https://rex.superlogical.com` 作为 web client origin；`Web Client Origins` 初始为空，可删除任意 origin；以明文 HTTP 反向代理在域名下提供 Web 客户端时，现在需要 `--websocket-origin-pattern`。

## 社区 Web 方案

| 方案 | 形态 | 关键特点 |
| --- | --- | --- |
| `vinhthang/rex-webui` | 连接官方 Rex 的 Web 工作台 | Go BFF 经 SSH/Unix socket 连 Rex，代理 control/terminal/file-transfer WebSocket，xterm.js WebGL2；`pushed_at` `2026-12-08T09:45:19Z` |
| `lexlapax/rweb` | 连接官方 Rex 的 Web 客户端 | 静态单二进制，只连 Rex 本地 socket/pipe，经 Tailscale Serve 或 SSH tunnel 访问；要求 Rex `0.1.0-preview.25`–`preview.27`（API revisions 18–31）；`pushed_at` `2026-12-17T05:57:32Z` |
| `rcarmo/rexweb` | 兼容 Rex 协议的独立 Web 终端服务端 | 单个 Go 二进制内嵌 web client，基于 `rcarmo/webterm`；浏览器与兼容 Rex 客户端共享会话/标签/窗格；重启会结束 shell 并丢弃布局与输出 |
| `pentaoa/rexweb` | `rcarmo/rexweb` 衍生 | 声明独立于 Superlogical Rex、不打包专有 Rex 可执行文件；`pushed_at` `2026-11-23T20:49:56Z` |

`acoyfellow/rexweb` 是给 Rex 提供原生 WebKit 浏览器 pane 的项目，不是 Web 终端，不列入上表。

## 使用边界

要在浏览器里访问 Rex，需要外部 Web 客户端或独立 Web 终端服务端；接入官方 Rex Server 的浏览器前端还须把对应 origin 加入 `Web Client Origins` 或通过 `--websocket-origin-pattern` 放行，并满足明文 HTTP/DNS rebinding 的安全限制。独立兼容服务端（`rcarmo/rexweb` 系）不用于连接官方 Rex，而是替代服务端，其进程退出会丢失内存中的 shell 与布局。
