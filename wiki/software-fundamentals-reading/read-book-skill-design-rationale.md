# `read-book` 技能的设计依据与验证边界

> Sources: 本会话（2026-12-20）用户批注 `pn-db48b1`、两轮 grilling（Q1–Q12）确认记录、`.agents/skills/read-book/` 源码与测试运行结果、`git show --stat dd92e39 83b3077 6c8c889 bd64046`
> Raw: [`.agents/skills/read-book/` 设计决策、用户反馈与验证记录](../../raw/software-fundamentals-reading/2026-12-20-read-book-skill-design-decisions.md)
> Updated: 2026-12-20

## Overview

`.agents/skills/read-book/` 是本仓库用于消化 [95 本软件工程基本功书单](ai-era-fundamentals-book-list.md) 的手动触发技能。本文记录该技能各项规则背后的用户拍板、实证映射与验证边界；操作步骤、命令参数与模板全文以 `.agents/skills/read-book/SKILL.md` 和 `.agents/skills/read-book/references/formats.md` 为准，此处不重复抄写。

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

## 三、交付记录与验证边界

### 仓库提交与文件状态

- **已提交（2026-12-20）**：
  - `dd92e39fd1`（`feat(skills): 新增 read-book 技术书精读技能并补充 reading/ 目录说明`）：5 个文件（`SKILL.md` 91 行、`references/formats.md` 84 行、`scripts/split_book.py` 582 行、`tests/test_split_book.py` 245 行、`AGENTS.md` 1 行），共 1003 行新增。
  - `83b3077efe`（`chore(deps): 同步新增 socratic-tutor 技能锁`）：仅 `agents/skill-lock.json` 新增 10 行。
  - 前置专题提交：`6c8c889cef`（7 个文件，476 行新增）与 `bd6404685b`（3 个文件，22 行新增 / 20 行删除）。
- **工作树增量修订（2026-12-20 撰写本文时尚未提交）**：`.agents/skills/read-book/SKILL.md`（`+2 -1`）与 `.agents/skills/read-book/references/formats.md`（`+2 -1`），补入可选读前立场卡与行号锚点。

### 已验证与未验证

- **已验证**：`python3 -m unittest discover -s .agents/skills/read-book/tests -v` 运行 6 个单元测试全部通过（`0.019s`），覆盖 EPUB 切章与代码块保留、PDF 书签切章、无书签分页分块、扫描空 PDF fast-fail、Markdown 目录导入与 `--overwrite` 保护、`docling` 导出后的标题切分与空目录拒绝；`py_compile` 通过；CLI `--help` 正常、缺失输入路径返回码 `2`；`gitleaks` 模式扫描 `.agents/skills/read-book` 无泄露；目录内无 symlink。
- **未验证（推断与待实测）**：尚未用 95 本书单里的真实 EPUB 或 PDF 端到端跑完阶段 0–3；尚未实跑 `--pdf-engine docling` 的 `uv run --with docling` 外部拉包转换；4 条对线细则、行号锚点与读前立场卡能否提升实际理解留存，未经对照实测。

## See Also

- [AI 辅助读书：重度读者做法与认知实证边界](ai-assisted-book-reading-practices-and-evidence.md) — 支撑本技能各项规则的重度读者案例与四项认知实证
- [AI 时代软件工程基本功书单（全量 95 本重排）](ai-era-fundamentals-book-list.md) — 待消化的 95 本选书池
- [读书类 agent skill 与 NotebookLM 生态对照](../agent-tooling/book-reading-skills-and-notebooklm-landscape.md) — 社区 skill 审计与 NotebookLM 借鉴/拒绝清单
