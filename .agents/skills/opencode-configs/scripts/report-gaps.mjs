import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { diffSnapshots, coverageGaps, redact } from "./lib.mjs";
export function gapReport(fresh, translations, previous) {
  const coverage = coverageGaps(fresh, translations);
  if (previous?.fields && !previous.settings) {
    previous = { ...previous, fields: previous.fields.map(field => {
      const id = field.id ?? field.key;
      return { ...field, id: id.startsWith("opencode.main:") ? id : `opencode.main:${id}` };
    }) };
  }
  return { version: fresh.version, counts: fresh.counts, coverage,
    comparison: !previous ? { status: "unavailable", reason: "无旧版本基线，不能判断升级增删；未伪造零变化" }
      : previous.version === fresh.version ? { status: "same-version", reason: "同版基线不是升级差异；未计算假零变化" }
      : { status: "compared", ...diffSnapshots(previous, fresh) } };
}
if (import.meta.main) {
  try {
    const args = process.argv.slice(2), options = {};
    for (const name of ["old", "out", "translations"]) { const i = args.indexOf(`--${name}`); if (i < 0) continue; if (!args[i+1] || args[i+1].startsWith("--")) throw new Error(`--${name} 需要路径参数`); options[name] = args[i+1]; args.splice(i,2); }
    if (args.includes("--help")) { console.log("bun report-gaps.mjs [--old old-version.json] [--out report.json] [settings.json]"); process.exit(0); }
    if (args.length > 1 || args.some(a=>a.startsWith("--"))) throw new Error("未知参数；使用 --help");
    const load = path => JSON.parse(readFileSync(path, "utf8"));
    if (options.old && !existsSync(options.old)) throw new Error("指定旧基线不存在");
    const fresh = load(args[0] ?? join(import.meta.dir, "../cache/settings.json"));
    const result = gapReport(fresh, load(options.translations ?? join(import.meta.dir, "../translations.json")), options.old ? load(options.old) : undefined);
    const text = JSON.stringify(redact(result), null, 2) + "\n";
    if (options.out) writeFileSync(options.out, text); else console.log(text);
    if (result.coverage.translationMissing.length || result.coverage.translationStale.length || result.coverage.groupMissing.length) process.exitCode = 1;
  } catch (error) { console.error(redact(error.message)); process.exit(1); }
}
