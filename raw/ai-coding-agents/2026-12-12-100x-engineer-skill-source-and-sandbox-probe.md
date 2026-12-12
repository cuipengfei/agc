# 100x-engineer-skill 一手源码盘点、沙箱实测与 pstack / ub-mode 对照采集

> Source: GitHub API & 源码 (`DeadInternetStudios/100x-engineer-skill`, `cursor/plugins/pstack`, `unclebob/ub-mode`, `unclebob/crapper`, `unclebob/dryer`, `unclebob/mutator`); skills.sh 实时页面; 本机 WSL2 隔离沙箱实测; 公众号「钉子之家」《从 pstack 到 100x：前 Cursor 工程师的技能包拆解》（二手转述 AI Labs 实测）
> Collected: 2026-12-12
> Published: 2026-12-12

## 1. GitHub 与 skills.sh 实时快照（2026-12-12 20:36）

- `DeadInternetStudios/100x-engineer-skill`（MIT）：6,306 stars，498 forks，3 open PRs（#86/#87 dependabot，#88 文本过滤补丁），创建于 2026-11-23T11:06:07Z，最新推送 2026-12-11T21:54:12Z，默认分支 `main`，最新 commit `15bfc953e8`。
- 最新 release：`v0.1.8`（2026-12-09T18:39:16Z），发布资产包含 `100x-engineer-skill-0.1.8.tgz`（637,215 B）、`SHA256SUMS`、`100x-engineer-skill-0.1.8.intoto.jsonl`。实测下载 `v0.1.8` 压缩包 SHA-256 为 `de36d8e807046b9cfa96eeb0780e8398fbc2b232a0294284952c487565afa588`，与 `docs/install.md` 公布值一致。
- `skills.sh`（https://www.skills.sh/deadinternetstudios/100x-engineer-skill）：共收录 15 个技能，总安装量 10.5K（精确加总 10,452）：`100x` 829、`100x-setup` 803、`100x-mockup` 802、`100x-wrapup` 801、`100x-status` 800、`100x-report` 800、`100x-adhd` 800、`100x-judge` 799、`100x-solo` 799、`100x-overnight` 799、`100x-grind` 799、`100x-continue` 799、`100x-bakeoff` 798、`prove-it` 12、`unslop-text` 12。
- `unclebob/ub-mode`（MIT）：9,427 stars，557 forks，16 open issues，创建于 2026-10-25T16:04:09Z，最新推送 2026-11-02T15:08:31Z，共 5 次提交，最新 commit `3da62bf3fc`；仅 3 个文件（`LICENSE`、`README.md`、`SKILL.md` 3,958 字节）；`skills.sh`（https://www.skills.sh/unclebob/ub-mode）收录 1 个技能，总安装量 1.5K。
- `unclebob/crapper`：274 stars，Python，2026-11-26 推送；`unclebob/dryer`：110 stars，Python，2026-11-25 推送；`unclebob/mutator`：145 stars，Python，2026-11-26 推送。

## 2. 100x 上游溯源与裁剪边界（UPSTREAM.md 与 lib/upstream.json）

- `UPSTREAM.md` 原文说明：`100x was built from pstack (cursor/plugins/tree/main/pstack), which is MIT licensed.`
- 锚定上游 commit：`bf0c7cd80abdbf7fe47b634978a7d1b4071f71a7`（同时存于 `lib/upstream.json`）。
- `UPSTREAM.md` 明确列出的裁剪项（What stays out）：`Delegated implementation, swarm and arena panels, per-role subagent models and pull request endings. They serve a different way of working. The owner wants one thread and one second model for the review.`

## 3. 100x 仓库结构、15 个 SKILL.md 与 CLI 边界

- `package.json`：版本 `0.1.8`，纯 ESM，入口 `bin/100x.mjs`，要求 Node `>=22`，零第三方运行时依赖（仅 `devDependencies` 含 `eslint` 与 `@eslint/js`）。
- 仓库共 815 个文件，包含 15 个 `SKILL.md`（`100x install` 默认链接 13 个 `100x*` 加内置 `vendor/unslop-text` 共 14 个；`standalone/prove-it` 供单独安装）：
  - `skills/100x/SKILL.md`（146L）：主流程，单线程从简报做到经截图与第二模型审查的可交付原型。
  - `skills/100x-setup/SKILL.md`（109L）：按模型与套餐选择构建者、评判者与 effort。
  - `skills/100x-adhd/SKILL.md`（38L）：短回合追问（每轮最多三点）把模糊想法理成简报。
  - `skills/100x-mockup/SKILL.md`（46L）：约 15 分钟只跑通核心交互瞬间，跳过审查。
  - `skills/100x-wrapup/SKILL.md`（45L）：赶截止时间，保主路径从干净状态跑通，藏起未完成部分。
  - `skills/100x-overnight/SKILL.md`（49L）：离线按截止时间批量跑多个简报并生成晨间画廊。
  - `skills/100x-report/SKILL.md`（52L）：汇总排序已完成的运行并生成报告。
  - `skills/100x-status/SKILL.md`（27L）：最多六行说明当前阶段、已完成、下一步与风险。
  - `skills/100x-continue/SKILL.md`（30L）：额度耗尽或中断后从磁盘记录续跑。
  - `skills/100x-judge/SKILL.md`（67L）：仅对已有产出跑第二模型审查、分诊与修复，不新建功能。
  - `skills/100x-grind/SKILL.md`（48L）：循环审查与修复直到评判放行。
  - `skills/100x-solo/SKILL.md`（63L）：单模型单对话跑完整流程，用挑战模板自检并标注无外部复核。
  - `skills/100x-bakeoff/SKILL.md`（51L）：同简报开关 100x 各跑一遍，用精确符号检验做盲评对比。
  - `standalone/prove-it/SKILL.md`（114L）：独立轻量技能，宣称完成或提交前跑能证伪结论的最小真实检查。
  - `vendor/unslop-text/SKILL.md`（198L）：内置去 AI 腔文本技能，供 `100x text` 调用。
- `docs/harnesses.md` 与 `lib/apps.mjs`：声明支持 73 个宿主（23 个共享 `~/.agents/skills`，50 个通过 `--also <id>` 链接）；刻意不使用 `allowed-tools`、`model`、`context: fork`、`hooks` 等单宿主 frontmatter 字段；`lib/apps.mjs` 包含 `claude`、`codex`、`cursor`、`pi`，不含 `omp` 独立条目。
- `lib/verify.mjs`（311L）、`lib/mutate.mjs`（715L）、`lib/commands/verify.mjs`（238L）确定性机制：
  - 账本文件纳入项目 Git 追踪：`verify/ledger.tsv`、`verify/history.tsv`、`verify/red/<id>.txt`、`verify/mutation/<id>.txt`。
  - 6 种属性类型：`state`、`transition`、`precondition`、`postcondition`、`invariant`、`liveness`；3 种校验级别：`exhaustive`、`bounded`、`sampled`。
  - 自动变异引擎 `lib/mutate.mjs` 仅自动解析 JavaScript 与 TypeScript（`.mjs/.cjs/.js/.jsx/.ts/.tsx`），其余语言需经 `--edits` 提供手写缺陷列表。
- `docs/cli.md` 其余确定性子命令：`shots`（Playwright 1.65.1 跨尺寸截图与溢出检查）、`clock`（截止时间门禁）、`brief`/`triage`/`finish`（轮次与状态闭环）、`review-verify`/`helper run`（读日志核对评判模型真实身份，不一致时退出码 1 或 3）、`eval bakeoff`（精确符号检验）。

## 4. 隔离沙箱实测记录（Node v24.22.3、Git 2.53.0）

在 `/tmp/100x-proto-exp` 与独立 `HOME` 下测试 `v0.1.8`（测试对象为 7 行 `split.mjs` 与 306 用例 `check-split.mjs`，测后删除沙箱）：

- `100x --version`：输出 `0.1.8`，exit 0，耗时 0.11s。
- `100x doctor`：确认 `node v24.22.3` 与 `100x 0.1.8` 正常，提示 `~/.100x` 未初始化、未选 judge、未装 Playwright，exit 1，耗时 0.11s。
- `100x install --dry-run`：预览创建 `~/.100x`、`~/.local/bin/100x` 及 `~/.agents/skills/` 下 14 个链接，exit 0，耗时 0.13s。
- `100x verify add split-sum`（0.16s，exit 0）与 `100x verify run split-sum`（0.18s，exit 0）后，直接运行 `100x verify status` 返回 exit 1（`unproven`，0.11s），原因：`no failing run in verify/red/split-sum.txt`。
- `100x verify mutate split-sum --max 20`（1.24s，exit 0）：在 24 个候选位点中抽样植入 20 个单点缺陷，killed 19、survived 1、invalid 0，得分 95%；幸存变异体为 `split.mjs:2 operand: delete !Number.isInteger(totalCents) ||`（测试只循环了整数，漏测非整数输入）；自动写入 `verify/red/split-sum.txt` 与 `verify/mutation/split-sum.txt`。
- 变异完成后运行 `100x verify status` 返回 exit 0（`holds`，0.11s）；向 `split.mjs` 末尾追加一行注释后重跑 `100x verify status`，立刻返回 exit 1（`stale`，0.11s，源码内容哈希变更拦截生效）。

## 5. 本机环境与 unclebob 配套工具核实

- 本机 `~/.local/bin/` 已安装四个可执行命令：`crapper`、`dryer`、`mutator`、`uml-viewer`，均能正常输出 `--help`。
- 三工具均支持 7 种语言：Clojure、Java、Go、TypeScript、Rust、Python、Swift。
- `crapper` 计算 `CRAP = CC² × (1 − coverage)³ + CC` 并写 `.metrics/crap.edn`；`dryer` 计算结构指纹 Jaccard 相似度（默认阈值 0.82，ub-mode 要求低于 0.8）；`mutator` 复写 `.metrics/mutate` 且与 `crapper` 共享函数与命名空间索引，跳过未覆盖行，计算 `killed / (killed + survived)`。
- 本机 `~/.agents/skills/` 已装有 `ub-mode`、`setup-pstack`、`poteto-mode`、`poteto-help`、`principle-prove-it-works` 与 `unslop`。

## 6. 二手评测参照（公众号「钉子之家」2026-12-12 转述 AI Labs 演示）

- 原文 URL：https://mp.weixin.qq.com/s?__biz=Mzg5MTIwMjA0NQ==&mid=2247485532&idx=1&sn=624a211a4915d36b36a00401d584560a
- 二手边界说明：以下数据为公众号转述软件公司 AI Labs 视频实测与技能原作者自述，未经本机独立复现。
- 原作者自述口径：每月对线上应用做一千多次改动，回退率不到 2%。
- AI Labs 实测记录：套餐设 Max（并将 effort 统一降档为 Medium、评判者换为经 Codex CLI 调用的 GPT 模型）；构建收尾时 Claude 自认可以交付，但 GPT 评判抓出跨时区时已完成未保存课程被挪到错误日期的 bug；完整运行耗时数小时，消耗 Claude 写入约 40 万 token、Claude 重读约 1.6 亿 token、GPT 评判约 400 万 token（大部分命中缓存）。
