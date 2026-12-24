# policy.py 的 Authorization Bearer/Basic 环境变量引用整值脱敏修复

> Source: 本仓库 `src/agc_sync/policy.py`、`tests/test_sync.py`、`omp/agent/mcp.json`、`git diff`、`python3 -m unittest discover -s tests -v` 与 `./pull.sh` 输出；2026-12-25 整理
> Collected: 2026-12-25
> Published: Unknown

验证级别：`[RUN]` = 本机命令执行输出；`[SRC]` = 仓库源码直读。

## 1. 现象与根因（2026-12-25）`[RUN]` `[SRC]`

- 2026-12-25 将 `/home/cpf/.omp/agent/mcp.json` 的 `context7` 改为远程 HTTP 并写入 `"Authorization": "Bearer ${CONTEXT7_API_KEY}"` 后，首次运行 `./pull.sh` 将其同步到 `omp/agent/mcp.json`，结果被错误脱敏为 `"Authorization": "Bearer <REDACTED>}"`（尾部多出一个残余 `}`）。
- 根因与 `2026-12-13` 修复裸 `${ENV_VAR}` 截断属同一类问题，出在 `src/agc_sync/policy.py` 两处正则：
  1. `AUTH_VALUE`（原第 35–39 行）写成 `r"(?P<value>(?:Bearer|Basic)\s+[^'\" ,}]+|[^'\" ,}]+)"`，字符类排除 `}`，匹配 `Bearer ${CONTEXT7_API_KEY}` 时在 `}` 之前提前截断。
  2. `SAFE_VALUE`（原第 54–58 行）仅放行裸 `${VAR}` 与 `(?:Bearer|Basic)\s+<REDACTED>`，未放行带认证方案前缀的 `(?:Bearer|Basic)\s+\$\{[A-Z][A-Z0-9_]*\}`。

## 2. 源码修复与整值边界 `[SRC]`

修改 `src/agc_sync/policy.py`：

- `AUTH_VALUE` 改为允许 `${ENV_VAR}` 作为候选值的完整原子片段重复组合（与 `SENSITIVE_ASSIGNMENT` 保持同一整值策略）：

```python
AUTH_VALUE = re.compile(
    r"(?P<prefix>['\"]?Authorization['\"]?\s*[:=]\s*['\"]?)"
    r"(?P<value>(?:(?:Bearer|Basic)\s+)?(?:\$\{[A-Z][A-Z0-9_]*\}|[^'\"\s,}])+)",
    re.IGNORECASE,
)
```

- `SAFE_VALUE` 将 `Bearer` / `Basic` 后的纯环境变量引用纳入整值白名单：

```python
SAFE_VALUE = re.compile(
    r"^(?:<REDACTED>|REDACTED|\$\{[A-Z][A-Z0-9_]*\}|"
    r"(?:Bearer|Basic)\s+(?:<REDACTED>|\$\{[A-Z][A-Z0-9_]*\})|['\"]?['\"]?|null|none)$",
    re.IGNORECASE,
)
```

- 整值约束效果：纯 `"Authorization": "Bearer ${CONTEXT7_API_KEY}"` 与 `"Authorization": "Basic ${API_CRED}"` 命中 `SAFE_VALUE` 原样保留（`count == 0`）；带拼接后缀的 `"Authorization": "Bearer ${CONTEXT7_API_KEY}leaked-tail"` 与真实密钥 `"Authorization": "Bearer real-secret"` 不满足整值白名单，均整体替换为 `"Authorization": "Bearer <REDACTED>"`（`count == 2`）。

## 3. 新增测试与验证结果 `[RUN]`

- 在 `tests/test_sync.py:63-82` 新增 `test_pull_preserves_bearer_and_basic_env_references`，覆盖上述两条保留形态与两条脱敏形态。
- 修复后执行的验证：
  - `python3 -m unittest discover -s tests -v`：`60` 项测试全部通过，耗时 `0.194s`（`OK`）。
  - `python3 -m py_compile src/agc_sync/*.py sync.py`：通过。
  - `./pull.sh`：`updated=1`（`omp/agent/mcp.json`）、`would_update=0`、`unchanged=108`、`missing=2`（既有缺失项 `rtk.ts`、`win-ntf-notify.ts`）、`protected_slots=50`。
  - `git diff omp/agent/mcp.json` 逐行核对：保留 `"Authorization": "Bearer ${CONTEXT7_API_KEY}"`，无残余 `}`，无明文凭据。
  - `git diff --check` 无输出；工作树无新增 symlink。
