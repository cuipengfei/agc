# poteto 姐分享了 2 套工程治理的焚决

> Source: https://mp.weixin.qq.com/s?__biz=MzIxNDEzODQ1OQ==&mid=2648501117&idx=1&sn=b37072568e6377751ea4aa50518ab909&chksm=8ed3712201e9aa57594245ad6ba3a20f4f7e9b7d0605484608a05974e6e303ecccb484d3b892
> Collected: 2026-12-09
> Published: Unknown（页面 `var ct = "1796702208"`，未做日期换算）
> Author: 菠菜的数字花园

不得不说，土豆姐在工程提示词上的造诣确实高。

01

第一套是：

Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window. 1. Inventory: list every doc, rule, and skill file, its byte size, and classify each claim into:   - Restates code or types (delete)   - Mechanically enforceable (convert into a linter, compiler check, typed API, or test, then delete the prose)   - Irreducible judgment call (candidate to keep, only if concise) 2. Prune and enforce: move enforceable rules into CI/lints/tests first, delete the dead prose, and shrink root instructions to only what automated checks cannot catch. 3.…

审计当前仓库中所有面向 Agent 的非结构化文本（AGENTS.md、skills、cursor rules、架构或规范类 Markdown 文档），尽可能用可执行代码、类型定义、静态检查（lint）和测试来替代它们。随后通过实证方式证明，哪些文本真正配得上占用的上下文窗口。 1. 盘点清单：列出每一份文档、规则和 skill 文件及其字节大小，并将每条声明归入以下类别：   - 复述代码或类型定义（直接删除）   - 可通过机制强制执行（转化为 linter、编译器检查、强类型 API 或测试，然后删除对应文字说明）   - 无法化简的判断准则（仅在足够精炼时作为保留候选） 2. 精简与强制化：先将可强制执行的规…

02

另一套是：

make this 100x faster• delete half the codebase without breaking anything• turn every bug we've ever fixed into a property test• find all implicit invariants, formally prove them or find counterexamples翻译成中文：

把这个提速 100 倍• 在不破坏任何功能的前提下，删掉一半代码库• 把我们修过的每一个 bug 都转化为属性测试（property test）• 找出所有隐式不变量，对它们进行形式化证明，或者找出反例这条很有许愿的风格了，如果代码是 GPT 写的，肯定会埋有非常多非常保守的边界，很多边界根本不会触发。如果要试这一条，最好是换个模型，比如 Gemini 的 Neon。

需要注意的是：这2套焚决可能会有点点烧 Token。
