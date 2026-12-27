# AWS Quick 模型版本谱系与本机路由对照原始记录（2026-12-27）

> Source: 本会话 2026-12-27 内的本机账本、源码与 git 历史直读，以及 AWS 官方公告直读；仅收录工具输出可核实的条目。
> Collected: 2026-12-27
> Published: Unknown

## 本机账本路由（usage-ledger.json 直读）

- `quick-balanced` 最近 30 条请求路由为 `claude-sonnet-5`。
- `quick-smart`、`quick-opus55` 的汇总桶路由为 `claude-sonnet-5`。
- `quick-fast` 汇总桶路由为 `claude-haiku-5-5`。
- `quick-advanced` 无路由记录。

## 网关模型目录（src/services/model-catalog.ts 直读）

- `quick-fast`：`thinkingEffort: "off"`；description 写明 dynamically routed，historically Haiku-class。
- `quick-balanced`：`thinkingEffort: "off"`，支持 effort 参数（off / low / medium / high / max）。
- `quick-smart`：`thinkingEffort: "off"`，支持 effort 参数。
- `quick-smart-think`：`thinkingEffort: "high"`。

## kuk-888/aws-quick2api README 历史表述（git show 直读）

- commit `81dbb21`（2026-12-09）README 表格：`quick-balanced` 的底层模型列为 `claude-sonnet-5-5`，标注为「主力推荐」；`quick-smart` 列为 `claude-sonnet-5`（试用号默认）/ `opus-5-5`（视订阅）。
- commit `40d8699`（2026-12-18，v0.1.44）README：去掉「Sonnet 5.5 与实验性 Opus 5.5 任务流通道」字样，改为底层模型由服务端动态路由。

## kuk-888/aws-quick2api issue #33（2026-12-18 维护者回复，直读）

- 原文要点：今天 AWS Quick 上游路由策略调整，多数档位切到 `claude-sonnet-5`。

## AWS 官方公告（2026-12-21，直读）

- 公告标题：Claude Opus 5.6 与 Sonnet 5.6 上线 Amazon Bedrock 与 Claude Platform on AWS。
- 公告未提及 AWS Quick 的模型接入。

## 未在本原始记录中核实的条目

- 各模型的正式发布日期、跨厂商基准分数，均来自早先的轻量检索对话，未在本会话工具输出中留存原始链接，因此不写入本原始记录，也不写入 wiki。
