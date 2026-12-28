// uv-bun Windows 配对客户端（AIStudio2API-Pairing）聚焦测试：真实执行 updater 逻辑，gh/curl/go/powershell
// 用 PATH 沙箱假件模拟（powershell 经 UV_BUN_POWERSHELL 重定向）；ZIP 用 python3 stdlib zipfile 真实构建与解出。
// 只调用 --gemini-* 限定入口，绝不联网、绝不触碰真实 /mnt/c 目录与真实计划任务。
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
const WINDOWS_URL = "https://github.com/Mag1cFall/AIStudio2API/releases/download/v0.3.17/aistudio2api-v0.3.17-windows-amd64.zip";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

// 假 exe：内容里带 FAKEGO 标记，假 go 命令据此回放 go version -m 输出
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
  windowsOld: string;
  windowsInstalled?: boolean;
  windowsActive?: boolean;
  newWindows?: string;
  wrongDigest?: boolean;
  badMember?: boolean;
  ghFail?: boolean;
  curlRangeUnsupportedOnce?: boolean;
  psStatusFail?: boolean;
  startFails?: number;
  mutateRuntimeOnStart?: boolean;
}

function buildSandbox(options: Options) {
  const root = mkdtempSync(join(tmpdir(), "uv-bun-windows-test-"));
  roots.push(root);
  const dirs = {
    fakeBin: join(root, "fake-bin"),
    resp: join(root, "resp"),
    calls: join(root, "calls"),
    state: join(root, "state"),
    assets: join(root, "assets"),
    windowsDir: join(root, "windows-pairing"),
    geminiDir: join(root, "code-inside", "gemini-web2api-go"),
    aistudioDir: join(root, "code-inside", "aistudio2api"),
  };
  for (const dir of Object.values(dirs)) mkdirSync(dir, { recursive: true });

  // Linux 两个服务全部已是最新，让用例聚焦 Windows 目标
  writeFileSync(join(dirs.geminiDir, "gemini-web2api-go"), fakeBinary("v4.34.1", GEMINI_SHA));
  writeFileSync(join(dirs.aistudioDir, "aistudio2api"), fakeBinary("v0.3.17", AISTUDIO_SHA));
  mkdirSync(join(dirs.aistudioDir, "auth"));

  if (options.windowsInstalled !== false) {
    writeFileSync(join(dirs.windowsDir, "aistudio2api.exe"), options.windowsOld);
    mkdirSync(join(dirs.windowsDir, "runtime"));
    writeFileSync(join(dirs.windowsDir, "runtime", "remote-renewals.json"), "renewals-keep");
    writeFileSync(join(dirs.windowsDir, "runtime", "session.bin"), "session-keep");
  }

  const geminiAsset = join(dirs.assets, "gemini-web2api-go_v4.34.1_linux_amd64");
  writeFileSync(geminiAsset, fakeBinary("v4.34.1", GEMINI_SHA));
  const tarStage = join(dirs.assets, "tar-stage", "aistudio2api-v0.3.17-linux-amd64");
  mkdirSync(tarStage, { recursive: true });
  writeFileSync(join(tarStage, "aistudio2api"), fakeBinary("v0.3.17", AISTUDIO_SHA));
  const aistudioAsset = join(dirs.assets, "aistudio2api-v0.3.17-linux-amd64.tar.gz");
  spawnSync("tar", ["-czf", aistudioAsset, "-C", join(dirs.assets, "tar-stage"), "aistudio2api-v0.3.17-linux-amd64"]);

  // 真实 ZIP fixture：python3 stdlib zipfile 按发布包真实成员名打包（badMember 模拟成员名不符）
  const newWindows = options.newWindows ?? fakeBinary("v0.3.17", AISTUDIO_SHA);
  const member = options.badMember ? "unexpected-dir/aistudio2api.exe" : "aistudio2api-v0.3.17-windows-amd64/aistudio2api.exe";
  const zipStage = join(dirs.assets, "zip-stage", member);
  mkdirSync(zipStage, { recursive: true });
  writeFileSync(join(zipStage, "aistudio2api.exe"), newWindows);
  const windowsAsset = join(dirs.assets, "aistudio2api-v0.3.17-windows-amd64.zip");
  spawnSync("python3", ["-c", "import sys,zipfile;zipfile.ZipFile(sys.argv[1],'w').write(sys.argv[2],sys.argv[3])", windowsAsset, join(zipStage, "aistudio2api.exe"), member]);

  const good = (path: string) => `sha256:${sha256Of(path)}`;
  const wrong = `sha256:${new Bun.CryptoHasher("sha256").update("corrupted").digest("hex")}`;
  writeFileSync(join(dirs.resp, "gemini-release.json"), JSON.stringify({
    tag_name: "v4.34.1", draft: false, prerelease: false,
    assets: [
      { name: "gemini-web2api-go_v4.34.1_linux_amd64", digest: good(geminiAsset), browser_download_url: GEMINI_URL },
    ],
  }));
  writeFileSync(join(dirs.resp, "aistudio-release.json"), JSON.stringify({
    tag_name: "v0.3.17", draft: false, prerelease: false,
    assets: [
      { name: "aistudio2api-v0.3.17-linux-amd64.tar.gz", digest: good(aistudioAsset), browser_download_url: AISTUDIO_URL },
      { name: "aistudio2api-v0.3.17-windows-amd64.zip", digest: options.wrongDigest ? wrong : good(windowsAsset), browser_download_url: WINDOWS_URL },
    ],
  }));
  writeFileSync(join(dirs.resp, "gemini-ref.json"), JSON.stringify({ sha: GEMINI_SHA }));
  writeFileSync(join(dirs.resp, "aistudio-ref.json"), JSON.stringify({ sha: AISTUDIO_SHA }));

  writeExecutable(join(dirs.fakeBin, "gh"), `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$CALLS_DIR/gh.log"
[[ -n "$GH_FAIL" ]] && { echo "gh: API error" >&2; exit 1; }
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
out=""
prev=""
for arg in "$@"; do [[ "$prev" == "--output" ]] && out="$arg"; prev="$arg"; done
case "$url" in
  *zexadev*) cp "$ASSET_GEMINI" "$out" 2>/dev/null || exit 1;;
  *Mag1cFall*windows-amd64.zip)
    if [[ "$CURL_RANGE_UNSUPPORTED_ONCE" == 1 && ! -f "$STATE_DIR/curl-range-done" ]]; then
      printf 'corrupted-partial' > "$out"
      touch "$STATE_DIR/curl-range-done"
      echo "curl: (33) HTTP server doesn't seem to support byte ranges" >&2
      exit 33
    fi
    if [[ "$CURL_RANGE_UNSUPPORTED_ONCE" == 1 && -e "$out" ]]; then
      echo "curl: stale partial file was not deleted after rc=33" >&2
      exit 1
    fi
    cp "$ASSET_WINDOWS" "$out" 2>/dev/null || exit 1
    ;;
  *Mag1cFall*) cp "$ASSET_AISTUDIO" "$out" 2>/dev/null || exit 1;;
  *) echo "curl: unsupported url" >&2; exit 1;;
esac
`);
  // Linux 服务在本套件中恒为 already latest，systemctl 只需存在即可
  writeExecutable(join(dirs.fakeBin, "systemctl"), `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$CALLS_DIR/systemctl.log"
echo inactive
`);
  // 假 manage.ps1 客户端：-Action Status/Stop/Start 契约行为，task 状态存 $STATE_DIR/windows-task
  writeExecutable(join(dirs.fakeBin, "powershell.exe"), `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$CALLS_DIR/powershell.log"
action=""
prev=""
for a in "$@"; do [[ "$prev" == "-Action" ]] && action="$a"; prev="$a"; done
task="$STATE_DIR/windows-task"
case "$action" in
  Status)
    [[ -n "$PS_STATUS_FAIL" ]] && { echo "manage: status failed" >&2; exit 1; }
    [[ "$(cat "$task" 2>/dev/null)" == active ]] && echo '{"running":true}' || echo '{"running":false}'
    ;;
  Stop) echo inactive > "$task";;
  Start)
    if [[ -f "$task.fail" ]] && [[ "$(cat "$task.fail" 2>/dev/null || echo 0)" -gt 0 ]]; then
      echo $(( $(cat "$task.fail") - 1 )) > "$task.fail"
      if [[ "$MUTATE_RUNTIME_ON_START" == 1 ]]; then
        runtime_dir="$WINDOWS_DIR/runtime"
        echo -n mutated > "$runtime_dir/remote-renewals.json"
        echo -n new > "$runtime_dir/new-session.bin"
      fi
      echo "manage: task start failed" >&2
      exit 1
    fi
    echo active > "$task";;
  *) echo "manage: unsupported action" >&2; exit 1;;
esac
`);

  writeFileSync(join(dirs.state, "windows-task"), (options.windowsActive ?? true) ? "active\n" : "inactive\n");
  if (options.startFails) writeFileSync(join(dirs.state, "windows-task.fail"), String(options.startFails));

  const fakePowershell = join(dirs.fakeBin, "powershell.exe");
  const env = {
    ...process.env,
    PATH: `${dirs.fakeBin}:${process.env.PATH}`,
    UV_BUN_CODE_INSIDE: join(root, "code-inside"),
    UV_BUN_WINDOWS_DIR: dirs.windowsDir,
    UV_BUN_POWERSHELL: fakePowershell,
    RESP_DIR: dirs.resp,
    CALLS_DIR: dirs.calls,
    STATE_DIR: dirs.state,
    ASSET_GEMINI: geminiAsset,
    ASSET_AISTUDIO: aistudioAsset,
    ASSET_WINDOWS: windowsAsset,
    WINDOWS_DIR: dirs.windowsDir,
    GH_FAIL: options.ghFail ? "1" : "",
    CURL_RANGE_UNSUPPORTED_ONCE: options.curlRangeUnsupportedOnce ? "1" : "",
    PS_STATUS_FAIL: options.psStatusFail ? "1" : "",
    MUTATE_RUNTIME_ON_START: options.mutateRuntimeOnStart ? "1" : "",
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

describe("uv-bun windows pairing client updater", () => {
  test("no-update: exe at latest skips manage calls and downloads", () => {
    const box = buildSandbox({ windowsOld: fakeBinary("v0.3.17", AISTUDIO_SHA) });
    for (const mode of ["--gemini-check", "--gemini-up"]) {
      const run = box.runUvBun(mode);
      expect(run.code).toBe(0);
      expect(run.stdout).toContain("aistudio2api-windows: already latest (0.3.17), skip");
      expect(box.callsLog("powershell.log")).toBe("");
      expect(box.callsLog("curl.log")).toBe("");
      expect(readdirSync(box.dirs.windowsDir).some(name => name.startsWith(".uv-bun-recovery-"))).toBe(false);
    }
  }, 30_000);

  test("dirty build at release commit skips reinstall", () => {
    // 真机形态：module=v0.3.17+dirty 非正式版本，靠 rev == tag commit 判定 already latest
    const box = buildSandbox({ windowsOld: fakeBinary("v0.3.17+dirty", AISTUDIO_SHA) });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("aistudio2api-windows: already latest (0.3.17), skip");
    expect(box.callsLog("powershell.log")).toBe("");
    expect(box.callsLog("curl.log")).toBe("");
  }, 30_000);

  test("exe not installed: skip without manage or release queries", () => {
    const box = buildSandbox({ windowsOld: "", windowsInstalled: false });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("aistudio2api.exe not found, skip");
    expect(box.callsLog("powershell.log")).toBe("");
    expect(box.callsLog("curl.log")).toBe("");
  }, 30_000);

  test("check mode reports windows upgrade without touching the task", () => {
    const box = buildSandbox({ windowsOld: fakeBinary("v0.3.16", "oldwindows") });
    const run = box.runUvBun("--gemini-check");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("aistudio2api-windows");
    expect(run.stdout).toContain("upgrade available (0.3.16 -> 0.3.17)");
    expect(run.stdout).toContain(WINDOWS_URL);
    expect(box.callsLog("powershell.log")).toBe("");
    expect(box.callsLog("curl.log")).toBe("");
  }, 30_000);

  test("query failure never claims latest", () => {
    const box = buildSandbox({ windowsOld: fakeBinary("v0.3.16", "oldwindows"), ghFail: true });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect(run.stdout).toContain("FAILED aistudio2api-windows latest release check");
    expect(run.stdout).not.toContain("aistudio2api-windows: already latest");
    expect(box.callsLog("powershell.log")).toBe("");
  }, 30_000);

  test("checksum mismatch: no Stop, exe unchanged", () => {
    const old = fakeBinary("v0.3.16", "oldwindows");
    const box = buildSandbox({ windowsOld: old, wrongDigest: true });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect(run.stdout).toContain("FAILED aistudio2api-windows release checksum");
    expect(box.callsLog("powershell.log")).toBe("");
    expect(readFileSync(join(box.dirs.windowsDir, "aistudio2api.exe"), "utf8")).toBe(old);
    expect(readdirSync(box.dirs.windowsDir).some(name => name.startsWith(".uv-bun-recovery-"))).toBe(false);
  }, 30_000);

  test("unexpected zip member: extraction fails before Stop", () => {
    const old = fakeBinary("v0.3.16", "oldwindows");
    const box = buildSandbox({ windowsOld: old, badMember: true });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect(run.stdout).toContain("FAILED aistudio2api-windows release extraction");
    expect(box.callsLog("powershell.log")).toBe("");
    expect(readFileSync(join(box.dirs.windowsDir, "aistudio2api.exe"), "utf8")).toBe(old);
  }, 30_000);

  test("candidate mismatch: rejected before Stop, unverified exe never installed", () => {
    const old = fakeBinary("v0.3.16", "oldwindows");
    const box = buildSandbox({ windowsOld: old, newWindows: fakeBinary("v9.9.9", "0".repeat(40)) });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect(run.stdout).toContain("FAILED aistudio2api-windows release candidate check");
    expect(box.callsLog("powershell.log")).toBe("");
    expect(readFileSync(join(box.dirs.windowsDir, "aistudio2api.exe"), "utf8")).toBe(old);
  }, 30_000);

  test("manage Status query failure: fail without touching exe", () => {
    const old = fakeBinary("v0.3.16", "oldwindows");
    const box = buildSandbox({ windowsOld: old, psStatusFail: true });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect(run.stdout).toContain("FAILED aistudio2api-windows running-state check");
    expect(readFileSync(join(box.dirs.windowsDir, "aistudio2api.exe"), "utf8")).toBe(old);
    const calls = box.callsLog("powershell.log");
    expect(calls).toContain("-Action Status");
    expect(calls).not.toContain("-Action Stop");
    expect(readdirSync(box.dirs.windowsDir).some(name => name.startsWith(".uv-bun-recovery-"))).toBe(false);
  }, 30_000);

  test("active upgrade: real zip extraction, Stop/Start, config kept, only newest verified snapshot kept", () => {
    const old = fakeBinary("v0.3.16", "oldwindows");
    const box = buildSandbox({ windowsOld: old, windowsActive: true });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("now: 0.3.17 (manage task running)");
    expect(readFileSync(join(box.dirs.windowsDir, "aistudio2api.exe"), "utf8")).toContain("mod=v0.3.17");
    // 配置与 runtime 原样保留，绝不读取或打印其内容
    expect(readFileSync(join(box.dirs.windowsDir, "runtime", "remote-renewals.json"), "utf8")).toBe("renewals-keep");
    expect(readFileSync(join(box.dirs.windowsDir, "runtime", "session.bin"), "utf8")).toBe("session-keep");
    const calls = box.callsLog("powershell.log");
    expect(calls).toContain("-Action Status");
    expect(calls).toContain("-Action Stop");
    expect(calls).toContain("-Action Start");
    // 备份快照：受限目录、含旧 exe 与 runtime 完整副本
    let recoveryDirs = readdirSync(box.dirs.windowsDir).filter(name => name.startsWith(".uv-bun-recovery-"));
    expect(recoveryDirs).toHaveLength(1);
    const recovery = join(box.dirs.windowsDir, recoveryDirs[0]);
    expect(statSync(recovery).mode & 0o777).toBe(0o700);
    expect(existsSync(join(recovery, ".verified"))).toBe(true);
    expect(readFileSync(join(recovery, "aistudio2api.exe"), "utf8")).toBe(old);
    expect(readFileSync(join(recovery, "runtime", "remote-renewals.json"), "utf8")).toBe("renewals-keep");
    // 任务回到 running（无 renewal 时 runner 持续 waiting，running 应 true）
    expect(readFileSync(join(box.dirs.state, "windows-task"), "utf8").trim()).toBe("active");

    // 再升一次：成功只留最近 verified 快照，runtime 新状态入备份
    writeFileSync(join(box.dirs.windowsDir, "aistudio2api.exe"), fakeBinary("v0.3.16", "older"));
    writeFileSync(join(box.dirs.windowsDir, "runtime", "remote-renewals.json"), "new-session");
    const second = box.runUvBun("--gemini-up");
    expect(second.code).toBe(0);
    expect(existsSync(recovery)).toBe(false);
    recoveryDirs = readdirSync(box.dirs.windowsDir).filter(name => name.startsWith(".uv-bun-recovery-"));
    expect(recoveryDirs).toHaveLength(1);
    expect(readFileSync(join(box.dirs.windowsDir, recoveryDirs[0], "runtime", "remote-renewals.json"), "utf8")).toBe("new-session");
    expect(readFileSync(join(box.dirs.windowsDir, "runtime", "remote-renewals.json"), "utf8")).toBe("new-session");
  }, 60_000);

  test("inactive task: exe replaced without Stop/Start", () => {
    const box = buildSandbox({ windowsOld: fakeBinary("v0.3.16", "oldwindows"), windowsActive: false });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("aistudio2api-windows: was not running, binary replaced without (re)start");
    expect(readFileSync(join(box.dirs.windowsDir, "aistudio2api.exe"), "utf8")).toContain("mod=v0.3.17");
    const calls = box.callsLog("powershell.log");
    expect(calls).toContain("-Action Status");
    expect(calls).not.toContain("-Action Stop");
    expect(calls).not.toContain("-Action Start");
  }, 30_000);

  test("start failure: previous exe and runtime fully recovered, mutated copy kept", () => {
    const old = fakeBinary("v0.3.16", "oldwindows");
    const box = buildSandbox({ windowsOld: old, startFails: 1, mutateRuntimeOnStart: true });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(1);
    expect(run.stdout).toContain("FAILED aistudio2api-windows start (rc=1)");
    expect(run.stdout).toContain("recovered: previous binary and state restored");
    // exe 与 runtime 完整恢复
    expect(readFileSync(join(box.dirs.windowsDir, "aistudio2api.exe"), "utf8")).toBe(old);
    expect(readFileSync(join(box.dirs.windowsDir, "runtime", "remote-renewals.json"), "utf8")).toBe("renewals-keep");
    expect(readFileSync(join(box.dirs.windowsDir, "runtime", "session.bin"), "utf8")).toBe("session-keep");
    expect(existsSync(join(box.dirs.windowsDir, "runtime", "new-session.bin"))).toBe(false);
    // 失败副本保留在快照 failed-state
    const recoveryDirs = readdirSync(box.dirs.windowsDir).filter(name => name.startsWith(".uv-bun-recovery-"));
    expect(recoveryDirs).toHaveLength(1);
    const recovery = join(box.dirs.windowsDir, recoveryDirs[0]);
    expect(readFileSync(join(recovery, "failed-state", "runtime", "remote-renewals.json"), "utf8")).toBe("mutated");
    expect(existsSync(join(recovery, "failed-state", "runtime", "new-session.bin"))).toBe(true);
    expect(readFileSync(join(recovery, "runtime", "remote-renewals.json"), "utf8")).toBe("renewals-keep");
    // 恢复后任务重启
    expect(readFileSync(join(box.dirs.state, "windows-task"), "utf8").trim()).toBe("active");
    const calls = box.callsLog("powershell.log");
    expect((calls.match(/-Action Stop/g) ?? []).length).toBe(2);
    expect((calls.match(/-Action Start/g) ?? []).length).toBe(2);
    expect((calls.match(/-Action Status/g) ?? []).length).toBe(2);
  }, 30_000);

  test("shared repository release response is cached across linux and windows targets", () => {
    const box = buildSandbox({ windowsOld: fakeBinary("v0.3.17+dirty", AISTUDIO_SHA) });
    const run = box.runUvBun("--gemini-check");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("aistudio2api: already latest (0.3.17), skip");
    expect(run.stdout).toContain("aistudio2api-windows: already latest (0.3.17), skip");
    const ghCalls = box.callsLog("gh.log").trim().split("\n");
    expect(ghCalls.filter(line => line.includes("repos/Mag1cFall/AIStudio2API/releases/latest"))).toHaveLength(1);
    expect(ghCalls.filter(line => line.includes("repos/Mag1cFall/AIStudio2API/commits/v0.3.17"))).toHaveLength(1);
  }, 30_000);

  test("range unsupported (rc=33) removes partial file before retry", () => {
    const box = buildSandbox({
      windowsOld: fakeBinary("v0.3.16", "oldwindows"),
      windowsActive: true,
      curlRangeUnsupportedOnce: true,
    });
    const run = box.runUvBun("--gemini-up");
    expect(run.code).toBe(0);
    expect(run.stdout).toContain("now: 0.3.17 (manage task running)");
    expect(readFileSync(join(box.dirs.windowsDir, "aistudio2api.exe"), "utf8")).toContain("mod=v0.3.17");
    const downloadCalls = box.callsLog("curl.log").trim().split("\n").filter(line => line.includes(WINDOWS_URL));
    expect(downloadCalls).toHaveLength(2);
  }, 30_000);
});
