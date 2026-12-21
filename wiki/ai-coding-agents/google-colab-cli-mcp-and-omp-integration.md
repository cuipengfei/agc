# Google Colab 无头 CLI 与 MCP 接入 OMP：4-scope ADC、运行时规格与计费防漏

> Sources: 本机安装与实测（`google-colab-cli` v0.8.1、`gcloud` ADC、`https://colaboratory.googleapis.com/mcp`、`colab-operator` skill）, 2026-12-21
> Raw: [Google Colab CLI（0.8.1）、4-scope ADC 与 OMP 接入实测记录](../../raw/ai-coding-agents/2026-12-21-google-colab-cli-adc-mcp-and-omp-setup.md)
> Updated: 2026-12-21

## Overview

在 Google AI Pro（`SUBSCRIPTION_TIER_PRO`、余额 `200.00 compute units`）订阅下，经 `google-colab-cli v0.8.1` 加 4-scope `gcloud` ADC 即可在 WSL2 无头调起 Colab GPU/TPU 运行时并供 OMP 使用。本机采用 CLI 加官方技能 `colab-operator` 方案，未把 `https://colaboratory.googleapis.com/mcp` 直接配入 `/home/cpf/.omp/agent/mcp.json`，原因是 OMP 19.8.6 HTTP MCP `headers` 不支持 `!cmd` 动态刷新约 3600 秒过期的 ADC token，且 Google OIDC 的 `registration_endpoint` 为 `None`。

## 4-scope ADC 认证链与常见 403 根因

- **安装位置与追踪**：`uv tool list` 显示 `google-colab-cli v0.8.1`，入口为 `/home/cpf/.local/bin/colab`，AGC 仓库由 `uv/tools/google-colab-cli/uv-receipt.toml` 追踪。
- **必备 ADC 配置**：`/home/cpf/.config/gcloud/application_default_credentials.json`（权限 `0o600`，`type: authorized_user`）须同时包含 4 个 scope：`openid`、`email`、`https://www.googleapis.com/auth/cloud-platform`、`https://www.googleapis.com/auth/colaboratory`，且在 GCP 项目 `nierdaye-mfswts` 启用 `colaboratory.googleapis.com` 并设定 `quota_project_id: nierdaye-mfswts`。
- **两类 HTTP `403` 陷阱**：
  1. 常规 `gcloud auth print-access-token` 不含 `https://www.googleapis.com/auth/colaboratory`，请求 Colab API 会报 HTTP `403` `ACCESS_TOKEN_SCOPE_INSUFFICIENT`。
  2. 以 ADC 请求 `https://colaboratory.googleapis.com/mcp` 若缺少 `x-goog-user-project` 或未启用 `colaboratory.googleapis.com`，同样返回 HTTP `403`。

## 额度、可用运行时规格与 T4 冒烟（2026-12-21）

- **额度与连通性**：`colab --auth adc test-public-api` 的 Public API 与 Tunnel API 均通过；`colab --auth adc usage` 返回 `Current balance: 200.00 compute units`、`Usage rate: 0.00/hr`、`Active assignments: 0`；`colab --auth adc sessions` 返回 `[colab] No active sessions found on server.`。
- **Colab MCP 探活（10/11 运行时规格可用）**：`get_subscription`、`list_runtime_specs`、`list_runtimes` 均返回 HTTP `200`，档位为 `SUBSCRIPTION_TIER_PRO`：
  - 可用：CPU `STANDARD`/`HIGHMEM`；GPU `T4`（`STANDARD`/`HIGHMEM`）、`L4`（`STANDARD`）、`G4`（`STANDARD`）、`A100`（`STANDARD`/`HIGHMEM`）；TPU `V5E1`（`STANDARD`）、`V6E1`（`STANDARD`）。
  - 不可用：GPU `H100`（`STANDARD`）。
- **T4 GPU 冒烟**：`colab --auth adc run --gpu T4` 运行约 11 秒，返回 `Tesla T4, 15360 MiB, 580.82.07` 后自动关停，复查余额仍为 `200.00 compute units`，活跃会话 0。

## 计费防漏与 CLI 使用边界

- **停止计费的正确入口**：在 Colab MCP 中，`delete_session` 仅关闭 Jupyter 内核、运行时继续计费；必须调用 `delete_runtime` 才停止计费。`colab --auth adc run` 在脚本退出或报错时自动回收 VM，适合一次性任务。
- **CLI 参数注意点**：`colab`（`0.8.1`）无全局默认 auth 配置键，每次子命令前均须显式传 `--auth adc`；`colab --version` 不受支持（返回 `rc=2`，`No such option: --version`）。

## OMP 选型：CLI + `colab-operator` Skill（不挂 HTTP MCP）

- **排除直挂 HTTP MCP**：OMP 19.8.6 HTTP MCP `headers` 无法通过 `!cmd` 动态刷新 ADC token（约 3600 秒过期）；而 Google OIDC（`https://accounts.google.com/.well-known/openid-configuration`）的 `registration_endpoint` 为 `None`，走原生 MCP OAuth 需自建桌面 OAuth 客户端并在 `mcp.json` 存放 `clientSecret`。
- **当前接入**：全局安装官方技能 `colab-operator`（`googlecolab/google-colab-cli`，commit `8ba63ff1702dc15a7ac47bf68d187ca826f1d9b7`，路径 `/home/cpf/.agents/skills/colab-operator/SKILL.md`），新开 `omp -p` 可自动发现读取。

## See Also

- [Google AI Pro 权益的 Coding Agent 集成与通用 LLM Provider 边界](google-ai-pro-agent-integration-and-llm-provider-boundaries.md)
- [Google AI 套餐权益目录：Pro 相对免费与 Plus 解锁什么](google-ai-pro-plan-benefits.md)
