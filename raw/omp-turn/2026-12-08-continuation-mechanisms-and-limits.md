# 收尾续行机制与各自限制：空停止守卫、待办提醒、checkpoint 守卫

> Source: 本机安装包 `@oh-my-pi/pi-coding-agent` 19.4.9 源码直读（`session/turn-recovery.ts`、`session/todo-tracker.ts`、`session/agent-session.ts`、`tools/settings.ts`）
> Collected: 2026-12-08
> Published: Unknown

## 摘录 1：checkpoint 未 rewind 的收尾拦截（session/agent-session.ts:14829-14846 逐字，节选）

```ts
	#enforceRewindBeforeYield(): boolean {
		if (!this.#checkpointState || this.#pendingRewindReport) {
			return false;
		}
		const reminder = [
			"<system-warning>",
			"You are in an active checkpoint. You MUST call rewind with your investigation findings before yielding. Do NOT yield without completing the checkpoint.",
			"</system-warning>",
		].join("\n");
		this.agent.appendMessage({
			role: "developer",
			content: [{ type: "text", text: reminder }],
			attribution: "agent",
			timestamp: Date.now(),
		});
		this.#scheduleAgentContinue({
			source: "checkpoint-rewind-reminder",
```

即：拦截方式是追加一条 developer 角色的警告并要求继续，不是拒绝工具或改写历史。

## 摘录 2：checkpoint 成功后的激活提醒走 steering（session/agent-session.ts:5297-5310 逐字）

```ts
	/**
	 * Builds the transient checkpoint-active reminder for a successful
	 * checkpoint tool result, or undefined otherwise. The reminder is queued as
	 * steering synchronously in the message_end handler (before any await), so
	 * the agent loop folds it into the next provider call and persists it through
	 * its normal custom-message event. Because the entry sits after the checkpoint
	 * entry, the rewind branch cut drops it from the active path.
	 */
```

## 摘录 3：待办提醒的全部跳过条件（session/todo-tracker.ts:254-315 逐字，节选）

```ts
	/** Checks a terminal assistant turn and schedules continuation for incomplete todos. */
	async checkCompletion(message: AssistantMessage): Promise<boolean> {
		if (this.#host.consumeLastServedToolChoiceLabel() === "user-force") return false;
		if (this.#host.planModeEnabled() || this.#host.goalBudgetLimited()) return false;
		if (this.#reminderAwaitingProgress) {
			logger.debug("Todo completion: prior reminder still awaiting agent action; staying silent", {
				attempt: this.#reminderCount,
			});
			return false;
		}
		if (
			!cfgTodoReminders.get(this.#host.settings) ||
			!cfgTodoEnabled.get(this.#host.settings) ||
			!this.#host.getActiveToolNames().includes("todo")
		) {
			this.#reminderCount = 0;
			this.#reminderAwaitingProgress = false;
			return false;
		}
		const remindersMax = cfgTodoRemindersMax.get(this.#host.settings);
		if (this.#reminderCount >= remindersMax) {
			logger.debug("Todo completion: max reminders reached", { count: this.#reminderCount });
			return false;
		}
```

```ts
		if (isAwaitingUserAnswer(message)) {
			logger.debug("Todo completion: assistant is waiting for user input; skipping reminder", {
				incomplete: incomplete.length,
			});
			return false;
		}
		if (this.#host.hasWakeSources()) {
			logger.debug("Todo completion: background work or child agents will resume the run; skipping reminder", {
				incomplete: incomplete.length,
			});
			return false;
		}
```

提醒文本（同函数，逐字）：

```ts
			`You stopped with ${incomplete.length} incomplete todo item(s):\n${todoList}\n\n` +
			`Please continue working on these tasks or mark them complete if finished.\n` +
			`(Reminder ${this.#reminderCount}/${remindersMax})\n` +
```

## 摘录 4：待办相关的三个设置（tools/settings.ts:578-612 逐字，节选）

```ts
export const cfgTodoEnabled = register({
	id: "todo.enabled",
	type: "boolean",
	default: true,
```

```ts
export const cfgTodoReminders = register({
	id: "todo.reminders",
	type: "boolean",
	default: true,
```

```ts
export const cfgTodoRemindersMax = register({
	id: "todo.remindersMax",
	type: "number",
	default: 3,
	ui: {
		label: "Todo Reminder Limit",
		description: "Maximum number of todo reminders before giving up",
```

## 摘录 5：空停止守卫的判定与重试上限（session/turn-recovery.ts:113-114、1232-1256 逐字，节选）

```ts
const EMPTY_STOP_MAX_RETRIES = 3;
```

```ts
	async #handleEmptyAssistantStop(assistantMessage: AssistantMessage): Promise<"continue" | "terminal" | undefined> {
		const providerEmptyOutput = this.#isRecoverableProviderEmptyOutput(assistantMessage);
		if (!isEmptyAssistantStop(assistantMessage) && !providerEmptyOutput) {
			this.#emptyStopRetryCount = 0;
			return undefined;
		}

		if (this.#acceptTerminalEmptyStopForPrompt && assistantMessage.stopReason === "stop") {
			this.#acceptTerminalEmptyStopForPrompt = false;
			this.#discardAcceptedTerminalEmptyStop(assistantMessage);
			this.#emptyStopRetryCount = 0;
			return undefined;
		}

		this.#emptyStopRetryCount++;
		if (this.#emptyStopRetryCount > EMPTY_STOP_MAX_RETRIES) {
			const attempts = this.#emptyStopRetryCount - 1;
			this.#emptyStopRetryCount = 0;
```

超出重试上限后的最终错误文案（同函数，逐字）：

```ts
				finalError = "Assistant returned no final output after retry cap; try switching models";
```

## 可复用结论

1. 三条收尾续行路径都不是「保证完成」：空停止守卫最多重试 3 次后转为最终错误；待办提醒默认最多 3 次且有一整套跳过条件；checkpoint 守卫只在本轮存在活动检查点时追加警告并要求继续。
2. 待办提醒在存在唤醒源（后台作业、子代理、排队投递）时不发，因为那些来源会自行唤醒本次运行。
3. 待办提醒在等待用户回答、计划模式、目标预算耗尽、用户强制工具选择、`todo.reminders` 关闭、或 `todo` 不在生效工具表面时都不发。
4. checkpoint 的拦截是「追加警告 + 调度继续」，属提示层与调度层配合，不是对工具调用的硬拒绝。

## 未验证项

- 未构造真实会话来逐一触发上述跳过条件；结论来自源码分支与设置默认值。
- 未核对 `#scheduleAgentContinue` 在各类暂停状态下的具体调度时序。
