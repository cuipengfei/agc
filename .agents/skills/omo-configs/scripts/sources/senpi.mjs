import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { parseJsonc, isRecord, sha256, fingerprint, redact, credentialLiterals } from '../lib.mjs';
import { balancedEnd, splitTop, staticReader, commandMetadata } from '../source-parser.mjs';

export function senpiRoot() {
  const candidate = process.env.SENPI_SRC || join(process.env.BUN_INSTALL || join(homedir(), '.bun'), 'install/global/node_modules/@code-yeongyu/senpi/dist');
  return existsSync(join(candidate, 'core/settings-manager.d.ts')) ? candidate : null;
}
export function typeSchema(corpus, root = 'Settings', onDeclaration = () => {}) {
  const cache = new Map(), pending = new Set();
  function named(name) {
    if (cache.has(name)) return cache.get(name);
    if (pending.has(name)) return { type: 'unknown', reference: name };
    pending.add(name);
    const found = new RegExp('(?:export\\s+)?(?:declare\\s+)?interface\\s+' + name + '\\s*(?:extends[^\\{]+)?\\{').exec(corpus);
    let node;
    if (found) { onDeclaration(found.index); const start = found.index + found[0].length - 1; node = object(corpus.slice(start + 1, balancedEnd(corpus, start))); }
    else {
      const alias = new RegExp('(?:export\\s+)?type\\s+' + name + '\\s*=\\s*').exec(corpus);
      if (alias) {
        onDeclaration(alias.index);
        const start = alias.index + alias[0].length;
        let end = start;
        while (end < corpus.length && corpus[end] !== ';') {
          const char = corpus[end];
          if (char === '"' || char === "'") {
            end++;
            while (end < corpus.length) {
              if (corpus[end] === '\\') { end += 2; continue; }
              if (corpus[end++] === char) break;
            }
          } else if (char === '(' || char === '[' || char === '{') end = balancedEnd(corpus, end) + 1;
          else end++;
        }
        node = type(corpus.slice(start, end));
      } else node = { type: 'unknown', reference: name };
    }
    pending.delete(name); cache.set(name, node); return node;
  }
  function object(text) {
    const properties = {};
    for (const part of splitTop(text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''), ';')) {
      const match = /^(?:readonly\s+)?([\w$]+|"[^"]+"|'[^']+')\s*(\?)?\s*:\s*([\s\S]+)$/.exec(part);
      if (match) properties[match[1].replace(/^["']|["']$/g, '')] = { ...type(match[3]), optional: !!match[2] };
    }
    return { type: 'object', properties };
  }
  function type(raw) {
    const text = raw.trim();
    const union = splitTop(text, '|');
    if (union.length > 1) { if (union.every(v => /^".*"$|^'.*'$|^-?\d+$|^(?:true|false)$/.test(v))) return { type: /^-?\d+$/.test(union[0]) ? 'number' : /^(?:true|false)$/.test(union[0]) ? 'boolean' : 'string', enum: union.map(v => /^'/.test(v) ? v.slice(1, -1) : JSON.parse(v)) }; return { type: 'union', anyOf: union.map(type) }; }
    const intersection = splitTop(text, '&'); if (intersection.length > 1) { const nodes = intersection.map(type); return { type: 'object', properties: Object.assign({}, ...nodes.map(n => n.properties ?? {})), allOf: nodes }; }
    if (text.startsWith('{')) return object(text.slice(1, balancedEnd(text, 0)));
    if (text.endsWith('[]')) return { type: 'array', items: type(text.slice(0, -2)) };
    if (/^Record\s*</.test(text)) return { type: 'object', record: true, additionalProperties: type(text.slice(text.indexOf(',') + 1, text.lastIndexOf('>'))) };
    if (/^(?:string|number|boolean|unknown|any)$/.test(text)) return { type: text };
    if (/^["']/.test(text)) return { type: 'string', const: text.slice(1, -1) };
    return /^[A-Za-z_$][\w$]*$/.test(text) ? named(text) : { type: 'unknown', declaration: text };
  }
  const result = named(root); if (!Object.keys(result.properties ?? {}).length) throw new Error('Senpi Settings schema unavailable'); return result;
}
export function collectSenpi({ root = senpiRoot(), agentDir, cwd, home = homedir() }) {
  if (!root) return { status: 'unavailable', reason: 'Senpi declaration/bundle not installed' };
  const core = join(root, 'core');
  const declarationFiles = readdirSync(core).filter(n => n.endsWith('.d.ts'));
  const declarationOffsets = [];
  let corpus = '';
  for (const name of declarationFiles) {
    if (declarationOffsets.length) corpus += '\n';
    const start = corpus.length;
    corpus += readFileSync(join(core, name), 'utf8');
    declarationOffsets.push({ name, start, end: corpus.length });
  }
  const declarationDependencies = new Set();
  const schema = typeSchema(corpus, 'Settings', index => {
    const file = declarationOffsets.find(({ start, end }) => index >= start && index < end);
    if (file) declarationDependencies.add(file.name);
  });
  const bundle = join(root, 'bundle');
  const files = existsSync(join(bundle, 'chunks')) ? readdirSync(join(bundle, 'chunks')).filter(n => n.endsWith('.js')).map(n => join(bundle, 'chunks', n)) : existsSync(join(bundle, 'index.js')) ? [join(bundle, 'index.js')] : existsSync(join(core, 'settings-manager.js')) ? [join(core, 'settings-manager.js')] : [];
  const selected = [], texts = [], extensionCommands = new Map();
  for (const path of files) {
    const text = readFileSync(path, 'utf8');
    const registrations = [...text.matchAll(/\.registerCommand\s*\(\s*(?:"([^"\\]*)"|'([^'\\]*)')\s*,\s*\{/g)];
    const isSelected = /(?:SettingsManager=|BUILTIN_SLASH_COMMANDS\s*=|KEYBINDINGS\s*=)/.test(text);
    if (!registrations.length && !isSelected) continue;
    const fileHash = sha256(text);
    if (isSelected) { selected.push({ path, sha256: fileHash }); texts.push(text); }
    for (const match of registrations) {
      const name = match[1] ?? match[2];
      const start = match.index + match[0].length - 1;
      const objectSource = text.slice(start, balancedEnd(text, start) + 1);
      if (!extensionCommands.has(name)) extensionCommands.set(name, { id: 'senpi:extension/' + name, name, origin: 'senpi:builtin-extension', harness: 'native', ...commandMetadata(objectSource), availability: 'declared-only', fingerprint: sha256(name + ':' + fileHash), evidence: [{ path, sha256: fileHash, role: 'registration' }] });
    }
  }
  const windows = process.platform === 'win32' || !!process.env.WSL_DISTRO_NAME || !!process.env.WSL_INTEROP;
  const reader = staticReader(texts.join('\n'), { windowsKeybindings: windows, process: { platform: process.platform } });
  const slash = reader.resolve('BUILTIN_SLASH_COMMANDS'); const bindings = reader.resolve('KEYBINDINGS');
  const config = {}; const sources = [], diagnostics = [];
  const readSettings = (base, scope) => {
    const path = ['settings.jsonc', 'settings.json'].map(n => join(base, n)).find(existsSync); if (!path) return;
    try { const text = readFileSync(path, 'utf8'), value = parseJsonc(text); Object.assign(config, mergeSettings(config, value)); sources.push({ id: 'senpi:' + scope, path, scope, kind: 'settings', trusted: scope === 'global', contentHash: sha256(text) }); }
    catch { diagnostics.push({ kind: 'parse', path, message: 'Settings could not be parsed; no source values accepted' }); }
  };
  readSettings(agentDir, 'global');
  // Reading the project document is allowed; without a trust decision its runtime consumption is unknown.
  readSettings(join(cwd, '.omo'), 'project');
  let overrides = {}, bindingError = null;
  const bindingFile = join(agentDir, 'keybindings.json');
  if (existsSync(bindingFile)) try { overrides = parseJsonc(readFileSync(bindingFile, 'utf8')); } catch { bindingError = 'keybindings.json parse failed'; }
  const platformPolicy = process.platform === 'win32' || process.env.WSL_DISTRO_NAME || process.env.WSL_INTEROP ? 'windows-or-wsl' : 'native';
  const surface = (items, reason) => ({ tier: 1, status: Array.isArray(items) ? 'ok' : 'unavailable', items: items ?? [], ...(Array.isArray(items) ? {} : { reason }) });
  const keyItems = isRecord(bindings) ? Object.entries(bindings).map(([id, definition]) => ({ id: 'senpi:' + id, origin: 'senpi:builtin', harness: 'native', ...definition, ...(definition.defaultKeys?.unresolved ? { defaultKeys: { kind: 'behavioral', expression: definition.defaultKeys.sourceExpression, reason: '依赖终端/WSL 互操作条件；未观察当前终端运行状态' } } : {}), platformPolicy, configured: Object.hasOwn(overrides, id), ...(Object.hasOwn(overrides, id) ? { configuredKeys: redact(overrides[id]) } : {}), availability: 'declared-only', fingerprint: fingerprint(definition), evidence: selected })) : null;
  const slashItems = Array.isArray(slash) ? [...slash.map(d => ({ id: 'senpi:' + d.name, origin: 'senpi:builtin', harness: 'native', ...d, availability: 'declared-only', fingerprint: fingerprint(d), evidence: selected })), ...extensionCommands.values()] : null;
  const pkg = join(dirname(root), 'package.json');
  return { status: diagnostics.length ? 'unavailable' : 'ok', version: existsSync(pkg) ? JSON.parse(readFileSync(pkg, 'utf8')).version : 'fixture', schema, config: redact(config, '', credentialLiterals(config)), sources, diagnostics, sourceFiles: [...[...declarationDependencies].map(n => { const path = join(core, n); return { path, sha256: sha256(readFileSync(path)) }; }), ...selected], surfaces: { slashCommands: surface(slashItems, 'Builtin slash metadata unavailable'), keybindings: surface(bindingError ? null : keyItems, bindingError || 'KEYBINDINGS metadata unavailable') } };
}
export function mergeSettings(base, next) { const result = { ...base }; for (const [k, v] of Object.entries(next)) { if (['__proto__', 'constructor', 'prototype'].includes(k)) continue; result[k] = isRecord(v) && isRecord(result[k]) ? mergeSettings(result[k], v) : v; } return result; }
