# 华为 GSpace 完成 Google AI Studio 账号设备验证

> Sources: Google AI Studio 官方文档（verification、available-regions），2026-12-06 采集；Google reCAPTCHA 帮助文档（answer/16609652）与 assetlinks.json，2026-12-06 采集；Google AI 开发者论坛主题 200393、199351、201665、205041 与 GrapheneOS 论坛主题 35332、35428，2026-12-06 采集；华为手机 GSpace 真机实测记录，2026-12-06；Mag1cFall/AIStudio2API v0.3.17 源码与本机实测，2026-12-06；Mag1cFall/AIStudio2API Issue #137、#193、#374 评论原文，2026-12-07 采集
> Raw: [Google AI Studio 官方文档与论坛核查摘录](../../raw/ai-coding-agents/2026-12-06-ai-studio-verification-official-and-forum.md); [华为 GSpace 完成 Google AI Studio 账号设备验证真机记录](../../raw/ai-coding-agents/2026-12-06-huawei-gspace-ai-studio-verify-session.md); [AIStudio2API 的 verify-account 状态机与 Windows 远程续签](../../raw/ai-coding-agents/2026-12-06-aistudio2api-verify-account-state-and-pairing.md); [AIStudio2API 账号验证风控：上游 Issue #137、#193、#374 原文摘录](../../raw/ai-coding-agents/2026-12-07-aistudio2api-verification-community-signals.md)
> Updated: 2026-12-07

## Overview

Google AI Studio 触发 `aistudio.google.com/verify-account` 账号验证时，桌面端仅提供二维码并要求实体手机完成 reCAPTCHA 设备完整性检查。华为手机在 GSpace 容器内可通过该流程，前提是容器内 Google Play 服务更新至 `25.41.30` 以上（本次实测为 `26.46.65`），并使用 `Binary Eye` 等扫码工具直接发起应用跳转。手机端跳转到的应用没有确认是 Google Play 服务；第二次尝试后桌面提示检查连接或浏览器扩展，用户随后确认 AI Studio Playground 恢复对话，中间执行的操作与成功原因未记录。后续上游 Issue 中出现的手机配额观察与替代设备经验，见下文「配额冷却与替代设备」。

## 触发条件与官方门槛

- **验证流程与设备限制**：登录受影响账号打开 `aistudio.google.com/verify-account`，点击 `Verify device` 后用手机扫二维码。Android 要求联网且已安装 Google Play 服务，root 或解锁 bootloader 的设备不通过；iPhone 要求 iOS 16.4+ 且开启 App Clips（reCAPTCHA 帮助页另注明 iOS 15.0–16.4 扫码部分路径需安装 reCAPTCHA 应用）。桌面电脑、模拟器与虚拟设备无法完成验证，且单台手机在滚动时间窗内有验证次数上限。
- **GMS 版本门槛**：reCAPTCHA 移动验证帮助页要求 Android 设备上的 Google Play 服务版本为 `25.41.30` 或更高。
- **无桌面替代按钮**：虽然 reCAPTCHA 帮助页提到 Visual 与 Audio 替代挑战，但官方支持人员在论坛主题 `200393` 第 2 楼确认 AI Studio 账号验证不支持 visual/audio 挑战，多名用户在主题 `204579`、`203611`、`205041`、`206703` 也观察到验证页只有二维码。
- **地区与替代路径**：`aistudio.google.com/docs/available-regions` 官方支持地区列表不含中国大陆、香港与澳门。官方将绑定 Cloud Billing 并切换至付费 API key 列为免手机验证路径，但主题 `199351` 第 145 楼存在充值 `$30` 后仍提示验证的个案报告（配置细节未交代）。

## GSpace 内 GMS 更新与版本核验

GSpace 默认隐藏 Google Play 商店入口，Play 商店页面也不直接展示 Google Play 服务的版本号：

1. **进入隐藏 Play 商店**：依据 `gspaceteam.com/FAQ`，长按 GSpace 首页任意应用图标，在弹出菜单点击「升级」（Upgrade），再点击左上角返回箭头即可进入 Play 商店。
2. **更新 Google Play 服务**：在 GSpace 内 Play 商店安装 `Google Chrome`，在 Chrome 中搜索 `Google Play services` 并点击 `play.google.com` 商店链接，跳转至「Google Play 服务」商店页执行更新。
3. **核验版本号**：在 GSpace 内 Play 商店安装 `App Inspector: Package Name`（开发者 JGBApps），在应用列表中查看 `Google Play services` 的 `Version name`。本次真机实测更新后版本号为 `26.46.65`，高于 `25.41.30` 门槛。
4. **容器环境读数**：本次真机在 GSpace 内 Google Play 仅显示「未发现任何有害应用」，未显示「Play 保护机制认证」状态；运行 `SPIC - Play Integrity Checker` 读取到的虚拟设备字段为 `jsn al00a`（`hwjsn-hm`）、`android version` `12`（`api 31`）、`security patche` `2021 10 05`、`play service version` `26.46.65`。

## 链接投递机制与 Binary Eye 绕行做法

`https://recaptcha.net/.well-known/assetlinks.json` 仅将 `delegate_permission/common.handle_all_urls` 绑定到 `com.google.android.gms` 一个包名。在 GSpace 内用 Chrome 直接访问 `recaptcha.net` 验证链接时，页面跳到 reCAPTCHA 帮助页，无法停留在原页面点击分享菜单；跳转原因未确认。

本次真机通过以下顺序绕开浏览器重定向：

1. 在 GSpace 内 Play 商店安装开源扫码工具 `Binary Eye`（`de.markusfisch.android.binaryeye`，开发者 Markus Fisch）并授予相机权限。
2. 电脑端打开 Chrome 无痕窗口并登录受影响账号，生成新二维码。
3. 使用 `Binary Eye` 扫描电脑屏幕二维码，在解码结果页点击「打开」直接发起系统应用跳转。
4. 手机端跳转至目标应用并显示「验证完成」，随后电脑端返回报错（见下表）。

## 报错分层与双缺口对照

本次真机的桌面端报错从设备拒绝变为脚本拦截，用户随后确认恢复 AI Studio Playground 对话。第三次成功前执行的操作没有记录：

| 尝试次序 | 手机端操作与现象 | 电脑端结果 | 对应缺口与处理 |
|---|---|---|---|
| 第一次 | GSpace Chrome 智能镜头扫码后跳转至 GSpace 内 AI Studio 应用并点击验证 | 「我们无法通过此设备验证您的账号。这通常是因为您的设备最近已用于验证，或者不符合设备安全要求。请尝试换部移动设备。」 | 链接被 GSpace 内应用接住，是否到达 GMS 未确认（推断） |
| 第二次 | 改用 `Binary Eye` 扫码并点击「打开」，跳转至另一应用并显示「验证完成」 | 「验证您的设备时出了点问题。请检查您的连接或浏览器扩展程序（例如广告拦截器），然后重试。」 | 官方排障表对该报错给出的原因是网络规则或浏览器扩展拦截 reCAPTCHA 脚本；实际原因未确认 |
| 后续 | 无新的操作记录 | 用户回传「that worked」，AI Studio Playground 恢复对话 | 第二次报错到成功之间执行的操作未记录，成功原因未确认 |

## 验证通过不等于反代恢复（2026-12-06 实测）

同一账号在用户自己的 Chrome 网页端 Playground 恢复对话之后，WSL 中 `AIStudio2API` 仍返回 `verify-account`：

| 观测 | 结果 |
|---|---|
| 账户状态字段 | `state=restricted`、`verification_required=true`、`device_bound_session=true`、`benefit_tier=Pro` |
| 管理页 `Refresh now` | HTTP 200，耗时约 7292 ms，档位 Pro、模型 52 个不变，仍为 `restricted` |
| `gemini-4-hydrogen:generateContent` | HTTP 503，「Your account must be verified before it can continue using the Gemini API」 |
| 管理页 `Verify` 扫码 | 「我们无法通过此设备验证您的账号」，与本文第一次尝试同一文案 |

`Refresh now` 返回 200 与「仍然受限」可以同时成立：刷新流程会真发一条生成核对，收到验证拒绝时标记受限后正常返回，所以管理页的 HTTP 状态不能当作恢复判据。

Windows 客户端已完成配对并成功续签（`pairing_renewed_at` 更新到 2026-12-06），同日生成调用仍被拒。Cookie 续签与生成校验是两条独立路径，机制细节见 [AIStudio2API 的账户状态与 Windows 远程续签](aistudio2api-account-state-and-pairing.md)。

## 配额冷却与替代设备（社区信号）

以下为上游 Issue 中的个人观察，保留原话的限定语，不作规则使用。

- 维护者 @Mag1cFall 在 #137（2026-12-03T07:55:45Z）回复「手机验证账号的次数好像有限制」时写道：「当然是有限的，但是苹果手机似乎会自然刷新，安卓手机我至今没有刷新 还是验不了别的」。同一串下 @geniusywb 同日回复「我同个手机 隔了三天了 还是扫不了」，说明 iOS 侧也存在长期无法扫码的个案。
- @bestnicesonic（2026-11-17T13:47:13Z）报告：iOS 与 Android 都能解验证，Android 要求未 root；该用户连解四个后，第五个被提示「近期解太多次」，据此判断两端都有冷却机制。其在 2026-11-30T07:25:16Z 补充：短时间解超过四个号大概会拒绝，冷却时长「不知道，有聽說三五天到一週的」。
- 同一用户的解验证做法：停用 `AIStudio2API` 的服务与账户、换 IP、用无痕窗口；解开后把账户移出 `auth` 目录，至少等一天（该用户等两三天）再放回轮换。
- #374 中 @JadeCake5 报告第二次验证时两个 iOS 手机扫码都没有用；@pantabang 在同串给出个人经验：「把轻应用开关一次 或者 卸载掉rep再安装一次 就可以重置扫了」。
- 维护者在 #137（2026-11-12T11:16:04Z）自述「同一个ip短期内快速多次登录会触发验证，我遇到了」。

这些说法没有可复现的测量，冷却窗口与刷新规律都未确定。

## 证据边界

- **单次真机通过**：上述操作序列基于 2026-12-06 单台华为设备与 GSpace 的一次端到端通过记录，不能单独代表所有华为机型、HarmonyOS 版本或其他虚拟容器的稳定通过率。第三次成功前用户实际执行的操作（刷新页面、调整扩展、代理或 DNS）没有记录，恢复的具体原因未确认。
- **未隔离的变量**：前两次失败各自起决定作用的环节无法完全分离；GrapheneOS 论坛（`35332/11`、`35428/1`）确认沙盒化 Google Play 仅通过 `MEETS_BASIC_INTEGRITY` 也可完成通用 reCAPTCHA 移动验证，但 AI Studio 服务端是否对容器环境存在额外或动态判定仍未公开，且论坛主题 `201665`、`205041` 同期存在 Play Protect 认证设备同样被拒或跳转帮助页的个案。

## See Also

- [Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界](google-ai-studio-prepay-billing-and-spend-cap.md) — 绑定 Cloud Billing 与付费 API key 的账单规则与额度边界
- [AIStudio2API 的账户状态与 Windows 远程续签](aistudio2api-account-state-and-pairing.md) — restricted 的持久化、生成核对触发与 Windows-only 续签
