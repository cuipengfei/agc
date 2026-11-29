# OMP 18.20.3 → 19.3.0 配置增量与本机应用

> Source: 本机 `.agents/skills/info-tracker/state/runs/20261129T035458.844776Z.json` 运行记录；`@oh-my-pi/pi-coding-agent` 19.3.0 安装目录内的 `CHANGELOG.md` 版本段落；`.agents/skills/omp-configs/cache/settings-before.c0byd5.json`（18.20.3，625 键）与 `settings.json`（19.3.0，659 键）快照对比；`bun .agents/skills/omp-configs/scripts/dump-settings.mjs` 执行输出；`Settings.loadReadOnly` 在最终配置上的哨兵执行结果
> Collected: 2026-11-29
> Published: Unknown

## 追踪窗口

info-tracker 上次完整运行 2026-11-15 16:22 UTC，本次运行 2026-11-29 03:54 UTC。四类来源状态均为 `ok`。按发布时间计算期间共 119 个 release，其中 OMP 正式版 12 个：

- v18.20.3
- v18.21.0
- v18.22.0
- v18.22.1
- v18.22.2
- v19.0.0
- v19.0.1
- v19.1.0
- v19.1.1
- v19.2.0
- v19.2.1
- v19.3.0

追踪器本次返回 118 条；v18.20.3 在运行前已进入本机缓存，未出现在变化数组。CHANGELOG 对应版本段落的发布日期：18.20.3 为 2026-11-16，18.21.0 为 2026-11-16，18.22.0 为 2026-11-16，18.22.1 为 2026-11-17，18.22.2 为 2026-11-18，19.0.0 为 2026-11-18，19.0.1 为 2026-11-19，19.1.0 为 2026-11-21，19.1.1 为 2026-11-23，19.2.0 为 2026-11-25，19.2.1 为 2026-11-25，19.3.0 为 2026-11-28。

## 键集合变化

18.20.3 快照 625 键，19.3.0 快照 659 键。新增 52 键，移除 18 键。

## 新增键的版本归属与作用

下表按 CHANGELOG 明示的版本段落分组；`作用` 一列取自同段落原文，未逐字点名版本的键单列在最后。

### 18.21.0

| 键 | 作用 |
|---|---|
| `task.agentPrewalkAuto` | 按子 Agent 名配置自动 prewalk 交接 |
| `tui.renderEmbeds` | 控制 `<img>` 与 `<iframe>` 的行内嵌入渲染 |

### 18.22.0

| 键 | 作用 |
|---|---|
| `disassembler.backend` | 选择二进制分析后端（`auto` / `ghidra` / `ida` / `binja` / `none`） |
| `disassembler.maxOpen` | 每个项目同时打开的分析库上限 |
| `disassembler.idleCloseSec` | 无引用分析库的空闲关闭秒数 |

同版本段落原文：`Moved binary analysis from the standalone \`ida\` and \`ghidra\` tools into the backend-neutral \`dsm\` namespace`。

### 18.22.1

| 键 | 作用 |
|---|---|
| `live.endpoint` | 实时语音服务端基础 URL |
| `live.apiKey` | 只发给 `live.endpoint` 的 Bearer 密钥 |
| `providers.webKeyless` | 是否允许免密钥网页搜索与读取服务 |

### 18.22.2

没有新增或移除配置键。版本段落包含多项修复，覆盖计算机 `setValue` 数字写入、浏览器原生窗口报告、Kiro 内置 provider 与 `/login kiro`、`/usage` 显示 Kiro 额度、prompt history 后台写盘、大目录模型合并分片、无头浏览器关闭、Exa/Firecrawl 凭据失败改为报错、eval 拒绝 `yield`、`/commit` 在合并期间拒绝提交、`rg --glob` 带斜杠、Linux 语言服务器 inotify 监视范围、`/restart` 经原启动器 re-exec，以及 Ghidra 分析 Mach-O 的 Objective-C 消息结果与 arm64 retain 寄存器数据流。

### 19.0.0

| 键 | 作用 |
|---|---|
| `mcp.builtinTransforms` | 跳过已被内置工具替代的 MCP server |
| `mcp.evalNamespaces` | 把 MCP server 挂载为 eval 命名空间 |
| `task.crossInstance` | 跨 OMP 实例发现与通信 |
| `providers.cacheWarmingStrategy` | 长工具调用期间续期与桥接压缩的取舍 |
| `providers.cacheWarmingCompactPercent` | 桥接压缩门槛的窗口百分比 |
| `providers.cacheWarmingCompactTokens` | 桥接压缩门槛的 token 上限 |

同版本段落原文：`createAgentSession.cacheWarming now accepts the mode cap "off", "streaming", or "idle"; the lower of this value and providers.cacheWarming applies`；`Improved cache warming for Anthropic-compatible providers with no-output prewarming`。

### 19.1.0

| 键 | 作用 |
|---|---|
| `binja.installDir` | Binary Ninja 安装目录 |
| `binja.python` | 加载 Binary Ninja API 的 Python 路径 |
| `mcp.shared` | 跨实例共享 MCP server 进程 |
| `mcp.idleStopMinutes` | 共享 MCP server 的空闲停止分钟数 |
| `pty.notify` | 交互式等待输入时发送通知 |
| `tools.commands` | 低频工具挂载为 bash 内置命令 |
| `tools.commandDocs` | 命令文档的注入档位 |
| `tools.commandInline` | 额外内联文档的 glob 列表 |
| `tools.commandNotices` | 命令挂载提示行的显示开关 |
| `edit.magic.model` | magic 编辑模式执行修改的模型或角色 |

同版本段落原文：`Renamed the \`tools.xdev\`, \`tools.xdevDocs\`, \`tools.xdevInlineDevices\` and \`tools.xdevNotices\` settings to \`tools.commands\`, \`tools.commandDocs\`, \`tools.commandInline\` and \`tools.commandNotices\``；`Added the \`magic\` edit mode, which accepts Markdown bulleted change descriptions grouped under \`# path\` headings and uses a configurable fast model or role`；`Added Binary Ninja as a disassembler backend ... configure its installation with ...`。

### 19.1.1

| 键 | 作用 |
|---|---|
| `computer.takeover` | 桌面自动化何时接管前台焦点 |
| `todo.backend` | Todo 列表的镜像后端 |

### 19.2.0

| 键 | 作用 |
|---|---|
| `tui.vimStartMode` | Vim 输入的起始模式 |
| `tui.vimShowCommand` | 状态栏显示组合命令前缀 |
| `tui.vimYankToClipboard` | 普通 `y` 是否同步到系统剪贴板 |

### 19.2.1

| 键 | 作用 |
|---|---|
| `bash.reapBackground` | 回合停止时提醒并清理未登记的后台进程 |

同版本段落原文：`Bash now reports background processes still running when a turn stops and cleans up unregistered \`&\` jobs at session exit`。

### 19.3.0

| 键 | 作用 |
|---|---|
| `auth.encrypt` | 用 OS 凭据保险箱中的主密钥加密凭据库 |
| `codexResets.expirySalvage` | 即将过期的 Codex 重置券是否提前兑付 |
| `compaction.summaryMaxTokens` | 摘要压缩的输出预算 |
| `display.toolActivity` | 工具调用在对话流的展示档位 |
| `find.timeoutMs` | 单次 `find` 的挂钟上限 |
| `git.childRepoDiscovery` | 非 Git 目录启动时采纳唯一子仓库 |
| `gitlab.enabled` | 挂载内置 `gitlab` 工具 |
| `images.questionRouting` | 图片提问的作答模型 |
| `speech.cloud` | 云端或本地语音合成 |
| `startup.modelScopeNotice` | 启动时显示模型范围提示 |
| `tui.screen` | 普通终端的内联或全屏渲染 |
| `tui.showLinkUrl` | 命名链接后是否打印 URL |
| `wait.idleTimeout` | `wait` 的空闲返回时长 |

同版本段落原文：`Opt in to fullscreen with \`tui.screen: fullscreen\` for scrollback search, prompt navigation, and text selection`；`\`tui.showLinkUrl\` can hide the printed URL after a named terminal hyperlink`；`Encrypt stored credentials with \`auth.encrypt\` or \`OMP_AUTH_ENCRYPT\`, using the OS credential vault where available`；`Set the compaction summary budget with \`compaction.summaryMaxTokens\`, the \`find\` deadline with \`find.timeoutMs\`, and the \`wait\` deadline with \`wait.idleTimeout\``；`\`codexResets.expirySalvage\` controls early redemption of expiring Codex resets`；`Disable automatic adoption of a lone child checkout with \`git.childRepoDiscovery\``；`The opt-in \`gitlab\` tool covers projects, files, issues, merge requests, discussions, search, worktrees, and CI`；`Keep image questions on the active model with \`images.questionRouting: active\``；`configure speech output formats with \`models.yml\` \`voice\` and \`speechFormats\`, and cloud playback with \`speech.cloud\``；`Replace \`display.hideToolActivity\` with \`display.toolActivity\`, which supports \`detailed\`, \`concise\`, and \`hidden\``；`Tool-mount and model-scope notices are off by default; restore them with \`tools.commandNotices\` and \`startup.modelScopeNotice\``。

### CHANGELOG 未逐字点名、仅由快照差异确认的 9 个键

```
compaction.handoffTimeoutSeconds
ghidra.installDir
ghidra.python
tier.devin
tui.copyOnSelect
tui.exitTranscript
tui.fullscreenMouse
tui.scrollbar
tui.wheelLines
```

这 9 个键在 18.20.3 快照中不存在、在 19.3.0 快照中存在，但 CHANGELOG 全文没有出现它们的字面名称。其中 5 个 `tui.*` 与全屏模式配套，`ghidra.*` 与 `disassembler` 配套（18.22.0 段落），其余无法从 CHANGELOG 判定具体版本。精确引入版本未核实。

## 移除键的版本归属

| 版本 | 移除键 | 段落原文要点 |
|---|---|---|
| 18.22.0 | `ida.enabled`、`ida.idleCloseSec`、`ida.maxOpen` | 二进制分析迁入 `dsm` 命名空间 |
| 19.1.0 | `tools.xdev`、`tools.xdevDocs`、`tools.xdevInlineDevices`、`tools.xdevNotices`、`tui.completeScrollback` | 改名为 `tools.commands` 四键；对话行始终写入回滚区 |
| 19.1.1 | `computer.backgroundFallback` | 由 `computer.takeover` 取代 |
| 19.3.0 | `display.hideToolActivity`、`tools.speculativeExecution.enabled`、`tools.speculativeExecution.maxInFlight` | `display.toolActivity` 取代；投机读取移除 |

CHANGELOG 未逐字点名、仅由快照差异确认的 6 个移除键：

```
commands.enableClaudeUser
commands.enableOpencodeUser
enabledProviders
providers.antigravityEndpoint
skills.enableClaudeUser
skills.enableCodexUser
```

19.3.0 Breaking Changes 段落原文：`omp no longer imports other agents’ user configuration automatically`。

## 本机应用

`~/.omp/agent/config.yml` 写入 5 项。`默认` 是 19.3.0 schema 的默认值，`改前` 是本机修改前的有效值。

| 键 | 默认 | 改前 | 写入 | 状态 |
|---|---|---|---|---|
| `mnemopi.recallRelevance` | `off` | `auto` | `"on"` | customized |
| `tui.screen` | `inline` | `inline`（未设置） | `fullscreen` | customized |
| `find.timeoutMs` | `20000` | `20000`（未设置） | `45000` | customized |
| `tui.colorfulMarkdown` | `true` | `true`（未设置） | `true` | default-explicit |
| `tui.showLinkUrl` | `true` | `true`（未设置） | `true` | default-explicit |

删除的 8 个本机残留废弃键：

```
skills.enableCodexUser
skills.enableClaudeUser
commands.enableClaudeUser
commands.enableOpencodeUser
providers.antigravityEndpoint
tools.speculativeExecution.enabled
tools.speculativeExecution.maxInFlight
tui.completeScrollback
```

## 应用后的三态分布

659 键中：未设置 207、显式默认 330、自定义 122。

`dump-settings.mjs` 重采快照后按 `status` 字段统计得到该分布，与 `counts` 字段的 `effectiveDefault: 537`、`customized: 122` 一致。

## 最终状态的哨兵验证

在最终文件上执行 `Settings.loadReadOnly({ agentDir: "/home/cpf/.omp/agent", cwd: "/tmp" })`：

- 加载 0 警告、0 错误
- `modelRoles` 16 项
- `enabledModels` 13 项
- `tools.approval` 2 项：`security_scan: prompt`、`mcp__context_mode_ctx_fetch_and_index: deny`
- `mnemopi.recallRelevance` 有效值 `"on"`，configured true
- `tui.screen` 有效值 `fullscreen`，configured true
- `find.timeoutMs` 有效值 `45000`，configured true
- `tui.colorfulMarkdown` 有效值 `true`，configured true
- `tui.showLinkUrl` 有效值 `true`，configured true
- `tui.vimShowCommand`、`git.childRepoDiscovery`、`bash.reapBackground`、`codexResets.expirySalvage` 有效值均为 `true`，configured false（未设置，取默认）

`python3 -c "import yaml; yaml.safe_load(...)"` 解析通过。备份文件 `~/.omp/agent/config.yml.bak-20261129-223423`。

## 过程边界

批注定位歧义导致本机配置经历一次扩大写入：把 `true → true（未设置）` 这条批注当成同文本全部 6 个键的指令，写入 `tui.vimShowCommand`、`tui.colorfulMarkdown`、`tui.showLinkUrl`、`git.childRepoDiscovery`、`bash.reapBackground`、`codexResets.expirySalvage`。用户质疑后撤回其中 5 个，只留 `tui.vimShowCommand`；用户随后确认需要 `tui.colorfulMarkdown` 与 `tui.showLinkUrl`，最后否定 `tui.vimShowCommand`。最终保留上表 5 项。
