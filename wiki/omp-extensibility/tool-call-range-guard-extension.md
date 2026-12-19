# OMP tool_call 范围防护扩展：执行前阻断危险 Grep

> Sources: 本会话实现与验收记录, 2026-11-02; OMP SDK 18.15.0 扩展类型声明, 2026-11-02; 本机 agy-sensitive-guard 扩展源码, 2026-11-25; 本机 OMP 19.4.0 扩展源码、真实回调复现与修复后测试，2026-12-01; 本机 Bun 1.5.0 / OMP v19.8.4 故障排查与验证, 2026-12-19
> Raw: [2026-11-02-grep-guard-extension](../../raw/omp-mnemopi/2026-11-02-grep-guard-extension.md); [2026-11-03-history-and-agent-db-index-repair](../../raw/omp/2026-11-03-history-and-agent-db-index-repair.md); [agy-sensitive-guard 源码片段与 dotenvx 密钥供给摘录](../../raw/agent-auth-boundary/2026-11-25-dotenvx-key-supply-and-os-keychains.md); [探索范围语义与验收工具链](../../raw/agent-tooling/2026-11-29-extension-guard-scope-and-probe-script-robustness.md); [2026-12-01 异步路径解析接口漂移](../../raw/omp-extensibility/2026-12-01-omp-guard-async-path-resolution-drift.md); [2026-12-19-bun-1-5-omp-legacy-pi-shim-deadlock](../../raw/omp-extensibility/2026-12-19-bun-1-5-omp-legacy-pi-shim-deadlock.md)
> Updated: 2026-12-19

## Overview

OMP 的 `tool_call` 事件在工具执行前提供拦截点，处理器返回 `{ block: true, reason }` 即可阻止执行，并把原因作为工具错误返回给模型。据此实现的范围防护扩展，在 `grep` 执行前判断搜索根与实际候选是否触及 Mnemopi 数据目录或提示历史 SQLite 文件系列，命中就阻断；普通配置、日志、源码与带有效排除的搜索照常执行。

## 拦截点与适用理由

SDK 18.15.0 的类型声明写明 `ToolCallEventResult` 支持 `block` 与 `reason`，`ToolCallEvent` 联合类型包含 `GrepToolCallEvent`，事件在 agent loop 的参数准备阶段触发，早于并发调度、`tool_execution_start` 与审批门。拦截需要看到工具入参，判定因此落在这一阶段。

TTSR 的适用面是模型输出流与判定问题（分层见 [OMP Extension 与 TTSR 分层防护](../omp-ttsr/extension-and-ttsr-layering.md)），拿不到工具入参；扩展是能看到入参并阻断执行的入口。

代价是扩展只在新会话加载，已经运行的会话不生效。

## 范围判定模型

| 判定层 | 规则 |
|---|---|
| 受保护集合 | `getMemoriesDir()/mnemopi` 整个目录；`getHistoryDbPath()` 的主文件、`-wal`、`-shm`、`-journal` 后缀与 `.corrupt-*` 前缀文件。集合只有这两类，`~/.omp/agent/agent.db` 及其 `-wal`、`-shm` 不在其中（2026-11-02 源码核对） |
| 直接命中 | 搜索根经 `realpath` 归一后落在受保护集合内，阻断 |
| 父目录根 | 根与受保护集合相交时，用与 Grep 相同的路径解析与原生 glob 枚举实际候选，候选含受保护文件且未被排除覆盖就阻断 |
| 排除项 | `!` 开头且磁盘上不存在的路径按排除处理；同时存在的路径按普通搜索根处理。祖先目录判定对 `read` 与 `grep` 都生效：对 `grep` 是补上递归扫描的绕过，对 `read` 属于保守拒绝。 |
| 省略搜索根 | `grep` 省略 `path` 时宿主用 cwd 作为范围，判定同样对 cwd 执行一次 |
| 纯排除项 | 所有条目都是排除项时宿主回退到 cwd；字面存在、名字以 `!` 开头的路径仍按普通搜索根处理 |
| 符号链接 | 根与受保护路径都做最长存在前缀的 `realpath`；候选枚举关闭 `followLinks`，与 Grep 不进入嵌套 symlink 的行为一致 |
| 内部地址 | 经 `InternalUrlRouter.instance()` 归一；未注册协议、无法定位的文件协议一律拒绝，明确的资源 URI（如 `mcp://`）跳过 |
| 解析失败 | 外层异常返回阻断与替代提示，按失败关闭处理；逐候选的局部 catch 会跳过该候选，等价于不判定 |

`read` 与 `grep` 共用同一个范围判定函数，所以父目录阻断对两者一致。`grep` 指向包含受保护文件的目录时，宿主会递归扫描整棵目录，这是必须堵住的绕过；`read` 读目录本身没有递归语义，对它阻断属于保守选择，代价是读取这类父目录会被拒绝并收到替代提示。

候选枚举使用 `gitignore: true` 或调用方传入值、`hidden: true`、`followLinks: false`、`recursive: false`，`limitReached` 视为失败。`gitignore: false` 不能让受保护候选消失，因为拒绝判定基于候选集合，与忽略规则无关。

## 拒绝反馈

阻断文本 = 原因 + 固定替代清单。清单给出四类可行操作：只列目录或文件名（读目录模式、`glob`、`ls`/`stat`）；明确指定配置、日志、源码目录或安全文本 glob，或显式排除受保护路径；记忆查询走记忆工具；检查 SQLite 时由普通 shell 的独立进程用 backup API 制作副本，再查询副本，源库损坏时保留原始 main/WAL/SHM。末行明确不要读原始数据库、WAL、SHM，也不要删除这些文件。

这套文本让模型在收到拒绝后仍有可执行路径，减少重试同一危险调用的概率。

## 验证方法

只测判定函数不足以证明拦截生效，验收分三层：

1. **边界回归**：以真实模块加载方式加载扩展，逐项覆盖直接目录、相对路径、多根、glob、排除、`gitignore` 开关、symlink、相似名字目录、未注册 URI、`mcp://`、`file://`、独立进程 HOME 解析，共 23 项。后续扩展的回归改为从同一真实加载入口覆盖绝对路径、相对路径、`file://`、目录别名、同名前缀兄弟路径与字面 `!` 路径。
2. **真实执行链**：`loadExtensions` + `ExtensionRunner` + `ExtensionToolWrapper` + 真实 `GrepTool`，确认允许的搜索真的返回匹配内容、危险的搜索真的被拦下，共 6 项检查。
3. **系统调用证据**：strace 观察被拦场景没有对 db/WAL/SHM 的内容型打开。

## 实现坑

- **未注册协议默认放行**：`router.target()` 对未知协议返回空，仅凭返回值会把 `db-alias://...` 当成普通搜索根放过去。先写失败用例观察到放行，再补 `router.canHandle` 检查后拒绝。
- **`O_PATH` 不等于内容读取**：Bun `realpath` 用 `O_PATH` 描述符检查路径元数据，strace 中会出现 db 路径的 `open`。判定必须排除带 `O_PATH` 的调用，否则验收误报。
- **排除项语义**：`!` 条目只有在磁盘上不存在时才按排除处理；把存在的路径写成 `!xxx` 会被当作搜索根，这是与 Grep 解析保持一致的结果。只看条目前缀会漏掉这两条：纯排除项回退 cwd 相当于扫描包含受保护文件的父目录。

## 异步接口漂移与两种失败形态

`resolveReadPath` 在安装的 OMP 19.4.0 中返回 Promise；扩展若按同步字符串使用，`resolveSyscallTarget` 在函数体第一行 `path.resolve(filePath)` 处抛出 `TypeError The "paths[0]" property must be of type string, got object`。2026-12-01 本机两个扩展共三处调用因此失效（`agy-sensitive-guard.ts:66`、`deny-mnemopi-grep.ts:159`、`:209`），修复为补 `await`。

失败形态分两种。外层 catch 把异常转成固定兜底文案「无法安全确认读取目标，已阻断该操作。」，表现为正常读取被拒，失败关闭；`read` 分支的逐候选 `catch { continue; }` 吞掉异常，`protectedWithSelector` 从不执行，表现为防护静默失效。

因此兜底文案是护栏自身异常的信号，命中判定会给具体路径与风险说明。判断拦截是否生效需要成对的用例：受保护目标被拒，普通目标放行。只有放行侧用例、或完全没有 read 用例时，吞异常的缺口不可见；补一条「拒绝读取受保护数据库」即可暴露。

修复前 `deny-mnemopi-grep.test.ts` 只加载 `createGrepGuard`，`createReadGuard` 零覆盖。补充后两个扩展的来源与仓库副本共 60 pass、0 fail，覆盖数据库主文件、`-wal`/`-shm`/`-journal`、`.corrupt-*`、表选择器、`file://`、symlink 与普通路径放行。

## 已知边界

`createGrepGuard` 只覆盖 `grep`；`createReadGuard` 在 `read` 阶段拦截同一份受保护集合中的 SQLite 文件系列与 Mnemopi 目录。绕过只剩不经过 `read`、`grep` 的通道（例如 `bash`），对应风险与缓解背景见 [Mnemopi SQLite 损坏恢复](../omp-mnemopi/sqlite-corruption-recovery.md)。受保护集合由 `getMemoriesDir()/mnemopi`、`getHistoryDbPath()`、`getAgentDbPath()` 三项组成，`agent.db` 及其 `-wal`/`-shm` 自提交 `0063020` 起纳入，见 [OMP agent.db 与 history.db](../omp/agent-storage-databases.md)。已运行会话不加载新扩展，需要重启。

同类扩展 `agy-sensitive-guard` 的保护名单是七个硬编码凭据路径，`tool_call` 阶段阻断 `read`、`grep` 读取这些文件及其父目录，`grep` 的默认 cwd 与纯排除项也经过同一判定；`readlink` 解析区分缺失路径与无法确认路径，缺失的无关断链放行、循环与权限失败阻断。`bash` 分支只匹配 `agy mcp list|add` 一条正则；`cat`、`printenv` 与名单外路径都不经过它。这类扩展降低误读概率，不构成文件隔离，凭据隔离的层级划分见 [Agent 凭据隔离](../agent-auth-boundary/agent-key-isolation.md)。

## Bun 1.5.0 下 `@oh-my-pi/pi-natives` 导入绕路（2026-12-19）

在 Bun 1.5.0 与 OMP v19.8.4 组合下，`deny-mnemopi-grep.ts` 顶层的裸导入 `import { FileType, glob } from "@oh-my-pi/pi-natives"` 会触发 `omp:legacy-pi-shim` 对外部原生包的自循环 `deadlock`，在 `omp --resume` 等非延迟扩展加载路径上直接导致事件循环排空退出（详见 [Bun 1.5 与 OMP legacy-pi-shim：模块拦截自循环与扩展加载边界](bun-1-5-legacy-pi-shim-and-extension-loading.md)）。

本机采取的临时绕路是保留 `import type * as PiNatives from "@oh-my-pi/pi-natives"`，运行期改用 `createRequire` 加载磁盘入口 `install/global/node_modules/@oh-my-pi/pi-natives/native/index.js`。修改后 `deny-mnemopi-grep.test.ts` 24 pass、0 fail，全量 20 扩展 `--resume` 探针全部完成加载。该绕路耦合了 Bun 全局安装目录与 `native/index.js` 内部路径，等上游合入 `can1357/oh-my-pi#23416`（commit `3205060a3f`）并发布新版后应还原为标准裸导入。

## See Also

- [Bun 1.5 与 OMP legacy-pi-shim：模块拦截自循环与扩展加载边界](bun-1-5-legacy-pi-shim-and-extension-loading.md)

- [OMP Extension 与 TTSR 分层防护](../omp-ttsr/extension-and-ttsr-layering.md)
- [Mnemopi SQLite 损坏恢复](../omp-mnemopi/sqlite-corruption-recovery.md)
- [OMP agent.db 与 history.db：存储职责、表归属与索引级损坏修复](../omp/agent-storage-databases.md)
- [OMP 内建工具与内部地址空间](../omp-tools/builtin-tools-and-internal-urls.md)
- [Agent 凭据隔离：让工具使用密钥而不接触明文](../agent-auth-boundary/agent-key-isolation.md)
