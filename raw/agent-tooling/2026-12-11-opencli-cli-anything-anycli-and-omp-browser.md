# OpenCLI、CLI-Anything、AnyCLI 与 OMP browser prelude 对照摘录

> Source: https://github.com/jackwener/OpenCLI; https://opencli.info/llms-full.txt; https://github.com/HKUDS/CLI-Anything（README.md）; https://github.com/datawhalechina/anycli（README.en.md）; OpenCLI issues #2758、#2770; 本机 OMP 19.5.0 `help://eval/browser`、`help://eval/helpers`
> Collected: 2026-12-11
> Published: Unknown

## 1. `jackwener/OpenCLI`

仓库元数据：Stars 33133 · Forks 3327 · Issues 381 · Language JavaScript · License Apache License 2.0。

README 开头：

> **Convert any website into a CLI & run Browser Use on your logged-in Chrome.**
> Turn websites and browser sessions into deterministic interfaces for humans and AI agents.

> OpenCLI is a **general-purpose browser automation CLI for AI agents** and an **agent-browser alternative** (Apache-2.0, 170+ built-in site adapters). Navigate, inspect, click, fill forms, extract, and screenshot websites through your logged-in Chrome — zero cookie export and zero built-in LLM token overhead.

三种用法（README）：

- **Use built-in adapters** for sites like Bilibili, Zhihu, Xiaohongshu, Reddit, HackerNews, Twitter/X
- **Let AI Agents operate any website** — install the `opencli-browser` skill
- **Write new adapters** end-to-end with `opencli browser` + the `opencli-adapter-author` skill

`llms-full.txt`（v2.1.0）：

- 通过 Browser Bridge Chrome 扩展与本地守护进程（`127.0.0.1:19825`）连接已登录的 Chrome/Chromium；凭据与 cookie 留在本地 Chrome profile 内。
- 默认输出 `{ "ok": true, "data": ... }`；失败输出 `{ "ok": false, "error": { "code", "message", "hint" } }` 并以非零码退出；支持 `--format json|yaml|csv|md|table`。
- 退出码：`0` 成功、`66` 空结果、`69` Browser Bridge 断开、`75` 超时、`77` 需要认证、`78` 配置错误、`130` Ctrl-C。
- 安装：`npm install -g @jackwener/opencli`（Node.js >= 20.18.1）或桌面版 OpenCLIApp；`opencli doctor` 自检；`npx skills add jackwener/opencli` 安装 `opencli-browser`、`opencli-adapter-author`、`opencli-autofix`、`opencli-usage` 四个 skill。
- 适配器编写入口：`opencli adapter init|check|test`；JS 适配器保留 `cli({...})`、`func(args)`、`func(page, args)`。
- 扩展路径（README）：

| Need | Recommended path |
|------|------------------|
| Keep personal website commands in your own Git repo | `opencli plugin create` + `opencli plugin install file://...` |
| Quickly draft a private local adapter | `opencli adapter init <site>/<command>` in `~/.opencli/clis/` |
| Modify an official adapter locally | `opencli adapter eject <site>` + `opencli adapter reset <site>` |
| Publish or install third-party commands | `opencli plugin install github:user/repo` |

- 环境变量：`OPENCLI_BROWSER_COMMAND_TIMEOUT` 默认 `60`；`OPENCLI_PROFILE`；`OPENCLI_VERBOSE` 默认 `false`；`OPENCLI_CLOSE_OWNED_TAB` 默认 `0`。
- 对比表中自述：`170+ deterministic site adapters`，无内置 LLM 推理、按操作零 token 开销。

### 1.1 Issue #2758（YouTube `whoami` 误报 `AUTH_REQUIRED`）

标题：`[Bug]: youtube whoami reports AUTH_REQUIRED for a valid session`（OpenCLI 2.0.2，2026-11-02 创建，2026-11-05 关闭）。

实际行为：

```json
{"ok":false,"error":{"code":"AUTH_REQUIRED","message":"Google session cookies missing","exitCode":77}}
```

根因摘录：

> `clis/youtube/auth.js` hard-gates identity verification on a short list of cookie names (`SID`, `SAPISID`, `__Secure-1PSID`).

即在已登录状态下，适配器硬编码的 cookie 名清单过时就会误报，而 `exitCode 77` 被 `opencli-autofix` 视为需要人工重新登录的硬停止条件。

### 1.2 Issue #2770（X/Twitter `data-testid` 失效）

标题：`twitter: whoami and following fail; X no longer renders data-testid="primaryColumn" / profile-link testids`（2026-11-04 创建，2026-11-05 关闭）。

实际输出：

```json
{"ok":false,"error":{"code":"AUTH_REQUIRED","message":"Could not detect the logged-in Twitter/X profile link","exitCode":77,"hint":"Please open Chrome or Chromium and log in to https://x.com"}}
```

```
ok: false / code: UNKNOWN / Error: Selector not found: [data-testid="primaryColumn"] / exitCode: 1
```

诊断：在同会话 `opencli browser eval` 下，`document.querySelectorAll('[data-testid]')` 结果与适配器预期不符。

## 2. `HKUDS/CLI-Anything`

仓库元数据：Stars 72693 · Forks 6703 · Issues 418 · Language Python · License Apache License 2.0。

README：

> CLI-Anything: Making ALL Software Agent-Native
> Today's Software Serves Humans. Tomorrow's Users will be Agents.
> CLI-Anything: Bridging the Gap Between AI Agents and the World's Software

> **CLI-Hub**: `pip install cli-anything-hub` then `cli-hub install` — browse, install, and manage all community-built CLIs.

> **One Command Line**: Make any software agent-ready for Pi, OpenClaw, nanobot, Cursor, Claude Code, etc.

- 每个软件对应 `agent-harness/` 目录，内含 `cli_anything/<tool>/` 的 Python 包、`SKILL.md`、`tests/`，例如 `3MF/agent-harness/cli_anything/threemf/`。
- SKILL 统一安装：`npx skills add HKUDS/CLI-Anything --skill -g -y`。
- News 中出现的 harness 例子：LibreOffice、Obsidian、Joplin、Calibre、3MF、Rekordbox、QGIS、UEAtelier、MiniMax、n8n 等；`#320` 提出 Hermes skill 时提到 "HARNESS fallback guidance"。
- 贡献流程：通过 issue 提交 contributor signup 或 CLI wishlist，PR 合并后进入公开 registry。

## 3. `datawhalechina/anycli`

仓库元数据：Stars 2 · Forks 2 · Issues 3 · Language TypeScript（README 声明 MIT License）。

README.en.md：

> **AnyCLI = Unified CLI registry + AI Agent capability dispatch layer**
> Traditional CLI tools are scattered across different package managers with varying install methods and inconsistent docs. AnyCLI unifies them so AI Agents can **search, install, and invoke** any CLI tool in one sentence.

- 安装：`npm i -g @lightcity/anycli`
- 代理流程：`anycli search --json` → `anycli install --json`（dry-run，只给命令）→ `anycli install --yes --json`（确认后执行）。
- 结构化元数据：install method、binary name、examples、agent hints。
- 网站：Explore `/clis`、Publish `/publish`（需管理员审核）、Docs `/docs`、About `/about`；`Live Demo` 为 `anycli.linklearner.com`。

## 4. OMP `browser` prelude（本机 19.5.0 `help://eval/browser`）

```
inspection:   observe({selector?, compact?, viewportOnly?, includeAll?, filter?}) → {url, title, viewport, scroll, elements}
              ariaSnapshot(selector?, {interactive?, compact?, urls?, diff?}) a11y
              extract("markdown"|"text"?, {selector?, outline?, filter?}) form(selector?)
              text(selector?) html(selector?) value attr count box styles isVisible isEnabled isChecked
```

> `observe()` returns an object, not text: read `.elements` (Python: `["elements"]`), NEVER `.split()` it. `viewportOnly` = on-screen only; `includeAll` adds non-interactive nodes.
> `observe({filter})`: case-insensitive substring in role, name, path, or value; a RegExp tests role, name, and path. Matching elements keep their ids.
> Navigation and re-renders invalidate `id`/`ref` handles → re-observe before acting.

`help://eval/helpers`：

> Reusable setup: write a script, run `%load <path>` in a standalone `code` cell.
> Percent commands are standalone cells. Install preserves kernel state; retry only the failed step.
