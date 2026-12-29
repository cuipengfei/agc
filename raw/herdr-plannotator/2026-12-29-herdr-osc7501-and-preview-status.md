# Herdr OSC 7501 支持分层、preview 发布统计与本机 0.9.5 渠道核验

> Source: GitHub API `herdrdev/herdr` releases 与 PR #6349；`herdrdev/herdr-core` `crates/herdr-core/src/status.rs`；本机 `/home/cpf/.local/bin/herdr`、`herdr --version`、`herdr channel show`、`herdr --help`、`~/.config/herdr/config.toml`；AGC 仓库 `uv-bun` 的 `self-update.js` 与 `plugins.js`
> Collected: 2026-12-29
> Published: 2026-07-15 to 2026-12-29

## 1. `herdrdev/herdr` releases 统计（截至 2026-12-29）

`gh api 'repos/herdrdev/herdr/releases?per_page=30'` 返回 top 30，其中 preview 20 条。

- 活跃期 `2026-07-15` 至 `2026-10-14`：共 19 个 preview，跨度 90.8 天，平均间隔 5.05 天。
- 最新稳定版：`v0.9.5`，发布时间 `2026-10-14T16:07:28Z`。
- `v0.9.5` 之后仅有 1 个 preview：`preview-2026-12-05-47171967debc`，发布时间 `2026-12-05T21:06:08Z`，target commit `47171967debcccb0d1997e645df6247261b3cbaa`；截至 2026-12-29 已 24 天无新发布。
- 前一个 preview：`preview-2026-10-14-fbd2ae23927f`，发布时间 `2026-10-14T15:43:51Z`。
- 其他稳定版时间：`v0.9.4` `2026-10-13T15:41:22Z`、`v0.9.3` `2026-09-29T19:29:23Z`、`v0.9.2` `2026-09-29T13:19:42Z`、`v0.9.1` `2026-09-16T18:40:01Z`、`v0.9.0` `2026-09-07T19:21:31Z`。

## 2. OSC 7501 在 Herdr TUI 与 herdr-core 的支持分层

### `herdrdev/herdr`（TUI）

- PR #6349：标题 `feat: honor osc 7501 program status`，作者 `ogulcancelik`，`merged_at` = `2026-12-05T16:05:05Z`，`merge_commit_sha` = `3e31b84e2a057b574f0a5fa95f36c33d65941123`，收录于 `preview-2026-12-05-47171967debc`。
- 正文原文：

```text
Agents that report their status with OSC 7501 (the program status protocol) now drive the pane's agent status, above screen detection and hooks. Herdr answers the support query so agents start reporting. Panes that never report behave as before.
```

### `herdrdev/herdr-core`（桌面端）

- `crates/herdr-core/src/status.rs` 模块注释原文：

```text
Status facts from OSC 7501, kept per terminal exactly as reported. A report replaces its record; clear removes a record and its children.
```

- 常量 `const MAX_RECORDS: usize = 256;`。
- `Status` 字段：state（`idle`、`working`、`done`、`blocked`、`error`）、kind（`permission`、`question`、`auth`）、progress `0..100`、app、title、msg。
- `encode` 输出 `\x1b]7501;...\x1b\\`；空 id 的 clear 清除全部记录；child id 记录存入 `records`，超过上限淘汰最旧项；根记录对应空 id。
- 文件参考：`https://github.com/herdrdev/herdr-core/blob/5102f7d2bb536746302cafc9976be6b1003f37a3/crates/herdr-core/src/status.rs`。

## 3. 本机 Herdr 与 OMP 探测边界

- `/home/cpf/.local/bin/herdr`：`-rwxr-xr-x 1 cpf cpf 30285672 Oct 15 19:10`。
- `herdr --version` 输出 `herdr 0.9.5`。
- `herdr channel show` 输出 `stable`。
- 二进制字符串扫描：匹配 `7501` 的只有 8 个 Rust 符号名（形如 `_ZN4core...7501...`）；用 `]7501|7501;|program.status|OSC 7501|osc7501` 搜索无命中，未见 OSC 7501 协议处理。
- `herdr --help` 列出 `herdr update [--handoff]`、`herdr channel set <stable|preview>`；`herdr update --handoff` 说明为 `Try live handoff after installing`。
- `~/.config/herdr/config.toml` 当前无 `[update]` 段（含 `[ui]`、`[terminal] kitty_graphics = true`、`[session] resume_agents_on_restore = true`、`[experimental]` 等）。
- 本机可切换 preview：`herdr channel set preview` 后执行 `herdr update [--handoff]`（写入更新通道配置，不会在本次核查中执行）。

### uv-bun 与 Herdr 的关系（订正）

- AGC `uv-bun/lib/uv-bun/self-update.js`：第 4 节标题 `self-update (herdr, hc, umans, agy, plannotator, witr, px0)`，检查 `herdr --version`；本地版本来自 `herdr --version`，`herdr` 无绑定 GitHub 仓库时仅记录 `checked`（不比对 release）；升级阶段执行 `herdr update`，若 `HERDR_ENV === "1"`（位于 herdr 会话内）则跳过并记录 `detail: "inside herdr session"`。因此不能说「uv-bun 未接管其更新」，准确说法是 uv-bun 的自更新流程会调用 `herdr update`，但在 herdr 会话内跳过。
- `uv-bun/lib/uv-bun/plugins.js` 第 11 节 `Herdr plugins`：运行 `herdr plugin list --json`，升级时运行 `herdr plugin update -y`。
- 本机二进制不在 Homebrew/mise/Nix 管理路径下，`uv-bun` 与 `herdr channel` 的渠道切换不冲突。

### OMP 侧

- `pi-coding-agent/src/modes/interactive-mode.ts:2368-2391`：`#probeProgramStatus()` 注释 `Ask whether the terminal keeps OSC 7501 program-status records; multiplexer panes are not asked (they leak replies).`，当 `insideMultiplexer(Bun.env)` 为真直接返回，不发送 `\x1b]7501;?\x1b\\` 探测。

## 4. 结论边界

- TUI `0.9.5` 尚不支持 OSC 7501；支持代码在 `preview-2026-12-05-47171967debc`（PR #6349）中。`herdr-core` 桌面端代码已原生支持 OSC 7501。
- 即使 Herdr TUI 升级到 preview，在终端复用器 pane 内 OMP 仍跳过 `?` 能力探测，`tui.titleState` 不会因复用器支持 7501 自动省略标题状态。
