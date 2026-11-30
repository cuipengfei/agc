# o2ctl：内置 shell 命令的用途、打包位置与名称证据（OMP 19.4.0）

> Source: 本机 @oh-my-pi/pi-coding-agent 19.4.0 随包文档 `bash-tool-runtime.md`、`dist/cli.js` 源码、`type -a` 实测；can1357/oh-my-pi 提交记录
> Collected: 2026-11-30
> Published: Unknown

## 本机实测

```text
$ type -a o2ctl
o2ctl is a shell builtin
```

同目录声明文件：

```text
664  index.d.ts  877B
664  mcp.d.ts  536B
664  services.d.ts  492B
664  usage.d.ts  597B
```

`o2ctl --help` 在普通系统终端中不可用；它只存在于代理调用的内置 shell 里。

## 随包文档：`bash-tool-runtime.md` 的「The `o2ctl` shell command」一节

> While services can launch or the session has MCP, the embedded shell also has an `o2ctl` command (`src/o2ctl/`, installed with the session's tool commands for each run; a mounted tool named `o2ctl` keeps the name). It serves only the namespaces the session enables: `services` while services can launch, `mcp` while the session has an MCP manager. A disabled or unknown namespace prints usage naming the enabled ones and exits 2. The command exists only in the embedded shell, not in a `pty` command, a service's own shell, or the user's shell.

### `o2ctl services`

> The `services` namespace reaches the same project-scoped registry as `name`:
>
> - `o2ctl services add <name> <pid|%job>` adopts an intentionally backgrounded process (`cmd &`, `nohup cmd &`) as service `<name>` without restarting it (`adoptService()`; the daemon's `open` with `adopt: <pid>`). A `%job` spec names a job of the calling shell that runs a program (the shell passes the program's pid with the request, as `jobs -x` would substitute it). The service is owned by the session and held like a started one (session lifetime, or persistent under `launch.persist`); it is never restarted. The daemon watches it by pid like a detached service, and when its stdout (else stderr) is a regular file (`nohup.out`, `> log`), that file is linked in as the service's output log, so `read proc://<name>` and the service output view show it. Fails when the name belongs to a live service, the pid is not a live process of the user, or it is already a service's process.
> - `o2ctl services list` (or `ls`) lists the project's services; `status <name>` shows one service's current state.
> - `o2ctl services logs <name> [--lines N]` writes a text tail to stdout, as the service's terminal shows it: a line the service redrew in place (a progress bar, a spinner) appears once, in its last state, without escape sequences. It defaults to 100 lines, accepts 1–1000, and works in a pipeline. Use `read proc://<name>` for state and logs together.
> - `o2ctl services restart <name>` restarts a service from its saved launch command. An adopted service has no saved command and cannot be restarted.
> - `o2ctl services stop <name>` stops the service and its process tree. For an adopted service, the daemon signals the tree rather than assuming the process leads a group.
> - `o2ctl services detach <name>` removes an adopted service from the registry without signalling its process. It does not change the original shell's lifetime rules and is not the `detached` hold mode.

### `o2ctl mcp`

> The `mcp` namespace (`src/o2ctl/mcp.ts`) mounts MCP servers on the session's shared MCP manager for this process only; nothing is written to any `mcp.json`. See [Mounting servers at runtime](mcp-runtime-lifecycle.md#mounting-servers-at-runtime).
>
> - `o2ctl mcp mount <name> [opts] -- <command> [args...]` mounts a stdio server; `--cwd <dir>` (relative to the shell's working directory, default that directory) and repeatable `--env KEY=VALUE` apply to it.
> - `o2ctl mcp mount <name> [opts] --url <url> [--transport http|sse] [--header 'Key: Value']... [--token <t>]` mounts a remote server (HTTP by default; `https://` is prepended when the URL has no scheme). `--token` adds `Authorization: Bearer <t>`; headers stay pinned to the URL's origin.
> - `o2ctl mcp mount <name> [opts] -` mounts the JSON server config object on stdin (the `mcpServers` entry shape); a relative `cwd` resolves against the shell's working directory.
> - `o2ctl mcp mount <name>` with no transport connects a configured but inactive server (`enabled: false`, `/mcp disable`d, or replaced by a built-in) for this process, without changing config.
> - Mount options: `--replace` swaps an existing mount of that name (never a configured server), `--timeout <seconds>` sets the request timeout, `--no-instructions` keeps the server's instructions out of the system prompt.
> - The shell already expanded `$VARS`, so env values and headers are taken literally: no `!command` execution or env-name lookup.
> - The mount waits for the connect and `tools/list`; a failure, or cancelling the bash call, leaves nothing mounted. Output: `mounted <name> (<transport>, <status>): <N> tools`. A 401/403 failure suggests `--token`/`--header` or `/mcp add`.
> - `o2ctl mcp unmount <name>` disconnects and forgets a mounted server; configured servers are refused. `o2ctl mcp reconnect <name>` restarts any server like `/mcp reconnect`.
> - `o2ctl mcp list` (or `ls`) prints one row per server: name, origin (`config` or `mounted`), transport, status, tool count, and the last error. `o2ctl mcp status <name>` adds the upstream runtime state, tool names, resource, template, and prompt counts, and whether the server sent instructions.
> - Mounted tools need the same approval as any MCP tool. A subagent sees the mounts of its parent's manager and may mount its own into the same set.

## 帮助文本（bundle 中的用法数组摘录）

```js
$Jn=["o2ctl mcp mount <name> [opts] -- <command> [args...]   mount a stdio server",
"o2ctl mcp mount <name> [opts] --url <url> [--transport http|sse] [--header 'Key: Value']... [--token <t>]",
"o2ctl mcp mount <name> [opts] -                        mount the JSON server config on stdin",
"o2ctl mcp mount <name>                                 connect a configured but inactive server",
"o2ctl mcp unmount <name>                               disconnect and forget a mounted server",
```

```js
HJn=["o2ctl services add <name> <pid|%job>     adopt a running process without restarting it",
"o2ctl services list (or ls)              list this project's services",
"o2ctl services status <name>             show a service's state",
"o2ctl services logs <name> [--lines N]   show recent output (default 100, max 1000 lines)",
"o2ctl services restart <name>            restart a service with a saved launch command",
"o2ctl services stop <name>               stop a service and its process tree",
```

## 调用链证据（bundle 摘录）

工具层把 `o2ctl` 注册成 shell 命令，并以回调分发：

```js
get#i(e,t){let n={services:this.#c,mcp:this.#n},r=(n.services||n.mcp)&&!e.includes(jJn);if(e.length===0&&!r)return;let{recorder:o,onChange:i}=t,s=XVt({session:this.session,toolCallId:t.toolCallId,signal:t.signal,context:t.context&&{...t.context,parentToolCallId:t.toolCallId},onDispatch:(a,l)=>{o.finish(a,l),i?.()},onProgress:(a,l)=>{o.progress(a,l),i?.()}});return{names:r?[...e,jJn]:[...e],handler:(a)=>r&&a.name===jJn?tQa(this.session,a,n,t.signal):s(a)}}
```

`tQa` 即 `o2ctl` 的分发函数；返回值形状是 `{stdout, stderr, exitCode}`：

```js
function PNe(e,t){return{stdout:"",stderr:`o2ctl: ${e}
${VXa(t)}`,exitCode:2}}function Ott(e){return{stdout:VXa(e),stderr:"",exitCode:0}}
```

## Rust 侧：内置 shell 由 `pi-natives` 提供

`natives-shell-pty-process.md` 说明 shell 引擎在 `@oh-my-pi/pi-natives` 的 Rust crate 内：

> **Runtime core** (`crates/shell/src/*`): the embedded bash engine and its session execution (`bash`, `sys`, `vfs`, `host`, `session`, `tools`, `extras`), cancellation cleanup, minimizer integration, command fixups, and cross-platform process references.

> - the engine's bash builtins (`exec` never replaces this process; `suspend` refuses),
> - pi's in-process utilities and process commands (`lsof`, `pgrep`, `pkill`, `pidwait`, `ps`, `sleep`, `top`) as engine commands from `omp_builtins::extras` (see the next section); `kill` is the engine builtin and refuses to signal this process, its process group or its ancestors,

所以 `type -a o2ctl` 报告 builtin 是壳层的事实，具体逻辑由 TypeScript 经回调执行。

## 提交记录（引入与扩展）

2026-11-25，`db0979e9733a8072966052f7d3c3469c2ae9c0f7`：

> feat(coding-agent): reaped leftover bash processes, added o2ctl services
>
> - Added `o2ctl services add|ls|stop` to the embedded shell: `add` adopts a running pid or `%job` as a service without restarting it and links the file it writes to as the service log. Other `o2ctl` namespaces are reserved.

2026-11-29，`46fd7f7b2c82461b05c64c84c1066f09d0b5c8ef`：

> feat(bash): added service logs and non-destructive detach
>
> - Added service status, bounded log tails, and restart to o2ctl.
> - Unregistered adopted processes without stopping them, and clarified which jobs the agent should manage.

2026-11-30，`25b111ba0dc86393a78e322ffa1f90c2a0010659`：

> feat(coding-agent): added o2ctl mcp to mount mcp servers at runtime
>
> - Moved the embedded shell's `o2ctl` dispatcher to `src/o2ctl/`; it serves `services` while services can launch and `mcp` while the session has MCP, listing only enabled namespaces.
> - Added `o2ctl mcp mount|unmount|status|reconnect|list`: stdio (`-- cmd`), remote (`--url`, `--header`, `--token`), or stdin JSON configs with literal env/header policies, or a configured but inactive server by name.
> - Added `mountServer`, `unmountServer`, `restartServer`, `listServers`, and `describeServer` to `MCPManagerApi` and the worker bridge; mounts live in memory on the shared manager, never in config, survive `/mcp reload`, and are skipped by project-config and browser-filter reconciliation.

## 名称：`o2` 没有公开展开

在上述随包文档、类型声明、bundle 与全部提交说明中，只出现 `o2ctl` 这个名字，没有给出 `o2` 的全称。`ctl` 的使用方式与 `systemctl`、`kubectl` 一致，表示 control。

## 本会话证据边界

- 未实际执行 `o2ctl services add`、`o2ctl mcp mount` 等命令，只做了 `type -a` 与 `--help` 探路。
- `~/.o2` 目录曾出现在 ABKit 安装路径记法中，但没有任何文档把它与 `o2ctl` 的命名联系起来，不据此推断。
