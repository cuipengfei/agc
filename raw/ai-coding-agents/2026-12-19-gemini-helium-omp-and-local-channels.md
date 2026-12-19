# Gemini Helium 在本机 OMP 与关联渠道的可用性核查（2026-12-19）

> Source: 本机 CLI 输出（`omp --version`、`omp models --json`、`agy --version`、`agy models`）、`~/.omp/agent/models.yml` 与 `config.yml`、本机 `127.0.0.1:8083` 与 `127.0.0.1:2048` 端口只读目录请求；上游 `can1357/oh-my-pi` `packages/catalog/CHANGELOG.md` 与 `releases/latest`
> Collected: 2026-12-19
> Published: Unknown

## 1. OMP 本机版本与模型目录（`omp/19.8.2`）

执行 `omp --version` 与 `omp models --json`（共 `881` 个模型）：

- 含 `helium` 的已注册条目：
  - `google`: `gemini-4-helium`（Gemini 4 Helium）、`gemini-helium`（Gemini Helium）
  - `opencode-zen`: `gemini-helium`（Gemini Helium）
  - `openrouter`: `~google/gemini-helium-latest`、`google/gemini-helium`、`google/gemini-helium:batch`
- 其余相关 provider 计数与 Gemini 4/Helium 条目：
  - `antigravity-cli`: `8` 项，匹配 `helium|hydrogen|neon|carbon` 的仅 `gemini-4-carbon,gemini-4-hydrogen,gemini-4-neon`（无 `gemini-helium`）
  - `aistudio-local`: `2` 项，`gemini-4-hydrogen,gemini-4-neon`
  - `gemini-web-local`: `3` 项，`gemini-4-carbon,gemini-4-hydrogen,gemini-4-neon`
  - `copilot-api`: `9` 项，无 Gemini Helium
  - `opencode-go`: `33` 项，无 Gemini Helium
  - `google`: `70` 项，含 `gemini-4-carbon,gemini-4-helium,gemini-4-hydrogen,gemini-4-neon,gemini-helium`
  - `opencode-zen`: `85` 项，含 `gemini-4-carbon,gemini-4-hydrogen,gemini-4-neon,gemini-helium`

`~/.omp/agent/config.yml` 的 `enabledModels` 已包含 `opencode-zen/*`、`openrouter/**`、`antigravity-cli/*`、`google/*`、`gemini-web-local/*`、`aistudio-local/*`。

## 2. OMP 上游仓库现状（`can1357/oh-my-pi`）

- `releases/latest`：`v19.8.2`，`published_at: 2026-12-18T06:43:42Z`。
- `packages/catalog/CHANGELOG.md`（`## [Unreleased]`，第 13、18 行）：
  - `Added Gemini Helium (gemini-helium, temporarily also available as gemini-4-helium) to Google, Google AI Ultra, and Antigravity CLI. It supports text and image input, tools, a 1M-token context window, and thinking levels from minimal to xhigh, defaulting to high.`
  - `Google AI Ultra now defaults to Gemini Helium instead of Gemini 4 Neon.`
- `github search_prs` 查 `repo:can1357/oh-my-pi "gemini-helium"` 返回 `0` 条（直接合入主干或未通过该关键词标题 PR）。

## 3. 原生 Antigravity CLI（`agy` `1.6.1`）

执行 `AGY_CLI_DISABLE_AUTO_UPDATE=1 agy --version && AGY_CLI_DISABLE_AUTO_UPDATE=1 agy models`：

- 版本：`1.6.1`
- `agy models` 输出共 22 行，包含 Helium 四档变体并保留 Hydrogen/Neon/Carbon：
  - `gemini-4-neon-high` / `xhigh` / `medium` / `low`
  - `gemini-4-carbon-medium` / `high` / `low`
  - `gemini-helium-high` / `xhigh` / `medium` / `low`
  - `gemini-4-hydrogen-high` / `xhigh` / `medium` / `low`
  - `gemini-pro-orchestrator-neon`、`gemini-pro-orchestrator`
  - `claude-opus-5-5-low` / `medium` / `high`、`claude-sonnet-5-5-low` / `medium` / `high`

## 4. 本机代理实时目录查询（内存读取 `.env` 凭据，未回显）

- `gemini-web-local`（`http://127.0.0.1:8083/v1/models`，`openai-completions`）：
  - HTTP `200`，共 `23` 项。
  - 匹配 `helium|hydrogen|neon|carbon` 的模型仅 5 项：`gemini-4-hydrogen-thinking`、`gemini-4-neon`、`gemini-4-hydrogen`、`gemini-4-carbon`、`gemini-4-neon-thinking`（无 Helium）。
- `aistudio-local`（`http://127.0.0.1:2048/v1beta/models?pageSize=200`，`google-generative-ai`）：
  - HTTP `200`，共 `68` 项，`more: false`。
  - 匹配 `helium|hydrogen|neon|carbon` 的模型仅 6 项：`models/gemini-4-neon`、`models/gemini-4-neon-search`、`models/gemini-4-hydrogen`、`models/gemini-4-hydrogen-search`、`models/gemini-4-carbon`、`models/gemini-4-carbon-search`（无 Helium）。
  - 注：按已知 `AIStudio2API` 行为，服务端可能返回本地缓存的动态模型列表，是否反映 AI Studio 网页最新上游需先在管理面板执行目录刷新后复核。

本轮均只读模型列表，未对任何渠道发送生成请求。
