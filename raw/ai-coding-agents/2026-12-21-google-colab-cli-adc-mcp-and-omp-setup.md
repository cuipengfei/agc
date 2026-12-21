# Google Colab CLI（0.8.1）、4-scope ADC 与 OMP 接入实测记录

> Source: 本机安装与实测（google-colab-cli v0.8.1、gcloud ADC、https://colaboratory.googleapis.com/mcp、colab-operator skill）
> Collected: 2026-12-21
> Published: Unknown

注：全部凭据路径仅记录权限与键名元数据，未读取或记录任何 token、client_secret 或 refresh_token 字面值。

## 1. 安装与 ADC 认证配置

- `uv tool list`：`google-colab-cli v0.8.1`，入口 `/home/cpf/.local/bin/colab`。
- AGC 追踪文件：`uv/tools/google-colab-cli/uv-receipt.toml`。
- ADC 文件：`/home/cpf/.config/gcloud/application_default_credentials.json`，权限 `0o600`，`type: authorized_user`，`quota_project_id: nierdaye-mfswts`。
- 4 个必备 scope：`openid`、`email`、`https://www.googleapis.com/auth/cloud-platform`、`https://www.googleapis.com/auth/colaboratory`。
- 已在 GCP 项目 `nierdaye-mfswts` 启用 `colaboratory.googleapis.com` 并设置 quota project。

## 2. 排障与计费语义

- 普通 `gcloud auth print-access-token` 缺少 `https://www.googleapis.com/auth/colaboratory`，调 Colab API 返回 HTTP `403` `ACCESS_TOKEN_SCOPE_INSUFFICIENT`。
- 以 ADC 调 `https://colaboratory.googleapis.com/mcp` 若缺少 `x-goog-user-project` 或未启用 `colaboratory.googleapis.com`，返回 HTTP `403`。
- `colab --auth adc` 无全局默认 auth 配置键，须在每次子命令前显式传 `--auth adc`。
- `colab --version` 不受支持（返回 `rc=2`，`No such option: --version`）。
- Colab MCP 生命周期：`delete_session` 仅关闭 Jupyter 内核、运行时继续计费；`delete_runtime` 才停止计费。`colab --auth adc run` 在脚本退出或报错时自动回收 VM。

## 3. 额度、运行时规格与 T4 GPU 冒烟（2026-12-21）

- `colab --auth adc usage`（`2026-12-21` 复核）：
  - `Current balance: 200.00 compute units`
  - `Usage rate: 0.00/hr`
  - `Active assignments: 0`
- `colab --auth adc sessions`：`[colab] No active sessions found on server.`
- `colab --auth adc test-public-api`：Public API 与 Tunnel API 均通过。
- Colab MCP 探测（`get_subscription`、`list_runtime_specs`、`list_runtimes` 均 HTTP `200`）：
  - 订阅档位：`SUBSCRIPTION_TIER_PRO`。
  - 10/11 运行时规格可用：CPU `STANDARD`/`HIGHMEM`；GPU `T4`（`STANDARD`/`HIGHMEM`）、`L4`（`STANDARD`）、`G4`（`STANDARD`）、`A100`（`STANDARD`/`HIGHMEM`）；TPU `V5E1`（`STANDARD`）、`V6E1`（`STANDARD`）。
  - 不可用：GPU `H100`（`STANDARD`）。
- T4 GPU 冒烟：`colab --auth adc run --gpu T4` 运行约 11 秒，返回 `Tesla T4, 15360 MiB, 580.82.07`，自动关停，余额仍为 `200.00 compute units`，活跃会话 0。

## 4. OMP 集成选型（CLI + Skill，不挂 HTTP MCP）

- 不在 `/home/cpf/.omp/agent/mcp.json` 直挂 `https://colaboratory.googleapis.com/mcp` 的原因：
  1. OMP 19.8.6 HTTP MCP `headers` 不支持 `!cmd` 动态刷新令牌（ADC token 约 3600 秒过期）。
  2. Google OIDC（`https://accounts.google.com/.well-known/openid-configuration`）的 `registration_endpoint` 为 `None`，走原生 MCP OAuth 需自建桌面 OAuth 客户端并在 `mcp.json` 保存 `clientSecret`。
- 已安装官方技能 `colab-operator`（`googlecolab/google-colab-cli`，commit `8ba63ff1702dc15a7ac47bf68d187ca826f1d9b7`，`skills/colab-operator/SKILL.md`，`installedAt: 2026-12-21T10:42:13.600Z`），全局目录 `/home/cpf/.agents/skills/colab-operator/SKILL.md`，并验证新开 `omp -p` 可发现读取。
