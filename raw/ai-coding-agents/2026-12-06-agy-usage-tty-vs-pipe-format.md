# `agy usage` CLI TTY 与管道双输出格式实测

> Source: 本机 `/home/cpf/.local/bin/agy` `agy usage` 输出与用户同日 TTY 输出对照，2026-12-06
> Collected: 2026-12-06
> Published: 2026-12-06

## 1. 用户 TTY 输出（本地时区 `UTC+8`，显示 `CST`）

```text
agy usage
Quota:
Gemini Models          Weekly Limit Remaining     95%   2026-12-13 12:04 CST
Gemini Models          Five Hour Limit Remaining  100%  2026-12-06 23:00 CST
Claude and GPT models  Weekly Limit Remaining     50%   2026-12-13 12:57 CST
Claude and GPT models  Five Hour Limit Remaining  100%  1970-01-01 08:00 CST
```

- 当 5 小时窗口已开始计时时，重置时间随请求变化（同日 `18:40` 另一份 TTY 输出中 `Gemini Models Five Hour Limit Remaining` 为 `87% 2026-12-06 23:00 CST`）。
- 当 `Five Hour Limit Remaining` 为 `100%` 且尚未启动 5 小时窗口时，TTY 显示 `1970-01-01 08:00 CST`（Unix epoch `0` 加上本地时区 `+08:00` 偏移）。

## 2. 非 TTY 管道输出（`agy usage 2>&1 | cat -A`，耗时约 10 秒）

```text
Gemini Models^IWeekly Limit Remaining^I90%^I2026-12-13T04:04:31Z$
Gemini Models^IFive Hour Limit Remaining^I84%^I2026-12-06T15:00:27Z$
Claude and GPT models^IWeekly Limit Remaining^I50%^I2026-12-13T04:57:20Z$
Claude and GPT models^IFive Hour Limit Remaining^I100%^I1970-01-01T00:00:00Z$
```

- 非 TTY 模式下不输出 `Quota:` 表头，字段改为单个制表符 `\t` 分隔，时间字段改为 UTC ISO-8601（末尾带 `Z`）。
- `1970-01-01T00:00:00Z` 对应 TTY 下的 `1970-01-01 08:00 CST`，`2026-12-06T15:00:27Z` 对应 `2026-12-06 23:00 CST`（相差 8 小时）。
- 单次执行实测耗时 `10s`（超过 Herdr `tab_bar_right` 命令 4 秒超时上限，适合通过后台刷新共享缓存使用）。
