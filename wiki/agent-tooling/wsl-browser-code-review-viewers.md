# WSL 浏览器代码审阅与文件查看工具选型（2026-12-24）

> Sources: 本次会话 GitHub 仓库、官方 README/docs 与开放 issue 直读（星数快照 2026-12-23 / 2026-12-24）；仓内既有 Tern 与 Plannotator 实测记录，2026-12-23；本机 WSL2 px0 0.1.21 部署与 systemd 实测，2026-12-24
> Raw: [2026-12-24-wsl-browser-code-review-and-file-viewers](../../raw/agent-tooling/2026-12-24-wsl-browser-code-review-and-file-viewers.md); [2026-12-24-px0-wsl-deploy-and-uv-bun-integration](../../raw/agent-tooling/2026-12-24-px0-wsl-deploy-and-uv-bun-integration.md)
> Updated: 2026-12-24

## Overview

在 WSL 中运行 `code-insiders serve-web` 配合 agentic workflow 读文件、看 git diff 时，资源占用和与工作流的融合度是两个主要短板。本页汇总排查 `code-server` 与 Eclipse 系之后仍可用的本地网页工具，按「审阅优先工作台 / 专精 diff 审查 / 通用网页编辑器 / 浏览器 agent 工作台」四类整理，并区分活跃、停服与归档状态。核心判断：独立外部替代首选 `px0`，本机已有工具里优先验证 `Tern` 网页端，纯 diff 场景再按需配 `diffle`；停止更或归档的项目即使星数很高也不应作为新选型对象。

## 选型范围与排除项

- 运行条件：WSL 内起本地服务，通过浏览器访问；用户重点做读文件和看 git diff。
- 排除：`code-server` 与 Eclipse 系（Theia、Che 等）。
- 用户痛点：资源占用高；与整体 agentic workflow 融合不足。
- 覆盖范围：专门面向 git diff 审查与代码阅读的轻量网页工具，以及通用网页编辑器。

## 活跃候选（按 GitHub 星数从高到低）

| 工具 | 仓库 | Stars | 形态与定位 | 对本场景的关键点 |
| --- | --- | ---: | --- | --- |
| OpenCode（`opencode web`） | `anomalyco/opencode` | 235548 | 本机已装的 AI 工具自带网页端 | 只覆盖 OpenCode 自身会话，不管 `omp`；开放 issue `#41979` 报 Git Changes 面板把整文件误标为变更，`#24049` 报多嵌套仓库下 `/vcs/diff` 触发 OOM |
| Plannotator | `backnotprop/plannotator` | 17738 | 按次审阅计划与 diff、写批注回传 agent | 已接入本机 OMP；不承担常驻全仓文件浏览 |
| JupyterLab | `jupyterlab/jupyterlab` | 15468 | 网页工作区，配 `jupyterlab-git`（1617 stars）看 diff | 面向数据科学，无 CLI coding agent 批注闭环 |
| CloudCLI（原 Claude Code UI） | `siteboon/claudecodeui` | 15105 | 带聊天、终端、文件树与 Git 浏览器的网页端 | 面向 Claude Code、Cursor CLI、Codex；不原生识别 `omp` 会话 |
| Hunk | `modem-dev/hunk` | 10080 | 终端与网页共享审查会话的 diff 审查工具 | `--web` 一次只服务单个完整文件，目录树浏览留在终端 |
| FileBrowser Quantum | `gtsteffaniak/filebrowser` | 9728 | 轻量网页文件管理器，带代码编辑 | 已移除 shell 命令，无 Git diff 界面；对比表标最低内存要求 512 MB |
| OpenSumi | `opensumi/core` | 3660 | AI Native IDE 框架，内置 MCP Client | 需按模板工程用 yarn 组装启动，非单命令即开工具 |
| difit | `yoshiko-pg/difit` | 3415 | GitHub `Files changed` 风格本地 diff 网页 | 批注一键复制 prompt；只看 diff 范围，不逛未改文件 |
| Tern | `stencil-hq/tern` | 2997 | 本机已装的终端，自带网页端与 File/Git 块 | 与 `omp` 共用同一后台进程；`1.0.3` 左侧有 `Files` / `Changes` / `Branches & tags` 切换，`⌥⌘L` 把选区连路径和行号发给 `omp` |
| Cloud Commander | `coderaiser/cloudcmd` | 2046 | Node.js 网页文件管理器，带编辑器与终端 | 无专门 Git diff 界面 |
| px0 | `px0-ai/px0` | 2041 | Go 单二进制的审阅工作台兼编辑器 | 全仓浏览、SSE 实时工作区 diff、选中行派发本地 CLI harness；暂缺 `omp` 与任意双分支对比 |
| Crit | `tomasz-tomczyk/crit` | 1454 | Go 单二进制，审计划、diff、运行中网页、画布 | `integrations/` 直接带 `omp/`、`omo/`、`opencode/`、`codex/` 等目录；与 Plannotator 高度重合 |
| Atheos | `Atheos/Atheos` | 680 | 轻量 PHP 网页编辑器 | 依赖 PHP 环境，Git 插件传统，与命令行 agent 流程脱节 |
| diffx | `wong2/diffx` | 225 | 本地 Git diff 审查网页 | agent 可经 API 回复并标记 resolved；不逛未改文件 |
| diffle | `moritzwilksch/diffle` | 217 | 带 LSP 的本地 Git diff 审查网页 | 浏览器内可跳定义、查引用、只读打开未改文件；`diffle skill` 可接 `omp` |
| wede | `vul-os/wede` | 27 | 约 19 MB 的 Go 单二进制网页 IDE | 文件树、LSP/DAP、Git 暂存与 inline diff；极早期项目，无专门 agent 批注回流 |

## 关键能力差别

### px0：外部独立替代的首选

- 官方定位是 review workbench 兼 speed-first IDE，单静态 Go 二进制，无 Electron、无 Node、无 CGO，MIT 协议。
- 文档声明服务端常驻约 20–30 MB RSS，加上单个浏览器标签页合计约 100–180 MB；空闲 15 秒归还内存。这些数字来自项目方文档，未在本机 WSL 实测。
- 2026-12-24 本机实装 `v0.1.21`（`linux/amd64`）：单二进制实测 `15.3 MiB`（`16,072,888` 字节，与 `docs/features/remote-workspaces.md` 所写 `~3.5 MB` 不符）；`px0.service` 空载 workbench 启动后 systemd 观测内存为 `7.6M`，并已接入 `uv-bun` 自动更新（详见 [px0 在 WSL2 中的安装、自启部署与 uv-bun 维护](px0-wsl-setup-and-uv-bun-updates.md)）。
- 侧栏在 `Files` 与 `Changes` 间切换；SSE 监听 `.git/index`、`.git/HEAD` 实时刷新；`Ctrl+D` 切源码与 split/unified diff；支持逐文件暂存、提交、推送、unpushed commits 和 PR 审查。
- 框选代码按 `Alt+E` 可派发给本地 harness，内置列表含 `claude`、`gemini`、`cursor-agent`、`agy`、`opencode`、`codex`、`aider`、`goose`。
- 已核查的局限：内置 harness 不含 `omp`（`#200`、`#285` 开放）；不支持任意分支/ref 对比（`#271`）；不支持双文件分屏（`#284`）；嵌套子仓库无 diff（`#282`）；`#268` 报 Settings 与 `/api/settings` 明文返回 forge token，只适合绑在 `127.0.0.1` 本机使用。

### 专精 diff 工具怎样选

- `diffle`：Rust + TS 独立二进制。除一般 diff 审查外，能用本机 `PATH` 上语言服务器做 `gd` 跳定义、`gA` 查引用、`gh` 悬停，`F` 展开完整文件；agent 侧有 `diffle comments list/reply`、guided tour 与 `diffle skill`。限制是入口仍为 diff 而非常驻全仓目录树，大仓库开 LSP 会带语言服务器开销。
- `Hunk`：终端与本地网页共享同一审查会话，支持 `--watch`、Git/Jujutsu/Sapling 与 `HUNK_REVIEW_FRAME_ORIGINS` 嵌入本地工具 iframe；`hunk open <file> --web` 一次只看单个完整文件，目录浏览、`hunk log`、`hunk status` 留在终端。
- `difit`：Node.js 21+；`npx difit . --include-untracked`；`Copy Prompt` 复制批注；只看 diff 范围，无双向线程 API。
- `Crit`：Go 单二进制；覆盖计划、diff、运行中网页、静态 HTML、Excalidraw 与分章导览；与已装 Plannotator 功能重合。
- `diffx`：Shiki 高亮、XML 结构化评论导出、agent 经 API 回复并实时标记 resolved；同样只看 diff 范围。

### 通用网页编辑器与工作台

- `wede`：约 19 MB Go 单二进制 + React 19，含文件树、多项目 workspace、LSP/DAP、Git 暂存与 inline diff、commit 图、浮动终端和 Yjs 协作；项目极早期（27 stars），README 提醒 editor 分享链接等同宿主机 shell 权限。
- `FileBrowser Quantum`：Go 单二进制，多源目录、搜索、预览与编辑；移除了 shell 命令，无 Git diff 界面，对比表标最低内存要求 512 MB。
- `Cloud Commander`：Node.js 文件管理器，带编辑器与终端；无专门 Git diff 界面。
- `Atheos`：PHP + JS 网页编辑器；依赖 PHP 环境，与命令行 agent 流程脱节。
- `OpenSumi`：TypeScript MIT 的 IDE 框架，需按模板工程用 yarn 组装启动。
- `JupyterLab + jupyterlab-git`：成熟但面向数据科学，Python 服务进程不算极轻，无命令行 agent 批注闭环。
- `CloudCLI`：Node.js v22+；`npx @cloudcli-ai/cloudcli` 默认 `http://localhost:3001`；带聊天、终端、文件树与 Git 浏览器；面向 Claude Code、Cursor CLI、Codex，不原生识别 `omp`。
- `OpenCode Web`：`opencode serve` 与 `opencode web` 自带密码保护网页端；只覆盖 OpenCode 自身会话。

### 本机已有拼图

- **Plannotator**：已通过 `/plannotator-review`、`/plannotator-annotate` 接入 OMP，负责按次审阅和批注回传；与 `Crit`、`difit`、`diffx` 功能重叠，不必再叠加同类工具。
- **Tern 网页端**：与本机终端、`omp` 共用同一个 Rust 守护进程，自带 `File` 块（Rope 编辑器、LSP 3.17、Markdown/Mermaid/PDF/图片查看）与 `Git` 块（commit 图、按行暂存、带行评论的 Review）；开源 `1.0.3` 左侧新增 `Files` / `Changes` / `Branches & tags` 一键切换。本机当前为 `1.0.2`。

## 停服、归档与桌面形态

- `BloopAI/vibe-kanban`（29076 stars）：README 顶部写明 `Vibe Kanban is sunsetting.`，附 `https://www.vibekanban.com/blog/shutdown`；开放 issue 含 `#890` 与 `#3352` 的内存增长报告。
- `filebrowser/filebrowser`（35800 stars）：`Archived: true`，活跃继任分叉为 FileBrowser Quantum。
- `icecoder/ICEcoder`（1416 stars）：`Archived: true`。
- `d-kimuson/claude-code-viewer`（1313 stars）：`Archived: true`。
- `gitbutlerapp/gitbutler`（22132 stars）：Tauri/Rust 桌面客户端，不提供浏览器服务端。
- Zed 浏览器版：第三方核对页 `https://adecomparison.com/ade/zed/` 标注 2026-11-07 核验，写明浏览器版本尚未提供。
- 仓内既有记录：JetBrains Projector 独立版暂停、CodeCanvas 停更；Gateway 与 Air 为原生桌面客户端。

## 证据边界

- 所有星数、归档状态、更新日期、README、docs 与开放 issue 均为 2026-12-23 / 2026-12-24 一手直读。
- px0 加上浏览器标签页的 100–180 MB 总占用、ttyd 组合约 15–60 MB、FileBrowser Quantum 最低 512 MB 等数字来自官方或社区文档声明；px0 在本机仅测得 `v0.1.21` 空载 workbench 服务端内存 `7.6M`，尚未做打开大仓库及 Windows 浏览器点验。
- 本机 Tern 与 Plannotator 的能力来自仓内既有实测 wiki 记录，不是本次重新实测。
- 极早期仓库（`hokaccha/givy`、`tuist/guck`、`PeterKnego/roost`、`arnabk/agentgrove`、`Ucok23/vidian`、`b7r-dev/gerve`、`BackendStack21/codeviewer`、`brainplusplus/9ed`、`Panth977/code-shell`）未纳入主力对比表。

## See Also

- [px0 在 WSL2 中的安装、自启部署与 uv-bun 维护](px0-wsl-setup-and-uv-bun-updates.md)
- [长时间自主编码后的审查策略](../harness-engineering/long-running-agent-review-strategies.md)
- [ADE 候选清单](../agent-development-environments/ade-candidate-inventory.md)
- [Plannotator OMP 长审查实战手册](../herdr-plannotator/plannotator-long-review-playbook.md)
- [Tern 开源版功能全景与界面布局图谱](../tern/open-source-features-and-ui-layouts.md)
- [VS Code serve-web 的设置分层：浏览器 User 与 WSL Remote](../vscode/serve-web-settings-layers.md)
