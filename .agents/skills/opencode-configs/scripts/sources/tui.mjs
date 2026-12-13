import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { runInNewContext } from "node:vm";
import { mergeDocs } from "../lib.mjs";
// 只求值固定源码中的声明表达式，不导入 TUI、启动 watcher 或执行插件。
export function expression(source, marker) {
  const start = source.indexOf(marker);
  if (start < 0) throw new Error(`固定版本声明缺失：${marker}`);
  let at = start + marker.length, depth = 0, quote = null, comment = null;
  for (let i = at; i < source.length; i++) {
    const c = source[i], next = source[i + 1];
    if (comment === "line") { if (c === "\n") comment = null; continue; }
    if (comment === "block") { if (c === "*" && next === "/") { comment = null; i++; } continue; }
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; continue; }
    if (c === "/" && next === "/") { comment = "line"; i++; continue; }
    if (c === "/" && next === "*") { comment = "block"; i++; continue; }
    if ('"\'`'.includes(c)) { quote = c; continue; }
    if ("({[".includes(c)) depth++;
    if (")}]".includes(c) && --depth === 0) return source.slice(at, i + 1);
  }
  throw new Error(`固定版本声明无法解析：${marker}`);
}
function node(value) {
  Object.defineProperties(value, { annotate: { value: metadata => node({ ...value, ...metadata }) }, check: { value: (...constraints) => node(Object.assign({}, value, ...constraints)) }, fields: { value: value.properties } });
  return value;
}
export function extractTuiSchema(configSource, keybindSource) {
  const definitions = runInNewContext(`(${expression(keybindSource, "export const Definitions = ")})`, { LeaderDefault: "ctrl+x", keybind: (value, description) => ({ default: value, description }) }, { timeout: 1000 });
  const Schema = { String: node({ type: "string" }), Boolean: node({ type: "boolean" }), Int: node({ type: "integer" }), Finite: node({ type: "number" }), Any: node({}), Unknown: node({}), optional: x => x, optionalKey: x => x,
    Struct: properties => node({ type: "object", properties }), StructWithRest: (base, rest) => node({ ...base, additionalProperties: (Array.isArray(rest) ? rest[0] : rest).additionalProperties }), Array: items => node({ type: "array", items }), Union: anyOf => node({ anyOf }), Literal: value => node({ const: value }), Literals: values => node({ enum: values }), Record: (_, value) => node({ type: "object", additionalProperties: value }),
    isGreaterThan: value => ({ exclusiveMinimum: value }), isGreaterThanOrEqualTo: value => ({ minimum: value }), isLessThanOrEqualTo: value => ({ maximum: value }) };
  const context = { Schema, Vcs: { Mode: node({ enum: ["working", "branch", "committed"] }) } };
  for (const [name, marker] of [["KeyStroke", "const KeyStroke = "], ["BindingObject", "const BindingObject = "], ["BindingItem", "const BindingItem = "], ["BindingValueSchema", "export const BindingValueSchema = "]]) context[name] = runInNewContext(`(${expression(keybindSource, marker)})`, context, { timeout: 1000 });
  context.TuiKeybind = { KeybindOverrides: node({ type: "object", properties: Object.fromEntries(Object.entries(definitions).map(([id, d]) => [id, node({ ...context.BindingValueSchema, description: d.description })])) }) };
  for (const name of ["AttentionSoundName", "MiniWorkSpinner", "Plugin", "DiffSource", "Cursor", "Info"]) context[name] = runInNewContext(`(${expression(configSource, `export const ${name} = `)})`, context, { timeout: 1000 });
  const schema = JSON.parse(JSON.stringify(context.Info));
  schema.properties = { $schema: { type: "string", description: "JSON Schema for CLI configuration" }, ...schema.properties };
  return { schema, definitions: JSON.parse(JSON.stringify(definitions)) };
}
export function collectTui({ path = join(process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"), "opencode", "cli.json"), content = process.env.OPENCODE_CLI_CONFIG_CONTENT, schema, version } = {}) {
  const rawDocs = [];
  const parse = (text, name) => { try { const result = Bun.JSONC.parse(text); if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error(); return result; } catch { throw new Error(`TUI 配置解析失败：${name}`); } };
  if (existsSync(path)) rawDocs.push({ type: "document", path, info: parse(readFileSync(path, "utf8"), "cli.json") });
  if (content !== undefined) rawDocs.push({ type: "document", path: "OPENCODE_CLI_CONFIG_CONTENT", info: parse(content, "OPENCODE_CLI_CONFIG_CONTENT") });
  const normalizeLegacyTabs = info => {
    if (!info || typeof info !== "object" || !info.tabs || typeof info.tabs !== "object" || !Object.hasOwn(info.tabs, "enabled")) return info;
    const tabs = { ...info.tabs };
    if (!Object.hasOwn(tabs, "mode")) tabs.mode = tabs.enabled ? "on" : "off";
    delete tabs.enabled;
    return { ...info, tabs };
  };
  const docs = rawDocs.map(doc => ({ ...doc, info: normalizeLegacyTabs(doc.info) }));
  if (!schema?.properties) throw new Error("TUI schema unavailable：需固定版本取证资产");
  return { version, schema, rawDocs, docs, merged: mergeDocs(docs.map(d => d.info)), overlay: content === undefined ? "absent" : "configured" };
}
