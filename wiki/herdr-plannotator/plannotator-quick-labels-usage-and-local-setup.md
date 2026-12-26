# Plannotator Quick Labels 使用统计与本机中文定制

> Sources: 本机 `~/.plannotator/feedback/`、`~/.plannotator/config.json`、`~/.omp/agent/history.db` 只读统计与本会话实测，2026-12-27；backnotprop/plannotator v0.29.56 源码，2026-12-27
> Raw: [Plannotator v0.29.56 Quick Labels 配置机制、本机使用统计与中文本地化](../../raw/herdr-plannotator/2026-12-27-plannotator-0-29-56-quick-labels-config-usage-and-localization.md)
> Updated: 2026-12-27

## Overview

本机 Plannotator `0.29.56` 的使用几乎全部发生在批注助手回复与文档（`annotate-last`、`annotate` 等面），而非代码 diff review。基于 `~/.plannotator/feedback/` 557 场会话与 `~/.omp/agent/history.db` 的只读统计，历史渲染反馈中 Clarify、Out of scope 和 👍 标签较常见；未标注文本的正则扫描给出执行、面向用户的解释和本机配置等候选主题。本机已把原 10 项按原顺序中文化并补写提示语，再追加 8 项常用中文标签，共 18 项写入 `~/.plannotator/config.json` 的 `quickLabels`。

机制细节（config.json 优先级、`THUMBS_UP_LABEL`、快捷键与 `Label` 模式）见 [Plannotator agent tool 注入与 Quick Labels 机制](plannotator-agent-tool-and-quick-labels.md) 与 [Plannotator 批注定位粒度](plannotator-annotation-anchor-granularity.md)。

## 统计口径与限制

- Plannotator 侧：`~/.plannotator/feedback/` 共 7 个项目目录、557 条会话记录（`2026-09-02` ～ `2026-12-26`）。
- 按 `## N. ...` 块解析得到 3,423 条编号段落；其中按 `## N. [标签]` 判出无标签 1,879 条。
- 筛选出的 1,719 条未标注文本包含 review/comment 记录，其中长度 ≤90 字合计 1,378 条（80.2%）。
- 意图主题频次来自全文正则的宽松关键词匹配，关键词可重叠并包含否定语句误报。
- OMP 侧：`~/.omp/agent/history.db` 的 `history` 表按提示词行聚合 `use_count`；`created_at` 时间范围覆盖 `2026-03-11` ～ `2026-12-27`，没有事件级时间戳，只有累计值。查询输出为 11,155 行，`SUM(use_count)` 为 21,888。

## Plannotator 会话分布与默认标签频次

按 surface：`annotate-last` 461、`annotate` 80、`annotate-bundle` 5、`plan` 3、`review` 8。

默认 10 项 Quick Labels 在本机历史中的解析频次：

| 默认标签 | 次数 | 备注 |
|---|---:|---|
| 👍 Looks good | 928 + 38 | 两个口径：带 emoji 的 928，旧格式 `[Looks good]` 38，合计 966；输出文本无法区分工具栏 👍 与菜单同名标签 |
| ❓ Clarify this | 407 | — |
| 🚫 Out of scope | 101 | 记录含默认 tip |
| 🔍 Verify this | 42 | 另有 1 条被手动改为 `🔍 Verify this,rtfm about it` |
| 🔬 Give me an example | 23 | |
| 🔄 Consider alternatives | 2 | |
| 🧪 Needs tests | 2 | |
| 🗺️ Missing overview | 0 | |
| 🧬 Match existing patterns | 0 | |
| 📉 Ensure no regression | 0 | |

按月份解析口径的已标注数/总段落数：`2026-09` 352/927、`2026-10` 221/531、`2026-11` 557/1165、`2026-12` 414/800。

## 候选未标注文本与 OMP 历史

对 1,719 条候选未标注文本做全文正则宽松匹配，涉及执行、修复或撤除、面向用户的解释、本机配置、查证、举例和方案比较等主题。关键词可重叠，否定语句和上下文指令也会命中。

OMP `history.db` 中的相关累计使用：`/plannotator-last` 364、`/plannotator-annotate` 71、`/plannotator-review` 9；`/skill:` 提及技能频次：`wiki-session-extract` 439、`bro` 225、`in-your-own-words` 134、`no-bs` 116、`talk-behavior` 110、`multi-source-inquiry` 61、`help-me-read` 32、`rtfm` 32、`eli5` 24。

## 中文本地化的机制约束

- `v0.29.56` 的 `quickLabels` 存放在 `~/.plannotator/config.json`（设置优先级 config file > cookie > 内置默认），数组内容原样作为列表使用，`null` 表示恢复默认。
- 标签的 `text` 与 `tip` 支持中文；cookie 存储使用 `encodeURIComponent` / `decodeURIComponent` 编解码。
- 在网页 `Settings → Labels` 中修改标签文字时，`id` 由 `text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')` 派生；纯中文等非 ASCII 文本会得到空字符串 id；本机直接写 config.json 保留英文 id。

## 本机已写入的 18 项 quickLabels

原 10 项保持原 `Alt+1`–`Alt+0` 顺序并原位中文化，后 8 项接在后面（按 v0.29.56 源码，只有前 10 项有 `Alt+数字` 热键，第 11–18 项需在 ⚡ 菜单或 `Label` 模式中点选）：

| 位置 | id | emoji | text |
|---:|---|---|---|
| 1 | `clarify-this` | ❓ | 没看懂 / 讲清楚 |
| 2 | `missing-overview` | 🗺️ | 先给全局概览 |
| 3 | `verify-this` | 🔍 | 查证 / RTFM |
| 4 | `give-me-an-example` | 🔬 | 举个具体例子 |
| 5 | `match-existing-patterns` | 🧬 | 复用现有做法 |
| 6 | `consider-alternatives` | 🔄 | 对比方案 / 值不值 |
| 7 | `ensure-no-regression` | 📉 | 确认别改坏现有 |
| 8 | `out-of-scope` | 🚫 | 不要 / 砍掉 |
| 9 | `needs-tests` | 🧪 | 补测试 / 实测验证 |
| 10 | `nice-approach` | 👍 | 这个方向不错 |
| 11 | `do-fix-this` | ✅ | 就按这个做 / 修 |
| 12 | `talk-human-behavior` | 💬 | 说人话 / 讲场景 |
| 13 | `expand-each-item` | 📋 | 逐项展开列清 |
| 14 | `impact-on-my-setup` | 🔧 | 对我本机的影响 |
| 15 | `simplify-anti-pattern` | 🧹 | 太重 / 反模式 |
| 16 | `check-latest-online` | 🌐 | 上网查最新口碑 |
| 17 | `propose-only-no-edits` | 📝 | 先出方案别动手 |
| 18 | `cost-llm-perf` | 💸 | 开销 / 用 LLM 吗 |

18 项均带中文 `tip`；完整提示语见 `plannotator/config.json`，raw 记录了部分提示语摘录。

## 源码中的交互路径与实测边界

- 以下快捷键和选择模式描述来自 v0.29.56 源码。默认编辑模式是 `Markup`（`selection`，`editorMode.ts:12`、`AnnotationToolstrip.tsx:127`）；划词后按 `Alt+1`–`Alt+0` 应用前 10 项（`AnnotationToolbar.tsx:405-416`）。`commentOnly` 界面（HTML / live-app）跳过该快捷键分支。
- 当选区工具栏没有拦截输入时，按 `Shift+1`–`Shift+4` 切换模式：`Markup` / `Comment` / `Redline` / `Label`（`annotationMode.shortcuts.ts:16-47`）。`Label` 模式下划词直接打开完整列表，列表打开时按裸数字 `1`–`0` 选择前 10 项（`FloatingQuickLabelPicker.tsx:89-98`），模式值存 cookie `plannotator-editor-mode`。
- 横向划词工具栏按钮写死（`AnnotationToolbar.tsx:581-609`）；v0.29.56 不支持将自定义标签固定到那一排。⚡ 与硬编码 👍 是固定入口，可配置标签只在 ⚡ 菜单里。
- 浏览器交互未实测：Alt+数字可能被浏览器或窗口管理器截获；⚡ 下拉使用 QuickLabelDropdown.tsx 的 truncate，固定宽度 192px，长文本可能显示省略号。
- 在网页点击 Reset to defaults 会把 `config.json` 的 `quickLabels` 置为 `null`，恢复内置默认。

## 验证记录

- 导入本机 pi-extension 的 `generated/config.ts` 调用 `loadConfig()` 与 `getServerConfig()`：18 条 `quickLabels` 全部读出，`id` 唯一且匹配 `^[a-z0-9-]+$`，颜色在 10 色内，emoji 为单 grapheme，text/tip 非空，旧配置键与仓库副本逐键相等（输出 `OK: loadConfig() & getServerConfig() loaded all 18 quickLabels cleanly; all existing keys intact.`）。
- `./pull.sh` 输出 `updated=1 would_update=0 unchanged=108 missing=2 protected_slots=51`，仅 `plannotator/config.json` 更新；`git diff --check plannotator/config.json` 无输出。
- 后续回合的 Plannotator 反馈实际带回了中文标签文本 `[👍 这个方向不错]` 与 `[✅ 就按这个做 / 修]` 及对应提示语。

## See Also

- [Plannotator agent tool 注入与 Quick Labels 机制](plannotator-agent-tool-and-quick-labels.md) — config.json 优先级、`THUMBS_UP_LABEL` 与标签编辑器机制
- [Plannotator 批注定位粒度](plannotator-annotation-anchor-granularity.md) — 批注记录字段与 `isQuickLabel`
- [Plannotator 能标注哪些面](plannotator-annotatable-surfaces.md) — `annotate-last` / `annotate` / review 等面
- [Herdr + Plannotator 工具链全量 Reference](toolchain-reference.md)
