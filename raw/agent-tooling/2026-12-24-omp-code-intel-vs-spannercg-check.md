# 本机 OMP 代码理解与省 Token 组件配置核查（2026-12-24）

> Source: 本仓库 omp/agent/mcp.json、omp/agent/config.yml、/home/cpf/.claude/RTK.md 及当前会话 OMP 工具声明
> Collected: 2026-12-24
> Published: Unknown

## 本机配置核查摘要

1. `omp/agent/mcp.json` 已启用的相关 MCP server：
   - `codegraph`：`{"type": "stdio", "command": "codegraph", "args": ["serve", "--mcp"]}`（无 `enabled: false`）。
   - `graphify`：`{"type": "stdio", "command": "/home/cpf/.local/bin/graphify-mcp"}`（无 `enabled: false`）。
   - `headroom`：`{"type": "http", "url": "http://127.0.0.1:8788/mcp"}`（无 `enabled: false`）。

2. `omp/agent/config.yml` `extensions:` 列表包含 `/home/cpf/.omp/.pi/extensions/rtk.ts`。

3. `/home/cpf/.claude/RTK.md` 摘要：
   - RTK（Rust Token Killer）作为 CLI 代理通过 hook 生效（例如把 `git status` 改写为 `rtk git status`），用于压缩命令行输出并统计节省量（`rtk gain`、`rtk discover`、`rtk proxy <cmd>`）。

4. OMP 会话内建工具能力（出自本会话函数/命令声明）：
   - `lsp`：连接语言服务器执行 `diagnostics`、`definition`、`references`、`hover`、`symbols`、`rename`、`rename_file`、`code_actions`、`type_definition`、`implementation`，直接面向当前工作区文件。
   - `eval`：持久化 Python / Bun JS 内核，并在全局命名空间预置 `codegraph`、`graphify`、`headroom` 及 `read` / `sh`，可在内核内筛选、切片或聚合结果后再输出摘要。
   - `find`：按行为描述定位未知文件与行区间。
