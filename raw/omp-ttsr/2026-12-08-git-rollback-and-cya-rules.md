# Git 回滚与免责短语两条 OMP TTSR 规则：正则、正反用例与误报门禁

> Source: 本机 `~/.omp/agent/rules/no-git-rollback-or-no-verify.md` 与 `block-cya-and-br.md` 全文；本会话 Python `re` 与 Bun 的 JS `RegExp` 双引擎实测；同目录既有 `no-git-commit-without-explicit-request.md` 与 `verify-before-mechanism-claims.md` 的格式参照；`claude-md-refactor-review` 第三轮 findings
> Collected: 2026-12-08
> Published: 2026-12-08

## 为什么做成规则而不是继续写进提示词

2026-12-08 新增这两条规则时，先核对了本机现有的拦截面。

本机 `~/.omp/agent/config.yml` 的审批模式是 `yolo`，只对 `security_scan` 询问、对 `mcp__context_mode_ctx_fetch_and_index` 拒绝。`git` 回滚、`--no-verify`、十句免责短语与 `<br>` 这几类能由正则判定的行为，原先只在 `CLAUDE.md` 与 `WATCHDOG.md` 里用文字反复强调。改成规则后，命中由正则判定，不再依赖模型当轮是否记得住。

**TTSR 是提醒注入，不是硬阻断**：同目录既有规则 `no-git-commit-without-explicit-request.md` 正文首段写明「这是一条**温和提醒**，不是禁令」「**触发本身不代表你做错了**，它只是一个检查点」。本次两条规则沿用同一机制，规则正文是一段在命中时注入的提示词，由模型读后改道。工具调用是否继续执行、是否被宿主拦下，本次没有验证。

## 规则一：no-git-rollback-or-no-verify

`scope` 为 `tool:bash`，四条条件分别匹配回退类子命令、`checkout` 恢复路径、`clean` 强制删除与 `--no-verify` 提交，命中后注入规则正文里的提醒。为覆盖构建与调试脚本里的仓库定位写法，四条都在 `git` 与子命令之间允许一段可选的全局选项：

- `-C <path>` 与 `-c <key=value>`，路径可用单引号或双引号包裹
- `--git-dir` 与 `--work-tree`，支持 `=` 与空格两种写法
- `--no-pager`、`--paginate`、`--bare`、`-p`

`checkout` 条件额外放开三种恢复写法：`-- <path>`、`<rev> -- <path>`、以及 `.` 或 `./<path>`。普通切分支（`git checkout -b feat/new`、`git checkout main`）与版本号（`git checkout v1.2.3`）不命中。

## 规则二：block-cya-and-br

`scope` 为 `text`，两条条件分别匹配十句免责短语与 `<br>` 标签。免责短语取自 `CLAUDE.md` 的常驻清单：不能证明、无法证明、不能直接证明、不能据此断定、不意味着、不能得出、并不能说明、不足以说明、没有单一研究证明、不代表所有场景、所有客户端、未来调用都成立。

`<br>` 条件为 `<br\s*/?>`。

该规则带 `question` 门禁，最初写的是整段判定的否决条件：「如果只是在引用规则原文、审查或讨论这些禁用词本身，或在代码块里展示 HTML，回答否。」审查指出这种写法在混合内容下会让正反条件同时成立。改写后要求逐处检查命中位置：先分别排除引用原文、讨论禁用词本身、代码块示例中的命中；排除后正文非例外位置仍有一处违规就答是，全部命中都属例外才答否。

## 正反用例实测

覆盖分两层，不能合并成一件事：Python `re` 跑完了规则一的 15 条正例与 11 条负例、规则二的 5 条正例与 2 条负例；Bun 只做了四条正则的编译检查与 3 个场景抽查，没有跑完整用例集。

规则一的 15 条正例：

1. `git reset --hard HEAD~1`
2. `git -C /path/to/repo reset --hard`
3. `git -C "/tmp/my repo" reset HEAD~1`
4. `git --no-pager -C /repo restore .`
5. `git --git-dir=/repo/.git --work-tree=/repo revert abc123`
6. `git checkout -- foo.py`
7. `git checkout HEAD -- foo.py`
8. `git checkout .`
9. `git checkout ./src`
10. `git checkout HEAD .`
11. `git -C /repo checkout .`
12. `git -C /repo checkout -- a.py`
13. `git -C /repo clean -fd`
14. `git -C /repo commit -m "msg" --no-verify`
15. `git -c user.name=a commit --no-verify -m "x"`

规则一的 11 条负例：

1. `git status`
2. `git -C /repo status`
3. `git -C /repo diff HEAD`
4. `git -C /repo show HEAD:claude/CLAUDE.md`
5. `git checkout -b feat/new`
6. `git checkout -b fix.v2`
7. `git checkout main`
8. `git checkout origin/main`
9. `git checkout v1.2.3`
10. `git -C /repo checkout main`
11. `git -C /repo commit -m "ok"`

规则二的正例 5 条：`这不能证明没问题`、`这不意味着安全`、`不能得出结论`、`a<br>b`、`a<br/>b`。负例 2 条：`tests/test_sync.py 25 项全部通过`、`a < b and c > d`。

Bun 侧的编译与命中核对：4 条正则全部编译通过，`git -C /repo reset --hard` 命中，`git checkout .` 命中，`git checkout main` 不命中。这 3 个场景是抽查，不等同于 26 条用例在两个引擎上都跑过。

## 文件体量

- `no-git-rollback-or-no-verify.md`：15 行、1,376 bytes。
- `block-cya-and-br.md`：14 行、1,167 bytes。

两份都随 `omp-rules` 条目同步到仓库 `omp/agent/rules/`，字节一致。

## 审查发现的两处漏报

第三轮审查指出：

1. 旧正则要求 `git` 后立刻出现子命令，`git -C /path/to/repo reset --hard`、`git -C /path/to/repo restore .`、`git -C /path/to/repo commit --no-verify` 全部漏掉；`checkout` 又强制要求 `--`，漏掉会恢复工作区内容的 `git checkout .`。
2. `question` 的整段否决条件与正向条件可能同时成立。

两处都按上述口径修复，用例从 6 条扩展到 15 条正例、11 条负例。

## 证据边界

- 规则未在真实 OMP 会话中触发验证，只做了引擎级编译与命中测试。
- `question` 门禁依赖模型判定，逐处排除口径的实际误报率未实测。
- 未覆盖 `git stash`、`git rebase` 这类同样可回退但不在本规则范围内的命令。
