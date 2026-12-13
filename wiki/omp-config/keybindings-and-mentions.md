# OMP 快捷键与 `@` 引用面

> Sources: `@oh-my-pi/pi-coding-agent` 19.6.0 随包源码直读与 `omp-configs` 抽取（2026-12-13）
> Raw: [OMP 19.6.0 七面交互清单实际抽取](../../raw/omp-config/2026-12-13-omp-interaction-surfaces-inventory.md); [OMP `omp-configs` 七面交互清单改造取证](../../raw/omp-config/2026-12-13-omp-configs-seven-surfaces-upgrade.md)
> Updated: 2026-12-13

## 这篇讲什么

OMP 的两类输入入口：`app.*` / `tui.*` 快捷键，以及在输入框敲 `@` 触发的引用命名空间。两者都不在配置键清单的语义范围内，却决定日常操作路径。

## 快捷键：两个作用域

默认绑定共 102 项，分两层：

| 层 | 数量 | 管什么 |
|---|---:|---|
| `app.*` | 68 | 应用功能与视图：中断、批准、切模型、thinking 档、Agent Hub、转录翻页与搜索、`/resume` 列表、`/tree` 分支图、语音输入 |
| `tui.*` | 34 | 输入框与通用选择列表：光标、删词删行、撤销重做、剪贴环、换行提交、补全、列表翻页 |

本机 `~/.omp/agent/keybindings.json` 当前自定义数为 0，`keybindingsCustomized = 0`。

102 项里有 16 项默认未绑键，集中在会话开新/恢复/分叉/树视图、语音录音开关、全屏转录选区扩展与分支跳转：`app.session.fork`、`app.session.new`、`app.session.resume`、`app.session.tree`、`app.stt.toggle`、`app.transcript.clearSelection`、`app.transcript.halfPageDown`、`app.transcript.halfPageUp`、`app.transcript.selectDown`、`app.transcript.selectLeft`、`app.transcript.selectLineEnd`、`app.transcript.selectLineStart`、`app.transcript.selectRight`、`app.transcript.selectUp`、`app.tree.nextBranch`、`app.tree.previousBranch`。这些动作要自定义绑定后才可用。

少数动作有双绑定或三绑定，例如 `app.approval.approve` = `ctrl+enter,ctrl+q`，`app.retry` = `f5,alt+r`，`app.transcript.copySelection` = `alt+c,ctrl+shift+c,super+c`。

### 三态与只读探测

`dump-settings.mjs` 按 `unset` / `default-explicit` / `customized` 记录每个动作，与配置键同一套三态模型。读取用户覆盖时调用 `loadKeybindingsFile(path)` 且不传写回路径；源码中写盘只在 `writeBackPath !== undefined` 分支执行，因此探测不会改写 `~/.omp/agent`。

## `@` 引用：7 个 scope + 2 个 prelude

共 9 项。scope 决定能引用什么，prelude 决定临时打开哪个 eval 能力：

| 触发 | 类型 | 指向 | 关联设置 |
|---|---|---|---|
| `@` | scope | 工作区文件与目录 | - |
| `@m:` | scope | 模型与 provider | - |
| `@chat:` | scope | 当前对话中的消息与上下文 | - |
| `@git:` | scope | Git 提交、分支、diff | - |
| `@int:` | scope | 已连接 MCP 资源与内置 prelude | - |
| `@ssh:` | scope | 已登记的 SSH 主机与远程路径 | - |
| `@s:` | scope | 已保存的密钥与凭据 | - |
| `@browser` | prelude | 脚本化浏览器自动化 | `browser.enabled` |
| `@computer` | prelude | 本机截图、输入与无障碍操作 | `computer.enabled` |

两个 prelude 都挂在 `@int:` 命名空间下，引用时按会话级临时覆盖打开对应设置，不写回全局配置。`scope:integrations` 只承接 MCP 资源与 prelude，GitHub issue/PR 属于 `issue://`、`pr://` 与 `@git:`，不要混用。

## 维护含义

- 快捷键与引用都是升级时容易静默变化的面：新增动作可能默认未绑键，新增 scope 可能改变 `@int:` 的构成。两者都已进入 `omp-configs` 的第一档门禁，缺中文说明时脚本直接失败。
- 引用面的 `settingId` 让 prelude 与开关对应关系可被脚本核对，避免文档写「需手动开启」而实际已有会话级覆盖。

## See Also

- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md) — 95 条命令的模块计数与子命令
- [OMP 工作模式与 Magic Keywords](../omp-modes/modes-and-magic-keywords.md) — 五个魔法词与开关键
- [OMP 内建工具全集、会话暴露边界与内部地址空间](../omp-tools/builtin-tools-and-internal-urls.md) — `vault://`、`omp://` 等协议
