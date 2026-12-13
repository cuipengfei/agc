import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { redact } from "../lib.mjs";
export function pluginOperations(docs, { harness = "server", cwd = process.cwd() } = {}) {
  const active = new Map();
  // 自动发现先于显式增删；server 支持目录及 .ts/.js 文件，TUI 仅支持目录，不运行本地文件或 package setup。
  for (const doc of docs.filter(d => d.type === "directory")) for (const folder of harness === "tui" ? ["plugins"] : ["plugin", "plugins"]) {
    const root = join(doc.path, folder);
    if (!existsSync(root)) continue;
    for (const name of readdirSync(root).sort()) {
      const target = join(root, name), stat = statSync(target);
      if (!stat.isDirectory() && !(harness !== "tui" && stat.isFile() && /\.(ts|js)$/.test(name))) continue;
      active.delete(target);
      active.set(target, { package: target, target, path: doc.path, harness, options: {}, ...(stat.isFile() ? { fileEntrypoint: true } : {}) });
    }
  }
  for (const doc of docs.filter(d => d.type === "document")) for (const item of doc.info?.plugins ?? []) {
    const name = typeof item === "string" ? item : item.package;
    if (typeof name !== "string" || !name || name === "-") throw new Error("plugins 条目无效");
    if (name.startsWith("-")) { active.delete(name.slice(1)); continue; }
    const target = name.startsWith("file://") ? fileURLToPath(name) : name.startsWith(".") ? resolve(doc.path && !doc.path.startsWith("OPENCODE_") ? dirname(doc.path) : cwd, name) : name;
    const configuredFile = isAbsolute(target) && existsSync(target) && !statSync(target).isDirectory();
    active.delete(target);
    active.set(target, { package: name, target, path: doc.path ?? "(inline)", options: redact(typeof item === "string" ? {} : item.options ?? {}), harness, configuredFile });
  }
  return [...active.values()];
}
function exportPath(value) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") for (const condition of ["import", "default", "bun", "node"]) { const p = exportPath(value[condition]); if (p) return p; }
  return null;
}
export function packageInfo(target, path) {
  const name = target.replace(/(@[^/]+\/[^@]+|^[^@]+)@.*$/, "$1");
  const locations = isAbsolute(target) ? [target] : [join(dirname(path ?? process.cwd()), "node_modules", name), join(homedir(), ".bun/install/global/node_modules", name)];
  for (const directory of locations) {
    const file = join(directory, "package.json");
    if (!existsSync(file)) continue;
    try { return { ...JSON.parse(readFileSync(file, "utf8")), directory }; } catch { throw new Error("插件 package.json 解析失败"); }
  }
  return null;
}
export function inspectPlugins(operations, { version, packageInfo: lookup = packageInfo, loaded = [], pluginReviews = {} } = {}) {
  return operations.map(operation => {
    const info = operation.fileEntrypoint || operation.configuredFile ? null : lookup(operation.target, operation.path), exports = info?.exports;
    const directory = isAbsolute(operation.target) && existsSync(operation.target) && statSync(operation.target).isDirectory() ? operation.target : null;
    const conventional = part => {
      if (!directory || exports != null) return null;
      const names = part === "server" ? ["server.js", "server.ts", "server.mjs", "server.cjs", "index.js", "index.ts", "index.mjs", "index.cjs"] : part === "tui" ? ["tui.js", "tui.ts", "tui.mjs", "tui.cjs"] : ["gui-experimental.cjs", "gui-experimental.js"];
      return names.map(name => join(directory, name)).find(file => existsSync(file) && statSync(file).isFile()) ?? null;
    };
    const entrypoints = Object.fromEntries(["server", "tui", "gui"].map(part => [part, operation.fileEntrypoint ? (part === "server" ? operation.target : null) : exportPath(exports?.[part === "gui" ? "./gui-experimental" : `./${part}`]) ?? (part === "server" ? exportPath(typeof exports === "string" ? exports : exports?.["."]) ?? (exports == null ? info?.main : null) : null) ?? conventional(part)]));
    const name = info?.name ?? operation.package;
    const omo = /^(oh-my-openagent|oh-my-opencode)(?:@|$)/.test(name);
    const unversioned = value => typeof value === "string" ? value.replace(/^((?:@[^/]+\/)?[^/@]+)@.+$/, "$1") : value;
    const packages = [name, operation.package, operation.target].map(unversioned);
    const observed = loaded.find(p => (p.source?.target != null && packages.includes(unversioned(p.source.target))) || (p.source?.path != null && p.source.path === operation.target) || (p.id != null && packages.includes(unversioned(p.id))));
    const adapterReview = omo ? pluginReviews[observed?.source?.version ?? info?.version] : null;
    return { id: `${operation.harness}:${name}`, package: name, harness: operation.harness, hostVersion: version,
      installedVersion: info?.version ?? null, loadedVersion: observed?.source?.version ?? null,
      entrypoints, availability: operation.configuredFile || ["failed", "unsupported", "disabled"].includes(observed?.state?.status) ? "inactive" : omo ? (adapterReview?.availability === "notice-only" ? "notice-only" : "unknown") : observed?.state?.status === "active" ? "consumed" : !entrypoints[operation.harness] && (info || directory || operation.fileEntrypoint) ? "inactive" : "unknown",
      activation: observed?.state?.status ?? "unknown", configOwner: omo ? "omo-configs" : "opencode-configs", schemaOwner: omo ? "omo-configs" : "plugin-package",
      reason: operation.configuredFile ? "V2 显式插件路径必须为目录；文件声明不被消费" : omo ? (adapterReview?.availability === "notice-only" ? "V2 仅通知适配器；agents/tools/hooks 不运行" : "实际加载或安装的插件版本未经过 V2 适配器审查") : operation.fileEntrypoint ? "自动发现文件；未执行或导入" : !info ? "本地安装副本未确认" : "静态 exports 不证明 setup 成功或当前加载版本",
      options: operation.options, evidence: [{ path: operation.path, role: "declaration" }, ...(info ? [{ path: join(info.directory ?? operation.target, "package.json"), role: "package" }] : []), ...Object.entries(adapterReview?.sources ?? {}).map(([path, source]) => ({ repository: adapterReview.repository, ref: adapterReview.ref, path, sha256: source.sha256, role: "adapter" }))] };
  });
}
