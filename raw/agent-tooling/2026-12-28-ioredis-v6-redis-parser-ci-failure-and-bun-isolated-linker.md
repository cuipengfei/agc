# copilot-api 升级后干净 CI 暴露的 `redis-parser` 传递依赖断裂与 Bun isolated linker 假绿

> Source: 本机 `/home/cpf/code-inside/copilot-api`（commits `c671b616`、`abb8990b`、`65e2f78e`，`bunfig.toml`，`node_modules/.bun` 实况）及 GitHub Actions runs `52275465767`、`52275465718`、`52308462632`、`52308462218`、`52308462224`、`52308462358`
> Collected: 2026-12-28
> Published: Unknown

## 1. 故障现象：`abb8990b` 触发的 4 个 workflow 中 2 个失败

推送 `abb8990b` 后，GitHub Actions 4 个 workflow 中 `CI`（run `52275465767`，81s）与 `Redis rate-limit integration`（run `52275465718`，57s）失败，`Lint (gateway)`、`Lint (desktop)`、`Typecheck & Build` job 全绿。两个失败 run 的报错一致：

```text
packages/cluster/tests/redis-rate-limit-store.test.ts:
# Unhandled error between tests
error: Cannot find package 'redis-parser' from '/home/runner/work/copilot-api/copilot-api/node_modules/.bun/ioredis@6.2.0/node_modules/ioredis/built/index.js'
```

其余测试 `6866 pass / 44 skip`；`Shared config integration` 与 `Shared routing state` 两个 workflow 成功。

## 2. 根因：`ioredis@6.2.0` 移除传递依赖，测试借用路径断裂

- `ioredis@5.8.2` 的 `dependencies` 含外部包 `redis-parser@^3.0.0`；`ioredis@6.2.0` 改用内置 `./resp/decoder` 并从 `dependencies` 彻底移除 `redis-parser`（本机 `node_modules/ioredis/package.json` 核实）。
- 全仓唯一引用位置：`packages/cluster/tests/redis-rate-limit-store.test.ts` 顶部通过 `createRequire(requireRedis.resolve("ioredis"))("redis-parser")` 借用 `ioredis` 的传递依赖，供测试内自建 mock TCP Redis 服务端解析客户端发来的 RESP 命令。`c671b616` 升级后 `bun.lock` 删掉了 `redis-parser@3.0.0`，干净 CI 环境 `bun install --frozen-lockfile` 后加载即报错。
- 本机 `check:all` 未拦截的原因：`node_modules/.bun/node_modules/redis-parser` 留存 `2026-12-25` 旧安装指向 `../redis-parser@3.0.0/node_modules/redis-parser` 的软链；另在旧 `node_modules/.bun/ioredis@5.8.2/node_modules/` 下也残留 `redis-parser` 软链（目标 `redis-parser@3.0.0` 目录已不存在，属悬空）。Bun 解析模块时经旧目录兜底找到该包，掩盖了缺包问题。

## 3. `bunfig.toml` 与 `linker = "isolated"` 对补依赖方案的约束

`/home/cpf/code-inside/copilot-api/bunfig.toml` 全文：

```text
1  [test]
2  preload = ["./tests/setup.ts"]
3
4  [install]
5  minimumReleaseAge = 864000
6  linker = "isolated"
```

`linker = "isolated"` 模式下每个包依赖隔离在 `node_modules/.bun/<pkg>@<ver>/node_modules/`。若把 `redis-parser` 补进 `packages/cluster/package.json` 的 `devDependencies`，测试中 `createRequire(requireRedis.resolve("ioredis"))("redis-parser")` 以 `.bun/ioredis@6.2.0/...` 为基准路径解析，仍不保证命中，还必须改为从测试文件直接导入。因此弃用补依赖方案。

## 4. 修复：内联零依赖 RESP 命令解析器（commit `65e2f78e`）

提交 `65e2f78eae07cadf6ebf2ed73253b4026369abdb`（`test(cluster): replace external redis-parser with inline RESP command parser`，`packages/cluster/tests/redis-rate-limit-store.test.ts` 1 file changed，`+145/-27`）：

- `createRespCommandParser`（文件 18–80 行）：按字节增量的 RESP 数组命令解析器，支持任意拆包与粘包/pipelining、含 `\r\n` 与多字节 UTF-8 的 bulk string、非法帧与截断帧报错、回调抛错停止管道。
- `describe("RESP command parser", ...)`（文件 508–581 行）4 组边界测试：`parses pipelined commands across every byte split`（509–529 行）、`rejects malformed RESP frame %j and stops accepting commands`（`test.each` 5 个输入，531–552 行）、`rejects a truncated bulk terminator when the stream ends`（554–566 行）、`reports a command handler error and stops the pipeline`（568–580 行）。
- 依据：该测试的 mock 服务端本就只收客户端标准 RESP 字符串数组命令，测试自身也断言 `reply.every(part => typeof part === "string")`；协议子集极窄，内联 63 行解析器彻底切断对上游依赖树的耦合。

## 5. 验收

- 删除本机 `node_modules/.bun/node_modules/redis-parser` 与 `node_modules/.bun/redis-parser@*` 残留后，临时空目录 `bun install --frozen-lockfile --ignore-scripts` 核验干净安装中不含 `redis-parser`。
- 单文件：`bun run test packages/cluster/tests/redis-rate-limit-store.test.ts` → 21 pass / 3 skip / 0 fail（204 assertions，408ms）。
- CI 限流集成同款 4 文件：`bun run test tests/api-key-rate-limit.test.ts packages/cluster/tests/redis-rate-limit-store.test.ts tests/redis-rate-limit.test.ts tests/redis-rate-limit-cli.test.ts` → 82 pass / 5 skip / 0 fail（427 assertions，2.67s；跳过的 5 项需 `COPILOT_API_TEST_REDIS_URL` 真实 Redis）。
- `bunx eslint --config eslint.config.js packages/cluster/tests/redis-rate-limit-store.test.ts` → No issues found；`bun run typecheck:all` → 0 errors。
- 推送 `65e2f78e`（`GIT_SSH_COMMAND="ssh -o ServerAliveInterval=30 -o ServerAliveCountMax=10"`）：`pre-push` `bun run check:all` 通过（6,887 pass / 47 skip / 0 fail，224.42s），`abb8990b..65e2f78e dev -> dev`。
- 该 commit 触发的 4 个 GitHub Actions 全部 `success`：CI（run `52308462632`，95s）、Redis rate-limit integration（run `52308462218`，42s）、Shared config integration（run `52308462224`，169s）、Shared routing state（run `52308462358`，63s）。
