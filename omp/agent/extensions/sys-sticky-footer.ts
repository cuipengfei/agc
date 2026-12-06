import fs from "node:fs";
import { mkdir, rename, unlink } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

const STATUS_URL = "http://127.0.0.1:4139/api/status";
const POLL_MS = 5_000;
const STATUS_KEY = "sys-sticky-footer";
const AGY_TTL_MS = 180_000; // 3 minutes
const AGY_STALE_MS = 900_000; // 15 minutes
const AGY_LOCK_STALE_MS = 90_000; // 90 seconds
const AGY_CMD_TIMEOUT_MS = 45_000; // 45 seconds
const AGY_FAIL_BACKOFF_MS = 30_000; // 30 seconds
const LOW_PCT_THRESHOLD = 20;

interface StickyInstance {
  headerSnapshot?: {
    premiumUsage?: {
      used?: number;
      total?: number;
    };
  };
}

interface StickyStatusPayload {
  instances?: StickyInstance[];
  totalNanoAiuSinceStart?: number;
}

interface QuotaWindow {
  pct: number | null;
  status?: string;
  resetAt: number;
}

interface AgyQuotaCache {
  fetchedAt: number;
  gemini: { fiveHour: QuotaWindow; weekly: QuotaWindow };
  claude: { fiveHour: QuotaWindow; weekly: QuotaWindow };
}

let prevCpuBusy = 0;
let prevCpuTotal = 0;
let agyRefreshInFlight = false;

function runtimeDir(): string {
  return join(
    process.env.XDG_RUNTIME_DIR || join(tmpdir(), `herdr-${process.getuid!()}`),
    "herdr-sys-status",
  );
}

function readCpuSnapshot(): { busy: number; total: number } {
  const stat = fs.readFileSync("/proc/stat", "utf8");
  const line = stat.split("\n").find((l) => l.startsWith("cpu "));
  if (!line) return { busy: 0, total: 0 };
  const parts = line.trim().split(/\s+/).slice(1).map(Number);
  const user = parts[0] || 0;
  const nice = parts[1] || 0;
  const system = parts[2] || 0;
  const idle = parts[3] || 0;
  const iowait = parts[4] || 0;
  const irq = parts[5] || 0;
  const softirq = parts[6] || 0;
  const steal = parts[7] || 0;
  const busy = user + nice + system + irq + softirq + steal;
  const total = busy + idle + iowait;
  return { busy, total };
}

async function readCpuRamText(): Promise<{ cpuPct: number; ramPct: number; ramText: string }> {
  let cur = readCpuSnapshot();
  let dBusy = cur.busy - prevCpuBusy;
  let dTotal = cur.total - prevCpuTotal;
  if (dTotal < 5) {
    const { promise, resolve } = Promise.withResolvers<void>();
    setTimeout(resolve, 100);
    await promise;
    cur = readCpuSnapshot();
    dBusy = cur.busy - prevCpuBusy;
    dTotal = cur.total - prevCpuTotal;
  }
  prevCpuBusy = cur.busy;
  prevCpuTotal = cur.total;
  const cpuPct = dTotal > 0 && dBusy >= 0 ? Math.round((dBusy * 100) / dTotal) : 0;

  const meminfo = fs.readFileSync("/proc/meminfo", "utf8");
  let memTotalKb = 0;
  let memAvailKb = 0;
  for (const line of meminfo.split("\n")) {
    if (line.startsWith("MemTotal:")) {
      memTotalKb = parseInt(line.replace(/\D+/g, ""), 10) || 0;
    } else if (line.startsWith("MemAvailable:")) {
      memAvailKb = parseInt(line.replace(/\D+/g, ""), 10) || 0;
    }
  }
  const usedKb = Math.max(0, memTotalKb - memAvailKb);
  const ramPct = memTotalKb > 0 ? Math.trunc((usedKb * 100) / memTotalKb) : 0;
  const usedGb = (usedKb / 1048576).toFixed(1);
  const totalGb = (memTotalKb / 1048576).toFixed(0);
  return {
    cpuPct,
    ramPct,
    ramText: `${usedGb}/${totalGb}G`,
  };
}

function fmtUsd(n: number): string {
  return (
    "$" +
    Number(n).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function computePipMetrics(payload: StickyStatusPayload): {
  todayLeft: string;
  todayUsed: string;
  leftVal: number | null;
  usedVal: number;
} {
  const instances = Array.isArray(payload.instances) ? payload.instances : [];
  const reporting = instances.filter((i) => {
    const u = i?.headerSnapshot?.premiumUsage;
    return u && Number.isFinite(Number(u.used)) && Number.isFinite(Number(u.total));
  });
  const quotaComplete = instances.length > 0 && reporting.length === instances.length;
  const totalUsedCredits = reporting.reduce(
    (s, i) => s + Number(i.headerSnapshot!.premiumUsage!.used),
    0,
  );
  const totalCapCredits = reporting.reduce(
    (s, i) => s + Number(i.headerSnapshot!.premiumUsage!.total),
    0,
  );
  const totalUsedUsd = totalUsedCredits * 0.01;
  const totalCapUsd = totalCapCredits * 0.01;
  const histUsd = Number(payload.totalNanoAiuSinceStart || 0) / 100_000_000_000;

  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  let workdaysLeft = 0;
  for (let d = now.getDate(); d <= lastDay; d++) {
    const dow = new Date(now.getFullYear(), now.getMonth(), d).getDay();
    if (dow !== 0 && dow !== 6) workdaysLeft++;
  }
  workdaysLeft = Math.max(workdaysLeft, 1);

  const todayBudgetUsd = quotaComplete
    ? Math.max(0, totalCapUsd - totalUsedUsd) / workdaysLeft
    : null;
  const todayUsedUsd = histUsd;

  return {
    todayLeft: todayBudgetUsd === null ? "--" : fmtUsd(todayBudgetUsd),
    todayUsed: fmtUsd(todayUsedUsd),
    leftVal: todayBudgetUsd,
    usedVal: todayUsedUsd,
  };
}

function parseResetMs(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    const iso = Date.parse(trimmed);
    return Number.isFinite(iso) && iso > 0 ? iso : 0;
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/.exec(trimmed);
  if (!m) return 0;
  const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]));
  const ms = dt.getTime();
  return Number.isFinite(ms) && ms > 86_400_000 ? ms : 0;
}

function parseWindowEntry(valRaw: string, resetRaw: string): QuotaWindow | null {
  const val = valRaw.trim();
  if (!val) return null;
  const pctMatch = /^(\d+)%$/.exec(val);
  if (pctMatch) {
    return { pct: Number(pctMatch[1]), resetAt: parseResetMs(resetRaw) };
  }
  return { pct: null, status: val.toLowerCase(), resetAt: parseResetMs(resetRaw) };
}

function parseAgyUsage(output: string): AgyQuotaCache | null {
  let g5h: QuotaWindow | null = null;
  let g7d: QuotaWindow | null = null;
  let c5h: QuotaWindow | null = null;
  let c7d: QuotaWindow | null = null;

  for (const rawLine of output.split("\n")) {
    const cleaned = rawLine.replace(/\r$/, "");
    if (!cleaned.trim()) continue;

    let family = "";
    let windowKind = "";
    let valStr = "";
    let resetStr = "";

    if (cleaned.includes("\t")) {
      const cols = cleaned.split("\t");
      if (cols.length < 3) continue;
      family = cols[0].trim();
      const labelMatch = /^(Weekly|Five Hour) Limit Remaining$/i.exec(cols[1].trim());
      if (!labelMatch) continue;
      windowKind = labelMatch[1];
      valStr = cols[2].trim();
      resetStr = (cols[3] ?? "").trim();
    } else {
      const m =
        /^(Gemini Models|Claude and GPT models)\s+(Weekly|Five Hour) Limit Remaining\s+(\d+%|[a-zA-Z_-]+)(?:\s+(.+))?$/i.exec(
          cleaned.trim(),
        );
      if (!m) continue;
      [, family, windowKind, valStr, resetStr = ""] = m;
    }

    const famLower = family.toLowerCase();
    const isGemini = famLower === "gemini models";
    const isClaude = famLower === "claude and gpt models";
    if (!isGemini && !isClaude) continue;

    const win = parseWindowEntry(valStr, resetStr);
    if (!win) continue;
    const isWeekly = windowKind.toLowerCase() === "weekly";
    if (isGemini) {
      if (isWeekly) g7d = win;
      else g5h = win;
    } else {
      if (isWeekly) c7d = win;
      else c5h = win;
    }
  }

  if (!g5h && !g7d && !c5h && !c7d) return null;
  const missing: QuotaWindow = { pct: null, status: "--", resetAt: 0 };
  return {
    fetchedAt: Date.now(),
    gemini: { fiveHour: g5h ?? missing, weekly: g7d ?? missing },
    claude: { fiveHour: c5h ?? missing, weekly: c7d ?? missing },
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatWindowText(win: QuotaWindow, kind: "5h" | "7d"): string {
  if (win.pct === null) {
    const label = win.status === "disabled" ? "off" : (win.status ?? "--");
    return `${kind}:${label}`;
  }
  let out = `${kind}:${win.pct}`;
  if (win.pct <= LOW_PCT_THRESHOLD && win.resetAt > 0) {
    const d = new Date(win.resetAt);
    const suffix =
      kind === "5h"
        ? `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
        : `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    out += `(${suffix})`;
  }
  return out;
}

function quotaColor(pct: number | null): "success" | "warning" | "error" | "muted" {
  if (pct === null) return "muted";
  if (pct <= LOW_PCT_THRESHOLD) return "error";
  if (pct <= 40) return "warning";
  return "success";
}

function isPidAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 1) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err: unknown) {
    return (err as NodeJS.ErrnoException)?.code === "EPERM";
  }
}

function isLockActive(lockPath: string): boolean {
  try {
    const st = fs.statSync(lockPath);
    if (Date.now() - st.mtimeMs >= AGY_LOCK_STALE_MS) return false;
    const pid = Number(fs.readFileSync(lockPath, "utf8").trim());
    return isPidAlive(pid);
  } catch {
    return false;
  }
}

function isInFailBackoff(failPath: string): boolean {
  try {
    const st = fs.statSync(failPath);
    return Date.now() - st.mtimeMs < AGY_FAIL_BACKOFF_MS;
  } catch {
    return false;
  }
}

async function triggerAgyRefreshBackground(dir: string): Promise<void> {
  if (agyRefreshInFlight) return;
  const cachePath = join(dir, "agy-quota.json");
  const lockPath = join(dir, "agy-quota.lock");
  const failPath = join(dir, "agy-quota.fail");
  if (isLockActive(lockPath) || isInFailBackoff(failPath)) return;

  agyRefreshInFlight = true;
  const myPid = String(process.pid);
  let ok = false;
  try {
    await mkdir(dir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(lockPath, myPid, { mode: 0o600 });
    const agyBin = Bun.which("agy") ?? join(homedir(), ".local/bin/agy");
    const proc = Bun.spawn([agyBin, "usage"], {
      stdout: "pipe",
      stderr: "ignore",
      stdin: "ignore",
    });
    const timer = setTimeout(() => {
      try {
        proc.kill("SIGKILL");
      } catch {
        // ignore
      }
    }, AGY_CMD_TIMEOUT_MS);
    const stdout = await new Response(proc.stdout).text();
    const exitCode = await proc.exited;
    clearTimeout(timer);
    if (exitCode !== 0) return;
    const parsed = parseAgyUsage(stdout);
    if (!parsed) return;
    const tmp = `${cachePath}.${process.pid}.tmp`;
    await Bun.write(tmp, JSON.stringify(parsed));
    await rename(tmp, cachePath);
    await unlink(failPath).catch(() => {});
    ok = true;
  } catch {
    // keep existing cache
  } finally {
    agyRefreshInFlight = false;
    if (!ok) {
      try {
        fs.writeFileSync(failPath, String(Date.now()), { mode: 0o600 });
      } catch {
        // ignore
      }
    }
    try {
      if (fs.readFileSync(lockPath, "utf8").trim() === myPid) {
        await unlink(lockPath).catch(() => {});
      }
    } catch {
      // ignore
    }
  }
}

async function readAgyQuota(): Promise<AgyQuotaCache | null> {
  const dir = runtimeDir();
  const cachePath = join(dir, "agy-quota.json");
  let cached: AgyQuotaCache | null = null;
  try {
    const file = Bun.file(cachePath);
    if (await file.exists()) {
      const data = (await file.json()) as AgyQuotaCache;
      if (
        typeof data?.fetchedAt === "number" &&
        data?.gemini?.fiveHour &&
        data?.gemini?.weekly &&
        data?.claude?.fiveHour &&
        data?.claude?.weekly
      ) {
        cached = data;
      }
    }
  } catch {
    cached = null;
  }

  if (!cached || Date.now() - cached.fetchedAt >= AGY_TTL_MS) {
    void triggerAgyRefreshBackground(dir);
  }
  return cached;
}

export default function sysStickyFooter(pi: ExtensionAPI) {
  let activeFlashTimer: Timer | undefined;
  let activePollTimer: Timer | undefined;

  pi.on("session_start", (_event, ctx) => {
    if (!ctx.hasUI) return;
    if (activePollTimer !== undefined) {
      ctx.clearTimer(activePollTimer);
      activePollTimer = undefined;
    }
    if (activeFlashTimer !== undefined) {
      ctx.clearTimer(activeFlashTimer);
      activeFlashTimer = undefined;
    }

    const initCpu = readCpuSnapshot();
    prevCpuBusy = initCpu.busy;
    prevCpuTotal = initCpu.total;

    type FlashKey = "left" | "used" | "g5h" | "g7d" | "c5h" | "c7d" | "cpu" | "ram";
    type Metric = { text: string; color: "success" | "warning" | "error" | "muted" };
    const FLASH_PHASES = 8;
    const FLASH_MS = 250;
    const lastText: Partial<Record<FlashKey, string>> = {};
    const latest: Partial<Record<FlashKey, Metric>> = {};
    const flashTicks = new Map<FlashKey, number>();
    let agyStale = false;

    function renderLine(highlighted: ReadonlySet<FlashKey>): string {
      const theme = ctx.ui.theme;
      const styled = (key: FlashKey) => {
        const metric = latest[key]!;
        const value = theme.bold(theme.fg(metric.color, metric.text));
        return highlighted.has(key) ? theme.bg("selectedBg", value) : value;
      };

      const budgetPart =
        latest.used && latest.left
          ? `${theme.fg("muted", "󰈸")} ${styled("used")}${theme.fg("muted", "/")}${styled("left")}`
          : theme.fg("muted", "󰈸 --/--");

      const agyPart =
        latest.g5h && latest.g7d && latest.c5h && latest.c7d
          ? `${theme.fg("muted", "✦")} ${styled("g5h")} ${styled("g7d")} ` +
            `${theme.fg("muted", "✳")} ${styled("c5h")} ${styled("c7d")}` +
            (agyStale ? theme.fg("warning", "?") : "")
          : theme.fg("muted", "✦ -- ✳ --");

      const sysPart =
        `${theme.fg("muted", "󰍛")} ${styled("cpu")}` +
        ` ${theme.fg("muted", "󰘚")} ${styled("ram")}`;

      return `${budgetPart} ${theme.fg("muted", "·")} ${agyPart} ${theme.fg("muted", "·")} ${sysPart}`;
    }

    function paint() {
      const highlighted = new Set<FlashKey>();
      for (const [key, ticks] of flashTicks) {
        if (ticks % 2 === 0) highlighted.add(key);
      }
      ctx.ui.setStatus(STATUS_KEY, renderLine(highlighted));
    }

    function ensureFlashTimer() {
      if (activeFlashTimer || flashTicks.size === 0) return;
      activeFlashTimer = ctx.setInterval(() => {
        for (const [key, ticks] of flashTicks) {
          if (ticks <= 1) flashTicks.delete(key);
          else flashTicks.set(key, ticks - 1);
        }
        if (flashTicks.size === 0 && activeFlashTimer !== undefined) {
          ctx.clearTimer(activeFlashTimer);
          activeFlashTimer = undefined;
        }
        paint();
      }, FLASH_MS);
    }

    function track(key: FlashKey, metric: Metric) {
      if (lastText[key] !== undefined && lastText[key] !== metric.text) {
        flashTicks.set(key, FLASH_PHASES);
      }
      lastText[key] = metric.text;
      latest[key] = metric;
    }

    async function refresh() {
      const { cpuPct, ramPct, ramText } = await readCpuRamText();
      track("cpu", {
        text: `${cpuPct}%`,
        color: cpuPct >= 85 ? "error" : cpuPct >= 60 ? "warning" : "success",
      });
      track("ram", {
        text: ramText,
        color: ramPct >= 85 ? "error" : ramPct >= 70 ? "warning" : "success",
      });

      try {
        const res = await fetch(STATUS_URL, { signal: AbortSignal.timeout(3_000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = (await res.json()) as StickyStatusPayload;
        const { todayLeft, todayUsed, leftVal, usedVal } = computePipMetrics(payload);

        let usedColor: "success" | "warning" | "error" = "success";
        if (leftVal !== null && leftVal > 0) {
          if (usedVal > leftVal) usedColor = "error";
          else if (usedVal >= leftVal * 0.8) usedColor = "warning";
        }
        track("left", { text: todayLeft, color: "success" });
        track("used", { text: todayUsed, color: usedColor });
      } catch {
        delete latest.left;
        delete latest.used;
      }

      const agy = await readAgyQuota();
      if (agy) {
        agyStale = Date.now() - agy.fetchedAt > AGY_STALE_MS;
        track("g5h", {
          text: formatWindowText(agy.gemini.fiveHour, "5h"),
          color: quotaColor(agy.gemini.fiveHour.pct),
        });
        track("g7d", {
          text: formatWindowText(agy.gemini.weekly, "7d"),
          color: quotaColor(agy.gemini.weekly.pct),
        });
        track("c5h", {
          text: formatWindowText(agy.claude.fiveHour, "5h"),
          color: quotaColor(agy.claude.fiveHour.pct),
        });
        track("c7d", {
          text: formatWindowText(agy.claude.weekly, "7d"),
          color: quotaColor(agy.claude.weekly.pct),
        });
      } else {
        agyStale = false;
        delete latest.g5h;
        delete latest.g7d;
        delete latest.c5h;
        delete latest.c7d;
      }

      ensureFlashTimer();
      paint();
    }

    void refresh();
    activePollTimer = ctx.setInterval(refresh, POLL_MS);
  });

  pi.on("session_shutdown", (_event, ctx) => {
    if (activePollTimer !== undefined) {
      ctx.clearTimer(activePollTimer);
      activePollTimer = undefined;
    }
    if (activeFlashTimer !== undefined) {
      ctx.clearTimer(activeFlashTimer);
      activeFlashTimer = undefined;
    }
    if (!ctx.hasUI) return;
    ctx.ui.setStatus(STATUS_KEY, undefined);
  });
}
