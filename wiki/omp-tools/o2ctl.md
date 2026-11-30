# o2ctl：内置 shell 里的服务与临时 MCP 控制

> Sources: 本机 @oh-my-pi/pi-coding-agent 19.4.0 随包文档、bundle 源码与 `type -a` 实测, 2026-11-30; can1357/oh-my-pi 提交记录, 2026-11-25 至 2026-11-30
> Raw: [o2ctl 的用途、打包位置与名称证据](../../raw/omp-tools/2026-11-30-o2ctl-runtime-and-packaging.md)
> Updated: 2026-12-01

## Overview

`o2ctl` 是 OMP 给代理准备的控制命令，只活在代理调用的那个内置 shell 里。它管两件事：把项目里已经在跑的后台进程登记成可查看、可停掉的服务，以及在不改配置的前提下临时挂载 MCP 服务器。

## 谁能调用它

内置 shell 由 `pi-natives` 的 Rust shell 引擎执行，`o2ctl` 以 shell 命令的形式注册进去，所以 `type -a o2ctl` 回答 `o2ctl is a shell builtin`。真正的逻辑在 TypeScript 侧：每次 bash 调用时，OMP 按当前会话能力决定注册哪些命名空间，然后把 `o2ctl` 加进这条命令可用的名字里。命令被解析出来后交给 TypeScript 的 `o2ctl` 分发函数，返回 `{stdout, stderr, exitCode}` 塞回 shell。

它出现在四个位置之外：你自己的终端、`pty` 命令、服务自己的 shell、以及任何非内置 shell 都找不到它。

命名空间按需提供：能启动服务时给 `services`，会话有 MCP 管理器时给 `mcp`。请求一个未启用或不存在命名空间时，打印用法并列出可用命名空间，退出码 2。

## `o2ctl services`

它触达的是按项目分组的服务注册表，与 bash 工具的 `name` 参数走同一套。

`add <name> <pid|%job>` 接管一个你故意放在后台的进程，不重启它。可接受的形态是 `cmd &`、`nohup cmd &`，或者用 `%job` 指定调用 shell 里的某个作业。进程的标准输出（没有就取标准错误）若指向普通文件，比如 `nohup.out` 或重定向出的日志，这个文件会被接成服务日志，`read proc://<name>` 和服务输出视图都能看到。名字已被活跃服务占用、pid 不是你的活进程、或该进程已属于别的服务时，命令失败。

接管的服务跟着会话走，除非处在 `launch.persist` 的常驻模式；它永远不重启，因为它没有保存过启动命令。`restart` 只对有保存启动命令的服务有效。`stop` 连进程树一起停，接管型服务由守护进程向进程树发信号。`detach` 只把服务从注册表里摘掉，不给进程发信号，也不改变原 shell 的生命周期规则。

`logs <name> [--lines N]` 输出日志尾部，默认 100 行，可取 1–1000，能进管道。它按终端最终显示的样子回放：被原地重画的进度条、转圈动画只出现一次，是最后一帧的状态，不带转义序列。

## `o2ctl mcp`

`mcp` 命名空间把服务器挂到会话共享的 MCP 管理器上，只在当前进程有效，不写入任何 `mcp.json`。

四种挂载来源：`-- <command>` 起一个 stdio 服务器；`--url` 指向远程服务器，默认 HTTP，URL 没有协议时补 `https://`，`--token` 加 `Authorization: Bearer` 头，自定义头固定在该 URL 的源上；`-` 从标准输入读 JSON 服务器配置；只给名字时，把配置里存在但当前停用的服务器在这次会话里连上，不改配置。

`--cwd` 相对内置 shell 的工作目录解析，`--env KEY=VALUE` 可重复。shell 已经展开过 `$VARS`，所以环境值与请求头按字面接收，不做 `!command` 执行或变量名查找。`--replace` 替换同名的既有挂载（永远不会替换配置里的服务器），`--timeout` 设请求超时，`--no-instructions` 把服务器的说明文字挡在系统提示词之外。

挂载会等到连接和 `tools/list` 完成才返回；失败或取消这次 bash 调用都不会留下半个挂载。输出形如 `mounted <name> (<transport>, <status>): <N> tools`。401/403 时提示补 `--token`、`--header`，或改用 `/mcp add`。

`unmount` 断开并忘记挂载的服务器，配置里的服务器会被拒绝；`reconnect` 像 `/mcp reconnect` 一样重启任意服务器；`list` 每行给出名字、来源（`config` 或 `mounted`）、传输方式、状态、工具数与最后的错误；`status` 额外给出上游运行状态、工具名、资源与模板计数，以及服务器是否下发了说明。

挂载进来的工具照旧要走审批。子代理能看到父会话管理器的挂载，也能把自己的挂载进同一套里。

## 随包方式与名称

`o2ctl` 没有单独的二进制文件，它在 OMP 自带的 Rust shell 与 TypeScript 主程序之间分工完成：shell 负责认出这个名字，TypeScript 负责执行。

这个名字的来源有记录可查。2026-11-25 的提交首次加入 `o2ctl services add|ls|stop`，并在说明里写下「Other `o2ctl` namespaces are reserved」；2026-11-29 补齐状态、日志尾、重启与非破坏性 detach；2026-11-30 把分发器搬到 `src/o2ctl/` 并加上 `mcp`，挂载保存在共享管理器的内存里，能挺过 `/mcp reload`，也不被项目配置与浏览器过滤的重新协调抹掉。

`o2` 两段没有在任何文档、类型声明或提交说明里展开；`ctl` 的用法与 `systemctl`、`kubectl` 一致，表示 control。把 `o2` 解释成某个词的缩写属于猜测，本文不采用。

## 证据边界

只做了 `type -a` 与帮助文本探路，没有实际执行 `services add`、`mcp mount`。挂载在 `/mcp reload` 后保持、以及 OAuth 登录页在 Tern 中打开的行为来自随包文档与提交说明，未实测。

## See Also

- [OMP 19.4.0：按使用行为看变化](../omp/release-19-4-0.md)
- [OMP Rust/TS architecture and pi-natives](../omp/rust-ts-architecture.md)
- [OMP bash 工具的 PTY 浮层与 `!` 命令的 PTY 路径](bash-pty-overlay-and-bang-commands.md)
- [OMP 内建工具全集、会话暴露边界与内部地址空间](builtin-tools-and-internal-urls.md)
