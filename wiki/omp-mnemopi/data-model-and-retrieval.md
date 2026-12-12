# Mnemopi 数据模型与 Recall/Reflect

> Sources: OMP 源码 d49918fab2; 本会话 memory_edit 实测, 2026-09-26; OMP 19.5.1 mnemopi.denseMinCosine 消费链核对, 2026-12-12
> Raw: [2026-09-21-mnemopi-data-model](../../raw/omp-mnemopi/2026-09-21-mnemopi-data-model.md); [judgeBatch await 用法](../../raw/omp-mnemopi/2026-09-26-judgebatch-await-usage.md); [2026-10-27 Mnemopi 捕获与 LLM 边界](../../raw/omp-mnemopi/2026-10-27-mnemopi-capture-and-llm-boundaries.md); [OMP 19.5.1 配置增量、TUI 可见性与 Mnemopi 阈值核查摘录](../../raw/omp-config/2026-12-12-omp-19-5-1-config-delta-and-tui-editability.md)
> Updated: 2026-12-12

Mnemopi 的记忆分为主内容表、事实表、关系表和辅助索引表。普通 `recall` 只直接消费主内容表与事实表，辅以 FTS 和 embedding 索引；`triples`、graph、memoria 系列表有独立用途。

## 记忆层级

```mermaid
flowchart TD
  wm[working_memory] -->|consolidation| em[episodic_memory]
  wm --> fx[fact extraction]
  em --> fx
  fx --> facts[facts]
  fx --> mf[memoria_facts]
  wm --> kg[KG extraction]
  em --> kg
  kg --> triples[triples]
```

`working_memory` 保存较新的持久记忆条目。`episodic_memory` 保存 consolidation 生成的事件摘要，`summary_of` 记录来源 working IDs。`facts` 和 `memoria_facts` 由同一次提取并行写入。`triples` 由 consolidation 独立提取，带时间有效期。

## 各表职责

### working_memory

保存较新的持久记忆条目。主键为 `id TEXT PRIMARY KEY`，含 `content`、`source`、`timestamp`、`session_id`、`importance`、`consolidated_at`、`scope`、`trust_tier` 等。`consolidated_at` 为 NULL 表示尚未被 consolidation 处理。

### episodic_memory

保存 consolidation 生成的事件摘要。主键为 `rowid INTEGER PRIMARY KEY AUTOINCREMENT`，另含 `id TEXT UNIQUE NOT NULL`。`summary_of` 记录来源 working memory IDs。

### facts

保存便于搜索的结构化事实，采用 `subject — predicate → object` 表示，附带 `fact_id`、`session_id`、`source_msg_id`、`confidence`、`timestamp`。

### memoria_facts

属于事实提取和版本追踪的内部数据表，不构成第三个记忆层级。它保存 `fact_type`、`key`、`value`、`context_snippet`、`message_idx`、`version_id`、`previous_value` 等。同一次提取会同时写入 `facts` 和 `memoria_facts`，前者供 recall 搜索，后者保留提取细节。

`facts` 表只读：`memory_edit` 工具对 `[facts]` 类型的记忆拒绝 `update` / `forget` / `invalidate` 三种操作，返回 `not_editable`（2026-09-26 实测）。跨会话更正一条措辞模糊的 fact 不能修改存量，只能新增一条澄清条目，靠新条内文里的作废声明压过旧条。`working_memory` 类型可编辑，不受此限制。

### triples

保存带时间有效期的知识关系，字段包括 `valid_from`、`valid_until`、`source`、`confidence`。更新同一 subject + predicate 时会关闭旧 triple 的时间区间。Memory Stats 显示的 Triples 来自 `COUNT(*) FROM triples`，可能包含已设置 `valid_until` 的历史关系。

### gists 与 graph_edges

`gists` 是 episodic graph 中的节点摘要，包含 `memory_id`、`gist`、`participants`、`location`、`emotion`、`time_range`。`graph_edges` 保存 `source → target` 的关系边，含 `edge_type` 和 `weight`。

## recall 直接读取哪些表

OMP 调用 `recallEnhanced(..., { includeFacts: true })`：

| 内容 | 主表 | 全文辅助 | 向量辅助 |
|---|---|---|---|
| working | `working_memory` | `fts_working` | `memory_embeddings` |
| episodic | `episodic_memory` | `fts_episodes` | `memory_embeddings` |
| facts | `facts` | `fts_facts` | 无 |

启用 embedding 时，`recall` 直接读取 `memory_embeddings` 的 `memory_id` 和 `embedding_json`，对 working 和 episodic 候选做向量相似度。facts 当前只走 FTS 和主表查询，没有向量检索。

## 打分如何融合（18.13.1 源码）

候选先过相关度门槛：词面相关度低于最低相关度且向量相似度低于 0.65 时直接丢弃（`recall.ts:705-733`）。

episodic 层的基底分取两式中的较大值：`dense*vecWeight + fts*ftsWeight + importance*importanceWeight` 与 `lexical*0.8`。

working 层及其它层使用 `keyword*kwShare + importance*importanceWeight + keyword²*0.08`；候选带向量信号时，该基底分再按 0.2 的份额与向量分混合。

默认权重为 `vecWeight 0.5`、`ftsWeight 0.3`、`importanceWeight 0.2`，recency 半衰期 72 小时，最终分数乘 `0.7 + 0.3 * decay`（`recall.ts:705-733`、`beam/index.ts:60-75`）。

开启意图分类后，三路权重先经 `classifyIntent` 识别结果交给 `adjustWeights` 调整（`recall.ts:953-970`）。

## 向量召回的最小余弦阈值（19.5.1 起）

OMP 19.5.1 新增 mnemopi.denseMinCosine，mnemopi/config.ts:122-123 把值原样传入 providerOptions.embeddings.denseMinCosine。pi-mnemopi/core/embeddings.ts:218-236 的 effectiveDenseMinCosine(model) 依次读取运行时 scope 的 embeddings.denseMinCosine、环境变量 MNEMOPI_DENSE_MIN_COSINE 与模型族默认；Qwen3 与 Harrier 嵌入模型默认 0.5，其余模型默认 0.65，非有限或非正值忽略，正值上限截断为 1。

该阈值作用于三处：core/polyphonic-recall.ts:340-341 的向量通道过滤、core/beam/recall.ts:1086 的纯向量候选打分下限，以及 core/beam/recall.ts:1366 的增强召回缓存键。上文的 0.65 就是旧版硬编码的模型族默认；改为可配置后，本机 text-embedding-3-small 经 http://localhost:4140/v1 提供嵌入且未设置该键，因此实际生效值仍是 0.65。这条结论来自源码分支，未做召回质量 A/B。

## reflect 直接读取哪些表

Mnemopi `reflect` 复用同一条 recall 路径：

```text
reflect query → state.recallResultsScoped() → recallEnhanced(includeFacts: true) → formatContextScoped()
```

`context` 参数追加为 `Additional context:` 部分。当前实现没有额外 LLM 综合步骤；输出开头的 `Based on recalled memories:` 只是固定文字。

## 普通 recall 不直接查询的表

| 表 | 用途 | 访问方式 |
|---|---|---|
| `memoria_facts` | 事实提取详情与版本追踪 | consolidation 内部 |
| `triples` | 带有效期的知识关系 | `mnemopi_triple_query` |
| `memoria_kg` | consolidation 提取的知识关系 | 内部数据 |
| `memoria_timelines` | 时间线提取结果 | 内部数据 |
| `gists` | episodic graph 节点摘要 | graph 查询 |
| `graph_edges` | 节点关系边 | graph 查询 |
| `consolidation_log` | consolidation 执行记录 | 状态与诊断 |
| `scratchpad` | 临时笔记 | scratchpad 工具 |

## See Also

- [Mnemopi Consolidation 生命周期](consolidation-lifecycle.md)
- [OMP Mnemopi Auto-Recall 注入机制](auto-recall-injection.md)
- [Mnemopi SQLite 损坏恢复](sqlite-corruption-recovery.md)
