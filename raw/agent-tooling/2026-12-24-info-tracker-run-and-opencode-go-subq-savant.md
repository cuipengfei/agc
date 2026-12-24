# `info-tracker` 2026-12-24 运行记录、周边仓库 Releases 与 OpenCode Go SubQ Savant 额度表变动摘录

> Source: `.agents/skills/info-tracker/state/runs/20261224T031016.914031Z.json`（`run.py` 全量运行，`2026-12-24T03:10:16.914031+00:00`）及单源补采 `20261224T031204.487309Z.json`、`20261224T031204.536114Z.json`；对应上游 GitHub Releases 与 `https://opencode.ai/go/`
> Collected: 2026-12-24
> Published: 2026-12-24

## 1. 运行总览、瞬断报错与单源补采结果

- 全量运行：`run_at` = `2026-12-24T03:10:16.914031+00:00`，`result_path` = `/home/cpf/code-inside/agc/.agents/skills/info-tracker/state/runs/20261224T031016.914031Z.json`。
- 首轮来源状态：`github_copilot_pricing` 为 `ok`（`changes=0`、`errors=0`）；`opencode_go_pricing` 为 `ok`（`changes=1`、`errors=0`）；`releases` 为 `error`（`changes=11`、`errors=1`：`code-yeongyu/oh-my-openagent: unexpected EOF`）；`github_copilot_changelog` 为 `error`（`changes=0`、`errors=1`：`GitHub Copilot changelog: <urlopen error [SSL: UNEXPECTED_EOF_WHILE_READING] EOF occurred in violation of protocol (_ssl.c:1032)>`）。
- 单源补采 #1：`20261224T031204.487309Z.json`（`run_at` = `2026-12-24T03:12:04.487309+00:00`），`github_copilot_changelog` 恢复 `status=ok`、`changes=0`、`errors=0`。
- 单源补采 #2：`20261224T031204.536114Z.json`（`run_at` = `2026-12-24T03:12:04.536114+00:00`），`releases` 补采 `code-yeongyu/oh-my-openagent` 恢复 `status=ok`、`changes=0`、`errors=0`。
- `sources.json` 监控的 release 仓库共 `14` 个。本次有新增 release 的仓库 `5` 个、共 `11` 条 release（`1+2+1+2+5 = 11`）；无变化的 `9` 个仓库为：`earendil-works/pi`、`code-yeongyu/oh-my-openagent`、`headroomlabs-ai/headroom`、`PrimeIntellect-ai/prime-agent`、`deepseek-ai/deepseek-harness`、`anthropics/claude-code`、`Yeachan-Heo/oh-my-claudecode`、`Gaurav-Gosain/tuios`、`Gaurav-Gosain/sip`。

## 2. OpenCode Go（`https://opencode.ai/go/`）原始 diff

表格第 3 列为 `Est. requests / 5 hr`（Go 与 Go Plus 每 5 小时预估请求数），第 4 列为 `Monthly limit`（Go 与 Go Plus 月度使用金额上限权重，非订阅售价）。本次 diff 呈现两项并列变动：移除 `SubQ Savant 1.4 Free` 行，同时新增 `SubQ Savant 1.4` 与 `SubQ Savant 1.5` 两行额度项。

```diff
--- pricing.baseline
+++ opencode-go.current
@@ -24,6 +24,8 @@
 Qwen3.7 Plus | 4,310 12,900 Go: 4,310; Go Plus: 12,900 | $60 $180 Go: $60; Go Plus: $180
 Qwen3.8 Flash | 5,400 16,200 Go: 5,400; Go Plus: 16,200 | $30 $90 Go: $30; Go Plus: $90
 GLM-5.3-Flash | 6,320 18,900 Go: 6,320; Go Plus: 18,900 | $60 $180 Go: $60; Go Plus: $180
+SubQ Savant 1.4Limited regions | 7,020 28,100 Go: 7,020; Go Plus: 28,100 | $30 $120 Go: $30; Go Plus: $120
+SubQ Savant 1.5NewLimited regions | 7,020 28,100 Go: 7,020; Go Plus: 28,100 | $30 $120 Go: $30; Go Plus: $120
 LongCat-2.5 | 11,400 45,700 Go: 11,400; Go Plus: 45,700 | $60 $240 Go: $60; Go Plus: $240
 MiMo-V2.6-Flash | 30,100 60,200 Go: 30,100; Go Plus: 60,200 | $60 $120 Go: $60; Go Plus: $120
 Muse Ember 1.1NewLimited regions | 41,200 165,000 Go: 41,200; Go Plus: 165,000 | $60 $240 Go: $60; Go Plus: $240
@@ -31,5 +33,4 @@
 Hy4 flash | 60,700 121,000 Go: 60,700; Go Plus: 121,000 | $100 $200 Go: $100; Go Plus: $200
 Beam ContributorLimited regionsLimited time | ∞ ∞ Go: ∞; Go Plus: ∞ | ∞ ∞ Go: ∞; Go Plus: ∞
 Iceman Contributor FreeLimited time | ∞ ∞ Go: ∞; Go Plus: ∞ | ∞ ∞ Go: ∞; Go Plus: ∞
-SubQ Savant 1.4 FreeLimited regionsLimited time | ∞ ∞ Go: ∞; Go Plus: ∞ | ∞ ∞ Go: ∞; Go Plus: ∞
```

## 3. 5 个有更新仓库的 11 条 release 清单与原文摘录

### `can1357/oh-my-pi`（1 条）

- `v19.8.12`（`2026-12-23T16:37:22Z`，prerelease=`false`，https://github.com/can1357/oh-my-pi/releases/tag/v19.8.12）

（完整发布说明原文见 `raw/omp/2026-12-24-omp-release-19-8-12.md`）

### `Yeachan-Heo/oh-my-codex`（2 条）

- `v0.28.3`（`2026-12-23T16:57:00Z`，prerelease=`false`，https://github.com/Yeachan-Heo/oh-my-codex/releases/tag/v0.28.3）
- `v0.28.4`（`2026-12-23T22:38:41Z`，prerelease=`false`，https://github.com/Yeachan-Heo/oh-my-codex/releases/tag/v0.28.4）

#### `v0.28.3` 原文

# oh-my-codex v0.28.3

Original target date: 2026-12-23

## Highlights

- **tmux literal send argv encoding:** direct tmux `send-keys` argv now goes through the shared tmux literal encoder so literal prompt payloads keep trailing `;` separators intact and are sent after `--` (#4828; #4330).
- **Watcher leader nudge root resolution:** the watcher leader nudge resolves the current session from the selected project root and emits nudge events under the resolved state directory (#4829; #4326).
- **Managed digest policy block separators:** stripping a standalone policy block no longer removes the single trailing separator blank line when generated content follows (#4830; #4523).
- **Guidance inspect source scope:** `omx guidance inspect` text output now includes a `Scope` column for each source, matching the existing JSON snapshot data (#4831; #4578).

## Versioning

Patch bump from `0.28.2` to `0.28.3` per owner directives 2026-12-16 (decide version from actual change content, not conventional-commit prefix). Included PRs: #4828, #4829, #4830, #4831. All fix existing behavior or expose existing inspection data in the text view without adding a new user-facing capability, configuration source, CLI surface, file/section, data source, or workflow capability.

## Compatibility

No changes to configuration schemas, CLI surface, hooks, or persisted state. The guidance inspect text change adds a `Scope` column to an existing tab-separated output row.

## Verification

`release/v0.28.3` carries `dev` `2ed65593946143fccd8a2d111b36a584a7b3cc47` (PRs #4828, #4829, #4830, #4831) merged on top of `main` `b0b8412223a6e0bbe07806d626148884837b849f` (v0.28.2). Version sync is checked with `node dist/scripts/check-version-sync.js --tag v0.28.3`, and `RELEASE_BODY.md` carries the v0.28.3 heading validated by `generate-release-body`. Release checks and publication are verified separately by the release workflow; see `docs/qa/release-readiness-0.28.3.md`.

## Contributors

Thanks to [@Yeachan-Heo](https://github.com/Yeachan-Heo) for contributing to this release.

**Full Changelog**: [`v0.28.2...v0.28.3`](https://github.com/Yeachan-Heo/oh-my-codex/compare/v0.28.2...v0.28.3)

#### `v0.28.4` 原文

# oh-my-codex v0.28.4

Original target date: 2026-12-23

## Highlights

- **Guarded and native tmux literal sends:** guarded and native tmux sends now route literal payloads through the shared literal argv encoder and quote `;` command separators, preserving trailing `;` payloads and passing literal text after `--` (#4833; #4330).
- **Team progress evidence activity cache:** team progress evidence reuses a short-lived per-path git activity cache when polling the same worktrees on each tick, avoiding repeated git activity reads (#4834; #4326).
- **External policy projection placement:** managed `AGENTS.md` refresh now preserves an external user policy projection located outside the managed block instead of relocating it when regenerating the managed content (#4835; #4523).
- **Blank-padded user policy at end of managed digest:** managed-digest stripping now recognizes a user policy block padded with blank lines at the end of the digest and removes both surrounding separators, ignoring the blank-padded policy block (#4836; #4578).

## Versioning

Patch bump from `0.28.3` to `0.28.4` per owner directives 2026-12-16 (decide version from actual change content, not conventional-commit prefix). Included PRs: #4833, #4834, #4835, #4836. All fix existing behavior without adding a new user-facing capability, configuration source, CLI surface, file/section, data source, or workflow capability.

## Compatibility

No changes to configuration schemas, CLI surface, hooks, or persisted state.

## Verification

`release/v0.28.4` carries `dev` `4082174d9f077a7ab7aa190e5c044a70f3a2f4cc` (PRs #4833, #4834, #4835, #4836) merged on top of `main` `10c840efb7e78bf52917704cf4f6994e106d84f3` (v0.28.3). Version sync is checked with `node dist/scripts/check-version-sync.js --tag v0.28.4`, and `RELEASE_BODY.md` carries the v0.28.4 heading validated by `generate-release-body`. Release checks and publication are verified separately by the release workflow; see `docs/qa/release-readiness-0.28.4.md`.

## Contributors

Thanks to [@Yeachan-Heo](https://github.com/Yeachan-Heo) for contributing to this release.

**Full Changelog**: [`v0.28.3...v0.28.4`](https://github.com/Yeachan-Heo/oh-my-codex/compare/v0.28.3...v0.28.4)

### `sst/opencode`（1 条）

- `cli-rs-v0.1.0-preview.9`（`2026-12-23T17:54:15Z`，prerelease=`true`，https://github.com/anomalyco/opencode/releases/tag/cli-rs-v0.1.0-preview.9）

#### `cli-rs-v0.1.0-preview.9` 变更要点原文（含 Bundled server）

`opencode-native` is a new terminal client for OpenCode, written in Rust. It looks and works like the `opencode` TUI and uses the same server, which is included in the download.

**This is a preview.** We have run it on Linux x64 and run the full test suite on Linux and Windows in CI. The macOS, Windows and Linux arm64/musl downloads are built and signed/verified in CI, but we have not interactively tested every platform yet. Please report problems at https://github.com/anomalyco/opencode/issues and say that you use `opencode-native`.

## What's new since 0.1.0-preview.8

- **New release targets (8 platforms total):** adds static Linux musl builds (`x86_64-unknown-linux-musl` and `aarch64-unknown-linux-musl` for Alpine/musl systems) and signed Windows ARM64 (`aarch64-pc-windows-msvc`).
- **Media viewer, plugins & slash commands:** backs the media viewer gallery lazily with the server's `session_asset` index (with `503`/`404` fallback on older servers), caches script plugin `models`/`providers`/`sessions`/`tabs` read snapshots and fixes `host.sessions()` returning empty for script plugins, adds the `/restart` slash command, and honors `NODE_EXTRA_CA_CERTS` in the API TLS trust store.
- **TUI, Mini & ACP parity:** full-page `PageUp`/`PageDown` and half-page scrolling, attaching skills typed directly as `@skill-id` without opening the popup, keeping background subagent activity summaries active while their child runs, stopping pending prompts left by failed runs from keeping tabs busy, hiding staged revert prompts in the fork dialog, applying only the newest queued TUI config save, preserving Mini's active file search when editing `#line` ranges, and preserving verbatim ACP slash-command arguments plus permission hook reasons.
- **Windows & unified-install groundwork:** replaces older `0.0.0-dev-*` services, stabilizes Windows file-rename retries and paths, bakes compile-time `OPENCODE_CHANNEL`, prefers sibling `opencode-server` with self-exec guard and `OPENCODE_TUI=ts` escape hatch, and wires in-TUI update notifications, unified `upgrade`/`uninstall` delegation, and Windows running-image hard-link retention.
- **Bundled server:** `opencode 2.6.7`.

### `backnotprop/plannotator`（2 条）

- `v0.29.53-rc.1`（`2026-12-23T21:32:18Z`，prerelease=`true`，https://github.com/backnotprop/plannotator/releases/tag/v0.29.53-rc.1）
- `v0.29.53-rc.2`（`2026-12-23T22:39:41Z`，prerelease=`true`，https://github.com/backnotprop/plannotator/releases/tag/v0.29.53-rc.2）

- `v0.29.53-rc.1` notes: `Release candidate built from 61515a763b00ab11380f3d28f35e98ec81f2710e (61515a763b00ab11380f3d28f35e98ec81f2710e). Not a release: try it with `plannotator update --candidate v0.29.53-rc.1`, go back with `plannotator update --release`.`
- `v0.29.53-rc.2` notes: `Release candidate built from 6149d747141d54438339f8677c321d5cde5bb180 (6149d747141d54438339f8677c321d5cde5bb180). Not a release: try it with `plannotator update --candidate v0.29.53-rc.2`, go back with `plannotator update --release`.`

### `openai/codex`（5 条）

- `rust-v0.181.0-alpha.10`（`2026-12-23T16:11:26Z`，prerelease=`true`，https://github.com/openai/codex/releases/tag/rust-v0.181.0-alpha.10）
- `rust-v0.181.0-alpha.11`（`2026-12-23T19:26:12Z`，prerelease=`true`，https://github.com/openai/codex/releases/tag/rust-v0.181.0-alpha.11）
- `rust-v0.181.0-alpha.12`（`2026-12-23T21:14:24Z`，prerelease=`true`，https://github.com/openai/codex/releases/tag/rust-v0.181.0-alpha.12）
- `rust-v0.181.0-alpha.13`（`2026-12-23T23:41:55Z`，prerelease=`true`，https://github.com/openai/codex/releases/tag/rust-v0.181.0-alpha.13）
- `rust-v0.181.0-alpha.14`（`2026-12-24T01:39:17Z`，prerelease=`true`，https://github.com/openai/codex/releases/tag/rust-v0.181.0-alpha.14）

均为 `0.181.0` 系列 alpha 预发布 tag（`rust-v0.181.0-alpha.10` 至 `rust-v0.181.0-alpha.14`，正文仅含 `Release 0.181.0-alpha.N` 占位说明）。
