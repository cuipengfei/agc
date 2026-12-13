# OMP 命令的等价与不等价

> Sources: `@oh-my-pi/pi-coding-agent` 19.6.0 随包源码直读（2026-12-13）
> Raw: [OMP 19.6.0 命令语义与等价关系源码取证](../../raw/omp-tips/2026-12-13-omp-command-semantics-source-audit.md)
> Updated: 2026-12-13

## 这篇讲什么

四组看起来能互替、实际边界不同的命令：`/fast` 家族、`/branch` 与双击 Esc、`/fresh` 与 `/retry` 与 `F5`、`/queue` 与直接回车。另附 `/dirs` 与「模型本来就能读任意路径」的区别。

## `/fast`、`/ultrafast`、`/slow`：档位不是模型

三个命令都只改 Provider 服务档位，不换模型、不改采样。

| 命令 | 对应档位 | 可用范围 |
|---|---|---|
| `/fast` | `priority` | OpenAI、Anthropic、Google（Gemini API 与 Vertex）、Devin |
| `/ultrafast` | `ultrafast` | OpenAI 原生；在仅支持 `priority` 的模型上回退 Fast 并提示 |
| `/slow` | OpenAI/Google 的 `flex`；Anthropic 订阅低优先级 | 按 family 判定 |

旧写法 `/fast ultra` 等价于启用 Ultrafast。单次请求也可在 `/switch` 或 `/model` 的 `:speed` 后缀里覆盖。不支持时命令直接报 `<tier> is unavailable for <model>.`，不会静默降级到别的模型。

`priority` 档的实际计费单价未在源码中体现，需要按各家定价核对。

## `/branch` 与双击 Esc

默认配置下两者打开同一个回溯选择器，但触发条件不同：

| 入口 | 条件 | 结果 |
|---|---|---|
| `/branch`（别名 `/rewind`） | 无条件 | 打开 transcript rewind 选择器，选定消息后从该点分叉并保留旧路径 |
| 双击 Esc | 主会话、编辑器为空、无流式输出、无 bash/eval 运行、无待处理 ask | 按 `doubleEscapeAction` 执行 |

`doubleEscapeAction` 是枚举，取值 `rewind`（默认，等价 `/branch`）、`tree`（打开 `/tree`）、`none`（关闭）。聚焦子代理时双击 Esc 不触发回溯。旧值 `branch` 读取时迁移为 `rewind`。

## `/fresh`、`/retry`、`F5`

| 操作 | 动作 | 重发消息 | 条件 |
|---|---|---|---|
| `/fresh` | 关闭 Provider 服务端会话状态、轮换服务端 session id、失效推测 | 否 | 流式期间禁用 |
| `/retry` | 重跑上一轮失败的 agent turn | 是 | 流式期间提示等待 |
| `F5` / `Alt+R` | 有在途请求时按 stream stall 中断并触发自动重试；否则调用 `retry()` | 是 | 任何时候 |

`/fresh` 只解决服务端状态污染，不解决「上一轮失败」；`F5` 与 `/retry` 在空闲时等价，差别是 `F5` 还能踢断卡住的在途请求。

## `/queue` 与直接回车

| 入口 | 队列类型 | 生效时机 |
|---|---|---|
| 直接回车（流式期间） | `steer` | 下一次工具边界注入当前轮 |
| `/queue`、`Ctrl+Enter`、`Ctrl+Q` | `followUp` | 当前轮结束、agent 让出后作为下一轮输入 |

空闲时两者都立刻开始新一轮。想中途纠偏用直接回车，想排下一件事用 `/queue`。

## `/dirs` 与工具权限

模型对任意绝对路径本来就有读权限，`/add-dir` 的增量不在权限，而在工作区声明：

- 额外目录写入会话工作区模型（`cwd` 首位，其余有序去重），并立即 `refreshBaseSystemPrompt()`，让系统提示明确这些根存在。
- 目录列表随会话持久化，并在未指定独立 worktree 时透传给子代理。
- `/remove-dir` 移除除 `cwd` 外的根；`/dirs` 用来核对当前生效的根列表。

## 证据边界

以上结论来自 19.6.0 源码直读，未在 TUI 中逐项实操。`/fast` 系命令的计费影响与 `workflowz` 注入体量未在本轮量化。

## See Also

- [OMP 会话内导航：/branch 与 /tree](branch-vs-tree-navigation.md) — 选择器内部条目、过滤档位与摘要条件
- [OMP 内置 slash 命令全表](builtin-slash-commands.md) — 95 条命令的模块计数与子命令
- [OMP 配置语义手册](../omp-config/config-semantics.md) — `streamingAbort`、双击 Escape 与审批边界
- [OMP 快捷键与 `@` 引用面](../omp-config/keybindings-and-mentions.md) — `app.retry` 等默认绑定
