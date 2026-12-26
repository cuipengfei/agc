# Plannotator 批注定位粒度：同块多批注与重复选区文本

> Sources: 本机 `~/.plannotator/feedback/agc/index.jsonl` 第 305 行记录与同目录 records 文件, 2026-11-29; 本机被标注的 assistant 回复原文, 2026-11-29
> Raw: [Plannotator 批注记录结构：同块多批注与重复 originalText 的定位上限](../../raw/herdr-plannotator/2026-11-29-plannotator-annotation-anchor-and-report-table-design.md)
> Updated: 2026-11-29

## 问题

一次 `annotate-last` 会话返回 10 条批注，其中一条的指令是 `explicit true`，选区文本是 `true → true（未设置）`。被标注的回复里，这段文本出现在 6 个不同配置键所在的行。记录里没有行号、列号、偏移或键名字段，只有块号 `block-17`。

## 记录结构与定位能力

`annotations` 数组的每个元素包含 `id`、`type`、`text`、`originalText`、`blockId`、`author`，部分带 `isQuickLabel`。`text` 是用户写的批注内容，`originalText` 是被选中的原文，`blockId` 标记所属块。

`block-17` 同时承载三条互不相关的批注，分别指向回复中的三处不同内容。同一块号对应多条批注这一事实，说明块的范围大于单条批注。记录本身不定义块的边界。

由此得到可用的定位能力边界：给定 `blockId` 与 `originalText`，只能把范围缩到该块内文本匹配的位置。当 `originalText` 在该块内重复出现时，候选不唯一。

## 重复文本如何产生

被标注的回复是一份按版本分段的配置表，列结构为「版本 | 配置项 | 本次版本变化 | 作用与各可选值含义 | 默认 → 本机（三态）」。最后一列大量使用 `true → true（未设置）` 这类模板文本。同一声明在该表中重复 6 次，分别对应：

- `tui.vimShowCommand`
- `tui.colorfulMarkdown`
- `tui.showLinkUrl`
- `git.childRepoDiscovery`
- `bash.reapBackground`
- `codexResets.expirySalvage`

批注在数据层只保留选区文本，这 6 行的选区文本完全相同。

## 对生成内容的约束

表格取值列写具体值，并让每行带上唯一键名。取值列互不相同只降低重复概率：选区文本仍可能在表格外的正文或其他列出现，仅靠取值列唯一不能保证全局唯一定位。

## 证据边界

已确认的是记录字段、`blockId` 与 `originalText` 的实际取值、以及同一块号对应多条批注。块的具体生成规则（按段落、按表格还是按固定大小）没有从记录或插件源码核实。

## See Also

- [Plannotator 能标注哪些面](plannotator-annotatable-surfaces.md)
- [Plannotator OMP 插件运行机制](plannotator-omp-plugin-mechanism.md)
- [Plannotator Quick Labels 使用统计与本机中文定制](plannotator-quick-labels-usage-and-local-setup.md)
