# `read-book` 技能的设计依据与验证边界

> Sources: 2026-12-20 用户批注 `pn-db48b1` 与 Q1–Q12 确认记录、`git show --stat dd92e39 83b3077 6c8c889 bd64046`；2026-12-21 选书书架分支实现、`local-diagram-skill-spectrum.md`、`.agents/skills/read-book/` 源码与实测结果（14 项单元测试与 Chromium CDP 回归）；2026-12-27 首本整书（《A Philosophy of Software Design》23 节）端到端精读实测与技能演化记录；2026-12-28/29 34 篇网页系列实战、CI 修复与跨压缩双语断档排查；2026-12-30/31 读前轻量知识诊断复盘与书架测试去硬编码
> Raw: [`.agents/skills/read-book/` 设计决策、用户反馈与验证记录](../../raw/software-fundamentals-reading/2026-12-20-read-book-skill-design-decisions.md); [`.agents/skills/read-book/` 选书书架分支、结构化校验与浏览器回归记录](../../raw/software-fundamentals-reading/2026-12-21-read-book-shelf-skill-and-browser-verification.md); [`read-book` 技能首本整书端到端实测与流程演化记录](../../raw/software-fundamentals-reading/2026-12-27-read-book-aposd-end-to-end-run.md); [`read-book` 技能 34 篇网页系列实战记录：CI 无头浏览器超时修复与跨压缩双语断档排查](../../raw/software-fundamentals-reading/2026-12-29-read-book-ci-cdp-timeout-and-compaction-bilingual-gap.md); [读前轻量知识诊断与阅读时间分配：会话原始摘录与设计核验](../../raw/software-fundamentals-reading/2026-12-31-lightweight-reading-priority-diagnosis.md)
> Updated: 2026-12-31

## Overview

`.agents/skills/read-book/` 是本仓库用于从 [224 条主记录全量分类索引](classified-master-reading-index.md) 筛选挑书并精读消化（覆盖原 [95 本软件工程基本功书单](ai-era-fundamentals-book-list.md) 及后续补充）的手动触发技能。本文记录该技能各项规则背后的用户拍板、实证映射、选书书架分支与验证边界；操作步骤、命令参数与模板全文以 `.agents/skills/read-book/SKILL.md`、`references/formats.md` 及脚本 `--help` 为准，此处不重复抄写。

## 一、三处关键纠正（设计前收口）

在正式设计 skill 之前，用户通过 Plannotator 批注（`pn-db48b1`，2026-12-20）纠正了初稿的三处假设：

1. **去掉「不用装新软件」限制**：工具选型只看效果与适配度，不把零安装当作约束（因此复杂表格或公式密集 PDF 允许按需走 `uv run --with docling`）。
2. **明确「AI 并不自动知道哪几页可跳过」**：不能让 AI 凭目录瞎猜删页，改为用户先给 3 句标尺（已熟领域、目标问题、时间预算），AI 逐章抽读小节与正文后摊出 4 列章节验货表，最终由用户拍板档位。
3. **写清「批注带行号和原句送回 OMP」的用途**：目的有三个——保住整章连续阅读不切窗口、省掉手动抄写原文和交代语境、让 OMP 按批注意图（没懂、怀疑、联想到自家代码）逐条回应。

## 二、设计规则与依据映射（Q1–Q12）

本节只列每条规则为何如此设计；涉及认知研究数字与社区产品的完整证据，分别见 [AI 辅助读书：重度读者做法与认知实证边界](ai-assisted-book-reading-practices-and-evidence.md) 与 [读书类 agent skill 与 NotebookLM 生态对照](../agent-tooling/book-reading-skills-and-notebooklm-landscape.md)。

| 规则 / 决策 | 拍板来源 | 设计依据 |
|---|---|---|
| **原文与 `ai-index.md` 放 `local/reading/<slug>/`（`.gitignore` 忽略），检索须绕开 ignore** | Q1 | 隔离版权原文不误进 Git；把每章背景索引单独放在 `local/` 而不塞进 `map.md`，防止用户审验货表时提前看到摘要或剧透（对应 [认知实证文章](ai-assisted-book-reading-practices-and-evidence.md) 中高基础读者受摘要干扰的警示） |
| **`map.md`、`memo.md`、`takeaways.md` 放 Git 追踪区 `reading/<slug>/`；晋升 `wiki/` 转交既有 `wiki-session-extract`** | Q2、Q11 | 保留跨设备进度与个人思考，不污染带证据校验门禁的 `wiki/`，也不重复实现入库流程 |
| **进 Git 文本的版权、隐私与换机对齐规则** | Q11 | 原书引用单处限 1–2 句短语（先压缩 Plannotator 自动附带的原句摘录）；对照外部私有仓库只留抽象教训，去掉源码块、内部域名、IP 与专有业务标识；`map.md` 头部记版次、`source_sha256` 前 12 位与重切命令，换机放回同版源文件即可对齐 |
| **默认以 `plannotator annotate <path> --gate` 读单章与审 `map.md`，不要求自定义批注语法** | Q3、Q8、Q9 | 批量改十几章档位时浏览器内就地批注比终端打字更顺手；加 `--gate` 保证零批注也能明确点 Approve 推进；同时支持离线读完直接带问题进对话跳过 Plannotator |
| **纯手动触发（`disable-model-invocation: true`）与单个统一入口 `/skill:read-book`** | Q4、Q7 | 平时修配置、写代码不占常驻上下文；按 `reading/<slug>/map.md` 状态自动路由阶段，把用户记忆成本压到一个命令 |
| **不强制一章一会话** | Q5 | 用户明确反对强制切新会话，允许按状态在续聊、`/compact`、`/handoff` 或新开会话间自由切换，靠磁盘文件接力 |
| **代码对照（anchor）按需触发** | Q6 | 避免在纯概念章节强扫本机仓库拉长单章耗时；只在批注或对话提及自家代码或路径时读取真实文件或 `git diff` |
| **阶段 2 反讨好对线 + 4 条增量追问细则 + 行号锚点与读前立场卡** | 调研增量（两批） | 对冲默认对话模型的讨好倾向（见 [认知实证文章](ai-assisted-book-reading-practices-and-evidence.md)）；从 `book-study` 与 `socratic-tutor` 吸收禁止替用户补全、反例预测法、答对偶发反方施压与跨章交错回测（见 [技能与 NotebookLM 生态对照](../agent-tooling/book-reading-skills-and-notebooklm-landscape.md)）；后续补入 `chapter-file.md:<line>` 行号锚点与可选 1–2 句读前立场卡，用于防止脱离原文的无依据外推 |
| **阶段 3 手写 3 条极简产出（允许明说跳过）** | Q10 | 替代批量自动闪卡（见 [认知实证文章](ai-assisted-book-reading-practices-and-evidence.md) 对 `Memory Machines` 长期构造失效的记录）；AI 只挑逻辑漏洞而不代写，保留用户原话 |
| **切章脚本首版覆盖 EPUB、PDF（含按需 `--pdf-engine docling`）与已有 Markdown 目录** | Q12 | 依托本机已就绪的 `ebooklib`、`beautifulsoup4`、`pypdf`、`uv` 避免整书塞入长上下文；扫描版 PDF 显式 fast-fail 并提示 `docling`；未安装 `docling`、`pandoc` 与 Calibre `ebook-convert` |

暂缓项：**跨书主题对读**（从多本已读书的 `memo.md` 与 `takeaways.md` 做前提冲突表）未写进当前规则，计划等读完同主题第 2 本书后再补，避免提前写空规则。

## 三、早期精读闭环交付记录（2026-12-20）

### 仓库提交与文件状态

- **已提交（2026-12-20）**：
  - `dd92e39fd1`（`feat(skills): 新增 read-book 技术书精读技能并补充 reading/ 目录说明`）：5 个文件（`SKILL.md` 91 行、`references/formats.md` 84 行、`scripts/split_book.py` 582 行、`tests/test_split_book.py` 245 行、`AGENTS.md` 1 行），共 1003 行新增。
  - `83b3077efe`（`chore(deps): 同步新增 socratic-tutor 技能锁`）：仅 `agents/skill-lock.json` 新增 10 行。
  - 前置专题提交：`6c8c889cef`（7 个文件，476 行新增）与 `bd6404685b`（3 个文件，22 行新增 / 20 行删除）。
- **工作树增量修订（2026-12-20 撰写本文时尚未提交）**：`.agents/skills/read-book/SKILL.md`（`+2 -1`）与 `.agents/skills/read-book/references/formats.md`（`+2 -1`），补入可选读前立场卡与行号锚点。

### 已验证与未验证

- **已验证**：`python3 -m unittest discover -s .agents/skills/read-book/tests -v` 运行 6 个单元测试全部通过（`0.019s`），覆盖 EPUB 切章与代码块保留、PDF 书签切章、无书签分页分块、扫描空 PDF fast-fail、Markdown 目录导入与 `--overwrite` 保护、`docling` 导出后的标题切分与空目录拒绝；`py_compile` 通过；CLI `--help` 正常、缺失输入路径返回码 `2`；`gitleaks` 模式扫描 `.agents/skills/read-book` 无泄露；目录内无 symlink。
- **未验证（推断与待实测）**：尚未用 95 本书单里的真实 EPUB 或 PDF 端到端跑完阶段 0–3；尚未实跑 `--pdf-engine docling` 的 `uv run --with docling` 外部拉包转换；4 条对线细则、行号锚点与读前立场卡能否提升实际理解留存，未经对照实测。

> **Status: Outdated** (2026-12-27)
> 阶段 0–3 整本端到端流程已于 2026-12-21 至 2026-12-27 通过《A Philosophy of Software Design》（23 节，双语切章）跑通，详见下方第五节；`--pdf-engine docling` 与理解留存对照实验仍属未验证项。

## 四、选书书架分支、结构化校验与浏览器回归（2026-12-21）

### 技能归属与工具分工

- **并入现有 `read-book`，不新建独立选书技能**：`.agents/skills/read-book/SKILL.md` 保持 `disable-model-invocation: true`（零常驻 context load）。按 `writing-for-agents` 权衡，若新建自动触发技能会增加每轮 context load，若新建手动触发技能会增加用户记忆负担；把选书放进前置「选书分支（Shelf）」只付一次入口成本。仅当平时闲聊需要自动查书架推荐时，才值得另建自动触发技能。
- **进度与索引解耦**：个人读书状态单独存于 Git 追踪区 `reading/queue.md`（按原编号关联全量索引），并自动扫描 `reading/*/map.md`（通过新增的 `Catalog ID` 字段或书名）合并真实章节完成度；不往受 `check_evidence.py` 和 `wiki/log.md` 约束的 `wiki/` 索引加个人进度列。

| 方案 | 底层机制 | 224 条全量浏览与多维筛选 | 10–15 条候选对比与拍板 |
|---|---|---|---|
| `archify` | JSON spec 编译渲染 | 不适配，仅支持 5 类结构图（architecture / sequence / dataflow / lifecycle / workflow） | 不适配，无四象限散点或表格筛选 |
| `diagram-design` | 模板参考、SVG 坐标手写 | 不适配，224 条批量坐标易错位漏行 | 不适配，每次改动需重写 SVG |
| `visual-explainer` / `plannotator-visual-explainer` | 模型编写 HTML 并交付批注 UI | 不适合反复重绘 224 行数据表 | 适合把候选取舍做成一页并用 `plannotator annotate` 拍板 |
| `render_shelf.py`（参照 `omp-configs` 模式） | 解析 Markdown 索引生成单文件 HTML | 适合，零外部依赖输出 `local/reading/shelf.html`，支持 8 目录折叠、多维筛选与四象限 | 只给客观分布，不负责结合当下目标论证 |

### `no-prose` 结构化改动与字节数

| 文件 | 改动前 | 改动后 | 关键变化 |
|---|---:|---:|---|
| `.agents/skills/read-book/SKILL.md` | 8,575 B | 8,786 B | 新增 4 行选书分支与入口路由；删去与 `description`、`split_book.py --help` 及正文重复的说明（+211 B） |
| `.agents/skills/read-book/references/formats.md` | 4,566 B | 4,653 B | `map.md` 模板头部新增 `Catalog ID` 字段（+87 B） |
| 文档合计 | 13,141 B | 13,439 B | 未新增 `references/shelf.md` 等说明文档；参数与校验交给脚本与测试 |

- 新增 `.agents/skills/read-book/scripts/render_shelf.py`（1,820 行）：含 `render`、`query`、`set`、`remove` 四个子命令，强校验主题声明条数与实际行数一致、行格式损坏、编号重复、非法层次或载体、队列未知编号、非法状态或读法、含 `|` 或换行的备注、未知 `Catalog ID`，违规均以退出码 `2` 终止。
- 新增 `.agents/skills/read-book/tests/test_render_shelf.py`（750 行）：8 项测试（7 项单元与 CLI 测试 + 1 项无头 Chromium CDP 回归）。

### 三处修正与实测验证

1. **撤回未实测表述**：脚本编写前曾估写「零幻觉、0.1 秒重跑」；确定性解析若缺校验同样会误读漂移源表，耗时改以真实 224 行索引实跑为准（末次渲染 `9.1 ms`，此前四次运行为 `9.2`、`9.3`、`9.7`、`10.8` ms）。
2. **改为按标签成员筛选**：初版对层次与载体做字符串精确匹配，选「底层」漏掉 `底层 / 中层` 的 `#5`，选「纸书」漏掉 `纸书 / 在线书` 的 `#32`。改用 `split_tags` 生成 `layer_tags` 与 `medium_tags`（CLI 按标签子集匹配；页面采用 4 个原子层次标签与 6 个原子载体标签按成员匹配）。实测：`底层` 命中 73 条（41 + 32，含 `#5`；四象限排除 1 条无单一数字年份的 `新时代非书 #12` 后为 72 点），`底层 / 中层` 精确交集 32 条，`纸书` 命中 183 条（176 + 7，含 `#32`），`在线书` 命中 15 条（8 + 7，含 `#32`）。
3. **修复折叠重置与 `file://` 复制**：
   - 勾选复选框或点候选篮 `×` 原先整块重建 `#shelf-container` DOM，导致展开目录折叠；新增 `state.openThemes` 与 `syncPickUi(id)`，普通书架视图原地更新高亮、统计卡与候选篮。
   - `file://` 协议下 `navigator.clipboard.writeText` 受权限拦截退回 `window.prompt`；改为检测到 `file://` 时在点击手势内同步执行临时 `<textarea>` 加 `document.execCommand("copy")`，成功则按钮显示 `已复制 (N 条)`。
   - `test_browser_tag_filters_open_state_and_clipboard_copy_roundtrip` 在隔离临时目录用无头 Chromium 经 CDP 真实点击与 `Ctrl+V` 粘贴回读，断言展开状态保持、未触发 `window.prompt` 且粘贴文本与 `#28`、`#5` 的完整多行清单逐字一致。

### 当前验证边界（2026-12-21）

- **已验证**：`python3 -m unittest discover -s .agents/skills/read-book/tests -v` 运行 14 项全部通过（`0.942s`）；`py_compile` 通过；224 行真实索引渲染与 `eras`（`79 / 77 / 66 / 1 / 1`）、`layers`（`41 / 32 / 48 / 25 / 45 / 33`）、`uncertain_years: 14` 口径核对一致；`gitleaks` 模式扫描无泄露；`git diff --check -- .agents/skills/read-book` 无输出；无 symlink。
- **未验证与待办**：未在桌面 GUI 浏览器手动执行跨应用粘贴；未实测 `plannotator annotate` 直接打开 `local/reading/shelf.html` 时是否拦截筛选与折叠控件；未实际委托 `plannotator-visual-explainer` 完成一次 10–15 条候选对比；未执行 `no-prose` 第 3 步三组模型盲测消融；`.agents/skills/read-book/` 上述四处代码改动（`2 files changed, 23 insertions(+), 22 deletions(-)` 及 2 个新增文件）当前尚未提交 Git。

## 五、首本整书端到端实测与流程演化（2026-12-27）

2026-12-21 至 2026-12-27 期间，使用本技能完整精读《A Philosophy of Software Design》（1st ed., 2018，双语切章，共 23 节，全部 A 级 23/23 `done`，提交链 `cb0e843` 至 `2d5f3bb`），跨越 12 轮上下文压缩、67 轮消息与 79 次外部一手查证。实战中对技能做了五项迭代：

1. **译本读前纠错与编辑边界**（`efcc29c` 起引入，2026-12-27 细化）：双语译本存在明显错译与术语反转，阶段 1 改为打开 Plannotator 前用 `:raw:A-B` 分段通读全章并就地修正，同时核对 H1 标题与相对配图路径；长章按每批约 8 处分批 `edit` 且同文件不并发，避免触发 12 轮超时失败（实战中出现 4 次）。
2. **从批注默认起草 takeaways**（`efcc29c`）：阶段 3 不再强求每章手写 3 条，默认直接从用户的 Plannotator 批注、查证问题与阶段 2 确认判断起草 1–3 条候选，零批注复盘章允许仅记 `memo.md` 与 `map.md`。
3. **多章合批审读与重复段落视觉标注**：后半本自第 6 章起支持 3 章或 5 章按顺序合批在同一个 Plannotator 会话审读；面对低增量章节，在本地 `.md` 中用 Plannotator 原生 GitHub Alert（`> [!WARNING]` 标复述前文、`> [!NOTE]` 标全书速查/收尾感言）视觉区分，保留全部原文块。
4. **对线排版与跨压缩状态摘要**：`references/formats.md` 新增两项规则——上一章「带去下一章的未决问题」必须单开小节显式回测，单批超 10 条批注按主题分组留白；`render_shelf.py` 新增 `status <slug>` 输出紧凑进度与未决问题，减少跨压缩后反复全文重读 `memo.md`（15 次）、`formats.md`（14 次）与 `SKILL.md`（13 次）的上下文损耗。
5. **Plannotator 升版 CLI 绕行**：宿主内扩展因二进制升级报需 `/restart` 时，阶段 1 可直接用 `/home/cpf/.local/bin/plannotator annotate <files...> --gate --json` 后台拉起有序会话，不打断当前上下文。

剩余未验证边界：`--pdf-engine docling` 转换、跨书主题对读、`plannotator annotate` 直接打开 `shelf.html` 的交互及 `plannotator-visual-explainer` 候选对比页仍未实测。

## 六、34 篇网页系列实战、CI 超时修复与跨压缩双语断档（2026-12-28 至 2026-12-29）

2026-12-28 至 2026-12-29 期间，使用本技能跑完多作者网页系列《Exploring Generative AI》（`34` 篇、`93` 张本地配图、`68,438` 英文词，跨越 `80` 轮对话与 `12` 轮上下文压缩，全部 `34/34` A 档完结），同时暴露并核实了两项工程运行边界：

1. **CI 无头 Chromium CDP 5 秒轮询超时修复**：`Skill behavior checks` Run `52219304621` 中 `35` 项测试挂了 `1` 项（无头浏览器约 `5` 秒／`50` 次轮询未等到 `shelf.html` 页面 target）。提交 `07c99394b6` 切至 `CHROME_BIN=/usr/bin/google-chrome` 并保留 stderr 后，Run `52220919075` 证实 DevTools 已监听且进程未崩溃（`returncode=None`），排除崩溃假说；随后提交 `12f2ae508b` 改为 `20` 秒单调时钟期限（进程退出即提前终止），CI Run `52221208949` 与本地 `/usr/bin/chromium` 均 `35` 项通过、`0` 跳过。遗留边界：`.github/workflows/skills.yml` 的 `paths` 未涵盖 `wiki/software-fundamentals-reading/classified-master-reading-index.md`，且 `ubuntu-latest` 未固定版本。
2. **长会话跨压缩漏翻双语的结构断档（已排除外部上下文污染）**：第 32–34 篇推进时曾误以纯英文原稿打开 Plannotator。复盘确认为三项结构断档叠加：`render_shelf.py status <slug>` 未透传 `map.md` 第 4–12 行的 `Reader Ruler` 与中英上下对照约定；`SKILL.md` 入口路由未要求续读回读 `map.md` 头部，且阶段 1 写着「原版原文跳过」而缺少按约定先转双语的前置分支；上下文压缩摘要未保留前批翻译动作。待修方向为让 `status` 输出携带格式约定，并在 `SKILL.md` 显式区分纯原版直读与按约定先双语化。

## 七、读前知识诊断：以阅读时间分配为目标（2026-12-30 至 2026-12-31）

2026-12-30 至 2026-12-31 的六本专著与多篇长短文排期会话中，暴露了选书阶段与正式教学模式的根本差异，并据此在 `.agents/skills/read-book/SKILL.md` 的「选书分支（Shelf）」新增「按知识缺口安排阅读（可选）」，同时修复了书架测试对可变书目计数的硬编码依赖。

### 为什么轻量诊断不同于知识掌握教学

该会话最初误加载了外部仓库 `janestreet/agent_skills` 维护的 `socratic-tutor`（路径 `socratic-tutor/SKILL.md`，commit `45a7e47ad18b692e0df94df5619bc38b482f3d51`）。苏格拉底式教学以「让学习者逐步达到知识掌握水平」为目标，遇到不知道时会持续引导、遇到知道时会继续深挖验证；而选书诊断的真实目标是「分配人类有限的阅读时间」（用户原话：`purpose is to decide order and priority of contents of these books`、`purpose is for time allocations of me, the human`）。两者优化目标不同，因此保持外部教学技能原样，把轻量诊断归入本仓自维护的 `read-book` 选书分支。

| 维度 | 教学模式（`socratic-tutor`） | 选书诊断（`read-book` 选书分支） |
|---|---|---|
| 目标 | 掌握知识 | 分配阅读时间与先后顺序 |
| 关系 | 教师与学生 | 两位同行荐书交流 |
| 遇到不熟悉 | 继续引导作答 | 直接成为有效的排序依据 |
| 遇到已熟悉 | 继续检验掌握深度 | 判断继续投入时间的边际收益 |
| 结束条件 | 达到掌握标准 | 剩余提问不再改变阅读顺序或重点 |

### 四项核心设计依据

1. **按预计阅读成本分流，并引入中间档轻量调研**：诊断本身有沟通成本，因此判断依据是预计投入时间，而非出版载体。短篇材料直接安排阅读；高投入专著与篇幅长、附带完整 TLA+ 规约的博客长文（如 Can Bölük 于 2026-09-02 发布的 *The Harness Playbook*）进入诊断。调研粒度补入中间档：只查官方目录、作者文章、公开样章与核心争议即可掌握知识骨架，无需等待获取完整电子书。
2. **区分工程直觉与可表达原则，只降优先级不淘汰**：用户明确纠正「not skip, de prioritize, not skip」。在耦合平衡讨论中，读者能针对具体案例作出合理判断，但坦言事前难以给出通用原则（`i may know it when i see it, but i can not say it up front before i see it`）。因此诊断需区分「能实际操作」「能解释机制」与「能抽象成可复用原则」，即使具备直觉也不直接删除候选，只调整材料与章节的先后和投入深度。
3. **把题目缺陷、前提否决与知识缺口分开**：两起会话失误确立了证据区分边界。在优惠券属性测试案例中，原题约定「使用优惠券后最终应付金额小于或等于未使用时」，模型却借「忽略优惠券返回原价也满足小于等于」把未声明的业务规则与措辞陷阱误判为读者缺口；在跨模型推测执行案例中，用户因破坏 Prompt Cache 与违背所选模型契约直接否决该需求，不能据此推断并发验证能力不足。后续改用「Coding Agent 取消机制」后，用户坦诚在单线程事件循环跨 `await` 边界的顺序竞争验证上缺乏经验，迅速得到清晰排序信号。由此约定：题意不清、前提被拒或未测领域保持未知，不作负面能力推断；讨论坚持朋友荐书式定性交流，不做文字陷阱、猜谜或定量算术题。
4. **复用 `reading/goal.md` 并设定明确停止条件**：`reading/goal.md` 已写明的缺口直接作为排序依据，不重复追问。每次准备提出新问题前先判断是否会实质改变阅读顺序或重点；一旦用户明确表示不熟悉某领域或结论已足够排序，立即收口交付排序与理由。

### 书架测试去硬编码与 Skills CI 路径收口（2026-12-31）

2026-12-30 增补个人书目 `W17` 后，`classified-master-reading-index.md` 升至 `241` 条主记录（中层 `58`、纸书 `192`、2015–2022 为 `82`），暴露 `.agents/skills/read-book/tests/test_render_shelf.py` 中有三处测试对真实索引写死了旧常量（总条数与分类分布 `240` / `57` / `191` / `81` / `14`，以及 CLI 与浏览器过滤计数 `76` / `75` / `199` / `16` / `35`）。

由于真实书单会持续增补，写死快照数字只会制造维护噪音。已将三处测试改为校验解析不变式（主题声明条数与实际行数之和相等、ID 唯一、枚举与标签非空）以及对比当次 `parse_index(REAL_INDEX_PATH)` 动态算出的期望集合，移除全部可变书目计数常量；同时在 `.github/workflows/skills.yml` 的 `push.paths` 与 `pull_request.paths` 补入 `wiki/software-fundamentals-reading/classified-master-reading-index.md`，收口第六节记录的 CI 触发路径遗留边界（`ubuntu-latest` 未固定版本一项仍留待后续）。

## See Also

- [AI 辅助读书：重度读者做法与认知实证边界](ai-assisted-book-reading-practices-and-evidence.md) — 支撑本技能各项规则的重度读者案例与四项认知实证
- [软件工程基本功选材全量分类索引（224 条主记录，覆盖全部 222 项）](classified-master-reading-index.md) — `render_shelf.py` 的唯一数据源
- [读书选材分类方案：浅目录、分面与按需视图](reading-list-classification-scheme.md) — 8 个浅主题目录、分面口径与默认四象限定义
- [AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md) — 原 95 本选书池
- [读书类 agent skill 与 NotebookLM 生态对照](../agent-tooling/book-reading-skills-and-notebooklm-landscape.md) — 社区 skill 审计与 NotebookLM 借鉴/拒绝清单
