# OpenCLI、CLI-Anything、AnyCLI 与 OMP browser：三条“把软件变成 Agent 接口”的路线

> Sources: jackwener/OpenCLI 仓库与 llms-full.txt, 2026-12-11; HKUDS/CLI-Anything README, 2026-12-11; datawhalechina/anycli README, 2026-12-11; 本机 OMP 19.5.0 `help://eval/browser` 与 `help://eval/helpers`, 2026-12-11
> Raw: [OpenCLI、CLI-Anything、AnyCLI 与 OMP browser prelude 对照摘录](../../raw/agent-tooling/2026-12-11-opencli-cli-anything-anycli-and-omp-browser.md)
> Updated: 2026-12-11

## Overview

三个名字常被混着提，但它们拆的是不同层：**OpenCLI 把已登录的网站封装成确定性命令**，**CLI-Anything 给桌面/开源软件生成 Python CLI 封装**，**AnyCLI 做现成 CLI 工具的注册与安装调度**。OMP 的 `browser` prelude 则是另一条路：不预生成适配器，直接给模型结构化页面视图和可编程控制。

| 项目 | 目标对象 | 机制 | 仓库快照 |
|---|---|---|---|
| `jackwener/OpenCLI` | 网站与已登录 Web 会话 | Browser Bridge 扩展 + 本地守护进程 + 站点适配器 | Stars 33133 · Forks 3327 · Issues 381 · Apache-2.0 · JavaScript |
| `HKUDS/CLI-Anything` | 桌面软件、开源工具 | 每个软件一套 `agent-harness/` Python 包与 `SKILL.md` | Stars 72693 · Forks 6703 · Issues 418 · Apache-2.0 · Python |
| `datawhalechina/anycli` | 已存在的 CLI 工具 | 统一注册中心 + `anycli search/install --json` | Stars 2 · Forks 2 · Issues 3 · MIT · TypeScript |
| OMP `browser` | 任意网页 | 内置浏览器驱动，结构化 DOM/AX 读取 | 本机 19.5.0 文档 |

## OpenCLI：复用已登录 Chrome 的确定性命令层

连接方式是轻量 Chrome 扩展加本地守护进程（`127.0.0.1:19825`），凭据与 cookie 留在本地浏览器 profile，工具本身不含 LLM 推理，因此按操作零 token 开销。

命令契约：成功输出 `{ "ok": true, "data": ... }`，失败输出 `{ "ok": false, "error": { "code", "message", "hint" } }` 并非零退出；退出码区分空结果（`66`）、Bridge 断开（`69`）、超时（`75`）、需要认证（`77`）、配置错误（`78`）。默认 `OPENCLI_BROWSER_COMMAND_TIMEOUT` 为 `60` 秒。

三层能力：内置 170+ 站点适配器；`opencli browser` 通用原语（`open`、`state`、`click`、`fill`、`network`、`extract`、`screenshot`）；以及适配器编写（`opencli adapter init|check|test`）。

未覆盖的站点不需要从零写代码：本机草稿用 `opencli adapter init <site>/<command>` 落在 `~/.opencli/clis/`；要进自己的 Git 仓库用 `opencli plugin create` 加 `opencli plugin install file://...`；改官方适配器用 `opencli adapter eject <site>`（配 `reset` 还原）；分发或安装第三方用 `opencli plugin install github:user/repo`。`npx skills add jackwener/opencli` 会装上 `opencli-browser`、`opencli-adapter-author`、`opencli-autofix`、`opencli-usage` 四个 skill。

已知失效形态集中在“适配器自检假设过时”：Issue #2758 中 YouTube 已登录但 `whoami` 报 `AUTH_REQUIRED`（`exitCode 77`），根因是 `clis/youtube/auth.js` 用硬编码 cookie 名清单（`SID`、`SAPISID`、`__Secure-1PSID`）判断登录；Issue #2770 中 X/DOM 改版后 `data-testid="primaryColumn"` 不再存在，`whoami` 与 `following` 失败。这类错误码正是 `opencli-autofix` 的硬停止条件，会把修复引向“让用户重新登录”而不是改适配器。

## CLI-Anything：给每个软件生成 CLI harness

思路是假定软件本身就是 Agent 可调用的接口，为每个软件建一套 harness：仓库里每个软件对应 `agent-harness/` 目录，内含 `cli_anything/<tool>/` 的 Python 包、`SKILL.md` 与 `tests/`，例如 `3MF/agent-harness/cli_anything/threemf/`。

分发走 CLI-Hub：`pip install cli-anything-hub` 后用 `cli-hub install` 浏览与安装社区 CLI；技能统一用 `npx skills add HKUDS/CLI-Anything --skill -g -y` 安装。贡献路径是提交 contributor signup 或 CLI wishlist issue，PR 合并后进公开 registry。

它的前提是能读到目标软件或工具的可编程接口（库、CLI、API），纯闭源 GUI 软件只能走自动化界面，质量取决于 harness 作者。

## AnyCLI：CLI 工具的注册与调度

定位是统一 CLI 注册表加 Agent 能力调度层，解决的问题是 CLI 工具散落在 brew/npm/pip/script 各种安装方式里、文档不一致。代理通过 `anycli search --json` 拿到结构化结果，再用 `anycli install --json` 看命令（默认 dry-run），确认后加 `--yes` 执行。

元数据是标准化的：安装方式、二进制名、示例、agent hints。网站侧有 Explore、Publish（需管理员审核）、Docs、About 四个页面。它自己不抓网页，也不生成封装层，价值全在索引质量与安装正确性。

## OMP browser：不预生成适配器，直接给结构化视图

`browser` prelude 默认返回结构化对象而不是原始 HTML：

```
observe({selector?, compact?, viewportOnly?, includeAll?, filter?}) → {url, title, viewport, scroll, elements}
ariaSnapshot(selector?, {interactive?, compact?, urls?, diff?})
extract("markdown"|"text"?, {selector?, outline?, filter?})  form(selector?)
text() html() value attr count box styles isVisible isEnabled isChecked
```

`observe()` 给的是对象，要读 `.elements` 而不是当文本切分；元素带短 id，点击、填写直接引用；导航或重渲染会让 id/ref 失效，需重新 observe。`ariaSnapshot({diff: true})` 只看变化部分，`extract("markdown")` 抽正文。

与 OpenCLI 的差别在分工：OpenCLI 把“某站点的某操作”固化成跨进程可复用的命令（终端、脚本、Claude Code、Cursor 都能调），OMP `browser` 把“这一次的页面操作”放进会话内核，可在一段代码里循环、过滤、多步串联，并能直接读网络请求与页面状态排障。两者都复用已登录 Chrome，都不靠截图猜页面。

一个操作细节：在 OMP `eval` 里加载脚本必须用独立 cell（`%load <path>`），不能和调用语句写在同一个 cell 里。

## 选型

- **固定站点、反复调用、要跨宿主共用**：OpenCLI 内置适配器优先；站点没覆盖且要用得频繁，用 `opencli-adapter-author` 生成适配器并测试。
- **驱动本地桌面软件产出文件**：CLI-Anything 的 harness，前提是软件有可调用的接口。
- **让代理自己找并安装现成 CLI**：AnyCLI 的注册表与 dry-run 安装流程。
- **只在 OMP 里临时操作网页、做前端排障或需要多步代码编排**：直接用内置 `browser`，必要时把常用入口写成 skill 以便新会话发现。

## 证据边界

- 星标、fork、issue 数为 2026-12-11 抓取的仓库快照，只代表当时。
- OpenCLI 的适配器数量“170+”来自其 README 与对比表自述；本会话未逐个核对实际命令数。
- CLI-Anything 与 AnyCLI 只读了 README 与目录结构，未实际安装运行。
- OMP `browser` 的行为取自本机 19.5.0 文档；未在本会话重跑浏览器冒烟。
