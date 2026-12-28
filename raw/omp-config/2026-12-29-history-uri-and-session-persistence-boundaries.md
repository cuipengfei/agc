# OMP 历史回查四入口对比与会话持久化不可变性修正源码取证

> Source: 本机已安装 `@oh-my-pi/pi-coding-agent` 19.8.15 随包源码直读
> Collected: 2026-12-29
> Published: Unknown

## 四个历史回查入口

| 入口 | 可用工具 | 可用性门槛 | 默认展开粒度 |
|---|---|---|---|
| `local://<N>.log` | `read` / `grep` | 不需要开关；仅 `shake` 与 `smolscan` 会生成并在正文贴出链接 | 该次被裁剪或被归档的具体片段原文 |
| `history://Main`（及 `history://<子代理ID>`） | `read` / `grep` / `find` | 不需要开关，常驻可用 | 按用户轮次编号的精简对话视图；默认省略全部 tool result（需 `?detail=result:full` 展开）；默认省略 thinking（需 `?detail=thinking:full`） |
| `history://current/full`（或裸 `history://current`） | `read` / `grep` / `find` | 需要 `compaction.experimentalContextManagement: true`；关闭则直接报错 | 原始条目转储：Entry id、Parent、时间戳、完整工具调用参数+结果、服务端原生工具块、thinking 块全部默认展开；带 `?detail=`/`?budget=`/`?turns=` 时切回精简视图格式 |
| `session://<sessionId>` | `read` / `grep` / `find` | 不需要开关，常驻可用 | 磁盘上任意已落盘会话的全量历史，格式同 `history://<id>` |

裸 `history://`（无路径）只是索引：列出当前已注册与磁盘留存的 agent ID、状态、最后活跃时间，不含对话内容。

`history://Main` 的定位优先查进程内 `AgentRegistry` 的 `Main` 引用，可回退读磁盘文件；对子代理而言它读的是主会话而非自身。`history://current/full` 严格绑定调用方当前活跃分支的内存视图（`getSessionBranch()`），不走注册表也不读磁盘兜底，换分支立即反映新分支，无 live branch 时抛错。

## 会话持久化不是严格 append-only（修正）

Happy path（文件已落盘且同步、单进程、无并发冲突）下，`appendMessage`/`appendCompaction`/`shake` 的 `shake-delta-v1` 写入确实都是整行追加到 JSONL 末尾，不改写之前的条目。

但不能笼统断言「整个会话文件严格不可变 / 物理上永远只追加」：

1. **`rewriteEntries()`**（`session-manager.ts` 附近 `:5035`）：`SessionManager` 暴露的方法，用于「在原位更新某些条目后整文件原子重写」，注释写明用途包括补写压缩元数据/token 数、移除失败重试残留条目、清理被丢弃的回合、从 `snapcompact` 归档里剥离思考内容。调用方包括 `session-maintenance.ts`、`turn-recovery.ts` 等多处。
2. **异常/维护路径整文件重写**：文件尚未落盘、内存记录与磁盘偏离、文件正在迁徙、检测到其他进程持有该文件时，写入路径回退为整文件重写（保留内存中的记录）。

## shake 与 compact 的落地方式区别

- `shake`：往 JSONL 追加一条 `shake-delta-v1` 增量补丁记录，不改原始消息；每次发模型请求前用「原始分支 + 补丁」动态投影出请求体。全量 transcript 视图跳过该投影，仍显示原始内容。
- `soft`/`handoff`/`remote`/`smolscan`/`snapcompact`/实验性换窗：追加一条 `compaction` 边界记录（`appendCompaction`，写明 `summary`、`firstKeptEntryId` 等字段），边界之前的历史消息原样留在会话文件里。

## 持久化字符上限与图片/音频例外（`session-persistence.ts:16-19, 300-401`）

- 普通字符串超过 `MAX_PERSIST_CHARS`（500,000）时直接硬截断，末尾拼接固定文案 `[Session persistence truncated large content]`，不拆分为第二个文件；超出部分即丢弃（不含 `thinkingSignature`/`thoughtSignature`/`textSignature` 等签名字段，这些字段即使超限也原样保留，因为截断会生成 API 拒绝的非法签名）。
- 图片 (`image_url`) 与音频 (`audio_url`) 的 data URL 超过 1,024 字符时，经 `externalizeImageDataUrlSync` 外置为全局 blob 存储文件，JSONL 原位置只留一条 blob 引用；读取会话时按引用自动拼回，内容完整保留，逻辑上仍视为同一条消息的一部分。

## `/handoff --local` 消费流程

执行后 OMP 在状态栏打印磁盘上生成的 JSON 简报的绝对路径，原会话不受影响。JSON 字段包括 `cwd`、`requests`（原始用户请求列表）、`imagesToReattach`（需手动重贴的图片数）、`pathsNamedByCalls`（读写过的文件路径）、`toolActivity`（各工具成功/失败计数）。消费方式：在同一工作区执行 `/new` 开新会话，首条消息里用 `@<绝对路径>` 把该 JSON 作为附件带入（路径含空格需加引号），OMP 自动注入文件内容，不需要模型自己再调用 `read`。
