# Gemini Web2API：Windows Chrome Cookie 自动同步（agy 会话摘录）

> Source: 本机 agy 会话 `7f8d873c-8dc5-4016-82ef-c2d007c11d97`（标题 `Local Setup And Cookie Automation`）的 transcript、其中保留的源码摘录与命令输出，2026-12-12 19:09–19:50 +08:00
> Collected: 2026-12-12
> Published: Unknown

以下按会话 STEP 顺序摘录，只保留支撑结论的必要片段；Cookie 值、token、邮箱、Windows 用户名与设备名已替换为占位符。

## 用户请求

- STEP 0：`http://127.0.0.1:8083/admin/`「look into this and its repo and local set up, do i have to manually update the cookie each 2 hours? or can this whole thing be auto?」
- STEP 59：「/ub-mode set it up, the auto solution, for my win host side chrome, the one i am using right now, and verify it really works, and the solution is persistent, not unstable or somehow lost its state next time」
- STEP 82：「after done, tell me , the solution, if i turn off this machine, or laptop go to sleep, tmr,i come back, need manual steps? or not?」
- STEP 122：「no, not me manual, you do it for me」
- STEP 135：「stuck? continue」
- STEP 194：「/bro explain now vs before, what diff? in terms of the cookies themself?」

## STEP 10 本机服务与二进制

`/home/cpf/code-inside/gemini-web2api-go` 目录含 `.env`（权限 `0600`，112 字节）、`config.json`（42 字节）、`data/`（`gemini.db`、`gemini.db-shm`、`gemini.db-wal`）、`extension/` 与约 18 MB 的 `gemini-web2api-go` 二进制。

```
0eafbdb (grafted, HEAD -> main, origin/main) fix: 付费号的 Hydrogen / mode 6 非思考请求补 inner[49]=40 防挂（#118）
./gemini-web2api-go: go1.26.8
	path	gemini-web2api
	mod	gemini-web2api	(devel)
```

STEP 25 的 GitHub Releases 与提交列表：

```
{"name": "v4.34.1", "published_at": "2026-12-04T08:19:11Z", "tag_name": "v4.34.1"}
{"name": "v4.34.0", "published_at": "2026-12-03T13:47:02Z", "tag_name": "v4.34.0"}
579d5d6 2026-12-04T08:14:50Z chore: 版本 4.34.1 + CHANGELOG（#125 #126 #127）
```

## STEP 11 用户级 systemd 单元

`gemini-web2api.service` 以 `Type=simple` 运行，ExecStart 带 `-config`，`Restart=on-failure`、`RestartSec=3`，`WantedBy=default.target`。

STEP 84 的启动条件与相关任务：

```
enabled
Linger=yes
[boot]
systemd=true

[user]
default=cpf

[interop]
enabled=true
appendWindowsPath=true

TaskName               State
--------               -----
AIStudio2API-Pairing   Running
```

## STEP 15–17、21–22、52、70 保活与同步源码

`internal/app/rotate.go`：

```
44:	rotate1PSIDTSBody = `[000,"-0000000000000000000"]`
50:var rotate1PSIDTSCookies = []string{"__Secure-1PSID", "__Secure-1PSIDTS"}
61:	// rotateAccount 给一个账号做一次保活：先刷 1PSIDTS，再刷 SIDCC。
63:func rotateAccount(a CookieAccount) (time.Duration, []string, error) {
138:	c2, names, err := rotate1PSIDTS(cookie, proxyURL)
```

`internal/app/app.go` 路由：

```
155:		mux.HandleFunc("/admin/api/cookies/sync", requireAuth(handleAdminCookieSync))
```

`handleAdminCookieSync` 注释原文：body 为 `{"label":"…","authuser":0,"cookie":<串或扩展导出的 JSON 数组>}`，鉴权同其它 admin 接口。

`internal/app/cookie_pool.go` 的 `accountSync`（840 行起）：按 `authuser` 加 `cookieIdentity`（`SAPISID|__Secure-1PSID`）匹配；未命中再按 label 匹配；仍未命中则新建，来源写「由浏览器扩展同步」。命中且启用时，恢复条件是 `hit.Status == "disabled" && hit.FailCount >= maxCookieAuthFailures`，恢复后写 `fail_count=0`、`last_error=''`，并打印：

```
[cookie] 账号 #%d 收到新 cookie，已从自动停用中恢复
```

`updateAccountCookie` 在写回前比对 `cookieIdentity`，身份不一致时丢弃刷新结果并记「刷新结果身份对不上，已丢弃不写回」。`xsrfErrBlamesCookie` 只把 `no SNlM0e`、401/403、跳转到 `accounts.google.com` 算作 Cookie 问题；`EOF`、超时、代理连不上、`/sorry`、429、5xx 不计。

`normalizeCookie` 接受 `k=v; k=v` 串、Cookie-Editor 风格 JSON 数组、Playwright/Puppeteer `storageState`（`{"cookies":[...]}`）以及带 `cookie` 字段的 JSON 对象。

## STEP 27 账号与运行配置

```
{"id": 17, "label_len": 0, "status": "enabled", "created_at": "2026-12-12 18:22:40", "last_used_at": "2026-12-12 19:07:07", "last_ok_at": "2026-12-12 18:22:43", "fail_count": 0, "proxy_id": 0, "authuser": 0, "cookie_count": 28, "cookie_names": ["AEC", "APISID", "COMPASS", "HSID", "NID", "OSID", "S", "SAPISID", "SEARCH_SAMESITE", "SID", "SIDCC", "SSID", "UULE", "__Secure-1PAPISID", "__Secure-1PSID", "__Secure-1PSIDCC", "__Secure-1PSIDRTS", "__Secure-1PSIDTS", "__Secure-3PAPISID", "__Secure-3PSID", "__Secure-3PSIDCC", "__Secure-3PSIDRTS", "__Secure-3PSIDTS", "__Secure-OSID", "_ga", "_ga_BF8Q35BMLM", "_ga_WC57KJ50ZZ", "_gcl_au"]}
```

runtime_config 中 `multi_turn` 为 true、`max_prompt_bytes` 为 128000、`impersonate` 为 `chrome_146`、`web_channel` 为 false；proxies 为空。

## STEP 33 十天内轮转结果

核对区间 2026-12-03 至 2026-12-12 的 systemd 日志：

```
--- count of 1PSIDTS refreshed ---
0
--- count of SIDCC refreshed ---
454
```

同一区间出现 `no SNlM0e in page (cookie expired or not signed in)`，账号连续 3 次鉴权失败后被自动停用；STEP 33 另含 2026-12-07 的 `RotateCookies 1PSIDTS 返回 HTTP 401（Chrome 导出的 cookie 可能受设备绑定限制，建议用 Firefox 重新导出）`。

## STEP 35 账号谱系（新增 → 自动停用）

```
2026-12-09T20:21:50  新增账号 #10
2026-12-09T22:20:56  账号 #10 连续 3 次鉴权失败，已自动停用
2026-12-10T21:02:06  新增账号 #12
2026-12-10T22:58:40  账号 #12 连续 3 次鉴权失败，已自动停用
2026-12-11T22:10:15  新增账号 #14
2026-12-12T00:08:50  账号 #14 连续 3 次鉴权失败，已自动停用
2026-12-12T16:26:28  新增账号 #16
2026-12-12T18:20:58  账号 #16 连续 3 次鉴权失败，已自动停用
2026-12-12T18:22:40  新增账号 #17
```

## STEP 43 CHANGELOG 原文摘录

> **Cookie 自动续命**（issue #6，合并 @s1oz 的 #25）。以前每 10 分钟的 `RotateCookies` 保活走浏览器 iframe 那条 `[658, session_id]`，只刷 `SIDCC` / `*PSIDCC`，**换不了** `__Secure-1PSIDTS` ——那才是约 30 分钟过期的短命票
>
> 现在先用哨兵 payload `[000,"-0000000000000000000"]`（只带 `__Secure-1PSID` + `__Secure-1PSIDTS` 两项子集，多带会 401）换发一张新 `*PSIDTS`，再跑原来的 SIDCC 保活；导入后 15 秒先刷一次、同号 60 秒内不重复打（避免 429）。
>
> 实测（纯 HTTP、全程无浏览器）：不刷的静态号 20-30 分钟就死，开哨兵连续续命 3 小时不掉。**Firefox 导出的 cookie 可以一直续**；Chrome 新版的设备绑定会话（DBSC）换发会 401，反复 401 就改用 Firefox 重新登录再导出。
>
> - **浏览器扩展自动同步 cookie**（`extension/`，Firefox / Chrome / Edge）。每隔几分钟把浏览器里当前的 gemini.google.com cookie 推到服务端，`__Secure-1PSIDTS` 等关键项一变化 30 秒内再推一次；同一浏览器登了多个号时按账号序号分别同步。

另：2026-11-20 前后起 `gemini.google.com` 要求 Cookie 带 `OSID`，缺了会 302 到登录页；`__Secure-OSID` 不是必需。上游 issue `#119` 记录扩展曾漏掉非 Secure 的 `SID`、`HSID`、`APISID`，本机 `extension/manifest.json` 已含 `"http://google.com/*"`。

## STEP 64–66 Windows Chrome 环境

- 活跃 Chrome 进程 PID `16520`，可执行文件 `C:\Program Files (x86)\Google\Chrome\Application\chrome.exe`。
- `last_used: Default`、`last_active_profiles: ['Default']`，版本 `158.0.8127.108`。
- `DevToolsActivePort exists: True`，该文件写于 2026-12-07 22:15，内容为 `9222`；会话没有验证该端口当时是否在监听。
- `Default` 与 `Profile 1` 的 unpacked extensions 均为空，`dev_mode: None`。

## STEP 90 扩展实现（部署版）

`manifest.json`：`manifest_version` 3、`name` "Gemini Web2API Cookie Sync"、`version` "1.1.0"、权限 `cookies`/`alarms`/`storage`、`host_permissions` 为 `https://*.google.com/*`、`http://google.com/*`、`http://*.google.com/*`、`http://127.0.0.1:8083/*`，后台为 `background.js`（`type: "module"`）。

`sync_core.mjs` 关键常量与行为：

```
export const WARMUP_URL =
  "https://accounts.google.com/RotateCookiesPage?og_pid=658&rot=3&origin=https%3A%2F%2Fgemini.google.com&exp_id=0";
export const SYNC_PATH = "/admin/api/cookies/sync";
export const ALARM_PERIODIC = "periodic-sync";
export const ALARM_SOON = "sync-soon";
export const ALARM_RETRY = "retry-sync";
export const WARMUP_MIN_GAP_MS = 5 * 60 * 1000;
const STARTUP_DELAY_MIN = 0.1;
const COOKIE_DEBOUNCE_MIN = 0.5;
const WATCHED_COOKIES = new Set(["__Secure-1PSIDTS", "__Secure-1PSID", "OSID", "SAPISID"]);
export const BASE_DEFAULTS = { server: "", token: "", intervalMin: 10, accounts: [{ label: "", authuser: 0 }] };
```

- `normalizeInterval` 把间隔限制在 1–120 分钟，缺省回退 `BASE_DEFAULTS.intervalMin`（10）。
- `computeRetryDelayMin(consecutiveFailures)`：前 3 次失败回 1 分钟，之后回 2 分钟。
- `mergeConfig(bundled, stored)`：`server`/`token`/`intervalMin`/`accounts` 均优先取 `chrome.storage.local`，缺失回退随扩展部署的 `local_config.json`，再回退内置默认值。
- `isWatchedCookieChange` 只认未删除、域名落在 `google.com` 或其子域的四个关键 Cookie。
- `shouldRunWarmup`：`reason === "cookie 变化"` 时跳过预热；距上次预热不足 `WARMUP_MIN_GAP_MS` 时记 `throttled`；否则发一次 `credentials: "include"` 的 GET。
- `syncOnce`：缺 `server` 报「还没填服务器地址」；Cookie 里没有 `__Secure-1PSID` 直接报错；缺 `OSID` 只记 warning；推送失败按 `updateRetryAlarm` 挂 `retry-sync`，成功后清零并清除重试闹钟；每次结束都调一次 `ensurePeriodicAlarm`。
- `background.js`：`onInstalled`/`onStartup` 调 `scheduleStartup`，`storage.onChanged` 变更 `intervalMin`/`server` 时重建闹钟，`cookies.onChanged` 走 `handleCookieChange`，`onMessage` 的 `sync-now` 走手动同步；脚本末尾无条件调 `ensurePeriodicAlarm()` 自愈。

## STEP 100、108、119 测试与质量工具

```
11 pass
0 fail
51 expect() calls
Ran 11 tests across 1 file.
```

覆盖项（测试名原文）：`mergeConfig` 配置自愈与非法间隔归一、`computeRetryDelayMin` 退避、`isWatchedCookieChange` 只匹配关键 Google Cookie、`ensurePeriodicAlarm` 幂等重建且不重置健康闹钟、5 分钟节流下触发预热且 Cookie 变化时跳过、预热失败仍推送、不可达时挂快速重试并在恢复后清除、Cookie 变化安排 30 秒去抖、以及一次对本地服务的真实 HTTP POST。

同轮 `crapper` 因 `tree_sitter_language_pack` 导入失败终止（`ImportError: cannot import name 'download'`），`dryer` 输出 `No source files to analyze.`。

## STEP 111、116、117 部署与校验

部署把 9 个文件写入 `C:\Users\<USER>\AppData\Local\GeminiWeb2API-CookieSync`，连续两次运行均为 `unchanged`，并输出：

```
{"files_ok": true, "file_problems": [], "acl": "…local_config.json <HOSTNAME>\\<USER>:(F)", "local_api_auth": {"ok": true, "status": 200, "total_accounts": 1, "enabled_accounts": 1}, "chrome_registration": {"registered": false, …}, "service_and_sync": {"service_active": "active", "service_enabled": "enabled", …}}
```

此时 `chrome_registration.registered` 为 `false`、`last_extension_sync` 为 `null`。

## STEP 183、186、190 界面加载、注册与真实同步

Windows UI Automation 在运行中的 Chrome 里打开 `chrome://extensions`、开启开发者模式、选择目录并确认：

```
CONFIRMED_IN_UI: Gemini Web2API Cookie Sync
Closed temporary chrome://extensions tab.
LOAD_SUCCESS
```

注册态检查：

```
Preferences unpacked: []
Secure Preferences unpacked: [('<EXT_ID>', 'C:\\Users\\<USER>\\AppData\\Local\\GeminiWeb2API-CookieSync', None, None, None)]
Dec 12 19:34:42 <HOSTNAME> gemini-web2api-go[364]: [19:34:42] [cookies] 扩展同步：账号 #17 updated label="win-chrome" authuser=0
```

加载后的 `--verify`：

```
"chrome_registration": {"registered": true, "extension_id": "<EXT_ID>", "sources": ["Secure Preferences"], "state": null, "location": 4, "disable_reasons": [], "version": null}
"last_extension_sync": "Dec 12 19:34:42 … 扩展同步：账号 #17 updated label=\"win-chrome\" authuser=0"
account_view: {"authuser": 0, "cookie_count": 28, "fail_count": 0, "has_1psidts": true, "has_osid": true, "health": "ok", "id": 17, "key_cookies": ["SID", "HSID", "SSID", "APISID", "SAPISID", "__Secure-1PSID", "__Secure-1PSIDTS", "__Secure-1PAPISID", "__Secure-1PSIDCC", "OSID"], "status": "enabled"}
live_check: {"ok":true,"detail":"登录态有效","proxy_name":"直连","took_ms":2072}
```

## STEP 196 加载后的同步与轮转日志

```
Dec 12 19:34:42 … [cookies] 扩展同步：账号 #17 updated label="win-chrome" authuser=0
Dec 12 19:35:17 … [rotate] 账号 #17 刷新了 __Secure-1PSIDCC, SIDCC, __Secure-3PSIDCC
Dec 12 19:35:35 … [cookies] 扩展同步：账号 #17 updated label="win-chrome" authuser=0
Dec 12 19:43:25 … [cookies] 扩展同步：账号 #17 updated label="win-chrome" authuser=0
Dec 12 19:44:37 … [cookies] 扩展同步：账号 #17 updated label="win-chrome" authuser=0
Dec 12 19:45:19 … [rotate] 账号 #17 刷新了 __Secure-1PSIDCC, SIDCC, __Secure-3PSIDCC
```

## 原会话 assistant 陈述（未逐项实测）

以下为原会话给出的判断，本记录只有部分环节有工具输出支撑，按原话保留：

- 两小时掉线的根因是导入了 Chrome 设备绑定会话（DBSC），服务端 HTTP 轮转换不到 `__Secure-1PSIDTS`。
- 合盖休眠唤醒后，Chrome 会补发到期闹钟，扩展先带 `credentials: "include"` 访问轮转页唤醒 DBSC，再推送 Cookie；网络未通时按 1 分钟间隔重试。
- 关机重启后只需打开 Chrome 与 WSL：服务 `enabled` 且 `Linger=yes` 会自动拉起，扩展随 `Default` Profile 恢复，Chrome 先于 WSL 启动时按 1–2 分钟间隔重试。
- Windows 稳定版 Chrome 启动时可能弹出「停用开发者模式扩展程序」横幅，点停用会移除扩展。
- 相比仓库自带 `extension/`，部署版修补了权限静态化、三层配置回退、DBSC 预热节流、闹钟自愈与幂等部署五点。

会话没有执行完整关机、过夜休眠或超过两小时的连续运行验收，也没有在扩展安装后发起真实生成请求。
