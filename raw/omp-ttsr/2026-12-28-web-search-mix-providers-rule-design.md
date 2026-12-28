# web-search-mix-providers TTSR 规则设计记录

> Source: 本机会话实录，`~/.omp/agent/rules/web-search-mix-providers.md` 设计、独立审查与两轮正则修复
> Collected: 2026-12-28
> Published: 2026-12-28

## 起因

本机 `~/.omp/agent/config.yml` 的 `modelRoles.web` 设为 `web/exa`，`fallbackChains.web` 依次是 `web/parallel` → `web/firecrawl` → `copilot-api/gpt-6.1-terra`（`openai`）→ `web/tavily`。只要 `exa` 不报错，后面四家 provider 永远轮不到。`web_search` 工具把省略 `provider` 或传 `"auto"` 都写成走默认串行回退链的触发条件。用户要求建一条规则，让模型调用 `web_search` 时必须显式传具名 `provider`，并在多条查询之间跨引擎混搭，不再单压一家。

## 关键设计取舍

**只拦「偷懒走默认值」，不拦全部 `tool:web_search` 调用。** 用户的 advisor 提醒：OMP 内置 `web_search` 不支持单次调用内并发多 provider 合并，fallback 是串行、一次只试一个；所以「混搭」只能靠 agent 在同一轮并行发多次 `web_search`、每次显式传不同 `provider`。如果规则的 `scope` 设成全部 `tool:web_search`，模型按提醒改成多次显式 `provider` 调用后，每一条新调用依然会命中 `scope`，变成反复打断的死循环。最终规则的 `condition` 只匹配两种情况：`provider` 字段显式传了 `"auto"`/空字符串/`null`，或者整个扁平 JSON 参数对象里压根不含 `"provider"` 键。改用具名 `provider` 后直接放行，不会在后续多次显式调用上反复触发。

**规则正文零硬编码 provider 名单。** 第一版草稿曾在正文里写死 `exa`、`parallel`、`firecrawl`、`openai`、`tavily` 五个具体名字。用户批注明确反对：provider 池可能变化，而且 OMP 当下会在 `web_search` 工具描述里把实际可用的 provider 枚举告诉模型；写死名单既会过时，又会制造「只盯着列出的那几家」的锚定效应，违背「不依赖单一信息源」的初衷。改法是让规则正文只说「从工具当下给出的真实选项里自主挑具名 provider，多条查询跨引擎混搭」，不点名任何一家。

## 三次正则修复

1. **流式未闭合前缀误报**：`"query":"how to use }` 这类流式传输中尚未闭合的 JSON 片段会被第二条「不含 `provider` 键」的校验误判为违规，提前触发中断。修复为要求整个扁平 JSON 对象闭合（允许外围空白与换行）后才判定。
2. **外围空白/换行漏报**：原正则对 JSON 外层的空白容忍度不够，带换行的参数字符串会漏判缺失 `provider` 键的情况。放宽为允许任意外围空白。
3. **转义引号误报**：`query` 字段内容里如果字面出现了 `"provider auto"` 这样的文本（转义后形如 `\"provider\"`），原第一条正则会把它错判为顶层 `provider` 字段触发中断。加了负向断言 `(?<!\\)` 排除转义引号场景。

## 验证

独立审查子代理（`agent://IndependentRuleAndSkillReviewer`）两轮审查：第一轮抓出上述三处正则问题并全部修复，第二轮复核对照 `/home/cpf/.claude/style-eval-cases.md` 全部 9 题通过，`findings: []`，结论 `overall_correctness: "correct"`。最终 `omp ttsr test` 跑了 15 组正反与边界用例（含未闭合 `}`、外围空白、转义引号、新增未来 provider 名字）全部通过，`omp ttsr list` 确认规则已原生发现为 `web-search-mix-providers [native]`。

## 已知局限

正则按扁平 JSON 标量值匹配 `provider` 字段；若未来 OMP 给 `web_search` 新增嵌套对象或数组类型参数，该正则在漏填 `provider` 时会放行而不触发，需要同步放宽值分支以覆盖非标量形态。
