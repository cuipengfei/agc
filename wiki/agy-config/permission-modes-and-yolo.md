# Antigravity CLI 权限模式与默认免确认配置

> Sources: Google Antigravity Docs（Agent settings, Execution modes, Permissions, MCP, Custom subagents）, undated; Google Antigravity CLI Settings JSON Schema v1; 本机 `~/.gemini/antigravity-cli/settings.json` 实测, 2026-12-02；本机 `agy 1.5.25` `stream-json` 与 `PreToolUse` 实测、`trozzelle/omp-antigravity-bridge`（`ede47e0`）源码直读，2026-12-07 至 12-08；本机 agy 1.5.28 二进制字符串检查，2026-12-10
> Raw: [配置文件地图与权限模式摘录](../../raw/ai-coding-agents/2026-12-02-agy-config-file-map-and-permission-modes.md); [`agy 1.5.25` Agent 发现路径与 Hook 实测](../../raw/ai-coding-agents/2026-12-08-agy-1-5-25-agent-hooks-and-bridge-safety.md); [bridge 工具配置面与 agy 1.5.28 二进制线索](../../raw/omp-auth/2026-12-10-antigravity-cli-bridge-tool-config.md)
> Updated: 2026-12-10

## Overview

「默认不弹窗」由三个独立开关叠加而成，任一缺失都会留下一种确认提示：`agentMode` 管文件写入，`toolPermission` 管命令与网络工具，`artifactReviewPolicy` 管实施计划之类 artifact 的审阅。三者都不能覆盖显式 `deny` 与 `ask` 规则。选 `accept-edits` 而非 `auto` 的原因是后者依赖终端沙盒，在沙盒不可用时会退回 default 并恢复逐次确认。

## agentMode 四值

| 值 | 文件写入 | 终端命令 | 前提 |
|---|---|---|---|
| `""`（default） | 写入前显示 diff 预览，等确认 | 按 `toolPermission` | 无 |
| `accept-edits` | 工作区内自动批准 | 按 `toolPermission` | 无 |
| `auto` | 工作区内自动批准 | 沙盒内直接跑，出沙盒的自动评估 | 终端沙盒可用；商业与企业账号不提供 |
| `plan` | 先只读调研，给执行大纲 | 同 `plan` 语义 | 无 |

`Shift` + `Tab` 在 `default` → `accept-edits` → `auto` → `plan` 之间循环；`auto` 不可用时跳过它。

`auto` 的两个限制决定了它的默认值地位不可靠。第一，它要求终端沙盒（Windows 需 11 24H2 加 2026 年 8 月更新，Linux 容器可能因禁止非特权用户命名空间而不可用）。第二，`1.5.7+` 在 `agentMode` 未设置时优先选 `auto`，不可用则退回 `default`；这不产生错误，只是静默地回到逐次确认。

## toolPermission 四值与优先级

| 值 | 行为 |
|---|---|
| `request-review` | 写文件、命令、网页、MCP 默认询问 |
| `proceed-in-sandbox` | 沙盒内命令不询问；沙盒不可用时等同 `request-review` |
| `always-proceed` | 除命中 `ask`/`deny` 外全部放行，等价 `--dangerously-skip-permissions`，优先级高于 `auto` |
| `strict` | 每个工具动作都询问，包括读文件，`allow` 规则不能绕过 |

细粒度规则写作 `action(target)`，动作为 `read_file`、`write_file`、`read_url`、`execute_url`、`command`、`mcp`，商业与企业账号另支持 `unsandboxed`。优先级固定 `deny` > `ask` > `allow`，在三种执行模式下都生效。隐式规则两条：`write_file` 同时授予同路径 `read_file`；拒绝 `read_file` 同时封死同路径 `write_file`。

## artifactReviewPolicy 是独立开关

`asks-for-review`（默认）在 agent 就实施计划等 artifact 请求反馈时等待；`always-proceed` 不等待。命令行 `--dangerously-skip-permissions` 不会跳过计划审阅，因此只加那个参数时仍会在计划阶段停下。

## 默认免确认的完整组合

写入 `~/.gemini/antigravity-cli/settings.json`：

```json
{
  "$schema": "https://antigravity.google/schemas/v1/settings.json",
  "agentMode": "accept-edits",
  "toolPermission": "always-proceed",
  "artifactReviewPolicy": "always-proceed",
  "allowNonWorkspaceAccess": true
}
```

三个键各管一段，缺一不可。`allowNonWorkspaceAccess` 决定工作区之外的文件是否可达，与弹窗无关。

## 仍然生效的拦截面

`always-proceed` 不是无条件放行。显式 `ask` 与 `deny` 规则优先于它；系统内置的命令黑名单、企业策略与 artifact 审阅策略都在它之上判定。开启宽松审批后，把高危路径补进 `deny` 是这套配置里唯一还能约束 agent 的可配置环节：

```json
{
  "permissions": {
    "deny": ["command(rm -rf)", "write_file(.git/)"]
  }
}
```

## 只读 subagent 的真实边界

自定义 subagent 的 frontmatter 里，`commandExecutionPolicy`（`off`、`auto`、`eager`、`sandbox`）只控制 shell 命令的自动执行策略。设成 `off` 不会阻止 `write_to_file`、`replace_file_content`、`multi_replace_file_content` 改文件。

只读要靠工具集合收窄：在 `tools` 里只列 `view_file`、`grep_search`、`find_by_name`、`list_dir`，或用 `define_subagent` 的 `enable_write_tools: false` 与 `enable_mcp_tools: false`。`tools` 里写未映射或拼错的工具名可能使 subagent 卡住，是官方记录的已知问题。

在 `agy 1.5.25` 上用 `--print --output-format stream-json --disable-slash-commands` 实测确认：即便自定义 agent 声明 `tools: [search_web]` 与 `excludeDefaultComponents: true`，`init` 事件仍列出约 60 个默认工具（包含 `run_command`、MCP 与浏览器工具），因此 `init.tools` 不能作为工具权限隔离的判定依据。本机 `agy 1.5.28` 二进制的 ACP 参数结构里另有 `NewSessionParams.DisableBuiltInTools` 字段（JSON 标签 `disableBuiltInTools` / `disable_built_in_tools`）；它能否在 `session/new` 时传入、能否剥掉内建工具，尚未验证。`trozzelle/omp-antigravity-bridge`（`src/ask-tool.ts:61-63,125-135`）也指出 `--mode plan` 与 `--disable-slash-commands` 不能保证禁止写入。

显式在平铺 agent frontmatter 挂载 `hooks:` 后，本机 `agy 1.5.25` 的原生 `search_web` 同样经过本地 `PreToolUse` hook（正向实测 `hookDecisions` 记 `search_web` 为 `allow`）。在另一组使用同一扩展生成 `cwd/.agents/hooks.json`、但由诊断 wrapper 临时移除 `--agent` 让模型尝试 `run_command` 的负向调用中，`PreToolUse` 审计记为 `deny` 且未创建标记文件；该负向结果对应的是该诊断调用条件下的 hook 拒绝行为，而非挂载临时 `--agent` 时的路径。同时 `trozzelle/omp-antigravity-bridge`（`src/approval-hook.ts:92-167`）记录 `agy 1.5.25+` 的普通 `PreToolUse` hook 在异常、非零退出或未知 `decision` 时可能 fail-open 放行；自定义拦截脚本须在内部捕获异常、输出明确 `deny` 且以 `0` 退出，并由调用方在进程结束后校验证据审计记录。

## See Also

- [Antigravity CLI 配置文件地图与调优项](config-file-map.md)
- [Antigravity CLI 全局规则：候选路径、@ 引用语义与两个尺寸上限](global-rules-loading.md)
- [Antigravity 第三方客户端政策、执行范围与计费边界](../ai-coding-agents/antigravity-third-party-policy.md) — 宽松审批与自动化接入在合规层面的另一条边界
