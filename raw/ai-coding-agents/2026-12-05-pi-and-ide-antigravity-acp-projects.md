# Pi 与 IDE 侧 Antigravity ACP 适配项目摘录

> Source: GitHub REST API 仓库元数据（2026-12-04 快照）；`jiridanek/agy-acp` README.md 直读（2026-12-04）；Pi Packages 目录页（`https://pi.dev/packages?name=antigravity`、`https://pi.dev/packages/@estebanforge/pi-antigravity-bridge`）与 `packages.ecosyste.ms` 检索摘录，2026-12-04 采集
> Collected: 2026-12-05
> Published: 2026-12-04

## 1. `zacbemis/pi-antigravity-acp-provider`（Pi 社区扩展）

- 仓库：`https://github.com/zacbemis/pi-antigravity-acp-provider`
- 指标（2026-12-04）：GitHub Stars 134；Pi 包目录显示月下载约 4,552；12 月 4 日仍有更新；MIT 许可，是 `SenCha930511/omp-antigravity-acp-provider` 的上游衍生来源。
- 机制要点：
  - 使用官方 ACP v1 协议，支持经 Ed25519 校验下载 `agy_acp_server.par` 运行时。
  - 通过本地回环 MCP 桥将 Pi 侧工具暴露给 ACP，由 Pi 驱动外部 agent 循环。
  - 支持 `default` / `auto-edit` / `yolo` 三种权限模式与跨重启会话恢复。

## 2. `@estebanforge/pi-antigravity-bridge`（Pi 社区扩展）

- 包页：`https://pi.dev/packages/@estebanforge/pi-antigravity-bridge`（`https://packages.ecosyste.ms/registries/npmjs.org/packages/@estebanforge%2Fpi-antigravity-bridge`）
- 指标（2026-12-04）：未查到对应 GitHub 仓库实时星标；npm / Pi 包目录显示月下载约 10.6k–11.7k；12 月 3–4 日有更新。
- 机制要点：
  - 支持官方 ACP server 或 `agy` `stream-json` 双后端，在 Pi 侧执行工具与控制循环。

## 3. `jiridanek/agy-acp`（JetBrains / Zed Python ACP 适配器）

- 仓库：`https://github.com/jiridanek/agy-acp`
- 指标（2026-12-04）：GitHub Stars 0。
- 定位与背景（README 原文摘录）：
  - 封装 Google 官方 Antigravity SDK（`pip install google-antigravity`），通过 stdio 上的 ACP JSON-RPC 协议（`python hellp.py`）作为 coding agent 运行于 JetBrains IDEs（配置路径 `~/.jetbrains/acp.json`）与 Zed。
- 条款与认证边界（README 原文）：
  > **API key, not Antigravity login.** This project uses a Gemini API key (from AI Studio or Vertex). Using third-party software with an Antigravity account violates Google's TOS and may result in account termination.
- 运行前提：
  - macOS（Linux 大概率可用；不支持 Windows，因技能发现依赖 symlink）。
  - Python 3.14+、`uv` 包管理器、`GEMINI_API_KEY` 环境变量（来自 AI Studio 或 Vertex，完全不使用 Antigravity 订阅 OAuth）。

## 4. 证据边界

`jiridanek/agy-acp` 的机制与条款声明来自 2026-12-04 README 原文直读；`zacbemis/pi-antigravity-acp-provider` 与 `@estebanforge/pi-antigravity-bridge` 的星标、下载量与机制来自 GitHub API、Pi 包目录及公开检索摘要，未在本机安装运行上述三个项目。
