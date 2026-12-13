# AIStudio2API Camoufox 对照实测与 DBSC / AI Studio 风控策略差异的官方依据

> Source: 本机 AIStudio2API v0.4.0 服务（`aistudio2api.service`）2026-12-13 实测日志与 `/api/status`、`/api/accounts` 输出；https://blog.google/security/protecting-cookies-with-device-bound-session-credentials/ ; https://aistudio.google.com/docs/verification
> Collected: 2026-12-13
> Published: Unknown

## 一、本机实测：WAA_BACKEND 从 spidermonkey 切到 camoufox

### 切换前后的配置与状态

- `.env` 原值 `WAA_BACKEND=spidermonkey`，改为 `WAA_BACKEND=camoufox` 后 `systemctl --user restart aistudio2api.service`。
- 服务版本 `v0.4.0`，监听 `127.0.0.1:2048`，账户 1 个（`<ACCOUNT>`，受益档位 `Pro`，53 个模型）。
- 切换前 `/api/status`：`{"state":"RUNNING","camoufox":{"ready":false,"preparing":false}}`。
- 切换后首次启动进入 `LAUNCHING`，`transition":"wait_camoufox"`，Camoufox 未就绪时下载状态为 `{"received":1241947,"total":81510115}`。

### 日志原文（节选）

```
{"level":"INFO","msg":"Using the Camoufox WAA backend","stage":{"name":"Runtime setup","step":2,"steps":3},"accounts":"1"}
{"level":"INFO","msg":"Downloading Camoufox","asset":"camoufox-159.0-beta.44-stealth.2-lin.x86_64.tar.zst","version":"159.0-beta.44-stealth.2","platform":"linux/amd64","egress":"http://127.0.0.1:7897"}
{"level":"INFO","msg":"Starting preview listener","stage":{"name":"Admin service startup","step":2,"steps":2},"addr":"127.0.0.1:2050"}
{"level":"INFO","msg":"Camoufox download started","size_mib":77,"resume_mib":0}
{"level":"INFO","msg":"Camoufox ready","path":"/home/cpf/code-inside/aistudio2api/runtime/camoufox/camoufox-bin"}
{"level":"INFO","msg":"Camoufox ready","stage":{"name":"Generation service startup"},"duration":"6m5.886s"}
{"level":"INFO","msg":"WAA Worker warm-up failed","error":"No accounts to warm up: No eligible AI Studio accounts"}
```

下载全程约 6 分钟内持续增长，最终 `received` 达 81359707/81510115 后状态转为 `RUNNING`、`camoufox.ready` 为 `true`。

### 刷新账户：Camoufox 路径下的生成核对

`POST /api/accounts/<ACCOUNT>/refresh` 返回 `HTTP_CODE=200`，日志完整走完 7 步 WAA Worker 启动：

```
{"msg":"Reading plan and models","stage":{"name":"Account refresh","step":1,"steps":2}}
{"msg":"Launching Camoufox","stage":{"name":"WAA Worker startup","step":3,"steps":7}}
{"msg":"Connecting to WebDriver BiDi","stage":{"name":"WAA Worker startup","step":4,"steps":7}}
{"msg":"Loading AI Studio","stage":{"name":"WAA Worker startup","step":5,"steps":7}}
{"msg":"Locating WAA service","stage":{"name":"WAA Worker startup","step":6,"steps":7}}
{"msg":"Running WAA bootstrap","stage":{"name":"WAA Worker startup","step":7,"steps":7}}
{"msg":"WAA Worker ready","stage":{"name":"WAA Worker startup","state":"completed"},"page_model":"gemini-4-hydrogen","pid":"2926201","duration":"25.631s"}
{"msg":"Sending a generation request to check verification","stage":{"name":"Account refresh","step":2,"steps":2}}
{"msg":"Account refresh completed, account is still service restricted","stage":{"name":"Account refresh","state":"completed"},"duration":"27.483s"}
```

刷新后 `/api/accounts` 仍为：

```
{"state":"restricted","message":"Google 要求先验证该账户才能继续使用 Gemini API，在官网完成账户验证，官网跳转 https://aistudio.google.com/verify-account","verification_required":true,"benefit_tier":"Pro"}
```

### 验证窗口：扫码后被拒与后续定时续签

`POST /api/accounts/<ACCOUNT>/verify` 返回 `HTTP_CODE=202` 并创建 `kind:"verify"` 任务。窗口周期内服务每约 10 秒读一次验证状态并重载 WAA 页面（`WAA Worker page reloaded`，耗时 2.831s–4.231s）。手机扫码后桌面端显示：

> 我们无法通过此设备验证您的账号。这通常是因为您的设备最近已用于验证，或者不符合设备安全要求。请尝试换部移动设备。

日志对应记录：

```
{"msg":"Verification window closed; account still requires verification","stage":{"name":"Account verification","state":"completed"},"duration":"1m20.422s"}
{"msg":"WAA Worker stopped","stage":{"name":"WAA Worker shutdown","state":"completed"},"pid":"2926201","duration":"1.164s"}
{"msg":"Account renewed by paired computer","source":"<ACCOUNT>"}
```

最后一条是 Windows 侧计划任务 `AIStudio2API-Pairing` 的定时续签（每 100 分钟一次），不经过生成核对。日志出现该行之后读取 `/api/accounts`，表面状态已是 `{"state":"ready","message":"","verification_required":null}`。这次读取只取了 `id`、`state`、`message`、`verification_required` 四项，没有重读 `pairing_renewed_at`；先前（扫码前）读到的值是 `2026-12-13T06:49:27.059321242Z`。两件事的先后顺序属于观测，续签是否就是状态变化的原因本次没有验证。

### 本次对照能排除什么

- 已排除：纯 `spidermonkey` 后端指纹是唯一触发原因。切换到完整浏览器 `camoufox-159.0-beta.44-stealth.2` 并成功完成 WAA bootstrap 后，生成核对依旧返回受限。
- 未分离：设备绑定会话密钥（`device_bound_session`）与隔离浏览器环境同原生 Chrome 的差异，本次未做进一步隔离实验。

## 二、官方材料：DBSC 的设计目标

来源 `https://blog.google/security/protecting-cookies-with-device-bound-session-credentials/`，作者 Benjamin Ackerman、Daniel Rubery、Guillaume Ehinger，发布 `2026-04-09`。

原文要点：

> Following our April 2024 announcement, Device Bound Session Credentials (DBSC) is now entering public availability for Windows users on Chrome 146, and expanding to macOS in an upcoming Chrome release.

> Session theft typically occurs when a user inadvertently downloads malware onto their device. Once active, the malware can silently extract existing session cookies from the browser or wait for the user to log in to new accounts, before exfiltrating these tokens to an attacker-controlled server. Infostealer malware families, such as LummaC2, have become increasingly sophisticated at harvesting these credentials.

> DBSC protects against session theft by cryptographically binding authentication sessions to a specific device. It does this using hardware-backed security modules, such as the Trusted Platform Module (TPM) on Windows and the Secure Enclave on macOS, to generate a unique public/private key pair that cannot be exported from the machine. The issuance of new short-lived session cookies is contingent upon Chrome proving possession of the corresponding private key to the server.

> This design allows large and small websites to upgrade to secure, hardware-bound sessions by adding dedicated registration and refresh endpoints to their backends, while maintaining complete compatibility with their existing front-end. The browser handles the complex cryptography and cookie rotation in the background, allowing the web app to continue using standard cookies for access just as it always has.

## 三、官方材料：AI Studio 验证的设计目标

来源 `https://aistudio.google.com/docs/verification`，2026-12-13 读取。

> Google AI Studio and the Gemini API require mobile device verification on some free tier projects and accounts. This check helps prevent automated abuse and keeps the free tier available for developers. You scan a QR code with your phone without sharing a phone number or installing an app.

> Paid tier projects do not require project verification. You can set up billing at any time to use the paid tier instead.

两类触发条件原文：

> **Project verification**: Required for the free tier on additional projects or projects created outside Google AI Studio. Unverified projects show **Verification needed** on Projects and return `403` (`FREE_TIER_VERIFICATION_REQUIRED`).

> **Account verification**: Required if Google AI Studio detects unusual activity on your Google Account. Google AI Studio shows an "Account verification required to restore access" message with a **Verify your account** link.

设备与限制原文：

> **Android**: An Android phone with Google Play services and an internet connection. Rooted phones or phones with unlocked bootloaders do not pass.
> **iPhone**: An iPhone running iOS 16.4 or later with an internet connection and App Clips turned on.

> Desktop computers, emulators, and virtual devices cannot complete verification.

> Each mobile device can verify a limited number of projects or accounts within a rolling period. Verification requires a supported Android phone or iPhone and does not support SMS, voice calls, or hardware security keys.

## 四、推断（未获官方对比声明支持）

Google 未公开发布过「为什么 Gemini 网页端与 AI Studio 采用不同风控强度」的对比说明。以下为基于两款产品形态的推断：

- `gemini.google.com` 是面向大众的聊天应用，前端固定、无免费 API Key 与原生函数调用；给普通桌面用户强制实体手机扫码的误杀与投诉成本高。
- `aistudio.google.com` 提供原生 `GenerateContent`、系统提示词、原生工具调用、百万上下文与免费层项目，是批量注册与反代池的主要目标，因此叠加 WAA 环境证明与实体手机配额闸门。
