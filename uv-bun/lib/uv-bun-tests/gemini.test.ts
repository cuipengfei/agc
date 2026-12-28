// uv-bun --gemini-check/--gemini-up 聚焦测试：真实执行 updater 逻辑，外部命令（gh/curl/go/systemctl/ss/readlink）
// 用 PATH 沙箱假件模拟；只调用 --gemini-* 限定入口，绝不触发 uv-bun 全局 --check/--up。
import { afterEach, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const UV_BUN = join(import.meta.dir, "../../bin/uv-bun");
const GEMINI_SHA = "579d5d666378bcf4bf2747de8889b91d8995b698";
const AISTUDIO_SHA = "5deae85ad37f6073cd475d3f5e5b6c77c6da0181";
const GEMINI_URL = "https://github.com/zexadev/gemini-web2api-go/releases/download/v4.34.1/gemini-web2api-go_v4.34.1_linux_amd64";
const AISTUDIO_URL = "https://github.com/Mag1cFall/AIStudio2API/releases/download/v0.3.17/aistudio2api-v0.3.17-linux-amd64.tar.gz";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

// 假二进制：内容里带 FAKEGO 标记，假 go 命令据此回放 go version -m 输出
function fakeBinary(mod: string, rev: string) {
  return `FAKEGO mod=${mod} rev=${rev}\n`;
}

function sha256Of(path: string) {
  return new Bun.CryptoHasher("sha256").update(readFileSync(path)).digest("hex");
}

function writeExecutable(path: string, content: string) {
  writeFileSync(path, content);
  chmodSync(path, 0o755);
}

interface Options {
  geminiOld: string;
  aistudioOld: string;
  geminiActive?: boolean;
  aistudioActive?: boolean;
  geminiStartFails?: number;
  newGemini?: string;
  newAistudio?: string;
  wrongDigest?: boolean;
  ghFail?: boolean;
  ghTransientEof?: number;
  curlTimeoutResume?: boolean;
  aistudioStatusJson?: string;
  mutateStateOnStart?: boolean;
  transientExec?: boolean;
  blockRestore?: boolean;
}

function buildSandbox(options: Options) {
  const root = mkdtempSync(join(tmpdir(), "uv-bun-gemini-test-"));
  roots.push(root);
  const dirs = {
    fakeBin: join(root, "fake-bin"),
    resp: join(root, "resp"),
    calls: join(root, "calls"),
    state: join(root, "state"),
    assets: join(root, "assets"),
    geminiDir: join(root, "code-inside", "gemini-web2api-go"),
    aistudioDir: join(root, "code-inside", "aistudio2api"),
  };
  for (const dir of Object.values(dirs)) mkdirSync(dir, { recursive: true });

  writeFileSync(join(dirs.geminiDir, "gemini-web2api-go"), options.geminiOld);
  writeFileSync(join(dirs.geminiDir, "config.json"), '{"keep":true}');
  writeFileSync(join(dirs.geminiDir, ".env"), "COOKIE=keep\n");
  mkdirSync(join(dirs.geminiDir, "data"));
  writeFileSync(join(dirs.geminiDir, "data", "state.json"), "keep");
  writeFileSync(join(dirs.geminiDir, "data", "state.json-wal"), "journal");
  mkdirSync(join(dirs.aistudioDir, "auth"));
  writeFileSync(join(dirs.aistudioDir, "aistudio2api"), options.aistudioOld);
  writeFileSync(join(dirs.aistudioDir, "auth", "state.json"), "keep");

  const newGemini = options.newGemini ?? fakeBinary("v4.34.1", GEMINI_SHA);
  const geminiAsset = join(dirs.assets, "gemini-web2api-go_v4.34.1_linux_amd64");
  writeFileSync(geminiAsset, newGemini);
  const newAistudio = options.newAistudio ?? fakeBinary("v0.3.17", AISTUDIO_SHA);
  const tarStage = join(dirs.assets, "tar-stage", "aistudio2api-v0.3.17-linux-amd64");
  mkdirSync(tarStage, { recursive: true });
  writeFileSync(join(tarStage, "aistudio2api"), newAistudio);
  const aistudioAsset = join(dirs.assets, "aistudio2api-v0.3.17-linux-amd64.tar.gz");
  spawnSync("tar", ["-czf", aistudioAsset, "-C", join(dirs.assets, "tar-stage"), "aistudio2api-v0.3.17-linux-amd64"]);

  const good = (path: string) => `sha256:${sha256Of(path)}`;
  const wrong = `sha256:${new Bun.CryptoHasher("sha256").update("corrupted").digest("hex")}`;
  writeFileSync(join(dirs.resp, "gemini-release.json"), JSON.stringify({
    tag_name: "v4.34.1", draft: false, prerelease: false,
    assets: [
      { name: "gemini-web2api-go_v4.34.1_darwin_amd64", digest: wrong, browser_download_url: GEMINI_URL.replace("linux_amd64", "darwin_amd64") },
      { name: "gemini-web2api-go_v4.34.1_linux_amd64", digest: options.wrongDigest ? wrong : good(geminiAsset), browser_download_url: GEMINI_URL },
    ],
  }));
  writeFileSync(join(dirs.resp, "aistudio-release.json"), JSON.stringify({
    tag_name: "v0.3.17", draft: false, prerelease: false,
    assets: [
      { name: "aistudio2api-v0.3.17-linux-amd64.deb", digest: wrong, browser_download_url: AISTUDIO_URL.replace("tar.gz", "deb") },
      { name: "aistudio2api-v0.3.17-linux-amd64.tar.gz", digest: options.wrongDigest ? wrong : good(aistudioAsset), browser_download_url: AISTUDIO_URL },
    ],
  }));
  writeFileSync(join(dirs.resp, "gemini-ref.json"), JSON.stringify({ sha: GEMINI_SHA }));
  writeFileSync(join(dirs.resp, "aistudio-ref.json"), JSON.stringify({ sha: AISTUDIO_SHA }));

  writeExecutable(join(dirs.fakeBin, "gh"), `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$CALLS_DIR/gh.log"
[[ -n "$GH_FAIL" ]] && { echo "gh: API error" >&2; exit 1; }
if [[ -f "$STATE_DIR/gh-eof.fail" ]] && [[ "$(cat "$STATE_DIR/gh-eof.fail" 2>/dev/null || echo 0)" -gt 0 ]]; then
  echo $(( $(cat "$STATE_DIR/gh-eof.fail") - 1 )) > "$STATE_DIR/gh-eof.fail"
  echo "Get \\"https://api.github.com/$2\\": EOF" >&2
  exit 1
fi
case "$2" in
  repos/zexadev/gemini-web2api-go/releases/latest) cat "$RESP_DIR/gemini-release.json";;
  repos/zexadev/gemini-web2api-go/commits/*) cat "$RESP_DIR/gemini-ref.json";;
  repos/Mag1cFall/AIStudio2API/releases/latest) cat "$RESP_DIR/aistudio-release.json";;
  repos/Mag1cFall/AIStudio2API/commits/*) cat "$RESP_DIR/aistudio-ref.json";;
  *) echo "gh: not found" >&2; exit 1;;
esac
`);
  writeExecutable(join(dirs.fakeBin, "go"), `#!/usr/bin/env bash
path="$3"
[[ -f "$path" ]] || { echo "go: no such file" >&2; exit 1; }
mod=$(sed -n 's/^FAKEGO mod=\\([^ ]*\\).*/\\1/p' "$path")
[[ -n "$mod" ]] || { echo "go: not a go binary" >&2; exit 1; }
rev=$(sed -n 's/^FAKEGO mod=[^ ]* rev=\\([^ ]*\\).*/\\1/p' "$path")
printf 'go1.27.4\\npath\\t%s\\nmod\\tfake.example/app\\t%s\\nbuild\\tvcs=git\\nbuild\\tvcs.revision=%s\\n' "$path" "$mod" "$rev"
`);
  writeExecutable(join(dirs.fakeBin, "curl"), `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$CALLS_DIR/curl.log"
for arg in "$@"; do url="$arg"; done
case "$url" in
  */status) printf '%s' "$LOCAL_VERSION_AISTUDIO"; exit 0;;
  http://127.0.0.1*) printf '%s' "$LOCAL_VERSION_GEMINI"; exit 0;;
esac
out=""
prev=""
for arg in "$@"; do [[ "$prev" == "--output" ]] && out="$arg"; prev="$arg"; done
case "$url" in
  *zexadev*) cp "$ASSET_GEMINI" "$out" 2>/dev/null || exit 1;;
  *Mag1cFall*)
    if [[ "$CURL_TIMEOUT_RESUME" == 1 && ! -f "$STATE_DIR/curl-timeout-done" ]]; then
      head -c 128 "$ASSET_AISTUDIO" > "$out"
      touch "$STATE_DIR/curl-timeout-done"
      echo "curl: (28) Operation timed out" >&2
      exit 28
    fi
    if [[ "$CURL_TIMEOUT_RESUME" == 1 && -f "$out" ]]; then
      [[ "$*" == *"-C -"* ]] || { echo "curl: missing -C -" >&2; exit 1; }
      offset=$(wc -c < "$out")
      tail -c +$((offset + 1)) "$ASSET_AISTUDIO" >> "$out"
    else
      cp "$ASSET_AISTUDIO" "$out" 2>/dev/null || exit 1
    fi
    ;;
  *) echo "curl: unsupported url" >&2; exit 1;;
esac
`);
  writeExecutable(join(dirs.fakeBin, "systemctl"), `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$CALLS_DIR/systemctl.log"
cmd="$2"; svc="$3"; st="$STATE_DIR/$svc"
case "$cmd" in
  is-active) [[ "$(cat "$st" 2>/dev/null)" == active ]] && echo active || echo inactive;;
  stop) echo inactive > "$st";;
  start)
    if [[ -f "$st.fail" ]] && [[ "$(cat "$st.fail" 2>/dev/null || echo 0)" -gt 0 ]]; then
      echo $(( $(cat "$st.fail") - 1 )) > "$st.fail"
      if [[ "$svc" == gemini* && "$MUTATE_STATE_ON_START" == 1 ]]; then
        gemini_dir=$(dirname "$FAKE_EXE_GEMINI")
        echo -n migrated > "$gemini_dir/data/state.json"
        echo -n new > "$gemini_dir/data/new-schema.db"
        if [[ "$BLOCK_RESTORE" == 1 ]]; then
          for recovery in "$gemini_dir"/.uv-bun-recovery-*; do
            mkdir -p "$recovery/failed-state/data"
            echo occupied > "$recovery/failed-state/data/block"
          done
        fi
      fi
      echo "Job for $svc.service failed" >&2
      exit 1
    fi
    echo active > "$st";;
  show)
    if [[ "$(cat "$st" 2>/dev/null)" == active ]]; then
      [[ "$svc" == gemini* ]] && echo 4321 || echo 4322
    else
      echo 0
    fi;;
  *) echo "systemctl: unsupported" >&2; exit 1;;
esac
`);
  writeExecutable(join(dirs.fakeBin, "ss"), `#!/usr/bin/env bash
[[ "$(cat "$STATE_DIR/gemini-web2api.service" 2>/dev/null)" == active ]] && echo 'LISTEN 0 4096 127.0.0.1:8083 0.0.0.0:* users:(("gemini-web2api-",(pid=4321,fd=8)))'
[[ "$(cat "$STATE_DIR/aistudio2api.service" 2>/dev/null)" == active ]] && echo 'LISTEN 0 4096 127.0.0.1:2048 0.0.0.0:* users:(("aistudio2api",(pid=4322,fd=18)))'
exit 0
`);
  writeExecutable(join(dirs.fakeBin, "readlink"), `#!/usr/bin/env bash
if [[ "$1" == /proc/4321/exe && "$READLINK_TRANSIENT" == 1 && ! -f "$STATE_DIR/exec-ready" ]]; then
  touch "$STATE_DIR/exec-ready"
  exit 1
fi
case "$1" in
  /proc/4321/exe) echo "$FAKE_EXE_GEMINI";;
  /proc/4322/exe) echo "$FAKE_EXE_AISTUDIO";;
  *) exit 1;;
esac
`);

  const setState = (service: string, active: boolean) =>
    writeFileSync(join(dirs.state, `${service}.service`), active ? "active\n" : "inactive\n");
  setState("gemini-web2api", options.geminiActive ?? true);
  setState("aistudio2api", options.aistudioActive ?? true);
  if (options.geminiStartFails) {
    writeFileSync(join(dirs.state, "gemini-web2api.service.fail"), String(options.geminiStartFails));
  }
  if (options.ghTransientEof) {
    writeFileSync(join(dirs.state, "gh-eof.fail"), String(options.ghTransientEof));
  }

  const env = {
    ...process.env,
    PATH: `${dirs.fakeBin}:${process.env.PATH}`,
    UV_BUN_CODE_INSIDE: join(root, "code-inside"),
    UV_BUN_WINDOWS_DIR: join(root, "windows-pairing"),
    RESP_DIR: dirs.resp,
    CALLS_DIR: dirs.calls,
    STATE_DIR: dirs.state,
    ASSET_GEMINI: geminiAsset,
    ASSET_AISTUDIO: aistudioAsset,
    FAKE_EXE_GEMINI: join(dirs.geminiDir, "gemini-web2api-go"),
    FAKE_EXE_AISTUDIO: join(dirs.aistudioDir, "aistudio2api"),
    LOCAL_VERSION_GEMINI: '{"status":"ok","version":"4.34.1"}',
    // 主入口要求：ready:false（账户未就绪）不得当升级失败，RUNNING + 目标版本即验收通过
    LOCAL_VERSION_AISTUDIO: options.aistudioStatusJson ?? '{"state":"RUNNING","running":true,"ready":false,"version":"v0.3.17"}',
    GH_FAIL: options.ghFail ? "1" : "",
    CURL_TIMEOUT_RESUME: options.curlTimeoutResume ? "1" : "",
    MUTATE_STATE_ON_START: options.mutateStateOnStart ? "1" : "",
    BLOCK_RESTORE: options.blockRestore ? "1" : "",
    READLINK_TRANSIENT: options.transientExec ? "1" : "",
  } as Record<string, string>;

  return {
    dirs,
    runUvBun(mode: string) {
      const result = spawnSync("bun", [UV_BUN, mode], { encoding: "utf8", timeout: 120_000, env });
      return { code: result.status ?? -1, stdout: `${result.stdout ?? ""}${result.stderr ?? ""}` };
    },
    callsLog(name: string) {
      const path = join(dirs.calls, name);
      return existsSync(path) ? readFileSync(path, "utf8") : "";
    },
  };
}

describe("uv-bun --gemini go services updater", () => {
  test("no-update: same version skips download and restart", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("v4.34.1", GEMINI_SHA),
      aistudioOld: fakeBinary("v0.3.17", AISTUDIO_SHA),
    });
    for (const mode of ["--gemini-check", "--gemini-up"]) {
      const run = box.runUvBun(mode);
      expect(run.code).toBe(0);
      expect((run.stdout.match(/already latest/g) ?? []).length).toBe(2);
      expect(box.callsLog("curl.log")).toBe("");
      expect(box.callsLog("systemctl.log")).toBe("");
      expect(readdirSync(box.dirs.geminiDir).some(name => name.startsWith(".uv-bun-recovery-"))).toBe(false);
    }
  }, 30_000);

  test("devel module at release commit skips reinstall", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("(devel)", GEMINI_SHA),
      aistudioOld: fakeBinary("v0.3.17", AISTUDIO_SHA),
    });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(0);
    expect((run.stdout.match(/already latest/g) ?? []).length).toBe(2);
    expect(box.callsLog("curl.log")).toBe("");
    expect(box.callsLog("systemctl.log")).toBe("");
  }, 30_000);

  test("release selection and pseudo/semantic version comparison (check mode)", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("v0.0.0-20261202080257-0eafbdb0263c", "0eafbdb0263ca9afe5ddd5ee03cb143f6b9c7403"),
      aistudioOld: fakeBinary("v0.3.16", AISTUDIO_SHA),
    });
    const run = box.runUvBun("--gemini-check");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("upgrade available (0.0.0-20261202080257-0eafbdb0263c -> 4.34.1)");
    expect(run.stdout).toContain(GEMINI_URL);
    expect(run.stdout).toContain("upgrade available (0.3.16 -> 0.3.17)");
    expect(run.stdout).toContain(AISTUDIO_URL);
    expect(run.stdout).not.toContain("already latest");
    expect(box.callsLog("curl.log")).toBe("");
    expect(box.callsLog("systemctl.log")).toBe("");

    const upToDate = buildSandbox({
      geminiOld: fakeBinary("v4.34.1", GEMINI_SHA),
      aistudioOld: fakeBinary("v0.3.9", AISTUDIO_SHA),
    });
    const again = upToDate.runUvBun("--gemini-check");
    expect(again.code).toBe(0);
    expect(again.stdout).toContain("gemini-web2api: already latest (4.34.1), skip");
    // 数值比较：0.3.9 < 0.3.17，字符串比较会误判 0.3.9 更新而跳过
    expect(again.stdout).toContain("upgrade available (0.3.9 -> 0.3.17)");
  }, 30_000);

  test("metadata failure: query failure never claims latest", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("v4.34.1", GEMINI_SHA),
      aistudioOld: fakeBinary("v0.3.17", AISTUDIO_SHA),
      ghFail: true,
    });
    for (const mode of ["--gemini-check", "--gemini-up"]) {
      const run = box.runUvBun(mode);
      expect(run.code).toBe(1);
      expect((run.stdout.match(/FAILED .* latest release check/g) ?? []).length).toBe(2);
      expect(run.stdout).not.toContain("already latest");
      expect(box.callsLog("curl.log")).toBe("");
      expect(box.callsLog("systemctl.log")).toBe("");
    }
  }, 30_000);

  test("checksum mismatch: no stop, binaries unchanged", () => {
    const oldGemini = fakeBinary("v4.33.1", "oldgemini");
    const oldAistudio = fakeBinary("v0.3.16", "oldaistudio");
    const box = buildSandbox({ geminiOld: oldGemini, aistudioOld: oldAistudio, wrongDigest: true });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect((run.stdout.match(/FAILED .* release checksum/g) ?? []).length).toBe(2);
    expect(box.callsLog("systemctl.log")).toBe("");
    expect(readFileSync(join(box.dirs.geminiDir, "gemini-web2api-go"), "utf8")).toBe(oldGemini);
    expect(readFileSync(join(box.dirs.aistudioDir, "aistudio2api"), "utf8")).toBe(oldAistudio);
    expect(readdirSync(box.dirs.geminiDir).some(name => name.startsWith(".uv-bun-recovery-"))).toBe(false);
  }, 30_000);

  test("candidate mismatch: wrong release binary rejected before stop", () => {
    const oldGemini = fakeBinary("v4.33.1", "oldgemini");
    const box = buildSandbox({
      geminiOld: oldGemini,
      aistudioOld: fakeBinary("v0.3.16", "oldaistudio"),
      newGemini: fakeBinary("v9.9.9", "0000000000000000000000000000000000000000"),
      newAistudio: fakeBinary("v9.9.9", "0000000000000000000000000000000000000000"),
    });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect((run.stdout.match(/FAILED .* candidate check/g) ?? []).length).toBe(2);
    expect(box.callsLog("systemctl.log")).toBe("");
    expect(readFileSync(join(box.dirs.geminiDir, "gemini-web2api-go"), "utf8")).toBe(oldGemini);
    expect(readFileSync(join(box.dirs.aistudioDir, "aistudio2api"), "utf8")).toContain("mod=v0.3.16");
  }, 30_000);

  test("successful upgrade: atomic replace, loopback+version verified, config kept, inactive stays inactive", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("v0.0.0-20261202080257-0eafbdb0263c", "0eafbdb0263ca9afe5ddd5ee03cb143f6b9c7403"),
      aistudioOld: fakeBinary("v0.3.16", "oldaistudio"),
    });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("now: 4.34.1 (serving 127.0.0.1:8083/)");
    // aistudio /api/status 返回 RUNNING + ready:false：ready 不算验收项，版本对即通过
    expect(run.stdout).toContain("now: 0.3.17 (serving 127.0.0.1:2048/api/status)");
    expect(readFileSync(join(box.dirs.geminiDir, "gemini-web2api-go"), "utf8")).toContain("mod=v4.34.1");
    expect(readFileSync(join(box.dirs.aistudioDir, "aistudio2api"), "utf8")).toContain("mod=v0.3.17");
    const recoveryDirs = readdirSync(box.dirs.geminiDir).filter(name => name.startsWith(".uv-bun-recovery-"));
    expect(recoveryDirs).toHaveLength(1);
    const rollbackDir = join(box.dirs.geminiDir, recoveryDirs[0]);
    expect(statSync(rollbackDir).mode & 0o777).toBe(0o700);
    expect(readFileSync(join(rollbackDir, "gemini-web2api-go"), "utf8")).toContain("mod=v0.0.0-20261202080257");
    expect(readFileSync(join(rollbackDir, "data", "state.json"), "utf8")).toBe("keep");
    expect(readFileSync(join(rollbackDir, ".env"), "utf8")).toBe("COOKIE=keep\n");
    // 原配置与数据原样保留，绝不读取或打印其内容
    expect(readFileSync(join(box.dirs.geminiDir, "config.json"), "utf8")).toBe('{"keep":true}');
    expect(readFileSync(join(box.dirs.geminiDir, ".env"), "utf8")).toBe("COOKIE=keep\n");
    expect(readFileSync(join(box.dirs.aistudioDir, "auth", "state.json"), "utf8")).toBe("keep");
    const calls = box.callsLog("systemctl.log");
    expect(calls).toContain("--user stop gemini-web2api.service");
    expect(calls).toContain("--user start gemini-web2api.service");
    expect(calls).toContain("--user stop aistudio2api.service");
    expect(calls).toContain("--user start aistudio2api.service");
    const curls = box.callsLog("curl.log");
    expect(curls).toContain(GEMINI_URL);
    expect(curls).toContain(AISTUDIO_URL);

    const again = box.runUvBun("--gemini-up");
    expect(again.code).toBe(0);
    expect((again.stdout.match(/already latest/g) ?? []).length).toBe(2);

    // 原本 inactive 的服务：换二进制但绝不 start/stop
    const inactiveBox = buildSandbox({
      geminiOld: fakeBinary("v4.33.1", "oldgemini"),
      aistudioOld: fakeBinary("v0.3.16", "oldaistudio"),
      aistudioActive: false,
    });
    const inactiveRun = inactiveBox.runUvBun("--gemini-up");
    expect(inactiveRun.code).toBe(0);
    expect(inactiveRun.stdout).toContain("aistudio2api: was inactive, binary replaced without (re)start");
    expect(readFileSync(join(inactiveBox.dirs.aistudioDir, "aistudio2api"), "utf8")).toContain("mod=v0.3.17");
    const inactiveCalls = inactiveBox.callsLog("systemctl.log");
    expect(inactiveCalls).not.toContain("stop aistudio2api.service");
    expect(inactiveCalls).not.toContain("start aistudio2api.service");
  }, 60_000);

  test("successful updates keep only the newest verified recovery snapshot", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("v4.33.1", "oldgemini"),
      aistudioOld: fakeBinary("v0.3.17", AISTUDIO_SHA),
    });
    const first = box.runUvBun("--gemini-up");
    expect(first.code).toBe(0);
    const firstDirs = readdirSync(box.dirs.geminiDir).filter(name => name.startsWith(".uv-bun-recovery-"));
    expect(firstDirs).toHaveLength(1);
    const firstRecovery = join(box.dirs.geminiDir, firstDirs[0]);

    writeFileSync(join(box.dirs.geminiDir, "gemini-web2api-go"), fakeBinary("v4.33.1", "older"));
    writeFileSync(join(box.dirs.geminiDir, "data", "state.json"), "new-session");
    const second = box.runUvBun("--gemini-up");
    expect(second.code).toBe(0);
    expect(existsSync(firstRecovery)).toBe(false);
    const recoveryDirs = readdirSync(box.dirs.geminiDir).filter(name => name.startsWith(".uv-bun-recovery-"));
    expect(recoveryDirs).toHaveLength(1);
    expect(readFileSync(join(box.dirs.geminiDir, recoveryDirs[0], "data", "state.json"), "utf8")).toBe("new-session");
    expect(readFileSync(join(box.dirs.geminiDir, "data", "state.json"), "utf8")).toBe("new-session");
  }, 30_000);

  test("startup process may be active before exec is visible", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("v4.33.1", "oldgemini"),
      aistudioOld: fakeBinary("v0.3.17", AISTUDIO_SHA),
      transientExec: true,
    });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("now: 4.34.1");
    expect(readFileSync(join(box.dirs.geminiDir, "gemini-web2api-go"), "utf8")).toContain("mod=v4.34.1");
  }, 30_000);

  test("restore interruption preserves live data and the saved snapshot", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("v4.33.1", "oldgemini"),
      aistudioOld: fakeBinary("v0.3.17", AISTUDIO_SHA),
      geminiStartFails: 1,
      mutateStateOnStart: true,
      blockRestore: true,
    });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect(run.stdout).toContain("FAILED gemini-web2api recovery");
    expect(readFileSync(join(box.dirs.geminiDir, "data", "state.json"), "utf8")).toBe("migrated");
    expect(existsSync(join(box.dirs.geminiDir, "data", "new-schema.db"))).toBe(true);
    const recoveryDirs = readdirSync(box.dirs.geminiDir).filter(name => name.startsWith(".uv-bun-recovery-"));
    expect(recoveryDirs).toHaveLength(1);
    const recoveryDir = join(box.dirs.geminiDir, recoveryDirs[0]);
    expect(readFileSync(join(recoveryDir, "data", "state.json"), "utf8")).toBe("keep");
    expect(readFileSync(join(recoveryDir, "data", "state.json-wal"), "utf8")).toBe("journal");
    const calls = box.callsLog("systemctl.log");
    expect((calls.match(/--user start gemini-web2api.service/g) ?? []).length).toBe(1);
    expect(readFileSync(join(box.dirs.state, "gemini-web2api.service"), "utf8").trim()).toBe("inactive");
  }, 30_000);

  test("startup failure: previous binary restored and service recovered", () => {
    const oldGemini = fakeBinary("v4.33.1", "0eafbdb0263ca9afe5ddd5ee03cb143f6b9c7403");
    const box = buildSandbox({
      geminiOld: oldGemini,
      aistudioOld: fakeBinary("v0.3.17", AISTUDIO_SHA),
      geminiStartFails: 1,
      mutateStateOnStart: true,
    });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect(run.stdout).toContain("FAILED gemini-web2api start");
    // 磁盘恢复为上一版二进制
    expect(readFileSync(join(box.dirs.geminiDir, "gemini-web2api-go"), "utf8")).toBe(oldGemini);
    expect(run.stdout).toContain("recovered: previous binary and state restored");
    expect(readFileSync(join(box.dirs.geminiDir, "data", "state.json"), "utf8")).toBe("keep");
    expect(readFileSync(join(box.dirs.geminiDir, "data", "state.json-wal"), "utf8")).toBe("journal");
    expect(existsSync(join(box.dirs.geminiDir, "data", "new-schema.db"))).toBe(false);
    const recoveryDirs = readdirSync(box.dirs.geminiDir).filter(name => name.startsWith(".uv-bun-recovery-"));
    expect(recoveryDirs).toHaveLength(1);
    const recoveryDir = join(box.dirs.geminiDir, recoveryDirs[0]);
    expect(readFileSync(join(recoveryDir, "failed-state", "data", "state.json"), "utf8")).toBe("migrated");
    expect(existsSync(join(recoveryDir, "failed-state", "data", "new-schema.db"))).toBe(true);
    expect(readFileSync(join(recoveryDir, "data", "state.json"), "utf8")).toBe("keep");
    const calls = box.callsLog("systemctl.log");
    expect((calls.match(/--user start gemini-web2api.service/g) ?? []).length).toBe(2);
    // 已最新的 aistudio 不重启不刷新
    expect(calls).not.toContain("aistudio2api.service");
  }, 30_000);

  test("transient gh EOF is retried and succeeds", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("v4.34.1", GEMINI_SHA),
      aistudioOld: fakeBinary("v0.3.17", AISTUDIO_SHA),
      ghTransientEof: 1,
    });
    const run = box.runUvBun("--gemini-check");
    expect(run.code).toBe(0);
    expect((run.stdout.match(/already latest/g) ?? []).length).toBe(2);
    const ghCalls = box.callsLog("gh.log").trim().split("\n");
    expect(ghCalls.filter(line => line.includes("repos/zexadev/gemini-web2api-go/releases/latest"))).toHaveLength(2);
  }, 30_000);

  test("curl timeout (rc=28) retries with resume (-C -) and speed guard", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("v4.34.1", GEMINI_SHA),
      aistudioOld: fakeBinary("v0.3.16", "oldaistudio"),
      curlTimeoutResume: true,
    });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("now: 0.3.17 (serving 127.0.0.1:2048/api/status)");
    expect(readFileSync(join(box.dirs.aistudioDir, "aistudio2api"), "utf8")).toContain("mod=v0.3.17");
    const downloadCalls = box.callsLog("curl.log").trim().split("\n").filter(line => line.includes(AISTUDIO_URL));
    expect(downloadCalls).toHaveLength(2);
    for (const call of downloadCalls) {
      expect(call).toContain("-C -");
      expect(call).toContain("--speed-limit 10240");
      expect(call).toContain("--speed-time 30");
      expect(call).toContain("--max-time 300");
      expect(call).not.toContain("--retry");
    }
  }, 30_000);

  test("post-upgrade check accepts STOPPED generation service when 0 ready accounts exist", () => {
    const box = buildSandbox({
      geminiOld: fakeBinary("v4.34.1", GEMINI_SHA),
      aistudioOld: fakeBinary("v0.3.16", "oldaistudio"),
      aistudioStatusJson: '{"state":"STOPPED","running":false,"ready":false,"version":"v0.3.17","accounts":{"total":1,"ready":0}}',
    });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("now: 0.3.17 (serving 127.0.0.1:2048/api/status; generation service STOPPED with 0 ready accounts)");
    expect(readFileSync(join(box.dirs.aistudioDir, "aistudio2api"), "utf8")).toContain("mod=v0.3.17");
  }, 30_000);

  test("post-upgrade check still rejects STOPPED generation service when ready accounts exist", () => {
    const oldAistudio = fakeBinary("v0.3.16", "oldaistudio");
    const box = buildSandbox({
      geminiOld: fakeBinary("v4.34.1", GEMINI_SHA),
      aistudioOld: oldAistudio,
      aistudioStatusJson: '{"state":"STOPPED","running":false,"ready":false,"version":"v0.3.17","accounts":{"total":1,"ready":1}}',
    });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect(run.stdout).toContain("FAILED aistudio2api post-upgrade check");
    expect(run.stdout).toContain("recovered: previous binary and state restored");
    expect(readFileSync(join(box.dirs.aistudioDir, "aistudio2api"), "utf8")).toBe(oldAistudio);
  }, 30_000);
});
