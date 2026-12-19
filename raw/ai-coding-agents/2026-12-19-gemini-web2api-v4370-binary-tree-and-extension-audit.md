# Gemini Web2API v4.37.0 二进制与源码树版本分叉及 Chrome 扩展三方对照（2026-12-19）

> Source: 本机 `/home/cpf/.local/bin/uv-bun`（第 576–587 行）、`/home/cpf/code-inside/gemini-web2api-go/gemini-web2api-go`（`go version -m` 与文件元数据）、`/home/cpf/code-inside/gemini-web2api-go` Git `HEAD`、`/home/cpf/.local/bin/gemini-cookie-sync-deploy --verify`、`/home/cpf/.local/lib/gemini-cookie-sync/` 源码；`zexadev/gemini-web2api-go` `v4.37.0` 仓库 `extension/` 目录、提交历史与 `internal/app/admin_cookies.go`
> Collected: 2026-12-19
> Published: Unknown

## 1. 运行二进制与同目录 Git 源码树版本分叉

- 正在运行的二进制：`/home/cpf/code-inside/gemini-web2api-go/gemini-web2api-go`，修改时间 `2026-12-17 20:21:36 +0800`，大小 `19910818` 字节。`go version -m` 显示构建工具链为 `go1.26.8`，`vcs.revision=56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`（`56db53e`，对应上游最新正式版 `v4.37.0`），`vcs.time=2026-12-17T08:55:03Z`，`vcs.modified=false`。
- 同目录 Git 工作树：`/home/cpf/code-inside/gemini-web2api-go` 当前 `HEAD` 为 `0eafbdb0263ca9afe5ddd5ee03cb143f6b9c7403`（`0eafbdb`，`committer_date=2026-12-02 16:02:57 +0800`，提交说明 `fix: 付费号的 Hydrogen / mode 6 非思考请求补 inner[49]=40 防挂（#118）`，对应 `4.33.1` 加 `#118` 的初次浅克隆）。
- 分叉成因：`/home/cpf/.local/bin/uv-bun` 第 576–587 行的 `goServiceTargets` 对 `gemini-web2api` 配置了 `repository: "zexadev/gemini-web2api-go"`、`service: "gemini-web2api.service"`、`binary: "gemini-web2api-go"`、`asset: "gemini-web2api-go_{tag}_linux_amd64"`、`member: null`、`port: 8083`。初次部署时目录保留了源码克隆，但后续每次运行 `uv-bun --gemini-up` 都直接下载 GitHub Release 的 `linux_amd64` 二进制资产原子替换可执行文件，不会执行 `git pull` 更新同目录源码树。
- 运维边界：日常运行与通过 `uv-bun --gemini-up` 升级均不受此分叉影响；一旦需要在本地打补丁并执行 `go build`，直接编译当前工作树会把二进制倒退回 `4.33.1` 加 `#118`，必须先将源码树同步到当前运行 tag（如 `v4.37.0`）再改代码与编译。

## 2. Chrome Cookie 同步扩展三方对照

### 上游官方扩展（`v4.37.0`）

- 位置：`https://github.com/zexadev/gemini-web2api-go/tree/v4.37.0/extension`，包含 8 个文件（`README.md`、`background.js`、`manifest.json`、`options.html`、`options.js`、`popup.html`、`popup.js`、`style.css`）。
- `manifest.json` 版本为 `1.0.0`，权限为 `cookies`、`alarms`、`storage`，`host_permissions` 为 `https://*.google.com/*` 与 `http://google.com/*`，`optional_host_permissions` 为 `http://*/*` 与 `https://*/*`。
- 全部提交历史共 2 条：
  1. `f4941f7`（`2026-11-24T08:25:46Z`）：`feat: 新增浏览器扩展，定时把 gemini.google.com 的 cookie 推到 /admin/api/cookies/sync`。
  2. `c0907c3`（`2026-12-01T02:57:33Z`）：`修复 Chrome 扩展遗漏非 Secure Google Cookie`（`#120`）。
  自 `2026-12-01` 至 `v4.37.0` 无后续提交。
- 服务端接口 `POST /admin/api/cookies/sync`（`internal/app/admin_cookies.go`）在 `v4.34.0`–`v4.37.0` 之间请求与响应协议字段无变更。

### 本机定制源码与 Windows Chrome 加载副本

- 本机源码位于 `/home/cpf/.local/lib/gemini-cookie-sync/`，2026-12-12 定制为 `v1.1.0`；`extension/manifest.json` 已包含 `#120` 所需权限（`https://*.google.com/*`、`http://google.com/*`、`http://*.google.com/*`），并预声明 `http://127.0.0.1:8083/*`。
- 相对上游 `v1.0.0`，本机 `v1.1.0` 额外具备四项机制：
  1. 配置兜底：`sync_core.mjs` 的 `mergeConfig` 在 `chrome.storage.local` 被清空时回退读取随扩展部署的 `local_config.json`（NTFS ACL 仅当前用户可读）；上游版仅保存在 `chrome.storage.local`。
  2. 闹钟自愈与失败重试：MV3 Service Worker 唤醒时通过 `ensurePeriodicAlarm` 自动补建缺失的周期闹钟，推送失败按 1 分钟（前 3 次）和 2 分钟自动重试（`computeRetryDelayMin` / `updateRetryAlarm`）；上游版不含这两层机制。
  3. 定时预热：距上次预热满 5 分钟时先发带登录态的 `GET RotateCookiesPage` 再推送（`maybeWarmup`）。
  4. 本地权限预声明：`manifest.json` 预置 `http://127.0.0.1:8083/*`，不依赖首次打开设置页手动授权。
- Windows Chrome 实际加载副本位于 `C:\Users\<USER>\AppData\Local\GeminiWeb2API-CookieSync`。2026-12-19 运行 `/home/cpf/.local/bin/gemini-cookie-sync-deploy --verify` 返回：`files_ok: true`、`file_problems: []`（与本机源码字节级一致）、ACL 仅当前用户完全控制、`local_api_auth.ok: true`（HTTP `200`）、`chrome_registration.registered: true`（来源 `Secure Preferences`，`disable_reasons: []`）。

## 3. 2026-12-19 过夜休眠与真实生成验收

- 跨夜休眠恢复：Windows 于 `2026-12-19 01:49:46` 进入睡眠、于 `11:31:59` 唤醒（跨约 9 小时 42 分钟 / 约 10 小时）。唤醒后扩展于 `11:32:05` 至 `12:04:37` 连续完成 10 次同步，24 小时累计 `recent_extension_sync_count: 77`，扩展存储 `000003.log` 末尾记录全部为 `ok: true`。
- 账号与 Cookie 状态：账号 `#18` 保持 `status=enabled`、`fail_count=0`、`cookie_count=27`，覆盖 `__Secure-1PSID`、`__Secure-1PSIDTS`、`__Secure-3PSIDTS`、`OSID`、`SAPISID`、`SID`、`HSID`、`APISID` 等关键键名。
- 真实生成验收：12:03 `GET /admin/api/test` 返回 HTTP `200`（`total_ms: 10480`）；12:06:20 至 12:06:57 连续 4 笔业务请求（`id=2208`–`2211`）返回 HTTP `200`（TTFB `1283`–`1930` ms），12:07:07 `id=2212` 继续返回 HTTP `200`（TTFB `530` ms），续接多轮恢复正常。
- 仍未验证项：完整关机重启后的扩展自愈与自动同步、全虚拟桌面不打开任何 Google 或 Gemini 标签页时的独立长期维持。
