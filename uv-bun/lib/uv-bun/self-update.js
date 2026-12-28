import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { paint, run, ghApi, available, lines, header, fail, status, installer } from "./runtime.js";
import { record, extractShortError, recordFailure, cleanVersion, recordVersionChange } from "./summary.js";

export function selfUpdate(upgrading) {
  header(4, "self-update (herdr, hc, umans, agy, plannotator, witr, px0)");
  console.log("checking self-update tools...");
  const outdated = new Map();
  const beforeVersions = new Map();
  function finish(tool, result) {
    const before = beforeVersions.get(tool);
    if (result.code) return recordFailure("self-update", tool, result, { version: before });
    const after = run(tool, ["--version"]);
    if (after.code) {
      status(after, `${tool} --version after upgrade`);
      return recordFailure("self-update", tool, after, { version: before });
    }
    recordVersionChange("self-update", tool, before, cleanVersion(after.stdout));
  }
  for (const [tool, repository] of [
    ["herdr"], ["hc"], ["umans"], ["agy"], ["plannotator", "backnotprop/plannotator"],
    ["witr", "pranshuparmar/witr"], ["px0", "px0-ai/px0"],
  ]) {
    if (!available(tool)) {
      console.log(`  ${tool}:  not found`);
      record("self-update", tool, "skipped", { detail: "not installed" });
      continue;
    }
    const current = run(tool, ["--version"]);
    console.log(`  ${tool}:  ${current.output}`);
    const local = current.code === 0 ? cleanVersion(current.stdout) : null;
    if (!local) {
      fail(`  FAILED ${tool} local version check, skip install`);
      record("self-update", tool, "failed", { detail: current.code ? extractShortError(current.output, current.code) : "local version check failed" });
      continue;
    }
    beforeVersions.set(tool, local);
    if (!repository) {
      if (!upgrading) record("self-update", tool, "checked", { version: local });
      continue;
    }
    const release = ghApi(`repos/${repository}/releases/latest`);
    if (release.code) {
      lines(release.output);
      fail(`  FAILED ${tool} latest version check (rc=${release.code}), skip install`);
      recordFailure("self-update", tool, release, { version: local });
      continue;
    }
    let tag;
    try { tag = JSON.parse(release.stdout).tag_name; } catch {
      fail(`  FAILED ${tool} latest version check (invalid response), skip install`);
      record("self-update", tool, "failed", { version: local, detail: "invalid release response" });
      continue;
    }
    if (typeof tag !== "string" || !/^v?\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/.test(tag)) {
      fail(`  FAILED ${tool} latest version check (invalid version), skip install`);
      record("self-update", tool, "failed", { version: local, detail: "invalid release version" });
      continue;
    }
    const latest = tag.replace(/^v/, "");
    if (local === latest) {
      console.log(`  ${tool}: already latest (${local}), skip`);
      record("self-update", tool, "up-to-date", { version: local });
    } else {
      outdated.set(tool, tag);
      console.log(`  ${tool}: upgrade available (${local} -> ${latest})`);
      if (!upgrading) record("self-update", tool, "available", { from: local, to: latest });
    }
  }
  console.log("  upgrade: herdr update && hc update && umans upgrade && agy update");
  console.log("  upgrade: official plannotator installer --no-minimal --non-interactive");
  console.log("  upgrade: gh release download pranshuparmar/witr assets and install to /usr/local");
  console.log("  upgrade: px0 --update (and restart px0.service if active)");
  if (!upgrading) return;
  for (const [tool, args] of [["umans", ["upgrade"]], ["herdr", ["update"]], ["hc", ["update"]], ["agy", ["update"]]]) {
    if (!beforeVersions.has(tool)) continue;
    if (tool === "herdr" && process.env.HERDR_ENV === "1") {
      console.log("  herdr: inside herdr session, run 'herdr update' outside herdr");
      record("self-update", tool, "skipped", { version: beforeVersions.get(tool), detail: "inside herdr session" });
      continue;
    }
    console.log(`  upgrading ${tool}...`);
    const result = run(tool, args, tool === "umans" ? { input: "y\n" } : {});
    lines(result.output);
    status(result, `${tool} ${args.join(" ")}`);
    finish(tool, result);
  }
  if (outdated.has("plannotator")) {
    console.log("  upgrading plannotator (full install)...");
    // Non-interactive avoids the installer reading /dev/tty in a piped upgrade.
    const installArgs = ["-s", "--", "--no-minimal", "--non-interactive"];
    const installEnv = { ...process.env, PLANNOTATOR_MINIMAL: "0" };
    for (let attempt = 0; attempt < 3; attempt++) {
      const result = installer("plannotator", "https://plannotator.ai/install.sh", "bash", installArgs, installEnv);
      if (!result.code || !/curl: \((35|56)\)/.test(result.output) || !result.output.includes("Checksum verification failed!") || attempt === 2) {
        status(result, "plannotator");
        finish("plannotator", result);
        break;
      }
      console.log("  retrying plannotator after checksum download failed...");
    }
  }
  if (outdated.has("witr")) {
    console.log("  upgrading witr...");
    const os = { linux: "linux", darwin: "darwin", freebsd: "freebsd" }[process.platform];
    const arch = { x64: "amd64", arm64: "arm64", loong64: "loong64" }[process.arch];
    if (!os || !arch) {
      fail(`  FAILED witr install (unsupported platform ${process.platform}/${process.arch})`);
      record("self-update", "witr", "failed", { version: beforeVersions.get("witr"), detail: "unsupported platform" });
    } else if (run("sudo", ["-n", "true"]).code) {
      console.log("  witr install skipped (sudo NOPASSWD required for /usr/local/bin)");
      record("self-update", "witr", "skipped", { version: beforeVersions.get("witr"), detail: "no passwordless sudo" });
    } else {
      const dir = mkdtempSync(join(tmpdir(), "uv-bun-witr-"));
      try {
        const binary = `witr-${os}-${arch}`;
        const download = run("gh", ["release", "download", outdated.get("witr"), "--repo", "pranshuparmar/witr", "--pattern", binary, "--pattern", "witr.1", "--dir", dir], { timeout: 60_000 });
        lines(download.output);
        if (download.code) {
          status(download, "witr release download");
          finish("witr", download);
        } else {
          const install = run("sudo", ["-n", "install", "-D", "-m", "755", join(dir, binary), "/usr/local/bin/witr"]);
          lines(install.output);
          if (install.code) {
            status(install, "witr binary install");
            finish("witr", install);
          } else {
            const man = run("sudo", ["-n", "install", "-D", "-m", "644", join(dir, "witr.1"), "/usr/local/share/man/man1/witr.1"]);
            lines(man.output);
            status(man, "witr man page install");
            finish("witr", man);
          }
        }
      } finally { rmSync(dir, { recursive: true, force: true }); }
    }
  }
  if (outdated.has("px0")) {
    console.log("  upgrading px0...");
    const result = run("px0", ["--update"], { timeout: 120_000 });
    lines(result.output);
    if (result.code) {
      status(result, "px0 --update");
      recordFailure("self-update", "px0", result, { version: beforeVersions.get("px0") });
    } else {
      const check = run("px0", ["--version"]);
      const activeVer = check.code === 0 ? cleanVersion(check.stdout) : null;
      const expected = outdated.get("px0").replace(/^v/, "");
      if (activeVer !== expected) {
        fail(`  FAILED px0 active version check (expected ${expected}, got ${activeVer ?? "unknown"})`);
        record("self-update", "px0", "failed", { version: activeVer || beforeVersions.get("px0"), detail: "active version does not match release" });
      } else {
        console.log(`  px0: now ${activeVer}`);
        status(result, "px0 --update");
        if (available("systemctl") && run("systemctl", ["--user", "is-active", "px0.service"]).stdout.trim() === "active") {
          console.log("  restarting px0.service...");
          const restart = run("systemctl", ["--user", "restart", "px0.service"], { timeout: 30_000 });
          lines(restart.output);
          if (restart.code) {
            fail(`  FAILED px0.service restart (rc=${restart.code})`);
            return recordFailure("self-update", "px0", restart, { from: beforeVersions.get("px0"), to: activeVer });
          }
          console.log(paint("  px0.service restarted", 92));
        }
        recordVersionChange("self-update", "px0", beforeVersions.get("px0"), activeVer);
      }
    }
  }
}
