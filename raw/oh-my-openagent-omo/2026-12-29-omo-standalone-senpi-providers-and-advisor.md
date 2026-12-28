# OMO Standalone 5.1.164 / Senpi 2026.12.19-12：Provider 同步、异步契约与零补丁 Advisor（2026-12-28–29）

> Source: 2026-12-28 至 2026-12-29 本机会话（`omo-ai@5.1.164`、`@code-yeongyu/senpi@2026.12.19-12`、`oh-my-openagent#12112`/`PR #12114`、`Scott-Meyer/pi-omp-advisor@0.8.0`、`pasky/pi-omplike-advisor@1.0.2`、`pi 1.12.0`、本机 `~/.omo/` 与 `~/.pi/agent/`）
> Collected: 2026-12-29
> Published: Unknown

## 1. Provider 同步、`enabledModels` 通配与 `sensenova` 清理

- 在 `~/.omo/agent/auth.json`（`0600`）补齐 `opencode`、`nvidia`、`google`、`aistudio-local`、`gemini-web-local`、`aws-quick-local` 凭据；`omo auth check --provider <id> --json --no-refresh` 对全部 14 个常用 provider 返回 `"status": "ready"`。
- `~/.omo/agent/models.json` 补齐 `copilot-api` 9 个对话模型（保留 `gpt-6.1-sol` 同款 `promptCache: {"short": 1500, "long": 1500}`）、`copilot-api-chat` 3 个 Gemini 4 模型、`aistudio-local` 3 个模型（移除未注入的 `${AISTUDIO2API_KEY}`）、`aws-quick-local` 4 个模型（移除 `${GEMINI_WEB2API_KEY}` 改走 `auth.json`）。
- `~/.omo/agent/settings.json` 中 `enabledModels` 原先的 `nvidia/*` 与 `openrouter/*` 触发 `Warning: No models match pattern "nvidia/*"`，因为两家模型 ID 含斜杠（如 `moonshotai/kimi-k3.1-pro`）；改为 `nvidia/**` 与 `openrouter/**` 后警告消除。
- `sensenova` 模型数偏差根因：`models.json` 在 2026-12-13（`f084ce6`）原有 9 个模型；OMP 于 2026-12-24（`5ed34c1`）删除 4 个失效模型并加 `sensenova-6.9-flash` 收敛为 6 个；首次同步只追加了 `sensenova-6.9-flash` 导致变成 10 个。随后删除 `deepseek-v4-flash`、`deepseek-v4.1-flash`、`glm-5.2`、`sensenova-u1.5-lite`，收敛至与 OMP 一致的 6 个模型。
- 冒烟观察：`omo -p --no-session --no-tools --no-extensions --no-skills --model aws-quick-local/quick-fast` 输出 `OK` 后在 25 秒超时前未主动退出。

## 2. 原生 Advisor 终止与 Senpi 异步 `SessionManager` 破坏

- 上游 `code-yeongyu/oh-my-openagent#12112` 与 `PR #12114` 已由 `@code-yeongyu` 于 2026-11-02 明确关闭，原生 Advisor 转入 StormCode，不合入 OMO。
- 本地 `@code-yeongyu/senpi@2026.12.19-12` 将 `SessionManager` 的 `getBranch()`、`getEntries()`、`buildSessionContext()` 全部改为异步 `Promise`（`SessionReadNotAwaited`），并伴随约 2 秒 `session_shutdown` 退出预算及 `StaleExtensionContextError` 回收限制。
- Pi 1.x 候选横向静态核对结果：
  - `Scott-Meyer/pi-omp-advisor@0.8.0`（2026-12-22）：忠实移植 OMP Watchdog，原版存在 4 处同步 `getBranch()` 与 `getEntries()`，装入 OMO 直接抛出 `SessionManager.getEntries() returns a Promise`。曾先后测试本地补丁方案及不改源码的 `Proxy` 兼容层方案（`pi-omp-advisor-senpi-compat.ts`），均在用户要求下撤除。
  - `ian-pascoe/pi-advisor@0.8.9`、`hazrid93/pi-advisor@0.8.0`、`philipbrembeck/pi-advisor@0.19.1`：均存在同步 `getBranch()` 调用，无法直接运行。
  - `pasky/pi-omplike-advisor@1.0.2`：不调用同步 `SessionManager.getBranch()` / `getEntries()`，所需 `getApiKeyForProvider`、`convertToLlm`、`createReadOnlyTools` 在 Senpi 中均有导出，实现零补丁直接安装运行。

## 3. `npm:pi-omplike-advisor` 落地与配置/回退边界

- 2026-12-29 通过 `omo install npm:pi-omplike-advisor@1.0.2` 安装到 `~/.omo/agent/npm/node_modules/pi-omplike-advisor`，随后在 `~/.omo/agent/settings.json` 去掉 `@1.0.2` 锁定改为 `"npm:pi-omplike-advisor"`；同步去掉 `@plannotator/pi-extension@0.21.4` 锁定，使 `omo update --extensions` 将后者升级至 `0.29.60`。
- 共享 Pi 目录归属：`omo-ai@5.1.164` 运行时不设置 `PI_CODING_AGENT_DIR`，因此 `pi-omplike-advisor` 默认回落读取 `~/.pi/agent/modes.json`（配置 `modes.advisor` 为 `sensenova/deepseek-flash`、`thinkingLevel: "high"`）与 `~/.pi/agent/system-prompts/advisor.md`（合并官方基础 prompt 与审查指南）。该目录原生属于本机已安装的 `pi 1.12.0` CLI（OMP `19.8.15`、OpenCode `v2.6.7` 与 Codex 均不访问 `~/.pi/agent/`）。
- 端到端实测：生产配置 RPC `/advisor status` 返回 `advisor enabled — model sensenova/deepseek-flash`；`omo -p` 端到端在 `41.70s` 完成并退出 `0`，`deepseek-flash` 检出风险经 `deliverAdvice` 复核并 `deliverHeld` 注入原会话；`OmO-debug.log` 新增 0 条 `pi-omplike-advisor` 报错（仅见既有的 `@plannotator/pi-extension` 在 `session_start` 调同步 `getEntries()` 告警）。
- `sameAsPrimary` 与跨服务商回退核实：在 `pi-omplike-advisor/extensions/advisor.ts:893-894` 硬编码 `DEFAULT_ADVISOR_PROVIDER = "openrouter"`、`DEFAULT_ADVISOR_MODEL = "z-ai/glm-5.2"`。在 `omo-ai@5.1.164` 上用 `--model sensenova/deepseek-flash` 实跑探针确认，`ctx.modelRegistry.find` 返回的新对象与 `ctx.model` 引用不同（`resolved.model === ctx.model` 为 `false`），当前不会因主从同模触发跳转；但一旦 `modes.json` 缺失/损坏或找不到 `sensenova/deepseek-flash`，且本机 `omo auth check --provider openrouter` 为 `ready`，顾问会静默切向 `openrouter/z-ai/glm-5.2` 并可能产生计费。

## 4. `omo-ai` 更新路由、Senpi 扩展规则与自动存根

- `omo-ai/bin/lib/update-args.js` 中 `selfUpdateTargets = new Set(["self", "senpi", "omo"])`：裸 `omo update` 被拦截仅更新 `omo-ai` 本体；传递 `--extensions` 或 `--models` 才透传给 Senpi 引擎。
- 查阅 `@code-yeongyu/senpi/docs/packages.md` 确认：Senpi 在批量更新时显式跳过带 `@version` 锁定的 npm 条目（如 `npm:@plannotator/pi-extension@0.21.4`），但对固定 Git ref 的扩展在批量更新时仍会执行检出同步并可能重置/清理工作目录。
- `~/.omo/agent/extensions/` 下的 `diff.js`、`files.js`、`prompt-url-widget.js`、`tps.js` 是运行 `omo` 时自动生成的 2 行内置扩展转发存根（首行注释随运行在 `senpi` 与 `OmO` 之间自动刷新），应在 `manifest.json` 排除而非纳入 Git 跟踪。
