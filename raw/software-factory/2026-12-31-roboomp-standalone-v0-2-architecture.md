# roboomp 独立仓库架构与生产部署摘录（stencil-hq/roboomp）

> Source: `https://github.com/stencil-hq/roboomp` (`README.md`, `docker-compose.yml`, `examples/oh-my-pi/compose.yml`, `examples/oh-my-pi/robomp.toml`, `src/robomp/worker.py`, `src/robomp/agent_launch.py`, commit `6f57989`, commit `7ab1a9a`, v0.1.0 / v0.2.0)
> Collected: 2026-12-31
> Published: 2026-12-20 to 2026-12-27

## 1. 仓库拆分与核心能力演进

- `stencil-hq/roboomp` 创建于 2026-12-20（MIT 许可，Stencil Labs 维护），从 `can1357/oh-my-pi` 内的 `python/robomp/` 独立拆出；支持 GitHub 与 Forgejo，发布预构建镜像 `ghcr.io/stencil-hq/roboomp:latest`（`base`：roboomp + 预构建 `omp` + `mise`）与 `:dev`（追加 C/C++ 原生编译头与工具链）以及 release wheel（如 v0.2.0）。
- 新增引导式安装 `robomp setup`（生成 `0600` `.env`、`robomp.toml`、`docker-compose.yml`、创建标签与 Webhook）与零 Dockerfile 的 manifest 挂载分发模式（只读挂载 `./config:/config:ro`）。
- 支持多 manifest 单实例复用（`ROBOMP_CONFIG=a/robomp.toml:b/robomp.toml` 或 `/config/<name>/robomp.toml`）：每个 manifest 对应一条独立 lane，可单独设 `[runtime].max_concurrency` 防止繁忙仓库饿死其他项目。
- **Release sentinel 语义变化**：README 现明确写明其仅跟踪 release tag 对应提交的 CI 状态（waiting/green/failed），**不启动 agent、不执行 push**（与 2026-11 旧版自修并 retag 描述不同）。
- 新增可选 **Intake**（`[intake] enabled = true`）：拉取或接收（`POST /intake/...`）崩溃堆栈与 Chrome 性能 profile，自动发起修复/优化 PR；支持 PR/评论正文相对路径图片自动上传为 GitHub user attachments（`[media]`，默认上限 8 MiB，仅支持用户 PAT）。
- 支持受控仓内 prompt 片段（`[repos."owner/repo".prompts] from_default_branch = true`）：只读默认分支的 `.omp/robo/<name>.md`，永不读取 PR 分支；凡修改 `.omp/robo/` 的 PR 自动跳过并回复 👎 交维护者人工审。

## 2. 并发模型：单 GitHub 账号背后的双槽位工作池

- 对外使用单一 GitHub 账号（生产环境如 `@roboomp`），但后台并非单进程串行：
  - **常规构建槽**：`ROBOMP_MAX_CONCURRENCY`（默认 8），执行复现、原生编译、跑全量测试与开 PR。
  - **轻量槽（Light slots，commit `6f57989`，2026-12-24）**：`ROBOMP_LIGHT_CONCURRENCY`（默认 2），独立于各 lane 配额之外，专门承载新 Issue 初始分拣与外部 PR 审查；通过 `RUSTC_WRAPPER` 禁掉 Cargo 原生编译以压低内存占用。
  - **同会话无损升槽**：当分拣结论命中 `[triage] auto_pr_types` 或 Agent 调用 `request_build_slot` 时，抛出 `WorkSlotNeeded`，同一条事件转入常规槽排队，并以 `--continue` 沿用同一 `session_dir` 和同一模型（`keep_model`）继续执行，避免换模续跑。
- 同一 `(owner, repo, number)` 靠 `_inflight` 集合严格串行；不同 Issue/PR 并行运行在各自独立的 `omp --mode rpc` 子进程与 checkout 中。
- 漏投 Webhook 兜底：启动时及默认每 900 秒（`ROBOMP_ISSUE_INDEX_SYNC_SECONDS`）比对 GitHub 已分配的 Issue/PR 编号，补录漏收的 open 条目；配置 `ROBOMP_WEBHOOK_TOKEN` 后可重发近 3 天失败投递。
- 防早停提醒循环（`worker.py`）：若 `triage_issue` / `review_pr` / `handle_intake` 在未调用终止工具（`gh_open_pr` / `mark_unable_to_reproduce` / `submit_pr_review` / `dismiss_diagnostic` / `abort_task`）前结束，或工作区仍有未提交/未推送改动，orchestrator 会最多发送 `task_completion_max_reminders` 次提醒续跑。

## 3. 生产三容器部署与安全边界（`examples/oh-my-pi/compose.yml` 与 `robomp.toml`）

- **`robomp`**（`ghcr.io/stencil-hq/roboomp:dev`）：编排器 + `omp` 子进程池。Compose 刻意禁用 `env_file:`，只放行显式白名单变量，**绝不注入 `GITHUB_TOKEN`**。入口脚本用 `cap_add: [NET_ADMIN]` 设防火墙禁止 slot 用户访问 `robomp` 自身端口与私网地址（除未中继的模型网关外），随后丢弃该权限。每个并发槽分配独立 Linux UID（`[sandbox]`），无法互读工作区或编排器状态。
- **`gh-proxy`**（`ghcr.io/stencil-hq/roboomp:latest`）：唯一持有 `GITHUB_TOKEN` 的容器，仅暴露在 `robomp_internal`（`internal: true`）内部网络、不映射宿主机端口；仅接受 `ROBOMP_GH_PROXY_HMAC_KEY` 签名的请求，且强制只推送 `<branch_prefix>/...`（默认 `farm`）分支，永不推默认分支或 tag。
- **`compile-cache`**（`ghcr.io/stencil-hq/roboomp:dev`，`cap_drop: [ALL]`，`no-new-privileges:true`）：独立运行 `robomp cache follow can1357/oh-my-pi`，持续编译 `main` 分支的 Bun/Rust 产物写入只读 `kache-main` 卷（40 GiB），供所有 agent 槽只读复用，各槽自身增量缓存按 `per_slot = true` 隔离。
- **外部 PR 双用户与 `--untrusted-project` 隔离**（`README.md`、`agent_launch.py`、`worker.py`）：
  - 贡献者 PR 代码绝不以 Agent UID 运行；Agent 启动在只读空目录 `/data/empty-cwd`，强制带 `--no-extensions` 与 `--untrusted-project`（需 `omp` > 19.8.14），屏蔽 PR 内的 `.omp/extensions`、MCP、规则、skills 与上下文文件。
  - PR 审查中 Agent 无直接 shell，所有文件通过宿主只读工具读取 head commit，命令必须经 `run_code` 切至每槽专属的**第二无共享组 Linux 用户**在 `/data/code` 副本中执行，且断绝全部私网/网关/云元数据访问；每条命令结束后杀死其进程，任务结束删除副本。
- **模型网关凭证隔离（`[gateway]`）**：配置 `omp-gateway` / `openai-compat` / `anthropic-compat` 等网关时，Agent 不接触真实 `token_env` 值，而是经本机回环中继（默认端口 `8082`）使用仅在本次任务内有效的临时 token。`examples/oh-my-pi/robomp.toml` 示范对接宿主机 `http://host.docker.internal:4000` 的 `omp-gateway`，并设三级门禁：`fix`（`mutates = true`，600s）、`check`（900s）、`test`（`open_pr` 阶段，3600s）。
- 线上物理托管位置未公开（此前实测线上入口为 `https://robomp.omp.sh/webhook/github`）。
