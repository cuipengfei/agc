# Antigravity 后端 responseModel 与路由后缀

> Sources: Google Cloud、Google Antigravity Docs、相关开源项目与社区帖，2026-12-15 查阅；本机 Antigravity CLI 1.5.31 与 tokscale 4.26.0 实测，2026-12-15
> Raw: [Antigravity 后端 response_model 与路由后缀调查](../../raw/ai-coding-agents/2026-12-15-antigravity-response-model-and-routing-suffixes.md)
> Updated: 2026-12-15

## Overview

Antigravity 后端在生成元数据里返回的模型名不一定等于公开模型 ID。除 `gemini-4-neon` 这样可选的模型族名称外，`response_model`（`gen_metadata` protobuf 字段 19，对应 `GenerateContentResponse.model_version` / `ChatModelMetadata.response_model`）还可能带服务端路由后缀，例如 `-a`、`-b`、`-n`、`-r`、`-h`、`-control`、`-trial`、`-tiered`。这些后缀不在 `agy models` 或官方模型文档里，用户不能选择；它们属于同一模型档位的内部变体或服务端分流标签。tokscale 等统计工具会原样显示这个字符串，计价时则把它归回基础模型。

## 2026-12-15 本机观测：`gemini-4-neon-b`

- 本机 2026-12-15 的 4 个 Antigravity CLI 会话数据库中共有 15 条 `gen_metadata` 记录的模型字符串为 `gemini-4-neon-b`；这些记录的 `model_enum` 全为 `MODEL_PLACEHOLDER_M532`，与 `gemini-4-neon`（High）相同。
- 这 4 个会话由 OMP 临时 web search delegate 通过 `agy --print` 产生；此前 2026-12-03 至 2026-12-12 的会话中模型字符串为 `gemini-4-neon`，`gemini-4-neon-b` 仅出现在 2026-12-15 的会话里。
- 本机 `agy` 版本为 1.5.31。`agy models` 的 20 行模型清单只列出 `gemini-4-neon-low`、`gemini-4-neon-medium`、`gemini-4-neon-high`、`gemini-4-neon-xhigh`，没有 `gemini-4-neon-b`；`~/.gemini/antigravity-cli/settings.json` 的模型为 `Gemini 4 Neon (High)`。
- `~/.local/bin/agy` 二进制中搜索 `gemini-4-neon-b` 为 0 匹配（`gemini-3.8-flash-n` 同为 0 匹配），说明该字符串来自服务端返回的元数据，不是本地模型目录。

## 官方口径与字段来源

- Google Cloud 的 Gemini 4 Neon 模型页只列 Model ID `gemini-4-neon` 与企业白名单变体 `gemini-4-neon-cyber-permissive`，思考等级为 `LOW`、`MEDIUM`、`HIGH`、`XHIGH`；Antigravity 的 Choose a model 页只列 `Low`、`Medium`、`High`、`Extra` 四档，没有 `-b` 后缀。
- 社区逆向项目一致指出该字符串来自服务端：TokenTracker PR #1236 说明 Antigravity 后端在 `GenerateContentResponse.model_version`（`ChatModelMetadata.response_model`）返回 serving-arm 后缀（如 `gemini-4-neon-control`、`gemini-4-hydrogen-tiered`）；agy-powertools PR #391 记录字段 19 下的 `gemini-4-neon-a`、`gemini-3.8-flash-n`、`gemini-4-hydrogen-tiered-*` 等同显示名变体；agent-walker 文档将其称为 server-side routing tag，并指出同一 `model_enum` 有时返回裸名、有时带 `-n`。
- t3code 当前源码注释写明「Effort and routing variants share the base model's price」，计价函数剥离 `-h`、`-n`、`-r`、`-control`、`-trial`、`-tiered` 等后缀；CodexBar issue #5271 记录 `gemini-4-neon-control` 与 `gemini-4-neon` 共享同一模型枚举，`gemini-4-argon-trial` 与 `gemini-4-argon` 共享同一模型枚举。

## 历史先例：`gemini-3-flash-a` / `gemini-3-flash-b`

旧模型提供过最清楚的映射。Antigravity-Context-Window-Monitor 的固定提交 `src/models.ts` 记录：

- `gemini-3-flash-a` 映射到 `MODEL_PLACEHOLDER_M132`（legacy responseModel for 3.5 Flash）。
- `gemini-3-flash-b` 映射到 `MODEL_PLACEHOLDER_M133`（responseModel alias for M133）。
- `MODEL_PLACEHOLDER_M132` 是 `MODEL_PLACEHOLDER_M133` 的 retired predecessor；两者显示名都是 `Gemini 3.5 Flash (High)`。
- 该项目的 PR #56 记录「Gemini 3 Flash 物理 ID 从 M84 换代为 M133 (`gemini-3-flash-b`)」，并补充 M132（`gemini-3-flash-a`）。
- tokscale PR #891 与 ccusage 的别名表也把 `gemini-3-flash-a`、`gemini-3-flash-b`、`gemini-3-flash-agent` 归到 `gemini-3.5-flash-high`；`gemini-3-flash-c` 与 `gemini-3-flash` 属于另一个更早的 `gemini-3-flash-preview` 家族。

因此单字母后缀并不表示新的公开模型，而是服务端内部 placeholder / responseModel 的版本或路由名称。

## `gemini-4-neon-b` 的解释边界

- 已确认的部分：`gemini-4-neon-b` 与 `gemini-4-neon` 使用同一个模型编号 `MODEL_PLACEHOLDER_M532`，是 Gemini 4 Neon（High）的服务端变体后缀；官方文档和 `agy models` 都没有这个后缀。
- 社区在 2026-12 上旬观察到 Neon 的灰度路由出现 `gemini-4-neon-a`、`antigravity-model-1535`，也有人提到 `gemini-4-neon-r` 与 `-s` 的传闻；该社区帖同时注明灰度不持久、会回落回标准 `gemini-4-neon`，并明确说单凭路由后缀无法证明背后是独立新模型，也可能是微调检查点或推理路由桶。
- 最佳猜测（推断，未实测）：`-b` 最可能是同一模型档位的 B 版内部构建或 B 路由通道，也可能对应新 checkpoint 的灰度通道。Google 没有公开解释字母含义，不能把 `-b` 当作新模型名称或字面含义确定的标记。

## tokscale 的显示与计价

- tokscale 直接读取 Antigravity 会话数据库中的原始模型字符串，所以页面把 `gemini-4-neon-b` 单独列一行（本机页面为 `43.4K · $0.16`）。
- 计价时 tokscale 会把后缀剥离并匹配到 `google/gemini-4-neon`（`tokscale pricing gemini-4-neon-b` 的 `matchedKey` 为 `google/gemini-4-neon`、`resolution.stripped` 为 `true`），按 `$3/$15/$0.15` 每百万 tokens 估算。
- 页面上的 `$0.16` 是按公开 API 单价估算的金额，不是 Antigravity 订阅实际扣费。这种路由后缀不是独立模型，也不属于未上架模型补价问题。

## 证据边界

- 一手直读：本机 Antigravity 会话数据库、`agy` 1.5.31 的 `agy models` 与二进制、`settings.json`、tokscale 4.26.0 的缓存与计价输出。
- 文档声明：Google Cloud Gemini 4 Neon 模型页、Antigravity Choose a model 页。
- 第三方源码与实测：TokenTracker、agy-powertools、agent-walker、t3code、CodexBar、Antigravity-Context-Window-Monitor、tokscale、ccusage 等项目；这些属于社区逆向结果。
- 推断与未验证：`-b` 的字母含义、是否对应新 checkpoint；Google 未公开定义，未向 Google 求证，未做受控 A/B 请求验证。

## See Also

- [Antigravity CLI 模型标识与推理强度](../agy-config/model-variants-and-effort.md) — 客户端可选强度后缀与 `--effort` 的区别
- [tokscale provider_overrides 补价与未上架模型口径](../tokscale/custom-pricing-provider-overrides.md) — tokscale 的未定价模型处理与补价流程
- [Antigravity CLI 用量查询与配额/许可证错误分层](antigravity-cli-usage-and-quota-errors.md) — Antigravity CLI 用量与错误分层
