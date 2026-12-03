# gemini-web2api-go v4.33.1 模型清单、BotGuard 思考档根因与 OMP 自动折叠实测

> Source: 本机 gemini-web2api-go v4.33.1（commit 0eafbdb，127.0.0.1:8083）GET /v1/models 响应、仓库源码与 CHANGELOG.md、data/gemini.db 只读查询，以及本机 OMP v19.4.1（@oh-my-pi/pi-catalog、pi-ai、pi-coding-agent）源码与隔离配置实测
> Collected: 2026-12-04
> Published: 2026-12-04

## 1. GET /v1/models 响应与模型归并（gemini-web2api-go v4.33.1）

- 端点：`http://127.0.0.1:8083/v1/models`（systemd 用户服务，回环监听，认证环境变量 `GEMINI_WEB2API_KEY`）。
- 总条目数：22 个（5 个独立对话路由 + 旧名别名与 thinking 变体 + 4 个媒体生成模型）。

| 模型 ID | 实际对应 | 服务端 description 要点 |
|---|---|---|
| `gemini-4-neon` | 4 Neon | 深层分析，需要已登录的 PAID/Ultra 账号 |
| `gemini-4-neon-thinking` | 4 Neon + 扩展思考 | High 档被禁用，当前按 normal tier 回答 |
| `gemini-4-carbon` | 4 Carbon | 最复杂任务；免费账号会被切到 4 Hydrogen |
| `gemini-4-argon` | `gemini-4-carbon` 别名 | 上游将 4 Argon 改名为 4 Carbon |
| `gemini-4-argon-thinking` | 4 Carbon + 扩展思考 | 当前按 normal tier 回答 |
| `gemini-4-argon-thinking-medium` | 4 Argon Medium 档 | 服务端内部思考，不返回 `reasoning_content` |
| `gemini-4-hydrogen` | 4 Hydrogen | 登录 Google 账号即可，免费账号可用 |
| `gemini-4-hydrogen-thinking` | 4 Hydrogen + 扩展思考 | 付费账号 High 档，免费账号 normal 档 |
| `gemini-3.1-pro` | `gemini-4-neon` 别名 | 上游已用 4 Neon 替换 3.1 Pro |
| `gemini-3.1-pro-thinking` | `gemini-4-neon-thinking` 别名 | 同上 |
| `gemini-3.8-flash` | 旧 Flash 路由，现为 4 Hydrogen | 需要登录账号 |
| `gemini-3.8-flash-thinking` | `gemini-3.8-flash` + 扩展思考 | 对应 4 Hydrogen High |
| `gemini-3.7-flash` | `gemini-3.8-flash` 别名 | 同上 |
| `gemini-3.7-flash-thinking` | `gemini-3.8-flash-thinking` 别名 | 同上 |
| `gemini-3.6-flash` | 默认 Flash 路由 | 登录时为 4 Hydrogen；匿名时在 4 Hydrogen 与 3.5 Flash-Lite 间自动选择 |
| `gemini-3.6-flash-thinking` | 3.6 Flash + 扩展思考 | 需要已登录 cookie |
| `gemini-3.5-flash-lite` | 最快轻量档 | 匿名可用；免费登录账号会被换成 4 Hydrogen |
| `gemini-3.5-flash-lite-thinking` | 3.5 Flash-Lite + 扩展思考 | 需要已登录 cookie |
| `gemini-image` | Nano Banana 图像生成 | 返回 base64 data URL，需要已登录 cookie |
| `gemini-music` | Lyria 音乐生成（约 30 秒） | 返回 base64 data URL |
| `gemini-video` | Veo 视频生成（异步） | 返回 base64 data URL，通常需要付费账号 |
| `gemini-canvas` | 交互式 HTML 文档生成 | 正文直接返回 html 代码块 |

## 2. gemini-web2api-go 源码与 BotGuard / inner[49]=40 根因（commit 0eafbdb）

- 检索 `rg -n "reasoning_effort|reasoningEffort" internal/` 退出码 1（无匹配），服务端不解析 `reasoning_effort`，思考档仅由模型名决定。
- `internal/app/gemini.go:137-146`：`thinkWire()` 决定思考档，默认 `thinkingNormal`（1）、`Thinking: true` 为 `thinkingExtended`（2）、`ThinkWire: 4` 为 `thinkingMedium`（4，仅 `gemini-4-argon-thinking-medium`）。
- `internal/app/gemini.go:152-204`：`Models` 表中 `gemini-4-hydrogen`（`:165`）、`gemini-4-carbon`（`:171`）、`gemini-4-neon`（`:173`）均未设 `Thinking: true`；`gemini-4-hydrogen-thinking`（`:183-184`）、`gemini-4-neon-thinking`（`:186`）、`gemini-4-argon-thinking`（`:190-192`）分别标注 High 可用或被防挂槽位关闭。
- `internal/app/gemini.go:1102-1122` 与 `CHANGELOG.md:607-613`：网页 `StreamGenerate` 请求在 header `x-goog-ext-525001261-jspb`（下标 14 为模型 mode，下标 15 为思考档 1/2）与 payload（`inner[79]`、`inner[80]`）双处携带模型和思考档，服务端以 header 为准。
- `CHANGELOG.md:9`、`:619-620` 与 `internal/app/gemini.go:234-237`：浏览器上行帧在 `inner[3]` 放 BotGuard token、`inner[4]` 放配对 nonce；HTTP 代理无法运行浏览器 BotGuard JS VM，代码刻意不发 `[3,4]`。
- `internal/app/gemini.go:233-249`（`applyMode8Slots` 注释与函数体）与 `:253-273`（`applyNoHangSlots`）按 mode 的补槽条件与实测：
  - mode 8（Carbon / Argon）：`mode == 8` 时无条件调用 `applyMode8Slots`（补入 `inner[49]=40` 及另外 7 个抓包槽位，不检查 `signedIn`、`paid` 或思考档）；实测什么都不带 9/27 成功、只带另外 7 个槽 0/3、带 `inner[49]=40`（`:243`）后 15/15 成功，但 High 消失，仅回报普通 4 Carbon（`:236-237`）。
  - mode 3（Neon）：`mode == 3 && signedIn` 时补 `inner[49]=40`（仅检查登录态，不查 `paid` 档位也不区分思考档；匿名带 `49=40` 会 0.2 秒回空响应）；付费号不带 `inner[49]=40` 时普通 0/5、thinking 0/3 全部超时，带 `inner[49]=40`（`:271`）后普通 5/5、thinking 3/3 成功，但 thinking 仅回报普通 4 Neon，High 消失。
  - mode 1（Hydrogen）与 mode 6（Auto，付费号实测回报 4 Hydrogen）：`signedIn && paid && (mode == 1 || mode == 6) && tw == thinkingNormal` 时才补 `inner[49]=40`（`:263`）；普通档不带 49 偶发拖到 48 秒（mode 6 一次 60 秒超时、另两次 37 / 48 秒），带 49 后全部稳定在 5-9 秒；High 档（think=2）不带 49 实测 5/5、3/3 稳定，思考档不补，保留 4 Hydrogen High 并返回 `reasoning_content`；免费号及档位查不到时不补，避免免费号临时对话 `inner[45]` 失效。
- `internal/app/tier.go:17`：通过网页用量接口 `jSf9Qc` 查询账号档位，免费号返回 1、Ultra 返回 6，大于 1 判定为付费号，供 `applyNoHangSlots` 对 mode 1 / mode 6 做 `paid` 判定。

## 3. OMP v19.4.1 自动折叠、requiresEffort 钳位与实测记录

- `pi-coding-agent/src/config/models-config-schema-bundle.ts`：`models.yml` 不支持手写 `thinking.effortRouting`。
- `pi-coding-agent/src/config/model-registry.ts:2259`：对合并后的配置模型调用 `collapseBuiltVariants(combined)`。
- `pi-catalog/src/compat/collapse.ts:516-566`、`:556-558`、`:1117-1139`：`deriveThinkingPairFamilies` 按 `spec.provider` 分组，将同 provider 下定价兼容的 `X` 与 `X-thinking` 折叠为单个逻辑模型 `X`，生成 `effortRouting: { off: X, <efforts>: X-thinking }`；跨 provider 不会合并。
- `pi-catalog/src/model-thinking.ts:60`（`clampThinkingLevelForModel`）与 `pi-ai/src/stream.ts:1430`（`normalizeMandatoryReasoningOptions`）：Gemini 4 模型 id 命中 OMP 内置身份后会被回填 `requiresEffort: true`（即使成员显式写 `requiresEffort: false`，探针确认仍回填），导致 `off` 被钳位到最低支持档位。
- 隔离实测与 `data/gemini.db` `requests` 表对比（已脱敏，不含账号标签）：
  - 向折叠后的 `gemini-4-hydrogen`（配 `efforts: [high]`）发送 `--thinking off` 请求，服务端 `requests` 表（id=41）记录 `model=gemini-4-hydrogen-thinking`、`upstream_model=4 Hydrogen High`。
  - 对照 bare 模型请求（id=40）：`model=gemini-4-neon`、`upstream_model=4 Neon`。
  - 隔离配置设 `reasoning: false` 后，`omp models --json` 输出 `{"reasoning":false,"thinking":null}`。
- 2026-12-04 同步结果：`~/.omp/agent/models.yml` 中 `gemini-web-local` 改为仅保留 `gemini-4-hydrogen`、`gemini-4-neon`、`gemini-4-carbon` 三个 bare 第 4 代条目，`omp models --json`（`models-cli.ts:78`）均显示五档选择器 `[minimal,low,medium,high,xhigh]`；随后运行 `./pull.sh` 同步至 `omp/agent/models.yml`（`updated=1 would_update=0 unchanged=100 missing=0 protected_slots=45`）。
