# omp-kit-companion 0.2.228 资产清点、筛选清单、/conveyor 架构与禁用依据

> Sources: JYeswak/omp-kit-companion 0.2.177 插件包源码与 manifest，2026-12-07；本机 OMP 配置与 `omp ttsr list --json` 验证输出，2026-12-07；JYeswak/omp-kit-companion 0.2.145 安装快照，2026-11-22；JYeswak/omp-kit-companion 0.2.228 源码、manifest 与 `docs/credits.md`/`docs/factory-floor-map.md` 核查及本机收紧验证，2026-12-29
> Raw: [omp-kit-companion 0.2.177 盘点与筛选](../../raw/omp-extensibility/2026-12-07-omp-kit-companion-0-2-177-audit.md); [omp-kit-companion 安装与验证](../../raw/omp-extensibility/2026-11-22-omp-kit-companion-plugin-install.md); [omp-kit-companion 0.2.228 漂移盘点、/conveyor 流水线架构、出处核查与本机收紧验证](../../raw/omp-extensibility/2026-12-29-omp-kit-companion-0-2-228-audit-and-conveyor.md)
> Updated: 2026-12-29

## 插件定位与资产边界

`JYeswak/omp-kit-companion` 面向作者多 agent 集群（fleet）工作流，连同独立 CLI（`omp-kit`）一起发布。安装为 OMP Git 插件后，宿主只自动发现其中三类目录资产；包内其余目录不随 `omp-plugins` 加载。

| 目录或字段 | `0.2.177` | `0.2.228` | OMP 自动发现 | 说明 |
|---|---:|---:|---|---|
| `rules/*.md` | 28 | 29 | 是（`omp-plugins`） | `rules/` 共 30 个文件（含 `released-sha256.json`）；`0.2.228` 新增 `kit-frontend-readiness.md` |
| `omp.extensions` | 16 | 18 | 是 | `0.2.177` 增 `install-ancestor-prefix.ts`；`0.2.228` 再增 `kit-agent-address.ts`、`kit-seat.ts` |
| `skills/*/SKILL.md` | 7 | 7 | 是 | `0.2.177` 增 `backend-foundations`；`0.2.228` 无新增；另含无 `SKILL.md` 的 `toolbox-atlas` |
| `prompts/*.md` | 3 | 3 | 否 | 供 `omp-kit pipeline` 使用 |
| `rules-fleet/*.md` | 8 | 8 | 否 | 多 agent 集群专用规则 |
| `notLoadedExtensions` | 24 | 26 | 否 | `extensions/` 目录共 88 个 `.ts` 文件（含测试与内部库） |
| `retired/*.md` | 13 | 13 | 否 | 已退役规则，记录于 `retired/REASONS.tsv` |

## 浮动依赖与黑名单漂移

本机 `<HOME>/.omp/plugins/package.json` 追踪浮动分支 `github:JYeswak/omp-kit-companion`，本地通过三个黑名单键（`disabledExtensions`、`skills.ignoredSkills`、`ttsr.disabledRules`）筛选无关资源。

从 `2026-11-22` 的 `0.2.145` 升级至 `2026-12-07` 的 `0.2.177` 后，旧黑名单产生了三处漂移：

- 新增的 manifest 扩展 `install-ancestor-prefix` 与技能 `backend-foundations` 自动进入生效集合；
- 插件活跃规则从 19 条增至 22 条（`omp ttsr list --json` 总数由 50 变为 53）；
- `ttsr.disabledRules` 中残留了 2 条上游已移入 `retired/` 的规则（`kit-rea-heavy-summary` 在 1820 个会话中零命中，`kit-solo-review-not-review` 在 30 天内零命中）。

从 `0.2.177` 升级至 `2026-12-29` 的 `0.2.228` 后，浮动依赖再次产生三项漂移：

- 新增 2 个 manifest 扩展：`kit-seat`（799 行，默认生效，每 1000ms 轮询写席位文件并注册 `/conveyor`）与 `kit-agent-address`（122 行，集群地址辅助）自动加载；
- 新增 1 条 TTSR 规则：`kit-frontend-readiness`，使 `omp ttsr list --json` 插件活跃规则升至 15 条（总计 49 条）。

只要继续使用浮动 Git 源与黑名单筛选，每次 `uv-bun --up` 刷新后都需对照新版 `package.json`、`rules/` 与 `skills/` 复核新增项。

## 29 条 TTSR 规则筛选清单（0.2.228）

本机实测 `PATH` 存在 `bd` 与 `jq`，不存在 `br`、`omp-kit`、`ripwire`、`fsw`、`sbh`、`pt`、`ovnfs`、`dsm`、`atlas`、`regexploit`；技能目录亦不存在 `ast-parsing-engineering`、`regex-engineering`、`ripwire-navigate`、`how-we-work`。

`2026-12-07` 收紧 `<HOME>/.omp/agent/config.yml` 后，`omp ttsr list --json` 报告 45 条活跃规则（`builtin-defaults` 26 条、`native` 5 条、`omp-plugins` 14 条），`ttsr.disabledRules` 为 14 条且失效残留为 0。

`2026-12-29` 升至 `0.2.228` 并追加停用 `kit-frontend-readiness` 后，`ttsr.disabledRules` 增至 **15** 条，`omp ttsr list --json` 报告 **48** 条活跃规则（`builtin-defaults` 26 条、`native` 8 条、`omp-plugins` 14 条，`kit-frontend-readiness` 活跃状态 `False`）；较 `2026-12-07` 多出的 3 条来自用户新增的 `native` 规则（5 → 8），插件侧稳定保留同样 14 条通用规则。

### 保留的 14 条通用规则

- **Shell 与搜索防误判（5 条）**：`bash-capped-git-status`（`always`，防 `git status` 被截断隐藏未跟踪文件）、`bash-glob-silenced`（`never`，防 `grep` 通配加 `2>/dev/null` 掩盖路径不存在）、`bash-pipe-exit`（`never`，防管道后 `$?` 读到下游状态）、`bash-silenced-filter-pipe`（`never`，防丢 stderr 再过滤掩盖失败）、`kit-grep-root-ignored`（`never`，防根目录关闭 gitignore 搜索超时）。
- **安全与测试防绕过（3 条）**：`kit-no-verify`（`always`，拦 `--no-verify` 与 `core.hooksPath` 绕过）、`kit-no-double-quoted-substitution`（`tool-only`，拦 `br`/`bd` 与 `git commit -m` 双引号内的命令替换）、`kit-test-skip`（`always`，7 条正则加 10 条 `astCondition` 拦测试 skip/ignore 标记）。
- **Beads 纪律（4 条）**：`kit-close-needs-evidence`、`kit-close-reason-no-evidence`（均同时匹配 `br|bd`，`always`）、`kit-jsonl-close`（`always`）、`kit-jsonl-aggregate`（`always`，纠偏顶层 `group_by`）。
- **规则工程与完成声明（2 条）**：`ttsr-embedded-inline-flag`（`never`，抓 JS `RegExp` 非法内联标志）、`kit-unverified-done`（`prose-only`，拦英文无证据完成声明，不覆盖中文）。

### 停用的 15 条规则与依据

#### 会中途掐断正常操作的 4 条（`interruptMode: always`）

| 规则名 | 原设计目的 | 停用依据与不停用后果 |
|---|---|---|
| `kit-probe-readable-facts` | 防止把版本号、路径、进程号等可探测事实手写进 18 类配置文件 | 本机配置广泛含 `/home/<USER>/` 与版本号，未写作者私有注释头即直接掐断 |
| `kit-settings-mutation` | 防集群 agent 用 `omp config set/reset/unset` 私自关闭护栏 | 本机由用户直接调优 OMP 配置，合法 CLI 改动会被掐断 |
| `kit-no-gh-poll` | 防多 agent 用 `gh run watch` 耗尽 GitHub API 额度，要求改用 `omp-kit ci status` | 本机未装 `omp-kit`，正常查看 CI 进度会被直接掐断 |
| `kit-test-source-runtime` | 防 `omp-kit` 源码测试误调宿主机已安装的旧版 `omp-kit` | 本机不开发 `omp-kit`，测试文件提及该字面量即误掐断 |

#### 推荐本机不存在工具或技能的 6 条（`interruptMode: never`）

| 规则名 | 原设计目的 | 停用依据与不停用后果 |
|---|---|---|
| `kit-tool-route` | 把 `cat`/`du`/`pkill`/`git worktree add`/`strings` 导流至 `fsw`/`sbh`/`pt`/`ovnfs`/`rea`/`atlas` | 推荐的外部 CLI 与 `how-we-work` 技能本机未装，诱使模型白试不存在的命令 |
| `kit-tool-route-search` | 把递归 `grep` 搜符号导流至 `ripwire` 或 `lsp` | 本机无 `ripwire` 与 `ripwire-navigate` 技能 |
| `kit-tool-route-edit` | 把 `sed -i`/`perl -i`/`python -c` 改源码导流至 `edit`/`ast_edit` | 文末要求读本机不存在的 `ast-parsing-engineering` 技能 |
| `kit-tool-route-wait` | 把 `while`/`until`/`for` + `sleep` 轮询导流至 `wait`/job notices | 文末要求读本机不存在的 `how-we-work` 技能 |
| `kit-ast-parsing-engineering` | 见引号状态机代码时提醒优先使用语言原生 parser | 覆盖所有 JS/TS/Py/Rust 编辑，反复催读不存在的 `ast-parsing-engineering` 技能 |
| `kit-regex-engineering` | 见动态正则或嵌套量词时要求做回溯检查 | 覆盖所有 JS/TS/Py/Rust 与 `rules/*.md`，催读不存在技能并跑未装的 `regexploit` |

#### 绑定作者项目脚本、已禁用扩展或 macOS 环境的 5 条（`interruptMode: never` / `prose-only`）

- `kit-commit-preflight`：提交前要求运行本机仓库不存在的 `sh scripts/commit-preflight.sh`。
- `kit-frontend-foundations`：修改前端文件时要求读已忽略的 `frontend-foundations` 技能并跑未装的 `omp-kit frontend check`。
- `kit-frontend-readiness`（`0.2.228` 新增，`scope: text`、`interruptMode: prose-only`、`DESIGNGATE1`）：触发条件要求命中 `^FRONTEND_CHECK_REQUIRED ...`，该前缀仅由已禁用的 `kit-flywheel-guard` 注入，且规则正文指令调用未安装的 `omp-kit frontend check`。
- `kit-rea-runtime-shipped`：针对 macOS `lldb`/`dtruss`/`fs_usage` 路由到作者私有 REA MCP，Linux/WSL 不可用。
- `kit-structure-not-truth`：针对作者 `packet.md`/`READY` 校验行，留着仅让每轮正文多跑 5 条无关正则。

## 18 个 manifest 扩展全禁用依据（0.2.228）

18 个扩展已全部加入 `disabledExtensions`（覆盖 18/18），按激活条件分为两类：

### 无需 `.omp/fleet.json` 即默认生效的 7 个扩展

| 扩展名 | 行数 | 原设计目的 | 停用依据与不停用后果 |
|---|---:|---|---|
| `fleet-guard` | 505 | 防多席位向 `/tmp` 写临时文件冲突及原地改 plist | 无 opt-in 门槛，所有会话的 `/tmp` 写入均被 `block: true` 拒绝 |
| `install-ancestor-prefix` | 146 | 防子目录 `npm`/`pnpm`/`yarn`/`bun` 安装误写祖先 `package.json` | 无 opt-in 门槛，显式 `--prefix`/`--cwd` 缺作者 `var/agent-tmp/<dir>/.owner` 即拒绝 |
| `kit-model-activity` | 216 | 记录模型活动供外部统计 | 无 opt-in 门槛，挂 7 个钩子持续向 `~/.local/state/omp-kit` 写无人消费的日志 |
| `kit-loop-guard` | 197 | 防同一工具报错重复数小时 | 无 opt-in 门槛，与本机已开的 OMP 原生 `model.loopGuard` 及 `toolCallLoopGuard` 重叠 |
| `secret-output-guard` | 259 | 将工具输出里的 GitHub/Cloudflare 凭据样式改写成 16 位 SHA-256 前缀 | 无 opt-in 门槛，每次工具返回执行改写，可能改动排查输出或脱敏样例 |
| `kit-flywheel-guard` | 3340 | 集群持仓、防自关闭及 `NATIVESPAWN1` 禁 Opus 子代理 | 挂 6 个钩子与 `before_subagent_spawn`，每轮工具调用都过庞大逻辑 |
| `kit-seat` | 799 | 多席位活体登记与 `/conveyor <bead-id>` 流水线入口（`0.2.228` 新增） | 无 opt-in 门槛，起 `SEAT_POLL_MS = 1_000` 定时器每 1 秒写 `<HOME>/.local/state/omp-kit/seat/records/<key>.json`；本机无集群消费方且缺 `/conveyor` 所需外部 CLI |

### 面向多机集群的 11 个扩展

这 11 个扩展服务于 `omp-kit`、`ntm`、Board、Agent Mail 或 Tern 集群脚本，本机均无消费方，停用可减少启动探测、后台定时器与外部仓库误拦：

- `kit-guard-optin`（64 行）：按 `.omp/kit-guard.json` 加载外部守卫；缺失 `KIT_GUARD_SRC` 时 fail-closed 锁住整仓工具调用。
- `kit-save-guard`（1682 行）：在含 `.omp/fleet.json` 仓库每轮结束拦截最多两次催保存。
- `kit-agent-mail-guard`（1314 行）：审查 Agent Mail 发件格式与权限。
- `kit-seat-identity`（84 行）：插件加载即扫描 Tern pane 身份文件并可能 spawn 子进程设置 `AGENT_NAME`。
- `kit-upgrade-notice`（319 行）：每次会话启动与工具结束均 `readlink ~/.local/opt/omp-kit/bin/omp-kit` 探测版本差。
- `kit-composer-state`（159 行）：起 `setInterval` 轮询策略准备写草稿哈希供 Tern 重载门禁读取。
- `kit-inbox-wake`（488 行）：起 `setInterval` 轮询 Board 邮件唤醒席位（`BOARD_COALESCE_MS = 20_000`）。
- `kit-goal-keepalive`（134 行）：goal 空闲时定时发唤醒消息，个人使用可能导致非预期自动续跑耗额度。
- `kit-goal-state`（142 行）：goal 变化时向 `~/.local/state/omp-kit` 写状态供自重启脚本读取。
- `kit-callback`（136 行）：每轮结束尝试用未安装的 `ntm send` 汇报 `DONE`/`BLOCKED`。
- `kit-agent-address`（122 行，`0.2.228` 新增）：拦截 `agent://<pid>` 失败的 `write` 工具调用，读已禁用 `kit-composer-state` 写出的 `<HOME>/.local/state/omp-kit/composer/kit-load.<pid>.json` 并执行 `ps -p <pid> -wwE` 查 `AGENT_NAME`，单人本地环境无消费方。

## 7 个插件技能全忽略依据

7 个带 `SKILL.md` 的技能已全部加入 `skills.ignoredSkills`（覆盖 7/7），避免每轮占用技能清单上下文并防止宽触发词把任务带入本机缺失的私有工具流：

- `backend-foundations`（`0.2.145` 后新增）：API、worker、storage、deploy 场景触发，强制 24 项决策（B0–B23）与未装的 `omp-kit backend check`。
- `frontend-foundations`：pages、components、styles、dashboards 场景触发，强制 30 项决策（F0–F29）与未装的 `omp-kit frontend check`。
- `jeff-planning-enhanced`：触发词含 `plan this`、`make a plan`、`review the plan`，绑定 `br` 与 `omp-kit planning`。
- `omp-kit-native`：把等待、查 CI、清理、验证、发消息全导流至未装的 `omp-kit` CLI 动词。
- `omp-native`：依赖作者仓库脚本 `scripts/plugin-lifecycle.sh`，内容不如本仓 Wiki 全面准确。
- `fleet-restart`：针对多席位 Tern 重启与 `fleet_restart.py` 版本检查，与本机 Tern 维护流程冲突。
- `fleet-round`：多项目总监汇报验收（`br` + Tern pane + Board + `fleet.json`），本机无对应场景。

## `/conveyor` 流水线架构与设计出处核查（0.2.228）

`kit-seat.ts` 在本机漂移加载期间暴露的 `/conveyor <bead-id>` 并非 OMP 内置命令，而是 `omp-kit-companion` 面向多席位集群开发的确定性六工位任务流水线入口：

- **调用链与六工位编排**：`extensions/kit-seat.ts:719` 限制仅主席位可用（否则报 `SEAT_JOB_UNAVAILABLE: only the main seat can start conveyor jobs`）；`src/seat-job.ts:15,41-61` 通过 `ctx.startAsyncJob` 启动后台任务并在 `PIPELINE_RESULT_DIR`（默认 `var/pipeline`）落盘 `<bead-id>.json` 账本；`src/bead-pipeline.ts:2,60-61,583,1145-1201,1619-1678,4268-4269` 按顺序确定性编排 **`admit` → `build` → `review` → `land` → `verify` → `close`** 六个工位（L1195 `PLANSTATION1` 注释明确 plan gate 仅是 `admit` 前置门禁，不是第 7 工位）。
- **无头角色与资源门禁**：仅无头角色子进程调用模型，由 `src/role-output-schema.ts:5-6,55-59` 以 `omp -p --mode json --no-title --yolo --max-time <timeoutS> ... --output-schema <schemaFile> --output-schema-mode strict` 启动并做严格 Schema 校验。默认总超时 `DEFAULT_TIMEOUT_S = 2400` 秒、磁盘准入门槛 `DEFAULT_DISK_NEED_BYTES = 10 GiB`、PR CI 等待 `PR_CI_WAIT_DEFAULT_S = 1800` 秒 / 轮询 `PR_CI_POLL_DEFAULT_S = 30` 秒，并强制校验席位身份（`AGENT_NAME`/`--actor`/`--seat`）、`br` 认领、Board 路径预留与 `ovnfs` checkout 挂载。
- **本机无法运行**：`2026-12-29` 实测 `which br omp-kit ovnfs bd` 仅存在 `<HOME>/.local/bin/bd`，缺少 `br`、`omp-kit` 与 `ovnfs`，因此禁用 `kit-seat` 不损失本机可用功能。
- **设计出处与命名渊源核查**：
  - 全仓检索 `omp-kit-companion v0.2.228` 中的 `yegge`、`gas town`、`convoy` 均为 **0** 命中。
  - `docs/credits.md:7-32` 明确致谢 **Jeffrey Emanuel**（`Dicklesworthstone`）为其驱动工具链（`ntm`、`br`、`bv`、`dcg`、`slb`、`ubs`、`rch`、`dsr`、`ru`、`cass`、`cm`、`caam`、`sbh`、`pt`）及 `skills/jeff-planning-enhanced` 的作者，并致谢 `omp`（`can1357 / oh-my-pi`）与 `Tern`（Stencil）。
  - `docs/factory-floor-map.md:9-47,453-459` 复盘 `2026-12-06..12-10` 共 56 条人工介入记录（归入 `P1..P9` 9 条路径，其中 `P5 RE-SPEC a bead` 占 26/56，一条 `CLOSED` 运行烧掉 `12.26M` tokens），并显式注明 `Toyota mapping (standard TPS/jidoka knowledge)`——将 `andon`、首异常停线（`pipe-run-thr.sh`）、先修根因再重启与刻意低速运行（`"rate is low on purpose"`）直接映射到丰田生产方式（TPS/jidoka）。
  - 虽然 Steve Yegge 的 Gas Town 文章使用 `convoy` 概念，但作者是否曾受其非正式启发在 `omp-kit-companion` 仓内文档中未见记载。

## 验证与同步边界

- `2026-12-07` 已用 `omp ttsr list --json` 验证规则数量（45 条，其中 `omp-plugins` 14 条）并与 `package.json` 和 `skills/` 核对完 16/16 扩展、7/7 技能覆盖。
- `2026-12-29` 升至 `0.2.228` 并补齐 `extension-module:kit-agent-address`、`extension-module:kit-seat` 与 `kit-frontend-readiness` 后：
  - 已执行 `./pull.sh`（`updated=1 would_update=0 unchanged=139 missing=0 protected_slots=52`），仓库 `omp/agent/config.yml` 与 `omp/plugins/omp-plugins.lock.json`（`0.2.228`）均已对齐本机；
  - `omp ttsr list --json` 实测活跃规则由 49 条（插件 15 条）降至 **48** 条（`builtin-defaults` 26、`native` 8、`omp-plugins` 14；`kit-frontend-readiness` 活跃状态 `False`），覆盖 **18/18** 扩展、**7/7** 技能与 **15/29** 规则停用；
  - 清理 `<HOME>/.local/state/omp-kit/seat/`（原含 3 个席位 JSON）约 1.5 秒后，2 个在改配置前启动的旧活体会话重写回 2 个记录；核对 `kit-seat.ts:787-799` 确认 `session_shutdown` 会在旧会话正常退出时调用 `removeRecord` 清理，故保留父目录 `<HOME>/.local/state/omp-kit/` 不作扩大删除；新开交互式会话的运行期跳过与实时中断仍待后续观察。

## See Also

- [OMP Git 插件升级与本地筛选](../omp-tips/omp-git-plugin-updates.md)
- [OMP 社区 TTSR 规则资源与筛选](community-rule-packs-and-selection.md)
- [OMP 扩展自动加载机制](../omp-tips/omp-extension-auto-loading.md)
- [OMP TTSR 与 /omfg](ttsr-and-omfg.md)
