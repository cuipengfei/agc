import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";

const HELP = `Usage: bun render-html.mjs [options] [settings.json] [out.html]

Render a self-contained local HTML overview from a redacted OMP settings snapshot.
Tabs cover settings plus slashCommands / keybindings / mentions / magicKeywords /
internalUrls / cliCommands surfaces; incomplete Tier-1 surface translations
(_surfaces) abort the render with the missing-entry list.

Options:
  --tr <path>        Path to translations.json (default: ../translations.json)
  --evidence <path>  Path to behavior-evidence.json (default: ../behavior-evidence.json)
  --out <path>       Output HTML path (default: ../cache/settings.html)
  -h, --help         Show this help message
`;

const parsed = parseArgs({
	args: process.argv.slice(2),
	allowPositionals: true,
	options: {
		tr: { type: "string" },
		evidence: { type: "string" },
		out: { type: "string" },
		help: { type: "boolean", short: "h", default: false },
	},
});

if (parsed.values.help) {
	console.log(HELP.trimEnd());
	process.exit(0);
}

if (parsed.positionals.length > 2) {
	throw new Error("参数过多：最多接受 [settings.json] [out.html] 两个位置参数");
}
if (parsed.values.out && parsed.positionals.length >= 2) {
	throw new Error("不能同时传入 --out 与第二个位置参数 [out.html]");
}

const settingsPath =
	parsed.positionals[0] ?? join(import.meta.dir, "../cache/settings.json");
const outPath =
	parsed.values.out ??
	parsed.positionals[1] ??
	join(import.meta.dir, "../cache/settings.html");
const trPath = parsed.values.tr ?? join(import.meta.dir, "../translations.json");
const explicitEvidence = parsed.values.evidence;
const evidencePath =
	explicitEvidence ?? join(import.meta.dir, "../behavior-evidence.json");

if (!existsSync(settingsPath)) {
	throw new Error(`快照文件不存在：${settingsPath}`);
}
if (!existsSync(trPath)) {
	throw new Error(`translations.json 缺失：${trPath}`);
}
if (explicitEvidence && !existsSync(explicitEvidence)) {
	throw new Error(`--evidence 指定的文件不存在：${explicitEvidence}`);
}

const raw = await readFile(settingsPath, "utf8");
const src = JSON.parse(raw);
const version = src.version ?? "unknown";
// < breaks out of the script tag and of HTML parsing; \u003c is valid JSON
// and renders identically after JSON.parse, so inline the blob escaped.
const data = raw.replace(/</g, "\\u003c");

const trRaw = await readFile(trPath, "utf8");
const T = JSON.parse(trRaw);
const trData = trRaw.replace(/</g, "\\u003c");

// 写 HTML 前校验翻译覆盖：每个键都必须有非空中文 desc、源里有 label 的键必须有非空 label，
// 任何分组缺译名都终止，不允许渲染出空格或英文。
const gaps = [];
for (const s of src.settings) {
	const t = T[s.id];
	if (!t) {
		gaps.push(s.id);
		continue;
	}
	if (s.label && !t.label) gaps.push(`${s.id}.label`);
	if (!t.desc) gaps.push(`${s.id}.desc`);
}
for (const g of new Set(src.settings.map((s) => s.group).filter(Boolean))) {
	if (!T._groups?.[g]) gaps.push(`group:${g}`);
}
// Tier-1 surfaces（斜杠命令/快捷键/@ 引用/魔法词）同样设翻译门槛：快照里有数据的
// 每一项都必须有非空中文 desc，源里带 label 的还必须有非空中文 label；
// 快照无 surfaces 或该数组为空（最小 fixture）时跳过；Tier-2（internalUrls/cliCommands）不设门槛。
const TRANSLATED_SURFACES = ["slashCommands", "keybindings", "mentions", "magicKeywords"];
const LABEL_SURFACES = new Set(["mentions", "magicKeywords"]);
for (const surface of TRANSLATED_SURFACES) {
	const arr = src.surfaces?.[surface];
	if (!Array.isArray(arr) || arr.length === 0) continue;
	for (const item of arr) {
		const t = T._surfaces?.[surface]?.[item.id];
		if (!t) {
			gaps.push(`${surface}:${item.id}`);
			continue;
		}
		if (LABEL_SURFACES.has(surface) && item.label && !t.label) {
			gaps.push(`${surface}:${item.id}.label`);
		}
		if (!t.desc) gaps.push(`${surface}:${item.id}.desc`);
	}
}
if (gaps.length) {
	throw new Error(
		`translations.json 覆盖不全（${gaps.length} 项），已终止：\n${gaps.join("\n")}`,
	);
}

// 兼容读取 v2 逐键证据与 v1 顶层版本证据，统一规范为 { id: { version, paths } }
function normalizeEvidence(rawObj) {
	const out = {};
	if (!rawObj || typeof rawObj !== "object") return out;
	const entries = rawObj.settings;
	if (!entries || typeof entries !== "object") return out;
	const topVersion = typeof rawObj.version === "string" ? rawObj.version : null;
	for (const [id, entry] of Object.entries(entries)) {
		if (Array.isArray(entry)) {
			out[id] = { version: topVersion, paths: entry };
		} else if (entry && typeof entry === "object") {
			out[id] = {
				version: typeof entry.version === "string" ? entry.version : topVersion,
				paths: Array.isArray(entry.paths) ? entry.paths : [],
			};
		}
	}
	return out;
}

let evidenceMap = {};
if (existsSync(evidencePath)) {
	evidenceMap = normalizeEvidence(
		JSON.parse(await readFile(evidencePath, "utf8")),
	);
}
const evData = JSON.stringify(evidenceMap).replace(/</g, "\\u003c");

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>OMP ${escapeHtml(version)} 配置总览</title>
<style>
:root {
  --bg: #0d1117;
  --surface: #151b23;
  --surface-alt: #121820;
  --surface-hover: #1b2330;
  --border: #262e3a;
  --border-subtle: #1d2430;
  --text: #e6edf3;
  --text-muted: #8b949e;
  --text-dim: #6e7681;
  --code-bg: #1c232e;
  --accent: #58a6ff;
  --custom-bg: #122b1d;
  --custom-fg: #7ee787;
  --custom-bar: #3fb950;
  --explicit-bg: #2e2412;
  --explicit-fg: #e3b341;
  --unset-bg: #1c2333;
  --unset-fg: #9eb3d6;
  --cred-bg: #321c1c;
  --cred-fg: #ffa198;
  --cfgonly-bg: #2a2138;
  --cfgonly-fg: #d2a8ff;
  --ev-ok-bg: #13282e;
  --ev-ok-fg: #79c0ff;
  --ev-stale-bg: #302210;
  --ev-stale-fg: #f0b45b;
  --pill-bg: #1b222c;
  --pill-border: #2c3544;
  --focus: rgba(88, 166, 255, 0.35);
}
[data-theme="light"] {
  --bg: #f6f8fa;
  --surface: #ffffff;
  --surface-alt: #f0f3f6;
  --surface-hover: #f3f6fa;
  --border: #d8dee4;
  --border-subtle: #eaeef2;
  --text: #1f2328;
  --text-muted: #57606a;
  --text-dim: #6e7781;
  --code-bg: #eff2f5;
  --accent: #0969da;
  --custom-bg: #dafbe1;
  --custom-fg: #116329;
  --custom-bar: #1a7f37;
  --explicit-bg: #fff8c5;
  --explicit-fg: #7d4e00;
  --unset-bg: #eaeef2;
  --unset-fg: #424a53;
  --cred-bg: #ffebe9;
  --cred-fg: #a40e26;
  --cfgonly-bg: #fbefff;
  --cfgonly-fg: #8250df;
  --ev-ok-bg: #ddf4ff;
  --ev-ok-fg: #0550ae;
  --ev-stale-bg: #fff1dc;
  --ev-stale-fg: #9a5200;
  --pill-bg: #f3f5f7;
  --pill-border: #d0d7de;
  --focus: rgba(9, 105, 218, 0.25);
}
* { box-sizing: border-box; }
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif;
  margin: 0;
  color: var(--text);
  background: var(--bg);
  line-height: 1.5;
  font-size: 13px;
}
.page {
  max-width: 1560px;
  margin: 0 auto;
  padding: 20px 24px 40px;
}
.header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px 16px;
  margin-bottom: 14px;
}
.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
h1 {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
  letter-spacing: -0.01em;
}
.ver-badge {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--accent);
}
.meta {
  color: var(--text-muted);
  font-size: 12px;
  margin-top: 4px;
}
.caveat {
  color: var(--text-dim);
  font-size: 12px;
  margin-top: 2px;
}
.theme-btn {
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-size: 12px;
  cursor: pointer;
}
.theme-btn:hover { background: var(--surface-hover); }

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}
.stat-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  font-size: 12px;
  cursor: pointer;
  user-select: none;
}
.stat-pill strong {
  color: var(--text);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.stat-pill:hover { border-color: var(--accent); }
.stat-pill.active {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--focus);
}
.stat-pill[data-kind="total"] { cursor: default; }
.stat-pill[data-kind="total"]:hover { border-color: var(--border); }
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
}
.dot-custom { background: var(--custom-bar); }
.dot-explicit { background: var(--explicit-fg); }
.dot-unset { background: var(--unset-fg); }
.dot-cred { background: var(--cred-fg); }
.dot-cfgonly { background: var(--cfgonly-fg); }
.dot-ev { background: var(--ev-ok-fg); }

.toolbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--bg);
  padding: 10px 0;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.search-wrap {
  position: relative;
  flex: 1 1 260px;
  max-width: 420px;
}
.search-wrap input {
  width: 100%;
  padding: 6px 28px 6px 10px;
}
.search-clear {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 14px;
  padding: 0 4px;
  display: none;
}
.search-clear.show { display: block; }
input, select, .btn-reset {
  padding: 6px 9px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 12.5px;
  background: var(--surface);
  color: var(--text);
}
input:focus, select:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--focus);
}
.chk {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  color: var(--text-muted);
  cursor: pointer;
  padding: 4px 6px;
}
.btn-reset {
  cursor: pointer;
  color: var(--text-muted);
}
.btn-reset:hover { color: var(--text); background: var(--surface-hover); }
.count {
  margin-left: auto;
  color: var(--text-muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.table-wrap {
  margin-top: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;
}
table {
  border-collapse: collapse;
  width: 100%;
  table-layout: fixed;
}
thead th {
  background: var(--surface-alt);
  border-bottom: 1px solid var(--border);
  padding: 9px 10px;
  text-align: left;
  font-weight: 600;
  font-size: 12px;
  color: var(--text-muted);
  user-select: none;
}
thead th[data-k] { cursor: pointer; }
thead th[data-k]:hover { color: var(--text); }
thead th.sort-asc::after { content: " ↑"; color: var(--accent); }
thead th.sort-desc::after { content: " ↓"; color: var(--accent); }
col.c-key { width: 21%; }
col.c-grp { width: 11%; }
col.c-st { width: 8%; }
col.c-def { width: 12%; }
col.c-eff { width: 12%; }
col.c-desc { width: 36%; }

tbody tr {
  border-bottom: 1px solid var(--border-subtle);
}
tbody tr:last-child { border-bottom: none; }
tbody tr:hover { background: var(--surface-hover); }
tbody tr.st-customized td:first-child {
  box-shadow: inset 3px 0 0 var(--custom-bar);
}
td {
  padding: 9px 10px;
  vertical-align: top;
  word-wrap: break-word;
}

.key-line {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}
.key-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  font-weight: 600;
  color: var(--text);
  word-break: break-all;
}
.copy-btn {
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-dim);
  font-size: 11px;
  padding: 0 4px;
  border-radius: 4px;
  cursor: pointer;
  opacity: 0;
}
tr:hover .copy-btn, .copy-btn:focus, .copy-btn.copied { opacity: 1; }
.copy-btn:hover { border-color: var(--border); color: var(--text); background: var(--surface-alt); }
.copy-btn.copied { color: var(--custom-fg); }
.label-sub {
  color: var(--text-muted);
  font-size: 12px;
  margin-top: 2px;
}
.cred-tag {
  font-size: 10.5px;
  padding: 0 5px;
  border-radius: 4px;
  background: var(--cred-bg);
  color: var(--cred-fg);
}
.cfg-only-tag {
  font-size: 10.5px;
  padding: 0 5px;
  border-radius: 4px;
  background: var(--cfgonly-bg);
  color: var(--cfgonly-fg);
}

.grp-name { font-size: 12px; color: var(--text); }
.type-tag {
  display: inline-block;
  margin-top: 3px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  color: var(--text-dim);
  background: var(--pill-bg);
  border: 1px solid var(--pill-border);
  padding: 0 5px;
  border-radius: 4px;
}

.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
}
.b-unset { background: var(--unset-bg); color: var(--unset-fg); }
.b-default-explicit { background: var(--explicit-bg); color: var(--explicit-fg); }
.b-customized { background: var(--custom-bg); color: var(--custom-fg); }

.val-code {
  display: inline-block;
  max-width: 100%;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  background: var(--code-bg);
  padding: 2px 5px;
  border-radius: 4px;
  word-break: break-all;
  white-space: pre-wrap;
}
.val-block {
  display: block;
  max-height: 130px;
  overflow: auto;
  margin: 0;
  padding: 5px 7px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  line-height: 1.4;
  background: var(--code-bg);
  border-radius: 5px;
  white-space: pre;
}
.val-muted {
  color: var(--text-dim);
  font-size: 12px;
}
.same-note {
  display: block;
  margin-top: 3px;
  font-size: 11px;
  color: var(--text-dim);
}

.desc-text {
  color: var(--text);
  font-size: 12.5px;
  line-height: 1.55;
}
.opts-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
}
.opts-label {
  font-size: 11px;
  color: var(--text-dim);
}
.opt-pill {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--pill-bg);
  border: 1px solid var(--pill-border);
  color: var(--text-muted);
}

.ev-box {
  margin-top: 7px;
}
.ev-box summary {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  list-style: none;
  cursor: pointer;
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 4px;
  user-select: none;
}
.ev-box summary::-webkit-details-marker { display: none; }
.ev-ok summary { background: var(--ev-ok-bg); color: var(--ev-ok-fg); }
.ev-stale summary { background: var(--ev-stale-bg); color: var(--ev-stale-fg); }
.ev-paths {
  margin: 5px 0 0;
  padding: 6px 8px;
  background: var(--surface-alt);
  border: 1px solid var(--border-subtle);
  border-radius: 5px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  color: var(--text-muted);
  list-style: none;
}
.ev-paths li + li { margin-top: 2px; }

.empty-state {
  padding: 36px 16px;
  text-align: center;
  color: var(--text-muted);
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 12px;
}
.tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--text-muted);
  font-size: 13px;
  cursor: pointer;
}
.tab strong { font-weight: 600; font-variant-numeric: tabular-nums; color: var(--text-dim); }
.tab:hover { color: var(--text); background: var(--surface-hover); }
.tab.active {
  color: var(--text);
  background: var(--surface);
  border-color: var(--border);
  box-shadow: 0 0 0 2px var(--focus);
}
.tab.active strong { color: var(--accent); }
.surf-view { margin-top: 10px; }
.surf-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.surf-toolbar .search-wrap { flex: 1 1 260px; max-width: 420px; }
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 10px;
}
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 12px;
  min-width: 0;
}
.card-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}
.card-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--accent);
  background: var(--code-bg);
  padding: 2px 6px;
  border-radius: 4px;
  word-break: break-all;
}
.card .desc-text { margin-top: 5px; }
.desc-en {
  color: var(--text-dim);
  font-size: 12px;
  margin-top: 3px;
  line-height: 1.5;
}
.kbd-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
  font-size: 12px;
  color: var(--text-muted);
}
kbd {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--pill-bg);
  border: 1px solid var(--pill-border);
  border-bottom-width: 2px;
  color: var(--text);
}
.sub-box { margin-top: 7px; }
.sub-box summary {
  display: inline-flex;
  align-items: center;
  list-style: none;
  cursor: pointer;
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 4px;
  user-select: none;
  background: var(--pill-bg);
  border: 1px solid var(--pill-border);
  color: var(--text-muted);
}
.sub-box summary::-webkit-details-marker { display: none; }
.sub-box .ev-paths { margin-top: 5px; }
.link-pill { cursor: pointer; }
.link-pill:hover { color: var(--accent); border-color: var(--accent); }

@media (max-width: 960px) {
  .page { padding: 12px 12px 28px; }
  .table-wrap { background: transparent; border: none; border-radius: 0; }
  colgroup, thead { display: none; }
  table, tbody, tr, td { display: block; width: 100%; }
  tbody tr {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    margin-bottom: 10px;
    padding: 10px 12px;
  }
  tbody tr.st-customized td:first-child { box-shadow: none; }
  tbody tr.st-customized { border-left: 3px solid var(--custom-bar); }
  td { padding: 3px 0; border: none; }
  .copy-btn { opacity: 1; }
  td[data-col="grp"]::before { content: "分组与类型："; color: var(--text-dim); font-size: 11.5px; }
  td[data-col="def"]::before { content: "默认值："; color: var(--text-dim); font-size: 11.5px; display: block; margin-bottom: 2px; }
  td[data-col="eff"]::before { content: "配置文件值："; color: var(--text-dim); font-size: 11.5px; display: block; margin-bottom: 2px; }
  td[data-col="desc"] { margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--border-subtle); }
  .count { margin-left: 0; width: 100%; }
  .cards { grid-template-columns: 1fr; }
}
</style>
</head>
<body>
<div class="page">
  <header class="header">
    <div>
      <div class="title-row">
        <h1>OMP 配置总览</h1>
        <span class="ver-badge" id="v"></span>
      </div>
      <div class="meta" id="meta"></div>
      <div class="caveat">配置文件值（effective）由 Settings.loadReadOnly 解析，不包含环境变量与命令行覆盖。</div>
    </div>
    <button class="theme-btn" id="themeBtn" type="button">切换浅色</button>
  </header>

  <nav class="tabs" id="tabs"></nav>

  <div id="view-settings">
  <section class="stats" id="stats"></section>

  <section class="toolbar">
    <div class="search-wrap">
      <input id="q" placeholder="搜索 key / 中文名 / 说明 / 枚举（按 / 聚焦）" autocomplete="off">
      <button class="search-clear" id="qClear" type="button" title="清空搜索">×</button>
    </div>
    <select id="status">
      <option value="">全部状态</option>
      <option value="customized">已修改</option>
      <option value="default-explicit">显式默认</option>
      <option value="unset">未设置</option>
    </select>
    <select id="group"><option value="">全部分组</option></select>
    <select id="evFilter">
      <option value="">全部证据</option>
      <option value="any">有源码证据</option>
      <option value="stale">证据版本滞后</option>
    </select>
    <label class="chk"><input type="checkbox" id="creds"> 只看凭据</label>
    <label class="chk"><input type="checkbox" id="configOnly"> 仅配置文件</label>
    <button class="btn-reset" id="resetBtn" type="button">重置</button>
    <span class="count" id="count"></span>
  </section>

  <div class="table-wrap">
    <table id="t">
      <colgroup>
        <col class="c-key"><col class="c-grp"><col class="c-st">
        <col class="c-def"><col class="c-eff"><col class="c-desc">
      </colgroup>
      <thead>
        <tr>
          <th data-k="id">设置项（Key / 名称）</th>
          <th data-k="group">分组 / 类型</th>
          <th data-k="status">状态</th>
          <th>默认值</th>
          <th>配置文件值</th>
          <th>说明与可选值</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
  </div>
  </div>

  <section class="surf-view" data-surface="slashCommands" hidden>
    <div class="surf-toolbar">
      <div class="search-wrap">
        <input class="surf-q" placeholder="搜索命令 / 别名 / 说明（按 / 聚焦）" autocomplete="off">
        <button class="search-clear" type="button" title="清空搜索">×</button>
      </div>
      <span class="count surf-count"></span>
    </div>
    <div class="cards"></div>
  </section>

  <section class="surf-view" data-surface="keybindings" hidden>
    <div class="surf-toolbar">
      <div class="search-wrap">
        <input class="surf-q" placeholder="搜索动作 / 按键 / 说明（按 / 聚焦）" autocomplete="off">
        <button class="search-clear" type="button" title="清空搜索">×</button>
      </div>
      <select class="surf-f" data-f="scope">
        <option value="">全部范围</option>
        <option value="app">app</option>
        <option value="tui">tui</option>
      </select>
      <select class="surf-f" data-f="status">
        <option value="">全部状态</option>
        <option value="customized">已修改</option>
        <option value="default-explicit">显式默认</option>
        <option value="unset">未设置</option>
      </select>
      <span class="count surf-count"></span>
    </div>
    <div class="cards"></div>
  </section>

  <section class="surf-view" data-surface="mentions" hidden>
    <div class="surf-toolbar">
      <div class="search-wrap">
        <input class="surf-q" placeholder="搜索触发词 / 标签 / 说明（按 / 聚焦）" autocomplete="off">
        <button class="search-clear" type="button" title="清空搜索">×</button>
      </div>
      <span class="count surf-count"></span>
    </div>
    <div class="cards"></div>
  </section>

  <section class="surf-view" data-surface="magicKeywords" hidden>
    <div class="surf-toolbar">
      <div class="search-wrap">
        <input class="surf-q" placeholder="搜索魔法词 / 标签 / 说明（按 / 聚焦）" autocomplete="off">
        <button class="search-clear" type="button" title="清空搜索">×</button>
      </div>
      <span class="count surf-count"></span>
    </div>
    <div class="cards"></div>
  </section>

  <section class="surf-view" data-surface="internalUrls" hidden>
    <div class="surf-toolbar">
      <div class="search-wrap">
        <input class="surf-q" placeholder="搜索 scheme / handler（按 / 聚焦）" autocomplete="off">
        <button class="search-clear" type="button" title="清空搜索">×</button>
      </div>
      <span class="count surf-count"></span>
    </div>
    <div class="cards"></div>
  </section>

  <section class="surf-view" data-surface="cliCommands" hidden>
    <div class="surf-toolbar">
      <div class="search-wrap">
        <input class="surf-q" placeholder="搜索子命令 / 说明（按 / 聚焦）" autocomplete="off">
        <button class="search-clear" type="button" title="清空搜索">×</button>
      </div>
      <span class="count surf-count"></span>
    </div>
    <div class="cards"></div>
  </section>
</div>

<script id="data" type="application/json">${data}</script>
<script id="tr" type="application/json">${trData}</script>
<script id="evidence" type="application/json">${evData}</script>
<script>
const D = JSON.parse(document.getElementById("data").textContent);
const T = JSON.parse(document.getElementById("tr").textContent);
const E = JSON.parse(document.getElementById("evidence").textContent);

const statusLabels = {
  unset: "未设置",
  "default-explicit": "显式默认",
  customized: "已修改"
};

const labelOf = s => (T[s.id] && T[s.id].label) || "";
const descOf = s => (T[s.id] && T[s.id].desc) || "";
const groupOf = g => (g && T._groups && T._groups[g]) || g || "未分组";
const evOf = id => E[id] || null;
const isEvStale = ev => Boolean(ev && ev.version && ev.version !== D.version);

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
  }[c]));
}

function formatVal(v) {
  if (v === null || v === undefined) return '<span class="val-muted">null</span>';
  if (typeof v === "string") {
    if (v === "") return '<span class="val-muted">""</span>';
    if (v.length > 48 || v.includes("\\n")) {
      return '<pre class="val-block">' + esc(v) + '</pre>';
    }
    return '<code class="val-code">' + esc(v) + '</code>';
  }
  if (typeof v === "boolean" || typeof v === "number") {
    return '<code class="val-code">' + esc(String(v)) + '</code>';
  }
  const compact = JSON.stringify(v);
  if (compact.length <= 36) {
    return '<code class="val-code">' + esc(compact) + '</code>';
  }
  return '<pre class="val-block">' + esc(JSON.stringify(v, null, 2)) + '</pre>';
}

function renderEffective(s) {
  if (s.status === "unset") {
    return '<span class="val-muted">— 沿用默认</span>';
  }
  const rendered = formatVal(s.effective);
  if (s.status === "default-explicit") {
    return rendered + '<span class="same-note">与默认一致</span>';
  }
  return rendered;
}

function renderOptions(s) {
  const vals = Array.isArray(s.enumValues) && s.enumValues.length
    ? s.enumValues
    : (s.items && Array.isArray(s.items.values) && s.items.values.length ? s.items.values : null);
  if (!vals) return "";
  return '<div class="opts-row"><span class="opts-label">可选值</span>' +
    vals.map(v => '<span class="opt-pill">' + esc(String(v)) + '</span>').join("") +
    '</div>';
}

function renderEvidence(s) {
  const ev = evOf(s.id);
  if (!ev) return "";
  const stale = isEvStale(ev);
  const verText = ev.version ? "v" + ev.version : "未标版本";
  const summary = stale
    ? "源码证据 " + verText + "（早于当前 v" + D.version + "）"
    : "源码证据 " + verText;
  const paths = (ev.paths || []).map(p => "<li>" + esc(p) + "</li>").join("");
  return '<details class="ev-box ' + (stale ? "ev-stale" : "ev-ok") + '">' +
    '<summary>' + esc(summary) + ' · ' + (ev.paths ? ev.paths.length : 0) + ' 处</summary>' +
    '<ul class="ev-paths">' + paths + '</ul></details>';
}

// Header & stats
document.getElementById("v").textContent = "v" + D.version;
const genTime = D.generatedAt ? D.generatedAt.replace("T", " ").replace(/\\.\\d+Z$/, " UTC") : "";
document.getElementById("meta").textContent =
  "生成于 " + genTime + (D.agentDir ? " · 配置目录 " + D.agentDir : "");

const counts = {
  total: D.settings.length,
  customized: D.settings.filter(s => s.status === "customized").length,
  explicit: D.settings.filter(s => s.status === "default-explicit").length,
  unset: D.settings.filter(s => s.status === "unset").length,
  creds: D.settings.filter(s => s.credential).length,
  configOnly: D.settings.filter(s => s.tuiEditable === false).length,
  evCount: D.settings.filter(s => Boolean(evOf(s.id))).length,
  evStale: D.settings.filter(s => isEvStale(evOf(s.id))).length
};

const statsEl = document.getElementById("stats");
const statDefs = [
  { kind: "total", label: "总计", num: counts.total },
  { kind: "status:customized", label: "已修改", num: counts.customized, dot: "dot-custom" },
  { kind: "status:default-explicit", label: "显式默认", num: counts.explicit, dot: "dot-explicit" },
  { kind: "status:unset", label: "未设置", num: counts.unset, dot: "dot-unset" },
  { kind: "creds", label: "凭据", num: counts.creds, dot: "dot-cred" },
  ...(counts.configOnly ? [{ kind: "configOnly", label: "仅配置文件", num: counts.configOnly, dot: "dot-cfgonly" }] : []),
  ...(counts.evCount ? [{ kind: "ev", label: "有源码证据" + (counts.evStale ? "（" + counts.evStale + " 旧版）" : ""), num: counts.evCount, dot: "dot-ev" }] : [])
];
statsEl.innerHTML = statDefs.map(d =>
  '<button type="button" class="stat-pill" data-kind="' + d.kind + '">' +
  (d.dot ? '<span class="dot ' + d.dot + '"></span>' : "") +
  '<span>' + esc(d.label) + '</span><strong>' + d.num + '</strong></button>'
).join("");

// Populate groups
const groups = [...new Set(D.settings.map(s => s.group).filter(Boolean))].sort((a, b) =>
  groupOf(a).localeCompare(groupOf(b), "zh-CN")
);
const gsel = document.getElementById("group");
for (const g of groups) {
  const o = document.createElement("option");
  o.value = g;
  o.textContent = groupOf(g);
  gsel.append(o);
}

// Theme toggle
const themeBtn = document.getElementById("themeBtn");
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  themeBtn.textContent = t === "light" ? "切换深色" : "切换浅色";
  try { localStorage.setItem("omp-configs-theme", t); } catch {}
}
let initTheme = "dark";
try {
  const saved = localStorage.getItem("omp-configs-theme");
  if (saved === "light" || saved === "dark") initTheme = saved;
} catch {}
applyTheme(initTheme);
themeBtn.addEventListener("click", () => {
  applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light");
});

// Filter & sort state
let sortK = "id";
let sortAsc = true;
const qInput = document.getElementById("q");
const qClear = document.getElementById("qClear");
const stSel = document.getElementById("status");
const evSel = document.getElementById("evFilter");
const credChk = document.getElementById("creds");
const cfgOnlyChk = document.getElementById("configOnly");

function syncStatHighlights() {
  statsEl.querySelectorAll(".stat-pill").forEach(btn => {
    const k = btn.dataset.kind;
    let on = false;
    if (k.startsWith("status:")) on = stSel.value === k.slice(7);
    else if (k === "creds") on = credChk.checked;
    else if (k === "configOnly") on = cfgOnlyChk.checked;
    else if (k === "ev") on = evSel.value !== "";
    btn.classList.toggle("active", on);
  });
}

function render() {
  const q = qInput.value.trim().toLowerCase();
  qClear.classList.toggle("show", q.length > 0);
  const st = stSel.value;
  const gr = gsel.value;
  const evF = evSel.value;
  const cr = credChk.checked;
  const co = cfgOnlyChk.checked;
  syncStatHighlights();

  const rows = D.settings.filter(s => {
    if (st && s.status !== st) return false;
    if (gr && s.group !== gr) return false;
    if (cr && !s.credential) return false;
    if (co && s.tuiEditable !== false) return false;
    if (evF === "any" && !evOf(s.id)) return false;
    if (evF === "stale" && !isEvStale(evOf(s.id))) return false;
    if (q) {
      const hay = [
        s.id,
        labelOf(s),
        descOf(s),
        s.description || "",
        groupOf(s.group),
        ...(s.enumValues || [])
      ].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  rows.sort((a, b) => {
    const keyVal = s => {
      if (sortK === "group") return groupOf(s.group) + " " + s.id;
      if (sortK === "status") return s.status + " " + s.id;
      return String(s[sortK] ?? "");
    };
    const x = keyVal(a), y = keyVal(b);
    return (x < y ? -1 : x > y ? 1 : 0) * (sortAsc ? 1 : -1);
  });

  document.querySelectorAll("thead th[data-k]").forEach(th => {
    th.classList.remove("sort-asc", "sort-desc");
    if (th.dataset.k === sortK) th.classList.add(sortAsc ? "sort-asc" : "sort-desc");
  });

  document.getElementById("count").textContent = "显示 " + rows.length + " / " + D.settings.length + " 项";
  const tbody = document.querySelector("tbody");
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">没有匹配的配置项，可调整筛选条件或点击“重置”。</td></tr>';
    return;
  }

  tbody.innerHTML = rows.map(s => {
    const lbl = labelOf(s);
    return '<tr class="st-' + s.status + (s.credential ? " cred" : "") + '">' +
      '<td data-col="key">' +
        '<div class="key-line">' +
          '<code class="key-code">' + esc(s.id) + '</code>' +
          (s.credential ? '<span class="cred-tag">凭据</span>' : '') +
          (s.tuiEditable === false ? '<span class="cfg-only-tag" title="不在 OMP TUI /settings 面板显示，需改 config.yml、环境变量或经 cfg:// 写入">仅配置</span>' : '') +
          '<button type="button" class="copy-btn" data-copy="' + esc(s.id) + '">复制</button>' +
        '</div>' +
        (lbl ? '<div class="label-sub">' + esc(lbl) + '</div>' : '') +
      '</td>' +
      '<td data-col="grp">' +
        '<div class="grp-name">' + esc(groupOf(s.group)) + '</div>' +
        '<span class="type-tag">' + esc(s.type) + '</span>' +
      '</td>' +
      '<td data-col="st"><span class="badge b-' + s.status + '">' + statusLabels[s.status] + '</span></td>' +
      '<td data-col="def">' + formatVal(s.default) + '</td>' +
      '<td data-col="eff">' + renderEffective(s) + '</td>' +
      '<td data-col="desc">' +
        '<div class="desc-text">' + esc(descOf(s)) + '</div>' +
        renderOptions(s) +
        renderEvidence(s) +
      '</td>' +
    '</tr>';
  }).join("");
}

statsEl.addEventListener("click", e => {
  const btn = e.target.closest(".stat-pill");
  if (!btn) return;
  const k = btn.dataset.kind;
  if (k.startsWith("status:")) {
    const target = k.slice(7);
    stSel.value = stSel.value === target ? "" : target;
    render();
  } else if (k === "creds") {
    credChk.checked = !credChk.checked;
    render();
  } else if (k === "configOnly") {
    cfgOnlyChk.checked = !cfgOnlyChk.checked;
    render();
  } else if (k === "ev") {
    evSel.value = evSel.value === "any" ? "" : "any";
    render();
  }
});

qClear.addEventListener("click", () => { qInput.value = ""; qInput.focus(); render(); });
document.getElementById("resetBtn").addEventListener("click", () => {
  qInput.value = "";
  stSel.value = "";
  gsel.value = "";
  evSel.value = "";
  credChk.checked = false;
  cfgOnlyChk.checked = false;
  render();
});

for (const el of [qInput, stSel, gsel, evSel, credChk, cfgOnlyChk]) {
  el.addEventListener("input", render);
  el.addEventListener("change", render);
}

document.querySelectorAll("thead th[data-k]").forEach(th => {
  th.addEventListener("click", () => {
    const k = th.dataset.k;
    sortAsc = sortK === k ? !sortAsc : true;
    sortK = k;
    render();
  });
});

document.querySelector("tbody").addEventListener("click", async e => {
  const btn = e.target.closest(".copy-btn");
  if (!btn) return;
  const text = btn.dataset.copy;
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = "已复制";
    btn.classList.add("copied");
    setTimeout(() => { btn.textContent = "复制"; btn.classList.remove("copied"); }, 1200);
  } catch {}
});

// ===== 多表面 tabs =====
const TAB_LABELS = {
  settings: "配置项",
  slashCommands: "斜杠命令",
  keybindings: "快捷键",
  mentions: "@ 引用",
  magicKeywords: "魔法词",
  internalUrls: "内部协议",
  cliCommands: "CLI 子命令"
};
const surfItems = k => (D.surfaces && Array.isArray(D.surfaces[k])) ? D.surfaces[k] : [];
const surfTr = (k, id) => (T._surfaces && T._surfaces[k] && T._surfaces[k][id]) || {};

const tabsEl = document.getElementById("tabs");
tabsEl.innerHTML = Object.keys(TAB_LABELS).map(k => ({ k: k, n: k === "settings" ? D.settings.length : surfItems(k).length }))
  .filter(t => t.k === "settings" || t.n > 0)
  .map(t => '<button type="button" class="tab" data-surface="' + t.k + '">' + esc(TAB_LABELS[t.k]) + '<strong>' + t.n + '</strong></button>')
  .join("");

const surfaceViews = {};
for (const v of document.querySelectorAll(".surf-view")) {
  const key = v.dataset.surface;
  const st = surfaceViews[key] = {
    v: v,
    q: v.querySelector(".surf-q"),
    clear: v.querySelector(".search-clear"),
    filters: Array.from(v.querySelectorAll(".surf-f")),
    cards: v.querySelector(".cards"),
    count: v.querySelector(".surf-count")
  };
  const rerender = () => renderSurface(key);
  st.q.addEventListener("input", rerender);
  st.clear.addEventListener("click", () => { st.q.value = ""; st.q.focus(); rerender(); });
  st.filters.forEach(f => f.addEventListener("change", rerender));
}

function settingLink(sid) {
  if (!sid) return "";
  return '<div class="opts-row"><span class="opts-label">关联设置</span>' +
    '<button type="button" class="opt-pill link-pill" data-setting="' + esc(sid) + '">' + esc(sid) + '</button></div>';
}

const kbdChips = keys => (keys || []).map(k => '<kbd>' + esc(k) + '</kbd>').join("");

const RENDERERS = {
  slashCommands: {
    hay: it => [
      it.name, (it.aliases || []).join(" "), it.description || "",
      surfTr("slashCommands", it.id).desc || "",
      (it.subcommands || []).map(sc => sc.name + " " + (sc.description || "")).join(" ")
    ].join(" "),
    card: it => {
      const tr = surfTr("slashCommands", it.id);
      const subs = it.subcommands || [];
      return '<div class="card">' +
        '<div class="card-head">' +
          '<code class="card-code">/' + esc(it.name) + '</code>' +
          (it.aliases || []).map(a => '<span class="opt-pill">' + esc(a) + '</span>').join("") +
        '</div>' +
        '<div class="desc-text">' + esc(tr.desc) + '</div>' +
        (it.description ? '<div class="desc-en">' + esc(it.description) + '</div>' : "") +
        ((it.allowArgs || it.inlineHint) ? '<div class="opts-row">' +
          (it.allowArgs ? '<span class="opt-pill">allowArgs</span>' : "") +
          (it.inlineHint ? '<span class="opt-pill">' + esc(it.inlineHint) + '</span>' : "") +
        '</div>' : "") +
        (subs.length ? '<details class="sub-box"><summary>子命令 ' + subs.length + ' 个</summary>' +
          '<ul class="ev-paths">' + subs.map(sc => '<li><code>' + esc(sc.name) + '</code>' + (sc.description ? " — " + esc(sc.description) : "") + '</li>').join("") + '</ul></details>' : "") +
      '</div>';
    }
  },
  keybindings: {
    hay: it => [
      it.id, it.description || "", surfTr("keybindings", it.id).desc || "",
      (it.defaultKeys || []).join(" "), (it.effectiveKeys || []).join(" ")
    ].join(" "),
    card: it => {
      const tr = surfTr("keybindings", it.id);
      return '<div class="card">' +
        '<div class="card-head">' +
          '<code class="card-code">' + esc(it.id) + '</code>' +
          '<span class="badge b-' + esc(it.status) + '">' + esc(statusLabels[it.status] || it.status) + '</span>' +
          '<span class="opt-pill">' + esc(it.scope) + '</span>' +
        '</div>' +
        '<div class="kbd-row"><span class="opts-label">默认</span>' + (kbdChips(it.defaultKeys) || '<span class="val-muted">—</span>') +
          '<span class="opts-label">生效</span>' + (kbdChips(it.effectiveKeys) || '<span class="val-muted">未绑定</span>') + '</div>' +
        '<div class="desc-text">' + esc(tr.desc) + '</div>' +
        (it.description ? '<div class="desc-en">' + esc(it.description) + '</div>' : "") +
      '</div>';
    }
  },
  mentions: {
    hay: it => [
      it.id, it.name, it.label || "", it.namespace || "", it.category || "",
      it.description || "", it.settingId || "",
      surfTr("mentions", it.id).label, surfTr("mentions", it.id).desc
    ].join(" "),
    card: it => {
      const tr = surfTr("mentions", it.id);
      const trigger = it.kind === "scope" ? "@" + (it.namespace || it.name) + ":" : "@" + it.name;
      return '<div class="card">' +
        '<div class="card-head">' +
          '<code class="card-code">' + esc(trigger) + '</code>' +
          '<span class="opt-pill">' + esc(it.kind) + '</span>' +
          (it.category ? '<span class="opt-pill">' + esc(it.category) + '</span>' : "") +
        '</div>' +
        (tr.label ? '<div class="label-sub">' + esc(tr.label) + '</div>' : "") +
        '<div class="desc-text">' + esc(tr.desc) + '</div>' +
        (it.description ? '<div class="desc-en">' + esc(it.description) + '</div>' : "") +
        settingLink(it.settingId) +
      '</div>';
    }
  },
  magicKeywords: {
    hay: it => [
      it.id, it.word, it.label || "", it.description || "", it.settingId || "",
      surfTr("magicKeywords", it.id).label, surfTr("magicKeywords", it.id).desc
    ].join(" "),
    card: it => {
      const tr = surfTr("magicKeywords", it.id);
      return '<div class="card">' +
        '<div class="card-head"><code class="card-code">' + esc(it.word) + '</code></div>' +
        (tr.label ? '<div class="label-sub">' + esc(tr.label) + '</div>' : "") +
        '<div class="desc-text">' + esc(tr.desc) + '</div>' +
        (it.description ? '<div class="desc-en">' + esc(it.description) + '</div>' : "") +
        settingLink(it.settingId) +
      '</div>';
    }
  },
  internalUrls: {
    hay: it => [it.id, it.scheme, it.handler].join(" "),
    card: it => '<div class="card">' +
      '<div class="card-head"><code class="card-code">' + esc(it.scheme) + '://</code></div>' +
      '<div class="kbd-row"><span class="opts-label">handler</span><code class="val-code">' + esc(it.handler) + '</code></div>' +
    '</div>'
  },
  cliCommands: {
    hay: it => [it.id, it.name, it.description || ""].join(" "),
    card: it => '<div class="card">' +
      '<div class="card-head"><code class="card-code">omp ' + esc(it.name) + '</code></div>' +
      (it.description ? '<div class="desc-en">' + esc(it.description) + '</div>' : "") +
    '</div>'
  }
};

function renderSurface(key) {
  const st = surfaceViews[key];
  if (!st) return;
  const items = surfItems(key);
  const q = st.q.value.trim().toLowerCase();
  st.clear.classList.toggle("show", q.length > 0);
  let rows = items;
  for (const f of st.filters) {
    if (f.value) rows = rows.filter(it => String(it[f.dataset.f] || "") === f.value);
  }
  if (q) rows = rows.filter(it => RENDERERS[key].hay(it).toLowerCase().includes(q));
  st.count.textContent = "显示 " + rows.length + " / " + items.length + " 项";
  st.cards.innerHTML = rows.length
    ? rows.map(RENDERERS[key].card).join("")
    : '<div class="empty-state">没有匹配项，可清空搜索或调整筛选。</div>';
}

let activeTab = "settings";
function activateTab(key) {
  activeTab = key;
  tabsEl.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.surface === key));
  document.getElementById("view-settings").hidden = key !== "settings";
  for (const k in surfaceViews) surfaceViews[k].v.hidden = k !== key;
}

tabsEl.addEventListener("click", e => {
  const b = e.target.closest(".tab");
  if (b) activateTab(b.dataset.surface);
});

document.addEventListener("click", e => {
  const b = e.target.closest(".link-pill");
  if (!b) return;
  activateTab("settings");
  qInput.value = b.dataset.setting;
  render();
});

document.addEventListener("keydown", e => {
  const el = document.activeElement;
  if (e.key === "/" && el !== qInput && !/INPUT|SELECT|TEXTAREA/.test(el.tagName)) {
    e.preventDefault();
    (activeTab === "settings" ? qInput : surfaceViews[activeTab].q).focus();
  } else if (e.key === "Escape" && el === qInput) {
    qInput.value = "";
    render();
  } else if (e.key === "Escape" && el.classList && el.classList.contains("surf-q")) {
    const view = el.closest(".surf-view");
    if (view) { el.value = ""; renderSurface(view.dataset.surface); }
  }
});

activateTab("settings");
for (const k in surfaceViews) renderSurface(k);
render();
</script>
</body>
</html>`;

function escapeHtml(s) {
	return String(s).replace(/[&<>"]/g, (c) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		'"': "&quot;",
	})[c]);
}

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, html);
console.log(`wrote ${outPath} (${html.length} bytes)`);
