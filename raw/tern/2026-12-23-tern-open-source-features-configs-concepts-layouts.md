# Tern 开源仓库（main 8055aad / 1.0.3）功能、配置、概念与 UI 布局源码摘录

> Source: `https://github.com/stencil-hq/tern`（`main` 分支，commit `8055aad39be577abc82a0d5f1499d32e30988629`，`app/tern/CHANGELOG.md` 含 `1.0.3`）；对照本机 `tern 1.0.2 (2d7f515)` `--help`/`--version` 与仓内 `herdr/config.toml`
> Collected: 2026-12-23
> Published: 2026-12-23

## 1. 仓库与版本基线

- 仓库：`https://github.com/stencil-hq/tern`（MIT License，Primary language: Rust，2026-12-23 时 Stars 2984、Forks 286）。
- 核心标语与量化摘要（`README.md:26`）：`7 platforms · 13 built-in blocks · 73 command lenses · 5 GPU backends · 4 SDKs · 43 languages`。
- 本机安装版本：`tern 1.0.2 (2d7f515)`；上游 `main` 的 `app/tern/CHANGELOG.md` 已包含 `1.0.3` 章节，以下明确区分 `1.0.3`、`main` 与开发构建专属项：
  - `1.0.3` 新增：Terminal backgrounds（`background.*`，图片/GIF/视频/目录轮播，默认透明度 20%）、Command blocks（`command_blocks`，默认关）、Saved hosts in Switch host、Agent Inspector（`agent_inspector`，默认关）、ACP agent 更新后 What's New 卡片与 `/changelog`、Usage widgets 支持 ACP 聊天与远端主机 `omp`、Tear-off tabs（拖出标签开新窗）、拖拽侧栏 tab 跨同机 session 移动、`⇧⌘N`（PC `Ctrl+Shift+F9`）新建 session、支持 `⌃Tab`/`⌃⇧Tab` 切 tab、Windows 终端右键行为切换（`right_click`）、Git 审查插件 API（`cx.git:review` / `cx.git:annotate`）、侧栏下 Files 面板支持一键切换 Files / Changes / Branches & tags。
  - `main` 另有新增：`Disassembler` 二进制反汇编块与 `disasm.*` 设置、`HibernateSettings`（`hibernate.*` 实验性空闲 pane 休眠，默认关）。
  - 仅开发构建可见：`Workplane`（可平移缩放的多 agent 工作面，`docs/src/guide/agents.md:178-180` 注明 "Workplanes are in development builds only for now"）。

## 2. 功能全景摘录（`FEATURES.md`、`README.md` 与 `tern --help`）

### 2.1 StencilKit 纯 Rust 渲染基座
- 无 WebView / Chromium 外壳；每扇窗口、标签页、设置页与聊天页均为 StencilKit retained DOM + 自研 CSS 引擎（349 个 CSS 属性，`lib/css/src/properties.rs`）+ 盒/Flex/Grid/表格布局（基于 Taffy 0.15 自有化）+ `harfrust` 文本塑形 + 5 种 GPU 后端（macOS/iOS Metal、Windows D3D11/Vulkan/OpenGL、Linux/Android Vulkan/OpenGL、Web WebGPU）。
- 仅在网页本身是内容时调用系统 Web 引擎（Browser 块与 agent 打开的网页）：macOS `WKWebView`、Windows WebView2、Linux WPE WebKit 或 WebKitGTK 4.1。
- 内置 Chrome 风格 DevTools（`⌥⌘I` / `F12`，含 Elements、Styles、Console Luau REPL、Sources、Performance、Memory/Layers/Accessibility/Audits、Recorder、Animations/Rendering/Device）与无头测试框架 `lib/harness`（1093 个黄金渲染场景 `app/tern/goldens`）。
- 43 种界面语言，切换无需重启；签名增量更新采用 HDiffPatch 单流补丁 + zstd；凭据存入系统钥匙串（macOS Keychain / Windows Credential Manager / Linux Secret Service，退回仅属主可读文件）。

### 2.2 终端内核与 Shell 集成
- kitty 兼容屏幕模型（`lib/term`）：`TERM=xterm-kitty`（内置 terminfo 无需 `tic`，`tern ssh` 自动带到远端）、kitty 键盘协议、kitty 图形协议、OSC 66 多格文字缩放、OSC 5113 文件传输（带 rsync 增量与写入确认）、OSC 72 双向拖拽、`kitten ssh`、OSC 133/7、OSC 8 超链接、OSC 9/99/777 通知、OSC 52 与 mode 5522 剪贴板（禁止程序读取剪贴板）、OSC 1337 `SetUserVar`、OSC 22、OSC 7501 程序状态、OSC 7577 程序恢复记录、Mode 2026 同步输出、`tmux -CC` 控制模式（跨 SSH 亦适用）。
- Shell 集成与原生不换行 prompt（`app/tern-prompt`）：zsh、bash、fish、PowerShell、nushell 完整集成并支持原生 prompt（14 套预设含 `Your p10k config`、`Tern`、`Lean`、`Classic`、`Rainbow`、`Pure`、`Starship`、`Spaceship`、`Robby Russell`、`Agnoster`、`Catppuccin Powerline`、`Gruvbox Rainbow`、`Pastel Powerline`、`Tokyo Night`）；xonsh 支持集成无原生 prompt；cmd 仅报目录。配套原生 Tab 补全弹窗、早于 shell 就绪的按键缓存、粘贴控制码/多行安全确认、macOS 自动 Secure Keyboard Entry。

### 2.3 持久化、远程与多端
- Session Daemon：每用户单进程持有全部 pane 程序与权威屏幕，滚屏内存分页压缩（128 行一页；状态文件按每 pane 最新 2 MiB、总计 64 MiB 压缩滚屏落盘恢复）；Unix 支持原地 `exec` 升级不中断 shell；`Start at login` 与系统托盘/菜单栏图标（`tern tray`）。
- 远程主机（`lib/net`）：`tern remote setup [user@]HOST` 经用户 `~/.ssh/config` 免 `sudo` 安装用户级服务并固定主机密钥；UDP 8376 QUIC 传输，不可达时经 Stencil 中继并在直连打通后切换，兼容 Tailscale 与 Cloudflare Mesh；主机身份采用 Ed448 + ML-DSA-44 后量子组合签名；支持 `tern remote doctor`、`tern remote windows`/`attach`、`tern upload`/`download`；支持 Windows 作为宿主机。
- 多端同屏：macOS、Windows、Linux 桌面，iOS/iPadOS（TestFlight、Lock Screen/Dynamic Island Live Activity 带 Allow/Deny）、Android（ARM64/x86-64、持续通知），以及 `tern web serve` 浏览器端（WASM + WebGPU）；支持跨机透传 `omp /live` 语音。

### 2.4 内置 Blocks（13 种主文档块 + `main` 新增 Disassembler + 插件块）
1. Terminal（伪终端 / Windows ConPTY）
2. Agent chat（原生 `omp`；ACP 接管 `claude`、`codex`、`copilot`、`agy`、`vibe` 及自定义 ACP agent，支持 MCP server 与子 agent 追踪卡）
3. Git（commit 图、分支、按行暂存、⌘Z 撤销日志、带行评论的 Review、AI 解释与提交信息、渲染态 Markdown diff）
4. File（Rope 缓冲编辑器、LSP 3.17、Vim 模式、AI 选区改写 ⌘I 与幽灵预测、所见即所得 Markdown 含 Mermaid/TeX/TikZ/wikilinks、JSON/TOML/YAML/清单/lockfile 保留格式大纲、图像/PDF/SVG/3D 模型/26 种压缩包/音视频/Hex/Word/火焰图查看）
5. Note（随会话保存的 Markdown 笔记与 `[[wikilinks]]`）
6. Browser（系统 WebView 引擎、多标签、独立网站数据 profile、macOS 15.4+ WebExtensions、`tern browser` 驱动）
7. Notebook（`.ipynb` nbformat 4 无损读写、内置纯标准库 Python 内核、无需 IPython）
8. Database（SQLite 及 Parquet/CSV/JSONL/HAR/JSON 数组/XLSX/ODS/XLS/Arrow IPC/Avro/pcap/字幕作 SQL 表查询）
9. Board（`TODO.md` 与 Obsidian Kanban 无损按字节读写看板）
10. Canvas（无限白板、形状、压感笔迹、粘贴 tldraw/Freeform、按记录持久化与多副本合并）
11. Task manager（CPU/内存/GPU/磁盘监控、单进程采样火焰图）
12. Screen（跨平台远程桌面采集与控制：ScreenCaptureKit / DXGI / MIT-SHM+XDamage / PipeWire，LZ4/JPEG 瓦片与信用流控）
13. Carly（双击修饰键唤起、基于 `omp`、可操作标签/文件/agent/画布/Markdown 记忆/定时心跳/语音听写）
14. Disassembler（`main`，`app/tern/src/settings/disasm.rs`：原生反汇编/控制流图/伪代码分屏，支持 IDA、Ghidra、Binary Ninja 或静态模式）
15. Plugin blocks（Luau 插件定义的自定义块）

### 2.5 TSP、73 Command Lenses、Luau 插件与 CLI
- Tern Surface Protocol（TSP）：PTY 内 APC 转义 `ESC _ tsp;...`，支持 inline/screen/flow 三种模式与 `main`/`dock`/`layer` 三区，非 Tern 终端优雅退回纯文本；`.ompcast` 录制可用 `app/tern-player` 在浏览器回放；4 套官方 SDK（Rust `tern-sdk`、Python `tern-sdk`、Go `github.com/stencil-hq/tern/sdk/go/tern`、TypeScript `@stencil-hq/tern`）。
- 73 个内置 Command Lenses（`app/tern-lens/locales/messages.toml`）：覆盖 git/jj、gh、docker/kubectl/helm/terraform/aws/gcloud/az、文件/搜索、Rust/Go/Swift/C/JS/Python 工具链、系统/网络/文档，保留一键看原文。
- Luau 插件（`app/tern-plugins`）：双半部（`host.luau` 跑在 daemon worker、`window.luau` 跑在窗口 UI 线程），每 VM 独立沙盒 256 MiB 内存上限，调用预算 host 2 s / window 50 ms / chrome formatter 与 `available` 4 ms，桌面 release 编译为原生代码（iOS 解释执行，Web 不运行 Lua 只消费 host Catalog）。
- CLI 域（`tern --help` 与 `FEATURES.md`）：会话与块（`ls`/`inspect`/`new`/`split`/`run`/`move`/`pip`/`dock`/`rename`/`focus`/`close`/`kill`/`wait`/`keep-open`）、程序驱动（`send`/`capture`/`process`/`events`）、打开入口（`open`/`db`/`browser`/`-e`）、Agent（`acp`/`ask`/`plain`）、远程（`remote ...`/`ssh`/`upload`/`download`/`copy`/`web serve`）、维护与工具（`restart`/`reopen`/`quick`/`record`/`docs`/`perf`/`themes import`/`whoami`/`plugin ...`）、开发测试（`shot`/`serve`/`ctl`/`bundle`/`register`）。

## 3. 配置体系源码摘录（`app/tern/src/settings.rs` 及子模块）

### 3.1 文件分层与环境变量
- `settings.json`：位于 `$TERN_CONFIG_DIR` 或平台配置目录（Linux 默认 `~/.config/tern/settings.json`）；Web 端存于浏览器 `localStorage["settings.json"]`（按 origin 隔离）；只保存不同于默认值的键（`Settings::changes`）。
- `state.json`（`app/tern/src/settings/ui_state.rs`）：设备本地 UI 瞬态存储（Linux `$XDG_STATE_HOME/tern/state.json` 即 `~/.local/state/tern/state.json`，macOS `~/Library/Application Support/Tern/state.json`，Windows `%LOCALAPPDATA%\Tern\state.json`；设置 `TERN_CONFIG_DIR` 时与 `settings.json` 同目录）。首次加载时自动从旧 `settings.json` 迁出：
  - 顶层键 `ROOT`：`tabs_width`、`widgets_hidden`、`prefs_width`、`inspector_width`、`park_pile`、`park_pile_size`。
  - 子结构键 `SECTIONS`：`file_tree`（`open`、`width`、`sort`、`descending`）、`git`（`sidebar_folded`、`ref_column_width`、`graph_column_width`、`message_column_width`、`inspector_width`、`diff_wrap`、`phone_diff_wrap`、`phone_diff_split`、`diff_image_split`、`diff_markdown_rendered`、`diff_whitespace`）、`sqlite`（`last_dir`、`recent`、`editor_split`、`results_split`、`plot_line_type`、`plot_point_shape`、`dialogs`）。
- `access.toml`（`app/tern/src/daemon/remote/access.rs`、`lib/net/src/policy.rs`）：远程服务访问策略，含 `pam`（`required` 默认 / `optional`）与 `forward`（`any` 默认 / `private` / `local` / `off`）；未知键即报错（fail closed）。
- 环境变量：`TERN_CONFIG_DIR`、`TERN_DAEMON_SOCKET`、`TERN_AUTH_URL`（默认 `https://auth.stencil.so`）、`TERN_BUILD_URL`（默认 `https://build.stencil.so`）、`STENCIL_GPU_API`、`STENCIL_TRACE=1`、`STENCIL_PERF`、`TERN_TSP=0`、`TERN_CRASH_REPORTS=0|1`、`TERN_BACKGROUND_PROFILING=0|1`。

### 3.2 远程双端归属（`app/tern/src/settings/side.rs`）
- `Side::VIEWER`（无 `#[side]` 标注的默认项）：属于查看窗口，在连远程主机时随窗口生效（字体、主题、布局、键位、聊天样式、提示符与表面外观等）。
- `Side::HOST`（`#[side(host)]`）：属于运行程序的宿主机，包含 `shell`、`start_folder`、`share_sessions`、`tray_icon`、`private_hosts`、`agents.auto_acp`、`agents.keep_tui`、`agents.custom`、`agents.mcp`、`agents.show_claude_thinking`、`agents.whats_new`、`agents.own_tools`、`hibernate.enabled`、`hibernate.idle_minutes`、`hibernate.visible_idle_minutes`、`hibernate.min_rss_mb`、`hibernate.lazy_restore`。
- `Side::BOTH`（`#[side(host | viewer)]`）：每台机器各自应用，包含 `plugins`、`plugins_disabled`、`plugin_grants`、`auto_update`、`update_tools`、`crash_reports`、`background_profiling`。

### 3.3 `Settings` 顶层字段与 16 个子结构默认值摘录
- Settings UI 页面（`docs/src/guide/settings.md` 与 `app/tern/src/view/prefs/`）：General、Agents、Appearance、Terminal、Lenses、Databases、Notebooks、Carly、Keyboard、Git、Plugins、Sessions、Hosts、Advanced，外加源码中新增的 `files` 与 `disasm` 页。
- 关键顶层默认值（`app/tern/src/settings.rs`）：
  - `language = Auto`、`theme = System`、`theme_dark = None`、`theme_light = None`、`layout = Tiles`、`tab_slide = true`、`tabs = Horizontal`、`tabs_autohide = false`、`tabs_resizable = false`、`tabs_width = None`（竖向默认 `236` px、Rail 默认 `212` px，范围 `212`–`560` px）、`wheel_tabs = false`、`global_tab_numbers = false`、`tab_activity = false`。
  - `material = Clear`、`opacity = 60`、`blur = 56`（上限 `100`）、`glass_frost = 50`、`density = Compact`、`pane_gap`/`edge_gap`（上限 `20` px；Compact 默认 pane gap `6` px、Islands `8` px；Tiles 默认 edge gap `1` px）、`pane_headers = Never`、`unfocused_dim = 20`（上限 `40`）、`balance_splits = false`。
  - `font_size = 13`、`font_weight = 400`（范围 `100`–`900`）、`padding_x = 10`、`padding_y = 10`（上限 `40`）、`scroll_speed = 100`（范围 `25`–`500`）、`smooth_scroll = true`、`overscroll = true`、`three_finger_swipes = true`、`pinch_zoom = true`、`reduce_motion = System`、`ripples = Subtle`、`crt_power_off = false`。
  - `agent_command = "omp"`、`agent_placement = split`、`native_surfaces = true`、`command_lenses = true`、`command_blocks = false`、`native_prompt = true`、`native_completion = true`、`native_editing = true`、`chat_autocorrect = true`、`surface_fold_work = true`、`surface_fold_finished = false`、`surface_fold_thinking = false`、`surface_thought_lines = 1`（范围 `1`–`5`）、`surface_wrap = true`、`context_bar = true`、`agents_tray = true`、`agent_inspector = false`、`keep_composer_open = false`、`composer_text = Plain`、`program_settings = Window`。
  - `confirm_close = running`、`close_empty_sessions = true`、`new_tabs = Focused`、`new_blocks = Shell`（可选 `Shell`/`Agent`/`Ask`）、`new_splits = auto`（可选 `auto`/`right`/`below`）、`focus_edge = stop`（可选 `stop`/`tab`/`wrap`）、`focus_enters_files = true`、`focus_follows_mouse = false`、`cross_session_click = switch`。
  - `keymap = tern`（可选 `tern`/`ghostty`/`kitty`/`cmux`/`tmux`）、`quick_style = drop`（可选 `drop`/`summon`）、`quick_autohide = true`、`terminal_ime = true`（Android 为 `false`）、`editor_ime = true`、`auto_secure_input = true`、`secure_keyboard_entry = false`、`secure_input_indication = true`、`clawdi = false`。
  - 渲染：`antialias = true`、`snap_text = false`、`msaa = off`（`off`/`2x`/`4x`/`8x`）、`frame_rate = display`（`display`/`120`/`60`/`30`）、`sync_to_display = true`、`frames_queued = 3`（`MAX_FRAMES_QUEUED = 3`）、`renderer = auto`（`auto`/`gpu`/`integrated`/`cpu`）、`opengl = false`。
  - 已退役由迁移丢弃的旧键（`RETIRED`）：`status_bar`、`dim_unfocused`、`surface_fold`、`surface_fold_reasoning`、`expand_thoughts`、`chat_work`、`chat_thinking`、`bell_ripple`（其中原 `status_bar` 已由可编排的 `widgets` + `widget_look` 取代）。
- 16 个子结构清单：
  - `color_adjustments`（`brightness`/`luminance`/`contrast`/`gamma` 默认 `100`/`saturation`/`vibrance`/`warmth`）
  - `background`（`source`、`opacity = 20`、`interval = 15`、`shuffle = true`、`crossfade = true`、`fade_ms = 1400`）
  - `cursor`（`shape`、`programs`、`blink = true`、`smooth_blink`、`glide` 上限 `240` ms、`trail`、`pulse`、`terminals = true`、`composer = true`、`editors = true`）
  - `paste`（`quote_urls_at_prompt = true`、`confirm = true`、`confirm_if_large`、`replace_dangerous_control_codes`、`replace_newline`）
  - `prompt_parts`（`Parts`）
  - `files`（`font_size = 13`、`line_height = 150`、`font_thicken = 105`、`markdown_rendered = true`、`math_input = true`、5 项 math 分隔符开关、`wrap_code`、`wrap_prose = true`、`line_number_mode = absolute`、`sticky_scroll = true`、`tab_width = 4`、`font_ligatures = true`、`minimap`、`rulers`、`render_whitespace = selection`、`git_blame_inline`/`gutter`、`languages` 按语言覆盖、`auto_save`、`attachments`、`structured = true`、`online = true`、`format_on_save`、`formatters`、`edit_predictions*`、`vim_mode`）
  - `lsp`（`enabled = true`、`inlay_hints = true`、`semantic_tokens = true`、`hover = true`、`completion = true`、`diagnostics = true`、`signature_help = true`、`idle_timeout_secs = 60` 上限 `3600`、`custom_commands`、`servers`）
  - `file_tree`（`open`、`width = 256` 范围 `180`–`560`、`hidden = true`、`ignored = true`、`search_ignored`、`compact = true`、`sort = name`、`descending`、`reveal = true`、`preview_click = true`、`view_tabs = true`）
  - `git`（`auto_fetch_minutes = 5`、`auto_prune = true`、`fast_forward_default = false`、`default_branch_name = "main"`、`pull_mode = FastForward`、`initial_commits = 500`、`lazy_load_commits = true`、`profiles`/`profile`、SSH/GPG 签名、图列与 diff 视图状态）
  - `cloud`（`provider = stencil`/`self_hosted`、`self_hosted`、`size = small`/`default`/`large`、`pause_after_min = 15` 范围 `5`–`120`、`send_sign_ins`、`github = true`、`include = ["**/.env", "**/.env.*"]`、`rebuild_after_days = 7`）
  - `sqlite`（General / Database / Data browser / SQL / Extensions 五组，含 `prefetch = 50000`、`rows_limit = 10000000`、`encoding = "UTF-8"`、`foreign_keys = true` 等）
  - `disasm`（`open_executables = true`、`backend = auto`、`ida_*`/`ghidra_*`/`binja_*`、`auto_provision_ghidra = true`、`share_agent_store = true`、`default_view = linear`/`graph`、`split_pseudocode = true`、`show_bytes = true`、`demangle_names = true`）
  - `notebook`（`python`、`start_on_open`、`stop_on_error = true`、`ask_restart = true`、`autosave_secs = 120`、`record_timing`、`line_numbers`、`wrap_code`、`complete_while_typing`、`scroll_outputs_lines = 100`、`figure_format = retina`、`interactive_html = true`）
  - `carly`（`model` 默认 `"@smol"`、`heartbeat = 30` 分钟上限 `1440`、`voice`、`voice_on_open`）
  - `hibernate`（`enabled = false`、`idle_minutes = 15`、`visible_idle_minutes = 45`、`min_rss_mb = 100`、`wake_on_type = true`、`lazy_restore = true`）
  - `agents`（`auto_acp`、`keep_tui`、`custom`、`mcp`、`show_claude_thinking = true`、`whats_new = true`、`own_tools`、`notify_needs_attention = true`、`summon_needs_attention = false`、`notify_turn_finished = false`、`live_activity = true`）
- 底部 Widget 栏（`app/tern/src/widgets.rs`）：默认为空不显示；内置 id 含 `cwd`、`git`、`lsp`、`run`、`lines`、`size`、`status`、`cpu`、`memory`、`gpu`、`disk`、`network`、`load`、`agents`、`clock`、`version`、`spacer`、`usage:<provider>` 及 `<plugin>/<widget>`；通用风格 `text`/`bar`/`ring`/`graph`，栏外观 `widget_look` 取 `plain`/`pills`/`outline`/`divided`。

## 4. 概念模型、Deck Icon 与术语边界摘录

- 对象层级（`docs/src/guide/tabs-panes-sessions.md:3-5`）：`A Tern window holds sessions; a session holds tabs; a tab holds blocks (panes) laid out in splits.`
- `Session` 与 `Space`（`app/tern/src/view/sessions.rs:26,105`）：窗口内部数据结构为 `app.session.spaces` 与 `app.session.current_space()`，即 `space` 与 `session` 指同一层级（对应 Herdr 的 `workspace`）。
- `Workspace` 术语分工（`docs/src/reference/glossary.md`、`docs/src/guides/layout.md`）：`Workspace — A tab layout a window half builds with cx.layout, typically from window_start`（`cx.layout:tab(spec)` 声明式打开的一整套预设分屏标签页）。
- `Deck icon` 源码定义（`app/tern/src/view/deck.rs:1-40`）：`The Deck icon: a tab's icon as a small stack of app-icon cards, one per pane.` 单 pane 显示居中单卡；多 pane 时聚焦叶节点在前，后方最多再露 2 张卡（共最多 3 张），按该 tab 顶层分屏方向露边（横分 `.row` 向右露、纵分 `.col` 向上露），每张卡独立携带该 pane 的状态角标 `Mark`；纯文字标签页则在标题前以扁平单色图标列示各块。
- 停放牌堆 `Park pile`（`docs/src/guide/tabs-panes-sessions.md:107-118`）：`⌃⇧↓`（`Ctrl+Shift+↓`）停放、`⌃⇧↑`（`Ctrl+Shift+↑`）展开，按 `needs you`、`done`、`failed`、`working`、`idle` 五列摊牌。
- 自动分屏摆位（`docs/src/guide/tabs-panes-sessions.md:88-96`）：自动打开的块先按横排填充，每块保持约 `800px` 宽，最多 `3` 列 × `2` 行，超出后开第 3 行或对分最大块；显式 `Split right`（`⌘D`）/ `Split down`（`⇧⌘D`）始终切分当前焦点块。

## 5. 五大布局与 Herdr 双导航栏互斥源码摘录

### 5.1 五大 `Layout` 枚举（`app/tern/src/settings/layout.rs:27-74`）
- `Rail` — `Arc: two-line tabs down the left edge on the glass, no top bar.`（显示 Deck icon）
- `Float` — `Zen: the terminal fills the window; a glass pill holds the tabs and fades while you type.`（纯文字 + 扁平图标）
- `Tiles`（`#[default]`）— `Tiling: every pane its own card on the glass: the default.`（纯文字 + 扁平图标；`tab_slide = true` 默认启用切换滑动）
- `Studio` — `Studio: tabs as pills inside a 38px titlebar, every pane headed (title, split buttons), the whole window one tinted surface.`（显示 Deck icon）
- `Dock` — `Dock: the terminals fill the window; one ink capsule at its foot holds the session, the tabs and a command field, and the palette rises from where it stands.`（纯文字 + 扁平图标）
- `Layout::tab_icons`：`matches!(self, Self::Rail | Self::Studio)`。

### 5.2 横向 / 竖向 Tab 互斥机制（`styles/tabs-layout.css`、`view/vtabs.rs`、`view/sidebar.rs`、`view/sessions.rs`）
- `app/tern/styles/tabs-layout.css:35-51`：
  - `html.tabs-v` 启用 `#sidebar`（`position: fixed; left: 0; top: 0; bottom: 0; width: var(--vt-w);`），将 `#panel` 左移 `calc(var(--vt-room) * var(--tn-zoom, 1))`，并写明 `.tb-tabs { display: none; }`——直接隐藏横向 tab 列表。
  - `html.tabs-v.tabs-auto` 下将左栏收为 `--vt-strip: 8px`，悬停 `REVEAL_MS = 90.0` ms 滑出，离开 `HIDE_MS = 320.0` ms 收回（`app/tern/src/view/sidebar.rs:42-54`）。
- `app/tern/src/view/vtabs.rs:3-26`：
  - `Horizontal puts the tabs along the top in the layout's own tab bar: #tabbar (tabbar). Vertical puts every session's tabs down the left edge, grouped by session in switcher order...`
  - `Float, tiles, studio and dock get a vertical tab column of the list: #sidebar shown at the window's left edge with only the list and the filter, the tab bar keeping its tools (and the traffic lights) but not its tabs; studio adds a Preferences gear before the filter. Rail's bar is already a column of the current session's tabs: horizontal keeps it, vertical swaps it for the grouped list in the same place and keeps the bar as the column's head...`
- `app/tern/src/view/sidebar.rs:5`：
  - `#sidebar shows only with vertical tabs (html.tabs-v, tabs.css); the rows and the filter are vtabs's.`
- `app/tern/src/view/sessions.rs:101-106`：
  - 横向模式下仅在 tab 栏首部放一个 Session 切换按钮 `#tn-session-tab`（点击或按 `⌃⌘K` 打开 `palette::Scope::Sessions`），且 `fn hidden(app: &Tern) -> bool { app.session.spaces.len() == 1 && !super::vtabs::vertical(app) }`——单 session 且横向模式时该按钮隐藏。
- Herdr 对照（本仓 `herdr/config.toml`）：Herdr 同时具备左侧常驻 `Spaces` / `Agents` 面板与顶/底部独立横向 tab 栏（`tab_bar_position = "bottom"`、`hide_tab_bar_when_single_tab = false`），两套导航栏正交并存；Tern 则将 `#sidebar` 与 `.tb-tabs` 做成互斥切换。
