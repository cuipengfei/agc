import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { available, header, home, run } from "./runtime.js";
import { extractShortError, record, recordFailure, recordVersionChange, stripAnsi } from "./summary.js";

const section = "omo";
const title = "OMO extensions & models";
const extensions = "OMO extensions";
const catalogs = "OMO model catalogs";
const extensionUpdate = ["update", "--extensions", "--no-approve"];
const catalogUpdate = ["update", "--models"];
const queryTimeout = 60_000;
const updateTimeout = 300_000;
const gitPrefix = /^git:(?!\/\/)/;
const gitProtocol = /^(?:https?|ssh|git):\/\//;

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const timeoutDetail = (code, timeout) => code === 124 ? `timeout after ${timeout / 1000}s` : undefined;
const commandError = (result, timeout) => extractShortError(timeoutDetail(result.code, timeout) || result.output, result.code);

export function resolveOmoAgentDir(env = process.env, fallbackHome = home) {
  for (const key of ["OMO_CODING_AGENT_DIR", "SENPI_CODING_AGENT_DIR", "PI_CODING_AGENT_DIR"]) {
    const directory = env[key]?.trim();
    if (directory) return resolve(directory);
  }
  const omoHome = env.OMO_HOME?.trim();
  return omoHome ? join(resolve(omoHome), "agent") : join(env.HOME || fallbackHome, ".omo", "agent");
}

function splitPin(spec, prefixLength) {
  const at = spec.lastIndexOf("@");
  return at > prefixLength ? [spec.slice(0, at), spec.slice(at + 1)] : [spec];
}

function splitGitPin(source) {
  // An @ in the remote address is not a version separator.
  const remote = source.replace(gitPrefix, "");
  const [address] = /^(?:(?:https?|ssh|git):\/\/[^/]*|git@[^/:]*:?)?/.exec(remote);
  return splitPin(source, source.length - remote.length + address.length);
}

export function parseOmoPackageSpec(spec, filtered = false) {
  const source = spec.trim();
  const isGit = gitPrefix.test(source) || gitProtocol.test(source) || source.startsWith("git@");
  const type = source.startsWith("npm:") ? "npm" : isGit ? "git" : "local";
  if (type === "local") return { type, source, name: source, pinned: true, filtered };
  const [name, pinSpec] = type === "npm" ? splitPin(source.slice(4), 0) : splitGitPin(source);
  return { type, source, name, pinned: Boolean(pinSpec), filtered, ...(pinSpec ? { pinSpec } : {}) };
}

function gitCheckoutPath(name) {
  const remote = name.replace(gitPrefix, "");
  if (!gitProtocol.test(remote)) return remote.replace(/^git@/, "").replace(/^([^/:]+):\/?/, "$1/");
  const { hostname, pathname } = new URL(remote);
  return hostname + pathname;
}

function settingsPackage(entry, agentDir, index) {
  const filtered = isObject(entry);
  const source = filtered ? entry.source : entry;
  if (typeof source !== "string" || !source.trim()) throw new TypeError(`settings packages[${index}]: expected a non-empty package source`);
  if (source.includes("\0")) throw new TypeError(`settings packages[${index}]: package source contains a NUL byte`);
  const pkg = parseOmoPackageSpec(source, filtered);
  if (pkg.type === "npm") pkg.installedPath = join(agentDir, "npm", "node_modules", pkg.name);
  if (pkg.type === "git") {
    const path = gitCheckoutPath(pkg.name).replace(/\.git$/, "");
    if (!/^[^/]+\/[^/]/.test(path)) throw new TypeError(`settings packages[${index}]: expected Git remote with a repository path`);
    pkg.installedPath = join(agentDir, "git", path);
  }
  return pkg;
}

export function parseOmoSettingsPackages(raw, agentDir) {
  let settings;
  try { settings = JSON.parse(raw); } catch { throw new SyntaxError("invalid settings JSON"); }
  if (!isObject(settings)) throw new TypeError("expected a settings object");
  const { packages = [] } = settings;
  if (!Array.isArray(packages)) throw new TypeError("expected settings packages to be an array");
  return packages.map((entry, index) => settingsPackage(entry, agentDir, index));
}

function readSettingsPackages(agentDir) {
  const path = join(agentDir, "settings.json");
  try {
    return parseOmoSettingsPackages(readFileSync(path, "utf8"), agentDir);
  } catch (error) {
    if (error.code === "ENOENT") return [];
    record(section, extensions, "failed", { detail: `${path}: ${error.code || error.message}` });
  }
}
const versionFields = ["current", "wanted", "latest"];

function parseOutdatedVersions(value) {
  if (!isObject(value)) return null;
  const versions = {};
  for (const key of versionFields) {
    const version = value[key];
    if (version === undefined) continue;
    const normalized = typeof version === "string" ? version.trim() : "";
    if (!normalized) return null;
    versions[key] = normalized;
  }
  return versions;
}

function outdatedFailure(error) {
  return { ok: false, updates: new Map(), error };
}

function parseOutdatedEntries(data, code) {
  if (!isObject(data)) return outdatedFailure("expected an npm outdated JSON object");
  if (isObject(data.error)) {
    const error = [data.error.code, data.error.summary].filter((message) => typeof message === "string").join(": ");
    return outdatedFailure(error || "npm outdated reported an error");
  }
  if (code > 1) return outdatedFailure("npm outdated failed");
  const updates = new Map();
  for (const [name, value] of Object.entries(data)) {
    const versions = parseOutdatedVersions(value);
    if (!versions) return outdatedFailure(`invalid npm outdated versions for ${name}`);
    updates.set(name, versions);
  }
  return { ok: true, updates };
}

export function parseNpmOutdatedJson(stdout, code) {
  const timeout = timeoutDetail(code, queryTimeout);
  if (timeout) return outdatedFailure(timeout);
  const text = stripAnsi(stdout).trim();
  if (!text) return code === 0 ? { ok: true, updates: new Map() } : outdatedFailure("npm outdated returned no JSON");
  let data;
  try { data = JSON.parse(text); } catch { return outdatedFailure("invalid npm outdated JSON"); }
  return parseOutdatedEntries(data, code);
}

function manifestVersion(path) {
  const manifest = join(path, "package.json");
  try {
    const version = JSON.parse(readFileSync(manifest, "utf8"))?.version;
    return typeof version === "string" ? version.trim() || undefined : undefined;
  } catch (error) {
    const { code = error.name } = error;
    if (code !== "ENOENT") console.warn(`  OMO version unavailable: ${manifest} (${code})`);
  }
}

function readInstalledVersion(pkg) {
  const { type, installedPath, pinned } = pkg;
  if (type === "npm") {
    pkg.version = manifestVersion(installedPath);
    return;
  }
  const result = run("git", ["-C", installedPath, "rev-parse", "--short=7", "HEAD"], { timeout: queryTimeout });
  if (result.code === 0) pkg.version = result.stdout.trim() || undefined;
  else if (result.code !== 128) pkg.versionError = `git rev-parse HEAD: ${commandError(result, queryTimeout)}`;
  else if (!pinned) pkg.version = manifestVersion(installedPath);
}

function npmUpdates(npmStore) {
  const manifest = join(npmStore, "package.json");
  const missing = !existsSync(manifest) ? `${manifest} not found` : !available("npm") ? "npm not found" : undefined;
  if (missing) {
    console.log(`  skip npm outdated: ${missing}`);
    return;
  }
  const result = run("npm", ["outdated", "--json"], { cwd: npmStore, timeout: queryTimeout });
  const parsed = parseNpmOutdatedJson(result.stdout, result.code);
  if (parsed.ok) return parsed.updates;
  const output = result.code === 124 ? parsed.error : result.stderr.trim() || parsed.error;
  recordFailure(section, "npm outdated --json", { code: result.code, output });
}

function npmLatest(updates, name) {
  return updates?.get(name)?.latest;
}

function recordPinned({ name, version }, updates) {
  const latest = npmLatest(updates, name);
  const detail = latest && latest !== version ? `pinned; latest ${latest}` : "pinned";
  record(section, name, "skipped", { version, detail });
}

function eligibleExtensions(packages, updates) {
  const eligible = [];
  for (const pkg of packages) {
    if (pkg.type === "local") {
      record(section, pkg.name, "skipped", { detail: "local package" });
      continue;
    }
    readInstalledVersion(pkg);
    if (pkg.type === "npm" && pkg.pinned) recordPinned(pkg, updates);
    else eligible.push(pkg);
  }
  return eligible;
}

function recordNpmCheck({ name, version }, updates) {
  const latest = npmLatest(updates, name);
  if (latest && latest !== version) return record(section, name, "available", { from: version, to: latest });
  record(section, name, updates && version ? "up-to-date" : "checked", { version });
}

function checkExtensions(packages, updates) {
  for (const pkg of packages) {
    if (pkg.type === "npm") recordNpmCheck(pkg, updates);
    else if (pkg.versionError) record(section, pkg.name, "failed", { detail: pkg.versionError });
    else if (pkg.pinned) record(section, pkg.name, "checked", { version: pkg.version, detail: `pinned Git ref ${pkg.pinSpec}; update may reset and clean the checkout` });
    else record(section, pkg.name, "checked", pkg.version ? { version: pkg.version } : { detail: "git package" });
  }
}

function failExtensions(packages, detail) {
  for (const { name, version, versionError } of packages) {
    record(section, name, "failed", { version, detail: versionError ? `${detail}; ${versionError}` : detail });
  }
}

function recordPinnedGitChange({ name, version, pinSpec }, { installedPath, version: head }) {
  if (!head) return record(section, name, "failed", { version, detail: `post-upgrade Git HEAD unavailable for pinned ref ${pinSpec}` });
  const result = run("git", ["-C", installedPath, "rev-parse", "--short=7", "--verify", "--end-of-options", `${pinSpec}^{commit}`], { timeout: queryTimeout });
  if (result.code) return record(section, name, "failed", { version, detail: `git rev-parse pinned ref ${pinSpec}: ${commandError(result, queryTimeout)}` });
  const expected = result.stdout.trim();
  if (head !== expected) return record(section, name, "failed", { version: head, detail: `pinned Git ref ${pinSpec} resolves to ${expected}; installed HEAD ${head}` });
  const detail = `pinned Git ref ${pinSpec} verified`;
  if (version === head) return record(section, name, "checked", { version: head, detail });
  record(section, name, "upgraded", { from: version, to: head, detail });
}

function recordExtensionChange(before, after, target) {
  const { name, version, pinSpec, versionError } = before;
  if (versionError) return record(section, name, "failed", { version, detail: versionError });
  if (!after) {
    const detail = target ? `target ${target}; installed unavailable` : "missing from post-upgrade extension list";
    return record(section, name, "failed", { version, detail });
  }
  readInstalledVersion(after);
  if (after.versionError) return record(section, name, "failed", { version, detail: after.versionError });
  if (pinSpec) return recordPinnedGitChange(before, after);
  recordVersionChange(section, name, version, after.version, true, target);
}

function upgradeExtensions(packages, agentDir, targets) {
  if (!packages.length) return;
  for (const pkg of packages) {
    if (pkg.pinned) console.log(`  warning: pinned Git ref ${pkg.pinSpec}; omo may reset and clean the checkout`);
  }
  const update = run("omo", extensionUpdate, { timeout: updateTimeout });
  if (update.code) return failExtensions(packages, `omo ${extensionUpdate.join(" ")}: ${commandError(update, updateTimeout)}`);
  const currentPackages = readSettingsPackages(agentDir);
  if (!currentPackages) return failExtensions(packages, "post-upgrade settings unavailable");
  const current = new Map(currentPackages.map((pkg) => [pkg.source, pkg]));
  for (const pkg of packages) {
    const target = pkg.type === "npm" ? npmLatest(targets, pkg.name) : undefined;
    recordExtensionChange(pkg, current.get(pkg.source), target);
  }
}

function omoExtensions(upgrading, agentDir) {
  console.log("checking installed OMO extensions...");
  const packages = readSettingsPackages(agentDir);
  if (!packages) return;
  console.log(`  upgrade: omo ${extensionUpdate.join(" ")}`);
  if (!packages.length) return record(section, extensions, upgrading ? "up-to-date" : "checked", { detail: "none installed" });
  const updates = packages.some((pkg) => pkg.type === "npm" && (!upgrading || !pkg.pinned)) ? npmUpdates(join(agentDir, "npm")) : undefined;
  const eligible = eligibleExtensions(packages, updates);
  if (upgrading) upgradeExtensions(eligible, agentDir, updates);
  else checkExtensions(eligible, updates);
}

function omoCatalogs(upgrading) {
  console.log(`  upgrade: omo ${catalogUpdate.join(" ")}`);
  if (!upgrading) return record(section, catalogs, "checked", { detail: "refresh on --up" });
  const update = run("omo", catalogUpdate, { timeout: updateTimeout });
  if (update.code) return record(section, catalogs, "failed", { detail: commandError(update, updateTimeout) });
  record(section, catalogs, "checked", { detail: "refreshed" });
}

export function omoPackages(upgrading) {
  header(13, title);
  if (!available("omo")) return record(section, title, "skipped", { detail: "omo not installed" });
  omoExtensions(upgrading, resolveOmoAgentDir());
  omoCatalogs(upgrading);
}
