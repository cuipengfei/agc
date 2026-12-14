# AIStudio2API 的账户状态与 Windows 远程续签

> Sources: Mag1cFall/AIStudio2API v0.3.17 源码直读（internal/app/admin.go、internal/aistudio/accounts.go、internal/aistudio/service.go、internal/chromeauth/、internal/setup/、internal/api/router.go，commit 5deae85ad37f6073cd475d3f5e5b6c77c6da0181）；仓库 docs/development.md；上游 Issue #137、#193、#374；Google AI Studio 验证官方文档；本机 WSL 服务与 Windows 客户端实测，2026-12-06；本机 Windows 独立实例与 CDP 导入实测，2026-12-07；2026-12-09 续签恢复、最小生成请求与 Camoufox 证据复核；2026-12-13 v0.4.0 切 camoufox 对照、扫码被拒与定时续签刷状态实测；Google Security Blog DBSC 公告（2026-04-09）与 https://aistudio.google.com/docs/verification 原文；2026-12-14 换机扫码通过、双端健康检查与 8 个对话模型冒烟实测
> Raw: [AIStudio2API 的 verify-account 状态机与 Windows 远程续签](../../raw/ai-coding-agents/2026-12-06-aistudio2api-verify-account-state-and-pairing.md); [AIStudio2API 验证完成后的收尾与进程形态](../../raw/ai-coding-agents/2026-12-06-aistudio2api-verify-completion-and-process-topology.md); [AIStudio2API 账号验证风控：上游 Issue #137、#193、#374 原文摘录](../../raw/ai-coding-agents/2026-12-07-aistudio2api-verification-community-signals.md); [AIStudio2API Windows 实例与 CDP 导入实测](../../raw/ai-coding-agents/2026-12-07-aistudio2api-windows-cdp-import-and-runner-guard.md); [AIStudio2API v0.3.18 升级、续签恢复与验证闸门](../../raw/ai-coding-agents/2026-12-09-aistudio2api-upgrade-renewal-and-verification.md); [AIStudio2API Camoufox 对照实测与 DBSC/AI Studio 风控策略官方依据](../../raw/ai-coding-agents/2026-12-13-aistudio2api-camoufox-control-and-dbsc-vs-aistudio-strategy.md); [AIStudio2API 换机扫码验证通过、双端健康、模型盘点与多模型冒烟实测（2026-12-14）](../../raw/ai-coding-agents/2026-12-14-aistudio2api-verify-pass-models-and-smoke.md)
> Updated: 2026-12-14

## Overview

`AIStudio2API` 的 `Verification required` 不是一个会被刷新或重启自动清掉的提示，而是持久化在本地账户状态里的 `restricted`；只有一次生成核对通过才解除。同时，能自动换新 Cookie 的远程续签只认 Windows 上从 Chrome 导入的账户，换的是 Cookie，与生成调用是否被 Google 放行是两条独立路径。把这两件事混在一起，就会得出「续签成功所以能用了」的错误结论。

## 状态怎么写入、怎么解除

| 位置 | 行为 |
|---|---|
| `internal/aistudio/accounts.go` L2390-L2426 | 普通目录同步成功时保留已有 `verificationRestriction`，不会因目录读取成功而清除 |
| `internal/aistudio/accounts.go` L3163-L3242 | 受限状态持久化为 `runtime.Restricted`；解除条件是生成核对通过 |
| `internal/aistudio/service.go` L474-L623 | `RefreshAccountState` 刷新时会真发一条生成核对；收到验证类拒绝时 `MarkRestricted` 后返回 nil |

`ClearAccountState` 只清本地标志，不做核对。因此手工把状态改成 Ready 不等于修复：服务会立刻调度这个账户，Google 该拒还是拒。

这也解释了本机实测里最反直觉的一点：管理页 `Refresh now` 返回 HTTP 200、耗时约 7292 ms、档位 Pro 与 52 个模型都没变，账户仍是 `restricted`。HTTP 200 只表示刷新流程走完。

## 受限账户的导入与删除

- `internal/app/admin.go` L512-L525：导入前先检查本地 `restricted`，命中即拒绝，此时还没有检查新 Cookie。
- `internal/app/admin.go` L702-L707：同邮箱账户且 `RenewalToken` 非空时返回 409 `account_exists`。
- `internal/app/admin.go` L741-L790：同邮箱原地导入走 `upsertAccount` → `updateImportedAccount`，保留已有运行态资源绑定与模型资格。
- `internal/app/admin.go` L1073-L1074：删除账户会连带删除账户目录，Cookie、指纹、资源绑定与资格记录一并清除。

## 远程续签的平台边界

仓库 `docs/development.md` L96-L105：只有上传的账户带 Chrome OAuth 材料时，`setup --remote` 才留在前台续签；`--login`、Cookie 导入、文件导入都是上传一次即退出。

`internal/setup/renewal.go` L20-L22：续签间隔 100 分钟，失败后 5 分钟重试，调用 `chromeauth.Refresh` 用 Chrome 的 OAuth 材料签发新会话。

`internal/chromeauth/platform_other.go` L11-L15（`//go:build !windows`）直接返回「Chrome OAuth 导入仅支持 Windows」，`internal/chromeauth/abe_unsupported.go` 中 `Supported = false`。所以把 `runtime/remote-renewals.json` 复制到 WSL 跑 `--renew` 也必然失败。

## 本机实测

安装 Windows 发布包（ZIP 内唯一可执行成员 `aistudio2api-v0.3.17-windows-amd64/aistudio2api.exe`），执行 `setup --remote http://127.0.0.1:2048 --email <ACCOUNT> --proxy <LOCAL_PROXY>`：导入成功，日志显示 52 个模型、档位 Pro，`runtime/remote-renewals.json` 生成，首次续签成功，`pairing_renewed_at` 为 `2026-12-06T10:57Z`。

同日真实请求 `gemini-4-hydrogen:generateContent`：HTTP 503，「Your account must be verified before it can continue using the Gemini API」。续签成功，生成仍被拒。

## Verify 的显示依赖

WSL2 的 `/tmp/.X11-unix` 是 WSLg 的只读 bind mount，程序回退自建 `Xvfb` 时无法建 socket，管理页显示启动验证浏览器失败。`xdpyinfo` 确认 `DISPLAY=:0` 可用（5760x3760）；给服务加 `Environment=DISPLAY=:0` 后 `Verify` 能拉起 Camoufox 并进入 `Waiting for verification`。

本次扫码后 Google 返回「我们无法通过此设备验证您的账号」。官方 `https://aistudio.google.com/docs/verification` 给出的两类原因是手机近期验证次数达上限，或未通过安全检查；Android 要求未 root、未解锁 bootloader，iPhone 要求 iOS 16.4 以上并开启 App Clips。官方同时写明 AI Pro 不豁免这项验证。

## 验证完成后的收尾与进程形态

`Verify` 结束后有两条分支：`账户验证完成`，或 `账户验证窗口已关闭，账户仍需要验证`。窗口关闭不等于通过——扫码取消、超时，或会话仍被判定受限时，窗口同样关闭，只是消息换成后者（`internal/app/admin.go` L1240-L1252）。

写回 Cookie 时保留账户原有的 `AuthExtension`，即 Windows 续签材料不被覆盖；只有 Google 认证签名 Cookie 变化时才重置 Worker（同文件 L1328-L1351 的 syncVerifiedCookies；L1353 起 signingCookiesChanged 比较 `SAPISID`、`__Secure-1PAPISID`、`__Secure-3PAPISID`、`__Secure-1PSID`、`__Secure-3PSID`）。

两个容易混淆的点，分开看：

- **扫码对象**：受限状态持久化在 2048 账户目录里。在 Windows Chrome 里扫码不会写回 2048，反过来在 2048 的 `Verify` 里扫码也不会更新 Windows Chrome 的会话。所以换到能用的手机后，扫的是 2048 那个窗口里的二维码。
- **浏览器是否常驻**：默认 `spidermonkey` 后端在服务进程内完成 WAA 初始化与 proof 生成，日常请求不依赖常驻浏览器；只有 `WAA_BACKEND=camoufox` 时，这部分与 GenerateContent 才由 Camoufox 官网页面承担（`docs/development.md` L3）。`Verify` 打开的是这一次验证用的一次性窗口。

## 单进程与双进程

服务端本身带续签器 `authRuntimeRefresher`，用账户保存的 Chrome OAuth 材料原地轮换 DBSC 会话（`internal/app/auth_retry.go` L25-L34，绑定 Cookie 的刷新阈值为 2 分钟）。所以只要服务端能读到这些材料，一个进程就够。

| 形态 | 条件 | 进程 |
|---|---|---|
| 单进程 | 服务端与 Chrome OAuth 材料在同一台 Windows 机器 | 服务端自己续签 |
| 双进程 | 服务端在 WSL / Linux / 容器，材料在 Windows Chrome | 服务端 + Windows 侧 `setup --remote ... --renew` |

双进程的由来是平台限制：`internal/chromeauth` 的非 Windows 构建读不到 Chrome OAuth 材料。`--remote` 续签进程每 100 分钟推一次新会话，失败 5 分钟后重试；收到 401 `pairing_renewal_invalid` 或 404 `account_not_found` 时停止该账户续签并删除记录，材料和凭据保存在本机 `runtime/remote-renewals.json`（权限 0600）。

本机现在属于双进程：服务端是 WSL 的 `aistudio2api.service`，Windows 侧由计划任务运行续签进程。两个进程同时常驻是当前部署条件的产物，不是必须。

## Windows 实例与 CDP 导入（2026-12-07 实测）

Chrome 158 自带调试入口：打开 `chrome://inspect/#remote-debugging` 勾选 `Allow remote debugging` 后，服务监听 `127.0.0.1:9222`，端点写入 `%LOCALAPPDATA%\Google\Chrome\User Data\DevToolsActivePort`。`setup --cdp ws://127.0.0.1:<PORT>/devtools/browser/<ID>` 从这个端点导入当前浏览器的账户，无需带端口重启浏览器。

在 Windows 上另建一个实例（`LISTEN_ADDR=127.0.0.1:2052`）并执行上述导入，得到 1 个 Pro 账户、52 个模型，页面显示 `Expires in ~2h` 与 `Verification required`。随后 `gemini-4-hydrogen:generateContent` 返回 HTTP 503，文案仍是 `Your account must be verified before it can continue using the Gemini API`；账户字段为 `state=restricted`、`verification_required=true`、`device_bound_session=true`。

这次导入只复制 Cookie 与会话材料，不带 Chrome OAuth 续签材料，所以约 2 小时后需要重新导入。端口选择上，2049 会被 Chrome 判为受限端口，管理页无法打开；2052 正常。

## v0.3.18 复核：续签恢复后仍触发验证（2026-12-09）

`v0.3.18` 的 `STOPPED` 与 `RUNNING` 差别：无可用账户时生成服务停在 `STOPPED`，管理端仍正常；`v0.3.17` 会带 52 个缓存模型报 `RUNNING`。`STOPPED` 不是进程崩溃。

Windows 续签链路：`connect.ps1` 执行 `setup --remote`；首次配对读取 Windows Chrome `Web Data` 的 `token_service` 表，取 OAuth Refresh Token（v20 加密）与 `WrappedBindingKey`，写入 `remote-renewals.json`；之后每 100 分钟用这份材料调 `OAuthMultilogin`，不连 CDP，也不重读 Chrome。

2026-12-09 的恢复过程：旧 `remote-renewals.json` 写于 2026-12-06 18:53，`pairing_renewed_at` 停在 2026-12-07T12:41:55Z，`renewal.log` 每 5 分钟报 `HTTP 403 status INVALID_TOKENS`。删除 WSL 旧账户、归档 Windows 旧配对文件、从 Windows Chrome 重新配对后，`2026-12-09 22:12:02 已续签，下次续签 23:51:39`，`pairing_renewed_at` 为 `2026-12-09T14:12:02.525844035Z`，导入 53 个模型。

随后修好 Clash 分流，生成服务拉到 `RUNNING`、53 个模型、Pro 档位。向 `2048` 发 `gemini-4-hydrogen` 的 1-token 请求，11 秒返回空响应（`message: None`），`/api/accounts` 转为 `restricted`、`verification_required: true`，报错要求访问 `https://aistudio.google.com/verify-account`。这次实测时续签与分流都已恢复，账户是新导入的材料，验证闸门仍在。早期版本同一闸门以 HTTP 503 报错；本次 `v0.3.18` 返回空响应并把账户标为 `restricted`。

Camoufox 仍不是绕行路径：

- `WAA_BACKEND` 只有 `spidermonkey` 与 `camoufox`；当前 `camoufox: {ready:false, preparing:false}`，首次使用要下载约 88.7 MB。
**Status: Outdated（2026-12-13）**：`v0.4.0` 实测发布的 `camoufox-159.0-beta.44-stealth.2-lin.x86_64.tar.zst` 为 77 MiB（日志 `size_mib: 77`），下载耗时 `6m5.886s`，完成后 `camoufox.ready` 为 `true`。
- 上游 `#181` 说明 Camoufox 登录同样弹扫码；`#371` 列出 `spidermonkey` 与 Chrome 158 的差异（`Performance.getEntriesByType` 只返回 navigation、`secureConnectionStart=connectEnd` 0 毫秒、`responseEnd=responseStart` 0 毫秒、WebGL 返回 null、Clearcut 1957 缺 CLS 且 LCP=FCP）。
- 本机没有 `camoufox` 生成实测；切换只是换一个全新的、未验证的 Firefox 实例，不继承 Windows Chrome 的已验证状态。
**Status: Outdated（2026-12-13）**：本机已补 `camoufox` 生成实测，结论仍是受限，见下节。

单进程与真实 Chrome 的边界不变：服务端可以直接跑在 Windows 上，一个进程就够；`WAA_BACKEND` 没有接管正在使用的 Chrome 发生成请求的模式，`--cdp` 只复制一次 Cookie，之后仍在自己的进程里发请求。

## 触发原因的证据边界

2026-12-09 的实测把“分流错配”和“续签材料过期”两个候选排掉了：两者都修好后，首条生成请求仍把账户打回 `restricted`。

已核实：Chrome 网页端可用；2048 读取目录可用；2048 生成返回 503；账户 `device_bound_session=true`；用 `--cdp` 从同一台 Windows 的 Chrome 导入新实例后，账户仍为 `restricted`，生成仍返回 503。

推断：只复制 Cookie 不足以迁移放行状态。设备绑定密钥（`device_bound_session`）与请求环境两项都仍可能是差异来源，本次未分离。

未核实：具体是哪一项差异触发校验。（截至 2026-12-09）`WAA_BACKEND` 保持 `spidermonkey`，未切换 `camoufox` 对照（该对照已于 2026-12-13 完成，见下节）；未跑满一轮 100 分钟远程续签，无法判断续签后是否再次触发验证。

上游 Issue #193 的版本回退实验对应的是另一个错误（`code 7: The caller does not have permission`），与本文的 `must be verified` 属于不同闸门，不能直接搬用。该串中另有一名用户报告 `v0.3.12` 仍无法刷新、重新上传 Cookie 可以，属于个案。

## v0.4.0：camoufox 对照与扫码被拒（2026-12-13）

把 `.env` 的 `WAA_BACKEND=spidermonkey` 改成 `camoufox` 并重启 `aistudio2api.service`（`v0.4.0`）后，服务先进入 `LAUNCHING`（`transition: wait_camoufox`），下载 `camoufox-159.0-beta.44-stealth.2-lin.x86_64.tar.zst`，日志记录 `size_mib: 77`，`Camoufox ready` 耗时 `6m5.886s`。

刷新账户时 WAA Worker 完整走完 7 步启动，`page_model` 为 `gemini-4-hydrogen`，`WAA Worker ready` 耗时 `25.631s`；紧接着发出一次生成核对，`27.483s` 后日志为 `Account refresh completed, account is still service restricted`，`/api/accounts` 仍是 `state: restricted`、`verification_required: true`、`benefit_tier: Pro`，53 个模型不变。

`POST /api/accounts/<ACCOUNT>/verify` 返回 202 并创建 `kind: verify` 任务。窗口期服务每约 10 秒读一次验证状态并重载 WAA 页面，单次重载都在数秒内完成。手机扫码后桌面端提示「我们无法通过此设备验证您的账号」，日志记为 `Verification window closed; account still requires verification`，该任务总耗时 `1m20.422s`。

同日 15:33:56 出现 `Account renewed by paired computer`，是 Windows 计划任务那侧的定时续签，不经过生成核对。该行之后读取 `/api/accounts`，表面状态已是 `state: ready`、`verification_required: null`；这次读取只取了 `state`、`message`、`verification_required`，`pairing_renewed_at` 没有重读（扫码前的值为 `2026-12-13T06:49:27.059321242Z`）。两者先后可以确认，续签是否为状态变化的原因本次没有验证，是否真的恢复仍以生成核对为准。

## 为什么 Gemini 网页端的 Cookie 同步够用、AI Studio 不够

2026-04-09 的 Google Security Blog 公告把 DBSC 定位为防会话窃取：原来靠事后特征检测识别被盗凭据，攻击者常能绕过；DBSC 改为用 TPM（macOS 用 Secure Enclave）生成不可导出的密钥对，新短期会话 Cookie 的签发给不给，取决于 Chrome 能否证明自己持有私钥。公告写明该协议在 Chrome 146 面向 Windows 公开可用，并强调 `maintaining complete compatibility with their existing front-end`，浏览器在后台完成加密与轮换，网页仍用标准 Cookie 取用。被点名的威胁是信息窃取木马，例如 LummaC2。

AI Studio 那边的官方口径是另一件事。`https://aistudio.google.com/docs/verification` 原文写这项检查 `helps prevent automated abuse and keeps the free tier available for developers`，触发分两类：项目级免费层返回 403 `FREE_TIER_VERIFICATION_REQUIRED`，账户级是 Google 检测到 `unusual activity`；`Paid tier projects do not require project verification`。设备要求是未 root、未解锁 bootloader 的 Android 或 iOS 16.4 以上的 iPhone，桌面、模拟器与虚拟设备无法完成，单台手机在滚动周期内有验证次数上限，不支持短信、语音与硬件安全密钥。

两条策略的差别有对应关系：聊天端主要防的是被盗 Cookie 在别的机器上被复用，DBSC 恰好把这条路径堵住，而会话在你自己那台 Chrome 里刷新时不受影响，本机 `8083` 的扩展同步因此照常可用；AI Studio 要防的是免费算力被自动化批量消耗，验证绑到实体手机硬件上，与 Cookie 新鲜度无关。Google 没有公开发布过这两款产品的风控对比说明，`gemini.google.com` 面向大众聊天、无免费 API Key，`aistudio.google.com` 提供原生 `GenerateContent` 与免费层项目，产品形态与风控强度的对应属于推断。

本机实验只能确定复制 Cookie 与切换 Camoufox 都不解除限制，设备绑定密钥与请求环境两项差异没有分离，不能据此断言具体是哪种信号触发拒绝。

## 换机扫码通过与多模型生成实测（2026-12-14）

在 `v0.4.0`（`WAA_BACKEND=camoufox`、`BUILD_CHAT_MODELS=false`、`UPSTREAM_CHANNELS=playground`）下，用户改用另一部手机扫描 `http://127.0.0.1:2048/?tab=accounts` 的二维码后通过设备验证，本地首次打通真实生成请求：

- **验证与续签日志**：`22:02:23` 至 `22:04:00` 首轮扫码窗口关闭（`Verification window closed; account still requires verification`，耗时 `1m36.555s`）；`22:04:02` 换用另一部手机重开窗口，经 7 次轮询于 `22:06:06` 完成（`Account verification completed`，耗时 `2m4.269s`）。`22:06:23` Windows 侧完成续签（`Account renewed by paired computer`，下次续签 `23:46:22`），`manage.ps1 -Action Status` 的 `running`、`installed`、`paired` 均为 `true`。
- **1-token 对照**：不带密钥调用 `gemini-4-hydrogen:generateContent` 返回 HTTP `403` `PERMISSION_DENIED`；带密钥设置 `maxOutputTokens: 16` 返回 HTTP `200`、`finishReason: MAX_TOKENS`、`promptTokenCount: 41`、`thoughtsTokenCount: 16`、`totalTokenCount: 57`（全部输出预算被思考占用，正文为空）。
- **8 个对话模型冒烟**：向 `gemini-4-hydrogen`（`3.9s`，`think=237`）、`gemini-4-neon`（`4.2s`，`think=196`）、`gemini-4-argon`（`9.3s`，`think=0`）、`gemini-3.8-flash`（`5.6s`，`think=234`）、`gemini-3.6-flash`（`4.4s`，`think=304`）、`gemini-3.1-pro-preview`（`6.7s`，`think=395`）、`gemini-3-flash-preview`（`3.7s`，`think=147`）与 `gemma-4-31b-it`（`6.0s`，`think=119`）逐个发送同一双问测试，全部返回 HTTP `200` 与 `finishReason=STOP` 并答出 `391` 与 `Canberra`。全部测完后 `/api/accounts` 保持 `state=ready`、`message=""`。
- **放行归因与未核实边界**：本地 `ClearAccountState` 不能通过 Google 校验，因此本次真实生成全部返回 `200` 可推断 Google 侧已将账号记为验证通过；但 Google 服务端究竟把放行状态绑定在账号、扫码会话还是本机 WSL 的 Camoufox 环境，以及放行持续多久，没有公开资料或对照实验证据。本次也未测工具调用、流式输出、图像/TTS/Live 模型，以及接下来数小时或下一轮续签周期后是否再次触发 `restricted`。

## 结论

1. 恢复入口是账户行的 `Verify`，或换一台符合要求的手机扫码；扫的是 2048 那个窗口的码。
2. `Refresh now` 的 HTTP 200 不能当作恢复完成。
3. Windows 客户端负责持续换新 Cookie，与生成校验是两条路径。
4. 想彻底绕开网页设备校验，只能用绑定 Cloud Billing 的付费 API key；官方另有充值后仍提示验证的个案，适用条件未完全确定。
5. 两个进程不是硬性设计：服务端能读到 Chrome OAuth 材料时单进程即可，双进程只为满足「服务端在 WSL、材料在 Windows」这一组合。
6. 用 `--cdp` 把已验证的 Chrome 会话导入新实例，实测仍返回 503，不能作为恢复手段。
7. 续签恢复、分流修复与新导入的 OAuth 材料都不足以通过设备验证；`camoufox` 已在 2026-12-13 实测，同样触发扫码，不能当作绕行手段。
8. 2026-12-14 换用另一部合规手机扫码后，`v0.4.0`（`camoufox`）已通过验证并跑通 8 个对话模型单轮生成；但是否随时间或后续续签再次受限仍待观察。

## See Also

- [华为 GSpace 完成 Google AI Studio 账号设备验证](huawei-gspace-ai-studio-verification.md) — 手机侧怎么过设备验证
- [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) — 十个项目的认证方式与工具调用实现
- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — 四个额度池与付费 API key 通道
- [Gemini 网页端 Chrome Cookie 同步](../gateway-maintenance/gemini-web2api-chrome-cookie-sync.md) — 网页端 Cookie 同步
- [AIStudio2API v0.4.0 全量设置参考与单账号配置取舍](../gateway-maintenance/aistudio2api-settings-reference.md) — 52 项 Web 设置与 .env 键的默认值、枚举与单账号取舍
