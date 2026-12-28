import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { homedir } from "node:os";

delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;

export const home = homedir();
export const ncuEnv = { ...process.env };
delete ncuEnv.NODE_TLS_REJECT_UNAUTHORIZED;
export const colorEnabled = process.stdout.isTTY && process.env.NO_COLOR === undefined && process.env.TERM !== "dumb";
const layerColors = [96, 94, 95, 93, 92];
export const totalSections = 13;

export function paint(text, color) {
  return colorEnabled && color ? `\x1b[${color}m${text}\x1b[0m` : text;
}

export function run(command, args = [], options = {}) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
    ...options,
  });
  return {
    code: result.error?.code === "ETIMEDOUT" ? 124 : result.status ?? 127,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    output: `${result.stdout ?? ""}${result.stderr ?? ""}${result.error && result.error.code !== "ETIMEDOUT" ? `\n${result.error.message}` : ""}`.trimEnd(),
  };
}

const ghApiCache = new Map();

export function ghApi(endpoint) {
  if (ghApiCache.has(endpoint)) return ghApiCache.get(endpoint);
  let response;
  for (let attempt = 1; attempt <= 3; attempt++) {
    response = run("gh", ["api", endpoint], { timeout: 35_000 });
    if (!response.code) {
      ghApiCache.set(endpoint, response);
      return response;
    }
    const transient = response.code === 124
      || /\b(EOF|connection reset|broken pipe|TLS handshake timeout|i\/o timeout|unexpected EOF|context deadline exceeded|temporarily unavailable|502|503|504)\b/i.test(response.output);
    if (!transient || attempt === 3) return response;
    run("sleep", [String(attempt)]);
  }
  return response;
}

export function downloadReleaseArchive(url, archive) {
  let result;
  for (let attempt = 1; attempt <= 3; attempt++) {
    result = run("curl", [
      "-fsSL", "-C", "-", "--output", archive,
      "--connect-timeout", "15",
      "--speed-limit", "10240", "--speed-time", "30",
      "--max-time", "300",
      url,
    ], { timeout: 330_000 });
    if (!result.code) return result;
    const rangeError = result.code === 33 || /\b416\b/.test(result.output);
    if (rangeError) rmSync(archive, { force: true });
    const transient = rangeError || [6, 7, 18, 28, 35, 52, 55, 56, 92, 124].includes(result.code)
      || /returned error: 5\d\d\b/.test(result.output);
    if (!transient || attempt === 3) return result;
    run("sleep", [String(attempt)]);
  }
  return result;
}

export function available(command) {
  return run("which", [command]).code === 0;
}

export function lines(text, indent = "  ") {
  if (text) console.log(text.split(/\r?\n/).map((line) => `${indent}${line}`).join("\n"));
}

export function header(number, label) {
  const color = layerColors[(number - 1) % layerColors.length];
  console.log();
  if (available("figlet")) {
    const title = run("figlet", ["-f", "Small", `${number} ${label.split(/[ (]/)[0].toUpperCase()}`]);
    if (title.code) console.error(`figlet: ${title.output}`);
    else console.log(paint(title.output, color));
  }
  console.log(paint(`== [${number}/${totalSections}] ${label} ==`, color));
}

export function fail(message) {
  process.exitCode = 1;
  console.log(paint(message, 91));
  return false;
}

export function status(result, label) {
  if (result.code) fail(`  FAILED ${label} (rc=${result.code})`);
  else console.log(paint("  upgraded", 92));
}

export function ncu(args, cwd) {
  return run("ncu", args, { cwd, env: ncuEnv });
}

export function installer(label, url, interpreter, args = [], env = process.env) {
  const download = run("curl", ["-fsSL", "--retry", "2", "--retry-all-errors", "--retry-delay", "1", url], { timeout: 60_000 });
  if (download.code) {
    lines(download.output);
    console.log(`  ${label} installer download failed`);
    return download;
  }
  if (!download.stdout) {
    console.log(`  ${label} installer download returned an empty response`);
    return { code: 1, output: "empty response" };
  }
  const install = run(interpreter, args, { input: download.stdout, env, timeout: 300_000 });
  lines(install.output);
  return install;
}

export function compareVersions(a, b) {
  const left = a.split(".").map(Number);
  const right = b.split(".").map(Number);
  for (const [index, part] of left.entries()) {
    const other = right[index] ?? 0;
    if (part !== other) return part < other ? -1 : 1;
  }
  return right.length > left.length ? -1 : 0;
}
