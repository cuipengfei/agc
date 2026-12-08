# Claude Code v2.1.339 发布变更要点

> Sources: `anthropics/claude-code` v2.1.339 发布说明, 2026-12-07
> Raw: [Claude Code v2.1.339 发布说明摘录](../../raw/ai-coding-agents/2026-12-08-claude-code-2-1-339-release-notes.md)
> Updated: 2026-12-08

## Overview

Claude Code `v2.1.339` 在 2026-12-07 发布，引入跨账号会话恢复确认、全平台 AOT 预编译二进制分发、auto mode 本地安全检查下线警告与 Self-hosted runner 配置加载的破坏性变更，并更新了 Remote Control、Mods、VS Code 新界面默认启用和缓存 TTL 归属修复。

## 运行环境、认证与权限边界

- **全平台 AOT 预编译二进制**：全平台切至 ahead-of-time 编译，忽略 `BUN_INSPECT` 与多数 `BUN_OPTIONS`；Linux 与 macOS 需要至少 540 KB stack limit，Linux 在 `vm.overcommit_memory=2`、部分低于 7 GB 的 `ulimit -d` 或 Rosetta x64 带缓存下可能无法启动。
- **跨账号切换保护**：继续其他账号或组织发起的会话前弹出确认（退出、切换登录或复制续接），可用 `CLAUDE_CODE_DISABLE_ACCOUNT_DIALOG=1` 关闭（`anthropics/claude-code#113656`）。
- **Auto mode 与 Remote Control**：直连 Anthropic 或经由未提供服务端检查的网关时，提示 auto mode 内置安全检查即将结束及对工具输入改写 hook 的影响；Remote Control 在终端启动前改为先询问，需由 MDM/`managed-settings.json` 中的 `remoteControlAtStartup` 或移除 `disableRemoteControl: true` 恢复自动开启；macOS computer use 要求 macOS 14+ 并遵守 Claude desktop app 拒绝应用列表。
- **Self-hosted runner 破坏性变更**：`--trust-workspace false` 要求在升级前把允许规则、完整路径目录、沙盒主机和模型提前写入宿主 `settings.json`；只读挂载 Kubernetes ConfigMap/Secret 时需预先审查配置，hook 脚本需设 `defaultMode: 0755`，wrapper 脚本必须透传 `SESSION_INGRESS_URL`、`CLAUDE_RUNNER_API_BASE_URL` 与 `CLAUDE_CODE_RUNNER_FORWARDER_ORIGIN`。

## 功能、缓存与编辑体验

- **模型、Code Mode 与 Mods**：Bedrock、Vertex 与 Foundry 的 `/model` 加入 Haiku 5.5；Code Mode 加入 Remote Control、`/background` 与 `/fork`；Mods 的 `$.model.complete` 与 `$.model.stream` 新增 `messages`、`tools` 与续接缓存前缀的 `from` 选项，同时 mod 自有代码改为无 JIT 运行。
- **缓存、输入与 VS Code**：修复 `/btw` 休息后错误沿用 `subagentPromptCacheTtl` 导致整段缓存重付的问题（改为遵循 `promptCacheTtl`）；权限弹窗与问题卡片在输入框存在未发送草稿时等待提交、清空或 `Ctrl+S` 暂存后再响应；VS Code 新安装默认启用新版界面（可通过 `claudeCode.newLook` 切回），支持会话内查找、重命名及就地回退并归档后续消息。

## See Also

- [Claude Code 上下文窗口与自动压缩控制](../harness-engineering/claude-code-context-and-compaction.md)
- [跨 Harness 编排：workflowz 与 orchestrate 的对应物](cross-harness-orchestration.md)
