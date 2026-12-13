import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { parseJsonc, isRecord, sha256, fingerprint, redact, credentialLiterals } from '../lib.mjs';
import { schemaFromSource, staticReader, declaration, balancedEnd, commandMetadata } from '../source-parser.mjs';
import { mergeSettings, senpiRoot } from './senpi.mjs';

export const packageRoot = name => join(process.env.BUN_INSTALL || join(homedir(), '.bun'), 'install/global/node_modules', name);
const CONTROL = new Set(['$schema', 'profiles', '_migrations', 'legacy_migrations', '[opencode]', '[native]', '[senpi]', '[codex]']);
const ALIASES = { 'deep-low': 'deep', 'deep-high': 'deep' };
export function canonicalize(value, diagnostics = [], path = []) {
  if (Array.isArray(value)) return value.map((v, i) => canonicalize(v, diagnostics, [...path, String(i)]));
  if (!isRecord(value)) return value;
  const result = {};
  for (const [key, v] of Object.entries(value)) {
    if (['__proto__', 'constructor', 'prototype'].includes(key)) continue;
    if (key === 'categories' && isRecord(v)) {
      const categories = {};
      for (const [name, definition] of Object.entries(v)) {
        const canonical = ALIASES[name] || name, dropped = name !== canonical && (Object.hasOwn(v, canonical) || Object.hasOwn(categories, canonical));
        if (canonical !== name) diagnostics.push({ kind: 'deprecated-category', path: [...path, key, name].join('.'), legacy: name, canonical, dropped });
        if (!dropped) categories[canonical] = canonicalize(definition, diagnostics, [...path, key, canonical]);
      }
      result[key] = categories;
    } else if (key === 'category' && typeof v === 'string' && ALIASES[v]) { result[key] = ALIASES[v]; diagnostics.push({ kind: 'deprecated-category', path: [...path, key].join('.'), legacy: v, canonical: ALIASES[v], dropped: false }); }
    else if (key === '[senpi]') { const dropped = Object.hasOwn(value, '[native]'); diagnostics.push({ kind: 'deprecated-harness', path: [...path, key].join('.'), legacy: key, canonical: '[native]', dropped }); if (!dropped) result['[native]'] = canonicalize(v, diagnostics, [...path, '[native]']); }
    else result[key] = canonicalize(v, diagnostics, [...path, key]);
  }
  return result;
}
const baseOf = document => Object.fromEntries(Object.entries(document).filter(([key]) => !CONTROL.has(key)));
export function resolveView(layers, harness = 'native', profile) {
  const diagnostics = [], documents = layers.map(layer => canonicalize(layer.config ?? layer, diagnostics));
  const merged = documents.reduce(mergeSettings, {}), selected = profile && merged.profiles?.[profile];
  if (profile && !isRecord(selected)) diagnostics.push({ kind: 'profile', message: 'Requested profile does not exist; using base', profile });
  const views = [baseOf(merged), merged['[' + harness + ']'] ?? {}, ...(isRecord(selected) ? [baseOf(selected), selected['[' + harness + ']'] ?? {}] : [])];
  const config = views.reduce(mergeSettings, {});
  const contributing = documents.flatMap(d => [baseOf(d), d['[' + harness + ']'] ?? {}, ...(profile && isRecord(d.profiles?.[profile]) ? [baseOf(d.profiles[profile]), d.profiles[profile]['[' + harness + ']'] ?? {}] : [])]);
  for (const key of ['disabled_skills', 'enabled_skills', 'exclude_models']) {
    const lists = contributing.filter(d => Array.isArray(d[key])).map(d => d[key].filter(item => typeof item === 'string').map(item => item.trim()).filter(Boolean));
    if (lists.length) config[key] = key === 'enabled_skills' ? [...new Set(lists[0])].filter(item => lists.every(list => list.includes(item))) : [...new Set(lists.flat())];
  }
  return { config, diagnostics, merged, ...(selected ? { profile } : {}) };
}
export function loadConfig({ home = homedir(), cwd = process.cwd(), omoHome = process.env.OMO_HOME || join(home, '.omo'), profile = process.env.OMO_PROFILE || process.env.OCX_PROFILE || /(?:^|[\\/])profiles[\\/]([^\\/]+)[\\/]?$/.exec(process.env.OPENCODE_CONFIG_DIR || '')?.[1] } = {}) {
  profile ||= undefined;
  const layers = [], sources = [], diagnostics = [];
  const read = (directory, scope) => {
    if (!existsSync(directory)) return;
    if (scope === 'project' && lstatSync(directory).isSymbolicLink()) { diagnostics.push({ kind: 'project-symlink', path: directory }); return; }
    let path;
    for (const name of ['omo.jsonc', 'omo.json']) {
      const candidate = join(directory, name);
      if (scope === 'project') {
        let stat; try { stat = lstatSync(candidate); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
        if (stat.isSymbolicLink()) { diagnostics.push({ kind: 'project-symlink', path: candidate }); continue; }
      } else if (!existsSync(candidate)) continue;
      path = candidate; break;
    }
    if (!path) return;
    const source = { id: 'omo:' + scope + ':' + sources.length, path, scope, trusted: scope === 'global', symlink: lstatSync(path).isSymbolicLink(), loaded: false }; sources.push(source);
    try { const text = readFileSync(path, 'utf8'); const config = parseJsonc(text.replace(/^\uFEFF/, '')); source.contentHash = sha256(text); source.loaded = true; layers.push({ config, source }); }
    catch { diagnostics.push({ kind: 'parse', path, message: 'OMO JSONC could not be parsed; source skipped' }); }
  };
  read(omoHome, 'global');
  const ancestors = []; let cursor = existsSync(cwd) ? realpathSync(cwd) : resolve(cwd);
  while (true) { ancestors.unshift(cursor); if (cursor === resolve(home) || dirname(cursor) === cursor) break; cursor = dirname(cursor); }
  for (const directory of ancestors) { const configDir = join(directory, '.omo'); if (resolve(configDir) !== resolve(omoHome)) read(configDir, 'project'); }
  const native = resolveView(layers, 'native', profile), opencode = resolveView(layers, 'opencode', profile);
  const result = { sources, diagnostics: [...diagnostics, ...native.diagnostics], native: redact(native.config, '', credentialLiterals(native.config)), opencode: redact(opencode.config, '', credentialLiterals(opencode.config)), merged: redact(native.merged, '', credentialLiterals(native.merged)), profile };
  Object.defineProperty(result, 'layers', { value: layers });
  return result;
}
export function collectCliHelp({ root, engineRoot = senpiRoot() ? dirname(senpiRoot()) : undefined, cacheDir = join(import.meta.dirname, '../../cache') } = {}) {
  if (!engineRoot || !existsSync(join(engineRoot, 'package.json'))) return { cliCommands: { tier: 2, status: 'unavailable', items: [], reason: 'Engine CLI is unavailable' }, internalTools: [] };
  mkdirSync(cacheDir, { recursive: true });
  const sandbox = mkdtempSync(join(cacheDir, 'help-'));
  try {
    const env = { PATH: process.env.PATH || '', HOME: sandbox, USERPROFILE: sandbox, XDG_CONFIG_HOME: join(sandbox, 'config'), XDG_CACHE_HOME: join(sandbox, 'cache'), BUN_INSTALL: join(sandbox, 'bun'), OMO_HOME: join(sandbox, '.omo'), OMO_AGENT_DIR: join(sandbox, 'agent'), OMO_CODING_AGENT_DIR: join(sandbox, 'agent'), SENPI_CODING_AGENT_DIR: join(sandbox, 'agent'), PI_CODING_AGENT_DIR: join(sandbox, 'agent'), PI_OFFLINE: '1', PI_TELEMETRY: '0', PI_DISABLE_SHARE: '1', OMO_RUNTIME: 'bun', NO_COLOR: '1' };
    const pkg = JSON.parse(readFileSync(join(engineRoot, 'package.json'), 'utf8'));
    const binary = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.senpi ?? pkg.bin?.pi;
    if (!binary) return { cliCommands: { tier: 2, status: 'unavailable', items: [], reason: 'Engine CLI entrypoint is undeclared' }, internalTools: [] };
    const jobs = [{ entry: join(engineRoot, binary), args: ['--help', '--no-extensions', '--offline'], family: null }];
    const productEntry = join(root, 'bin/omo.js');
    if (existsSync(productEntry)) for (const family of ['host', 'daemon']) jobs.push({ entry: productEntry, args: [family, '--help'], family });
    const commands = new Map(), internalTools = [], failures = [];
    for (const job of jobs) {
      const answer = spawnSync(process.execPath, [job.entry, ...job.args], { encoding: 'utf8', timeout: 10000, cwd: sandbox, env });
      if (answer.status !== 0) { failures.push(job.family || 'engine'); continue; }
      if (job.family) {
        const family = job.family;
        commands.set('omo.cli:' + family, { id: 'omo.cli:' + family, name: family, origin: 'omo:--help', harness: 'cli', availability: 'declared-only', fingerprint: sha256(answer.stdout) });
        for (const match of answer.stdout.matchAll(/^  ([a-z][a-z0-9-]*)\s+([^\n]*)$/gm)) {
          const name = family + '/' + match[1];
          commands.set('omo.cli:' + name, { id: 'omo.cli:' + name, name, synopsis: match[0].trim(), origin: 'omo:' + family + ' --help', harness: 'cli', availability: 'declared-only', fingerprint: sha256(match[0].trim()) });
        }
      } else {
        const commandBlock = answer.stdout.split(/\r?\nOptions:/)[0];
        for (const match of commandBlock.matchAll(/^[ \t]*(?:[Oo][Mm][Oo]|senpi|pi)[ \t]+([a-z][a-z0-9-]*)(?:[ \t]+[^\r\n]*)?\r?$/gm)) commands.set('omo.cli:' + match[1], { id: 'omo.cli:' + match[1], name: match[1], synopsis: match[0].trim(), origin: 'senpi:--help', harness: 'cli', availability: 'declared-only', fingerprint: sha256(match[0].trim()) });
        const tools = answer.stdout.split('Built-in Tool Names:')[1]?.split(/\r?\n\S/)[0] || '';
        for (const match of tools.matchAll(/^\s+([a-z][a-z0-9_-]*)\s+-\s+([^\n]*)$/gm)) internalTools.push({ id: 'senpi:' + match[1], name: match[1], description: match[2], origin: 'senpi:--help', harness: 'native', availability: 'declared-only', fingerprint: sha256(match[0].trim()) });
      }
    }
    return { cliCommands: { tier: 2, status: commands.size && !failures.length ? 'ok' : 'unavailable', items: [...commands.values()], ...(failures.length ? { reason: 'Help unavailable: ' + failures.join(', ') } : {}), isolation: 'temporary HOME, agent dir, cache and offline engine; no root OMO launch' }, internalTools };
  } finally { rmSync(sandbox, { recursive: true, force: true }); }
}
export function collectOmo({ root = process.env.OMO_SRC || packageRoot('omo-ai'), schemaRoot = process.env.OMO_SCHEMA_SRC || packageRoot('oh-my-opencode'), home = homedir(), cwd, omoHome, profile }) {
  const loaded = loadConfig({ home, cwd, omoHome, profile });
  const schemaPath = join(schemaRoot, 'dist/index.js');
  if (!existsSync(schemaPath)) return { status: 'unavailable', reason: 'OMO installed schema bundle is unavailable', ...loaded };
  const text = readFileSync(schemaPath, 'utf8'), schema = schemaFromSource(text, 'OmoTypedHarnessConfigSchema'), defaultSchema = schemaFromSource(text, 'OmoConfigSchema');
  const sourceFiles = [{ path: schemaPath, sha256: sha256(text) }], surfaces = {};
  const registrations = { slashCommands: new Map(), internalTools: new Map() };
  const extensionDir = join(root, 'plugin/extensions');
  if (existsSync(extensionDir)) for (const name of readdirSync(extensionDir).filter(n => n.endsWith('.js'))) {
    const path = join(extensionDir, name), source = readFileSync(path, 'utf8');
    const fileHash = sha256(source), reader = staticReader(source);
    for (const match of source.matchAll(/\bname:((?:"[^"\\]*(?:\\.[^"\\]*)*"|[A-Za-z_$][\w$]*)),label:/g)) {
      const toolName = reader.read(match[1]);
      if (typeof toolName !== 'string') continue;
      const id = 'omo.native:' + toolName;
      registrations.internalTools.set(id, { id, name: toolName, origin: 'omo:extension:' + name.replace(/\.js$/, ''), harness: 'native', availability: 'declared-only', conditions: 'Static tool definition; extension enablement and session exposure are not observed', fingerprint: sha256(toolName + ':' + fileHash), evidence: [{ path, sha256: fileHash, role: 'registration' }] });
    }
    for (const [surface, pattern] of [['slashCommands', /\.registerCommand\(\s*["']([^"']+)["']/g], ['internalTools', /\.registerTool\s*\(\s*\{\s*name\s*:\s*["']([^"']+)["']/g]]) {
      let found; while ((found = pattern.exec(source))) { const id = 'omo.native:' + found[1]; const start = source.indexOf('{', found.index), end = start >= 0 ? balancedEnd(source, start) : found.index + found[0].length; const raw = source.slice(found.index, end + 1); const description = surface === 'internalTools' ? /description\s*:\s*["']([^"']+)["']/.exec(raw)?.[1] : undefined; const metadata = surface === 'slashCommands' ? commandMetadata(source.slice(start, end + 1)) : (description ? { description } : {}); registrations[surface].set(id, { id, name: found[1], ...metadata, origin: 'omo:extension:' + name.replace('.js', ''), harness: 'native', availability: 'declared-only', fingerprint: sha256(raw), evidence: [{ path, sha256: fileHash, role: 'registration' }] }); }
    }
  }
  for (const [name, map] of Object.entries(registrations)) surfaces[name] = { tier: name === 'slashCommands' ? 1 : 2, status: existsSync(extensionDir) ? 'ok' : 'unavailable', items: [...map.values()] };
  surfaces.internalTools.scope = 'installed-static-definitions';
  surfaces.internalTools.dynamicExposure = 'unavailable-until-session';
  const rosterPath = join(root, 'plugin/runtime/category-coverage/index.js');
  if (existsSync(rosterPath)) {
    const source = readFileSync(rosterPath, 'utf8'), reader = staticReader(source), evidence = [{ path: rosterPath, sha256: sha256(source), role: 'registration' }]; sourceFiles.push(...evidence);
    const agents = reader.resolve('BUILTIN_AGENT_DEFAULTS');
    const categories = [...source.matchAll(/(?:var\s+|,)([A-Z_]+_CATEGORIES)\s*=/g)].flatMap(m => reader.resolve(m[1]) ?? []);
    const item = d => ({ id: 'omo.native:' + d.name, name: d.name, description: d.description, origin: 'omo:native-builtin', harness: 'native', availability: 'declared-only', fingerprint: fingerprint({ name: d.name, description: d.description, config: d.config, tools: d.tools, categories: d.categories }), evidence });
    surfaces.agents = { tier: 1, status: Array.isArray(agents) ? 'ok' : 'unavailable', items: Array.isArray(agents) ? agents.map(item) : [], ...(Array.isArray(agents) ? {} : { reason: 'BUILTIN_AGENT_DEFAULTS cannot be statically resolved' }) };
    surfaces.categories = { tier: 1, status: categories.length ? 'ok' : 'unavailable', items: [...new Map(categories.map(d => [d.name, item(d)])).values()] };
  } else { for (const name of ['agents', 'categories']) surfaces[name] = { tier: 1, status: 'unavailable', items: [], reason: 'Native builtin registry not installed' }; }
  const keywordSchema = staticReader(text).resolve('KeywordTypeSchema');
  surfaces.keywords = { tier: 1, status: keywordSchema?.enum?.length ? 'ok' : 'unavailable', items: (keywordSchema?.enum ?? []).map(name => ({ id: 'omo.native:' + name, name, origin: 'omo:keyword_detector', harness: 'native', availability: 'declared-only', fingerprint: fingerprint({ name, schema: schema.properties.keyword_detector }), evidence: sourceFiles.slice(0, 1) })) };
  const help = collectCliHelp({ root }); surfaces.cliCommands = help.cliCommands; for (const item of help.internalTools) registrations.internalTools.set(item.id, item); surfaces.internalTools.items = [...registrations.internalTools.values()];
  const pkg = join(root, 'package.json');
  return { ...loaded, status: loaded.diagnostics.some(d => d.kind === 'parse') ? 'unavailable' : 'ok', version: existsSync(pkg) ? JSON.parse(readFileSync(pkg, 'utf8')).version : 'fixture', schema, defaultSchema, sourceFiles, surfaces };
}
