# OpenCode v2 作为 ACP 客户端：外部桥接与三家 Provider 插件机制对照

> Sources: GitHub API 与源码直读（`anomalyco/opencode`、`pi-is314/opencode-acp-client`、`armedi/opencode-acp-provider`、`noonomyen/opencode-acp-provider`、`Jibbarth/opencode-acp-provider`、`spequer/opencode-acp-gui` 及四家同名仓）；npm registry 元数据；本机 `opencode --version` 与 `omp --version` 输出，2026-12-24 采集；本机 @oh-my-pi/pi-coding-agent 19.8.14 源码与 oc-acp-client（main b93737b）实跑冒烟，2026-12-24 补采；2026-12-25 补会话安装接入、uv-bun 追踪、插件加载与全屏实机进程/内存采样
> Raw: [OpenCode v2 ACP 客户端生态与桥接审计](../../raw/opencode/2026-12-24-opencode-v2-acp-client-ecosystem-and-bridge-audit.md); [OMP ACP 服务端能力与斜杠命令审计](../../raw/omp/2026-12-24-omp-acp-server-capabilities-and-slash-commands-audit.md); [OMP mcp.acpServers 源码核验与 omp acp 实跑记录](../../raw/omp/2026-12-24-omp-acp-mcp-acpservers-and-bridge-smoke.md); [OpenCode TUI 外壳 + OMP ACP 内核安装与接入记录](../../raw/opencode/2026-12-25-opencode-acp-client-main-install-uv-bun-and-omp-wiring.md); [OpenCode v2 TUI + OMP ACP 实机运行拓扑、资源账单、轻量裁剪与界面行为实录](../../raw/opencode/2026-12-25-opencode-tui-omp-acp-live-runtime-and-trimming.md)
> Updated: 2026-12-25

## 概览与核心结论

OpenCode v2 原生支持 Agent Client Protocol（ACP），但官方只实现了 **ACP Server** 方向（`opencode acp`，供 Zed 等外部客户端接入 OpenCode 内核），尚未合并通用的 **ACP Client** 能力。如果想用 OpenCode v2 的界面去驱动外部 ACP agent（例如 `omp acp`），目前只能依靠社区项目。

按源码机制划分，社区存在三条互不兼容的路线：一条外部桥接服务路线（`pi-is314/opencode-acp-client`），以及两条内部机制相反的原生 `@opencode/plugin` provider 路线（`armedi` / `noonomyen` 保留外部 agent 工具循环；`Jibbarth` 由 OpenCode 接管工具执行）。

在「借用原版 OpenCode v2 TUI 渲染、保留完整 OMP harness 与会话持久化」的目标下，`pi-is314/opencode-acp-client`（须从 `main` 分支安装以包含 OpenCode `v2.6.0+` 修复）边界最干净；需要 OpenCode Desktop / Web 界面或在同一会话里混用原生模型时，才转向 `armedi/opencode-acp-provider`。所有四家项目均为 0–7 星的早期个人仓库，均未在测试矩阵中验证过 `omp acp`，上机表现仍待实测。

## OpenCode 上游 ACP 角色现状

- **原生服务端已就绪**：`anomalyco/opencode` 的 `services/site/src/docs/content/cli/acp.mdx` 记录了 `opencode acp` 子命令，通过 stdio 启动符合 ACP 规范的 agent 服务端，给外部编辑器连接 OpenCode。
- **原生客户端尚未合并**：上游通用 ACP Client 需求追踪在 `anomalyco/opencode` Issue `#66354`（截至 2026-12-24 仍为 `open`）。外部贡献者 `@40960` 提交的 PR `#68406`（`open`、无标签、未合并，改动 `112` 个文件、`+10499/-284` 行）尝试引入原生 ACP 客户端并优先针对 Antigravity，目前仍无合并结论。
- **本机对照版本**：核查当日宿主机 `opencode --version` 为 `2.6.7`，与 `omp/19.8.11` 并存。OpenCode v2 客户端通过 `opencode --server <url>` 连接兼容的 HTTP/SSE 服务端，这是外部桥接能够不改 OpenCode 二进制而直接复用的接入点。

## 四家方案机制对照

以下四家通用 ACP 接入项目全部面向 OpenCode v2，但对 harness 归属、工具执行权与会话管理的切分完全不同（快照日期 `2026-12-24`）：

| 仓库 | 接入形态 | 工具与 harness 归属 | 界面支持与运行时 | 活跃度与已知边界 |
|---|---|---|---|---|
| `pi-is314/opencode-acp-client` | 外部 HTTP/SSE 桥接 + CLI 启动器 | 外部 ACP agent 全权接管（OpenCode 服务端不启动） | 仅 TUI；Node `>=20`、`opencode >= 2.0.0` | `7`★ / `3` forks，Apache-2.0，`2026-12-23` 推送；不支持 Web/Desktop；未测 `omp` |
| `armedi/opencode-acp-provider` | 原生 `@opencode/plugin`（npm `1.1.5`） | 外部 ACP agent 执行工具（`providerExecuted: true`） | TUI / Desktop / Web；Node `>=24` | `0`★ / `1` fork，MIT，`2026-12-05` 推送；纯文本无图、无用量统计；未测 `omp` |
| `noonomyen/opencode-acp-provider` | 原生 `@opencode/plugin`（`0.1.0`） | 外部 ACP agent 执行工具（`providerExecuted: true`） | TUI / Desktop / Web；`@opencode/plugin ^2.4.4` | `0`★ / `0` forks，`package.json` 声明 MIT，`2026-12-06` 推送；极早期；未测 `omp` |
| `Jibbarth/opencode-acp-provider` | 原生 `@opencode/plugin`（`@barth/opencode-acp-provider` `0.1.0`） | OpenCode 接管工具执行（外部 agent 降为纯 LLM） | 仅依赖 `@opencode/plugin ~2.2.6` | `2`★ / `2` forks，MIT，`2026-11-22` 推送；与保留外部 harness 目标相悖 |

### 路线一：外部桥接服务 `pi-is314/opencode-acp-client`

该项目不通过 `opencode plugin add` 注入 OpenCode 内部，以独立 Node.js 桥接服务和 `oc-acp-client` 启动器运行（见其 `docs/ARCHITECTURE.md`）：

```text
原版 opencode v2 TUI (--server) ──HTTP + SSE──▶ opencode-acp-client ──ACP stdio──▶ 外部 ACP Server（如 omp acp）
```

1. **进程分工**：启动器先拉起本地 HTTP/SSE 桥接（支持后台守护服务模式或 `--standalone` 单次模式），再以 `--server <url>` 启动宿主机原版 `opencode` TUI；OpenCode 自身的主服务端与 agent loop 全程不启动，只按需运行一个约 `150 MB` 的辅助 `opencode serve` 处理 TUI 的 `fs/read`、`fs/list`、`fs/find`。后端通过 stdio JSON-RPC 拉起目标 ACP agent，相同 `(command, args)` 复用进程并以 `session/new` 承载多会话。

> **Status: Outdated** (2026-12-25)
>
> 本机 `opencode v2.6.7` + `oc-acp-client`（`main` `b93737b`）实测与源码直读（`dist/index.js:3089-3093`、`dist/service-server.js:194-260`）显示：`--standalone` 默认同样会预热本地 `opencode serve` helper，且它共享 `/home/cpf/.config/opencode/` 并自动拉起全部 OpenCode 侧本地 MCP，实际合计 `6` 个进程、PSS `651.0 MiB`（占整条链 `36.6%`，高于文档估算的 `150 MB`）。传 `--opencode-bin /bin/false` 可禁用 helper（降至 `0` 个 `opencode serve`，仅牺牲 `/api/fs/*` 与 `/api/pty/*`），详见 [OpenCode TUI 外壳 + OMP ACP 内核](opencode-acp-client-main-install-and-omp-acp-wiring.md)。
2. **协议翻译与控制面**：TUI 发出的 `POST /api/session/:id/prompt` 被转成 ACP `session/prompt`，ACP 回传的 `session/update` 翻译成 OpenCode v2 SSE 事件；`request_permission` 转成 TUI 权限确认，`elicitation/create` 表单接入 TUI 弹窗；`GET /api/command` 与 `POST /api/session/:id/command` 将 agent 通过 `available_commands_update` 宣告的斜杠命令接入 `/` 菜单。OpenCode 自带的 `models`、`mcp`、`plugin`、`auth` 与会话导入导出路由被刻意省略，配置和会话全部留给外部 agent。
3. **`v2.6.0+` 兼容性与安装版本分界**：npm 上 `0.4.0-rc.0` 发布于 `2026-12-15`，早于 OpenCode `v2.6.0+` 的 tab 状态隔离变更。在 `v2.6.0+` 下，若独立状态目录缺少记录桥接 URL 的 `service.json`，OpenCode 的 `ServiceConfig.storageKey` 会退回 `tabs-<sha256(url)>.json`，导致端口变动或 `--standalone` 启动后丢失已打开的标签页。仓库在 `2026-12-22` 合并 PR `#42`（提交 `05c07b7d`、`e15a8fbc`，合并提交 `ac40fc7a`）修复了 `prepareTuiEnv()` 写入 `service.json` 的逻辑；配本机 `opencode 2.6.7` 时必须从 `main` 分支安装，不能用 npm `0.4.0-rc.0`。
4. **测试覆盖与已知缺口**：按 `docs/COMPAT-OPENCODE.md`、`docs/KNOWN-ISSUES.md` 与 `docs/AGENT-CAPABILITIES.md`，仓库包含 `785` 条单元测试与 `25` 条 tmux 真实 TUI 测试（历史版本兼容验证覆盖至 `v2.4.6`，含 `pi-acp` 等 `13` 个已测 agent，不含 `omp acp`）。公开已知限制包括：Web UI 与 Desktop 明确不支持（`161` 条路由中有 `89` 条未匹配）；存在一条尚未定位的偶发缺陷——在输入框打字时最近一轮已完成对话可能从界面消失；`!shell` 绕过 ACP 且重启后不留在历史中；`/undo` 无对应 ACP 动词；启动时有 N 个打开标签页会立刻触发 N 次 agent 加载。
5. **与 `omp acp` 联用的 MCP 断层**：`src/acp/client.ts` 在 `session/new` 与 `session/load` 中固定传入 `mcpServers: []`。而 `omp acp` 服务端（`packages/coding-agent/src/main.ts:656`）明确关闭本地 MCP 自动发现（`enableMCP: false`），要求由客户端经 `session/new.mcpServers` 注入。两者叠加会导致 OMP 本地配置的全部 MCP 工具在联用时不可用。

> **Status: Outdated** (2026-12-24)
>
> 该结论仅适用于未配置 `mcp.acpServers` 的默认状态。本机 `omp/19.8.14` 源码（`src/mcp/settings.ts`、`src/modes/acp/acp-agent.ts:3690-3715`）已内置白名单配置 `mcp.acpServers`（精确名称匹配、无通配符、仍受 `enabled: false` 等规则约束），可将磁盘 `.mcp.json` / `~/.omp/agent/mcp.json` 中具名 server 加载进 `omp acp` 会话并继承给 ACP 子代理（`#23522`），本机 `omp/19.8.14` 收到 `mcpServers: []` 时已实测恢复工具暴露。

### 路线二：保留 agent 工具循环的原生插件（`armedi` 与 `noonomyen`）

这两家均实现为 OpenCode v2 原生 `@opencode/plugin`，将外部 ACP agent 注册为 OpenCode 内的一个 provider，通过 AI SDK `LanguageModelV3`（`specificationVersion: "v3"`）桥接流式输出：

- **`armedi/opencode-acp-provider`（npm `1.1.5`）**：在 `src/language-model.ts` 中把外部 agent 执行的工具调用标为 `providerExecuted: true`，使 OpenCode 仅绘制原生工具卡片而不抢先执行工具；`src/acp-tools/fallback.ts` 的 `resolveFallback` 按 ACP 工具 `kind`（`execute`、`read`、`edit`、`search`）提供通用卡片映射，未单独适配的 agent 也能显示原生卡片。默认 `includeSystem: false`，且始终剥除 OpenCode 插入用户消息中的 `<system-*>` 块以保护外部 agent 的原始指令；OpenCode 的 `skills`、`commands` 和 MCP 注入均可在配置项中关闭。代价在于外层会话归 OpenCode 管理——新起 ACP session 时按 `historyTurns`（默认 `16`）与 `historyChars`（默认 `8192`）截断回放历史；按 `README.md` 的 Limits 说明，当前仅支持纯文本输入（不转发图片等附件），且不向 OpenCode 上报 token 用量与费用；进程池默认 `maxSessions: 32`、`sessionIdleMs: 1800000`（30 分钟），要求 Node `>=24`。
- **`noonomyen/opencode-acp-provider`（`0.1.0`）**：架构方向一致，`src/aisdk/stream-mapper.ts` 同样发射 `providerExecuted: true` 并处理 `usage_update`、`diff` 与 `terminal` 事件，依赖 `@opencode/plugin ^2.4.4` 与 `@ai-sdk/provider ^3.0.19`，当前处于极早期版本。

### 路线三：由 OpenCode 接管工具执行的原生插件（`Jibbarth`）

`Jibbarth/opencode-acp-provider`（包名 `@barth/opencode-acp-provider`）虽然仓库同名，但设计目标与前两条路线相反。其 `src/core/prompt.ts` 在提示词中要求 ACP agent 不要调用自带工具、只按约定输出调用意图，`src/core/publish.ts` 则将工具执行权留在 OpenCode 侧；依赖锁在 `@opencode/plugin ~2.2.6`。若接上 `omp acp`，OMP 自身的工具执行与编辑策略会被绕过，不符合保留 OMP 内核的要求。

### 生态周边与非 OpenCode 路线

- **单 agent OpenCode 插件与 Desktop 控件**：`system1970/opencode-antigravity-acp`（`89`★，MIT）、`bukanpeneliti/opencode-agy-client`（`2`★，MIT）、`Vdimitrov73/vibe-acp-client`（`5`★，MIT）分别面向单一上游 agent；`spequer/opencode-acp-gui`（`0`★）是一个无构建步骤的 Psychoscript GUI 插件，为 OpenCode `2.6` Desktop 补充 ACP 会话的状态胶囊与控制弹窗。
- **不绑定 OpenCode UI 的 OMP 原生前端**：若目标只是替代 OMP 默认终端渲染、不绑定 OpenCode 的界面与键位，本机已有的 `tern` 及独立 Rust/egui 桌面端 `lavinhoque33/omp-deck`（`29`★，Apache-2.0，`2026-12-23` 推送）走 OMP 原生渲染通道，不存在 ACP 能力折损。

## 同名与近名仓库消歧

检索 `opencode-acp` 关键词时会命中多批名称相近但方向相反或含义无关的项目，选型时必须先核对源码方向：

| 仓库 | Stars（`2026-12-24`） | 实际定位 | 与本页主题的关系 |
|---|---|---|---|
| `gaojunran/opencode-acp-bridge` | `3` | Rust 编写的 ACP Server 代理，将 Zed 等 ACP v1 客户端连向同一个共享 `opencode serve` | 反方向（OpenCode 当后端） |
| `josephschmitt/opencode-acp` | `26` | Node.js ACP 适配器，让 Zed 等客户端通过 stdio 驱动 OpenCode | 反方向（OpenCode 当后端） |
| `atlantech/opencode-acp-client` | `0` | Python stdio JSON-RPC 客户端，供 OpenClaw 驱动 `opencode` 的 ACP 服务 | 反方向（OpenCode 当后端） |
| `ranxianglei/opencode-acp` | `287` | Active Context Pruning（模型自主上下文裁剪）插件 | 同缩写异义，与 ACP 协议无关 |

## 面向「OpenCode TUI + OMP 内核」的选型边界

- **首选 `pi-is314/opencode-acp-client`（`main` 分支）**：适合只用 TUI、希望 OMP 独占工具链、skills、compaction 与原生会话记录（`omp --resume` 可直接续接）的场景；须接受不支持 Desktop/Web、OMP 本地 MCP 工具因 `mcpServers: []` 失效以及已知的偶发 UI 刷新缺陷。（注：默认 `mcpServers: []` 导致的 MCP 失效已可在 OMP 侧通过 `mcp.acpServers` 具名白名单绕过，见上文 Outdated 说明；`main` 分支 `b93737b` 已于 `2026-12-24` 进一步对齐 `opencode v2.6.7` 并可通过 `bun add -g --trust git+https://github.com/pi-is314/opencode-acp-client.git` 安装）。本机安装、uv-bun 更新追踪与现有 TUI 插件核对详见 [OpenCode TUI 外壳 + OMP ACP 内核：opencode-acp-client main 安装、uv-bun 追踪与插件边界](opencode-acp-client-main-install-and-omp-acp-wiring.md)。
- **次选 `armedi/opencode-acp-provider`（npm `1.1.5`）**：适合必须使用 OpenCode Desktop/Web、或希望在同一 OpenCode 会话中随时切换原生模型与外部 agent 的场景；接入 `omp acp` 时应关闭 `skills` 等注入项减少重复，并接受纯文本无图、无用量统计与历史截断重放。
- **排除 `Jibbarth/opencode-acp-provider`**：OpenCode 接管工具执行会抹除 OMP harness 的核心价值。

## 证据边界

以上机制、版本、路由计数与已知缺陷均来自 `2026-12-24` 对各仓库 GitHub API、源码文件、文档、npm registry 与宿主机 CLI 版本的静态直读。同日补采已在本机安装 `pi-is314/opencode-acp-client` `main`（`b93737b`），并对 `omp/19.8.14` 完成无头协议冒烟（`/api/health` 与 `/api/info` 返回 `2.6.7`、`/api/command` 返回 `281` 条命令、`mcp.acpServers` 加载磁盘 MCP 工具）；`2026-12-25` 进一步完成 `opencode v2.6.7` 全屏交互实测，覆盖流式渲染、进程树与 PSS 账单、`--standalone --opencode-bin /bin/false` 裁剪、`eval`→`shell` 工具卡片与 `2.8M (279%)` 上下文表盘行为。权限弹窗与 `elicitation` 表单，以及其余三家原生插件方案（`armedi`、`noonomyen`、`Jibbarth`）仍未在本机实测。

## See Also

- [OpenCode TUI 外壳 + OMP ACP 内核：opencode-acp-client main 安装、uv-bun 追踪与插件边界](opencode-acp-client-main-install-and-omp-acp-wiring.md) — 本机 main 安装、uv-bun 追踪、service 与 --standalone 取舍及 OpenCode v2 插件与 MCP 核对
- [OMP ACP Server 模式（omp acp）：协议边界、能力留存与斜杠命令裁剪](../omp/omp-acp-server-mode-capabilities-and-limits.md) — `omp acp` 服务端的能力保留、缺失项与内置斜杠命令三分表（本机 19.8.11 为 95 条，上游 main 为 96 条）
- [OpenCode V2 迁移：发布、破坏变更与本机兼容性](opencode-v2-migration.md) — OpenCode v2 服务接口、Rust 客户端分支与本机版本背景
- [Antigravity 第三方客户端与 ACP 桥接对照](../ai-coding-agents/antigravity-third-party-clients-and-acp-bridges.md) — 聚焦 `agy acp` 单 agent 插件生态与条款合规分类
- [Tern 开源版功能全景与界面布局图谱](../tern/open-source-features-and-ui-layouts.md) — 不经 ACP 边界、直连 OMP 原生渲染的终端替代方案
