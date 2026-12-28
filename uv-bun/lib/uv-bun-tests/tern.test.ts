// uv-bun --tern-check/--tern-up behavior tests: exercises real openssl signature verification,
// tar extraction, atomic replacement, daemon hot-switch (never systemctl restart tern-daemon),
// pane retention checks (detached + parked), web service restart, and rollback on failure.
import { afterEach, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const UV_BUN = join(import.meta.dir, "../../bin/uv-bun");
const roots: string[] = [];

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function writeExecutable(path: string, content: string) {
  writeFileSync(path, content);
  chmodSync(path, 0o755);
}

function fakeTernScript(version: string, commit: string) {
  return `#!/usr/bin/env bash
case "$1" in
  --version)
    echo "tern ${version} (${commit})"
    ;;
  ls)
    printf '%s\\n' "$1 $2" >> "$CALLS_DIR/tern.log"
    if [[ -f "$STATE_DIR/ls-after.json" && -f "$STATE_DIR/restarted" ]]; then
      cat "$STATE_DIR/ls-after.json"
    else
      cat "$STATE_DIR/ls-before.json"
    fi
    ;;
  restart)
    printf 'restart %s sock=%s ver=${version}\\n' "$*" "$TERN_DAEMON_SOCKET" >> "$CALLS_DIR/tern.log"
    if [[ "$FAIL_RESTART" == "1" && ! -f "$STATE_DIR/restarted" ]]; then
      echo "restart failed" >&2
      exit 1
    fi
    touch "$STATE_DIR/restarted"
    printf '%s' "${version}" > "$STATE_DIR/daemon-version"
    echo '{"running":true,"windows":0,"relaunched":0,"failed":0,"kept":null}'
    ;;
  *)
    echo "unexpected tern args: $*" >&2
    exit 2
    ;;
esac
`;
}

interface SandboxOptions {
  installedVersion?: string;
  latestVersion?: string;
  daemonActive?: boolean;
  webActive?: boolean;
  tamperSignature?: boolean;
  corruptArchive?: boolean;
  dropBlockAfterRestart?: boolean;
  failWebHealth?: boolean;
  missingTern?: boolean;
  apiManifestMismatch?: boolean;
  manifestVersionMismatch?: boolean;
}

function buildSandbox(options: SandboxOptions = {}) {
  const installedVersion = options.installedVersion ?? "1.0.1";
  const latestVersion = options.latestVersion ?? "1.0.2";
  const daemonActive = options.daemonActive ?? true;
  const webActive = options.webActive ?? true;

  const root = mkdtempSync(join(tmpdir(), "uv-bun-tern-test-"));
  roots.push(root);
  const dirs = {
    fakeBin: join(root, "fake-bin"),
    installBin: join(root, "install-bin"),
    home: join(root, "home"),
    state: join(root, "state"),
    calls: join(root, "calls"),
    keys: join(root, "keys"),
    payload: join(root, "payload", "tern"),
  };
  for (const dir of Object.values(dirs)) mkdirSync(dir, { recursive: true });

  // Generate an ephemeral RSA keypair so real openssl dgst -sha256 -verify is exercised
  const privKey = join(dirs.keys, "priv.pem");
  const pubKey = join(dirs.keys, "pub.pem");
  expect(spawnSync("openssl", ["genpkey", "-algorithm", "RSA", "-pkeyopt", "rsa_keygen_bits:2048", "-out", privKey]).status).toBe(0);
  expect(spawnSync("openssl", ["pkey", "-in", privKey, "-pubout", "-out", pubKey]).status).toBe(0);

  // Build release tarball containing tern/tern
  const assetName = `Tern-${latestVersion}-linux-x86_64.tar.gz`;
  writeExecutable(join(dirs.payload, "tern"), fakeTernScript(latestVersion, "2d7f515"));
  const archive = join(root, assetName);
  expect(spawnSync("tar", ["-czf", archive, "-C", join(root, "payload"), "tern"]).status).toBe(0);
  const archiveBytes = readFileSync(archive);
  const archiveSize = archiveBytes.byteLength;
  const archiveSha = new Bun.CryptoHasher("sha256").update(archiveBytes).digest("hex");

  const servedArchive = join(root, "served.tar.gz");
  writeFileSync(servedArchive, options.corruptArchive ? Buffer.from("corrupted-bytes") : archiveBytes);

  // Build signed manifest
  const manifestPath = join(root, "tern-build-manifest.txt");
  const manifestVersion = options.manifestVersionMismatch ? "0.9.99" : latestVersion;
  const manifestText = [
    `version ${manifestVersion}`,
    `file ${archiveSha} ${archiveSize} linux-x86_64 ${assetName}`,
    "",
  ].join("\n");
  writeFileSync(manifestPath, manifestText);

  const messagePath = join(root, "manifest.msg");
  writeFileSync(messagePath, `stencil.build-manifest.v1\n${manifestText}`);
  const sigPath = join(root, "tern-build-manifest.txt.sig");
  expect(spawnSync("openssl", ["dgst", "-sha256", "-sign", privKey, "-out", sigPath, messagePath]).status).toBe(0);
  if (options.tamperSignature) {
    const rawSig = Buffer.from(readFileSync(sigPath));
    rawSig[0] ^= 0xff;
    writeFileSync(sigPath, rawSig);
  }

  // Build latest API JSON response
  const apiJsonPath = join(root, "latest.json");
  writeFileSync(apiJsonPath, JSON.stringify({
    build: {
      version: latestVersion,
      channel: "stable",
      commit: "2d7f51514bd8b850675ddd038fd469289762053a",
    },
    file: {
      name: assetName,
      platform: "linux",
      arch: "x86_64",
      kind: "archive",
      size: archiveSize,
      sha256: options.apiManifestMismatch ? "0".repeat(64) : archiveSha,
    },
    download: `https://dl.stencil.so/builds/tern/test/${assetName}`,
  }));

  // Install current tern binary
  const installedTern = join(dirs.installBin, "tern");
  if (!options.missingTern) {
    writeExecutable(installedTern, fakeTernScript(installedVersion, "5803524"));
  }

  // Pane state before/after (covers both 1.0.1 detached and 1.0.2 parked shapes)
  writeFileSync(join(dirs.state, "ls-before.json"), JSON.stringify({
    sessions: [
      { id: 1, name: "Default", tabs: [{ number: 1, blocks: [{ id: 101 }, { id: 102 }] }] },
    ],
    detached: [{ id: 201 }],
  }));
  writeFileSync(join(dirs.state, "ls-after.json"), JSON.stringify({
    sessions: [
      {
        id: 1,
        name: "Default",
        tabs: [{ number: 1, blocks: options.dropBlockAfterRestart ? [{ id: 101 }] : [{ id: 101 }, { id: 102 }] }],
        parked: [{ id: 201 }],
      },
    ],
  }));

  writeFileSync(join(dirs.state, "daemon-active"), daemonActive ? "active" : "inactive");
  writeFileSync(join(dirs.state, "web-active"), webActive ? "active" : "inactive");
  writeFileSync(join(dirs.state, "daemon-version"), installedVersion);
  writeFileSync(join(dirs.state, "web-version"), installedVersion);

  // Fake curl: routes Stencil API, manifest, sig, archive download, and local web health probe
  writeExecutable(join(dirs.fakeBin, "curl"), `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$CALLS_DIR/curl.log"
out=""
write_out=""
prev=""
url=""
for arg in "$@"; do
  if [[ "$prev" == "--output" || "$prev" == "-o" ]]; then out="$arg"; fi
  if [[ "$prev" == "-w" ]]; then write_out="$arg"; fi
  prev="$arg"
  case "$arg" in http://*|https://*) url="$arg";; esac
done
case "$url" in
  https://build.stencil.so/api/products/tern/latest/linux-x86_64*)
    cat "$API_JSON"
    ;;
  https://build.stencil.so/web/tern/*/tern-build-manifest.txt)
    cp "$MANIFEST_PATH" "$out"
    ;;
  https://build.stencil.so/web/tern/*/tern-build-manifest.txt.sig)
    cp "$SIG_PATH" "$out"
    ;;
  https://dl.stencil.so/builds/tern/*)
    cp "$SERVED_ARCHIVE" "$out"
    ;;
  http://127.0.0.1:8378/)
    if [[ "$FAIL_WEB_HEALTH" == "1" && "$(cat "$STATE_DIR/web-version")" == "$LATEST_VER" ]]; then
      [[ -n "$write_out" ]] && printf '502'
      exit 0
    fi
    [[ -n "$write_out" ]] && printf '200'
    exit 0
    ;;
  *)
    echo "unexpected curl url: $url" >&2
    exit 22
    ;;
esac
`);

  // Fake systemctl: tracks calls, serves ActiveState / MainPID / ExecStart
  writeExecutable(join(dirs.fakeBin, "systemctl"), `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$CALLS_DIR/systemctl.log"
if [[ "$1" == "--user" ]]; then shift; fi
cmd="$1"; shift
case "$cmd" in
  is-active)
    case "$1" in
      tern-daemon.service)
        st=$(cat "$STATE_DIR/daemon-active")
        echo "$st"
        [[ "$st" == "active" ]] && exit 0 || exit 3
        ;;
      tern-web.service)
        st=$(cat "$STATE_DIR/web-active")
        echo "$st"
        [[ "$st" == "active" ]] && exit 0 || exit 3
        ;;
      *) echo "inactive"; exit 3;;
    esac
    ;;
  show)
    unit="$1"
    if [[ "$unit" == "tern-daemon.service" ]]; then
      echo "ActiveState=$(cat "$STATE_DIR/daemon-active")"
      echo "MainPID=424201"
      echo "ExecStart={ path=$INSTALLED_TERN ; argv[]=$INSTALLED_TERN daemon --socket /run/user/1000/tern/daemon.sock ; }"
    elif [[ "$unit" == "tern-web.service" ]]; then
      echo "ActiveState=$(cat "$STATE_DIR/web-active")"
      echo "MainPID=424202"
      echo "ExecStart={ path=$INSTALLED_TERN ; argv[]=$INSTALLED_TERN web serve --listen 127.0.0.1:8378 --token /home/cpf/.config/tern/web-token ; }"
    fi
    ;;
  restart)
    unit="$1"
    if [[ "$unit" == "tern-web.service" ]]; then
      ver=$("$INSTALLED_TERN" --version | awk '{print $2}')
      printf '%s' "$ver" > "$STATE_DIR/web-version"
      exit 0
    fi
    echo "FORBIDDEN systemctl restart $unit" >&2
    exit 99
    ;;
  *)
    echo "unexpected systemctl cmd: $cmd $*" >&2
    exit 2
    ;;
esac
`);

  // Fake readlink: reports installedTern once daemon/web restarted onto current binary version
  writeExecutable(join(dirs.fakeBin, "readlink"), `#!/usr/bin/env bash
target="$1"
cur_ver=$("$INSTALLED_TERN" --version | awk '{print $2}')
case "$target" in
  /proc/424201/exe)
    if [[ "$(cat "$STATE_DIR/daemon-version")" == "$cur_ver" ]]; then
      echo "$INSTALLED_TERN"
    else
      echo "$INSTALLED_TERN (deleted)"
    fi
    ;;
  /proc/424202/exe)
    if [[ "$(cat "$STATE_DIR/web-version")" == "$cur_ver" ]]; then
      echo "$INSTALLED_TERN"
    else
      echo "$INSTALLED_TERN (deleted)"
    fi
    ;;
  *)
    exec /usr/bin/readlink "$@"
    ;;
esac
`);

  // Fake ldd: succeeds on script-based fake binary
  writeExecutable(join(dirs.fakeBin, "ldd"), `#!/usr/bin/env bash
echo "  libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6"
`);

  // Keep sleep fast in tests
  writeExecutable(join(dirs.fakeBin, "sleep"), `#!/usr/bin/env bash
exit 0
`);

  const runUvBun = (mode: string) => {
    const pathEnv = options.missingTern
      ? `${dirs.fakeBin}:/usr/bin:/bin`
      : `${dirs.fakeBin}:${dirs.installBin}:/usr/bin:/bin`;
    return spawnSync(process.execPath, [UV_BUN, mode], {
      encoding: "utf8",
      env: {
        ...process.env,
        HOME: dirs.home,
        PATH: pathEnv,
        UV_BUN_LOCKED: "1",
        UV_BUN_TERN_PUBKEY_FILE: pubKey,
        CALLS_DIR: dirs.calls,
        STATE_DIR: dirs.state,
        API_JSON: apiJsonPath,
        MANIFEST_PATH: manifestPath,
        SIG_PATH: sigPath,
        SERVED_ARCHIVE: servedArchive,
        INSTALLED_TERN: installedTern,
        LATEST_VER: latestVersion,
        FAIL_WEB_HEALTH: options.failWebHealth ? "1" : "0",
      },
    });
  };

  return { dirs, installedTern, runUvBun };
}

describe("uv-bun --tern-check / --tern-up", () => {
  test("--tern-check skips cleanly when tern is absent from PATH", () => {
    const sb = buildSandbox({ missingTern: true });
    const res = sb.runUvBun("--tern-check");
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("tern not found, skip");
  });

  test("--tern-check reports already latest without downloading archive", () => {
    const sb = buildSandbox({ installedVersion: "1.0.2", latestVersion: "1.0.2" });
    const res = sb.runUvBun("--tern-check");
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("already latest (1.0.2)");
    const curlLog = readFileSync(join(sb.dirs.calls, "curl.log"), "utf8");
    expect(curlLog).not.toContain("dl.stencil.so");
    expect(existsSync(join(sb.dirs.calls, "systemctl.log"))).toBe(false);
  });

  test("--tern-check reports upgrade available without modifying binary or services", () => {
    const sb = buildSandbox({ installedVersion: "1.0.1", latestVersion: "1.0.2" });
    const res = sb.runUvBun("--tern-check");
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("upgrade available (1.0.1 -> 1.0.2)");
    expect(spawnSync(sb.installedTern, ["--version"], { encoding: "utf8" }).stdout).toContain("tern 1.0.1");
    expect(existsSync(join(sb.dirs.calls, "systemctl.log"))).toBe(false);
  });

  test("--tern-up verifies signature, hot-switches daemon without restarting tern-daemon.service, restarts web, and is idempotent", () => {
    const sb = buildSandbox({ installedVersion: "1.0.1", latestVersion: "1.0.2", daemonActive: true, webActive: true });
    const res = sb.runUvBun("--tern-up");
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("tern: now 1.0.2");
    expect(spawnSync(sb.installedTern, ["--version"], { encoding: "utf8" }).stdout).toContain("tern 1.0.2");

    // Must use tern restart, NEVER systemctl restart tern-daemon.service
    const ternLog = readFileSync(join(sb.dirs.calls, "tern.log"), "utf8");
    expect(ternLog).toContain("restart --json sock=/run/user/1000/tern/daemon.sock ver=1.0.2");
    const sysLog = readFileSync(join(sb.dirs.calls, "systemctl.log"), "utf8");
    expect(sysLog).toContain("restart tern-web.service");
    expect(sysLog).not.toContain("restart tern-daemon.service");

    // No leftover temp files in install bin dir
    expect(readdirSync(sb.dirs.installBin)).toEqual(["tern"]);

    // Second run is idempotent
    const res2 = sb.runUvBun("--tern-up");
    expect(res2.status).toBe(0);
    expect(res2.stdout).toContain("already latest (1.0.2)");
  });

  test("--tern-up rejects invalid manifest signature without touching binary or services", () => {
    const sb = buildSandbox({ installedVersion: "1.0.1", latestVersion: "1.0.2", tamperSignature: true });
    const res = sb.runUvBun("--tern-up");
    expect(res.status).toBe(1);
    expect(res.stdout).toContain("signature");
    expect(spawnSync(sb.installedTern, ["--version"], { encoding: "utf8" }).stdout).toContain("tern 1.0.1");
    expect(existsSync(join(sb.dirs.calls, "tern.log"))).toBe(false);
    expect(existsSync(join(sb.dirs.calls, "systemctl.log"))).toBe(false);
  });

  test("--tern-up rejects corrupted archive checksum without touching binary or services", () => {
    const sb = buildSandbox({ installedVersion: "1.0.1", latestVersion: "1.0.2", corruptArchive: true });
    const res = sb.runUvBun("--tern-up");
    expect(res.status).toBe(1);
    expect(res.stdout).toMatch(/size|checksum/i);
    expect(spawnSync(sb.installedTern, ["--version"], { encoding: "utf8" }).stdout).toContain("tern 1.0.1");
    expect(existsSync(join(sb.dirs.calls, "tern.log"))).toBe(false);
  });

  test("--tern-up rolls back binary and daemon when a pre-upgrade block disappears after restart", () => {
    const sb = buildSandbox({ installedVersion: "1.0.1", latestVersion: "1.0.2", dropBlockAfterRestart: true });
    const res = sb.runUvBun("--tern-up");
    expect(res.status).toBe(1);
    expect(res.stdout).toContain("pane retention");
    expect(spawnSync(sb.installedTern, ["--version"], { encoding: "utf8" }).stdout).toContain("tern 1.0.1");
    const ternLog = readFileSync(join(sb.dirs.calls, "tern.log"), "utf8");
    expect(ternLog).toContain("ver=1.0.1");
  });

  test("--tern-up rolls back binary and services when web health probe fails", () => {
    const sb = buildSandbox({ installedVersion: "1.0.1", latestVersion: "1.0.2", failWebHealth: true });
    const res = sb.runUvBun("--tern-up");
    expect(res.status).toBe(1);
    expect(res.stdout).toContain("web");
    expect(spawnSync(sb.installedTern, ["--version"], { encoding: "utf8" }).stdout).toContain("tern 1.0.1");
  });

  test("--tern-up replaces binary cleanly without starting inactive services", () => {
    const sb = buildSandbox({ installedVersion: "1.0.1", latestVersion: "1.0.2", daemonActive: false, webActive: false });
    const res = sb.runUvBun("--tern-up");
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("tern: now 1.0.2");
    expect(spawnSync(sb.installedTern, ["--version"], { encoding: "utf8" }).stdout).toContain("tern 1.0.2");
    expect(existsSync(join(sb.dirs.calls, "tern.log"))).toBe(false);
    const sysLog = readFileSync(join(sb.dirs.calls, "systemctl.log"), "utf8");
    expect(sysLog).not.toContain("restart");
  });

  test("--tern-up rejects API vs signed manifest sha256 mismatch before downloading archive", () => {
    const sb = buildSandbox({ installedVersion: "1.0.1", latestVersion: "1.0.2", apiManifestMismatch: true });
    const res = sb.runUvBun("--tern-up");
    expect(res.status).toBe(1);
    expect(res.stdout).toContain("manifest/API mismatch");
    expect(spawnSync(sb.installedTern, ["--version"], { encoding: "utf8" }).stdout).toContain("tern 1.0.1");
    expect(readFileSync(join(sb.dirs.calls, "curl.log"), "utf8")).not.toContain("dl.stencil.so");
  });

  test("--tern-up rejects signed manifest whose version disagrees with target release", () => {
    const sb = buildSandbox({ installedVersion: "1.0.1", latestVersion: "1.0.2", manifestVersionMismatch: true });
    const res = sb.runUvBun("--tern-up");
    expect(res.status).toBe(1);
    expect(res.stdout).toContain("manifest version check");
    expect(spawnSync(sb.installedTern, ["--version"], { encoding: "utf8" }).stdout).toContain("tern 1.0.1");
  });
});
