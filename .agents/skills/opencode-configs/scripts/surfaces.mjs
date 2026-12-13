import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fingerprint } from "./lib.mjs";
import { extractTuiSchema, expression } from "./sources/tui.mjs";
import { runOpenCode } from "./sources/main.mjs";
export const TIERS = { slashCommands: 1, keybindings: 1, agents: 1, mentions: 1, cliCommands: 2, internalTools: 2, internalUrls: 2 };
function files(root) { return readdirSync(root, { withFileTypes: true }).sort((a,b) => a.name.localeCompare(b.name)).flatMap(e => e.isDirectory() ? e.name === 'v1' ? [] : files(join(root, e.name)) : /\.tsx?$/.test(e.name) ? [join(root, e.name)] : []); }
export function cliSurface(run = runOpenCode) {
  const items = [], visited = new Set();
  function visit(parts, aliases = []) {
    const id = ['opencode', ...parts].join(' ');
    if (visited.has(id)) return;
    visited.add(id);
    const help = run([...parts, '--help']).replace(/\x1b\[[0-9;]*m/g, '');
    const section = help.match(/(?:^|\n)(?:Commands:|SUBCOMMANDS:?)\s*\n([\s\S]*?)(?=\n\S[^\n]*(?::|\n)|$)/)?.[1];
    items.push({ id, origin: 'cli-help', harness: 'cli', availability: 'consumed', args: help.match(/(?:Usage:|USAGE:?)\s*([^\n]+)/)?.[1] ?? null, description: help.split('\n').find(l => l.trim()) ?? '', aliases: [...aliases, ...[...help.matchAll(/\[aliases?:\s*([^\]]+)\]/g)].flatMap(m => m[1].split(',').map(s=>s.trim()))], fingerprint: fingerprint(help), evidence: [{ command: [...parts, '--help'], role: 'help' }] });
    for (const match of (section ?? '').matchAll(/^  (?:opencode\s+)?([a-z][a-z0-9-]*)((?:,\s*[a-z][a-z0-9-]*)*) {2,}[^\n]+/gm)) if (match[1] !== 'help') visit([...parts, match[1]], match[2] ? match[2].split(',').map(s => s.trim()).filter(Boolean) : []);
  }
  visit([]);
  return { tier: 2, status: 'ok', items };
}
export function extractSurfaces(sourceDir, { platform = process.platform } = {}) {
  const read = path => readFileSync(join(sourceDir, path), 'utf8');
  const keyPath = 'packages/tui/src/config/keybind.ts', configPath = 'packages/tui/src/config/index.tsx';
  const tui = extractTuiSchema(read(configPath), read(keyPath));
  const wrap = (id, payload, path) => ({ id, harness: 'opencode', availability: 'consumed', ...payload, fingerprint: fingerprint(payload), evidence: [{ path, role: 'registration' }] });
  const keybindings = Object.entries(tui.definitions).map(([id, d]) => {
    const deprecated = d.description.startsWith('Deprecated:');
    const platformOverrides = id === 'terminal.suspend' ? { win32: 'none' } : id === 'input.undo' ? { win32: `ctrl+z,${d.default}` } : {};
    const defaultKeys = platformOverrides[platform] ?? d.default;
    return wrap(id, { origin: 'tui-keybind', harness: 'tui', description: d.description, defaultKeys, baseDefaultKeys: d.default, platform, platformOverrides, deprecated, availability: deprecated ? 'declared-only' : 'consumed', conditions: ['terminalSuspend=false 时 suspend 禁用、input.undo 追加 ctrl+z'] }, keyPath);
  });
  const slash = new Map();
  const commandPath = 'packages/core/src/plugin/command.ts';
  for (const m of read(commandPath).matchAll(/\["(init|review)",\s*"([^"]+)"/g)) slash.set(`server:${m[1]}`, wrap(`server:${m[1]}`, { origin: 'server-builtin', name: m[1], description: m[2], aliases: [] }, commandPath));
  for (const file of files(join(sourceDir, 'packages/tui/src'))) {
    const source = readFileSync(file, 'utf8');
    for (const m of source.matchAll(/\bslash:\s*\{\s*name:\s*"([^"]+)"([^}]*?)\}/g)) {
      const aliases = [...(m[2].match(/aliases:\s*\[([^\]]*)\]/)?.[1] ?? '').matchAll(/"([^"]+)"/g)].map(m=>m[1]);
      const id = `tui:${m[1]}`;
      if (slash.has(id)) throw new Error(`重复 slash ID：${id}`);
      slash.set(id, wrap(id, { origin: 'tui-builtin', harness: 'tui', name: m[1], aliases, args: /arguments:\s*true/.test(m[2]), description: m[1] }, relative(sourceDir, file)));
    }
  }
  const agentPath = 'packages/core/src/plugin/agent.ts', agents = [];
  for (const m of read(agentPath).matchAll(/editor\.update\((Agent\.defaultID|Agent\.ID\.make\("([^"]+)"\)),\s*\(item\)\s*=>\s*\{([\s\S]*?)\n\s*\}\)/g)) {
    const id = m[2] ?? 'build', body = m[3];
    agents.push(wrap(id, { origin: 'server-builtin', mode: body.match(/item.mode = "([^"]+)"/)?.[1] ?? 'unknown', hidden: /item.hidden = true/.test(body) }, agentPath));
  }
  if (!agents.length || !slash.size || !keybindings.length) throw new Error('surface registry unavailable：固定版本解析无结果');
  const mentionPath = 'packages/tui/src/prompt/mention.ts', mentionSource = read(mentionPath);
  const mentions = ['files', 'agents', 'skills'].map(name => {
    if (!mentionSource.includes(`input.${name}`)) throw new Error(`mention registry unavailable: ${name}`);
    return wrap(name, { origin: 'tui-prompt', harness: 'tui', syntax: '@', dynamic: true, conditions: ['候选由当前项目与运行时资源提供；动态名称不逐项翻译'] }, mentionPath);
  });
  const toolMap = new Map();
  for (const root of ['packages/core/src/tool/plugin', 'packages/core/src/plugin']) for (const file of files(join(sourceDir, root))) {
    const source = readFileSync(file, 'utf8'), path = relative(sourceDir, file);
    const regions = [...source.matchAll(/ctx\.(tool|command)\s*\.transform\(/g)];
    const exportedName = source.match(/\bexport\s+const\s+name\s*=\s*["']([^"']+)["'][ \t]*(?=;|\r?\n|$)/)?.[1];
    const outputTool = source.match(/\b(?:export\s+)?const\s+OUTPUT_TOOL\s*=\s*["']([^"']+)["'][ \t]*(?=;|\r?\n|$)/)?.[1];
    const flags = [...new Set([...source.matchAll(/Flag\.enabled\(\s*["']([^"']+)["']\s*\)/g)].map(m => m[1]))];
    for (const m of source.matchAll(/\b(?:editor|draft)\s*\.add\(\s*\{\s*(?:name\s*:\s*["']([^"']+)["']|name\s*:\s*(OUTPUT_TOOL)\b|name\s*(?=,))/g)) {
      const region = regions.findLast(r => r.index < m.index);
      const name = m[1] ?? (m[2] ? outputTool : exportedName);
      if (!region || !name) continue;
      if (region[1] === 'command') {
        const id = `server:${name}`;
        const conditions = [...flags];
        if (name === 'automation' || name === 'automations') conditions.push('automations');
        if (name === 'goal') conditions.push('goal');
        slash.set(id, wrap(id, { origin: 'server-builtin', name, aliases: [], conditions }, path));
      } else {
        const remainder = source.slice(m.index + m[0].length);
        const end = remainder.search(/\bexecute\s*:|\.add\s*\(/);
        const tail = end < 0 ? remainder : remainder.slice(0, end);
        const namespace = tail.match(/\bnamespace\s*:\s*["']([^"']+)["']/)?.[1];
        const id = namespace ? `${namespace}.${name}` : name;
        const conditions = [...flags, '源码注册不等于本会话暴露'];
        const existing = toolMap.get(id);
        if (existing) {
          if (!existing.evidence.some(e => e.path === path)) existing.evidence.push({ path, role: 'registration' });
          existing.conditions = [...new Set([...existing.conditions, ...conditions])];
          existing.fingerprint = fingerprint({ origin: existing.origin, availability: existing.availability, conditions: existing.conditions });
        } else toolMap.set(id, wrap(id, { origin: 'builtin-tool', availability: 'unknown', conditions }, path));
      }
    }
  }
  const tools = [...toolMap.values()];
  const flagPath = 'packages/schema/src/config/flag.ts', flags = read(flagPath);
  if (!flags.includes('opencode:///api') || !flags.includes('localOnly')) throw new Error('internal URL 取证缺失');
  const internalUrls = [wrap('opencode:///api', { origin: 'codemode', availability: 'inactive', conditions: ['opencode_api flag', '仅 local/dev；release 不可用'] }, flagPath)];
  const surfaces = Object.fromEntries(Object.entries({ slashCommands: [...slash.values()], keybindings, agents, mentions, internalTools: tools, internalUrls }).map(([name, items]) => [name, { tier: TIERS[name], status: 'ok', items: items.sort((a,b)=>a.id.localeCompare(b.id)) }]));
  return { tui, surfaces };
}
