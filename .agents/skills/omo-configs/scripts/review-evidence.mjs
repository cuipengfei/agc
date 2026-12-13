import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { assets, sha256, readJson, atomicWrite, redact } from './lib.mjs';
import { packageRoot } from './sources/omo.mjs';
export function reviewEvidence(evidence, { roots = {}, previous } = {}) {
  const files = {}, changed = [], missing = [], affectedKeyMap = {};
  for (const [id, file] of Object.entries(evidence.files ?? {})) {
    const path = file.package ? join(roots[file.package] ?? packageRoot(file.package), file.path) : file.path;
    if (!existsSync(path)) { missing.push(id); files[id] = { status: 'missing', path }; }
    else { const hash = sha256(readFileSync(path)), prior = previous?.files?.[id]?.sha256 ?? file.sha256; files[id] = { status: hash === prior ? 'unchanged' : 'changed', sha256: hash, reviewedSha256: file.sha256, path }; if (hash !== prior) changed.push(id); }
  }
  const affected = new Set([...changed, ...missing]);
  for (const [key, refs] of Object.entries(evidence.settings ?? {})) { const hits = refs.filter(ref => affected.has(typeof ref === 'string' ? ref : ref.file)); if (hits.length) affectedKeyMap[key] = hits; }
  return { reviewedVersions: evidence.versions, comparison: previous ? 'explicit-baseline' : 'reviewed-asset', files, changed, missing, affectedKeyMap, ok: !changed.length && !missing.length };
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  try { const args = process.argv.slice(2), value = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; }; const roots = value('--roots') ? readJson(value('--roots')) : {}; const report = reviewEvidence(assets('evidence'), { roots, previous: value('--old') ? readJson(value('--old')) : undefined }); const text = JSON.stringify(redact(report), null, 2) + '\n'; if (value('--out')) atomicWrite(value('--out'), text); process.stdout.write(text); if (!report.ok) process.exitCode = 1; }
  catch (error) { console.error(String(redact(error.message))); process.exitCode = 1; }
}
