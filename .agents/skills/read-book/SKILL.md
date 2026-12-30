---
name: read-book
description: 人机分工读技术书：全量书架可视化筛选与队列管理、按章切书、验货砍页、译本纠错、Plannotator 批注裸读、反讨好对线、按需代码对照与基于批注的沉淀同步。
disable-model-invocation: true
---

编写或更新 `map.md`、`ai-index.md`、`memo.md`、`takeaways.md`，以及执行阶段 2 反讨好对线前，先读取 [`references/formats.md`](references/formats.md)。

## 存储位置与边界

- **本机工作区（`.gitignore` 忽略）**：`local/reading/`
  - `shelf.html`：全量交互书架页，由 `render_shelf.py render` 生成
  - `<book-slug>/`：`split_book.py` 切章产物，以及只给 AI 当全书背景的 `ai-index.md`（留在 `local/` 防止审 `map.md` 时剧透）
- **Git 追踪区**：`reading/`
  - `goal.md`：跨书阅读目标与开放问题；遇到术语歧义时查 `GLOSSARY.md` 的中英定义与关系。
  - `queue.md`：个人读书状态与队列，只经 `render_shelf.py set/remove` 校验读写，不往 `wiki/` 索引加个人进度列
  - `<book-slug>/`：`map.md`、`memo.md`、`takeaways.md`
- **检索 `local/reading/` 必须绕开 `.gitignore`**：按具体路径直接 `read`，或在 `grep`/`glob` 中显式传 `gitignore: false`。
- **进 Git 文本的版权与隐私规矩**：`map.md`、`memo.md`、`takeaways.md` 一律用归纳语言和章节标题定位；引用原书文字单处控制在 1–2 句短语以内。Plannotator 回传的批注往往附带整段原句，写进 `memo.md` 或 `takeaways.md` 前先压缩转述。对照外部私有仓库代码时，只写抽象后的设计教训，去掉真实源码块、内部主机名、IP 与专有业务标识。

## 入口路由

根据用户参数与磁盘状态直接进入对应阶段：

1. **看书架、挑下一本或更新读书队列**（用户明确要选书／看书架／改队列，或未传参数且 `reading/` 下尚无在读书）→ 进入**选书分支**。
2. **传入新书文件路径（EPUB / PDF / Markdown 目录）** → 进入**阶段 0**。
3. **传入已有 `<book-slug>` 或未带参数且 `reading/` 下已有在读书** → 检查 `reading/*/map.md`（多本时让用户选一本）：
   - `map.md` 尚未经用户确认 → 回到阶段 0 打开 `map.md` 确认档位；
   - `local/reading/<slug>/chapters/` 缺失（例如换机后首次续读）→ 提示用户把 `map.md` 头部记录的同版源文件放入 `local/reading/<slug>/source/` 并重跑切章脚本对齐路径；
   - 正常续读 → 先跑 `python3 .agents/skills/read-book/scripts/render_shelf.py status <slug>` 拿到当前进度、上一章未决问题与下一未读 **A 级章**路径，仅在需要完整跨章细节时再按需读取 `reading/<slug>/memo.md` 与 `local/reading/<slug>/ai-index.md`，然后进入**阶段 1**（若用户已离线读完并直接带来问题，跳到**阶段 2**）。
4. **用户要求把全书或某主题沉淀进 `wiki/`** → 直接转交仓库现有的 `.agents/skills/wiki-session-extract/SKILL.md` 产出入库提案，不在本 skill 内另写 `raw/` 或 `wiki/`。

## 选书分支（Shelf）

挑选下一本书或比较候选时，若有 `reading/goal.md`，先读当前目标，说明候选能回答哪个开放问题。用户本次指定的目标优先。

全量筛选、队列校验与页面生成均由 `python3 .agents/skills/read-book/scripts/render_shelf.py` 完成（子命令与参数见 `--help`）。

1. **全量书架与筛选**：跑 `render` 生成 `local/reading/shelf.html` 供浏览器打开交互筛选与看四象限；终端筛查跑 `query`。
2. **候选对比拍板（10–15 条 → 1 本）**：用户带回候选清单要求按当前目标对比权衡时，委托 `plannotator-visual-explainer` 生成对比页并用 `plannotator annotate` 交付。
3. **同步队列**：用 `set` / `remove` 读写 `reading/queue.md` 后重跑 `render`。
- **完成条件**：书架已刷新、队列已同步或下一本已定即交还控制权，不顺手推进到阶段 0。

### 按知识缺口安排阅读（可选）

用户希望根据已有经验与知识缺口决定候选阅读顺序或投入深度时，按轻量诊断推进，不进入教学或考试模式：

1. **按预计阅读成本分流**：复用 `reading/goal.md` 中已明确的问题与缺口、已有精读记录和用户已说明的经验，不重复询问已回答的问题。预计耗时短的短篇直接安排阅读，仅对预计投入较大的专著或长文进行诊断。
2. **轻量一手调研**：先通过官方目录、作者文章、公开样章与核心争议了解候选材料的知识骨架与独特贡献，再设计讨论问题，不等待获取完整电子书。
3. **同行推荐式交流**：明确说明想了解哪块领域以及它如何影响排序；用真实工程取舍展开定性讨论，不设文字陷阱、猜谜题或定量算术题。
4. **区分证据类型**：分别对待已展示的能力、明确表示不熟悉的缺口、拒绝场景前提与未测量领域；题意不清、前提被拒或未覆盖内容保持未知，不作负面能力推断。
5. **只调优先级不淘汰**：同时调整材料与内部主题的先后和投入深度，保留全部已选候选。用户明确表示不熟悉某领域时可直接据此排序，不继续追问。
- **完成条件**：继续提问已不会实质改变阅读顺序或重点时即结束诊断，交付排序与理由，由用户决定是否同步队列。

## 阶段 0：切章与验货砍页（Triage）

1. **执行切章**：网页书先统一抓取：`uv run --with-requirements .agents/skills/read-book/requirements.txt python3 .agents/skills/read-book/scripts/fetch_web_book.py <manifest-or-urls> --out <source-md-dir>`，可选 `--content-selector`、可重复的 `--exclude-selector` 和 `--use-cache`。抓取会保存原始 HTML 快照与本地配图，并自动运行强校验；缺失正文、SVG、本地资源损坏或格式不匹配均会使命令失败。然后运行 `uv run --with-requirements .agents/skills/read-book/requirements.txt python3 .agents/skills/read-book/scripts/split_book.py <input-path> --slug <book-slug>`（PDF 引擎与覆盖选项见 `--help`）。
   - **完成条件**：脚本返回码 0，输出 `toc.json` 且 `local/reading/<slug>/chapters/` 存在全部章节文件。
   - **网页抓书完整性校验**：输入目录由网页抓取生成（每篇含 `- **Source**: https://...`）时，执行切章前必须先跑 `uv run --with-requirements .agents/skills/read-book/requirements.txt python3 .agents/skills/read-book/scripts/verify_web_scrape.py <source-md-dir>`。校验优先使用 `../html/<stem>.html` 快照，支持 `--html-dir` 和 `--live`；抓取时使用的内容与排除选择器也必须传给独立校验。确认退出码为 0，且无缺失正文块或 SVG、无效本地图片路径、图片数不一致或格式退化后，才进切章与验货。
2. **收集筛选标尺（Reader Ruler）**：若有 `reading/goal.md`，先读当前目标，从中选与本书相关的问题作为默认目标。用户明确给出的单书目标优先。核对已熟领域、读这本书想解决的具体问题和时间预算，只用一条简短消息询问缺失项；三项齐全则直接进入逐章验货。
3. **逐章验货（不只看标题）**：读取 `toc.json` 获取准确篇幅占比（`share_pct`），并逐章抽读小节标题与正文中段，按 [`references/formats.md`](references/formats.md) 生成：
   - `reading/<slug>/map.md`（只放验货表与源文件指纹，不写剧透正文摘要）；
   - `local/reading/<slug>/ai-index.md`（每章 2–3 句背景索引，仅供 AI 跨章参考）。
4. **用户拍板砍页**：用 `plannotator` 打开验货表：
   ```bash
   plannotator annotate --target reading/<book-slug>/map.md --gate
   ```
   等待用户批注调整档位或点 Approve。若收到改档位批注，立即更新 `map.md` 并确认最终清单；若用户直接关闭窗口（`dismissed` 或关闭标签页），简短确认并停下，不推进到阶段 1。
   - **完成条件**：用户明确批准 `map.md` 的 A/B/C 档位清单。

## 阶段 1：人读单章或多章合批原文

支持单章审读，也支持按用户要求将连续多章按顺序合批打开（此时阶段 1–3 按该批次逐章校对、逐章对线并一次起草三份 Git 文件更新）。

1. **译本读前纠错与核验（译本或双语对照章必做，原版原文跳过）**：调用 `plannotator` 前，用 `:raw:A-B` 分段通读整章 `local/reading/<book-slug>/chapters/<chapter-file>.md`（不留折行省略），对照同章英文原文块完成三项检查：
   - 就地修正所有**明显错译**（词义翻反或翻错、机翻直译、术语误翻、指代错位、漏译关键限定词、语法断裂）以及 **H1 标题译文**（并与 `map.md` 对齐）。编辑长章节时每批替换控制在约 8 处以内、同一文件不并发 `edit`。仅改 `chapters/` 副本，保留 `source/` 原件、英文原文块、标题层级、段落顺序、配图链接与原有风格；避免再对同书跑 `split_book.py --overwrite`。
   - 核实章内所有相对配图路径（如 `./figures/...`）均真实存在。
   - **可选重复段标记**：当用户要求在正文中标出复述前文、无新观点的段落时，直接用 Plannotator 原生 GitHub Alert 包装（`> [!WARNING]` 标复述前文、`> [!NOTE]` 标全书速查/收尾感言，首行写加粗标题并空一行后再放嵌套英文引用与译文，不删原文、不用会被清洗的行内 HTML `style=`）。
   - **完成条件**：本批全部章节通读完毕、明显错译与可选标记全部写回且配图均核实，才进入下一步；交付阅读链接时简报每章修正处数、配图核验与标记图例（如有），不剧透正文观点。
2. **打开 Plannotator 审读**：
   - 单章用 `plannotator annotate --target local/reading/<book-slug>/chapters/<chapter-file>.md --gate`；多章合批时将文件路径按阅读顺序传给 `--target`（JSON 数组）。
   - 若宿主内置 `plannotator` 工具因二进制升级报需 `/restart` 而用户不想打断会话，可直接改用本机 CLI 后台拉起有序会话：`/home/cpf/.local/bin/plannotator annotate <file1> <file2> ... --gate --json`，等退出后读取回传结果。
   - **可选读前立场卡**：若本章属用户已有经验的领域，开读前允许用户顺手丢 1–2 句此刻对本章核心问题的直觉判断（不强制，不给就跳过），留到阶段 2 与本章原话并列对照。
   - 提示用户按自然习惯划批注即可（使用原生标签或直接写人话，如没懂、质疑、联想到自家代码），读完点 Approve 或 Submit 送回。
   - 若会话无批注且被直接关闭（`dismissed` 或 `closedBy: "tab"`），一句确认并询问是否重开，不直接推进。
   - 若用户点 Approve（无论是否附带批注）或提交批注，进入阶段 2。

## 阶段 2：反方陪练（Disconfirming）与按需代码对照（Anchor）

1. **组装最小上下文**：只读取当前章完整原文（`local/reading/<slug>/chapters/<chapter-file>.md`）、`reading/<slug>/memo.md`、`local/reading/<slug>/ai-index.md`、本轮用户批注与读前立场卡（如有）。严格限定讨论范围在已读章节内，保持后续章节无剧透。
2. **按意图归类并逐条回应**（细则见 [`references/formats.md`](references/formats.md)）：
   - **扫盲类**（没懂 / 术语 / 背景）：结合本章原文补足前置背景，答清即回到本章主线；词源、标准定义或权威术语不确定时先联网核实，不凭猜测作答；
   - **查证与外部延伸类（默认联网查一手来源）**：用户批注要求事实查证（如 `[🔍 查证 / RTFM]`）、实证证据、量化或指标、跨研究替代方案、术语／习语／出处核验，或检验作者观点是否成立时，默认联网查找论文、官方文档、标准、实证研究等一手来源；给出具体发现、明确引用及 URL 和适用边界，不凭记忆作答，不把推测当事实；
   - **质疑与思考类**（怀疑 / 不同意 / 个人理解）：执行 **disconfirming** 回应——直接检验用户理解里的前提漏洞，从本章原文找反例、边界条件或作者真正依赖的假设，用具体论证对线，跳过礼貌附和；
   - **代码对照类（anchor，按需触发）**：仅当用户在批注或对话中提及自家代码、项目名或给出路径时，读取对应真实文件或 `git diff`，按本章作者的原则逐条挑刺，并点出套用作者方案在该项目里的具体代价，由用户拍板取舍。
3. **无批注直通**：若用户在阶段 1 零批注直接 Approve，主动从本章提 2 个检验型反问（要求用户拿本章边界条件作答；`memo.md` 已有前章记录时，其中 1 题结合前章原则做跨章区分）确认理解无误，再进入阶段 3。
   - **完成条件**：本轮所有批注与追问已逐条回应完毕，用户表示可以收尾本章。

## 阶段 3：从批注与追问提炼 Takeaway 并同步状态

1. **默认从用户已有痕迹起草**：阶段 2 讨论收尾时，直接根据用户在本章的 **Plannotator 批注（含 `[👍 Looks good]` 标记、质疑、跨书/代码联想）**、**要求查证的问题与核实结论**、以及**阶段 2 确认过的判断与读前立场卡（如有）**，起草 1–3 条精炼的 `takeaways.md` 候选条（条数按实际产出定，有几条留几条，不凑数；严格只收录用户真正标过、问过或表态过的内容，不补通用读书摘要），并同步列出拟写入 `memo.md` 的分条要点与 `map.md` 状态变更，请用户确认、删改或补充。
   - 若用户本章零批注且未提查证问题，改为从阶段 2 检验回答里提炼，或请用户手写 1–3 条短句。
   - 若用户明确说「这章跳过 takeaways」，跳过 `takeaways.md` 直接同步其余两份文件。
2. **校验用户增删改**：用户对草稿做删改或补充手写判断时，对照本章原文检查是否存在逻辑跳步、偷换概念或漏掉前提条件并指出；保留用户原意与表达风格，确认定稿后再写入文件。
3. **同步三个 Git 文件**（按 [`references/formats.md`](references/formats.md) 的模板与版权/隐私边界写入）：
   - 将定稿条追加到 `reading/<slug>/takeaways.md`；
   - 按 [`references/formats.md`](references/formats.md) 的分节短条格式与可读性底线，将本轮澄清盲区、外部查证与核心争论追加到 `reading/<slug>/memo.md`；
   - 将 `reading/<slug>/map.md` 中本章状态更新为已完成（`done`）。
4. **交还节奏控制权**：简短报告本章已同步的文件路径与下一未读 A 级章，由用户自主决定继续下一章、`/compact`、`/handoff` 或结束本次会话。
   - **完成条件**：用户确认草稿后，`map.md`、`memo.md`（及未跳过时的 `takeaways.md`）均已更新完毕，已按 [`references/formats.md`](references/formats.md) 核对可读性底线（一条一事、无裸行号、行内链接、项间留空行），且未触碰 `raw/` 或 `wiki/`。
