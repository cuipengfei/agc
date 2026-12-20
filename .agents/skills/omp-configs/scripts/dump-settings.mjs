import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";

const HELP = `Usage: bun dump-settings.mjs [--out <path>] [outPath]

Dump all OMP settings descriptors and redacted effective values to JSON,
plus six extra surfaces: builtin slash commands, keybindings, mentions,
magic keywords, internal URL schemes, and CLI commands.

Options:
  --out <path>   Output JSON path (default: ../cache/settings.json)
  -h, --help     Show this help message and exit

Environment:
  OMP_SRC        OMP source root (default: ~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src)
  OMP_AGENT_DIR  OMP agent config dir (default: ~/.omp/agent)
  OMP_PROBE_CWD  Probe working directory for project-level overrides (default: /tmp)
`;

const { values, positionals } = parseArgs({
	args: process.argv.slice(2),
	options: {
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
	throw new Error(`Expected at most 1 positional argument [outPath], got ${positionals.length}`);
}

if (values.out && positionals.length > 0) {
	throw new Error("Specify either --out <path> or positional [outPath], not both");
}

const outPath = values.out ?? positionals[0] ?? join(import.meta.dir, "../cache/settings.json");

// Resolve the installed OMP source root (holds config/all-settings.ts).
// Override with OMP_SRC when the global install lives elsewhere.
function resolveOmpSrc() {
	const candidates = [
		process.env.OMP_SRC,
		join(homedir(), ".bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src"),
	].filter(Boolean);
	for (const c of candidates) {
		if (existsSync(join(c, "config/all-settings.ts"))) return c;
	}
	throw new Error(
		"Cannot locate OMP source. Set OMP_SRC to <global>/node_modules/@oh-my-pi/pi-coding-agent/src",
	);
}

const SRC = resolveOmpSrc();

// Each surface module is optional; missing or unimportable modules yield an empty surface.
async function loadSurface(relPath) {
	const full = join(SRC, relPath);
	if (!existsSync(full)) return null;
	try {
		return await import(full);
	} catch (err) {
		console.warn(`[omp-configs] failed to load surface ${relPath}: ${err instanceof Error ? err.message : String(err)}`);
		return null;
	}
}

// config/settings.ts registers omp:legacy-pi-shim, which intercepts @oh-my-pi/pi-ai under Bun 1.5.
const slashMod = await loadSurface("slash-commands/builtin-registry.ts");
const { orderedSettings } = await import(join(SRC, "config/all-settings.ts"));
const { settingValuesEqual } = await import(join(SRC, "config/registry.ts"));
const { Settings } = await import(join(SRC, "config/settings.ts"));

const displayEntries = orderedSettings().map((s) => ({
	path: s.id,
	type: s.type,
	defaultValue: s.default,
	ui: s.ui,
	enumValues: s.enumValues,
	credential: s.isCredential,
}));
let tuiEditableIds;
if (existsSync(join(SRC, "config/settings-defs.ts"))) {
	const { getAllSettingDefs } = await import(join(SRC, "config/settings-defs.ts"));
	tuiEditableIds = new Set(getAllSettingDefs(displayEntries).map((d) => d.path));
} else {
	tuiEditableIds = new Set(orderedSettings().filter((setting) => {
		if (!setting.ui) return false;
		const hasOptions = Boolean(setting.ui.options) && setting.ui.options !== "runtime";
		switch (setting.type) {
			case "number": return hasOptions;
			case "array": return setting.ui.editor === "json" || hasOptions;
			case "boolean":
			case "enum":
			case "string":
			case "record": return true;
			default: return false;
		}
	}).map((setting) => setting.id));
}

const agentDir = process.env.OMP_AGENT_DIR ?? join(homedir(), ".omp/agent");
const cwd = process.env.OMP_PROBE_CWD ?? "/tmp";
const settings = await Settings.loadReadOnly({ agentDir, cwd });

// Read OMP version from the package.json beside the source root.
let version = "unknown";
try {
	const pkg = await import(join(SRC, "../package.json"), { with: { type: "json" } });
	version = pkg.default?.version ?? pkg.version ?? "unknown";
} catch {}

// A key's explanation must be regenerated when anything the explanation
// depends on changes. The fingerprint covers the whole descriptor, including
// validate/normalize source — a normalize edit alone flips the hash.
// Limitation: behavior living in consuming code (not the descriptor) cannot
// be seen here; report-gaps flags descriptor-unchanged keys on version bumps.
function fingerprint(setting) {
	const def = setting.definition;
	const shape = {
		id: setting.id,
		type: setting.type,
		default: setting.default ?? null,
		enumValues: setting.enumValues ?? null,
		credential: setting.isCredential,
		ui: setting.ui
			? {
					tab: setting.ui.tab ?? null,
					group: setting.ui.group ?? null,
					label: setting.ui.label ?? null,
					description: setting.ui.description ?? null,
				}
			: null,
		pathScoped: def.pathScoped ?? null,
		items: def.items ?? null,
		normalize: def.normalize ? String(def.normalize) : null,
		validate: def.validate ? String(def.validate) : null,
	};
	return createHash("sha256").update(JSON.stringify(shape)).digest("hex").slice(0, 16);
}

function isRemoteUrl(value) {
	return (
		typeof value === "string" &&
		/^https?:\/\//i.test(value) &&
		!/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:|\/|$)/i.test(value)
	);
}

function looksLikeSecret(value) {
	if (typeof value !== "string" || value.length < 20) return false;
	return (
		/^(sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|gho_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]{20,}|AKIA[0-9A-Z]{16}|hf_[A-Za-z0-9]{16,})$/.test(value)
	);
}

// 只处理已配置的值：默认值是源码常量（公网 URL 等非机密保留），用户配置里的
// 嵌套远程 URL 与未标记 isCredential 的密钥形态字面值才是盲区。空串、localhost、
// 无凭据结构原样保留，只替换敏感叶子。
function redactLeaves(value) {
	if (typeof value === "string") {
		if (value.length === 0) return value;
		if (isRemoteUrl(value) || looksLikeSecret(value)) return "<redacted>";
		return value;
	}
	if (Array.isArray(value)) return value.map(redactLeaves);
	if (value && typeof value === "object") {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redactLeaves(v)]));
	}
	return value;
}

function redact(setting, value, configured = false) {
	if (setting.isCredential) {
		if (value == null) return value;
		if (typeof value === "string" && value.length === 0) return value;
		return "<redacted>";
	}
	if (!configured || value == null) return value;
	return redactLeaves(value);
}

const rows = [];
let effectiveDefault = 0;
for (const setting of orderedSettings()) {
	const def = setting.default;
	const effective = setting.get(settings);
	const isDefault = settingValuesEqual(effective, def);
	const configured = settings.isConfigured(setting);
	if (isDefault) effectiveDefault++;
	rows.push({
		id: setting.id,
		type: setting.type,
		group: setting.ui?.group ?? null,
		label: setting.ui?.label ?? null,
		description: setting.ui?.description ?? null,
		items: setting.definition.items ?? null,
		normalize: setting.definition.normalize ? String(setting.definition.normalize) : null,
		validate: setting.definition.validate ? String(setting.definition.validate) : null,
		default: redact(setting, def) ?? null,
		enumValues: setting.enumValues ?? null,
		credential: setting.isCredential,
		tuiEditable: tuiEditableIds.has(setting.id),
		effective: redact(setting, effective, configured) ?? null,
		configured,
		isDefault,
		// unset = never set; default-explicit = set to the default; customized = differs
		status: isDefault ? (configured ? "default-explicit" : "unset") : "customized",
		fingerprint: fingerprint(setting),
	});
}

// --- Non-setting surfaces -------------------------------------------------

function fp(value) {
	return createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);
}

const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const withFingerprint = (item) => ({ ...item, fingerprint: fp(item) });

const slashCommands = (slashMod?.BUILTIN_SLASH_COMMANDS ?? [])
	.map((c) => ({
		id: c.name,
		name: c.name,
		aliases: Array.isArray(c.aliases) ? [...c.aliases] : [],
		description: c.description ?? "",
		allowArgs: Boolean(c.allowArgs),
		subcommands: Array.isArray(c.subcommands)
			? c.subcommands.map((s) => ({ name: s.name, description: s.description ?? "" }))
			: [],
		inlineHint: typeof c.inlineHint === "string" ? c.inlineHint : null,
	}))
	.sort(byId)
	.map(withFingerprint);

const kbMod = await loadSurface("config/keybindings/app-keybindings.ts");
const kfMod = await loadSurface("config/keybindings/config-file.ts");
// No writeBackPath: strictly read-only, keybindings.json is never written back.
const userBindings = kfMod?.loadKeybindingsFile
	? kfMod.loadKeybindingsFile(join(agentDir, "keybindings.json")).config
	: {};
const normalizeKeys = (v) =>
	Array.isArray(v) ? v.map(String) : typeof v === "string" && v.length > 0 ? [v] : [];
const keybindings = Object.entries(kbMod?.KEYBINDINGS ?? {})
	.map(([id, def]) => {
		const defaultKeys = normalizeKeys(def.defaultKeys);
		const configured = Object.prototype.hasOwnProperty.call(userBindings, id);
		const effectiveKeys = configured ? normalizeKeys(userBindings[id]) : defaultKeys;
		const isDefault = JSON.stringify(effectiveKeys) === JSON.stringify(defaultKeys);
		return {
			id,
			scope: id.startsWith("tui.") ? "tui" : "app",
			description: def.description ?? "",
			defaultKeys,
			effectiveKeys,
			configured,
			isDefault,
			// unset = never set; default-explicit = set to the default; customized = differs
			status: isDefault ? (configured ? "default-explicit" : "unset") : "customized",
		};
	})
	.sort(byId)
	.map((kb) => ({
		...kb,
		fingerprint: fp({ id: kb.id, scope: kb.scope, description: kb.description, defaultKeys: kb.defaultKeys }),
	}));

const mentionMod = await loadSurface("autocomplete/mentions/index.ts");
const preludeMod = await loadSurface("eval/mentionable-preludes.ts");
const mentions = [
	...(mentionMod?.MENTION_SCOPES ?? []).map((s) => ({
		id: `scope:${s.id}`,
		kind: "scope",
		name: s.id,
		label: s.label ?? s.id,
		namespace: s.namespace ?? null,
		category: s.category ?? null,
		description: null,
		settingId: null,
	})),
	...(preludeMod?.MENTIONABLE_PRELUDES ?? []).map((p) => ({
		id: `prelude:${p.name}`,
		kind: "prelude",
		name: p.name,
		label: p.label ?? p.name,
		namespace: "int",
		category: "integrations",
		description: p.description ?? null,
		settingId: p.setting?.id ?? null,
	})),
]
	.sort(byId)
	.map(withFingerprint);

const magicMod = await loadSurface("modes/magic-keywords.ts");
const magicKeywords = (magicMod?.MAGIC_KEYWORDS ?? [])
	.map((k) => ({
		id: k.id,
		word: k.word ?? k.id,
		label: k.label ?? k.id,
		description: k.description ?? "",
		settingId: `magicKeywords.${k.id}`,
	}))
	.sort(byId)
	.map(withFingerprint);

const urlsMod = await loadSurface("internal-urls/index.ts");
const internalUrls = Object.entries(urlsMod ?? {})
	.filter(([exportName, val]) => exportName.endsWith("ProtocolHandler") && typeof val === "function")
	.flatMap(([exportName, Ctor]) => {
		const scheme = String(Ctor).match(/scheme\s*=\s*["']([^"']+)["']/)?.[1];
		return scheme ? [{ id: scheme, scheme, handler: exportName }] : [];
	})
	.sort(byId)
	.map(withFingerprint);

const cliHelpMod = await loadSurface("cli/command-help.ts");
const cliCommands = Object.entries(cliHelpMod ?? {})
	.filter(
		([exportName, val]) =>
			exportName.endsWith("Help") &&
			val && typeof val === "object" &&
			typeof val.description === "string",
	)
	.map(([exportName, val]) => {
		const name = exportName.replace(/Help$/, "").replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
		return { id: name, name, exportName, description: val.description };
	})
	.sort(byId)
	.map(withFingerprint);

const surfaces = { slashCommands, keybindings, mentions, magicKeywords, internalUrls, cliCommands };

const out = {
	version,
	generatedAt: new Date().toISOString(),
	agentDir,
	probeCwd: cwd,
	counts: {
		total: rows.length,
		effectiveDefault,
		customized: rows.length - effectiveDefault,
		credentials: rows.filter((r) => r.credential).length,
		configOnly: rows.filter((r) => !r.tuiEditable).length,
		slashCommands: slashCommands.length,
		keybindings: keybindings.length,
		keybindingsCustomized: keybindings.filter((k) => k.status === "customized").length,
		mentions: mentions.length,
		magicKeywords: magicKeywords.length,
		internalUrls: internalUrls.length,
		cliCommands: cliCommands.length,
	},
	settings: rows,
	surfaces,
};

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, JSON.stringify(out, null, 2));
console.log(
	`wrote ${outPath}: version=${version} total=${out.counts.total} onDefault=${out.counts.effectiveDefault} customized=${out.counts.customized} credentials=${out.counts.credentials} configOnly=${out.counts.configOnly} slashCommands=${out.counts.slashCommands} keybindings=${out.counts.keybindings}/${out.counts.keybindingsCustomized} mentions=${out.counts.mentions} magicKeywords=${out.counts.magicKeywords} internalUrls=${out.counts.internalUrls} cliCommands=${out.counts.cliCommands}`,
);
