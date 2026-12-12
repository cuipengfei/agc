# Gemini Web2API：RotateCookiesPage 实测与扩展调用边界（2026-12-12 续测）

> Source: 本机扩展源码（`~/.local/lib/gemini-cookie-sync/`）、`gemini-web2api-go` 源码与日志、Chrome `Local Extension Settings` 及 2026-12-12 20:15–20:28 +08:00 实测输出
> Collected: 2026-12-12
> Published: Unknown

本记录补充采集自 2026-12-12 20:11–20:31 +08:00 的源码核对、HTTP 响应检查、定时预热前后对比与跨虚拟桌面窗口排查结果；Cookie 值、token、Windows 用户名与主机名已脱敏。

## 扩展实际调用的 URL 与 Chrome API

依据 `~/.local/lib/gemini-cookie-sync/extension/manifest.json`、`background.js`、`popup.js`、`options.js` 与 `sync_core.mjs`：

- 预热请求（`maybeWarmup`）：
  - `GET https://accounts.google.com/RotateCookiesPage?og_pid=658&rot=3&origin=https%3A%2F%2Fgemini.google.com&exp_id=0`
  - 参数：`credentials: "include"`、`cache: "no-store"`；仅在触发原因不是 `cookie 变化` 且距上次 `lastWarmupAt` 满 5 分钟（`300000` 毫秒）时发起；响应正文丢弃，仅写入 `lastWarmupAt` 与状态。
- 推送请求（`pushAccount`）：
  - `POST <server>/admin/api/cookies/sync`（本机默认 `<server>` 为 `http://127.0.0.1:8083`）
  - 参数：`Authorization: Bearer <token>`、`Content-Type: application/json`、`credentials: "omit"`，body 为 `{"label", "authuser", "cookie"}`。
- 本地内嵌配置（`readBundledConfig`）：
  - `fetch(chrome.runtime.getURL("local_config.json"))`（只读扩展目录内文件，不走网络）。
- 浏览器内部 API：
  - `chrome.cookies.getAll({ url: "https://gemini.google.com/" })`：按 `https://gemini.google.com/` 作用域读取 Cookie（包含子域项与 `.google.com` 父域共享项，不含仅属 `accounts.google.com` 的 Cookie）。
  - `chrome.cookies.onChanged`：只处理未删除且域名属于 `google.com` 或其子域的 `__Secure-1PSIDTS`、`__Secure-1PSID`、`OSID`、`SAPISID`。
  - `chrome.alarms`（`get`、`create`、`clear`、`onAlarm`）：管理 `periodic-sync`、`sync-soon`、`retry-sync`。
  - `chrome.storage.local` / `onChanged`：读写配置键（`server`、`token`、`intervalMin`、`accounts`）与状态键（`lastWarmupAt`、`consecutiveFailures`、`pendingSoonReason`、`lastResult`）。
  - `chrome.runtime`：`onInstalled`、`onStartup`、`onMessage` / `sendMessage`（`{ type: "sync-now" }`）、`getURL`、`openOptionsPage`。
  - `chrome.permissions`（`contains` / `request`）：仅设置页保存自定义服务器地址时申请 `<origin>/*`。
- `manifest.json` 权限：
  - `permissions`: `["cookies", "alarms", "storage"]`
  - `host_permissions`: `["https://*.google.com/*", "http://google.com/*", "http://*.google.com/*", "http://127.0.0.1:8083/*"]`
  - `optional_host_permissions`: `["http://*/*", "https://*/*"]`

## `GET RotateCookiesPage` HTTP 响应与页面脚本行为

使用账号 `#17` 当前 Cookie 直接请求 `https://accounts.google.com/RotateCookiesPage?og_pid=658&rot=3&origin=https%3A%2F%2Fgemini.google.com&exp_id=0`（`Referer: https://gemini.google.com/`）：

```text
HTTP status: 200
  Header Content-Type: text/html; charset=utf-8
  Header Cache-Control: no-cache, no-store, max-age=0, must-revalidate
  Header Set-Cookie: SIDCC=<REDACTED>
  Header Set-Cookie: __Secure-1PSIDCC=<REDACTED>
  Header Set-Cookie: __Secure-3PSIDCC=<REDACTED>
Body length: 373
Has init(...): True
```

响应头中没有 `__Secure-1PSIDTS`、`__Secure-3PSIDTS` 或 DBSC challenge 头。页面引用的 `gstatic` 脚本（`boq-identity.IdentityRotateCookiesHttp`、`m=hfcr`）在浏览器页面执行 `init(...)` 时才会调用 `fetch(new Request("/RotateCookies", {method:"POST", credentials:"same-origin", ...}))`（用 `localStorage.nextRotationAttemptTs` 与默认间隔 `600` 秒节流）。扩展后台直接用 `fetch` 请求该 HTML 时不会执行脚本。

## 20:24:35 定时预热前后实测对照

对账号 `#17` 在 `gemini.db` 中的 Cookie 取 SHA-256 前 12 位指纹，在 `20:24:35` 定时触发前后记录：

- 20:23:58（预热前）：
  - `__Secure-1PSID`: `len=153 sha256=d33a84533ea5`
  - `__Secure-1PSIDTS`: `len=84 sha256=064cc16ed49a`
  - `__Secure-3PSIDTS`: `len=84 sha256=064cc16ed49a`
  - `SIDCC`: `len=75 sha256=44d8dde54455`
  - `__Secure-1PSIDCC`: `len=76 sha256=5d66ed25d519`
  - `OSID`: `len=153 sha256=27aae022e002`
  - `SAPISID`: `len=34 sha256=376d77f9b75d`
- 20:24:35–20:24:38（扩展执行 `定时` 同步）：
  - `000003.log` 记录 `{"at":1.797078275136e+12,"items":[{"authuser":0,"label":"win-chrome","message":"已更新账号 #17","ok":true}],"reason":"定时","warmup":"ok"}`
  - `journalctl` 记录 `Dec 12 20:24:38 <HOSTNAME> gemini-web2api-go[364]: [20:24:38] [cookies] 扩展同步：账号 #17 updated label="win-chrome" authuser=0`
- 20:24:43 与 20:25:34（预热后 5 秒及约 1 分钟复查）：
  - `__Secure-1PSIDTS`: `sha256=064cc16ed49a`（未变化）
  - `__Secure-3PSIDTS`: `sha256=064cc16ed49a`（未变化）
  - `SIDCC`: `sha256=1ba0248a980d`（已变化）
  - `__Secure-1PSIDCC`: `sha256=7d14809df03d`（已变化）
  - 期间未触发后续 `cookie 变化` 同步。

## `000003.log` 历史同步节奏与 `1PSIDTS` 换票记录

读取 Chrome `Local Extension Settings/<EXT_ID>/000003.log`（仅提取 `lastResult` 与 `lastWarmupAt`，转换为本地时间）及 `gemini.db` 指纹对比：

```text
19:35:35.790 | lastResult (init)  | cookie 变化
19:43:25.223 | lastResult         | cookie 变化
19:44:35.105 | lastResult         | 定时 warmup:ok（lastWarmupAt 19:44:37.665）
19:51:15.292 | lastResult         | cookie 变化
19:54:35.108 | lastResult         | 定时 warmup:ok（lastWarmupAt 19:54:38.042）
19:59:02.486 | lastResult         | cookie 变化
20:04:35.136 | lastResult         | 定时 warmup:ok（lastWarmupAt 20:04:37.189）
20:06:51.882 | lastResult         | cookie 变化
20:14:35.103 | lastResult         | 定时 warmup:ok（lastWarmupAt 20:14:39.412）
20:14:39.436 | lastResult         | cookie 变化 (账号 #17 的 cookie 没有变化)
20:22:29.041 | lastResult         | cookie 变化 (已更新账号 #17)
20:24:35.136 | lastResult         | 定时 warmup:ok
```

- 在 20:22:04 时 `__Secure-1PSIDTS` 指纹为 `b5612ed61b23`（`SIDCC` 为 `be475fb9e9da`），20:22:29 的 `cookie 变化` 同步将其更新为 `064cc16ed49a`（`SIDCC` 为 `44d8dde54455`）。
- 19:35:35 至 20:22:29 之间每约 7 分 47 秒至 7 分 50 秒出现一次 `cookie 变化` 同步，独立于 10 分钟周期闹钟；至 20:22:29 止 `gemini-cookie-sync-deploy --verify` 报告 `recent_extension_sync_count: 11`（加上 20:24:38 共 12 次），账号 `#17` 保持 `status: enabled`、`fail_count: 0`；20:22:04 之前各次 `cookie 变化` 同步未逐次采集 Cookie 指纹，来源窗口也未逐个排查。

## 调试端口与跨虚拟桌面窗口探测

- `Test-NetConnection -ComputerName 127.0.0.1 -Port 9222 -InformationLevel Quiet` 返回 `False`（20:22 实测 9222 端口未监听）。
- Windows `UIAutomationClient`（`AutomationElement.RootElement.FindAll(Children, ProcessId=16520)`）仅列出第一个虚拟桌面上的 3 个 Chrome 窗口（`agc`、`buntoolbox`、`agc`）；改用 Win32 `EnumWindows` 枚举进程 `16520` 全部 `Chrome_WidgetWin_1` 顶层窗口，实测共 8 个窗口分布在多个虚拟桌面中，其余 5 个窗口内部标签页未展开枚举。因此不能断言当时全浏览器没有任何 Google/Gemini 标签页，也未能完全孤立「全窗口零 Google 标签页 + 接近 30 分钟过期窗口」下 `GET RotateCookiesPage` 的长期表现。
