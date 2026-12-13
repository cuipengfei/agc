// 纯函数库：schema 遍历、合并、四态、脱敏、资产校验与快照比较。
import { createHash } from "node:crypto";

export function resolveRef(node, schemas) {
  let current = node;
  const seen = new Set();
  while (current?.$ref) {
    const name = current.$ref.split("/").pop().replace(/~1/g, "/").replace(/~0/g, "~");
    if (seen.has(name)) return { $ref: current.$ref };
    seen.add(name);
    if (!Object.hasOwn(schemas, name)) throw new Error(`schema 引用缺失：${name}`);
    current = { ...schemas[name], ...Object.fromEntries(Object.entries(current).filter(([k]) => k !== "$ref")) };
  }
  return current ?? {};
}
export function walkSchema(spec, { namespace = "opencode.main" } = {}) {
  const schemas = { ...spec.$defs, ...spec.components?.schemas };
  const info = spec.components ? resolveRef(schemas["Config.InfoEncoded"], schemas) : spec;
  if (!info?.properties) throw new Error("schema 中找不到配置 properties");
  function closure(node, seen = new Set()) {
    if (Array.isArray(node)) return node.map(n => closure(n, seen));
    if (!node || typeof node !== "object") return node;
    if (node.$ref) {
      if (seen.has(node.$ref)) return { $ref: node.$ref };
      return closure(resolveRef(node, schemas), new Set([...seen, node.$ref]));
    }
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, closure(v, seen)]));
  }
  const rows = [];
  function visit(pathSegments, node) {
    const resolved = closure(node);
    const key = pathSegments.join(namespace === "opencode.tui" ? "/" : ".");
    const id = `${namespace}:${key}`;
    rows.push({ id, key, pathSegments, schema: resolved, fingerprint: fingerprint(resolved) });
    const branches = [resolved, ...(resolved.anyOf ?? []), ...(resolved.oneOf ?? [])];
    const children = new Map();
    for (const branch of branches) for (const [name, child] of Object.entries(branch.properties ?? {})) {
      if (children.has(name)) children.set(name, { anyOf: [children.get(name), child] });
      else children.set(name, child);
    }
    for (const [name, child] of children) visit([...pathSegments, name], child);
  }
  for (const [key, node] of Object.entries(info.properties)) visit([key], node);
  if (new Set(rows.map(r => r.id)).size !== rows.length) throw new Error("schema duplicate ID");
  return rows;
}

export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value) ?? "undefined";
}

export function fingerprint(schemaNode) {
  return createHash("sha256").update(canonical(schemaNode)).digest("hex").slice(0, 16);
}

// 深合并文档列表（后者优先）。数组整体替换，对象递归合并。
export function mergeDocs(infos) {
  const merge = (a, b) => {
    if (Array.isArray(b)) return b;
    if (b && typeof b === "object" && a && typeof a === "object" && !Array.isArray(a)) {
      const out = { ...a };
      for (const [k, v] of Object.entries(b)) out[k] = merge(a[k], v);
      return out;
    }
    return b === undefined ? a : b;
  };
  return infos.reduce((acc, info) => merge(acc, info), {});
}

export function getPath(obj, path) {
  return (Array.isArray(path) ? path : path.split(".")).reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

// def 三种形态：{known, value} 精确默认 / {inert} 仅声明 / {behavioral: 描述} 内置行为默认。
// behavioral 键一经配置即视为对内置行为的修改。def 缺失由 dump 的覆盖门槛拦截，此处直接抛错。
export function triState(present, value, def) {
  if (!present) return "unset";
  if (def.inert) return "declared";
  if (def.unavailable) return null;
  if (def.behavioral) return "customized";
  if (!def.known) throw new Error("triState: def 形态未知");
  return valuesEqual(value, def.value) ? "default-explicit" : "customized";
}

// 父行（存在 key+"." 前缀后代的行）状态推导：
// - 有配置后代：customized > declared > 全显式默认（叶级默认值精确，以叶为准）
// - 后代全未配置：标量形态（如 warming: true），有自身 defaults 条目按自身比较，否则 default-explicit
// 调用方须先算完非父行，再按 key 深度从深到浅推导父行。
export function deriveParentState(present, value, def, descendantStates) {
  if (!present) return "unset";
  if (descendantStates.some((s) => s !== "unset")) {
    if (descendantStates.includes("customized")) return "customized";
    if (descendantStates.includes("declared")) return "declared";
    if (descendantStates.includes(null)) return null;
    return "default-explicit";
  }
  return def ? triState(true, value, def) : "default-explicit";
}

export function valuesEqual(a, b) {
  return canonical(a) === canonical(b);
}

const CREDENTIAL_KEY = /api[-_]?key|secret|token(?!s)|password|credential|authorization|cookie|private[-_]?key/i;
const SECRET_LITERAL = /\b(?:sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9_]{16,}|github_pat_[A-Za-z0-9_]{16,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)\b/g;
function safeURL(value) {
  try {
    const url = new URL(value);
    if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || url.username || url.password || url.hash || [...url.searchParams.keys()].some(k => CREDENTIAL_KEY.test(k))) return "<redacted>";
    return value;
  } catch { return "<redacted>"; }
}
export function redact(value, keyName = "") {
  if (CREDENTIAL_KEY.test(keyName)) return value === undefined || value === null || value === "" ? value : "<redacted>";
  if (typeof value === "string") return value.replace(/https?:\/\/[^\s"'<>]+/gi, safeURL)
    .replace(/(?:Authorization|Cookie|Set-Cookie)\s*:\s*[^\r\n"']+/gi, "<redacted>")
    .replace(/\bBearer\s+[^\s"']+/gi, "<redacted>")
    .replace(/\b(?:api[-_]?key|token|password|secret)\s*[=:]\s*[^\s"']+/gi, "<redacted>")
    .replace(SECRET_LITERAL, "<redacted>");
  if (Array.isArray(value)) return value.map(v => redact(v));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [redact(k), redact(v, k)]));
  return value;
}

// 完整性门槛：每行必须有非空 desc；缺则返回缺项清单（调用方决定抛错）
export function descGaps(rows, translations) {
  const gaps = [];
  for (const r of rows) {
    const id = r.id ?? r.key;
    const t = translations[id];
    if (!t) gaps.push(`${id} (整条缺失)`);
    else for (const field of ["label", "desc"]) if (typeof t[field] !== "string" || !t[field].trim()) gaps.push(`${id}.${field}`);
  }
  return gaps;
}
export function coverageGaps(snapshot, translations) {
  const rows = snapshot.settings ?? snapshot.fields ?? [];
  const ids = new Set(rows.map(r => r.id ?? r.key));
  const translationMissing = descGaps(rows, translations);
  const translationStale = Object.keys(translations).filter(k => !k.startsWith("_") && !ids.has(k));
  const groupMissing = [...new Set(rows.map(r => r.group).filter(Boolean))].filter(g => !translations._groups?.[g]);
  for (const [name, surface] of Object.entries(snapshot.surfaces ?? {})) {
    if (surface.tier !== 1) continue;
    for (const gap of descGaps(surface.items ?? [], translations._surfaces?.[name] ?? {})) translationMissing.push(`${name}:${gap.replace(/ \(整条缺失\)$/, "")}`);
    const current = new Set(surface.items.map(r => r.id));
    for (const id of Object.keys(translations._surfaces?.[name] ?? {})) if (!current.has(id)) translationStale.push(`${name}:${id}`);
  }
  return { translationMissing, translationStale, groupMissing };
}

// 快照 diff：added/removed/fingerprintChanged/defaultChanged/stateChanged
export function diffSnapshots(prev, fresh) {
  const prevBy = new Map((prev.settings ?? prev.fields ?? []).map((f) => [f.id ?? f.key, f]));
  const freshBy = new Map((fresh.settings ?? fresh.fields ?? []).map((f) => [f.id ?? f.key, f]));
  const added = [];
  const removed = [];
  const fingerprintChanged = [];
  const defaultChanged = [];
  const stateChanged = [];
  const evidenceChanged = [];
  for (const [key, f] of freshBy) {
    const p = prevBy.get(key);
    if (!p) {
      added.push(key);
      continue;
    }
    if (p.fingerprint !== f.fingerprint) fingerprintChanged.push(key);
    const semantics = (r) => ({ value: r.default ?? null, known: Boolean(r.defaultKnown), inert: Boolean(r.inert), behavioral: r.behavioral ?? null });
    if (!valuesEqual(semantics(p), semantics(f))) defaultChanged.push(key);
    if (!valuesEqual([p.defaultEvidence, p.defaultEvidenceSources], [f.defaultEvidence, f.defaultEvidenceSources])) evidenceChanged.push(key);
    if (p.state !== f.state || p.availability !== f.availability) stateChanged.push(key);
  }
  for (const key of prevBy.keys()) if (!freshBy.has(key)) removed.push(key);
  return {
    newVersion: fresh.version,
    previousVersion: prev.version ?? null,
    versionBumped: prev.version != null && prev.version !== fresh.version,
    counts: {
      freshKeys: freshBy.size,
      baselineKeys: prevBy.size,
      added: added.length,
      removed: removed.length,
      fingerprintChanged: fingerprintChanged.length,
      defaultChanged: defaultChanged.length,
      stateChanged: stateChanged.length,
      evidenceChanged: evidenceChanged.length,
    },
    added: added.sort(),
    removed: removed.sort(),
    fingerprintChanged: fingerprintChanged.sort(),
    defaultChanged: defaultChanged.sort(),
    stateChanged: stateChanged.sort(),
    evidenceChanged: evidenceChanged.sort(),
    surfaces: Object.fromEntries([...new Set([...Object.keys(prev.surfaces ?? {}), ...Object.keys(fresh.surfaces ?? {})])].map(name => [name, diffSnapshots({version:prev.version,fields:prev.surfaces?.[name]?.items??[]},{version:fresh.version,fields:fresh.surfaces?.[name]?.items??[]})])),
  };
}

export function validateAssets(defaults, evidence, version, cliVersion = version) {
  if (version !== cliVersion) throw new Error("CLI 与后台服务版本不一致");
  if (evidence.version !== version) throw new Error("默认值取证版本不匹配，请运行 review-evidence 并审核资产");
  if (evidence.repository !== "anomalyco/opencode") throw new Error("取证仓库无效");
  for (const [path, source] of Object.entries(evidence.sources ?? {})) {
    if (!path || path.startsWith("/") || path.split("/").includes("..") || !/^[a-f0-9]{64}$/.test(source.sha256 ?? ""))
      throw new Error(`源码证据无效：${path}`);
  }
  for (const [key, def] of Object.entries(defaults)) {
    if (!def || typeof def !== "object" || Array.isArray(def)) throw new Error(`默认值条目无效：${key}`);
    const shapes = [Object.hasOwn(def, "known"), Object.hasOwn(def, "inert"), Object.hasOwn(def, "behavioral"), Object.hasOwn(def, "unavailable")];
    if (shapes.filter(Boolean).length !== 1 || (shapes[0] && (def.known !== true || !Object.hasOwn(def, "value"))) ||
        (shapes[1] && def.inert !== true) || (shapes[2] && (typeof def.behavioral !== "string" || !def.behavioral.trim())) ||
        (shapes[3] && (typeof def.unavailable !== "string" || !def.unavailable.trim())))
      throw new Error(`默认值形态无效：${key}`);
    if (typeof def.evidence !== "string" || !def.evidence.trim()) throw new Error(`默认值证据缺失：${key}`);
    const paths = evidence.keys?.[key];
    if (!Array.isArray(paths) || !paths.length || paths.some((path) => !Object.hasOwn(evidence.sources ?? {}, path)))
      throw new Error(`源码证据关联缺失：${key}`);
  }
}

// dump 与隔离样本共用同一路径，任何校验失败都发生在产物写入之前。
export function buildRows(spec, docs, defaults, translations, evidence, version, cliVersion = version, options = {}) {
  validateAssets(defaults, evidence, version, cliVersion);
  const schemaRows = walkSchema(spec, options);
  const descendant = (p, r) => r.pathSegments.length > p.pathSegments.length && p.pathSegments.every((s, i) => r.pathSegments[i] === s);
  const isParent = p => schemaRows.some(r => descendant(p, r));
  const missing = schemaRows.filter(r => !isParent(r) && !Object.hasOwn(defaults, r.id)).map(r => r.id);
  if (missing.length) throw new Error(`defaults.json 覆盖不全：${missing.join(", ")}`);
  const gaps = descGaps(schemaRows, translations);
  if (gaps.length) throw new Error(`translations.json 覆盖不全：${gaps.join(", ")}`);
  const documents = docs.filter(d => d.type === "document" && d.info);
  const merged = mergeDocs(documents.map(d => d.info));
  const rows = schemaRows.map(r => {
    const raw = getPath(merged, r.pathSegments), present = raw !== undefined, def = defaults[r.id], parent = isParent(r);
    const sourcePaths = evidence.keys[r.id] ?? [];
    return { ...r, parent, group: r.pathSegments[0], configured: present,
      state: parent ? null : triState(present, raw, def), stateReason: def?.unavailable ? "unknown" : null,
      availability: def?.availability ?? (def?.inert ? "declared-only" : def?.unavailable ? "unknown" : "consumed"),
      configuredValue: present ? redact(raw, r.pathSegments.at(-1)) : null,
      default: def?.known ? redact(def.value, r.pathSegments.at(-1)) : null,
      defaultKnown: Boolean(def?.known), inert: Boolean(def?.inert), behavioral: def?.behavioral ?? null,
      defaultUnavailable: def?.unavailable ?? null,
      runtimeValue: { kind: "unavailable", reason: "配置文档不是会话最终运行值" },
      defaultEvidence: def?.evidence ?? null, reviewedVersion: version,
      defaultEvidenceSources: sourcePaths.map(path => ({ path, sha256: evidence.sources[path].sha256 })),
      sources: documents.filter(d => getPath(d.info, r.pathSegments) !== undefined).map(d => d.path ?? "(inline)"),
      label: translations[r.id].label, desc: translations[r.id].desc };
  });
  for (const p of rows.filter(r => r.parent).sort((a, b) => b.pathSegments.length - a.pathSegments.length))
    p.state = deriveParentState(p.configured, getPath(merged, p.pathSegments), defaults[p.id], rows.filter(r => descendant(p, r)).map(r => r.state));
  return rows;
}
