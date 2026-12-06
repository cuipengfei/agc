import { spawn } from "node:child_process";
import fs from "node:fs";
import { mkdir, rename, unlink } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

interface CpuSnapshot {
  busy: number;
  total: number;
}

interface StatusPayload {
  instances?: { headerSnapshot?: { premiumUsage?: { used?: number; total?: number } } }[];
  totalNanoAiuSinceStart?: number;
}

export interface QuotaWindow {
  pct: number | null;
  status?: string;
  resetAt: number; // unix ms, <= 0 means inactive
}

export interface AgyQuotaCache {
  fetchedAt: number;
  gemini: { fiveHour: QuotaWindow; weekly: QuotaWindow };
  claude: { fiveHour: QuotaWindow; weekly: QuotaWindow };
}

const AGY_TTL_MS = 180_000; // 3 minutes
const AGY_STALE_MS = 900_000; // 15 minutes
const AGY_LOCK_STALE_MS = 90_000; // 90 seconds
const AGY_CMD_TIMEOUT_MS = 45_000; // 45 seconds (agy usage can take 15-30s)
const AGY_FAIL_BACKOFF_MS = 30_000; // 30 seconds after failure
const LOW_PCT_THRESHOLD = 20;

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function runtimeDir(): string {
  return join(
    process.env.XDG_RUNTIME_DIR || join(tmpdir(), `herdr-${process.getuid!()}`),
    "herdr-sys-status",
  );
}

function readCpuSnapshot(): CpuSnapshot {
  const line = fs.readFileSync("/proc/stat", "utf8").split("\n", 1)[0];
  const [name, user, nice, system, idle, iowait, irq, softirq, steal] = line.trim().split(/\s+/);
  const busy = Number(user) + Number(nice) + Number(system) + Number(irq) + Number(softirq) + Number(steal);
  const total = busy + Number(idle) + Number(iowait);
  if (name !== "cpu" || !Number.isFinite(total)) throw new Error("invalid /proc/stat CPU counters");
  return { busy, total };
}

export function formatUsage(payload: StatusPayload, now = new Date()): string {
  const nano = payload.totalNanoAiuSinceStart;
  if (typeof nano !== "number" || !Number.isFinite(nano) || nano < 0) {
    throw new Error("invalid cumulative usage");
  }
  const instances = payload.instances;
  let left = "--";
  if (Array.isArray(instances) && instances.length > 0) {
    let used = 0;
    let cap = 0;
    let complete = true;
    for (const instance of instances) {
      const usage = instance?.headerSnapshot?.premiumUsage;
      if (
        typeof usage?.used !== "number" ||
        !Number.isFinite(usage.used) ||
        usage.used < 0 ||
        typeof usage?.total !== "number" ||
        !Number.isFinite(usage.total) ||
        usage.total < 0
      ) {
        complete = false;
        break;
      }
      used += usage.used;
      cap += usage.total;
    }
    if (complete) {
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      let workdays = 0;
      for (let day = now.getDate(); day <= lastDay; day++) {
        const weekday = new Date(now.getFullYear(), now.getMonth(), day).getDay();
        if (weekday !== 0 && weekday !== 6) workdays++;
      }
      left = dollars.format((Math.max(0, cap - used) * 0.01) / Math.max(1, workdays));
    }
  }
  return `󰈸 ${dollars.format(nano / 100_000_000_000)}/${left}`;
}

function parseResetMs(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    const iso = Date.parse(trimmed);
    return Number.isFinite(iso) && iso > 0 ? iso : 0;
  }
  // Fallback for TTY format like "2026-12-06 23:00 CST" (local time)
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

export function parseAgyUsage(output: string): AgyQuotaCache | null {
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

function formatWindowValue(win: QuotaWindow, kind: "5h" | "7d"): string {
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

export function formatAgyQuota(cache: AgyQuotaCache | null, nowMs = Date.now()): string {
  if (!cache) return "✦ -- ✳ --";
  const staleMark = nowMs - cache.fetchedAt > AGY_STALE_MS ? "?" : "";
  const g = `✦ ${formatWindowValue(cache.gemini.fiveHour, "5h")} ${formatWindowValue(cache.gemini.weekly, "7d")}`;
  const c = `✳ ${formatWindowValue(cache.claude.fiveHour, "5h")} ${formatWindowValue(cache.claude.weekly, "7d")}`;
  return `${g} ${c}${staleMark}`;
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

async function refreshAgyQuotaNow(): Promise<void> {
  const dir = runtimeDir();
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const cachePath = join(dir, "agy-quota.json");
  const lockPath = join(dir, "agy-quota.lock");
  const failPath = join(dir, "agy-quota.fail");
  const myPid = String(process.pid);
  try {
    fs.writeFileSync(lockPath, myPid, { mode: 0o600 });
  } catch {
    // ignore
  }
  let ok = false;
  try {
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
    // keep previous cache on error
  } finally {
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

async function readAgyQuotaAndMaybeTriggerRefresh(dir: string): Promise<AgyQuotaCache | null> {
  const cachePath = join(dir, "agy-quota.json");
  const lockPath = join(dir, "agy-quota.lock");
  const failPath = join(dir, "agy-quota.fail");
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

  const needsRefresh = !cached || Date.now() - cached.fetchedAt >= AGY_TTL_MS;
  if (needsRefresh && !isLockActive(lockPath) && !isInFailBackoff(failPath)) {
    try {
      const child = spawn(process.execPath, [import.meta.path, "--refresh-agy"], {
        detached: true,
        stdio: "ignore",
      });
      if (child.pid) {
        fs.writeFileSync(lockPath, String(child.pid), { mode: 0o600 });
      }
      child.unref();
    } catch {
      // ignore spawn errors
    }
  }

  return cached;
}

export async function collectStatus() {
  const directory = runtimeDir();
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const cache = Bun.file(join(directory, "cpu.json"));
  let current = readCpuSnapshot();
  let previous: CpuSnapshot = current;
  if (await cache.exists()) {
    try {
      const parsed = (await cache.json()) as Partial<CpuSnapshot>;
      if (typeof parsed.busy === "number" && Number.isFinite(parsed.busy) && typeof parsed.total === "number" && Number.isFinite(parsed.total)) {
        previous = { busy: parsed.busy, total: parsed.total };
      }
    } catch {
      // ignore corrupted cpu.json and re-sample below
    }
  }
  if (current.total - previous.total < 5 || current.busy < previous.busy) {
    previous = current;
    await Bun.sleep(100);
    current = readCpuSnapshot();
  }
  const elapsed = current.total - previous.total;
  const cpu = elapsed > 0 ? Math.round(((current.busy - previous.busy) * 100) / elapsed) : 0;
  const temporary = `${cache.name}.${process.pid}.tmp`;
  await Bun.write(temporary, JSON.stringify(current));
  await rename(temporary, cache.name!);

  const meminfo = fs.readFileSync("/proc/meminfo", "utf8");
  const total = Number(/^MemTotal:\s+(\d+)/m.exec(meminfo)?.[1]);
  const available = Number(/^MemAvailable:\s+(\d+)/m.exec(meminfo)?.[1]);
  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(available)) {
    throw new Error("invalid /proc/meminfo memory counters");
  }
  const used = Math.max(0, total - available);
  const ram = `${(used / 1048576).toFixed(1)}/${(total / 1048576).toFixed(0)}G`;

  let usage = "󰈸 --/--";
  try {
    const response = await fetch("http://127.0.0.1:4139/api/status", { signal: AbortSignal.timeout(3_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    usage = formatUsage(await response.json());
  } catch {
    // 额度接口不可用时仍显示本机 CPU、RAM 与 AGY 缓存。
  }

  const agyQuota = await readAgyQuotaAndMaybeTriggerRefresh(directory);
  const agy = formatAgyQuota(agyQuota);

  return `${usage} · ${agy} · 󰍛 ${cpu}% · 󰘚 ${ram}`;
}

if (import.meta.main) {
  if (process.argv.includes("--refresh-agy")) {
    await refreshAgyQuotaNow();
  } else {
    console.log(await collectStatus());
  }
}
