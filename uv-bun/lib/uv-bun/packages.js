import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { home, run, ghApi, available, lines, header, fail, status, ncu } from "./runtime.js";
import { stripAnsi, record, parseNcuOutdated, extractShortError, recordFailure, cleanVersion, parseToolList, parseMiseOutdated, recordPackages, recordVersionChange, packageVersion, recordPackageUpgrade, recordMiseUpgrade } from "./summary.js";

function withLocalNoProxy(env) {
  return [...new Set([env.NO_PROXY, env.no_proxy, "127.0.0.1"].filter(Boolean).flatMap((value) => value.split(",")).map((entry) => entry.trim()).filter(Boolean))].join(",");
}

async function upgradeOpencodeAcpClient(fullSha) {
  const upstreamApi = (process.env.GITHUB_API_URL || "https://api.github.com").replace(/\/+$/, "");
  const targetLocation = `https://codeload.github.com/pi-is314/opencode-acp-client/legacy.tar.gz/${fullSha}`;
  const noProxy = withLocalNoProxy(process.env);
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const url = new URL(request.url);
      if (request.method === "GET" && /^\/repos\/pi-is314\/opencode-acp-client\/tarball\/?$/.test(url.pathname)) {
        return Response.redirect(targetLocation, 302);
      }
      return Response.redirect(`${upstreamApi}${url.pathname}${url.search}`, 302);
    },
  });
  try {
    const child = Bun.spawn(["bun", "update", "-g", "--trust", "opencode-acp-client"], {
      env: { ...process.env, GITHUB_API_URL: server.url.origin, NO_PROXY: noProxy, no_proxy: noProxy },
      stdout: "pipe", stderr: "pipe", timeout: 300_000,
    });
    const [code, stdout, stderr] = await Promise.all([child.exited, new Response(child.stdout).text(), new Response(child.stderr).text()]);
    return { code, stdout, stderr, output: `${stdout}${stderr}`.trimEnd() };
  } finally {
    server.stop();
  }
}

async function opencodeAcpClientMain(upgrading) {
  const lock = join(home, ".bun/install/global/bun.lock");
  const installedSha = () => existsSync(lock)
    ? readFileSync(lock, "utf8").match(/opencode-acp-client@github:pi-is314\/opencode-acp-client#([0-9a-f]{7,40})/)?.[1]
    : undefined;
  const localSha = installedSha();
  if (!available("bun")) {
    console.log("  opencode-acp-client: bun not found, skip");
    record("global", "opencode-acp-client", "skipped", { detail: "bun not found" });
    return;
  }
  if (!localSha || !available("oc-acp-client")) {
    console.log("  opencode-acp-client: not installed from git, skip");
    record("global", "opencode-acp-client", "skipped", { detail: "not installed from git" });
    return;
  }
  const resp = ghApi("repos/pi-is314/opencode-acp-client/commits/main");
  if (resp.code) {
    lines(resp.output);
    fail("  FAILED opencode-acp-client latest main commit check (rc=" + resp.code + "), skip");
    recordFailure("global", "opencode-acp-client", resp, { version: localSha });
    return;
  }
  let fullSha;
  try { fullSha = JSON.parse(resp.stdout).sha; } catch (err) {
    lines(String(err));
    fail("  FAILED opencode-acp-client latest main commit check (invalid response), skip");
    record("global", "opencode-acp-client", "failed", { version: localSha, detail: "invalid main commit response" });
    return;
  }
  if (typeof fullSha !== "string" || !/^[0-9a-f]{7,40}$/.test(fullSha)) {
    fail("  FAILED opencode-acp-client latest main commit check (invalid response), skip");
    record("global", "opencode-acp-client", "failed", { version: localSha, detail: "invalid main commit response" });
    return;
  }
  if (fullSha.startsWith(localSha)) {
    console.log(`  opencode-acp-client (main): already latest (${localSha}), skip`);
    record("global", "opencode-acp-client", "up-to-date", { version: localSha });
    return;
  }
  console.log(`  opencode-acp-client (main): upgrade available (${localSha} -> ${fullSha.slice(0, localSha.length)})`);
  console.log("  upgrade: bun update -g --trust opencode-acp-client");
  if (!upgrading) return record("global", "opencode-acp-client", "available", { from: localSha, to: fullSha.slice(0, localSha.length) });
  console.log(`  upgrading opencode-acp-client from main (${fullSha.slice(0, 7)})...`);
  const install = await upgradeOpencodeAcpClient(fullSha);
  lines(install.output);
  status(install, "opencode-acp-client (main)");
  if (install.code) return recordFailure("global", "opencode-acp-client", install, { version: localSha });
  const afterSha = installedSha();
  if (!afterSha || !fullSha.startsWith(afterSha)) {
    fail("  FAILED opencode-acp-client main commit check (expected " + fullSha.slice(0, 7) + ", got " + (afterSha ?? "none") + ")");
    record("global", "opencode-acp-client", "failed", { from: localSha, to: afterSha, detail: "installed commit does not match target" });
    return;
  }
  console.log(`  opencode-acp-client: now ${afterSha}`);
  const service = run("oc-acp-client", ["service", "status"]);
  if (service.code !== 0) {
    lines(service.output);
    fail("  FAILED opencode-acp-client service status check (rc=" + service.code + ")");
    recordFailure("global", "opencode-acp-client", service, { from: localSha, to: afterSha });
    return;
  } else if (!/^\s*stopped\b/i.test(service.stdout.trim())) {
    console.log("  restarting active opencode-acp-client service...");
    const restart = run("oc-acp-client", ["service", "restart"]);
    lines(restart.output);
    status(restart, "oc-acp-client service restart");
    if (restart.code) return recordFailure("global", "opencode-acp-client", restart, { from: localSha, to: afterSha });
  }
  record("global", "opencode-acp-client", "upgraded", { from: localSha, to: afterSha });
}

export async function globalPackages(upgrading) {
  header(1, "global packages (ncu -g)");
  try {
    const missing = ["ncu", "bun"].filter((tool) => !available(tool));
    if (missing.length) {
      console.log(`  ${missing.join("/")} not found, skip`);
      record("global", "bun global packages", "skipped", { detail: `${missing.join("/")} not found` });
      return;
    }
    console.log("checking global packages...");
    const result = ncu(["-g", "-x", "opencode-acp-client"]);
    if (result.code) {
      status(result, "ncu -g");
      lines(result.output);
      recordFailure("global", "bun global packages", result);
      return;
    }
    const outdated = parseNcuOutdated(result.output);
    if (!outdated.length) {
      console.log("  all global packages up to date");
      record("global", "bun global packages", "up-to-date");
      return;
    }
    lines(outdated.map(({ name, from, to }) => `${name}  ${from} → ${to}`).join("\n"));
    console.log("  upgrade: ncu -g (then bun add -g pkg@ver from its output) && bun pm trust --all -g");
    if (!upgrading) return recordPackages("global", outdated, "available");
    console.log("  upgrading...");
    const command = stripAnsi(result.output).split("\n").filter((line) => line.includes("bun add -g")).at(-1);
    if (!command) {
      fail("  FAILED: no bun add -g line found in ncu -g output");
      return recordPackages("global", outdated, "failed", "no install command in ncu output");
    }
    const root = join(home, ".bun/install/global");
    for (const pkg of outdated) pkg.beforeInstalled = packageVersion(root, pkg.name);
    const install = run("bash", ["-c", command]);
    lines(install.output);
    status(install, "bun add -g");
    if (install.code) return recordPackages("global", outdated, "failed", extractShortError(install.output, install.code));
    const untrusted = run("bun", ["pm", "untrusted", "-g"]);
    if (untrusted.code) {
      lines(untrusted.output);
      status(untrusted, "bun pm untrusted");
      return recordPackages("global", outdated, "failed", extractShortError(untrusted.output, untrusted.code));
    }
    if (/Found 0 untrusted dependencies with scripts\./.test(untrusted.output)) console.log("  no untrusted dependency scripts to run");
    else {
      const trust = run("bun", ["pm", "trust", "--all", "-g"]);
      lines(trust.output);
      status(trust, "bun pm trust");
      if (trust.code) return recordPackages("global", outdated, "failed", extractShortError(trust.output, trust.code));
    }
    for (const pkg of outdated) recordPackageUpgrade("global", root, pkg);
  } finally {
    await opencodeAcpClientMain(upgrading);
  }
}

export function uvTools(upgrading) {
  header(2, "uv (self + tools)");
  if (!available("uv")) {
    console.log("  uv not found, skip");
    record("uv", "uv", "skipped", { detail: "not installed" });
    record("uv", "uv tools", "skipped", { detail: "uv not installed" });
    return;
  }
  console.log("checking uv version...");
  const version = run("uv", ["--version"]);
  const before = cleanVersion(version.stdout);
  console.log(`  current: ${version.output}`);
  console.log("  upgrade: uv self update");
  if (version.code) {
    status(version, "uv --version");
    recordFailure("uv", "uv", version);
  } else if (!upgrading) record("uv", "uv", "checked", { version: before });
  else {
    console.log("  upgrading uv...");
    const result = run("uv", ["self", "update"]);
    lines(result.output);
    status(result, "uv self update");
    if (result.code) recordFailure("uv", "uv", result, { version: before });
    else {
      const after = run("uv", ["--version"]);
      if (after.code) {
        status(after, "uv --version after upgrade");
        recordFailure("uv", "uv", after, { version: before });
      } else recordVersionChange("uv", "uv", before, cleanVersion(after.stdout));
    }
  }
  console.log("checking uv tools...");
  const list = run("uv", ["tool", "list"]);
  if (list.code) {
    status(list, "uv tool list");
    lines(list.output);
    return recordFailure("uv", "uv tools", list);
  }
  const beforeMap = parseToolList(list.stdout);
  lines(list.output.split("\n").filter((line) => !line.startsWith("- ")).join("\n"));
  console.log("  upgrade: uv tool upgrade --all");
  if (!upgrading) return record("uv", "uv tools", "checked", { version: `${beforeMap.size} tools` });
  console.log("  upgrading uv tools...");
  const result = run("uv", ["tool", "upgrade", "--all"]);
  lines(result.output);
  status(result, "uv tool upgrade --all");
  if (result.code) return recordFailure("uv", "uv tools", result);
  const after = run("uv", ["tool", "list"]);
  if (after.code) {
    status(after, "uv tool list after upgrade");
    return recordFailure("uv", "uv tools", after);
  }
  const afterMap = parseToolList(after.stdout);
  let unchanged = 0;
  for (const [name, from] of beforeMap) {
    const to = afterMap.get(name);
    if (to && from !== to) record("uv", name, "upgraded", { from, to });
    else if (to) unchanged++;
    else record("uv", name, "failed", { version: from, detail: "missing from post-upgrade tool list" });
  }
  if (unchanged || !beforeMap.size) record("uv", unchanged === beforeMap.size ? "uv tools" : "uv tools (unchanged)", "up-to-date", { version: `${unchanged} tools` });
}

export function miseTools(upgrading) {
  header(3, "mise (self + tools)");
  if (!available("mise")) {
    console.log("  mise not found, skip");
    record("mise", "mise", "skipped", { detail: "not installed" });
    record("mise", "mise global tools", "skipped", { detail: "mise not installed" });
    return;
  }
  const env = {
    ...process.env,
    MISE_MINIMUM_RELEASE_AGE: "0s",
    MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE: "0s",
  };
  console.log("checking mise version...");
  const version = run("mise", ["--version"]);
  const before = cleanVersion(version.stdout);
  console.log(`  current: ${version.output}`);
  console.log(`  upgrade: MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE=${env.MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE} mise self-update -y`);
  if (version.code) {
    status(version, "mise --version");
    recordFailure("mise", "mise", version);
  } else if (!upgrading) record("mise", "mise", "checked", { version: before });
  else {
    console.log("  upgrading mise...");
    const result = run("mise", ["self-update", "-y"], { env, timeout: 120_000 });
    lines(result.output);
    status(result, "mise self-update");
    if (result.code) recordFailure("mise", "mise", result, { version: before });
    else {
      const after = run("mise", ["--version"]);
      if (after.code) {
        status(after, "mise --version after upgrade");
        recordFailure("mise", "mise", after, { version: before });
      } else recordVersionChange("mise", "mise", before, cleanVersion(after.stdout));
    }
  }
  console.log("checking mise global tools...");
  const list = run("mise", ["ls", "--global"]);
  lines(list.output);
  if (list.code) {
    status(list, "mise ls --global");
    return recordFailure("mise", "mise global tools", list);
  }
  const beforeMap = parseToolList(list.stdout);
  const outdated = run("mise", ["outdated", "--global"], { env });
  lines(outdated.output);
  if (outdated.code) {
    status(outdated, "mise outdated --global");
    return recordFailure("mise", "mise global tools", outdated);
  }
  const updates = parseMiseOutdated(outdated.stdout);
  console.log(`  upgrade: MISE_MINIMUM_RELEASE_AGE=${env.MISE_MINIMUM_RELEASE_AGE} mise upgrade --global`);
  if (!upgrading) {
    for (const [name, version] of beforeMap) record("mise", name, updates.has(name) ? "available" : "up-to-date", updates.get(name) ?? { version });
    if (!beforeMap.size) record("mise", "mise global tools", "up-to-date", { version: "0 tools" });
    return;
  }
  console.log("  upgrading mise global tools...");
  const result = run("mise", ["upgrade", "--global"], { env, timeout: 300_000 });
  lines(result.output);
  status(result, "mise upgrade --global");
  if (result.code) return recordFailure("mise", "mise global tools", result);
  const after = run("mise", ["ls", "--global"]);
  if (after.code) {
    status(after, "mise ls --global after upgrade");
    return recordFailure("mise", "mise global tools", after);
  }
  const afterMap = parseToolList(after.stdout);
  for (const [name, from] of beforeMap) {
    const to = afterMap.get(name);
    if (to) recordMiseUpgrade(name, from, to, updates.get(name)?.to);
    else record("mise", name, "failed", { version: from, detail: "missing from post-upgrade tool list" });
  }
  if (!beforeMap.size) record("mise", "mise global tools", "up-to-date", { version: "0 tools" });
}

function parseAptOutdated(output) {
  return stripAnsi(output).split(/\r?\n/).flatMap((line) => {
    const match = line.match(/^([^/\s]+)\/\S+\s+(\S+)\s+\S+\s+\[upgradable from: ([^\]]+)\]/);
    return match ? [{ name: match[1], from: match[3], to: match[2] }] : [];
  });
}

export function aptPackages(upgrading) {
  header(5, "apt (system packages)");
  if (!available("apt")) {
    console.log("  apt not found, skip");
    return record("apt", "apt packages", "skipped", { detail: "apt not installed" });
  }
  console.log("checking apt upgradable...");
  const env = { ...process.env, LC_ALL: "C" };
  const list = run("apt", ["list", "--upgradable"], { env });
  if (list.code) {
    status(list, "apt list --upgradable");
    return recordFailure("apt", "apt packages", list);
  }
  const outdated = parseAptOutdated(list.stdout);
  if (!outdated.length) {
    console.log("  all apt packages up to date");
    return record("apt", "apt packages", "up-to-date");
  }
  lines(outdated.map(({ name, from, to }) => `${name}  ${from} → ${to}`).join("\n"));
  console.log("  upgrade: sudo apt update && sudo apt upgrade");
  if (!upgrading) return recordPackages("apt", outdated, "available");
  if (run("sudo", ["-n", "true"]).code) {
    console.log("  skipping: sudo not NOPASSWD (would prompt)");
    return recordPackages("apt", outdated, "skipped", "no passwordless sudo");
  }
  console.log("  upgrading...");
  const update = run("sudo", ["env", "DEBIAN_FRONTEND=noninteractive", "LC_ALL=C", "apt", "update"]);
  if (update.code) {
    status(update, "apt update");
    lines(update.output.split("\n").filter((line) => !/^(WARNING: apt does not have|Reading package|Building dependency|Reading state|Hit:|Get:|Fetched|All packages are up)/.test(line)).join("\n"));
    return recordPackages("apt", outdated, "failed", extractShortError(update.output, update.code));
  }
  const upgrade = run("sudo", ["env", "DEBIAN_FRONTEND=noninteractive", "LC_ALL=C", "apt", "upgrade", "-y"]);
  if (upgrade.code) {
    status(upgrade, "apt upgrade");
    lines(upgrade.output);
    return recordPackages("apt", outdated, "failed", extractShortError(upgrade.output, upgrade.code));
  }
  lines(upgrade.output.split("\n").filter((line) => !/^(WARNING: apt does not have|Reading package|Building dependency|Reading state|Calculating upgrade)/.test(line)).join("\n"));
  if (upgrade.output.includes("Not upgrading yet due to phasing")) console.log("  upgraded (some held back by phasing)");
  else console.log(/\b[1-9]\d* upgraded\b/.test(upgrade.output) ? "  upgraded" : "  nothing upgraded (already current)");
  const after = run("apt", ["list", "--upgradable"], { env });
  if (after.code) {
    status(after, "apt list --upgradable after upgrade");
    return recordPackages("apt", outdated, "failed", extractShortError(after.output, after.code));
  }
  const remaining = new Set(parseAptOutdated(after.stdout).map(({ name }) => name));
  for (const { name, from, to } of outdated) {
    record("apt", name, remaining.has(name) ? "skipped" : "upgraded", { from, to, ...(remaining.has(name) ? { detail: "held back by phasing" } : {}) });
  }
}

