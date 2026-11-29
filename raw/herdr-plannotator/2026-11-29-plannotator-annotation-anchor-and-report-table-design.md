# Plannotator 批注记录结构：同块多批注与重复 originalText 的定位上限

> Source: 本机 `~/.plannotator/feedback/agc/index.jsonl` 第 305 行（`ts: 2026-11-29T14:30:09.618Z`，`surface: annotate-last`，`decision: feedback`）；同目录 `records/2026-11-29T14-30-09-618Z-annotate-last-feedback.md`；被标注的 assistant 回复原文见 `history://current` 同轮记录
> Collected: 2026-11-29
> Published: Unknown

## 记录外层字段

该行 JSON 顶层字段：

```
v, ts, client, project, origin, surface, decision, target, feedback, annotations, counts, recordFile
```

`target.filePath` 为 `last-message`。`counts` 为 `{"annotations":10,"external":0,"images":0}`。

## annotations 数组的元素结构

每个元素包含：

```
id, type, text, originalText, blockId, author
```

部分元素额外带 `isQuickLabel: true`。没有任何字段记录行号、列号、字符偏移或配置键名。

本次 10 条批注的取值：

| originalText | text | blockId | isQuickLabel |
|---|---|---|---|
| `on` | `use on for local omp config` | block-11 | 否 |
| `providers.cacheWarmingStrategy<br>providers.cacheWarmingCompactPercent<br>providers.cacheWarmingCompactTokens …` | `❓ Clarify this` | block-14 | 是 |
| `true → true（未设置）` | `explicit true` | block-17 | 否 |
| `fullscreen` | `use this` | block-17 | 否 |
| `20000 → 20000（未设置，即 20 秒）` | `make it 45 secs` | block-17 | 否 |
| `providers.antigravityEndpoint "auto" 19.3.0 移除：…` | `👍 Looks good` | block-27 | 是 |
| `直接删掉。` | `👍 Looks good` | block-27 | 是 |
| `这 4 个键可直接删掉。` | `👍 Looks good` | block-27 | 是 |
| `这两个键可直接删掉。` | `👍 Looks good` | block-27 | 是 |
| `可直接删掉。` | `👍 Looks good` | block-27 | 是 |

（第二行因表格单元格长度限制做了截断，完整文本见 index.jsonl 第 305 行。）

## 可确认的定位粒度

block-17 同时承载三条互不相关的批注，指向回复中三处不同内容。这说明一个 `blockId` 可以对应多条批注，block 的边界大于单条批注的范围。记录本身不提供 block 边界的定义，也不提供批注在 block 内的位置。

被标注的回复是一份按版本分段的配置表。`true → true（未设置）` 是该表「默认 → 本机」列的取值文本，在同一份回复里出现在 6 个不同键所在的行：`tui.vimShowCommand`、`tui.colorfulMarkdown`、`tui.showLinkUrl`、`git.childRepoDiscovery`、`bash.reapBackground`、`codexResets.expirySalvage`。

因此这条批注的记录只给出：块号 block-17、选区文本 `true → true（未设置）`、指令 `explicit true`。以上信息无法唯一确定目标行。

## 由此产生的生成约束

表格取值列写具体值，并让每行带上唯一键名。取值列互不相同只降低重复概率：选区文本仍可能在表格外的正文或其他列出现，仅靠取值列唯一不能保证全局唯一定位。

## 未确认

block 的具体生成规则（按段落、按表格、按分块大小）没有从记录或插件源码核实。本文只陈述「同一 blockId 可对应多条批注」与「缺行级字段时重复文本无法唯一恢复目标行」。
