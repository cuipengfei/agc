# Plannotator v0.29.56 Quick Labels 配置机制、本机使用统计与中文本地化

> Source: 本机 Plannotator 0.29.56 与 pi-extension 0.29.56；backnotprop/plannotator v0.29.56 源码（GitHub）；本机 `~/.plannotator/feedback/`、`~/.plannotator/config.json`、`~/.omp/agent/history.db`、`~/.omp/agent/sessions/` 只读统计；本会话实测
> Collected: 2026-12-27
> Published: Unknown

## 1. 环境

- 本机 CLI `plannotator --version` 输出：`plannotator 0.29.56`；数据目录 `plannotator data-dir` 输出为用户主目录下的 `.plannotator` 路径，本脱敏记录记为 `~/.plannotator`（7 项目 feedback 目录、history 198 文件、drafts 678 文件、plans 21 文件、review-progress 23 文件、inbox 78 文件、usage 2 文件、guides 4 文件）。
- 本机 OMP 插件 `~/.omp/plugins/node_modules/@plannotator/pi-extension/package.json` 版本：`0.29.56`。
- 本机 `~/.plannotator/config.json` 在改动前包含 `diffOptions`、`reviewAnalysis`、`conventionalComments`、`favicon`、`theme`、`agentTool`、`inboxTool`、`inboxSound`、`inboxListIntro`、`inboxNotifications`、`inboxTour`、`inboxBoard`、`experimental`、`inboxBoardIntro`、`inboxAgentNotes`、`inboxVoiceIntro`、`displayOptions`；不含 `quickLabels`。

## 2. v0.29.56 源码核验（backnotprop/plannotator，branch `v0.29.56`）

版本固定的源码链接：[`quickLabels.ts`](https://github.com/backnotprop/plannotator/blob/v0.29.56/packages/ui/utils/quickLabels.ts)、[`QuickLabelsTab.tsx`](https://github.com/backnotprop/plannotator/blob/v0.29.56/packages/ui/components/settings/QuickLabelsTab.tsx)、[`AnnotationToolbar.tsx`](https://github.com/backnotprop/plannotator/blob/v0.29.56/packages/ui/components/AnnotationToolbar.tsx)、[`FloatingQuickLabelPicker.tsx`](https://github.com/backnotprop/plannotator/blob/v0.29.56/packages/ui/components/FloatingQuickLabelPicker.tsx)、[`annotationMode.shortcuts.ts`](https://github.com/backnotprop/plannotator/blob/v0.29.56/packages/ui/shortcuts/plan-review/annotationMode.shortcuts.ts)、[`environment.md`](https://github.com/backnotprop/plannotator/blob/v0.29.56/docs/agent-guides/environment.md)。

### 2.1 `quickLabels` 写入 `config.json`

- `packages/shared/config.ts`：`PlannotatorConfig.quickLabels?: QuickLabelConfig[] | null`（`QuickLabelConfig` 字段 `id`、`emoji`、`text`、`color`、`tip?`），注释：`null = explicitly cleared (use defaults), undefined = not set`。
- `docs/agent-guides/environment.md:239`：`quickLabels` 经 `POST /api/config` `{ quickLabels }` 写入，优先级为 **server config file > cookie > built-in default**；数组为完整列表（顺序生效），`null` 表示重置为 `DEFAULT_QUICK_LABELS`，其他值忽略。
- `packages/ui/config/settings.ts:997-1019`：`quickLabels` setting 定义 `serverKey: 'quickLabels'`，cookie 键 `plannotator-quick-labels`，`fromServer` 接受 `null` 或数组（JSON.stringify），`toServer` 写回 `{ quickLabels: JSON.parse(v) }`。
- `packages/server/quick-labels-config.test.ts`：测试 `plan` / `annotate` / `goal-setup` 三类 Bun 服务器 `POST /api/config` 保存 `quickLabels` 数组、`null` 重置、serverConfig 回传；Pi mirror 有 `apps/pi-extension/quick-labels-config.test.ts`。
- 本机安装的 `generated/config.ts:226,2105-2109,2149-2150` 包含 `quickLabels?: QuickLabelConfig[] | null` 与 `...(cfg.quickLabels !== undefined && { quickLabels: cfg.quickLabels })`；`server/serverAnnotate.ts:1249-1270`、`server/serverPlan.ts:512-533` 接受并保存 `quickLabels`。

### 2.2 Quick Labels 组件与快捷键

- `packages/ui/utils/quickLabels.ts`：
  - `DEFAULT_QUICK_LABELS` 10 项：`clarify-this`(❓ yellow)、`missing-overview`(🗺️ purple tip)、`verify-this`(🔍 orange tip)、`give-me-an-example`(🔬 cyan tip)、`match-existing-patterns`(🧬 teal tip)、`consider-alternatives`(🔄 pink tip)、`ensure-no-regression`(📉 amber tip)、`out-of-scope`(🚫 red tip)、`needs-tests`(🧪 blue)、`nice-approach`(👍 green)。
  - `THUMBS_UP_LABEL`（`id: 'thumbs-up'`、👍、Looks good、green）硬编码，刻意不在可配置集内，是 comment-only 界面唯一允许发出的标签。
  - `LABEL_COLOR_MAP` 10 色：`blue`、`red`、`orange`、`yellow`、`purple`、`teal`、`pink`、`green`、`cyan`、`amber`。
  - `quickLabelShortcutDigit(index)`：索引 0–8 返回 `"1"`–`"9"`，索引 9 返回 `"0"`，其余返回 `null`；`quickLabelIndexForDigit(digit)` 逆映射。
  - `getQuickLabels()` 读取 `configStore.get('quickLabels')`，空则返回 `DEFAULT_QUICK_LABELS`。
  - `parseQuickLabelEmoji` 单 grapheme + `\p{Extended_Pictographic}`/旗帜/keycap 校验，最大长度常量 `MAX_EMOJI_LENGTH = 32`。
- `packages/ui/components/settings/QuickLabelsTab.tsx`：
  - 注释：`Any number of labels (through 0.28.61, at most 12); only the first ten get a key, and the picker scrolls.`（12 项上限已取消）。
  - 改文字输入的 `id` 派生：`e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')` —— 纯中文等非 ASCII 文本派生结果为空字符串。
  - 支持改 emoji/text、选色、编辑 tip、上下排序、删除、新增、Reset to defaults。
- `packages/ui/components/AnnotationToolbar.tsx`：
  - `:386-438` `handleKeyDown`：`:405-416` 当 `e.code` 为 `Digit1`–`Digit9` 或 `Digit0` 且 `e.altKey` 时经 `quickLabelIndexForDigit` 应用到 `quickLabels[index]`；`:408` 要求 `!commentOnly && quickLabelsEnabled`（comment-only 的 HTML/live-app 界面跳过）。
  - `:581-609` 横向小工具栏渲染写死的 ⚡ 和 👍 按钮：`!commentOnly && quickLabelsEnabled` 时显示 ⚡ `Quick label` 按钮（打开 `FloatingQuickLabelPicker`），随后是硬编码 👍 `onQuickLabel(THUMBS_UP_LABEL)`；更广的工具栏渲染范围 `:509-659` 中另有 Copy/Delete/Comment/Side/Cancel 等固定按钮。无配置入口自定义横向按钮。
- `packages/ui/components/FloatingQuickLabelPicker.tsx:81-102`：picker 打开时监听裸数字 `Digit1`–`Digit9`/`Digit0`（不要求 Alt），`index < quickLabels.length` 时 `onSelect(quickLabels[index])`；`Escape` 关闭；窗口高度 `maxHeight = Math.max(120, Math.min(480, room))`。
- `packages/ui/utils/editorMode.ts:12`：`DEFAULT_MODE = 'selection'`；`getEditorMode()`/`saveEditorMode()` 读写 cookie 键 `plannotator-editor-mode`，支持 `'selection' | 'comment' | 'redline' | 'quickLabel'`。
- `packages/ui/components/AnnotationToolstrip.tsx:126-184`：`selection` 显示为 `Markup`，后接 Comment、Redline、Label（⚡，`mode === 'quickLabel'`）。
- `packages/ui/shortcuts/plan-review/annotationMode.shortcuts.ts:16-47`：`selectMarkupMode` = `Shift+1`、`selectCommentMode` = `Shift+2`、`selectRedlineMode` = `Shift+3`、`selectQuickLabelMode` = `Shift+4`；`:53-73` 注释说明当标注工具栏持有 type-to-comment 捕获时（已有选中文本、工具条打开）屏蔽 `Shift+1..4`，避免把 `#`/`@` 等字符吞成切模式。
- `packages/ui/utils/storage.ts:32-39`：cookie 写入使用 `encodeURIComponent(value)`，读取 `decodeURIComponent`。
- `packages/ui/components/QuickLabelDropdown.tsx:10-68`：标签列表每行显示颜色条、emoji、`label.text`（`truncate` 单行截断）、及 `digit` 快捷键提示。
- `packages/ui/utils/parser.ts:95-102`：反馈导出中 Quick Label 的 tip 输出为 `> <quickLabelTip>` 行。

## 3. 本机历史统计（只读）

### 3.1 Plannotator feedback 历史

- 目录 `~/.plannotator/feedback/`：7 个项目目录，`index.jsonl` 共 557 条会话记录，时间范围 `2026-09-02T13:25:57.410Z` ～ `2026-12-26T18:12:08.367Z`。
- 按项目：`agc` 431、`copilot-api` 91、`win-ntf` 16、`prompts` 12、`_unknown` 4、`grok2api` 2、`buntoolbox` 1。
- 按 surface：`annotate-last` 461、`annotate` 80、`annotate-bundle` 5、`plan` 3、`review` 8。
- 按 decision：`feedback` 515、`dismissed` 36、`approved` 3、`lgtm` 3。
- 按 origin：`pi` 530、`opencode` 12、`claude-code` 11、`oh-my-pi` 4。
- 解析得到正文编号段落（`## N. ...` 块）3,423 条，另有全局批注 11 条和 review 行批注 11 条。
- 标签频次（按 `## N. [标签]` 解析）：
  - 此解析器判为无标签：1,879
  - `👍 Looks good`：928；旧格式无 emoji 的 `[Looks good]` 另计 38，不包含在 928 中，合计 966。仅凭呈现文本无法区分工具栏的 👍 与菜单中的同名标签。
  - `❓ Clarify this`：407
  - `🚫 Out of scope`：101
  - `🔍 Verify this`：42（另有 1 条被手动改为 `🔍 Verify this,rtfm about it`）
  - `🔬 Give me an example`：23
  - `🔄 Consider alternatives`：2
  - `🧪 Needs tests`：2
  - `🗺️ Missing overview`：0；`🧬 Match existing patterns`：0；`📉 Ensure no regression`：0
- 按月份统计此解析器提取的标签数/编号段落数：2026-09（352/927）、2026-10（221/531）、2026-11（557/1165）、2026-12（414/800）。
- 按格式筛选得到 1,719 条候选未标注文本（包括 review/comment 记录）；该启发式结果的长度分布为 ≤15 字 349、16–40 字 460、41–90 字 569、91–200 字 286、200+ 字 55；≤90 字合计 1,378（80.2%）。
- 全文正则的宽松关键词匹配频次（可重叠，含否定语句误报）：执行/修复/采纳 180、困惑/什么意思 129、逐项展开 118、砍掉/不要 116、说人话/讲行为 100、本机影响/配置 76、核实/查文档 76、质疑/反模式 48、在线查最新 43、开销/LLM 37、举例 36、对比现有 33、先别动手 29。
- annotate 目标类型统计：html 报告/页面 53、其他 md/文件 12、reading（书）9、skills 7、rules/AGENTS/CLAUDE 4。

### 3.2 OMP history.db

- `~/.omp/agent/history.db`：查询结果显示 `history` 表 11,155 行，`SUM(use_count)` = 21,888；`created_at` 时间范围覆盖 2026-03-11 ～ 2026-12-27。不同提示词按行聚合并记录 use_count，没有事件级时间戳，只有累计值。
- 累计命令行使用：`/plannotator-last` 364、`/plannotator-annotate` 71、`/plannotator-review` 9；`/shake` 3994、`/switch` 1589、`/q` 534、`/skill:wiki-session-extract` 426。
- 技能累计使用（含 `/skill:` 提及）：`wiki-session-extract` 439、`bro` 225、`in-your-own-words` 134、`no-bs` 116、`talk-behavior` 110、`multi-source-inquiry` 61、`help-me-read` 32、`rtfm` 32、`eli5` 24。
- 全量非斜杠/非 shell 提示词 9,720 条；最近 90 天 5,814 条；最近 80 个 session jsonl 扫描到 4,161 条直接用户轮次、77 条 Plannotator 反馈轮次。

## 4. 本机落地改动

写入 `~/.plannotator/config.json`，新增 `quickLabels` 数组共 18 项，前 10 项保持原 `Alt+1`–`Alt+0` 顺序并原位中文化，后 8 项追加（无热键，仅 ⚡ 菜单可见）：

| 位置 | id | emoji | text | color |
|---:|---|---|---|---|
| 1 | `clarify-this` | ❓ | 没看懂 / 讲清楚 | yellow |
| 2 | `missing-overview` | 🗺️ | 先给全局概览 | purple |
| 3 | `verify-this` | 🔍 | 查证 / RTFM | orange |
| 4 | `give-me-an-example` | 🔬 | 举个具体例子 | cyan |
| 5 | `match-existing-patterns` | 🧬 | 复用现有做法 | teal |
| 6 | `consider-alternatives` | 🔄 | 对比方案 / 值不值 | pink |
| 7 | `ensure-no-regression` | 📉 | 确认别改坏现有 | amber |
| 8 | `out-of-scope` | 🚫 | 不要 / 砍掉 | red |
| 9 | `needs-tests` | 🧪 | 补测试 / 实测验证 | blue |
| 10 | `nice-approach` | 👍 | 这个方向不错 | green |
| 11 | `do-fix-this` | ✅ | 就按这个做 / 修 | green |
| 12 | `talk-human-behavior` | 💬 | 说人话 / 讲场景 | purple |
| 13 | `expand-each-item` | 📋 | 逐项展开列清 | blue |
| 14 | `impact-on-my-setup` | 🔧 | 对我本机的影响 | teal |
| 15 | `simplify-anti-pattern` | 🧹 | 太重 / 反模式 | amber |
| 16 | `check-latest-online` | 🌐 | 上网查最新口碑 | cyan |
| 17 | `propose-only-no-edits` | 📝 | 先出方案别动手 | yellow |
| 18 | `cost-llm-perf` | 💸 | 开销 / 用 LLM 吗 | orange |

每项均带中文 `tip`（示例：`verify-this` 的 tip 为「别靠猜，去查第一手来源（本机代码、配置、命令输出或官方文档），只报亲眼看到的事实，并标清版本和还不确定的地方。」；`do-fix-this` 的 tip 为「确认采纳并直接执行、修复或启用这一项（区别于只表赞同的 👍）；除非我另外说了先不动手。」；完整 18 条见 `plannotator/config.json`）。

### 4.1 验证记录

- `bun -e` 导入本机 pi-extension `generated/config.ts` 调 `loadConfig()` 与 `getServerConfig()`：输出 `OK: loadConfig() & getServerConfig() loaded all 18 quickLabels cleanly; all existing keys intact.`（检查 18 项、id 唯一且匹配 `^[a-z0-9-]+$`、颜色在 10 色内、emoji 单 grapheme 且 `\p{Extended_Pictographic}`、text/tip 非空、旧配置键与当时的仓库副本逐键相等）。
- `./pull.sh` 输出：`pull: updated: plannotator-config: .../plannotator/config.json`、`updated=1 would_update=0 unchanged=108 missing=2 protected_slots=51`。
- `git diff --check plannotator/config.json` 无输出；`find plannotator -type l` 无输出。
- 后续 Plannotator 反馈回合中真实带回了中文标签文本 `[👍 这个方向不错]` 与 `[✅ 就按这个做 / 修]` 及对应提示语，说明中文标签与 tip 导出链路可工作。

### 4.2 未核对项与其它观察

- 未在真实浏览器标签页核对 18 项中文在 ⚡ 下拉里的高度与截断；QuickLabelDropdown.tsx 的文本使用 truncate（固定宽度 192px 的 FloatingQuickLabelPicker），长文本可能显示省略号。
- Alt+数字快捷键可能被浏览器或窗口管理器截获（如切标签页）。
- 源码 QuickLabelsTab.tsx 的派生逻辑表明，在网页 Settings → Labels 中将标签文字改为纯中文会生成空字符串 id；运行时后果未验证。
- 在网页点击 Reset to defaults 会把 `config.json` 的 `quickLabels` 置为 `null`（回退内置默认）。
