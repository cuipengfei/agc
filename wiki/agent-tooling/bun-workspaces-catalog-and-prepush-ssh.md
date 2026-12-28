# Bun `workspaces.catalog` 统一工作区版本与长耗时 `pre-push` SSH 断连

> Sources: `/home/cpf/code-inside/copilot-api` (`package.json`, `bunfig.toml`, `eslint.base.mjs`, `.git/hooks/pre-push`, commits `c671b616`、`65e2f78e`, GitHub Actions runs `52275465767`、`52275465718`、`52308462632`、`52308462218`、`52308462224`、`52308462358`) 与 Bun `1.5.0` 独立测试, 2026-12-28
> Raw: [copilot-api Bun `workspaces.catalog` 收口、postgres v4 升级与长耗时 `pre-push` SSH 断连](../../raw/agent-tooling/2026-12-28-bun-workspaces-catalog-postgres-v4-and-ssh-keepalive.md); [copilot-api 升级后干净 CI 暴露的 `redis-parser` 传递依赖断裂与 Bun isolated linker 假绿](../../raw/agent-tooling/2026-12-28-ioredis-v6-redis-parser-ci-failure-and-bun-isolated-linker.md)
> Updated: 2026-12-28

## Overview

在 Bun monorepo 中，仅在根 `package.json` 升级共享依赖会使工作区子包停在旧版本并引发跨包类型冲突；将共享版本收口到根 `workspaces.catalog` 后，`bun update --latest` 会同步更新全部子包。同时，耗时数分钟的 `pre-push` 门禁会令无数据交互的 SSH 推送连接在结尾阶段被远端断开并报 `exit code 141`。此外，这类大版本收口升级还会暴露借用传递依赖的测试在干净 CI 下断裂，而本机 `node_modules/.bun` 旧残留会让本地门禁假绿。

## `workspaces.catalog` 联动升级与 `postgres` v4 变更

当根 `package.json` 单边升级 `postgres`（`4.3.0`）、`ioredis`（`6.2.0`）和 `@opencode-ai/models`（`0.0.168`），而 `packages/runtime` 与 `packages/cluster` 仍声明 `postgres@3.4.7`、`ioredis@5.8.2`，且 `packages/runtime` 仍声明 `@opencode-ai/models@0.0.166` 时，`bun run typecheck` 在 `tests/postgres-usage-store.test.ts:146` 与 `tests/token-usage-postgres-queries.test.ts:159` 报 `TS2345` 类型不兼容（`ParsedOptions` 新增 `onnotice`/`onparameter`/`onclose`）。

在根 `package.json` 将 `workspaces` 改写为 `{ "packages": ["packages/*", "desktop", "website"], "catalog": { ... } }`，并把根仓与各子包共用的 17 个依赖版本统一改为 `"catalog:"` 后：

- 在独立 `/tmp` workspace 验证 Bun `1.5.0` 的 `bun update --latest` 会直接写回根 `workspaces.catalog`，全工作区子包版本随之同步；`copilot-api` 根目录执行 `bun update --latest --dry-run` 正常解析出待升版本。
- 随 `postgres@4.3.0` 对齐暴露出的 v4 破坏性变更（移除 `Sql.array()` / `TransactionSql.array()`），将 `packages/cluster/src/config/postgres-client-api-keys.ts:233` 与 `packages/cluster/src/usage/postgres-usage-store.ts:169` 的 `.array(...)` 替换为直接传入数组后，`bun run check:all`（含 `lint:all --fix`、`build`、`build:desktop`、`test:full` 6,879 pass / 47 skip / 0 fail、`typecheck:all`、`lint:all`）于 207.4s 全部通过（commit `c671b616`）。

## 升级后干净 CI 暴露的传递依赖断裂与 Bun isolated linker 假绿

`c671b616` 把 `ioredis` 推到 `6.2.0` 后，该版本移除了对外部包 `redis-parser` 的依赖（改用内置 `./resp/decoder`），而 `packages/cluster/tests/redis-rate-limit-store.test.ts` 一直经 `createRequire(requireRedis.resolve("ioredis"))("redis-parser")` 借用这条传递依赖，在 mock TCP Redis 服务端里解析客户端发来的 RESP 命令；干净 CI 环境 `bun install --frozen-lockfile` 后加载即报 `Cannot find package 'redis-parser'`（GitHub Actions runs `52275465767`、`52275465718`）。

本地 `check:all` 当时全绿属假绿：本机 `node_modules/.bun/node_modules/redis-parser` 残留 `2026-12-25` 旧安装指向 `redis-parser@3.0.0` 的软链，掩盖了锁文件已删包的事实。原地重装后的绿灯只能证明现有 `node_modules` 跑得通；涉及删减传递依赖的升级，须靠干净目录 `bun install --frozen-lockfile` 或 CI 兜底验证。

`bunfig.toml` 启用 `linker = "isolated"`，各包依赖隔离在 `.bun/<pkg>@<ver>/node_modules/` 下；即使把 `redis-parser` 补进 `packages/cluster` 的 `devDependencies`，`createRequire(...resolve("ioredis"))` 仍以 `.bun/ioredis@6.2.0/...` 为基准路径解析，不保证命中。最终修复（commit `65e2f78e`，`+145/-27`）是在测试文件内联 63 行零依赖增量 RESP 命令解析器 `createRespCommandParser`（18–80 行），并补 4 组边界测试（508–581 行：逐字节拆包、5 种非法帧、流结束截断、回调抛错停止管道），彻底删除外部 `redis-parser` 依赖；`pre-push` `check:all`（6,887 pass / 47 skip / 0 fail，224.42s）通过后推送 `abb8990b..65e2f78e`，4 个 GitHub Actions workflow 全部转绿（runs `52308462632`、`52308462218`、`52308462224`、`52308462358`）。

## 长耗时 `pre-push` 引发的 SSH `SIGPIPE`（141）

`copilot-api` 的 `eslint.base.mjs:27` 启用 `tseslint.configs.recommendedTypeChecked` 与 `projectService: true`，且 `check:all` 头尾各运行一次无 `--cache` 的 `lint:all`（运行中 `desktop` ESLint 子进程实测 RSS 约 1.65 GB），整套 `.git/hooks/pre-push` 耗时约 3.5 分钟。

在长耗时本地钩子期间，`git push origin dev` 已打开的远端 SSH 通道处于静默空闲状态，会在最后一步 `eslint .` 完成前触发 `Connection to ssh.github.com closed by remote host.`，导致后续管道写入以 `exit code 141`（`SIGPIPE`）失败。为 `git push` 传入 `GIT_SSH_COMMAND="ssh -o ServerAliveInterval=30 -o ServerAliveCountMax=10"` 保持心跳后，`check:all`（209.0s）跑完并成功推送 `283a4ba7..abb8990b dev -> dev`。

## See Also

- [uv-bun：工具更新、旧会话兼容与实装验收](uv-bun-orchestration-and-verification.md) — `uv-bun` 全局包与 Bun GitHub 依赖处理
- [配置与代码任务的范围控制、恢复与验证](scope-control-and-verification-discipline.md) — 门禁验证纪律
