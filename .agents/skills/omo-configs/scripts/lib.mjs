import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, unlinkSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const ASSET_DIR = process.env.OMO_CONFIG_ASSETS || join(import.meta.dirname, '..');
export const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
export const assets = name => readJson(join(ASSET_DIR, name + '.json'));
export const isRecord = v => v !== null && typeof v === 'object' && !Array.isArray(v);
export const settingId = (namespace, segments) => namespace + ':' + segments.map(s => String(s).replaceAll('~', '~0').replaceAll('/', '~1')).join('/');
export function getPath(value, segments) { for (const key of segments) { if (!isRecord(value) || !Object.hasOwn(value, key)) return undefined; value = value[key]; } return value; }
export function hasPath(value, segments) { for (const key of segments) { if (!isRecord(value) || !Object.hasOwn(value, key)) return false; value = value[key]; } return true; }
export function canonical(value) { if (Array.isArray(value)) return value.map(canonical); if (isRecord(value)) return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])])); return value; }
export const fingerprint = value => sha256(JSON.stringify(canonical(value)));
export const sha256 = value => createHash('sha256').update(value).digest('hex');
export const equal = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
const SECRET_KEY = /(?:api[-_]?key|secret|password|passwd|credential|cookie|authorization|access[-_]?token|refresh[-_]?token|auth[-_]?token|private[-_]?key|client[-_]?key)/i;
const SECRET_LITERAL = /(?:\b(?:sk|ghp|gho|github_pat|xox[baprs])[-_][A-Za-z0-9_-]{16,}|\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+|\bBearer\s+\S+|\b(?:token|password|api[-_]?key|cookie|authorization)\s*[=:]\s*[^\s,;]+|--(?:api[-_]?key|password|token|cookie)(?:\s+|=)[^\s,;]+|-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----)/i;
export function credentialLiterals(value) {
  const secrets = new Set();
  function visit(value, sensitive = false) {
    if (Array.isArray(value)) for (const v of value) visit(v, sensitive);
    else if (isRecord(value)) for (const [key, v] of Object.entries(value)) visit(v, sensitive || (!key.includes(':') && (SECRET_KEY.test(key) || /^(?:auth|token)$/i.test(key))));
    else if (sensitive && typeof value === 'string' && value) secrets.add(value);
  }
  visit(value);
  return [...secrets];
}
export function redact(value, key = '', knownSecrets = []) {
  if (!key.includes(':') && (SECRET_KEY.test(key) || /^(?:auth|token)$/i.test(key))) return '<redacted>';
  if (Array.isArray(value)) return value.map(v => redact(v, '', knownSecrets));
  if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redact(v, k, knownSecrets)]));
  if (typeof value !== 'string') return value;
  if (knownSecrets.some(secret => typeof secret === 'string' && secret && value.includes(secret))) return '<redacted>';
  if (SECRET_LITERAL.test(value)) return '<redacted>';
  return value.replace(/\b[A-Za-z][A-Za-z0-9+.-]*:\/\/[^\s<>"']+/gi, raw => {
    try {
      const url = new URL(raw);
      if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname.toLowerCase()) || url.username || url.password) return '<redacted>';
      if (url.hash || [...url.searchParams.keys()].some(k => SECRET_KEY.test(k) || /^(?:auth|token|key|code)$/i.test(k))) return '<redacted>';
      return raw;
    } catch { return '<redacted>'; }
  });
}
export function classify(configured, value, defaultValue, availability) {
  if (!configured) return 'unset';
  if (availability === 'inactive' || availability === 'declared-only') return 'declared';
  if (!defaultValue || defaultValue.kind !== 'exact' || availability === 'unknown') return null;
  return equal(value, defaultValue.value) ? 'default-explicit' : 'customized';
}
export function schemaRows(namespace, schema, config, defaults, evidence, availability = 'consumed') {
  const rows = [];
  function visit(node, segments) {
    const id = settingId(namespace, segments), configured = hasPath(config, segments), value = getPath(config, segments);
    const reviewed = defaults[id] ?? { kind: 'unavailable', reason: '未审核此键的默认语义', reviewedVersion: null, evidence: [] };
    const state = classify(configured, value, reviewed, availability);
    rows.push({ id, namespace, key: segments.join('.'), pathSegments: segments, group: namespace + ':' + segments[0], schema: node, fingerprint: fingerprint(node), configured, ...(configured ? { configuredValue: redact(value, segments.at(-1)) } : {}), default: reviewed, state, ...(state === null ? { stateReason: 'unknown' } : {}), availability, runtimeValue: { kind: 'unavailable', reason: availability === 'inactive' ? '宿主 V2 插件仅通知，不消费此配置' : '只读配置盘点，未运行 agent' }, evidence: evidence[id] ?? [] });
    if (node.type === 'object' && node.properties) for (const [key, child] of Object.entries(node.properties)) visit(child, [...segments, key]);
  }
  for (const [key, node] of Object.entries(schema.properties ?? {})) visit(node, [key]);
  return rows;
}
export function translationGaps(snapshot, translations) {
  const expected = new Set(), missingTranslations = [], missingGroups = [];
  for (const row of snapshot.settings ?? []) {
    expected.add(row.id); const t = translations[row.id];
    if (!t?.label?.trim() || !t?.desc?.trim()) missingTranslations.push(row.id);
    if (row.group && !translations._groups?.[row.group] && !translations._groups?.[row.namespace]) missingGroups.push(row.group);
  }
  const staleTranslations = Object.keys(translations).filter(k => !k.startsWith('_') && !expected.has(k));
  for (const [name, surface] of Object.entries(snapshot.surfaces ?? {})) {
    if (surface.tier !== 1 || surface.status !== 'ok') continue;
    const ids = new Set(surface.items.map(i => i.id));
    for (const id of ids) { const t = translations._surfaces?.[name]?.[id]; if (!t?.label?.trim() || !t?.desc?.trim()) missingTranslations.push(name + ':' + id); }
    for (const id of Object.keys(translations._surfaces?.[name] ?? {})) if (!ids.has(id)) staleTranslations.push(name + ':' + id);
  }
  return { missingTranslations, staleTranslations, missingGroups: [...new Set(missingGroups)] };
}
function diffItems(previous = [], next = []) {
  const old = new Map(previous.map(v => [v.id, v])), current = new Map(next.map(v => [v.id, v]));
  const result = { added: [...current.keys()].filter(k => !old.has(k)), removed: [...old.keys()].filter(k => !current.has(k)) };
  const comparableDefault = value => value == null ? value : Object.fromEntries(['kind', 'value', 'text', 'reason', 'note'].filter(key => Object.hasOwn(value, key)).map(key => [key, value[key]]));
  for (const [label, field] of [['fingerprintChanged', 'fingerprint'], ['defaultChanged', 'default'], ['evidenceChanged', 'evidence'], ['stateChanged', 'state'], ['availabilityChanged', 'availability']]) result[label] = [...current].filter(([id, item]) => old.has(id) && !equal(field === 'default' ? comparableDefault(old.get(id)[field]) : old.get(id)[field], field === 'default' ? comparableDefault(item[field]) : item[field])).map(([id]) => id);
  return result;
}
export function diffSnapshots(previous, next) {
  if (!previous) return { baselineKind: 'none', versionBumped: false, message: '无旧基线，不能判断升级变化', settings: null, surfaces: null };
  if (previous.versions == null || Object.values(previous.versions).every(value => value == null)) return { baselineKind: 'unversioned', versionBumped: false, message: '旧基线缺少版本信息，不能判断升级变化', settings: null, surfaces: null };
  const same = equal(previous.versions, next.versions);
  return { baselineKind: same ? 'same-version' : 'different-version', versionBumped: !same, message: same ? '同版基线：仅表示采集/配置差异，不是升级差异' : '不同版本基线：逐项比较', settings: diffItems(previous.settings, next.settings), surfaces: Object.fromEntries([...new Set([...Object.keys(previous.surfaces ?? {}), ...Object.keys(next.surfaces ?? {})])].map(name => [name, { ...diffItems(previous.surfaces?.[name]?.items, next.surfaces?.[name]?.items), statusChanged: previous.surfaces?.[name]?.status !== next.surfaces?.[name]?.status }])) };
}
export function assertSnapshot(snapshot) {
  const ids = new Set();
  for (const row of snapshot.settings ?? []) {
    if (ids.has(row.id)) throw new Error('Duplicate setting ID: ' + row.id);
    ids.add(row.id);
    if (row.availability === 'inactive' && row.runtimeValue?.kind !== 'unavailable') throw new Error('Inactive configuration cannot have runtime values');
  }
  for (const [name, s] of Object.entries(snapshot.surfaces ?? {})) {
    if (!['ok', 'unavailable', 'unsupported'].includes(s.status)) throw new Error('Invalid surface status: ' + name);
    const surfaceIds = s.items.map(i => i.id); if (new Set(surfaceIds).size !== surfaceIds.length) throw new Error('Duplicate surface IDs: ' + name);
  }
}
export function atomicWrite(path, text) {
  mkdirSync(dirname(path), { recursive: true }); const temp = path + '.' + randomBytes(6).toString('hex') + '.tmp';
  try { writeFileSync(temp, text, { mode: 0o600, flag: 'wx' }); renameSync(temp, path); } finally { try { unlinkSync(temp); } catch (e) { if (e.code !== 'ENOENT') throw e; } }
}
export function parseJsonc(text) {
  let result = '', quote = false, escape = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1];
    if (quote) { result += c; if (escape) escape = false; else if (c === '\\') escape = true; else if (c === '"') quote = false; }
    else if (c === '"') { quote = true; result += c; }
    else if (c === '/' && n === '/') { while (i < text.length && text[i] !== '\n') i++; result += '\n'; }
    else if (c === '/' && n === '*') { i += 2; while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++; if (i >= text.length) throw new Error('Unterminated JSONC comment'); i++; result += ' '; }
    else result += c;
  }
  let clean = '', inString = false; escape = false;
  for (let i = 0; i < result.length; i++) {
    const c = result[i];
    if (inString) { clean += c; if (escape) escape = false; else if (c === '\\') escape = true; else if (c === '"') inString = false; }
    else if (c === '"') { inString = true; clean += c; }
    else if (c !== ',' || !/^\s*[}\]]/.test(result.slice(i + 1))) clean += c;
  }
  const value = JSON.parse(clean); if (!isRecord(value)) throw new Error('Configuration root must be an object'); return value;
}
