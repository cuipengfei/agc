# 全局 CLAUDE.md 与 WATCHDOG.md 编码规则外置、@ 导入实测与可读性审查

> Source: 本机规则文件重构实测、OMP 源码核验（`watchdog.ts`、`at-imports.ts`、`session-advisors.ts`、`advise-tool.ts`）、`RuleRefactorLossAudit` 两轮审查与 commit `6422818`
> Collected: 2026-12-13
> Published: 2026-12-13

## 背景与改前后体量

2026-12-13 使用 `writing-for-agents` 与 `no-prose` 审查本机全局 `/home/cpf/.claude/CLAUDE.md` 与 `/home/cpf/.omp/agent/WATCHDOG.md`（排除 Claude Code hook 与 `/home/cpf/.claude/settings.json`），最终同步入库并提交为 commit `6422818`（5 files changed, 147 insertions(+), 83 deletions(-)），涉及 `claude/CLAUDE.md`、`claude/coding-rules.md`、`claude/writing-style-reference.md`、`manifest.json`、`omp/agent/WATCHDOG.md`。

改前基线（2026-12-08 版）：
- `claude/CLAUDE.md`：94 行，19,688 bytes
- `claude/writing-style-reference.md`：30 行，1,497 bytes
- `omp/agent/WATCHDOG.md`：59 行，9,239 bytes

改后实测（commit `6422818`）：
- `claude/CLAUDE.md`：57 行，12715 bytes（较 19,688 bytes 减少 6,973 bytes，降幅 35.4%）
- `claude/coding-rules.md`：31 行，3803 bytes（新建，同步至 `/home/cpf/.claude/coding-rules.md`，`manifest.json` 新增 `claude-coding-rules` 条目）
- `claude/writing-style-reference.md`：89 行，4632 bytes（扩充完整 25 组禁用词、10 句免责套话与中英文反例）
- `omp/agent/WATCHDOG.md`：64 行，9021 bytes（末尾接入 OMP 原生 `@/home/cpf/.claude/writing-style-reference.md` 导入）

## 关键结构改动与新增偏好

1. **编码分支外置**：新建 `/home/cpf/.claude/coding-rules.md`，承接仅在写代码、改配置、查仓库或动 git 时需要遵守的规则；`/home/cpf/.claude/CLAUDE.md` 保留按需读取指针。
2. **外部引用写完整路径/URL**：新增偏好——凡引用当前仓库之外的源代码、配置文件、本地路径或外部项目，一律给出完整绝对路径或完整 URL，不得只写相对片段或简称；当前仓库内文件用相对路径。
3. **高频短红线回补常驻**：初版把 10 句免责套话、25 组禁用词、单字禁字与 `--no-verify` 等移出主文件，经效力评估后全部回补至 `CLAUDE.md` 常驻（含紧凑单行 25 组禁词、6 句说教禁语以及「番茄炒蛋（无东坡肉）」反例）。

## OMP 源码核验与 `expandAtImports` 实测

- `/home/cpf/.omp/agent/WATCHDOG.yml` 授予 Watchdog `read` 工具，但未配置启动必读触发条件。
- 核查 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/advisor/watchdog.ts` 与 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/discovery/at-imports.ts`（及 `session-advisors.ts`、`advise-tool.ts`）：`discoverWatchdogFiles` 会调用 `expandAtImports` 自动展开独立 `@path` 导入，但不会展开反引号包裹的普通文件路径。
- 用 `bun` 实测 `expandAtImports` 展开 `/home/cpf/.omp/agent/WATCHDOG.md` 末尾的 `@/home/cpf/.claude/writing-style-reference.md`：原文件 9,021 bytes 展开为 13,608 bytes（增长 4,587 bytes），展开结果包含完整 25 组禁用词与 10 句免责话。
- OMP 侧两条 TTSR 规则（`block-cya-and-br` 与 `no-git-rollback-or-no-verify`）属 `after-gap`（`repeatGap=5`）事后补救，且不覆盖 Claude Code、Codex、OpenCode、Gemini CLI 等其他宿主。

## 两轮 `RuleRefactorLossAudit` 审查发现

1. **防丢失审查（第一轮，模型 `copilot-api/gpt-6.1-sol:high`）**：逐句对照改前基线，查出 7 处压缩遗漏或引用不一致并全部补回：
   - 纯文档/配置核验入口漏掉；
   - 英文词典语法豁免（仅约束英文、不套中文）丢失；
   - 首次引入概念先用一句话解释、比较时只写增量不拿共同点充优势丢失；
   - 形容词/比喻/医疗警告禁令丢失；
   - 改稿保护细则（保留用户原文观点、只改表达毛病）丢失；
   - `WATCHDOG.md` 两条 `nit` 规则丢失；
   - `CLAUDE.md` 中 OMP 源码引用改写为完整绝对路径/URL。
2. **真人可读性审查（自查 + 第二轮 `RuleRefactorLossAudit`）**：
   - 先自查替换 9 处压缩怪词（如「不写过程白」「不反问推进」等），并将 `WATCHDOG.md` 一条 200+ 字的 `nit` 长句拆分为「说话啰嗦或措辞不当」和「用词与引用毛病」两条。
   - 第二轮 `RuleRefactorLossAudit` 通读四份文件，查出 1 处语义收窄（拟人化范围缩窄为「思考或决定」）、2 处规则正文自踩禁字（「偏」「硬」）与 15 处电报体/公文腔表述，全部改为自然现代中文。
