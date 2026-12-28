import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { omoPackages, parseNpmOutdatedJson, parseOmoSettingsPackages, parseOmoPackageSpec, resolveOmoAgentDir } from "../uv-bun/omo.js";
import * as runtime from "../uv-bun/runtime.js";
import { summary } from "../uv-bun/summary.js";

describe("parseOmoPackageSpec", () => {
  const cases: [string, "npm" | "git" | "local", string | null, boolean, string | undefined, boolean][] = [
    ["npm:@scope/pkg@0.21.4", "npm", "@scope/pkg", true, "0.21.4", false],
    ["npm:@scope/pkg@0.21.4", "npm", "@scope/pkg", true, "0.21.4", true],
    ["npm:@scope/pkg", "npm", "@scope/pkg", false, undefined, false],
    ["npm:pi-omplike-advisor", "npm", "pi-omplike-advisor", false, undefined, false],
    ["npm:foo@1.2.3", "npm", "foo", true, "1.2.3", false],
    ["npm:a@1.2.3", "npm", "a", true, "1.2.3", false],
    ["git:github.com/user/repo@v1.0.0", "git", null, true, "v1.0.0", false],
    ["git:github.com/user/repo", "git", null, false, undefined, false],
    ["git@github.com:user/repo", "git", null, false, undefined, false],
    ["git@user", "git", "git@user", false, undefined, false],
    ["git:git@user", "git", "git:git@user", false, undefined, false],
    ["https://git@github.com/user/repo", "git", "https://git@github.com/user/repo", false, undefined, false],
    ["https://github.com/user/repo@main", "git", null, true, "main", false],
    ["./local/ext", "local", null, true, undefined, false],
    ["/abs/path", "local", null, true, undefined, false],
  ];

  test.each(cases)("parses %s as %s (with filtering metadata)", (source, type, name, pinned, pinSpec, filtered) => {
    expect(parseOmoPackageSpec(source, filtered || undefined)).toEqual({
      type, source, name: name ?? expect.stringMatching(/\S/), pinned, filtered,
      ...(pinSpec === undefined ? {} : { pinSpec }),
    });
  });
});

const overrideKeys = ["OMO_CODING_AGENT_DIR", "SENPI_CODING_AGENT_DIR", "PI_CODING_AGENT_DIR", "OMO_HOME"] as const;

test("OMO agent directory overrides use the first nonblank value in priority order", () => {
  const env = {
    OMO_CODING_AGENT_DIR: "  ./omo-agent  ", SENPI_CODING_AGENT_DIR: "  ./senpi-agent  ",
    PI_CODING_AGENT_DIR: "  ./pi-agent  ", OMO_HOME: "  ./omo-home  ", HOME: "/demo/home",
  };
  const paths = [resolve("omo-agent"), resolve("senpi-agent"), resolve("pi-agent"), resolve("omo-home", "agent")];
  for (const [index, key] of overrideKeys.entries()) {
    expect(resolveOmoAgentDir(env)).toBe(paths[index]);
    env[key] = " \t ";
  }
  expect(resolveOmoAgentDir(env)).toBe("/demo/home/.omo/agent");
  expect(resolveOmoAgentDir({ HOME: "" }, "/fallback")).toBe("/fallback/.omo/agent");
  expect(resolveOmoAgentDir({})).toBe(join(runtime.home, ".omo", "agent"));
});

describe("parseOmoSettingsPackages", () => {
  test("resolves npm installs and marks filtered sources without inventing a local path", () => {
    const raw = JSON.stringify({ packages: ["  npm:@plannotator/pi-extension@0.21.4  ",
      { source: "npm:pi-omplike-advisor", extensions: ["!example.ts"] }, "./local/ext (filtered)"] });
    expect(parseOmoSettingsPackages(raw, "/demo/agent")).toEqual([
      { type: "npm", source: "npm:@plannotator/pi-extension@0.21.4", name: "@plannotator/pi-extension", pinned: true, pinSpec: "0.21.4", filtered: false, installedPath: "/demo/agent/npm/node_modules/@plannotator/pi-extension" },
      { type: "npm", source: "npm:pi-omplike-advisor", name: "pi-omplike-advisor", pinned: false, filtered: true, installedPath: "/demo/agent/npm/node_modules/pi-omplike-advisor" },
      { type: "local", source: "./local/ext (filtered)", name: "./local/ext (filtered)", pinned: true, filtered: false },
    ]);
  });

  const gitSources: [string, string, string | undefined][] = [
    ["git:github.com/user/repo@v1.0.0", "git:github.com/user/repo", "v1.0.0"],
    ["git:github.com:user/repo.git", "git:github.com:user/repo.git", undefined],
    ["git:https://github.com/user/repo.git@main", "git:https://github.com/user/repo.git", "main"],
    ["https://github.com/user/repo", "https://github.com/user/repo", undefined],
    ["http://github.com/user/repo.git", "http://github.com/user/repo.git", undefined],
    ["git://github.com/user/repo.git@v1", "git://github.com/user/repo.git", "v1"],
    ["git:git://github.com/user/repo.git", "git:git://github.com/user/repo.git", undefined],
    ["ssh://deploy@github.com/user/repo.git", "ssh://deploy@github.com/user/repo.git", undefined],
    ["ssh://git@github.com/user/repo.git", "ssh://git@github.com/user/repo.git", undefined],
    ["git:ssh://git@github.com/user/repo.git@next", "git:ssh://git@github.com/user/repo.git", "next"],
    ["git@github.com:user/repo.git", "git@github.com:user/repo.git", undefined],
    ["git:git@github.com:user/repo.git@tag", "git:git@github.com:user/repo.git", "tag"],
  ];
  test.each(gitSources)("derives the Git checkout for %s", (source, name, pinSpec) => {
    expect(parseOmoSettingsPackages(JSON.stringify({ packages: [source] }), "/demo/agent")).toEqual([
      { type: "git", source, name, filtered: false, pinned: pinSpec !== undefined,
        ...(pinSpec === undefined ? {} : { pinSpec }), installedPath: "/demo/agent/git/github.com/user/repo" },
    ]);
  });

  test.each(["{}", '{"packages":[]}'])("accepts an empty package list in %s", (raw) => {
    expect(parseOmoSettingsPackages(raw, "/demo/agent")).toEqual([]);
  });

  test.each([
    ["{", "invalid settings JSON"], ["null", "expected a settings object"],
    ["[]", "expected a settings object"], ["true", "expected a settings object"],
    ['{"packages":null}', "expected settings packages to be an array"],
    ['{"packages":{}}', "expected settings packages to be an array"],
  ])("rejects malformed or invalid settings %s", (raw, error) => {
    expect(() => parseOmoSettingsPackages(raw, "/demo/agent")).toThrow(error);
  });

  test.each([[null], [[]], [42], [""], [" \t"], [{}], [{ source: 42 }], [{ source: " " }]] as const)("rejects invalid package entry %j", (entry) => {
    const raw = JSON.stringify({ packages: ["npm:valid", entry] });
    expect(() => parseOmoSettingsPackages(raw, "/demo/agent")).toThrow("settings packages[1]: expected a non-empty package source");
  });
});

describe("parseNpmOutdatedJson", () => {
  test.each(["", " \t\r\n"])("accepts a successful empty response %j", (stdout) => {
    expect(parseNpmOutdatedJson(stdout, 0)).toEqual({ ok: true, updates: new Map() });
  });

  test("reports an error when npm fails without output", () => {
    expect(parseNpmOutdatedJson("", 2)).toMatchObject({ ok: false, updates: new Map(), error: expect.stringMatching(/\S/) });
  });

  test.each([0, 1])("accepts valid outdated data even when npm returns %i", (code) => {
    const pkg = { current: "1.0.0", wanted: "1.1.0", latest: "2.0.0" };
    const latestOnly = { latest: "3.0.0" };
    const stdout = JSON.stringify({ "@scope/pkg": pkg, "latest-only": latestOnly });
    expect(parseNpmOutdatedJson(stdout, code)).toEqual({ ok: true, updates: new Map<string, { current?: string; wanted?: string; latest?: string }>([["@scope/pkg", pkg], ["latest-only", latestOnly]]) });
  });

  test.each([
    ['{"error":{"code":"EACCES","summary":"permission denied"}}', "EACCES: permission denied"],
    ['{"error":{"code":"EACCES"}}', "EACCES"],
    ['{"error":{"detail":"permission denied"}}', "npm outdated reported an error"],
    ['{"broken":', "invalid npm outdated JSON"],
  ])("reports the diagnostic for a failed npm response: %s", (stdout, error) => {
    expect(parseNpmOutdatedJson(stdout, 0)).toEqual({ ok: false, updates: new Map(), error });
  });
});

const fixture = `#!/bin/sh
name=\${0##*/}
bin=\${0%/*}
root=\${bin%/*}
printf '%s:%s\\n' "$name" "$*" >> "$root/calls.log"
case "$name:$*" in
  'which:omo'|'which:npm'|'which:git'|'which:bun')
    [ ! -f "$root/$1-disabled" ] || exit 1
    printf '%s/%s\\n' "$bin" "$1" ;;
  which:*) exit 1 ;;
  'omo:update --extensions --no-approve')
    if [ -f "$root/extensions.error" ]; then /bin/cat "$root/extensions.error" >&2; exit "$(/bin/cat "$root/extensions.code" 2>/dev/null || echo 5)"; fi
    if [ -d "$root/after" ]; then agent=\${OMO_CODING_AGENT_DIR:-"$HOME/.omo/agent"}; /bin/rm -r "$agent" && /bin/mv "$root/after" "$agent"; fi ;;
  'omo:update --models')
    if [ -f "$root/models.error" ]; then /bin/cat "$root/models.error" >&2; exit "$(/bin/cat "$root/models.code" 2>/dev/null || echo 6)"; fi ;;
  'npm:outdated --json')
    printf 'npm-cwd:%s\\n' "$PWD" >> "$root/calls.log"
    if [ -f "$root/npm.stderr" ]; then /bin/cat "$root/npm.stderr" >&2; fi
    /bin/cat "$root/npm.json" || exit 96
    exit "$(/bin/cat "$root/npm.code")" ;;
  git:*)
    [ "$1" = '-C' ] && [ "$3" = 'rev-parse' ] || exit 97
    if [ "$#" -eq 5 ] && [ "$4 $5" = '--short=7 HEAD' ]; then
      if [ -f "$2/.timeout" ]; then exit 124; fi
      if [ -f "$2/.rev" ]; then /bin/cat "$2/.rev"; else echo 'fatal: not a git repository' >&2; exit 128; fi
    elif [ "$#" -eq 7 ] && [ "$4 $5 $6" = '--short=7 --verify --end-of-options' ]; then
      if [ -f "$2/.pin-timeout" ]; then exit 124; fi
      if [ -f "$2/.pin-error" ]; then /bin/cat "$2/.pin-error" >&2; exit 1; fi
      if [ -f "$2/.pin" ] && [ "$7" = "$(/bin/cat "$2/.pin")^{commit}" ]; then /bin/cat "$2/.pin-rev"; else echo 'fatal: Needed a single revision' >&2; exit 128; fi
    else exit 97; fi ;;
  bun:*) echo 'Bun must not manage OMO packages' >&2; exit 98 ;;
  *) echo "unexpected command: $name $*" >&2; exit 99 ;;
esac
`;

const agentDir = ".omo/agent";
const npmStore = `${agentDir}/npm`;
const gitStore = `${agentDir}/git/github.com/user`;
const sectionTitle = "OMO extensions & models";
const extensions = "OMO extensions";
const catalogs = "OMO model catalogs";
const extensionUpdate = "update --extensions --no-approve";
const modelUpdate = "update --models";
const catalogsCheck = { name: catalogs, kind: "checked", detail: "refresh on --up" };
const catalogsRefreshed = { name: catalogs, kind: "checked", detail: "refreshed" };

describe("omoPackages", () => {
  let root: string;
  let savedEnv: Map<string, string | undefined>;
  let logBefore: typeof console.log;
  let output: string[];

  function put(path: string, contents: string) {
    const target = join(root, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, contents);
  }

  function settings(packages: string[], directory = agentDir) {
    put(`${directory}/settings.json`, JSON.stringify({ packages }));
  }

  function version(path: string, value: string) {
    put(`${path}/package.json`, JSON.stringify({ version: value }));
  }

  function outdated(stdout: string, code: number, store = npmStore) {
    put(`${store}/package.json`, '{"dependencies":{}}');
    put("npm.json", stdout);
    put("npm.code", String(code));
  }

  function calls(command: string) {
    const prefix = `${command}:`;
    return readFileSync(join(root, "calls.log"), "utf8").split("\n")
      .filter((line) => line.startsWith(prefix)).map((line) => line.slice(prefix.length));
  }

  function expectRecords(...records: Record<string, unknown>[]) {
    expect(summary).toHaveLength(records.length);
    expect(summary).toEqual(expect.arrayContaining(records.map((record) => expect.objectContaining({ section: "omo", ...record }))));
  }

  async function run(upgrading: boolean) {
    await omoPackages(upgrading);
    if (!upgrading) expect(calls("omo")).toEqual([]);
    expect(calls("bun")).toEqual([]);
    expect(existsSync(join(root, npmStore, "bun.lock"))).toBe(false);
  }

  beforeEach(() => {
    savedEnv = new Map(["PATH", "HOME", ...overrideKeys].map((key) => [key, process.env[key]] as const));
    for (const key of overrideKeys) delete process.env[key];
    logBefore = console.log;
    output = [];
    console.log = (...args: unknown[]) => { output.push(args.join(" ")); };
    process.exitCode = 0;
    summary.length = 0;
    root = mkdtempSync(join(tmpdir(), "uv-bun-omo-"));
    const bin = join(root, "bin");
    mkdirSync(bin);
    for (const command of ["which", "omo", "npm", "git", "bun"]) {
      writeFileSync(join(bin, command), fixture, { mode: 0o755 });
    }
    put("calls.log", "");
    process.env.PATH = bin;
    process.env.HOME = root;
  });

  afterEach(() => {
    console.log = logBefore;
    for (const [key, value] of savedEnv) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
    process.exitCode = 0;
    summary.length = 0;
    rmSync(root, { recursive: true, force: true });
  });

  test("prints section 13 and skips both surfaces when OMO is unavailable", async () => {
    put("omo-disabled", "");
    await run(false);

    expect(output.join("\n")).toMatch(/\[13\/\d+\] OMO extensions & models/);
    expect(calls("which")).toContain("omo");
    expect(calls("omo")).toEqual([]);
    expect(calls("npm")).toEqual([]);
    expectRecords({ name: sectionTitle, kind: "skipped", detail: "omo not installed" });
    expect(process.exitCode).toBe(0);
  });

  test.each([false, true])("missing settings does not create agent files and still handles catalogs (upgrading=%s)", async (upgrading) => {
    await run(upgrading);
    expect(existsSync(join(root, agentDir))).toBe(false);

    expect(calls("omo")).toEqual(upgrading ? [modelUpdate] : []);
    expect(calls("npm")).toEqual([]);
    expectRecords({ name: extensions, kind: upgrading ? "up-to-date" : "checked", detail: "none installed" }, upgrading ? catalogsRefreshed : catalogsCheck);
    expect(process.exitCode).toBe(0);
  });

  test.each([
    [false, "{", "invalid settings JSON"],
    [true, '{"packages":null}', "expected settings packages to be an array"],
    [true, JSON.stringify({ packages: ["git@user"] }), "settings packages[0]: expected Git remote with a repository path"],
    [true, '{"packages":["git://github.com/user/repo\\u0000extra"]}', "settings packages[0]: package source contains a NUL byte"],
    [false, undefined, "EISDIR"],
  ] as const)("failed settings do not prevent catalog handling (upgrading=%s)", async (upgrading, raw, error) => {
    if (raw === undefined) mkdirSync(join(root, agentDir, "settings.json"), { recursive: true });
    else put(`${agentDir}/settings.json`, raw);
    await run(upgrading);

    expect(calls("omo")).toEqual(upgrading ? [modelUpdate] : []);
    expect(calls("npm")).toEqual([]);
    expectRecords({ name: extensions, kind: "failed", detail: `${join(root, agentDir, "settings.json")}: ${error}` }, upgrading ? catalogsRefreshed : catalogsCheck);
    expect(process.exitCode).toBe(1);
  });

  test("--check reads installed versions, compares npm latest and never runs an update", async () => {
    settings(["npm:@scope/pkg", "npm:current", "npm:fixed@1.0.0", "npm:fixed-current@1.2.3", "./local/ext", "git:github.com/user/sha", "git@github.com:user/manifest", "git:github.com/user/unknown", "git:github.com/user/pinned@v2"]);
    version(`${npmStore}/node_modules/@scope/pkg`, "1.2.0");
    version(`${npmStore}/node_modules/current`, "3.0.0");
    version(`${npmStore}/node_modules/fixed`, "1.0.0");
    version(`${npmStore}/node_modules/fixed-current`, "1.2.3");
    put(`${gitStore}/sha/.rev`, "d34db33\n");
    put(`${gitStore}/pinned/.rev`, "222bbbb\n");
    version(`${gitStore}/sha`, "7.0.0");
    version(`${gitStore}/manifest`, "4.5.6");
    outdated(JSON.stringify({
      "@scope/pkg": { current: "0.8.0", wanted: "1.3.0", latest: "2.0.0" },
      current: { latest: "3.0.0" },
      fixed: { current: "1.0.0", wanted: "1.0.0", latest: "1.1.0" },
      "fixed-current": { current: "1.2.3", wanted: "1.2.0", latest: "1.2.3" },
    }), 1);
    await run(false);

    expect(output.join("\n")).toContain(`upgrade: omo ${extensionUpdate}`);
    expect(output.join("\n")).toContain(`upgrade: omo ${modelUpdate}`);
    expect(calls("npm")).toEqual(["outdated --json"]);
    expect(calls("npm-cwd")).toEqual([join(root, npmStore)]);
    expect(calls("git").sort()).toEqual(["manifest", "pinned", "sha", "unknown"].map((dir) => `-C ${join(root, gitStore, dir)} rev-parse --short=7 HEAD`));
    expectRecords(
      { name: "@scope/pkg", kind: "available", from: "1.2.0", to: "2.0.0" },
      { name: "current", kind: "up-to-date", version: "3.0.0" },
      { name: "fixed", kind: "skipped", version: "1.0.0", detail: "pinned; latest 1.1.0" },
      { name: "fixed-current", kind: "skipped", version: "1.2.3", detail: "pinned" },
      { kind: "skipped", detail: "local package" },
      { kind: "checked", version: "d34db33" },
      { kind: "checked", version: "4.5.6" },
      { kind: "checked", detail: "git package" },
      { name: "git:github.com/user/pinned", kind: "checked", version: "222bbbb", detail: expect.stringMatching(/v2.*may reset and clean/) },
      catalogsCheck,
    );
    expect(process.exitCode).toBe(0);
  });

  test.each([
    ["missing", undefined, undefined],
    ["null", "null", undefined],
    ["without version", "{}", undefined],
    ["invalid JSON", "{", "SyntaxError"],
  ])("checks a Git extension with a %s manifest without reporting a version", async (_kind, manifest, error) => {
    const source = "git:github.com/user/unversioned";
    settings([source]);
    const path = `${gitStore}/unversioned/package.json`;
    if (manifest !== undefined) put(path, manifest);
    const warnBefore = console.warn;
    const warnings: string[] = [];
    console.warn = (message) => { warnings.push(message); };
    try {
      await run(false);
    } finally {
      console.warn = warnBefore;
    }

    expect(warnings).toEqual(error ? [`  OMO version unavailable: ${join(root, path)} (${error})`] : []);
    expectRecords({ name: source, kind: "checked", detail: "git package" }, catalogsCheck);
    expect(process.exitCode).toBe(0);
  });

  test("falls back to runtime.home when HOME is unset", async () => {
    const originalRuntime = { ...runtime };
    settings(["npm:fallback"]);
    version(`${npmStore}/node_modules/fallback`, "1.0.0");
    outdated('{"fallback":{"current":"1.0.0","latest":"2.0.0"}}', 1);
    delete process.env.HOME;
    mock.module("../uv-bun/runtime.js", () => ({ ...originalRuntime, home: root }));
    try {
      await run(false);
      expect(calls("npm-cwd")).toEqual([join(root, npmStore)]);
      expectRecords({ name: "fallback", kind: "available", from: "1.0.0", to: "2.0.0" }, catalogsCheck);
    } finally {
      mock.module("../uv-bun/runtime.js", () => originalRuntime);
    }
  });

  test.each([
    ["OMO_CODING_AGENT_DIR", "override", "override"],
    ["OMO_HOME", "override", "override/agent"],
  ] as const)("uses %s to locate settings and npm installs", async (key, value, directory) => {
    process.env[key] = `  ${join(root, value)}  `;
    put(join(agentDir, "settings.json"), "{");
    settings(["npm:overridden"], directory);
    version(`${directory}/npm/node_modules/overridden`, "4.0.0");
    outdated('{"overridden":{"current":"3.0.0","latest":"5.0.0"}}', 1, `${directory}/npm`);
    await run(false);
    expect(calls("npm")).toEqual(["outdated --json"]);
    expect(calls("npm-cwd")).toEqual([join(root, directory, "npm")]);
    expectRecords({ name: "overridden", kind: "available", from: "4.0.0", to: "5.0.0" }, catalogsCheck);
    expect(process.exitCode).toBe(0);
  });

  test.each(["manifest", "npm"])("does not run npm outdated without its %s prerequisite", async (missing) => {
    settings(["npm:present"]);
    version(`${npmStore}/node_modules/present`, "1.0.0");
    if (missing === "npm") {
      put(`${npmStore}/package.json`, "{}");
      put("npm-disabled", "");
    } else {
      // Keep the directory present so a missing manifest cannot merely cause spawn to fail.
      mkdirSync(join(root, npmStore), { recursive: true });
    }
    await run(false);

    expect(calls("npm")).toEqual([]);
    expect(process.exitCode).toBe(0);
  });

  test.each([
    ["JSON", '{"error":{"code":"EACCES","summary":"permission denied"}}', "", "EACCES: permission denied"],
    ["stderr", "", "npm error: registry offline\n", "npm error: registry offline"],
  ])("failed npm outdated reports its %s diagnostic and still checks catalogs", async (_kind, stdout, stderr, detail) => {
    settings(["npm:broken"]);
    version(`${npmStore}/node_modules/broken`, "1.0.0");
    outdated(stdout, 2);
    if (stderr) put("npm.stderr", stderr);
    await run(false);

    expect(calls("npm")).toEqual(["outdated --json"]);
    expectRecords(
      { name: "npm outdated --json", kind: "failed", detail: `${detail} (rc=2)` },
      { name: "broken", kind: "checked", version: "1.0.0" },
      catalogsCheck,
    );
    expect(process.exitCode).toBe(1);
  });

  test("--up skips extension update when every package is local or pinned npm", async () => {
    settings(["./local/ext", "npm:fixed@1.0.0"]);
    version(`${npmStore}/node_modules/fixed`, "1.0.0");
    outdated("{}", 0);
    await run(true);

    expect(calls("omo")).toEqual([modelUpdate]);
    expect(calls("npm")).toEqual([]);
    expectRecords(
      { kind: "skipped", detail: "local package" },
      { name: "fixed", kind: "skipped", version: "1.0.0", detail: "pinned" },
      catalogsRefreshed,
    );
    expect(process.exitCode).toBe(0);
  });

  test.each([["v2", false, "333aaaa"], ["111bbbb0123456789abcdef0123456789abcdef0", true, "333aaaa"], ["v2", false, "111bbbb"]] as const)("--up verifies pinned Git ref %s (mixed=%s, previous HEAD=%s)", async (ref, mixed, before) => {
    const source = "git://github.com/user/fixed-repo.git";
    const packages = mixed ? [`${source}@${ref}`, "npm:moving"] : [`${source}@${ref}`];
    settings(packages);
    settings(packages, "after");
    put(`${gitStore}/fixed-repo/.rev`, `${before}\n`);
    put("after/git/github.com/user/fixed-repo/.rev", "111bbbb\n");
    put("after/git/github.com/user/fixed-repo/.pin", ref);
    put("after/git/github.com/user/fixed-repo/.pin-rev", "111bbbb\n");
    if (mixed) {
      outdated('{"moving":{"latest":"2.0.0"}}', 1);
      version(`${npmStore}/node_modules/moving`, "1.0.0");
      version("after/npm/node_modules/moving", "2.0.0");
    }
    await run(true);

    expect(calls("omo")).toEqual([extensionUpdate, modelUpdate]);
    const head = `-C ${join(root, gitStore, "fixed-repo")} rev-parse --short=7 HEAD`;
    expect(calls("git")).toEqual([head, head, `-C ${join(root, gitStore, "fixed-repo")} rev-parse --short=7 --verify --end-of-options ${ref}^{commit}`]);
    expect(output.join("\n")).toContain(`warning: pinned Git ref ${ref}; omo may reset and clean the checkout`);
    expectRecords(
      before === "111bbbb" ? { name: source, kind: "checked", version: "111bbbb", detail: `pinned Git ref ${ref} verified` } : { name: source, kind: "upgraded", from: before, to: "111bbbb", detail: `pinned Git ref ${ref} verified` },
      ...(mixed ? [{ name: "moving", kind: "upgraded", from: "1.0.0", to: "2.0.0" }] : []),
      catalogsRefreshed,
    );
    expect(process.exitCode).toBe(0);
  });

  test.each([
    ["stale HEAD", "222bbbb\n", ".pin-rev", /pinned Git ref release.*222bbbb.*333aaaa/],
    ["missing ref", "", undefined, /pinned ref release: fatal: Needed a single revision \(rc=128\)/],
    ["timeout", "", ".pin-timeout", /pinned ref release: timeout after 60s \(rc=124\)/],
    ["Git failure", "error: unable to read refs\n", ".pin-error", /pinned ref release: error: unable to read refs \(rc=1\)/],
  ] as const)("--up rejects a pinned Git checkout with %s", async (_case, contents, file, detail) => {
    const source = "git:github.com/user/fixed-repo";
    const checkout = "after/git/github.com/user/fixed-repo";
    settings([`${source}@release`]);
    settings([`${source}@release`], "after");
    put(`${gitStore}/fixed-repo/.rev`, "333aaaa\n");
    put(`${checkout}/.rev`, "333aaaa\n");
    if (file === ".pin-rev") put(`${checkout}/.pin`, "release");
    if (file) put(`${checkout}/${file}`, contents);
    await run(true);

    expectRecords({ name: source, kind: "failed", version: "333aaaa", detail: expect.stringMatching(detail) }, catalogsRefreshed);
    expect(process.exitCode).toBe(1);
  });

  test.each([false, true])("--up does not substitute a pinned Git manifest for HEAD (timeout=%s)", async (timeout) => {
    const source = "git:github.com/user/fixed-repo";
    settings([`${source}@release`]);
    settings([`${source}@release`], "after");
    put(`${gitStore}/fixed-repo/.rev`, "333aaaa\n");
    version("after/git/github.com/user/fixed-repo", "2.0.0");
    if (timeout) put("after/git/github.com/user/fixed-repo/.timeout", "");
    await run(true);

    expectRecords({ name: source, kind: "failed", detail: expect.stringMatching(timeout ? /git.*timeout after 60s/i : /Git HEAD.*release/) }, catalogsRefreshed);
    expect(process.exitCode).toBe(1);
  });

  test("--up rereads settings and reports the actual installed changes and missing versions", async () => {
    settings(["npm:changed", "npm:unchanged", "npm:lost-version", "npm:disappeared", "npm:unversioned", "npm:fixed@1.0.0", "./local/ext"]);
    settings(["npm:changed", "npm:unchanged", "npm:lost-version", "npm:unversioned", "npm:fixed@1.0.0", "./local/ext"], "after");
    version(`${npmStore}/node_modules/changed`, "1.0.0");
    version(`after/npm/node_modules/changed`, "2.0.1");
    version(`${npmStore}/node_modules/lost-version`, "1.0.0");
    version(`${npmStore}/node_modules/unchanged`, "3.0.0");
    version(`after/npm/node_modules/unchanged`, "3.0.0");
    version(`${npmStore}/node_modules/fixed`, "1.0.0");
    outdated('{"changed":{"current":"1.0.0","latest":"2.0.1"}}', 1);
    await run(true);

    expect(calls("omo")).toEqual([extensionUpdate, modelUpdate]);
    expectRecords(
      { name: "changed", kind: "upgraded", from: "1.0.0", to: "2.0.1" },
      { name: "unchanged", kind: "up-to-date", version: "3.0.0" },
      { name: "lost-version", kind: "failed", detail: "post-upgrade version unavailable" },
      { name: "disappeared", kind: "failed", detail: "missing from post-upgrade extension list" },
      { name: "unversioned", kind: "checked" },
      { name: "fixed", kind: "skipped", version: "1.0.0", detail: "pinned" },
      { kind: "skipped", detail: "local package" },
      catalogsRefreshed,
    );
    expect(process.exitCode).toBe(1);
  });

  test("--up fails known npm targets below latest or without an installed version", async () => {
    settings(["npm:behind", "npm:missing", "npm:gone"]);
    settings(["npm:behind", "npm:missing"], "after");
    version(`${npmStore}/node_modules/behind`, "1.0.0");
    version("after/npm/node_modules/behind", "1.5.0");
    outdated('{"behind":{"latest":"2.0.0"},"missing":{"latest":"3.0.0"},"gone":{"latest":"4.0.0"}}', 1);
    await run(true);

    expectRecords(
      { name: "behind", kind: "failed", detail: expect.stringMatching(/target 2\.0\.0; installed 1\.5\.0/) },
      { name: "missing", kind: "failed", detail: expect.stringMatching(/target 3\.0\.0; installed unavailable/) },
      { name: "gone", kind: "failed", detail: expect.stringMatching(/target 4\.0\.0; installed unavailable/) },
      catalogsRefreshed,
    );
    expect(process.exitCode).toBe(1);
  });

  test.each(["extensions", "after"])("--up fails all eligible packages on %s failure, but refreshes catalogs", async (failure) => {
    settings(["npm:alpha", "npm:beta", "npm:fixed@1.0.0", "./local/ext"]);
    version(`${npmStore}/node_modules/fixed`, "1.0.0");
    if (failure === "after") put("after/settings.json", "{");
    else put("extensions.error", "error: extensions operation failed\n");
    await run(true);

    expect(calls("omo")).toEqual([extensionUpdate, modelUpdate]);
    const detail = failure === "after" ? "post-upgrade settings unavailable" : `omo ${extensionUpdate}: error: extensions operation failed (rc=5)`;
    expectRecords(
      ...(failure === "after" ? [{ name: extensions, kind: "failed", detail: `${join(root, agentDir, "settings.json")}: invalid settings JSON` }] : []),
      { name: "alpha", kind: "failed", detail },
      { name: "beta", kind: "failed", detail },
      { name: "fixed", kind: "skipped", version: "1.0.0", detail: "pinned" },
      { kind: "skipped", detail: "local package" },
      catalogsRefreshed,
    );
    expect(process.exitCode).toBe(1);
  });

  test.each([false, true])("reports npm and Git query timeouts without trusting fallback data (upgrading=%s)", async (upgrading) => {
    const source = "git:github.com/user/repo";
    settings(["npm:moving", source]);
    outdated('{"moving":{"latest":"2.0.0"}}', 124);
    version(`${npmStore}/node_modules/moving`, "1.0.0");
    put(`${gitStore}/repo/.timeout`, "");
    version(`${gitStore}/repo`, "1.0.0");
    if (upgrading) {
      settings(["npm:moving", source], "after");
      version("after/npm/node_modules/moving", "1.5.0");
      put("after/git/github.com/user/repo/.rev", "111bbbb\n");
    }
    await run(upgrading);

    expectRecords(
      { name: "npm outdated --json", kind: "failed", detail: expect.stringMatching(/timeout after 60s/) },
      upgrading ? { name: "moving", kind: "upgraded", from: "1.0.0", to: "1.5.0" } : { name: "moving", kind: "checked", version: "1.0.0" },
      { name: source, kind: "failed", detail: expect.stringMatching(/git.*timeout after 60s/i) },
      upgrading ? catalogsRefreshed : catalogsCheck,
    );
    expect(process.exitCode).toBe(1);
  });

  test.each(["extensions", "models"])("an OMO %s timeout does not prevent the other update", async (surface) => {
    settings(["npm:moving"]);
    settings(["npm:moving"], "after");
    version(`${npmStore}/node_modules/moving`, "1.0.0");
    version("after/npm/node_modules/moving", "2.0.0");
    put(`${surface}.error`, "partial output\n");
    put(`${surface}.code`, "124");
    await run(true);

    expect(calls("omo")).toEqual([extensionUpdate, modelUpdate]);
    const timedOut = { kind: "failed", detail: expect.stringMatching(/timeout after 300s/) };
    expectRecords(...(surface === "extensions"
      ? [{ ...timedOut, name: "moving" }, catalogsRefreshed]
      : [{ name: "moving", kind: "upgraded", from: "1.0.0", to: "2.0.0" }, { ...timedOut, name: catalogs }]));
    expect(process.exitCode).toBe(1);
  });

  test("--up rereads an overridden Git checkout and reports catalog failure separately", async () => {
    const source = "git:github.com/user/moving";
    const directory = "override";
    process.env.OMO_CODING_AGENT_DIR = join(root, directory);
    settings([source], directory);
    settings([source], "after");
    put(`${directory}/git/github.com/user/moving/.rev`, "111aaaa\n");
    put("after/git/github.com/user/moving/.rev", "222bbbb\n");
    put(`${directory}/npm/package.json`, "{}");
    put("models.error", "error: catalog refresh failed\n");
    await run(true);

    expect(calls("omo")).toEqual([extensionUpdate, modelUpdate]);
    expect(calls("npm")).toEqual([]);
    expect(calls("git")).toEqual([
      `-C ${join(root, directory, "git/github.com/user/moving")} rev-parse --short=7 HEAD`,
      `-C ${join(root, directory, "git/github.com/user/moving")} rev-parse --short=7 HEAD`,
    ]);
    expectRecords(
      { kind: "upgraded", from: "111aaaa", to: "222bbbb" },
      { name: catalogs, kind: "failed", detail: expect.stringContaining("catalog refresh failed") },
    );
    expect(process.exitCode).toBe(1);
  });
});
