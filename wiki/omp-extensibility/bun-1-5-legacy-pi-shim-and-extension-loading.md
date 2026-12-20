# Bun 1.5 与 OMP legacy-pi-shim：模块拦截自循环与扩展加载边界

> Sources: 本机诊断日志与 OMP v19.8.4 / Bun 1.5.0 源码核对, 2026-12-19; can1357/oh-my-pi Issue #23416 与 commit 3205060a3f, 2026-12-19; 本仓 `omp-configs` `dump-settings.mjs` 复现与修复（commit `f79d071`）, 2026-12-20
> Raw: [2026-12-19-bun-1-5-omp-legacy-pi-shim-deadlock](../../raw/omp-extensibility/2026-12-19-bun-1-5-omp-legacy-pi-shim-deadlock.md); [2026-12-19-bun-1-5-omp-legacy-pi-shim-prompt-adapter](../../raw/omp-extensibility/2026-12-19-bun-1-5-omp-legacy-pi-shim-prompt-adapter.md); [OMP 19.8.2 → 19.8.6 配置与交互面增量、deltaTunnel 源码核查及 Bun 1.5 加载修复摘录](../../raw/omp-config/2026-12-20-omp-config-diff-19-8-2-to-19-8-6-and-bun-shim-fix.md)
> Updated: 2026-12-20

## Overview

Bun 1.5.0（`oven-sh/bun#44833`）扩大了运行时 `Bun.plugin` 中 `onResolve` 钩子的生效范围，使其开始处理裸包名导入与 `Bun.resolveSync()`。OMP v19.8.4 在 npm 预构建产物 `dist/cli.js` 中注册的进程级兼容插件 `omp:legacy-pi-shim` 未按 `args.importer` 限制调用方，在 Bun 1.5.0 下引发两类故障：一类是扩展或宿主调用 `Bun.resolveSync()` 返回合成前缀 `omp-legacy-pi-bundled:` 导致 `createRequire()` 或文件系统扫描失败；另一类是外部原生包 `@oh-my-pi/pi-natives` 同时留在 `ALWAYS_EXTERNAL` 与 `BUNDLED_PACKAGES` 中，触发 `onLoad` 自循环 `deadlock`，在非延迟启动路径（如 `omp --resume`）直接耗尽事件循环并退出。

## 触发条件与责任划分

这次故障由「Bun 1.5.0 行为变更 + OMP 拦截作用域过宽」叠加触发，OMP 与 Bun 均未宣布面向扩展作者的 breaking change：

- 本机 `/home/cpf/.bun/bin/bun`（Bun 1.5.0，`9749a871a`）与 OMP v19.8.4 均更新于 `2026-12-19 21:58`。
- OMP 的打包与兼容层脚本在更早前已定型：`bundle-dist.ts` 最近修改在 `2026-11-27`（`2c28ff0`），`legacy-pi-virtual-module.ts` 最近修改在 `2026-11-24`（`fcd7e7d`）。
- 在 Bun 1.4.5（OMP CI 固定版本）下，`onResolve` 未拦截宿主裸包名导入，因此未暴露；升至 Bun 1.5.0 后，所有落在 `file` namespace 的裸包名导入和 `Bun.resolveSync()` 都会进入 `omp:legacy-pi-shim` 的 `resolveLegacyPiSpecifier`。

## 两类故障机制

### 1. `Bun.resolveSync()` 被拦截返回合成模块前缀

`bundle-dist.ts` 在构建 npm 产物 `dist/cli.js` 时注入 `process.env.PI_BUNDLED = "true"`，`legacy-pi-compat.ts` 据此开启 `USE_BUNDLED_PI_MODULES = true`，把 `@oh-my-pi/pi-ai` 等包根映射到 `omp-legacy-pi-bundled:` 命名空间。

- 扩展 `antigravity-schema-adapter.ts` 原先用 `Bun.resolveSync("@oh-my-pi/pi-ai", ...)` 获取磁盘路径再传给 `createRequire()`。在 Bun 1.5.0 下该调用返回 `'omp-legacy-pi-bundled:@oh-my-pi/pi-ai'`，`createRequire()` 抛出 `The argument 'filename' must be a file URL object, file URL string, or absolute path string. Received 'omp-legacy-pi-bundled:@oh-my-pi/pi-ai'`。
- 同类调用若写在运行期回调而非模块顶层，会在启动探针阶段逃过检测，直到首次命中钩子才报错。本机 `antigravity-prompt-adapter.ts` 第 58–61 行在 `stripToolInventory()` 内部惰性调用 `Bun.resolveSync("@oh-my-pi/pi-coding-agent", ...)` 加载 `@babel/parser`，切到 `antigravity-cli` 模型触发 `before_agent_start` 且系统提示词含 `## functions\n\nnamespace functions {` 时抛出 `Received 'omp-legacy-pi-bundled:@oh-my-pi/pi-coding-agent'`。全量扫描本机 16 个活跃 `.ts` 用户扩展（`resolveSync`、`require.resolve`、`pi-natives`、动态 `import(`）后确认无其他同类残留。
- OMP 自身同样受到波及：日志 `omp.2026-12-19.1819719.log` 第 17 行记录 daemon build stamp 探测报 `ENOENT: no such file or directory, scandir 'omp-legacy-pi-bundled:@oh-my-pi'`。

### 2. `@oh-my-pi/pi-natives` 的 `onLoad` 自循环 `deadlock`

- `bundle-dist.ts` 第 19 行把 `@oh-my-pi/pi-natives` 列为 `ALWAYS_EXTERNAL`（不打进 `dist/cli.js`），但 `legacy-pi-virtual-module.ts` 第 53 行仍把 `natives` 保留在 `BUNDLED_PACKAGES` 中。
- 产物 `dist/cli.js` 因此为 `@oh-my-pi/pi-natives`（以及 `/path`、`/desktop`、`/clipboard`、`/vcs`、`/file-poll`、`/sqlite-locks` 子路径）生成了运行期动态导入 `zXm=()=>import("@oh-my-pi/pi-natives")`。
- 扩展（本机为 `deny-mnemopi-grep.ts`）导入 `@oh-my-pi/pi-natives` 时，`legacy-pi-compat.ts` 将其改写为 `omp-legacy-pi-bundled:@oh-my-pi/pi-natives`，进入 `onLoad` 执行 `zXm()`。`zXm()` 从属于 `file` namespace 的 `dist/cli.js` 发起 `import("@oh-my-pi/pi-natives")`，再次被同一个 `omp:legacy-pi-shim` 的 `onResolve` 截获并映射回 `omp-legacy-pi-bundled:@oh-my-pi/pi-natives`。
- 同一模块在自身的 `onLoad` 内部等待自己完成，形成无活跃系统句柄的自循环 `deadlock`。

## 为什么 `omp --resume` 直接退出而全新 `omp` 能进入界面

`main.ts` 第 2349–2353 行规定，只有全新交互式启动且没有未识别参数、`--tools` 或会话恢复参数时，`deferStartupSafeExtensions` 才为 `true`；一旦携带 `--resume`、`--continue`、`--fork`、`--restore` 或 `--tools`，该开关为 `false`。

- 在 `agent.db` 中，`antigravity-schema-adapter.ts` 标记为 `deferrable: false`（每次启动都立即加载并弹出 Warning），`deny-mnemopi-grep.ts` 标记为 `deferrable: true`。
- **携带 `--resume` 启动**：`deny-mnemopi-grep.ts` 在 TUI 初始化前被立即导入，自循环 `deadlock` 发生时事件循环中没有活跃句柄，Bun 触发 `beforeExit` 后退出，`postmortem.ts` 的 `reportUnsettledEntry` 在 `exit` 回调输出 `` `omp launch` ended before completing: the event loop drained while it was still pending `` 并将退出码置为 1（本机 4 次失败日志耗时分别为 1.94 秒、0.85 秒、0.75 秒、0.71 秒）。
- **全新 `omp` 启动**：TUI 终端句柄撑住了事件循环，进程不会立即退出。但机制推断如下（未在交互界面中发消息实测）：`sdk.ts` 的 `loadDeferredExtensions` 调用 `loader.ts` 的 `Promise.all` 并发等待全部延迟扩展导入，且每次提交输入与 turn 均等待 `session.loadDeferredExtensions()`，因此未修复前该 `deadlock` 会连带阻塞同一批延迟扩展的绑定与后续提交。

## 无副作用只读诊断方法

要复现交互式 `--resume` 的启动期扩展加载而不写入会话文件或覆盖终端 breadcrumb，可以清掉 `HERDR_*` 等终端复用器环境变量后运行：

```bash
PI_DEBUG_STARTUP=1 omp --resume <session-id> --unknown-flag-probe </dev/null
```

依据 `main.ts` 第 1900–1908 行与第 2386–2388 行，携带未识别参数会跳过早期非 TTY 退出，顺序执行 `resolveModelScope`、`createSessionManager`、`loadSessionExtensions`，在 `createAgentSession` 之前因未知参数以退出码 2 结束。本机修复前该探针精确暴露出 20 个扩展中 `18` 个 `importModule:done`、`1` 个 `importModule:fail`、`1` 个永不结束；修复后变为 `20/20 importModule:done` 与 `loadExtensions:done`。

## 本地修复与长期/临时定性

| 目标扩展 | 改动内容 | 验证结果 | 定性 |
|---|---|---|---|
| `antigravity-schema-adapter.ts` | 去掉 `Bun.resolveSync("@oh-my-pi/pi-ai", ...)`，直接传 `install/global/node_modules/@oh-my-pi/pi-ai/package.json` 给 `createRequire` | 启动 0 警告；`projectAntigravityTools` 将 `["a", "b", null]` 投影为 `["a", "b"]` | 长期正经修法 |
| `antigravity-prompt-adapter.ts` | 在 `stripToolInventory()` 中去掉 `Bun.resolveSync("@oh-my-pi/pi-coding-agent", ...)`，直接传 `install/global/node_modules/@oh-my-pi/pi-coding-agent/package.json` 给 `createRequire` 加载 `@babel/parser` | 冒烟通过；OMP 加载探针 `importModule:done`；`antigravity-prompt-adapter.test.ts` 16 pass、0 fail（51 expect() calls） | 长期正经修法 |
| `deny-mnemopi-grep.ts` | 改为 `import type * as PiNatives` + `createRequire` 加载磁盘入口 `install/global/node_modules/@oh-my-pi/pi-natives/native/index.js` | 全量 20 扩展 `--resume` 探针通过；`deny-mnemopi-grep.test.ts` 24 pass、0 fail | 临时绕路（workaround） |

**两项改法区分对待的依据（基于上游修复源码推断，未在含该 commit 的构建上实跑）**：

- 上游修复 commit `3205060a3f` 在 `legacy-pi-compat.ts` 中通过 `isExtensionGraphImporter(args.importer)` 把重定向范围收窄到已加载扩展图内的文件，宿主 `dist/cli.js` 发起的 `import("@oh-my-pi/pi-natives")` 将直接走原生解析，合入发版后 `deny-mnemopi-grep.ts` 应改回标准裸导入 `import { FileType, glob } from "@oh-my-pi/pi-natives"`，避免长期耦合 Bun 全局目录布局和内部入口 `native/index.js`。
- `antigravity-schema-adapter.ts` 与 `antigravity-prompt-adapter.ts` 自身均位于扩展图内，即便上游合入 `3205060a3f`，扩展内部调用 `Bun.resolveSync("@oh-my-pi/...", ...)` 在 Bun 1.5.0 下仍会命中拦截返回合成名，因此直接传 `package.json` 磁盘路径应长期保留。

## 宿主辅助脚本波及案例：`omp-configs` `dump-settings.mjs`（2026-12-20）

在 Bun 1.5 下直接动态导入 OMP 源码模块的自建脚本同样受 `omp:legacy-pi-shim` 影响。本仓 `.agents/skills/omp-configs/scripts/dump-settings.mjs` 采集 `19.8.6` 配置快照时，因先加载 `config/settings.ts`（在进程内注册 `omp:legacy-pi-shim` 拦截 `@oh-my-pi/pi-ai`），导致后加载的 `slash-commands/builtin-registry.ts` 抛出导入错误，而 `loadSurface` 原本静默吞掉异常，误报 96 条内置斜杠命令全部消失（`slashCommands=0`）。commit `f79d071` 将 `slash-commands/builtin-registry.ts` 提前至 `config/settings.ts` 之前加载，并把存在文件的 `import` 异常改为 `console.warn` 且补入回归测试（24 pass / 0 fail，459 assertions）。

## 上游追踪状态

- **Issue #23416**（`https://github.com/can1357/oh-my-pi/issues/23416`，2026-12-19 创建，`OPEN`）：报告 Bun 1.5.0 下源码启动报 `SyntaxError: Export named 'streamSimple' not found in module '.../legacy-pi-ai-shim.ts'`，原帖注明未测 npm 打包安装与编译产物。
- **修复 commit `3205060a3f`**（`https://github.com/can1357/oh-my-pi/commit/3205060a3f3d2e6073acc20fd2e074853817100e`）：360 项定向测试在 Bun 1.5.0 与 1.4.5 通过，但因全量套件有 21 个失败块被 PR gate 拦住，尚未合入发版。
- **关联 PR #23481**（`https://github.com/can1357/oh-my-pi/pull/23481`，`OPEN`）：`chore: bump Bun pins to 1.5.0`。

## See Also

- [OMP 19.8.6 配置与交互面变化（相对 19.8.2）](../omp-config/release-config-changes-19-8-6.md)
- [OMP tool_call 范围防护扩展：执行前阻断危险 Grep](tool-call-range-guard-extension.md)
- [OMP Hooks vs Extensions](hooks-vs-extensions.md)
- [OMP 扩展测试与本地质量工具链的五个实际约束](../software-testing/omp-extension-test-tooling-pitfalls.md)
