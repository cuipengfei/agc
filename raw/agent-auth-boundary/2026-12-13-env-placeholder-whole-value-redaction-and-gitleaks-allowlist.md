# 占位符脱敏的整值边界与 gitleaks 扩展配置的规则覆盖

> Source: 本仓库 `src/agc_sync/policy.py`、`tests/test_sync.py`、`.gitleaks.toml` 与提交 `771cd30`、`bc80319`、`f084ce6`，2026-12-13；本机 gitleaks 运行
> Collected: 2026-12-13
> Published: Unknown

## 原始缺陷（9ff1981）

提交 `f084ce6` 之前，`SENSITIVE_ASSIGNMENT` 的值分支是：

```text
(?P<value>(?![\[{])[^'\"\s,}\]]+)
```

字符类排除 `}`，所以 `"apiKey": "${AISTUDIO2API_KEY}"` 只匹配到 `${AISTUDIO2API_KEY`，替换后仓库副本成为 `"apiKey": "<REDACTED>}"`。这是同步时实际看到的形态。

## 首次修复引入了混合值回归（未提交）

第一次修复把 `${ENV_VAR}` 加为第一分支：

```text
(?P<value>\$\{[A-Z][A-Z0-9_]*\}|(?![\[{])[^'\"\s,}\]]+)
```

纯 `${AISTUDIO2API_KEY}` 命中 `SAFE_VALUE` 的 `\$\{[A-Z][A-Z0-9_]*\}` 后原样保留，`<REDACTED>}` 的截断问题消失。但正则仍允许前缀匹配：`${ENV_VAR}private-value` 只有 `${ENV_VAR}` 一段被白名单放行，后面的 `private-value` 原样入库。该版本没有提交，顾问审查指出后重做。

## 最终修复（f084ce6）

```text
(?P<value>(?![\[{])(?:\$\{[A-Z][A-Z0-9_]*\}|[^'\"\s,}\]])+)
```

整个值作为一个重复片段；纯 `${ENV_VAR}` 仍命中安全白名单，任何前后缀或拼接都整体替换为 `<REDACTED>`。

回归用例：

- 保留：`"apiKey": "${AISTUDIO2API_KEY}"`、`"apiKey": "{env:OPENCODE_API_KEY}"`、`apiKey=${AISTUDIO2API_KEY}`
- 整体脱敏：`"apiKey": "${ENV_VAR}private-value"`、`"apiKey": "prefix-${ENV_VAR}"`、`"apiKey": "prefix-${ENV_VAR}-suffix"`、`apiKey=${ENV_VAR}private-value`、`"apiKey": "${ENV_A}${ENV_B}"`

测试结果：`python3 -m unittest tests/test_sync.py -v` 27 项全部通过；`python3 -m py_compile src/agc_sync/*.py sync.py` 退出 0。

## gitleaks 里重声明规则会顶掉内置规则

`.gitleaks.toml` 用的是 `[extend] useDefault = true`。提交 `771cd30` 为压掉合成 fixture，新增了 `[[rules]] id = "curl-auth-header"` 与 `[[rules]] id = "generic-api-key"`，每个只带 `[[rules.allowlists]]`。提交 `bc80319` 把这两段删掉，改成顶层 `[allowlist]`（路径与整行正则做条件）。

原因：扩展配置里用同名 `id` 重声明规则，替换的是该条内置规则，而不是只附加允许项。实测中系统 `/usr/bin/gitleaks` 在该规则桩下连 `generic-api-key` 也漏报；提交 hook 的 v8.24.2 二进制仍能命中。保留内置检测的写法是顶层 `[allowlist]` 或规则内允许项，不重建规则本体。

当前 allowlist 保留 `<TAILSCALE_IP>`、`<HOSTNAME>`、`<USER>`、`<REDACTED>` 等占位符，以及 `defaultKeys` / `baseDefaultKeys` 的键盘快捷键假阳性。

## 扫描与同步结果

- `gitleaks` 按 `.gitleaks.toml` 扫描全部 14 个改动或新增文件，0 findings（退出码 0）。
- 在内存中从活配置提取凭据字面量，反向比对仓库 `omo/`、`opencode/` 的改动文件，0 命中；只覆盖长度不少于 4 的候选值。
- `./pull.sh` 后 `./sync.py status`：106 项 `unchanged`、0 项待更新、`protected_slots=50`；`missing` 2 项是历史上已归档到 `deprecated/` 的 `opencode-plugin-rtk` 与 `opencode-plugin-win-ntf-notify`。
