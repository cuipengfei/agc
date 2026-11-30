# /schedule 的存储与投递生命周期（OMP 19.4.0）

> Source: 本机 @oh-my-pi/pi-coding-agent 19.4.0 随包类型声明与 bundle 源码；omp 内置 shell 文档 `bash-tool-runtime.md`
> Collected: 2026-11-30
> Published: Unknown

## 类型声明（`dist/types/session/scheduled-prompts.d.ts` 逐字摘录）

```ts
import { type UsageLimit } from "@oh-my-pi/pi-ai";
import type { SessionEntry } from "./session-entries.js";
export declare const SCHEDULED_PROMPTS_CUSTOM_TYPE = "scheduled_prompts";
/** Sent this long after a rate-limit reset, so the first request does not race the provider's clock. */
export declare const RESET_GRACE_MS = 30000;
/** How long a due prompt waits before trying again while the session cannot take it (compaction, turn setup). */
export declare const BUSY_RETRY_MS = 2000;
export interface ScheduledPrompt {
    /** Session-unique number `/schedule cancel` takes. */
    readonly id: number;
    readonly text: string;
    /** Epoch ms the prompt is sent at. */
    readonly dueAt: number;
    readonly createdAt: number;
}
/** Payload of a {@link SCHEDULED_PROMPTS_CUSTOM_TYPE} entry. */
export interface ScheduledPromptsEntryData {
    readonly nextId: number;
    readonly prompts: readonly ScheduledPrompt[];
}
/** What happened to a due prompt handed to the session. */
export type ScheduledPromptDelivery =
/** The session took it (started a turn or queued it), or refused it and handed the text back. */
"done"
/** The session cannot take a prompt right now; try again shortly. */
 | "busy";
export interface SchedulerClock {
    now(): number;
    /** Run `fire` after `delayMs`; the returned function cancels it. */
    setTimer(fire: () => void, delayMs: number): () => void;
}
export interface PromptSchedulerHost {
    /** Every entry of the session file, oldest first. */
    entries(): readonly SessionEntry[];
    persist(data: ScheduledPromptsEntryData): void;
    deliver(prompt: ScheduledPrompt): Promise<ScheduledPromptDelivery>;
    clock?: SchedulerClock;
}
/** The newest scheduled-prompt snapshot among `entries`; malformed prompts are dropped. */
export declare function readScheduledPrompts(entries: readonly SessionEntry[]): ScheduledPromptsEntryData;
/**
 * Sends scheduled prompts when due. Inert until {@link start}: only a host that
 * can show the turn arms timers, so a headless resume never fires them.
 */
export declare class PromptScheduler {
    #private;
    constructor(host: PromptSchedulerHost);
    /** Pending prompts, soonest first. */
    get prompts(): readonly ScheduledPrompt[];
    /** Re-read the session's snapshot (after a resume, `/new` or a fork). */
    reload(): void;
    /** Arm timers; overdue prompts (due while omp was closed) are sent right away. */
    start(): void;
    stop(): void;
    add(text: string, dueAt: number): ScheduledPrompt;
    /** Drop prompt `id`; false when no pending prompt has it. */
    cancel(id: number): boolean;
    /** Drop every pending prompt; returns how many there were. */
    cancelAll(): number;
    /** Called after every change to the pending list; returns the unsubscribe. */
    subscribe(listener: () => void): () => void;
}
export type ScheduleCommand = {
    readonly kind: "list";
} | {
    readonly kind: "cancel";
    readonly target: string;
} | {
    readonly kind: "add";
    readonly when: string;
    readonly text: string;
};
/** `/schedule [list | cancel <id|all> | <when> <prompt…>]`; the prompt may span lines. */
export declare function parseScheduleCommand(args: string): ScheduleCommand;
/**
 * Resolve `/schedule`'s `when` to an epoch ms: a duration (`2h30m`, `45m`, `1d`), a local clock
 * time (`14:05`, `9pm`, `7:30am`; its next occurrence), or `reset`/`limit` — when the current
 * provider's rate-limit window resets, plus {@link RESET_GRACE_MS}. `resetAt` is only consulted
 * for `reset`/`limit`.
 */
export declare function resolveScheduleWhen(when: string, nowMs: number, resetAt: () => Promise<number | undefined>): Promise<{
    dueAt: number;
} | ScheduleWhenError>;
/**
 * When the active account can send again. Known blocks (provider headers, a usage-limit error's
 * retry hint) and exhausted usage windows all have to lift, so the latest of them wins; with
 * nothing exhausted it is the soonest window reset (the 5-hour window's, usually).
 */
export declare function resolveRateLimitResetAt(input: {
    readonly nowMs: number;
    readonly blockedUntil: readonly (number | undefined)[];
    readonly limits: readonly UsageLimit[];
}): number | undefined;
/** One status-line row for the pending prompts, or undefined when there are none. */
export declare function formatScheduledStatus(prompts: readonly ScheduledPrompt[], nowMs: number): string | undefined;
/** Delay until {@link formatScheduledStatus} reads differently. */
export declare function scheduledStatusRefreshMs(prompts: readonly ScheduledPrompt[], nowMs: number): number | undefined;
/** `/schedule`'s listing. */
export declare function formatScheduledList(prompts: readonly ScheduledPrompt[], nowMs: number): string;
/** Confirmation after `/schedule <when> <prompt>`. */
export declare function formatScheduledConfirmation(prompt: ScheduledPrompt, nowMs: number): string;
```

## bundle 中的定时器实现（`dist/cli.js` 摘录）

```js
KWu={now:()=>Date.now(),setTimer:(e,t)=>{let n=setTimeout(e,t);return n.unref?.(),()=>clearTimeout(n)}};
YWu=/^(?:(\d+)d)?(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i;
JWu=/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i;
```

`setTimer` 返回的定时器调用 `unref()`，所以待发送的定时任务不会阻止进程退出。

```js
cKn="scheduled_prompts",FPa=30000,UPa=2000,VWu=2147483647
```

`VWu=2147483647` 对应 `id` 的上界。

## 解析与确认文案

```js
function sRo(e,t){return`Scheduled prompt #${e.id} for ${nRo(e.dueAt,t)} (in ${tRo(e.dueAt-t)}).`}
```

## 内置 shell 文档中与调度无关但常被混淆的一条

`bash-tool-runtime.md` 说明 bash 工具的命名服务在 `launch.persist` 下可跨会话常驻，那是**被监管的后台服务**，与 `/schedule` 的投递机制不是同一套东西。

## 本会话证据边界

- 证据来自类型声明与随包 bundle 的静态阅读，未执行「设置定时 → 退出进程 → 恢复会话」的实测。
- 状态栏倒计时与 `/schedule` 列表的界面外观未截图核对。
