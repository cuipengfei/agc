# SpannerCG：谷歌云代码图谱工具与 OMP 适用边界

> Sources: 公众号「开发资讯」整理稿（转述 Google Cloud 2026-12-19 博客与 SpannerCG 仓库）, 2026-12-21; 本机 OMP 配置与 RTK 核查, 2026-12-24; CodeGraph README 与核心源码摘录, 2026-10-27
> Raw: [谷歌开源 SpannerCG：别让 AI 瞎 grep 了，Token 最多省 50%](../../raw/agent-tooling/2026-12-21-kaifazixun-spannercg-wechat.md); [本机 OMP 代码理解与省 Token 组件配置核查](../../raw/agent-tooling/2026-12-24-omp-code-intel-vs-spannercg-check.md); [CodeGraph README 与核心源码摘录](../../raw/agent-tooling/2026-10-27-codegraph-readme-and-source-excerpts.md)
> Updated: 2026-12-24

## Overview

SpannerCG（`cloudspannerecosystem/spannercg`，MIT 许可证，2026-12-19 发布）是谷歌云开源的代码图谱与 MCP 检索工具，旨在减少编码 Agent 在大型仓库中多轮运行 `grep` 与读取全文件的开销。在本机以 OMP 为主、已启用 `codegraph`、`graphify`、`headroom`、`rtk.ts` 以及内建 `lsp` 和 `eval` 的单机工作流中，SpannerCG 的核心能力已被更轻的本地组件覆盖，不建议引入。

## 四层结构与核心能力

按「开发资讯」整理稿对 Google Cloud 官方博客与仓库的转述，SpannerCG 由四层组成：

1. **代码解析与建图索引层**：通过 Node.js 22.16+ CLI（`@google-cloud/spannercg`）提取代码符号与 12 类结构关系边（`contains`、`calls`、`imports`、`exports`、`extends`、`implements`、`references`、`type_of`、`returns`、`instantiates`、`overrides`、`decorates`）。开箱覆盖 TypeScript/JavaScript、Python、Java、Kotlin、C#、Go、Rust、Ruby、C/C++，并对 Swift、Dart、COBOL、Solidity 提供 best-effort 解析；支持通过 `--scip` 传入预生成的 SCIP 索引获取编译器级引用精度。
2. **图谱存储与 GQL 查询层**：图谱写入 Spanner，使用 Spanner Graph 与 ISO GQL 执行模式匹配和多跳遍历，一次返回上下游调用链、影响面（Blast Radius）及精准代码片段。
3. **MCP 协议服务层**：以独立 MCP Server 暴露 `spannercg_explore` 等工具，不绑定单一编辑器。
4. **Agent 接入层**：直接提供 Claude Code、Google Antigravity、OpenAI Codex 插件，其余 MCP 客户端通过 npm 包 `@google-cloud/spannercg` 接入。

## 部署模式、安全边界与官方数字口径

- **源码去向**：默认仅把结构化图谱元数据写入数据库，源码留在本地或 CI/CD；仅当传入 `--store-source` 时才连同源码一并入库，受私有 Spanner 实例的 IAM、CMEK 与数据驻留约束。
- **两类后端**：团队共享模式使用 Cloud Spanner，在 CI/CD 随提交执行 `spannercg sync` 增量同步；本地开发测试使用 Docker 版 Spanner Omni Developer Edition，官方授权限定非生产用途，单服务器不超过 4 vCPU 时免费长期运行，示例配置推荐分配 4 vCPU 与 16GB 内存。
- **收益数字来源边界**：整理稿转述 Google Cloud 2026-12-19 博客称，编码 Agent 在真实开发任务中通常将 40%–60% 的轮次和 Token 预算用于探索代码库；内部开源仓库 A/B 测试显示接入 SpannerCG 后 Token 消耗最多降低 50%、工具调用次数最多减少 65%，且节省幅度随代码库结构、语言、模型推理强度和输出上限变化。这些数字均属于官方单方博客披露，本条目未独立复测。
- **固有局限**：数十个文件的小项目维护成本大于收益；团队共享图谱会滞后于开发者本地未提交改动；Python、Ruby、JavaScript 的字符串反射、动态注入和运行时路由等隐式调用边仍存在静态盲区。

## 在本机 OMP 环境下的选型判断

对照本机 `omp/agent/mcp.json`、`omp/agent/config.yml`、`/home/cpf/.claude/RTK.md` 与 `codegraph` 一手文档，单机 OMP 工作流不需要接入 SpannerCG：

| 维度 | SpannerCG | 本机 OMP 现有组件 | 结论依据 |
|---|---|---|---|
| 终端输出压缩 | 不负责 | RTK（`rtk.ts` 扩展） | RTK 改写 `git status` 等 CLI 命令压缩输出，与代码依赖检索属不同环节 |
| 符号与调用图谱 | Spanner + ISO GQL + MCP | `codegraph`（本地 SQLite + FTS5） | `codegraph` 原生 Rust kernel 编译 20 种语言 tree-sitter 解析器（其余走 portable 引擎 fallback），加原生文件事件与 2 秒静默窗口（debounce）自动同步，无需常驻 4 vCPU / 16GB 内存容器 |
| 未提交改动与精确引用 | 依赖 `spannercg sync`，本地未提交改动滞后 | OMP 内建 `lsp` | `codegraph` 跨文件解析属词法名称匹配且无内置 LSP，OMP `lsp` 直接读工作区当前文件补齐编译器级定义与引用 |
| 批量过滤与摘要裁剪 | 靠 MCP 返回片段 | OMP `eval` + `graphify` + `headroom` | `eval` 持久化内核可在本地切片并调用 `codegraph` / `graphify`，减少全文进入对话历史 |

上述对比说明，只有当几十人以上团队面对超大单体仓或跨仓库微服务、需要由 CI/CD 统一维护集中式 SCIP 索引并跨全员共享时，SpannerCG 才比单机 `codegraph` 具备独立价值。

## 证据边界

- 本条目对 SpannerCG 的功能、数字与 CLI 描述转述自 2026 年 12 月 21 日公众号「开发资讯」文章，未直接抓取文末 Google Cloud 原博或克隆 `cloudspannerecosystem/spannercg` 仓库运行测试。
- `codegraph` 的 20 种原生语言与 2 秒 debounce 来自 `69af19ace270f2e940444d514de6dde971df12df` 提交源码与 README 摘录；MCP 指令提示中曾出现「30+ languages」「~1s」的宽泛说法，本条目以源码及 README 摘录为准。

## See Also

- [代码智能工具全景与选型](code-intelligence-tool-landscape.md) — CodeGraph、Semble、Graphify 与相邻方案的横向对比
- [codegraph 与 graphify 的分工边界](codegraph-vs-graphify.md) — 本机两个图谱 MCP 在查询形态上的分工边界
- [graphifyy 工作机制](graphify-mechanics.md) — Graphify 的两段式提取与 OMP 集成方式
