import { homedir, availableParallelism } from 'node:os';
import { join, resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { assets, schemaRows, settingId, fingerprint, translationGaps, assertSnapshot, atomicWrite, redact, getPath, sha256 } from './lib.mjs';
import { collectSenpi } from './sources/senpi.mjs';
import { collectOmo } from './sources/omo.mjs';
import { collectPlugin } from './sources/opencode-plugin.mjs';

export function collect(options = {}) {
  const home = options.home ?? process.env.OMO_CONFIG_HOME ?? homedir(), cwd = options.cwd ?? process.env.OMO_PROBE_CWD ?? process.cwd();
  const omoHome = options.omoHome ?? process.env.OMO_HOME ?? join(home, '.omo'), agentDir = options.agentDir ?? process.env.OMO_AGENT_DIR ?? join(omoHome, 'agent'), profile = options.profile ?? process.env.OMO_PROFILE;
  const defaultsAsset = assets('defaults'), translations = assets('translations'), evidence = assets('evidence');
  const defaults = defaultsAsset.settings ?? defaultsAsset;
  const senpi = collectSenpi({ home, cwd, agentDir, ...options.senpi }), omo = collectOmo({ home, cwd, omoHome, profile, ...options.omo }), plugin = collectPlugin(options.plugin);
  const versions = { distribution: omo.version ?? null, engine: senpi.version ?? null, plugin: plugin.version ?? null, reviewedEvidence: evidence.versions ?? null };
  const settings = [], surfaces = {}, diagnostics = [...(senpi.diagnostics ?? []), ...(omo.diagnostics ?? [])], sourceMissing = [], evidenceStale = [];
  for (const [namespace, result, config, availability] of [['senpi', senpi, senpi.config, 'consumed'], ['omo.native', omo, omo.native, 'consumed'], ['omo.opencode', plugin, omo.opencode, plugin.availability ?? 'unknown']]) {
    if (!result.schema) { sourceMissing.push(namespace); continue; }
    const matchingVersion = (evidence.versions?.[namespace === 'senpi' ? 'engine' : namespace === 'omo.native' ? 'distribution' : 'plugin']) === result.version;
    const rows = schemaRows(namespace, result.schema, config ?? {}, matchingVersion ? defaults : {}, evidence.settings ?? {}, availability);
    if (!matchingVersion) evidenceStale.push(namespace + ':version');
    const currentFiles = new Map((result.sourceFiles ?? []).map(f => [f.path, f.sha256]));
    for (const row of rows) {
      const references = (evidence.settings?.[row.id] ?? []).map(ref => typeof ref === 'string' ? evidence.files?.[ref] : ref).filter(Boolean);
      row.evidence = references;
      if (!references.length) sourceMissing.push(row.id);
      for (const ref of references) { const current = ref.package ? (result.sourceFiles ?? []).find(f => f.path.endsWith(`/${ref.package}/${ref.path}`))?.sha256 : currentFiles.get(ref.path); if (!current || current !== ref.sha256) { evidenceStale.push(row.id); row.default = { kind: 'unavailable', reason: '源码指纹已变化，默认语义待复核', evidence: references, reviewedVersion: row.default.reviewedVersion }; row.state = row.configured && row.availability === 'consumed' ? null : row.state; } }
      if (namespace === 'senpi' && row.configured && senpi.sources?.some(s => s.scope === 'project')) row.runtimeValue = { kind: 'unavailable', reason: '项目配置只读投影；未观察当前会话信任决定' };
      if (row.id === settingId('omo.native', ['task', 'global_concurrency']) && !row.configured && matchingVersion && !evidenceStale.includes(row.id)) row.runtimeValue = { kind: 'computed', value: Math.max(8, availableParallelism() * 2), context: '本机 availableParallelism；不是运行会话观测', source: 'resolveOmoTaskSettings' };
    }
    settings.push(...rows);
  }
  for (const result of [senpi, omo]) for (const [name, surface] of Object.entries(result.surfaces ?? {})) {
    if (!surfaces[name]) surfaces[name] = surface;
    else surfaces[name] = { tier: surface.tier, status: surface.status === 'ok' && surfaces[name].status === 'ok' ? 'ok' : 'unavailable', items: [...surfaces[name].items, ...surface.items], ...(surface.reason ? { reason: surface.reason } : {}) };
  }
  for (const [name, tier] of [['slashCommands', 1], ['keybindings', 1], ['agents', 1], ['categories', 1], ['keywords', 1], ['cliCommands', 2], ['internalTools', 2]]) surfaces[name] ??= { tier, status: 'unavailable', items: [], reason: 'Source unavailable' };
  const schemaMissing = [], schemaExtra = [];
  for (const [namespace, result] of [['senpi', senpi], ['omo.native', omo], ['omo.opencode', plugin]]) if (result.schema) {
    const expected = Object.keys(result.schema.properties ?? {}).map(k => settingId(namespace, [k])); const actual = settings.filter(r => r.namespace === namespace && r.pathSegments.length === 1).map(r => r.id);
    schemaMissing.push(...expected.filter(id => !actual.includes(id))); schemaExtra.push(...actual.filter(id => !expected.includes(id)));
  }
  const unsupportedConfigured = [];
  for (const [namespace, result, config] of [['senpi', senpi, senpi.config], ['omo.native', omo, omo.native], ['omo.opencode', plugin, omo.opencode]]) if (result.schema) for (const key of Object.keys(config ?? {})) if (!Object.hasOwn(result.schema.properties, key)) unsupportedConfigured.push({ id: settingId(namespace, [key]), reason: 'Unknown installed schema field; not represented as a supported setting' });
  const snapshot = { schemaVersion: 2, tool: 'omo-configs', generatedAt: new Date().toISOString(), versions, scope: { probeCwd: cwd, agentDir, profile: omo.profile ?? profile ?? null, harness: 'native', readOnly: true }, collection: { status: [senpi, omo, plugin].every(r => r.status === 'ok') && Object.values(surfaces).every(s => s.status !== 'unavailable') ? 'ok' : 'unavailable', diagnostics, availableSurfaces: Object.entries(surfaces).filter(([, s]) => s.status === 'ok').map(([n]) => n), unavailableSurfaces: Object.entries(surfaces).filter(([, s]) => s.status !== 'ok').map(([n]) => n) }, sources: [...(senpi.sources ?? []), ...(omo.sources ?? [])], settings, surfaces, pluginLinks: [{ id: 'omo.opencode', package: 'oh-my-openagent', installedVersion: plugin.version ?? null, loadedVersion: null, hostVersion: null, availability: plugin.availability === 'inactive' ? 'notice-only' : 'unknown', configOwner: 'omo-configs', schemaOwner: 'omo-configs', reason: plugin.reason, evidence: plugin.sourceFiles ?? [] }], coverage: { schemaMissing, schemaExtra, sourceMissing: [...new Set(sourceMissing)], evidenceStale: [...new Set(evidenceStale)], defaultMissing: settings.filter(r => !r.default.reviewedVersion).map(r => r.id), unsupportedConfigured }, counts: { total: settings.length, topLevel: Object.fromEntries(['senpi', 'omo.native', 'omo.opencode'].map(n => [n, settings.filter(r => r.namespace === n && r.pathSegments.length === 1).length])), configured: settings.filter(r => r.configured).length } };
  const gaps = translationGaps(snapshot, translations); Object.assign(snapshot.coverage, { translationMissing: gaps.missingTranslations, translationStale: gaps.staleTranslations, missingGroups: gaps.missingGroups });
  assertSnapshot(snapshot); return redact(snapshot);
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  try { const snapshot = collect(), path = process.argv[2] ?? join(import.meta.dirname, '../cache/settings.json');
    if (snapshot.collection.status !== 'ok' || snapshot.coverage.schemaMissing.length || snapshot.coverage.schemaExtra.length) throw new Error('Collection unavailable or incomplete: ' + JSON.stringify({ collection: snapshot.collection, coverage: snapshot.coverage }));
    atomicWrite(path, JSON.stringify(snapshot, null, 2) + '\n'); console.log(JSON.stringify({ output: path, versions: snapshot.versions, counts: snapshot.counts, collection: snapshot.collection, coverage: snapshot.coverage }, null, 2));
  } catch (error) { console.error(String(redact(error.message))); process.exitCode = 1; }
}
