---
name: no-git-rollback-or-no-verify
description: "拦住禁止的 git 回滚命令与 --no-verify 绕过 pre-commit hooks"
condition:
  - "\\bgit(?:\\s+(?:-[Cc]\\s+(?:\"[^\"]+\"|'[^']+'|\\S+)|--(?:git-dir|work-tree)(?:=|\\s+)(?:\"[^\"]+\"|'[^']+'|\\S+)|--no-pager|--paginate|--bare|-p))*\\s+(?:reset|revert|restore)\\b"
  - "\\bgit(?:\\s+(?:-[Cc]\\s+(?:\"[^\"]+\"|'[^']+'|\\S+)|--(?:git-dir|work-tree)(?:=|\\s+)(?:\"[^\"]+\"|'[^']+'|\\S+)|--no-pager|--paginate|--bare|-p))*\\s+checkout\\s+(?:--(?:\\s|$)|\\S+\\s+--(?:\\s|$)|(?:\\S+\\s+)?\\.(?:/|\\s|$))"
  - "\\bgit(?:\\s+(?:-[Cc]\\s+(?:\"[^\"]+\"|'[^']+'|\\S+)|--(?:git-dir|work-tree)(?:=|\\s+)(?:\"[^\"]+\"|'[^']+'|\\S+)|--no-pager|--paginate|--bare|-p))*\\s+clean\\s+-[a-zA-Z]*[fd]"
  - "\\bgit(?:\\s+(?:-[Cc]\\s+(?:\"[^\"]+\"|'[^']+'|\\S+)|--(?:git-dir|work-tree)(?:=|\\s+)(?:\"[^\"]+\"|'[^']+'|\\S+)|--no-pager|--paginate|--bare|-p))*\\s+commit\\b[^\\n]*--no-verify\\b"
scope: "tool:bash"
---

停一下，这条命令撞上红线了：

1. **绝不用 `git` 回滚代码**：`git reset`、`git checkout --`、`git restore`、`git revert`、`git clean` 一概别跑。用户说的「回滚」是用文件编辑工具手动把文件改回上一个状态。
2. **别用 `--no-verify`**：除非用户当前这条消息明说要跳过 pre-commit hooks，否则先老老实实把 lint 和 type 错误修干净再提交。
