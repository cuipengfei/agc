# OpenCode v2.4.6：原生音视频读取、媒体恢复与企业禁用远程配对

> Sources: `anomalyco/opencode` v2.4.6 发布说明, 2026-12-08
> Raw: [OpenCode v2.4.6 发布说明摘录](../../raw/opencode/2026-12-08-opencode-2-4-6-release-notes.md)
> Updated: 2026-12-08

## Overview

OpenCode `v2.4.6` 在 2026-12-08 发布，重点在 Gemini 原生路线的音视频多模态输入、附件超限与加密 PDF 的自动会话恢复、企业管理策略禁用远程配对，以及 Code Mode 决策工具与 OpenCode Go 订阅用量识别。

## 多模态输入与异常恢复

- **Gemini 原生音视频 `read`**：在 `generate-content` 与 `interactions` 两条 Gemini 原生路线上可直接识别并内联读取 15 种音视频格式（#68384、#68388、#68645），采用滚动媒体预算（60 MiB / 4 clips 降档至 30 MiB / 2 clips）及按文件尺寸计算的压缩 token 估算，同时收紧文件头魔数校验以避免 UTF-16LE BOM 误判（#68384）。
- **媒体超限与载荷过大自恢复**：遇到提供商返回 `media-limit` 或请求体过大拒绝时，会话按路由或会话边界自动裁减较早的内联媒体以保住提示词缓存，无剩余媒体可裁时再回退压缩（#68824）。
- **前置拦截畸形附件**：加密 PDF 在发送前直接替换为错误提示而不留在后续回合反复触发失败（#68911、#69022）；工具输出与出站图片载荷先校验魔数与 base64 并修复错标 MIME 类型（#69008）。

## 安全策略、Code Mode 与界面

- **企业禁用远程接入**：管理员可配置托管策略拒绝 `experimental.server.pair`（`*`），直接阻断配对链接、已配对会话、非回环 HTTP 请求与远程隧道启动，本地访问维持正常（#68919）。
- **Code Mode 与模型路由**：有决策模型可用时向 Code Mode 暴露 `classify` 工具，向 `opencode.models` 加入 `"decision"`（#68644），JavaScript 引擎 `psychoscript` 升级至 `0.15.0`（#68975）；内置 `models.dev` 目录并在 KV 中缓存带版本栅栏的压缩快照（#68242、#68631）。
- **OpenCode Go 订阅区分与界面**：OpenCode Go 返回的 403 订阅失效拒绝归类为 `provider.go-access` 而非凭据错误，阻止 ACP 编辑器反复弹出重新登录并把输入退回输入框（#68522）；TUI 与 Desktop `/usage` 显示 OpenCode Go 的 5 小时、每周与每月配额窗口（#68413），TUI 新增 `prompt.hints` 控制提示开关（#68395），Desktop 支持粘贴图片自动插入 `@filename`（#68157）。

## See Also

- [OpenCode V2 迁移：发布、破坏变更与本机兼容性](opencode-v2-migration.md)
