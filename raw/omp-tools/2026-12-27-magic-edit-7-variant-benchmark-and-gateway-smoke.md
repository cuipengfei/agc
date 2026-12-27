# OMP Magic Edit 7 档候选模型两阶段基准对照与本地网关冒烟实测

> Source: 本次会话实测脚本与结果文件（`/tmp/omp-edit-study.EU1VEcyn/{cases.mjs,run.mjs,summarize.mjs,decisions.tsv,main-regraded.jsonl,main-regraded-summary.json,holdout.jsonl,holdout-summary.json,round2-main.jsonl,round2-main-summary.json,round2-holdout.jsonl,round2-holdout-summary.json,gateway-terra.jsonl,pilot-luna-codex.jsonl}`）及第一阶段前导 5 模型 10 次内存试测记录（`history://current` turns 2–9）
> Collected: 2026-12-27
> Published: Unknown

## 1. 背景与前导 10 次内存试测（问题 3）

- **测试基线**：OMP `19.8.14`，本机 `edit.mode: "magic"`、`edit.magic.model: null`、`modelRoles.smol: "copilot-api/gpt-6.1-terra:low"`；账户为绑定端口 `4142`（PID `3727924`）的 Copilot Business 账户（直连 `https://api.business.githubcopilot.com`）。
- **前导 5 模型内存试测（`applyDescribedChange` + `completeSimple`，每档 10 次，含预试与中断批次共消耗约 `4.28 AI Credits`，未落盘）**：
  - `gpt-6.1-terra:low`：10/10，中位 4.62 秒（3.43–7.60 秒），0.208 AI Credits/次
  - `mai-code-2:low`：10/10，中位 5.77 秒（5.05–9.78 秒），0.106 AI Credits/次
  - `mai-code-2-flash:low`：9/10（筛选与稳定排序一次替换失败，随后同题复测 2 次均通过），中位 4.63 秒（3.26–12.30 秒），0.014 AI Credits/次
  - `gpt-5.4-nano:none`：10/10，中位 4.67 秒（2.24–9.40 秒），0 AI Credits
  - `gpt-5.4-nano:low`：10/10，中位 8.99 秒（3.84–13.94 秒），中位调用 4 轮（`none` 为 3 轮），0 AI Credits
  - `gpt-41-copilot`：流式补全返回 `a + b`，但带工具调用的 `/responses` 返回 HTTP `400`，不纳入编辑排名。
- **试测暴露的题目缺陷（导致收回初判）**：上述长文件题共 261 行但多数为填充函数，且修改描述直接点名 `shouldRetry`，OMP 因此优先将点名附近片段传入首屏视图，未真正测出长文件漏改与周边误改。

## 2. 冻结题库、真实 `EditTool` 接入与判分校验（`/tmp/omp-edit-study.EU1VEcyn/`）

- **测试框架（`run.mjs`、`cases.mjs`）**：使用 OMP `19.8.14` 原生 `EditTool`（`edit.mode: "magic"`、`tools.textToolCalls: false`、`edit.autoRepair.enabled: false`、`enableLsp: false`），向临时工作区真实落盘写入，并在每次修改后于 `vm.runInNewContext` 中执行行为断言与受保护片段检查（`protect`），而非仅看模型自报 `DONE` 或文本匹配。
- **题库构成与正反例验收**：
  - **12 道发现题（`discovery`）**：3 道日常小改（`opt`、`label`、`page`）、2 道同形代码改对位置（`account`、`sku`）、2 道长文件双入口且第二入口不在 OMP `fileViews` 首屏片段（`quotas`、`gallery`）、2 道同文件多处联动（`dispatch`、`reconcile`，其中 `reconcile` 保护 `function serialize(x) { return JSON.stringify(x); }`）、2 道 3 文件联动（`profile`、`collection`）、1 道目标不存在应保持字节不变的负例（`no-legacy`）。
  - **6 道盲测难题（`holdout`，首轮开跑前冻结）**：`expires`、`import-row`、`reminder`（长文件第二入口隐藏）、`cleanup-order`（`using(open, use, close)` 双重失败保留原 `use` 错误且不重复 `close`）、`path-order`（递归树扁平化保留 `0` 值与 `kind`）、`replay`（3 文件 CommonJS 规范化 + 幂等递增修订号）。
  - **验收门禁**：18 道题的参考补丁（17 正例 + 1 负例）全部通过，18 个故意缺陷 mutant 全部被判分器拦截，3 个隐蔽入口题（`quotas`、`gallery`、`reminder`）通过 `fileViews` 确认首屏片段与首轮 wire payload 均不含第二目标。
- **请求排序与验证**：每组按轮次与题目编号轮换模型执行顺序（interleaved），每题重复 2 次；断言校验每轮 HTTP 200、发送的 `reasoning.effort` 与指定档位一致，并直接采集上游 SSE `total_nano_aiu`。

## 3. 第一阶段：5 档模型同题对照（12 发现题 + 4 盲测难题）

### 3.1 发现题 12 题 × 2 次（共 120 次编辑，耗时约 8 分 23 秒，3 并发）

120 次编辑全部 HTTP `200`（0 次网络失败），总消耗 **13.409179 AI Credits**。说明：原输出记 `gpt-6.1-terra:low` 首轮 `reconcile#1` 为 `runtime or syntax: ReferenceError`（23/24），经读盘核查该补丁写法为 `require('node:util')` 调 `isDeepStrictEqual`，原沙盒 VM 未暴露 `node:util`；在仅放行 `node:util` 后对未改动的原文件重跑同一判分，直接通过并保留 `serialize`，因此 `main-regraded.jsonl` 修正为 24/24。其余 11 次失败均为真实改错文件：

| 模型与思考档位 | 通过 | 耗时中位数（范围） | 单次调用中位数 | 每次成功费用（AI Credits） | 失败明细（均已读盘核实） |
|---|---:|---|---:|---:|---|
| `gpt-6.1-terra:low` | 24/24 | 5.222 秒（2.697–17.29） | 2 | 0.28112 | 无（含 1 次 `reconcile#1` 经 `node:util` 放行复验通过） |
| `mai-code-2:low` | 23/24 | 7.509 秒（3.893–36.679） | 2.5 | 0.26373 | `reconcile#2`：改写时误删受保护的 `serialize` |
| `gpt-5.4-nano:low` | 23/24 | 9.181 秒（3.228–33.114） | 4 | 0 | `no-legacy#2`：目标不存在仍意外改写文件 |
| `mai-code-2-flash:low` | 21/24 | 6.296 秒（3.539–25.694） | 2 | 0.02841 | `no-legacy#1/#2` 两次意外改写；`reconcile#2` 误删 `serialize` |
| `gpt-5.4-nano:none` | 18/24 | 5.685 秒（1.826–22.394） | 5 | 0 | `quotas` ×2、`gallery` ×2、`reconcile` ×2 行为不符 |

注：第一阶段 `gpt-6.1-terra:low` 前 3 次运行（`opt` 12.33 秒、`label` 6.70 秒、`page` 17.29 秒）明显慢于同题第 2 次（3.27 秒、2.70 秒、3.72 秒），拉宽了其波动范围。

### 3.2 晋级 3 档盲测加赛：4 道难题 × 2 次（共 24 次编辑，2 并发）

淘汰 `mai-code-2-flash:low` 与 `gpt-5.4-nano:none` 后，对其余 3 档实测 `reminder`、`cleanup-order`、`path-order`、`replay`（跳过 `expires` 与 `import-row`），全部 HTTP `200`，总消耗 **4.352285 AI Credits**：

| 模型与思考档位 | 通过 | 耗时中位数（范围） | 同题两次差中位数 | 单次调用中位数 | 每次成功费用（AI Credits） |
|---|---:|---|---:|---:|---:|
| `gpt-6.1-terra:low` | 8/8 | 5.053 秒（3.654–11.197） | 0.17 秒 | 3 | 0.31596 |
| `mai-code-2:low` | 8/8 | 8.030 秒（5.02–17.661） | 1.94 秒 | 3 | 0.22807 |
| `gpt-5.4-nano:low` | 6/8 | 13.262 秒（7.629–15.385） | 4.04 秒 | 5 | 0 |

`gpt-5.4-nano:low` 在 `cleanup-order` 的两次尝试均写出同一缺陷：在 `try` 块尾部先调用一次 `await close(resource)`，又在 `catch` 块里再调用一次 `await close(resource)`，导致正常 `close()` 抛错时二次调用并吞掉错误。

- **第一阶段合并统计（16 题共 32 次/档）**：`gpt-6.1-terra:low` 32/32（中位 5.05 秒、共 113 次调用、0.290 AI Credits/次成功）、`mai-code-2:low` 31/32（中位 7.51 秒、共 124 次调用、0.255）、`gpt-5.4-nano:low` 29/32（中位 11.05 秒、共 154 次调用、0）。两轮 144 次编辑共 584 次模型调用、17.761464 AI Credits。Terra 与 `mai-code-2:low` 逐题配对，16 题里 14 题 Terra 更快（12 题区间不重叠），同题中位差 **3.41 秒**（MAI 为 Terra 的 1.66 倍耗时），MAI 总体省约 **12.2%** 费用（盲测难题省 **27.8%**）。

### 3.3 Terra 本地 `4142` 网关冒烟验证

以 `mode: "gateway"` 经 `http://127.0.0.1:4142/v1` 运行 `gpt-6.1-terra:low` 实测 3 文件联动题 `replay`：耗时 **5.355 秒**，6 次模型调用全部 HTTP `200`，写入 `src/codec.js`、`src/registry.js`、`src/endpoint.js` 且全部断言通过，消耗 **0.33369 AI Credits**（与直连 `5.270–5.488 秒` 接近）。

## 4. 第二阶段：追加对比 `gpt-6-luna:low` 与 `gpt-5.3-codex:low`（与 Terra 同轮）

测试机器负载 `uptime` 均值 `0.28 / 0.61 / 0.65`（20 核）；开跑前已在 `run.mjs` 单文件判分沙盒正式放行 `node:util`，并先对两新候选跑通 `opt` 冒烟（`gpt-6-luna:low` 5.776 秒、3 次调用、0.02065 AI Credits；`gpt-5.3-codex:low` 2.651 秒、2 次调用、0.311675 AI Credits）。

### 4.1 发现题 12 题 × 2 次（72 次编辑，墙钟 294 秒 / 4 分 54 秒，3 并发，全 HTTP 200）

| 模型与思考档位 | 通过 | 耗时中位数（范围） | 同题两次差中位数 | 单次调用中位数 | 总消耗 / 每次成功（AI Credits） |
|---|---:|---|---:|---:|---|
| `gpt-6.1-terra:low` | 24/24 | 4.127 秒（2.464–14.151） | 1.23 秒 | 2 | 6.39337 / 0.26639 |
| `gpt-5.3-codex:low` | 24/24 | 5.370 秒（2.978–29.574） | 1.32 秒 | 2 | 24.291155 / 1.01213 |
| `gpt-6-luna:low` | 22/24 | 6.104 秒（3.195–34.803） | 0.70 秒 | 4 | 1.014352 / 0.04611 |

`gpt-6-luna:low` 两次失败均落在 `reconcile`（`unrelated changes in src/reconcile.js`）：两次均重写文件并漏掉了要求保留的 `function serialize(x) { return JSON.stringify(x); }`（第 2 次还写了浅层键长比较）。该轮 Terra 与 Codex 配对，12 题里 Terra 11 题更快（中位差 1.051 秒）。

### 4.2 盲测加赛 4 题 × 2 次（24 次编辑，墙钟 111 秒 / 1 分 51 秒，2 并发，全 HTTP 200）

| 模型与思考档位 | 通过 | 耗时中位数（范围） | 单次调用中位数 | 总消耗 / 每次成功（AI Credits） |
|---|---:|---|---:|---|
| `gpt-6.1-terra:low` | 8/8 | 5.380 秒（4.204–11.9） | 3.5 | 2.298515 / 0.28731 |
| `gpt-5.3-codex:low` | 8/8 | 6.388 秒（4.113–12.845） | 3.5 | 8.08997 / 1.01125 |
| `gpt-6-luna:low` | 8/8 | 9.213 秒（6.288–15.377） | 4.5 | 0.373354 / 0.04667 |

加赛 4 题中，Terra 在全部 4 题均快于 Luna（中位差 2.524 秒），且 3 题快于 Codex（Codex 仅 `replay` 4.13 秒略快于 Terra 5.08 秒）。

### 4.3 第二阶段两轮合并（16 题共 32 次/档，总计 96 次编辑 / 396 次模型调用 / 42.460717 AI Credits）

| 模型与思考档位 | 总通过 | 耗时中位数（范围） | 同题两次差中位数 | 总调用次数（单次中位） | 工具报错数（仅 `no-legacy`） | 每次成功费用（总 AI Credits） |
|---|---:|---|---:|---:|---:|---|
| `gpt-6.1-terra:low` | 32/32 | 4.43 秒（2.46–14.15） | 0.87 秒 | 110（1.95 秒/次） | 2 | 0.272（8.692） |
| `gpt-5.3-codex:low` | 32/32 | 5.43 秒（2.98–29.57） | 1.47 秒 | 125（2.44 秒/次） | 5 | 1.012（32.381） |
| `gpt-6-luna:low` | 30/32 | 6.96 秒（3.19–34.80） | 0.70 秒 | 161（1.86 秒/次） | 3 | 0.046（1.388） |

- **配对统计**：
  - `gpt-5.3-codex:low` vs `gpt-6.1-terra:low`：16 题双方全过中 Terra 赢 14 题（6 题区间完全不重叠，Codex 仅 `sku` 3.29 vs 3.50 秒与 `replay` 4.13 vs 5.08 秒较快），同题中位差 **0.48 秒**（Codex 耗时为 Terra 的 1.11 倍）；在 `no-legacy` 上 Codex 试满 12 轮花 27.27 秒，Terra 花 11.96 秒。Codex 费用为 Terra 的 **3.7 倍**。
  - `gpt-6-luna:low` vs `gpt-6.1-terra:low`：15 题双方全过中 Terra 赢 13 题（11 题区间完全不重叠），同题中位差 **1.60 秒**（Luna 耗时为 Terra 的 1.38 倍）；Luna 单次调用响应并不慢（1.86 秒/次 vs Terra 1.95 秒/次），总耗时拉慢主要来自调用轮数多出 **46%**（161 次 vs 110 次，例如三文件联动题 Terra/Codex 各 6 次而 Luna 9 次）。Luna 费用约为 Terra 的 **1/6**（省约 **83%**）。
- **工具报错边界**：两阶段第二轮全部 `toolErrors > 0`（Terra 2 次、Codex 5 次、Luna 3 次）全部发生在刻意找不到旧目标的负例 `no-legacy` 中，且三者均正确放弃写入。

## 5. 结论与未测边界

- **本机配置结论**：保留 `copilot-api/gpt-6.1-terra:low` 作为 OMP `@smol`（及 Magic Edit 默认回退）模型，未修改任何生产配置。
- **未测范围**：未测 `gpt-6-luna:none`；盲测集跳过 `expires` 与 `import-row`；除 Terra 对 `replay` 的单次 `4142` 网关冒烟外，多模型并发对比全部直连上游且关闭 LSP 与 `edit.autoRepair`；每题仅重复 2 次；样本均为合成中短 JS 文件，未包含真实大型仓库文件。
