import { accessSync, chmodSync, constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { available, compareVersions, downloadReleaseArchive, fail, home, lines, run } from "./runtime.js";
import { record } from "./summary.js";

const ternVersionPattern = /^tern\s+(\d+\.\d+\.\d+(?:[-+][\w.-]+)?)(?:\s+\(([0-9a-f]+)\))?/m;
const ternReleaseKeys = `-----BEGIN PUBLIC KEY-----
MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEA2TicY6aI2WCeyXRkWzQi
GpiMU4R7kFR0bF2oj1zlZaG8zlftHHxmlAuJix+AUsalrkBKrJhmsjI3nr1c9aWb
vVhDJsiSh7z9u3BEoiGjgqFOp9XwkcCjKeG8MkkoMlWXLEsAk0XqeI3U+7j1CU+0
nKabtTHUM1yF/gh2MAOW1p/4Gi1JH+GaB+RR6u0WfxRDxvdNNlgeZ6GW/xGDn/9N
eEzFcf6ZH40E4NYrlxDsQrxJvX3Q6pwA47MH1k0cbzOMWp5JK/UC6wDDPtZoCgkS
KM3+qMdfOJS5J0CoALTRm4caW5iecqPB/CA+aTY+MM9iRGvcWbWndcUZnMr9Ux+1
K94E5/tVkTnCsPUwaYHEpB2tsXjfqLldV4XTeEzI1RXt0xf7cgdmDOyvze49ub6Q
DpC9u9oPwOa+sAeydeYpBuFPC9PL53xMtmrsfYCTo0OgJJaDdNxM1tLPf4BPxGoQ
c6riTAkyoC9llu8ohDNiAp5oZsvM+cAk/3QK/ZsLUD97AgMBAAE=
-----END PUBLIC KEY-----`;

function ternVersion(command) {
  const result = run(command, ["--version"]);
  return result.code === 0 ? result.stdout.match(ternVersionPattern)?.[1] ?? null : null;
}

function ternCurl(url, outputPath = null) {
  const args = ["-fsSL", "--retry", "2", "--retry-delay", "1", "--max-time", "30"];
  if (outputPath) args.push("--output", outputPath);
  args.push(url);
  return run("curl", args, { timeout: 45_000 });
}

function ternRelease() {
  const response = ternCurl("https://build.stencil.so/api/products/tern/latest/linux-x86_64?channel=stable");
  if (response.code) {
    lines(response.output);
    fail(`  FAILED tern latest version check (rc=${response.code})`);
    return null;
  }
  let data;
  try { data = JSON.parse(response.stdout); } catch {
    fail("  FAILED tern latest version check (invalid JSON)");
    return null;
  }
  const version = data.build?.version;
  const assetName = data.file?.name;
  const size = data.file?.size;
  const sha256 = data.file?.sha256;
  const url = data.download ?? data.file?.download;
  const expectedAsset = `Tern-${version}-linux-x86_64.tar.gz`;
  if (
    typeof version !== "string" || !/^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/.test(version)
    || assetName !== expectedAsset
    || typeof size !== "number" || !Number.isInteger(size) || size <= 0
    || typeof sha256 !== "string" || !/^[a-f0-9]{64}$/.test(sha256)
    || typeof url !== "string" || !url.startsWith("https://")
  ) {
    fail("  FAILED tern latest version check (unexpected release metadata)");
    return null;
  }
  return { version, assetName, size, sha256, url };
}

function ternVerifyManifest(version, assetName, dir) {
  const manifestPath = join(dir, "manifest.txt");
  const sigPath = join(dir, "manifest.sig");
  const manifestRes = ternCurl(`https://build.stencil.so/web/tern/${version}/tern-build-manifest.txt`, manifestPath);
  if (manifestRes.code) {
    lines(manifestRes.output);
    fail(`  FAILED tern manifest download (rc=${manifestRes.code})`);
    return null;
  }
  const sigRes = ternCurl(`https://build.stencil.so/web/tern/${version}/tern-build-manifest.txt.sig`, sigPath);
  if (sigRes.code) {
    lines(sigRes.output);
    fail(`  FAILED tern manifest signature download (rc=${sigRes.code})`);
    return null;
  }
  const manifestText = readFileSync(manifestPath, "utf8");
  const messagePath = join(dir, "manifest.msg");
  writeFileSync(messagePath, `stencil.build-manifest.v1\n${manifestText}`);
  const keysSource = process.env.UV_BUN_TERN_PUBKEY_FILE
    ? readFileSync(process.env.UV_BUN_TERN_PUBKEY_FILE, "utf8")
    : ternReleaseKeys;
  const pems = keysSource.match(/-----BEGIN PUBLIC KEY-----[\s\S]*?-----END PUBLIC KEY-----/g) ?? [];
  let verified = false;
  for (const [index, pem] of pems.entries()) {
    const keyPath = join(dir, `key${index + 1}.pem`);
    writeFileSync(keyPath, `${pem}\n`);
    if (run("openssl", ["dgst", "-sha256", "-verify", keyPath, "-signature", sigPath, messagePath]).code === 0) {
      verified = true;
      break;
    }
  }
  if (!verified) {
    fail("  FAILED tern manifest signature verification");
    return null;
  }
  const rows = manifestText.split(/\r?\n/);
  if (!rows.includes(`version ${version}`)) {
    fail(`  FAILED tern manifest version check (expected version ${version})`);
    return null;
  }
  for (const row of rows) {
    const parts = row.trim().split(/\s+/);
    if (parts[0] === "file" && parts[3] === "linux-x86_64" && parts[4] === assetName) {
      const size = Number(parts[2]);
      if (/^[a-f0-9]{64}$/.test(parts[1] ?? "") && Number.isInteger(size) && size > 0) {
        return { sha256: parts[1], size };
      }
    }
  }
  fail(`  FAILED tern manifest entry lookup (${assetName} not found)`);
  return null;
}

function ternDownloadAndVerify(release, dir) {
  console.log("  verifying signed manifest and downloading official release...");
  const manifest = ternVerifyManifest(release.version, release.assetName, dir);
  if (!manifest) return null;
  if (manifest.sha256 !== release.sha256 || manifest.size !== release.size) {
    fail("  FAILED tern manifest/API mismatch (sha256 or size differs)");
    return null;
  }
  const archive = join(dir, release.assetName);
  const download = downloadReleaseArchive(release.url, archive);
  if (download.code) {
    lines(download.output);
    fail(`  FAILED tern release download (rc=${download.code})`);
    return null;
  }
  const actualSize = statSync(archive).size;
  if (actualSize !== manifest.size) {
    fail(`  FAILED tern release size check (expected ${manifest.size}, got ${actualSize})`);
    return null;
  }
  const checksum = run("sha256sum", [archive]);
  const actualSha = checksum.stdout.split(/\s+/)[0];
  if (checksum.code || actualSha !== manifest.sha256) {
    fail(`  FAILED tern release checksum (expected ${manifest.sha256}, got ${actualSha || "unavailable"})`);
    return null;
  }
  const unpacked = run("tar", ["-xzf", archive, "-C", dir, "tern/tern"]);
  if (unpacked.code) {
    lines(unpacked.output);
    fail(`  FAILED tern archive extraction (rc=${unpacked.code})`);
    return null;
  }
  const staged = join(dir, "tern", "tern");
  if (!existsSync(staged)) {
    fail("  FAILED tern install (archive does not contain tern/tern)");
    return null;
  }
  const stagedVersion = ternVersion(staged);
  if (stagedVersion !== release.version) {
    fail(`  FAILED tern candidate version check (expected ${release.version}, got ${stagedVersion || "unavailable"})`);
    return null;
  }
  const libs = run("ldd", [staged]);
  if (libs.code || /not found/i.test(libs.output)) {
    lines(libs.output);
    fail("  FAILED tern candidate shared-library check (ldd)");
    return null;
  }
  return staged;
}

function ternExtractBlockIds(jsonText) {
  let data;
  try { data = JSON.parse(jsonText); } catch { return null; }
  const ids = new Set();
  for (const session of data.sessions ?? []) {
    for (const tab of session.tabs ?? []) {
      for (const block of tab.blocks ?? []) {
        if (block?.id !== undefined && block?.id !== null) ids.add(String(block.id));
      }
    }
    for (const block of session.parked ?? []) {
      if (block?.id !== undefined && block?.id !== null) ids.add(String(block.id));
    }
  }
  for (const block of data.detached ?? []) {
    if (block?.id !== undefined && block?.id !== null) ids.add(String(block.id));
  }
  return ids;
}

function ternUnitInfo(unit) {
  const active = run("systemctl", ["--user", "is-active", unit]).stdout.trim() === "active";
  const show = run("systemctl", ["--user", "show", unit, "-p", "MainPID", "-p", "ExecStart", "--no-pager"]);
  const pid = Number(show.stdout.match(/^MainPID=(\d+)$/m)?.[1] ?? "0");
  const execStart = show.stdout.match(/^ExecStart=(.*)$/m)?.[1] ?? "";
  return { active, pid, execStart };
}

function ternServiceSnapshot(binaryPath) {
  if (!available("systemctl")) {
    return { daemonActive: false, webActive: false, socket: null, listen: null, beforeBlocks: null };
  }
  const daemon = ternUnitInfo("tern-daemon.service");
  const web = ternUnitInfo("tern-web.service");
  const uid = typeof process.getuid === "function" ? process.getuid() : 1000;
  const socket = daemon.execStart.match(/--socket\s+(\S+)/)?.[1]
    ?? process.env.TERN_DAEMON_SOCKET
    ?? join(process.env.XDG_RUNTIME_DIR ?? `/run/user/${uid}`, "tern/daemon.sock");
  const listen = web.execStart.match(/--listen\s+(\S+)/)?.[1] ?? "127.0.0.1:8378";
  let beforeBlocks = null;
  if (daemon.active) {
    const ls = run(binaryPath, ["ls", "--json"], { env: { ...process.env, TERN_DAEMON_SOCKET: socket }, timeout: 15_000 });
    beforeBlocks = ls.code === 0 ? ternExtractBlockIds(ls.stdout) : null;
    if (!beforeBlocks) {
      lines(ls.output);
      fail("  FAILED tern pre-upgrade pane snapshot (tern ls --json)");
      return null;
    }
  }
  return { daemonActive: daemon.active, webActive: web.active, socket, listen, beforeBlocks };
}

function ternProcMatchesBinary(pid, binaryPath) {
  if (!pid) return false;
  const exe = run("readlink", [`/proc/${pid}/exe`]).stdout.trim();
  if (exe !== realpathSync(binaryPath)) return false;
  try {
    const procStat = statSync(`/proc/${pid}/exe`);
    const binStat = statSync(binaryPath);
    if (procStat.dev !== binStat.dev || procStat.ino !== binStat.ino) return false;
  } catch {
    // In sandboxed tests without a real /proc/<pid>/exe, readlink above is authoritative.
  }
  return true;
}

function ternAtomicReplace(src, dest, mode) {
  const temp = join(dirname(dest), `.tern.uv-bun-${process.pid}-${Date.now()}`);
  try {
    copyFileSync(src, temp);
    chmodSync(temp, mode);
    renameSync(temp, dest);
  } catch (error) {
    rmSync(temp, { force: true });
    throw error;
  }
}

function ternRollback(binaryPath, backupPath, mode, snap) {
  console.log("  rolling back tern binary and services...");
  try {
    ternAtomicReplace(backupPath, binaryPath, mode);
  } catch (error) {
    fail(`  FAILED tern rollback binary restore (${error.message})`);
    return;
  }
  if (snap.daemonActive) {
    const res = run(binaryPath, ["restart", "--json"], { env: { ...process.env, TERN_DAEMON_SOCKET: snap.socket }, timeout: 30_000 });
    if (res.code) fail(`  FAILED tern daemon restart during rollback (rc=${res.code})`);
  }
  if (snap.webActive) {
    const res = run("systemctl", ["--user", "restart", "tern-web.service"], { timeout: 30_000 });
    if (res.code) fail(`  FAILED tern-web.service restart during rollback (rc=${res.code})`);
  }
}

function ternVerifyDaemon(binaryPath, snap) {
  // Hot-switch daemon in place; NEVER call systemctl restart tern-daemon.service (kills live panes).
  const restart = run(binaryPath, ["restart", "--json"], { env: { ...process.env, TERN_DAEMON_SOCKET: snap.socket }, timeout: 30_000 });
  if (restart.code) {
    lines(restart.output);
    fail(`  FAILED tern daemon hot-switch (rc=${restart.code})`);
    return false;
  }
  let missingBlocks = [];
  for (let attempt = 0; attempt < 5; attempt++) {
    if (attempt) run("sleep", ["1"]);
    const info = ternUnitInfo("tern-daemon.service");
    if (!info.active || !ternProcMatchesBinary(info.pid, binaryPath)) continue;
    const ls = run(binaryPath, ["ls", "--json"], { env: { ...process.env, TERN_DAEMON_SOCKET: snap.socket }, timeout: 15_000 });
    const afterBlocks = ls.code === 0 ? ternExtractBlockIds(ls.stdout) : null;
    if (!afterBlocks) continue;
    missingBlocks = [...snap.beforeBlocks].filter((id) => !afterBlocks.has(id));
    if (missingBlocks.length === 0) return true;
  }
  fail(missingBlocks.length > 0
    ? `  FAILED tern post-upgrade pane retention check (missing blocks: ${missingBlocks.join(", ")})`
    : "  FAILED tern post-upgrade daemon check (process exe did not switch or ls failed)");
  return false;
}

function ternVerifyWeb(binaryPath, snap) {
  const restartWeb = run("systemctl", ["--user", "restart", "tern-web.service"], { timeout: 30_000 });
  if (restartWeb.code) {
    lines(restartWeb.output);
    fail(`  FAILED tern-web.service restart (rc=${restartWeb.code})`);
    return false;
  }
  for (let attempt = 0; attempt < 10; attempt++) {
    if (attempt) run("sleep", ["1"]);
    const info = ternUnitInfo("tern-web.service");
    if (!info.active || !ternProcMatchesBinary(info.pid, binaryPath)) continue;
    const probe = run("curl", ["-fsS", "-o", "/dev/null", "-w", "%{http_code}", "--max-time", "5", `http://${snap.listen}/`], { timeout: 10_000 });
    if (probe.code === 0 && probe.stdout.trim() === "200") return true;
  }
  fail(`  FAILED tern post-upgrade web check (tern-web.service not serving HTTP 200 on ${snap.listen})`);
  return false;
}

function ternHotSwitchAndVerify(binaryPath, release, snap) {
  const activeVersion = ternVersion(binaryPath);
  if (activeVersion !== release.version) {
    fail(`  FAILED tern active version check (expected ${release.version}, got ${activeVersion || "unavailable"})`);
    return false;
  }
  if (snap.daemonActive && !ternVerifyDaemon(binaryPath, snap)) return false;
  if (snap.webActive && !ternVerifyWeb(binaryPath, snap)) return false;
  return true;
}

function ternInstall(release, binaryPath) {
  if (`${process.platform}/${process.arch}` !== "linux/x64") {
    return fail(`  FAILED tern install (unsupported platform ${process.platform}/${process.arch}; want linux/x64)`);
  }
  const missingTools = ["curl", "openssl", "tar", "sha256sum", "ldd"].filter((tool) => !available(tool));
  if (missingTools.length) return fail(`  FAILED tern install (missing required tools: ${missingTools.join(", ")})`);
  try { accessSync(dirname(binaryPath), constants.W_OK); } catch {
    return fail(`  FAILED tern install (${dirname(binaryPath)} is not writable)`);
  }
  const dir = mkdtempSync(join(tmpdir(), "uv-bun-tern-"));
  try {
    const staged = ternDownloadAndVerify(release, dir);
    if (!staged) return false;
    const snap = ternServiceSnapshot(binaryPath);
    if (!snap) return false;
    const mode = statSync(binaryPath).mode & 0o777;
    const recoveryBase = join(home, ".local/share/tern-maintain");
    mkdirSync(recoveryBase, { recursive: true, mode: 0o700 });
    const recovery = mkdtempSync(join(recoveryBase, "uv-bun-recovery-"));
    chmodSync(recovery, 0o700);
    const backupPath = join(recovery, "tern");
    copyFileSync(binaryPath, backupPath);
    console.log("  upgrading tern...");
    try {
      ternAtomicReplace(staged, binaryPath, mode);
    } catch (error) {
      fail(`  FAILED tern atomic replacement (${error.message})`);
      return false;
    }
    if (!ternHotSwitchAndVerify(binaryPath, release, snap)) {
      ternRollback(binaryPath, backupPath, mode, snap);
      console.log(`  failed-upgrade recovery backup kept at ${recovery}`);
      return false;
    }
    writeFileSync(join(recovery, ".verified"), "");
    for (const entry of readdirSync(recoveryBase, { withFileTypes: true })) {
      if (!entry.isDirectory() || !entry.name.startsWith("uv-bun-recovery-")) continue;
      const previous = join(recoveryBase, entry.name);
      if (previous !== recovery && existsSync(join(previous, ".verified"))) rmSync(previous, { recursive: true });
    }
    console.log(`  tern: now ${release.version}`);
    return true;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function tern(upgrading) {
  console.log("checking tern...");
  const which = run("which", ["tern"]);
  if (which.code !== 0 || !which.stdout.trim()) {
    console.log("  tern not found, skip");
    return record("tern", "tern", "skipped", { detail: "not installed" });
  }
  const binaryPath = which.stdout.trim();
  const current = ternVersion(binaryPath);
  if (!current) {
    fail("  FAILED tern local version check");
    return record("tern", "tern", "failed", { detail: "local version check failed" });
  }
  const release = ternRelease();
  if (!release) return record("tern", "tern", "failed", { version: current, detail: "release check failed" });
  const currentBase = current.split("-")[0];
  const latestBase = release.version.split("-")[0];
  if (current === release.version || (!current.includes("-") && compareVersions(currentBase, latestBase) >= 0)) {
    console.log(`  tern: already latest (${current}), skip`);
    return record("tern", "tern", "up-to-date", { version: current });
  }
  console.log(`  tern: upgrade available (${current} -> ${release.version})`);
  console.log("  upgrade: uv-bun --tern-up (official signed release from https://build.stencil.so)");
  if (!upgrading) return record("tern", "tern", "available", { from: current, to: release.version });
  const success = ternInstall(release, binaryPath);
  record("tern", "tern", success ? "upgraded" : "failed", { from: current, to: release.version, ...(!success ? { detail: "upgrade failed" } : {}) });
}

