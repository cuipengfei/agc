# checkpoint/rewind 的分支语义、成对约束与历史重写后果

> Source: 本机安装包 `@oh-my-pi/pi-coding-agent` 19.4.9 源码直读（`tools/checkpoint.ts`、`session/agent-session.ts`、`prompts/tools/checkpoint.md`、`prompts/tools/rewind.md`）
> Collected: 2026-12-08
> Published: Unknown

## 摘录 1：checkpoint 状态形状（tools/checkpoint.ts:12-20 逐字）

```ts
export interface CheckpointState {
	/** Number of in-memory messages at checkpoint (AFTER checkpoint tool result is appended) */
	checkpointMessageCount: number;
	/** Session entry ID at checkpoint (for session tree branching) */
	checkpointEntryId: string | null;
	startedAt: string;
}

export interface CompletedRewindState {
	/** Report retained after a successful rewind. */
	report: string;
	/** Timestamp for the checkpoint that was rewound. */
	startedAt: string;
	rewoundAt: string;
}
```

## 摘录 2：工具只登记请求，不执行剪枝（tools/checkpoint.ts:63-71、92-110 逐字）

```ts
	async execute(
		_toolCallId: string,
		params: typeof checkpointSchema.infer,
	): Promise<AgentToolResult<CheckpointToolDetails>> {
		if (this.#session.getCheckpointState?.()) throw new ToolError("Checkpoint already active.");
		return toolResult<CheckpointToolDetails>({ goal: params.goal, startedAt: new Date().toISOString() })
			.text(`Checkpoint: ${params.goal}\nFinish exploration and formulate findings.`)
			.done();
	}
```

```ts
	async execute(_toolCallId: string, params: typeof rewindSchema.infer): Promise<AgentToolResult<RewindToolDetails>> {
		if (!this.#session.getCheckpointState?.()) {
			throw new ToolError(
				this.#session.getLastCompletedRewind?.()
					? "Checkpoint already completed; continue from the retained rewind report instead of calling rewind again."
					: "No active checkpoint. Create a checkpoint before calling rewind.",
			);
		}
		const report = params.report.trim();
		if (report.length === 0) throw new ToolError("Report cannot be empty.");
		return toolResult<RewindToolDetails>({ report, rewound: true })
			.text("Rewind requested.\nReport captured for context replacement.")
			.done();
	}
```

工具声明：

```ts
const checkpointSchema = type({ goal: type("string").describe("investigation goal") });
const rewindSchema = type({ report: type("string").describe("investigation findings") });
```

## 摘录 3：checkpoint 条目 id 的定位（session/agent-session.ts:5885-5900 逐字）

```ts
					const entries = this.sessionManager.getEntries();
					let checkpointEntryId: string | null = null;
					for (let i = entries.length - 1; i >= 0; i--) {
						const entry = entries[i];
						if (entry.type === "message" && entry.message === event.message) {
							checkpointEntryId = entry.id;
							break;
						}
					}
					if (this.#checkpointState) {
						this.#checkpointState.checkpointEntryId = checkpointEntryId;
					}
```

## 摘录 4：rewind 的真正落地（session/agent-session.ts:14873-14940 逐字，节选）

```ts
		// The rewound turn's reply is the exploration branch's newest, so this records its prompt.
		const explorationPromptDigest = this.#tools.recordedPromptDigest();
		this.#bash.withBranchTransition(() => {
			try {
				this.sessionManager.branchWithSummary(checkpointState.checkpointEntryId, report, {
					startedAt: checkpointState.startedAt,
				});
			} catch (error) {
				logger.warn("Rewind branch checkpoint missing, falling back to root", {
					error: error instanceof Error ? error.message : String(error),
				});
				this.sessionManager.branchWithSummary(null, report, { startedAt: checkpointState.startedAt });
			}
		});

		const rewoundAt = new Date().toISOString();
		const details = { report, startedAt: checkpointState.startedAt, rewoundAt };
		this.sessionManager.appendCustomMessageEntry(
			REWIND_REPORT_MESSAGE_TYPE,
			prompt.render(rewindReportTemplate, { report }),
			false,
			details,
			"agent",
		);
```

同批兄弟工具的重挂（同函数，逐字）：

```ts
		// Rewind cuts the exploration branch, but sibling calls in this tool batch
		// have already run. Reparent their calls and results together so the next
		// provider turn (and a resumed session) can see their completed work.
		if (turn?.message.role === "assistant") {
			const siblingResults = turn.toolResults.filter(
				result => semanticToolResult(result.toolName, result)?.toolName !== "rewind",
			);
```

收尾时的上下文重建（同函数，逐字）：

```ts
		const sessionContext = this.buildDisplaySessionContext();
		if (activeMessages) {
			activeMessages.splice(0, activeMessages.length, ...sessionContext.messages);
		}
		this.replaceMessagesFromSessionContext(activeMessages ?? sessionContext.messages);
		this.#advisors.resetSessionState({ preserveCost: true });
		this.#todo.syncFromBranch();
		this.#syncBranchRegistries();
		this.#closeCodexProviderSessionsForHistoryRewrite();
		this.#checkpointState = undefined;
		this.#pendingRewindReport = undefined;
```

## 摘录 5：报告来源的提取顺序（session/agent-session.ts:14855-14870 逐字）

```ts
		for (let i = messages.length - 1; i >= checkpointState.checkpointMessageCount; i--) {
			const message = messages[i];
			if (message?.role !== "toolResult") continue;
			const semanticResult = semanticToolResult(message.toolName, message);
			if (semanticResult?.toolName !== "rewind") continue;
			const details = semanticResult.details;
			const detailReport =
				details && typeof details === "object" && "report" in details && typeof details.report === "string"
					? details.report.trim()
					: "";
			const textReport = message.content.find(part => part.type === "text")?.text.trim() ?? "";
			const report = detailReport || textReport;
			return report.length > 0 ? report : undefined;
		}
		return undefined;
```

## 可复用的机制结论（每条都能在上述摘录里找到出处）

1. `checkpoint` 只校验「当前没有活动检查点」并返回一段提示文本；`rewind` 只校验「存在活动检查点、报告非空」并登记请求。剪枝发生在回合结束时由会话层执行。
2. 实际剪枝动作是 `branchWithSummary(checkpointEntryId, report, { startedAt })`，即把会话树的活跃叶子移回检查点条目，并生成一条分支摘要；随后追加一条 `REWIND_REPORT_MESSAGE_TYPE` 自定义消息承载报告。检查点条目之前的条目不被改写。
3. 完成后 `#checkpointState = undefined`，`#lastCompletedRewind` 被设置，因此重复 `rewind` 会得到「Checkpoint already completed」而不是再剪一次。
4. 重挂逻辑保证同一工具批次里已经执行完的兄弟调用不因剪枝丢失。
5. 上下文重建会重算消息列表、重置 advisor 会话状态、按分支同步 todo、关闭 Codex provider 会话（`#closeCodexProviderSessionsForHistoryRewrite`）。

## 推断与未验证

- 前缀缓存：由于分支点之前的条目未被改写，发给模型的消息前缀在序列化后与剪枝前一致，按前缀匹配语义应继续命中；这是对实现的推断，未实挂请求核对 `cached_tokens`。
- 关闭 Codex provider 会话意味着依赖 `previous_response_id` 一类的服务端会话链在 rewind 后需要重新建立，服务端侧会话缓存是否还能复用未验证。
- 未实测 `branchWithSummary` 生成的分支摘要条目在 wire 上的具体形态。
