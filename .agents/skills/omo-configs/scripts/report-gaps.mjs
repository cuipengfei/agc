import { join } from 'node:path';
import { readJson, assets, assertSnapshot, translationGaps, diffSnapshots, atomicWrite, redact } from './lib.mjs';
const args = process.argv.slice(2), option = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const paths = args.filter((arg, i) => !arg.startsWith('--') && !['--old', '--out'].includes(args[i - 1]));
try {
  const snapshot = readJson(paths.at(-1) ?? join(import.meta.dirname, '../cache/settings.json')); assertSnapshot(snapshot);
  const previous = option('--old') ? readJson(option('--old')) : null;
  const gaps = translationGaps(snapshot, assets('translations'));
  const report = { ...diffSnapshots(previous, snapshot), versions: snapshot.versions, counts: snapshot.counts, collection: snapshot.collection, ...gaps, coverage: snapshot.coverage ?? {}, surfaceSummary: Object.fromEntries(Object.entries(snapshot.surfaces ?? {}).map(([n, s]) => [n, { tier: s.tier, status: s.status, count: s.items.length, reason: s.reason }])) };
  const blocking = [...gaps.missingTranslations, ...gaps.staleTranslations, ...gaps.missingGroups, ...['schemaMissing', 'schemaExtra', 'defaultMissing', 'sourceMissing', 'evidenceStale'].flatMap(k => snapshot.coverage?.[k] ?? [])];
  report.ok = blocking.length === 0 && snapshot.collection?.status !== 'unavailable' && Object.values(snapshot.surfaces ?? {}).filter(s => s.tier === 1).every(s => s.status !== 'unavailable');
  const text = JSON.stringify(redact(report), null, 2) + '\n'; if (option('--out')) atomicWrite(option('--out'), text); process.stdout.write(text); if (!report.ok) process.exitCode = 1;
} catch (error) { console.error(String(redact(error.message))); process.exitCode = 1; }
