// win-ntf-notify.ts — OMP extension reporting session lifecycle to the win-ntf
// Floating Dock via POST http://127.0.0.1:<WIN_NTF_PORT|9876>/state.
//
// Enabled only in the main UI session (ctx.hasUI === true) and never in nested
// OMP processes (OMPCODE === "1"). Repo display names merge main worktree,
// linked worktrees and any subdirectory into the main worktree's directory
// name via `git rev-parse --path-format=absolute --git-common-dir` +
// `git worktree list --porcelain -z`.
//
// Outbound reports use a FIFO single-flight queue with a per-session monotonic
// `seq`; repeated same-state heartbeats merge instead of stacking. All open
// states (including idle) heartbeat every 30s; closed stops heartbeats.
// Offline / non-2xx → one console.warn with the state URL and status / reason,
// never throwing. flush only means the queue drained, not HTTP success.
// @ts-nocheck

import { spawnSync } from "node:child_process";
import { homedir } from "node:os";

type AgentState = "working" | "blocked" | "done" | "error" | "idle" | "closed";

interface QueuedReport {
  repo: string;
  sessionId: string;
  state: AgentState;
  seq: number;
  heartbeat: boolean;
}

interface TrackerEvent {
  type: string;
  toolName?: string;
  success?: boolean;
  willContinue?: boolean;
  awaitingAsyncWork?: boolean;
  messages?: unknown[];
}

interface TrackerCtx {
  hasUI?: boolean;
  cwd?: string;
  sessionManager?: { getSessionId?: () => string };
}

interface TrackerDeps {
  url?: string;
  heartbeatMs?: number;
  fetchFn?: typeof fetch;
  setIntervalFn?: (fn: () => void, ms: number) => unknown;
  clearIntervalFn?: (timer: unknown) => void;
  nowMs?: () => number;
}

// OMP's ExtensionAPI lives in the host package.
interface ExtensionApi {
  on(event: string, handler: (event: TrackerEvent, ctx: TrackerCtx) => void | Promise<void>): void;
}

function statePort(): number {
  const parsed = Number.parseInt(process.env.WIN_NTF_PORT ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 9876;
}

// ---------------------------------------------------------------------------
// Repo name resolution
// ---------------------------------------------------------------------------

function runGitSync(args: string[], cwd: string): string | undefined {
  try {
    const result = spawnSync("git", ["-C", cwd, ...args], {
      encoding: "utf8",
      timeout: 5000,
    });
    if (result.error || result.status !== 0) return undefined;
    return (result.stdout ?? "").trim();
  } catch {
    return undefined;
  }
}

function dirBaseName(path: string): string {
  return path.replace(/[\\/]+$/, "").split(/[\\/]/).pop() ?? "";
}

const repoNameCache = new Map<string, string>();

function computeRepoName(cwd: string, runGit: (args: string[], cwd: string) => string | undefined): string {
  if (!cwd) return "omp";
  const commonDir = runGit(["rev-parse", "--path-format=absolute", "--git-common-dir"], cwd);
  if (commonDir) {
    // porcelain's first record is the main worktree; bare repos list no
    // worktree, so fall back to the common dir basename (keep `.git`).
    const porcelain = runGit(["worktree", "list", "--porcelain", "-z"], cwd) ?? "";
    let mainPath: string | undefined;
    for (const entry of porcelain.split("\0")) {
      if (entry.startsWith("worktree ")) {
        mainPath = entry.slice("worktree ".length).trim();
        break;
      }
    }
    return dirBaseName(mainPath || commonDir) || "omp";
  }
  const normalized = cwd.replace(/[\\/]+$/, "") || "/";
  if (normalized === "/") return "root";
  if (normalized === homedir().replace(/[\\/]+$/, "")) return "home";
  return dirBaseName(normalized) || "omp";
}

/** Deterministic repo display name for a cwd, cached per cwd. */
export function resolveRepoName(
  cwd: string | undefined,
  opts: { runGit?: (args: string[], cwd: string) => string | undefined } = {},
): string {
  const runGit = opts.runGit ?? runGitSync;
  const key = String(cwd ?? "");
  if (!repoNameCache.has(key)) {
    repoNameCache.set(key, computeRepoName(key, runGit));
  }
  return repoNameCache.get(key);
}

// ---------------------------------------------------------------------------
// Session state tracker
// ---------------------------------------------------------------------------

function endedWithError(event: TrackerEvent): boolean {
  const messages = Array.isArray(event?.messages) ? event.messages : [];
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message !== null && typeof message === "object" && "role" in message && message.role === "assistant") {
      return "stopReason" in message && message.stopReason === "error";
    }
  }
  return false;
}

export function createWinNtfTracker(deps: TrackerDeps = {}) {
  const fetchFn = deps.fetchFn ?? fetch;
  const stateUrl = deps.url ?? `http://127.0.0.1:${statePort()}/state`;
  const heartbeatMs = deps.heartbeatMs ?? 30_000;
  const setIntervalFn =
    deps.setIntervalFn ??
    ((fn: () => void, ms: number) => {
      const timer = setInterval(fn, ms);
      timer.unref?.();
      return timer;
    });
  const clearIntervalFn = deps.clearIntervalFn ?? clearInterval;
  const nowMs = deps.nowMs ?? Date.now;

  let sessionId: string | undefined;
  let repo: string | undefined;
  let active = false;
  let blockedCount = 0;
  let lastState: AgentState | undefined;
  let heartbeatTimer: unknown;
  const seqBySession = new Map<string, number>();
  const queue: QueuedReport[] = [];
  let inFlight = false;
  let draining: Promise<void> = Promise.resolve();

  function updateIdentity(ctx: TrackerCtx): void {
    try {
      sessionId = ctx?.sessionManager?.getSessionId?.() || "omp-unknown";
    } catch {
      sessionId = "omp-unknown";
    }
    repo = resolveRepoName(ctx?.cwd);
  }

  function syncIdentity(ctx: TrackerCtx): void {
    let current: string;
    try {
      current = ctx?.sessionManager?.getSessionId?.() || "omp-unknown";
    } catch {
      current = "omp-unknown";
    }
    if (sessionId === undefined) {
      sessionId = current;
      repo = resolveRepoName(ctx?.cwd);
      return;
    }
    if (current !== sessionId) {
      report("closed"); // old identity, captured at push time
      active = false;
      blockedCount = 0;
      sessionId = current;
      repo = resolveRepoName(ctx?.cwd);
      report("idle");
    }
  }

  function nextSeq(sid: string): number {
    // A restarted process must not replay old seq numbers, so the clock floor keeps them strictly increasing.
    const next = Math.max((seqBySession.get(sid) ?? 0) + 1, nowMs() * 1000);
    seqBySession.set(sid, next);
    return next;
  }

  function stopHeartbeat(): void {
    if (heartbeatTimer !== undefined) {
      clearIntervalFn(heartbeatTimer);
      heartbeatTimer = undefined;
    }
  }

  function syncHeartbeat(): void {
    const beating = lastState !== "closed";
    if (beating && heartbeatTimer === undefined) {
      heartbeatTimer = setIntervalFn(() => report(lastState, true), heartbeatMs);
    } else if (!beating && heartbeatTimer !== undefined) {
      stopHeartbeat();
    }
  }

  function report(state: AgentState, heartbeat = false): void {
    if (!sessionId || !repo) return;
    if (heartbeat) {
      const tail = queue[queue.length - 1];
      // Same-session same-state heartbeat already queued → refresh it, never stack.
      if (tail && tail.heartbeat && tail.sessionId === sessionId && tail.state === state) return;
    }
    queue.push({ repo, sessionId, state, seq: nextSeq(sessionId), heartbeat });
    lastState = state;
    syncHeartbeat();
    drain();
  }

  function drain(): void {
    if (inFlight) return;
    inFlight = true;
    draining = (async () => {
      while (queue.length) {
        const item = queue.shift();
        await post(item);
      }
      inFlight = false;
    })();
  }

  async function post(item: QueuedReport): Promise<void> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    timer.unref?.();
    try {
      const res = await fetchFn(stateUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repo: item.repo,
          sessionId: item.sessionId,
          state: item.state,
          seq: item.seq,
          app: "omp",
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        console.warn(`win-ntf ${stateUrl}: HTTP ${res.status}`);
      }
    } catch (err) {
      console.warn(`win-ntf ${stateUrl}: ${err?.message ?? String(err)}`);
    } finally {
      clearTimeout(timer);
    }
  }

  function handle(event: TrackerEvent, ctx: TrackerCtx): void | Promise<void> {
    if (ctx?.hasUI !== true || process.env.OMPCODE === "1") return;
    switch (event?.type) {
      case "session_start":
        updateIdentity(ctx);
        report("idle");
        return;
      case "session_switch":
      case "session_branch":
        report("closed"); // old session, with the old identity captured at push time
        active = false;
        blockedCount = 0;
        updateIdentity(ctx);
        report("idle"); // new session
        return;
      case "session_shutdown":
        report("closed");
        active = false;
        return draining;
      default:
        syncIdentity(ctx);
        break;
    }
    switch (event?.type) {
      case "agent_start":
      case "turn_start":
        active = true;
        if (blockedCount === 0) report("working");
        return;
      case "tool_execution_start":
        if (event.toolName !== "ask") return;
        blockedCount += 1;
        report("blocked");
        return;
      case "tool_execution_end":
        if (event.toolName !== "ask") return;
        blockedCount = Math.max(0, blockedCount - 1);
        if (blockedCount === 0 && active) report("working");
        return;
      case "tool_approval_requested":
      case "plan_review_requested":
        blockedCount += 1;
        report("blocked");
        return;
      case "tool_approval_resolved":
      case "plan_review_resolved":
        blockedCount = Math.max(0, blockedCount - 1);
        if (blockedCount === 0 && active) report("working");
        return;
      case "auto_retry_start":
        return; // stays working
      case "auto_retry_end":
        if (event.success === false) report("error");
        return; // success keeps working until the next settle
      case "agent_end":
        if (event.willContinue === true || event.awaitingAsyncWork === true) return; // keep working
        active = false;
        report(endedWithError(event) ? "error" : "done");
        return;
    }
  }

  // flush resolves when the queue drains; it says nothing about HTTP success.
  return { handle, flush: () => draining };
}

export default function (pi: ExtensionApi): void {
  const tracker = createWinNtfTracker();
  const forward = (event: TrackerEvent, ctx: TrackerCtx) => {
    return tracker.handle(event, ctx);
  };
  pi.on("session_start", forward);
  pi.on("agent_start", forward);
  pi.on("turn_start", forward);
  pi.on("tool_execution_start", forward);
  pi.on("tool_execution_end", forward);
  pi.on("tool_approval_requested", forward);
  pi.on("tool_approval_resolved", forward);
  pi.on("plan_review_requested", forward);
  pi.on("plan_review_resolved", forward);
  pi.on("auto_retry_start", forward);
  pi.on("auto_retry_end", forward);
  pi.on("agent_end", forward);
  pi.on("session_switch", forward);
  pi.on("session_branch", forward);
  pi.on("session_shutdown", forward);
}
