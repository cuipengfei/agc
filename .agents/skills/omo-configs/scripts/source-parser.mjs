// Static data reader: never imports or evaluates product JavaScript.
const UNKNOWN = Symbol('unresolved');
export function balancedEnd(text, start) {
  const stack = [], pairs = { '(': ')', '[': ']', '{': '}' }; let quote = '', escape = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i], n = text[i + 1];
    if (quote) { if (escape) escape = false; else if (c === '\\') escape = true; else if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '/' && n === '/') { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { const end = text.indexOf('*/', i + 2); if (end < 0) throw new Error('Unterminated source comment'); i = end + 1; continue; }
    if (pairs[c]) stack.push(pairs[c]); else if (stack.at(-1) === c) { stack.pop(); if (!stack.length) return i; }
  }
  throw new Error('Unbalanced source expression');
}
export function splitTop(text, delimiter = ',', skipOptional = false) {
  const result = []; let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if ('([{'.includes(c)) i = balancedEnd(text, i);
    else if (c === '"' || c === "'" || c === '`') { const quote = c; for (i++; i < text.length; i++) { if (text[i] === '\\') i++; else if (text[i] === quote) break; } }
    else if (text.slice(i, i + 2) === '/*') { i = text.indexOf('*/', i + 2) + 1; if (i === 0) throw new Error('Unterminated source comment'); }
    else if (text.slice(i, i + 2) === '//') { const end = text.indexOf('\n', i + 2); i = end < 0 ? text.length : end; }
    else if (text.startsWith(delimiter, i) && !(skipOptional && delimiter === '?' && (text[i + 1] === '.' || text[i + 1] === '?' || text[i - 1] === '?'))) { result.push(text.slice(start, i).trim()); i += delimiter.length - 1; start = i + 1; }
  }
  result.push(text.slice(start).trim()); return result.filter(Boolean);
}
export function declaration(source, name) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('(?:\\b(?:var|const|let)\\s+|[,;])' + escapedName + '\\s*=(?!=)\\s*', 'g');
  let match = re.exec(source);
  let start = re.lastIndex;
  if (!match) {
    const fallback = new RegExp('(?:^|[\\n;{])\\s*' + escapedName + '\\s*=(?!=)\\s*', 'gm');
    match = fallback.exec(source);
    if (!match) return null;
    start = fallback.lastIndex;
  }
  let end = start;
  for (; end < source.length; end++) {
    const c = source[end];
    if ('([{'.includes(c)) end = balancedEnd(source, end);
    else if (c === '"' || c === "'" || c === '`') { const quote = c; for (end++; end < source.length; end++) { if (source[end] === '\\') end++; else if (source[end] === quote) break; } }
    else if (c === ';' || c === ',' || ')]}'.includes(c) || c === '\n' && /^\s*(?:var|const|let|function|\/\/|export)\b/.test(source.slice(end + 1))) break;
  }
  return { expression: source.slice(start, end).trim(), line: source.slice(0, match.index).split('\n').length, name };
}
function stringLiteral(text) {
  if (text.startsWith('"')) return JSON.parse(text);
  const quote = text[0]; if (text.at(-1) !== quote || text.includes('${')) return UNKNOWN;
  return text.slice(1, -1).replace(/\\(?:u([0-9a-fA-F]{4})|x([0-9a-fA-F]{2})|([\s\S]))/g, (_, u, x, c) => u || x ? String.fromCharCode(parseInt(u || x, 16)) : ({ n: '\n', r: '\r', t: '\t' }[c] ?? c));
}
export function staticReader(source, constants = {}) {
  const cache = new Map(), resolving = new Set();
  function resolve(name) {
    if (Object.hasOwn(constants, name)) return constants[name];
    if (/^z\d*$/.test(name)) return { zod: true };
    if (cache.has(name)) return cache.get(name);
    if (resolving.has(name)) return { type: 'unknown', recursive: name };
    const found = declaration(source, name); if (!found) return UNKNOWN;
    resolving.add(name); const result = read(found.expression); resolving.delete(name); cache.set(name, result); return result;
  }
  function operation(base, method, args) {
    if (base === UNKNOWN) return UNKNOWN;
    if (base?.zod) {
      if (['string', 'boolean', 'number', 'null', 'undefined', 'unknown', 'any', 'never'].includes(method)) return { type: method };
      if (method === 'object') return { type: 'object', properties: args[0] === UNKNOWN ? {} : args[0] };
      if (method === 'enum' || method === 'nativeEnum') return { type: 'string', enum: args[0] === UNKNOWN ? [] : Array.isArray(args[0]) ? args[0] : Object.values(args[0] ?? {}) };
      if (method === 'literal') return args[0] === UNKNOWN ? { type: 'unknown' } : { type: args[0] === null ? 'null' : typeof args[0], const: args[0] };
      if (method === 'array') return { type: 'array', items: args[0] === UNKNOWN ? { type: 'unknown' } : args[0] };
      if (method === 'record') return { type: 'object', additionalProperties: args.at(-1) === UNKNOWN ? { type: 'unknown' } : args.at(-1), record: true };
      if (method === 'union' || method === 'discriminatedUnion') return { type: 'union', anyOf: args.at(-1) === UNKNOWN ? [] : args.at(-1) };
      if (method === 'lazy' || method === 'custom' || method === 'function' || method === 'instanceof') return { type: 'unknown', sourceMethod: method };
      return UNKNOWN;
    }
    if (!base || typeof base !== 'object' || !base.type) return UNKNOWN;
    const result = { ...base };
    if (method === 'default') { if (args[0] !== UNKNOWN) result.default = args[0]; else result.defaultUnresolved = true; }
    else if (method === 'optional' || method === 'nullable' || method === 'nullish') result[method] = true;
    else if (method === 'describe' && args[0] !== UNKNOWN) result.description = args[0];
    else if (['min', 'max', 'int', 'positive', 'nonnegative', 'strict', 'passthrough'].includes(method)) result[method] = args.length ? args[0] === UNKNOWN ? 'unresolved' : args[0] : true;
    else if (method === 'extend' && args[0] !== UNKNOWN) result.properties = { ...result.properties, ...args[0] };
    else if (method === 'merge' && args[0]?.properties) result.properties = { ...result.properties, ...args[0].properties };
    else if (method === 'partial' && result.properties) result.properties = Object.fromEntries(Object.entries(result.properties).map(([k, v]) => [k, { ...v, optional: true }]));
    else if ((method === 'omit' || method === 'pick') && args[0] !== UNKNOWN) result.properties = Object.fromEntries(Object.entries(result.properties ?? {}).filter(([k]) => method === 'pick' ? args[0][k] : !args[0][k]));
    else if (method === 'array') return { type: 'array', items: result };
    else if (method === 'or') return { type: 'union', anyOf: [result, args[0]] };
    return result;
  }
  function read(raw) {
    const text = raw.trim().replace(/^\/\/[^\n]*\n\s*/, '');
    if (!text) return UNKNOWN;
    const conditional = splitTop(text, '?', true);
    if (conditional.length >= 2) {
      const arms = splitTop(conditional.slice(1).join('?'), ':');
      if (arms.length >= 2) {
        const condition = read(conditional[0]);
        return typeof condition === 'boolean' ? read(condition ? arms[0] : arms.slice(1).join(':')) : UNKNOWN;
      }
    }
    const equality = splitTop(text, '===');
    if (equality.length === 2) {
      const left = read(equality[0]), right = read(equality[1]);
      return left === UNKNOWN || right === UNKNOWN ? UNKNOWN : left === right;
    }
    if (text === '!0') return true; if (text === '!1') return false;
    if (/^(?:true|false|null)$/.test(text)) return JSON.parse(text);
    if (/^-?(?:(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?|Infinity)$/i.test(text)) { const n = Number(text); return Number.isFinite(n) ? n : UNKNOWN; }
    if (/^["'`]/.test(text)) { try { return stringLiteral(text); } catch { return UNKNOWN; } }
    if (text[0] === '{' && balancedEnd(text, 0) === text.length - 1) {
      const object = {};
      for (const part of splitTop(text.slice(1, -1))) {
        if (part.startsWith('...')) { const spread = read(part.slice(3)); if (spread !== UNKNOWN) Object.assign(object, spread); continue; }
        const pieces = splitTop(part, ':'); const key = /^["'`]/.test(pieces[0]) ? stringLiteral(pieces[0]) : pieces[0];
        if (typeof key !== 'string' || !/^(?:[\w$.-]+|\[.*\])$/.test(key) && !/^["'`]/.test(pieces[0])) continue;
        const value = pieces.length > 1 ? read(pieces.slice(1).join(':')) : resolve(key);
        object[key] = value === UNKNOWN ? { type: 'unknown', unresolved: true, sourceExpression: pieces.slice(1).join(':').slice(0, 256) } : value;
      }
      return object;
    }
    if (text[0] === '[' && balancedEnd(text, 0) === text.length - 1) {
      const values = [];
      for (const part of splitTop(text.slice(1, -1))) {
        if (part.startsWith('...')) { const spread = read(part.slice(3)); if (!Array.isArray(spread)) return UNKNOWN; values.push(...spread); }
        else values.push(read(part));
      }
      return values.includes(UNKNOWN) ? UNKNOWN : values;
    }
    if (text[0] === '(' && balancedEnd(text, 0) === text.length - 1) return read(text.slice(1, -1));
    const identifier = /^[A-Za-z_$][\w$]*/.exec(text); if (!identifier) return UNKNOWN;
    let base = resolve(identifier[0]), offset = identifier[0].length;
    while (offset < text.length) {
      const rest = text.slice(offset), bracket = /^\s*\[/.exec(rest);
      if (bracket) {
        const start = offset + bracket[0].length - 1, end = balancedEnd(text, start), key = read(text.slice(start + 1, end));
        base = key !== UNKNOWN && (typeof key === 'string' || typeof key === 'number') && base !== UNKNOWN && base != null && Object.hasOwn(base, key) ? base[key] : UNKNOWN;
        offset = end + 1; continue;
      }
      const method = /^\s*\.\s*([A-Za-z_$][\w$]*)\s*/.exec(rest); if (!method) return UNKNOWN;
      offset += method[0].length;
      if (text[offset] !== '(') { if (base?.zod && ['coerce', 'preprocess'].includes(method[1])) continue; base = base !== UNKNOWN && base != null ? base[method[1]] ?? UNKNOWN : UNKNOWN; continue; }
      const end = balancedEnd(text, offset), args = splitTop(text.slice(offset + 1, end)).map(read);
      base = operation(base, method[1], args); offset = end + 1;
    }
    return base;
  }
  return { read: raw => { const value = read(raw); return value === UNKNOWN ? undefined : value; }, resolve: name => { const value = resolve(name); return value === UNKNOWN ? undefined : value; }, declaration: name => declaration(source, name) };
}
export function schemaFromSource(source, name) {
  const schema = staticReader(source).resolve(name);
  if (!schema || schema.type !== 'object' || !schema.properties || !Object.keys(schema.properties).length) throw new Error('Schema unavailable: ' + name);
  return schema;
}
export function commandMetadata(objectSource) {
  const parsed = staticReader('').read(objectSource);
  if (!parsed || typeof parsed !== 'object') return {};
  return Object.fromEntries(['description', 'argumentHint', 'requiresArguments', 'aliases'].filter(key => typeof parsed[key] === 'string' || typeof parsed[key] === 'boolean' || Array.isArray(parsed[key]) && parsed[key].every(v => typeof v === 'string')).map(key => [key, parsed[key]]));
}
