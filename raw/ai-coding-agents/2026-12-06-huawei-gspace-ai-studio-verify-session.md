# 华为 GSpace 完成 Google AI Studio 账号设备验证真机记录

> Source: 本会话华为手机与 GSpace 真机实测记录（2026-12-06）；http://gspaceteam.com/FAQ ；https://github.com/markusfisch/BinaryEye
> Collected: 2026-12-06
> Published: Unknown

## GSpace 内进入 Google Play 与更新 Google Play 服务

- GSpace 默认隐藏 Google Play 商店入口。依据 `http://gspaceteam.com/FAQ`，长按 GSpace 首页任意应用图标，在菜单中点击「升级」（Upgrade），再点击左上角返回箭头，即可进入 Google Play 商店。
- 本次真机路径：在 GSpace 内的 Google Play 安装 `Google Chrome`，在 Chrome 搜索 `Google Play services` 并点击 `play.google.com` 商店链接，跳转至「Google Play 服务」页面完成更新。
- 版本核验：Play 商店页面不显示具体版本号。在 GSpace 内的 Google Play 安装 `App Inspector: Package Name`（开发者 JGBApps），在应用列表中查看 `Google Play services` 的 `Version name`，实测读出为 `26.46.65`（大于 `25.41.30` 最低要求）。

## GSpace 内 Play 保护状态与 SPIC 设备信息

- GSpace 内 Google Play 未显示「Play 保护机制认证」状态，仅显示「未发现任何有害应用」。
- 安装并运行 `SPIC - Play Integrity Checker`（`com.henrikherzig.playintegritychecker`），读取到的设备字段为：
  - `model`: `jsn al00a`（`hwjsn-hm`）
  - `android version`: `12`（`api 31`）
  - `security patche`: `2021 10 05`
  - `play service version`: `26.46.65`

## 三次扫码验证序列与结果

1. **第一次（GSpace Chrome 智能镜头扫码）**：
   - 手机端：扫描桌面 `aistudio.google.com/verify-account` 二维码后跳转到 GSpace 内已安装的 Google AI Studio 应用，点击确认/验证按钮。
   - 桌面端报错：「我们无法通过此设备验证您的账号。这通常是因为您的设备最近已用于验证，或者不符合设备安全要求。请尝试换部移动设备。」
2. **第二次（改用 Binary Eye 发起应用跳转）**：
   - 阻塞现象：在 GSpace Chrome 中直接访问 `recaptcha.net` 链接会立即跳转到 reCAPTCHA 帮助页，无法点击右上角三点分享菜单。
   - 绕过做法：在 GSpace 的 Google Play 安装开源扫码工具 `Binary Eye`（开发者 Markus Fisch，`de.markusfisch.android.binaryeye`），使用 `Binary Eye` 扫描桌面端无痕窗口新生成的二维码，在解码结果页点击「打开」发起应用跳转。
   - 手机端结果：跳转至另一应用后显示「验证完成」。
   - 桌面端结果：报错变化为「验证您的设备时出了点问题。请检查您的连接或浏览器扩展程序（例如广告拦截器），然后重试。」
3. **第三次（用户报告成功）**：
   - 桌面端结果：用户回传「that worked」，确认 AI Studio Playground 恢复正常对话。
   - 未记录：第二次报错到成功之间用户实际执行了哪些操作（是否刷新页面、是否调整扩展、代理或 DNS 均未说明），成功原因未确认。
