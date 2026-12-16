# Open Code Review v1.14.14 本机实测、超时配置与 2026-12-16 审查记录

> Source: 本机会话实测（ocr v1.14.14，alibaba/open-code-review 上游源码核验）；本仓提交 `94f2359`、`9a9a538`、`c5d94ed` 与当前 HEAD `fa5a6f5`；`~/.opencodereview/config.json` 与 `./pull.sh` 输出
> Collected: 2026-12-16
> Published: 2026-12-16

## 1. 版本与配置快照（2026-12-16）

本机版本：

```text
open-code-review v1.14.14 (9cb5ae13) linux/amd64
built at: 2026-12-15T13:10:15Z
https://github.com/alibaba/open-code-review
```

会话开始时的 `/home/cpf/.opencodereview/config.json` 脱敏结构：

```json
{
  "provider": "cop",
  "model": "gpt-6.1-sol",
  "custom_providers": {
    "cop": {
      "api_key": "<REDACTED>",
      "url": "http://localhost:8787",
      "protocol": "openai-responses",
      "model": "gpt-6.1-sol",
      "models": ["gpt-6.1-sol"],
      "extra_headers": {
        "x-session-id": "{ocr_session_key}"
      }
    }
  },
  "llm": {}
}
```

会话中由用户执行并落盘的正式配置变更：

```bash
ocr config set custom_providers.cop.url http://127.0.0.1:4140/v1
ocr config set custom_providers.cop.extra_body '{"reasoning":{"effort":"low"}}'
ocr config set custom_providers.cop.timeout_sec 600
```

变更后正式配置关键字段为 `url: "http://127.0.0.1:4140/v1"`、`timeout_sec: 600`、`extra_body: {"reasoning":{"effort":"low"}}`，仍保留 `provider: "cop"`、`model: "gpt-6.1-sol"`、`protocol: "openai-responses"`、`models: ["gpt-6.1-sol"]` 与 `extra_headers: {"x-session-id": "{ocr_session_key}"}`；`api_key` 只记录为 `<REDACTED>`。

## 2. 第一层故障：8787 无监听与 `ocr llm test` 挂起

直接运行 `ocr llm test` 一直挂住；将单请求超时压到 5 秒后复现：

```text
$ OCR_LLM_TIMEOUT=5 ocr llm test
Error: llm request failed: LLM request timeout (configure OCR_LLM_TIMEOUT or provider timeout_sec): context deadline exceeded
EXIT=1
```

端口与进程核验：

- `ss -tlnp` 显示 `127.0.0.1:4142`、`4143`、`4144`、`4145`、`4146` 与 `*:4140` 在监听；`8787` 无监听。
- `127.0.0.1:4140` 的进程为 `bun run router/sticky-router.ts`（PID 876700）。
- `getent hosts localhost` 返回 `::1 localhost`；`curl -6 [::1]:8787` 立即连接被拒，`curl -4 127.0.0.1:8787` 3002 毫秒后连接超时。
- `curl http://127.0.0.1:4140/v1/models` 返回的模型列表包含 `gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-astra`、`gpt-6-luna`、`gpt-5.3-codex` 等。

在临时 `OCR_HOME` 中把 `custom_providers.cop.url` 改为 `http://127.0.0.1:4140/v1` 后，`ocr llm test` 输出：

```text
Source: provider:cop
URL:    http://127.0.0.1:4140/v1
Model:  gpt-6.1-sol
✓ Connection test successful
✓ Tool-call round trip verified
LLM_TEST_EXIT=0
```

## 3. 第二层故障：Plan 阶段非流式请求超时

### 小提交 `94f2359`

在临时 `OCR_HOME`（`url` 指向 `http://127.0.0.1:4140/v1`）下运行 `ocr review --commit 94f2359 --audience human --format json`：

- preview：2 个文件变化，审查 1 个文件（`.agents/skills/info-tracker/scripts/release.py`），排除 1 个测试（`default_path`）。
- 跳过 Plan 阶段（1 个文件、最大 17 行、总计 17 行）。
- 结果：EXIT=0，ELAPSED=38s，0 条评论，8 次工具调用（`code_search` 3、`file_find` 1、`file_read` 3、`file_read_diff` 1），`total_tokens: 48542`、`input_tokens: 47643`、`output_tokens: 899`、`cache_read_tokens: 35317`；会话 `4d033320-3092-4c92-99a9-eae1b8eab998`。模型主动读了 `release.py`、`run.py` 与 `tests/test_info_tracker.py` 后才早停。

### 多文件提交 `9a9a538`

preview：12 个文件变化，审查 4 个文件，排除 8 个（7 个 `unsupported_ext` 与 1 个 `default_path`）。其中 `.agents/skills/info-tracker/scripts/github_copilot_changelog.py` 改动较大，触发 Plan 阶段。

- 默认 `gpt-6.1-sol`：命令运行 210 秒、300 秒均卡在 Plan 阶段超时，日志结尾出现 `Plan phase failed ... plan request: context canceled`。
- `--concurrency 1` + `OCR_LLM_TIMEOUT=60`：运行 210 秒仍停在 Plan 阶段（该路径未在 60 秒被切断或处于重试）。
- `--model gpt-6.1-terra`：运行 180 秒仍停在 Plan 阶段。

本地 HTTP 探针把 `custom_providers.cop.url` 指向临时本地端口转发到 `127.0.0.1:4140`，观察到：

- 请求为 `POST /v1/responses`，请求体 `stream` 为 `None`（非流式）。
- 分组请求（`tools_count: 0`、`prompt_cache_key: None`、`max_output_tokens: 16384`、body 1559 bytes）在 15.30 秒返回 200。
- 主循环带 6 个工具（`tools_count: 6`、`max_output_tokens: 16384`、body 32127 bytes）的请求在 5.68 秒、5.52 秒、5.24 秒、6.77 秒、33.96 秒返回，`prompt_cache_key` 为同一 UUID，body 随工具历史增长到 110836、143831、164403 bytes。
- 另一个无工具请求（`tools_count: 0`、body 28837 bytes）在 45.02 秒被代理侧记录为 `TimeoutError('timed out')`；这表明不带工具时的长推理非流式响应会拖过单请求窗口，而主循环带工具的请求通常很快返回。

### 配置修复验证

临时 `OCR_HOME` 增加 `"extra_body": {"reasoning": {"effort": "low"}}` 后，用 `gpt-6.1-sol` 运行 `ocr review --commit 9a9a538 --analysis --audience human --format json`：

- EXIT=0，ELAPSED=50s，输出 23K，Plan 阶段完成，主审查 Round 1/2 早停。
- 结果：`files_reviewed: 4`、`comments: 1`、`total_tokens: 78376`、`input_tokens: 77172`、`output_tokens: 1204`、`cache_read_tokens: 44442`、`elapsed: "38s"`；会话 `838ddfe2-de43-43a7-94b8-152f0b957ce9`。
- 唯一评论：`.github/workflows/skills.yml` 第 36 行，`security` / `medium`，内容指出 `- uses: astral-sh/setup-uv@v6` 应锁定到完整 commit SHA 子以防可变 tag 被替换。对照 `git show 9a9a538 -- .github/workflows/skills.yml`，该行确为本次提交新增的 `- uses: astral-sh/setup-uv@v6`，行号与内容属实。
- `analysis` 字段完整生成（`analysis_meta.execution_status: "completed"`、`declared_completion: "complete"`、`model: "gpt-6.1-sol"`），含 7 个 observation ID。

## 4. 正式配置下的 `c5d94ed` 实跑

用户落盘正式配置（`url` 为 `http://127.0.0.1:4140/v1`、`timeout_sec: 600`、`extra_body.reasoning.effort: "low"`）后，未使用任何临时目录或覆盖参数，运行：

```bash
ocr review --commit c5d94ed --analysis --audience human --format json --output /tmp/ocr-c5d94ed-live.json
```

preview 与结果：

- 19 个文件变化，+445 / -2321；审查 5 个文件（`.gitignore`、`.vscodeignore`、`extension.js`、`package.json`、`test/smoke.js`），排除 14 个（文档、纯删除文件、锁文件、`.test.js` 单测等）。
- EXIT=0，ELAPSED=66s；`Plan completed`，第 2 轮 `Round 2/2 added no new findings ... stopping early`。
- `summary`：`files_reviewed: 5`、`comments: 3`、`total_tokens: 186916`、`input_tokens: 185319`、`output_tokens: 1597`、`cache_read_tokens: 129802`、`elapsed: "1m6s"`。
- 工具调用 9 次：`code_comment: 1`、`code_search: 1`、`file_find: 2`、`file_read: 5`，失败 0。
- `analysis_meta.usage`：`total_tokens: 114027`、`input_tokens: 112227`、`output_tokens: 1800`、`cache_read_tokens: 57799`；`execution_status: "completed"`、`declared_completion: "complete"`。
- 会话 ID：`f92aa33e-21ce-4b0f-8873-24863901bf86`。

3 条评论与源码核对（已用 `git show c5d94ed:<path>` 与当前 HEAD `fa5a6f5` 对照）：

1. `tools/vscode-remote-file-picker/extension.js:31`，`bug` / `medium`，`existing_code` 为 `  const usable = current && current.scheme !== 'untitled';`。无工作区时除 `untitled` 外的任何 scheme（如 `git:` 虚拟文档）都会被当成文件系统位置，导致终端工作目录和选中 URI 的基准出错。HEAD `fa5a6f5` 中该行仍存在。
2. `tools/vscode-remote-file-picker/extension.js:121-122`，`bug` / `medium`，`existing_code` 为 `  if (session.directory) await rm(session.directory, { recursive: true, force: true });` 与 `  if (activeSession === session) activeSession = undefined;`。`rm` 抛错时 `activeSession` 不会清空，之后每次唤起只会尝试显示已关闭的终端。HEAD `fa5a6f5` 中仍在。
3. `tools/vscode-remote-file-picker/test/smoke.js:82`，`bug` / `medium`，`existing_code` 为 `  const parent = new URL(folder).pathname;`。`URL.pathname` 保留百分号编码，工作区路径含空格或 Unicode 时 `mkdtemp` 会失败。HEAD `fa5a6f5` 中仍在。

证据边界：以上 3 条评论只对源码核对属实，尚未在本会话中执行修复或运行测试。

## 5. 内置提示词、规则层与 `CLAUDE.md` 加载边界

上游 `alibaba/open-code-review` `9cb5ae13` 源码核验结果：

- **内置提示词模板 17 份**：`internal/config/template/prompts/` 目录列出 `behavior_compression_system.md`、`behavior_compression_user.md`、`behavior_final_round.md`、`behavior_system.md`、`behavior_task.md`、`grouping_task_system.md`、`grouping_task_user.md`、`main_task_system.md`、`main_task_user.md`、`memory_compression_task_system.md`、`memory_compression_task_user.md`、`plan_task_system.md`、`plan_task_user.md`、`re_location_task_system.md`、`re_location_task_user.md`、`review_filter_task_system.md`、`review_filter_task_user.md`。
- **内置语言规则 71 份**：`internal/config/rules/rule_docs/` 下共 71 个文件；`internal/config/rules/system_rules.go:94-95` 使用 `//go:embed system_rules.json rule_docs/*` 打包；`LoadDefault()` 读取 `system_rules.json` 后将 `DefaultRule` 与各 `PathRules` 指向的 `rule_docs/<name>` 正文载入。
- **规则优先级**：`internal/config/rules/system_rules.go:270-353` 的 `composedResolver` 与 `NewResolver` 注释写明四层优先级：① `--rule` flag；② 项目 `.opencodereview/rule.json`；③ 全局 `~/.opencodereview/rule.json`；④ 内置系统规则（`.m` 后缀由 sniffer 读内容区分 MATLAB 与 Objective-C，包裹在内置层而不是整体解析器外层）。
- **没有 `CLAUDE.md` / `AGENTS.md` 自动加载逻辑**：对 `9cb5ae13` 的 GitHub 代码搜索与源码阅读未发现 Go 源码读取全局 `/home/cpf/.claude/CLAUDE.md` 或仓库 `AGENTS.md`。规则来源只认上述四层与 `--background` / `--background-file`。
- **观察到的按需读取**：用 `gpt-6.1-terra` 跑 `9a9a538` 时，模型在主循环里自行调用 `file_read` 读了仓库 `AGENTS.md` 第 110–140 行核对测试命令；这是仓库内只读工具的按需调用，不是自动加载的规则。
- `ocr rules check src/agc_sync/policy.py` 实测输出 `File: src/agc_sync/policy.py`、`Source: System built-in`、`Pattern: **/*.{py,pyi,ipynb}`，随后打印内置 Python 规则全文（开头包含 `Favor precision over recall: only raise an issue when you are confident it is a real defect, and stay silent when the surrounding context is unclear — a false alarm costs more reviewer trust than a missed minor issue.`）。
- `main_task_system.md` 第 1–25 行摘录：角色为 `You are a code review assistant.`；要求只评新增/改动逻辑，不评无关或删除代码，先看工具获取上下文；`Strict Focus Rules` 要求逐个评审 `<review_files>` 中的每个文件并允许跨文件观察；完成时调用 `task_done`，确认问题调用 `code_comment`。

## 6. `ocr review` 无 `--no-plan` 与超时配置边界

命令与源码核验：

- `ocr review --help` 的 Flags 列表包含 `--analysis`、`--audience`、`--background`、`--background-file`、`--commit`、`--concurrency`、`--effort`、`--exclude`、`--format`、`--from`、`--max-tokens`、`--max-tokens-budget`、`--max-tools`、`--model`、`--no-filter`、`--output`、`--preview`、`--provider`、`--repo`、`--resume`、`--rule`、`--timeout`、`--to` 等；**没有 `--no-plan`**。
- `ocr scan --help` 明确列出 `--no-plan`（`skip the per-file PLAN_TASK pre-pass`）。
- `ocr review --help` 的 `--timeout` 文字：`concurrent task budget in minutes ... (default 15)`，`review multiplies it by the configured effort's review rounds (low/medium/high = 1/2/3), so the default 15 becomes 15/30/45 minutes; independent per-request timeout: OCR_LLM_TIMEOUT or provider timeout_sec in seconds (default 300)`。
- `internal/llm/resolver.go:229-240` 的 `ValidateTimeoutSec(sec int)`：`sec == 0` 返回 `0, nil`（使用默认值）；`sec < 0` 报错 `timeout_sec must be non-negative`；上限仅检查 `math.MaxInt64 / int64(time.Second)` 溢出，无 300 秒硬上限。因此 `timeout_sec` 可以设为 600 或更长。
- `internal/llm/resolver.go:32-36` 注释：`Timeout` 是 per-request HTTP timeout，`0` 表示使用客户端默认（5 min）；只有配置文件（llm/provider 段）和 `OCR_LLM_TIMEOUT` 环境变量可设置它。
- `internal/llm/resolver.go:67-73, 187-224`：`OCR_LLM_TIMEOUT` 全局覆盖所有解析路径，必须为整数秒；`parseTimeoutEnv()` 调用 `ValidateTimeoutSec`；在 `finalizeResolvedEndpoint` 中覆盖配置文件值。因此写入配置文件的 `timeout_sec` 会持久生效，只有临时设置 `OCR_LLM_TIMEOUT` 时才被当次覆盖。
- `internal/llm/responses_client.go:52-53`：`httpClientWithHeaderTimeout(cfg.Timeout)`；SDK 重试次数 `retries := 5`（`cfg.ChatGPTPlan` 时为 0），即超时或 5xx 时可能被 `WithMaxRetries(retries)` 重试。
- 本机网关：`/home/cpf/code-inside/copilot-api/router/sticky-router.ts:68-69` 设 `idleTimeout: 0`；`/home/cpf/code-inside/copilot-api/src/start.ts:276-277` 设 `idleTimeout: 0`。
- `ocr config set` 帮助列出 provider 字段包含 `timeout_sec`、`extra_body`、`extra_headers` 等，写入 `~/.opencodereview/config.json` 持久生效。

## 7. AGC 仓库同步结果与工作树

`./pull.sh` 输出：

```text
pull: missing: opencode-plugin-rtk: /home/cpf/.config/opencode/plugins/rtk.ts
pull: missing: opencode-plugin-win-ntf-notify: /home/cpf/.config/opencode/plugins/win-ntf-notify.ts
pull: updated: bun-global-packages: /home/cpf/code-inside/agc/bun/global-package.json
pull: updated: open-code-review-config: /home/cpf/code-inside/agc/open-code-review/config.json
pull: updated=2 would_update=0 unchanged=104 missing=2 protected_slots=50
```

`open-code-review/config.json` 的脱敏 diff：

```diff
-            "url": "http://localhost:8787",
+            "url": "http://127.0.0.1:4140/v1",
@@
+            "timeout_sec": 600,
+            "extra_body": {
+                "reasoning": {
+                    "effort": "low"
+                }
+            },
```

`api_key` 保持 `"<REDACTED>"`，`extra_headers` 保持 `"x-session-id": "{ocr_session_key}"`。`git status` 中 `open-code-review/config.json` 与 `bun/global-package.json` 为未暂存修改；`bun/global-package.json` 另外新增 `"game-anything": "^0.1.3"`，与本 ocr 会话无关。当前 HEAD 为 `fa5a6f5`。
