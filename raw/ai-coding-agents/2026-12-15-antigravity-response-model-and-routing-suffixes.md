# Antigravity 后端 response_model 与路由后缀调查

> Source: 本机 Antigravity CLI 1.5.31 会话数据库、`~/.local/bin/agy` 二进制、`agy models` 与 `~/.gemini/antigravity-cli/settings.json`，tokscale 4.26.0 本机输出，2026-12-15；Google Cloud 与 Google Antigravity 官方文档（2026-12-15 查阅）；GitHub 项目与 issue/PR（TokenTracker #1236、agy-powertools #391、agent-walker `docs/agy.md`、t3code `antigravityUsageReader.ts`、CodexBar #5271、Antigravity-Context-Window-Monitor `models.ts` 与 #56、tokscale #891、ccusage `model.rs`）；DPIT_HQ 社区帖（2026-12）
> Collected: 2026-12-15
> Published: Unknown

## 1. 本机观测：tokscale 页面与缓存

- 本机 tokscale 版本为 4.26.0。
- 2026-12-15 tokscale 页面显示 Antigravity CLI：`43.4K · $0.16`，模型名 `gemini-4-neon-b`。
- 本地 `~/.config/tokscale/cache/tui-data-cache.json` 含记录：model `gemini-4-neon-b`，provider `google`，client `antigravity-cli`，tokens input `22364`，output `4696`，cacheRead `15149`，cacheWrite `0`，reasoning `1167`，cost `0.15730935`。
- `tokscale models --today --client antigravity-cli --json --offline` 返回同一模型的 messageCount `7`、totalCost `0.15730935`。
- `tokscale pricing explain --json --no-spinner --offline` 中该模型的 `matchedModelId` 为 `gemini/gemini-4-neon`，`priceSource` 为 `LiteLLM`。
- `tokscale pricing gemini-4-neon-b --json --offline --no-spinner` 返回：
  - `matchedKey`: `google/gemini-4-neon`
  - `resolution.stripped`: `true`
  - 单价：输入 `3e-6`、输出 `1.5e-5`、cache read `1.5e-7`（即每百万 tokens `$3/$15/$0.15`）

## 2. 本机观测：Antigravity CLI 与数据库

- 本机 `agy --version` 为 `1.5.31`。
- `agy models` 共 20 行，包含 `gemini-4-neon-high`、`gemini-4-neon-xhigh`、`gemini-4-neon-medium`、`gemini-4-neon-low`；没有 `gemini-4-neon-b`。
- `~/.gemini/antigravity-cli/settings.json` 中 `model` 为 `Gemini 4 Neon (High)`。
- `~/.local/bin/agy` 二进制（大小 `352691176` 字节）中搜索 `gemini-4-neon-b` 为 0 匹配，搜索 `gemini-3.8-flash-n` 也为 0 匹配；`MODEL_PLACEHOLDER_M532` 出现 3 次。
- `~/.gemini/antigravity-cli/conversations/*.db` 共 138 个数据库。2026-12-15 的 4 个会话数据库中有 15 条 `gen_metadata` 记录的模型字符串为 `gemini-4-neon-b`，这些记录的 `model_enum` 全为 `MODEL_PLACEHOLDER_M532`。其中一条会话的 `trajectory_metadata_blob` 含字符串 `Temporary OMP web search delegate.`；4 个会话均由 OMP 临时 web search delegate 通过 `agy --print` 产生。
- 此前 2026-12-03 至 2026-12-12 的会话记录中，模型字符串为 `gemini-4-neon`，对应 `MODEL_PLACEHOLDER_M532` 或 `MODEL_PLACEHOLDER_M533` 等；`gemini-4-neon-b` 仅出现在 2026-12-15 的上述 4 个会话中。
- 历史上 `gen_metadata` 中也出现过带后缀的模型字符串，例如 2026-11-18 至 2026-11-29 的 `gemini-3.8-flash-n`（81 条）和 2026-12-04 的 `gemini-4-hydrogen-tiered-high`；`gemini-4-hydrogen-tiered-high` 对应 `MODEL_PLACEHOLDER_M530`。

## 3. 官方文档（2026-12-15 查阅）

- Google Cloud，Gemini 4 Neon model page（https://docs.cloud.google.com/gemini/platform/models/gemini/4-neon）：Model ID 为 `gemini-4-neon`；另有企业白名单变体 `gemini-4-neon-cyber-permissive`；Thinking levels 为 `LOW`、`MEDIUM`、`HIGH`、`XHIGH`；页面没有 `-b` 后缀。
- Google Antigravity，Choose a model（https://antigravity.google/docs/models/）：思考等级为 `Low`、`Medium`、`High`、`Extra`，CLI 写作 `low`、`medium`、`high`、`xhigh`；页面没有 `-b` 后缀。
- `agy models` 与上述公开文档一致：只列出可选的强度变体，不包含 `gemini-4-neon-b`。

## 4. 社区逆向项目证据

- TokenTracker PR #1236（2026-12-07 合并，https://github.com/xiufengsun/TokenTracker/pull/1236）：
  > Google's Antigravity backend returns serving-arm suffixes (`-control`, `-tiered` — e.g. `gemini-4-neon-control`, `gemini-4-hydrogen-tiered`) in `GenerateContentResponse.model_version` (`ChatModelMetadata.response_model`), which TokenTracker records verbatim.
- agy-powertools PR #391（2026-12-05 创建，closed，https://github.com/WhiteBr1ck/agy-powertools/pull/391）：指出本地 `conversations/<id>.db` 的 `gen_metadata` 中已包含服务端返回的 `ChatModelMetadata.response_model`（field `19`）；实测同一显示名下存在路由变体，例如 `gemini-4-neon` / `gemini-4-neon-a`、`gemini-3.8-flash` / `gemini-3.8-flash-n`、`gemini-4-hydrogen-tiered-*`。UI 将这类同族后缀标为 "Same-family routing variant (often rollout or tiering)"。
- agent-walker `docs/agy.md`（https://github.com/miiiiiiich/agent-walker/blob/master/docs/agy.md）：
  - `gen_metadata` 的字段 `#1.#19` 是 internal id，例如 `gemini-3-flash-a`（version-mismatched codename），字段 `#1.#21` 是显示名，例如 `Gemini 4 Neon (High)`。
  - 原文：`The internal id then names the served model, sometimes plus a server-side routing tag (gemini-3.8-flash-n, gemini-4-argon-trial), and the tag gets relabelled over time: the same selection with the same model enum (#1.#3, also spelled out in #1.#20 as model_enum) has been served both bare and with -n.`
- t3code 当前主分支 `apps/server/src/provider/Drivers/antigravityUsageReader.ts`（https://github.com/pingdotgg/t3code/blob/main/apps/server/src/provider/Drivers/antigravityUsageReader.ts）：
  - 注释原文：`Effort and routing variants share the base model's price.`
  - 计价函数会剥离后缀：`/-(?:extra-low|low|medium|high|tiered|control|thinking|agent|orchestrator|trial|n|r)$/`；对 Gemini 的 `-h` 另行剥离；并将 `gemini-3-flash-(?:agent(?:-[ab])?|[ab])` 归一到 `gemini-3.5-flash`。
  - 相关 PR #52380（https://github.com/pingdotgg/t3code/pull/52380）说明：Antigravity 日志在 `gen_metadata`（protobuf field 19）中会为部分 High-effort Gemini 4 Neon 调用记录 `gemini-4-neon-h`，此前只剥离 `-n`、`-r`，因此补入 `-h`。
- CodexBar issue #5271（2026-12-04 创建并关闭，https://github.com/steipete/CodexBar/issues/5271）：
  - 用户报告本地 Antigravity 数据库中的 `gemini-4-neon-control` 与 `gemini-4-neon` 共享同一 `model_enum_id`（其表格记录 `1535` / `1532`）；`gemini-4-argon-trial` 与 `gemini-4-argon` 共享 `1417`。
  - 维护者回复：Google 当前定价和 Antigravity 模型文档仍只列出基础模型，拒绝在没有公开价格来源时自动添加价格别名。
- ccusage `rust/adapters/antigravity/src/parser/model.rs`（https://github.com/ccusage/ccusage/blob/main/rust/adapters/antigravity/src/parser/model.rs）：
  - 别名表将 `gemini-3-flash-agent`、`gemini-3-flash-agent-a`、`gemini-3-flash-agent-b`、`gemini-3-flash-a`、`gemini-3-flash-b` 都映射为 `gemini-3.5-flash-high`；`gemini-3-flash-c` 与 `gemini-3-flash` 映射为 `gemini-3-flash-preview`。

## 5. 历史先例：gemini-3-flash-a / gemini-3-flash-b

- Antigravity-Context-Window-Monitor 固定提交 `603e3ea00a0ee94f1beecc162cf47a4ed68d3a6f` 的 `src/models.ts`（https://github.com/AGI-is-going-to-arrive/Antigravity-Context-Window-Monitor/blob/603e3ea00a0ee94f1beecc162cf47a4ed68d3a6f/src/models.ts）：
  - `'gemini-3-flash-a': 'MODEL_PLACEHOLDER_M132', // legacy responseModel for 3.5 Flash`
  - `'gemini-3-flash-agent': 'MODEL_PLACEHOLDER_M133', // model_id for M133 (3.5 Flash High)`
  - `'gemini-3-flash-b': 'MODEL_PLACEHOLDER_M133', // responseModel alias for M133`
  - `STATIC_MODEL_NAME_FALLBACKS` 将 `MODEL_PLACEHOLDER_M132` 记为 `Gemini 3.5 Flash (High)`，注释为 `retired predecessor of M133`。
- Antigravity-Context-Window-Monitor PR #56（2026-05-19，https://github.com/AGI-is-going-to-arrive/Antigravity-Context-Window-Monitor/pull/56）：标题含「M133 换代适配」；正文写明「Gemini 3 Flash 物理 ID 从 M84 换代为 M133 (`gemini-3-flash-b`)」，并补充 M132（`gemini-3-flash-a`）。
- tokscale PR #891（2026-07-15 创建、2026-07-16 合并，https://github.com/junhoyeo/tokscale/pull/891）：说明 Antigravity 的 placeholder ID 与 CLI `responseModel` 别名映射；注释写明 `M133` / `gemini-3-flash-b` 与 `gemini-3-flash-agent` 都对应 M133（`gemini-3.5-flash-high`），`gemini-3-flash-a` 是 M132（M133 的 retired predecessor），两者都属于 `gemini-3.5-flash-high`，而不是更早的 `gemini-3-flash-preview` 家族。
- 因而 `gemini-3-flash-a` 与 `gemini-3-flash-b` 是同一用户可见档位（Gemini 3.5 Flash (High)）的不同内部 placeholder / responseModel 名称，其中 M133 是 M84 换代后的新 placeholder。

## 6. 社区灰度路由观察

- DPIT_HQ 社区帖（Nitter 镜像：https://nitter.gq/DPIT_HQ/status/2130232242144502196，2026-12 上旬）：
  - 观察到 `gemini-4-neon-a`（在 Gemini 4 Neon + XHigh 模式下命中）与 `antigravity-model-1535`。
  - 提到有用户晒出 `gemini-4-neon-r`，有人传出 `gemini-4-neon-s`；不能列入其一手结论。
  - 原文结论：`服务端内部权重映射未公开，单凭路由后缀无法实锤背后一定是独立新模型，也可能是微调检查点或推理路由桶。`
  - 还提到灰度不持久，跨日回落回标准 `gemini-4-neon`。

## 7. 反方查询与边界

- `web_search` query `"gemini-4-neon-b"`（20 条命中）：没有 Google 官方页面；主要是 tokscale 榜单、网关与报价站。Anchor Terminal 的 “Gemini 4 Neon B” 在 raw HTML 中是 `<a href="/tools/gemini-4-neon">Gemini 4 Neon</a> <span class="grade sm grade-b">B</span>`，B 是评级徽章，不是模型名。tokens.ci 的 `gemini-4-neon-b` 来自同一份 tokscale 解析的 Antigravity 数据库，不算独立来源。
- GitHub code search query `"gemini-4-neon-b"`（2 条命中）：都位于 `BytePioneer-AI/codex-host` 的测试夹具（`packages/adapters/antigravity/test/model-catalog.test.ts`、`antigravity-adapter.test.ts`），用 `gemini-4-neon-a` / `gemini-4-neon-b` 做同名冲突样例，不是真实模型记录。
- 官方公开文档与 `agy models` 中没有 `-b`；Google 未公开解释字母 `-b` 的含义。
- 最佳猜测（推断，未实测）：`-b` 是同一模型档位的服务端内部变体 / 路由后缀，最可能是 B 版构建或 B 路由通道，也可能对应新的 checkpoint 灰度；不能确认字母本义，也不是公开可选的新模型。

## 8. 结论用的明确事实

- `gemini-4-neon-b` 与 `gemini-4-neon` 使用同一个模型编号 `MODEL_PLACEHOLDER_M532`（Gemini 4 Neon High）。
- tokscale 页面把它单独显示为 `gemini-4-neon-b`，是因为数据库字段保存了该原始字符串；计价时剥离后缀，按 `google/gemini-4-neon` 估算，页面 `$0.16` 是按公开 API 单价估算，不是 Antigravity 订阅实际扣费。
