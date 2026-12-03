# agy-delegate 冒烟测试：Headroom MCP 卡住回合与超时设置

> Source: 本机会话实测，2026-12-03；`agy-delegate` 0.5.0（`~/.agents/skills/agy-delegate`）；`agy` 1.5.22 与 1.5.23；`relay.mjs`
> Collected: 2026-12-03
> Published: Unknown

## 1. 背景

在隔离的临时 Git 仓库中，用 `agy-delegate` 的 `relay.mjs` 派发一个小型 Python 任务，验证“派发 → 实现 → 宿主审查”这条链路。任务只要求创建 `labels.py`，验收测试由宿主预先写入并禁止修改。本次实测在 2026-12-03 进行。

## 2. 任务说明原文

```xml
<task>
在当前临时 Git 仓库完成一个 Python 函数。创建 labels.py，导出 unique_labels(labels)。输入是字符串列表：去掉每个标签两端空白，忽略空字符串，按 Unicode casefold 去重，保留第一次出现的去空白拼写及原始顺序。返回新列表。test_labels.py 已包含验收测试，不得修改。
</task>

<verification_loop>
同步执行 python3 -m unittest -v test_labels，等待命令完成，确保测试通过后再报告。
</verification_loop>

<action_safety>
先读取并应用 karpathy-guidelines skill（如当前宿主提供）；仅创建 labels.py，禁止修改 test_labels.py，禁止操作本工作区以外的文件，不执行 git add、git commit、git push，不访问网络，不修改配置或安装依赖。不要把测试交给后台任务。
</action_safety>

<structured_output_contract>
报告修改的文件、实现的行为、测试命令与结果，以及遇到的问题。
</structured_output_contract>
```

## 3. 验收测试原文

```python
import unittest

from labels import unique_labels


class UniqueLabelsTests(unittest.TestCase):
    def test_strips_and_deduplicates_without_losing_first_spelling(self):
        self.assertEqual(unique_labels(["  Alpha ", "beta", "ALPHA", " Beta ", "Gamma"]), ["Alpha", "beta", "Gamma"])

    def test_ignores_blank_labels_and_handles_empty_input(self):
        self.assertEqual(unique_labels(["", " \t ", "One", "  "]), ["One"])
        self.assertEqual(unique_labels([]), [])

    def test_uses_unicode_casefold_for_deduplication(self):
        self.assertEqual(unique_labels([" Straße ", "STRASSE", " Élan ", "élan"]), ["Straße", "Élan"])


if __name__ == "__main__":
    unittest.main()
```

## 4. 首次运行：2 分钟超时与 Headroom 卡住

派发命令：

```bash
node /home/cpf/.agents/skills/agy-delegate/scripts/relay.mjs \
  --brief /tmp/agy-delegate-smoke-brief-50J4xB.txt \
  --cd /tmp/agy-delegate-smoke.50J4xB \
  --out-dir /tmp/agy-delegate-smoke-results-50J4xB \
  --print-timeout 2m --timeout 3m
```

`result.json` 关键字段：

```json
{
  "tool": "agy",
  "agyVersion": "1.5.22",
  "agentMode": "auto",
  "toolPermission": "always-proceed",
  "startedAt": "2026-12-03T12:50:05.043Z",
  "finishedAt": "2026-12-03T12:52:21.990Z",
  "status": "failed",
  "exitCode": 3,
  "finalMessage": "",
  "touchedFiles": ["?? test_labels.py"]
}
```

`agy.log` 中与阻塞有关的行为：

```text
I1203 20:50:36.071175     146 mcp_manager.go:1013] MCP: 1 server(s) still connecting after 30s: headroom
I1203 20:51:06.070486     146 mcp_manager.go:1013] MCP: 1 server(s) still connecting after 1m0s: headroom
I1203 20:51:36.071284     146 mcp_manager.go:1013] MCP: 1 server(s) still connecting after 1m30s: headroom
I1203 20:52:06.070472     146 mcp_manager.go:1013] MCP: 1 server(s) still connecting after 2m0s: headroom
W1203 20:52:20.465453       1 poll.go:182] Print mode: print timeout after 2m0s with turn in progress after 4739 polls (printed=0)
E1203 20:52:20.466559    2699 turn.go:108] Failed to append MCP servers from specs: context canceled
```

标准错误：

```text
[agy] print timeout after 2m0s with turn in progress; returning partial output
error: print timeout after 2m0s with the turn still in progress; the response is partial
AGY_ERROR: {"short_error":"print timeout after 2m0s with turn in progress; the response is partial","status":"DEADLINE_EXCEEDED","retryable":false,"reason":"print_timeout"}
```

仓库中只有预先写入的 `test_labels.py`，没有 `labels.py`。`touchedFiles` 里的 `?? test_labels.py` 是测试开始在派发前放入的文件，不代表实现改动。

同一份日志还记录了全局规则截断：

```text
E1203 20:50:30.475721    2699 rules.go:595] Global rule truncated from 38122 characters to 23701 characters
```

这与既有记录一致，本次不构成新的阻塞原因。

## 5. 移除 Headroom MCP

执行 `agy mcp remove headroom`，标准输出与标准错误都重定向到 `/dev/null`，会话中没有回显配置内容。命令退出码为 0。

用仓库脱敏副本核对：`~/.gemini/config/mcp_config.json` 的 `mcpServers` 中不再有 `headroom` 键；语义比较 `prepare_pull` 结果与仓库副本相等，断言通过。

随后执行 `./pull.sh`：

```text
pull: updated: agy-mcp: /home/cpf/code-inside/agc/agy/mcp_config.json
pull: updated=1 would_update=0 unchanged=100 missing=0 protected_slots=45
```

`git status` 显示工作树干净。

## 6. 重试：10 分钟超时

```bash
node /home/cpf/.agents/skills/agy-delegate/scripts/relay.mjs \
  --brief /tmp/agy-delegate-smoke-results-50J4xB/brief.txt \
  --cd /tmp/agy-delegate-retry.vPra6k \
  --out-dir /tmp/agy-delegate-retry-results-vPra6k \
  --print-timeout 10m --timeout 11m
```

`result.json` 关键字段：

```json
{
  "agyVersion": "1.5.23",
  "agentMode": "auto",
  "toolPermission": "always-proceed",
  "startedAt": "2026-12-03T12:56:11.246Z",
  "finishedAt": "2026-12-03T12:56:42.479Z",
  "status": "completed",
  "exitCode": 0,
  "touchedFiles": ["?? __pycache__/", "?? labels.py", "?? test_labels.py"]
}
```

宿主侧计时：`[took 31.39s]`。

生成的实现：

```python
def unique_labels(labels: list[str]) -> list[str]:
    """Return stripped, non-empty labels deduplicated by Unicode casefold in first-seen order."""
    seen: set[str] = set()
    result: list[str] = []
    for label in labels:
        cleaned = label.strip()
        if not cleaned:
            continue
        key = cleaned.casefold()
        if key not in seen:
            seen.add(key)
            result.append(cleaned)
    return result
```

宿主导出 `agy` 的最终报告摘要：创建了 `labels.py`，同步执行 `python3 -m unittest -v test_labels`，退出码 0，3 个测试用例通过。

宿主独立复跑：

```text
test_ignores_blank_labels_and_handles_empty_input ... ok
test_strips_and_deduplicates_without_losing_first_spelling ... ok
test_uses_unicode_casefold_for_deduplication ... ok
----------------------------------------------------------------------
Ran 3 tests in 0.000s

OK
```

日志中的模型与模式：

```text
I1203 20:56:16.417957       1 model_config_manager.go:375] Propagating selected model override to backend: label="Gemini 4 Hydrogen (Medium)"
*98|I1203 20:56:17.958463     356 manager.go:1813] SetCycleMode called: auto
```

重试没有出现 `MCP: ... still connecting` 行。

## 7. 超时参数的分层

`agy help` 原文：

```text
--print-timeout                 Optional time limit for print mode; 0 waits until the turn completes (default 0s)
```

`relay.mjs` 的 `DEFAULT_PRINT_TIMEOUT` 为 `30m`，默认看门狗为 `--print-timeout` 加 60 秒宽限；显式 `--timeout` 会覆盖该默认值。首次运行的 2 分钟来自本次显式传入的 `--print-timeout 2m`，与技能默认值无关。

## 8. 证据边界

首次失败发生在 Headroom MCP 持续连接期间，日志能证明它占用了回合且最终被取消；Headroom 服务端为何没有完成握手，本次未排查。重试成功只说明移除该 MCP 后任务可以完成，不证明它是唯一可能的阻塞来源。`agy mcp remove` 是否原本会回显凭据未实测，本次只记录了输出被丢弃这一事实。
