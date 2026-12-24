# Markdown 标题的 TUI 渲染：彩色 ### 的来源与两种消除方式

> Sources: 本机 OMP 安装包源码直读（pi-tui/src/components/markdown.ts、pi-tui/src/theme/tui-adapters.ts、pi-tui/src/chat/assistant-message.ts），2026-11-15; 本机 ~/.omp/agent/config.yml，2026-11-15; 本机 OMP 19.6.1 pi-tui/src/text/markdown/{directives,render,styles}.ts 与 CHANGELOG 源码直读，2026-12-14; 本机 OMP 19.8.13 / 19.8.14 pi-tui/src/text/markdown/{directives,render}.ts 与 pi-coding-agent/src/{prompts/system/system-prompt.md,sdk.ts} 源码直读, 2026-12-24
> Raw: [OMP Markdown 标题渲染源码摘录](../../raw/omp/2026-11-15-markdown-heading-rendering-source.md); [OMP v19.6.1 Release Notes、`wait.watchdog` 缺码考证与 `pi-tui` Markdown 源码摘录](../../raw/omp/2026-12-14-omp-19-6-1-release-and-tui-markdown.md); [OMP TUI :::steps 等列表型容器块与 renderBlocks 系统提示词门控源码摘录](../../raw/omp/2026-12-24-omp-tui-steps-directive-and-render-blocks.md)
> Updated: 2026-12-24

## Overview

LLM 输出的始终是带 `#` 的原始 Markdown。OMP TUI 收到文本后解析 heading token 的 depth，去掉原来的 `#`，再按级别决定怎么画到终端上。一级、二级标题画成不带 `#` 的彩色粗体；三级及以下标题则由 `#styleHeading` 固定把 `"#".repeat(depth)` 重新拼回文字前面再整行着色，这就是用户看到的彩色 `###`。

根因是两层：终端无法像 HTML 那样给六级标题设置连续字号；OMP 在 depth >= 3 时选择了「拼回 # 前缀」的固定实现。改显示不需要 fork OMP，两个办法见文末。

## 渲染分支

| LLM 输出 | depth | 绘制结果 | 源码位置 |
|---|---|---|---|
| `#` | 1 | 标题色 + 粗体 + 下划线，不带 `#`；支持 `TERMINAL.textSizing` 且宽度够时先尝试 2 倍字号 | markdown.ts:4216-4228, 4853 |
| `##` | 2 | 标题色 + 粗体，不带 `#` | markdown.ts:4854 |
| `###` 至 `######` | >= 3 | 标题色 + 粗体，拼回 `` `${"#".repeat(depth)} ${headingText}` `` | markdown.ts:4855 |

> **Status: Outdated** (2026-12-14)
> 自 OMP 19.6.1 起，H3–H6 标题不再拼回 `#` 前缀，改为按层级套用字形组合（`pi-tui/src/text/markdown/render.ts:274-292`）：H3 为加粗斜体、H4 为斜体、H5 为淡色加粗、H6 及更深为淡色斜体；色相仍由 `HEADING_SLOTS = [MAGENTA, YELLOW, BLUE]` 控制（`styles.ts:16-20,104-113`），即开启彩色时 H1 品红、H2 黄色、H3 及更深蓝色。

配色默认来自 `tui.colorfulMarkdown`（默认开启，tui-adapters.ts:203）：heading 按 depth 取 `COLORFUL_HEADING_COLORS = ["magenta", "yellow", "blue"]`（tui-adapters.ts:281, 288-290），即 H1 品红、H2 黄、H3 及更深统一蓝色。基础 heading 用单一 `mdHeading` 色，被 colorfulMarkdownRoles 在对象展开时覆盖（tui-adapters.ts:319-323）；关闭 colorfulMarkdown 后所有标题共用 `mdHeading` 色，`#` 前缀规则不变。本机 config.yml 没有覆盖 colorfulMarkdown，保持默认开启。

一级标题的 2 倍字号只在终端支持 text-sizing 协议且行宽够时生效；条件不满足时走普通分支，即粗体 + 下划线。

## 为什么终端做不到 HTML 那样

网页可以给 h1 到 h6 设连续递减的字号。终端是固定大小的字符格子网格，传统终端所有文字同字号；支持 OSC 66 / Kitty text-sizing 的终端也只能按整数倍占格（OMP 对 depth 1 用 2 倍），做不出六级字号梯度。OMP 因此只用颜色、粗体、下划线和 `#` 前缀四样来区分六级。

## 消除彩色 ### 的两个办法

**办法一：官方扩展渲染器，只改屏幕显示（兜底）**

配置项 `extensionRenderers.assistantText`（本机 config.yml:640-641 当前为 `false`）开启后，OMP 在把文字画上屏幕前调用扩展注册的 renderer。机制（assistant-message.ts:552-601）：

- 渲染器只作用于 `structuredClone` 出的深拷贝，历史、复制、导出内容保留原始文本；
- 每个 renderer 拿到上一个 renderer 的输出，返回 string 即替换；
- renderer 抛异常或返回非 string 时保留输入原样绘制，只记一次日志。

扩展在 renderer 里跳过 fenced code block，把正文里的 `### 标题` 改写为 `## 标题` 或 `**标题**` 即可。改写后 OMP 走 depth 2 分支或 bold 样式，屏幕上不再出现 `###`。改写后的效果尚未在本机实测。

**办法二：用户级规则限制标题层级（从源头）**

在用户级规则里写明回答最多使用 `##`，更细的条目用粗体、列表或表格。模型从生成源头不输出 `###` 及以下标题，TUI 自然只有干净的彩色标题。

两个办法同时用：办法一兜底任何模型的意外输出，办法二让输出本身更规整。

## 19.6.1 新增：Callout 与 GitHub 风格提醒（TUI 原文语法）

`pi-tui` 在 19.6.1 新增块级指令渲染，OMP 仅在支持绘制的界面向模型开放该语法（`pi-coding-agent/src/sdk.ts:5071`、`src/system-prompt.ts:632-633`）。Callout 在整块左侧绘制按类型着色的竖条（默认主题 `┃`），首行为图标加加粗标题或类型名，换行正文留在竖条内（`pi-tui/src/text/markdown/render.ts:325-334`）。

- **围栏语法**（`directives.ts:59-65,79-91,135-137`）：起始行在行首（最多 3 空格缩进）写 3 个及以上冒号紧跟类型名与可选标题（如 `:::note 标题`），正文支持任意 Markdown，结束行单独写同数量冒号（`:::`；嵌套外层用更多冒号如 `::::tabs` / `::::`）。
- **6 种 Callout 类型与 5 个别名**：`note`（强调色，别名 `info`）、`tip`（成功色，别名 `hint`）、`important`（紫色）、`warning`（警告色，别名 `warn`）、`caution`（错误色，别名 `danger`/`error`）、`insight`（青色）。
- **GitHub 风格提醒**（`directives.ts:350-372`）：标准引用块首行写 `> [!KIND]`（不区分大小写，GitHub 原生 5 种 `NOTE`/`TIP`/`IMPORTANT`/`WARNING`/`CAUTION`，OMP 额外支持 `INSIGHT` 及上述别名），`]` 后同行文本为可选标题，后续 `>` 行为正文，空行结束。

## 列表型容器块（`:::steps` / `stats` / `tree`）与 `renderBlocks` 系统提示词门控（`19.8.13` / `19.8.14` 核实）

除 6 种 Callout 之外，`pi-tui/src/text/markdown/directives.ts:59-90` 注册了完整的块级指令词表：`details`（别名 `fold`）、`tabs`/`tab`、`columns`/`column`、`cards`/`card`（别名 `grid`），以及三类列表型指令 `steps`（别名 `timeline`）、`stats`（别名 `metrics`）与 `tree`。它们均属于 `@oh-my-pi/pi-tui` 私有 Markdown 扩展，在普通 Markdown 预览器中会原样显示冒号围栏。

- **标题忽略边界**（`render.ts:322-325, 558-581`）：`renderDirective` 将 `steps`、`stats`、`tree` 统一分派至 `renderListBlock`，该函数只遍历 `token.tokens`、不读取 `token.title`，因此写在 `:::steps` 等起始围栏后的标题不会渲染。
- **`:::steps` 状态识别与左竖线**（`render.ts:583-657`）：`stepOf` 剥离列表项开头的状态前缀（也兼容 GFM `- [x]` / `- [ ]` 任务框），`renderSteps` 按整块列表总数自动连续编号并在非末项折行左侧绘制暗色竖线 `│`（`md.vertical`）：

| 状态 | 支持的列表项前缀 | 渲染图标与配色 |
| --- | --- | --- |
| `done` | `✓`、`✔`、`[x]`、`[X]`（含 GFM `- [x]`） | `✓`（`success`） |
| `failed` | `✗`、`✘`、`[!]` | `✗`（`error`） |
| `pending` | `○`、`[ ]`（含 GFM `- [ ]`）或省略前缀 | `○`（`muted`） |

- **系统提示词门控**（`pi-coding-agent/src/prompts/system/system-prompt.md:31-43`、`src/sdk.ts:2466,5233-5237`）：OMP 在 `{% if renderBlocks %}` 块内向模型说明上述容器语法与用途（其中 `steps` 描述为 `what you did and what you verified`，属于可用格式引导而非强制要求）。`renderBlocks` 直接绑定 `tuiTranscript`（`options.tuiTranscript === true && !isSubagentSession`），即所有非子代理的主 TUI 会话默认带入；与相邻的 `renderMermaid`、`renderSvg`、`renderEmbeds`、`autoGraph` 不同，`renderBlocks` 源码中无独立 `config.yml` 开关。

## 证据边界

- 全部结论来自本机安装包源码直读与 config.yml 核对；不同 OMP 版本行号可能漂移。
- 办法一中扩展改写后的实际显示效果未实测。
- 本机未改动任何配置或安装扩展。

## See Also

- [OMP 在 Herdr 多路复用器下的 Kitty 能力与开关](kitty-capabilities-and-gates.md) — OSC 66 文字缩放的判定链与当前链路为何不发送
- [OMP 界面图标：三档 symbolPreset 与 Glyph Protocol](symbol-presets-and-glyph-protocol.md) — 另一组 TUI 表面主题（图标字形）的机制
- [OMP 19.6.1 版本综述](release-19-6-1.md) — 19.6.1 的其他回复渲染、配置与会话变更
