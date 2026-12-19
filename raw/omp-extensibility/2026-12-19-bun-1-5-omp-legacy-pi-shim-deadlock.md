# Bun 1.5.0 与 OMP v19.8.4 `omp:legacy-pi-shim` 模块拦截自循环与扩展加载故障排查摘录

> Source: 本机诊断日志与源码核对（OMP v19.8.4、Bun 1.5.0）、https://github.com/can1357/oh-my-pi/issues/23416 、https://github.com/can1357/oh-my-pi/commit/3205060a3f3d2e6073acc20fd2e074853817100e 、https://github.com/can1357/oh-my-pi/pull/23481
> Collected: 2026-12-19
> Published: 2026-12-19

## 1. 本机版本与更新时间快照

- 运行时：Bun 1.5.0（构建版本 `9749a871a`），二进制 `/home/cpf/.bun/bin/bun` 文件修改时间为 `2026-12-19 21:58`。
- OMP：`@oh-my-pi/pi-coding-agent` v19.8.4，全局安装路径 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/dist/cli.js`，文件修改时间为 `2026-12-19 21:58`。
- 上游最近 commit 核对（`gh api` 查询 `can1357/oh-my-pi`）：
  - `packages/coding-agent/scripts/legacy-pi-virtual-module.ts` 最近一次修改在 `2026-11-24`（`fcd7e7d`）。
  - `packages/coding-agent/scripts/bundle-dist.ts` 最近一次修改在 `2026-11-27`（`2c28ff0`）。

## 2. 本机故障日志摘录（已脱敏）

- `/home/cpf/.omp/logs/omp.2026-12-19.1819719.log`（全新 `omp` 启动，22:13:58–22:14:03）：
  - 第 8 行：`Failed to load extension` `/home/cpf/.omp/agent/extensions/antigravity-schema-adapter.ts`，完整错误为 `Failed to load extension: The argument 'filename' must be a file URL object, file URL string, or absolute path string. Received 'omp-legacy-pi-bundled:@oh-my-pi/pi-ai'`。
  - 第 17 行：`Could not locate the native addon for the daemon build stamp`，错误为 `ENOENT: no such file or directory, scandir 'omp-legacy-pi-bundled:@oh-my-pi'`。
- `/home/cpf/.omp/logs/omp.2026-12-19.1821293.log`（`omp --resume 01a28c96-0331-7507-a035-3668b88ad78f`，22:14:24–22:14:25）：
  - 在 `No models match pattern "kiro/*"` 后约 0.71 秒记录错误：`` `omp launch` ended before completing: the event loop drained while it was still pending (rerun with PI_DEBUG_STARTUP=1 to see the last phase reached) ``。
  - 同日 22:12–22:13 的另外 3 次启动日志（`1814020`、`1815033`、`1818771`）在相同位置以完全相同报错结束，耗时分别为 1.94 秒、0.85 秒、0.75 秒。

## 3. OMP v19.8.4 源码与打包产物核对

- `packages/coding-agent/scripts/bundle-dist.ts`：
  - 第 19 行：`const ALWAYS_EXTERNAL = ["@oh-my-pi/pi-natives", "@huggingface/transformers", "fastembed", "onnxruntime-node"];`
  - 第 118–120 行：`define` 注入 `"process.env.PI_BUNDLED": JSON.stringify("true")`，并启用 `createLegacyPiVirtualModulePlugin()`。
- `packages/coding-agent/scripts/legacy-pi-virtual-module.ts`：
  - 第 53 行：`BUNDLED_PACKAGES` 仍包含 `{ dir: "natives", npmDir: "pi-natives", identifier: "PiNatives", rootShim: null, rootWildcard: null }`。
  - 第 276–278 行：为每个条目生成 `() => import(<specifier>)` 懒加载函数。
- `dist/cli.js`（npm 预构建产物）：
  - 偏移 21198820 处生成 `zXm=()=>import("@oh-my-pi/pi-natives")`，以及子路径 `JXm=()=>import("@oh-my-pi/pi-natives/path")`、`XXm=()=>import("@oh-my-pi/pi-natives/desktop")`、`QXm=()=>import("@oh-my-pi/pi-natives/clipboard")`、`ZXm=()=>import("@oh-my-pi/pi-natives/vcs")`、`eQm=()=>import("@oh-my-pi/pi-natives/file-poll")`、`tQm=()=>import("@oh-my-pi/pi-natives/sqlite-locks")`。
  - 偏移 21224686 处 `Lah` 注册表包含 `"@oh-my-pi/pi-natives":zXm`、`" @oh-my-pi/pi-ai/providers/antigravity-cli"` 与 `"@oh-my-pi/pi-ai/utils/schema"`。
- `packages/coding-agent/src/extensibility/plugins/legacy-pi-compat.ts`：
  - 第 24 行：`const USE_BUNDLED_PI_MODULES = isCompiledBinary() || Boolean(process.env.PI_BUNDLED);`
  - 第 3064–3081 行：`installLegacyPiSpecifierShim()` 注册全局 `Bun.plugin({ name: "omp:legacy-pi-shim", ... })`，在 `namespace: "file"` 上拦截 `LEGACY_PI_SPECIFIER_FILTER` 并交由 `resolveLegacyPiSpecifier` 处理；在 `namespace: "omp-legacy-pi-bundled"` 的 `onLoad` 中调用 `await loadBundledModule(args.path)`。
  - 第 2991–3026 行：在 v19.8.4 中 `resolveLegacyPiSpecifier` 未按 `args.importer` 限制调用方；`onLoad` 内调用 `zXm()` 发起 `import("@oh-my-pi/pi-natives")` 时，调用方 `dist/cli.js` 位于 `file` namespace，再次被 `onResolve` 截获并映射回 `omp-legacy-pi-bundled:@oh-my-pi/pi-natives`，形成模块 `onLoad` 自循环等待。
- `packages/coding-agent/src/main.ts`：
  - 第 2349–2353 行：`deferStartupSafeExtensions` 仅在 `isInteractive && parsedArgs.unrecognizedFlags.length === 0 && !parsedArgs.tools?.length && !(parsedArgs.continue || parsedArgs.resume || parsedArgs.fork || parsedArgs.restore || foreignSource)` 时为 `true`。
  - 第 1900–1908 行与第 2386–2388 行：传入未识别 flag（如 `--unknown-flag-probe`）加 `</dev/null` 可跳过早期非 TTY 退出，顺序执行 `resolveModelScope`、`createSessionManager`、`loadSessionExtensions`，在 `createAgentSession` 之前因未知 flag 以退出码 2 结束，不写入会话文件（清掉 `HERDR_*` 等终端环境变量后 `writeTerminalBreadcrumb` 也不写 breadcrumb）。
- `packages/coding-agent/src/extensibility/extensions/loader.ts` 与 `src/sdk.ts`：
  - `loader.ts` 第 604–611 行：`loadExtensions` 使用 `await Promise.all(paths.map(extPath => importExtensionModule(extPath, cwd)))`。
  - `sdk.ts` 第 945–949 行与第 7259–7266 行：`loadDeferredExtensions` 通过 `loadExtensions` 并发加载所有延迟扩展，且每次输入提交与 turn 均等待 `session.loadDeferredExtensions()`。
- `packages/utils/src/postmortem.ts`：
  - 第 497–529 行：`reportUnsettledEntry` 在入口 Promise 仍 pending 且事件循环触发 `beforeExit` 后自然结束时，于 `exit` 回调输出 `ended before completing: the event loop drained while it was still pending` 并将 `process.exitCode` 设为 1。
- `/home/cpf/.omp/agent/agent.db`（只读查询 `cache` 表）：
  - `extension_startup:v3:/home/cpf/.omp/agent/extensions/antigravity-schema-adapter.ts`：`deferrable: false`。
  - `extension_startup:v3:/home/cpf/.omp/agent/extensions/deny-mnemopi-grep.ts`：`deferrable: true`。

## 4. 只读隔离、修改与验证记录

- 修复前全量启动探针（`PI_DEBUG_STARTUP=1 omp --resume 01a28c96-0331-7507-a035-3668b88ad78f --unknown-flag-probe </dev/null`）：
  - 共发现 20 个扩展：`prepareModule:start` 20 次、`prepareModule:done` 20 次、`importModule:start` 20 次、`importModule:done` 18 次、`importModule:fail` 1 次，剩余 1 次永不结束并触发 `event loop drained`（退出码 1）。
- 逐个扩展隔离（`omp --no-extensions -e <ext> --unknown-flag-probe </dev/null`）：
  - 仅 2 个扩展异常：`antigravity-schema-adapter.ts` 报 `The argument 'filename' must be a file URL object, file URL string, or absolute path string`（退出码 2）；`deny-mnemopi-grep.ts` 报 `event loop drained`（退出码 1）。其余全部正常到达 `unknown flag`（退出码 2）。
- 4 路导入二分（临时文件在 `/tmp` 测试并随即清理）：
  - 仅导入 `@oh-my-pi/pi-coding-agent/internal-urls/router`、`@oh-my-pi/pi-coding-agent/tools/path-utils`、`@oh-my-pi/pi-utils` 均正常 `importModule:done`。
  - 仅导入 `@oh-my-pi/pi-natives`（`import { FileType, glob } from "@oh-my-pi/pi-natives";`）立即复现 `importModule:start` 后 `event loop drained`。
- 两个本机扩展改动（位于 `/home/cpf/.omp/agent/extensions/`）：
  - `antigravity-schema-adapter.ts` 第 10 行：由 `createRequire(Bun.resolveSync("@oh-my-pi/pi-ai", ...))` 改为 `createRequire(path.join(process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"), "install/global/node_modules/@oh-my-pi/pi-ai/package.json"))`。
  - `deny-mnemopi-grep.ts` 第 18–24 行：由 `import { FileType, glob } from "@oh-my-pi/pi-natives"` 改为 `import type * as PiNatives from "@oh-my-pi/pi-natives"` 配合 `createRequire(piNativesEntry)(piNativesEntry)` 加载 `install/global/node_modules/@oh-my-pi/pi-natives/native/index.js`。
- 修改后验证结果：
  - 全量 20 扩展 `--resume` 启动探针：`20/20 importModule:done`、`loadExtensions:done`，正常退出码 2（未知探针 flag），0 条扩展错误，0 次事件循环排空。
  - `bun test ~/.omp/agent/extension-tests/deny-mnemopi-grep.test.ts`：24 pass，0 fail。
  - 功能冒烟：`projectAntigravityTools` 将 `["a", "b", null]` 正确投影为 `["a", "b"]`；`createGrepGuard` 阻断父目录 `/home/cpf/.omp/agent` 并放行 `/home/cpf/.omp/agent/extensions`；`createReadGuard` 阻断 `/home/cpf/.omp/agent/agent.db`。
  - `bun test ~/.omp/agent/extension-tests/antigravity-schema-adapter.test.ts`（Bun 1.5.0）：失败，报错 `SyntaxError: Export named 'streamSimple' not found in module '/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/extensibility/legacy-pi-ai-shim.ts'`，原因是该测试第 10 行直接导入未打包源码 `legacy-pi-compat.ts`，直接命中上游 Issue #23416。

## 5. 上游 Issue 与修复状态摘录

- **Issue #23416**（`https://github.com/can1357/oh-my-pi/issues/23416`，2026-12-19 创建，状态 `OPEN`，标签 `bug, cli, prio:p2, sdk, triaged`）：
  - 标题：`Bun 1.5: legacy pi resolver hook now handles host imports; source startup fails with Export named 'streamSimple' not found`。
  - 原文指出：Bun 1.5.0 变更了运行时插件行为，带宽过滤器的 `onResolve` 现会处理包名（对应 `oven-sh/bun#44833` 与 Bun v1.5.0 release notes）；OMP CI 当时固定在 Bun 1.4.5，因此未暴露；原帖明确写明 `npm-bundled installs and compiled binaries serve host packages through omp-legacy-pi-bundled: virtual modules; I did not test them.`。
- **修复 commit `3205060a3f`**（`https://github.com/can1357/oh-my-pi/commit/3205060a3f3d2e6073acc20fd2e074853817100e`，协作者 `roboomp` 推送）：
  - 在 `legacy-pi-compat.ts` 新增 `extensionGraphImporterPaths` 与 `isExtensionGraphImporter(args.importer)`，让 `resolveLegacyPiSpecifier` 与 `resolveTypeBoxSpecifier` 仅对已加载扩展图内的导入方生效，宿主导入（包括 shim 自身的 re-export 与 `dist/cli.js`）直接放行原生解析。
  - 360 项定向测试在 Bun 1.5.0 与 1.4.5（关闭 transpiler cache）均通过；但全量套件有 21 个失败块，PR gate 阻止了合入与发版。
- **关联 PR #23481**（`https://github.com/can1357/oh-my-pi/pull/23481`，2026-12-19 创建，状态 `OPEN`）：`chore: bump Bun pins to 1.5.0`。
