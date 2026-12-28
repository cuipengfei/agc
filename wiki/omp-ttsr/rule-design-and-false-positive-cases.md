# TTSR 规则可靠性与误报案例

> Sources: M0n7y5/slop-stop、joshuaswarren/remnic、themuuln/omp-config 公开规则源码，2026-11-22；RFC Editor，2012-04；本机 `git` 回滚与免责短语规则的正反用例实测，2026-12-08；`block-cya-and-br.md` 正则放宽与事后提醒措辞修正（commit `b777186a61`），2026-12-24；`no-git-commit-without-explicit-request.md` 数据库误拦与 `tool:eval` 序列化修补（commit `f3e0464ca2`），2026-12-27；web-search-mix-providers.md 规则设计、独立审查与两轮正则修复，2026-12-28
> Raw: [规则可靠性与误报案例](../../raw/omp-ttsr/2026-11-22-ttsr-reliability-and-false-positive-cases.md); [官方规则分类与加载方式](../../raw/omp-ttsr/2026-11-22-omp-ttsr-ecosystem-survey.md); [Git 回滚与免责短语两条规则的正则与误报门禁](../../raw/omp-ttsr/2026-12-08-git-rollback-and-cya-rules.md); [block-cya-and-br.md 事后提醒机制、正则放宽与本机 judge 配置实测](../../raw/omp-ttsr/2026-12-24-block-cya-regex-fix-and-judge-model-config.md); [OMP no-git-commit-without-explicit-request 正则误拦数据库提交与 eval 序列化修补摘录](../../raw/omp-ttsr/2026-12-27-no-git-commit-eval-regex-and-comment-fix.md); [web-search-mix-providers TTSR 规则设计记录](../../raw/omp-ttsr/2026-12-28-web-search-mix-providers-rule-design.md)
> Updated: 2026-12-28

## 文本匹配和实际验证是两层

`alwaysApply` 规则把全文放进系统提示词。TTSR 先按文字、AST 或问题字段处理符合条件的输出。它不会因为写了“验证”就自动运行测试，也不会因为写了“额度”就自动读取服务响应。

`slop-stop/no-prose-slop` 抓英文成功措辞，提醒主模型执行验证并引用输出。它可以帮助减少“应该能用”这类结论，却无法识别一段编造的测试结果。证据仍要回到实际工具输出。

`themuuln/check-health` 建议按改动选择成本合适的检查：配置解析、已有 LSP 诊断、相关模块测试。它把全量检查交给提交门禁的前提是仓库已经配置该门禁。多模块变化时，单文件检查可能覆盖不到实际问题。

## 测试规则的四种有用提醒

`slop-stop/no-slop-tests` 检查以下情况：

1. 永远为真的断言，无法发现行为变化。
2. 空测试正文，只有测试名称。
3. 同一个待测函数同时生成实际值与预期值，双方共享错误。
4. 固定休眠后继续，可能掩盖等待条件缺失。

一个测试应能指出它想捕获的生产错误。规则匹配后仍需看测试意图：同一函数使用不同输入可以验证合法性质，时间行为测试也可以使用固定休眠。

## 误报来自上下文缺失

remnic 的规则说明记录了它为何放弃多个广泛检测。下列数字均为作者对自己仓库的统计：

| 候选模式 | 合法使用情况 | 应由什么继续判断 |
|---|---|---|
| `String(err)` / `err.message` | 462 处标准错误归一化 | 错误最终是否发送到不应看到它的对象 |
| 配置强制转换后接默认值 | 常见配置回退写法 | 非法输入是否应警告，默认值是否会放宽权限 |
| 日期解析后比较 | 30+ 文件使用已知合法日期 | 输入是否可能非法，以及 NaN 是否进入排序或删除判断 |
| 单参数 `assert.throws` / `assert.rejects` | 18+ 文件中任意拒绝就是要求 | 业务是否要求特定错误类型或消息 |
| 冻结数组上的类型标注 | 13 个正常冻结数据数组 | 是否还从数组派生联合类型，需要结合多处代码 |

这说明规则评审需要同时收集触发案例和正常案例。`condition` 匹配合法写法时，缩小范围、降低为提醒，或者转交场景测试。权限边界、资源生命周期和多步顺序等问题通常需要多个状态共同判断。

## Provider 错误按响应处理

themuuln 的规则要求遇到明确的额度或授权问题时停止重复请求，原样报告错误，检查一次配置，在配置或套餐变化后再试。这条规则检查模型输出中的关键词，不会自动读取服务响应。

它对 429 一律禁止重试的写法过于宽泛。RFC 6585 第 4 节定义 429 为给定时间窗口内请求过多，响应可以带 `Retry-After`，表示再次请求前应等待的时间。

月额度耗尽、权限或付款问题与短期请求限流应分别处理。短期 429 要结合响应正文、`Retry-After` 与宿主已有重试机制，避免同一问题被多层客户端重复请求放大。

## 验收一条规则

- 先验证 OMP 当前版本能发现它，再用代表性输入测试触发。
- 同时准备应当提醒和应当放行的案例，特别是引用错误示例、合法配置、正常测试和用户明确要求的情况。
- 区分“只提醒”与“中断重来”的成本；`omp ttsr test` 的正则命中不代表实际会话效果已经验证。
- 需要工具状态、业务语义或多步操作证据时，把验证放在对应测试、extension 或人工审查中。

## 正则写窄与整段门禁歧义（2026-12-08）

两条本机规则的设计暴露了两个可复用的失败形态。

**锚点写窄导致漏报。** 拦 `git` 回滚的第一版要求 `git` 之后立刻出现子命令，于是 `git -C /path/to/repo reset --hard`、`git -C /path/to/repo restore .`、`git -C /path/to/repo commit --no-verify` 全部漏掉；`checkout` 条件又强制要求 `--`，漏掉会清空工作区改动的 `git checkout .`。这些都是日常写法，不需要刻意混淆。修复方式是在 `git` 与子命令之间允许一段可选全局选项（`-C`、`-c`、`--git-dir`、`--work-tree`、`--no-pager`、`--paginate`、`--bare`、`-p`，路径可用单引号或双引号），并给 `checkout` 补上 `-- <path>`、`<rev> -- <path>`、`.` 与 `./<path>` 三种恢复写法。负例同步扩到切分支与版本号：`git checkout -b feat/new`、`git checkout main`、`git checkout v1.2.3` 都不应命中。最终 15 条正例、11 条负例，由 Python `re` 跑全；Bun 的 JS `RegExp` 只做了四条正则的编译检查与三个命中场景抽查，没有跑完整用例集。

**整段门禁在混合内容下自相矛盾。** 带 `question` 的规则先判断整段回复是否违规，再去否决「引用原文、讨论禁用词、代码块示例」这些例外。一段回复里正文真写了免责短语，下面又贴了 HTML 示例时，正向条件和例外条件会同时成立，判定取决于模型当轮怎么读。改成逐处检查后口径才唯一：分别排除引用原文、讨论禁用词本身、代码块示例中的命中，排除后正文非例外处仍有一处违规就答是，全部命中都属例外才答否。

两条规则沿用同目录内外既有规则的机制：命中后注入提醒，由模型读后改道，不是硬阻断。`no-git-commit-without-explicit-request.md` 正文首段即写明「这是一条**温和提醒**，不是禁令」「**触发本身不代表你做错了**，它只是一个检查点」。本次没有验证工具调用是否被宿主拦下。

**2026-12-24 后续（`block-cya-and-br.md` 末项正则过窄与措辞对齐）。** 原规则 `condition` 第一条正则末尾写为整串「不代表所有场景、所有客户端、未来调用都成立」，正文只写「这不代表所有场景。」时预筛 0 命中，judge 不会启动。commit `b777186a61` 将该分支放宽为「不代表所有场景」（`question` 已排除引用规则原文、讨论禁词本身和代码块示例），同时将 frontmatter `description` 改为「回复发出后检查十句推卸责任免责套话与 HTML `<br>` 换行，命中时发事后提醒」、正文首句改为「刚才的回复踩了两条输出红线，补正一下，后面回复也避开：」，与 `src/export/ttsr.ts:8-10` 和 `src/session/ttsr-coordinator.ts:664-710` 的事后 `aside` 提醒机制保持一致。

**2026-12-27 后续（`no-git-commit-without-explicit-request.md` 数据库误拦、`tool:eval` 序列化与纯注释空参边界）。** 在 `scope: [tool:bash, tool:eval]` 与本机 OMP `19.8.14` `interruptMode: always` 下，该规则连续暴露三类匹配边界：其一，通用 `\.commit\s*\(` 会把 SQLite 等数据库 `conn.commit()` 误拦为 Git 提交并中断重试；其二，`tool:eval` 传给匹配器的是 `JSON.stringify` 序列化后的字符串，代码中的双引号被转义为 `\"`，未放行 `\"` 与括号/索引接收对象时，`await (draft).commit("fix")`、`d.commit("fix")` 与 `await drafts["main"].commit("fix")` 均会漏判；其三，`await conn.commit(/* flush */)` 虽无实参，但注释开头的 `/` 会绕过 `[^)\s]` 排除而触发误拦。commit `f3e0464ca2` 收紧了第二条 `condition` 正则（兼容 `\"` 转义引号、括号或带转义引号索引的接收对象，并在判断实参前跳过空白与 `/* ... */`、`//`、`#` 注释），用 Bun JS 在原始代码字符串与 `JSON.stringify({ code, language })` 双负载下跑完 35 组正反用例（70/70 全部通过）；尚未在真实 OMP 进程里做 `LinearRegExp` 原生加载验证。

## Scope 要盯住「偷懒走默认值」，不是整个工具（2026-12-28）

本机 `web_search` 的 `fallbackChains` 是串行逐个尝试，不支持单次调用内并发多 provider。新建 `web-search-mix-providers.md` 规则起初考虑把 `scope` 设成全部 `tool:web_search`，但这样模型按提醒改成多次显式传 `provider` 后，每一条新调用依然会命中该 `scope`，变成反复打断的死循环。改法是把 `condition` 收窄为只匹配两种「偷懒」路径：`provider` 字段显式传了 `"auto"`/空值，或整个参数对象里压根没有 `provider` 键；一旦模型改用具名 provider，新调用不会再触发规则。

同一条规则还验证了「正文不硬编码可枚举名单」的设计原则：第一版草稿写死了 5 个具体 provider 名字，用户认为这既会过时又会制造锚定效应，改为让模型自己读工具当下给出的真实选项清单。

该规则的正则同样经历了与本文「正则写窄与整段门禁歧义」一节同类的修复路径：流式未闭合 JSON 前缀误报、外围空白/换行漏报、字符串内转义引号误报，三处均在独立审查子代理两轮复核中发现并修复，最终 15 组正反与边界用例全部通过。已知局限是按扁平 JSON 标量值匹配，若未来 provider 字段变成嵌套对象/数组形态，该正则在漏填时会放行而不触发。详见 [web-search-mix-providers TTSR 规则设计记录](../../raw/omp-ttsr/2026-12-28-web-search-mix-providers-rule-design.md)。

## See Also

- [OMP 社区 TTSR 规则资源与筛选](community-rule-packs-and-selection.md)
- [OMP Extension 与 TTSR 分层防护](extension-and-ttsr-layering.md)
- [OMP TTSR 判定机制与 question 规则](ttsr-and-judge.md)