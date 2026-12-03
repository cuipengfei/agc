import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";

const HELP = `Usage: bun report-gaps.mjs [options] [settings.json]

Compare an OMP settings snapshot against an optional previous snapshot,
behavior-evidence.json, and translations.json.

Arguments:
  settings.json                  Snapshot to inspect (default: ../cache/settings.json)

Options:
  --old <prev.json>              Previous snapshot for added/removed/fingerprint diff
  --evidence <path>              Behavior evidence JSON (default: ../behavior-evidence.json)
  --tr <path>                    Translations JSON (default: ../translations.json)
  --out <report.json>            Write JSON report to file instead of stdout
  -h, --help                     Show this help message and exit
`;

const { values, positionals } = parseArgs({
	args: process.argv.slice(2),
	options: {
		old: { type: "string" },
		evidence: { type: "string" },
		tr: { type: "string" },
		out: { type: "string" },
		help: { type: "boolean", short: "h" },
	},
	allowPositionals: true,
	strict: true,
});

if (values.help) {
	console.log(HELP.trimEnd());
	process.exit(0);
}

if (positionals.length > 1) {
	throw new Error(
		`Expected at most 1 positional argument [settings.json], got ${positionals.length}`,
	);
}

const newPath = positionals[0] ?? join(import.meta.dir, "../cache/settings.json");
const oldPath = values.old ?? null;
const explicitEvidence = values.evidence !== undefined;
const evidencePath = values.evidence ?? join(import.meta.dir, "../behavior-evidence.json");
const explicitTr = values.tr !== undefined;
const trPath = values.tr ?? join(import.meta.dir, "../translations.json");
const outPath = values.out ?? null;

if (!existsSync(newPath)) {
	throw new Error(`目标快照不存在：${newPath}`);
}

const fresh = JSON.parse(await readFile(newPath, "utf8"));
const freshById = new Map(fresh.settings.map((s) => [s.id, s]));

let prevById = null;
let prevVersion = null;
if (oldPath !== null) {
	if (!existsSync(oldPath)) {
		throw new Error(
			`--old 指定的旧版本快照不存在：${oldPath}（没有旧版本就不要传 --old）`,
		);
	}
	const prev = JSON.parse(await readFile(oldPath, "utf8"));
	prevVersion = prev.version;
	prevById = new Map(prev.settings.map((s) => [s.id, s]));
}

function loadEvidenceEntries(raw) {
	const entries = new Map();
	const topVersion = typeof raw.version === "string" ? raw.version : null;
	const settingsObj = raw.settings && typeof raw.settings === "object" ? raw.settings : {};
	for (const [id, item] of Object.entries(settingsObj)) {
		if (Array.isArray(item)) {
			entries.set(id, { evidenceVersion: topVersion, paths: item });
		} else if (item && typeof item === "object") {
			const evidenceVersion =
				typeof item.version === "string" ? item.version : topVersion;
			const paths = Array.isArray(item.paths) ? item.paths : [];
			entries.set(id, { evidenceVersion, paths });
		}
	}
	return entries;
}

let evidenceById = new Map();
if (existsSync(evidencePath)) {
	evidenceById = loadEvidenceEntries(JSON.parse(await readFile(evidencePath, "utf8")));
} else if (explicitEvidence) {
	throw new Error(`--evidence 指定的消费方证据文件不存在：${evidencePath}`);
}

let translations = null;
if (existsSync(trPath)) {
	translations = JSON.parse(await readFile(trPath, "utf8"));
} else if (explicitTr) {
	throw new Error(`--tr 指定的翻译文件不存在：${trPath}`);
}

function isNonEmptyString(value) {
	return typeof value === "string" && value.trim().length > 0;
}

const added = [];
const removed = [];
const fingerprintChanged = [];
if (prevById) {
	for (const [id, s] of freshById) {
		const base = prevById.get(id);
		if (!base) {
			added.push(id);
			continue;
		}
		if (base.fingerprint !== s.fingerprint) {
			fingerprintChanged.push(id);
		}
	}
	for (const id of prevById.keys()) {
		if (!freshById.has(id)) {
			removed.push(id);
		}
	}
}

added.sort();
removed.sort();
fingerprintChanged.sort();

const staleEvidence = [];
for (const [id, entry] of evidenceById) {
	if (!freshById.has(id)) continue;
	if (entry.evidenceVersion !== fresh.version) {
		staleEvidence.push({
			id,
			evidenceVersion: entry.evidenceVersion,
			paths: entry.paths,
		});
	}
}
staleEvidence.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

const versionBumped = prevVersion != null && prevVersion !== fresh.version;
const versionComparison =
	prevVersion != null ? (versionBumped ? "upgraded" : "unchanged") : "unknown";
const baselineKind = prevById ? "previous snapshot" : "none";
const needsReviewOnVersionBump = versionBumped ? staleEvidence.map((x) => x.id) : [];

const missingTranslations = [];
const missingGroups = [];
const staleTranslations = [];

if (translations && typeof translations === "object") {
	const seenGroups = new Set();
	for (const s of fresh.settings) {
		if (isNonEmptyString(s.group)) {
			seenGroups.add(s.group);
		}
		const t = translations[s.id];
		if (!t || typeof t !== "object") {
			missingTranslations.push(s.id);
			continue;
		}
		if (isNonEmptyString(s.label) && !isNonEmptyString(t.label)) {
			missingTranslations.push(`${s.id}.label`);
		}
		if (!isNonEmptyString(t.desc)) {
			missingTranslations.push(`${s.id}.desc`);
		}
	}

	const groupsMap =
		translations._groups && typeof translations._groups === "object"
			? translations._groups
			: {};
	for (const group of seenGroups) {
		if (!isNonEmptyString(groupsMap[group])) {
			missingGroups.push(group);
		}
	}

	for (const key of Object.keys(translations)) {
		if (key === "_groups") continue;
		if (!freshById.has(key)) {
			staleTranslations.push(key);
		}
	}
}

missingTranslations.sort();
missingGroups.sort();
staleTranslations.sort();

const report = {
	newVersion: fresh.version,
	previousVersion: prevVersion ?? null,
	versionBumped,
	versionComparison,
	baselineKind,
	counts: {
		freshKeys: freshById.size,
		baselineKeys: prevById ? prevById.size : 0,
		added: added.length,
		removed: removed.length,
		fingerprintChanged: fingerprintChanged.length,
		staleEvidence: staleEvidence.length,
		needsReviewOnVersionBump: needsReviewOnVersionBump.length,
		missingTranslations: missingTranslations.length,
		missingGroups: missingGroups.length,
		staleTranslations: staleTranslations.length,
	},
	added,
	removed,
	fingerprintChanged,
	staleEvidence,
	needsReviewOnVersionBump,
	missingTranslations,
	missingGroups,
	staleTranslations,
};

const text = JSON.stringify(report, null, 2);
if (outPath) {
	await mkdir(dirname(outPath), { recursive: true });
	await writeFile(outPath, text);
} else {
	console.log(text);
}
