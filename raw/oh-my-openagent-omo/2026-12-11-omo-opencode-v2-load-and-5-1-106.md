# OmO 与 OpenCode 2：PR #10439 的加载适配与 v5.1.106 回执改名摘录

> Source: https://github.com/code-yeongyu/oh-my-openagent/pull/10439; https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.106
> Collected: 2026-12-11
> Published: 2026-10-18（PR 合并）; 2026-12-11（v5.1.106）

## 1. PR #10439

标题：`feat(omo-opencode): load on OpenCode 2 and point to OmO Native`

- 状态：merged；创建 2026-10-17T18:00:20Z，更新 2026-10-18T10:04:48Z；标签 `opencode`、`review-queued`。

### Summary（原文）

> OpenCode 2 refuses to load Oh My OpenAgent: `PluginModule.LoadError: Plugin must export a default definition with an id and an effect or setup function`. Both default exports carried only the OpenCode 1.x shape (`{ id, server }` and `{ id, tui }`).
>
> This PR adds an OpenCode 2 `setup` next to each OpenCode 1.x entry point, built with `Plugin.define` from `@opencode/plugin`. OpenCode 1.x keeps calling `server` and `tui` exactly as before. On OpenCode 2 the plugin loads, and every start shows a TUI toast that points to OmO Native with the install command and guide link.
>
> Fixes #8485. Fixes #10489. Refs #9241, #9107, #6169, Heretek-AI/awesome-opencode#514.

### Out of scope（原文）

> Running agents, tools and hooks on OpenCode 2 is not part of this PR.

自动摘要补充：

> Agents, tools, and hooks remain inactive on OpenCode 2; this PR only enables loading and the native-edition notice.

### QA & Evidence（节选）

- **RED, published 5.1.35 on OpenCode 2.0.32:** `WARN failed to load plugin target=oh-my-openagent@5.1.35 cause=PluginModule.LoadError ... Missing key at ["default"]["setup"]`.
- **GREEN, this branch on OpenCode 2.0.32:** `loading plugin` with no load failure, the session answers, and the omo log shows the V2 setup line once per start (2 starts, 2 lines). In the real TUI (PTY, 160x45) the toast titled "Oh My OpenAgent on OpenCode 2" renders with the `bunx oh-my-openagent install --platform=native` command and the guide link.
- **OpenCode 1.x unchanged:** on 1.19.3 and 1.18.31 the agent list is identical for the published bundle and this branch (Sisyphus, Hephaestus, Prometheus, ...), the V1 entry log fires once and the V2 setup never runs.
- 依赖新增 `@opencode/plugin@2.0.32`；打包只内联 `define`（一个 identity 函数），发布运行时依赖不变。
- 打包体积：`dist/index.js` 6.1 MB，`dist/tui.js` 1.88 MB。
- 无头 OpenCode 2 运行（`run`、`serve`、`web`）只写一行 omo 日志，不显示 toast。

## 2. v5.1.106 发布说明（节选）

标题：`v5.1.106`，2026-12-11T11:09:46Z，非预发布。

> **Thread send receipts use FAP's delivery names.** `thread_send`, `thread_handoff`, a `thread_create` prompt, the thread SDK's `send` and `omo thread send --json` now report `delivery.kind` as `new_turn`, `steer` or `follow_up` instead of `started`, `steered` or `queued`; `queued_offline` is unchanged. Scripts that read the old names need updating. (#16515, part of #16509)

> **The extension freshness check now covers every file the build writes.** `build-extension.mjs --check` compares each output of an independent reproduction with its counterpart, located through the same output table the build writes with, so an output the build gains is checked without being listed by hand, and a generated file that is not tracked by git fails the check before the release commit.

> **CI now rejects a new PostHog key or host wired in ...**（原文截断）
