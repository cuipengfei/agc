# 文件模板与对线细则

本文件由 `.agents/skills/read-book/SKILL.md` 按需引用。

## 1. `reading/<book-slug>/map.md` 模板

`map.md` 进 Git，只存元数据、用户标尺与验货表；章节正文摘要另存 `local/reading/<book-slug>/ai-index.md`，防止用户审表时被剧透。

```markdown
# <Book Title> — Reading Map

- **Author / Edition**: <作者 / 版次与出版年>
- **Source**: `<source_file>` (`<source_format>`, sha256: `<first-12-hex>`)
- **Re-split command**: `python3 .agents/skills/read-book/scripts/split_book.py local/reading/<book-slug>/source/<source_file> --slug <book-slug> --overwrite`
- **Reader Ruler**:
  - 已熟领域：<用户声明>
  - 目标问题：<用户声明>
  - 时间预算：<用户声明>

## Chapter Triage

档位定义：`A` 精读原文 / `B` 留作备查 / `C` 跳过。状态：`todo` / `done` / `skipped`。

| # | Chapter | File | 篇幅 | 核心概念清单 | 与已熟/备查重叠处 | 档位与理由 | 状态 |
|---|---|---|---|---|---|---|---|
| 01 | <标题> | `01-xxx.md` | 6.2% | <具体机制/术语> | <重叠项或「无」> | **A** — <一句具体理由> | todo |
```

## 2. `local/reading/<book-slug>/ai-index.md` 模板

留在 `local/`，供 AI 在阶段 2 保持全书视野，不在对话里剧透未读章节。

```markdown
# <Book Title> — AI Context Index

- **01 `<file>` (<title>)**: <2–3 句概括本章核心论点、关键依赖与后续关联>
```

## 3. `reading/<book-slug>/memo.md` 模板

进 Git，每章只追加一个短块（5–10 行），记录真正有信息量的争论与代码对照结论，便于跨章或跨会话接力。

撰写约束：
- 用归纳句替代整段原文摘录；必须引用原书措辞时单处不超过 1–2 句短语。
- 涉及外部私有仓库代码对照时，只记录抽象后的结构问题与权衡，不贴真实源码块、内部域名、IP 或专有业务名。

```markdown
# <Book Title> — Session Memo

## Ch 03: <Chapter Title> (YYYY-MM-DD)

- **澄清盲区**：<1–2 句，只记真正卡过的地方>
- **核心争论**：<用户质疑 vs 原文论据与反例，2–3 句>
- **代码对照（如触发）**：<抽象后的冲突点与取舍结论，1–2 句>
- **带去下一章的未决问题**：<1 句，无则省略>
```

## 4. `reading/<book-slug>/takeaways.md` 模板

进 Git，保留用户自己写的 3 条原话，只在用户确认定稿后追加。

```markdown
# <Book Title> — Takeaways

## Ch 03: <Chapter Title> (YYYY-MM-DD)

1. **改旧习惯**：<用户定稿，带适用条件>
2. **存疑 / 已变**：<用户定稿>
3. **立即动作**：<用户定稿>
```

## 5. 阶段 2 反讨好（Disconfirming）对线清单

面对用户在 Plannotator 里给出的每条质疑或个人理解，按以下顺序组织回应：

1. **定位原句（带行号锚点）**：直接标出 `local/reading/<slug>/chapters/<chapter-file>.md:<line>`（或小节标题加行号）以及作者原话的前提条件，方便点击核对，杜绝脱离原文的无依据外推。
2. **禁止替用户脑补补全**：只按用户实际写出来的论证判定是否讲透；漏掉的前提或含糊表述一律按缺口追问，不把 AI 补全的版本算作用户已理解。
3. **用反例预测法做证伪检验**：
   - 若用户在阶段 1 写了读前立场卡，优先把旧直觉与本章原话直接冲突的点摆出来逐条检验；
   - 发现过度泛化或因果倒置时，先抛一个具体工程场景让用户按当前理解预测结果，再用本章原文或现实反例揭示冲突，由用户自己推翻旧模型；
   - 其余明显漏洞直接给出 1–2 个边界条件或作者在本章明确排除的适用场景，点破错在哪、漏了什么前提。
4. **答对时偶发反方施压**：即使用户对本章核心论点的理解大体成立，也挑最关键的一条追问一句反方条件（「如果前提换成 Y 还成立吗？」），检验结论能否在压力下站住。
5. **补足作者最强论点（steelman）**：若用户认为作者过时，先还原作者当时要解决的底层约束，再检验该约束在 AI 时代是否消失。
6. **跨章交错回测**：在「零批注直通」提问或本章收尾检验时，只要 `memo.md` 已有前面读过的 A 级章，就挑 1 条相近原则带进当前问题，要求用户说清两者的适用边界与差别。
7. **守住剧透边界**：涉及尚未读到的后续章节时，只回答「作者在后面某章会展开，这里暂不剧透」，把注意力收在本章。
