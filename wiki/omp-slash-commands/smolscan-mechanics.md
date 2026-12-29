# OMP Smolscan 机制：小模型挑原文、程序剪原文

> Sources: `@oh-my-pi/pi-coding-agent` 19.8.15 随包源码直读与本机配置核对, 2026-12-29
> Raw: [OMP `/compact` 六选项、smolscan 机制与 shake 四档递进源码取证](../../raw/omp-config/2026-12-29-compact-smolscan-spotlight-and-shake-tiers.md); [OMP soft/handoff/smolscan 三条独立模型选择路径源码取证（含订正）](../../raw/omp-config/2026-12-29-soft-handoff-smolscan-model-path-distinction.md); [OMP Smolscan tokensBefore/tokensAfter 口径错位与上游 #24033/#24078 取证](../../raw/omp-config/2026-12-29-smolscan-before-after-caliber-mismatch-and-issue-24033.md)
> Updated: 2026-12-29

## Overview

`smolscan` 是 OMP 的一种压缩方法：把「判断哪段历史重要」交给一个快速小模型（`modelRoles.smol`），把「从历史里剪出原文」交给程序。与 `soft`（压缩模型重写摘要）和 `handoff`（主模型写交接文档）不同，`smolscan` 对选中的内容不做语义重写，只做原文剪贴，因此更适合需要保留具体报错、代码、命令输出等原始证据的场景。

## 切分与选择机制

把最近一次压缩边界之后的活跃分支切成一个个「cell」：小轮次整轮算一个 cell；超过 `OPEN_CELL_CHARS`（10,000 字符）的轮次拆成「对话正文」（user/assistant 发言）与「工具调用及结果」两个 cell；工具记录极多（超过 `SPLIT_TOOLS_CHARS=240,000` 字符且 `SPLIT_TOOLS_MIN_RECORDS=20` 条以上）时再对半拆。

每个 cell 分配一个随机 6 位 Crockford base32 key，以展开或折叠成「工具名/文件名/命令/数字/标识符/错误」等确定性锚点的形式交给 `@smol`。`@smol` 只需要回复要保留的 key 列表：`<key>` 表示原文保留，`<key>="..."` 或 `<key>=note` 表示改成一句笔记；未列出的 key 视为丢弃。即使模型回复被截断，已输出的部分仍能产生有效标记。

模型选择固定解析 `modelRoles.smol` 这一角色位（`resolveRoleModelFull(settings, "smol", available, activeModel)`），不读 `compactionModel`，缺少该角色配置时直接报错。

## 保真边界：有条件的 verbatim

| 内容 | 处理方式 |
|---|---|
| 最新一轮对话 | 完整保留 |
| 被 `@smol` 选中的对话正文 | 预算允许时保留原文 |
| 超长工具输出（被选中但过长） | 优先保留首尾及关键词命中片段，而非整段原文 |
| 图片 | 在扫描和归档文本中转换成来源描述 |
| 未选中的历史 | 折叠成占位记录，附 `local://<N>.log` 找回入口 |
| 手动调用目标预算 | 默认走 `compaction.spotlightTargetTokens`，本机 64,000 tokens（与 `/compact shake` 共用同一配置项） |

超过 10,000 字符的候选片段会被进一步拆分或折叠；大型工具输出主要向 `@smol` 提供文件路径、命令、数字、错误、标识符等提取结果，而非完整原文。

## 第二层筛选：中文不进入关键词匹配

`smolscan` 有两层筛选：第一层由 `@smol` 理解用户的自然语言要求（支持中文）；第二层由程序根据关键词，在超长工具输出中定位值得保留的片段（不调用模型，纯字符串匹配）。

第二层提取关键词的正则是 `[A-Za-z0-9_./-]{3,}`——只认长度不少于 3 的英文字母、数字、点、斜杠、下划线、连字符，**不含汉字**。

这意味着：如果 focus 文字只写中文（例如「继续排查登录失败」），程序在超长日志里拆不出任何关键词，裁剪长日志时只能机械保留首尾，中间真正的报错段落可能被切掉。如果 focus 里带上日志或代码里真实出现的英文词、错误码、文件名（例如 `JWT`、`401`、`auth.ts`），程序就能定位到这些词出现的位置，把周围原文保住。因此写法上建议搭配具体的英文标识符：

```text
/compact smolscan 继续排查登录失败，保留 JWT、401、issuer、auth.ts 相关代码和错误日志
```

## 找回机制

归档保存成功后，压缩摘要正文附带 `Full archived turns: local://<N>.log`；被折叠的片段旁也带同一链接。模型可用 `read`/`grep` 回读该文件，取回被压缩掉的完整原文。这一找回机制与 `shake` 共用同一套 `local://` 落盘方式；`soft`、`handoff`、`remote`、`snapcompact` 不生成这类归档文件。

## 与 soft、handoff 的核心差异

`soft`、`handoff`、`smolscan` 三者模型选择路径彼此独立（详见下方 See Also 的模型路径订正文章），不应因本机配置巧合而认为三者「共用模型」。三者产物本质也不同：`soft` 是压缩模型重写的摘要，`handoff` 是主模型写的结构化交接文档，`smolscan` 是程序剪贴的原文合集。

举例说明同一条报错在三种方式下压缩后可能留下的内容（示意）：

| 方式 | 压缩后可能留下的内容 |
|---|---|
| `soft` | 登录接口因 JWT 校验失败返回 401 |
| `handoff` | 已定位 JWT 校验异常，下一步检查签发方配置 |
| `smolscan` | `401 Unauthorized: jwt issuer invalid. expected: auth-prod`（原文） |

## 压缩标记的 token 口径错位与上游修复

TUI 里可能看到 `── 󰪽 Smolscanned · 45K→77K` 这类「压缩后数字反而增长」的标记。这不是 TUI 显示层独有的计算错误，而是数据层把不同口径的数值拼在了一条标记里。

- 左侧 `tokensBefore` 由 `groupSmolscanTurns` 对 `estimateShakeEntryTokens` 求和得到，只统计 `message` 与 `custom_message` 两类条目，不含系统提示词与工具定义。
- 右侧 `tokensAfter` 在提交压缩条目时由 `#projectCompactedContextTokens` 计算，先加 `computeNonMessageTokens`（系统提示词 + 工具定义），再算完整投影上下文。
- 手动 `/compact smolscan` 与自动 `#runAutoSmolscan` 都绕过通用 `#compactionReducesContext` 缩减检查，直接把结果写入；短会话低于手动默认 `64,000`（`DEFAULT_SPOTLIGHT_COMPACT_TARGET_TOKENS`）或内部 `40,000`（`DEFAULT_SMOLSCAN_TARGET_TOKENS`）预算时，保留内容加包装开销可能让右侧更大。

同一组错位字段还流入历史选择器、会话导出、ACP/RPC 等下游，所以问题在数据层。对 `45K→77K` 而言，下一次请求的实际上下文口径以 `77K` 一侧为准（含系统提示词与工具定义），不会回到 `45K`；压缩前同一口径约 `83K` 为按差值推算。

上游 issue [`can1357/oh-my-pi#24033`](https://github.com/can1357/oh-my-pi/issues/24033) 已记录该问题（2026-12-24 创建，状态 `OPEN`），协作者复现了短轮次 `5 → 83` 与带大系统提示词的 `6,006 → 40,088`；PR [`can1357/oh-my-pi#24078`](https://github.com/can1357/oh-my-pi/pull/24078) 以「拒绝会增大上下文的 smolscan 压缩」修复（2026-12-29 仍为 `OPEN`）。

## See Also

- [OMP Shake 机制：外科式上下文裁剪](shake-mechanics.md) — 同样依赖 `local://` 找回、但不调用模型的裁剪方法
- [OMP Compaction Methods & History URI Tool Support](../omp-config/compaction-methods-and-history-uri.md) — 压缩方法 fallback 链、rollover 门控
- [OMP 命令的等价与不等价](command-equivalents-and-semantics.md) — `/compact <text>` 与 `/handoff <text>` 的分流机制
