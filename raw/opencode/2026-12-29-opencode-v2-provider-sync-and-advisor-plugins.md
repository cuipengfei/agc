# OpenCode V2 2.6.7：Provider 同步、Advisor 插件选型与缓存治理（2026-12-28–29）

> Source: 2026-12-28 至 2026-12-29 本机会话（`opencode v2.6.7`、`@opencode/plugin@2.0.20`、`opencode.exe` 运行时核查、`opencode api` 只读与写认证实测、`tanc/opencode-advisor`、`@vocweb/opencode-advisor`、`Kayphoon/opencode-advisor`、`SivanCola/opencode-advisor-plugin`、`gsottnick/opencode-advisor`）
> Collected: 2026-12-29
> Published: Unknown

## 1. Provider 同步与认证实测（OpenCode `v2.6.7`）

- 基准为本机 OMP `v19.8.15`（`~/.omp/agent/models.yml`、`config.yml`、`.env`、`agent.db`）。同步前备份保存于 `/tmp/provider-sync-backup-20261228`。
- `opencode.exe` 后台服务（默认监听 `http://127.0.0.1:49374`）环境变量仅包含服务自身变量（如 `PI_TOOL_BRIDGE_TOKEN`），不包含 OMP `.env` 中的 `AISTUDIO2API_KEY`、`GEMINI_WEB2API_KEY`、`AWS_QUICK2API_KEY`、`OPENCODE_API_KEY`。因此 `opencode.jsonc` 内写死 `{env:VAR}` 会读成空键。
- 去掉无效 `settings.apiKey` 占位后，调用 `POST /api/integration/{integrationID}/connect/key` 可写入凭据，但无认证直接 POST 返回 HTTP `401 UnauthorizedError`。从 `~/.local/state/opencode/service.json` 读取服务口令并使用 HTTP Basic Auth 请求后，`nvidia`、`google`、`aistudio-local`、`gemini-web-local`、`aws-quick-local`、`typesafe-zen` 6 项均返回 HTTP `204`，`opencode auth list` 显示 `stored`。
- `aws-quick-local`（`http://127.0.0.1:3456/v1`）使用 `@opencode/ai/providers/anthropic-compatible` 并配置 `"compatibility": { "requireSignature": false }`，写入 `quick-fast`（Haiku 5.5）及 `quick-balanced`/`quick-smart`/`quick-opus55`（Sonnet 5，1,000,000 context / 128,000 output）；`copilot-api` 补齐 `gpt-6.2-sol`、`gpt-6.3-astra`、`mai-code-2`、`mai-code-2-flash`（连同既有 5 个对话模型与 2 个 decision 模型共 11 项）；`copilot-api-chat` 替换为 `gemini-4-hydrogen`、`gemini-4-neon`、`gemini-4-carbon`；`aistudio-local` 补入 `gemini-helium`。
- `sensenova` 清理：OMP 已于 2026-12-24（commit `5ed34c1`）精简为 6 个模型（`deepseek-flash`、`glm-5.3`、`kimi-k3`、`sensenova-6.9-flash`、`sensenova-6.8-flash`、`sensenova-6.8-flash-lite`），而 OpenCode 内置目录仍暴露 11 个模型（含 `deepseek-v4-pro` 及 4 个已淘汰条目 `deepseek-v4-flash`、`deepseek-v4.1-flash`、`glm-5.2`、`sensenova-u1.5-lite`）。对已淘汰内置条目显式配置 `"disabled": true` 并重载服务后，`GET /api/model` 确认 `sensenova` 只暴露上述 6 个模型。
- 免费本地反代冒烟：`opencode run --model aws-quick-local/quick-fast` 返回 `OK`（退出码 `0`）；`gemini-web-local/gemini-4-carbon` 返回 `OK`（退出码 `0`）；`aistudio-local/gemini-helium` 因上游配额冷却返回退出码 `1`（429，提示最早恢复时间 `2026-12-29T15:59:09+08:00`）。

## 2. OpenCode V2 Advisor 候选源码与实机对比

| 候选 | 发布形态与版本 | 复用宿主 Provider/鉴权 | 机制与 `v2.6.7` 实测结果 |
|---|---|---|---|
| `Kayphoon/opencode-advisor` | npm `opencode-superadvisor@0.3.3` | 否 | 源码直接用裸 `fetch` 请求独立 `advisor.json` 的 `baseURL`/`apiKey`（默认 `127.0.0.1:8084/v1`），靠子进程调 `opencode api put` 写指令，未复用 OpenCode Provider 与鉴权。 |
| `@vocweb/opencode-advisor` | npm `0.2.0` / repo `0.3.0` | 是 | 创建带 `parentID` 的隐藏子会话运行评审；在 `v2.6.7` 实测中，宿主把子会话完成事件自动回灌父会话并唤醒主代理，触发无限自唤醒循环。 |
| `SivanCola/opencode-advisor-plugin` | `1.0.0` (2026-12-18) | 是 | `tool` + `proactive` 定时纯文本评审（`experimental.generate.text`），无只读核查工具，不支持 `WATCHDOG.md`。 |
| `gsottnick/opencode-advisor` | `0.2.1` (2026-12-22) | 是 | 仅按需调用 `advisor` 工具（对应 PR `#63637`），非自动逐轮。 |
| `tanc/opencode-advisor` | `0.1.0` (`ccd35d1`, 仅 Git, `private: true`) | 是 | 无状态调用 `ctx.generate.text` + 自建 JSON 只读工具循环（`read`/`grep`/`glob`），支持 `WATCHDOG.yml` / `WATCHDOG.md`，不创建子会话；`bun run typecheck` 0 错，`bun test` 163/163（12 个文件）通过。 |

- 二进制核查纠偏：初读 `opencode.exe`（`v2.6.7`）时只截了 `experimental` 后 700 字节而误以为顶层 `ctx.generate` 已删除；向后重读完整插件上下文构造代码确认，顶层 `ctx.generate.text` 与 `ctx.experimental.generate.text` 仍同时存在且指向同一实现。因此 `tanc/opencode-advisor` 无需任何本地补丁即可在 `v2.6.7` 上直接运行。
- 实机验证：`opencode plugin add github:tanc/opencode-advisor` 将其迁入 OpenCode 托管缓存 `/home/cpf/.cache/opencode/npm/git-opencode-advisor-f2d1968fa40b`，消除 `opencode.jsonc` 中的 `/home/cpf` 绝对路径并接入 `opencode plugin check` / `update`；实测 `/advisor status` 返回 `default: active · model sensenova/deepseek-flash#high · 0 notes`，真实评审完成 `Reviews 3`、子会话数 `0`。
- OpenCode 侧 `WATCHDOG.md`（6040 B）与 `WATCHDOG.yml` 均为普通文件（无软链），从 OMP 规则去除了 OMP 专属队列与规则路径引用。

## 3. 插件去锁升级与旧缓存退役

- 2026-12-29 解除版本锁定并实际升级后，OpenCode 服务 `GET /api/plugin` 实装状态如下：
  - `oh-my-openagent`：配置由锁定 `5.1.108`（Server + TUI 两处）改为无锁，实际加载版本由 `5.1.48` 升至 `5.1.201`（`active`）。检查 `oh-my-opencode/dist/index.js:144766` 与 `tui.js:151431` 确认其 V2 适配器仍为 `notice-only`（只写加载日志与 15 秒 TUI 提示，不启用 agents、tools、hooks）。
  - `opencode-dcp`：`3.2.0` 升至 `3.2.2`（`active`）。
  - `plannotator`：`0.29.59` 升至 `0.29.60`（`active`）。
  - `advisor`：`ccd35d1`（`github:tanc/opencode-advisor`，`active`）。
- 缓存目录核查：活跃宿主插件全部位于 `/home/cpf/.cache/opencode/npm/`（如 `oh-my-openagent@latest/1798485570147`、`@tarquinen/opencode-dcp@latest/1798485574096`、`@plannotator/opencode@latest/1798485561907`、`git-opencode-advisor-f2d1968fa40b/1798479381190`）。旧目录 `/home/cpf/.cache/opencode/packages/` 占用约 `772 MiB`，内含 9 份依赖清单（`oc-tweaks`、`context-mode`、`@tarquinen/opencode-dcp`、`@dietrichgebert/ponytail` 及各自 `@latest` 副本，加上 `oh-my-openagent`、`typescript-language-server`），无任何进程（`/proc/[0-9]*/{cwd,exe,fd/*}`）、配置文件或插件脚本引用它。将其中 `.claude/settings.local.json` 与 `check-updates.sh` 归档至 `/home/cpf/.local/share/uv-bun-archive/skill-migration.AAQwmQGi/legacy-opencode/` 后，删除了 `/home/cpf/.cache/opencode/packages/`。
