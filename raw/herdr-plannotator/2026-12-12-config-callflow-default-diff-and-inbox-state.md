# Plannotator 配置改动、CallFlow、默认 diff 与 Inbox 状态

> Source: 本机 `~/.plannotator/config.json`、`generated/config.ts`、`generated/call-flow*.ts`、`git status` 与 CLI 实测
> Collected: 2026-12-12
> Published: Unknown

本文件保留 2026-12-12 会话中实际修改、验证并提交的配置片段与命令输出。仓库同步副本在 `plannotator/config.json`。

## 改动前关键片段

```json
{
  "diffOptions": {
    "defaultDiffType": "since-base"
  },
  "reviewAnalysis": {
    "semanticDiff": true,
    "callFlow": false
  }
}
```

本机 `~/.plannotator/config.json` 当时还包含：
- `"diffOptions.hideWhitespace": true`
- `"diffOptions.expandUnchanged": false`
- `"diffOptions.lineDiffType": "word-alt"`
- `"diffOptions.diffStyle": "split"`
- `"diffOptions.overflow": "wrap"`
- `"conventionalComments": true`
- `"agentTool": true`
- `"inboxTool": { "pi": false, "opencode": false }`
- `"inboxBoard": true`
- `"experimental": { "decisionMode": true }`
- `"theme": { "mode": "dark", "light": "plannotator", "dark": "tokyo-night" }`

## 改动 1：开启 callFlow

`/home/cpf/.plannotator/config.json:15-18` 改为：

```json
"reviewAnalysis": {
  "semanticDiff": true,
  "callFlow": true
}
```

验证输出：
```
defaultDiffType=uncommitted
resolved=uncommitted
```
（该输出来自改动 2 之后的 `loadConfig()` / `resolveDefaultDiffType()` 复核；`callFlow` 的解析结果同样由 `loadConfig()` 读出 `"callFlow": true`。）

`generated/config.ts:2145` 判定为 `callFlow: cfg.reviewAnalysis?.callFlow === true`。
`server/serverReview.ts:1288` 的 `callFlowEnabled()` 读取 `loadConfig().reviewAnalysis?.callFlow === true`；`serverReview.ts:2850` 起 `callFlowInstall.start(languageIds)`，`serverReview.ts:2417` 用 `callFlowInstallOriginAllowed` 校验请求来源必须是本机回环地址。

`generated/call-flow.ts:270-287`：
- `callFlowNodeVersionSupported` 的 Node 下限 `CALL_FLOW_MIN_NODE_VERSION` 是 22.18。
- `checkCallFlowNode` 不满足时返回 `Call flow needs ${CALL_FLOW_NODE_REQUIREMENT}. You have Node.js ${found}.`
- 本机 `node --version` → `v24.22.3`。

`generated/call-flow-languages.ts:5-25` 列出 20 种语言：
`javascript-typescript`（`CALL_FLOW_CORE_LANGUAGE_ID`，core）、`python`、`go`、`rust`、`java`、`ruby`、`c`、`cpp`、`csharp`、`php`、`kotlin`、`swift`、`scala`、`lua`、`elixir`、`bash`、`haskell`、`zig`、`solidity`、`ocaml`。其余为独立可装 pack。

本机 `/home/cpf/.plannotator/vendor/` 当时只有 `agent-terminal/` 与 `sem/`，没有 CallDiff；第一次在审查页使用会提示安装，走 `POST /api/call-flow/install`。

## 改动 2：默认 diff 改为 uncommitted

用户在表单里选择 `uncommitted`，`/home/cpf/.plannotator/config.json:3` 改为：
```json
"defaultDiffType": "uncommitted"
```

`generated/config-types.ts:2` 的合法值：
`since-base`、`local-vs-remote`、`uncommitted`、`unstaged`、`staged`、`merge-base`、`all`。

`generated/config.ts:2274-2280` 的 `resolveDefaultDiffType`：
- `branch` 归一为 `merge-base`
- 其他非法值回落 `since-base`

`generated/review-args.ts:18-28` 的 `REVIEW_OPEN_DIFF_TYPES` 是 9 个命令层类型，额外含 `last-commit` 与 `branch`：
`since-base`、`local-vs-remote`、`uncommitted`、`staged`、`unstaged`、`last-commit`、`branch`、`merge-base`、`all`。

验证命令与输出：
```
bun -e 'import { loadConfig, resolveDefaultDiffType } from "/home/cpf/.omp/plugins/node_modules/@plannotator/pi-extension/generated/config.ts"; const c = loadConfig(); console.log("defaultDiffType=" + c.diffOptions?.defaultDiffType); console.log("resolved=" + resolveDefaultDiffType(c));'
defaultDiffType=uncommitted
resolved=uncommitted
```

## Inbox 与本机状态

`/home/cpf/.plannotator/config.json` 的 `"inboxTool": { "pi": false, "opencode": false }` 未改动。用 Bun 实测：
```
loaded config inboxTool: { pi: false, opencode: false }
resolvePiInboxTool on oh-my-pi: false
resolveAgentTool on oh-my-pi: true
annotatable extensions: .md, .mdx, .txt, .adoc, .asciidoc, .html, .htm, .mmd, .mermaid, .dot, .gv, .yaml, .yml, .json, .jsonc, .json5, .toml, .ini, .cfg, .conf, .properties, .csv, .tsv, .log, .xml, .tex, .sty, .bib, .env.example
```

`/home/cpf/.local/bin/plannotator inbox status --json`：
```
"state": "stopped"
"reason": "dead_pid"
"version": "0.28.43"
"cli_version": "0.29.29"
"url": "http://localhost:42583/"
```
退出码 1。

`/home/cpf/.local/bin/plannotator guide list`：
```
1797070513775-omp  2026-12-12 10:15  yes  master  本机工具链、OMP 插件与技能锁同步更新
```
退出码 0。

## 仓库同步与提交

用户运行 `gst;./pull.sh;gst;gaa;gst`，`pull` 输出：
```
pull: updated: plannotator-config: /home/cpf/code-inside/agc/plannotator/config.json
pull: updated=1 would_update=0 unchanged=105 missing=0 protected_slots=45
```

暂存 4 个文件：
- `agents/skill-lock.json`
- `bun/global-package.json`
- `omp/plugins/omp-plugins.lock.json`
- `plannotator/config.json`

`git diff --cached --stat`：
```
4 files changed, 25 insertions(+), 22 deletions(-)
```
`git diff --cached --check` 通过。

提交结果：
```
[master 2f8ba935b4] chore: sync tool locks and plannotator config
4 path(s): agents/skill-lock.json, bun/global-package.json, omp/plugins/omp-plugins.lock.json, plannotator/config.json
```
提交后 `git status --short` 为空，`git log -1 --oneline` 为 `2f8ba93 chore: sync tool locks and plannotator config`。

`plannotator/config.json` 的提交 diff：
```
-    "defaultDiffType": "since-base",
+    "defaultDiffType": "uncommitted",
```
```
-    "callFlow": false
+    "callFlow": true
```
