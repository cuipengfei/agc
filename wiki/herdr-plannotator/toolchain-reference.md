# Herdr + Plannotator 工具链全量 Reference

> Sources: herdr 0.9.1（基线）+ 0.9.2（2026-09-29 增量实测）, plannotator 0.27.15, GitHub; 本机实证 plannotator CLI 0.27.21 + pi-extension 0.27.21, 2026-09-27; pi-extension 0.28.12 实测, 2026-10-11; 本机实证, 2026-10-16; Herdr 官方 docs 与 issue #3030/#4330, 2026-10-17; Herdr v0.9.5 config-reference.json 与 configuration.mdx, 2026-10-25; Herdr App、core 与手机官方说明, 2026-11-12; 用户提供的本机 `herdr --help` 输出, 2026-11-12; herdr-annotate 0.9.10 清单与本机升级实测, 2026-11-15; GitHub API star 快照, 2026-11-15；本机 plannotator 0.29.20 与 backnotprop/plannotator `main`（`75ab8322`）及 `apps/gemini` 核对, 2026-12-06；Plannotator v0.29.56 源码与本机配置读取，2026-12-27; 本机 uv-bun 模块拆分与检查输出，2026-12-27
> Raw: [Herdr + Plannotator 调研摘录](../../raw/herdr-plannotator/2026-09-17-herdr-plannotator-investigation.md); [node-pty 故障与修复](../../raw/herdr-plannotator/2026-09-27-plannotator-node-pty-node-gyp-upgrade-failure.md); [slash command 归属与服务链路](../../raw/herdr-plannotator/2026-09-27-plannotator-omp-plugin-slash-command-and-serving.md); [Herdr 0.9.2 release notes 摘录](../../raw/herdr-plannotator/2026-09-29-herdr-0-9-2-release-notes.md); [placement/popup 实测](../../raw/herdr-plannotator/2026-09-29-herdr-placement-popup-measurement.md); [pi-extension 混版事故取证](../../raw/herdr-plannotator/2026-10-01-pi-extension-mixed-tree-incident.md); [Plannotator agent tool 注入、Quick Labels 与 config.json 键清单](../../raw/herdr-plannotator/2026-10-11-plannotator-agent-tool-and-quick-labels.md); [浏览器终端链路剪贴板排障](../../raw/terminal-multiplexers/browser-terminal-clipboard-paste-paths.md); [Herdr 图像协议调查](../../raw/terminal-graphics/2026-10-17-herdr-graphics-protocol.md); [Herdr 配置参考与本机快照](../../raw/herdr-plannotator/2026-10-25-herdr-config-reference-and-local-snapshot.md); [Herdr 产品关系与手机边界](../../raw/herdr-plannotator/herdr-app-core-mobile-boundaries.md); [本机 Herdr TUI 接入命令](../../raw/herdr-plannotator/2026-11-12-herdr-tui-attach-from-phone-terminal.md); [Herdr Annotate 0.9.10 升级实测与配置边界](../../raw/herdr-plannotator/2026-11-15-herdr-annotate-0-9-10-upgrade.md); [Herdr 与 Plannotator 生态盘点](../../raw/herdr-plannotator/2026-11-15-herdr-plannotator-ecosystem-stars.md); [uv-bun 的 Herdr 插件步骤](../../raw/agent-tooling/2026-11-15-uv-bun-herdr-plugin-step.md); [Plannotator 0.29.20 与 agy 兼容性核查](../../raw/herdr-plannotator/2026-12-06-plannotator-0-29-20-agy-compatibility.md); [Plannotator v0.29.56 Quick Labels 配置与中文定制](../../raw/herdr-plannotator/2026-12-27-plannotator-0-29-56-quick-labels-config-usage-and-localization.md); [uv-bun 模块与验证](../../raw/agent-tooling/2026-12-27-uv-bun-summary-split-and-verification.md)
> Updated: 2026-12-27

---
本文的 Herdr 命令、`config.toml` 和插件部分涉及 Herdr TUI。Herdr App、herdr-core 与手机的关系见 [Herdr App、herdr-core 与手机](herdr-app-core-mobile.md)。

手机中的电脑终端也可以手动启动 Herdr TUI：`herdr` 接入默认会话，`herdr session attach <NAME>` 接入指定会话。用户 2026-11-12 提供的本机 `herdr --help` 确认这两个入口，没有列出 `herdr attach` 子命令。手机 App 的 core 自动列表仍不显示 Herdr TUI 的 agent，详见 [Herdr App、herdr-core 与手机](herdr-app-core-mobile.md)。


## 1. Herdr CLI 完整命令表

### 1.1 顶层 Flags [实测 `herdr --help`]

| Flag                                   | 说明                                                 |
| -------------------------------------- | ---------------------------------------------------- |
| `--session <name>`                     | 使用或创建命名持久 session                           |
| `--machine <label-or-id>`              | 在保存的 SSH 机器上运行 API 命令                     |
| `--remote <target>`                    | 通过 SSH attach 到远程 Herdr 服务器                  |
| `--remote-keybindings <local\|server>` | remote attach 时使用本地或服务器键绑定（默认 local） |
| `--handoff`                            | update 或 remote attach 时启用 live handoff          |
| `--default-config`                     | 打印默认配置并退出                                   |
| `--skill`                              | 打印 agent skill 文件并退出                          |
| `--version, -V`                        | 打印版本并退出                                       |
| `--help, -h`                           | 显示帮助                                             |

### 1.2 完整子命令组 [实测]

| 组             | 子命令                                                                                                                                                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `agent`        | `list`, `get`, `read`, `send-keys`, `prompt`, `rename`, `focus`, `wait`, `attach`, `start`, `explain`                                                                                                                                                                                       |
| `pane`         | `list`, `current`, `get`, `layout`, `process-info`, `neighbor`, `edges`, `focus`, `resize`, `zoom`, `read`, `rename`, `input`, `split`, `swap`, `move`, `close`, `send-text`, `send-keys`, `wait-output`, `run`, `report-agent`, `report-agent-session`, `release-agent`, `report-metadata` |
| `workspace`    | `list`, `create`, `get`, `focus`, `rename`, `report-metadata`, `close`                                                                                                                                                                                                                      |
| `worktree`     | `list`, `create`, `open`, `remove`                                                                                                                                                                                                                                                          |
| `tab`          | `list`, `create`, `get`, `focus`, `rename`, `close`                                                                                                                                                                                                                                         |
| `session`      | `list`, `attach`, `stop`, `delete`                                                                                                                                                                                                                                                          |
| `machine`      | `list`, `add`, `rename`, `remove`, `enable`, `disable`                                                                                                                                                                                                                                      |
| `integration`  | `install`, `uninstall`, `status`                                                                                                                                                                                                                                                            |
| `plugin`       | `install`, `uninstall`, `link`, `unlink`, `enable`, `disable`, `list`, `config-dir`, `action`, `log`, `pane`                                                                                                                                                                                |
| `notification` | `show`                                                                                                                                                                                                                                                                                      |
| `config`       | `check`, `reset-keys`                                                                                                                                                                                                                                                                       |
| `channel`      | `show`, `set`                                                                                                                                                                                                                                                                               |
| `api`          | `snapshot`, `schema`                                                                                                                                                                                                                                                                        |
| `server`       | `stop`, `reload-config`, `agent-manifests`, `update-agent-manifests`, `reload-agent-manifests`                                                                                                                                                                                              |

### 1.3 agent 子命令完整 Flags [实测]

| 命令                                       | Flags                                                                                                                   |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `agent list`                               | (无 flags)                                                                                                              |
| `agent get <target>`                       | (无 flags)                                                                                                              |
| `agent read <TARGET>`                      | `--source <visible\|recent\|recent-unwrapped\|detection>` (默认 recent), `--lines N`, `--format <text\|ansi>`, `--ansi` |
| `agent send-keys <TARGET> <KEY>...`        | (无 flags); `esc` 是规范 Escape 名，`escape` 也可接受                                                                   |
| `agent prompt <TARGET> <TEXT>`             | `--wait`, `--until <STATUS>` (repeatable; idle/working/blocked/done/unknown), `--timeout <MS>`                          |
| `agent wait <TARGET>`                      | `--until <STATUS>` (repeatable), `--timeout <MS>`; 无 `--until` 时匹配 idle/done/blocked                                |
| `agent rename <TARGET> <NAME>\|--clear`    | `--clear`                                                                                                               |
| `agent focus <target>`                     | (无 flags)                                                                                                              |
| `agent attach <TARGET>`                    | `--takeover`                                                                                                            |
| `agent start <NAME> --kind KIND --pane ID` | `--timeout <MS>` (默认 30000, max 300000), `-- <AGENT_ARG>...`                                                          |
| `agent explain [TARGET]`                   | `--file PATH --agent LABEL`, `--json`, `--format <text\|json>`, `-v/--verbose`                                          |

**agent start 支持的 kind** [实测]：`pi, claude, codex, gemini, cursor, devin, agy, cline, omp, mastracode, opencode, copilot, kimi, kiro, droid, amp, grok, hermes, kilo, qodercli, qwen, letta, maki, muse`

### 1.4 pane 子命令完整 Flags [实测]

| 命令                                  | Flags                                                                                                                                                                                                                                                                  |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pane list`                           | `--workspace <WORKSPACE_ID>`                                                                                                                                                                                                                                           |
| `pane current`                        | `--pane <ID>`, `--current`                                                                                                                                                                                                                                             |
| `pane get <pane_id>`                  | (无 flags)                                                                                                                                                                                                                                                             |
| `pane layout`                         | `--pane <ID>`, `--current`                                                                                                                                                                                                                                             |
| `pane process-info`                   | `--pane <ID>`, `--current`                                                                                                                                                                                                                                             |
| `pane neighbor`                       | `--direction <left\|right\|up\|down>` (required), `--pane <ID>`, `--current`                                                                                                                                                                                           |
| `pane edges`                          | `--pane <ID>`, `--current`                                                                                                                                                                                                                                             |
| `pane focus`                          | `--direction <left\|right\|up\|down>` (required), `--pane <ID>`, `--current`                                                                                                                                                                                           |
| `pane resize`                         | `--direction <left\|right\|up\|down>` (required), `--amount FLOAT`, `--pane <ID>`, `--current`                                                                                                                                                                         |
| `pane zoom [PANE_ID]`                 | `--pane <ID>`, `--current`, `--toggle/--on/--off`                                                                                                                                                                                                                      |
| `pane read <PANE_ID>`                 | `--source <visible\|recent\|recent-unwrapped\|detection>` (默认 recent), `--lines N`, `--format <text\|ansi>`, `--ansi`, `--raw`                                                                                                                                       |
| `pane rename <PANE_ID> [LABEL]...`    | `--clear`                                                                                                                                                                                                                                                              |
| `pane input [PANE_ID]`                | `--pane <ID>`, `--current`, `--right-click <herdr\|pane>` (required)                                                                                                                                                                                                   |
| `pane split [PANE_ID]`                | `--pane <ID>`, `--current`, `--direction <right\|down>`, `--ratio FLOAT`, `--cwd PATH`, `--env KEY=VALUE`, `--right-click <herdr\|pane>`, `--focus/--no-focus`                                                                                                         |
| `pane swap`                           | `--direction <left\|right\|up\|down>`, `--pane <ID>`, `--current`, `--source-pane <ID>`, `--target-pane <ID>`                                                                                                                                                          |
| `pane move <PANE_ID>`                 | `--tab <TAB_ID>`, `--split <right\|down>`, `--target-pane <ID>`, `--ratio FLOAT`, `--new-tab`, `--workspace <ID>`, `--new-workspace`, `--label TEXT`, `--tab-label TEXT`, `--focus/--no-focus`                                                                         |
| `pane close <pane_id>`                | (无 flags)                                                                                                                                                                                                                                                             |
| `pane send-text <PANE_ID> <TEXT>`     | (无 flags)                                                                                                                                                                                                                                                             |
| `pane send-keys <PANE_ID> <KEY>...`   | (无 flags)                                                                                                                                                                                                                                                             |
| `pane wait-output <PANE_ID>`          | `--match TEXT` 或 `--regex PATTERN` (required), `--source <visible\|recent\|recent-unwrapped>` (默认 recent), `--lines N`, `--timeout MS`, `--raw`                                                                                                                     |
| `pane run <PANE_ID> <COMMAND>...`     | (无 flags)                                                                                                                                                                                                                                                             |
| `pane report-agent <PANE_ID>`         | `--source ID` (req), `--agent LABEL` (req), `--state <idle\|working\|blocked\|unknown>` (req), `--message TEXT`, `--seq N`, `--agent-session-id ID`, `--agent-session-path PATH`                                                                                       |
| `pane report-agent-session <PANE_ID>` | `--source ID` (req), `--agent LABEL` (req), `--seq N`, `--agent-session-id ID`, `--agent-session-path PATH`, `--session-start-source SOURCE`                                                                                                                           |
| `pane release-agent <PANE_ID>`        | `--source ID` (req), `--agent LABEL` (req), `--seq N`                                                                                                                                                                                                                  |
| `pane report-metadata <PANE_ID>`      | `--source ID` (req), `--agent LABEL`, `--applies-to-source ID`, `--title TEXT`/`--clear-title`, `--display-agent TEXT`/`--clear-display-agent`, `--state-label STATUS=TEXT`/`--clear-state-labels`, `--token NAME=VALUE`/`--clear-token NAME`, `--seq N`, `--ttl-ms N` |

### 1.5 workspace 子命令完整 Flags [实测]

| 命令                                         | Flags                                                                                   |
| -------------------------------------------- | --------------------------------------------------------------------------------------- |
| `workspace list`                             | (无 flags)                                                                              |
| `workspace create`                           | `--cwd PATH`, `--label TEXT`, `--env KEY=VALUE`, `--focus/--no-focus`                   |
| `workspace get <workspace_id>`               | (无 flags)                                                                              |
| `workspace focus <workspace_id>`             | (无 flags)                                                                              |
| `workspace rename <WORKSPACE_ID> <LABEL>...` | (无 flags)                                                                              |
| `workspace report-metadata <WORKSPACE_ID>`   | `--source ID` (req), `--token NAME=VALUE`/`--clear-token NAME`, `--seq N`, `--ttl-ms N` |
| `workspace close <workspace_id>`             | ~~`[--group]`~~ **[冲突]** 见 1.6                                                       |

### 1.6 tab 子命令完整 Flags [实测]

| 命令                             | Flags                                                                                               |
| -------------------------------- | --------------------------------------------------------------------------------------------------- |
| `tab list`                       | `--workspace <WORKSPACE_ID>`                                                                        |
| `tab create`                     | `--workspace <WORKSPACE_ID>`, `--cwd PATH`, `--label TEXT`, `--env KEY=VALUE`, `--focus/--no-focus` |
| `tab get <tab_id>`               | (无 flags)                                                                                          |
| `tab focus <tab_id>`             | (无 flags)                                                                                          |
| `tab rename <TAB_ID> <LABEL>...` | (无 flags)                                                                                          |
| `tab close <tab_id>`             | (无 flags)                                                                                          |

### 1.7 worktree 子命令完整 Flags [实测]

| 命令              | Flags                                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `worktree list`   | `--workspace <ID>`, `--cwd PATH`, `--trust-repository`                                                                                     |
| `worktree create` | `--workspace <ID>`, `--cwd PATH`, `--branch NAME`, `--base REF`, `--path PATH`, `--label TEXT`, `--focus/--no-focus`, `--trust-repository` |
| `worktree open`   | `--workspace <ID>`, `--cwd PATH`, `--path PATH`, `--branch NAME`, `--label TEXT`, `--focus/--no-focus`, `--trust-repository`               |
| `worktree remove` | `--workspace <ID>`, `--force`, `--trust-repository`                                                                                        |

### 1.8 session 子命令完整 Flags [实测]

| 命令                    | Flags      |
| ----------------------- | ---------- |
| `session list`          | `--json`   |
| `session attach <NAME>` | (无 flags) |
| `session stop <NAME>`   | `--json`   |
| `session delete <NAME>` | `--json`   |

### 1.9 machine 子命令完整 Flags [实测]

| 命令                           | Flags                                               |
| ------------------------------ | --------------------------------------------------- |
| `machine list`                 | `--json`                                            |
| `machine add <SSH_TARGET>`     | `--label LABEL` (required), `--remote-session NAME` |
| `machine rename <PROFILE_ID>`  | `--label LABEL` (required)                          |
| `machine remove <PROFILE_ID>`  | (无 flags)                                          |
| `machine enable <PROFILE_ID>`  | (无 flags)                                          |
| `machine disable <PROFILE_ID>` | (无 flags)                                          |

### 1.10 integration 子命令完整 Flags [实测]

| 命令                             | Flags                                                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `integration install <TARGET>`   | TARGET: pi/omp/claude/codex/copilot/devin/droid/kimi/opencode/kilo/hermes/qodercli/qwen/cursor/mastracode/antigravity-cli/grok/letta |
| `integration uninstall <TARGET>` | 同上                                                                                                                                 |
| `integration status`             | `--outdated-only`                                                                                                                    |

### 1.11 plugin 子命令完整 Flags [实测]

| 命令                                   | Flags                                                                                                                                                                                                             |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plugin install <OWNER/REPO[/SUBDIR]>` | `--ref REF`, `-y/--yes`                                                                                                                                                                                           |
| `plugin uninstall <PLUGIN>`            | (无 flags)                                                                                                                                                                                                        |
| `plugin link <PATH>`                   | `--disabled/--enabled`                                                                                                                                                                                            |
| `plugin unlink <PLUGIN_ID>`            | (无 flags)                                                                                                                                                                                                        |
| `plugin enable <PLUGIN_ID>`            | (无 flags)                                                                                                                                                                                                        |
| `plugin disable <PLUGIN_ID>`           | (无 flags)                                                                                                                                                                                                        |
| `plugin list`                          | `--plugin <ID>`, `--json`                                                                                                                                                                                         |
| `plugin config-dir <PLUGIN_ID>`        | (无 flags)                                                                                                                                                                                                        |
| `plugin action list`                   | `--plugin <ID>`                                                                                                                                                                                                   |
| `plugin action invoke <ACTION_ID>`     | `--plugin <ID>`                                                                                                                                                                                                   |
| `plugin log list`                      | `--plugin <ID>`, `--limit N`                                                                                                                                                                                      |
| `plugin pane open`                     | `--plugin <ID>`, `--entrypoint <ID>`, `--placement <overlay\|split\|tab\|zoomed>`, `--workspace <ID>`, `--target-pane <PANE>`, `--direction <right\|down>`, `--cwd PATH`, `--env KEY=VALUE`, `--focus/--no-focus` |
| `plugin pane focus <PANE_ID>`          | (无 flags)                                                                                                                                                                                                        |
| `plugin pane close <PANE_ID>`          | (无 flags)                                                                                                                                                                                                        |

### 1.12 notification/config/channel/api/server 子命令 [实测]

| 命令                            | Flags                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `notification show <TITLE>`     | `--body TEXT`, `--position <top-left\|top-right\|bottom-left\|bottom-right>`, `--sound <none\|done\|request>` |
| `config check`                  | (无 flags)                                                                                                    |
| `config reset-keys`             | (无 flags)                                                                                                    |
| `channel show`                  | (无 flags)                                                                                                    |
| `channel set <CHANNEL>`         | `stable`/`preview`                                                                                            |
| `api snapshot`                  | (无 flags)                                                                                                    |
| `api schema`                    | `--json`, `--output PATH`                                                                                     |
| `server stop`                   | (无 flags)                                                                                                    |
| `server reload-config`          | (无 flags)                                                                                                    |
| `server agent-manifests`        | `--json`                                                                                                      |
| `server update-agent-manifests` | `--json`                                                                                                      |
| `server reload-agent-manifests` | (无 flags)                                                                                                    |
| `update`                        | `--handoff`                                                                                                   |
| `completion <SHELL>`            | `bash`/`elvish`/`fish`/`powershell`/`zsh`                                                                     |
| `status`                        | `--json`, sub: `server`/`client`                                                                              |

### 1.13 文档 vs 实测冲突 [冲突]

#### `workspace close --group`

| 来源                     | 声明                                                            | 实测结果                                        |
| ------------------------ | --------------------------------------------------------------- | ----------------------------------------------- |
| 官方文档 v0.9.1 [文档]   | `herdr workspace close <workspace_id> [--group]`                | `herdr workspace close --help` 不显示 `--group` |
| Socket API schema [实测] | `WorkspaceCloseParams` 包含 `close_group: boolean`              | `herdr api schema --json` 确认存在              |
| 本机 binary 0.9.1 [实测] | `herdr workspace close --group` 被解析为 workspace_id="--group" | 返回 `workspace_not_found`，不是 flag 行为      |

**结论**：Socket API 层支持 `close_group` 参数，但 CLI 层 `--group` flag 在 0.9.1 中未正确实现为 flag（被当作 positional argument）。这是文档与实现的冲突。

### 1.14 0.9.2 增量实测 [实测 2026-09-29，本机 herdr 0.9.2]

以下条目基于 0.9.2 release notes 与 docs，仅本次实测过的部分标注 0.9.2；0.9.1 基线的既有结论（如 `--group` flag 冲突）未重验，保留原标注。

**Breaking**: Herdr 私有 pane graphics API 删除——`pane.graphics.info` / `set` / `clear` / `stream` 返回 `unknown_method`；应用直接写标准 Kitty graphics，herdr 原生渲染（#4561）。

**新增**（release notes 摘录，未逐项运行）：

- agent 自报 resume 命令，server 重启后按原样重开其会话；pane 回到空闲 shell 后自报状态自动清除（#4687）
- 多 prefix 键：`prefix = ["ctrl+space", "ctrl+s"]`，每个都进同一 prefix mode，`prefix+?` 列出全部（#4653）
- `keys.clear_pane`：清当前 pane 屏幕与 scrollback、保留输入行；默认未绑定，不影响 Vim 等全屏应用（#4383）
- `herdr machine status` / `machine reconnect`（终端内 SSH 认证含 MFA）；client 每 30 秒重查失败机器（#3763）
- 恢复的 agent 逐个启动，默认间隔 100 ms，`[session] startup_per_agent_delay_ms` 可调（#4102）
- 新 pane 设置 `TERM_PROGRAM=herdr` / `TERM_PROGRAM_VERSION`，不再继承宿主终端 session ID（#4104）
- 保存的 layout 保留 48 份 snapshot 在 `session-snapshots/`（#4320）

**placement 五种值与打开方式** [实测 2026-09-29]：

| placement | 打开方式 | 行为 |
| --- | --- | --- |
| `split` | `pane split --direction right\|down` 或插件 pane | 标准 pane，可 move/swap/resize/zoom，参与持久化 |
| `tab` | `prefix+c`（`keys.new_tab`） | 新开 tab，标准 pane |
| `zoomed` | `prefix+z`（`keys.zoom`）切换现有 pane；插件 placement 打开即 zoom | 标准 pane |
| `overlay` | 仅插件 pane 默认 placement，无用户默认键位 | 临时 zoomed 覆盖层，关闭还原焦点与 zoom |
| `popup` | `[[keys.command]] type = "popup"` 自定义键位；socket `plugin.pane.open` | session 单例模态窗，无 pane ID，命令退出或 `popup.close` 关闭 |

- popup 参数：`width`/`height` 支持格数或百分比（如 `"80%"`），默认半屏，过小钳到最小值；接收全部输入含 Escape（raw: placement/popup 实测）
- CLI `--placement` 枚举（本机 0.9.2）为 `overlay\|split\|tab\|zoomed`，**不含 popup**；socket schema `PluginPanePlacement` 五值齐全——CLI 滞后于 socket 文档
- 手动开 popup 走 socket JSON：`{"method":"plugin.pane.open","params":{"plugin_id":"<id>","entrypoint":"<id>","placement":"popup"}}`，前提是插件已安装启用
- `[[keys.command]]` 三种 type：`shell`（后台）、`pane`（临时 pane）、`popup`（模态弹窗）；popup 跑固定命令，弹通用 shell 用 `command = "$SHELL"`

---

## 2. Herdr 配置项（config.toml）

**来源：** `herdr --default-config` [实测] + https://raw.githubusercontent.com/herdrdev/herdr/v0.9.1/docs/next/website/src/data/config-reference.json [文档]

v0.9.5 复核（2026-10-25）：`config-reference.json` 共 14 section、211 key；`ui.toast.delivery` 默认 `off`（四值 off/herdr/terminal/system，active tab 抑制弹窗）；`tab_bar_right` 取值 zoom/hostname/datetime/text/command，command 的 `interval_seconds` 1–31536000、`timeout_seconds` 1–3600；`window_title` token 列表与空值渲染空；侧栏每布局最多 16 行 × 16 token、`rows_by_agent` 替换 `rows` 不扩展、canonical agent ID、`row_gap` 默认 0、折叠/移动端不受影响；`session.startup_per_agent_delay_ms` 默认 100、改后重启 server。校验入口 `herdr config check` 与 `herdr --default-config`。详见 [Herdr 配置项与用户体验](herdr-config-user-experience.md)。

### 2.1 完整配置结构

```toml
onboarding = false

[theme]
[terminal]
[update]
[keys]
[server]
[worktrees]
[ui]
[ui.toast]
[ui.toast.herdr]
[ui.toast.clipboard]
[ui.sound]
[ui.sound.agents]
[session]
[remote]
[experimental]
[advanced]
```

### 2.2 全部配置项表

| Key                                                | 默认值                                                   | 类型       | 说明                             | 来源 |
| -------------------------------------------------- | -------------------------------------------------------- | ---------- | -------------------------------- | ---- |
| `onboarding`                                       | unset（缺省时行为为 true）                               | bool       | 首次运行显示引导                 | 文档 |
| `theme.name`                                       | `"catppuccin"`                                           | string     | 内置主题                         | 实测 |
| `theme.auto_switch`                                | `false`                                                  | bool       | 跟随系统亮/暗                    | 实测 |
| `theme.dark_name`                                  | unset                                                    | string     | auto_switch 时的暗色主题         | 实测 |
| `theme.light_name`                                 | unset                                                    | string     | auto_switch 时的亮色主题         | 实测 |
| `theme.custom.*`                                   | unset                                                    | color      | 覆盖颜色 token                   | 实测 |
| `terminal.default_shell`                           | `""`                                                     | string     | 新 pane shell；空=$SHELL→/bin/sh | 实测 |
| `terminal.shell_mode`                              | `"auto"`                                                 | enum       | auto/login/non_login             | 实测 |
| `terminal.new_cwd`                                 | `"follow"`                                               | enum       | follow/home/current/fixed path   | 实测 |
| `terminal.kitty_graphics`                          | `true`                                                   | bool       | Kitty graphics 兼容；本机 2026-11-15 已设 `true`（实测） | 实测 0.9.1 |
| `update.channel`                                   | `"stable"`                                               | enum       | stable/preview                   | 实测 |
| `update.version_check`                             | `true`                                                   | bool       | 后台检查更新                     | 实测 |
| `update.manifest_check`                            | `true`                                                   | bool       | 后台检查 manifest                | 实测 |
| `keys.prefix`                                      | `"ctrl+b"`                                               | string     | 前缀键                           | 实测 |
| `keys.help`                                        | `"prefix+?"`                                             | keybinding | 帮助                             | 实测 |
| `keys.settings`                                    | `"prefix+s"`                                             | keybinding | 设置                             | 实测 |
| `keys.detach`                                      | `"prefix+q"`                                             | keybinding | 分离                             | 实测 |
| `keys.new_workspace`                               | `"prefix+shift+n"`                                       | keybinding | 新 workspace                     | 实测 |
| `keys.new_worktree`                                | `"prefix+shift+g"`                                       | keybinding | 新 worktree                      | 实测 |
| `keys.open_worktree`                               | unset                                                    | keybinding | 打开 worktree                    | 实测 |
| `keys.remove_worktree`                             | unset                                                    | keybinding | 删除 worktree                    | 实测 |
| `keys.rename_workspace`                            | `"prefix+shift+w"`                                       | keybinding | 重命名 workspace                 | 实测 |
| `keys.close_workspace`                             | `"prefix+shift+d"`                                       | keybinding | 关闭 workspace                   | 实测 |
| `keys.workspace_picker`                            | `"prefix+w"`                                             | keybinding | workspace 导航                   | 实测 |
| `keys.goto`                                        | `"prefix+g"`                                             | keybinding | session 导航                     | 实测 |
| `keys.navigate_workspace_up/down`                  | `"up"`/`"down"`                                          | keybinding | navigate 模式上下                | 实测 |
| `keys.navigate_pane_left/down/up/right`            | `"h"`/`"j"`/`"k"`/`"l"`                                  | keybinding | navigate 模式方向                | 实测 |
| `keys.previous_workspace`                          | unset                                                    | keybinding | 上一个 workspace                 | 实测 |
| `keys.next_workspace`                              | unset                                                    | keybinding | 下一个 workspace                 | 实测 |
| `keys.previous_agent`                              | unset                                                    | keybinding | 上一个 agent                     | 实测 |
| `keys.next_agent`                                  | unset                                                    | keybinding | 下一个 agent                     | 实测 |
| `keys.focus_agent`                                 | unset                                                    | keybinding | 按索引聚焦 agent                 | 实测 |
| `keys.remote_image_paste`                          | `"ctrl+v"`                                               | string     | remote 图片粘贴                  | 实测 |
| `keys.new_tab`                                     | `"prefix+c"`                                             | keybinding | 新 tab                           | 实测 |
| `keys.rename_tab`                                  | `"prefix+shift+t"`                                       | keybinding | 重命名 tab                       | 实测 |
| `keys.previous_tab`                                | `"prefix+p"`                                             | keybinding | 上一个 tab                       | 实测 |
| `keys.next_tab`                                    | `"prefix+n"`                                             | keybinding | 下一个 tab                       | 实测 |
| `keys.move_tab_previous`                           | unset                                                    | keybinding | tab 前移                         | 实测 |
| `keys.move_tab_next`                               | unset                                                    | keybinding | tab 后移                         | 实测 |
| `keys.switch_tab`                                  | `"prefix+1..9"`                                          | keybinding | 切换 tab 1-9                     | 实测 |
| `keys.switch_workspace`                            | unset                                                    | keybinding | 切换 workspace 1-9               | 实测 |
| `keys.close_tab`                                   | `"prefix+shift+x"`                                       | keybinding | 关闭 tab                         | 实测 |
| `keys.rename_pane`                                 | `"prefix+shift+p"`                                       | keybinding | 重命名 pane                      | 实测 |
| `keys.edit_scrollback`                             | `"prefix+e"`                                             | keybinding | 编辑 scrollback                  | 实测 |
| `keys.focus_pane_left/down/up/right`               | `"prefix+h/j/k/l"`                                       | keybinding | 聚焦方向                         | 实测 |
| `keys.swap_pane_left/down/up/right`                | `"prefix+shift+h/j/k/l"`                                 | keybinding | 交换 pane                        | 实测 |
| `keys.cycle_pane_next`                             | `"prefix+tab"`                                           | keybinding | 循环下一个 pane                  | 实测 |
| `keys.cycle_pane_previous`                         | `"prefix+shift+tab"`                                     | keybinding | 循环上一个 pane                  | 实测 |
| `keys.last_pane`                                   | unset                                                    | keybinding | 最后聚焦的 pane                  | 实测 |
| `keys.split_vertical`                              | `"prefix+v"`                                             | keybinding | 垂直拆分                         | 实测 |
| `keys.split_horizontal`                            | `"prefix+minus"`                                         | keybinding | 水平拆分                         | 实测 |
| `keys.close_pane`                                  | `"prefix+x"`                                             | keybinding | 关闭 pane                        | 实测 |
| `keys.zoom`                                        | `"prefix+z"`                                             | keybinding | 切换 zoom                        | 实测 |
| `keys.resize_mode`                                 | `"prefix+r"`                                             | keybinding | resize 模式                      | 实测 |
| `keys.resize_pane_left/down/up/right`              | unset                                                    | keybinding | 直接 resize                      | 实测 |
| `keys.toggle_sidebar`                              | `"prefix+b"`                                             | keybinding | 切换 sidebar                     | 实测 |
| `keys.copy_mode`                                   | `"prefix+["`                                             | keybinding | copy 模式                        | 实测 |
| `keys.indexed.tabs`                                | unset                                                    | string     | tab 索引快捷键 modifier          | 实测 |
| `keys.indexed.workspaces`                          | unset                                                    | string     | workspace 索引快捷键 modifier    | 实测 |
| `keys.indexed.agents`                              | unset                                                    | string     | agent 索引快捷键 modifier        | 实测 |
| `server.headless_cols`                             | `120`                                                    | int        | 无客户端时虚拟终端宽度           | 实测 |
| `server.headless_rows`                             | `40`                                                     | int        | 无客户端时虚拟终端高度           | 实测 |
| `worktrees.directory`                              | `"~/.herdr/worktrees"`                                   | path       | worktree 检出根目录              | 实测 |
| `ui.sidebar_width`                                 | `26`                                                     | int        | sidebar 默认宽度                 | 实测 |
| `ui.sidebar_min_width`                             | `18`                                                     | int        | sidebar 最小宽度                 | 实测 |
| `ui.sidebar_max_width`                             | `36`                                                     | int        | sidebar 最大宽度                 | 实测 |
| `ui.sidebar_start_collapsed`                       | `false`                                                  | bool       | 启动时折叠 sidebar               | 实测 |
| `ui.sidebar_collapsed_mode`                        | `"compact"`                                              | enum       | compact/hidden                   | 实测 |
| `ui.mobile_width_threshold`                        | `64`                                                     | int        | 移动端布局阈值                   | 实测 |
| `ui.mouse_capture`                                 | `true`                                                   | bool       | 捕获鼠标输入                     | 实测 |
| `ui.copy_on_select`                                | `true`                                                   | bool       | 选中自动复制                     | 实测 |
| `ui.host_cursor`                                   | `"auto"`                                                 | enum       | auto/native/drawn                | 实测 |
| `ui.right_click_passthrough_modifier`              | `""`                                                     | string     | 右键透传 modifier                | 实测 |
| `ui.redraw_on_focus_gained`                        | `true`                                                   | bool       | 聚焦时重绘                       | 实测 |
| `ui.mouse_scroll_lines`                            | `3`                                                      | int        | 滚轮行数                         | 实测 |
| `ui.confirm_close`                                 | `true`                                                   | bool       | 关闭确认                         | 实测 |
| `ui.prompt_new_tab_name`                           | `true`                                                   | bool       | 新 tab 命名提示                  | 实测 |
| `ui.prompt_new_workspace_name`                     | `false`                                                  | bool       | 新 workspace 命名提示            | 实测 |
| `ui.pane_borders`                                  | `"auto"`                                                 | enum       | auto/always/off                  | 实测 |
| `ui.pane_outer_borders`                            | `true`                                                   | bool       | 外边框                           | 实测 |
| `ui.pane_scrollbars`                               | `true`                                                   | bool       | 滚动条                           | 实测 |
| `ui.pane_gaps`                                     | `true`                                                   | bool       | pane 间隙                        | 实测 |
| `ui.show_agent_labels_on_pane_borders`             | `false`                                                  | bool       | 显示 agent 标签                  | 实测 |
| `ui.hide_tab_bar_when_single_tab`                  | `false`                                                  | bool       | 单 tab 隐藏                      | 实测 |
| `ui.tab_bar_position`                              | `"top"`                                                  | enum       | top/bottom                       | 实测 |
| `ui.tab_bar_right`                                 | `[]`                                                     | array      | 右侧状态栏条目                   | 实测 |
| `ui.tab_bar_right_separator`                       | `" "`                                                    | string     | 分隔符                           | 实测 |
| `ui.window_title`                                  | `"{hostname}: {workspace}"`                              | string     | 窗口标题模板                     | 实测 |
| `ui.agent_panel_sort`                              | `"spaces"`                                               | enum       | spaces/priority                  | 实测 |
| `ui.status_indicators`                             | `"dots"`                                                 | enum       | dots/symbols                     | 实测 |
| `ui.accent`                                        | `"cyan"`                                                 | color      | 强调色                           | 实测 |
| `ui.sidebar.agents.row_gap`                        | `0`                                                      | int        | agent 行间距                     | 实测 |
| `ui.sidebar.agents.rows`                           | `[["state_icon","machine","workspace","tab"],["agent"]]` | token rows | agent 行布局                     | 实测 |
| `ui.sidebar.agents.rows_by_agent`                  | `{}`                                                     | table      | per-agent 行覆盖                 | 实测 |
| `ui.sidebar.spaces.row_gap`                        | `0`                                                      | int        | space 行间距                     | 实测 |
| `ui.sidebar.spaces.rows`                           | `[["state_icon","workspace"],["branch","git_status"]]`   | token rows | space 行布局                     | 实测 |
| `ui.toast.delivery`                                | `"off"`                                                  | enum       | off/herdr/terminal/system        | 实测 |
| `ui.toast.delay_seconds`                           | `1`                                                      | int        | 通知延迟                         | 实测 |
| `ui.toast.herdr.position`                          | `"bottom-right"`                                         | enum       | 通知位置                         | 实测 |
| `ui.toast.clipboard.enabled`                       | `true`                                                   | bool       | 剪贴板通知                       | 实测 |
| `ui.toast.clipboard.position`                      | `"bottom-center"`                                        | enum       | 剪贴板通知位置                   | 实测 |
| `ui.sound.enabled`                                 | `true`                                                   | bool       | 声音通知                         | 实测 |
| `ui.sound.path`                                    | unset                                                    | path       | 自定义 mp3                       | 实测 |
| `ui.sound.done_path`                               | unset                                                    | path       | 完成通知 mp3                     | 实测 |
| `ui.sound.request_path`                            | unset                                                    | path       | 请求通知 mp3                     | 实测 |
| `ui.sound.agents.<agent>`                          | `"default"`                                              | enum       | per-agent 声音；droid 默认 off   | 实测 |
| `session.resume_agents_on_restore`                 | `true`                                                   | bool       | 重启后恢复 agent 会话            | 实测 |
| `remote.manage_ssh_config`                         | `true`                                                   | bool       | 管理 SSH keepalive               | 实测 |
| `experimental.allow_nested`                        | `false`                                                  | bool       | 允许嵌套启动                     | 实测 |
| `experimental.pane_history`                        | `false`                                                  | bool       | 保存 pane 历史                   | 实测 |
| `experimental.kitty_graphics`                      | unset                                                    | bool       | 已废弃别名，`terminal.kitty_graphics` 优先（双设时）；本机 2026-11-15 已删除 | 实测 0.9.5 |
| `experimental.switch_ascii_input_source_in_prefix` | `false`                                                  | bool       | IME ASCII 切换                   | 实测 |
| `experimental.reveal_hidden_cursor_for_cjk_ime`    | `false`                                                  | bool       | CJK IME 光标                     | 实测 |
| `experimental.cjk_ime_agents`                      | `[]`                                                     | list       | 限定 agent                       | 实测 |
| `experimental.cjk_ime_cursor_shape`                | `"steady_block"`                                         | enum       | 光标形状                         | 实测 |
| `advanced.scrollback_limit_bytes`                  | `10000000`                                               | int        | scrollback 限制                  | 实测 |
| `keys.clear_pane`                                  | `""`（unbound）                                          | keybinding | 清 pane 屏幕与 scrollback，保留输入行 | 实测 0.9.2 |
| `session.startup_per_agent_delay_ms`               | `100`                                                    | int        | 恢复 agent 逐个启动间隔          | 文档 0.9.2 |

0.9.2 其他键位变化 [实测 2026-09-29]：

- `keys.prefix` 支持数组（多 prefix 键）：`prefix = ["ctrl+space", "ctrl+s"]`，每个都进同一 prefix mode（#4653）
- `[[keys.command]]` 三种 type：`shell`（后台运行）、`pane`（临时 pane，退出即关）、`popup`（会话模态弹窗）；popup 无默认键位，需自定义绑定


### 2.3 环境变量 [文档]

| 变量                                                    | 用途                                    |
| ------------------------------------------------------- | --------------------------------------- |
| `HERDR_CONFIG_PATH`                                     | 覆盖配置文件路径                        |
| `HERDR_SESSION`                                         | 选择命名 session                        |
| `HERDR_SOCKET_PATH`                                     | 低级 socket 路径覆盖                    |
| `HERDR_PROCESS_DETECTION`                               | Linux 进程检测策略：native/child-groups |
| `HERDR_ENV`                                             | 在 Herdr 管理的 pane 中设为 1           |
| `HERDR_PANE_ID` / `HERDR_TAB_ID` / `HERDR_WORKSPACE_ID` | 当前 pane 的公共 ID                     |
| `HERDR_BIN_PATH`                                        | 当前 herdr 二进制路径                   |
| `HERDR_LOG`                                             | 日志过滤，如 herdr=debug                |
| `HERDR_AGENT`                                           | VM/沙箱包装器 agent 提示                |

### 2.4 server 进程与 pane 环境 [实测 2026-10-16]

- 每个命名 session 对应一个常驻 `herdr server` 进程：socket 位于 `~/.config/herdr/sessions/<name>/herdr.sock`；server PPID=1，cgroup 落在 logind session scope（`session-cXX.scope`）。
- pane 进程的环境变量推断继承自 server：omp pane 内可见 `HERDR_SOCKET_PATH` 指向 main 会话 socket（pane 侧实测；server 进程自身环境未读出该变量）。server 不重启，旧 pane 树拿不到新环境（zsh pane 启动时会读 `~/.zshenv`，shell 级配置仍可在新 pane 生效）。
- main↔server(154864) 由 omp 父链 + omp 环境 socket 变量推断；mon 侧对应为用户确认 + 侧证（仅此两个 server、存在 `--session mon` 客户端）。
- 剪贴板案例（omp 因读取路线的环境变量门控全断报 "Clipboard is empty"、`~/.zshenv` 补 `WAYLAND_DISPLAY` 修复）见 [浏览器终端链路的剪贴板路径](../terminal-multiplexers/browser-terminal-clipboard-paths.md)。


---

## 3. Plannotator CLI

### 3.1 用户可见命令 [实测 `plannotator --help`]

| 命令                                                      | 用途                    | Flags                                                                                                         |
| --------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `plannotator --help`                                      | 显示帮助                |                                                                                                               |
| `plannotator --version, -v`                               | 打印版本                |                                                                                                               |
| `plannotator [--browser <name>]`                          | 无参数 = hook 集成模式  | `--browser` 覆盖浏览器                                                                                        |
| `plannotator review [PR_URL]`                             | 审查本地 VCS 或 PR      | `--git`, `--gitbutler`, `--base <ref>`, `--diff-type <type>`, `--local/--no-local`, `--tailscale`, `--json`   |
| `plannotator annotate <file/URL/folder>`                  | 标注 UI                 | `--markdown`, `--no-jina`, `--tailscale`, `--gate`, `--json`, `--hook`, `--require-approval`, `--result-file` |
| `plannotator annotate-last`                               | 标注最后 assistant 消息 | `--stdin`, `--tailscale`, `--gate`, `--json`, `--hook`                                                        |
| `plannotator copilot-last`                                | 标注 Copilot 最后消息   | `--gate`, `--json`, `--hook`                                                                                  |
| `plannotator setup-goal <interview\|facts> <bundle.json>` | /goal UI                | `--json`                                                                                                      |
| `plannotator last`                                        | annotate-last 别名      | 同 annotate-last                                                                                              |
| `plannotator archive`                                     | 查看 plan decisions     |                                                                                                               |
| `plannotator guide list`                                  | 列出 Guided Reviews     |                                                                                                               |
| `plannotator guide export`                                | 导出 HTML               | `--id`, `--guide`, `--patch`, `--snapshot`, `--out`, `--viewer-url`                                           |
| `plannotator guide share`                                 | 分享链接                | `--id`, `--guide`, `--patch`, `--snapshot`, `--public`, `--ttl`, `--json`                                     |
| `plannotator guide unshare`                               | 删除分享                | `<id> --token <deleteToken>`                                                                                  |
| `plannotator sessions`                                    | 列出活跃 sessions       | `--open [N]`, `--clean`                                                                                       |
| `plannotator uninstall`                                   | 卸载                    | `--purge`, `--yes/-y`, `--dry-run`                                                                            |
| `plannotator improve-context`                             | PreToolUse hook         |                                                                                                               |

### 3.2 review 完整 Flags [实测]

| Flag                 | 说明                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `--git`              | 强制 git（跳过自动检测）                                                                         |
| `--gitbutler`        | 强制 GitButler（需要 but 0.21.0+）                                                               |
| `--base <ref>`       | 对比目标（branch, origin/branch, tag, commit）                                                   |
| `--diff-type <type>` | since-base, local-vs-remote, uncommitted, staged, unstaged, last-commit, branch, merge-base, all |
| `--local`            | PR review 时准备本地 checkout（默认）                                                            |
| `--no-local`         | PR review 跳过本地 checkout                                                                      |
| `--tailscale`        | 通过 tailscale serve 发布                                                                        |
| `--json`             | 输出 `{decision, message}` JSON                                                                  |

### 3.3 annotate 完整 Flags [实测]

| Flag                   | 说明                                    |
| ---------------------- | --------------------------------------- |
| `--markdown`           | HTML 输入转为 markdown                  |
| `--no-jina`            | 用 fetch+Turndown 替代 Jina Reader      |
| `--tailscale`          | 通过 tailscale serve 发布               |
| `--gate`               | 添加 Approve 按钮                       |
| `--json`               | stdout 输出结构化 JSON                  |
| `--hook`               | 输出 hook 原生 JSON（block/pass）       |
| `--require-approval`   | 除非批准否则 exit 1（需 --gate --json） |
| `--result-file <path>` | 原子发布 stdout JSON                    |

### 3.4 guide 完整 Flags [实测]

**export:**

- `--id <savedGuideId>`: 使用 Plannotator 保存的 guide
- `--guide <guide.json>`: 自定义 guide JSON（需 --patch）
- `--patch <diff.patch>`: unified diff（`-` 从 stdin）
- `--snapshot <snapshot.json>`: 完整 snapshot JSON
- `--out <file>`: 输出路径（默认 `./guided-review-<slug>.html`；`-` = stdout）
- `--viewer-url <url>`: 覆盖 viewer URL

**share:**

- 上述 export 参数
- `--public`: 不加密存储
- `--ttl <duration>`: 自动删除（秒或 30m/24h/7d）
- `--json`: 输出 `{id, url, deleteToken, expiresAt?}`

**unshare:**

- `<id>`: share ID
- `--token <deleteToken>`: 删除 token

Exit codes: 0=done, 1=error, 2=usage

### 3.5 源码内部模式 [源码]（不在 --help 中）

`apps/hook/server/index.ts` 注释列出：

| 模式                     | 说明                        | 调用方          |
| ------------------------ | --------------------------- | --------------- |
| `copilot-plan`           | Copilot CLI preToolUse hook | Copilot CLI     |
| `opencode-plan`          | OpenCode CLI fallback       | OpenCode plugin |
| `opencode-review`        | OpenCode review bridge      | OpenCode plugin |
| `opencode-annotate-last` | OpenCode annotation bridge  | OpenCode plugin |

### 3.6 环境变量 [文档+实测]

| 变量                           | 说明                                   |
| ------------------------------ | -------------------------------------- |
| `PLANNOTATOR_DATA_DIR`         | 覆盖数据目录                           |
| `PLANNOTATOR_REMOTE`           | remote/local 模式                      |
| `PLANNOTATOR_PORT`             | 固定端口                               |
| `PLANNOTATOR_SHARE=disabled`   | 禁用分享                               |
| `PLANNOTATOR_GUIDE_SHARE_URL`  | 自定义 share URL                       |
| `PLANNOTATOR_GUIDE_VIEWER_URL` | 自定义 viewer URL                      |
| `PLANNOTATOR_PRESENTER`        | 外部 presenter（herdr-plannotator 用） |

### 3.7 数据目录 [实测]

```
~/.plannotator/
  config.json           # 用户配置
  install-prefs         # 安装偏好
  plans/                # plan reviews
  history/<project>/    # annotate sessions
  sessions/             # 活跃 session 文件
  feedback/             # 反馈
  drafts/               # 草稿
  active/               # 活跃数据
  migrations/           # 迁移
  semantic-diff/        # 语义 diff
  vendor/               # vendored 依赖
```

### 3.8 `0.29.20` 新增命令面与 Antigravity CLI（`agy`）适配边界（2026-12-06 核对）

`plannotator 0.29.20` 扩展了多项 CLI 入口（如 `diagram new/render`、`inbox` 子命令组、`t3`、`card`、`theme`、`annotate` 多文件组合 `annotate-bundle` 与 `--cloudflare-access`），但 `backnotprop/plannotator`（`main` 提交 `75ab8322`）`apps/` 与 issues 中没有专属 `antigravity` 或 `agy` 集成：

- 上游 `apps/gemini` 面向 Gemini CLI（0.36.0+），安装器向 `~/.gemini/settings.json` 写 `BeforeTool`（matcher `exit_plan_mode`）及 `~/.gemini/policies/plannotator.toml`。而 `agy` 不读取 `settings.json` 的 `hooks` 键，见 [Antigravity CLI 配置文件地图与调优项](../agy-config/config-file-map.md)。
- 在 `agy` 中使用 `plannotator annotate` / `review` / `last` 的官方原生入口是已安装的 `plannotator` / `plannotator-annotate` / `plannotator-review` / `plannotator-last` skills 加 CLI 命令（由 `agy` 后台执行命令并在用户浏览器提交后唤醒回传 stdout）；异步沟通可使用原生 MCP 配置接入 `plannotator inbox mcp`。`PreToolUse` 自动拦截 Plan 退出模式是否能直接与裸 `plannotator` 命令匹配 stdin JSON 与工具名，尚未在本机实测。

---

## 4. Herdr 插件系统

### 4.1 核心机制 [文档 https://herdr.dev/docs/plugins/]

- 无 SDK，整个 CLI 即 API
- Manifest: `herdr-plugin.toml`
- 安装: `herdr plugin install owner/repo[/subdir]`
- 环境注入: `HERDR_BIN_PATH`, `HERDR_PLUGIN_ROOT`, `HERDR_PLUGIN_CONFIG_DIR`, `HERDR_PLUGIN_STATE_DIR`, `HERDR_PLUGIN_CONTEXT_JSON`

### 4.2 Manifest 结构 [文档]

```toml
id = "example.layout"           # 必填
name = "Layout"                 # 必填
version = "0.1.0"               # 必填
min_herdr_version = "0.7.0"     # 必填
description = "..."             # 可选
platforms = ["linux", "macos", "windows"]

[[build]]                       # 安装时运行
[[startup]]                     # server 恢复后运行一次
[[actions]]                     # 可调用 action
[[events]]                      # 事件钩子（如 worktree.created）
[[panes]]                       # 插件 pane
[[link_handlers]]               # URL 路由
```

### 4.3 插件生态发现快照 [实测 GitHub 搜索 2026-09-17]

以下是 `gh search repos "herdr-plugin"` 的搜索结果（最多 100 条，按更新时间排序）。

**边界声明**：

- 未验证 GitHub topic `herdr-plugin`
- 未验证每仓库有可解析 `herdr-plugin.toml`
- 包含非插件仓库（dotfiles、客户端、主题等）
- 仅前 100 条，非穷尽

**权威纳入标准**（Marketplace）: GitHub topic `herdr-plugin` + 默认分支有可解析 manifest。

| 仓库                                  | 描述                                         |
| ------------------------------------- | -------------------------------------------- |
| `dibin666/herdr-remote`               | 远程浏览器访问 Herdr 终端 workspace          |
| `fuad-daoud/relay`                    | planner/builder agent 间 plan/report handoff |
| `inkayat/dotfiles`                    | Herdr 插件、键绑定和设置                     |
| `karanpatel1993/herdr-nav`            | 文件导航、代码搜索、jdb 调试                 |
| `ivanarama/PromptPilot`               | Claude Code 后台任务队列                     |
| `bearylabs/herdr-autofetch`           | 自动 fetch 开放 workspace 的 Git 仓库        |
| `lamngockhuong/herdr-worktree-setup`  | 新 worktree 自动准备配置                     |
| `openclaw/crabbox`                    | warm a box, sync the diff, run the suite     |
| `ulrichanani/herdr-processes`         | Agent sidebar 显示长时间运行的命令           |
| `MIDO-ruby7/herdr-plugins-directory`  | herdr 插件链接集合                           |
| `AltanS/collie`                       | PWA 管理 herdr                               |
| `kryptamine/herdr-auto-title`         | Tab 标题自动跟随工作内容                     |
| `mgh3326/scopefuel`                   | Scope-aware headroom gauge                   |
| `gysi/my-herdr`                       | 自定义 herdr 插件                            |
| `levi-qiao/herdr-agent-quota`         | AI quota/context/cache 显示                  |
| `AltanS/herdr-cache-alert`            | Prompt-cache 倒计时                          |
| `asumaran/asgitlog`                   | git 历史浏览                                 |
| `ZviBaratz/herdr-draft`               | 新 session 创建对话框                        |
| `uwuclxdy/clauth`                     | Claude Code 多账户管理器                     |
| `aliou/herdr-cast`                    | macOS 通知、模糊 workspace 导航              |
| `yankewei/herdr-focus-notify`         | 可点击 macOS 通知                            |
| `powerfooI/roamgate`                  | Herdr 桌面/移动客户端                        |
| `smarzban/tsk`                        | 终端共享任务板                               |
| `July24/pier`                         | Pi coding-agent carrier + Herdr              |
| `KarthusLorin/herdr-turn-coordinator` | 保留交互式 agent TUI                         |
| `ananianatid/herdr-ssh-sessions`      | SSH/mosh sessions 显示为 agent rows          |
| `ponzu07/herdr-git-status`            | (无描述)                                     |
| `randomradio/herdr-ports`             | 端口转发到 localhost                         |
| `tim80411/herdr-pdf`                  | PDF viewer 插件                              |
| `openalon-org/herdr-bar`              | macOS 菜单栏                                 |
| `pangpond/herdr-theme-cobalt2`        | Cobalt2 主题                                 |
| `shunia/herdr-pane-index`             | pane 索引显示                                |
| `zenbu-labs/terminal-browser`         | 终端内浏览器                                 |
| `kadaliao/herdr-space-index`          | workspace 切换号显示                         |
| `iurysza/herdr-mosaic`                | space 颜色、agent 分组、pane 布局            |
| `madarco/agentbox`                    | 沙箱 VM 中并行运行 agent                     |
| `KamalF/herdr-busywatch`              | 是否有任务在运行                             |
| `edxeth/herdr-pi-tree`                | Pi agents 树形显示                           |
| `wxomi/herdr-session-titles`          | 丰富 session 标题                            |
| `hhdebb/herdr-radar`                  | 谁在工作、谁在等你                           |
| `vekexasia/pi-extensible-workflows`   | Pi 多 agent 工作流编排                       |
| `zbyhoo/herdr-image-gallery`          | 图片浏览                                     |
| `rhinoc/herdr-quickpad`               | Notes 和 shell 命令 popup                    |
| `fulanto/herdr-oncall`                | 浮动面板/Telegram 回复权限提示               |
| `Adroz/herdr-feedr`                   | markdown-backed to-do sidebar                |
| `asumaran/herdr-goto`                 | 树形切换器                                   |
| `deepshape-ai/herdr-hive`             | 团队共享 Herdr session                       |
| `j-chmielewski/herdr-last-tab`        | last pane/tab 导航改进                       |
| `quaywin/agys`                        | Antigravity CLI 多配置隔离                   |
| `Yassimba/loom`                       | Curated agent skills + Herdr plugins         |
| `hlouis/herdr-glab`                   | GitLab MR 集成                               |
| `houz42/herdr-whichkey`               | which-key 风格键位 popup                     |
| `j1nn0/herdr-harvest`                 | Agent 完成输出捕获到 Result Inbox            |
| `victorstein/herdr-plugin-pipeline`   | spec→review→plan→execute→CI→merge 管道       |
| `ihubanov/herdr-ui-plugin`            | Claude Code herdr 插件                       |
| `yersonargotev/tabby`                 | Tab 标签                                     |
| `m1sk9/strays`                        | Claude Code 集中管理 TUI                     |
| `aneym/herdr-voice`                   | 语音控制 herdr                               |
| `tifandotme/dotfiles`                 | dotfiles                                     |
| `yafeishi/herdr-session-history`      | Per-pane 对话历史                            |
| `EdTheBearded/herdbake`               | bitbake 菜单路由到 Herdr                     |
| `Soul-Brews-Studio/maw-herdr-plugin`  | maw herdr 集成                               |
| `rapha4lx/herdr-worktree-stack`       | (无描述)                                     |
| `m1sk9/herdr-worktree-hooks-plugin`   | worktree 自定义 hooks                        |
| `speardragon/herdr-plugin-manager`    | 插件管理 popup                               |
| `makyinmars/herdr-context.nvim`       | Neovim 上下文发送                            |
| `cobanov/herdrchat`                   | 手机控制 herdr agents                        |
| `fullerzz/herdr-plugin-sesh`          | Sesh 风格 workspace picker                   |
| `jirathip-dev/corral`                 | 只读 fleet monitor                           |
| `barnabys-drew/claude-code-skills`    | Claude Code 插件集                           |
| `aman0singh/herdr-subs`               | AI 订阅显示                                  |
| `eugenioenko/ttt`                     | TTT Editor                                   |
| `nabutabu/herdr-observr`              | OTLP 遥测                                    |
| `codergeek121/herdr-rails`            | Herdr + Rails                                |
| `stevederico/herdr-plugins`           | 本地插件集                                   |
| `timmo001/herdr-workflow-watch`       | GitHub workflow 失败指示                     |
| `Tomyail/herdr-connect`               | iPhone 监控/control                          |
| `rodeyseijkens/codey`                 | review-first Git TUI                         |
| `JJLiebig/herdr-plugins`              | 从 GitHub issue/PR 启动 agent                |
| `Seigiard/herdr-command-palette`      | 命令面板                                     |

**Marketplace 机制** [文档]: GitHub topic `herdr-plugin`，索引每 30 分钟刷新，herdr.dev/plugins 浏览。




### 4.4 版本核对与批量更新 [实测 2026-11-15]

`herdr plugin update -y` 升级全部 GitHub 来源插件，`herdr plugin update <插件 ID> -y` 只升级指定插件（例如 `annotate`）。更新前打印 preview，含 `version`、`source`、`commit`、`actions`、`panes`、`build commands` 与 `replaces` 行；更新后打印 `Updated <插件 ID> from <owner>/<repo>.` 与 `Config: <配置目录>`。

`herdr plugin list --json` 返回 `result.plugins[]`，单条记录的 `plugin_id`、`version`、`source.kind`、`source.owner`、`source.repo`、`source.resolved_commit` 可供外部脚本做版本核对。本机 `/home/cpf/.local/bin/uv-bun` 的 Herdr plugins 段（现为第 11 段，实现在 `/home/cpf/.local/lib/uv-bun/plugins.js`）以此实现 `--check` 与 `--up` 两分支，前后对比版本与 commit 并打印差异；原始接入证据见上文，现行分段见 [uv-bun 总览](../agent-tooling/uv-bun-orchestration-and-verification.md)。

## 5. `plannotator/herdr-annotate` 仓库

### 5.1 基本信息 [实测]

| 属性              | 值                                                              |
| ----------------- | --------------------------------------------------------------- |
| 仓库              | `plannotator/herdr-annotate`                                    |
| Stars             | 760（2026-11-15 快照）                                          |
| Forks             | 17                                                              |
| 最新 commit       | `29643fb42fcd6fb504a5512115be1dbf1ab338f8`                      |
| 版本              | 0.9.10 (herdr-plugin.toml), 0.2.4 (herdr-annotate.version), 0.9.11 (plannotator-tui.version) |
| min_herdr_version | 0.8.0                                                           |
| 平台              | linux, macos, windows                                           |
| License           | MIT                                                             |

### 5.2 安装 [文档]

**Full**: `herdr plugin install plannotator/herdr-annotate`
**Lite**: `herdr plugin install plannotator/herdr-annotate/lite`

**升级**（0.4.0 → 0.9.10 本机实测，2026-11-15）：`herdr plugin update annotate -y`；不带插件 ID 时 `herdr plugin update -y` 升级全部 GitHub 来源插件。输出会打印 `replaces: annotate from github:plannotator/herdr-annotate@7c8f5a177b8285dc56efc471ef04f7ab44a2b4b6`，随后 `Updated annotate from plannotator/herdr-annotate.`。

**安装位置**：新版本落在版本化目录 `~/.config/herdr/plugins/github-installations/annotate-9c299759567c/<序号>/checkout`，旧路径 `~/.config/herdr/plugins/github/annotate-9c299759567c` 不再生效。

**产物来源**：三个 build 步骤里两条负责下载预编译二进制，不做本地编译。

- `scripts/fetch-herdr-annotate.sh` 从 `https://github.com/plannotator/herdr-annotate/releases/download/rust-lite-v0.2.4/herdr-annotate-x86_64-unknown-linux-gnu` 下载，取 `SHA256SUMS` 里同名条目的哈希比对，通过后写成 `bin/herdr-annotate.exe`。平台映射为 Darwin/arm64 → `aarch64-apple-darwin`、Darwin/x86_64 → `x86_64-apple-darwin`、Linux/x86_64 → `x86_64-unknown-linux-gnu`、Linux/aarch64 与 Linux/arm64 → `aarch64-unknown-linux-gnu`。可用 `HERDR_ANNOTATE_BIN` 指向本地构建。
- `scripts/fetch-plannotator-tui.sh` 从 `https://github.com/plannotator/plannotator-tui/releases/download/v0.9.11/plannotator-tui-<target>` 下载并比对 `SHA256SUMS`。Linux/x86_64 在存在 `/lib/ld-musl-x86_64.so.1` 时选 `x86_64-unknown-linux-musl`，否则 `x86_64-unknown-linux-gnu`。可用 `PLANNOTATOR_TUI_BIN` 指向本地二进制。
- 两个脚本都会先实际执行一次已安装二进制来判断 stamp 是否可信；脚本注释写明「插件目录从别的机器同步时会带着那台机器的二进制与 stamp」。
- `plannotator-tui` 下载失败不阻断插件安装：脚本原文说明 `A failed download never fails the plugin install: the TypeScript tools keep working and the review actions explain what to do.`

**0.9.10 清单规模**：11 个 action、3 个 pane（`editor` popup 88×24、`manager` popup 100×30、`doc` overlay）、3 条 build。



### 5.3 必需键绑定 [文档]

```toml
[[keys.command]]
key = "prefix+a"
type = "plugin_action"
command = "annotate.capture"

[[keys.command]]
key = "prefix+shift+a"
type = "plugin_action"
command = "annotate.copy-context"

[[keys.command]]
key = "prefix+ctrl+a"
type = "plugin_action"
command = "annotate.copy-archive"

[[keys.command]]
key = "prefix+m"
type = "plugin_action"
command = "annotate.manage"

# Full 额外:
[[keys.command]]
key = "prefix+o"
type = "plugin_action"
command = "annotate.open"

[[keys.command]]
key = "prefix+shift+o"
type = "plugin_action"
command = "annotate.last"
```

### 5.4 功能 [文档+源码]

| 功能                | 按键             | 说明                     |
| ------------------- | ---------------- | ------------------------ |
| 标注选中终端文本    | `prefix+a`       | 评论弹窗，Ctrl+S 保存    |
| 复制所有标注        | `prefix+shift+a` | Markdown 到剪贴板        |
| 复制并归档          | `prefix+ctrl+a`  | 复制后归档               |
| 管理标注            | `prefix+m`       | 浏览/复制/归档/恢复/删除 |
| 审查文档            | `prefix+o`       | plannotator-tui 打开     |
| 审查 agent 最后回复 | `prefix+shift+o` | 提取最后消息             |

0.9.10 相比 0.4.0 新增四个 action，均无默认键位：

| action | 作用 | 上下文 |
| --- | --- | --- |
| `annotate.last-newest` | 审阅 agent 最新消息，跳过候选选择 | pane |
| `annotate.terminal` | 审阅聚焦 pane 最近终端输出（最后 200 行） | pane |
| `annotate.paste-archive` | 把全部批注粘贴进 agent 输入框但不发送，随后归档 | pane |
| `annotate.send-archive` | 把全部批注作为 agent 下一条消息发送，随后归档 | pane |

`annotate.open`、`gate`、`last`、`last-newest`、`terminal` 的 `platforms` 限定为 `["macos", "linux"]`。

**Ctrl-click Markdown 链接是可选附加插件**。主插件清单注释写明 `Ctrl-click on a file:// Markdown link is not captured here; the opt-in links/ add-on declares that handler`。安装方式为 `herdr plugin install plannotator/herdr-annotate/links`，卸载为 `herdr plugin uninstall annotate-links`；该附加插件没有 build 步骤，也可用 `herdr plugin link "$PWD/links"` 链接。

### 5.5 技术架构 [源码]

- **语言**: Rust (edition 2024, rust-version 1.96)
- **依赖**: chrono, ratatui 0.30, serde, serde_json, uuid, rustix (unix), signal-hook (unix)
- **二进制**: `bin/herdr-annotate.exe`
- **存储**: JSONL (`annotations.jsonl`, `archives.jsonl`) 在 `HERDR_PLUGIN_STATE_DIR`
- **OSC 52**: Herdr 0.9.0+ 转发 pane 输出的 OSC 52 序列
- **Handoff**: `$XDG_RUNTIME_DIR/herdr-annotate-<uid>/selection`，15 秒过期

**配置边界**：`herdr plugin update` 结尾打印的 `Config: ~/.config/herdr/plugins/config/annotate` 是 Herdr 为每个插件预创建的目录。`rust/src/paths.rs` 只读 `HERDR_PLUGIN_STATE_DIR` 与 `HERDR_PLUGIN_ROOT`，不读该目录；批注数据存在 `HERDR_PLUGIN_STATE_DIR` 下的 `annotations.jsonl` 与 `archives.jsonl`。审阅界面的打开方式由清单注释指明归属：`Where it opens (overlay | split | popup) remains the user's choice in plannotator-tui's config file.`

### 5.6 文件结构 [源码]

```
herdr-annotate/
  herdr-plugin.toml       # Full manifest
  lite/
    herdr-plugin.toml     # Lite manifest
  rust/
    Cargo.toml            # Rust 项目
    src/
      main.rs             # 入口
      cli.rs              # 命令分发
      lib.rs              # 模块导出
      editor.rs           # 评论编辑器
      manager.rs          # 标注管理器
      store.rs            # JSONL 存储
      format.rs           # Markdown 导出
      clipboard.rs        # 平台剪贴板
      pane_clipboard.rs   # OSC 52
      handoff.rs          # selection 传递
      herdr.rs            # Herdr CLI 回调
      types.rs            # 数据类型
      paths.rs            # 路径解析
      archive_workflow.rs # 归档工作流
      manager_copy.rs     # 管理器复制
      edit_keys.rs        # 编辑键
      layout.rs           # 布局
      width.rs            # 宽度计算
      termination.rs      # 信号处理
  scripts/
    fetch-herdr-annotate.sh/ps1
    fetch-plannotator-tui.sh/ps1
    stage-local.sh
    lite-regression.py
    smoke.sh
    test-*.sh/ps1
  skills/
    plannotator-tui/SKILL.md
  docs/
    lite-testing.md
    windows-full-acceptance.md
  assets/
  bin/
```

### 5.7 数据类型 [源码]

```rust
// 标注
struct Annotation {
    selected_text: String,
    captured_at: String,
    context: InvocationContext,  // workspace_id, tab_id, pane_id, agent 等
    id: String,
    comment: String,
    created_at: String,
}

// 归档集
struct ArchivedAnnotationSet {
    version: u8,  // = 1
    id: String,
    archived_at: String,
    annotations: Vec<Annotation>,
}

// 调用上下文
struct InvocationContext {
    workspace_id: Option<String>,
    workspace_label: Option<String>,
    tab_id: Option<String>,
    tab_label: Option<String>,
    focused_pane_id: Option<String>,
    focused_pane_cwd: Option<String>,
    focused_pane_agent: Option<String>,
}
```

---

## 6. `plannotator/herdr-plannotator` 仓库

### 6.1 基本信息 [实测]

| 属性              | 值                                         |
| ----------------- | ------------------------------------------ |
| 仓库              | `plannotator/herdr-plannotator`            |
| Stars             | 27（2026-11-15 快照）                      |
| Forks             | 1                                          |
| 最新 commit       | `e10b969ea1655dbfce25d1464eef6f27c790bb79` |
| 插件 ID           | `official.plannotator`                     |
| min_herdr_version | 0.7.5                                      |
| 平台              | linux, macos                               |
| License           | MIT                                        |

### 6.2 依赖 [README]

- Herdr 0.7.5+
- Plannotator（支持外部 presenter）
- `ogulcancelik/herdr-browser`（插件 ID `official.browser`）；该仓库 README 已声明停止维护并推荐改用 `zenbu-labs/terminal-browser`，本插件的 Requirements 仍要求安装并启用 Herdr Browser
- Bun
- Google Chrome / Chromium
- Herdr 的实验性 Kitty graphics（`[experimental] kitty_graphics = true`）


### 6.3 安装 [README]

```bash
herdr plugin install ogulcancelik/herdr-browser --yes
# config.toml: [experimental] kitty_graphics = true
herdr server reload-config

herdr plugin install plannotator/herdr-plannotator --yes
herdr plugin action invoke configure --plugin official.plannotator
herdr plugin log list --plugin official.plannotator --limit 1
herdr plugin action invoke doctor --plugin official.plannotator
```

### 6.4 配置机制 [源码]

修改 `~/.plannotator/config.json`:

```json
{
  "presenter": {
    "command": "/path/to/presenter",
    "when": "herdr"
  }
}
```

- 记录 ownership metadata（`_herdrPlannotator` key）
- unconfigure 恢复之前的 presenter
- `PLANNOTATOR_PRESENTER` 环境变量优先

### 6.5 工作原理 [源码]

1. Plannotator 有页面时，运行 presenter helper，传入 JSON 请求
2. Helper 要求 Herdr 打开 focused、zoomed 的 `official.browser` pane
3. Herdr 返回 pane ID
4. 审查完成后，helper 关闭 pane

### 6.6 Presenter 协议 [源码]

```typescript
// 请求
{ protocol: 1, action: "present", url: string, kind: string }
{ protocol: 1, action: "dismiss", handle: { paneId: string } }

// 响应
{ protocol: 1, ok: true, handle?: { paneId: string } }
{ protocol: 1, ok: false, error: { code, message } }
```

约束：URL 必须 HTTP loopback 无 credentials；kind 匹配 `/^[a-z][a-z0-9-]{0,63}$/`；最大 64 KiB；15 秒 deadline。

### 6.7 文件结构 [源码]

```
herdr-plannotator/
  herdr-plugin.toml       # 插件 manifest
  package.json            # Bun 项目
  bun.lock
  tsconfig.json
  bin/
    herdr-plannotator-present  # presenter 可执行文件
  src/
    actions/
      configure.ts        # 配置 action
      doctor.ts           # 诊断 action
      unconfigure.ts      # 取消配置 action
    browser-pane.ts       # Browser pane 开关
    command.ts            # 命令执行
    configuration.ts      # 配置逻辑
    constants.ts          # 常量
    herdr.ts              # Herdr 运行时解析
    integration-config.ts # 集成配置
    json-file.ts          # JSON 原子读写
    paths.ts              # 路径解析
    plannotator-config.ts # Plannotator presenter 配置
    presenter-protocol.ts # Presenter 协议
    presenter.ts          # Presenter 主逻辑
```

### 6.8 常量 [源码]

```typescript
PLUGIN_ID = "official.plannotator";
BROWSER_PLUGIN_ID = "official.browser";
BROWSER_INITIAL_URL_ENV = "HERDR_BROWSER_INITIAL_URL";
PRESENTER_PROTOCOL = 1;
MIN_HERDR_VERSION = "0.7.5";
INTEGRATION_CONFIG_SCHEMA = 2;
OWNERSHIP_KEY = "_herdrPlannotator";
MAX_PROTOCOL_BYTES = 64 * 1024;
// Timeouts (ms)
HERDR_VERSION_TIMEOUT_MS = 2000;
BROWSER_DISCOVERY_TIMEOUT_MS = 2000;
BROWSER_PANE_COMMAND_TIMEOUT_MS = 3000;
BROWSER_READY_TIMEOUT_MS = 6000;
BROWSER_READY_MATCH_TIMEOUT_MS = 5000;
```

---

## 7. 使用场景速查

| 场景                           | 工具              | 命令                                             |
| ------------------------------ | ----------------- | ------------------------------------------------ |
| 并行运行 agent                 | herdr             | `herdr`                                          |
| 控制其他 agent                 | herdr             | `herdr agent prompt <name> "..." --wait`         |
| 后台运行测试                   | herdr             | `herdr pane run <id> "npm test"` + `wait-output` |
| 审查计划                       | plannotator       | `plannotator review`                             |
| 标注 Markdown                  | plannotator       | `plannotator annotate <file>`                    |
| Herdr 中标注终端               | herdr-annotate    | `prefix+a`                                       |
| Herdr Browser 打开 Plannotator | herdr-plannotator | 配置后自动                                       |
| 导出 Guided Review             | plannotator       | `plannotator guide export`                       |
| 远程访问 Herdr                 | herdr             | `herdr --remote <host>`                          |
| 管理 worktree                  | herdr             | `herdr worktree create --branch feature-x`       |
| 自定义 Herdr 工作流            | herdr plugin      | 写 `herdr-plugin.toml`                           |

## 8. OMP 插件原生依赖与升级故障（2026-09-27 实测）

OMP 插件 `@plannotator/pi-extension` 经 `@plannotator/webtui@0.1.0` 依赖 `node-pty@1.1.0`。node-pty 发布包不含 linux-x64 预编译产物，Linux 下安装脚本需 node-gyp 现场编译；缺失时整个共享 `~/.omp/plugins` node_modules 的安装失败（所有 OMP 插件连坐）。2026-09-27 实测：`bun add -g node-gyp` 后重跑升级即修复，`build/Release/pty.node` 生成；node-gyp 决策常驻全局。机制细节与修复流程详见 [Plannotator OMP 插件运行机制](plannotator-omp-plugin-mechanism.md)。

2026-10-01 又实测到第二类安装故障：未完成的安装把 `~/.omp/plugins/node_modules/` 写成混版（部分文件新版、部分旧版），OMP 会话加载时报 `Export named 'resolveReviewProgress' not found in module ...?mtime=...`，同会话重试无效。修复 = 重跑安装写齐 + 重开会话。症状签名、时间线与取证方法详见 [pi-extension 混版故障](pi-extension-mixed-tree-failure.md)。

---

## Sources

| 来源                       | URL/路径                                                                                                        | 版本/Commit           |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------- |
| herdr CLI                  | `herdr --help`, `herdr <cmd> --help`                                                                            | 0.9.1                 |
| herdr config               | `herdr --default-config`                                                                                        | 0.9.1                 |
| herdr 文档                 | https://herdr.dev/llms.txt                                                                                      | v0.9.1                |
| herdr CLI reference        | https://raw.githubusercontent.com/herdrdev/herdr/v0.9.1/docs/next/website/src/content/docs/cli-reference.mdx    | v0.9.1                |
| herdr config reference     | https://raw.githubusercontent.com/herdrdev/herdr/v0.9.1/docs/next/website/src/data/config-reference.json        | v0.9.1                |
| herdr plugins              | https://raw.githubusercontent.com/herdrdev/herdr/v0.9.1/docs/next/website/src/content/docs/plugins.mdx          | v0.9.1                |
| herdr marketplace          | https://raw.githubusercontent.com/herdrdev/herdr/v0.9.1/docs/next/website/src/content/docs/marketplace.mdx      | v0.9.1                |
| herdr socket API           | https://raw.githubusercontent.com/herdrdev/herdr/v0.9.1/docs/next/website/src/content/docs/socket-api.mdx       | v0.9.1                |
| herdr integrations         | https://raw.githubusercontent.com/herdrdev/herdr/v0.9.1/docs/next/website/src/content/docs/integrations.mdx     | v0.9.1                |
| herdr agents               | https://raw.githubusercontent.com/herdrdev/herdr/v0.9.1/docs/next/website/src/content/docs/agents.mdx           | v0.9.1                |
| herdr agent automation     | https://raw.githubusercontent.com/herdrdev/herdr/v0.9.1/docs/next/website/src/content/docs/agent-automation.mdx | v0.9.1                |
| herdr agent guide          | https://herdr.dev/agent-guide.md                                                                                | latest                |
| plannotator CLI help       | `plannotator --help`, `plannotator <cmd> --help`                                                                | 0.27.15（本页命令面均采自该版本调查） |
| plannotator CLI version    | `plannotator --version`                                                                                         | 0.27.21（2026-09-27 本机实测；命令面未重验） |
| plannotator source         | https://github.com/backnotprop/plannotator                                                                      | commit `2a51b26e1bfa` |
| plannotator hooks          | https://github.com/backnotprop/plannotator/blob/master/apps/hook/hooks/hooks.json                               | latest                |
| plannotator server         | https://github.com/backnotprop/plannotator/blob/master/apps/hook/server/index.ts                                | latest                |
| herdr-annotate             | https://github.com/plannotator/herdr-annotate                                                                   | commit `7c8f5a177b82` |
| herdr-annotate README      | https://github.com/plannotator/herdr-annotate/blob/master/README.md                                             | latest                |
| herdr-annotate manifest    | https://github.com/plannotator/herdr-annotate/blob/master/herdr-plugin.toml                                     | latest                |
| herdr-annotate rust        | https://github.com/plannotator/herdr-annotate/tree/master/rust/src                                              | latest                |
| herdr-plannotator          | https://github.com/plannotator/herdr-plannotator                                                                | commit `e10b969ea165` |
| herdr-plannotator README   | https://github.com/plannotator/herdr-plannotator/blob/master/README.md                                          | latest                |
| herdr-plannotator manifest | https://github.com/plannotator/herdr-plannotator/blob/master/herdr-plugin.toml                                  | latest                |
| herdr-plannotator src      | https://github.com/plannotator/herdr-plannotator/tree/master/src                                                | latest                |
| GitHub plugin search       | `gh search repos "herdr-plugin"`                                                                                | 2026-09-17            |

---

## 9. Plannotator 0.28.12 新增机制（2026-10-11 实测）

`@plannotator/pi-extension` 0.28.12 起新增 agent 工具注册与配置扩展，内容独立成文：

- **agent 工具**：插件用 `pi.registerTool` 注册 `plannotator` 工具，开关链为 `PLANNOTATOR_AGENT_TOOL` env → `config.agentTool` → 主机默认值（Pi 默认关）。开启后 agent 可直接调工具开标注/审查。
- **Quick Labels**：一键标注标签存浏览器 cookie（跨随机端口会话持久），Settings → Labels 可自定义 emoji/文字/颜色/tip/排序/增删；快速栏的 👍 "Looks good" 是硬编码例外，不可配置。

> **Status: Outdated** (2026-12-27)
> v0.29.56 的优先级为 config.json 的 `quickLabels` → 浏览器 cookie → 默认值；标签数量不再限制为 12 个，前 10 个有数字快捷键。详见 [Plannotator agent tool 注入与 Quick Labels 机制](plannotator-agent-tool-and-quick-labels.md)。

- **config.json 全键清单**：38 个顶层配置键分组全录；`~/.plannotator/config.json` 已作为受保护条目纳入 agc 仓库 manifest 跟踪。

详见 [Plannotator agent tool 注入与 Quick Labels 机制](plannotator-agent-tool-and-quick-labels.md)。

## 10. Herdr 图像协议：Kitty graphics only

0.9.2 删除了私有 pane graphics API（§1.14），应用直接写标准 Kitty graphics，herdr 原生渲染。0.9.5 当前 `terminal.kitty_graphics` 配置项只启用 Kitty graphics protocol；SIXEL 渲染或传递不受支持，两个相关 issue（#3030、#4330）均关闭为 NOT_PLANNED。维护者说明 Herdr 解析 pane 输出并重新绘制，外部终端的 SIXEL 能力不会透传；增加 SIXEL 属于新增协议支持。这意味着 SIXEL-only 外部终端（如 ttyd 1.7.7 前端）与 Herdr 组合时，pane 内图像无法显示。详见 [终端图像协议支持矩阵](../terminal-graphics/terminal-image-protocol-matrix.md)。

## See Also
- [Herdr App、herdr-core 与手机](herdr-app-core-mobile.md)

- [浏览器终端链路的剪贴板路径](../terminal-multiplexers/browser-terminal-clipboard-paths.md)
- [终端图像协议支持矩阵](../terminal-graphics/terminal-image-protocol-matrix.md)
