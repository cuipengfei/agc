---
name: web-search-mix-providers
description: "调用 web_search 漏填 provider 或填 auto 时，提醒显式选用具名 provider 并在多条查询间混搭不同引擎"
condition:
  - '(?<!\\)"provider"\s*:\s*(?:"auto"|""|null)'
  - '^\s*\{\s*(?:"(?!provider")[^"\\]*(?:\\.[^"\\]*)*"\s*:\s*(?:"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)(?:\s*,\s*"(?!provider")[^"\\]*(?:\\.[^"\\]*)*"\s*:\s*(?:"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null))*)?\s*\}\s*$'
scope: "tool:web_search"
---

当前 `web_search` 调用省略了 `provider`，或把 `provider` 写成了 `"auto"` / 空值。这会让检索默认走串行链首位，导致多条查询反复锚定在单一搜索源上。

请按以下三步调整检索方式：

1. 查看当前 `web_search` 工具说明提供的可用具名 `provider` 列表，为本次调用显式指定一个非 `"auto"` 的具名 `provider`（不要留空或填 `"auto"`）。
2. 同一任务发起多条 `web_search`（并行或跨轮）时，主动把不同查询分摊到不同的具名 `provider` 混搭使用，避免把全部查询锚定在单一信息源上。
3. 显式点名某个 `provider` 时，失败、超时或额度耗尽不会自动回退到其他引擎；遇到该情况直接记录失败并改用另一个具名 `provider` 重试。
