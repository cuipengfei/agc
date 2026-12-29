# omp-kit-companion `0.2.228` 漂移盘点、`/conveyor` 流水线架构、出处核查与本机收紧验证

> Source: `JYeswak/omp-kit-companion` `v0.2.228` 本机安装目录（`<HOME>/.omp/plugins/node_modules/omp-kit-companion`）`package.json`、`extensions/kit-seat.ts`、`extensions/kit-agent-address.ts`、`rules/kit-frontend-readiness.md`、`src/seat-job.ts`、`src/bead-pipeline.ts`、`src/role-output-schema.ts`、`docs/credits.md`、`docs/factory-floor-map.md`；本机 `<HOME>/.omp/agent/config.yml`、`omp/agent/config.yml`、`omp/plugins/omp-plugins.lock.json`、`which br omp-kit ovnfs bd`、`./pull.sh` 与 `omp ttsr list --json` 实测输出；Steve Yegge 公开文章链接 `https://yegge.ai/essays/welcome-to-gas-town/`
> Collected: 2026-12-29
> Published: Unknown

## 1. 版本与资产增量（`0.2.177` → `0.2.228`）

- 仓库：`https://github.com/JYeswak/omp-kit-companion`（本机 `<HOME>/.omp/plugins/package.json` 浮动依赖 `github:JYeswak/omp-kit-companion`）。
- 当前安装与锁文件版本：`0.2.228`（`omp/plugins/omp-plugins.lock.json` 已同步为 `"version": "0.2.228"`；上一次完整盘点为 `2026-12-07` 的 `0.2.177`）。
- 目录与 manifest 资产对照：

| 目录或字段 | `0.2.177` | `0.2.228` | OMP 自动发现 | 增量与说明 |
|---|---:|---:|---|---|
| `rules/*.md` | 28 | 29 | 是（`omp-plugins`） | `rules/` 共 30 文件（含 `released-sha256.json`）；新增 1 条：`kit-frontend-readiness.md` |
| `package.json` `omp.extensions` | 16 | 18 | 是 | 新增 2 个：`extensions/kit-agent-address.ts`（122 行）、`extensions/kit-seat.ts`（799 行） |
| `skills/*/SKILL.md` | 7 | 7 | 是 | 无新增；`skills/` 共 8 个子目录（含无 `SKILL.md` 的 `toolbox-atlas`） |
| `prompts/*.md` | 3 | 3 | 否 | 供 `omp-kit pipeline` 使用 |
| `rules-fleet/*.md` | 8 | 8 | 否 | 多 agent 集群专用规则 |
| `notLoadedExtensions` | 24 | 26 | 否 | `extensions/` 目录共 88 个 `.ts` 文件（含测试与内部库） |
| `retired/*.md` | 13 | 13 | 否 | `retired/` 共 14 个文件（含 `REASONS.tsv`） |

- 完整 18 个 `omp.extensions` 清单：`kit-seat-identity`、`kit-guard-optin`、`kit-save-guard`、`fleet-guard`、`install-ancestor-prefix`、`kit-callback`、`kit-flywheel-guard`、`kit-loop-guard`、`kit-upgrade-notice`、`kit-goal-keepalive`、`kit-agent-mail-guard`、`kit-agent-address`、`secret-output-guard`、`kit-composer-state`、`kit-inbox-wake`、`kit-goal-state`、`kit-model-activity`、`kit-seat`。

## 2. 三项新增漏网资产逐项核查

1. **`extensions/kit-seat.ts`（799 行，无 opt-in 门槛，默认生效）**：
   - 启动周期 `SEAT_POLL_MS = 1_000`（L14、L691）的轮询定时器，向 `<HOME>/.local/state/omp-kit/seat/records/<key>.json` 写入活体席位记录。
   - 注册 `/conveyor <bead-id>` 命令；仅主席位允许触发，否则提示 `SEAT_JOB_UNAVAILABLE: only the main seat can start conveyor jobs`（L719）。
   - 注册 `session_shutdown` 钩子（L787-799），正常退出时清理定时器并调用 `removeRecord(recordPathWritten)` 删除本会话写出的记录文件。
2. **`extensions/kit-agent-address.ts`（122 行，集群地址辅助）**：
   - 拦截失败的 `write` 工具调用，若路径匹配 `^agent://(\d+)(?:/|$)` 且原 PID 已死，则读取 `<HOME>/.local/state/omp-kit/composer/kit-load.<pid>.json`（由已禁用的 `kit-composer-state` 生成）并执行 `ps -p <pid> -wwE` 解析 `AGENT_NAME`（L1-55），将报错改写为新活体地址或超时提示。本机单人使用无任何消费方。
3. **`rules/kit-frontend-readiness.md`（`scope: text`、`interruptMode: prose-only`）**：
   - `description: "DESIGNGATE1: do not claim frontends are ready after UI edits without a current passing check"`。
   - `condition` 要求命中 `^FRONTEND_CHECK_REQUIRED (?:[Tt]he )?(?:[Pp]ages?|[Ss]creens?) (?:is|are|looks?) (?:ready|pristine|done|polished|world[- ]class)\b`。
   - 正文明确注明 `FRONTEND_CHECK_REQUIRED` 前缀仅由已禁用的 `kit-flywheel-guard` 注入，且正文要求执行本机未安装的 `omp-kit frontend check`。

## 3. `/conveyor` 流水线架构与本机依赖核查

- 入口桥接（`src/seat-job.ts:15,41-61`）：检查 `ctx.startAsyncJob` 与 `PIPELINE_TIMEOUT_S > 0`，向 `PIPELINE_RESULT_DIR`（默认 `var/pipeline`）写入 `<bead-id>.json` 账本，并启动异步任务 `conveyor <bead>`。
- 六工位确定性编排（`src/bead-pipeline.ts:2,60-61,583,1145-1201,1619-1678,4268-4269`）：
  - 头部注释：`Deterministic admit, build, review, land, verify and close; only the headless role processes call models.`（共 6 个工位：`admit`、`build`、`review`、`land`、`verify`、`close`；L1195 `PLANSTATION1` 注释强调 plan gate 只是 `admit` 前置条件，绝不是第 7 工位）。
  - 默认阈值与门禁：`DEFAULT_TIMEOUT_S = 2400` 秒、`DEFAULT_DISK_NEED_BYTES = 10 * 1024 * 1024 * 1024`（10 GiB）、`PR_CI_WAIT_DEFAULT_S = 1800` 秒、`PR_CI_POLL_DEFAULT_S = 30` 秒；准入校验席位身份（`AGENT_NAME` / `--actor` / `--seat`，缺失报 `NO_SEAT_IDENTITY`）、并发上限（`PIPELINE_MAX_AGENTS`）、磁盘余量与挂载点（`ovnfs` checkout）、`br` 认领（`br claim` / `br show`）与 Board 路径预留。
- 无头角色子进程调用（`src/role-output-schema.ts:5-6,55-59`）：各角色工位以 `omp -p --mode json --no-title --yolo --max-time <timeoutS> ... --output-schema <schemaFile> --output-schema-mode strict` 启动无头 OMP 子进程并做严格 Schema 校验。
- 本机 `PATH` 实测（`which br omp-kit ovnfs bd`）：仅存在 `<HOME>/.local/bin/bd`，`br`、`omp-kit`、`ovnfs` 全部缺失，本机无法直接运行 `/conveyor`。

## 4. 设计出处与命名渊源核查（Toyota TPS + Jeffrey Emanuel，未见 Steve Yegge 引用）

- 全仓文本检索 `omp-kit-companion v0.2.228`：匹配 `yegge`、`gas town`、`convoy` 均为 **0** 命中。
- `docs/credits.md:7-32` 原文核实：明确致谢 **Jeffrey Emanuel**（`https://github.com/Dicklesworthstone`）为其驱动工具链（`ntm`、`br`、`bv`、`dcg`、`slb`、`ubs`、`rch`、`dsr`、`ru`、`cass`、`cm`、`caam`、`sbh`、`pt`）及 `skills/jeff-planning-enhanced` 的作者，并致谢 `omp`（`can1357 / oh-my-pi`）与 `Tern`（Stencil）。
- `docs/factory-floor-map.md:9-47,453-459` 原文核实：
  - 统计 `2026-12-06..12-10` 共 **56** 条人工介入记录（`~/.local/state/omp-kit/chief/hand-interventions.jsonl`），归入 `P1..P9` 9 条路径，其中 `P5 RE-SPEC a bead` 占 **26/56**，且一条 `CLOSED` 运行曾烧掉 **12.26M** tokens（对应准入拒收仅需约 0 token）。
  - 第 453–459 行明确标明映射来源：`Toyota mapping (standard TPS/jidoka knowledge, labeled as such, no web fetch): stop on the first abnormality = the pipe-run-thr.sh:19-21 gate before pop; fix the cause before restart = the release's three named fields; ... Bring-up's "rate is low on purpose" (factory-floor.md s2, cap 2) is the andon-era Toyota practice of running slow while every stop teaches.`
- 与 Steve Yegge Gas Town 的关系边界：Steve Yegge 公开文章（`https://yegge.ai/essays/welcome-to-gas-town/`）使用 `convoy` 术语；`omp-kit-companion` 仓库文档将 `/conveyor`、andon 与工位语义直接映射到 Toyota TPS/jidoka，并将 `br`/beads 等工具致谢给 Jeffrey Emanuel，作者是否曾受 Gas Town 非正式启发在仓内文档中未记载。

## 5. `2026-12-29` 本机收紧与验证结果

- 配置收紧：在 `<HOME>/.omp/agent/config.yml` 中向 `disabledExtensions` 追加 `extension-module:kit-agent-address` 与 `extension-module:kit-seat`（覆盖 **18/18** manifest 扩展），向 `ttsr.disabledRules` 追加 `kit-frontend-readiness`（**15/29** 条规则停用、保留 **14** 条通用规则），`skills.ignoredSkills` 保持 **7/7** 覆盖。
- 仓库同步：执行 `./pull.sh` 输出 `updated=1 would_update=0 unchanged=139 missing=0 protected_slots=52`，仓库副本 `omp/agent/config.yml` 已包含上述三项禁用条目。
- 规则验证：运行 `omp ttsr list --json` 核对结果——收紧前活跃总数 `49`（`omp-plugins` `15`），收紧后活跃总数降至 **`48`**（`builtin-defaults` `26`、`native` `8`、`omp-plugins` `14`；`kit-frontend-readiness` 活跃状态 `False`）。注：相对 `2026-12-07` 总数 `45`（`26 + 5 + 14`），多出的 3 条来自用户新增的 `native` 规则（`5 → 8`），插件保留规则数稳定维持 14 条。
- `seat/records/` 运行态残留观察：清理 `<HOME>/.local/state/omp-kit/seat/` 前内含 3 个席位 JSON 文件；清理后约 1.5 秒被 2 个在配置修改前启动的旧 OMP 活体会话重新写回 2 个记录文件，核对 `kit-seat.ts:787-799` 确认新会话禁用后不再启动定时器，且旧会话正常退出时会自行 `removeRecord`，因此保留父目录 `<HOME>/.local/state/omp-kit/` 不做扩大清理。
