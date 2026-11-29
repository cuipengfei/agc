# 重述触发范围收窄与输出格式规则新增

> Source: 本机 `~/.claude/CLAUDE.md` 编辑前后内容；本机 `~/.agents/skills/restating-complete-answers/SKILL.md` 编辑前后内容；用户在同轮会话中的指令原文「do not repeat whole thing all the time, only respond to latest annotations or user prompt」「the restate whole answer thing only applies when you got interupted by advisor or when you said something wrong」「in global claude md instruction something misleading ? if so, fix it」「1 never use long text in md table cells, never use br to try to do line break, either in md table or whatever, for output for user to read」「2 should leave room to breath for user to read your output format , not so dense, to hard to read」
> Collected: 2026-11-29
> Published: Unknown

## 修改前的第 7 条

`~/.claude/CLAUDE.md` 原文：

```
7. **补内容或改错后，整篇回答要自洽**（对应 skill：`restating-complete-answers`、`writing-shape`）
   重写前先分清哪些前提还成立、哪些旧说法已经作废，不在作废旧草稿上贴补丁。改了对象、定义、前提、分类或结论，就把受影响的地方一起改掉，给出一份能直接顺着读完的完整回答。旧结构让人看混时，重排结构，保留还成立的事实和证据。独立的新信息可以单独回答。
```

标题把「补内容或改错」并列成触发条件，正文只对「补内容」做了末句豁免。本次会话的实际表现是：多轮局部批注都触发了整篇长报告重发。

## 修改前的技能 description

`~/.agents/skills/restating-complete-answers/SKILL.md` 原文：

```
description: Use when revising a prior reply after user correction, annotation feedback, or review comments.
```

`annotation feedback` 直接列在触发条件里。该 description 常驻系统提示词。

## 修改后的第 7 条

```
7. **仅在被 advisor 打断或纠错重写时完整重述**（对应 skill：`restating-complete-answers`、`writing-shape`）
   仅当被 advisor 拦截打断，或上一条回答存在事实、前提、逻辑错误而必须带完整上下文重写时，才执行整篇重述：重写前分清仍成立的前提与已作废的说法，把受影响的地方一并改掉（旧结构让人看混时重排结构），给出一份完整自洽的回答。常规的局部追问、单项澄清、批注指令执行或独立新信息，直接针对最新问题、批注或变更点作答，不重复整篇旧回答。
```

## 修改后的技能 description

```
description: Use only when interrupted by an advisor or correcting a wrong prior answer that requires full context — 仅当被 advisor 拦截打断，或上一条回答说错、需要带完整上下文纠正时使用；常规局部批注、单项澄清或执行反馈直接回复变更点，不重述全文。
```

技能正文 `## 适用范围` 同步改为两条：需要完整重述的两类场景，以及直接局部作答的排除项。

## 新增的两条输出格式规则

插在 `## 语言要求` → `### 句式` 中，紧跟在 Prose-First 规则之后，文件第 36、37 行：

```
- Markdown 表格单元格只放简短的值、标签或单句要点，严禁在表格单元格里塞长段文字；面向用户阅读的任何输出中，严禁使用 `<br>`（无论在表格内还是正文中）做换行，需要展开说明的多句内容移出表格，改用表格外的自然段或小节呈现。
- 排版留出呼吸空间，不要把内容挤成密不透风的文字墙：段落、表格、列表与代码块之间留出空行，单段控制篇幅，大段多项内容按主题用小标题或空行分段，方便扫读。
```

## 行数与同步状态

2026-11-29 修改后 `~/.claude/CLAUDE.md` 为 351 行，仓库副本 `claude/CLAUDE.md` 同为 351 行（`./pull.sh` 输出 `pull: updated: claude-rules: /home/cpf/code-inside/agc/claude/CLAUDE.md`）。

`~/.omp/agent/AGENTS.md` 与 `~/.codex/AGENTS.md` 的 `readlink -f` 输出均为 `/home/cpf/.claude/CLAUDE.md`。

修改后文章原文记录的「当前 344 行定稿」已不适用。

## 原因归类

两处常驻文本都属于 context pointer：一行规则与一段 skill description 长期占据上下文，其措辞决定何时被触发。把「批注」写入触发条件，等于让每次批注都走完整重述分支。收窄到「advisor 打断」与「自身答错」两类后，常规批注走局部作答。
