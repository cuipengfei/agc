# info-tracker 与 Tern CI 回归排查、修复与验证记录

> Source: GitHub Actions runs `49304760487`、`49313833270`、`49313833426`、`49318845174`、`49318845140` 日志，本仓库提交 `fd09835`、`5831726`、`94f2359`、`ad08161`、`aaf3cf7` 与 `pre-commit` 输出，2026-12-14
> Collected: 2026-12-14
> Published: 2026-12-14

## 1. `Skill behavior checks` 连续失败与两类根因

2026-12-14 拉取 `Skill behavior checks` 最近 12 次记录：最后一次成功为 2026-12-11 的 `63602b3`（run `48825431327`），之后 `61ae945`（`48966992078`）、`b93eb09`（`49087012881`）、`9ff1981`（`49110298897`）、`b957b43`（`49304760487`）连续 4 次失败。`63602b3..61ae945` 之间只有提交 `5831726`（2026-12-12）改动了 `.agents/skills/info-tracker/`。

run `49304760487` 执行 `.github/workflows/skills.yml` 第 38 行命令 `uv run --with-requirements .agents/skills/info-tracker/requirements.txt python -m unittest discover -s tests -p 'test_info_tracker*.py' -v`，结果 `Ran 29 tests in 0.347s`，`FAILED (failures=7, errors=1)`。本机复现得到完全相同的 29 测 7 FAIL 1 ERROR。

两套测试并存脱节：提交 `5831726` 把 5 条新行为测试放在 `.agents/skills/info-tracker/tests/`，而 `skills.yml` 只执行根目录 `tests/test_info_tracker*.py`，两处未同步。

两个具体根因：

1. **`release.py` 状态写入未捕获 `OSError`（1 个 ERROR）**：`release.collect` 第 220 行主线程汇总写 `_write_json(state_path, {**state, "repos": next_repos})` 位于任何 `try` 之外。`test_state_replace_failure_does_not_hide_new_release_on_retry` 模拟替换 `state.json` 抛 `OSError("state replacement failed")`，异常穿过 `run.py` 的 `ThreadPoolExecutor.map` 直接崩溃。
2. **`github_copilot_changelog.py` 14 天复查窗口使用真实时钟（7 个 FAIL）**：`5831726` 新增 `DEFAULT_RECHECK_DAYS = 14`，窗口起点为 `max(cutoff, now - timedelta(days=recheck_days))` 并调用 `datetime.now(timezone.utc)`。根目录测试夹具采用固定日期 `2026-09-01`、`2026-11-01`，在 2026-12-14 运行时窗口起点为 `2026-11-30`，旧文章不再重抓：
   - `test_fetch_and_response_errors_preserve_complete_state` 下 `article-404`、`missing-schema`、`missing-body`、`invalid-json`、`invalid-date` 5 个子用例未抓文章而返回 `ok`（预期 `error`）。
   - `pagination-cycle` 子用例因前几个 `ok` 子用例已将 `state.json` 按缩进重写，导致字节比对失败。
   - `test_full_content_changes_are_detected_without_modified_timestamp_changes` 未重抓 `2026-09-01` 文章，返回 `modified == []`。

修复提交：

- `94f2359`：`release.collect` 用 `updated_keys` 记录有更新的仓库，包裹 `_write_json` 捕获 `OSError`，写入失败时调用 `changes.clear()` 并按受影响仓库追加错误；`tests/test_info_tracker.py` 第 349 行新增 `self.assertEqual(failed["changes"], [])`。
- `ad08161`：`tests/test_info_tracker_copilot_changelog.py` 在 `setUp` 统一固定 `NOW = datetime(2026, 11, 11, 12, tzinfo=timezone.utc)`，移除 runner 用例里重复的时钟补丁，把内容变更用例的文章日期移至 `2026-11-05T00:00:00Z`，并新增 `test_articles_outside_the_recheck_window_are_not_refetched`。

修复后验证：根目录 CI 同款命令 `Ran 30 tests` 全部 `OK`；`.agents/skills/info-tracker/tests/` `Ran 5 tests` 全部 `OK`；远端 `Skill behavior checks` 在 `ad08161`（run `49313833270`）通过。

## 2. `Tern maintenance checks` 连续失败与 `test_vsc.py` 脱节

`Tern maintenance checks` 最近 12 次运行（最早到 2026-12-10 的 `5be83fb`，含 2026-12-14 的 `b957b43`、`ad08161`）均为 `failure`。拉取 run `49313833426`（`ad08161`）失败日志：

- Bun 测试 165 项（154 pass、11 skip、0 fail），`test_check_skill.py` 8 项全部通过，Wiki 证据检查 0 evidence errors、0 unreferenced raw files。
- 唯一报错来自 `tools/tern-maintain/ci/check.sh` 末尾的根目录全量 `unittest`：`tests/test_vsc.py` 两个用例（`test_directory_url_encodes_special_characters` 与 `test_directory_url_keeps_slashes_readable`）均因预期 `run([...])` 与实际 `run([...], stdin=-3)` 不符而失败。

原因链路：提交 `fd09835`（2026-11-29）为 `agents/vsc.py` 的 `subprocess.run` 加上 `stdin=subprocess.DEVNULL`，但 `tests/test_vsc.py` 自 `4731359`（2026-11-21）后未再修改。同时 `.github/workflows/tern-maintain.yml` 原 `paths` 仅列 `tools/tern-maintain/**`、`tools/wiki-check/**`、`wiki/**`、`raw/**`、`.agents/skills/tern-font-only-deploy/**`、`.github/workflows/tern-maintain.yml`、`.pre-commit-config.yaml`，未包含 `tests/**` 与 `agents/vsc.py`，导致 `fd09835` 当日未触发该 workflow，直到后续改动 `wiki/` 或 `raw/` 才持续红灯。

修复提交 `aaf3cf7`：

- `tests/test_vsc.py` 两个断言补 `stdin=subprocess.DEVNULL`，并增加 `assert spec is not None and spec.loader is not None` 消除 3 条 Pyright 报错（`lsp diagnostics --file tests/test_vsc.py` 返回 `OK`）。
- `.github/workflows/tern-maintain.yml` 的 `push` 与 `pull_request` `paths` 补入 `tests/**` 与 `agents/vsc.py`。

修复后验证：根目录全量 `uv run --with-requirements .agents/skills/info-tracker/requirements.txt python -m unittest discover -s tests -v` 跑完 `Ran 59 tests` 全部 `OK`；推送 `cb017f8` 后远端 `Tern maintenance checks`（run `49318845174`）与 `gitleaks`（run `49318845140`）全部 `success`。

## 3. 多会话并行下的 `pre-commit` 中断记录

提交 `aaf3cf7` 首次触发 `.pre-commit-config.yaml` 中的 `tern-ci-checks`（`bash tools/tern-maintain/ci/check.sh --staged`）时，因改动了 `.github/workflows/tern-maintain.yml`，脚本导出临时树重跑 `bun install` 耗时 `205.25s`（加上 typecheck `20.64s` 与单测 `12.83s`）。所有检查全部通过（16 pass 0 fail、Skill checks passed、0 evidence errors、0 unreferenced raw files），但执行期间另一并行会话修改了工作树中的 `wiki/` 与 `raw/`，导致 `pre-commit` 报 `files were modified by this hook` 并以退出码 1 中断；重跑后正常提交。
