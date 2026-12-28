import { chmodSync, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { available, compareVersions, downloadReleaseArchive, fail, ghApi, lines, run } from "./runtime.js";
import { record } from "./summary.js";

const codeInside = process.env.UV_BUN_CODE_INSIDE ?? "/home/cpf/code-inside";
// Windows 配对客户端固定安装目录与 manage.ps1 契约路径；UV_BUN_WINDOWS_DIR/UV_BUN_POWERSHELL 仅供测试沙箱重定向
const windowsPairingDir = process.env.UV_BUN_WINDOWS_DIR ?? "/mnt/c/Users/39764/AppData/Local/AIStudio2API-Pairing";
const powershellExe = process.env.UV_BUN_POWERSHELL ?? "/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe";
const windowsManageScript = "C:\\Users\\39764\\AppData\\Local\\AIStudio2API-Pairing\\manage.ps1";
const goServiceTargets = [
  {
    name: "gemini-web2api",
    repository: "zexadev/gemini-web2api-go",
    service: "gemini-web2api.service",
    dir: join(codeInside, "gemini-web2api-go"),
    binary: "gemini-web2api-go",
    asset: "gemini-web2api-go_{tag}_linux_amd64",
    member: null,
    versionPath: "/",
    statePaths: [".env", "config.json", "data"], port: 8083,
  },
  {
    name: "aistudio2api",
    repository: "Mag1cFall/AIStudio2API",
    service: "aistudio2api.service",
    dir: join(codeInside, "aistudio2api"),
    binary: "aistudio2api",
    asset: "aistudio2api-{tag}-linux-amd64.tar.gz",
    member: "aistudio2api-{tag}-linux-amd64/aistudio2api",
    versionPath: "/api/status",
    statePaths: [".env", "auth", "runtime"], port: 2048,
  },
  {
    // Windows 远程认证客户端：与 Linux aistudio2api 共用 AIStudio2API 发布，但由 manage.ps1 管理计划任务
    name: "aistudio2api-windows",
    repository: "Mag1cFall/AIStudio2API",
    windows: true,
    dir: windowsPairingDir,
    binary: "aistudio2api.exe",
    asset: "aistudio2api-{tag}-windows-amd64.zip",
    member: "aistudio2api-{tag}-windows-amd64/aistudio2api.exe",
    statePaths: ["runtime"],
  },
];

function goBinaryInfo(path) {
  const result = run("go", ["version", "-m", path], { env: { ...process.env, GOTOOLCHAIN: "local" } });
  if (result.code) return null;
  return {
    module: result.stdout.match(/^\s*mod\s+\S+\s+v?(\S+)\s*$/m)?.[1] ?? null,
    revision: result.stdout.match(/^\s*build\s+vcs\.revision=(\S+)/m)?.[1] ?? null,
  };
}

function goServiceRelease(target) {
  const response = ghApi(`repos/${target.repository}/releases/latest`);
  if (response.code) {
    lines(response.output, "    ");
    fail(`    FAILED ${target.name} latest release check (rc=${response.code})`);
    return null;
  }
  let data;
  try {
    data = JSON.parse(response.stdout);
  } catch {
    fail(`    FAILED ${target.name} latest release check (invalid response)`);
    return null;
  }
  if (data.draft || data.prerelease) {
    fail(`    FAILED ${target.name} latest release check (${data.tag_name} is draft/prerelease)`);
    return null;
  }
  const tag = data.tag_name;
  if (typeof tag !== "string" || !/^v\d+\.\d+\.\d+$/.test(tag)) {
    fail(`    FAILED ${target.name} latest release check (invalid version ${JSON.stringify(tag)})`);
    return null;
  }
  const assetName = target.asset.replaceAll("{tag}", tag);
  const url = `https://github.com/${target.repository}/releases/download/${tag}/${assetName}`;
  const asset = (Array.isArray(data.assets) ? data.assets : []).find((item) => item.name === assetName);
  const digest = typeof asset?.digest === "string" ? asset.digest.match(/^sha256:([a-f0-9]{64})$/)?.[1] : null;
  if (!asset || asset.browser_download_url !== url || !digest) {
    fail(`    FAILED ${target.name} release asset check (exact asset URL or GitHub sha256 digest missing for ${assetName})`);
    return null;
  }
  return {
    tag,
    version: tag.replace(/^v/, ""),
    assetName,
    member: target.member?.replaceAll("{tag}", tag) ?? null,
    digest,
    url,
  };
}

function goTagCommit(target, tag) {
  const response = ghApi(`repos/${target.repository}/commits/${tag}`);
  if (response.code) return null;
  try {
    const sha = JSON.parse(response.stdout).sha;
    return /^[0-9a-f]{40}$/.test(sha ?? "") ? sha : null;
  } catch {
    return null;
  }
}

function goServiceDownload(target, release, dir) {
  console.log("    downloading and verifying release...");
  const archive = join(dir, release.assetName);
  const download = downloadReleaseArchive(release.url, archive);
  if (download.code) {
    lines(download.output, "    ");
    fail(`    FAILED ${target.name} release download (rc=${download.code})`);
    return null;
  }
  const checksum = run("sha256sum", [archive]);
  const actual = checksum.stdout.split(/\s+/)[0];
  if (checksum.code || actual !== release.digest) {
    fail(`    FAILED ${target.name} release checksum (expected ${release.digest}, got ${actual || "unavailable"})`);
    return null;
  }
  if (!release.member) return archive;
  // zip 资产用 python stdlib zipfile 只释放预期 exe 成员（缺失即 KeyError 失败），tar 资产沿用 tar
  const extract = release.assetName.endsWith(".zip")
    ? run("python3", ["-c", "import sys,zipfile;zipfile.ZipFile(sys.argv[1]).extract(sys.argv[2],sys.argv[3])", archive, release.member, dir])
    : run("tar", ["-xzf", archive, "-C", dir, release.member]);
  if (extract.code) {
    lines(extract.output, "    ");
    fail(`    FAILED ${target.name} release extraction (rc=${extract.code})`);
    return null;
  }
  const staged = join(dir, release.member);
  if (!existsSync(staged)) {
    fail(`    FAILED ${target.name} release extraction (expected tar member ${release.member})`);
    return null;
  }
  return staged;
}

function goServiceCandidate(target, staged, release) {
  const info = goBinaryInfo(staged);
  if (!info?.module) {
    fail(`    FAILED ${target.name} release candidate check (no Go build info)`);
    return false;
  }
  const commit = goTagCommit(target, release.tag);
  if (info.module.replace(/^v/, "") === release.version || (commit && info.revision === commit)) {
    console.log(`    candidate: ${info.module}${info.revision ? ` (rev ${info.revision.slice(0, 12)})` : ""}`);
    return true;
  }
  fail(`    FAILED ${target.name} release candidate check (expected module ${release.tag}${commit ? ` or rev ${commit.slice(0, 12)}` : ""}, got ${info.module}${info.revision ? ` rev ${info.revision.slice(0, 12)}` : ""})`);
  return false;
}

// manage.ps1 契约：-Action Status 输出 {running:boolean,...}；Stop 只停本 task 及其固定 exe path 子进程；Start 启动原注册 task。
// 固定路径调用；失败只回显 rc，绝不回显 manage 输出（避免账户凭据外泄）。
function windowsManage(action) {
  return run(powershellExe,
    ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", windowsManageScript, "-Action", action],
    { input: "", timeout: 120_000 });
}

// 查询失败返回 null：调用方必须 fail，绝不当作未运行继续
function windowsTaskState() {
  const status = windowsManage("Status");
  if (status.code) return null;
  try {
    const running = JSON.parse(status.stdout.replace(/^\uFEFF/, "").trim()).running;
    return typeof running === "boolean" ? running : null;
  } catch {
    return null;
  }
}

function serviceControl(target) {
  if (target.windows) return { active: windowsTaskState, stop: () => windowsManage("Stop"), start: () => windowsManage("Start") };
  return {
    active: () => run("systemctl", ["--user", "is-active", target.service]).stdout.trim() === "active",
    stop: () => run("systemctl", ["--user", "stop", target.service]),
    start: () => run("systemctl", ["--user", "start", target.service]),
  };
}

function goServiceRollback(target, binaryPath, recovery, mode, active, control) {
  console.log(`    restoring ${target.name} and its saved state...`);
  if (active) {
    const stop = control.stop();
    if (stop.code) {
      fail(`    FAILED ${target.name} recovery stop; recovery files kept at ${recovery}`);
      return;
    }
  }
  try {
    const stagedState = mkdtempSync(join(recovery, ".restore-"));
    const failedState = join(recovery, "failed-state");
    mkdirSync(failedState, { recursive: true, mode: 0o700 });
    for (const name of target.statePaths) {
      const saved = join(recovery, name);
      if (existsSync(saved)) cpSync(saved, join(stagedState, name), { recursive: true, preserveTimestamps: true });
    }
    for (const name of target.statePaths) {
      const destination = join(target.dir, name);
      if (existsSync(destination)) renameSync(destination, join(failedState, name));
      const staged = join(stagedState, name);
      if (existsSync(staged)) renameSync(staged, destination);
    }
    const temp = join(target.dir, `.${target.binary}.uv-bun-${process.pid}`);
    copyFileSync(join(recovery, target.binary), temp);
    if (mode !== null) chmodSync(temp, mode);
    renameSync(temp, binaryPath);
  } catch (error) {
    fail(`    FAILED ${target.name} recovery (${error.message}); recovery files kept at ${recovery}`);
    return;
  }
  if (active) {
    const start = control.start();
    if (start.code || control.active() !== true) {
      fail(`    FAILED ${target.name} recovery restart; previous binary and state restored`);
      return;
    }
  }
  console.log("    recovered: previous binary and state restored");
}

function goServiceVerify(target, binaryPath, release) {
  const start = run("systemctl", ["--user", "start", target.service]);
  if (start.code) {
    lines(start.output, "    ");
    fail(`    FAILED ${target.name} start (rc=${start.code})`);
    return false;
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    if (attempt) run("sleep", ["2"]);
    if (run("systemctl", ["--user", "is-active", target.service]).stdout.trim() !== "active") continue;
    const pid = Number(run("systemctl", ["--user", "show", target.service, "-p", "MainPID", "--value"]).stdout.trim());
    if (!pid) continue;
    const exe = run("readlink", [`/proc/${pid}/exe`]).stdout.trim();
    if (exe !== realpathSync(binaryPath)) continue;
    const sockets = run("ss", ["-H", "-tlnp"]).stdout.split(/\r?\n/).filter((line) => line.includes(`pid=${pid},`));
    if (!sockets.length) continue;
    const locals = sockets.map((line) => line.trim().split(/\s+/)[3] ?? "");
    if (locals.some((address) => !address.startsWith("127.0.0.1:"))) {
      fail(`    FAILED ${target.name} listen check (not loopback-only: ${locals.join(", ")})`);
      return false;
    }
    const probe = run("curl", ["-fsS", "--max-time", "8", `http://127.0.0.1:${target.port}${target.versionPath}`]);
    if (probe.code) continue;
    let value;
    try { value = JSON.parse(probe.stdout); } catch { continue; }
    const reported = typeof value.version === "string" ? value.version.replace(/^v/, "") : null;
    const idleStopped = value.state === "STOPPED" && value.accounts?.ready === 0;
    if (reported === release.version && (value.state === undefined || value.state === "RUNNING" || idleStopped)) {
      const detail = idleStopped ? "; generation service STOPPED with 0 ready accounts" : "";
      console.log(`    now: ${reported} (serving 127.0.0.1:${target.port}${target.versionPath}${detail})`);
      return true;
    }
  }
  fail(`    FAILED ${target.name} post-upgrade check (service did not come back serving ${release.version})`);
  return false;
}

function windowsClientVerify(target, binaryPath, release) {
  const start = windowsManage("Start");
  if (start.code) {
    fail(`    FAILED ${target.name} start (rc=${start.code})`);
    return false;
  }
  if (!goServiceCandidate(target, binaryPath, release)) return false;
  // 无 renewal 记录时 runner 也持续 waiting，manage Status 必须仍报 running:true
  if (windowsTaskState() !== true) {
    fail(`    FAILED ${target.name} post-upgrade check (manage task not running)`);
    return false;
  }
  console.log(`    now: ${release.version} (manage task running)`);
  return true;
}

function goServiceReplace(target, release, staged) {
  const binaryPath = join(target.dir, target.binary);
  const control = serviceControl(target);
  const active = control.active();
  if (active === null) {
    fail(`    FAILED ${target.name} running-state check (manage Status failed); installed binary unchanged`);
    return false;
  }
  // Windows exe 落在 DrvFs 无 exec 位语义，mode=null 跳过一切 chmod
  const mode = target.windows ? null : statSync(binaryPath).mode & 0o777;
  if (active) {
    const stop = control.stop();
    if (stop.code) {
      fail(`    FAILED ${target.name} stop (rc=${stop.code}); installed binary unchanged`);
      return false;
    }
  }
  let recovery;
  let saved = false;
  try {
    recovery = mkdtempSync(join(target.dir, ".uv-bun-recovery-"));
    if (!target.windows) chmodSync(recovery, 0o700); // DrvFs 备份目录靠父目录 ACL 继承 owner-only，Linux chmod 会遮蔽 Windows 权限
    copyFileSync(binaryPath, join(recovery, target.binary));
    for (const name of target.statePaths) {
      const source = join(target.dir, name);
      if (existsSync(source)) cpSync(source, join(recovery, name), { recursive: true, preserveTimestamps: true });
    }
    saved = true;
    const temp = join(target.dir, `.${target.binary}.uv-bun-${process.pid}`);
    copyFileSync(staged, temp);
    if (mode !== null) chmodSync(temp, mode);
    renameSync(temp, binaryPath);
  } catch (error) {
    fail(`    FAILED ${target.name} replacement (${error.message})`);
    if (saved) goServiceRollback(target, binaryPath, recovery, mode, active, control);
    else if (active) {
      const start = control.start();
      if (start.code) fail(`    FAILED ${target.name} restart after backup failure`);
    }
    return false;
  }
  if (active && !(target.windows ? windowsClientVerify(target, binaryPath, release) : goServiceVerify(target, binaryPath, release))) {
    goServiceRollback(target, binaryPath, recovery, mode, active, control);
    return false;
  }
  if (!active) console.log(`    ${target.name}: was ${target.windows ? "not running" : "inactive"}, binary replaced without (re)start`);
  writeFileSync(join(recovery, ".verified"), "");
  for (const entry of readdirSync(target.dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith(".uv-bun-recovery-")) continue;
    const previous = join(target.dir, entry.name);
    if (previous !== recovery && existsSync(join(previous, ".verified"))) rmSync(previous, { recursive: true });
  }
  console.log(`    recovery files kept at ${recovery}`);
  return true;
}

function goServiceUpgrade(target, release) {
  console.log(`    upgrading ${target.name}...`);
  if (`${process.platform}/${process.arch}` !== "linux/x64") {
    fail(`    FAILED ${target.name} install (unsupported platform ${process.platform}/${process.arch}; want linux/x64)`);
    return false;
  }
  // 下载、哈希、候选版本全部通过后才停服务，避免无谓停机
  const dir = mkdtempSync(join(tmpdir(), `uv-bun-${target.name}-`));
  try {
    const staged = goServiceDownload(target, release, dir);
    if (!staged) return false;
    if (!goServiceCandidate(target, staged, release)) return false;
    return goServiceReplace(target, release, staged);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function goServiceCheck(target, upgrading) {
  console.log(`  -- ${target.name} (${target.repository}) --`);
  const missing = (target.windows ? ["go", "gh", "python3"] : ["go", "gh", "systemctl"]).filter((tool) => !available(tool));
  if (target.windows && !existsSync(powershellExe)) missing.push("powershell");
  if (missing.length) {
    console.log(`    ${missing.join("/")} not found, skip`);
    return record("projects", target.name, "skipped", { detail: `${missing.join("/")} not found` });
  }
  const binaryPath = join(target.dir, target.binary);
  if (!existsSync(binaryPath)) {
    console.log(`    ${binaryPath} not found, skip`);
    return record("projects", target.name, "skipped", { detail: "binary not installed" });
  }
  const local = goBinaryInfo(binaryPath);
  if (!local?.module) {
    fail(`    FAILED ${target.name} local version check`);
    return record("projects", target.name, "failed", { detail: "local version check failed" });
  }
  const formal = /^\d+\.\d+\.\d+$/.test(local.module);
  console.log(`    current: ${local.module}${local.revision ? ` (rev ${local.revision.slice(0, 12)})` : ""}`);
  const release = goServiceRelease(target);
  if (!release) return record("projects", target.name, "failed", { version: local.module, detail: "release check failed" });
  console.log(`    latest:  ${release.tag}`);
  if (formal && compareVersions(local.module, release.version) === 0) {
    console.log(`    ${target.name}: already latest (${release.version}), skip`);
    return record("projects", target.name, "up-to-date", { version: local.module });
  }
  if (formal && compareVersions(local.module, release.version) > 0) {
    console.log(`    ${target.name}: local ${local.module} newer than latest release ${release.version}, skip`);
    return record("projects", target.name, "skipped", { version: local.module, detail: `newer than release ${release.version}` });
  }
  if (!formal && local.revision) {
    const commit = goTagCommit(target, release.tag);
    if (!commit) {
      fail(`    FAILED ${target.name} release commit check`);
      return record("projects", target.name, "failed", { version: local.module, detail: "release commit check failed" });
    }
    if (local.revision === commit) {
      console.log(`    ${target.name}: already latest (${release.version}), skip`);
      return record("projects", target.name, "up-to-date", { version: local.module, detail: `release ${release.version} commit` });
    }
  }
  console.log(`    upgrade available (${local.module} -> ${release.version})`);
  console.log(`    upgrade: ${release.url}`);
  if (!upgrading) return record("projects", target.name, "available", { from: local.module, to: release.version });
  const success = goServiceUpgrade(target, release);
  record("projects", target.name, success ? "upgraded" : "failed", { from: local.module, to: release.version, ...(!success ? { detail: "upgrade failed" } : {}) });
}

export function goServices(upgrading) {
  console.log("checking go services (gemini-web2api-go, AIStudio2API linux services + windows pairing client)...");
  for (const target of goServiceTargets) goServiceCheck(target, upgrading);
}

