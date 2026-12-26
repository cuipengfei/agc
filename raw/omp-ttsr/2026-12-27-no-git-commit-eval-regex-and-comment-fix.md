# OMP no-git-commit-without-explicit-request 正则误拦数据库提交与 eval 序列化修补摘录

> Source: 本机 `/home/cpf/.omp/agent/rules/no-git-commit-without-explicit-request.md`、agc 仓库 commit `f3e0464ca2`、`GlobalRulesLLMJudgeV2` 审查记录与 Bun JS 35 组双负载（70/70）测试输出
> Collected: 2026-12-27
> Published: 2026-12-27

## 一、三类实际失败形态

1. **通用 `\.commit\s*\(` 误拦数据库事务提交（优先级 P2，confidence 0.99）**：
   - 旧版规则在 `scope: [tool:bash, tool:eval]` 下使用通用匹配条件 `\bcommit\.draft\s*\(|\.\s*commit\s*\(`（实际为 `\.commit\s*\(`），会把 SQLite 等数据库的 `conn.commit()` 识别为 Git 提交。
   - 在本机 OMP `19.8.14` 且 `interruptMode: always` 的配置下，正常数据库提交会被 Git 授权提醒中断并触发重试。
2. **`tool:eval` 真实序列化路径下的转义引号与括号接收对象漏判（confidence 0.99）**：
   - `tool:eval` 在无 `matcherDigest` 的正常消费路径中会对参数做 `JSON.stringify`，代码里的双引号被转义成 `\"`。
   - 第一版收紧正则未放行 `\"` 也未放行带括号或带转义引号索引的接收对象，导致 `await (draft).commit("fix")`、`d.commit("fix")`、`await drafts["main"].commit("fix")` 在真实序列化负载下漏判。
3. **仅含注释的空参数据库提交误触发（confidence 0.98）**：
   - `await conn.commit(/* flush */)` 并无实参，但第一版 `await` 分支在左括号后仅排除右括号与空白（`[^)\s]`），注释开头的 `/` 被当成参数，仍然误触发 Git 提交提醒。

## 二、2026-12-27 最终修复正则与验证结果（commit `f3e0464ca2`）

- 文件：`omp/agent/rules/no-git-commit-without-explicit-request.md`（55 行，3,080 bytes；`scope` 为 `tool:bash` 与 `tool:eval`，`repeatMode: always`）。
- 修复要点：兼容 `\"` 转义引号、括号包裹及带转义引号索引的接收对象，并在判断实参前跳过空白以及 `/* ... */`、`//`、`#` 注释，仅匹配带提交消息字符串、表达式或 `subject=` 参数的 `.commit(...)` 以及 `commit.draft(` 调用。
- 最终第二条 `condition` 原文：
  `\bcommit\.draft\s*\(|\bawait\s+\(*[A-Za-z_$](?:[\w$.\[\]'()]|\\")*\.commit\s*\((?:\s|\\[ntr]|/\*(?:[^*]|\*+[^*/])*\*/|(?://|#)(?:[^\n\\]|\\[^n])*(?:\n|\\n))*(?:\\?"|['`A-Za-z_$0-9(\[{])|\.commit\s*\((?:\s|\\[ntr]|/\*(?:[^*]|\*+[^*/])*\*/|(?://|#)(?:[^\n\\]|\\[^n])*(?:\n|\\n))*(?:[frFR]{0,2}(?:\\?"|'|`)|subject\s*=)`
- 验证实测：用 Bun JS 同时在「原始代码字符串」与 `JSON.stringify({ code, language })` 两种负载形态下跑 35 组正反用例（覆盖 `git commit`/`git push`、`await (draft).commit("fix")`、`d.commit("fix")`、`await drafts["main"].commit("fix")`、`await conn.commit(/* flush */)`、`await conn.commit(\n # flush "db"\n)`、`await foo()\nconn.commit()` 等），结果 **70/70 全部通过**。
- 验证边界：尚未在真实 OMP 进程里测试 `LinearRegExp` 原生加载与运行期中断链路。
