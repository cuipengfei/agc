import { mkdirSync, writeFileSync, readFileSync, lstatSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { buildRows, coverageGaps, fingerprint, redact } from "./lib.mjs";
import { collectMain, runOpenCode } from "./sources/main.mjs";
import { collectTui } from "./sources/tui.mjs";
import { pluginOperations, inspectPlugins } from "./sources/plugins.mjs";
import { cliSurface, extractSurfaces } from "./surfaces.mjs";
const ROOT = join(import.meta.dir, "..");
export function collectSnapshot({ defaults, translations, evidence, run = runOpenCode, tuiPath, tuiContent, sourceDir, cwd = process.cwd(), platform = process.platform }) {
  const main = collectMain({ run, evidence, probeCwd: cwd });
  if (sourceDir) {
    const pkg = JSON.parse(readFileSync(join(sourceDir, "packages/cli/package.json"), "utf8"));
    if (pkg.version !== main.version) throw new Error("source-dir 版本与 CLI 不一致");
    if (!evidence.sources || !Object.keys(evidence.sources).length) throw new Error("固定版本源文件证据缺失");
    for (const [key, entry] of Object.entries(evidence.sources)) {
      const path = key, expected = entry.sha256;
      if (!path || !expected) throw new Error(`无效的源文件证据: ${key}`);
      const actual = createHash("sha256").update(readFileSync(join(sourceDir, path))).digest("hex");
      if (actual !== expected) throw new Error(`源文件哈希不匹配: ${path}`);
    }
  }
  const pinned = sourceDir ? extractSurfaces(sourceDir) : { tui: { schema: evidence.tuiSchema }, surfaces: evidence.surfaces };
  if (!pinned.surfaces || !pinned.tui.schema) throw new Error("固定版本交互表面资产缺失");
  const tui = collectTui({ path: tuiPath, content: tuiContent, schema: pinned.tui.schema, version: main.version });
  const surfaces = structuredClone(pinned.surfaces);
  let tuiDefaults = defaults;
  for (const item of surfaces.keybindings.items) {
    const value = item.platformOverrides?.[platform] ?? item.baseDefaultKeys;
    if (item.platform !== platform || item.defaultKeys !== value) {
      item.platform = platform; item.defaultKeys = value;
      const { id, fingerprint: previous, evidence: paths, ...definition } = item;
      item.fingerprint = fingerprint(definition);
    }
    const id = `opencode.tui:keybinds/${item.id}`;
    if (defaults[id]?.known && defaults[id].value !== value) {
      if (tuiDefaults === defaults) tuiDefaults = { ...defaults };
      tuiDefaults[id] = { ...defaults[id], value };
    }
  }
  const mainRows = buildRows(main.spec, main.docs, defaults, translations, evidence, main.version, main.cliVersion);
  const tuiRows = buildRows(tui.schema, tui.docs, tuiDefaults, translations, evidence, main.version, main.cliVersion, { namespace: "opencode.tui" });
  const settings = [...mainRows, ...tuiRows];
  surfaces.cliCommands = cliSurface(run);
  for (const [name, surface] of Object.entries(surfaces)) {
    const table = translations._surfaces?.[name] ?? {};
    for (const item of surface.items) {
      if (table[item.id]) Object.assign(item, table[item.id]);
      if (name === "keybindings") {
        const row = tuiRows.find(r => r.pathSegments[0] === "keybinds" && r.pathSegments[1] === item.id);
        item.configuredValue = row?.configuredValue ?? null;
        item.state = row?.state ?? "unset";
      }
    }
  }
  // 只采集声明和本地 package 元数据；不主动激活一个冷项目来观察插件。
  const catalog = main.api(`/api/plugin?location%5Bdirectory%5D=${encodeURIComponent(cwd)}`);
  if (!Array.isArray(catalog.data)) throw new Error("插件目录 API 合同无效");
  const pluginLinks = [
    ...inspectPlugins(pluginOperations(main.docs), { version: main.version, loaded: catalog.data, pluginReviews: evidence.pluginReviews }),
    ...inspectPlugins(pluginOperations([...main.docs.filter(d => d.type === "directory"), ...tui.docs], { harness: "tui", cwd }), { version: main.version, pluginReviews: evidence.pluginReviews }),
  ];
  const sources = [...main.docs, ...tui.docs].map((d, precedence) => ({ id: `source:${precedence}`, kind: d.type, path: d.path ?? "(inline)", precedence, scope: precedence < main.docs.length ? "main" : "tui", symlink: d.path ? (lstatSync(d.path, { throwIfNoEntry: false })?.isSymbolicLink() ?? false) : false }));
  const counts = { total: settings.length, main: mainRows.length, tui: tuiRows.length, unset: 0, "default-explicit": 0, customized: 0, declared: 0, unknown: 0 };
  for (const row of settings) counts[row.state ?? "unknown"]++;
  const snapshot = { schemaVersion: 2, tool: "opencode", version: main.version,
    versions: { cli: main.cliVersion, engine: main.version, reviewedEvidence: evidence.version },
    generatedAt: new Date().toISOString(), scope: { probeCwd: cwd, harness: "opencode-v2", tuiPath: tui.docs[0]?.path ?? "absent" },
    collection: { status: "ok", availableSurfaces: Object.keys(surfaces), unavailableSurfaces: [], diagnostics: ["只读插件目录已查询；TUI activation 未观测；不运行 setup()", `OPENCODE_CLI_CONFIG_CONTENT: ${tui.overlay}`] },
    sources, counts, settings, surfaces, pluginLinks };
  snapshot.coverage = coverageGaps(snapshot, translations);
  if (snapshot.coverage.translationMissing.length || snapshot.coverage.groupMissing.length) throw new Error("翻译覆盖不全");
  return redact(snapshot);
}
if (import.meta.main) {
  try {
    const args = process.argv.slice(2), sourceIndex = args.indexOf("--source-dir");
    if (args.includes("--help")) { console.log("bun dump-settings.mjs [out.json] [--source-dir <v2.5.1 source>]；只读且不会启动服务"); process.exit(0); }
    const sourceDir = sourceIndex < 0 ? undefined : resolve(args[sourceIndex + 1]);
    if (sourceIndex >= 0) args.splice(sourceIndex, 2);
    if (args.length > 1 || args.some(a => a.startsWith("--"))) throw new Error("未知参数；使用 --help");
    const load = name => JSON.parse(readFileSync(join(ROOT, name), "utf8"));
    const result = collectSnapshot({ defaults: load("defaults.json"), translations: load("translations.json"), evidence: load("evidence.json"), sourceDir });
    const out = args[0] ?? join(ROOT, "cache/settings.json");
    mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, JSON.stringify(result, null, 2) + "\n");
    console.log(`wrote ${out}: ${JSON.stringify(result.counts)}; surfaces=${JSON.stringify(Object.fromEntries(Object.entries(result.surfaces).map(([k,v])=>[k,v.items.length])))}`);
  } catch (error) { console.error(redact(error.message)); process.exit(1); }
}
