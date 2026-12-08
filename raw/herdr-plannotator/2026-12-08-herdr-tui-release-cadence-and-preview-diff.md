# Herdr TUI 发布节奏、通道机制与 preview-2026-12-05 增量改动原始摘录

> Source: GitHub API (`herdrdev/herdr`, `herdrdev/herdr-app`, `herdrdev/herdr-core`); `herdrdev/herdr` `.github/workflows/release.yml`, `.github/workflows/preview.yml`, `Cargo.toml`, `CHANGELOG.md`, `src/cli`; `https://releases.herdr.dev/app/latest.json`; `https://herdr.dev`
> Collected: 2026-12-08
> Published: 2026-10-14 to 2026-12-08

## 1. `herdrdev/herdr` 月度 Release 统计

统计来源：`GET /repos/herdrdev/herdr/releases?per_page=100`（截至 2026-12-08）。

- 稳定版（tag 以 `v` 开头）按月数量：
  - `2026-03`: 8
  - `2026-04`: 19
  - `2026-05`: 16
  - `2026-06`: 6
  - `2026-07`: 4
  - `2026-08`: 2
  - `2026-09`: 4
  - `2026-10`: 2
  - `2026-11`: 0
  - `2026-12`（截至 2026-12-08）: 0
- 预览版（tag 以 `preview-` 开头）按月数量：
  - `2026-06`: 16
  - `2026-07`: 7
  - `2026-08`: 5
  - `2026-09`: 7
  - `2026-10`: 2
  - `2026-11`: 0
  - `2026-12`（截至 2026-12-08）: 1
- 最新稳定版：`v0.9.5`，发布时间 `2026-10-14T16:07:28Z`（距 `2026-12-08` 间隔 55 天）。
- 最近两个预览版：
  - `preview-2026-10-14-fbd2ae23927f`，发布时间 `2026-10-14T15:43:51Z`
  - `preview-2026-12-05-47171967debc`，发布时间 `2026-12-05T21:06:08Z`（与前一个 preview 间隔 52 天），`target_commitish`: `47171967debcccb0d1997e645df6247261b3cbaa`

## 2. `herdrdev` 组织仓库元信息与贡献者（2026-12-08 快照）

- `herdrdev/herdr`: `created_at`: `2026-03-27T17:54:33Z`, `pushed_at`: `2026-12-05T21:06:12Z`, `stargazers_count`: `54810`, `open_issues_count`: `569`, `default_branch`: `master`, `homepage`: `https://herdr.dev`, `archived`: `false`
- `herdrdev/herdr-app`: `created_at`: `2026-10-16T20:36:36Z`, `pushed_at`: `2026-12-08T14:33:01Z`, `stargazers_count`: `4014`, `open_issues_count`: `1065`, `default_branch`: `master`, `homepage`: `https://herdr.dev`, `archived`: `false`
  - `https://releases.herdr.dev/app/latest.json`: `version`: `0.1.21`
- `herdrdev/herdr-core`: `created_at`: `2026-10-16T20:36:32Z`, `pushed_at`: `2026-12-06T14:06:50Z`, `stargazers_count`: `1142`, `open_issues_count`: `365`, `default_branch`: `master`, `homepage`: `https://herdr.dev/core`, `archived`: `false`
  - 最新 tag：`v0.1.23`（commit `d2148434`，`2026-12-01T15:41:42Z`）
  - 近期提交（截至 `2026-12-06`）：
    - `23bae62a` `2026-12-06T14:01:10Z` `fix(wait): return immediately when no children are busy`
    - `f3add5ce` `2026-12-05T23:59:21Z` `chore(cli): omit unreleased home commands from help and docs`
    - `f35a668b` `2026-12-05T20:22:26Z` `feat(ls): list terminals on another machine with --on`
    - `93335329` `2026-12-05T19:54:28Z` `fix(run): preserve output before removing waited terminals`
    - `e7e842e3` `2026-12-05T16:01:40Z` `fix(home): offer every private address to peers`
- `herdrdev/herdr` 前五位贡献者提交数：
  - `ogulcancelik`: 1322
  - `JJLiebig`: 150
  - `akbash-bot`: 129
  - `kangal-bot`: 83
  - `github-actions[bot]`: 52

## 3. `herdr.dev` 首页 FAQ 摘录（2026-12-08）

> How is it different from Herdr TUI? Herdr TUI is the original Herdr: a terminal app with its own server. This is a new, separate program built on herdr-core. They don't share agents, so what runs in one doesn't show up in the other. Herdr TUI keeps working, and everything for it is at herdr.dev/tui .

## 4. `master` 分支状态、`Cargo.toml`、`CHANGELOG.md` 与 Issue #5471

- `compare/v0.9.5...master`: `status`: `diverged`, `ahead_by`: `48`, `behind_by`: `10`, `total_commits`: `48`
- `master` 最后 3 个提交：
  - `275f864a` `2026-12-05T20:06:31Z` `fix: let reporting agents own their pane identity and status`
  - `47171967` `2026-12-05T20:06:31Z` `fix: tighten copilot blocker and background rules`
  - `fc0f99a5` `2026-12-05T21:06:09Z` `docs: publish preview documentation`
- `Cargo.toml`（`master`）：`name = "herdr"`, `version = "0.9.5"`
- `CHANGELOG.md`（`master`）：`## Unreleased` 下为空，紧接着是 `## [0.9.5] - 2026-10-14`。
- Issue `#5471` 机器人评论（`kangal-bot`）：
  - `2026-11-19T20:39:14Z`: `Implemented on master and queued for the next release. This is not available in a published Herdr release yet.`
  - `2026-12-05T21:13:24Z`: `Released on the preview channel in [2026-12-05-47171967debc](https://github.com/herdrdev/herdr/releases/tag/preview-2026-12-05-47171967debc). This is available to preview users`

## 5. 发布 Workflow 触发规则与 Preview 通道限制

### `.github/workflows/release.yml` 关键段

```yaml
on:
  push:
    tags:
      - "v*"
```

- 校验操作者权限：`GITHUB_ACTOR` 与 `GITHUB_TRIGGERING_ACTOR` 均需仓库 `admin` 权限。
- 步骤 `Require a published preview and release-only changes`：`python3 scripts/release.py check-tag --tag "$GITHUB_REF_NAME" --github-output "$GITHUB_OUTPUT"`。
- 无 `schedule` 定时触发。

### `.github/workflows/preview.yml` 关键段

```yaml
on:
  push:
    tags:
      - "preview-*"
```

- 同样要求 `GITHUB_ACTOR` 与 `GITHUB_TRIGGERING_ACTOR` 具备仓库 `admin` 权限，无定时触发。

### `src/cli` 通道切换与包管理器限制

直接安装版本可通过 `herdr channel set preview` 与 `herdr update` 切换并更新。源码中的包管理器拦截提示原文：

```rust
if is_homebrew_managed_exe_path_following_links(path) {
    Some(
        "preview channel is only available for direct Herdr installs; Homebrew installs update through `brew update && brew upgrade herdr`",
    )
} else if is_mise_managed_exe_path_following_links(path) {
    Some(
        "preview channel is only available for direct Herdr installs; mise installs update through `mise upgrade herdr`",
    )
} else if is_nix_store_exe_path_following_links(path) {
    Some("preview channel is only available for direct Herdr installs; Nix installs update through Nix")
} else {
    None
}
```

## 6. `v0.9.5` Release Notes 原文

> This is a hotfix release for v0.9.4. See the v0.9.4 notes for the full feature release: https://github.com/herdrdev/herdr/releases/tag/v0.9.4
>
> ### Fixed
> - Prefix shortcuts work again when the terminal sends the next key as plain text. This affected Tern, Chinese, Japanese and Korean input methods on macOS, and Ghostty `text:` keybinds that send the prefix and a key together. Workspace navigation had the same problem. (#5255)
> - Codex sessions no longer start with a "clamping Interrupt hook timeout" warning. Herdr no longer installs Codex turn hooks, and Codex status comes from screen detection again. Run `herdr integration install codex` to update. (#5246, #5278)
> - Claude Code questions show as blocked in named sessions. (#4573, #5192)
> - On Windows, plugin panes start even when a folder on `PATH` has the same name as the plugin's program. (#5267, #5269, thanks @JJLiebig)
> - On Windows, Claude Code session tracking works when the user folder name contains non-ASCII characters, such as Korean. (#5253, #5270, thanks @JJLiebig)
> - Adding a Windows machine no longer prints raw PowerShell progress output. (#4639, #5282, thanks @JJLiebig)

## 7. `v0.9.5...preview-2026-12-05-47171967debc` 双向 Compare 提交清单

### 7.1 `v0.9.5...preview-2026-12-05-47171967debc`（`status: diverged`, `ahead_by: 47`, `behind_by: 10`, `total_commits: 47`）

- `212b710b` `2026-10-12` `docs: publish preview documentation`
- `241b99cd` `2026-10-13` `refactor: share cli and api command contracts (#5212)`
- `afd7aa94` `2026-10-13` `fix: retry a reconnecting machine immediately when selected (#5232)`
- `9c38bbc6` `2026-10-13` `fix: detect blocked questions in named claude sessions (#5192)`
- `1cbd7945` `2026-10-13` `release: synchronize metadata for v0.9.4`
- `43f873e1` `2026-10-13` `fix: enforce handshake response deadlines (#5242)`
- `ee731a22` `2026-10-13` `fix: allow busy servers time to become ready (#5241)`
- `87e5c13c` `2026-10-13` `fix: cancel and clean up endpoint connection attempts (#5247)`
- `dec3156a` `2026-10-13` `fix: recover endpoint connections promptly after wake (#5249)`
- `6521382d` `2026-10-14` `fix: recover blocked shared ssh connections (#5252)`
- `576dd367` `2026-10-14` `fix: skip directories when resolving Windows programs on PATH (#5269)`
- `00584a27` `2026-10-14` `fix: decode windows agent hook stdin as utf-8 (#5270)`
- `9ee03e36` `2026-10-14` `test: deflake federated remote restart on loaded CI (#5276)`
- `f53f92dd` `2026-10-14` `fix: run prefix bindings for plain text from kitty terminals (#5277)`
- `8a20d0b7` `2026-10-14` `fix: silence powershell progress clixml on windows remotes (#5282)`
- `287da807` `2026-10-14` `fix: drop codex turn status hooks (#5278)`
- `3b0c3e9e` `2026-10-14` `test: deflake observer write timeout on loaded runners (#5280)`
- `ca790064` `2026-10-14` `docs: publish preview documentation`
- `2f3432c6` `2026-10-14` `release: synchronize metadata for v0.9.5`
- `916fcf8d` `2026-10-14` `fix: probe windows remote hosts before /bin/sh (#5275)`
- `77a176eb` `2026-10-15` `fix: keep posix machine scripts intact through windows openssh (#5308)`
- `e97c344a` `2026-10-15` `fix: stop server crash when a cursor move carries a link onto a full page (#5303)`
- `b431a063` `2026-10-15` `fix: keep the macos server running when its terminal quits (#5236)`
- `143bf5fd` `2026-10-15` `fix: keep polling when a resize samples a zero-sized grid (#5310)`
- `ccc7521a` `2026-10-21` `fix: prevent windows ssh output from delaying typing (#5463)`
- `a2008661` `2026-10-21` `test: stabilize plugin worker lease test (#5467)`
- `5bd900d8` `2026-10-21` `test: synchronize shell and server startup checks (#5476)`
- `9168dd33` `2026-10-23` `fix: use newer stable releases on the preview channel`
- `ff5881ef` `2026-10-23` `fix: keep a slow server's socket instead of treating a connect timeout as stale (#5511)`
- `6b526626` `2026-10-23` `fix: keep the saved layout when panes die during host shutdown (#5510)`
- `3f5032c9` `2026-10-23` `fix: send pane appearance changes only after the matching background (#5517)`
- `43b36b68` `2026-10-23` `fix: detect hermes started by the newer installer launcher (#5518)`
- `b796ca60` `2026-10-23` `chore: remove the claude.md symlink`
- `5608de06` `2026-10-23` `test: wait for the hook to exit instead of a fixed timer in hook tests`
- `de8503c1` `2026-10-26` `fix: bound clipboard helpers so a hung wl-copy or wl-paste can't freeze herdr (#5583)`
- `65da135f` `2026-10-26` `fix: make the remote ready marker work under tcsh login shells (#5519)`
- `2713feb5` `2026-10-26` `fix: install opencode and kilo integrations under XDG_CONFIG_HOME (#5585)`
- `bc8c2898` `2026-10-28` `ci: close stale issues without outside engagement monthly`
- `ee5bfb50` `2026-10-29` `chore: point agents at the source instead of agent-guide and llms.txt`
- `33bc1638` `2026-11-19` `ci: fix windows checks (pin windows-2022, worktree remove race) (#6093)`
- `48987295` `2026-11-19` `fix: stop queuing stale screens for tui clients that stop reading (#6097)`
- `8734523b` `2026-11-19` `fix: keep the terminal theme readable on light terminals (#6092)`
- `e8d7d970` `2026-11-19` `fix: retry interrupted handoff reads; reap pane shells in 500+ pane sessions (#6107)`
- `e1f538ce` `2026-12-05` `fix: detect current copilot cli working and permission states`
- `3e31b84e` `2026-12-05` `feat: honor osc 7501 program status (#6349)`
- `275f864a` `2026-12-05` `fix: let reporting agents own their pane identity and status`
- `47171967` `2026-12-05` `fix: tighten copilot blocker and background rules`

### 7.2 `preview-2026-12-05-47171967debc...v0.9.5`（10 个位于 `v0.9.5` 侧的提交）

- `aaa4a097` `2026-10-13` `docs: prepare 0.9.4 release notes`
- `7e26bad9` `2026-10-13` `release: v0.9.4`
- `5e77bec2` `2026-10-14` `fix: run prefix bindings for plain text from kitty terminals (#5277)`
- `171a8031` `2026-10-14` `fix: drop codex turn status hooks (#5278)`
- `c0e89d6b` `2026-10-13` `fix: detect blocked questions in named claude sessions (#5192)`
- `aada5ac3` `2026-10-14` `fix: skip directories when resolving Windows programs on PATH (#5269)`
- `808790bb` `2026-10-14` `fix: decode windows agent hook stdin as utf-8 (#5270)`
- `fbd2ae23` `2026-10-14` `fix: silence powershell progress clixml on windows remotes (#5282)`
- `bb35024e` `2026-10-14` `docs: prepare 0.9.5 release notes`
- `2ecf19a9` `2026-10-14` `release: v0.9.5`
