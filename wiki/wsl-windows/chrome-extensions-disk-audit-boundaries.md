# Windows Chrome 扩展离线磁盘盘点边界

> Sources: 2026-12-30 WSL2 侧对 Windows 宿主 Chrome `User Data` 目录（`Local State`、`Default/Extensions/*/manifest.json`、`Default/Preferences`、`Default/Secure Preferences`）的离线读取实测
> Raw: [Windows Chrome 扩展磁盘盘点实测（Local State、manifest.json 与 Secure Preferences）](../../raw/wsl-windows/2026-12-30-chrome-extensions-disk-audit.md)
> Updated: 2026-12-30

## Overview

从 WSL2 侧直接读取 Windows 宿主 Chrome 的 `User Data` 目录可以快速列出磁盘上已安装的扩展目录，但离线盘点存在两项明确边界：`Default/Extensions/` 目录中会混入早期 Chrome Hosted Apps（托管应用），而 `Preferences` 与 `Secure Preferences` 均无法可靠用于推断扩展的实时启用或禁用状态。

## 边界一：`Extensions/` 目录包含 Hosted Apps，但它们不在 `chrome://extensions/` 显示

在 `Local State` 确认当前活跃配置目录为 `Default`（`last_used: Default`、`last_active_profiles: ['Default']`）后，直接遍历 `Default/Extensions/` 会扫到在 `chrome://extensions/` 页面不可见的 MV2 目录。

2026-12-30 实测检查 4 个此类条目（Drive Multiple Downloader `1.0.1.2_0`、Timer `1.8.0.4_0`、Typing Scout - Better Typing! :) `12_0`、Slides - 讲演遥控器 `2.1.0_0`），它们磁盘上的 `manifest.json` 均只声明 `app`（`launch` 与 `urls`），且均不包含 `background` 或 `content_scripts`。

这类条目属于早期 Chrome Hosted Apps，本质上是带图标的网页快捷方式，不会像普通扩展那样常驻后台进程或向网页注入脚本。按 Chrome 常规归类，它们归在 `chrome://apps/` 而非 `chrome://extensions/` 管理；本次未直接打开浏览器界面核实 `chrome://apps/` 的实际显示与移除入口，需在浏览器 UI 确认。

## 边界二：不能凭 `Preferences` 或 `Secure Preferences` 判定实时启用状态

离线盘点时，不能把「磁盘有目录」或「`disable_reasons` 为空」等同于「当前已启用」：

1. `Default/Preferences` 中的 `extensions.settings` 实测为空（0 条记录）。
2. 针对 7 个用户扩展定向查询 `Default/Secure Preferences` 时，读出名称的 3 项（Google 翻译、uBlock Origin Lite、Google 文档的离线功能）均缺少 `state` 字段（`None`），且 `active_bit` 为 `False`、`disable_reasons` 为 `[]`。其余 4 项（极客时间、Tampermonkey、GeminiWeb2API-CookieSync、HSBC-China Personal Online Banking extension）在该次查询中名称与状态字段均为 `None`。

因此，磁盘配置仅适合确认「本地存在哪些扩展文件与 manifest 结构」，扩展的实时启用/禁用状态必须以 `chrome://extensions/` 页面为准。

## See Also

- [Gemini Web2API：Windows Chrome Cookie 自动同步与恢复](../gateway-maintenance/gemini-web2api-chrome-cookie-sync.md) — 通过 `gemini-cookie-sync-deploy --verify` 核对开发者模式扩展在 `Secure Preferences` 中的注册状态与同步日志
