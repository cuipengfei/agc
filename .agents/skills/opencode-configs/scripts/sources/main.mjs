import { spawnSync } from "node:child_process";
export function runOpenCode(args, { cwd = process.cwd() } = {}) {
  const proc = spawnSync("opencode", args, { cwd, encoding: "utf8", timeout: 15000, maxBuffer: 32 * 1024 * 1024 });
  if (proc.status !== 0) {
    const stderr = proc.stderr ?? "";
    const category = /unauthorized|forbidden|authentication|\b401\b|\b403\b/i.test(stderr) ? "authentication"
      : /network|connection|econnrefused|econnreset|enotfound|etimedout/i.test(stderr) ? "network" : "process";
    throw new Error(`opencode 调用失败（exit ${proc.status ?? "unavailable"}）：${category}`);
  }
  return proc.stdout;
}
export function collectMain({ run = runOpenCode, evidence, probeCwd = process.cwd() } = {}) {
  const discover = () => {
    const address = run(["service", "status"]).trim();
    if (!address || address === "stopped") throw new Error("runtimeUnavailable: 服务未运行；采集器不会启动服务，请显式 opencode service start");
    let url;
    try { url = new URL(address); } catch { throw new Error("runtimeUnavailable: discovery 未返回服务地址"); }
    if (!['http:', 'https:'].includes(url.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || url.username || url.password || url.search || url.hash)
      throw new Error("runtimeUnavailable: 只采集无凭据本机服务地址");
    return address;
  };
  discover();
  const cliVersion = run(["--version"]).trim().replace(/^opencode\s+v?/, "");
  const api = path => {
    discover();
    const response = run(["api", "GET", path]);
    try { return JSON.parse(response); } catch { throw new Error(`API JSON 格式无效：${path}`); }
  };
  const info = api("/api/info");
  if (info.version !== cliVersion || evidence.version !== cliVersion) throw new Error("CLI / API / evidence 版本不一致");
  const spec = api("/openapi.json"), docs = api(`/api/config?location%5Bdirectory%5D=${encodeURIComponent(probeCwd)}`);
  if (!Array.isArray(docs)) throw new Error("/api/config 未返回配置文档列表");
  return { version: info.version, cliVersion, spec, docs, api };
}
