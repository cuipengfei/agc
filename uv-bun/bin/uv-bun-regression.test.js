import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const executable = new URL("./uv-bun", import.meta.url).pathname;
const fixture = `#!/bin/sh
name=\${0##*/}
case "$name" in
  which)
    case "$1" in ncu|bun|gh) exit 0;; mise) [ "$TEST_MISE" = yes ];; witr) [ "$TEST_WITR" = yes ];; oc-acp-client) [ "$TEST_OC_ACP" = yes ];; px0) [ "$TEST_PX0" = yes ];; herdr) [ "$TEST_HERDR" = yes ];; systemctl) [ "$TEST_SYSTEMCTL" = yes ];; opencode|omo|npm) [ "$TEST_PLUGIN_TOOLS" = yes ];; *) exit 1;; esac ;;
  ncu) echo "ncu:$*" >> "$EVENTS"; printf 'example  1.0.0 → 2.0.0\\nbun add -g example@2.0.0\\n' ;;
  mise)
    echo "mise:$*" >> "$EVENTS"
    case "$*" in
      '--version') echo 'mise 2026.12.18'; [ "$TEST_MISE_VERSION_FAIL" != yes ] ;;
      'self-update -y') [ "$MISE_MINIMUM_RELEASE_AGE" = 0s ] && [ "$MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE" = 0s ] || exit 3; echo 'mise self-update complete'; [ "$TEST_MISE_SELF_FAIL" != yes ] ;;
      'ls --global')
        sip_version=0.10.1
        if [ -f "$HOME/mise-upgraded" ]; then sip_version=\${TEST_MISE_SIP_AFTER:-0.10.1}; fi
        printf 'yazi 26.9.1\\nrtk 1.4.0\\ntuios 0.13.3\\nsip %s\\n' "$sip_version"
        if [ -n "$TEST_MISE_YTDLP_AFTER" ]; then
          ytdlp_version=2025.01.31
          if [ -f "$HOME/mise-upgraded" ]; then ytdlp_version=$TEST_MISE_YTDLP_AFTER; fi
          printf 'github:yt-dlp/yt-dlp %s\\n' "$ytdlp_version"
        fi
        [ "$TEST_MISE_LIST_FAIL" != yes ] ;;
      'outdated --global')
        [ "$MISE_MINIMUM_RELEASE_AGE" = 0s ] && [ "$MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE" = 0s ] || exit 3
        if [ -n "$TEST_MISE_SIP_AFTER" ]; then
          echo 'go:github.com/Gaurav-Gosain/sip/cmd/sip  latest  0.10.1  0.10.4 /fixture/mise/config.toml'
        elif [ -n "$TEST_MISE_YTDLP_AFTER" ]; then
          echo 'github:yt-dlp/yt-dlp  latest  2025.01.31  2025.02.19 /fixture/mise/config.toml'
        else
          echo 'mise All tools are up to date'
        fi
        [ "$TEST_MISE_OUTDATED_FAIL" != yes ] ;;
      'upgrade --global')
        [ "$MISE_MINIMUM_RELEASE_AGE" = 0s ] && [ "$MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE" = 0s ] || exit 3
        echo 'mise global upgrade complete'
        if [ "$TEST_MISE_UPGRADE_FAIL" = yes ]; then exit 1; fi
        : > "$HOME/mise-upgraded" ;;
      *) echo 'unexpected mise arguments' >&2; exit 2 ;;
    esac ;;
  bun)
    case "$1 $2" in
      'pm untrusted')
        if [ "$TEST_UNTRUSTED" = yes ]; then echo 'Found 1 untrusted dependency with scripts.'; else echo 'Found 0 untrusted dependencies with scripts.'; fi ;;
      'pm trust') echo trust >> "$EVENTS"; [ "$TEST_TRUST_FAIL" != yes ] ;;
      'add -g') printf '%s' '{"version":"2.0.0"}' > "$HOME/.bun/install/global/node_modules/example/package.json" || exit 1; echo installed ;;
      'update -g')
        [ "$#" -eq 4 ] && [ "$3" = --trust ] && [ "$4" = opencode-acp-client ] || exit 1
        case "$GITHUB_API_URL" in http://127.0.0.1:*) ;; *) exit 1 ;; esac
        case ",$NO_PROXY," in *,127.0.0.1,*) ;; *) exit 1 ;; esac
        case ",$no_proxy," in *,127.0.0.1,*) ;; *) exit 1 ;; esac
        redirect=$(/usr/bin/curl -sS -o /dev/null -D - --noproxy '*' "$GITHUB_API_URL/repos/pi-is314/opencode-acp-client/tarball/") || exit 1
        fallback=$(/usr/bin/curl -sS -o /dev/null -D - --noproxy '*' "$GITHUB_API_URL/repos/other/pkg/tarball/?foo=1") || exit 1
        redirect_status=$(printf '%s\\n' "$redirect" | awk 'NR == 1 {print $2}')
        redirect_location=$(printf '%s\\n' "$redirect" | tr -d '\\r' | awk 'tolower($1) == "location:" {print $2}')
        fallback_status=$(printf '%s\\n' "$fallback" | awk 'NR == 1 {print $2}')
        fallback_location=$(printf '%s\\n' "$fallback" | tr -d '\\r' | awk 'tolower($1) == "location:" {print $2}')
        echo "oc-acp-redirect:$redirect_status:$redirect_location" >> "$EVENTS"
        echo "oc-acp-fallback:$fallback_status:$fallback_location" >> "$EVENTS"
        echo "oc-acp-no-proxy:$NO_PROXY" >> "$EVENTS"
        echo oc-acp-upgrade >> "$EVENTS"
        if [ "$TEST_OC_ACP_FAIL" = yes ]; then exit 1; fi
        if [ "$TEST_OC_ACP_STALE" != yes ]; then
          sed -i 's/#aaaaaaa/#bbbbbbb/g' "$HOME/.bun/install/global/bun.lock"
        fi
        echo installed ;;
    esac ;;
  herdr)
    echo "herdr:$*" >> "$EVENTS"
    case "$*" in
      '--version') echo 'herdr 0.15.0' ;;
      'plugin list --json') echo '{"result":{"plugins":[]}}' ;;
      'plugin update -y') : ;;
    esac ;;
  opencode|omo|npm)
    echo "$name:$*" >> "$EVENTS"
    case "$name:$*" in
      'opencode:plugin check') printf 'Server\\n  fixture-plugin 1.0.0 (update available)\\n' ;;
      'npm:outdated --json')
        [ "$PWD" = "$HOME/.omo/agent/npm" ] || exit 2
        echo '{"fixture-extension":{"current":"1.0.0","latest":"1.1.0"}}'
        exit 1 ;;
      *) echo "unexpected command: $name $*" >&2; exit 2 ;;
    esac ;;
  witr) echo 'witr v0.3.3 (commit fixture)' ;;
  sudo)
    if [ "$2" = true ]; then exit 0; fi
    [ "$2" = install ] && [ -f "$6" ] || exit 1
    echo "installed:$7" >> "$EVENTS" ;;
  gh)
    if [ "$1" = auth ]; then echo fixture-token
    elif [ "$1" = release ]; then
      echo "witr-download:$3" >> "$EVENTS"
      while [ $# -gt 0 ]; do
        if [ "$1" = --dir ]; then shift; dest=$1; fi
        shift
      done
      printf binary > "$dest/witr-linux-amd64"
      printf manpage > "$dest/witr.1"
    else
      echo "$2" >> "$EVENTS"
      if [ "$TEST_GH_FAIL" = yes ]; then echo 'API error' >&2; exit 1; fi
      if [ "$2" = repos/pi-is314/opencode-acp-client/commits/main ]; then
        if [ "$TEST_OC_ACP_SAME" = yes ]; then echo '{"sha":"aaaaaaa601b58fd3f54275b9fa0a3ffbde494b10"}'; else echo '{"sha":"bbbbbbb601b58fd3f54275b9fa0a3ffbde494b10"}'; fi
      elif [ "$2" = repos/pranshuparmar/witr/releases/latest ]; then echo '{"tag_name":"v0.3.4"}'; elif [ "$2" = repos/px0-ai/px0/releases/latest ]; then echo '{"tag_name":"v0.2.0"}'; else echo '{"tag_name":"v2.0.0"}'; fi
    fi ;;
  oc-acp-client)
    case "$1 $2" in
      'service status')
        if [ "$TEST_OC_ACP_SERVICE_ACTIVE" = yes ]; then echo 'http://127.0.0.1:49999'; else echo stopped; fi ;;
      'service restart')
        echo oc-acp-service-restart >> "$EVENTS"
        [ "$TEST_OC_ACP_RESTART_FAIL" != yes ] ;;
    esac ;;
  px0)
    if [ "$1" = --version ]; then
      if [ -f "$PX0_UPDATED" ]; then echo 'px0 0.2.0 (linux/amd64)'; else echo 'px0 0.1.21 (linux/amd64)'; fi
    elif [ "$1" = --update ]; then
      echo px0-update >> "$EVENTS"
      if [ "$TEST_PX0_FAIL" = yes ]; then echo 'update error' >&2; exit 1; fi
      if [ "$TEST_PX0_STALE" != yes ]; then : > "$PX0_UPDATED"; fi
    fi ;;
  systemctl)
    if [ "$1" = --user ] && [ "$2" = is-active ] && [ "$3" = px0.service ]; then
      if [ "$TEST_PX0_SERVICE_ACTIVE" = yes ]; then echo active; else echo inactive; exit 3; fi
    elif [ "$1" = --user ] && [ "$2" = restart ] && [ "$3" = px0.service ]; then
      echo px0-service-restart >> "$EVENTS"
      [ "$TEST_PX0_RESTART_FAIL" != yes ]
    fi ;;
esac
`;

function runUpgrade(options = {}, mode = "--up") {
  const dir = mkdtempSync(join(tmpdir(), "uv-bun-test-"));
  try {
    const bin = join(dir, "bin");
    mkdirSync(bin);
    for (const name of ["which", "ncu", "bun", "mise", "gh", "witr", "sudo", "px0", "systemctl", "oc-acp-client", "herdr", "opencode", "omo", "npm"]) {
      writeFileSync(join(bin, name), fixture, { mode: 0o755 });
    }
    for (const name of ["awk", "bash", "sed", "tr"]) symlinkSync(join("/usr/bin", name), join(bin, name));
    const exampleDir = join(dir, ".bun/install/global/node_modules/example");
    mkdirSync(exampleDir, { recursive: true });
    writeFileSync(join(exampleDir, "package.json"), '{"version":"1.0.0"}');
    if (options.TEST_OC_ACP === "yes") {
      const globalDir = join(dir, ".bun/install/global");
      mkdirSync(globalDir, { recursive: true });
      writeFileSync(join(globalDir, "bun.lock"), '"opencode-acp-client": ["opencode-acp-client@github:pi-is314/opencode-acp-client#aaaaaaa", {}]');
    }
    if (options.TEST_PLUGIN_TOOLS === "yes") {
      const agentDir = join(dir, ".omo/agent");
      const npmStore = join(agentDir, "npm");
      const extension = join(npmStore, "node_modules/fixture-extension");
      mkdirSync(extension, { recursive: true });
      writeFileSync(join(agentDir, "settings.json"), '{"packages":["npm:fixture-extension"]}');
      writeFileSync(join(npmStore, "package.json"), '{"dependencies":{"fixture-extension":"^1.0.0"}}');
      writeFileSync(join(extension, "package.json"), '{"version":"1.0.0"}');
    }
    const events = join(dir, "events");
    writeFileSync(events, "");
    const env = { HOME: dir, UV_BUN_CODE_INSIDE: join(dir, "code-inside"), PATH: bin, EVENTS: events, PX0_UPDATED: join(dir, "px0-updated"),
      UV_BUN_LOCKED: "1", HERDR_ENV: "1", NODE_TLS_REJECT_UNAUTHORIZED: "0", ...options };
    const result = spawnSync(process.execPath, [executable, mode], { cwd: dir, env, encoding: "utf8", timeout: 15_000 });
    return { ...result, events: readFileSync(events, "utf8") };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("upgrade skips empty trust queue and unavailable mise", () => {
  const result = runUpgrade();
  expect(result.status).toBe(0);
  expect(result.stdout).toContain("no untrusted dependency scripts to run");
  expect(result.stdout).toContain("mise not found, skip");
  expect(result.events).not.toContain("mise:");
  expect(result.stdout).toContain("== done (up) ==");
  expect(result.events).not.toContain("trust");
  expect(result.stdout).not.toContain("fixture-token");
});

test("mise check prints global tools and upgrade hints without upgrading", () => {
  const result = runUpgrade({ TEST_MISE: "yes", MISE_MINIMUM_RELEASE_AGE: "7d", MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE: "7d" }, "--check");
  expect(result.status).toBe(0);
  const section = result.stdout.split("== [3/13]")[1]?.split("== [4/13]")[0];
  expect(section).toContain("current: mise 2026.12.18");
  expect(section).toContain("upgrade: MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE=0s mise self-update -y");
  expect(section).toContain("upgrade: MISE_MINIMUM_RELEASE_AGE=0s mise upgrade --global");
  for (const tool of ["yazi 26.9.1", "rtk 1.4.0", "tuios 0.13.3", "sip 0.10.1"]) expect(section).toContain(tool);
  expect(section).toContain("mise All tools are up to date");
  expect(result.events.split("\n").filter((event) => event.startsWith("mise:"))).toEqual([
    "mise:--version", "mise:ls --global", "mise:outdated --global",
  ]);
});
test("mise upgrade runs exact self-update and global upgrade arguments", () => {
  const result = runUpgrade({ TEST_MISE: "yes", MISE_MINIMUM_RELEASE_AGE: "7d", MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE: "7d" });
  expect(result.status).toBe(0);
  expect(result.events.split("\n").filter((event) => event.startsWith("mise:"))).toEqual([
    "mise:--version", "mise:self-update -y", "mise:--version", "mise:ls --global", "mise:outdated --global", "mise:upgrade --global", "mise:ls --global",
  ]);
  expect(result.stdout).toContain("mise self-update complete");
  expect(result.stdout).toContain("mise global upgrade complete");
  expect(result.stdout).toContain("== done (up) ==");
});
test.each([
  ["0.10.1", 1],
  ["0.10.3", 1],
  ["0.10.4", 0],
  ["0.10.5", 0],
  ["0.10.5-rc.1", 1],
])("mise upgrade verifies sip reached the advertised version (%s)", (installed, status) => {
  const result = runUpgrade({ TEST_MISE: "yes", TEST_MISE_SIP_AFTER: installed });
  expect(result.status).toBe(status);
  const summary = result.stdout.split("== summary (up) ==")[1];
  expect(summary).toBeDefined();
  const row = summary.split("\n").find((line) => /\[mise\]\s+sip\s+0\.10\.1/.test(line));
  expect(row).toBeDefined();
  if (status !== 0) {
    expect(row).toContain(`0.10.1 (target 0.10.4; installed ${installed})`);
    expect(result.stdout).toContain("== completed with errors (up) ==");
  } else {
    expect(row).toContain(`0.10.1 -> ${installed}`);
    expect(result.stdout).toContain("== done (up) ==");
  }
});
test.each([
  ["2024.12.31", 1],
  ["2025.01.31", 1],
  ["2025.02", 1],
  ["2025.2.9", 1],
  ["2025.2.19", 0],
  ["2025.02.19", 0],
  ["2025.02.19.1", 0],
  ["2025.02.20", 0],
  ["2025.03.01", 0],
  ["2025.10.01", 0],
  ["2026.01.01", 0],
])("mise upgrade compares calendar versions numerically (%s)", (installed, status) => {
  const result = runUpgrade({ TEST_MISE: "yes", TEST_MISE_YTDLP_AFTER: installed });
  expect(result.status).toBe(status);
  const summary = result.stdout.split("== summary (up) ==")[1];
  expect(summary).toBeDefined();
  const row = summary.split("\n").find((line) => /\[mise\]\s+yt-dlp\s+2025\.01\.31/.test(line));
  expect(row).toBeDefined();
  if (status === 0) {
    expect(row).toContain(`2025.01.31 -> ${installed}`);
  } else {
    expect(row).toContain(`target 2025.02.19; installed ${installed}`);
  }
});
test.each([
  ["TEST_MISE_SELF_FAIL", "mise self-update"],
  ["TEST_MISE_OUTDATED_FAIL", "mise outdated --global"],
  ["TEST_MISE_UPGRADE_FAIL", "mise upgrade --global"],
  ["TEST_MISE_LIST_FAIL", "mise ls --global"],
  ["TEST_MISE_VERSION_FAIL", "mise --version"],
])("mise upgrade reports %s failures", (option, label) => {
  const result = runUpgrade({ TEST_MISE: "yes", [option]: "yes" });
  expect(result.status).toBe(1);
  expect(result.stdout).toContain(`FAILED ${label} (rc=1)`);
  expect(result.stdout).toContain("== completed with errors (up) ==");
});

test("upgrade runs trust when dependency scripts are waiting", () => {
  const result = runUpgrade({ TEST_UNTRUSTED: "yes" });
  expect(result.status).toBe(0);
  expect(result.events).toContain("trust");
});

test("witr uses the authenticated release download and installs both assets", () => {
  const result = runUpgrade({ TEST_WITR: "yes" });
  expect(result.status).toBe(0);
  expect(result.events).toContain("witr-download:v0.3.4");
  expect(result.events).toContain("installed:/usr/local/bin/witr");
  expect(result.events).toContain("installed:/usr/local/share/man/man1/witr.1");
});

test.each([
  [{ TEST_WITR: "yes", TEST_GH_FAIL: "yes" }, "latest version check"],
  [{ TEST_UNTRUSTED: "yes", TEST_TRUST_FAIL: "yes" }, "bun pm trust"],
  [{ TEST_OC_ACP: "yes", TEST_OC_ACP_FAIL: "yes" }, "FAILED opencode-acp-client (main)"],
  [{ TEST_OC_ACP: "yes", TEST_OC_ACP_STALE: "yes" }, "opencode-acp-client main commit check"],
  [{ TEST_OC_ACP: "yes", TEST_OC_ACP_SERVICE_ACTIVE: "yes", TEST_OC_ACP_RESTART_FAIL: "yes" }, "oc-acp-client service restart"],
  [{ TEST_PX0: "yes", TEST_PX0_FAIL: "yes" }, "px0 --update"],
  [{ TEST_PX0: "yes", TEST_PX0_STALE: "yes" }, "px0 active version check"],
  [{ TEST_PX0: "yes", TEST_SYSTEMCTL: "yes", TEST_PX0_SERVICE_ACTIVE: "yes", TEST_PX0_RESTART_FAIL: "yes" }, "px0.service restart"],
])("upgrade returns failure when %s fails", (options, error) => {
  const result = runUpgrade(options);
  expect(result.status).toBe(1);
  expect(result.stdout).toContain(error);
  expect(result.stdout).toContain("== completed with errors (up) ==");
});

test("px0 upgrades and restarts its active service", () => {
  const result = runUpgrade({ TEST_PX0: "yes", TEST_SYSTEMCTL: "yes", TEST_PX0_SERVICE_ACTIVE: "yes" });
  expect(result.status).toBe(0);
  expect(result.events).toContain("px0-update");
  expect(result.events).toContain("px0-service-restart");
  expect(result.stdout).toContain("px0: now 0.2.0");
});

test("px0 upgrades without restarting its inactive service", () => {
  const result = runUpgrade({ TEST_PX0: "yes", TEST_SYSTEMCTL: "yes", TEST_PX0_SERVICE_ACTIVE: "no" });
  expect(result.status).toBe(0);
  expect(result.events).toContain("px0-update");
  expect(result.events).not.toContain("px0-service-restart");
});

test("ncu -g excludes opencode-acp-client and skips main upgrade when already latest", () => {
  const result = runUpgrade({ TEST_OC_ACP: "yes", TEST_OC_ACP_SAME: "yes" });
  expect(result.status).toBe(0);
  expect(result.events).toContain("ncu:-g -x opencode-acp-client");
  expect(result.stdout).toContain("opencode-acp-client (main): already latest (aaaaaaa), skip");
  expect(result.events).not.toContain("oc-acp-upgrade");
});

test("opencode-acp-client upgrades from main without restarting stopped service", () => {
  const result = runUpgrade({ TEST_OC_ACP: "yes" });
  expect(result.status).toBe(0);
  expect(result.events).toContain("oc-acp-upgrade");
  expect(result.events).not.toContain("oc-acp-service-restart");
  expect(result.stdout).toContain("opencode-acp-client (main): upgrade available (aaaaaaa -> bbbbbbb)");
  expect(result.stdout).toContain("upgrading opencode-acp-client from main (bbbbbbb)...");
  expect(result.stdout).toContain("opencode-acp-client: now bbbbbbb");
  expect(result.events).toContain("oc-acp-redirect:302:https://codeload.github.com/pi-is314/opencode-acp-client/legacy.tar.gz/bbbbbbb601b58fd3f54275b9fa0a3ffbde494b10");
  expect(result.events).toContain("oc-acp-fallback:302:https://api.github.com/repos/other/pkg/tarball/?foo=1");
  expect(result.events).toContain("oc-acp-no-proxy:127.0.0.1");
});

test("opencode-acp-client upgrades from main and restarts active service", () => {
  const result = runUpgrade({ TEST_OC_ACP: "yes", TEST_OC_ACP_SERVICE_ACTIVE: "yes" });
  expect(result.status).toBe(0);
  expect(result.events).toContain("oc-acp-upgrade");
  expect(result.events).toContain("oc-acp-service-restart");
});

test("opencode-acp-client check prints bun update command without upgrading", () => {
  const result = runUpgrade({ TEST_OC_ACP: "yes" }, "--check");
  expect(result.status).toBe(0);
  expect(result.stdout).toContain("upgrade: bun update -g --trust opencode-acp-client");
  expect(result.events).not.toContain("oc-acp-upgrade");
});

test("opencode-acp-client preserves existing NO_PROXY and upstream GITHUB_API_URL for non-target paths", () => {
  const result = runUpgrade({ TEST_OC_ACP: "yes", NO_PROXY: "internal.local", no_proxy: "internal.local", GITHUB_API_URL: "https://gh.example/api/" });
  expect(result.status).toBe(0);
  expect(result.events).toContain("oc-acp-redirect:302:https://codeload.github.com/pi-is314/opencode-acp-client/legacy.tar.gz/bbbbbbb601b58fd3f54275b9fa0a3ffbde494b10");
  expect(result.events).toContain("oc-acp-fallback:302:https://gh.example/api/repos/other/pkg/tarball/?foo=1");
  expect(result.events).toContain("oc-acp-no-proxy:internal.local,127.0.0.1");
});

function summaryOf(result) {
  const match = result.stdout.match(/== summary \([\s\S]*?(?=== (?:done|completed)\b)/);
  expect(match).not.toBeNull();
  const summary = match[0];
  expect(summary).not.toMatch(/\x1b\[[0-?]*[ -/]*[@-~]/);
  expect(summary).not.toContain("already latest");
  expect(summary).not.toContain("FAILED ");
  return summary;
}

function summaryGroup(summary, name) {
  const lines = summary.split("\n");
  const start = lines.findIndex((line) => new RegExp(`^\\s*${name} \\([0-9]+\\)`).test(line));
  expect(start).toBeGreaterThanOrEqual(0);
  const end = lines.findIndex((line, index) => index > start && /^\s*[^\s\[].* \(\d+\)/.test(line));
  return lines.slice(start, end === -1 ? undefined : end).join("\n");
}

test("check runs the OpenCode and OMO sections in order without upgrading", () => {
  const result = runUpgrade({ TEST_PLUGIN_TOOLS: "yes" }, "--check");
  expect(result.status, result.stdout + result.stderr).toBe(0);
  expect(result.stdout.match(/^== \[(?:11|12|13)\/13\].* ==$/gm)).toEqual([
    "== [11/13] Herdr plugins ==",
    "== [12/13] OpenCode plugins ==",
    "== [13/13] OMO extensions & models ==",
  ]);
  expect(result.stdout).toContain("upgrade: opencode plugin update");
  expect(result.stdout).toContain("upgrade: omo update --extensions --no-approve");
  expect(result.stdout).toContain("upgrade: omo update --models");
  expect(result.events.split("\n").filter((event) => event.startsWith("omo:"))).toHaveLength(0);
  expect(result.events.match(/^(?:opencode|omo|npm):.*$/gm)).toEqual([
    "opencode:plugin check", "npm:outdated --json",
  ]);
  const available = summaryGroup(summaryOf(result), "Updates available");
  expect(available).toMatch(/\[opencode\]\s+fixture-plugin \(server\)\s+1\.0\.0 \(update available\)/);
  expect(available).toMatch(/\[omo\]\s+fixture-extension\s+1\.0\.0 -> 1\.1\.0/);
});

test("check reports missing OpenCode and OMO tools as skipped", () => {
  const result = runUpgrade({}, "--check");
  expect(result.status, result.stdout + result.stderr).toBe(0);
  expect(result.stdout).toContain("== [12/13] OpenCode plugins ==");
  expect(result.stdout).toContain("== [13/13] OMO extensions & models ==");
  const skipped = summaryGroup(summaryOf(result), "Skipped");
  expect(skipped).toMatch(/\[opencode\]\s+OpenCode plugins\s+\(opencode not installed\)/);
  expect(skipped).toMatch(/\[omo\]\s+OMO extensions & models\s+\(omo not installed\)/);
  expect(result.events).not.toMatch(/^(?:opencode|omo|npm):/m);
});

test("standalone Tern check does not run OpenCode or OMO", () => {
  const result = runUpgrade({ TEST_PLUGIN_TOOLS: "yes" }, "--tern-check");
  expect(result.status, result.stdout + result.stderr).toBe(0);
  expect(result.stdout).toContain("tern not found, skip");
  expect(result.stdout).toContain("== done (tern-check) ==");
  expect(result.stdout).not.toContain("== [12/13] OpenCode plugins ==");
  expect(result.stdout).not.toContain("== [13/13] OMO extensions & models ==");
  expect(result.events).not.toMatch(/^(?:opencode|omo|npm):/m);
});

test("upgrade summary accounts for all checked rows", () => {
  const result = runUpgrade();
  const summary = summaryOf(result);
  expect(summary).toContain("== summary (");
  expect(summary).toContain("Upgraded (1)");
  expect(summaryGroup(summary, "Upgraded")).toMatch(/\[global\].*example.*1\.0\.0 -> 2\.0\.0/);
  expect(summary).toContain("Skipped");
  expect(summary).not.toContain("Updates available");
  const overview = summary.split("\n").find((line) => /checked:\s*\d+/.test(line));
  expect(overview).toBeDefined();
  const counts = [...overview.matchAll(/([\w-]+):\s*(\d+)/g)];
  const checked = counts.find(([, key]) => key === "checked");
  expect(checked).toBeDefined();
  expect(Number(checked[2])).toBe(counts.filter(([, key]) => key !== "checked").reduce((sum, [, , value]) => sum + Number(value), 0));
  expect(Number(checked[2])).toBe(summary.split("\n").filter((line) => /^    \[/.test(line)).length);
});

test("check summary shows available updates and current tools without upgrading", () => {
  const result = runUpgrade({ TEST_MISE: "yes", TEST_OC_ACP: "yes" }, "--check");
  const summary = summaryOf(result);
  expect(summary).toContain("Updates available (2)");
  const available = summaryGroup(summary, "Updates available");
  expect(available).toMatch(/example.*1\.0\.0 -> 2\.0\.0/);
  expect(available).toMatch(/opencode-acp-client.*aaaaaaa -> bbbbbbb/);
  expect(summaryGroup(summary, "Checked")).toMatch(/mise.*2026\.12\.18/);
  expect(summaryGroup(summary, "Up to date")).toMatch(/yazi.*26\.9\.1/);
  expect(result.events).not.toContain("oc-acp-upgrade");
  expect(result.events).not.toContain("mise:self-update");
  expect(result.events).not.toContain("mise:upgrade");
});

test("failed px0 upgrade appears only in Failed", () => {
  const result = runUpgrade({ TEST_PX0: "yes", TEST_PX0_FAIL: "yes" });
  const summary = summaryOf(result);
  expect(summaryGroup(summary, "Failed")).toMatch(/px0.*update error \(rc=1\)/);
  expect(summaryGroup(summary, "Upgraded")).not.toMatch(/\[.*\].*px0/);
});

test("current opencode-acp-client appears under Up to date", () => {
  const result = runUpgrade({ TEST_OC_ACP: "yes", TEST_OC_ACP_SAME: "yes" });
  expect(summaryGroup(summaryOf(result), "Up to date")).toMatch(/opencode-acp-client.*aaaaaaa/);
});

test("herdr self-update is skipped inside a herdr session", () => {
  const result = runUpgrade({ TEST_HERDR: "yes" });
  expect(summaryGroup(summaryOf(result), "Skipped")).toMatch(/\[self-update\]\s+herdr\s+0\.15\.0 \(inside herdr session\)/);
  expect(result.events).not.toContain("herdr:update");
});
