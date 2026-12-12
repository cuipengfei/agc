# Plannotator OMP 长审查实战手册

> Sources: 本机 `@plannotator/pi-extension` 源码直读与 `/tmp` / Bun 实测，2026-12-12；Plannotator CLI 0.29.29 帮助与 guide 状态实测，2026-12-12
> Raw: [Plannotator OMP 扩展命令面、参数解析器与本地原型实测](../../raw/herdr-plannotator/2026-12-12-omp-command-surface-and-probe-results.md); [Plannotator 配置改动、CallFlow、默认 diff 与 Inbox 状态](../../raw/herdr-plannotator/2026-12-12-config-callflow-default-diff-and-inbox-state.md); [大 AI Diff 审查工具、导览界面与可视化实测摘录](../../raw/harness-engineering/2026-12-11-guided-review-tools-and-diff-ux.md)
> Updated: 2026-12-12

## Overview

这份手册只讲 OMP 里能直接敲的 Plannotator 命令与实测过的组合招式。命令面、参数白名单和宿主限制来自本机 `@plannotator/pi-extension` 源码与 Bun 原型；浏览器页面里的鼠标点击交互没有实测，涉及处单独标出。

## 全部原生 slash 命令

| 命令 | 源码位置 | 能用的参数 |
|---|---|---|
| `/plannotator-plan-mode` | `index.ts:956` | 无参数；切换 idle 与 planning，审批后进入 executing |
| `/plannotator-review` | `index.ts:1652` | `--git`、`--gitbutler`、`--patch-file <path>`、`--no-git-remote-check`、`--gate`、`--local`、`--no-local`、`--base <ref>`、`--diff-type <type>`、`--guide <id>`，外加一个目录或 PR URL |
| `/plannotator-annotate` | `index.ts:1660` | `--gate`、`--json`、`--hook`、`--render-html`、`--markdown`、`--no-jina`、`--app`、`--static`，外加单文件、多文件列表、文件夹或 URL |
| `/plannotator-last` | `index.ts:1680` | 内部只取 `--gate` |
| `/plannotator-inbox` | `index.ts:1712` | 无参数打开；另有隐藏 `off` / `on` 会话级开关 |

快捷键 `Ctrl+Alt+P`（`index.ts:1834`）与启动 flag `--plan`（`index.ts:593`）对应计划模式。`auto-reload.ts:369` 的 `/plannotator-reload` 只在 `options.host === "pi"` 注册，OMP 不注册。

CLI 的 `plannotator guide list / import / export / share` 是独立子命令，不占 slash 名额。本机已保存 guide `1797070513775-omp`，可用 `/plannotator-review --guide 1797070513775-omp` 直接打开。

## 参数边界：CLI 有、slash 没有

`/plannotator-review` 的 `parseReviewArgs` 只认 `generated/review-args.ts:87-205` 那批 flag。实测：
- `--title hello` → `Unknown review option: --title`
- `--tailscale` → `Unknown review option: --tailscale`
- `--json` → `Unknown review option: --json`

想用 `--tailscale` 在别的设备上看审查，要在外部终端跑 `/home/cpf/.local/bin/plannotator review --tailscale`。

`/plannotator-annotate` 只剥离 `generated/annotate-args.ts:49-65` 认识的 flag。传入 `a.md --require-approval` 时，`--require-approval` 会留在路径字符串里，未识别的 dash token 还会关掉容错分词器。CLI 的 `--require-approval` 与 `--result-file` 属于直接 annotate 调用的严格门禁，不进 OMP slash。

内置 `plannotator` 工具更窄：`generated/plannotator-tool.ts:178-179` 的 `options` 只含 `base`、`markdown`、`guide`。实测 `options:{diffType:"uncommitted"}` 返回 `Invalid plannotator call: unknown option "diffType".`，`tailscale:true` 返回 `Invalid plannotator call: unknown field "tailscale".`。因此 `--diff-type`、`--patch-file`、`--gitbutler`、`--no-git-remote-check`、`--app` 必须用户自己敲 slash 命令，agent 调工具传不过去。

## 长跑审查组合招式

### 只揪出测试或高危目录防作弊

先在 bash 生成局部补丁（本机 `diff.external` 为空字符串，必须加 `--no-ext-diff`）：

```bash
git --no-pager diff --no-ext-diff --no-color -- tests/ bun/ > /tmp/sub.patch
```

再敲：
```text
/plannotator-review --patch-file /tmp/sub.patch
```

实测 `parseReviewArgs` 对 `--patch-file /tmp/test.patch` 返回 `errors: []`；但 `--patch-file -` 在 `plannotator-browser.ts:774-782` 会抛 `--patch-file - (stdin) is not available here; pass a file path instead`。静态补丁会话没有仓库上下文，展开 hunk 上下文、在编辑器打开、代码导航、切换 diff-type/base 的接口返回 400。

10 秒钟排雷用局部补丁；要深入审并写批注让 agent 改，用 `plannotator guide import` 把测试与高危配置排成第一章，再 `/plannotator-review --guide <id>`，保留完整仓库上下文与 Sem 标签。

### 按 diff 类型与叠层分支缩小范围

`REVIEW_OPEN_DIFF_TYPES` 有 9 个命令层类型：`since-base`、`local-vs-remote`、`uncommitted`、`staged`、`unstaged`、`last-commit`、`branch`、`merge-base`、`all`。本机 `defaultDiffType` 已改为 `uncommitted`，直接 `/plannotator-review` 只看未提交改动；想看整条长跑分支可临时 `/plannotator-review --diff-type since-base`。

叠层分支或怕硬件密钥被 `git ls-remote` 反复弹确认：
```text
/plannotator-review --base feature/step-1 --no-git-remote-check
```
`--base` 走带 `--end-of-options` 的本地 `git rev-parse --verify` 强校验；`--no-git-remote-check` 关掉远端探测。

### 把规格、收据和证据包放同一窗口

`/plannotator-annotate` 支持多个现存文件按输入顺序合成同一个审查会话。实测 `/tmp/pn-proto/spec.md /tmp/pn-proto/receipt.md` 解析成 `{"kind":"bundle","files":[...]}`；混入 `missing.md` 时返回 `{"kind":"missing","missing":["/tmp/pn-proto/missing.md"]}` 直接拒开，绝不悄悄少审一个文件。

```text
/plannotator-annotate docs/spec.md .nightshift/receipts/morning.md --gate
```

`getAnnotatableExtensionsHint()` 实测支持 `.md`、`.mdx`、`.txt`、`.adoc`、`.asciidoc`、`.html`、`.htm`、`.mmd`、`.mermaid`、`.dot`、`.gv`、`.yaml`、`.yml`、`.json`、`.jsonc`、`.json5`、`.toml`、`.ini`、`.cfg`、`.conf`、`.properties`、`.csv`、`.tsv`、`.log`、`.xml`、`.tex`、`.sty`、`.bib`、`.env.example`；单文件上限 2MB。

### 前端产出直接在活的本地网页上批注

`index.ts:1244-1290` 内置 3 秒回环探测：目标是 `http://localhost:PORT/` 且返回 HTML 时切进 `annotate-app` 实时代理。`--app` 会在服务没起来时立刻报错，不会悄悄退化成抓静态文本。

```text
/plannotator-annotate http://localhost:3000/ --app
```

### 回溯批注最近回复与审批门

`/plannotator-last` 的 25 条候选写死在 `index.ts:1565` 与 `plannotator-events.ts:592`，`generated/config.ts` 与 `generated/config-types.ts` 没有对应配置键。它打开时抓当前会话最近 25 条助手回复塞进网页切换器；批注期间对话前移或切到更早一条时，`anchorMessageFeedback`（`index.ts:294`）会把被批注回复前 1000 字用引用块贴在批注最前面。

让 agent 等你签核再往下走：
```text
/plannotator-review --gate
```
或在 OMP 对话里让 agent 调 `plannotator` 工具带 `gate: true`。

### 误关窗口与会话迁移

`plannotator sessions --open` 重新打开当前挂起的会话，未发出的批注草稿会恢复。`index.ts:582-586` 与 `index.ts:316` 的 `sendUserMessageWithCurrentSessionFallback` 让浏览器审查页在会话关闭后继续存活；旧会话开的代码审查提交时，会把批注加来源头转投到当前活着的新会话。

## 配置与 Inbox 状态

本机 `~/.plannotator/config.json` 已把 `reviewAnalysis.callFlow` 改为 `true`，`diffOptions.defaultDiffType` 改为 `uncommitted`；用 `loadConfig()` 与 `resolveDefaultDiffType()` 验证输出都是 `uncommitted`。`callFlow` 需要可选 CallDiff 运行时，本机 Node `v24.22.3` 满足 22.18 下限，支持 20 种语言；`/home/cpf/.plannotator/vendor/` 当时只有 `agent-terminal/` 与 `sem/`，第一次在审查页使用会提示安装。

`inboxTool` 仍是 `{ "pi": false, "opencode": false }`，实测 `resolvePiInboxTool(..., "oh-my-pi")` 为 `false`，而 `resolveAgentTool(..., "oh-my-pi")` 为 `true`。`plannotator inbox status --json` 返回 `"state": "stopped"`、`"reason": "dead_pid"`、后台版本 `0.28.43`、CLI `0.29.29`。想用 Inbox 接过夜长跑的异步提问，需要把 `inboxTool.pi` 改为 `true`，再敲 `/plannotator-inbox`。

## 证据边界

- 参数解析、bundle 判定、工具 schema、`--guide` 校验与 `/tmp` 局部补丁均在本机 Bun 或 CLI 实测，命令与退出码见 Raw 文件。
- 浏览器中生成导览、切换 Sem 标签、点 Approve、拖拽批注等鼠标交互未实际点击。
- 仓库工作树在实验前后保持一致；`git status --short` 未因 `/tmp` 原型变化。

## See Also

- [Plannotator OMP 插件运行机制](plannotator-omp-plugin-mechanism.md)
- [Plannotator agent tool 注入与 Quick Labels 机制](plannotator-agent-tool-and-quick-labels.md)
- [Plannotator 能标注哪些面](plannotator-annotatable-surfaces.md)
- [Plannotator Inbox 与 OMP 接通](plannotator-inbox-omp-connection.md)
- [长时间自主编码后的审查策略](../harness-engineering/long-running-agent-review-strategies.md)
