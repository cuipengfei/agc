# WSL 浏览器代码审阅与文件查看工具调研摘录

> Source: 本次会话通过 GitHub 仓库与官方文档直读、GitHub API 仓库元数据（2026-12-23 / 2026-12-24 快照）、各项目 README 与开放 issue（完整 URL 见文内各节）
> Collected: 2026-12-24
> Published: Unknown

## 调研背景与排除范围

- 用户在 WSL 中运行 `code-insiders serve-web --host 127.0.0.1 --port 6689 --without-connection-token --accept-server-license-terms`，主要用来在 agentic workflow 中查看 git diff 和读取文件。
- 用户痛点：资源占用高；与整体 agentic workflow 融合不足。
- 用户要求的范围：可在 WSL 运行、通过浏览器访问的工具；同时覆盖专门的轻量 git diff / 代码阅读网页工具，以及通用网页编辑器。
- 明确排除：`code-server`、Eclipse 系（如 Eclipse Theia、Eclipse Che）。

## 活跃候选（星数取自 2026-12-23 / 2026-12-24 GitHub 仓库快照）

| 工具 | 仓库 | Stars | 归档/状态 | 更新（UTC） |
| --- | --- | ---: | --- | --- |
| OpenCode（`opencode web`） | `anomalyco/opencode` | 235548 | 活跃 | 2026-12-23T16:32:10Z |
| Plannotator | `backnotprop/plannotator` | 17738 | 活跃 | 2026-12-23T16:22:54Z |
| JupyterLab | `jupyterlab/jupyterlab` | 15468 | 活跃 | 2026-12-23 |
| CloudCLI（原 Claude Code UI） | `siteboon/claudecodeui` | 15105 | 活跃 | 2026-12-23T14:46:53Z |
| Hunk | `modem-dev/hunk` | 10080 | 活跃 | 2026-12-23T16:05:56Z |
| FileBrowser Quantum | `gtsteffaniak/filebrowser` | 9728 | 活跃 | 2026-12-23T16:04:50Z |
| OpenSumi | `opensumi/core` | 3660 | 活跃 | 2026-12-23T09:17:04Z |
| difit | `yoshiko-pg/difit` | 3415 | 活跃 | 2026-12-23T06:23:22Z |
| Tern | `stencil-hq/tern` | 2997 | 活跃 | 2026-12-23T16:30:24Z |
| Cloud Commander | `coderaiser/cloudcmd` | 2046 | 活跃 | 2026-12-22T18:34:56Z |
| px0 | `px0-ai/px0` | 2041 | 活跃 | 2026-12-23T14:58:05Z |
| Crit | `tomasz-tomczyk/crit` | 1454 | 活跃 | 2026-12-23T15:11:30Z |
| Atheos | `Atheos/Atheos` | 680 | 活跃 | 2026-12-16T22:25:18Z |
| diffx | `wong2/diffx` | 225 | 活跃 | 2026-12-21T06:21:32Z |
| diffle | `moritzwilksch/diffle` | 217 | 活跃 | 2026-12-21T16:21:17Z |
| wede | `vul-os/wede` | 27 | 活跃 | 2026-12-21T18:53:39Z |

补充：`jupyterlab/jupyterlab-git` 为 1617 stars，2026-12-18T18:38:32Z 更新。

## 停服、归档与桌面形态核查

- `BloopAI/vibe-kanban`：29076 stars，2026-12-23T13:12:50Z 更新；README 顶部写明 `Vibe Kanban is sunsetting.`，链接 `https://www.vibekanban.com/blog/shutdown`。开放 issue 含 `#890`（并行任务内存增长到约 15 GB 的报告）与 `#3352`（Workspace 模式长会话内存增长）。
- `filebrowser/filebrowser`：35800 stars，`Archived: true`；活跃继任分叉是 `gtsteffaniak/filebrowser`（FileBrowser Quantum）。
- `icecoder/ICEcoder`：1416 stars，`Archived: true`。
- `d-kimuson/claude-code-viewer`：1313 stars，`Archived: true`，README 标题带 `[Archived]`。
- `gitbutlerapp/gitbutler`：22132 stars，Tauri/Rust 桌面客户端，不提供浏览器服务端。
- Zed 浏览器版：第三方核对页 `https://adecomparison.com/ade/zed/` 标注 2026-11-07 核验，写明浏览器版本尚未提供，roadmap 列在 upcoming。
- 本仓既有记录：JetBrains Projector 独立版暂停、CodeCanvas 停更；Gateway 与 Air 为原生桌面客户端。

## 关键工具一手文档与 issue 摘录

### px0（`px0-ai/px0`）

- README：定位为 "review workbench and speed-first IDE built for AI-generated code"；单静态 Go 二进制，无 Electron、无 Node、无 CGO；MIT 协议。
- 文档声明：服务端常驻约 20–30 MB RSS；单个浏览器标签页合计约 100–180 MB（对比口径下桌面 VS Code 约 1,440 MB）；空闲 15 秒归还内存；40 万行文件仅挂载约 60 个可见 DOM 节点。
- `docs/features/agent-editing.md`：支持 harness 列表含 `claude`、`gemini`、`cursor-agent`、`agy`、`opencode`、`codex`、`aider`、`goose`；选中代码 `Alt+E` 派发本地 CLI harness，完成后自动刷新文件并保留滚动位置；`localhost` 或直连 IP 才允许执行 agent 命令。
- `docs/features/git-integration.md`：侧栏 `Files` / `Changes` 切换；SSE 监听 `.git/index`、`.git/HEAD`；`Ctrl+D` 在源码与 split/unified diff 间切换；支持逐文件暂存、提交、推送、仅快进拉取、unpushed commits 与 GitHub/GitLab/Gitea/Forgejo PR。
- 开放 issue：`#200`（自定义/BYOK harness）、`#268`（Settings 与 `/api/settings` 明文返回 forge token）、`#271`（不支持任意分支/ref 对比）、`#282`（工作区内嵌套子仓库无 diff）、`#284`（不支持双文件分屏）、`#285`（支持 OpenCode 作为 Agent Harness 的需求）。
- 相对本机环境：内置 harness 列表不含 `omp`。

### diffle（`moritzwilksch/diffle`）

- README：Rust + TS 独立二进制；浏览器内审查 Git diff；支持 `working`、分支、PR、commit、revspec、range-diff；`--keep-alive` 按 worktree 驻留。
- LSP：检测 `PATH` 上的语言服务器，支持 `gd` 跳定义、`gA` 查引用、`gh` 悬停类型；跳转到 diff 外的文件只读打开，`F` 展开完整文件；`--no-lsp` 可关闭。
- agent 协作：`diffle comments list`、`diffle comments reply <id> -`、`diffle tour push/clear/export`；`diffle skill` 生成可给 agent 安装的 skill；支持 `omp`。
- 限制：社区较新（217 stars）；入口是 diff 而非常驻全仓目录树；大仓库启用 LSP 会带来对应语言服务器开销。

### Hunk（`modem-dev/hunk`）

- README：OpenTUI + Pierre diffs；终端与本地浏览器共享同一审查会话；MIT。
- 浏览器：`hunk diff --web`、`hunk show --web`、`hunk diff --staged --web`、`hunk gh pr --web`、`hunk open src/app.ts --web`；默认服务在 `127.0.0.1`，URL 含会话级 capability key。
- 限制：官方 `browser-review.md` 写明 `hunk open <file> --web` 一次只服务单个完整文件；目录浏览（`hunk open .`）、`hunk log`、`hunk status` 留在终端；`hunk diff --web` 运行到 Ctrl+C，`--keep-alive` 不存在于此路径。
- 其他：支持 `HUNK_REVIEW_FRAME_ORIGINS` 嵌入本地工具 iframe；Thoughtworks Radar 2026-11-04 列为 Assess 环；移动端宽度问题 issue `#1348`。

### difit（`yoshiko-pg/difit`）

- README：Node.js 21+，MIT；`npx difit . --include-untracked`；支持 `--pr`、stdin 管道、`--comment` 初始批注、`--keep-alive`、`--background`。
- 批注：行/区段批注后 `Copy Prompt` / `Copy All Prompt`；提供 `npx skills add yoshiko-pg/difit`。
- 限制：只覆盖 diff 范围，不提供全仓未改文件浏览；批注回传以剪贴板为主，无双向线程 API。

### Crit（`tomasz-tomczyk/crit`）

- README：Go 单二进制，MIT；`crit` 展示 git changes，也支持 plan Markdown、运行中本地 URL 代理、静态 HTML 与 Excalidraw 画布。
- 集成：`integrations/` 目录含 `omp/`、`omo/`、`opencode/`、`codex/`、`antigravity/` 等 22 个目录；`story mode` 提供分章导览。
- 限制：与已装 Plannotator 能力高度重合；不是常驻全仓代码浏览器。

### diffx（`wong2/diffx`）

- README：Node.js，MIT；Shiki 高亮、split/unified、文件树、行内批注、图片对比；"Copy comments" 输出结构化 XML。
- agent API：`/diffx-start-review` 与 `/diffx-finish-review` 可经 API 拉取评论、回复并以 bot 身份标记 resolved。
- 限制：仅 diff 范围，不提供全仓未改文件浏览。

### CloudCLI（`siteboon/claudecodeui`）

- README：Node.js v22+；`npx @cloudcli-ai/cloudcli`，默认 `http://localhost:3001`；含交互聊天、shell 终端、文件树与实时编辑、Git 浏览器（看 diff、暂存、提交、切分支）。
- 面向 Claude Code、Cursor CLI、Codex；不原生识别 `omp` 会话；同时推广付费云端 CloudCLI Cloud。

### OpenCode Web（`anomalyco/opencode`）

- 官方文档 `https://opencode.ai/docs/cli/web`：`opencode serve` 起服务端，`opencode web` 起服务端并打开网页；密码保护。
- 开放 issue：`#41979` 报告 OpenCode Web UI Git Changes 面板把整文件显示为变更（实际只改一行）；`#24049` 报告多嵌套仓库工作区下 `GET /vcs/diff` 触发 OOM。
- 限制：只覆盖 OpenCode 自身会话。

### Tern（`stencil-hq/tern`，本机 1.0.2）

- 仓内 `wiki/tern/open-source-features-and-ui-layouts.md` 记录：Rust daemon + 浏览器 WebAssembly/WebGPU 客户端；内置 `File` 块（Rope 编辑器、LSP 3.17、Markdown/Mermaid/PDF/图片查看）与 `Git` 块（commit 图、按行暂存、带行评论的 Review）；`1.0.3` 新增左侧 `Files` / `Changes` / `Branches & tags` 一键切换；与 `omp` 共用 daemon，`⌥⌘L` 把选区连路径与行号发给 `omp`。

### Plannotator（`backnotprop/plannotator`，本机已装）

- 仓内 `wiki/herdr-plannotator/plannotator-long-review-playbook.md` 记录：OMP 里 `/plannotator-review`、`/plannotator-annotate`、`/plannotator-last`、`/plannotator-inbox`；支持 9 种 diff 类型、Guided Review、`sem-jiff` 重构标签、多文件 bundle 审查。
- 定位：按次审阅与批注回传，不是常驻全仓文件浏览器。

### 通用网页编辑器与文件管理器

- `gtsteffaniak/filebrowser`（FileBrowser Quantum）：Go 单二进制，Apache-2.0；多源目录、搜索、预览与编辑；README 明确移除了 shell 命令；对比表标注最低内存要求 512 MB；无 Git diff 界面。
- `coderaiser/cloudcmd`：Node.js；文件管理器 + 内置编辑器与终端；无专门 Git diff 界面。
- `Atheos/Atheos`：PHP + JS；云端 IDE 自托管；依赖 PHP 环境；Git 插件传统；与命令行 agent 流程脱节。
- `opensumi/core`：TypeScript，MIT；AI Native IDE 框架（内置 MCP Client）；需按模板工程用 yarn 组装启动，非单命令即开。
- `vul-os/wede`：Go 单二进制（约 19 MB）+ React 19；文件树、多项目 workspace、LSP/DAP、Git 暂存与 inline diff、commit 图、浮动终端、Yjs 协作；早期项目（27 stars）；无专门 coding agent 批注回流；README 提醒 editor 分享链接等同宿主机 shell 权限。
- `JupyterLab` + `jupyterlab-git`：Python/TS；文件树、编辑器、可视化 Git diff、终端；面向数据科学，无 CLI coding agent 批注闭环。
- `ttyd` + `Helix` / `Neovim`（社区文档口径）：服务端约 15–60 MB 内存；浏览器只呈现终端画布，非原生网页 DOM。

## 极早期或未纳入主力清单的仓库

`hokaccha/givy`（38 stars）、`tuist/guck`（70 stars）、`PeterKnego/roost`（7 stars）、`arnabk/agentgrove`（6 stars）、`Ucok23/vidian`（0 stars）、`b7r-dev/gerve`（1 star）、`BackendStack21/codeviewer`（0 stars）、`brainplusplus/9ed`（19 stars）、`Panth977/code-shell`（0 stars）。

## 完整链接清单

- px0: https://github.com/px0-ai/px0 ; 文档 https://github.com/px0-ai/px0/blob/master/docs/features/agent-editing.md ; https://github.com/px0-ai/px0/blob/master/docs/features/git-integration.md ; issues https://github.com/px0-ai/px0/issues/200 , https://github.com/px0-ai/px0/issues/268 , https://github.com/px0-ai/px0/issues/271 , https://github.com/px0-ai/px0/issues/282 , https://github.com/px0-ai/px0/issues/284 , https://github.com/px0-ai/px0/issues/285
- diffle: https://github.com/moritzwilksch/diffle
- Hunk: https://github.com/modem-dev/hunk ; https://github.com/modem-dev/hunk/blob/main/website/src/content/docs/docs/workflows/browser-review.md ; https://github.com/modem-dev/hunk/blob/main/docs/open.md ; https://github.com/modem-dev/hunk/issues/1348
- difit: https://github.com/yoshiko-pg/difit
- Crit: https://github.com/tomasz-tomczyk/crit
- diffx: https://github.com/wong2/diffx
- CloudCLI: https://github.com/siteboon/claudecodeui
- OpenCode Web: https://opencode.ai/docs/cli/web ; https://github.com/anomalyco/opencode/issues/41979 ; https://github.com/anomalyco/opencode/issues/24049
- Tern: https://github.com/stencil-hq/tern
- Plannotator: https://github.com/backnotprop/plannotator
- FileBrowser Quantum: https://github.com/gtsteffaniak/filebrowser
- Cloud Commander: https://github.com/coderaiser/cloudcmd
- Atheos: https://github.com/Atheos/Atheos
- OpenSumi: https://github.com/opensumi/core
- wede: https://github.com/vul-os/wede
- JupyterLab: https://github.com/jupyterlab/jupyterlab ; https://github.com/jupyterlab/jupyterlab-git
- 停服/归档: https://github.com/BloopAI/vibe-kanban ; https://github.com/BloopAI/vibe-kanban/issues/890 ; https://github.com/BloopAI/vibe-kanban/issues/3352 ; https://www.vibekanban.com/blog/shutdown ; https://github.com/filebrowser/filebrowser ; https://github.com/icecoder/ICEcoder ; https://github.com/d-kimuson/claude-code-viewer ; https://github.com/gitbutlerapp/gitbutler
- Zed Web 状态: https://adecomparison.com/ade/zed/

## 验证边界

- 星数、归档状态、更新日期、README、docs 和开放 issue 均为 2026-12-23 / 2026-12-24 GitHub 与网页一手直读。
- 内存数字（px0 的 20–30 MB RSS、ttyd 组合约 15–60 MB、FileBrowser Quantum 最低 512 MB）来自官方或社区文档声明，未在本机 WSL 实测。
- 本机 Tern 与 Plannotator 的能力来自仓内既有实测 wiki 记录，不是本次重新实测。
