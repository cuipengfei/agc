# 读前轻量知识诊断与阅读时间分配：会话原始摘录与设计核验

> Source: 2026-12-30 至 2026-12-31 本仓选书诊断与复盘会话（含 Plannotator 批注 `pn-8eaad4`、`pn-03ed07`、`pn-d164c9`、`pn-6e12dd`）、`/home/cpf/.agents/.skill-lock.json`、`.agents/skills/read-book/SKILL.md`、`.agents/skills/read-book/tests/test_render_shelf.py` 与 `.github/workflows/skills.yml`
> Collected: 2026-12-31
> Published: 2026-12-31

本文件摘录 2026-12-30 至 2026-12-31 选书诊断会话中形成「按知识缺口安排阅读」方法的一手用户表态、失误案例与工具校验事实，用于支撑 `wiki/software-fundamentals-reading/read-book-skill-design-rationale.md` 的更新。

## 一、目标与原则的用户原话摘录

1. **选书诊断的真实目标（2026-12-30，Plannotator 批注 `pn-8eaad4`）**：
   > design some quizzes, to test what i know or not know to decide priority of these books that i had given thumb up, quizzes should not be superfacial, should be deep and nuanced. purpose is to decide order and priority of contents of these books

2. **只降优先级、不跳过内容（2026-12-30）**：
   > yes, only one correction, 哪些内容可以跳过, not skip, de prioritize, not skip, ok?

3. **按人类时间成本决定是否诊断，以及轻量在线调研替代先读全书（2026-12-30）**：
   > good, but that sounds too heavy and too rigid, get it?
   > we can do light weight, online look up, before we get pdf or epub copies, make sense? we search to know the skeleton and key points, then design quiz questions, for the very short pieces, not need to quizz, just for big books, for really short pieces, i can just read them, only for long time consuming items, we quizz and pick and prioritize and reorder first, purpose is for time allocations of me, the human, get it?

4. **定性工程讨论，不做定量算术题（2026-12-30）**：
   > this should not be quantification question, it should be qualitative, get it? we should not be doing match or crunching numbers during this quizz

5. **工程直觉与可显式表达的判断原则之间的区别（2026-12-30，讨论耦合平衡）**：
   > 是什么决定了一种耦合是好的还是坏的, good question, i do not have a definitive answer for it, i may know it when i see it, but i can not say it up front before i see it

6. **拒绝文字陷阱与考试式审题（2026-12-30，优惠券属性测试案例）**：
   > 断言使用优惠券后的最终应付金额小于或等于未使用优惠券时的金额。ah, come on, you expected me to spot the 额小于或等于 part? right?
   > that is bad exam questions, kind of like in school, they would trick up by play of words, instead of real question
   > 我们是在诊断你的知识结构，帮助你分配宝贵的阅读时间，不是在考你的审题能力。yes, no play around or fuck around with words or riddles, ok?

7. **拒绝不合理业务前提不等于缺乏技术能力（2026-12-30，跨模型推测执行案例）**：
   > i would not do this feature, 1 cache break 2 it is fooling user with another model, i just would not go for this feature

8. **朋友荐书式沟通与坦诚承认缺口（2026-12-30，异步取消与并发验证案例）**：
   > ah, ok, that is what you getting at, the previous one still look like a riddle, i had to guess what you want to ask, lets not do that anymore
   > think of this as friend trying to recommend reading book to another friend
   > not techer to students, get it?
   > no riddles, be honest and frank about it. ok?
   > 采用什么工程方法来发现潜在的设计缺陷？ good one, i guess, if we have something like bun or node js, with the single threaded event loop, we are safer, not as bad as other multi threaded systems, no?
   > but ok, this one, i am not sure, i lack knowledge here

9. **复用已有 `reading/goal.md` 中已明确的知识缺口（2026-12-31）**：
   > i do not have a good way to do so, that was why we set up the reading goal earlier, right?

10. **书架测试不应写死高频变动的书目计数（2026-12-31，Plannotator 批注 `pn-6e12dd`）**：
    > do we really need to assert numbers that may change often?

## 二、会话失误与来源核验记录

- **技能错配来源**：会话最初加载了 `socratic-tutor`，但该技能面向知识掌握教学，与阅读时间分配目标冲突。核对 `/home/cpf/.agents/.skill-lock.json` 确认 `socratic-tutor` 安装自外部仓库 `janestreet/agent_skills`（`https://github.com/janestreet/agent_skills.git`，路径 `socratic-tutor/SKILL.md`，commit `45a7e47ad18b692e0df94df5619bc38b482f3d51`），因此不修改外部教学技能，而是在仓内自维护的 `.agents/skills/read-book/SKILL.md`「选书分支（Shelf）」新增可选分支「按知识缺口安排阅读（可选）」。
- **两个典型诊断失误案例**：
  - **优惠券属性测试案例**：原题给出需求「用户使用一张有效的优惠券，绝不能比不使用这张优惠券时支付更多的钱」，对应属性断言「最终应付金额小于或等于未使用优惠券时的金额」。模型随后以「忽略优惠券原价返回也能满足小于等于」试图论证规约不充分，将未声明的业务要求与措辞细节当作读者知识缺口，复盘后撤回该判断。
  - **跨模型推测执行案例**：原题要求在主模型慢时并行请求备用模型以降低尾延迟，试图借此考察并发验证能力。用户因会破坏 Prompt Cache 且违背用户所选模型契约而直接否决该需求；随后改用「Coding Agent 取消机制」替代场景，用户明确表示对单线程事件循环跨 `await` 边界的异步顺序竞争验证缺乏经验，直接形成有效排序依据。
- **按阅读投入而非载体分流**：*The Harness Playbook*（Can Bölük，2026-09-02）虽以博客文章形式发布，但正文篇幅长且附带完整 TLA+ 状态机规约，因此按预计阅读投入归入需要诊断的长材料，不按载体归入免测短篇。

## 三、书架测试去硬编码与 Skills CI 路径补齐核验（2026-12-31）

- **漂移事实**：2026-12-30 增补个人书目 `W17` 后，`wiki/software-fundamentals-reading/classified-master-reading-index.md` 更新为 `241` 条主记录（中层 `58`、纸书 `192`、2015–2022 为 `82`），而 `.agents/skills/read-book/tests/test_render_shelf.py` 中有三处测试对真实索引写死了旧常量：`test_real_master_index_matches_documented_counts`（`240`、`57`、`191`、`81`、`14`）、`test_tag_membership_filtering_includes_cross_layer_and_dual_medium_items`（`76`、`199`、`16`、`35`）以及 `test_browser_tag_filters_open_state_and_clipboard_copy_roundtrip`（`76`、`75`、`199`、`16`）。
- **处理方式**：
  - 将三处对真实索引的测试改为不变式校验与基于当次 `parse_index(REAL_INDEX_PATH)` 的动态期望集合断言（`parse_index` 本身已强校验每个主题标题声明条数与实际行数一致、无重复编号、合法层次与载体枚举及格式完整性），移除全部写死的可变书目计数。
  - 在 `.github/workflows/skills.yml` 的 `push.paths` 与 `pull_request.paths` 补入 `wiki/software-fundamentals-reading/classified-master-reading-index.md`，补齐此前 2026-12-29 记录的 CI 触发路径遗留边界。
