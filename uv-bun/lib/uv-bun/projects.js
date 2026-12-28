import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { available, fail, header, home, lines, ncu, run, status } from "./runtime.js";
import { extractShortError, packageVersion, parseNcuOutdated, record, recordFailure, recordPackageUpgrade } from "./summary.js";
import { goServices } from "./go-services.js";

export function projects(upgrading) {
  header(6, "projects");
  goServices(upgrading);
  const config = join(home, ".config/opencode");
  console.log("  -- ~/.config/opencode --");
  if (!existsSync(join(config, "package.json"))) {
    console.log("    no package.json, skip");
    record("projects", "opencode config", "skipped", { detail: "package.json not found" });
  } else if (!available("ncu")) {
    console.log("    ncu not found, skip");
    record("projects", "opencode config", "skipped", { detail: "ncu not found" });
  }
  else {
    console.log("    checking...");
    const result = ncu([], config);
    if (result.code) {
      fail(`    FAILED ncu (rc=${result.code})`);
      lines(result.output, "    ");
      recordFailure("projects", "opencode config", result);
    } else {
      const outdated = parseNcuOutdated(result.output);
      if (!outdated.length) {
        console.log("    up to date");
        record("projects", "opencode config", "up-to-date");
      } else {
        lines(outdated.map(({ name, from, to }) => `${name}  ${from} → ${to}`).join("\n"), "    ");
        console.log(`    upgrade: ( cd ${config} && ncu -u && bun install )`);
        if (!upgrading) {
          for (const { name, from, to } of outdated) record("projects", `${name} (config)`, "available", { from, to });
        } else if (!available("bun")) {
          console.log("    bun not found, skip");
          for (const { name, from, to } of outdated) record("projects", `${name} (config)`, "skipped", { from, to, detail: "bun not found" });
        } else {
          console.log("    upgrading...");
          for (const pkg of outdated) pkg.beforeInstalled = packageVersion(config, pkg.name);
          const updated = ncu(["-u"], config);
          lines(updated.output, "    ");
          const installed = updated.code ? updated : run("bun", ["install"], { cwd: config });
          if (!updated.code) lines(installed.output, "    ");
          status(installed, "opencode config upgrade");
          for (const pkg of outdated) {
            const displayName = `${pkg.name} (config)`;
            if (installed.code) recordFailure("projects", displayName, installed, { from: pkg.from, to: pkg.to });
            else recordPackageUpgrade("projects", config, pkg, displayName);
          }
        }
      }
    }
  }
}

export function tokscale(upgrading) {
  header(7, "tokscale");
  console.log("checking tokscale...");
  if (!available("tokscale")) {
    console.log("  tokscale not found, skip");
    return record("tokscale", "tokscale", "skipped", { detail: "not installed" });
  }
  console.log("  upgrade: tokscale submit --month && tokscale submit --week");
  const results = [];
  for (const [period, label] of [["--month", "current month"], ["--week", "last 7 days"]]) {
    console.log(upgrading ? `  submitting ${label}...` : `  checking ${label}...`);
    const args = ["submit", period, ...(upgrading ? [] : ["--dry-run"])];
    const result = run("tokscale", args);
    lines(result.output);
    status(result, `tokscale ${args.join(" ")}`);
    results.push({ period, result });
  }
  const detail = upgrading ? "submitted" : "dry-run ok";
  if (results.every(({ result }) => !result.code)) record("tokscale", "tokscale (month + week)", "checked", { detail });
  else for (const { period, result } of results) {
    if (result.code) recordFailure("tokscale", `tokscale (${period.slice(2)})`, result);
    else record("tokscale", `tokscale (${period.slice(2)})`, "checked", { detail });
  }
}

function skillSnapshot() {
  const path = join(home, ".agents/.skill-lock.json");
  if (!existsSync(path)) return new Map();
  const data = JSON.parse(readFileSync(path, "utf8"));
  return new Map(Object.entries(data.skills ?? {}).map(([name, skill]) => [name, (skill.commit || skill.skillFolderHash || "").slice(0, 7)]));
}

export function skills(upgrading) {
  header(8, "skills (agent skill packages)");
  if (!available("skills")) {
    console.log("  skills not found, skip");
    return record("skills", "agent skills", "skipped", { detail: "not installed" });
  }
  let before;
  try { before = skillSnapshot(); } catch (error) {
    fail(`  FAILED skill lock snapshot (${error.message})`);
    return record("skills", "agent skills", "failed", { detail: "skill lock snapshot failed" });
  }
  if (!upgrading) {
    console.log("checking global skills for codex, claude-code, pi, opencode (timeout 60s)...");
    const result = run("timeout", ["60", "skills", "ls", "-a", "codex", "-a", "claude-code", "-a", "pi", "-a", "opencode", "-g"]);
    if (result.code) {
      if (result.code === 124) fail("  TIMEOUT skills ls -a ... -g after 60s");
      else {
        status(result, "skills ls -a ... -g");
        lines(result.output);
      }
      return record("skills", "agent skills", "failed", { detail: result.code === 124 ? "timeout after 60s" : extractShortError(result.output, result.code) });
    }
    lines(result.output.split("\n").filter((line) => !/NODE_TLS_REJECT|trace-warnings/.test(line)).join("\n"));
    record("skills", "agent skills", "checked", { version: `${before.size} skills` });
  }
  console.log("  upgrade: skills update -g -y");
  if (!upgrading) return;
  console.log("  upgrading (timeout 300s)...");
  const result = run("timeout", ["300", "skills", "update", "-g", "-y"], { input: "" });
  if (result.code === 124) fail("  TIMEOUT skills update -g -y after 300s");
  else {
    if (result.code) lines(result.output.split("\n").filter((line) => /error|fail|warning|denied|refused|timeout|ENOENT|EACCES|ETIMEDOUT/i.test(line)).join("\n"));
    status(result, "skills update -g -y");
  }
  if (result.code) return record("skills", "agent skills", "failed", { detail: result.code === 124 ? "timeout after 300s" : extractShortError(result.output, result.code) });
  let after;
  try { after = skillSnapshot(); } catch (error) {
    fail(`  FAILED skill lock snapshot (${error.message})`);
    return record("skills", "agent skills", "failed", { detail: "post-upgrade skill lock snapshot failed" });
  }
  let unchanged = 0;
  for (const [name, from] of before) {
    if (!after.has(name)) record("skills", name, "failed", { version: from, detail: "missing from post-upgrade skill lock" });
    else if (after.get(name) !== from) record("skills", name, "upgraded", { from, to: after.get(name) });
    else unchanged++;
  }
  for (const [name, to] of after) {
    if (!before.has(name)) record("skills", name, "upgraded", { to, detail: "newly installed" });
  }
  if (unchanged || (!before.size && !after.size)) {
    const allUnchanged = unchanged === before.size && unchanged === after.size;
    record("skills", allUnchanged ? "agent skills" : "agent skills (unchanged)", "up-to-date", { version: `${unchanged} skills` });
  }
}

