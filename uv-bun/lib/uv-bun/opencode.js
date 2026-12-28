import { available, header, lines, run } from "./runtime.js";
import { extractShortError, record, recordVersionChange, stripAnsi } from "./summary.js";

const section = "opencode";
const title = "OpenCode plugins";
const outdated = "update available";
const checkFailed = "check failed";
const timeoutSeconds = { check: 60, update: 300 };
const pluginKey = (runtime, name) => `${runtime}:${name}`;
const pluginLabel = ({ runtime, name }) => `${name} (${runtime.toLowerCase()})`;

function parseCheckRow(line, runtime) {
  if (!runtime) return;
  const match = /^\s+(\S+)(?:\s+(\S+))?\s+\((current|update available|check failed)\)$/.exec(line);
  if (!match) return;
  const [, name, version, status] = match;
  return { runtime, name, version, status };
}

function parseCheckList(text) {
  const rows = new Map();
  let runtime;
  let expectedRow;
  let unexpected;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line) continue;
    if (/^(Server|TUI)$/.test(line)) {
      unexpected ??= expectedRow;
      runtime = expectedRow = line;
      continue;
    }
    const plugin = parseCheckRow(line, runtime);
    if (plugin) {
      rows.set(pluginKey(runtime, plugin.name), plugin);
      expectedRow = undefined;
    } else {
      unexpected ??= line;
      // An unrecognized heading cannot lend rows the previous runtime.
      if (line.trimStart() === line) runtime = undefined;
    }
  }
  return { rows, unexpected: unexpected || expectedRow };
}

function parseOpencodePluginUpdate(output) {
  let updated = false;
  const failed = new Map();
  for (const line of stripAnsi(output).split(/\r?\n/)) {
    const match = /^(Updated|Failed to (?:update|check)) (Server|TUI) plugin "([^"]+)"(?::\s*(.*))?$/.exec(line.trim());
    if (!match) continue;
    const [, action, runtime, name, reason] = match;
    if ((action === "Updated") !== (reason === undefined)) continue;
    if (reason === undefined) updated = true;
    else failed.set(pluginKey(runtime, name), { runtime, name, reason });
  }
  return { updated, failed };
}

function runPluginCommand(action) {
  console.log(`  opencode plugin ${action}`);
  const result = run("opencode", ["plugin", action], { timeout: timeoutSeconds[action] * 1000 });
  lines(result.output);
  return result;
}

function commandError(action, { code, output }) {
  if (code === 124) return `timeout after ${timeoutSeconds[action]}s (rc=124)`;
  return extractShortError(output, code);
}

function hasStatus(rows, status) {
  for (const row of rows.values()) {
    if (row.status === status) return true;
  }
  return false;
}

function checkError(result, { rows, empty, unexpected }) {
  if (result.code === 124) return commandError("check", result);
  if (unexpected) return `unexpected output: ${extractShortError(unexpected, result.code)}`;
  if (result.code && (result.code !== 1 || !hasStatus(rows, checkFailed))) return commandError("check", result);
  if (!rows.size && !empty) return "empty plugin list output";
}

function checkPlugins(label) {
  const result = runPluginCommand("check");
  const output = stripAnsi(result.output);
  const empty = output.trim() === "No package plugins found";
  const list = empty ? { rows: new Map(), empty } : parseCheckList(output);
  const error = checkError(result, list);
  if (!error) return list;
  const detail = `${label}: ${error}`;
  record(section, title, "failed", { detail });
  return { rows: list.rows, error: detail };
}

function recordPluginFailure(plugin, detail) {
  record(section, pluginLabel(plugin), "failed", { version: plugin.version, detail: detail || "plugin update failed" });
}

function recordCheck(plugin) {
  const { status, version } = plugin;
  if (status === checkFailed) return recordPluginFailure(plugin, status);
  const name = pluginLabel(plugin);
  if (status === outdated) return record(section, name, "available", { version, detail: status });
  record(section, name, "up-to-date", { version });
}

function recordUpgradeResult(plugin, after, missingDetail) {
  if (plugin.status === checkFailed) return recordCheck(plugin);
  if (!after) return recordPluginFailure(plugin, missingDetail);
  if (after.status === checkFailed) return recordPluginFailure(plugin, "post-upgrade check failed");
  if (after.status === outdated) return recordPluginFailure(plugin, "still outdated after update");
  if (plugin.status === "current" && plugin.version === after.version) return recordCheck(after);
  recordVersionChange(section, pluginLabel(plugin), plugin.version, after.version, true);
}

function recordUnverifiedUpdate(plugins, failed, detail) {
  for (const [key, plugin] of plugins) {
    if (failed.has(key)) continue;
    if (plugin.status === outdated) recordPluginFailure(plugin, detail);
    else recordCheck(plugin);
  }
}

function recheckPlugins(plugins, failed) {
  const { rows, error } = checkPlugins("post-upgrade check failed");
  const missingDetail = error || "missing from post-upgrade plugin list";
  for (const [key, plugin] of plugins) {
    if (!failed.has(key)) recordUpgradeResult(plugin, rows.get(key), missingDetail);
  }
  for (const [key, plugin] of rows) {
    if (plugin.status === checkFailed && !plugins.has(key) && !failed.has(key)) recordPluginFailure(plugin, "post-upgrade check failed");
  }
}

function upgradePlugins(plugins) {
  const result = runPluginCommand("update");
  const { updated, failed } = parseOpencodePluginUpdate(result.output);
  for (const [key, item] of failed) recordPluginFailure(plugins.get(key) || item, item.reason);
  const { code } = result;
  if (code > 1 || (code && updated && !failed.size)) {
    record(section, title, "failed", { detail: commandError("update", result) });
  }
  if (code && !updated) return recordUnverifiedUpdate(plugins, failed, `plugin update failed: ${commandError("update", result)}`);
  recheckPlugins(plugins, failed);
}

export function opencodePlugins(upgrading) {
  header(12, title);
  if (!available("opencode")) {
    console.log("  opencode not found, skip");
    return record(section, title, "skipped", { detail: "opencode not installed" });
  }
  const { rows, empty, error } = checkPlugins("plugin check failed");
  console.log("  upgrade: opencode plugin update");
  if (!error && empty) return record(section, title, upgrading ? "up-to-date" : "checked", { detail: "none installed" });
  if (!error && upgrading && hasStatus(rows, outdated)) return upgradePlugins(rows);
  for (const plugin of rows.values()) recordCheck(plugin);
}
