# Tern 开源版功能全景与界面布局图谱

> Sources: `https://github.com/stencil-hq/tern`（`main` 分支 commit `8055aad39be577abc82a0d5f1499d32e30988629`，`CHANGELOG.md` 含 `1.0.3`），2026-12-23；本机 `tern 1.0.2 (2d7f515)` 与仓内 `herdr/config.toml` 对照，2026-12-23；本机 1.0.3 CSS 插件实测与 GitHub issue #591，2026-12-24
> Raw: [Tern 开源仓库（main 8055aad / 1.0.3）功能、配置、概念与 UI 布局源码摘录](../../raw/tern/2026-12-23-tern-open-source-features-configs-concepts-layouts.md); [Tern 双轴导航 CSS 插件实测与上游 Issue 记录](../../raw/tern/2026-12-24-tern-dual-axis-navigation-plugin-experiment.md)
> Updated: 2026-12-24

## Overview

开源版 Tern（MIT License，`https://github.com/stencil-hq/tern`）以纯 Rust 自研 GPU 界面引擎 StencilKit 为基座，将终端、持久会话守护进程、远程多端附着、13 种以上内置工作台块、AI Agent 深度集成、73 个命令透镜、Tern Surface Protocol（TSP）与沙盒 Luau 插件整合为单一工作台。在界面布局上，Tern 具备 `Session（内部名 Space） -> Tab -> Block（Pane）` 三层对象与五大窗口外框布局，但其横向 tab 栏与左侧竖向 session/tab 树在源码样式层互斥，不能像 Herdr 那样同时保留常驻左侧工作区栏与顶/底横向 tab 条。

版本边界：本机安装为 `tern 1.0.2 (2d7f515)`；下文标明 `1.0.3` 的能力（终端背景、命令块、`Agent Inspector`、拖出标签开新窗、侧栏拖拽跨 session 移 tab、`⇧⌘N` 新建 session、`⌃Tab`/`⌃⇧Tab` 切 tab、Windows 右键菜单切换、侧栏下 Files 一键切视图）与 `main` 新增项（`Disassembler`、`HibernateSettings`）均取自上游 `main`（`8055aad`）；`Workplane` 仅限开发构建可见。

## 六组功能全景

### 1. 终端内核与 Shell 体验

- **kitty 兼容内核（`lib/term`、`lib/termview`）**：内置 `TERM=xterm-kitty` terminfo（无需 `tic`，`tern ssh` 自动带到远端），支持 kitty 键盘协议、kitty 图形协议、OSC 66 多格文字缩放、OSC 5113 文件传输（带 rsync 增量与写入确认）、OSC 72 双向拖拽、`kitten ssh`、OSC 133/7、OSC 8 超链接、OSC 9/99/777 通知、OSC 52 与 mode 5522 剪贴板（禁止程序读取剪贴板）、OSC 1337 `SetUserVar`、OSC 22、OSC 7501 程序状态、OSC 7577 恢复记录、Mode 2026 同步输出以及跨 SSH 亦适用的 `tmux -CC` 控制模式。
- **Shell 集成与原生 Prompt（`app/tern-prompt`）**：zsh、bash、fish、PowerShell、nushell 完整集成并支持缩放不换行的原生 prompt（14 套预设含 `Your p10k config` 与 Starship/Powerline 风格）；xonsh 支持集成但无原生 prompt，cmd 仅报目录。配套原生 Tab 补全弹窗、早于 shell 就绪的按键缓存、粘贴安全确认、macOS 自动 Secure Keyboard Entry，以及 `1.0.3` 新增的命令块分隔（`command_blocks`）。

### 2. 持久守护、远程与多端同屏

- **每用户单进程 Session Daemon**：持有全部 pane 程序与权威屏幕，滚屏内存按 128 行分页压缩（状态文件按每 pane 最新 2 MiB、总计 64 MiB 压缩滚屏恢复）；关闭窗口、退出应用或重启后按目录与滚屏恢复，Unix 原地 `exec` 升级不中断 shell；支持 `Start at login` 与菜单栏/系统托盘（`tern tray`）。`main` 新增实验性空闲 pane 休眠（`hibernate.*`，默认关）。
- **远程主机与内网穿透（`lib/net`）**：`tern remote setup [user@]HOST` 复用 `~/.ssh/config` 免 `sudo` 部署用户级服务并固定主机密钥；走 UDP 8376 QUIC 传输，不可达时经 Stencil 中继并在直连打通后切回，兼容 Tailscale 与 Cloudflare Mesh；主机身份采用 Ed448 + ML-DSA-44 后量子组合签名；配套 `tern remote doctor`、`tern remote windows`/`attach`、`tern upload`/`download`，支持 Windows 作为宿主机。
- **多端同步**：macOS、Windows、Linux 桌面端、iOS/iPadOS（锁屏与 Dynamic Island Live Activity 带 Allow/Deny 审批）、Android 原生端与 `tern web serve` 浏览器端（WebAssembly + WebGPU）共享同一 daemon 会话；支持跨机透传 `omp /live` 语音。

### 3. 内置工作台 Blocks

除 Terminal 外，所有内置块均与 shell 平级分屏、浮动与停放：

| 类别 | 内置 Block | 核心能力 |
| --- | --- | --- |
| 核心执行 | Terminal | 本机或远程伪终端（Windows 走 ConPTY） |
| 核心执行 | Agent chat | 原生渲染 `omp`；ACP 接管 `claude`、`codex`、`copilot`、`agy`、`vibe` 及自定义 ACP agent |
| 代码与版本 | File | Rope 缓冲编辑器、LSP 3.17、Vim 模式、AI 选区改写 ⌘I 与幽灵预测、所见即所得 Markdown（含 Mermaid/TeX/TikZ/wikilinks）、JSON/TOML/YAML 保留格式大纲、图像/PDF/SVG/3D 模型/26 种压缩包/音视频/Hex/Word/火焰图查看 |
| 代码与版本 | Git | Commit 图、分支、按行暂存、⌘Z 撤销日志、带行评论的 Review、AI 解释与提交信息、渲染态 Markdown diff |
| 知识与协作 | Note / Board / Canvas | 会话内 Markdown 笔记（`[[wikilinks]]`）；`TODO.md`/Obsidian Kanban 按字节读写看板；按记录同步的无限白板（可粘贴 tldraw/Freeform） |
| 数据与分析 | Notebook / Database / Disassembler（`main`） | 纯标准库 Python 内核 `.ipynb` 笔记本；SQLite 与 Parquet/CSV/JSONL/XLSX/ODS/Arrow IPC/Avro/HAR/pcap/字幕作 SQL 表查询；接 IDA/Ghidra/Binary Ninja 的二进制反汇编工作区 |
| 运维与外设 | Browser / Task manager / Screen | 系统引擎 WebView（WKWebView / WebView2 / WPE·WebKitGTK）与独立站点 profile；进程监控与火焰图采样；跨平台远程桌面共享与键位翻译 |
| 助手与扩展 | Carly / Plugin blocks | 双击修饰键唤起的内置助手聊天（基于 `omp`、支持心跳任务与听写）；Luau 插件定义的自定义块 |

### 4. AI Agent 集成与注意力流转

- **原生 `omp` 与 ACP 聊天**：`omp` 经 TSP 原生渲染折叠工具调用、思考过程、行内或双栏 diff、编辑复查与 `tern://omp` 永久链接；开启 ACP 后，终端输入内置 agent 命令自动转为原生聊天并支持按 agent 分配 MCP server（stdio/http/sse）与子 agent 追踪卡；`1.0.3` 新增更新后 What's New 卡片、`/changelog`、ACP 与远端主机用量 widget 以及右侧 `Agent Inspector` 栏。
- **注意力收集与召回**：等待审批/提问的 agent 与失败命令以右上角卡片提示，`⇧⌘I` 进入键盘操作与 Notification Center，`⇧⌘U` 预览等待最久的 pane；开启 `summon_needs_attention` 可将后台等待的 agent 召至窗口正中处理完再归位。提示符 `?` 开头快问 `omp`，`⌥⌘L` 将选区带路径与行号发给 agent；另含可选桌面宠物 Clawdi 与仅限开发构建的 `Workplane`。

### 5. 结构化扩展（TSP、73 Command Lenses、Luau 插件与 4 语言 SDK）

- **TSP（`app/tern-surface`）**：PTY 内嵌 APC 转义 `ESC _ tsp;...`，支持 inline/screen/flow 三模式与 `main`/`dock`/`layer` 三区，非 Tern 终端自动退回纯文本；`.ompcast` 录制可用 `app/tern-player` 在浏览器回放；提供 Rust、Python、Go、TypeScript 四套官方 SDK。
- **73 个内置 Command Lenses（`app/tern-lens`）**：基于 OSC 133 识别命令，把 git/jj、gh、docker/kubectl/helm/terraform/云 CLI、文件/搜索、主流语言工具链及系统网络命令输出转为原生视图，并保留一键看原文。
- **Luau 双半部插件（`app/tern-plugins`）**：`host.luau` 跑在 daemon worker、`window.luau` 跑在窗口 UI 线程；独立沙盒 256 MiB 上限，调用预算 host 2 s / window 50 ms / chrome formatter 与 `available` 4 ms，桌面 release 原生编译（Web 端不运行 Lua，仅消费 host Catalog）。

### 6. CLI 自动化与 StencilKit 底层基座

- **CLI 域**：会话与块（`ls`/`inspect`/`new`/`split`/`run`/`move`/`pip`/`dock`/`rename`/`focus`/`close`/`kill`/`wait`/`keep-open`）、程序驱动（`send`/`capture`/`process`/`events`）、打开入口（`open`/`db`/`browser`/`-e`）、Agent（`acp`/`ask`/`plain`）、远程（`remote ...`/`ssh`/`upload`/`download`/`copy`/`web serve`）、维护与工具（`restart`/`reopen`/`quick`/`record`/`docs`/`perf`/`themes import`/`whoami`/`plugin ...`）与无头开发测试（`shot`/`serve`/`ctl`/`bundle`/`register`）。
- **StencilKit 基座**：自研 retained DOM + 349 属性 CSS 引擎 + 盒/Flex/Grid/表格布局 + `harfrust` 文本塑形 + 5 种 GPU 后端（Metal / D3D11 / Vulkan / OpenGL / WebGPU），内置 Chrome 风格 DevTools（`⌥⌘I`/`F12`）、1093 个黄金渲染场景（`app/tern/goldens`）、43 语种免重启切换、HDiffPatch + zstd 签名增量更新与系统钥匙串凭据存储。

## 四维 UI 布局图谱

### 维度 A：五大窗口外框布局（`layout`，`⌃⌘L` 循环）

| 布局 | 横向模式 Tab 位置 | Deck 图标 | 核心形态 | 开启 `Vertical tabs`（`⇧⌘S`）后 |
| --- | --- | --- | --- | --- |
| `Tiles`（默认） | 顶部横向条 | 否（文字 + 扁平图标） | 每窗格独立卡片，切换 tab 默认带横向滑动（`tab_slide`） | 左侧出现 `#sidebar` 分组树，顶栏右移仅留工具按钮 |
| `Rail` | 左侧单 session 竖列 | 是 | Arc 风格：左侧双行竖排 tab，无顶栏，支持活动副行 | 同位置替换为跨主机/session 分组树，原 bar 变为列头 |
| `Float` | 顶部悬浮玻璃胶囊 | 否（文字 + 扁平图标） | 终端铺满整窗，打字时胶囊淡出、动鼠标回来 | 放弃顶胶囊，改为左栏 + 列头，终端直抵顶边 |
| `Studio` | 顶部 38px 标题栏内药丸 | 是 | 统一底色，窗格带标题与分屏按钮 | 左侧出现 `#sidebar`（底部加设置齿轮与收件箱铃铛），顶栏移入列头 |
| `Dock` | 底部居中胶囊 | 否（文字 + 扁平图标） | 终端铺满整窗；底胶囊容纳 session、tabs 与命令输入框，命令面板自胶囊向上展开 | 左侧出现 `#sidebar` 分组树，底胶囊移出 tabs、保留工具与命令框 |

### 维度 B：标签方向与侧栏控制（`tabs`）

- `Horizontal`（默认）与 `Vertical`（`⇧⌘S`）二选一切换。
- `tabs_autohide`（`⌘B`）：左栏缩成 `8px` 边缘条（`--vt-strip: 8px`），指针悬停 `90.0` ms 滑出、离开 `320.0` ms 收回；焦点在筛选框或长按 `⌥` 看编号时保持展开。
- `tabs_resizable`：可拖改左栏宽度（`212`–`560` px，竖向默认 `236` px、Rail 默认 `212` px）。
- `wheel_tabs`（滚轮悬停切 tab）、`global_tab_numbers`（`⌘1–9` 跨 session 连续编号）、`tab_activity`（侧栏与 Rail 标题下显示 OSC 7501 活动文字）、`cross_session_click`（`switch` 单击即切 / `stay` 单击仅高亮提示、双击才切）。

### 维度 C：舞台内窗格呈现与分屏规则

- **密度、间距与材质**：`density` 在 `Compact`（默认，pane 间距 `6` px）与 `Islands`（卡片留缝，`8` px）间切换，`pane_gap`/`edge_gap` 支持 0–`20` px；`material` 可选 `Clear`（默认）、`Glass`、`Solid`。
- **窗格头与暗化**：`pane_headers` 取 `Never`（默认）/`Split`/`Always`；`unfocused_dim` 默认 `20`%（上限 `40`%）。
- **分屏摆位与临时态**：显式 `Split right`（`⌘D`）/`Split down`（`⇧⌘D`）始终切分当前焦点块；自动打开的块按 `new_splits`（默认 `auto` 先横排、每块约 `800px`、最多 `3` 列 × `2` 行，超出后开第 3 行或对分最大块）；支持 `balance_splits`、`Zoom block`（`⇧⌘↩`）、`PiP`（`⌃⌘P`）与 `Park pile`（`⌃⇧↓`/`⌃⇧↑` 五列摊牌）。

### 维度 D：可独立开关的外围辅助面板与浮层

- **Files 树侧栏**（`⌃⌘E`）：停靠 Stage 左侧，跟随焦点块目录；`1.0.3` 在 Git 仓库下提供 `Files` / `Changes` / `Branches & tags` 一键视图切换。
- **Agent Inspector 侧栏**（`1.0.3`，`agent_inspector`）：停靠 Stage 右侧，跟随当前 `omp` 聊天展示子 agent 树、搜索与筛选。
- **底部 Widget 栏**（`⌘J`，`widgets`）：默认为空隐藏，支持 `cwd`/`git`/`lsp`/`run`/`lines`/`size`/`status`、主机监控指标、`agents`/`clock`/`version`/`spacer`/`usage:<provider>` 与插件 widget，四种外观（`plain`/`pills`/`outline`/`divided`）。
- **临时总览与快捷终端**：`Peek at tabs`（`⌃⌥↓`）、`Mission Control`（`⌃⌥↑`）、`Quick terminal`（`drop` 顶部下拉 / `summon` 居中自适应行高）。

## 横向 Tab 与左侧 Session 栏互斥机制（Herdr 对照）

Herdr（以本仓 `herdr/config.toml` 为参照）同时提供左侧常驻 `Spaces`/`Agents` 栏与独立顶/底部横向 tab 栏（`tab_bar_position = "bottom"`、`hide_tab_bar_when_single_tab = false`），两套导航栏正交并存。

Tern 在数据模型上同样具备三层（`Session/Space -> Tab -> Block`），但界面源码将横向 tab 栏与左侧 session/tab 竖栏做成**互斥切换**：

1. **开启左侧栏即隐藏横向 tab 条**：`app/tern/styles/tabs-layout.css:35-51` 在 `html.tabs-v` 启用左侧 `#sidebar`（列出全部 host 与 session 的两级 tab 树）时，直接通过 `.tb-tabs { display: none; }` 隐藏横向 tab 列表；`app/tern/src/view/vtabs.rs:3-26` 确认 `Float`、`Tiles`、`Studio`、`Dock` 在该模式下只保留顶/底栏工具按钮，不再显示横向 tab。
2. **横向模式下无常驻左栏，单 session 时连切换按钮也隐藏**：`app/tern/src/view/sidebar.rs:5` 写明 `#sidebar` 仅在 `html.tabs-v` 下显示；`app/tern/src/view/sessions.rs:101-106` 在横向模式下仅放置单个 Session 按钮 `#tn-session-tab`，且 `app.session.spaces.len() == 1 && !super::vtabs::vertical(app)` 时自动隐藏该按钮，切换或新建 session 需走 `⌃⌘K` / `⇧⌘N`。
3. **适配边界（机制推断）**：单靠配置无法同时启用「左侧仅列 Sessions + 顶/底部横向列 Tabs」；桌面端用 Luau 窗口插件配合 `sidebar.panel` 与 `cx.sessions` 自绘侧栏的方案尚未实测，Web 端不运行 Lua 窗口插件，无法覆盖 `tern web serve`；多工作区高频切换场景下，现成路径为 `Tiles`/`Studio` + `Vertical tabs` + `global_tab_numbers` + `tab_activity`，若必须保留横向 tab 条则改用 `Horizontal` 配合 `⌃⌘K` / `⌃⌥⌘K`。

### 2026-12-24：CSS 插件实测（同一份 Tab 菜单的镜像）

本地 `dual-axis-tabs` 插件只在 `plugin.toml` 里挂了一张 CSS，用 `html:is(.lay-tiles, .lay-dock).tabs-v #tabbar .tb-tabs { display: flex; }` 恢复 `Tiles`/`Dock` 下的横向栏。`tern plugin list` 状态为 `ready`；`tern plugin test` 在 `size 1280 800` 场景的暗色 `Tiles` 与 `Dock` 截图中，左侧 `#sidebar` 和顶/底部横栏同时出现且无重叠。

点击后的实际表现是两栏一起变化。`app/tern/src/view/tabbar.rs:1143-1177` 的 `sync` 仍按 `app.session.space` 构造当前 Session 的全部 Tab 行，横向栏和左侧树共用同一份 Tab 列表，点击任一边都会更新两边的选中态。`app/tern/src/view/vtabs.rs:785-800` 显示左栏工作区组头点击只触发 `NavGroupAction::Toggle` 折叠/展开；组头 `+` 会先 `switch_space` 再新建 Tab，或点组内 Tab 行才会切换工作区。

Luau 插件并非完全没有 Session 接口：`app/tern-plugins/src/replica/slots.rs:12-24` 有 `sidebar.panel` 挂载槽，`app/tern-plugins/types/tern.d.luau:1233-1259, 2847` 在 window 半部提供 `cx.sessions`（含 `list`、`current`、`create`、`switch`、`rename`、`close`、`lock`、`unlock`），桌面窗口插件可以据此自绘 Session-only 侧栏并切换 Session；该完整方案尚未实测；限制在于 Web 端不运行 `window.luau`，无法覆盖 `tern web serve`，且需要重做现有侧栏交互。原生改动需要保留横向 `.tb-tabs`、把左栏改成只列 Session 并让点击调用 `switch_space`，同时让 `anchor`/`focus_tabs` 指向横向条。

已提交上游 issue：https://github.com/stencil-hq/tern/issues/591。本地验证插件已卸载（`tern plugin list` 为 `no plugins`，插件目录为空），临时截图已删除；点击测试未对选中态做程序化断言。

## See Also

- [Tern 设置项全集](settings-schema.md)
- [Tern 对象模型：包含关系、数量与生命周期](object-model.md)
- [Herdr 与 Tern：agent 侧栏与对象层级](../terminal-multiplexers/herdr-tern-agent-sidebar.md)
- [Tern 官方文档地图](official-docs-map.md)
- [Tern 插件架构与平台边界](plugin-architecture.md)
