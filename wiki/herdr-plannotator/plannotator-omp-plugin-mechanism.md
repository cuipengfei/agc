# Plannotator OMP 插件运行机制：slash command 归属、浏览器服务链路与 node-pty 编译门

> Sources: 本机诊断与源码阅读，2026-09-27；本机 OMP pi-extension 0.28.12 实测，2026-10-11；本会话 OMP 19.2.0 与 pi-extension 0.29.3/0.29.4 实测，2026-11-25；本机 OMP 19.2.1 与 pi-extension 0.29.5 实测，2026-11-27；本机 `omp/19.8.14` ACP 模式配 `oc-acp-client` 实机观察与源码核对，2026-12-25；本机 Plannotator 0.29.56 Markdown 渲染与升版 CLI 绕行实测，2026-12-27
> Raw: [Plannotator OMP 插件升级失败：node-pty 编译门与 node-gyp 修复](../../raw/herdr-plannotator/2026-09-27-plannotator-node-pty-node-gyp-upgrade-failure.md); [Plannotator OMP 插件 slash command 归属与浏览器服务链路](../../raw/herdr-plannotator/2026-09-27-plannotator-omp-plugin-slash-command-and-serving.md); [Plannotator agent tool 注入、Quick Labels 与 config.json 键清单](../../raw/herdr-plannotator/2026-10-11-plannotator-agent-tool-and-quick-labels.md); [OMP 19.2 legacy pi-tui 拒绝与本机补丁](../../raw/herdr-plannotator/2026-11-25-omp-19-2-pi-tui-rejection-and-local-patch.md); [0.29.5 加载恢复](../../raw/herdr-plannotator/2026-11-27-plannotator-0-29-5-omp-loader-recovery.md); [Plannotator OMP 扩展命令面、参数解析器与本地原型实测](../../raw/herdr-plannotator/2026-12-12-omp-command-surface-and-probe-results.md); [OMP ACP 实机交互边界与 Context7 HTTP 迁移实录](../../raw/omp/2026-12-25-omp-acp-live-boundaries-and-context7-http.md); [Plannotator 0.29.56 Markdown 视觉块渲染、HTML 清洗边界与升版 CLI 绕行实测](../../raw/herdr-plannotator/2026-12-27-plannotator-markdown-alerts-and-html-sanitization.md)
> Updated: 2026-12-27

## Overview

Plannotator 以两条互不依赖的通道存在于本机：OMP 插件 `@plannotator/pi-extension`（2026-10-11 实测 0.28.12）在 OMP 进程内注册原生 slash command、`plannotator` agent 工具并自建 HTTP 服务器供浏览器标注；`~/.claude/skills` 下的同名 skill 家族（安装者未验证）让 agent shell 出去调独立二进制（`~/.local/bin/plannotator`）。OMP 插件的升级受 node-pty 原生编译门约束：node-pty@1.1.0 的发布包不含 linux-x64 预编译产物，Linux 下安装脚本需 node-gyp 现场编译，缺它则整个插件安装失败。0.28.12 起插件通过 `pi.registerTool` 注册 `plannotator` agent 工具，其开关链（env → config.agentTool → 主机默认值，Pi 默认关）详见 [Plannotator agent tool 注入与 Quick Labels 机制](plannotator-agent-tool-and-quick-labels.md)。

## 双通道总览

**插件通道（OMP 内）**：`pi-extension` 的 `index.ts` 用 `pi.registerCommand` 注册四个原生 slash command（0.27.21 实测行号）：`plannotator-plan-mode`（663 行）、`plannotator-review`（670 行）、`plannotator-annotate`（770 行）、`plannotator-last`（1071 行）。插件 manifest 只有 `extensions` 与 `skills` 两项——skills 仅一个 `skills/plannotator/SKILL.md`，没有 commands 字段；命令全靠扩展代码在运行时注册。

> **Status: Outdated** (2026-12-12)
> 以上是 0.27.21 快照；当前 0.29.x 注册 5 个原生命令，见下方 2026-12-12 复核小节。

**skill 通道（~/.claude/skills）**：`~/.claude/skills/plannotator-last/SKILL.md` 声明 `allowed-tools: Bash(plannotator:*)`，正文是 bang 命令 ``!`plannotator annotate-last $ARGUMENTS` ``——agent 以 Bash 执行，PATH 解析到独立 CLI 二进制。家族共四个实体目录（plannotator、plannotator-annotate、plannotator-last、plannotator-review，修改时间 2026-09-27 10:25）加三个软链进 `~/.agents/skills`（plannotator-compound、plannotator-setup-goal、plannotator-visual-explainer）。安装者未验证，仅有软链结构与修改时间证据。

两通道只是同名，各用各的实现：OMP 里敲 `/plannotator-last` 走插件注册的原生命令，不调全局二进制；skill 文件被哪个宿主加载未验证，但其执行内容是调 CLI。

**agent 工具通道（0.28.12 起）**：插件 `index.ts` 用 `pi.registerTool` 注册 `plannotator` 工具（工具名常量 `generated/plannotator-tool.ts`，值 `'plannotator'`，schema 五个 action：annotate/review/last/list/close）。注册与否由 `resolveAgentTool(loadConfig(), process.env, "pi")` 判定，Pi 主机默认关；注册时 `defaultActive: false`，`session_start` 有交互 UI 时激活。它把 Plannotator 的能力以工具形式暴露给 agent 直接调用，与 slash command 通道（用户敲命令）和 skill 通道（agent 调 CLI）并列。

## /plannotator-last：注册与数据流

处理器（index.ts:1073 起）全链路：

1. `parseAnnotateArgs` 解析 `--gate`（Stop-hook 审查门用）
2. `hasPlanBrowserHtml()` 检查打包 HTML 资产，缺失直接报错返回
3. `currentPiSession.update(ctx)` 更新会话快照，`getLastAssistantMessageSnapshot(ctx)` 取最后一条 assistant 消息（取不到则报错返回）
4. `getRecentAssistantMessages(ctx, 25)` 取最近 25 条，多于一条时供界面挑选
5. `startLastMessageAnnotationSession(ctx, snapshot.text, gate, pickerMessages)`（plannotator-browser.ts:861）启动会话，返回带 `url` 的 session 对象
6. `session.waitForDecision()` 挂起等待；用户批注完成后把反馈经 `sendUserMessageWithCurrentSessionFallback` 以 `followUp` 发回 OMP 会话

命令处理链（取消息到回传）不调用 `plannotator` CLI，数据直接来自活会话的 ctx。边界说明：插件其他模块确实使用 `child_process`——`server/network.ts:322` spawn 浏览器启动器 glimpseCli、`:406` spawn 浏览器命令——但那不属于命令处理链，也不提供标注内容。

**候选列表的边界**：`getRecentAssistantMessages(ctx, 25)` 的结果在命令执行时生成，打开页面之后产生的新消息不会进入该页面。列表只含 assistant 的文本消息；用户消息、工具调用与工具结果不在其中。一次打开可以在候选之间切换并按同一批次提交反馈。因此「一次打开标注多条近期回复」成立，而「一次打开覆盖整个会话并自动追加后续消息」不成立；各标注入口的完整对照见 [Plannotator 能标注哪些面](plannotator-annotatable-surfaces.md)。

**`omp acp` 外部客户端兼容边界（2026-12-25）**：在 OpenCode v2 TUI 经 `oc-acp-client` 连接 `omp acp` 的实机场景中，`/plannotator-last` 打开浏览器后立即返回（`index.ts:967-970`），`omp acp` 随即结算该轮并执行 `promptTurn.unsubscribe()`。用户提交批注后，插件经 `pi.sendUserMessage(...)`（`index.ts:353`）将反馈送入 OMP 会话，OMP 在后台静默跑了 `7` 轮工具而不向 ACP 客户端推送 `session/update`（`#handleLifetimeEvent` 只转发 `6` 类元事件），期间在前端新发的两条提问也未出现结算且未进入 JSONL。完整事件取证与待抓包验证的 `RequestError.sessionBusy` 假说见 [OMP ACP Server 模式（omp acp）](../omp/omp-acp-server-mode-capabilities-and-limits.md)。


## 浏览器服务链路

标注界面由插件进程内的 HTTP 服务器提供：

- `server/serverAnnotate.ts:711` `createServer`（`node:http`），`:1202` `listenOnPort(server)` 绑端口
- 批注回传是 HTTP POST，不是 WebSocket：`/api/approve`（:1107）、`/api/feedback`（:1148）；其中 `/api/feedback` 不做请求体类型校验（:490-491 注释，与 `/api/approve` 不同）
- 端口选择见 `server/network.ts:197` 的 `listenOnPort`：支持 `PLANNOTATOR_PORT` 环境变量（单端口或区间段形式），占用时重试（MAX_RETRIES 5 次、间隔 500ms）
- 页面是打包资产：包根目录的 `plannotator.html`、`review-editor.html`；`hasPlanBrowserHtml()` 就是防资产缺失的闸门（缺失提示「Run 'bun run build' in the pi-extension directory」）

## node-pty 编译门

**依赖链**：`@plannotator/pi-extension` → `@plannotator/webtui@0.1.0` → `node-pty@^1.1.0`（bun.lock 118 行与 320 行；pi-extension package.json:61）。node-pty 提升到 OMP 插件共享 node_modules 顶层（`/home/cpf/.omp/plugins/node_modules/node-pty`）——所有插件共用一个 node_modules，任一插件的安装脚本失败会拖垮全部插件安装。

**缺口**：node-pty@1.1.0 的 `prebuilds/` 只有 darwin-arm64、darwin-x64、win32-arm64、win32-x64 四个平台，没有 linux-x64（安装副本实测）。Linux 下安装脚本检测不到平台目录就回退源码编译，需要 node-gyp。

**故障形态**：`node-gyp: command not found` → 安装脚本 exit 127 → `bun install` 失败。实测一次常规升级（0.27.20 → 0.27.21）即触发 node-pty 重建，plannotator 升级与 ponytail Git 刷新双双 aborted。

**修复**：`bun add -g node-gyp`（装得 13.0.2）后重跑 `uv-bun --up`，plannotator 升至 0.27.21，健康检查 5 ok，`build/Release/pty.node` 编译产物生成。本机 g++/cc/make/python3 与 Node v24.21.0 本就齐全，缺的只有 node-gyp。

**决策**：node-gyp 常驻全局。node-pty 的 Linux 预编译缺口是其发布形态决定的，不会自行修复；插件升级重新解包 node-pty 时会再次需要 node-gyp；node-gyp 自身是纯 JavaScript 驱动包，常驻代价近零。

**边界认知**：OMP 插件健康检查做安装面存在性验证（基础目录、共享 node_modules、manifest 与 tools/hooks/extensions 路径；检查项随本机插件和 manifest 字段变化），不加载 pty.node，也不导入扩展入口。2026-09-27 的 node-pty 实例是 5 项 ok；2026-11-25 的 OMP 19.2 兼容实例是 8 项 ok。终端能力有优雅降级：`generated/agent-terminal.ts:17-22` 定义了 `webtui-unavailable`、`pty-unavailable` 等禁用原因，导入 `@plannotator/webtui` 失败时禁用终端桥接（server/agent-terminal.ts:12 起），其余功能不受影响。

## OMP 19.2 legacy pi-tui 兼容门

2026-11-25 实测，OMP 19.2.0 会拒绝仍导入旧 `@earendil-works/pi-tui` 的扩展入口。`@plannotator/pi-extension 0.29.3` 与已发布的 `0.29.4` 都在 `index.ts` 导入 `Key` 并注册 `Ctrl+Alt+P`，直接走 OMP `loadExtensions()` 会报 legacy `pi-tui` 拒绝；同一状态下 `omp plugin doctor --json` 仍报告 8 项 `ok`。doctor 的 8 项是本轮本机快照，不是固定检查数。

不使用 `Ctrl+Alt+P` 时的本地补丁，是删除 `Key` import 和 shortcut 注册；补丁后 `loadExtensions()` 返回 `errors: []`、`extensions: 1`。该补丁会被后续安装或升级覆盖，详见 [Plannotator pi-extension 的 OMP 19.2 legacy pi-tui 拒绝](plannotator-pi-extension-omp-19-2-pi-tui-rejection.md)。

2026-11-27 实测，0.29.5 已移除运行时 `@earendil-works/pi-tui` 导入，快捷键改用字符串参数 `pi.registerShortcut("ctrl+alt+p", ...)`。在 OMP 19.2.1 上按直接加载 `index.ts` 与按 `pi.extensions` 加载包目录两种入口，`loadExtensions()` 均返回 `errors: []`、`extensions: 1`，当前安装不需要本地补丁。

## slash command 归属排查流程

同名命令在不同宿主可能分属两个实现，排查时两条通道都查：

1. **宿主的原生命令注册机制**：OMP 插件查扩展源码的 `pi.registerCommand` 调用（以及 commands 目录机制）
2. **同名 skill 文件的实际执行内容**：读 SKILL.md 的 bang 命令与 `allowed-tools`，确认它 shell 出去调什么二进制

两条通道的结论可能完全不同（本案：插件通道进程内自处理，skill 通道调独立 CLI），只查一条会得出错误归属。

## 2026-12-12 复核：命令面与参数边界

0.29.x 的五个原生命令注册点位于 `index.ts:956/1652/1660/1680/1712`；`auto-reload.ts:369` 的命令仅在 Pi 注册。

- review 参数白名单见 `generated/review-args.ts:87-205`；annotate 参数白名单见 `generated/annotate-args.ts:49-65`。
- `--patch-file -` 在 `plannotator-browser.ts:774-782` 被拒绝。
- 内置 `plannotator` 工具的 `options` 只含 `base`、`markdown`、`guide`。
- 多文件 bundle 与自然语言容错已在 Bun 原型中实测；浏览器点击交互未实测。

## 2026-12-27 补记：Markdown 视觉块边界、升版 CLI 绕行与内置 skill 覆写

- **HTML 清洗与原生彩色块（v0.29.56 实测）**：前端 DOMPurify 白名单 `ALLOWED_ATTR` 不包含 `style`（仅通过 hook 对受限 `SPAN`/`FONT` 颜色做特判），在 Markdown 审阅文档里需要分色高亮段落时应直接使用原生 GitHub Alerts（`> [!NOTE|TIP|WARNING|CAUTION|IMPORTANT]`，第二行支持可选 emoji 加粗自定义标题并空一行写正文，内部完整渲染嵌套引用与列表）或 `:::tip` 类 directive 容器。5 份双语章节内实测 15 处 Alert（`badHeaders=0`）均正常着色并回传 11 条批注。
- **中途升版需 `/restart` 的 CLI 绕行**：本机 `/home/cpf/.local/bin/plannotator` 在会话进行中升级（如 `0.29.51 -> 0.29.52`、`0.29.55 -> 0.29.56`）后，OMP 内置 `plannotator` 工具会以退出码 1 拒绝启动并要求 `/restart`。不愿打断会话时，可直接用独立 CLI 后台拉起有序多文件会话：`/home/cpf/.local/bin/plannotator annotate <file1> <file2> ... --gate --json`，提交后读取 stdout JSON。
- **内置 skill 覆写边界**：`/home/cpf/.agents/skills/plannotator-annotate/SKILL.md` 与 `/home/cpf/.claude/skills/plannotator-annotate/SKILL.md` 虽未登记在 `~/.agents/.skill-lock.json`，但由 `plannotator` 二进制升级器同步写入（与二进制更新时间戳紧邻 10 秒内），手工修改会在下次升级时被覆写。

## See Also

- [OMP ACP Server 模式（omp acp）：协议边界、能力留存与斜杠命令裁剪](../omp/omp-acp-server-mode-capabilities-and-limits.md) — 异步 `pi.sendUserMessage()` 扩展在 `omp acp` 下的退订静默与交互边界
- [Plannotator pi-extension 的 OMP 19.2 legacy pi-tui 拒绝](plannotator-pi-extension-omp-19-2-pi-tui-rejection.md)
- [Herdr + Plannotator 工具链全量 Reference](toolchain-reference.md)
- [Plannotator 能标注哪些面](plannotator-annotatable-surfaces.md)
- [Plannotator agent tool 注入与 Quick Labels 机制](plannotator-agent-tool-and-quick-labels.md)
- [Plannotator OMP 长审查实战手册](plannotator-long-review-playbook.md)
