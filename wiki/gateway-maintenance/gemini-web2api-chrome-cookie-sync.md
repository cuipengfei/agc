# Gemini Web2API：Windows Chrome Cookie 自动同步与恢复

> Sources: 本机 agy 会话 `7f8d873c-8dc5-4016-82ef-c2d007c11d97`（标题 `Local Setup And Cookie Automation`）的 transcript、源码摘录与命令输出，2026-12-12 19:09–19:50 +08:00；本机扩展源码与 2026-12-12 20:15–20:28 +08:00 实测输出；Google Security Blog DBSC 公告（2026-04-09）；本机 AIStudio2API v0.4.0 camoufox 对照与扫码被拒实测，2026-12-13；上游 v4.37.0 扩展源码与本机 v1.1.0、Windows 部署目录三方对照及过夜休眠验收输出，2026-12-19
> Raw: [Gemini Web2API 的 Windows Chrome Cookie 自动同步会话摘录](../../raw/ai-coding-agents/2026-12-12-gemini-web2api-chrome-cookie-sync-session.md); [RotateCookiesPage 实测与扩展调用边界](../../raw/ai-coding-agents/2026-12-12-gemini-web2api-rotate-probe-and-vdesktop.md); [AIStudio2API Camoufox 对照实测与 DBSC/AI Studio 风控策略官方依据](../../raw/ai-coding-agents/2026-12-13-aistudio2api-camoufox-control-and-dbsc-vs-aistudio-strategy.md); [Gemini Web2API v4.37.0 二进制与源码树版本分叉及 Chrome 扩展三方对照（2026-12-19）](../../raw/ai-coding-agents/2026-12-19-gemini-web2api-v4370-binary-tree-and-extension-audit.md)
> Updated: 2026-12-19

## Overview

手动从浏览器复制 Cookie，得到的是一份静态快照；Chrome 开启设备绑定会话后，只有浏览器自己能把 `__Secure-1PSIDTS` 换成新的，服务端每 10 分钟的 HTTP 轮换换不到这张票。本机方案因此把重心放在浏览器侧：一个 Manifest V3 扩展（`cookie`/`alarms`/`storage` 权限）按 10 分钟周期、Cookie 变化和浏览器启动触发，把当前 Google 登录 Cookie 推到 `POST /admin/api/cookies/sync`；服务端按账号身份原地更新，收到新 Cookie 时恢复因连续鉴权失败被自动停用的账号。持久性靠三处兜底：配置在 `chrome.storage.local` 被清空时回退随扩展部署的 `local_config.json`、后台工作进程每次唤醒重建缺失的定时任务、推送失败按 1 分钟（前 3 次）与 2 分钟退避。

## 两个失效通道要分开看

| 通道 | 换发者 | 静态快照的表现 |
|---|---|---|
| `SIDCC` / `*PSIDCC` | 服务端 HTTP 轮换可刷新 | 保活日志看起来一直成功 |
| `__Secure-1PSIDTS` | 开启设备绑定会话（DBSC）后只有 Chrome 自身 | 轮换返回 401，或返回 200 但不下发新票 |

本机 2026-12-03 至 2026-12-12 的 systemd 日志正好落在后者：`SIDCC` 家族刷新 454 次，`__Secure-1PSIDTS` 刷新 0 次。同区间反复出现 `no SNlM0e in page`，账号连续 3 次鉴权失败后被自动停用，随后被删除重建：`#10` 于 20:21:50 新增、22:20:56 停用，`#12` 于 21:02:06 新增、22:58:40 停用，`#14` 于 22:10:15 新增、次日 00:08:50 停用，`#16` 于 16:26:28 新增、18:20:58 停用。账号 `#17` 的 Cookie 键名含 `__Secure-1PSIDRTS` 与 `__Secure-3PSIDRTS`，是设备绑定会话的附带标记；`#7` 在 2026-12-07 直接收到 `RotateCookies 1PSIDTS 返回 HTTP 401`。

判断保活是否有效，要看日志里换了哪几项 Cookie，而不是看轮换请求有没有返回 200。

## 为什么这套同步只能在 8083 成立

Google Security Blog 的 2026-04-09 公告讲清了这条链路的官方前提：DBSC 在 Chrome 146 面向 Windows 公开可用，用 TPM 生成不可导出的密钥对，新短期会话 Cookie 是否签发取决于 Chrome 能证明自己持有私钥；被点名的威胁是 LummaC2 这类信息窃取木马复制 Cookie 后在别的机器上复用。公告强调 `maintaining complete compatibility with their existing front-end`，网页照旧用标准 Cookie。

本机这套同步能成立，正是因为换票动作一直留在持有密钥的那台 Chrome 里：扩展只把换到的新 Cookie 推给 `8083`，`__Secure-1PSIDTS` 仍由 Chrome 自己刷新。同步解决的是静态快照过期，不是让服务端获得设备密钥。

这条结论不能平移到 `2048` 的 AIStudio2API。AI Studio 的生成接口另有自己的账户与风控核对：2026-12-13 在 `v0.4.0` 上把 WAA 后端从 `spidermonkey` 换成完整浏览器 `camoufox`，完成 WAA bootstrap 后生成核对仍返回 `restricted`，扫码被拒的日志为 `Verification window closed; account still requires verification`。Cookie 同步或本地状态显示 `ready` 都不构成生成可用的证据，两个服务要分别用真实生成请求验收；拒绝的具体信号这次没有分离出来。

## 扩展的触发与自愈

| 触发 | 行为 |
|---|---|
| 安装、浏览器启动 | 0.1 分钟后安排一次同步，并确保周期闹钟存在 |
| 周期闹钟 | 默认 10 分钟；间隔被限制在 1–120 分钟 |
| 关键 Cookie 变化 | `__Secure-1PSIDTS`、`__Secure-1PSID`、`OSID`、`SAPISID` 变动后 30 秒去抖同步 |
| 推送失败 | 前 3 次 1 分钟重试，之后 2 分钟；成功后清零并清除重试闹钟 |
| 后台工作进程唤醒 | 无条件检查并重建缺失的周期闹钟，不重置已有的健康闹钟 |

预热：同步前若距上次预热满 5 分钟，就发一次带 `credentials: "include"` 的 `RotateCookiesPage` 请求，让 Chrome 自己去换票；由 Cookie 变化触发的同步跳过预热，预热失败只记状态、不阻断推送。推送前检查必须有 `__Secure-1PSID`，缺 `OSID` 只记 warning。服务地址或 token 缺失时，`mergeConfig` 依次回退到 `chrome.storage.local`、随扩展部署的 `local_config.json`、内置默认值，所以清缓存和重装都不会把配置清成空。

### 调用接口、Cookie 作用域与预热实测边界

扩展真正发起的网络与浏览器内部调用可以分清三件事：

1. **外部请求只有两条**：满足 5 分钟（`300000` 毫秒）间隔时，`maybeWarmup` 向 `https://accounts.google.com/RotateCookiesPage?og_pid=658&rot=3&origin=https%3A%2F%2Fgemini.google.com&exp_id=0` 发 `GET`（`credentials: "include"`、`cache: "no-store"`），响应体直接丢弃；`pushAccount` 向 `<server>/admin/api/cookies/sync` 发 `POST`（本机默认 `http://127.0.0.1:8083`，`Authorization: Bearer <token>`、`credentials: "omit"`）。另外启动与加载设置时只读本地打包文件 `local_config.json`。
2. **读取 Cookie 针对 `gemini.google.com`**：`background.js` 通过 `chrome.cookies.getAll({ url: "https://gemini.google.com/" })` 取值。按浏览器作用域，这一步会同时取回 `gemini.google.com` 子域项（例如 `OSID`）和 `.google.com` 父域共享项（例如 `__Secure-1PSID`、`__Secure-1PSIDTS`、`SAPISID`、`SIDCC`），不包含仅属 `accounts.google.com` 的 Cookie；其余内部 API 为 `chrome.cookies.onChanged`、`chrome.alarms`、`chrome.storage.local` / `onChanged`、`chrome.runtime` 与设置页自定义地址时的 `chrome.permissions`。
3. **`GET RotateCookiesPage` 的响应范围**：直接请求该 URL 返回 HTTP 200（373 字节），`Set-Cookie` 只有 `SIDCC`、`__Secure-1PSIDCC`、`__Secure-3PSIDCC`；内嵌脚本 `IdentityRotateCookiesHttp`（`m=hfcr`）须在浏览器页面执行 `init(...)` 时才会按默认 600 秒间隔去 `POST /RotateCookies`，后台 `fetch` 不会执行这段脚本。

2026-12-12 的实时对比只能代表对应前提下的单次观测：

- **单次定时预热（`20:24:35`–`20:24:38`，`reason: "定时"`、`warmup: "ok"`）**：对比 `20:23:58`（预热前）与 `20:24:43`、`20:25:34`（预热后约 1 分钟），`SIDCC`（`44d8dde54455` 变为 `1ba0248a980d`）与 `__Secure-1PSIDCC`（`5d66ed25d519` 变为 `7d14809df03d`）更新，`__Secure-1PSIDTS` 与 `__Secure-3PSIDTS` 保持 `064cc16ed49a` 未变，也没有引发后续 `cookie 变化` 同步。该次观测发生在 `20:22:29` 刚换票约两分钟后，且跨虚拟桌面其余 5 个 Chrome 窗口未做隔离。
- **约 7 分 50 秒同步节奏与一次观测到的 `1PSIDTS` 换票**：扩展存储 `000003.log` 显示 `19:35:35` 至 `20:22:29` 之间每隔约 7 分 47 秒至 7 分 50 秒触发一次 `reason: "cookie 变化"` 同步，独立于 10 分钟周期闹钟。直接指纹比对仅捕获到 `20:22:04`（`b5612ed61b23`）至 `20:22:29`（`064cc16ed49a`）这一次 `__Secure-1PSIDTS` 前后换新，未采集 20:22:04 之前各次变更的逐轮指纹，也未查明 8 个 Chrome 窗口中具体由哪个窗口触发。截至 `20:22:29` 计得 11 次扩展同步，加上 `20:24:38` 共 12 次，账号 `#17` 保持 `enabled` 与 `fail_count: 0`。

## 服务端如何接收与恢复

`POST /admin/api/cookies/sync` 与其它 admin 接口共用鉴权。body 是 `{"label","authuser","cookie"}`，`cookie` 可以是 `k=v; k=v` 串、Cookie-Editor 风格 JSON 数组、Playwright `storageState` 或带 `cookie` 字段的对象。`accountSync` 先按 `authuser` 加 `cookieIdentity`（`SAPISID|__Secure-1PSID`）匹配账号，未命中再按 label 匹配，仍未命中才新建，来源记为「由浏览器扩展同步」。

命中后的写回带着两个条件：更新会把 `fail_count` 清零、清空 `last_error`；只有状态为 `disabled` 且失败次数达到 `maxCookieAuthFailures` 的账号才改回 `enabled`，并打印「收到新 cookie，已从自动停用中恢复」。轮换结果写回前还会比对身份，`SAPISID` 与 `__Secure-1PSID` 对不上就丢弃，避免把 A 号会话静默写进 B 号。

鉴权失败的归因也收得很窄：只有 `no SNlM0e`、401/403、跳转 `accounts.google.com` 计入失败；`EOF`、超时、代理连不上、`/sorry`、429、5xx 都算出口或上游问题。否则网络抖一下就能让好号连续 3 次被停用。

## 部署与验收入口

- 扩展与测试：`~/.local/lib/gemini-cookie-sync/`（9 个文件：`manifest.json`、`background.js`、`sync_core.mjs`、`options.*`、`popup.*`、`style.css`）。
- 部署与校验：`~/.local/bin/gemini-cookie-sync-deploy`，幂等更新文件、把 `local_config.json` 的 NTFS ACL 收紧到仅当前用户，并用 `--verify` 同时检查 `Secure Preferences` 与 `Preferences`。
- Windows 目录：`C:\Users\<USER>\AppData\Local\GeminiWeb2API-CookieSync`，固定路径，不依赖临时目录或 WSL 挂载。

加载扩展只能由 Chrome 自己完成：`Secure Preferences` 有 HMAC 完整性校验，外部进程写进去等于伪造。本机由 Windows UI Automation 打开 `chrome://extensions`、开启开发者模式、选择目录完成加载，命令行无法替代这一步。

## 与上游 v4.37.0 官方扩展的版本对照

2026-12-19 逐文件核对了上游 `https://github.com/zexadev/gemini-web2api-go/tree/v4.37.0/extension`（共 8 个文件）、本机源码 `/home/cpf/.local/lib/gemini-cookie-sync/` 与 Windows 部署目录 `C:\Users\<USER>\AppData\Local\GeminiWeb2API-CookieSync`。

上游仓库的扩展代码仅有 2 笔 commit：`f4941f7`（`2026-11-24T08:25:46Z`）与 `c0907c3`（`2026-12-01T02:57:33Z`，PR `#120` 补齐 `https://*.google.com/*`、`http://google.com/*`、`http://*.google.com/*` 权限），`manifest.json` 停留在 `v1.0.0`。从 `v4.34.0` 到 `v4.37.0`，服务端接收端点 `POST /admin/api/cookies/sync` 没有协议变更。

本机源码为 `v1.1.0`（2026-12-12），已包含 `#120` 的全部域名权限，并较上游 `v1.0.0` 多出四项增强：

1. `mergeConfig` 在 `chrome.storage.local` 缺失时回退读取随扩展部署、NTFS ACL 仅限当前用户的 `local_config.json`；
2. `ensurePeriodicAlarm` 在后台工作进程唤醒时重建缺失的周期闹钟，并通过 `computeRetryDelayMin` / `updateRetryAlarm` 在前 3 次失败按 1 分钟、后续按 2 分钟退避重试；
3. 同步前满足 5 分钟间隔时触发 `maybeWarmup`（`GET RotateCookiesPage`）；
4. `manifest.json` 预先声明 `http://127.0.0.1:8083/*` 主机权限。

运行 `/home/cpf/.local/bin/gemini-cookie-sync-deploy --verify` 确认 Windows 部署副本与本机源码完全一致：`files_ok: true`、`file_problems: []`，`local_config.json` 的 ACL 仅限当前用户，`local_api_auth.ok: true`（HTTP `200`），`registered: true`（来源 `Secure Preferences`，`disable_reasons: []`）。当前无需用上游 `v1.0.0` 覆盖本机 `v1.1.0`。

## 已验证与未验证

| 项目 | 结果 | 依据 |
|---|---|---|
| 同步逻辑行为测试 | 11 pass、0 fail、51 次断言 | `bun test` |
| 重复部署 | 两次运行文件结果均 `unchanged` | 部署输出 |
| 界面加载 | `CONFIRMED_IN_UI`、`LOAD_SUCCESS` | UI Automation |
| 扩展注册 | `registered: true`，来源 `Secure Preferences`，`location: 4`，`disable_reasons: []` | `--verify` |
| 服务端接收 | 19:34:42、19:35:35、19:43:25、19:44:37 四次 `扩展同步：账号 #17 updated` | systemd 日志 |
| 同步后 Cookie 与登录 | 28 项 Cookie，`has_1psidts`/`has_osid` 均 true，检查返回 `登录态有效`、`took_ms: 2072` | `--verify` 与在线检查 |
| 过夜休眠后自动同步（2026-12-19） | 休眠 `01:49:46`–`11:31:59`（约 `9h42m`）唤醒后完成 10 次同步（`11:32:05`–`12:04:37`），24 小时 `recent_extension_sync_count: 77`，`000003.log` 尾部全为 `ok: true`；账号 `#18` 保持 `status=enabled`、`fail_count=0`、`cookie_count=27` | systemd 日志、`000003.log` 与 `--verify` |
| 同步后真实生成验收（2026-12-19） | 12:03 `GET /admin/api/test` HTTP `200`（`total_ms: 10480`）；12:06:20–12:06:57 四笔业务请求 `id=2208`–`2211` HTTP `200`（TTFB `1283`–`1930` ms）；12:07:07 `id=2212` HTTP `200`（TTFB `530` ms） | 管理端接口与 `gemini.db` |

后续实测进一步确认了两项环境状态：`127.0.0.1` 的 `9222` 端口实测未监听（返回 `False`）；Windows `UIAutomationClient` 从 `RootElement` 只枚举到 PID `16520` 在首个虚拟桌面上的 3 个 Chrome 窗口，而 Win32 `EnumWindows` 同进程枚举出跨虚拟桌面的 8 个 `Chrome_WidgetWin_1` 顶层窗口，因此排查浏览器标签页不能只看 UIA 首桌面结果。

未验证：在全虚拟桌面没有打开任何 Google 或 Gemini 标签页、且 `__Secure-1PSIDTS` 接近 30 分钟窗口时的独立长期维持（`20:24:35` 前两分钟刚在 `20:22:29` 换过票，且其余 5 个窗口未枚举标签页）；若需完全脱离 Google 标签页工作，还需另测扩展直接发 `POST /RotateCookies` 或无界面页面加载能否换发 `__Secure-1PSIDTS`。一直开着 `gemini.google.com` 标签页时连续运行超过 2 小时且不被标签页省电机制冻结、以及完整关机重启后的恢复仍待验收（过夜休眠约 `9h42m` 自动恢复与同步后真实生成请求已于 2026-12-19 验收通过）。crapper 与 dryer 在 2026-12-12 验收轮次没有产出有效分析（前者导入失败，后者未找到源文件），覆盖率与重复度结论缺失。

## 凭据与文件边界

`local_config.json` 含服务地址与 admin token，由部署工具用 `icacls.exe` 去掉继承权限、限定当前用户可读；扩展运行时只把它当成本地文件读取，不写入 `chrome.storage.local`。Cookie 值、token、账号邮箱都不进终端输出，也不进本仓库；本文与 raw 只保留键名、计数、SHA-256 前缀与占位符。Chrome 侧唯一的长期提醒是不要点「停用开发者模式扩展程序」，否则扩展被移除，配置与同步一起停。

## See Also

- [Gemini Web2API：WSL2 休眠唤醒后的半开 HTTP/2 连续 502 与上游 Issue #182](gemini-web2api-sleep-wake-stale-http2-502.md) — 唤醒后扩展同步正常、业务请求却连续 502 的传输层根因与排障闭环
- [Gemini 网页池反代项目对照与工具调用机制](../ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md) — Cookie 认证形态与设备绑定会话的选型背景
- [AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）](aistudio2api-dual-process-runbook.md) — 另一套服务的 Windows 续签客户端
- [uv-bun 多目标网关更新器：三服务接入与安全替换](uv-bun-multi-target-updater.md) — 同一台机器上反代的版本升级与回滚
- [Agent 凭据隔离：让工具使用密钥而不接触明文](../agent-auth-boundary/agent-key-isolation.md) — 浏览器持 Cookie 的隔离层级
- [AIStudio2API 的账户状态与 Windows 远程续签](../ai-coding-agents/aistudio2api-account-state-and-pairing.md) — 同样搬 Cookie 但过不了 AI Studio 生成核对的原因
