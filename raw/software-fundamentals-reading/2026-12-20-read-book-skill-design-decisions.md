# `.agents/skills/read-book/` 设计决策、用户反馈与验证记录

> Source: 本会话（`01a28ebd-94b8-71ea-826c-f4a653220229`，2026-12-20）用户批注与 Q1–Q12 确认记录、`git show --stat dd92e39 83b3077 6c8c889 bd64046`、`git diff -- .agents/skills/read-book/`、`python3 -m unittest discover -s .agents/skills/read-book/tests -v`
> Collected: 2026-12-20
> Published: 2026-12-20

本文件摘录本项目级 skill 的设计决定、用户纠正与核验结果。原始流程规范见 `.agents/skills/read-book/SKILL.md` 与 `.agents/skills/read-book/references/formats.md`，此处不全文复刻。

## 1. 用户在设计阶段的 3 条批注纠正（Plannotator `pn-db48b1`，2026-12-20 21:19）

1. 对初稿中「不用装新软件」标 `[🚫 Out of scope]`：`This is not part of the current task. Remove it and stay focused on what was actually requested.`——选工具只看适配度与效果，不以「零安装」作约束。
2. 对「帮你砍掉不用读的页」追问：`how would it know?`——改为「用户给 3 句标尺（已熟领域、目标问题、时间预算）→ AI 逐章抽读小节与正文摊出 4 列章节验货表 → 用户自己划档位拍板」。
3. 对「批注会带着行号和原句直接送回 OMP」追问：`for what?`——明确三个作用：保住整章连续阅读不切窗口；省掉手动抄原文和交代上下文；让 OMP 按批注意图（没懂 / 怀疑 / 联想到自家代码）逐条精准回应。

## 2. 两轮 grilling（Q1–Q12）用户拍板结论（2026-12-20 21:28、21:30、21:31）

用户第 1 轮回复 `all yes but 5`（`5 should not be mandatory, we can do hand off or compact as well`），第 2 轮回复 `all yes`，蓝图确认回复 `yes`：

- **Q1 原文存放位置**：放入 `agc` 仓库内已被 `.gitignore` 忽略的 `local/reading/<book-slug>/`（含 `source/`、`chapters/`、`toc.json` 与 `ai-index.md`）。`ai-index.md` 不放进 `map.md`，防止用户审表调档位时被剧透；检索 `local/reading/` 时必须显式传 `gitignore: false` 或按绝对/相对路径直读。
- **Q2 Git 追踪区**：`map.md`、`memo.md`、`takeaways.md` 放入 Git 追踪的 `reading/<book-slug>/`；晋升至 `raw/` → `wiki/` 时转交既有 `.agents/skills/wiki-session-extract/SKILL.md`，不在新 skill 内另写一套入库流程。
- **Q3 默认阅读界面**：以 `plannotator annotate <path> --gate` 打开单章 Markdown 为默认主路径，允许离线读完后直接带问题跳过 Plannotator 进入讨论。
- **Q4 触发方式**：设 `disable-model-invocation: true`（纯手动调用 `/skill:read-book`），平时在仓库内做其他工作不占常驻上下文。
- **Q5 会话边界**：不强制一章一会话；用户可自由选择续聊、`/compact`、`/handoff` 或新开会话，靠磁盘上的 `map.md`、`memo.md`、`takeaways.md` 接力。
- **Q6 代码对照（anchor）**：按需触发，只在用户在批注或对话中提及自家代码、项目名或给出路径时才读取真实仓库文件或 `git diff`。
- **Q7 Skill 形态与命名**：收成单个统一入口 `.agents/skills/read-book/`，靠 `reading/<slug>/map.md` 状态自动路由阶段；细则与切章脚本按需放在 `references/` 与 `scripts/`。
- **Q8 阶段 0 确认方式**：用 `plannotator annotate --target reading/<book-slug>/map.md --gate` 打开 4 列验货表，在浏览器内就地改档位并点 Approve 锁定。
- **Q9 阶段 1→2 批注方式**：不要求记自定义标签格式，原生标签或自然语言均可，由 OMP 按意图归类；加 `--gate` 以便零批注也能明确点 Approve 推进。
- **Q10 阶段 2→3 收尾节奏**：提示用户合上书手写 3 条短句（改旧习惯、存疑或已变、立即动作），AI 只挑逻辑漏洞与前提缺口而不代写，允许用户明说跳过；定稿后同步更新 `takeaways.md`、`memo.md` 与 `map.md`。
- **Q11 版权、隐私与换机对齐规则**：进 Git 的 `map.md`、`memo.md`、`takeaways.md` 以归纳与章节标题定位为主，引用原书单处不超过 1–2 句短语（先压缩 Plannotator 附带的原句摘录）；对照外部私有仓库只留抽象设计教训，去掉源码块、内部域名、IP 与专有业务标识；`map.md` 头部记录版次、`source_sha256` 前 12 位与重切命令，换机放回同版源文件即可重跑对齐；并在 `AGENTS.md` 关键目录表补录 `reading/`。
- **Q12 切章脚本范围**：首版 `.agents/skills/read-book/scripts/split_book.py` 支持 EPUB（`ebooklib` + `beautifulsoup4`）、PDF（默认 `pypdf` 按书签切章、无书签按页切块、扫描版 fast-fail 并提示 `--pdf-engine docling` 经 `uv run --with docling` 按需转换）和已有 Markdown 目录导入三路，输出 `toc.json`（含 `share_pct` 与 `source_sha256`）并带 `--overwrite` 覆盖保护。

## 3. 生态核查与 NotebookLM 调研后的两批增量修订

- **第 1 批（已提交于 `dd92e39`）**：采纳 `book-study` 与 `socratic-tutor` 的 4 条追问细则写入 `.agents/skills/read-book/references/formats.md` 与 `SKILL.md`——禁止替用户脑补补全、反例预测法（发现过度泛化或因果倒置时先抛工程场景让用户预测结果）、答对时偶发反方施压、跨章交错回测（零批注直通或收尾时结合 `memo.md` 前章原则要求区分边界）。
- **第 2 批（工作树未提交改动，`git diff -- .agents/skills/read-book/`）**：
  - `SKILL.md`（`+2 -1`）：阶段 1 新增可选读前立场卡（熟悉领域开读前允许顺手写 1–2 句直觉判断，不强制），阶段 2 上下文装配中纳入该立场卡。
  - `references/formats.md`（`+2 -1`）：阶段 2 第 1 条升级为要求标出 `local/reading/<slug>/chapters/<chapter-file>.md:<line>`（或小节标题加行号）以防止脱离原文的无依据外推；第 3 条增加优先把读前立场卡与本章原话直接冲突的点摆出来逐条检验。
  - 跨书主题对读暂未加入规则，计划等读完同主题第 2 本书后再补，避免提前写空规则。

## 4. 本机工具探测与仓库提交、验证状态

- **本机已就绪依赖**（Turn 14 执行 `extract.py --check` 与 CLI 探测）：`ebooklib`、`beautifulsoup4`、`pypdf`、`pdfminer.six`、`pdftotext`、`uv`、`python3`、`bun`、`plannotator`、`omp`。未安装：`docling`、`pandoc`、Calibre `ebook-convert`。
- **关联提交（`git show --stat`）**：
  - `6c8c889cef`（2026-12-20 11:46）：`docs(wiki): 入库 AI 时代软件工程基本功 95 本全量书单与实证依据专题`（7 files changed, 476 insertions(+)）
  - `bd6404685b`（2026-12-20 11:48）：`chore(deps): 同步全局 Bun 包、OMP 插件与技能锁版本`（3 files changed, 22 insertions(+), 20 deletions(-)）
  - `dd92e39fd1`（2026-12-20 21:54）：`feat(skills): 新增 read-book 技术书精读技能并补充 reading/ 目录说明`（5 files changed, 1003 insertions(+)，含 `SKILL.md` 91 行、`references/formats.md` 84 行、`scripts/split_book.py` 582 行、`tests/test_split_book.py` 245 行、`AGENTS.md` 1 行）
  - `83b3077efe`（2026-12-20 21:54）：`chore(deps): 同步新增 socratic-tutor 技能锁`（`agents/skill-lock.json` 10 行）
- **单元测试与检查**：
  - `python3 -m unittest discover -s .agents/skills/read-book/tests -v`：`Ran 6 tests in 0.019s`，`OK`（覆盖 EPUB 切章与代码块保留、PDF 书签切章、无书签分页分块、扫描空 PDF fast-fail、Markdown 目录导入与覆盖保护、docling 导出后的标题切分与空目录拒绝）。
  - `py_compile` 通过；CLI `--help` 正常、缺失输入路径返回码 `2`；`gitleaks detect --no-git --source .agents/skills/read-book --config .gitleaks.toml --no-banner` 均报 `no leaks found`；`.agents/skills/read-book` 内无 symlink。
- **未验证范围**：尚未在 95 本书单中的真实 EPUB/PDF 上端到端跑通阶段 0–3；尚未实跑 `--pdf-engine docling` 的 `uv run --with docling` 外部拉包转换；新增的 4 条对线细则、行号锚点与读前立场卡对理解留存的实际效果未经对照实测。
