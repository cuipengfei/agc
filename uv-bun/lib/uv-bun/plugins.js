import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { available, fail, header, home, lines, run, status } from "./runtime.js";
import { extractShortError, record, recordFailure, recordVersionChange, stripAnsi } from "./summary.js";

function pluginJson(result, section, name) {
  if (result.code) {
    status(result, name);
    recordFailure(section, name, result);
    return null;
  }
  try { return JSON.parse(result.stdout); } catch {
    fail(`  FAILED ${name} (invalid JSON)`);
    record(section, name, "failed", { detail: "invalid JSON response" });
    return null;
  }
}

function parseBunOutdated(output) {
  const updates = new Map();
  let currentColumn = 1;
  let latestColumn = 3;
  for (const line of stripAnsi(output).split(/\r?\n/)) {
    if (!/^\s*[|│]/.test(line)) continue;
    const columns = line.trim().split(/[|│]/).slice(1, -1).map((part) => part.trim());
    if (columns[0] === "Package") {
      currentColumn = columns.indexOf("Current");
      latestColumn = columns.indexOf("Latest");
    } else if (columns[0] && !/^[-─]+$/.test(columns[0]) && columns[currentColumn] && columns[latestColumn]) {
      updates.set(columns[0], { from: columns[currentColumn], to: columns[latestColumn] });
    }
  }
  return updates;
}

export function codexPlugins(upgrading) {
  header(9, "Codex plugins");
  if (!available("codex")) {
    console.log("  codex not found, skip");
    return record("codex", "Codex plugins", "skipped", { detail: "codex not installed" });
  }
  console.log("checking installed Codex plugin versions...");
  const list = run("codex", ["plugin", "list", "--json"]);
  const data = pluginJson(list, "codex", "codex plugin list");
  if (!data) { lines(list.output); return; }
  const before = data.installed ?? [];
  function versions(plugins, label) {
    console.log(`  ${label} versions:`);
    for (const plugin of [...plugins].sort((a, b) => (a.pluginId ?? "").localeCompare(b.pluginId ?? ""))) console.log(`    ${plugin.pluginId ?? "(unknown)"}: ${plugin.version || "(no version)"}`);
    if (!plugins.length) console.log("    none");
  }
  versions(before, "before");
  console.log("  upgrade: codex plugin marketplace upgrade --json");
  if (!upgrading) {
    for (const plugin of before) record("codex", plugin.pluginId ?? plugin.name, "checked", { version: plugin.version });
    if (!before.length) record("codex", "Codex plugins", "checked", { detail: "none installed" });
    return;
  }
  console.log("  refreshing Codex marketplaces...");
  const refresh = run("codex", ["plugin", "marketplace", "upgrade", "--json"]);
  lines(refresh.output);
  const marketplace = pluginJson(refresh, "codex", "codex plugin marketplace upgrade");
  if (!marketplace) return;
  if (marketplace.errors?.length) {
    lines(marketplace.errors.map(String).join("\n"));
    fail("  FAILED codex plugin marketplace upgrade (reported errors)");
    return record("codex", "Codex marketplaces", "failed", { detail: extractShortError(marketplace.errors.map(String).join("\n"), 0) });
  }
  console.log("  re-installing installed Codex plugins...");
  const failures = new Set();
  for (const plugin of before) {
    const id = plugin.pluginId ?? plugin.name;
    if (!plugin.name) {
      record("codex", id ?? "unknown plugin", "skipped", { version: plugin.version, detail: "plugin name missing" });
      failures.add(id);
      continue;
    }
    console.log(`    ${id}`);
    const args = ["plugin", "add", plugin.name, ...(plugin.marketplaceName ? ["--marketplace", plugin.marketplaceName] : []), "--json"];
    const result = run("codex", args);
    lines(result.output);
    if (result.code) {
      fail(`    FAILED ${id} (rc=${result.code})`);
      recordFailure("codex", id, result, { version: plugin.version });
      failures.add(id);
    }
  }
  const afterList = run("codex", ["plugin", "list", "--json"]);
  const afterData = pluginJson(afterList, "codex", "codex plugin list after upgrade");
  if (!afterData) { lines(afterList.output); return; }
  const after = afterData.installed ?? [];
  versions(after, "after");
  const current = new Map(after.map((plugin) => [plugin.pluginId ?? plugin.name, plugin.version]));
  console.log("  version changes:");
  for (const plugin of before) {
    const id = plugin.pluginId ?? plugin.name;
    if (failures.has(id)) continue;
    if (!current.has(id)) record("codex", id, "failed", { version: plugin.version, detail: "missing from post-upgrade plugin list" });
    else {
      const to = current.get(id);
      if (plugin.version !== to) console.log(`    ${id}: ${plugin.version ?? "?"} -> ${to ?? "?"}`);
      recordVersionChange("codex", id, plugin.version, to, true);
    }
  }
  if (!before.length) record("codex", "Codex plugins", "up-to-date", { detail: "none installed" });
}

export function ompPlugins(upgrading) {
  header(10, "OMP plugins");
  const plugins = join(home, ".omp/plugins");
  const manifest = join(plugins, "package.json");
  const missing = !existsSync(manifest) ? "~/.omp/plugins/package.json not found" : !available("bun") ? "bun not found" : !available("omp") ? "omp not found" : null;
  if (missing) {
    console.log(`  ${missing}, skip`);
    return record("omp", "OMP plugins", "skipped", { detail: missing });
  }
  console.log("installed OMP plugins...");
  const list = run("omp", ["plugin", "list", "--json"]);
  lines(list.output);
  const data = pluginJson(list, "omp", "omp plugin list --json");
  if (!data) return;
  const pluginMap = (value) => new Map([...(value.npm ?? []), ...(value.marketplace ?? [])].map((plugin) => [plugin.name, plugin.version]));
  const beforeMap = pluginMap(data);
  let dependencies;
  try { dependencies = JSON.parse(readFileSync(manifest, "utf8")).dependencies ?? {}; } catch (error) {
    fail(`  FAILED OMP plugin manifest (${error.message})`);
    return record("omp", "OMP plugins", "failed", { detail: "invalid plugin package.json" });
  }
  const gitSources = Object.entries(dependencies).filter(([, source]) => /^(?:github:|https?:\/\/|git\+|git@)/.test(source));
  if (gitSources.length) { console.log("configured OMP Git plugin sources..."); lines(gitSources.map(([, source]) => source).join("\n")); }
  else console.log("  no OMP Git plugin sources");
  console.log("checking OMP registry plugins...");
  const outdated = run("bun", ["outdated"], { cwd: plugins });
  lines(outdated.output);
  if (outdated.code) {
    status(outdated, "bun outdated");
    return recordFailure("omp", "OMP registry plugins", outdated);
  }
  const updates = parseBunOutdated(outdated.output);
  console.log("  upgrade: omp plugin install <package>@latest --force");
  if (!upgrading) {
    for (const [name, version] of beforeMap) record("omp", name, updates.has(name) ? "available" : "checked", updates.get(name) ?? { version });
    for (const [name, versions] of updates) if (!beforeMap.has(name)) record("omp", name, "available", versions);
    if (!beforeMap.size && !updates.size) record("omp", "OMP plugins", "checked", { detail: "none installed" });
    return;
  }
  const failures = new Set();
  if (!updates.size) console.log("  no outdated OMP registry plugins");
  for (const name of updates.keys()) {
    console.log(`  upgrading ${name} to latest via OMP...`);
    const result = run("omp", ["plugin", "install", `${name}@latest`, "--force"]);
    lines(result.output);
    status(result, `omp plugin install ${name}@latest`);
    if (result.code) { recordFailure("omp", name, result, { version: beforeMap.get(name) }); failures.add(name); }
  }
  for (const [name, source] of gitSources) {
    console.log(`  refreshing Git plugin via OMP: ${source}`);
    const result = run("omp", ["plugin", "install", source, "--force"]);
    lines(result.output);
    status(result, `omp plugin install ${source}`);
    if (result.code) { recordFailure("omp", name, result, { version: beforeMap.get(name) }); failures.add(name); }
  }
  console.log("  upgrading marketplace plugins via OMP...");
  const update = run("omp", ["plugin", "upgrade"]);
  lines(update.output);
  status(update, "omp plugin upgrade");
  if (update.code) {
    recordFailure("omp", "OMP marketplace plugins", update);
    for (const plugin of data.marketplace ?? []) failures.add(plugin.name);
  }
  console.log("  verifying OMP plugins...");
  const doctor = run("omp", ["plugin", "doctor"]);
  lines(doctor.output);
  status(doctor, "omp plugin doctor");
  if (doctor.code) recordFailure("omp", "OMP plugin doctor", doctor);
  const afterList = run("omp", ["plugin", "list", "--json"]);
  const afterData = pluginJson(afterList, "omp", "omp plugin list after upgrade");
  if (!afterData) { lines(afterList.output); return; }
  const afterMap = pluginMap(afterData);
  for (const name of new Set([...beforeMap.keys(), ...afterMap.keys()])) {
    if (failures.has(name)) continue;
    if (!afterMap.has(name)) record("omp", name, "failed", { version: beforeMap.get(name), detail: "missing from post-upgrade plugin list" });
    else recordVersionChange("omp", name, beforeMap.get(name), afterMap.get(name), beforeMap.has(name));
  }
  if (!beforeMap.size && !afterMap.size) record("omp", "OMP plugins", "up-to-date", { detail: "none installed" });
}

export function herdrPlugins(upgrading) {
  header(11, "Herdr plugins");
  if (!available("herdr")) {
    console.log("  herdr not found, skip");
    return record("herdr", "Herdr plugins", "skipped", { detail: "herdr not installed" });
  }
  console.log("checking installed Herdr plugin versions...");
  const list = run("herdr", ["plugin", "list", "--json"]);
  const data = pluginJson(list, "herdr", "herdr plugin list --json");
  if (!data) { lines(list.output); return; }
  const before = data.result?.plugins ?? [];
  const fmt = (plugin) => `${plugin.version || "(no version)"}${plugin.source?.resolved_commit ? `@${plugin.source.resolved_commit.slice(0, 12)}` : ""}`;
  function versions(plugins, label) {
    console.log(`  ${label} versions:`);
    for (const plugin of [...plugins].sort((a, b) => (a.plugin_id ?? "").localeCompare(b.plugin_id ?? ""))) console.log(`    ${plugin.plugin_id ?? "(unknown)"}: ${fmt(plugin)}`);
    if (!plugins.length) console.log("    none");
  }
  versions(before, "before");
  console.log("  upgrade: herdr plugin update -y");
  if (!upgrading) {
    for (const plugin of before) record("herdr", plugin.plugin_id, "checked", { version: fmt(plugin) });
    if (!before.length) record("herdr", "Herdr plugins", "checked", { detail: "none installed" });
    return;
  }
  console.log("  upgrading Herdr plugins...");
  const update = run("herdr", ["plugin", "update", "-y"]);
  lines(update.output);
  status(update, "herdr plugin update -y");
  if (update.code) return recordFailure("herdr", "Herdr plugins", update);
  const afterList = run("herdr", ["plugin", "list", "--json"]);
  const afterData = pluginJson(afterList, "herdr", "herdr plugin list after upgrade");
  if (!afterData) { lines(afterList.output); return; }
  const after = afterData.result?.plugins ?? [];
  versions(after, "after");
  const versionMap = (plugins) => new Map(plugins.map((plugin) => [plugin.plugin_id, plugin.version ? fmt(plugin) : undefined]));
  const previous = versionMap(before);
  const current = versionMap(after);
  console.log("  version changes:");
  for (const id of new Set([...previous.keys(), ...current.keys()])) {
    if (!current.has(id)) record("herdr", id, "failed", { version: previous.get(id), detail: "missing from post-upgrade plugin list" });
    else {
      const from = previous.get(id);
      const to = current.get(id);
      if (to && from !== to) console.log(`    ${id}: ${from ?? "?"} -> ${to}`);
      recordVersionChange("herdr", id, from, to, previous.has(id));
    }
  }
  if (!previous.size && !current.size) record("herdr", "Herdr plugins", "up-to-date", { detail: "none installed" });
}

