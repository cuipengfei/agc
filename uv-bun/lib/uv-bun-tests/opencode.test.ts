import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { opencodePlugins } from "../uv-bun/opencode.js";
import { summary } from "../uv-bun/summary.js";

const noPlugins = "No package plugins found";

const fixture = `#!/bin/sh
name=\${0##*/}
root=\${0%/*}/..
printf '%s:%s\\n' "$name" "$*" >> "$root/events"
case "$name:$*" in
  'which:opencode')
    [ ! -f "$root/not-installed" ] || exit 1
    printf '%s/opencode\\n' "\${0%/*}"
    exit 0 ;;
  which:*) exit 1 ;;
  'opencode:plugin check')
    reply=check
    if [ -f "$root/updated" ]; then reply=after; fi ;;
  'opencode:plugin update')
    reply=update
    : > "$root/updated" ;;
  *) exit 2 ;;
esac
read -r code < "$root/$reply.code" || exit 2
/bin/cat "$root/$reply.out" || exit 2
exit "$code"
`;

const title = "OpenCode plugins";
const checkCall = "opencode:plugin check";
const updateCall = "opencode:plugin update";
const upgradeCalls = [checkCall, updateCall, checkCall];
const twoPending = "Server\n  shared 1.0.0 (update available)\nTUI\n  shared 2.0.0 (update available)";
const partialUpdate = {
  output: '\x1b[32mUpdated\x1b[0m Server plugin "shared"\nFailed to update TUI plugin "shared":  registry timeout',
  code: 1,
};

type Reply = { output: string; code?: number };
type Scenario = { installed?: boolean; check?: Reply; update?: Reply; after?: Reply };

function expectRecords(...rows: { name: string; kind: string; [field: string]: unknown }[]) {
  expect(summary).toHaveLength(rows.length);
  for (const row of rows) {
    expect(summary.find((item) => item.name === row.name)).toEqual(expect.objectContaining({ section: "opencode", ...row }));
  }
}

describe("opencodePlugins", () => {
  let root: string;
  let originalPath: string | undefined;
  let originalLog: typeof console.log;
  const logs: string[] = [];

  beforeEach(() => {
    originalPath = process.env.PATH;
    originalLog = console.log;
    process.exitCode = 0;
    summary.length = 0;
    logs.length = 0;
    root = mkdtempSync(join(tmpdir(), "uv-bun-opencode-"));
    const bin = join(root, "bin");
    mkdirSync(bin);
    for (const command of ["which", "opencode"]) {
      writeFileSync(join(bin, command), fixture, { mode: 0o755 });
    }
    writeFileSync(join(root, "events"), "");
    process.env.PATH = originalPath ? `${bin}:${originalPath}` : bin;
    console.log = (...args) => { logs.push(args.join(" ")); };
  });

  afterEach(() => {
    if (originalPath === undefined) delete process.env.PATH;
    else process.env.PATH = originalPath;
    console.log = originalLog;
    process.exitCode = 0;
    summary.length = 0;
    if (root) rmSync(root, { recursive: true, force: true });
  });

  async function runPlugins(upgrading: boolean, { installed = true, check, update, after }: Scenario, ...calls: string[]) {
    if (!installed) writeFileSync(join(root, "not-installed"), "");
    for (const [name, reply] of Object.entries({ check, update, after })) {
      if (!reply) continue;
      writeFileSync(join(root, `${name}.code`), `${reply.code ?? 0}\n`);
      writeFileSync(join(root, `${name}.out`), reply.output);
    }
    await opencodePlugins(upgrading);
    const events = readFileSync(join(root, "events"), "utf8").trimEnd().split("\n");
    expect(events.filter((event) => event !== "which:figlet")).toEqual(["which:opencode", ...calls]);
  }

  test("shows the section 12 title and skips when OpenCode is absent", async () => {
    await runPlugins(false, { installed: false });
    expect(logs.join("\n")).toMatch(/== \[12\/\d+\] OpenCode plugins ==/);
    expectRecords({ name: title, kind: "skipped", detail: "opencode not installed" });
    expect(process.exitCode).toBe(0);
  });

  test("records a fatal initial check with no parseable plugins", async () => {
    await runPlugins(false, { check: { output: "Error: plugin configuration could not be read", code: 1 } }, checkCall);
    expectRecords({ name: title, kind: "failed" });
    expect(process.exitCode).toBe(1);
  });

  test.each([
    ["--check", false, "checked"],
    ["--up", true, "up-to-date"],
  ] as const)("%s reports that no plugins are installed", async (_mode, upgrading, kind) => {
    await runPlugins(upgrading, { check: { output: `\x1b[1m${noPlugins}\x1b[0m\n\n` } }, checkCall);
    expectRecords({ name: title, kind, detail: "none installed" });
    expect(process.exitCode).toBe(0);
  });

  test.each(["", " \t\r\n  ", "All plugins are latest", "Server", "Server\n  TUI", `${noPlugins}\nUnexpected output`])("--up rejects unknown plugin lists: %j", async (output) => {
    await runPlugins(true, { check: { output } }, checkCall);
    expectRecords({ name: title, kind: "failed" });
    expect(process.exitCode).toBe(1);
  });

  test("--up rejects an explicit empty list when the command fails", async () => {
    await runPlugins(true, { check: { output: noPlugins, code: 1 } }, checkCall);
    expectRecords({ name: title, kind: "failed", detail: expect.stringContaining("rc=1") });
    expect(process.exitCode).toBe(1);
  });

  test("--up does not attribute rows under an unknown heading to the previous runtime", async () => {
    await runPlugins(true, {
      check: { output: "Server\r\n  highlight 3.2.0 (update available)\r\nDesktop\r\n  foreign 1.0.0 (current)\r\nTUI\r\n  shared (current)" },
    }, checkCall);
    expectRecords(
      { name: "highlight (server)", kind: "available", version: "3.2.0" },
      { name: "shared (tui)", kind: "up-to-date" },
      { name: title, kind: "failed", detail: expect.stringContaining("Desktop") },
    );
    expect(process.exitCode).toBe(1);
  });

  test.each([
    ["  lost 2.0.0 (ready)", 0], ["TUI", 0], ["", 1], ["Error: registry unavailable", 1],
  ] as const)("--up keeps known candidates but does not update from an incomplete initial check: %j (rc=%i)", async (tail, code) => {
    const output = `Server\n  highlight 3.2.0 (update available)\n${tail}`;
    await runPlugins(true, { check: { output, code } }, checkCall);
    expectRecords({ name: "highlight (server)", kind: "available", version: "3.2.0" }, { name: title, kind: "failed" });
    expect(process.exitCode).toBe(1);
  });

  test.each([[1, "Error: plugin configuration could not be read"], [124, ""], [127, ""]] as const)("--up keeps attributable failures but stops an unreliable initial check (rc=%i)", async (code, tail) => {
    await runPlugins(true, {
      check: { output: `Server\n  shared 1.0.0 (update available)\n  broken (check failed)\n${tail}`, code },
    }, checkCall);
    expectRecords(
      { name: "shared (server)", kind: "available", version: "1.0.0" },
      { name: "broken (server)", kind: "failed", detail: "check failed" },
      { name: title, kind: "failed", detail: expect.stringContaining(code === 124 ? "timeout after 60s" : tail || "rc=127") },
    );
    expect(process.exitCode).toBe(1);
  });

  test("--check classifies all rows even on nonzero exit, without running update", async () => {
    await runPlugins(false, {
      check: {
        output: "\x1b[1mServer\x1b[0m\n  highlight 3.2.0 (\x1b[32mcurrent\x1b[0m)\n  floating (current)\n  broken (check failed)\n  broken-versioned 2.0.0 (check failed)\nTUI\n  advisor ccd35d1 (update available)\n  theme (update available)\n  oh-my-openagent@5.1.108 5.1.108 (update available)",
        code: 1,
      },
    }, checkCall);
    expect(logs.join("\n")).toContain("upgrade: opencode plugin update");
    expectRecords(
      { name: "highlight (server)", kind: "up-to-date", version: "3.2.0" },
      { name: "floating (server)", kind: "up-to-date" },
      { name: "broken (server)", kind: "failed", detail: "check failed" },
      { name: "broken-versioned (server)", kind: "failed", version: "2.0.0", detail: "check failed" },
      { name: "advisor (tui)", kind: "available", version: "ccd35d1", detail: "update available" },
      { name: "theme (tui)", kind: "available", detail: "update available" },
      { name: "oh-my-openagent@5.1.108 (tui)", kind: "available", version: "5.1.108", detail: "update available" },
    );
    expect(process.exitCode).toBe(1);
  });

  test("--check reports available updates without setting a failure exit code", async () => {
    await runPlugins(false, { check: { output: "TUI\n  advisor ccd35d1 (update available)" } }, checkCall);
    expectRecords({ name: "advisor (tui)", kind: "available", version: "ccd35d1", detail: "update available" });
    expect(process.exitCode).toBe(0);
  });

  test("--up does not call update without candidates and still reports a failed row", async () => {
    await runPlugins(true, {
      check: { output: "Server\n  highlight 3.2.0 (current)\nTUI\n  broken 1.0.0 (check failed)" },
    }, checkCall);
    expectRecords(
      { name: "highlight (server)", kind: "up-to-date", version: "3.2.0" },
      { name: "broken (tui)", kind: "failed", version: "1.0.0", detail: "check failed" },
    );
    expect(process.exitCode).toBe(1);
  });

  test("--up records verified version and SHA changes and leaves unchanged versions current", async () => {
    await runPlugins(true, {
      check: { output: "Server\n  highlight 3.2.0 (update available)\n  unchanged 1.0.0 (update available)\nTUI\n  advisor ccd35d1 (update available)" },
      update: { output: 'Updated Server plugin "highlight"\nUpdated TUI plugin "advisor"' },
      after: { output: "Server\n  highlight 3.3.0 (current)\n  unchanged 1.0.0 (current)\nTUI\n  advisor a1b2c3d (current)" },
    }, ...upgradeCalls);
    expectRecords(
      { name: "highlight (server)", kind: "upgraded", from: "3.2.0", to: "3.3.0" },
      { name: "unchanged (server)", kind: "up-to-date", version: "1.0.0" },
      { name: "advisor (tui)", kind: "upgraded", from: "ccd35d1", to: "a1b2c3d" },
    );
    expect(process.exitCode).toBe(0);
  });

  test("--up rechecks a successful update even if no Updated line is emitted", async () => {
    await runPlugins(true, {
      check: { output: "Server\n  highlight 3.2.0 (update available)" },
      update: { output: "Done" },
      after: { output: "Server\n  highlight 3.3.0 (current)" },
    }, ...upgradeCalls);
    expectRecords({ name: "highlight (server)", kind: "upgraded", from: "3.2.0", to: "3.3.0" });
    expect(process.exitCode).toBe(0);
  });

  test("--up verifies partial success without losing the other runtime's failure reason", async () => {
    await runPlugins(true, {
      check: { output: `${twoPending}\n  broken (check failed)`, code: 1 },
      update: partialUpdate,
      after: { output: "Server\n  shared 1.1.0 (current)\nTUI\n  shared 2.0.0 (update available)" },
    }, ...upgradeCalls);
    expectRecords(
      { name: "shared (server)", kind: "upgraded", from: "1.0.0", to: "1.1.0" },
      { name: "shared (tui)", kind: "failed", detail: "registry timeout" },
      { name: "broken (tui)", kind: "failed", detail: "check failed" },
    );
    expect(process.exitCode).toBe(1);
  });

  test.each([[124, "timeout after 300s"], [127, "rc=127"]] as const)("--up keeps an abnormal update exit even after partial outcomes (rc=%i)", async (code, detail) => {
    await runPlugins(true, {
      check: { output: twoPending },
      update: { ...partialUpdate, code },
      after: { output: "Server\n  shared 1.1.0 (current)\nTUI\n  shared 2.0.0 (current)" },
    }, ...upgradeCalls);
    expectRecords(
      { name: "shared (server)", kind: "upgraded", from: "1.0.0", to: "1.1.0" },
      { name: "shared (tui)", kind: "failed", detail: "registry timeout" },
      { name: title, kind: "failed", detail: expect.stringContaining(detail) },
    );
    expect(process.exitCode).toBe(1);
  });

  test("--up fails all candidates without rechecking when update reports no successes", async () => {
    await runPlugins(true, {
      check: { output: `${twoPending}\n  stable 5.0.0 (current)` },
      update: { output: "Error: package registry unavailable", code: 1 },
    }, checkCall, updateCall);
    expectRecords(
      { name: "shared (server)", kind: "failed" },
      { name: "shared (tui)", kind: "failed" },
      { name: "stable (tui)", kind: "up-to-date", version: "5.0.0" },
    );
    expect(process.exitCode).toBe(1);
  });

  test.each([0, 1])("--up reports a current plugin's batch failure alongside a verified upgrade (update exit %i)", async (code) => {
    await runPlugins(true, {
      check: { output: "Server\n  shared 1.0.0 (update available)\nTUI\n  shared 2.0.0 (current)" },
      update: {
        output: 'Updated Server plugin "shared"\nFailed to check TUI plugin "shared":  no release metadata  ',
        code,
      },
      after: { output: "Server\n  shared 1.1.0 (current)\nTUI\n  shared 2.0.0 (current)" },
    }, ...upgradeCalls);
    expectRecords(
      { name: "shared (server)", kind: "upgraded", from: "1.0.0", to: "1.1.0" },
      { name: "shared (tui)", kind: "failed", version: "2.0.0", detail: "no release metadata" },
    );
    expect(process.exitCode).toBe(1);
  });

  test("--up reports an unclassified nonzero update exit alongside a verified upgrade", async () => {
    await runPlugins(true, {
      check: { output: "Server\n  shared 1.0.0 (update available)" },
      update: { output: 'Updated Server plugin "shared"\nError: plugin manifest write was interrupted', code: 1 },
      after: { output: "Server\n  shared 1.1.0 (current)" },
    }, ...upgradeCalls);
    expectRecords(
      { name: "shared (server)", kind: "upgraded", from: "1.0.0", to: "1.1.0" },
      { name: title, kind: "failed", detail: "Error: plugin manifest write was interrupted (rc=1)" },
    );
    expect(process.exitCode).toBe(1);
  });

  test("--up reports batch failures outside the candidate list even without an Updated line", async () => {
    await runPlugins(true, {
      check: { output: "Server\n  shared 1.0.0 (update available)\nTUI\n  stable 2.0.0 (current)" },
      update: {
        output: 'Failed to check TUI plugin "stable": registry timeout\nFailed to update Server plugin "git:extra": lock is held',
        code: 1,
      },
    }, checkCall, updateCall);
    expectRecords(
      { name: "shared (server)", kind: "failed", detail: expect.stringContaining("plugin update failed") },
      { name: "stable (tui)", kind: "failed", version: "2.0.0", detail: "registry timeout" },
      { name: "git:extra (server)", kind: "failed", detail: "lock is held" },
    );
    expect(process.exitCode).toBe(1);
  });

  test("--up fails candidates not yet recorded when the post-update check cannot list plugins", async () => {
    await runPlugins(true, {
      check: { output: twoPending },
      update: partialUpdate,
      after: { output: "Error: plugin configuration could not be reloaded", code: 1 },
    }, ...upgradeCalls);
    expectRecords(
      { name: "shared (server)", kind: "failed" },
      { name: "shared (tui)", kind: "failed", detail: expect.stringContaining("registry timeout") },
      { name: title, kind: "failed", detail: expect.stringContaining("post-upgrade check failed") },
    );
    expect(process.exitCode).toBe(1);
  });

  test("--up keeps an explicit plugin failure with no reason when the recheck fails", async () => {
    await runPlugins(true, {
      check: { output: twoPending },
      update: { output: 'Updated Server plugin "shared"\nFailed to update TUI plugin "shared":', code: 1 },
      after: { output: "Error: plugin configuration could not be reloaded", code: 1 },
    }, ...upgradeCalls);
    expectRecords(
      { name: "shared (server)", kind: "failed", detail: expect.stringContaining("post-upgrade check failed") },
      { name: "shared (tui)", kind: "failed", detail: "plugin update failed" },
      { name: title, kind: "failed", detail: expect.stringContaining("post-upgrade check failed") },
    );
    expect(process.exitCode).toBe(1);
  });

  test("--up classifies missing, still-outdated, failed, and unversioned post-update rows", async () => {
    await runPlugins(true, {
      check: { output: [
        "Server",
        "  missing 1.0.0 (current)",
        "  still-old 1.0.0 (current)",
        "  unversioned (update available)",
        "  floating (current)",
        "TUI",
        "  broken 1.0.0 (current)",
        "  version-lost 1.0.0 (current)",
      ].join("\n") },
      update: { output: 'Updated Server plugin "unversioned"' },
      after: { output: [
        "Server",
        "  still-old 1.1.0 (update available)",
        "  unversioned (current)",
        "  floating (current)",
        "TUI",
        "  broken 1.1.0 (check failed)",
        "  version-lost (current)",
      ].join("\n"), code: 1 },
    }, ...upgradeCalls);
    expectRecords(
      { name: "missing (server)", kind: "failed", detail: "missing from post-upgrade plugin list" },
      { name: "still-old (server)", kind: "failed", detail: expect.stringContaining("still outdated after update") },
      { name: "unversioned (server)", kind: "checked", detail: expect.stringContaining("no version reported") },
      { name: "floating (server)", kind: "up-to-date" },
      { name: "broken (tui)", kind: "failed", detail: expect.stringContaining("post-upgrade check failed") },
      { name: "version-lost (tui)", kind: "failed", detail: expect.stringContaining("post-upgrade version unavailable") },
    );
    expect(process.exitCode).toBe(1);
  });

  test.each(["", "All plugins are latest"])("--up cannot verify even an originally current plugin when recheck is unusable: %j", async (output) => {
    await runPlugins(true, {
      check: { output: "Server\n  shared 1.0.0 (update available)\n  stable 2.0.0 (current)" },
      update: { output: "Done" },
      after: { output },
    }, ...upgradeCalls);
    expectRecords({ name: "shared (server)", kind: "failed" }, { name: "stable (server)", kind: "failed" }, { name: title, kind: "failed" });
    expect(process.exitCode).toBe(1);
  });

  test.each([
    ["  lost 2.0.0 (ready)", 0, "post-upgrade check failed"], ["", 1, "post-upgrade check failed"], ["  broken (check failed)", 124, "timeout after 60s"],
  ] as const)("--up keeps a verified version change but reports an incomplete recheck: %j (rc=%i)", async (tail, code, detail) => {
    await runPlugins(true, {
      check: { output: "Server\n  shared 1.0.0 (update available)" },
      update: { output: "Done" },
      after: { output: `Server\n  shared 1.1.0 (current)\n${tail}`, code },
    }, ...upgradeCalls);
    expect(summary).toContainEqual({ section: "opencode", name: "shared (server)", kind: "upgraded", from: "1.0.0", to: "1.1.0" });
    expect(summary).toContainEqual(expect.objectContaining({ name: title, kind: "failed", detail: expect.stringContaining(detail) }));
    if (code === 124) expect(summary).toContainEqual(expect.objectContaining({ name: "broken (server)", kind: "failed", detail: "post-upgrade check failed" }));
    expect(process.exitCode).toBe(1);
  });
});
