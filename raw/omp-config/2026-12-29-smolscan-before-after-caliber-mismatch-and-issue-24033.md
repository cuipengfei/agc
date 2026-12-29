# OMP Smolscan 压缩标记 `tokensBefore → tokensAfter` 口径错位、缺少缩减护栏与上游 #24033/#24078 取证

> Source: 本机 `@oh-my-pi/pi-coding-agent` 19.8.15 与 `@oh-my-pi/pi-agent-core` 随包源码直读；GitHub `can1357/oh-my-pi` issue #24033 与 PR #24078（2026-12-29 经 `gh` 读取）
> Collected: 2026-12-29
> Published: Unknown

## 现象

用户 OMP 会话 TUI 观察到压缩标记：

```text
── 󰪽 Smolscanned · 45K→77K
```

`Smolscanned` 表示刚跑完 `smolscan` 压缩，但显示的 token 数从左到右增长。下面核对数字来源。

## 显示层直接读取持久化字段

`src/session/compaction/labels.ts` 的 `formatIdleCompactionLabel`：

```ts
if (tokensAfter !== undefined && tokensBefore > 0)
	delta = `${formatNumber(tokensBefore)} → ${formatNumber(tokensAfter)} tokens`;
```

`src/ui/transcript/messages/summaries.tsx` 的 `CompactionSummaryBlock` 同样用 `message.tokensBefore` 与 `message.tokensAfter` 渲染 `before → after`。同一组字段还被 `src/ui/overlays/pickers/tree-selector.tsx`、`src/internal-urls/history-protocol.ts`、`src/session/session-dump-format.ts`、`src/modes/acp/acp-agent.ts` 以及 RPC/wire、diagnostic-transcript、session-context 消费。显示层只负责格式化，不是 TUI 独有的计算错误。

## 两侧数值来自不同口径

`src/session/compaction/smolscan.ts` 的 `groupSmolscanTurns`（`tokensBefore` 来源）：

```ts
for (let i = start; i < entries.length; i++) {
	const entry = entries[i];
	const tokens = estimateShakeEntryTokens(entry, tokenizer);
	tokensBefore += tokens;
	...
}
return { turns, tokensBefore };
```

`@oh-my-pi/pi-agent-core/src/compaction/shake.ts` 的 `estimateShakeEntryTokens` 只统计两类条目，其余返回 0：

```ts
export function estimateShakeEntryTokens(entry: SessionEntry, tokenizer: Tokenizer): number {
	if (entry.type === "message") {
		return tokenizer.countMessage(entry.message);
	}
	if (entry.type === "custom_message") {
		...
	}
	return 0;
}
```

持久化的 `tokensAfter` 由 `src/session/session-maintenance.ts` 的 `#commitCompactionEntry` 写入，调用 `#projectCompactedContextTokens`：

```ts
tokensAfter:
	isRecord(args.details) && args.details.kind === "experimental-context-rollover"
		? this.#projectExperimentalContextRolloverTokens(projectionArgs)
		: this.#projectCompactedContextTokens(projectionArgs),
```

`#projectCompactionContextTokens` 先加上 `computeNonMessageTokens`：

```ts
const nonMessageTokens = computeNonMessageTokens(
	this.#host.nonMessageTokenSource(),
	this.#tokenizer,
	this.#host.settings.revision,
);
```

`src/session/context-usage.ts` 的 `computeNonMessageTokens` 统计系统提示词与工具定义：

```ts
const tokens = tokenizer.countTokens(Array.from(entry.systemPromptRef, part => part ?? "")) + entry.toolsTokens;
```

也就是说：`tokensBefore` 只算可压缩的消息条目，不含系统提示词、工具 schema 等非消息开销；`tokensAfter` 算的是重建后的完整投影上下文（含非消息开销、摘要包装与消息框架）。`smolscan.ts` 内部的 `details.smolscan.tokensAfter = tokensAfter + tail.tokens` 是另一套摘要自估算，也没有用于持久化标记的左右两侧。

## 手动与自动 smolscan 均绕过通用缩减护栏

手动 `/compact smolscan` 分支（`session-maintenance.ts`）直接把 `smolResult.tokensBefore` 提交为 `tokensBefore`：

```ts
if (selectedMethod === "smolscan") {
	...
	const smolResult = await this.#executeSmolscan(...);
	...
	await this.#commitCompactionEntry({
		summary: smolResult.summary,
		shortSummary: smolResult.shortSummary,
		firstKeptEntryId: smolResult.firstKeptEntryId,
		tokensBefore: smolResult.tokensBefore,
		...
	});
```

自动路径的通用 `soft` 分支会计算 `branchTokensBefore = this.#projectCurrentBranchContextTokens(pathEntriesForCompaction)`，取 `candidateTokensBefore = Math.max(effectiveTokensBefore, branchTokensBefore)`，并在提交前经过 `#compactionReducesContext(...)`；不缩减时记录 warning `"Compaction projection would not reduce context"` 并跳到下一方法。自动 smolscan 则在 `#runAutoSmolscan` 内直接 `#executeSmolscan` 并返回，不经过该通用门控。手动分支也没有缩减检查。

## 预算相关

- `smolscan.ts` 常量 `DEFAULT_SMOLSCAN_TARGET_TOKENS = 40_000`。
- `spotlight.ts` 常量 `DEFAULT_SPOTLIGHT_COMPACT_TARGET_TOKENS = 64_000`，手动调用路径使用 `compactionSettings.spotlightTargetTokens ?? DEFAULT_SPOTLIGHT_COMPACT_TARGET_TOKENS`。
- 当上下文本身低于目标预算时，smolscan 会保留绝大多数内容，再加上摘要包装/账本格式开销；这也是短会话可能出现 `tokensAfter > tokensBefore` 的原因之一（该因果句为按源码推断）。

## 对 `45K→77K` 的解读（推算）

- 左侧 `45K` 是消息条目估算，右侧 `77K` 是完整投影上下文。
- 按两侧口径差反推，压缩前同一完整口径约为 `83K`（推算，不是源码直接打印值）；压缩后下一次请求实际发送约 `77K` 上下文，不会回到 `45K`。
- 压缩确实减少了完整上下文（约 `83K` → `77K`，推算），但左侧数字用错了口径，看起来像增长。

## 上游状态（2026-12-29 查询）

- issue [`can1357/oh-my-pi#24033`](https://github.com/can1357/oh-my-pi/issues/24033)：标题未在本次摘录，状态 `OPEN`，创建于 `2026-12-24`，标签含 `bug`、`prio:p2`、`agent/triaged`。Issue 正文报告环境 `omp version: 19.8.11`，并指出 `tokensBefore` 来自 `estimateShakeEntryTokens` 条目级估算，`tokensAfter` 来自 `#projectCompactedContextTokens` 重建投影，二者不同域；正文历史样本称 72/77 条 Smolscan 压缩记录 `tokensAfter > tokensBefore`。
- 协作者 `roboomp` 2026-12-24 复现评论：两条短轮次下显式 `/compact smolscan` 成功，自动 Smolscan 持久化 `5 → 83`；系统提示词很大时两条路径都记录 `6,006 → 40,088`，因为只有 `tokensAfter` 计入提示词。并指出 #24078 已开放评审。
- PR [`can1357/oh-my-pi#24078`](https://github.com/can1357/oh-my-pi/pull/24078)：标题 `fix(coding-agent): reject a smolscan compaction that would grow the context`，状态 `OPEN`，创建于 `2026-12-23`，正文写明修复 #24033：两条 Smolscan 路径都跳过通用缩减检查，且用「被摘要条目计数」对比「完整投影上下文」；修复后让 before/after 都衡量整个上下文，并拒绝会增大上下文的 smolscan 结果（手动保持会话不变、自动转下一方法）。PR 描述测试：修复前两条路径各保存 `5` → `83` 的条目，修复后都不保存，大轮次仍可缩减。

结论：单次显示为 `45K→77K` 属于数据层口径错位并叠加缺少缩减护栏；已有上游 issue 与修复 PR，不需要重复提 issue。
