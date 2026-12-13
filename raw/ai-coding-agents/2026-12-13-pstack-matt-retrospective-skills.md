# pstack 与 mattpocock/skills 事后复盘与持续改进类 Skill 分层盘点

> Source: 本机 `/home/cpf/.agents/.skill-lock.json` 与 `mattpocock/skills`、`backnotprop/pstack` 候选 `SKILL.md` 及 `ask-matt`、`poteto-help` 逐一核对
> Collected: 2026-12-13
> Published: 2026-12-13

## 本机安装计数更新（2026-12-13）

- `backnotprop/pstack`：lock 计 59 个（2026-11-20 记录为 57 个）
- `mattpocock/skills`：lock 计 34 个（2026-11-20 记录为 30 个）

## 事后复盘与持续改进的四层认知顺序

围绕「事后回头复盘、改进环境或资产、让下次干活更顺」这一目标，两族合计 8 个核心 skill、1 条底层原则与 1 个内建复盘循环的编排器，按从单次到长期的认知顺序分为四层：

### 第 1 层：单次会话复盘（干完一件事趁热打铁）
- `reflect`（pstack）：挖掘当前会话 transcript，将具体摩擦与发现转化为对已有 skill 的定点修改。
- `retro`（mattpocock）：按 7 个维度改进 agent 工作环境（而非业务代码），把本次暴露的环境缺口补上。
- `chief-of-staff`（mattpocock，内建复盘循环的编排器）：每 5 次子 agent 会话抽 1 次运行 `retro`，并把教训按日期与 commit 写进 wiki。

### 第 2 层：跨会话模式固化（同一类问题反复出现时）
- `automate-me`（pstack）：多切片挖掘近 2–4 周历史会话，生成或更新个人 `-mode` skill，把重复工作流固化。
- `correct`（pstack）：把重复出现两次以上的错误按「架构 → 类型/lint → 测试 → 文档」的层级封口，并用历史失误证明检查确实有效。
- `principle-encode-lessons-in-structure`（pstack，底层原则）：教训优先编码进结构与自动检查，而不是只往提示词里堆文字。

### 第 3 层：规则与文档瘦身（积累多了变臃肿时）
- `no-prose`（pstack）：自上而下清理 agent 文本，先把可检查项编码化，再对残余判断类文字做三组盲测消融，验证删掉后是否真的变差。

### 第 4 层：地基与验收保鲜（防代码结构与验证体系漂移）
- `improve-codebase-architecture`（mattpocock）：按 `git log` 热点扫描浅模块并输出 HTML 报告，联动 `GLOSSARY.md` 与 ADR 维护代码地基。
- `maintain-verification-skill`（pstack）：校准端到端验证地图，防止验证步骤随代码演进漂移。
- `maintain-formal-verification-skill`（pstack）：校准 TLA+/Lean 4 形式化模型，防止规范与实现脱节。
