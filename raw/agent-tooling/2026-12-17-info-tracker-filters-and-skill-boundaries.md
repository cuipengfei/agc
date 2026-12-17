# info-tracker 过滤参数改造与配置清单类 Skill 调用边界复盘

> Source: 本仓库 `.agents/skills/info-tracker/{SKILL.md,scripts/run.py,tests/test_run.py}`、`.agents/skills/omp-configs/SKILL.md`、测试运行输出与提交 `cebe3b7`、`67aab22`、`e5eb509`、`fc8dfec`
> Collected: 2026-12-17
> Published: 2026-12-17

## 问题复盘：显式调用 Skill 与只读边界的冲突

1. 2026-12-17 用户同时触发 `/skill:info-tracker` 与 `omp-configs`，询问 “tell me about omp changes since last time we checked it”。
2. 首次回复未更新 `info-tracker/state/` 与 `omp-configs/cache/`，根因有二：
   - 代理将问句机械套入用户级只读规则，未把显式调用自带刷新脚本的 skill 视为刷新其本地未跟踪状态的授权。
   - 当时 `.agents/skills/info-tracker/scripts/run.py` 的 `main(root)` 无任何 CLI 参数，只能全量抓取 4 类来源（14 个仓库 + 3 份 GitHub Copilot 定价 + OpenCode Go 定价 + GitHub Copilot Changelog）并一次性推进全部基线；只问单个仓库时跑全量会把其余 13 个仓库与定价的未读变化推进成已读基线。
   - `.agents/skills/omp-configs/SKILL.md` 的分支 A 写“快照过期时运行 `dump-settings.mjs`”，而分支 C 要求先 `cp cache/settings.json cache/settings-prev.json` 保住升级前基线；遇到本机已从 `19.6.1` 升到 `19.7.1` 但用户仅询问变化时，两分支衔接边界未写明。

## 改造内容

### 1. `info-tracker/scripts/run.py` 与 `tests/test_run.py`（提交 `cebe3b7`）

- 在 `scripts/run.py` 中用 `argparse` 新增可重复参数 `--source <key>` 与 `--repo <repo|owner/repo>`，统一从单一 `registered_jobs` 元组推导 `available_sources`。
- 行为边界：
  - 不传参数保持原有全量运行不变。
  - 仅传 `--repo` 时默认只运行 `releases`，只传入匹配的仓库子集；`release.py` 本身按仓库键合并写回 `state/release-tracker/state.json`，保留未运行仓库的原有基线。
  - 未知 `--source`、未知 `--repo`、或 `--repo` 与不含 `releases` 的 `--source` 同时传入时，经 `parser.error` 以退出码 `2` 快速失败。
- 新增 `.agents/skills/info-tracker/tests/test_run.py`（4 项测试：全量默认、`--source` 过滤、`--repo` 短名/全名过滤及默认仅跑 `releases`、非法参数退出码 2）。
- 验证：`uv run --with-requirements .agents/skills/info-tracker/requirements.txt python -m unittest discover -s .agents/skills/info-tracker/tests -v` 运行 9 项测试（`test_github_copilot_changelog.py` 2 项 + `test_release.py` 3 项 + `test_run.py` 4 项），9/9 通过（1.127s）；`python3 -m py_compile .agents/skills/info-tracker/scripts/run.py` 通过。
- 实机端到端验证：首次全量采集因 `github_copilot_changelog` 遇到偶发 `SSL: UNEXPECTED_EOF_WHILE_READING` 失败（退出码 1）；随后直接执行 `run.py --source github_copilot_changelog` 仅重试该来源，成功抓取 12 篇更新且退出码 0，未重跑其余三个已成功来源。

### 2. 两份 `SKILL.md` 规则补齐（提交 `cebe3b7`、`67aab22`）

- `.agents/skills/info-tracker/SKILL.md`：新增 `--source` 与 `--repo` 示例；明确写出用户显式调用 `/skill:info-tracker` 提问即授权运行脚本并刷新对应本地 `state/`；未限定对象跑全量，点名单个或部分仓库/来源时用过滤参数局部运行。
- `.agents/skills/omp-configs/SKILL.md`：分支 A 第 1 步写明本机版本高于 `cache/settings.json` 时不得直接覆盖，须先 `cp $S/cache/settings.json $S/cache/settings-prev.json` 再跑 `dump-settings.mjs`；仅询问变化且未要求改仓库文件时停在刷新未跟踪 `cache/` 并报告版本/译文缺口，要求升级复查时走完分支 C；操作边界明确显式调用即授权更新未跟踪 `$S/cache/` 文件。

## 相关提交清单

- `cebe3b7`：`feat(info-tracker): add --source/--repo filters and clarify refresh rules`
- `67aab22`：`chore(omp-configs): sync translations and evidence for OMP 19.7.1`
- `e5eb509`：`chore(omp): explicitly enable antigravity-cli conversationSweep`
- `fc8dfec`：`chore(deps): sync global bun packages, omp plugins, and skill lock`
