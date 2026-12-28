# copilot-api Bun `workspaces.catalog` 收口、postgres v4 升级与长耗时 `pre-push` SSH 断连

> Source: 本机 `/home/cpf/code-inside/copilot-api`（Bun `1.5.0`、commit `c671b616`、`.git/hooks/pre-push`、`eslint.base.mjs`）及独立 `/tmp` workspace 验证
> Collected: 2026-12-28
> Published: Unknown

## 1. 根仓单边升级导致的 Workspace 类型冲突

2026-12-28 检查 `copilot-api` 暂存区时，根 `package.json` 单独将以下三项升级而子包未同步：

- `postgres`：根 `4.3.0` vs `packages/runtime/package.json` & `packages/cluster/package.json` 仍为 `3.4.7`
- `ioredis`：根 `6.2.0` vs `packages/runtime` & `packages/cluster` 仍为 `5.8.2`
- `@opencode-ai/models`：根 `0.0.168` vs `packages/runtime` 仍为 `0.0.166`

`bun run typecheck` 暴露 2 处 `TS2345` 错误（`tests/postgres-usage-store.test.ts:146` 与 `tests/token-usage-postgres-queries.test.ts:159`）：根包导入的 `postgres@4.3.0` `Sql<{}>` 传给期待 `postgres@3.4.7` `Sql` 的 `packages/cluster` 函数时因 `ParsedOptions` 新增字段（`onnotice`/`onparameter`/`onclose`）报错。

## 2. Bun `workspaces.catalog` 单源收口与 `postgres` v4 破坏性变更

### 2.1 `workspaces.catalog` 配置与 `bun update --latest` 联动

将根仓与 `packages/core`、`packages/cluster`、`packages/runtime`、`desktop` 共享的 17 个依赖统一移入根 `package.json` 的 `workspaces.catalog`（使用 `{ "packages": ["packages/*", "desktop", "website"], "catalog": { ... } }` 对象形式），各子包与根仓引用均改为 `"catalog:"`。

收口清单（17 项）：`@eslint/js`、`@opencode-ai/models`、`@types/bun`、`consola`、`eslint`、`eslint-config-flat-gitignore`、`eslint-config-prettier`、`eslint-plugin-prettier`、`eslint-plugin-unused-imports`、`globals`、`happy-dom`、`ioredis`、`postgres`、`prettier`、`typescript`、`typescript-eslint`、`zod`。

验证行为：

- 在独立 `/tmp` workspace 中测试 Bun `1.5.0` 的 `bun update --latest`：命令直接写回根 `package.json` 的 `workspaces.catalog` 版本，全部子包自动同步。
- 在 `copilot-api` 执行 `bun update --latest --dry-run` 正常识别并列出 `catalog` 待更新版本。

### 2.2 `postgres@4.3.0` `sql.array()` / `tx.array()` 移除修复

升级至 `postgres@4.3.0` 后，`bun run typecheck:all` 报错指出 `v4` 移除了 `Sql.array()` / `TransactionSql.array()` 辅助方法（`node_modules/postgres/README.md` v4 升级说明确认直接传 JS 数组与类型转换即可）。

修复 2 处调用（commit `c671b616`，共改 8 个文件 `+222/-219`）：

- `packages/cluster/src/config/postgres-client-api-keys.ts:233`：`id = ANY(${tx.array([...deleteIds])}::text[])` 改为 `id = ANY(${[...deleteIds]}::text[])`
- `packages/cluster/src/usage/postgres-usage-store.ts:169`：`sql\`api_key_id = ANY(${sql.array(apiKeyId)}::text[])\`` 改为 `sql\`api_key_id = ANY(${apiKeyId}::text[])\``

修复后 `bun run check:all` 通过（耗时 207.4s：`lint:all --fix`、`build`、`build:desktop`、`test:full` 6,879 pass / 47 skip / 0 fail、`typecheck:all` 0 errors、`lint:all` 0 issues）。

## 3. 长耗时 `pre-push` hook 触发 SSH 空闲断连与内存观察

- `eslint.base.mjs:27` 启用 `tseslint.configs.recommendedTypeChecked` 与 `projectService: true`，且 `check:all` 在头部执行 `lint:all --fix`、末尾再执行一次无 `--cache` 的 `lint:all`。运行期间 `desktop` ESLint 子进程实测 RSS 约 1.65 GB（同批已退出的疑似根 ESLint 进程曾记录 3.6 GB 观测值，因进程已退出未独立复测峰值）。
- 执行 `git push origin dev` 时，`.git/hooks/pre-push` 运行 `bun run check:all` 耗时约 3.5 分钟；远端 SSH 会话在此期间无数据传输，在最后一步 `eslint .` 完成前由远端断开（实测 stderr 报 `Connection to ssh.github.com closed by remote host.`），随后 `git push` 退出码 `141`（`SIGPIPE`）。
- 使用 `GIT_SSH_COMMAND="ssh -o ServerAliveInterval=30 -o ServerAliveCountMax=10" /usr/bin/git push origin dev` 后，`pre-push` 耗时 209.0s 全绿完成并成功推送 `283a4ba7..abb8990b dev -> dev`。
