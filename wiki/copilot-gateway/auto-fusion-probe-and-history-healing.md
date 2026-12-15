# Copilot 网关 Auto/Fusion 选模探测、Max 退役与历史日志断电自愈

> Sources: copilot-api 源码与提交 `8bc9cd2` / `48e3328b`, 2026-12-15; 本机 `probe-history` 盘点与 5 端口实例滚动重启实测, 2026-12-15; `copilot-backend-tester` 上游直连实测（Copilot Business）, 2026-12-15
> Raw: [hydrafusion-max 退役与 probe-history 断电自愈](../../raw/copilot-gateway/2026-12-15-fusion-max-retirement-and-probe-history-healing.md); [Auto/Fusion 覆盖实测与测试脚本补齐 Fusion Standard](../../raw/copilot-gateway/2026-12-15-auto-fusion-coverage-probe-and-standard-path.md)
> Updated: 2026-12-15

## Overview

`copilot-api` 网关通过后台选模探测获取上游 30%（Fusion）与 10%（Auto）折扣令牌。2026-12-15 的两次工程迭代与实测确立了四项核心边界：第一，停用会引发孤立 `Fusion (Max)` 账单记录的 `hydrafusion-max` 运行时探测（提交 `8bc9cd2`）不损失 5 个目标模型的 30% 折扣覆盖，且必须保留历史 schema 校验以兼容已有 59 个旧日志文件；第二，无 `fsync` 的 `fs.appendFile()` 在系统强停时会留下全 `\x00` 尾块，修复机制需限定为拥有者原子自愈并先剥尾 NUL 再校验完整记录；第三，上游对 `mai-code-1.1-flash`（仅见于 Fusion High v1 `cascade` `draft`）与 `gpt-6-astra`（低概率非确定性抽样）的分配规律不同，单轮探测覆盖不能等价于线上持续补采覆盖；第四，`copilot-backend-tester` 已补齐 Fusion Standard（`POST /auto` 携带 `fusion: true`）并改为按 `pairingSourceForProbe` 隔离历史重放（提交 `48e3328b`）。

## 三条活跃选模路由与 `hydrafusion-max` 退役决策

网关在 2026-11-28 合并 `edbdb67` 时曾将旧版 `hydrafusion-max` v1（`POST /model/fusion`, `fusion_mode: "hydrafusion-max"`, `plan_version: "1"`）放入后台补刷池，导致 5 个本地业务实例（端口 `4142`–`4146`）在组织账单监控中产生孤立的 `Fusion (Max)` 消费记录。核查本机 `619,805` 条历史观测、`115` 条 Max 条件与 `59` 个运行日志（跨 `2026-11-28` 至 `2026-12-15`）后确认，配置的 5 个目标模型（`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-astra`、`mai-code-1.1-flash`）已完全由三条活跃路由覆盖：

| 路由 | 端点与关键请求参数 | 预期折扣 | 支持档位 / 版本 |
| :--- | :--- | :--- | :--- |
| 普通 Auto | `POST /auto`，`{ prompt, tier }` | 10% | `efficiency`、`balance`、`intelligence`、`fast` |
| Fusion Standard | `POST /auto`，`{ prompt, tier, has_image: false, fusion: true, hydra_rl_multi_turn: {} }` | 30% | `balance`、`intelligence`、`fast`（不含 `efficiency`） |
| Fusion High | `POST /model/fusion`，`{ prompt, fusion_mode: "hydrafusion", plan_version }` | 30% | `plan_version: "1"`（多步）、`"2"`（单步 `solo`） |

### 退役时必须保留历史 schema 兼容

提交 `8bc9cd2` 采用最小改动路径：只从 `src/services/copilot/auto-probe-prompts.ts` 移除 `hydrafusion-max` 候选生成，并从 `src/services/copilot/auto-session.ts` 的 `PROBE_PATH_ORDER` 与 `getStartupReplays()`（按 `SUPPORTED_PROBE_PATHS` 过滤）移除 Max，**不删除 `auto-probe-history.ts` 的旧类型校验，也不清理旧磁盘日志**。

原因在于 `readRunFile()` 会校验每条历史日志的 `conditionId` 必须存在于 `conditions.json` 且参数哈希有效。若删掉旧类型校验，59 个既有日志会直接触发加载失败；若读盘时强行过滤，下次写入新条件重写 `conditions.json` 会抹掉旧 Max 条件，导致再下一次重启因找不到对应 `conditionId` 而报错。线上 5 端口在 `2026-12-15 20:27:56` 重启后共产生 `1,929` 条新观测，其中 `hydrafusion-max` 为 `0` 条。

## Probe-history JSONL 断电 NUL 尾块与原子自愈

### 故障根因与 `historyDisabled` 降级边界

2026-12-12 04:53:48 UTC 至 `04:53:54 UTC`，5 个本地端口同步遭遇系统或 WSL2 突然断电强停，直到 `3 小时 13 分钟` 后的 `08:07 UTC` 恢复。其中 `4142`（`178 KB`，`182,006` 字节，`628` 行）与 `4146`（`180 KB`，`183,914` 字节，`634` 行）的 `2026-12-12.jsonl` 末尾分别出现 `581` 与 `576` 字节全 `\x00`（约两条 `288`–`292` 字节记录长度）。原因是 `auto-probe-history.ts` 追加日志使用无 `fsync` 的 `fs.appendFile()`，强停瞬间文件系统已扩展长度但页缓存未刷盘。

旧版 `readRunFile()` 对任意解析错误立即抛错，上层捕获后进入 `historyDisabled = true` 并停写整台实例的历史记录。实测与源码确认，停写历史期间网关请求转发、内存选模、挂载 30%/10% 折扣令牌、到期续期与降级链路均继续正常运转，唯一损失是磁盘不再保存命中经验，重启后失去历史命中排序、需要从默认种子重新探测。

### 原子自愈规则（提交 `8bc9cd2`）

`src/services/copilot/auto-probe-history.ts` 通过 `parseRunLine()`、`parseRunObservation()`、`healRunFile()` 与贯通读取链路的 `canHeal` 标记（`entry.name === writer`）实现受控自愈：

- **按 writer 所有权隔离写入**：仅拥有者（`canHeal === true`）使用 `writeFileAtomically()` 原子重写干净文件，保持 `0o600` 权限且无 `.tmp` 残留，并在实际清理损坏尾块时以 `consola.warn` 记文件名；非拥有者只读跳过不修改文件。
- **先剥尾 NUL 再完整校验**：对末条非空段先剥离末尾 `\0+`，再执行 JSON 解析、schema、日期匹配与凭据检查。当末条 JSON 本身完整、仅结尾换行符变为 `\x00` 时，该有效记录会被保留而不是被误删；仅在剥离后仍无法解析且无结尾换行时，才作为未写完半行丢弃。
- **补齐合法尾行缺失的 `\n`**：避免后续 `appendFile()` 将新记录与无换行尾行粘成一行。
- **不宽容中间损坏与业务非法记录**：文件中间行损坏、行内嵌入 `\0`、已带换行的坏 JSON、未知 `conditionId`、日期错位或凭据违规仍直接抛错并保留原文件。

线上重启验证中，`listen-4142` 的 `2026-12-12.jsonl` 由 `182,006` 字节原子修复为 `181,425` 字节（裁去 `581` 字节 `\x00`，保留 `628` 行），`listen-4146` 由 `183,914` 字节修复为 `183,338` 字节（裁去 `576` 字节 `\x00`，保留 `634` 行），两端口随即恢复 `2026-12-15.jsonl` 持久化写入。提交 `8bc9cd2` 经 `bun run check:all` 验证通过（`6,528` pass / `0` fail，`304` files，`auto-probe-history.ts` 行覆盖率 `99.30%`）。

## 后端测试工具补齐 Fusion Standard 与重放隔离

此前 `.agents/skills/copilot-backend-tester/` 存在两处缺口：一是 `auto-variety-prompts.mjs` 排除了 `condition.fusion === true` 而 `selection-variety.mjs` 的 `fusionCase()` 只构造 `POST /model/fusion`，导致两个脚本均漏测 30% Fusion Standard；二是重放（`--replay` / `--replay-date`）和日期对比仅按 `condition.source === options.source` 过滤，导致普通 Auto 重放把 `source: "auto"` 的 30% Fusion Standard 混入，而 Fusion 重放既漏掉 Standard 又可能误发历史遗留的 `hydrafusion-max`。

提交 `48e3328b` 在 `selection-variety.mjs` 新增 `fusionStandardCase()` 与 `matchesSelectionScope()`：

- **单次测齐 30% 通路**：`test-fusion-select.mjs` 先执行去重后的 High（`hydrafusion` v1/v2，`38` 题，计入 `fusion_requests`），再执行非 `efficiency` 档的 Fusion Standard（`40` 题，计入 `auto_requests`），共 `78` 题共享默认 `--max-requests 128` 预算；`--runtime-seeds` 同步执行 4 题 High 与 12 题 Standard。
- **按配对来源隔离重放**：`replayCases()` 与 `previous` 统一按 `pairingSourceForProbe(condition)` 过滤，并限定 Fusion High 仅匹配 `condition.fusionMode === "hydrafusion"`，彻底隔离 10% 普通 Auto、30% Fusion 与已退役 Max。

改动经 `43` 项定向单测（`1,964` expect() calls）、`typecheck`、`eslint` 与 `pre-push` 全量 `bun run check:all`（`6,531` pass / `0` fail，`304` files）验证通过。

## 2026-12-15 上游单轮探测与 5 实例持续补采对照

在端口 `4142`（Copilot Business，上游 `https://api.business.githubcopilot.com`，未启用 `--with-inference`）直连上游实测结果与 5 端口运行时历史对照如下：

| 观测维度 | 请求数与耗时 | 命中目标模型（共 5 个） | 关键分布观察 |
| :--- | :--- | :--- | :--- |
| 单轮普通 Auto（`12:52:48Z`） | `52/52` 200，`56 秒` | `3/5`（`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-terra`） | 响应均带 `discounted_costs: 0.1`；缺 `gpt-6-astra`、`mai-code-1.1-flash` |
| 单轮 Fusion High（`12:54:03Z`） | `38/38` 200，`43 秒` | `4/5`（多 `mai-code-1.1-flash`） | `v1` 19 题覆盖 `4/5`（`mai-code-1.1-flash` 5 steps 全在 `cascade` `draft`）；`v2` 19 题全 `solo` 仅 `3/5` |
| 单轮 Fusion High + Standard（`13:10:01Z`） | `78/78` 200（`38` High + `40` Standard），`84 秒` | `4/5`（缺 `gpt-6-astra`） | Standard 三档全 200，响应省略 `discounted_costs`，仍下发 `24 小时` 有效令牌 |
| 5 端口长时间运行（`20:27:56` 重启后） | `1,929` 条观测，Max 为 `0` | 30% 通路全员 `5/5`；10% 通路全员 `4/5` | `4142`/`4143`/`4146` 靠 `standard:intelligence`、`4144`/`4145` 靠 `fusion:hydrafusion:1` 拿到 `gpt-6-astra` |
| 5 端口二次滚动重启约 `17 分钟`（截至 `21:19:38`） | 全员零 Max | 30% 通路 `3/5` 端口达 `5/5`，`2/5` 端口为 `4/5` | `4143`/`4145`/`4146` 在重启 4–5 分钟内由 `fusion:hydrafusion:1` 命中 `gpt-6-astra`；`4142`/`4144` 按 `90 秒` 冷却持续补采 |

两项选模规律对排障与覆盖评估有直接指导意义：

- **`mai-code-1.1-flash` 绑定 Fusion High v1 `cascade` `draft`**：在普通 Auto、Fusion Standard 与 Fusion High v2 `solo` 中均未观察到，依赖 v1 多步计划完整登记所有 step 模型。
- **`gpt-6-astra` 属上游低概率非确定性抽样**：同端口 `4142` 的相同条件 `2c7af582a579`（`auto:intelligence`）在 `12:41:09Z` 命中 `gpt-6-astra`，`11 分钟` 后（`12:52:48Z`）返回 `gpt-6.1-sol`。因此单轮探针未抽中该模型属于采样概率边界，线上覆盖依赖持续多轮补采。

## 运维与发布实践边界

- **跨环境交接单须与本机实盘核对**：原交接文档带入了其他机器的目录路径与过时统计（2.3 万 vs 本机 `619,805` 条、漏列 3 条单测），在改动持久化路径前核对实际磁盘规模可避免删错旧文件。
- **核对进程启动时间与最新提交的时间差**：前次 5 端口重启于 `20:27:56`，早于 `20:38:34` 提交的 NUL 完整尾行保留补丁；后续在原 tmux 会话逐一滚动重启（`21:01:46`–`21:02:37`）使全部进程对齐 `8bc9cd2`，同时不影响 sticky-router 状态。
- **长耗时 `pre-push` 的 SSH 保活**：全量 `bun run check:all` 耗时约 `143`–`150 秒`，超出远端 `ssh.github.com` 空闲连接超时阈值会触发退出码 `141`（SIGPIPE）。改用 `GIT_SSH_COMMAND="ssh -o ServerAliveInterval=15 -o ServerAliveCountMax=20" git push origin dev` 可在不跳过 `pre-push` hook 的前提下稳定完成推送。

## 证据边界

- 2026-12-15 的单轮探测均未启用 `--with-inference`，因此 `2026-11-30` 之后的 30% 实测入账折扣率未在本轮通过生成响应 `copilot_usage.token_details` 重新核验，仅证实上游仍下发有效 `session_token` 与 `expires_at`。
- 模型覆盖数字反映 2026-12-15 Copilot Business 上游与本机 5 目标模型配置下的实测快照，上游候选池与抽样概率会随服务端策略变化。

## See Also

- [sticky-router 模型目录与重启状态](sticky-router-model-discovery-and-restart.md)
- [Copilot Fusion：effort 档位、按计划可用性与计费](../ai-coding-agents/copilot-fusion.md)
- [Copilot 的决策路由端点与 Auto／HydraFusion 边界](../ai-coding-agents/copilot-decision-routing.md)
