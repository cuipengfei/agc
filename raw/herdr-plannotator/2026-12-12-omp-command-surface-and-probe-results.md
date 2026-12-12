# Plannotator OMP 扩展命令面、参数解析器与本地原型实测

> Source: 本机 `~/.omp/plugins/node_modules/@plannotator/pi-extension/` 源码直读与 2026-12-12 `/tmp` / Bun 实测
> Collected: 2026-12-12
> Published: Unknown

本文件保留会话中为了回答「OMP 里全部 Plannotator slash 命令与隐藏技巧」实际读取的源码位置、参数规则和命令输出。所有路径相对 `~/.omp/plugins/node_modules/@plannotator/pi-extension/`。

## 命令与快捷键注册

- `index.ts:956`：`pi.registerCommand("plannotator-plan-mode", ...)`
- `index.ts:1652`：`pi.registerCommand("plannotator-review", ...)`
- `index.ts:1660`：`pi.registerCommand("plannotator-annotate", ...)`
- `index.ts:1680`：`pi.registerCommand("plannotator-last", ...)`
- `index.ts:1712`：`pi.registerCommand("plannotator-inbox", ...)`
- `auto-reload.ts:369`：`if (options.host === "pi") pi.registerCommand(AUTO_RELOAD_COMMAND, ...)`；注释写明 `"Oh My Pi's command context has no reload()"`，因此 OMP 不注册 `/plannotator-reload`
- `index.ts:1834`：`pi.registerShortcut("ctrl+alt+p", ...)`
- `index.ts:593`：`pi.registerFlag("plan", ...)`，启动 flag `--plan`

`/plannotator-inbox` 隐藏开关（`index.ts:1720-1725`）：`/plannotator-inbox off` 本会话静音、`/plannotator-inbox on` 恢复，并给下一轮隐藏提示。

## review 参数解析器 `generated/review-args.ts`

- `REVIEW_OPEN_DIFF_TYPES` 列出 9 个 git diff 类型（`review-args.ts:18-28`）：`since-base`、`local-vs-remote`、`uncommitted`、`staged`、`unstaged`、`last-commit`、`branch`、`merge-base`、`all`。
- `parseReviewArgs` 只识别这些 flag（`review-args.ts:87-205`）：`--git`、`--gitbutler`、`--patch-file`、`--no-git-remote-check`、`--gate`、`--local`、`--no-local`、`--base`、`--diff-type`、`--guide`。
- 其他以 `-` 开头的 token 返回 `Unknown review option: <token>`。
- `--patch-file` 缺值报 `"--patch-file requires a path or -"`，重复报 `"--patch-file may only be specified once"`。
- `--patch-file` 不能与 PR/MR URL、`--base`、`--diff-type`、`--git`/`--gitbutler`、`--local`/`--no-local` 组合；`resolveReviewTarget` 还拒绝与审查目录组合。
- `--base` 拒绝含空白或 `..` 的 ref；`--diff-type` 拒绝不在白名单中的值；`--guide` 只做「缺失/重复」检查，编号是否存在由 review server 启动时核对。
- `resolveReviewTarget` 允许自然语言容错：路径形状词（含 `/`、`\`.` 或 `~`）可作目录候选，其余词进 `ignored`。手滑把 `--diff-type uncommitted` 敲成 `uncommitted` 时，返回：
  `No folder "uncommitted" in /home/cpf/code-inside/agc; nothing was opened.`
  `To open the current project's uncommitted diff, run: plannotator review --diff-type uncommitted`
  `To review the current project instead, run: plannotator review`

## 浏览器宿主静态补丁限制 `plannotator-browser.ts`

- `plannotator-browser.ts:774-782`：`--patch-file - (stdin) is not available here; pass a file path instead`
- 静态补丁模式没有仓库上下文，展开 hunk 上下文、在编辑器打开、代码导航、切换 diff-type/base 等接口返回 400。
- `--base` 走带 `--end-of-options` 的本地 `git rev-parse --verify` 强校验（`plannotator-browser.ts:810` 附近）。
- `openStateFromFlags` 在带 `--base` 或 `--diff-type` 时打开严格 provider 矩阵与 base 探测。

## annotate 参数解析器 `generated/annotate-args.ts`

- `FLAG_MAP`（`annotate-args.ts:49-57`）：`--gate`、`--json`、`--hook`、`--render-html`、`--markdown`、`--no-jina`。
- `LIVE_FLAG_MAP`（`annotate-args.ts:62-65`）：`--app`、`--static`，只在 `liveFlags: true` 的 Pi/OMP 宿主识别。
- `--hook` 隐含 `gate = true`。
- 未识别 flag（如 `--require-approval`、`--result-file`）留在路径字符串里，且未识别的 dash token 会让容错分词器关掉多文件/自然语言宽容。
- `@` 前缀经 `stripAtPrefix` 剥离，`rawFilePath` 保留供 scoped-package 风格路径回退。

## 内置 `plannotator` 工具契约 `generated/plannotator-tool.ts`

- action 枚举：`annotate`、`review`、`last`、`list`、`close`（`plannotator-tool.ts:96`）。
- `PLANNOTATOR_TOOL_INPUT_SCHEMA` 的 `options` 只含 `base`、`markdown`、`guide`（`plannotator-tool.ts:178-179`）；顶层 `TOOL_KEYS = ['action', 'target', 'gate', 'options', 'session']`。
- `parsePlannotatorToolInput` 对未知字段直接拒绝；`plannotatorToolArgs` 把 `options.base`/`options.guide` 转成 `--base` / `--guide` 参数。
- `gate: true` 让裸 Approve 也作为消息回传；工具打开审查后 `terminate: true`，决定稍后作为 followUp 消息到达。
- `tailscale` / `cloudflareAccess` 只在带 `PLANNOTATOR_TOOL_TAILSCALE_INPUT_SCHEMA` 的宿主（Claude Code mod）解析，普通 Pi/OMP 工具 schema 拒绝。

## 本机原型实测输出

实验 1：`parseReviewArgs` 覆盖与冲突
- `--diff-type uncommitted --base master --guide 1797070513775-omp --no-git-remote-check --gate` → `errors: []`，解析出 `base=master`、`diffType=uncommitted`、`guide=1797070513775-omp`、`gitRemoteCheck=false`、`gate=true`。
- `--patch-file /tmp/test.patch` → `errors: []`，`patchFile=/tmp/test.patch`。
- `--patch-file -` → 解析层 `errors: []`（但浏览器层拒绝 stdin）。
- `--patch-file /tmp/test.patch --diff-type staged` → `["--patch-file cannot be combined with --diff-type"]`。
- `--title hello` → `["Unknown review option: --title"]`。
- `--tailscale` → `["Unknown review option: --tailscale"]`。
- `--json` → `["Unknown review option: --json"]`。
- `please review ./omp for me` → `directory=/home/cpf/code-inside/agc/omp`，`ignored=["please","review","for","me"]`。
- `uncommitted` → `resolveReviewTarget` 抛出上文三段提示。

实验 2：`parseAnnotateArgs(..., { liveFlags: true })`
- `a.md b.md --markdown --no-jina --app --gate --json` → `filePath="a.md b.md"`、`gate=true`、`json=true`、`renderMarkdown=true`、`noJina=true`、`app=true`。
- `a.md --static --app` → `app=true`、`static=true`，由 `launchAnnotateUnchecked` 报 `"--app and --static are mutually exclusive"`。
- `a.md --require-approval` → `filePath="a.md --require-approval"`，未识别 flag 留在路径。
- `@claude/CLAUDE.md` → `filePath="claude/CLAUDE.md"`、`rawFilePath="@claude/CLAUDE.md"`。

实验 3：多文件 bundle 解析（`generated/annotate-target.ts`）
- `/tmp/pn-proto/spec.md /tmp/pn-proto/receipt.md` → `{"kind":"bundle","files":[...]}`
- `/tmp/pn-proto/spec.md /tmp/pn-proto/missing.md` → `{"kind":"missing","missing":["/tmp/pn-proto/missing.md"]}`
- `please look at /tmp/pn-proto/spec.md` → `{"kind":"single","candidate":{...}}`
- `/tmp/pn-proto/spec.md --require-approval` → `{"kind":"flagged","flagTokens":["--require-approval"]}`

实验 4：`parsePlannotatorToolInput` 与 `plannotatorToolArgs`
- `{action:"review", options:{base:"master", guide:"1797070513775-omp"}, gate:true}` → ok，args `["--base","master","--guide","1797070513775-omp"]`
- `{action:"review", options:{diffType:"uncommitted"}}` → `Invalid plannotator call: unknown option "diffType".`
- `{action:"review", target:"/tmp/pn-proto/sub.patch"}` → 解析通过但 `plannotatorToolArgs` 输出 `["/tmp/pn-proto/sub.patch"]`，目录检查会拒绝文件目标
- `{action:"annotate", target:["/tmp/pn-proto/spec.md","/tmp/pn-proto/receipt.md"], gate:true}` → ok，args `["/tmp/pn-proto/spec.md","/tmp/pn-proto/receipt.md","--gate"]`
- `{action:"review", tailscale:true}` → `Invalid plannotator call: unknown field "tailscale".`

实验 5：CLI guide 校验
- `/home/cpf/.local/bin/plannotator review --guide bad-guide-id --browser none` → 退出码 1，输出：
  `No saved guide with id bad-guide-id for this review. --guide takes the id plannotator guide import printed; run plannotator guide list.`

实验 6：`/tmp` 局部补丁与本机状态
- `git --no-pager diff --no-ext-diff --no-color -- tests/ bun/ > /tmp/pn-proto/sub.patch` 生成 47 行局部补丁。
- 本机 Git 配置里 `diff.external` 为空字符串；不加 `--no-ext-diff` 会报 `cannot run : No such file or directory`，退出码 128。
- `/home/cpf/.local/bin/plannotator data-dir` → `/home/cpf/.plannotator`，退出码 0。
- `/home/cpf/.local/bin/plannotator sessions --json` → `[]`，退出码 0。
- `/home/cpf/.local/bin/plannotator inbox status --json` → `"state": "stopped"`，`"reason": "dead_pid"`，`"version": "0.28.43"`，`"cli_version": "0.29.29"`，退出码 1。
- `/home/cpf/.local/bin/plannotator guide list` → 已保存 `1797070513775-omp`，标题「本机工具链、OMP 插件与技能锁同步更新」，退出码 0。

## 其他源码行为

- `index.ts:1565` 与 `plannotator-events.ts:592` 都写死 `getRecentAssistantMessages(ctx, 25)`；`assistant-message.ts:130-146` 只接受 `limit` 参数；`generated/config.ts` 与 `generated/config-types.ts` 没有 recent/last-message 数量配置键。
- `index.ts:294` 的 `shouldAnchorLastMessageFeedback` 与 `anchorMessageFeedback`：批注期间对话前移或切到更早回复时，会把被批注回复前 1000 字用引用块贴在批注最前面。
- `index.ts:582-586`、`index.ts:316` 的 `sendUserMessageWithCurrentSessionFallback`：浏览器审查页在会话关闭后继续存活，点提交时会把批注加来源头转投到当前活着的新会话。
- `index.ts:448-458`、`index.ts:496`、`index.ts:675`：计划批准后锁存 `approvedPlanContent`；执行期磁盘计划文件被改时拒绝把完成勾写回被篡改文件。
- `pi-host.ts:5-8` 注释：Pi 发送每个工具完整定义，`agentTool` 默认关；OMP 把扩展工具列成系统提示里一行、按需加载 schema，默认开。`detectPiHost` 依据 ExtensionAPI 是否同时带 `arktype` 与 `pi` 判断 `oh-my-pi`。
- `inbox.ts:183` 附近注释与实测：`resolvePiInboxTool(cfg, process.env, "oh-my-pi")` 受 `inboxTool.pi` 影响；`setupPiInbox` 要求 `inbox/inbox.json` 存在且 `inboxTool` 打开。
- `generated/config.ts:2145`：`callFlow: cfg.reviewAnalysis?.callFlow === true`。
- `generated/config.ts:2274-2280`：`resolveDefaultDiffType` 把 `branch` 归一成 `merge-base`，其他非法值回落 `since-base`。
