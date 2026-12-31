# mise 冷静期与 uv-bun 目标版本及日历版本验收

> Source: 2026-12-31 任务提供的本机实测、OCR 审查与修复验收记录；本轮核对 uv-bun/lib/uv-bun/packages.js、uv-bun/lib/uv-bun/summary.js、uv-bun/bin/uv-bun-regression.test.js、uv-bun/bin/uv-bun.test.js 与 /home/cpf/.config/mise/config.toml
> Collected: 2026-12-31
> Published: 2026-12-31

## 来源与核对边界

以下运行结果来自任务提供的既有一手实测记录，本轮入库不重新运行升级、回归测试或变异测试。现行源码和配置已只读核对：mise 子进程环境、手动升级提示、目标版本传递、mise 专用比较器与对应测试断言均与修复记录一致。本文只保存必要事实，不保存完整会话或任何凭据。

## 默认冷静期与版本隐藏

- 实测 mise 本体版本为 `2026.12.23`。对支持发布时间戳的后端（含 `go:`、`github:`），默认 `minimum_release_age` 为 `24h`；未显式赋值时不会出现在 `mise settings` 的非默认输出中。默认设置输出没有该项，不代表冷静期关闭。
- 2026-12-31 实测 `proxy.golang.org` 已同步 sip `v0.10.4`，模块时间戳为 `2026-12-31 12:25:44 CST`；默认 `mise ls-remote` 仍停在 `0.10.1`，告警为 `3 newer ... releases hidden by minimum_release_age`。
- tuios `v0.14.0` 的发布时间为 `2026-12-31 01:52:11 CST`，同样被默认冷静期隐藏。
- 传入 `MISE_MINIMUM_RELEASE_AGE=0` 后，sip `v0.10.4` 与 tuios `v0.14.0` 均立刻可见。这一对照定位到发布时间过滤，而不是模块代理未同步。

| 查询入口 | 记录中的结果 |
|---|---|
| `mise ls-remote go:github.com/Gaurav-Gosain/sip/cmd/sip` | 默认停在 `0.10.1`；有 `3 newer ... releases hidden by minimum_release_age` 告警 |
| `MISE_MINIMUM_RELEASE_AGE=0 mise ls-remote go:github.com/Gaurav-Gosain/sip/cmd/sip` | sip `v0.10.4` 立刻可见 |
| `MISE_MINIMUM_RELEASE_AGE=0 mise ls-remote github:Gaurav-Gosain/tuios` | tuios `v0.14.0` 立刻可见 |

## 双层关闭冷静期

- 全局配置 `/home/cpf/.config/mise/config.toml` 的 `[settings]` 显式设置 `minimum_release_age = "0s"`，让普通 mise 调用不再等默认 `24h`。
- `uv-bun/lib/uv-bun/packages.js` 的 `miseTools` 先展开 `process.env`，再写入 `MISE_MINIMUM_RELEASE_AGE=0s` 与 `MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE=0s`。后写的固定值覆盖外部环境变量；即使父 shell 配置为 `7d`，该更新路径仍使用 `0s`。
- `mise self-update -y`、`mise outdated --global`、`mise upgrade --global` 均使用同一份固定环境。配置层负责日常 mise 行为，调用层保证 uv-bun 的检查与升级不受外部环境设置影响。
- 当前全局 `[tools]` 还声明 `go = "latest"`；Go 本体与 sip 均由 mise 全局托管并随 `uv-bun --up` 自动更新。

## OCR 暴露的缺陷与修复

### 手动提示与自动执行分叉

`--check` 原先打印裸 `mise self-update -y` 和 `mise upgrade --global`。父 shell 如果带 `MISE_MINIMUM_RELEASE_AGE=7d` 等设置，复制提示执行的行为会与 `--up` 的固定环境分叉。

现行提示与实际执行对应：

- 本体提示为 `MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE=0s mise self-update -y`。
- 托管工具提示为 `MISE_MINIMUM_RELEASE_AGE=0s mise upgrade --global`。
- `uv-bun/bin/uv-bun.test.js` 的真实终端冒烟断言已同步更新为上述提示。
- `uv-bun/bin/uv-bun-regression.test.js` 以外部冷静期 `7d` 覆盖场景检查提示和子进程环境，并检查只读模式不执行升级。

### 命令成功不等于到达目标版本

`miseTools` 原先只传升级前后版本，没有传 `updates.get(name)?.to`。升级命令退出 `0`、实际仍低于候选目标时，可能误报 `Up to date`。

- 现行调用为 `recordMiseUpgrade(name, from, to, updates.get(name)?.to)`，将检查阶段的候选目标交给升级后汇总验收。
- 直接套用 `summary.js` 原有严格 SemVer `meetsTarget()` 会拒绝带前导零的日历版本，例如 `2025.02.19`。因此新增 `meetsMiseTarget` 与 `recordMiseUpgrade`，只用于 mise 托管工具路径。
- `meetsMiseTarget` 对相同字符串直接接受；不同值若都是点分纯数字，则逐段用 `BigInt` 比较，缺失段按 `0` 处理，允许前导零且不受普通数字精度限制。非纯数字的不同值退回原有严格 SemVer 比较。
- npm 包仍走原有 `meetsTarget()`，没有放宽严格 SemVer 规则。稳定目标不接受预发布实装版本。
- 目标已知时，实装版本低于目标、无法比较或缺失均记为 `failed`；命令退出成功不能替代实装版本验收。mise 升级后工具从列表消失也记失败。
- 回归测试覆盖 sip 未达目标与日历版本比较；日历目标 `2025.02.19` 能接受数值相同的 `2025.2.19`，拒绝较低的 `2025.2.9`。

## 已有修复验收记录

| 验收 | 命令或作用域 | 结果 |
|---|---|---|
| 修复前回归 | 手动提示分叉；命令成功但未达目标 | 先复现两项回归，再修复 |
| 仓库隔离测试 | `bun test uv-bun/bin/uv-bun-regression.test.js uv-bun/lib/uv-bun-tests/summary.test.ts` | `85 pass / 0 fail` |
| 变异测试 | `meetsMiseTarget` | 杀死 `8` 个行为变更变异体；剩余 `4` 个与原代码等价 |
| 真实宿主机升级 | `uv-bun --up` 的 `mise self-update` | 输出 `Selected mise 2026.12.23 (minimum release age: 0s)` |
| 真实宿主机升级 | `uv-bun --up` 的 `mise upgrade --global` | 解析 `5` 项工具成功 |

这里的 `85 pass / 0 fail`、变异测试与宿主机输出均是既有实测，不是本轮入库重跑所得。它们分别验证隔离行为、比较器对行为变更的敏感性和真实 mise 更新路径，不据此声称其他更新步骤或运行中服务都已验收。
