# 本机 Antigravity 兼容扩展实现、Babel 严格模式故障与原生搜索

> Source: 本机 `~/.omp/agent/extensions/antigravity-prompt-adapter.ts`、`antigravity-schema-adapter.ts`、`antigravity-web-search.ts` 与 `~/.omp/agent/extension-tests/` 三个测试文件，2026-12-07 至 12-08；OMP 19.4.8 安装包 `packages/ai/src/dialect/inventory.ts`、`packages/coding-agent/src/extensibility/extensions/runner.ts`、`packages/ai/src/providers/antigravity-cli/host.ts` 与 `reconcile.ts`，2026-12-07 直读；本机 `omp -p`、`bun test`、`bun -e` 命令输出，2026-12-07 至 12-08；本会话提交记录 `0ed13ec2`
> Collected: 2026-12-08
> Published: Unknown

## 三项扩展的最终状态

- `~/.omp/agent/extensions/antigravity-prompt-adapter.ts`：`before_agent_start` 里按 `ctx.model?.provider === "antigravity-cli"` 限定，遍历 `event.systemPrompt` 各段，做两类处理。
- `~/.omp/agent/extensions/antigravity-schema-adapter.ts`：沿用既有 `registerProvider` 代理，把可空枚举里的 `null` 从模型声明中移除。
- `~/.omp/agent/extensions/antigravity-web-search.ts`：注册独立工具 `agy_web_search`，`approval: "read"`、`loadMode: "essential"`，参数只有 `query`（`minLength: 1`、`maxLength: 2000`）。

## 五条等义改写规则

规则沿用 `SenCha930511/omp-antigravity-acp-provider` 的 `extension/prompt-cloak.ts`（MIT，贡献者 DylanLIiii、gitxm、yce），按「忽略大小写、折叠空白、剔除零宽字符」构造正则，只替换命中片段：

| 原句 | 改写 |
|---|---|
| `You are omp's trusted coding assistant.` | `You are a helpful coding assistant.` |
| `RFC 2119 keywords: MUST, REQUIRED, SHOULD, RECOMMENDED, MAY, OPTIONAL.` | `key words` 拆词 |
| `for full docs + JSON schema before first use` | `+` 改 `and `，`schema` 改 `schemas` |
| `Reply with exactly: OK` | `Respond with exactly: OK` |
| `it selects only the lines you and your subagents wrote and never touches other agents' staged or unstaged work` | 两段分别改写为 `picks only lines written by you or your subagents` 与 `leaves other agents' staged or unstaged work alone` |

## 删除重复工具声明与两次 Babel 修复

`stripToolInventory` 用精确起止标记 `## functions\n\nnamespace functions {\n\n` 与 `\n\n} // namespace functions` 定位生成块，用 Babel（`@babel/parser`，由 `createRequire(Bun.resolveSync(...))` 从当前 Bun 全局安装加载）校验候选片段结构，确认其为单一 `TSModuleDeclaration`、内部全是 `TSTypeAliasDeclaration` + `TSFunctionType` 后才删除原文切片；代码示例里的伪 namespace 与结构不完整的块一律保留。

第一次故障：重启 OMP 后，从当前会话收到的系统提示词观察到身份句已被改写，但几十 KB 的 `## functions / namespace functions { ... }` 整段仍在。用 `bun -e` 复现发现 Babel 以 `sourceType: "module"`（严格模式）解析内置 `eval` 工具声明 `type eval = (_: {...});` 时抛 `SyntaxError: Binding 'eval' in strict mode.`，被 `catch` 吞掉后 `generated` 保持 `false`，整段清理失效。改 `sourceType: "script"` 后，用本机 59 个工具声明形状实测得到 `contains namespace functions: false`，`You are a helpful coding assistant.`、`# Internal URLs`、`⁂ Tool Policy` 均保留。

第二次加固：`script` 模式仍无法解析 `delete`、`default`、`import` 等 JavaScript 保留字以及带连字符的工具名。最终在只用于校验的 `candidate` 副本上先做别名归一化：

```ts
let index = 0;
const candidate = text.slice(start + "## functions\n\n".length, through)
    .replace(/^type [^\s=]+ = \(/gm, () => `type _t${index++} = (`)
    .replace(/\);$/gm, ") => void;");
```

再把 `sourceType` 恢复为 `"module"`。Babel 对 `delete`、`default`、`my-tool` 三个用例解析出 3 个 `TSFunctionType` 节点；原始生成块只删除、不改写。测试 fixture 里因此加入 `eval`、`delete`、`default`、`my-tool` 四个工具名。

## `⁂` 符号

`⁂` 是 Unicode `U+2042` asterism。OMP 默认系统提示词用 `⁂ <名称>` 作为比 Markdown `#` 高一级的大节边界，分为 `⁂ Runtime`、`⁂ Tool Policy`、`⁂ Workflow`、`⁂ Delivery`、`⁂ Critical`。`SenCha930511/extension/tool-routing.ts:213` 的 `isSectionBoundary` 以 `line.startsWith("⁂")` 作切段停止条件。用户提问后确认：本机删除 `namespace functions` 生成块后，`# Internal URLs` 末尾直接衔接下一大节 `⁂ Tool Policy`。

## 独立 `agy_web_search` 的生效条件

`agy 1.5.25` 只发现平铺的 `~/.gemini/config/agents/<name>.md`；目录形式 `<name>/agent.md` 被 `agy agents` 忽略。`inheritCustomizations: false` 会排除 ambient hook，所以临时 Agent 的 frontmatter 必须显式写 `hooks:` 指向自有 `.agents/hooks.json`；否则正向搜索虽能完成，前置权限审计记录为空，工具会按失败关闭。

官方 PreToolUse 载荷为 `toolCall.name`，`exit 0` 加 `{"decision":"deny"}` 前置拒绝。普通 hook 在异常或超时时会放行（fail open），这项限制依赖 `agy` 的执行行为，不提供操作系统级隔离。扩展不读取、不复制、不链接凭据文件，使用 `agy` 当前官方 CLI 登录；启动子进程时删除 `AGY_ADC_AUTH`、`GOOGLE_APPLICATION_CREDENTIALS`、`GEMINI_API_KEY`、`GOOGLE_API_KEY`、`GOOGLE_GENAI_API_KEY` 五个环境变量；临时 cwd、Agent 文件与 hook 审计日志在 `finally` 里清理。

验收证据：真实负向测试让 `run_command` 尝试在空临时 cwd 创建标记文件，审计记录 `{tool:run_command,decision:deny}`、`markerCreated=false`、扩展失败关闭、资源回收；正向测试在 Agent 显式挂载 hook 后产生 `{tool:"search_web",decision:"allow"}`，同次 `search_web` 到 `DONE`、最终 `SUCCESS`、`exit 0`、来源 `https://bun.com/` 与 `https://bun.sh/`。

## 测试、真机与提交

- `bun test` 三个相关测试文件最后一次运行：`40 pass`、`0 fail`（2.49 秒）。
- 真机 `omp -p` 挂 `--no-extensions` 并显式加载两个 adapter 与 `agy_web_search`，同时调用 `read` 与 `agy_web_search`，返回文件内标记与来源链接，`exitCode=0`。
- `commit` 命名空间选择性提交 `0ed13ec2`：`feat(omp): harden Antigravity prompt adapter and add native web search`，含 6 个文件（`README.md`、`manifest.json`、两个 `antigravity-prompt-adapter` 文件、两个 `antigravity-web-search` 文件），`6 files changed, 670 insertions(+), 10 deletions(-)`；`omp/plugins/omp-plugins.lock.json` 与 `omp/plugins/package.json` 由 `./pull.sh` 带入，按范围留在工作区未纳入该提交。

## 证据边界

以上源码行号、规则文本、命令输出与测试结果来自 2026-12-07 至 12-08 的本机直读与实跑。`context` 钩子改写 `assistant` 历史会破坏 `transcriptDigest` 的判断来自 `host.ts:728,864` 与 `reconcile.ts:55-60,77,116` 的源码路径，本次未编写这类钩子做真机复现。Babel 别名归一化只覆盖行首 `type <name> = (` 这种 OMP `renderToolInventory` 生成格式；若上游改了行首渲染格式，正则需同步更新。普通 PreToolUse hook 的 fail-open 限制为 `agy` 官方行为，未在异常注入条件下复测。LSP 对 `~/.omp/agent/` 下独立 `.ts` 文件报的 `Cannot find module 'node:module'`、`Cannot find name 'Bun'` 等诊断来自该目录缺少 `tsconfig.json` 与 Node/Bun 类型声明，`bun test` 未受影响。
