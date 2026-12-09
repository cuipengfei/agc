# pstack principle 目录层级、lock 条目与 eval playbook 原文核对

> Source: 本机 `~/.agents/skills/` 与 `~/.agents/.skill-lock.json` 直接枚举；`poteto-mode/playbooks/eval.md` 原文读取
> Collected: 2026-12-09
> Published: Unknown

核对时间 2026-12-09。用途：为「中文社区转述的 poteto 提示词 → 本机 pstack 技能」映射提供目录与原文证据。

## 1. lock 计数与条目

脚本读取 `~/.agents/.skill-lock.json` 的 `skills` 映射，统计 `source == backnotprop/pstack`：

```text
total pstack: 59
principle-attack-the-premise | backnotprop/pstack | skills/principle-attack-the-premise/SKILL.md
poteto-mode | backnotprop/pstack | skills/poteto-mode/SKILL.md
arena | backnotprop/pstack | skills/arena/SKILL.md
no-prose | backnotprop/pstack | skills/no-prose/SKILL.md
playbook count: 22
```

`playbook count` 为 `~/.agents/skills/poteto-mode/playbooks/*.md` 的 glob 计数，目录内实有 22 本，含 `eval.md`。

## 2. 14 个 principle 的目录存在性

逐个检查 `~/.agents/skills/<name>/SKILL.md` 是否存在，结果全部 True：

```text
principle-redesign-from-first-principles True
principle-attack-the-premise True
principle-subtract-before-you-add True
principle-laziness-protocol True
principle-migrate-callers-then-delete-legacy-apis True
principle-model-the-domain True
principle-experience-first True
principle-guard-the-context-window True
principle-encode-lessons-in-structure True
principle-type-system-discipline True
principle-prove-it-works True
principle-fix-root-causes True
principle-test-behavior-not-implementation True
principle-boundary-discipline True
```

结论：`principle-*` 与功能技能同级，各自是 `~/.agents/skills/` 下的一级子目录，不嵌套在 `poteto-mode/` 内；上游 lock 记录的路径形态同为 `skills/<name>/SKILL.md`。

## 3. `poteto-mode/playbooks/eval.md` 关键原文

行号为该文件当前内容行号。

L5-L10：

```text
**Non-negotiables for blinding:**

- No `eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `compare`, `benchmark`, `candidate`, or `arena` in any directory, file, or prompt the candidate sees.
- The candidate prompt looks like an organic user request. State the goal, not the meta.
- No chain-eliciting cues. Don't ask the candidate to list which skills, principles, or files they applied. Ask for design notes generally and grade chain-following from code shape, not self-report.
- Sanitize directory and slug names. Use project-shaped names a user might pick.
```

七步（L17-L23），逐条首句：

```text
1. **Frame and preregister.** Freeze the variants, tasks, grading checks, exclusion rule, and promote threshold before running. … For multi-part edits, run an ablation (minimal subset or leave-one-out) so dead clauses do not ride along.
2. **Set up sanitized environments.** Per-candidate working dir with the variant in place. …
3. **Author organic prompts.** Use what a user would type. … Pilot baseline once to rule out ceiling or floor effects before scaling up.
4. **Spawn N parallel candidates** on different models per the **arena** skill's Phase B. … Run `k >= 2` independent trials per cell when stochastic variance could flip the verdict (report spread or `pass^k`, and call gaps inside noise inconclusive).
5. **Grade deterministically first, then spawn one blinded judge** from a vendor other than yours, per the **arena** skill's Phase C (skip the judge when deterministic checks decide the outcome). Judge sees outputs by sanitized label and the subjective rubric only. Never a model name.
6. **Verify manipulation adherence and zero contamination from transcripts, not self-report.** Read each candidate's local transcript in the active workspace's session directory …
7. **Read every candidate output yourself** end to end. Compare to the judge's verdict. … include blinded baseline-vs-variant pairs so the operator can judge quality directly. Synthesize.
```

L25：

```text
**Reply:** variant under test, checks and rubric, per-candidate notes, judge's verdict (if run), blinded pairs (when prose or judgment matters), your synthesis, and a recommendation for whether to promote, trim, or reject the variant.
```

## 4. 两篇公众号原文的同源关系

`2026-12-09-poteto-prompt-plays-wechat-laojin.md` 第三部分贴出的中文审计提示词，与 `2026-12-09-poteto-engineering-plays-wechat-bocai.md` 第 01 套英文提示词为同一文本的中英版本，条目结构一致（盘点三分类、精简强制化、盲法消融 A/B/C、评分卡与清理）。两篇公众号各自在引用中途以「…」截断第三、第四条，截断位置一致，属转述者自己的摘录长度，非读取失败。
