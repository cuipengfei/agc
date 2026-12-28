import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { recordPackageUpgrade, recordVersionChange, summary } from "../uv-bun/summary.js";

const executable = new URL("../../bin/uv-bun", import.meta.url).pathname;
const fixture = `#!/bin/sh
name=\${0##*/}
echo "$name:$*" >> "$EVENTS"
install_package() {
  path="$1/node_modules/$2/package.json"
  case "$PACKAGE_OUTCOME" in
    unchanged) return ;;
    missing) rm -f "$path"; return ;;
    unreadable) printf '{broken' > "$path"; return ;;
  esac
  mkdir -p "$1/node_modules/$2"
  printf '{"version":"%s"}' "$3" > "$path"
}
case "$name" in
  which)
    case "$1" in
      ncu|bun|uv|mise|hc|herdr|apt|sudo|tokscale|skills|codex|omp) printf '%s/%s\\n' "$HOME/bin" "$1" ;;
      agy) [ "$TEST_DISABLE_AGY" != yes ] ;;
      opencode|omo) [ "$TEST_PLUGIN_TOOLS" = yes ] ;;
      *) exit 1 ;;
    esac ;;
  ncu)
    case "$*:$PWD" in
      -g*:*) printf 'global-pkg  %s → 2.0.0\\nbun add -g global-pkg@2.0.0\\n' "\${GLOBAL_FROM:-1.0.0}" ;;
      *:"$HOME"/.config/opencode) printf 'config-pkg  3.0.0 → 3.1.0\\n' ;;
      *) exit 2 ;;
    esac ;;
  bun)
    case "$*" in
      'pm untrusted -g') echo 'Found 0 untrusted dependencies with scripts.' ;;
      'add -g '*) install_package "$HOME/.bun/install/global" global-pkg "\${GLOBAL_ACTUAL:-2.0.0}" ;;
      install)
        case "$PWD" in
          "$HOME"/.config/opencode) install_package "$PWD" config-pkg "\${CONFIG_ACTUAL:-3.1.0}" ;;
          *) exit 2 ;;
        esac ;;
      outdated) printf '| Package | Current | Update | Latest |\\n| omp-example | 1.0.0 | 1.1.0 | 1.1.0 |\\n' ;;
      *) exit 2 ;;
    esac ;;
  uv)
    case "$*" in
      '--version') if [ -f "$HOME/uv-self" ]; then if [ "$TEST_MISSING_TOOL_VERSIONS" = yes ]; then echo 'version unavailable'; else echo 'uv 0.14.0'; fi; else echo 'uv 0.13.0'; fi ;;
      'self update') touch "$HOME/uv-self" ;;
      'tool list') if [ -f "$HOME/uv-tools" ]; then printf 'uv-example v1.1.0\\nuv-current v2.0.0\\n'; else printf 'uv-example v1.0.0\\nuv-current v2.0.0\\n'; fi ;;
      'tool upgrade --all') touch "$HOME/uv-tools" ;;
      *) exit 2 ;;
    esac ;;
  mise)
    case "$*" in
      '--version') if [ -f "$HOME/mise-self" ]; then echo 'mise 2026.12.18'; else echo 'mise 2026.12.10'; fi ;;
      'self-update -y') touch "$HOME/mise-self" ;;
      'ls --global') if [ -f "$HOME/mise-tools" ]; then printf 'yazi 26.9.1\\nrtk 1.4.0\\n'; else printf 'yazi 26.8.0\\nrtk 1.4.0\\n'; fi ;;
      'outdated --global') printf 'Tool Current Latest\\nyazi 26.8.0 26.9.1\\n' ;;
      'upgrade --global') touch "$HOME/mise-tools" ;;
      *) exit 2 ;;
    esac ;;
  hc)
    case "$*" in
      '--version') if [ -f "$HOME/hc-updated" ]; then echo 'hc 0.1.23'; else echo 'hc 0.1.22'; fi ;;
      update) touch "$HOME/hc-updated" ;;
      *) exit 2 ;;
    esac ;;
  agy)
    case "$*" in '--version') echo 'agy 1.0.0' ;; update) echo 'Error: update already in progress' >&2; exit 1 ;; *) exit 2 ;; esac ;;
  herdr)
    case "$*" in
      '--version') echo 'herdr 0.15.0' ;;
      'plugin list --json')
        if [ -f "$HOME/herdr-updated" ]; then if [ "$TEST_MISSING_TOOL_VERSIONS" = yes ]; then version=''; else version=1.1.0; fi; else version=1.0.0; fi
        extra=''
        if [ "$TEST_UNVERSIONED_PLUGINS" = yes ]; then extra=',{"plugin_id":"herdr-unversioned"}'; fi
        printf '{"result":{"plugins":[{"plugin_id":"herdr-example","version":"%s"}%s]}}\\n' "$version" "$extra" ;;
      'plugin update -y') touch "$HOME/herdr-updated" ;;
      *) exit 2 ;;
    esac ;;
  apt)
    case "$*" in
      'list --upgradable')
        echo 'Listing...'
        if [ ! -f "$HOME/apt-updated" ]; then echo 'apt-upgraded/stable 2.0 amd64 [upgradable from: 1.0]'; fi
        echo 'apt-phased/stable 4.0 amd64 [upgradable from: 3.0]' ;;
      *) exit 2 ;;
    esac ;;
  sudo)
    case "$*" in
      '-n true') : ;;
      *'apt update') : ;;
      *'apt upgrade -y') touch "$HOME/apt-updated"; printf 'Not upgrading yet due to phasing:\\n  apt-phased\\n1 upgraded, 0 newly installed, 0 to remove and 1 not upgraded.\\n' ;;
      *) exit 2 ;;
    esac ;;
  tokscale) echo 'submission ok' ;;
  skills)
    case "$*" in
      'ls '*) echo 'example-skill' ;;
      'update -g -y') cp "$HOME/skills-after.json" "$HOME/.agents/.skill-lock.json" ;;
      *) exit 2 ;;
    esac ;;
  codex)
    case "$*" in
      'plugin list --json')
        if [ -f "$HOME/codex-updated" ]; then version=1.1.0; else version=1.0.0; fi
        extra=''
        if [ "$TEST_UNVERSIONED_PLUGINS" = yes ]; then extra=',{"pluginId":"codex-unversioned","name":"codex-unversioned"}'; fi
        printf '{"installed":[{"pluginId":"codex-example","name":"codex-example","marketplaceName":"fixture","version":"%s"}%s]}\\n' "$version" "$extra" ;;
      'plugin marketplace upgrade --json') echo '{"errors":[]}' ;;
      'plugin add '*) touch "$HOME/codex-updated"; echo '{}' ;;
      *) exit 2 ;;
    esac ;;
  omp)
    case "$*" in
      'plugin list --json')
        if [ -f "$HOME/omp-updated" ]; then if [ "$TEST_MISSING_TOOL_VERSIONS" = yes ]; then version=''; else version=1.1.0; fi; else version=1.0.0; fi
        extra=''
        if [ "$TEST_UNVERSIONED_PLUGINS" = yes ]; then extra=',{"name":"graphify-pi"}'; fi
        printf '{"npm":[{"name":"omp-example","version":"%s"}%s]}\\n' "$version" "$extra" ;;
      'plugin install '*) touch "$HOME/omp-updated" ;;
      'plugin upgrade'|'plugin doctor') : ;;
      *) exit 2 ;;
    esac ;;
  opencode)
    [ "$*" = 'plugin check' ] || exit 2
    printf 'Server\\n  summary-plugin 1.0.0 (update available)\\n' ;;
  omo)
    [ "$*" = 'list --no-approve' ] || exit 2
    printf 'User packages:\\n' ;;
  *) exit 2 ;;
esac
`;

function run(mode: "--up" | "--check", options: Record<string, string> = {}) {
  const home = mkdtempSync(join(tmpdir(), "uv-bun-summary-"));
  try {
    const bin = join(home, "bin");
    mkdirSync(bin);
    for (const command of ["which", "ncu", "bun", "uv", "mise", "hc", "agy", "herdr", "apt", "sudo", "tokscale", "skills", "codex", "omp", "opencode", "omo"]) {
      writeFileSync(join(bin, command), fixture, { mode: 0o755 });
    }
    const put = (path: string, content: string) => {
      const target = join(home, path);
      mkdirSync(join(target, ".."), { recursive: true });
      writeFileSync(target, content);
    };
    if (options.TEST_NO_BEFORE !== "yes") put(".bun/install/global/node_modules/global-pkg/package.json", '{"version":"1.0.0"}');
    put(".agents/.skill-lock.json", JSON.stringify({ skills: { "example-skill": { commit: "1111111111111111111111111111111111111111", source: "fixture/example" } } }));
    put("skills-after.json", JSON.stringify({ skills: { "example-skill": { commit: "2222222222222222222222222222222222222222", source: "fixture/example" } } }));
    put(".omp/plugins/package.json", JSON.stringify({ dependencies: { "omp-example": "1.0.0" } }));
    put(".config/opencode/package.json", JSON.stringify({ dependencies: { "config-pkg": "3.0.0" } }));
    put(".config/opencode/node_modules/config-pkg/package.json", '{"version":"3.0.0"}');
    const events = join(home, "events");
    writeFileSync(events, "");
    const env = { ...process.env, HOME: home, PATH: `${bin}:/usr/bin:/bin`, EVENTS: events, UV_BUN_LOCKED: "1", HERDR_ENV: "1", UV_BUN_CODE_INSIDE: join(home, "projects"), UV_BUN_WINDOWS_DIR: join(home, "windows"), UV_BUN_POWERSHELL: join(home, "powershell"), ...options };
    delete env.GITHUB_TOKEN;
    delete env.GH_TOKEN;
    const result = spawnSync(process.execPath, [executable, mode], { env, encoding: "utf8", timeout: 15_000 });
    return { ...result, events: readFileSync(events, "utf8") };
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

function parseSummary(output: string, mode: "up" | "check", ending: "done" | "completed with errors") {
  const title = `== summary (${mode}) ==`;
  const start = output.indexOf(title);
  const end = output.indexOf(`== ${ending} (${mode}) ==`, start);
  expect(start).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(start);
  const summary = output.slice(start, end);
  expect(summary).not.toMatch(/\x1b/);
  expect(summary).not.toContain("already latest");
  expect(summary).not.toContain("FAILED ");
  const stats = summary.split("\n").find((line) => /checked:\s*\d+/.test(line));
  expect(stats).toBeDefined();
  const counts = Object.fromEntries([...stats!.matchAll(/(?:^|\|)\s*([^:|]+):\s*(\d+)/g)].map(([, key, value]) => [key.trim(), Number(value)]));
  expect(stats).toMatch(mode === "check" ? /available:\s*\d+/ : /upgraded:\s*\d+/);
  expect(stats).toMatch(/failed:\s*\d+/);
  const groups = new Map<string, string[]>();
  let current: string[] | undefined;
  for (const line of summary.split("\n")) {
    const heading = line.match(/^\s*(Upgraded|Updates available|Failed|Skipped|Up to date|Checked) \((\d+)\)\s*$/);
    if (heading) {
      expect(Number(heading[2])).toBeGreaterThan(0);
      current = [];
      groups.set(heading[1], current);
      continue;
    }
    if (/^\s*\[/.test(line)) {
      expect(current).toBeDefined();
      expect(line).toMatch(/^\s*\[[^\]]+\]\s{2,}\S/);
      current!.push(line);
    }
  }
  for (const [name, rows] of groups) {
    expect(summary).toContain(`${name} (${rows.length})`);
  }
  const rows = [...groups.values()].flat();
  expect(counts.checked).toBe(rows.length);
  expect(counts.checked).toBe(Object.entries(counts).filter(([key]) => key !== "checked").reduce((sum, [, count]) => sum + count, 0));
  return groups;
}

function row(groups: Map<string, string[]>, group: string, name: string, info: string | RegExp) {
  const matching = (groups.get(group) ?? []).filter((line) => line.includes(name));
  expect(matching, `${group}: ${name}\n${[...groups.entries()].map(([key, rows]) => `${key}:\n${rows.join("\n")}`).join("\n")}`).toHaveLength(1);
  if (typeof info === "string") expect(matching[0]).toContain(info);
  else expect(matching[0]).toMatch(info);
}

test("--up classifies version changes, phasing, failure and submissions across all sections", () => {
  const result = run("--up");
  expect(result.error).toBeUndefined();
  expect(result.status).toBe(1);
  const groups = parseSummary(result.stdout, "up", "completed with errors");
  for (const [name, versions] of [
    ["global-pkg", "1.0.0 -> 2.0.0"], ["uv-example", "1.0.0 -> 1.1.0"],
    ["yazi", "26.8.0 -> 26.9.1"], ["hc", "0.1.22 -> 0.1.23"],
    ["example-skill", "1111111 -> 2222222"], ["codex-example", "1.0.0 -> 1.1.0"],
    ["omp-example", "1.0.0 -> 1.1.0"], ["herdr-example", "1.0.0 -> 1.1.0"],
    ["apt-upgraded", "1.0 -> 2.0"],
    ["config-pkg (config)", "3.0.0 -> 3.1.0"],
  ]) row(groups, "Upgraded", name, versions);
  expect((groups.get("Upgraded") ?? []).some((line) => /\[uv\]\s+uv\s+0\.13\.0 -> 0\.14\.0/.test(line))).toBe(true);
  expect((groups.get("Upgraded") ?? []).some((line) => /\[mise\]\s+mise\s+2026\.12\.10 -> 2026\.12\.18/.test(line))).toBe(true);
  row(groups, "Up to date", "rtk", "1.4.0");
  row(groups, "Up to date", "uv tools", /1 tools?/);
  row(groups, "Skipped", "apt-phased", /phas/i);
  row(groups, "Skipped", "herdr", /herdr/i);
  row(groups, "Failed", "agy", /update already in progress/);
  expect((groups.get("Checked") ?? []).some((line) => /tokscale.*submitted/i.test(line))).toBe(true);
  expect((groups.get("Upgraded") ?? []).join("\n")).not.toMatch(/apt-phased|tokscale/);
  expect(groups.has("Updates available")).toBe(false);
});

test("--check reports available updates and performs only read-only operations", () => {
  const result = run("--check");
  expect(result.error).toBeUndefined();
  expect(result.status, result.stdout + result.stderr).toBe(0);
  const groups = parseSummary(result.stdout, "check", "done");
  for (const [name, versions] of [
    ["global-pkg", "1.0.0 -> 2.0.0"], ["yazi", "26.8.0 -> 26.9.1"],
    ["apt-upgraded", "1.0 -> 2.0"], ["apt-phased", "3.0 -> 4.0"],
    ["config-pkg", "3.0.0 -> 3.1.0"],
  ]) row(groups, "Updates available", name, versions);
  row(groups, "Up to date", "rtk", "1.4.0");
  expect((groups.get("Checked") ?? []).some((line) => /tokscale.*dry-run ok/i.test(line))).toBe(true);
  expect((groups.get("Checked") ?? []).some((line) => /\[uv\]\s+uv\s+0\.13\.0/.test(line))).toBe(true);
  expect(groups.has("Upgraded")).toBe(false);
  expect(result.events).not.toMatch(/(?:self update|self-update -y|tool upgrade|upgrade --global|apt upgrade|plugin (?:add|update|install|upgrade)|skills:update|ncu:-u|bun:add)/);
  const submissions = result.events.split("\n").filter((line) => line.startsWith("tokscale:"));
  expect(submissions).toEqual(["tokscale:submit --month --dry-run", "tokscale:submit --week --dry-run"]);
});

test("--check summarizes OpenCode plugin updates and OMO catalog checks", () => {
  const result = run("--check", { TEST_PLUGIN_TOOLS: "yes" });
  expect(result.status, result.stdout + result.stderr).toBe(0);
  const groups = parseSummary(result.stdout, "check", "done");
  row(groups, "Updates available", "summary-plugin (server)", /\[opencode\]\s+summary-plugin \(server\)\s+1\.0\.0 \(update available\)$/);
  row(groups, "Checked", "OMO extensions", /\[omo\]\s+OMO extensions\s+\(none installed\)$/);
  row(groups, "Checked", "OMO model catalogs", /\[omo\]\s+OMO model catalogs\s+\(refresh on --up\)$/);
});

test.each(["real", "unchanged", "missing", "unreadable"])("package upgrade reports %s installed versions for global and config packages", (outcome) => {
  const result = run("--up", { TEST_DISABLE_AGY: "yes", PACKAGE_OUTCOME: outcome, GLOBAL_FROM: "^1.0.0", GLOBAL_ACTUAL: "2.0.1", CONFIG_ACTUAL: "3.1.1" });
  const failed = outcome !== "real";
  expect(result.error).toBeUndefined();
  expect(result.status, result.stdout + result.stderr).toBe(failed ? 1 : 0);
  const groups = parseSummary(result.stdout, "up", failed ? "completed with errors" : "done");
  for (const [name, before, target, actual] of [
    ["global-pkg", "1.0.0", "2.0.0", "2.0.1"],
    ["config-pkg (config)", "3.0.0", "3.1.0", "3.1.1"],
  ]) {
    if (failed) {
      row(groups, "Failed", name, ` ${before} (target ${target}; installed ${outcome === "unchanged" ? before : "unavailable"})`);
      for (const group of ["Upgraded", "Up to date"]) expect((groups.get(group) ?? []).join("\n")).not.toContain(name);
    } else row(groups, "Upgraded", name, ` ${before} -> ${actual}`);
  }
});

test.each([
  ["^1.0.0", "yes"],
  ["^0.9.0", "no"],
])("package upgrade compares a retained 1.0.0 against the right baseline for %s", (from, noBefore) => {
  const result = run("--up", { TEST_DISABLE_AGY: "yes", TEST_NO_BEFORE: noBefore, GLOBAL_FROM: from, GLOBAL_ACTUAL: "1.0.0" });
  expect(result.status, result.stdout + result.stderr).toBe(1);
  const groups = parseSummary(result.stdout, "up", "completed with errors");
  row(groups, "Failed", "global-pkg", "1.0.0 (target 2.0.0; installed 1.0.0)");
  for (const group of ["Upgraded", "Up to date"]) expect((groups.get(group) ?? []).join("\n")).not.toContain("global-pkg");
});

test("records missing versions only as checked for explicitly unversioned plugins", () => {
  const start = summary.length;
  const exitCode = process.exitCode ?? 0;
  try {
    recordVersionChange("plugins", "lost", "1.0.0", undefined, true);
    recordVersionChange("plugins", "required", undefined, undefined);
    recordVersionChange("plugins", "optional", undefined, undefined, true);
    expect(summary.slice(start).map(item => item.kind)).toEqual(["failed", "failed", "checked"]);
  } finally {
    summary.length = start;
    process.exitCode = exitCode;
  }
});

test("reports package targets against the installed baseline or the declaration", () => {
  const root = mkdtempSync(join(tmpdir(), "uv-bun-target-"));
  const start = summary.length;
  const exitCode = process.exitCode ?? 0;
  try {
    const dir = join(root, "node_modules", "example");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "package.json"), '{"version":"2.0.0"}');
    recordPackageUpgrade("global", root, { name: "example", from: "^1.0.0", to: "2.0.0" });
    expect(summary.at(-1)).toMatchObject({ kind: "upgraded", from: "1.0.0", to: "2.0.0" });
    recordPackageUpgrade("global", root, { name: "example", from: "^1.0.0", to: "3.0.0", beforeInstalled: "1.5.0" });
    expect(summary.at(-1)).toMatchObject({ kind: "failed", version: "1.5.0", detail: "target 3.0.0; installed 2.0.0" });
  } finally {
    summary.length = start;
    process.exitCode = exitCode;
    rmSync(root, { recursive: true, force: true });
  }
});

test("package upgrade fails the package below its target and reports the package that reached it", () => {
  const result = run("--up", { TEST_DISABLE_AGY: "yes", GLOBAL_ACTUAL: "1.9.0" });
  expect(result.status, result.stdout + result.stderr).toBe(1);
  const groups = parseSummary(result.stdout, "up", "completed with errors");
  row(groups, "Failed", "global-pkg", "1.0.0 (target 2.0.0; installed 1.9.0)");
  row(groups, "Upgraded", "config-pkg (config)", "3.0.0 -> 3.1.0");
});

test.each([
  ["2.0.0", "2.0.0", "v2.0.0", "up-to-date"],
  ["1.0.0", "2.10.0", "^v2.9.0", "upgraded"],
  ["1.0.0", "2.9.0", "~2.10.0", "failed"],
  ["1.0.0", "2.0.0-rc.2", "2.0.0-rc.2", "upgraded"],
  ["1.0.0", "2.0.0-rc.10", "2.0.0-rc.2", "upgraded"],
  ["1.0.0", "2.0.0-rc.2", "2.0.0-rc.10", "failed"],
  ["1.0.0", "2.0.0-rc.10", "2.0.1-rc.2", "failed"],
  ["1.0.0", "2.0.0-rc.1", "2.0.0-rc", "upgraded"],
  ["1.0.0", "2.0.0-rc", "2.0.0-rc.1", "failed"],
  ["1.0.0", "2.0.0-rc", "2.0.0-1", "upgraded"],
  ["1.0.0", "2.0.0", "2.0.0-rc.1", "upgraded"],
  ["1.0.0", "1.9.9", "2.0.0-rc.1", "failed"],
  ["1.0.0", "2.0.0+build.1", "2.0.0+build.2", "upgraded"],
  ["1.0.0", "2.0.0-rc.1", "2.0.0", "failed"],
  ["1.0.0", "3.0.0-rc.1", "2.0.0", "failed"],
  ["1.0.0", "2.0.0-rc.01", "2.0.0-rc.1", "failed"],
  ["1.0.0", "2.0.0-rc.1", "2.0.0-rc.01", "failed"],
  ["1.0.0", "2.0.0", "2.x", "failed"],
  ["1.0.0", "2.x", "^2.x", "failed"],
  ["2.x", "2.x", "2.x", "failed"],
  ["1.0.0", "9007199254740992.0.0", "9007199254740993.0.0", "failed"],
  [undefined, undefined, "2.0.0", "failed"],
])("records %s → %s against target %s as %s", (before, actual, target, kind) => {
  const length = summary.length;
  const exitCode = process.exitCode ?? 0;
  try {
    recordVersionChange("tools", "example", before, actual, true, target);
    expect(process.exitCode ?? 0).toBe(kind === "failed" ? 1 : exitCode);
    expect(summary.at(-1)).toMatchObject(kind === "failed"
      ? { kind, detail: `target ${target}; installed ${actual ?? "unavailable"}` }
      : kind === "upgraded" ? { kind, from: before, to: actual } : { kind, version: actual });
  } finally {
    summary.length = length;
    process.exitCode = exitCode;
  }
});

test("post-upgrade missing tool and plugin versions fail despite successful commands", () => {
  const result = run("--up", { TEST_DISABLE_AGY: "yes", TEST_MISSING_TOOL_VERSIONS: "yes" });
  expect(result.status, result.stdout + result.stderr).toBe(1);
  const groups = parseSummary(result.stdout, "up", "completed with errors");
  row(groups, "Failed", "[uv]", /\[uv\]\s+uv\s+0\.13\.0 \(post-upgrade version unavailable\)/);
  row(groups, "Failed", "herdr-example", "1.0.0 (post-upgrade version unavailable)");
  row(groups, "Failed", "omp-example", "1.0.0 (post-upgrade version unavailable)");
  for (const group of ["Upgraded", "Up to date"]) {
    expect((groups.get(group) ?? []).join("\n")).not.toMatch(/\[uv\][ \t]+uv[ \t]{2,}|herdr-example|omp-example/);
  }
});

test("--up reports installed unversioned plugins as checked", () => {
  const result = run("--up", { TEST_DISABLE_AGY: "yes", TEST_UNVERSIONED_PLUGINS: "yes" });
  expect(result.status, result.stdout + result.stderr).toBe(0);
  const groups = parseSummary(result.stdout, "up", "done");
  for (const name of ["graphify-pi", "codex-unversioned", "herdr-unversioned"]) {
    row(groups, "Checked", name, "(no version reported)");
    for (const group of ["Failed", "Upgraded", "Up to date"]) {
      expect((groups.get(group) ?? []).join("\n")).not.toContain(name);
    }
  }
});
