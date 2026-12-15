# Copilot 后端 Auto/Fusion 模型覆盖实测与测试脚本补齐 Fusion Standard 路径

> Source: `copilot-backend-tester` 上游直连实测（端口 `4142`，Copilot Business，上游 `https://api.business.githubcopilot.com`）、5 端口运行时历史比对、提交 `48e3328b`（`feat(tester): include Fusion Standard in backend Fusion probe`）及滚动重启核查
> Collected: 2026-12-15
> Published: 2026-12-15

## 1. 上游协议与目标模型基线（2026-12-15）

本机 `~/.local/share/copilot-api/config.json` 中 `autoDiscovery.models` 配置的 5 个目标模型为：`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-astra`、`mai-code-1.1-flash`。

网关在 `8bc9cd2` 移除 `hydrafusion-max` 后保留三条活跃选模路由：

- **普通 Auto（10% 折扣）**：`POST /auto`，携带 `{ prompt, tier }`，支持 `efficiency`、`balance`、`intelligence`、`fast` 四档。
- **Fusion Standard（30% 折扣）**：`POST /auto`，携带 `{ prompt, tier, has_image: false, fusion: true, hydra_rl_multi_turn: {} }`，仅支持 `balance`、`intelligence`、`fast` 三档（不支持 `efficiency`）。
- **Fusion High（30% 折扣）**：`POST /model/fusion`，携带 `{ prompt, fusion_mode: "hydrafusion", plan_version: "1" | "2" }`；`plan_version: "1"` 返回多步有序计划（`cascade`、`critique`、`solo`），`plan_version: "2"` 返回单步 `solo`。

在原文档注明 30% 折扣期限为 `2026-11-30` 之后，2026-12-15 实测上游 `POST /model/fusion` 与 `POST /auto`（`fusion: true`）仍正常返回有效 `session_token` 与 `expires_at`（`24 小时` 有效，如 `2026-12-16T12:54:05.000Z`）。本次探测未开启 `--with-inference`，未执行计费生成对照。

## 2. 改动前单轮直连探测实测（端口 `4142`）

### 2.1 普通 Auto（`test-auto-select.mjs --variety`）

- 观测时间：`2026-12-15T12:52:48.357Z`，耗时 `56 秒`，`auto_requests=52`，`generation_requests=0`，`token exchange=1`（首次运行遇瞬态网络 `TypeError` 认证失败，重跑全通）。
- 结果：`52/52` HTTP `200`，`complete: true`，`stop_reason: null`。
- 观测模型（`3/5`）：`gpt-6-luna`（`21` 次）、`gpt-6.1-terra`（`20` 次）、`gpt-6.1-sol`（`11` 次）；缺失 `gpt-6-astra`、`mai-code-1.1-flash`；`extra: []`。
- 分档统计：`efficiency` 12/12（`gpt-6-luna` 7、`gpt-6.1-terra` 5）；`balance` 13/13（`gpt-6-luna` 5、`gpt-6.1-sol` 5、`gpt-6.1-terra` 3）；`intelligence` 15/15（`gpt-6.1-sol` 6、`gpt-6.1-terra` 6、`gpt-6-luna` 3）；`fast` 12/12（`gpt-6.1-terra` 6、`gpt-6-luna` 6）。
- 所有普通 Auto 响应均携带 `discounted_costs: { <model>: 0.1 }`。

### 2.2 Fusion High（`test-fusion-select.mjs --plan-version both`，改动前）

- 观测时间：`2026-12-15T12:54:03.179Z`，耗时 `43 秒`，`fusion_requests=38`，`auto_requests=0`，`generation_requests=0`，`token exchange=1`。
- 结果：`38/38` HTTP `200`，`complete: true`，`stop_reason: null`。
- 观测模型（`4/5`）：`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-terra`、`mai-code-1.1-flash`；缺失 `gpt-6-astra`；`extra: []`。
- 分版本分布：
  - `plan_version: "1"`（`19/19`，共 `40` steps）：`cascade` `13`、`critique` `4`、`solo` `2`；按 step 计次为 `gpt-6.1-terra` `22`、`gpt-6-luna` `10`、`mai-code-1.1-flash` `5`（全部位于 `cascade` 的 `draft` 步骤）、`gpt-6.1-sol` `3`（全部位于 `critique` 的 `critic` 步骤）；单版本覆盖 `4/5`。
  - `plan_version: "2"`（`19/19`，共 `19` steps）：全部为 `solo`（`19`）；命中 `gpt-6.1-terra` `9`、`gpt-6.1-sol` `8`、`gpt-6-luna` `2`；单版本覆盖 `3/5`（未出现 `mai-code-1.1-flash` 与 `gpt-6-astra`）。

## 3. `gpt-6-astra` 非确定性抽样与多实例持续补采对照

- **同条件非确定性直接证据**：同端口 `4142` 使用相同 `condition_id` `2c7af582a579`（`auto:intelligence`），运行时在 `2026-12-15T12:41:09.535Z` 命中 `gpt-6-astra`，而 `11 分钟` 后的 `2026-12-15T12:52:48.357Z` 单轮探测对同一条件返回 `gpt-6.1-sol`。
- **前次重启（`2026-12-15 20:27:56`）后长时间运行的 5 端口覆盖**：
  - 5 个实例均零 `hydrafusion-max` 请求（合计 `1,929` 条新观测，Max 为 `0`）。
  - 30% 通路（Fusion High + Fusion Standard）全部覆盖 `5/5`：`4142`、`4143`、`4146` 通过 `standard:intelligence` 拿到 `gpt-6-astra`，`4144`、`4145` 直接通过 `fusion:hydrafusion:1` 拿到 `gpt-6-astra`；5 个端口全部通过 `fusion:hydrafusion:1` 稳定拿到 `mai-code-1.1-flash`（分别为 4、10、6、11、8 次）。
  - 10% 普通 Auto 通路 5 个端口全部覆盖 `4/5`（均通过 `auto:intelligence` 命中 `gpt-6-astra`，均未出现 `mai-code-1.1-flash`）。
- **版本时间差核查与二次滚动重启**：
  - 复核进程启动时间发现，前次 5 个实例重启于 `20:27:56`，早于 `20:38:34` 提交进 `8bc9cd2` 的「末条完整 JSON + NUL 尾块保留」修正，该边界逻辑尚未进入运行内存。
  - 在原 tmux 会话逐一滚动重启 5 个实例，完成时间为：`4142`（`21:01:46`）、`4143`（`21:01:58`）、`4144`（`21:02:09`）、`4145`（`21:02:23`）、`4146`（`21:02:37`），全部结束于 `21:02:50`。
  - 截至 `21:19:38`（重启约 `17 分钟` 后），5 个实例均零 Max 请求，30% `gpt-6-astra` 状态为 `3/5` 端口已拿到：`4143`（`21:05:58`）、`4145`（`21:06:46`）、`4146`（`21:07:00`）均由 `fusion:hydrafusion:1` 命中并达 `5/5` 覆盖；`4142` 与 `4144` 为 `4/5`，仍在后台按 `90 秒` 冷却周期持续补采。

## 4. `copilot-backend-tester` 补齐 Fusion Standard 与重放隔离（提交 `48e3328b`）

### 4.1 原有缺口与隐性缺陷

- `.agents/skills/copilot-backend-tester/scripts/auto-variety-prompts.mjs` 排除了 `condition.fusion === true`，`selection-variety.mjs` 的 `fusionCase()` 又只构造 `POST /model/fusion`（`fusionMode: "hydrafusion"`），导致两个测试脚本都漏测了运行时的 30% Fusion Standard 路由。
- 原 `selection-variety.mjs` 的 `replayCases()` 与 `previous` 历史对比仅按 `condition.source === options.source` 过滤：因为 Fusion Standard 的 `condition.source` 为 `"auto"`，导致普通 Auto 重放与日期对比把 30% Fusion Standard 历史混入，而 Fusion 重放既漏掉 Standard、又未过滤历史遗留的 `hydrafusion-max`。

### 4.2 改动与验证

提交 `48e3328b`（`feat(tester): include Fusion Standard in backend Fusion probe`，改动 `6` 个文件）：

- `.agents/skills/copilot-backend-tester/scripts/selection-variety.mjs`：新增 `fusionStandardCase()` 与 `matchesSelectionScope()`。Fusion 探测先执行 High（`hydrafusion` v1/v2，去重后 `38` 题），再执行非 `efficiency` 档的 Fusion Standard（`40` 题，共 `78` 题共享默认 `--max-requests 128` 预算）；`--runtime-seeds` 同步包含 4 题 High + 12 题 Standard（每题 `balance`/`intelligence`/`fast`）；`replayCases()` 与 `previous` 统一改按 `pairingSourceForProbe(condition)` 归属，并限定 High 仅匹配 `condition.fusionMode === "hydrafusion"`（排除普通 Auto 与已退役 Max）。
- 同步更新 `.agents/skills/copilot-backend-tester/scripts/test-fusion-select.mjs`、`.agents/skills/copilot-backend-tester/SKILL.md`、`tests/fixtures/backend-auto-variety-preload.ts`、`tests/backend-fusion-variety.test.ts` 与 `tests/backend-auto-variety.test.ts`。
- 自动化验证：
  - 定向单测（`tests/backend-fusion-variety.test.ts`、`tests/backend-auto-variety.test.ts`）：`43` pass / `0` fail（`1,964` expect() calls）；`typecheck` 与改动文件 `eslint` 均退出码 `0`。
  - 真实上游端到端实测（`2026-12-15T13:10:01.036Z`，端口 `4142`，耗时 `84 秒`）：`78/78` HTTP `200`（`fusion_requests=38`，`auto_requests=40`，`expected_cases=78`，`complete: true`），覆盖 `4/5`（`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-terra`、`mai-code-1.1-flash`；`gpt-6-astra` 在本轮未抽中）。其中 Standard 三档实测为 `balance` `13/13`、`fast` `12/12`、`intelligence` `15/15`，且上游对 `/auto` 携带 `fusion: true` 的响应未返回 `discounted_costs` 字段。
  - `pre-push` 全量 `bun run check:all`：`6,531` pass / `0` fail（`304` files，`31,853` expect() calls），`typecheck:all` 与 `lint:all` 均 0 错误。

## 5. 长耗时 `pre-push` 推送的 SSH 空闲断连

首次执行 `git push origin dev` 时，`pre-push` hook 运行 `bun run check:all` 耗时约 `143 秒` 且全部检查通过，但远端 `ssh.github.com` 在等待期间因连接空闲主动关闭（`Connection to ssh.github.com closed by remote host.`），导致 `git push` 以退出码 `141`（SIGPIPE）失败。

在不绕过 hook（不使用 `--no-verify`）的前提下，改用 `GIT_SSH_COMMAND="ssh -o ServerAliveInterval=15 -o ServerAliveCountMax=20" git push origin dev` 保持 SSH 活跃，约 `150 秒` 完成全部 `pre-push` 检查并推送成功（`8bc9cd27..48e3328b dev -> dev`）。
