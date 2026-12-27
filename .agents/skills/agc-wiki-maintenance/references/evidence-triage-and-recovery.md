# AGC Wiki — 断言修正、Suspect 分诊与折叠输出恢复

本文件仅保留 `AGENTS.md` 与 `skill://karpathy-llm-wiki` 之外的增量规则（均仅限 AGC 仓库，不外推到其他 wiki 仓库）。

## 1. 已证伪断言四分法与观察标记

| 情况 | 处理 |
|---|---|
| 新证据或新版本推翻曾有依据的旧断言 | 保留原句，紧随 `> **Status: Outdated** (YYYY-MM-DD)` 块；新证据另存新 raw |
| 独立来源冲突且未定案 | 保留原句，加 `> **Status: Disputed**` 块，明确双方证据 |
| 文章概括不符自己关联的 raw | 就地改文章，不加 Status 块（原概括从未获得该 raw 支撑） |
| raw 抄录、事实或归纳有可核对错误 | 直接更正原 raw（含已提交文件），保留来源、归因、原意与未受影响元数据，并同步受影响文章；**不得借此往旧 raw 追加后续新研究** |

- 区分本机观察标记与来源数评级：`[RUN]`（本机实跑并记录输出）、`[OBS]`（运行中直接观察）、`[UNVERIFIED]`（未测）不是独立来源数评级，不可与 `[verified]`/`[likely]` 混用。
- 修正断言时同步更新正文、结论摘要及同一机制的全部表述，保持文章 `Updated`、`index.md` 日期与新增 `log.md` 日期一致。

## 2. `check_evidence.py` 可见性与语义盲区分诊

硬失败仅为 **Evidence errors** 和 **Unreferenced raw files**；不强求 0 suspects，但每条 suspect 须逐项分诊，不能自动放行，也不能只看 EXIT=0 就宣称语义正确。

核对当前 `tools/wiki-check/check_evidence.py` 的 `source_content`、`parse_document`、`extract_candidates`（源码改动时以现行实现为准）：

| raw 中位置 | 已知检查器可见性 |
|---|---|
| H1 标题 | 存为 title，不进 source body |
| fenced code block | 解析时跳过，不进 source body |
| Source / Collected / Published metadata | 被剥离，不进 source body |
| 正文散文 | 进入 source body，仍需核对字面匹配逻辑 |

分诊动作：
1. **值仅在不可见区**：人工核对原文，记为可见性盲区；确需增加可见证据时另存新 raw（不往旧 raw 回填）。新 raw 可在正文散文摘录关键 literal 并注明出处，但不算第二个独立来源。
2. **值在正文仍报 suspect**：核对当前匹配规则（多点版本号常见假阳性），保留真实精度并记录依据。
3. **无可靠来源或概括偏离 raw**：修正文章、去无据精度或收窄适用范围；不得把无据值挪进 `Status` 块或 metadata 豁免区绕检。
4. **语义盲区**：字面值存在不证明概括方向/范围正确（例如 raw 列了 3 种信号，文章写成“只检测 1 种”仍能过字面检查）；修改后须人工回读 raw 核对。
5. 完整校验与空白检查保留真实退出码（不经管道吞退出码）：
   ```bash
   python3 tools/wiki-check/check_evidence.py .
   rc=$?; printf 'EVIDENCE_EXIT=%s\n' "$rc"
   git diff --check
   rc=$?; printf 'DIFFCHECK=%s\n' "$rc"; test "$rc" -eq 0
   ```

## 3. 折叠（shaken/elided）工具输出的逐字恢复

需要精确数字、版本、引文或不可复现工具结果，而上下文只剩折叠摘要时，**绝不用摘要、记忆或重跑新结果冒充原始输出**：

1. 使用工具输出明确给出的 recover 引用及 region/range 读取原始片段（URI 与参数以当前工具说明为准，不猜旧路径）；再次截断则缩小范围。
2. 遇到 `### region <N> (...)` 结构日志时按完整分隔行切块并排除存储说明；JSON 字符串 payload 须先完整解析并 JSON-unescape 还原 markdown；按实际 key 去重，同一输出的 send/wait 副本不算两份独立证据。
3. 截断或不完整 JSON 先恢复剩余原文，不宽松拼接补字；恢复不了的事实标未核实，不写入已核实 raw/wiki。
4. 写入 `raw/` 前先脱敏并只留必要摘录；子代理报告须标注采集者、工具与来源标签，不能升级为已直读的一手来源；不用自制总结表格冒充来源原文。
