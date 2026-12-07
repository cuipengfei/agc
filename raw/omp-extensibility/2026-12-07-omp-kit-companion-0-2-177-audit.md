# omp-kit-companion 0.2.177 资产盘点、源码核查与本机筛选验证

> Source: JYeswak/omp-kit-companion 0.2.177 本机安装目录（`<HOME>/.omp/plugins/node_modules/omp-kit-companion`）package.json、rules/*.md、extensions/*.ts、skills/*/SKILL.md、prompts/*.md、rules-fleet/*.md、retired/REASONS.tsv 与 CHANGELOG.md；本机 `<HOME>/.omp/agent/config.yml`、`omp ttsr list --json`、`omp plugin list` 与 `./sync.py diff` 输出
> Collected: 2026-12-07
> Published: Unknown

## 版本与依赖现状

- 插件名：`omp-kit-companion`，本机安装版本：`0.2.177`（仓库 `omp/plugins/omp-plugins.lock.json` 旧副本为 `0.2.173`，Wiki 上一次记录为 `2026-11-22` 的 `0.2.145`）。
- `<HOME>/.omp/plugins/package.json` 中依赖保持浮动分支引用：`"omp-kit-companion": "github:JYeswak/omp-kit-companion"`。用户决定暂不锁定 tag，也不执行 `./pull.sh`。
- 仓库 README 描述该包包含 tested rule pack、16 extensions、seven skills 与独立 `omp-kit` CLI；面向作者多 agent 集群（fleet）工作流。

## 资产分布与 OMP 自动加载边界

| 目录或字段 | 数量 | OMP 是否自动发现 | 说明 |
|---|---:|---|---|
| `rules/*.md` | 28 | 是（`omp-plugins`） | `rules/` 共 29 个文件，另含 1 个校验清单 `rules/released-sha256.json` |
| `package.json` `omp.extensions` | 16 | 是 | 相对 `0.2.145` 的 15 个新增 `extensions/install-ancestor-prefix.ts` |
| `skills/*/SKILL.md` | 7 | 是 | 相对 `0.2.145` 的 6 个新增 `backend-foundations`；另含无 `SKILL.md` 的脚本目录 `toolbox-atlas` |
| `prompts/*.md` | 3 | 否 | `pipeline-builder@v1.md`、`pipeline-reviewer@v1.md`、`pipeline-verifier@v1.md`，供 `omp-kit pipeline` 使用 |
| `rules-fleet/*.md` | 8 | 否 | `kit-no-ask-rmrf`、`kit-no-live-tracker-sqlite`、`kit-no-owner-homework`、`kit-no-pattern-kill`、`kit-no-plaintext-secret`、`kit-no-shared-merge`、`kit-skill-forbidden-instruction`、`kit-teach-send-verify` |
| `package.json` `notLoadedExtensions` | 24 | 否 | profile-installed 扩展或内部库模块，不经插件 manifest 加载 |
| `retired/*.md` | 13 | 否 | 已退役规则；`retired/REASONS.tsv` 记录原因 |

`retired/REASONS.tsv` 摘录（与本机旧配置直接相关）：

- `kit-rea-heavy-summary`：zero recorded reminders in 1820 session files since 2026-10-27; no catch（`ompkit-gpx61.5 RULEMODES1 audit`）。
- `kit-solo-review-not-review`：zero recorded reminders; packet.md attestation surface had no catch in 30 days（`ompkit-gpx61.5 RULEMODES1 audit`）。

## 本机工具链与技能存在性核对

- `PATH` 实测存在：`bd`（`<HOME>/.local/bin/bd`）、`jq`（`/usr/bin/jq`）。
- `PATH` 实测不存在：`br`、`ripwire`、`fsw`、`sbh`、`pt`、`ovnfs`、`dsm`、`atlas`、`omp-kit`、`regexploit`。
- 本机技能目录（`<HOME>/.agents/skills`、`<HOME>/.omp/agent/skills` 与插件 `skills/`）实测不存在规则正文引用的 4 个技能：`ast-parsing-engineering`、`regex-engineering`、`ripwire-navigate`、`how-we-work`。

## 28 条 TTSR 规则逐项核查

调整前（沿用 `0.2.145` 配置）：`omp ttsr list --json` 报告 53 条规则（`builtin-defaults` 26 条、`native` 5 条、`omp-plugins` 22 条）；`ttsr.disabledRules` 8 项中 6 项对应现存文件，2 项（`kit-solo-review-not-review`、`kit-rea-heavy-summary`）已退役。

调整后（`2026-12-07` 修改 `<HOME>/.omp/agent/config.yml`）：`omp ttsr list --json` 报告 45 条规则（`builtin-defaults` 26 条、`native` 5 条、`omp-plugins` 14 条）；`ttsr.disabledRules` 共 14 条，失效残留为 0。

### 保留的 14 条插件规则

1. `bash-capped-git-status`（`tool:bash, tool:eval`，`interruptMode: always`）：禁止对 `git status` 接 `head`/`tail`/`cut` 或 Python 切片打印，防止隐藏未跟踪文件导致误删。
2. `bash-glob-silenced`（`tool:bash`，`interruptMode: never`）：提醒 `grep` 通配路径配 `2>/dev/null` 会混淆「路径不存在」与「无匹配」。
3. `bash-pipe-exit`（`tool:bash`，`interruptMode: never`）：提醒管道接 `head`/`tail` 后读 `$?` 拿到的是下游退出码，建议单独运行或开 `set -o pipefail`。
4. `bash-silenced-filter-pipe`（`tool:bash`，`interruptMode: never`）：提醒先丢 stderr 再管道给 `grep`/`jq`/`head`/`tail`/`wc`/`awk`/`cut` 会掩盖上游失败。
5. `kit-grep-root-ignored`（`tool:grep`，`interruptMode: never`）：提醒对仓库根目录 `.` 关闭 gitignore 搜索容易超时（曾有 30 秒超时案例），建议先缩小路径。
6. `kit-no-verify`（`tool:bash`，`interruptMode: always`）：拦截 `--no-verify`（含缩写）以及通过 `-c core.hooksPath=`、`GIT_CONFIG_COUNT`/`GIT_CONFIG_PARAMETERS` 绕过 pre-commit hook。
7. `kit-no-double-quoted-substitution`（`tool:bash`，`interruptMode: tool-only`）：拦截 `br`/`bd`（`comments add`/`create`/`update`）与 `git commit -m` 在双引号参数中携带反引号或 `$(` 命令替换。
8. `kit-test-skip`（多语言源码与测试路径 `edit`/`write`，`interruptMode: always`，含 7 条正则与 10 条 `astCondition`）：拦截测试文件中的 skip/ignore 标记（如 `#[ignore]`、`.skip`、`pytest.mark.skip`、`unittest.skip`、`t.Skip`）。
9. `kit-close-needs-evidence`（`tool:bash`，`interruptMode: always`）：同时匹配 `br|bd`，拦截不带 `--reason`/`-r` 的关闭调用。
10. `kit-close-reason-no-evidence`（`tool:bash`，`interruptMode: always`）：同时匹配 `br|bd`，拦截 `--reason` 只含空泛完成词而无命令、SHA、通过数或台账引用的关闭调用。
11. `kit-jsonl-close`（`edit`/`write` `**/.beads/issues.jsonl`，`interruptMode: always`）：拦截直接改 `.beads/issues.jsonl` 关闭条目却缺具体 `close_reason` 与 `closed_at`。
12. `kit-jsonl-aggregate`（`tool:read`，`interruptMode: always`）：拦截对 `.beads/issues.jsonl` 使用顶层 `group_by`（应改用 `jq -s`）。
13. `ttsr-embedded-inline-flag`（`tool:write, tool:edit`，`interruptMode: never`）：写 TTSR 规则时捕获 JS `RegExp` 不支持的内联标志（如 `foo|(?i)bar`），防止规则静默失效。
14. `kit-unverified-done`（`text`，`interruptMode: prose-only`）：拦截英文无证据完成声明（`all tests pass`、`should now work`、`this should fix`、`is now fixed/done`），要求引用命令与输出；不覆盖中文声明。

### 停用的 14 条插件规则（`ttsr.disabledRules`）

原有保留禁用的 6 条：

1. `kit-commit-preflight`（`tool:bash`，`interruptMode: never`）：原用途为提交前要求运行作者仓库脚本 `sh scripts/commit-preflight.sh --message ...`；本机仓库无该脚本。
2. `kit-frontend-foundations`（前端文件 `write`/`edit`，`interruptMode: never`）：原用途为要求先读 `frontend-foundations` 技能、填写 30 项决策并跑 `omp-kit frontend check`；与已忽略技能冲突且本机未装 `omp-kit`。
3. `kit-no-gh-poll`（`tool:bash`，`interruptMode: always`）：原用途为防止多 agent 轮询 `gh run watch` 耗尽 GitHub API 额度，强制改用 `omp-kit ci status`；本机未装 `omp-kit`，直接掐断合法的 `gh` 查看。
4. `kit-test-source-runtime`（`**/tests/**`、`**/fixtures/**`，`interruptMode: always`）：原用途为防止 `omp-kit` 源码测试误调宿主机已安装的 `omp-kit` 与 `kitlib_tmp`；本机不开发 `omp-kit`，遇测试字面量即误掐断。
5. `kit-rea-runtime-shipped`（`tool:bash`，`interruptMode: never`）：原用途为 macOS `lldb`/`dtruss`/`fs_usage` 路由至作者私有 REA MCP 工具；本机为 Linux/WSL 且无 REA。
6. `kit-structure-not-truth`（`text`，`interruptMode: never`，5 条正则）：原用途为针对作者 `packet.md`/`READY` 校验行提醒格式通过不等于内容属实；本机无此流水线，每轮多跑 5 条无关正则。

2026-12-07 新增禁用的 8 条：

7. `kit-probe-readable-facts`（`**/config/**`、`*.config.*`、`.github/workflows/**` 等 18 组路径，`interruptMode: always`，7 条正则）：原用途为禁止把可实时探测的事实（版本号、`profiles: N`、`N identical`/`edited`、`/Users/<user>/`、`/home/<user>/`、`pid`/`lease`/`inode`）手写进配置，除非按 `# decision: ...; reason: ...; who: ...; when: YYYY-MM-DD` 写注释；本机配置广泛包含 `/home/<USER>/` 与版本号，直接误掐断正常配置修改。
8. `kit-settings-mutation`（`tool:bash`，`interruptMode: always`）：原用途为防集群 agent 用 `omp config set/reset/unset` 私自关闭 `ttsr.*`、`disabledProviders`、`enabledProviders`、`discovery.*`、`extensions`、`disabledExtensions`；本机由用户自行管理 OMP 配置，直接掐断合法 CLI 调优。
9. `kit-tool-route`（`tool:bash`，`interruptMode: never`，5 条正则，`0.2.174` 起由 `atlas hints` 生成）：原用途为把 `cat`/`head`/`tail`/`sed -n`、`du -sh`、`pkill`/`killall`、`git worktree add`、`strings` 路由到 `read`、`fsw`、`sbh`、`pt`、`ovnfs`、`rea`、`dsm`、`atlas` 与 `how-we-work` 技能；推荐的外部工具与技能本机几乎全未安装。
10. `kit-tool-route-search`（`tool:bash`，`interruptMode: never`）：原用途为把递归 `grep` 搜符号路由到 `ripwire` 或 `lsp` 及 `ripwire-navigate` 技能；本机无 `ripwire` 与 `ripwire-navigate`。
11. `kit-tool-route-edit`（`tool:bash`，`interruptMode: never`）：原用途为把 `sed -i`/`perl -i`/`python -c` 改源码路由到 `edit`/`ast_edit`，文末附带不存在的技能 `ast-parsing-engineering`。
12. `kit-tool-route-wait`（`tool:bash`，`interruptMode: never`）：原用途为把 `while`/`until`/`for` + `sleep` 轮询路由到 `wait`/job notices，文末附带不存在的技能 `how-we-work`。
13. `kit-ast-parsing-engineering`（JS/TS/Py/Rust `write`/`edit`，`interruptMode: never`，7 条正则）：原用途为防手写引号状态机（如 `in_quote = False`、`ch == '"'`），要求先读本机不存在的 `ast-parsing-engineering` 技能。
14. `kit-regex-engineering`（JS/TS/Py/Rust 与 `rules/*.md` `write`/`edit`，`interruptMode: never`，4 条正则）：原用途为防动态正则构造与嵌套量词回溯，要求先读不存在的 `regex-engineering` 技能并跑未安装的 `regexploit`。

## 16 个 manifest 扩展源码核查（全部加入 `disabledExtensions`）

### 无需仓库 opt-in 即默认生效的 6 个扩展

1. `fleet-guard`（505 行，`hooks: session_start, session_shutdown, tool_call, tool_result`）：原用途为集群临时目录与独占预留守卫。源码注释明确声明 `PLUTILINPLACE1` 与 `TMPWRITE1` 无 opt-in 门槛，在 `.omp/fleet.json` 关闭时仍无条件注册 `tool_call` 拒绝所有 `/tmp` 写入与 `plutil` 原地编辑，并挂 `tool_result` 做 bash trace 改写。
2. `install-ancestor-prefix`（146 行，`0.2.145` 后新增，`hooks: tool_call`）：原用途为防子目录执行 `npm`/`pnpm`/`yarn`/`bun` 安装时误写进祖先 `package.json`。无 opt-in 门槛；显式 `--prefix`/`--dir`/`-C`/`--cwd` 若非当前项目根且不满足作者私有 `var/agent-tmp/<dir>/.owner` 归属校验，直接 `block: true`。
3. `kit-model-activity`（216 行，`hooks: agent_start, agent_end, message_start, turn_start, turn_end, session_switch, session_shutdown`）：原用途为记录集群模型活动供外部统计。无 opt-in 门槛，持续向 `~/.local/state/omp-kit` 追加日志。
4. `kit-loop-guard`（197 行，`hooks: tool_execution_end`）：原用途为防同一工具报错循环数小时，触发时注入 `aside` 消息并通知。无 opt-in 门槛；与本机已启用的 OMP 原生 `model.loopGuard` 与 `model.toolCallLoopGuard` 重叠。
5. `secret-output-guard`（259 行，`hooks: tool_call, tool_execution_end`）：原用途为把工具输出中的 `ghp_`/`gho_`/`github_pat_`/`oauth_token` 与 Cloudflare secret 列表改写成 SHA-256 指纹前缀（16 hex）。无 opt-in 门槛，每次工具返回执行改写，可能改动需核对的命令输出或脱敏测试样例。
6. `kit-flywheel-guard`（3340 行，`hooks: session_start, session_compact, tool_call, tool_execution_start, tool_execution_end, tool_result` 及 `before_subagent_spawn`）：原用途为集群任务持仓、防自关闭与 `NATIVESPAWN1`（禁止集群子代理使用 Opus 模型）。每次启动和工具调用均执行检查。

### 面向多机集群但仍挂载钩子、定时器或启动探测的 10 个扩展

7. `kit-guard-optin`（64 行，`hooks: tool_call`）：按仓库 `.omp/kit-guard.json` 从 `KIT_GUARD_SRC` 加载外部守卫；缺失外部守卫时 fail-closed，`block: true` 拒绝该仓库全部工具调用。
8. `kit-save-guard`（1682 行，`hooks: session_start, session_stop, session_shutdown, tool_call, tool_execution_end`）：在含 `.omp/fleet.json` 仓库的每轮结束拦截最多两次催促保存。
9. `kit-agent-mail-guard`（1314 行，`hooks: tool_call, tool_result`）：审查集群 Agent Mail 发件身份、主题、长度与脱敏；本机无 Agent Mail。
10. `kit-seat-identity`（84 行，插件加载即执行）：缺 `AGENT_NAME` 时扫描 Tern pane 的 Agent Mail 身份文件并可能 spawn 子进程。
11. `kit-upgrade-notice`（319 行，`hooks: session_start, tool_execution_end`）：每次会话启动与工具结束均 `readlink ~/.local/opt/omp-kit/bin/omp-kit` 检查版本差；本机未装 `omp-kit`，高频空耗文件系统检查。
12. `kit-composer-state`（159 行，`hooks: session_start, session_shutdown`）：启 `setInterval` 轮询 `fleetPolicyState`，准备向 `~/.local/state/omp-kit` 写草稿存在性与哈希供 Tern 重载门禁读取。
13. `kit-inbox-wake`（488 行，`hooks: session_start, session_shutdown`）：启 `setInterval` 轮询 Board 邮件唤醒席位（`BOARD_COALESCE_MS = 20_000`）；本机无 Board。
14. `kit-goal-keepalive`（134 行，`hooks: agent_start, agent_end, goal_updated, input, turn_start`）：为活跃 goal 席位设空闲定时器自动发送唤醒消息，避免丢失事件导致停滞；个人使用在 goal 空闲时可能自动续发消息消耗额度。
15. `kit-goal-state`（142 行，`hooks: goal_updated, session_shutdown`）：在含 `.omp/fleet.json` 仓库向 `~/.local/state/omp-kit` 写 live goal 状态供自重启脚本读取。
16. `kit-callback`（136 行，`hooks: agent_end`）：每轮结束尝试经未安装的 `ntm send` 向协调器发送 `DONE`/`BLOCKED`。

## 7 个插件技能核查（全部加入 `skills.ignoredSkills`）

1. `backend-foundations`（`0.2.145` 后新增）：要求后端改动（API、worker、job、storage、deploy）先完成 24 项决策（B0–B23）并经未安装的 `omp-kit backend check` 验签。
2. `frontend-foundations`：要求前端改动（pages、components、styles、dashboards）先完成 30 项决策（F0–F29）并经未安装的 `omp-kit frontend check` 验签。
3. `jeff-planning-enhanced`：集群规划协议，绑定 `br` 与 `omp-kit planning score/convert`，触发词涵盖 `plan this`、`make a plan`、`review the plan`。
4. `omp-kit-native`：把等待、查 CI、清理、验证、发消息映射到未安装的 `omp-kit` CLI 动词。
5. `omp-native`：围绕作者仓库 `scripts/plugin-lifecycle.sh` 与基础 OMP 命令，本仓 Wiki 已覆盖更准确内容。
6. `fleet-restart`：针对多席位 Tern 会话重启与 `skills/fleet-restart/scripts/fleet_restart.py` 版本检查，与本机 Tern 维护工具链冲突。
7. `fleet-round`：多项目总监汇报校验（绑定 `br`、Tern pane、Board 线程与 `fleet.json`），本机无此场景。

## 本机配置变更与验证结果（2026-12-07）

修改 `<HOME>/.omp/agent/config.yml`（+10/-2 行）后核验结果：

- `omp ttsr list --json`：共 45 条规则，其中 `omp-plugins` 14 条，与预期保留清单逐条一致。
- `ttsr.disabledRules`：14 条，失效残留 0 条。
- `disabledExtensions`：16/16 个 manifest 扩展全覆盖，缺项 0。
- `skills.ignoredSkills`：7/7 个插件技能全覆盖，缺项 0。
- `./sync.py diff`：来源 `<HOME>/.omp/agent/config.yml` 与 `<HOME>/.omp/plugins/omp-plugins.lock.json`（`0.2.177`）领先仓库副本（`0.2.173`）；仓库工作树未改。
- 未验证边界：未启动新的交互式 OMP 会话验证运行期扩展跳过与实时规则中断。
