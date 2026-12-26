# Antigravity CLI 全局规则：候选路径、@ 引用语义与两个尺寸上限

> Sources: Google Antigravity Docs（Rules, Migrate from Gemini CLI）, undated; 本机 `~/.gemini` 目录与 `readlink`、`wc -c` 实测, 2026-12-02; 本机 `CLAUDE.md` 重写后的 `wc -c` 实测, 2026-12-08; 本机 `CLAUDE.md` 重构后的 `wc -c` 实测（commit `b777186a61`）, 2026-12-24; 本机 `CLAUDE.md` 两轮去旧重构后的 `wc -c` 实测（commit `f3e0464ca2`）, 2026-12-27
> Raw: [全局规则加载路径与尺寸上限摘录](../../raw/ai-coding-agents/2026-12-02-agy-global-rules-loading-and-budget.md); [全局 CLAUDE.md 反模式审计、优先级重排与活人感改写](../../raw/harness-engineering/2026-12-08-claude-md-antipatterns-and-instruction-precedence.md); [全局规则体系重构、人话改写规律与 45 会话过密回复实测摘录](../../raw/harness-engineering/2026-12-24-rule-system-redesign-human-talk-and-density-audit.md); [全局规则两轮重构、词表分级方案 A 与 GlobalRulesLLMJudgeV2 复审实证摘录](../../raw/harness-engineering/2026-12-27-global-rules-overhaul-and-judge-v2-audit.md)
> Updated: 2026-12-27

## Overview

`agy` 从文件系统自动发现规则并注入上下文，工作区与全局两层累加。全局层有五个候选路径，其中两个是免 frontmatter 的独立文件，三个位于 `~/.gemini/config/` 下。单个规则文件超过 24,000 bytes 被截断，全部常驻规则共享 20,000 tokens 预算并会触发降级。把别处的全局指令文件软链接进候选路径可行，但文件大小决定有多少内容真正进入提示词。

## 全局层的五个候选路径

| 路径 | 是否需 frontmatter | 生效方式 |
|---|---|---|
| `~/.gemini/AGENTS.md` | 否 | 全文常驻 |
| `~/.gemini/GEMINI.md` | 否 | 全文常驻 |
| `~/.gemini/config/AGENTS.md` | 否 | 全文常驻 |
| `~/.gemini/config/GEMINI.md` | 否 | 全文常驻 |
| `~/.gemini/config/rules/*.md` | 是，必须带 `trigger` | 按 trigger 决定 |

CLI、Antigravity App 与 IDE 扩展都支持前四个路径；`~/.gemini/config/AGENTS.md` 与 `~/.gemini/config/GEMINI.md` 只在 CLI 与 App 中列出。五个路径任一建软链接即可；同时建多个指向同一文件会重复注入，因为规则是累加而非覆盖。

工作区层的对应位置是启动目录到仓库根之间每一层的 `AGENTS.md`、`GEMINI.md`、`.agents/AGENTS.md`、`.agents/GEMINI.md` 与 `.agents/rules/*.md`（遗留 `.agent/rules/*.md` 仍读）。工作区之下的子目录不加载规则。

## trigger 四值与适用场景

`rules/` 下的每个文件必须写 frontmatter：

| trigger | 加载时机 | 适用 |
|---|---|---|
| `always_on` | 每轮注入全文 | 少而短的硬约束 |
| `model_decision` | 只注入路径与 `description`，匹配时读全文 | 领域指南，渐进披露 |
| `glob` | agent 接触 `globs` 匹配的文件时 | 按语言或文件类型的约定 |
| `manual` | 仅 `@` 提及时 | 发布清单、审计量规 |

`manual` 在 CLI 不可用，因为 CLI 不支持规则提及。`always_on` 规则超出 token 预算时，`description` 被当作回退上下文使用。

## 两种 `@` 语法不等价

`@[label](path)` 在规则求值与尺寸检查之前把目标正文内联进来；相对路径以规则文件所在目录解析，`~/` 展开为用户主目录，被内联文件的 frontmatter 被剥离，只拼 Markdown 正文。

裸写 `@filename` 不内联，只把路径解析并改写为规范绝对路径（`@/workspace/path`），作用等同于给 agent 一个无歧义的文件指针。

把外部指令文件接进 `agy` 时这条差异决定行为：写 `@[RTK](/home/cpf/.claude/RTK.md)` 才会把 964 bytes 的正文拼进提示词，写 `@RTK.md` 只是留下一句路径引用。

## 两个上限与降级行为

单文件上限 24,000 bytes，超出部分截断，计算发生在 `@[label](path)` 展开之后。

聚合预算 20,000 tokens，覆盖全部生效的全局规则与 `always_on` 规则，与 skills、MCP 的定制预算分开。总量超限时，最大的规则文件自动从内联文本降级为轻量指针，由 agent 按需读取。

两条上限的组合效果是：文件小、条数少的规则能完整进入每轮上下文，文件大或条数多时最先被削掉的是最长的那些。

## 本机现状与由此产生的约束

三个宿主的用户级规则文件都指向同一个来源：

```
~/.omp/agent/AGENTS.md  -> /home/cpf/.claude/CLAUDE.md
~/.codex/AGENTS.md      -> /home/cpf/.claude/CLAUDE.md
~/.gemini/AGENTS.md     -> /home/cpf/.claude/CLAUDE.md
```

`/home/cpf/.claude/CLAUDE.md` 为 38,122 bytes，超过 24,000 bytes 单文件上限。软链接本身没有问题，`agy` 会读这个文件；问题在读取之后——按上限规则，文件尾部约 14 KB 内容被截断。该文件末尾依次是 CodeGraph 说明、`# graphify` 段、`@RTK.md`、`@MEMORY.md`、OCM 导入块与 `@CLAUDE-omc.md`。按 38,122 - 24,000 = 14,122 bytes 的尾部被截断推算，这三行引用全部位于截断区，`agy` 读不到它们，三段外部内容也不进入提示词。

> **Status: Outdated**（2026-12-08）：下文的 38,122 bytes 与 14,122 bytes 截断记录已被覆盖。`CLAUDE.md` 重写后为 94 行、19,688 bytes，距 24,000 bytes 余量 4,312 bytes，截断问题消失。旧数字保留用于对照，`@[label](path)` 与裸 `@file` 的语义差异不受影响。

2026-12-08 的当前状态：`/home/cpf/.claude/CLAUDE.md` 为 19,688 bytes，单文件上限不再触发，文件尾部内容（含 `@RTK.md` 与 `@MEMORY.md` 两行）完整进入上限内的范围。原先为绕开截断而设想的 `~/.gemini/config/rules/*.md` 拆分方案因此不必执行；裸 `@file` 在 `agy` 中仍只改写为绝对路径，需要真正内联时依旧要写 `@[label](path)`。

2026-12-24 重构后（commit `b777186a61`），`/home/cpf/.claude/CLAUDE.md` 进一步降至 82 行、10,149 bytes，距 24,000 bytes 单文件上限余量 13,851 bytes。

2026-12-27 重构后（commit `f3e0464ca2`），`/home/cpf/.claude/CLAUDE.md` 进一步降至 58 行、9,019 bytes，距 24,000 bytes 单文件上限余量 14,981 bytes，同时移除了末尾裸写的 `@RTK.md` 与 `@MEMORY.md` 引用。

要完整传递 38,122 bytes 的内容，需要把超出部分移到 `~/.gemini/config/rules/*.md`，每个文件独立计算 24,000 bytes 上限并共享 20,000 tokens 总预算；同时把裸写的 `@RTK.md` 改成 `@[RTK](/home/cpf/.claude/RTK.md)` 才会真正内联。

## See Also

- [Antigravity CLI 配置文件地图与调优项](config-file-map.md)
- [Antigravity CLI 权限模式与默认免确认配置](permission-modes-and-yolo.md)
- [Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册](../harness-engineering/agent-expression-coherence-and-claude-md-rules.md) — 同一份 `CLAUDE.md` 的内容构成与跨机器复刻路径
