# OMP 工具表面可见性：三种入口、配置组合与中途开启边界

> Sources: 本机安装包 `@oh-my-pi/pi-coding-agent` 19.4.9 源码直读与本机配置活体实测, 2026-12-08
> Raw: [OMP 工具表面可见性：三种入口、配置组合与中途开启边界](../../raw/omp-tools/2026-12-08-tool-surface-visibility-matrix.md); [设置门控工具热更新与配置写入归一化](../../raw/omp-config/2026-12-08-settings-gated-tools-live-reconcile.md)
> Updated: 2026-12-08

## 三种工具入口

OMP 把已启用工具以三种呈现方式交给模型，参数校验、审批和执行仍由 OMP 统一处理：

| 入口 | 模型收到什么 | 模型怎样调用 |
|---|---|---|
| **原生工具（顶层）** | 请求体中的工具 schema（含名称与参数结构） | 直接发出 `toolCall` |
| **Bash 工具命令** | 系统提示中的 `# Tool Commands` 目录或参数帮助 | 通过 `bash` 运行 `<tool-name> ...`，按需先跑 `<tool-name> --help` |
| **eval 命名空间** | `eval` 可用全局对象名、用途提示与 `help://eval/<name>` 入口 | 先 `read` `help://eval/<name>`，再在 `eval` 中调用对象方法 |

## 恒定顶层例外与迁移边界

开启 `tools.commands: true` 并不把所有工具降级为 Bash 命令，`tools/tool-commands.ts` 规定了两类恒定顶层例外：

- **`TOOL_COMMAND_TRANSPORT_TOOLS`**：`bash` 自身永远留在顶层，否则所有挂载命令都会失去执行通道。
- **`TOOL_COMMAND_KEEP_TOP_LEVEL`**：`todo`、`yield`、`ask`、`grep`、`web_search` 五个可发现内建工具始终留在顶层。

其余可发现工具（`loadMode === "discoverable"` 且名称符合命令词规则）在建会初期、且 `bash` 可用、且未被显式请求固定顶层时，才会挂载为 Bash 命令；`essential` 工具不参与挂载。

## `tools.commands` 与 `tools.commandDocs` 组合

在 `mcp.evalNamespaces: false`、`bash` 可用且使用默认系统模板时，六种组合对**可挂载工具**的表现如下：

| `tools.commands` | `tools.commandDocs` | 模型视角的工具可见性 | 首次使用需要什么 |
|---|---|---|---|
| `false` | `catalog` / `builtins` / `inline` | 已启用工具直接作为原生工具，三档文档策略不参与 | 直接按原生 schema 调用 |
| `true` | `catalog`（默认） | 系统提示列出命令名称与简短摘要，提示 `Run <tool-name> --help before first use.` | 先运行 `<tool-name> --help` |
| `true` | `builtins` | 挂载的 OMP 内建工具尽量内联帮助；MCP 与扩展工具主要列目录 | 内建可直接调用；其余先跑 `--help` |
| `true` | `inline` | 所有挂载工具尝试内联帮助；超出预算的退回目录 | 预算内可直接调用；其余先跑 `--help` |

帮助内联受三个字符预算约束：`TOOL_COMMAND_DOCS_TOTAL_BUDGET = 48_000`、`TOOL_COMMAND_DOCS_PER_TOOL_CAP = 10_000`；外部挂载工具描述在目录/内联中截断到 `TOOL_COMMAND_EXTERNAL_DESCRIPTION_CAP = 200` 字符，完整文本仍可通过 `--help` 获取。

## 相关配置项与全量 12 种入口组合

### `tools.commandInline`（默认 `[]`）

字符串数组（glob 模式）。只在 `tools.commands: true` 且 `tools.commandDocs: "builtins"` 时生效，把名称匹配的动态命令（如 `mcp__context_mode_*`）一并纳入内联帮助范围；`catalog` 忽略它，`inline` 已尝试内联全部命令。

### `mcp.evalNamespaces`（默认 `false`）

开启且 `eval` 活跃时，所有带 MCP 路由的工具（`isEvalNamespaceTool`）在命令分区之前先被抽离到 `eval` 命名空间，优先级高于原生工具与 Bash 命令：

| `mcp.evalNamespaces` | `tools.commands` | MCP 工具入口 | 其他可挂载工具入口 |
|---|---|---|---|
| `false` | `false` | 原生工具 | 原生工具 |
| `false` | `true` | Bash 命令（受 `commandDocs` / `commandInline` 控制） | Bash 命令（受 `commandDocs` / `commandInline` 控制） |
| `true` | `false` | `eval` 对象方法（`help://eval/<name>`） | 原生工具 |
| `true` | `true` | `eval` 对象方法（`help://eval/<name>`） | Bash 命令（受 `commandDocs` / `commandInline` 控制） |

与 `tools.commandDocs` 组合起来构成全部 12 种呈现组合。注意开启 `mcp.evalNamespaces: true` 后，`tools.commandDocs` 与 `tools.commandInline` 不再管理 MCP 方法的文档。

### `tools.commandNotices`（默认 `false`）

只控制是否在终端 UI 显示挂载/卸载提示（`startup.quiet` 开启时同样静默）。模型侧所需的目录与隐藏变更通知另行处理，因此该开关不改变任何组合下的模型工具可见性。

### `inlineToolDescriptors`（默认 `"auto"`）

独立维度，控制**顶层原生工具**的描述文字放在系统提示（`"on"`）还是工具 schema（`"off"`），`"auto"` 对 Gemini 开启、对其余模型关闭。即使 `tools.commands: true`，仍留在顶层的核心工具也受它影响。

## 中途热开启与新建会话的差异

`tools.commands` 属于 `cfgSessionToolGates`（`sdk.ts:4453-4463`），在运行中会话里修改配置文件后，会经配置文件轮询与 `reconcileBuiltinTools` 热更新：

- **热开启 `tools.commands` 不重分已激活工具**：`syncToolCommandState` 调用 `createToolCommandState(toolSession, toolRegistry, builtInRegistryToolNames)` 时第四参数 `mountedNames` 默认为空集合；随后 `reconcileBuiltinTools` 仅按当前已启用名单重新应用，不会把已激活的可发现工具重新移入 `mountedNames`。新建会话才会走建会初期分区（`sdk.ts:5093-5115`）。
- **`mcp.evalNamespaces` 立即生效**：`getEvalPreludes()` 在每次构建 prompt 时按当前设置与活跃注册表动态计算。

### 本机实测（19.4.9，2026-12-08）

将本机 `tools.commands` 设为 `true`、`mcp.evalNamespaces` 设为 `true`（保留 `commandDocs: inline`、`commandInline: []`、`commandNotices: true`、`inlineToolDescriptors: "on"`）后：

- 配置加载器在 `/tmp` 与本仓两个工作目录均返回预期六项值；`cfg://tools/commands` 与 `cfg://mcp/evalNamespaces` 均返回 `true`。
- 内嵌 Bash 可用（`echo hello` 输出 `hello`，`BASH_VERSION` 为 `5.3.0(1)-release`，尽管登录 shell 为 `/usr/bin/zsh`）；特殊命令 `resolve --help` 正常返回帮助。
- `read help://eval/codegraph` 返回命名空间文档，`eval` 中 `codegraph.explore` 为 `function`、`context7` 导出 `query_docs` 与 `resolve_library_id`。
- 已激活的可发现工具 `lsp` 仍保持直接工具调用（`lsp` `status` 成功），而 bash 中 `lsp --help` 返回 `command not found`（退出码 127），印证中途热开启不重分已激活的可发现工具。

## 证据边界

- 未另起全新会话实测全部可发现工具在建会初期迁移为命令的完整清单。
- 未实测命名空间 `usage hint` 尚未生成时的空摘要表现，也未逐一实测各组合对提供商 `cached_tokens` 的影响。

## See Also

- [OMP 配置语义手册](../omp-config/config-semantics.md) — `tools.commands` 四键与 `inlineToolDescriptors`、`reconcileBuiltinTools` 热更新
- [OMP 19.1.1–19.0.1 配置项增量](../omp-config/release-config-changes-19-1-1-to-19-0-1.md) — v19.1.0 引入 `tools.commands` 四键取代 `xd://`
- [OMP Hooks vs Extensions](../omp-extensibility/hooks-vs-extensions.md) — 扩展工具注册与 `loadMode` 边界
- [OMP xd:// 虚拟协议全集与选择性提交 ChangeJournal](xd-protocol-and-selective-commit-journal.md) — 旧 `tools.xdev` 历史形态
