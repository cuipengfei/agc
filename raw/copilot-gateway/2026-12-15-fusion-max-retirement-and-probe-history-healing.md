# Copilot 网关停用 hydrafusion-max 运行时探测与 probe-history 断电 NUL 尾块自愈

> Source: copilot-api 仓库源码、提交 `8bc9cd2`（`fix: retire Max probes and heal truncated probe history`）、本机 `~/.local/share/copilot-api/probe-history` 盘点与 5 端口实例重启实测
> Collected: 2026-12-15
> Published: 2026-12-15

## 1. 背景与交接文档核查

2026-11-28 合并 `edbdb67` 时，`copilot-api` 为扩大 30% 折扣覆盖面，绕开了上游返回 403 的 `hydrafusion-max` v2 协议，将旧版 `hydrafusion-max` v1（`POST /model/fusion`, `fusion_mode: "hydrafusion-max"`, `plan_version: "1"`）放入后台补刷池。后续企业账单监控中发现，仅挂接该网关的 5 个本地业务实例（端口 `4142`、`4143`、`4144`、`4145`、`4146`）仍持续产生孤立的 `Fusion (Max)` 消费记录。

核查一份跨环境交接文档与本机实际状态时，查出多处失准：

- 历史规模偏差：原文档称本机仅有 2.3 万条历史、每端口 4 条 Max 条件且仅落在 2026-12-15 当天日志、Max 100% 只选出 `gpt-6.1-terra`。本机 `~/.local/share/copilot-api/probe-history` 实际共有 `619,805` 条观测、`115` 条 Max 条件，横跨 `2026-11-28` 至 `2026-12-15` 共 `59` 个运行日志文件；5 个端口各自目录体积为 `36`–`40 MB`；Max 在历史中除 `gpt-6.1-terra` 外也曾选出 `gpt-6.1-sol`、`gpt-6-luna` 与 `mai-code-1.1-flash`。
- 覆盖核实结论：本机配置的目标模型共 5 个（`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-astra`、`mai-code-1.1-flash`），已完全被 `hydrafusion`（High v1/v2）与 Fusion Standard（`POST /auto` 携带 `fusion: true`）覆盖。停用 `hydrafusion-max` 不会损失 30% 折扣覆盖，同时消除多余探测请求与孤立的 `Fusion (Max)` 账单记录。
- 受影响测试与维护文档漏项：原文档漏列 `tests/auto-session-discovery.test.ts` 第 2152、2194、2248 行三处断言 Max 路径数与候选总数的测试，以及 `src/lib/AGENTS.md` 和 `docs/local-features.md` 对应条款。

## 2. 路径 A 改造与历史兼容陷阱

为什么不能直接删除 `auto-probe-history.ts` 的 `hydrafusion-max` 校验或仅清理当天日志文件：

- `readRunFile()` 校验每条运行日志的 `conditionId` 必须存在于对应 writer 的 `conditions.json` 且参数哈希有效。
- 磁盘上跨 `2026-11-28` 至 `2026-12-15` 的 `59` 个旧日志均引用旧 Max `conditionId`。若删掉类型校验，历史加载直接失败；若读盘时强行过滤，下次写入新条件重写 `conditions.json` 会抹掉旧 Max 条件，导致再下一次重启因找不到 `conditionId` 而彻底报错。

采用路径 A 实现（提交 `8bc9cd2`，共改 `11` 个文件）：

- `src/services/copilot/auto-probe-prompts.ts`：从 `createProbeConditionsForPrompt()` 移除 `hydrafusion-max` 候选生成；保留 `createProbeCondition()` 与类型定义用于旧历史哈希校验。
- `src/services/copilot/auto-session.ts`：从 `PROBE_PATH_ORDER` 移除 `"fusion:hydrafusion-max:1"`，派生 `SUPPORTED_PROBE_PATHS` 并在 `getStartupReplays()` 中过滤，确保运行时补采与启动重放均不再发起 `hydrafusion-max` 请求。
- 同步更新 6 个测试文件与 `docs/local-features.md`、`src/lib/AGENTS.md`，并新增含旧 `runtime` Max 历史加载但不重放、不补刷的回归测试。

## 3. `2026-12-12.jsonl` 全 `\x00` 尾块损坏取证与影响

排查 5 个端口的 `~/.local/share/copilot-api/probe-history/listen-414{2..6}/runtime/runs/2026-12-12.jsonl`：

- `listen-4142/runtime/runs/2026-12-12.jsonl`：大小 `178 KB`（`182,006` 字节），包含 `628` 行正常 JSON 记录，最后一条停在 `2026-12-12 04:53:49 UTC`，末尾多出 `581` 字节全 `\x00`。
- `listen-4146/runtime/runs/2026-12-12.jsonl`：大小 `180 KB`（`183,914` 字节），包含 `634` 行正常 JSON 记录，最后一条停在 `2026-12-12 04:53:48 UTC`，末尾多出 `576` 字节全 `\x00`。
- 同期未损坏的 `4143`、`4144`、`4145` 在 `2026-12-12 04:53:52 UTC` 至 `04:53:54 UTC` 同步断档，直到 `3 小时 13 分钟` 后的 `08:07 UTC` 才恢复记录。全目录仅 `4142` 与 `4146` 这两个文件含 `\x00` 字节。
- 根因：每条正常日志约 `288`–`292` 字节，多出的 `581` 和 `576` 字节刚好对应两条记录长度。`auto-probe-history.ts` 追加日志使用无 `fsync` 的 `fs.appendFile()`；系统或 WSL2 突然断电强停瞬间，文件系统已扩展文件长度但页缓存未刷盘，重启恢复后该区间变为全 `\x00`。
- 代码侧放大效应：旧版 `readRunFile()` 对任意 JSON 解析失败立即抛错，上层捕获后置 `historyDisabled = true` 并停写整台实例的历史磁盘文件。
- 降级边界：进入 `historyDisabled = true` 后，代理请求转发、内存里的 Auto/Fusion 选模探测、挂载 30%/10% 折扣令牌、到期自动续期与被拒降级均继续正常运转；唯一损失是不再把命中经验持久化到磁盘，重启后缺少历史命中排序、需要从默认种子重新探测。

## 4. `readRunFile()` 原子自愈设计与边界修正

在 `src/services/copilot/auto-probe-history.ts` 中拆分 `parseRunLine()`、`parseRunObservation()`、`healRunFile()`，并通过 `readHistory()` -> `readWriterRuns()` -> `readRunFile()` 传递 `canHeal` 所有权标记（`entry.name === writer`）：

- **拥有者原子修复**：`canHeal === true` 时，仅允许对文件末尾的 `\x00` 尾块或无换行的未写完残行进行容错丢弃，随后复用 `writeFileAtomically()` 原子重写干净文件（保持 `0o600` 权限、无 `.tmp` 残留），仅在实际丢弃或剥离损坏尾块时以 `consola.warn` 记录文件名（不泄露凭据或路径隐私）。
- **合法尾行缺换行防粘行**：若文件无损坏但末条合法 JSON 缺少结尾 `\n`，拥有者同样原子补齐换行符，防止后续 `appendFile` 将下一条 JSON 粘在同一行。
- **非拥有者只读跳过**：读取其他 writer（如 `tester-*` 或其他历史写者）的损坏尾块时仅在内存中跳过，绝不修改不属于自己的文件。
- **Diff 复核补修的边界缺陷**：初版实现直接把含 `\0` 的末行整行丢弃；若末条 JSON 本身完整、仅末尾换行符变成 `\x00`，会误删有效记录。修正为先对末条非空段剥离尾部 `\0+`（`tail.replace(/\0+$/, "")`），再送入 `parseRunLine()` 与 `parseRunObservation()` 做完整 JSON、schema、日期与凭据校验：校验通过则保留记录并触发原子重写清除尾 NUL，校验不通过且无换行才按截断半行丢弃。
- **不宽容的硬错误**：文件中间行损坏、行内嵌入 `\0`、已以 `\n` 终止的坏 JSON、schema 非法、未知 `conditionId`、时间戳与文件名日期错位、或包含敏感凭据时，仍直接抛错并保持原文件不被修改。

## 5. 验证与线上自愈实测

- TDD 先行验证：针对自愈与移除 Max 的定向测试先跑出 `15` 处预期失败。
- 复杂度与重复检查：`readRunFile` 圈复杂度由 `9` 降至 `6`，全部新增与改动函数圈复杂度为 `1`–`7`；重复代码检查报 `0` 重复。
- 最终验证（提交 `8bc9cd2`，`2026-12-15 20:38:34`）：
  - 定向 10 个测试文件 `282` pass / `0` fail；变更模块行覆盖率：`auto-probe-history.ts` `99.30%`（函数 `100.00%`）、`auto-probe-prompts.ts` `100.00%`、`auto-session.ts` `82.76%`。
  - 全量 `bun run check:all`（`lint:all --fix`、`build`、`build:desktop`、`test:full`、`typecheck:all`、`lint:all`）退出码 `0`：`6,528` pass / `0` fail（`304` files）。
- 线上重启实测（5 个端口 `4142`–`4146` 于 `2026-12-15 20:27:56` 重启）：
  - `listen-4142/runtime/runs/2026-12-12.jsonl` 自动修复：`182,006` 字节 -> `181,425` 字节（恰好裁掉 `581` 字节 `\x00`，保留 `628` 行，末尾换行 `true`，权限 `0o600`），日志输出 `WARN [probe-history] healed truncated trailing record in 2026-12-12.jsonl`。
  - `listen-4146/runtime/runs/2026-12-12.jsonl` 自动修复：`183,914` 字节 -> `183,338` 字节（恰好裁掉 `576` 字节 `\x00`，保留 `634` 行，末尾换行 `true`，权限 `0o600`），同样输出自愈警告。
  - 两端口均立即恢复 `2026-12-15.jsonl` 持久化写入；5 端口在 `12:27:56 UTC` 之后合计产生 `1,929` 条新观测，其中 `hydrafusion-max` 均为 `0` 条。
