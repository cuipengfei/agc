# AIStudio2API 验证完成后的收尾与进程形态（2026-12-06）

> Source: Mag1cFall/AIStudio2API v0.3.17 源码直读（internal/app/admin.go、internal/app/auth_retry.go，commit 5deae85ad37f6073cd475d3f5e5b6c77c6da0181）；仓库 docs/development.md；本机 WSL 与 Windows 部署对照
> Collected: 2026-12-06
> Published: Unknown

## 1. Verify 结束后的两条分支

`internal/app/admin.go` L1240-L1252：验证结束后重新读取账户，按结果给两种消息。

> message := "账户验证完成"
> if pending || current.VerificationRequired {
>     message = "账户验证窗口已关闭，账户仍需要验证"
> }

即窗口关闭与验证通过是两件事：扫码取消、超时或会话仍被判定受限时，窗口同样会关闭，消息为后者。

## 2. Cookie 写回保留续签材料

`internal/app/admin.go` L1328-L1351 的 `syncVerifiedCookies`：验证浏览器导出的新 Cookie 与账户现有 Cookie 不同时，先取账户租约再 `ReplaceCookies`；函数注释写明保留原 `AuthExtension`。若 Google 认证签名 Cookie 变化，则重置该账户的 Worker。

L1353 起的 `signingCookiesChanged` 比较的 Cookie 名单为：

> names := []string{"SAPISID", "__Secure-1PAPISID", "__Secure-3PAPISID", "__Secure-1PSID", "__Secure-3PSID"}

含义：在 2048 里点 `Verify` 完成的扫码，只更新 2048 手中的会话，不会把结果写给 Windows Chrome；反过来，在 Windows Chrome 里扫码也不会解除 2048 本地持久化的受限状态。

## 3. 两种 WAA 后端与浏览器是否常驻

`docs/development.md` L3 原文：

> 默认的 SpiderMonkey 后端在服务进程内完成官方 WAA 初始化与 fresh proof 生成，`WAA_BACKEND=camoufox` 时这部分与界面运行的 GenerateContent 由 Camoufox 中的官网页面承担。

因此：默认配置下日常请求不依赖常驻浏览器窗口；`Verify` 打开的 Camoufox 只是这一次验证用的一次性窗口，验证结束即结束。切到 `camoufox` 后，才有浏览器实例在后台承担 WAA 与 GenerateContent。

同文 L5：管理监听器、公开 API、账户池、协议运行时与内嵌管理端在同一进程；生成服务是可停止、可重新创建的公开 API 服务实例。

## 4. 服务端自己就能续签

`internal/app/auth_retry.go` L20-L41：

> type chromeCookieRefreshFunc func(context.Context, aistudio.AuthSource, aistudio.ChromeOAuthMaterial, string) ([]aistudio.StateCookie, *aistudio.BoundSession, error)
> // boundRefreshThreshold 是 Chromium 主动刷新 DBSC 会话时绑定 Cookie 的剩余时间
> const boundRefreshThreshold = 2 * time.Minute
> // authRuntimeRefresher 使用账户保存的 Chrome OAuth 材料原地续签

`rotate` 字段注释为「刷新账户的 DBSC 会话并返回响应 Cookie」。

条件：账户里保存着 Chrome OAuth 材料（`AuthExtension`）。满足时，服务进程用这份材料原地续签，不需要第二个进程。

## 5. 什么时候才需要第二个进程

`docs/development.md` L100-L105（`--remote` 远程续签）：

- 上传的账户带 Chrome OAuth 材料时，上传完成后命令留在前台为远程账户续签。
- 立即并每 100 分钟以本机 Chrome 来源与 OAuth 材料签发新会话，经 `PUT /api/pairing/accounts/{account}/cookies` 凭上传响应的 `renewal_token` 替换远程账户的 Cookie。
- 失败时 5 分钟后重试；远程返回 401 `pairing_renewal_invalid` 或 404 `account_not_found` 时停止该账户的续签并从记录中删除。
- 续签材料与凭据保存在本机 `runtime/remote-renewals.json`（权限 0600）。

配套约束：`internal/chromeauth` 的非 Windows 构建无法读取 Chrome OAuth 材料（`platform_other.go` 直接返回「Chrome OAuth 导入仅支持 Windows」）。所以当服务端跑在 WSL / Linux、而材料在 Windows Chrome 里时，必须由 Windows 侧再跑一个 `setup --remote ... --renew` 进程，把新会话推给服务端。

## 6. 两种形态

| 形态 | 条件 | 进程 |
|---|---|---|
| 单进程 | 服务端与 Chrome OAuth 材料在同一台 Windows 机器上 | 服务端进程自己续签 |
| 双进程 | 服务端在 WSL / Linux / 容器，材料在 Windows Chrome | 服务端 + Windows 侧 `setup --remote` 续签进程 |

本机属于双进程：服务端是 WSL 里的 `aistudio2api.service`（监听 127.0.0.1:2048），Windows 侧由计划任务运行 `aistudio2api.exe setup --remote ... --renew`。

## 7. 扫码对象

受限状态是 2048 账户目录里的持久化字段，解除条件是一次生成核对通过（见 `accounts.go` L3163-L3242 与 `service.go` L474-L623）。Windows Chrome 的验证结果不会写回 2048。所以换到能用的手机后，要扫的是 2048 账户页点 `Verify` 后由 2048 拉起的那个窗口里的二维码。

## 8. 未实测

- 扫码通过后，下一轮 Windows 推送（间隔 100 分钟）的新 Cookie 是否会让 Google 重新要求验证，本机未跑完一整轮。
- 单进程形态（服务端直接跑在 Windows）只用 `docs/development.md` 与 `auth_retry.go` 的代码路径判断，未在本机部署验证。
