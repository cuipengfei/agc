# Agent 配置的脱敏与扫描边界：占位符整值匹配与 gitleaks 规则覆盖

> Sources: 本仓库 `src/agc_sync/policy.py`、`tests/test_sync.py`、`.gitleaks.toml` 与提交 `771cd30`、`bc80319`、`f084ce6`，2026-12-13；本机 gitleaks 运行；`src/agc_sync/policy.py` `AUTH_VALUE`/`SAFE_VALUE` 扩展与 `tests/test_sync.py` 60 项测试及 `./pull.sh` 验证，2026-12-25
> Raw: [占位符脱敏的整值边界与 gitleaks 扩展配置的规则覆盖](../../raw/agent-auth-boundary/2026-12-13-env-placeholder-whole-value-redaction-and-gitleaks-allowlist.md); [policy.py 的 Authorization Bearer/Basic 环境变量引用整值脱敏修复](../../raw/agent-auth-boundary/2026-12-25-policy-auth-header-env-placeholder-fix.md)
> Updated: 2026-12-25

## Overview

把配置同步进仓库时，脱敏规则要同时做到两件相反的事：真实凭据必须替换，`${ENV_VAR}` 这类引用必须原样保留。两件事都要求匹配以「整个值」为单位，而不是值的一段。扫描侧同理：gitleaks 的允许清单只能缩小命中，不能连带关掉内置规则。

## 占位符白名单必须匹配整个值

这次修复经历三版，缺陷并不相同。原始正则是 `(?P<value>(?![\[{])[^'\"\s,}\]]+)`，字符类排除 `}`，纯 `${AISTUDIO2API_KEY}` 只匹配到 `}` 之前，仓库副本变成 `<REDACTED>}`。第一版修复把 `${ENV_VAR}` 加为第一分支，截断问题消失，但留下了混合值回归：`${ENV_VAR}private-value` 只有前缀被白名单放行，后缀原样入库。最终版才把整个值作为重复片段：

```text
(?P<value>(?![\[{])(?:\$\{[A-Z][A-Z0-9_]*\}|[^'\"\s,}\]])+)
```

这样纯 `${ENV_VAR}` 仍命中安全白名单，而任何前缀、后缀或拼接形态（`${ENV_VAR}private-value`、`prefix-${ENV_VAR}`、`prefix-${ENV_VAR}-suffix`、`${ENV_A}${ENV_B}`，带不带引号）都整体替换为 `<REDACTED>`。对应的回归测试覆盖这五类混合值，加上三条应保留的引用形态。

一般规则：白名单项只能匹配候选值的全部，不能匹配候选值的前缀或子串。部分匹配等于把剩余部分当成安全内容。

### 2026-12-25 扩展：`Authorization` 头的 `Bearer` / `Basic ${ENV_VAR}` 同类修复

当 `omp/agent/mcp.json` 引入远程 HTTP MCP 头 `"Authorization": "Bearer ${CONTEXT7_API_KEY}"` 时，原 `AUTH_VALUE`（`src/agc_sync/policy.py` 第 35–39 行）因字符类排除 `}` 而在 `}` 之前提前截断，且 `SAFE_VALUE`（第 54–58 行）只认裸 `${VAR}` 与 `(?:Bearer|Basic)\s+<REDACTED>`，导致 `./pull.sh` 把它误脱敏为 `"Bearer <REDACTED>}"`。

按同一整值原则修补两处正则：`AUTH_VALUE` 将 `${ENV_VAR}` 作为候选值的完整原子片段重复组合（`(?P<value>(?:(?:Bearer|Basic)\s+)?(?:\$\{[A-Z][A-Z0-9_]*\}|[^'\"\s,}])+)`），`SAFE_VALUE` 放行 `(?:Bearer|Basic)\s+(?:<REDACTED>|\$\{[A-Z][A-Z0-9_]*\})`。新增单测 `test_pull_preserves_bearer_and_basic_env_references`（`tests/test_sync.py:63-82`）确认纯 `"Bearer ${CONTEXT7_API_KEY}"` 与 `"Basic ${API_CRED}"` 原样保留（`count == 0`），带拼接尾巴的 `"Bearer ${CONTEXT7_API_KEY}leaked-tail"` 与真实密钥 `"Bearer real-secret"` 均整体脱敏为 `"Bearer <REDACTED>"`（`count == 2`）。

## gitleaks 扩展配置里不要重声明内置规则

`.gitleaks.toml` 用 `[extend] useDefault = true`。为压掉测试 fixture 的假阳性，曾新增 `[[rules]] id = "curl-auth-header"` 与 `[[rules]] id = "generic-api-key"`，每段只写 `[[rules.allowlists]]`。这会把同名内置规则替换成一个只有允许项的规则桩，等于关掉该规则的检测。实测系统 `/usr/bin/gitleaks` 在该状态下连 `generic-api-key` 也漏报；提交 hook 的 v8.24.2 二进制仍能命中。

保留内置检测的写法：

- 顶层 `[allowlist]`，用 `paths` 加整行正则限定范围与条件；
- 或规则内允许项，但不重建规则本体。

允许清单里的占位符（`<TAILSCALE_IP>`、`<HOSTNAME>`、`<USER>`、`<REDACTED>`）只是放行已脱敏文本，不改变真实凭据的检测。

## 验证边界

- 同步工具测试：2026-12-13 基线 27 项全部通过；2026-12-25 增补 `Authorization` 头引用测试后全套 `60` 项测试全部通过（`0.194s`），`py_compile` 与 `./pull.sh`（`updated=1`、`unchanged=108`、`missing=2`、`protected_slots=50`）验证 `omp/agent/mcp.json` 干净保留 `Bearer ${CONTEXT7_API_KEY}`。
- gitleaks 扫描全部改动或新增文件，0 findings。
- 内存反向比对只覆盖长度不少于 4 字符的候选值；短值需要单独人工核对。
- `pull` 后的状态统计里，`protected_slots` 是命中计数，不是服务器数量，不能当成覆盖证明。

## See Also

- [Agent 凭据隔离层级与规模证据](agent-key-isolation.md) — 凭据留在 agent 进程外的分层方案
