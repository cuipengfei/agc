# `.agents/skills/read-book/` 选书书架分支、结构化校验与浏览器回归记录

> Source: 本会话（2026-12-21）`in-your-own-words` / `writing-for-agents` / `no-prose` 实现记录、`/home/cpf/.omp/agent/managed-skills/diagrams/references/local-diagram-skill-spectrum.md`、`.agents/skills/read-book/` 源码与 `git diff --stat -- .agents/skills/read-book`、`python3 -m unittest discover -s .agents/skills/read-book/tests -v`、`python3 .agents/skills/read-book/scripts/render_shelf.py render` 及无头 Chromium CDP 回归输出
> Collected: 2026-12-21
> Published: 2026-12-21

本文件摘录 `.agents/skills/read-book/` 扩展「选书分支（Shelf）」的设计决定、工具对比、`no-prose` 字节数与三处修正后的实测证据。脚本参数、筛选规则与测试细节以仓库内源码为准，此处不全文复刻。

## 1. 技能归属与现有可视化工具边界

- **技能归属**：`.agents/skills/read-book/SKILL.md` 原已设为 `disable-model-invocation: true`（纯手动入口）。按 `writing-for-agents` 的 context load 与 cognitive load 权衡，将选书作为前置「选书分支（Shelf）」并入 `read-book`，不新建独立技能：避免新建自动触发技能增加每轮常驻 context load，也避免新建手动触发技能增加用户记忆负担；仅在平时闲聊需要自动查书架推荐时，才值得另建带独立 trigger word 的自动触发技能。
- **进度存放**：个人状态单独存入 Git 追踪区 `reading/queue.md`（按原编号关联全量索引），并自动扫描 `reading/*/map.md` 合并实际章节完成度；不往受 `check_evidence.py` 与 `wiki/log.md` 约束的 `wiki/software-fundamentals-reading/classified-master-reading-index.md` 新增个人进度列。
- **本机可视化工具对照**（据 `local-diagram-skill-spectrum.md` 与对应 `SKILL.md`）：
  - `archify`：JSON spec 编译渲染，仅支持 5 类结构图（architecture / sequence / dataflow / lifecycle / workflow），不适配 224 条表格筛选或四象限散点。
  - `diagram-design`：模板参考、SVG 坐标由模型手写，不适配 224 条批量渲染与动态更新。
  - `visual-explainer` / `plannotator-visual-explainer`：适合把 10–15 条候选的取舍、推荐理由做成一页并用 `plannotator annotate` 划批注拍板；不适合每次重绘 224 行全量数据表。
  - 自建确定性脚本 `render_shelf.py`（参照仓库 `omp-configs` 本地 HTML 生成模式）：直接解析 Markdown 索引生成零外部依赖单文件 HTML 至 `local/reading/shelf.html`（受 `.gitignore` 忽略），支持 8 个默认折叠主题目录、多维筛选、分布条形图、「出版年份 × 技术层次」交互四象限与候选篮。

## 2. `no-prose` 结构化改动与字节数记录

- **工作树状态**（`git diff --stat -- .agents/skills/read-book`）：
  - `.agents/skills/read-book/SKILL.md`: 8,575 B → 8,786 B（+211 B；与 `references/formats.md` 合计 `2 files changed, 23 insertions(+), 22 deletions(-)`）。删去正文开头与 `description` 重复的简介、阶段 0 复述 `split_book.py --help` 的参数说明以及阶段 3 重复出现的版权转述提示，新增 4 行选书分支与入口路由。
  - `.agents/skills/read-book/references/formats.md`: 4,566 B → 4,653 B（+87 B，+1 行）。`map.md` 模板头部新增 `- **Catalog ID**: <全量分类索引原编号，如 #28；非选书池内书留空>`。
  - 合计文档字节：13,141 B → 13,439 B；未新增 `references/shelf.md` 等冗余说明文档。
  - 新增 `.agents/skills/read-book/scripts/render_shelf.py`（1,820 行，含 `render`、`query`、`set`、`remove` 四个子命令；强校验主题声明条数与实际行数一致、行格式损坏、编号重复、非法层次或载体、队列未知编号、非法状态或读法、含 `|` 或换行的备注、未知 `Catalog ID`，违规均以退出码 `2` 终止）。
  - 新增 `.agents/skills/read-book/tests/test_render_shelf.py`（750 行，共 8 项测试，含 7 项单元与 CLI 测试及 1 项无头 Chromium CDP 端到端回归）。

## 3. 三处缺陷与修正记录

1. **撤回未实测表述**（advisor 拦截纠正）：脚本尚未编写时曾在方案对比表中估写「零幻觉、0.1 秒重跑」；确定性解析若缺乏结构校验仍会误读漂移源表，耗时与完整性改以 224 行真实索引实跑输出为准。
2. **跨层与双载体筛选漏书**（advisor 拦截纠正）：初版 CLI 与页面均对层次、载体做字符串精确匹配，选「底层」漏掉 `底层 / 中层` 的 `#5`，选「纸书」漏掉 `纸书 / 在线书` 的 `#32`。修复为 `split_tags` 生成 `layer_tags` 与 `medium_tags`：CLI `query --layer` / `--medium` 按标签子集匹配，页面筛选芯片与技术层次分布条改用 4 个原子层次标签（`底层`、`中层`、`上层`、`不适用`）与 6 个原子载体标签（`纸书`、`在线书`、`预览书`、`付费专栏`、`文章`、`源码与仓库`）按成员匹配。
3. **浏览器交互缺陷与粘贴回读回归**（用户实测反馈 + advisor 拦截纠正）：
   - 勾选复选框导致展开目录折叠：原实现勾选或从候选篮点 `×` 时调用 `render()` 整块重建 `#shelf-container` DOM。修复为新增 `state.openThemes` 与 `syncPickUi(id)`，在普通书架视图原地更新行高亮、复选框状态、统计卡与候选篮，不重建目录 DOM。
   - 「复制候选清单」只弹提示框、没写入剪贴板：本地 `file://` 下 `navigator.clipboard.writeText` 受权限拦截退回 `window.prompt`。修复为 `location.protocol === "file:"` 时在点击手势内同步通过临时 `<textarea>` 与 `document.execCommand("copy")` 写入剪贴板，成功时按钮更新为 `已复制 (N 条)`，仅两种方式均被拒绝时才退回 `window.prompt`。
   - 可重复回归：新增 `test_browser_tag_filters_open_state_and_clipboard_copy_roundtrip`，在隔离临时目录渲染真实 224 行书架页，经无头 Chromium 和 CDP 真实鼠标点击与 `Ctrl+V` 粘贴回读，一次性断言筛选计数、展开状态保持及完整多行剪贴板内容。

## 4. 实测验证结果摘录（2026-12-21）

- **全量单元测试与浏览器回归**：`python3 -m unittest discover -s .agents/skills/read-book/tests -v` → `Ran 14 tests in 0.942s`、`OK`（含 `test_render_shelf.py` 8 项与原 `test_split_book.py` 6 项）。
- **语法编译**：`python3 -m py_compile .agents/skills/read-book/scripts/render_shelf.py .agents/skills/read-book/scripts/split_book.py`（及 `tests/test_render_shelf.py`）退出码 `0`。
- **224 行真实索引渲染**（`python3 .agents/skills/read-book/scripts/render_shelf.py render`）：
  - 末次实测 `elapsed_ms=9.1`（同会话此前四次运行为 `9.2`、`9.3`、`9.7`、`10.8` ms）。
  - 统计输出：`total: 224`、`themes: 8`、`queued: 0`、`active_maps: 0`、`uncertain_years: 14`。
  - `eras`：`2014 及以前: 79`、`2015–2022: 77`、`2023–2026: 66`、`未正式出版: 1`、`年份未单列: 1`。
  - `layers`：`底层: 41`、`底层 / 中层: 32`、`中层: 48`、`中层 / 上层: 25`、`上层: 45`、`不适用: 33`。
  - 载体（索引实测）：`纸书: 176`、`纸书 / 在线书: 7`、`在线书: 8`、`预览书: 1`、`付费专栏: 4`、`文章: 24`、`源码与仓库: 4`。
- **标签成员筛选实测**：
  - `底层`：书架命中 73 条（41 + 32，含 `#5`）；四象限渲染 72 点（排除 1 条无单一数字年份的 `新时代非书 #12`，含 `#5`）。
  - `底层 / 中层`：精确交集 32 条（含 `#5`，不含 `#28`）。
  - `纸书`：命中 183 条（176 + 7，含 `#32`）。
  - `在线书`：命中 15 条（8 + 7，含 `#32`）。
- **Chromium 粘贴回读断言**：点击第 1 目录展开并勾选 `#28`、从候选篮移出 `#28`、再勾选 `#28` 与第 3 目录 `#5`（两目录均保持展开），点击「复制候选清单」确认 `window.__prompts === 0`、按钮显示 `已复制 (2 条)`，向页面内 `<textarea>` 发送 `Ctrl+V` 后读回逐字一致内容：

```text
以下是我从全量书架挑出的候选：

- `#28` *Computer Systems: A Programmer's Perspective* / 《深入理解计算机系统》（底层 · 纸书 · 2003 / 3版 2015（初版 2002/2003 待版权页消歧））
- `#5` *Designing Data-Intensive Applications* / 《数据密集型应用系统设计》（底层 / 中层 · 纸书 · 2017 / 2版 2026）
```

- **安全与格式检查**：`gitleaks detect --no-git --config .gitleaks.toml --no-banner --source .agents/skills/read-book`（模式扫描）输出 `no leaks found`；`git diff --check -- .agents/skills/read-book` 无输出；目录内无 symlink。
- **既有文档旧数字核查**：磁盘上 `wiki/software-fundamentals-reading/reading-list-classification-scheme.md` 第 144 行与 `wiki/index.md` 第 977 行仍写「13 条」未知／待核／未正式出版年份标记，与提交 `c19511a` 已更正的「14 条」不一致。

## 5. 未验证边界

- 未在桌面 GUI 浏览器手动执行跨应用粘贴验证。
- 未实测 `plannotator annotate` 直接打开 `local/reading/shelf.html` 时批注外层是否拦截页面内的筛选与折叠控件。
- 未实际委托 `plannotator-visual-explainer` 完成一次 10–15 条候选的深度对比拍板。
- 未执行 `no-prose` 第 3 步的三组独立模型盲测消融（需用户另行批准付费/多轮模型调用）。
- `.agents/skills/read-book/` 四处代码改动（2 个修改 + 2 个未跟踪）当前尚未提交 Git。
