import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, statSync, symlinkSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = resolve(import.meta.dirname, '../..');
let passed = 0;
const failures = [];
async function test(name, fn) {
  try { await fn(); passed++; } catch (error) { failures.push(name + ': ' + error.message); }
}
let lib, omo, parser;
await test('new modules load without an OMO installation', async () => {
  lib = await import('../lib.mjs');
  omo = await import('../sources/omo.mjs');
  parser = await import('../source-parser.mjs');
});
if (lib) {
  await test('namespaced IDs and literal dotted properties do not collide', () => {
    assert.equal(lib.settingId('senpi', ['theme']), 'senpi:theme');
    assert.notEqual(lib.settingId('senpi', ['theme']), lib.settingId('omo.native', ['theme']));
    assert.equal(lib.getPath({ keybinds: { 'app.exit': false } }, ['keybinds', 'app.exit']), false);
  });
  await test('recursive redaction protects credentials and keeps token counts', () => {
    const value = lib.redact({ terminal: { apiKey: 'fixture' }, headers: { Cookie: 'fixture', Authorization: 'fixture' }, credentialProxy: { credentials: ['fixture'] }, tokens: 42 });
    assert.equal(value.terminal.apiKey, '<redacted>');
    assert.equal(value.headers.Cookie, '<redacted>');
    assert.equal(value.headers.Authorization, '<redacted>');
    assert.equal(value.credentialProxy, '<redacted>');
    assert.equal(value.tokens, 42);
    const literals = lib.credentialLiterals({ nested: { apiKey: 'fixture-secret' } });
    assert.ok(literals.includes('fixture-secret'));
    assert.equal(lib.redact('unrelated fixture-secret text', '', literals), '<redacted>');
    assert.equal(lib.redact('command --password fixture-secret'), '<redacted>');
    assert.equal(lib.redact('ssh://example.com/path'), '<redacted>');
    assert.equal(lib.redact('-----BEGIN PRIVATE KEY-----'), '<redacted>');
  });
  await test('URL redaction rejects fake loopback and sensitive local query/fragment', () => {
    for (const value of ['https://localhost.example/x', 'http://localhost:9/?token=fixture', 'http://127.0.0.1/#password=fixture', 'http://u:p@localhost:9', 'sk-' + 'x'.repeat(32)]) assert.equal(lib.redact(value), '<redacted>');
    assert.equal(lib.redact('http://[::1]:9/v1'), 'http://[::1]:9/v1');
    assert.equal(lib.redact('connect https://example.test/x now'), 'connect <redacted> now');
  });
  await test('classification separates configured state from availability and unknown defaults', () => {
    assert.equal(lib.classify(false, undefined, { kind: 'exact', value: false }, 'consumed'), 'unset');
    assert.equal(lib.classify(true, false, { kind: 'exact', value: false }, 'consumed'), 'default-explicit');
    assert.equal(lib.classify(true, true, { kind: 'exact', value: false }, 'consumed'), 'customized');
    assert.equal(lib.classify(true, true, { kind: 'exact', value: false }, 'inactive'), 'declared');
    assert.equal(lib.classify(true, true, { kind: 'unavailable', reason: 'unknown' }, 'unknown'), null);
  });
  await test('schema fingerprint is canonical and reflects nested changes', () => {
    assert.equal(lib.fingerprint({ a: 1, b: 2 }), lib.fingerprint({ b: 2, a: 1 }));
    assert.notEqual(lib.fingerprint({ a: { type: 'string' } }), lib.fingerprint({ a: { type: 'number' } }));
  });
  await test('same-version and missing baseline are not upgrade diffs', () => {
    const snap = { versions: { engine: '1' }, settings: [{ id: 'x', fingerprint: 'a' }], surfaces: {} };
    assert.equal(lib.diffSnapshots(null, snap).baselineKind, 'none');
    assert.equal(lib.diffSnapshots({ settings: [] }, snap).baselineKind, 'unversioned');
    assert.equal(lib.diffSnapshots(snap, snap).baselineKind, 'same-version');
    assert.equal(lib.diffSnapshots(snap, snap).versionBumped, false);
    const membership = lib.diffSnapshots({ versions: { engine: '1' }, settings: [{ id: 'old' }], surfaces: {} }, { versions: { engine: '2' }, settings: [{ id: 'new' }], surfaces: {} });
    assert.deepEqual(membership.settings.added, ['new']);
    assert.deepEqual(membership.settings.removed, ['old']);
    const next = { ...snap, versions: { engine: '2' }, settings: [{ id: 'x', fingerprint: 'b', default: { kind: 'exact', value: 2 }, state: 'customized', availability: 'inactive', evidence: [{ sha256: 'new' }] }] };
    const diff = lib.diffSnapshots(snap, next);
    for (const key of ['fingerprintChanged', 'defaultChanged', 'evidenceChanged', 'stateChanged', 'availabilityChanged']) assert.deepEqual(diff.settings[key], ['x']);
    const reviewed = { ...snap, settings: [{ id: 'x', fingerprint: 'a', default: { kind: 'exact', value: false, reviewedVersion: '1', evidence: [{ sha256: 'old-default' }] }, evidence: [{ sha256: 'old-row' }] }] };
    const reReviewed = { ...reviewed, settings: [{ ...reviewed.settings[0], default: { kind: 'exact', value: false, reviewedVersion: '2', evidence: [{ sha256: 'new-default' }] }, evidence: [{ sha256: 'new-row' }] }] };
    const reviewDiff = lib.diffSnapshots(reviewed, reReviewed);
    assert.deepEqual(reviewDiff.settings.defaultChanged, []);
    assert.deepEqual(reviewDiff.settings.evidenceChanged, ['x']);
  });
  await test('schema interpreter reads defaults without running source functions', () => {
    const source = 'var D=8; var Child=z.object({enabled:z.boolean().default(false)}).strict(); var Root=z.object({task:Child.optional(), count:z.number().default(D), unknown:z.string().default(doNotExecute())}).strict();';
    const schema = parser.schemaFromSource(source, 'Root');
    assert.equal(schema.properties.task.properties.enabled.default, false);
    assert.equal(schema.properties.count.default, 8);
    assert.equal(Object.hasOwn(schema.properties.unknown, 'default'), false);
    const hoistedSource = 'var Child, Root; var check = Child === undefined; __esm(() => { Child = z1.object({ enabled: z1.boolean().default(true) }).strict(); Root = z2.object({ child: Child.optional() }).strict(); });';
    const hoisted = parser.schemaFromSource(hoistedSource, 'Root');
    assert.equal(hoisted.properties.child.properties.enabled.default, true);
    const revisedSource = 'var D=8; var Child=z.object({enabled:z.string().default("no")}).strict(); var Root=z.object({task:Child.optional(), count:z.number().default(D), unknown:z.string().default(doNotExecute()), added:z.boolean()}).strict();';
    const revised = parser.schemaFromSource(revisedSource, 'Root');
    assert.deepEqual(Object.keys(revised.properties).sort(), [...Object.keys(schema.properties), 'added'].sort());
    assert.notEqual(revised.properties.task.properties.enabled.type, schema.properties.task.properties.enabled.type);
    assert.notEqual(lib.fingerprint(revised), lib.fingerprint(schema));
    const metadata = parser.commandMetadata(`{description:"User's command",argumentHint:"<task-id>",requiresArguments:!0,aliases:["x"],handler:()=>dangerous()}`);
    assert.equal(metadata.description, "User's command");
    assert.equal(metadata.argumentHint, '<task-id>');
    assert.equal(metadata.requiresArguments, true);
    assert.deepEqual(metadata.aliases, ['x']);
    assert.equal(Object.hasOwn(metadata, 'handler'), false);
  });
  await test('base/harness/profile and canonical categories preserve denylist semantics', () => {
    const layers = [{ disabled_skills: ['a'], enabled_skills: ['a', 'b'], exclude_models: ['x'], '[native]': { categories: { 'deep-low': { model: 'fixture/a' } }, disabled_skills: ['b'] }, profiles: { fast: { '[native]': { enabled_skills: ['b'], exclude_models: ['y'] } } } }];
    const result = omo.resolveView(layers, 'native', 'fast');
    assert.deepEqual(result.config.disabled_skills, ['a', 'b']);
    assert.deepEqual(result.config.enabled_skills, ['b']);
    assert.deepEqual(result.config.exclude_models, ['x', 'y']);
    assert.ok(result.config.categories.deep);
    assert.equal(result.config.categories['deep-low'], undefined);
    assert.ok(result.diagnostics.some(d => d.kind === 'deprecated-category'));
  });
  await test('global symlink is readable but project symlinks are rejected', () => {
    const dir = mkdtempSync(join(tmpdir(), 'omo-path-test-'));
    try {
      const home = join(dir, 'home'); const project = join(home, 'p');
      mkdirSync(join(home, '.omo'), { recursive: true }); mkdirSync(join(project, '.omo'), { recursive: true });
      writeFileSync(join(dir, 'config.json'), '{"[native]":{"theme":"fixture"}}');
      symlinkSync(join(dir, 'config.json'), join(home, '.omo/omo.jsonc'));
      symlinkSync(join(dir, 'config.json'), join(project, '.omo/omo.jsonc'));
      const loaded = omo.loadConfig({ home, cwd: project, omoHome: join(home, '.omo') });
      assert.equal(loaded.layers.length, 1);
      assert.ok(loaded.diagnostics.some(d => d.kind === 'project-symlink'));
      writeFileSync(join(project, '.omo/omo.json'), '{ "task": { "max_depth": 7 } }');
      const fallback = omo.loadConfig({ home, cwd: project, omoHome: join(home, '.omo') });
      assert.equal(fallback.native.task.max_depth, 7);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
  await test('Tier-1 translations gate publication; Tier-2 needs no translations', () => {
    const snap = { settings: [], surfaces: { slashCommands: { tier: 1, status: 'ok', items: [{ id: 'x' }] }, internalTools: { tier: 2, status: 'ok', items: [{ id: 'read' }] } } };
    const gaps = lib.translationGaps(snap, { _groups: {}, _surfaces: {} });
    assert.deepEqual(gaps.missingTranslations, ['slashCommands:x']);
    assert.deepEqual(lib.translationGaps(snap, { _groups: {}, _surfaces: { slashCommands: { x: { label: '命令', desc: '执行命令' } } } }).missingTranslations, []);
  });
}

await test('bundle-only Senpi extraction never executes source or rewrites user files', async () => {
  const { collectSenpi } = await import('../sources/senpi.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'senpi-bundle-'));
  try {
    const dist = join(dir, 'dist'), agentDir = join(dir, 'agent');
    mkdirSync(join(dist, 'core'), { recursive: true }); mkdirSync(join(dist, 'bundle')); mkdirSync(agentDir);
    writeFileSync(join(dir, 'package.json'), '{"version":"fixture"}');
    writeFileSync(join(dist, 'core/settings-manager.d.ts'), 'export interface Settings { theme?: string; credentialProxy?: { credentials?: unknown[]; }; }');
    writeFileSync(join(dist, 'bundle/index.js'), 'var BUILTIN_SLASH_COMMANDS=[{name:"settings",description:"Open settings"}]; var KEYBINDINGS={"app.exit":{defaultKeys:"ctrl+d",description:"Quit"}}; throw new Error("must never execute");');
    const path = join(agentDir, 'settings.json'); writeFileSync(path, '{"theme":"fixture","credentialProxy":{"credentials":["fixture-secret"]}}');
    const keybindingsPath = join(agentDir, 'keybindings.json'); writeFileSync(keybindingsPath, '{"app.exit":"ctrl+q"}');
    const before = { text: readFileSync(path, 'utf8'), mtime: statSync(path).mtimeMs };
    const keybindingsBefore = { bytes: readFileSync(keybindingsPath), mtime: statSync(keybindingsPath).mtimeMs };
    const result = collectSenpi({ root: dist, agentDir, cwd: dir });
    assert.equal(result.status, 'ok'); assert.equal(result.config.theme, 'fixture');
    assert.deepEqual(Object.keys(result.schema.properties), ['theme', 'credentialProxy']);
    assert.equal(result.surfaces.slashCommands.items[0].id, 'senpi:settings');
    assert.equal(result.surfaces.keybindings.items[0].defaultKeys, 'ctrl+d');
    assert.equal(result.surfaces.keybindings.items[0].configuredKeys, 'ctrl+q');
    assert.deepEqual(readFileSync(keybindingsPath), keybindingsBefore.bytes); assert.equal(statSync(keybindingsPath).mtimeMs, keybindingsBefore.mtime);
    assert.deepEqual(readdirSync(agentDir).sort(), ['keybindings.json', 'settings.json']);
    assert.equal(readFileSync(path, 'utf8'), before.text); assert.equal(statSync(path).mtimeMs, before.mtime);
    assert.equal(existsSync(join(agentDir, 'settings.json.lock')), false);
    writeFileSync(path, '{bad');
    const bad = collectSenpi({ root: dist, agentDir, cwd: dir }); assert.equal(bad.status, 'unavailable'); assert.ok(bad.diagnostics.some(d => d.kind === 'parse'));
    assert.equal(collectSenpi({ root: null }).status, 'unavailable');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
await test('V2 plugin inspection is notice-only and never executes the plugin', async () => {
  const { collectPlugin } = await import('../sources/opencode-plugin.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'omo-plugin-'));
  try {
    mkdirSync(join(dir, 'dist')); writeFileSync(join(dir, 'package.json'), '{"version":"fixture"}');
    writeFileSync(join(dir, 'oh-my-opencode.schema.json'), '{"type":"object","properties":{"agents":{"type":"object"}}}');
    writeFileSync(join(dir, 'dist/index.js'), 'throw Error("must never execute"); const message="its agents, tools and hooks are not active here.";');
    const result = collectPlugin({ root: dir, implementation: dir }); assert.equal(result.availability, 'inactive'); assert.ok(result.schema.properties.agents);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
await test('evidence review maps changed and missing dependencies to affected keys only', async () => {
  const { reviewEvidence } = await import('../review-evidence.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'omo-evidence-'));
  try {
    writeFileSync(join(dir, 'stable'), 'a'); writeFileSync(join(dir, 'changed'), 'b');
    const files = { stable: { path: join(dir, 'stable'), sha256: lib.sha256('a') }, changed: { path: join(dir, 'changed'), sha256: lib.sha256('old') }, missing: { path: join(dir, 'missing'), sha256: lib.sha256('c') } };
    const report = reviewEvidence({ files, settings: { untouched: ['stable'], affected: ['changed', 'missing'] } });
    assert.deepEqual(report.changed, ['changed']); assert.deepEqual(report.missing, ['missing']); assert.deepEqual(report.affectedKeyMap, { affected: ['changed', 'missing'] }); assert.equal(report.ok, false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
await test('ancestor layers, missing profiles, canonical collisions and malformed input are explicit', () => {
  const dir = mkdtempSync(join(tmpdir(), 'omo-ancestors-'));
  try {
    const home = join(dir, 'home'), parent = join(home, 'parent'), child = join(parent, 'child');
    for (const p of [home, parent, child]) mkdirSync(join(p, '.omo'), { recursive: true });
    writeFileSync(join(home, '.omo/omo.jsonc'), JSON.stringify({ task: { max_depth: 1 }, '[native]': { task: { max_depth: 2 } }, profiles: { fast: { task: { max_depth: 3 }, '[native]': { task: { max_depth: 4 } } } } }));
    writeFileSync(join(parent, '.omo/omo.jsonc'), JSON.stringify({ '[native]': { task: { default_concurrency: 2 } } }));
    writeFileSync(join(child, '.omo/omo.jsonc'), JSON.stringify({ '[native]': { task: { default_concurrency: 3 } } }));
    const result = omo.loadConfig({ home, cwd: child, omoHome: join(home, '.omo'), profile: 'fast' });
    assert.equal(result.layers.length, 3); assert.equal(result.native.task.max_depth, 4); assert.equal(result.native.task.default_concurrency, 3);
    const collision = omo.resolveView([{ categories: { 'deep-low': { model: 'legacy' }, deep: { model: 'canonical' } }, enabled_skills: [' a ', 'b'] }, { enabled_skills: [] }]);
    assert.equal(collision.config.categories.deep.model, 'canonical'); assert.ok(collision.diagnostics.some(d => d.dropped)); assert.deepEqual(collision.config.enabled_skills, []);
    assert.ok(omo.resolveView([], 'native', 'absent').diagnostics.some(d => d.kind === 'profile'));
    writeFileSync(join(child, '.omo/omo.jsonc'), '{bad'); const bad = omo.loadConfig({ home, cwd: child, omoHome: join(home, '.omo') }); assert.equal(bad.layers.length, 2); assert.ok(bad.diagnostics.some(d => d.kind === 'parse'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
await test('CLI help is isolated from user home and never runs the root launcher', () => {
  const dir = mkdtempSync(join(tmpdir(), 'omo-help-sandbox-'));
  try {
    const product = join(dir, 'product'), engine = join(dir, 'engine'), realHome = join(dir, 'real-home');
    mkdirSync(join(product, 'bin'), { recursive: true }); mkdirSync(join(engine, 'dist/bundle'), { recursive: true }); mkdirSync(realHome);
    writeFileSync(join(engine, 'package.json'), '{"bin":{"senpi":"dist/bundle/cli.js"}}');
    const prelude = 'import {writeFileSync,mkdirSync} from "node:fs"; mkdirSync(process.env.HOME,{recursive:true}); writeFileSync(process.env.HOME+"/help-side-effect","sandbox-only");';
    writeFileSync(join(engine, 'dist/bundle/cli.js'), prelude + 'console.log("Commands:\\n  senpi list    List packages\\n\\nBuilt-in Tool Names:\\n  read       - Read files");');
    writeFileSync(join(product, 'bin/omo.js'), prelude + 'if(process.argv[2]==="--help")throw Error("root launcher must not run"); const family=process.argv[2];console.log("usage: omo "+family+" <status|stop> [options]\\n  status show status\\n  stop stop it");');
    const before = readdirSync(realHome);
    const result = omo.collectCliHelp({ root: product, engineRoot: engine, cacheDir: dir, home: realHome });
    assert.equal(result.cliCommands.status, 'ok'); assert.ok(result.cliCommands.items.some(i => i.id === 'omo.cli:list'));
    assert.ok(result.cliCommands.items.some(i => i.id === 'omo.cli:host/status'));
    assert.deepEqual(readdirSync(realHome), before); assert.deepEqual(readdirSync(dir).sort(), ['engine','product','real-home']);
    assert.ok(result.internalTools.some(i => i.id === 'senpi:read'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
await test('invalid snapshots cannot claim duplicate settings or inactive runtime observations', () => {
  assert.throws(() => lib.assertSnapshot({ settings: [{ id: 'x' }, { id: 'x' }] }), /Duplicate/);
  assert.throws(() => lib.assertSnapshot({ settings: [{ id: 'x', availability: 'inactive', runtimeValue: { kind: 'observed', value: true } }] }), /Inactive/);
});

const dir = mkdtempSync(join(tmpdir(), 'omo-cli-tests-'));
try {
  const assetDir = join(dir, 'assets'); mkdirSync(assetDir);
  const snap = { schemaVersion: 2, versions: { engine: 'fixture' }, counts: { total: 1 }, collection: { status: 'ok' }, settings: [{ id: 'senpi:theme', key: 'theme', group: 'senpi', availability: 'consumed', state: 'unset', default: { kind: 'exact', value: '</script><script>bad()</script>' } }], surfaces: { internalTools: { tier: 2, status: 'ok', items: [{ id: 'read' }] } }, coverage: { schemaMissing: [], schemaExtra: [] } };
  const input = join(dir, 'settings.json'); const html = join(dir, 'settings.html'); writeFileSync(input, JSON.stringify(snap));
  writeFileSync(join(assetDir, 'translations.json'), JSON.stringify({ _groups: { senpi: '引擎' }, _surfaces: {} }));
  const run = (script, args) => spawnSync(process.execPath, [join(ROOT, 'scripts', script), ...args], { encoding: 'utf8', env: { ...process.env, OMO_CONFIG_ASSETS: assetDir } });
  await test('HTML missing translation preserves previous output', () => {
    writeFileSync(html, 'previous'); const result = run('render-html.mjs', [input, html]);
    assert.notEqual(result.status, 0); assert.equal(readFileSync(html, 'utf8'), 'previous');
  });
  await test('HTML publishes escaped payload and all surface tabs', () => {
    writeFileSync(join(assetDir, 'translations.json'), JSON.stringify({ 'senpi:theme': { label: '主题', desc: '选择主题' }, _groups: { senpi: '引擎' }, _surfaces: {} }));
    const result = run('render-html.mjs', [input, html]); assert.equal(result.status, 0, result.stderr);
    const output = readFileSync(html, 'utf8'); assert.ok(output.includes('\\u003c/script>')); assert.ok(!output.includes('</script><script>bad()'));
    assert.ok(output.includes('internalTools')); assert.ok(output.includes('availability')); assert.ok(output.includes('color-scheme'));
  });
  await test('each Tier-1 surface blocks publication and preserves previous HTML', () => {
    for (const name of ['slashCommands','keybindings','agents','categories','keywords']) {
      const candidate = structuredClone(snap); candidate.surfaces[name] = { tier: 1, status: 'ok', items: [{ id: 'missing:' + name }] };
      writeFileSync(input, JSON.stringify(candidate)); writeFileSync(html, 'previous-' + name);
      assert.notEqual(run('render-html.mjs', [input, html]).status, 0, name);
      assert.equal(readFileSync(html, 'utf8'), 'previous-' + name);
    }
    writeFileSync(input, JSON.stringify(snap));
  });
  await test('both Tier-2 surfaces publish without translations', () => {
    const candidate = structuredClone(snap);
    candidate.surfaces.cliCommands = { tier: 2, status: 'ok', items: [{ id: 'fixture:help', name: 'help' }] };
    writeFileSync(input, JSON.stringify(candidate)); const result = run('render-html.mjs', [input, html]); assert.equal(result.status, 0, result.stderr);
    writeFileSync(input, JSON.stringify(snap));
  });
  await test('report rejects missing Tier-1 prose and detects same-version baseline', () => {
    const same = run('report-gaps.mjs', ['--old', input, input]); assert.equal(same.status, 0, same.stderr); assert.equal(JSON.parse(same.stdout).baselineKind, 'same-version');
    snap.surfaces.slashCommands = { tier: 1, status: 'ok', items: [{ id: 'missing' }] }; writeFileSync(input, JSON.stringify(snap));
    const result = run('report-gaps.mjs', [input]); assert.notEqual(result.status, 0); assert.ok(JSON.parse(result.stdout).missingTranslations.includes('slashCommands:missing'));
  });
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`omo-configs tests: ${passed} passed, ${failures.length} failed`);
for (const failure of failures) console.error('FAIL ' + failure);
process.exitCode = failures.length ? 1 : 0;
