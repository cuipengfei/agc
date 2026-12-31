import { readFileSync } from "node:fs";
import { join } from "node:path";
import { paint } from "./runtime.js";

export const summary = [];

export function stripAnsi(text) {
  return String(text ?? "").replace(/\x1b(?:\[[0-?]*[ -/]*[@-~]|\][^\x07]*(?:\x07|\x1b\\))/g, "");
}

export function record(section, name, kind, fields = {}) {
  summary.push({ section, name, kind, ...fields });
  if (kind === "failed") process.exitCode = 1;
}

export function parseNcuOutdated(output) {
  return stripAnsi(output).split(/\r?\n/).flatMap((line) => {
    const match = line.match(/^\s*(\S+)\s+(\S+)\s+→\s+(\S+)\s*$/);
    return match ? [{ name: match[1], from: match[2], to: match[3] }] : [];
  });
}

export function extractShortError(output, code) {
  const rows = stripAnsi(output).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const message = (rows.find((line) => /error|fail|denied|refused|timeout|in progress|not found/i.test(line)) ?? rows[0] ?? "command failed")
    .replace(/FAILED\s+/g, "").replace(/already latest/g, "up to date").replace(/\s+/g, " ");
  return `${message.slice(0, 120)}${code ? ` (rc=${code})` : ""}`;
}

export function recordFailure(section, name, result, fields = {}) {
  record(section, name, "failed", { ...fields, detail: extractShortError(result.output, result.code) });
}

export function cleanVersion(output) {
  return stripAnsi(output).match(/\bv?(\d+\.\d+(?:\.\d+)?(?:[-+][\w.-]+)?)(?=\s|$|\))/)?.[1];
}

export function parseToolList(output) {
  const tools = new Map();
  for (const line of stripAnsi(output).split(/\r?\n/)) {
    if (/^\s*-\s/.test(line)) continue;
    const match = line.match(/^\s*(\S+)\s+v?(\d[^\s]*)/);
    if (match) tools.set(match[1].split(/[/:]/).at(-1), match[2]);
  }
  return tools;
}

export function parseMiseOutdated(output) {
  const tools = new Map();
  for (const line of stripAnsi(output).split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/);
    const versions = parts.slice(1).filter((part) => /^v?\d/.test(part));
    if (versions.length >= 2) tools.set(parts[0].split(/[/:]/).at(-1), { from: versions.at(-2).replace(/^v/, ""), to: versions.at(-1).replace(/^v/, "") });
  }
  return tools;
}

export function packageVersion(root, name) {
  const path = join(root, "node_modules", name, "package.json");
  try {
    const version = JSON.parse(readFileSync(path, "utf8"))?.version;
    return typeof version === "string" && version.trim() ? version : undefined;
  } catch { return undefined; }
}

export function recordPackages(section, packages, kind, detail) {
  for (const { name, from, to } of packages) {
    record(section, name, kind, { from, to, ...(detail ? { detail } : {}) });
  }
}

export function recordPackageUpgrade(section, root, { name, from, to, beforeInstalled }, displayName = name) {
  const before = beforeInstalled || from.replace(/^[~^=v]+/, "");
  recordVersionChange(section, displayName, before, packageVersion(root, name), undefined, to);
}

const prereleaseIdentifier = "(?:0|[1-9]\\d*|\\d*[A-Za-z-][0-9A-Za-z-]*)";
const semverPattern = new RegExp(
  `^(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)(?:-(${prereleaseIdentifier}(?:\\.${prereleaseIdentifier})*))?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?$`,
);

function meetsTarget(actual, target) {
  const installed = actual.replace(/^v/, "");
  const expected = target.replace(/^[~^=]?v?/, "");
  const installedVersion = semverPattern.exec(installed);
  const targetVersion = semverPattern.exec(expected);
  if (!installedVersion || !targetVersion) return false;
  if (installedVersion[1] && !targetVersion[1]) return false;
  return Bun.semver.order(installed, expected) >= 0;
}

const numericVersion = /^\d+(?:\.\d+)*$/;

function meetsMiseTarget(actual, target) {
  if (actual === target) return true;
  if (!numericVersion.test(actual) || !numericVersion.test(target)) return meetsTarget(actual, target);
  const installed = actual.split(".");
  const expected = target.split(".");
  const count = Math.max(installed.length, expected.length);
  for (let i = 0; i < count; i++) {
    const installedPart = BigInt(installed[i] ?? "0");
    const targetPart = BigInt(expected[i] ?? "0");
    if (installedPart !== targetPart) return installedPart > targetPart;
  }
  return true;
}

export function recordMiseUpgrade(name, before, after, target) {
  return recordVersionChange("mise", name, before, after, undefined, target, meetsMiseTarget);
}

export function recordVersionChange(section, name, before, after, allowUnversioned = false, target = undefined, acceptsTarget = meetsTarget) {
  if (target != null && (!after || !acceptsTarget(after, target))) {
    return record(section, name, "failed", { version: before, detail: `target ${target}; installed ${after || "unavailable"}` });
  }
  if (!after) {
    if (allowUnversioned && !before) return record(section, name, "checked", { detail: "no version reported" });
    return record(section, name, "failed", { version: before, detail: "post-upgrade version unavailable" });
  }
  if (before === after) return record(section, name, "up-to-date", { version: after });
  record(section, name, "upgraded", { from: before, to: after });
}

const clean = (text) => stripAnsi(text).replace(/already latest/g, "up to date").replace(/FAILED\s+/g, "").replace(/\s+/g, " ").trim();
const clip = (text, max) => text.length > max ? `${text.slice(0, max - 1)}…` : text;

function formatSummaryCounts(upgrading, count) {
  const counts = [`checked: ${count()}`, `${upgrading ? "upgraded" : "available"}: ${count(upgrading ? "upgraded" : "available")}`, `up to date: ${count("up-to-date")}`];
  if (count("checked")) counts.push(`checked only: ${count("checked")}`);
  if (count("skipped")) counts.push(`skipped: ${count("skipped")}`);
  counts.push(`failed: ${count("failed")}`);
  return `  ${counts.join(" | ")}`;
}

function formatSummaryItem(item, sectionWidth, nameWidth) {
  const hasFrom = item.from != null;
  const hasTo = item.to != null;
  const info = hasFrom && hasTo ? `${item.from} -> ${item.to}` : item.from ?? item.to ?? item.version ?? "";
  const partial = hasFrom && !hasTo ? "target version unavailable" : !hasFrom && hasTo ? "previous version unavailable" : "";
  const details = [item.detail, partial].filter(Boolean).map(clean);
  const detail = details.length ? `(${details.join("; ")})` : "";
  return `    ${clip(`[${item.section}]`, 16).padEnd(sectionWidth)}  ${clip(clean(item.name), 44).padEnd(nameWidth)}  ${[clean(info), detail].filter(Boolean).join(" ")}`.trimEnd();
}

export function printSummary(mode, upgrading) {
  const groups = [
    ["upgraded", "Upgraded", 92], ["available", "Updates available", 93],
    ["failed", "Failed", 91], ["skipped", "Skipped", 93],
    ["up-to-date", "Up to date", 0], ["checked", "Checked", 96],
  ];
  const count = (kind) => kind === undefined ? summary.length : summary.filter((item) => item.kind === kind).length;
  console.log(`\n${paint(`== summary (${mode.slice(2)}) ==`, 96)}`);
  console.log(formatSummaryCounts(upgrading, count));
  const sectionWidth = Math.min(16, Math.max(0, ...summary.map((item) => item.section.length + 2)));
  const nameWidth = Math.min(44, Math.max(0, ...summary.map((item) => clean(item.name).length)));
  for (const [kind, title, color] of groups) {
    const items = summary.filter((item) => item.kind === kind);
    if (!items.length) continue;
    console.log(`\n${paint(`  ${title} (${items.length})`, color)}`);
    for (const item of items) {
      console.log(formatSummaryItem(item, sectionWidth, nameWidth));
    }
  }
}
