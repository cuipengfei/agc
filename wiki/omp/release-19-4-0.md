# OMP 19.4.0：按使用行为看变化

> Sources: can1357/oh-my-pi v19.4.0 发布说明, 2026-11-30; 本机 19.4.0 版本核对, 2026-11-30
> Raw: [OMP v19.4.0 发布说明摘录](../../raw/omp/2026-11-30-omp-19-4-0-release-notes.md)
> Updated: 2026-12-01

## Overview

本机 `omp --version` 为 `omp/19.4.0`。这一版有两处会改变既有用法的迁移项，其余是新增命令、运行中可改的 MCP 挂载、更清楚的代理界面，以及一批会话、压缩、认证和内置命令的修复。`/schedule` 与 `o2ctl` 的完整生命周期各自有专文，这里只交代它们在这一版出现。

## 两处迁移项

**提示词模板改用 Jinja 风格语法。** 系统提示词覆盖和命令模板不再解析 Handlebars 的块、helper 与 `{{{ }}}`。最常用的 `{{ variable }}` 占位符和 `$1` 参数继续可用。按发布说明的指引，需要改写的部分应当对照系统提示词定制文档逐项迁移。

**子代理默认不能再派子代理。** `task.maxRecursionDepth` 的默认值变成 `1`，所以一阶子代理拿不到嵌套派活能力。要恢复多层编排，把它设为 `2` 或更高；`-1` 表示不限制。依赖子代理自行扩张任务的配置会最先受影响，这也是它在升级后最容易察觉的地方。

## 新增的使用入口

- `/schedule` 支持三种触发方式：延迟时长、本地时钟时间、等待额度重置。待发送列表随会话保存，退出再恢复后仍然存在；它一次只发一次，与周期执行的 cron 不同。退出进程期间不会自行触发，细节见 [OMP /schedule 的存储与投递生命周期](../omp-slash-commands/schedule-lifecycle.md)。
- `o2ctl` 在代理的内置 shell 里管理项目服务和临时 MCP 连接。这一版给 `services` 增加了状态、日志尾与重启，并给 `mcp` 增加了运行中挂载、查看、重连与卸载。实现位置与边界见 [o2ctl：内置 shell 里的服务与临时 MCP 控制](../omp-tools/o2ctl.md)。
- `omp mv <source> <destination>` 在同一文件系统内搬迁目录，连同会话、保存的提示词和摘要一起移动。移动前要关闭该目录下打开的会话。
- `omp debug profile|report|memory <pid>` 从另一个终端检查运行中的会话。`profile` 同时抓主线程和全部子代理工作线程，`--seconds` 默认 10，结果写入 `~/.omp/reports`。
- `ask` 支持用左右滑动的卡片快速回答一连串是/否问题，卡片里可以放图片、SVG 或 Mermaid 图；表单里的 Mermaid 图会在终端绘制，`<img>` 图片也会显示。
- 浏览器与窗口自动化新增 `tab.act` / `tab.expect` / `win.act` / `win.expect`，让判定模型在一轮里完成多步操作，由 `act.enabled` 控制，默认 `auto`。
- `tui.codeFrame` 默认关闭，打开后用带语言标签的虚线画出代码块边界。

## 行为变化

`/restart` 改成按崩溃处理运行中的工作：重启后接管被中断的轮次和全部子代理，前台后台一视同仁，效果与 `omp --restore` 相同。

MCP 服务器连接、带新指令重连或对话中途断开时，不再改写系统提示词。代理会在下一次请求前收到一条隐藏通知，因此提示词缓存得以保留，轮次进行中也能收到。

bash 工具的 `timeout` 现在会结束命令留下的进程，`nohup` 程序、自行脱离的守护进程和 `timeout --foreground` 除外。这条与 `bash.reapBackground` 的回收机制配合，把「超时后仍然挂着」的情况收窄了。

fork 或 branch 之后，状态栏费用从零开始，并在括号里显示该会话此前的花费，例如 `$0.42 [$3.10]`。`/resume` 的结果更紧凑、匹配高亮、大历史打开更快，并可按目录分组。

代理不再以「超出范围」为由拒绝相关改动，只在替换代码时删除旧别名，并在结束前测试请求点名的每个边界情况。

## 修复中与日常最相关的几条

会话持久化方面：大批量会话不再生成多余的临时转录副本，SQL 与 Redis 会话在重写期间保持可写，同一个数据库上启动多个 `omp` 进程不再失败；手动编辑过的 `config.yml` 在保存设置时不再丢失注释和格式。

压缩与缓存方面：OpenAI 远程压缩在历史含图片或此前压缩结果时可用；`/clear` 之前保留的轮次不会再被后续压缩丢掉；Anthropic 在超过约 4.5 分钟的停顿后不再重建整个提示词缓存。

认证与路由方面：提供商因余额不足拒绝请求时切换账号或回退模型；Devin 的单模型限流只封该模型，周配额用完后切换到另一个已存登录；Anthropic 请求直接识别 `HTTPS_PROXY`、`https_proxy`、`ALL_PROXY`，不再要求 `PI_PROXY`。

MCP 方面：HTTP 服务器对资源或提示列表返回 401/403 时不再进入无休止的 OAuth 刷新，刷新一次后记录并跳过该列表，连接保持；旧版 Streamable HTTP 服务器和 GET 监听为空的服务器可以连接。

内置命令方面：`grep` 向 GNU 行为靠近（跨输入文件的上下文分隔、`-z` 的 NUL 结尾、`-P` 下 `\d` 只匹配 ASCII 数字、UTF-8 locale 下 POSIX 字符类识别 Unicode 字母、任一声明的 locale 加载失败时退回 C locale）；`rg --null-data` 与 `sed` 的 `w` 命令按 GNU 语义处理；`env`、`xargs`、`find -exec` 按 Linux 的 execve 语义解析命令。

## See Also

- [OMP /schedule 的存储与投递生命周期](../omp-slash-commands/schedule-lifecycle.md)
- [o2ctl：内置 shell 里的服务与临时 MCP 控制](../omp-tools/o2ctl.md)
- [OMP Rust/TS architecture and pi-natives](rust-ts-architecture.md)
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md)
- [OMP 配置项增量（版本对照）](../omp-config/release-config-changes-19-3-0-to-18-20-3.md)
