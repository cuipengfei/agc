# tokscale gemini-4-neon 跨渠道核账与 gemini-web2api-go 用量估算边界调查

> Source: 本会话实证调查（`tokscale 4.26.1`、`/home/cpf/.config/tokscale/custom-pricing.json`、`/home/cpf/.config/tokscale/settings.json`、`/home/cpf/.config/tokscale/cache/pricing-models-dev.json`、`pricing-litellm.json`、`pricing-openrouter.json`、`/home/cpf/.omp/agent/sessions/**/*.jsonl`、`/home/cpf/.gemini/antigravity-cli/conversations/*.db`、`/home/cpf/code-inside/gemini-web2api-go`、`https://aistudio.google.com/docs/models/gemini-4-neon`、`https://aistudio.google.com/docs/caching`、`https://cloud.google.com/model-garden/pricing`、`https://docs.cloud.google.com/gemini/platform/models/capabilities/context-caching`、`https://cloud.google.com/blog/products/ai-machine-learning/vertex-ai-context-caching`、`https://docs.cloud.google.com/gemini/platform/models/capabilities/interactions/developer-guide`、`https://github.com/Mag1cFall/Gemini-Web2API/blob/main/docs/protocol.md`、`https://docs.asymptotelabs.ai/runtimes/gemini-web`）
> Collected: 2026-12-21
> Published: 混合（本机观测与改动为 2026-12-21；官方与外部文档按各自页面日期）

## 1. 环境、定价缓存与覆盖表状态

- CLI 版本：`tokscale 4.26.1`。
- 本地定价缓存时间（2026-12-21 23:06 更新）：
  - `/home/cpf/.config/tokscale/cache/pricing-models-dev.json`（`timestamp: 1797865608`）：`google/gemini-4-neon`、`google-vertex/gemini-4-neon`、`openrouter/google/gemini-4-neon` 均为 `input=3.0`、`output=15.0`、`cache_read=0.15`、`cache_write=null`，全部 `above_*` 阶梯字段为空。
  - `/home/cpf/.config/tokscale/cache/pricing-litellm.json`（`timestamp: 1797865606`）：`gemini/gemini-4-neon`、`vertex_ai/gemini-4-neon`、`github_copilot/gemini-4-neon` 均为 `3.0 / 15.0 / 0.15`。
  - `/home/cpf/.config/tokscale/cache/pricing-openrouter.json`（`timestamp: 1797865607`）：`google/gemini-4-neon` 为 `3.0 / 15.0 / 0.15`；`google/gemini-4-neon:batch` 为 `1.5 / 7.5 / 0.075`。
- `/home/cpf/.config/tokscale/custom-pricing.json` 校验：`tokscale pricing validate-overrides --json --no-spinner` 返回 `valid: true`、`count: 77`、`diagnostics: []`。
- 改价前 `tokscale pricing <model> --billing-provider <p> --offline --json --no-spinner`：
  - `gemini-web-local`、`antigravity-cli`、`aistudio-local`、`copilot-api-chat` 均命中 `source: "Custom"`、`scope: "provider"`、`submissionSafe: true`、`3.0 / 15.0 / 0.15`。
  - `google` 查 `gemini-4-neon` 与 `gemini-4-neon-b` 均返回 `source: "OpenRouter"`、`matchedKey: "google/gemini-4-neon"`、`scope: "upstream"`、`matchedProviderId: null`、`submissionSafe: false`（`gemini-4-neon-b` 的 `resolution.stripped` 为 `true`）。
- `tokscale pricing explain --json --no-spinner --offline`（共 `379660` 条，含 `neon` 的 `9163` 条）聚合结果：
  - `omp` / `antigravity-cli`（`4949` 条）、`omp` / `gemini-web-local`（`1760` 条）、`omp` / `aistudio-local`（`412` 条）、`omp` / `copilot-api-chat`（`43` 条）均为 `priceSource: "Custom"`、`scope: "provider"`、`estimateStatus: "CurrentEstimate"`。
  - `antigravity-cli` / `google`（`1916` 条 `gemini-4-neon`、`15` 条 `gemini-4-neon-b`）与 `omp` / `google`（`68` 条 `gemini-4-neon`）均为 `priceSource: "LiteLLM"`、`scope: "upstream"`、`matchedProviderId: null`、`estimateStatus: "CurrentEstimate"`。
- 本地筛选开关检查：`/home/cpf/.config/tokscale/settings.json` 与 `tokscale config list --no-spinner`（仅输出 `timezone     Asia/Shanghai`）无按 `provider` 排除渠道的配置项；`tokscale submit --help` 仅提供 `-c / --client` 按客户端过滤。

## 2. 改价前 `tokscale models` 同一时刻快照（`3.0 / 15.0 / 0.15`）

命令：`tokscale models --offline --json --no-spinner --group-by client,provider,model`（合计 `9171` 条消息，总计 `$1013.4128`）：

| Client | Provider | Model | 消息数 | Input | CacheRead | 命中率 | Output | Reasoning | Tokscale 费用 | 按 `3/15/0.15` 重算 |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `omp` | `gemini-web-local` | `gemini-4-neon` | 1768 | 223549087 | 0 | 0.0% | 672979 | 0 | $680.7419 | $680.7419 |
| `omp` | `antigravity-cli` | `gemini-4-neon` | 4949 | 18095719 | 347341943 | 95.0% | 3449258 | 0 | $158.1273 | $158.1273 |
| `antigravity-cli` | `google` | `gemini-4-neon` | 1916 | 19608794 | 249967887 | 92.7% | 1345313 | 1111948 | $133.1805 | $133.1805（含 `rsn`；不含 `rsn` 为 $116.5013） |
| `omp` | `aistudio-local` | `gemini-4-neon` | 412 | 3955748 | 50085593 | 92.7% | 507598 | 0 | $26.9941 | $26.9941 |
| `omp` | `google` | `gemini-4-neon` | 68 | 2859419 | 7242875 | 71.7% | 62590 | 0 | $10.6035 | $10.6035 |
| `omp` | `copilot-api-chat` | `gemini-4-neon` | 43 | 727822 | 5326425 | 88.0% | 31582 | 0 | $3.4562 | $3.4562 |
| `antigravity-cli` | `google` | `gemini-4-neon-b` | 15 | 48996 | 46643 | 48.8% | 7941 | 2416 | $0.3093 | $0.3093（含 `rsn`；不含 `rsn` 为 $0.2731） |

`gemini-web-local` 单项占全部 neon 费用的 `67.2%`（`$680.7419` / `$1013.4128`，非 `gemini-web-local` 合计 `$332.6709`）。按各真实渠道缓存命中率对该批 `223549087` input / `672979` output 反事实折算：

| 假设缓存命中率 | 折算费用 | 相对 `$680.74` 差额 |
|---:|---:|---:|
| `71.7%`（`omp/google`） | $223.96 | -$456.78 |
| `88.0%`（`omp/copilot-api-chat`） | $120.22 | -$560.52 |
| `92.7%`（`omp/aistudio-local`） | $90.26 | -$590.48 |
| `92.7%`（`antigravity-cli/google`） | $89.97 | -$590.77 |
| `95.0%`（`omp/antigravity-cli`） | $75.18 | -$605.57 |

同一份 `tokscale` 报告中 `gemini-web-local` 另含 `gemini-4-hydrogen`（`561` 条、`$72.6897`、`cacheRead=0`）和 `gemini-4-carbon`（`40` 条、`$16.9275`、`cacheRead=0`）。

## 3. `antigravity-cli` 210 个 SQLite DB 核对与 OMP 隔离统计

- 扫描路径：`/home/cpf/.gemini/antigravity-cli/conversations/*.db`（共 `210` 个 `.db` 文件）；运行中的 `agy acp` 进程传入 `--gemini-dir /home/cpf/.omp/antigravity-cli/gemini/<hash>`，该路径下 `conversations/*.db` 为 `0` 个，与用户目录 DB 文件名重叠数为 `0`。
- 解包全部 `210` 个用户 DB 的 `gen_metadata` protobuf 字段 `1.4`：
  - `gemini-4-neon`：`msgs=1916`、`f2(in)=19608794`、`f3(tot_out)=2457261`、`f5(cacheRead)=249967887`、`f9(thoughts)=1111948`、`f10(visible)=1345313`；`f9+f10 != f3` 计数为 `0`。
  - `gemini-4-neon-b`：`msgs=15`、`f2(in)=48996`、`f3(tot_out)=10357`、`f5(cacheRead)=46643`、`f9(thoughts)=2416`、`f10(visible)=7941`；`f9+f10 != f3` 计数为 `0`。
  - `tokscale` 的 `reasoning` 差额：`1111948 * 15 / 1e6 = $16.679220`，`2416 * 15 / 1e6 = $0.036240`。
- 日期互补验证（`tokscale graph`）：`2026-12-03` 至 `2026-12-06` 存在 `antigravity-cli/google` 而无 `omp/antigravity-cli`；`2026-12-13`、`2026-12-14`、`2026-12-17` 存在 `omp/antigravity-cli` 而无 `antigravity-cli/google`。
- OMP 原始 JSONL（`/home/cpf/.omp/agent/sessions/**/*.jsonl`）扫描统计：
  - `omp/antigravity-cli`（`4951` 条）：`4154` 条无 `reasoningTokens` 字段（为 0-token 消息）；`797` 条非零消息中 `2026-11-28` 至 `2026-12-10` 有 `97` 条 `cost.total=0`，其余 `700` 条 `logged_cost=$132.953653` 与 `calc(3/15/0.15)=$132.953653` 一致；`out < rsn` 为 `0`、`in+out+cr+cw != totalTokens` 为 `0`、`total_out=3453133`、`total_rsn=1623420`。
  - `omp/antigravity-cli` 最大单条 `prompt` 样例（`2026-12-13T14:41:57.407Z`）：`input=39153`、`cacheRead=3914397`、`output=16901`、`reasoningTokens=4933`、`totalTokens=3970451`、`contextTokens=375446`（多步 agent turn 累加）；`chars/out(vis)=0.51`、`chars/out(vis+think)=0.66`。
  - `omp/aistudio-local`（`412` 条、`357` 条非零）：`logged_cost=$26.994053`，`cacheRead>0` 为 `335/412`，`chars/out(vis)=1.48`、`chars/out(vis+think)=2.03`、`out=507598`、`rsn=237178`、`sum_mismatch=0`。
  - `omp/google`（`68` 条、`63` 条非零，仅 `2026-12-02`）：`logged_cost=$10.603538`，`cacheRead>0` 为 `44/68`，`chars/out(vis)=1.27`、`chars/out(vis+think)=1.37`、`out=62590`、`rsn=31818`、`sum_mismatch=0`。
  - `omp/copilot-api-chat`（`44` 条、`40` 条非零）：`logged_cost=$3.511636`，`cacheRead>0` 为 `38/44`，`chars/out(vis)=1.59`、`chars/out(vis+think)=1.86`、`rsn=0`、`has_thinking_block=13`（`think=8906` 字符）。单条 `usage.aiu` 样例：`input=44178`、`output=190`、`nanoByType.input=13253400000`（`$0.132534`）、`nanoByType.output=285000000`（`$0.00285`），对应 `3/15/0.15`。
  - `omp/gemini-web-local`（扫描时实时增长至 `1778` 条，含 `90` 条 `error`；`1669` 条非零记录时统计 `text=1059092` 字符、`tool=2340083` 字符、`think=161423` 字符、`chars/out(vis)=5.05`）：`cacheRead>0` 为 `0` 条；`inp>0` 且 `out==0` 中，`has_tc=1240`、`has_th=905`、`tc_only_no_txt=1240`。

## 4. `/home/cpf/code-inside/gemini-web2api-go` 证据摘录

- `/home/cpf/code-inside/gemini-web2api-go/README.md:714`：「Gemini 网页端不返回真 token 数（实测响应里没有任何 token/usage 字段，只能本地估算）」。
- `/home/cpf/code-inside/gemini-web2api-go/README.md:854`：「API 的 token 用量仍是本地对完整历史的估算，不是 Google 返回的真实用量或 `cached_tokens`。」
- `/home/cpf/code-inside/gemini-web2api-go/README.md:856`：「`[conv] 续接命中` 表示匹配了本地会话；结合请求是否成功判断续接结果。它不能证明 Google 模型内部的缓存命中。」
- `/home/cpf/code-inside/gemini-web2api-go/internal/app/server.go:62-88`：`buildUsageWithReasoning` 注释说明「思考链**不计入** `completion_tokens`」，并将 `reasoning_tokens` 单独写入 `u["reasoning_tokens"]`；`server.go:388`、`419`、`424-429` 调用 `usageOf(prompt, text, res)`，仅传入 `text`，未传入 `tool_calls`。
- 抓包样本 `/home/cpf/code-inside/gemini-web2api-go/internal/app/testdata/search_raw.txt`（`185.6KB`，`46` 个 `wrb.fr` 帧）：正则 `(?i)\b\w*(?:token|usage|cache|cached|thought|prompt|candidate|billing|quota)\w*\b` 命中数为 `0`；最后一帧除 `[4]` 外仅包含 `[1]: ['c_11491533e00f1680', 'r_defb9711c336afdf']` 与 `[2]: {'44': True, '46': ['c_11491533e00f1680', ''], '52': []}`。
- 运行库 `/home/cpf/code-inside/gemini-web2api-go/data/gemini.db` 中 `kv[runtime_config]` 非敏感开关：`multi_turn: true`、`web_channel: false`。

## 5. 官方与外部网页缓存公开资料边界

- Google 官方 API / Cloud 文档：
  - `https://aistudio.google.com/docs/models/gemini-4-neon`（及 `https://aistudio.google.com/docs/pricing`）：Standard 档定价 `$3.00 / $15.00 / $0.15`（统一 `1M` 上下文窗口，无 `>200K` 阶梯加价；thinking tokens 按 output 价计费；仅隐式缓存）。
  - `https://aistudio.google.com/docs/caching`：Gemini 2.5 及更新模型默认开启 implicit caching，无存储费；Gemini 4 命中前缀缓存减免 95%；`2027-01-12` 起 Gemini 4 缓存写入按基础输入价 `1.25x` 计费。
  - `https://docs.cloud.google.com/gemini/platform/models/capabilities/context-caching`：implicit caching 含内存缓存（in-memory caching）与 durable caching。
  - `https://cloud.google.com/blog/products/ai-machine-learning/vertex-ai-context-caching`：Vertex AI 推理基础设施自动保留 KV states 以减少后续轮次 prefill 并降低 TTFT。
  - `https://docs.cloud.google.com/gemini/platform/models/capabilities/interactions/developer-guide`：Interactions API 通过 `previous_interaction_id` 读取服务端历史并复用缓存前缀。
  - `https://cloud.google.com/model-garden/pricing`：Gemini 4 Neon Global 为 `$3.00` 输入、`$0.15` 缓存读（区域端点 `us` / `eu` 加价 `10%`）。
- 消费级网页版 `gemini.google.com`：公开检索未见 Google 官方说明其后端 KV cache / prefix cache 实现、命中率或 TTL。网页协议逆向资料（`https://github.com/Mag1cFall/Gemini-Web2API/blob/main/docs/protocol.md`、`https://docs.asymptotelabs.ai/runtimes/gemini-web`）确认老接口 `StreamGenerate` 与新版 `geminiweb-pa.clients6.google.com/v1/processSession`（WebChannel）均面向网页 UI，不像 `generateContent` 返回 `usage_metadata.cached_content_token_count`。

## 6. 本机 `/home/cpf/.config/tokscale/custom-pricing.json` 改动与验证

仅修改 `provider_overrides` 中 `provider_id: "gemini-web-local"`、`model_id: "gemini-4-neon"`（第 `582`、`587` 行）：

```diff
       "pricing": {
-        "input_cost_per_million_tokens": 3.0,
+        "input_cost_per_million_tokens": 0.36,
         "output_cost_per_million_tokens": 15.0,
         "cache_read_input_token_cost_per_million_tokens": 0.15
       },
       "source": "https://models.dev/providers/google",
-      "notes": "Google gemini-4-neon reference pricing for the gemini-web-local channel"
+      "notes": "Google gemini-4-neon effective input shadow rate for gemini-web-local (0.36 = 0.073*3.0 + 0.927*0.15, assuming 92.7% cache hit rate observed on aistudio-local and antigravity-cli/google; gemini-web2api-go estimates full prompt with tiktoken and always reports cacheRead=0; tool_calls and reasoning_tokens are also excluded from output)"
```

改后验证（2026-12-21）：
- `python3 -m json.tool /home/cpf/.config/tokscale/custom-pricing.json >/dev/null`：`JSON OK`。
- `tokscale pricing validate-overrides --json --no-spinner`：`valid: true`、`count: 77`、`diagnostics: []`。
- `tokscale pricing gemini-4-neon --billing-provider gemini-web-local --offline --json --no-spinner`：`inputCostPerToken: 3.6e-7`、`source: "Custom"`、`submissionSafe: true`。
- `tokscale models --offline --json --no-spinner --group-by client,provider,model`（实时新增 `2` 条新消息，`gemini-web-local` 为 `1770` 条、`223730717` input、`672979` output）：`omp / gemini-web-local / gemini-4-neon` 为 `$90.6377`（与 `0.36 / 15` 精确计算差值 `$0.000000`；同批按 `3.0` 计会是 `$681.29`），全部 `7` 条 `gemini-4-neon` 总费用为 `$423.3086`（同批按旧价计会是 `$1013.96`，减少 `$590.65`）。

未核查项：
- `/home/cpf/code-inside/aistudio2api/aistudio2api` 为编译二进制，未反编译核查 `usageMetadata` 透传逻辑。
- `/home/cpf/code-inside/copilot-api` 中 `usage.aiu` 生成代码未展开阅读。
- 未在线抓包登录态 `gemini-4-neon` 的 `StreamGenerate` 或新版 `processSession` 响应体，未执行 `multi_turn` 与新会话的 TTFT 对比。
