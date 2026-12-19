# OMP 扩展测试与本地质量工具链的五个实际约束

> Sources: OMP 19.3.0 宿主源码与扩展测试运行、Bun LCOV 输出、crapper/mutator/dryer 实际运行结果，2026-11-29; 扩展护栏 read 分支零覆盖与修复后测试, 2026-12-01; 本仓库 Python 测试在 mutator worker 下的实测对照，2026-12-14; Bun 1.5.0 下源码加载测试复现与 can1357/oh-my-pi#23416 核对, 2026-12-19
> Raw: [扩展护栏的搜索范围语义与探测脚本的健壮性要求](../../raw/agent-tooling/2026-11-29-extension-guard-scope-and-probe-script-robustness.md); [模型访问接口与提示词改写](../../raw/omp-extensibility/2026-11-18-before-agent-start-model-context-and-adapter.md); [2026-12-01 护栏异步路径解析接口漂移](../../raw/omp-extensibility/2026-12-01-omp-guard-async-path-resolution-drift.md); [tree-sitter-language-pack 2.2.0 依赖断层与 mutator 符号链接穿透实测](../../raw/agent-tooling/2026-12-14-ub-mode-tools-tslp-v2-break-and-mutator-symlink.md); [2026-12-19-bun-1-5-omp-legacy-pi-shim-deadlock](../../raw/omp-extensibility/2026-12-19-bun-1-5-omp-legacy-pi-shim-deadlock.md)
> Updated: 2026-12-19

## Overview

给 OMP 扩展写离线测试、再用本地质量工具评覆盖率与变异时，有五处会静默给出错误结论：测试替身掩盖宿主字段、LCOV 的源码键带查询参数、覆盖率文件放错目录、变异体与其测试加载的不是同一份源码、同一扩展的另一侧守卫没有对应用例。五处都不报错，只是结果失真，因此必须在读数字之前先核对输入。

## 用宿主真实加载器，不用手写上下文

扩展测试从当前安装版本解析真实模块：

```ts
const { loadLegacyPiModule } = await import(
    Bun.resolveSync("@oh-my-pi/pi-coding-agent/extensibility/plugins/legacy-pi-compat", globalDir)
);
const { ExtensionRunner } = await import(
    Bun.resolveSync("@oh-my-pi/pi-coding-agent/extensibility/extensions/runner", globalDir)
);
```

再用 `ExtensionRunner` 与 `SessionManager.inMemory(...)` 构造真实 `ExtensionContext`。手写 `{ getModel: () => ... }` 这类替身能通过、真实运行却报 `ctx.getModel is not a function`，因为宿主把 `getModel` 留在 `createContext` 内部，没有挂到返回对象上；替身把这一差异掩盖了。

同时，测试只注入被测逻辑真正需要的外部动作（例如 `setModel` 返回布尔值），核心投影函数保持真实实现，否则断言变成实现自洽。

2026-12-19 在 Bun 1.5.0 与 OMP v19.8.4 下实测到该模式的一处运行时限制：测试若直接导入未打包源码 `legacy-pi-compat.ts`（例如 `antigravity-schema-adapter.test.ts` 第 10 行），会直接命中 `can1357/oh-my-pi#23416`，在用例执行前报 `SyntaxError: Export named 'streamSimple' not found in module '/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/extensibility/legacy-pi-ai-shim.ts'`。这是宿主全局 `onResolve` 在 Bun 1.5.0 下拦截了 shim 自身 re-export 所致，不代表被测扩展本身失效；机制与上游修复进度见 [Bun 1.5 与 OMP legacy-pi-shim：模块拦截自循环与扩展加载边界](../omp-extensibility/bun-1-5-legacy-pi-shim-and-extension-loading.md)。

## Bun 的 LCOV 源码键带查询参数

Bun `--coverage-reporter=lcov` 输出的前缀行为：

```text
SF:omp/agent/extensions/agy-sensitive-guard.ts?mtime=037201848161770801141
```

按路径匹配的工具会全部落空，表现为覆盖率为 0.0%、CRAP 虚高。实测同一份覆盖数据：带键时 `guard` 为 90.0，剔除 `?mtime=` 后为 9.9。发现覆盖率为零时的第一反应应是检查 `SF:` 行，而不是改代码结构去讨好指标。

## 覆盖文件要放在工具会读的位置

crapper 只扫描 `target/coverage/**/lcov.info` 与 `coverage/**/lcov.info`。把 LCOV 写到 `.metrics/` 下（很多项目顺手如此）不会被发现，结果同样是覆盖率为零。

## 变异体与测试必须加载同一份源码

mutator 在临时目录里生成变异副本，工作树不动。如果测试用固定路径加载仓库里的源文件，变异体永远不会被执行，结果是全部 `SURVIVED`。

对策是让测试命令从变异副本读取：把源文件与测试一起复制到临时目录，再让测试按相对的 `extensions/` 路径加载。改成这样之后，同一组四个定向位点由全部存活变为 1 个检出、3 个存活；补上缺失路径与普通文件被当作目录两条用例后才全部检出。

存活位点的价值在于定位未覆盖分支。本次三个存活点都指向同一个「无法安全解析路径」的失败关闭分支，补两条真实路径用例（失效目录下的不存在子路径、普通文件被当作目录）后全部检出。

2026-12-14 在本仓库 Python 测试中观察到同一机制的另一种形态：`mutator` 在 `target/mutation-workers/run-<uuid>/worker-N` 下用符号链接目录覆写工作树，只把当前待测文件替换为独立变异副本，其余目录（含 `tests/`）保持指向原仓库的符号链接。测试文件若用 `Path(__file__).resolve()` 定位源码（如 `tests/test_vsc.py` 第 11 行与 `tests/test_info_tracker_copilot_changelog.py` 第 17 行），`.resolve()` 会解引用符号链接回到真实仓库，导致测试始终加载未变异原文件：

- `agents/vsc.py`（6 个位点，`tests.test_vsc`）：Killed 0、Survived 6、Score 0.0%。
- `.agents/skills/info-tracker/scripts/release.py`（`--lines 186,189,204` 共 9 个位点，含第 186 行 `/ -> *`）：Killed 0、Survived 9、Score 0.0%。
- 对照组 `src/agc_sync/transfer.py`（`tests.test_sync` 按常规工作目录模块导入）：`KILLED src/agc_sync/transfer.py:22 == -> !=`，Killed 1、Survived 0、Score 100.0%。

推断：把这两处测试的 `Path(__file__).resolve()` 改为不解引用符号链接的 `Path(__file__).absolute()` 即可命中变异副本，但该改法尚未在本仓库实测。

## 只加载一侧守卫会让另一侧零覆盖

一个扩展文件同时导出多个 `tool_call` 处理器时，测试只解构被想到的那一个，其余处理器等于不存在。2026-12-01 前 `deny-mnemopi-grep.test.ts` 只解构 `createGrepGuard`，`createReadGuard` 没有用例。

这层缺口藏住了真实缺陷。`read` 分支的逐候选 `catch { continue; }` 把接口漂移带来的异常吞掉，判定函数从不执行，受保护数据库被直接放行；没有 `read` 用例时，测试全绿。

对策是把同一份 `locations` 喂给每个导出处理器，两侧都断言：受保护目标被拒，普通目标放行。补上后两个扩展的来源与仓库副本共 60 pass、0 fail。

## 结果与读法

一次完整的验收输出：

```text
bun test omp/agent/extension-tests/antigravity-prompt-adapter.test.ts omp/agent/extension-tests/antigravity-schema-adapter.test.ts omp/agent/extension-tests/agy-sensitive-guard.test.ts tools/agy-acp-diagnose/*.test.ts
```

38 pass，0 fail，9 files，4.47 秒。dryer 在 `--threshold 0.8` 下无候选重复。改动函数的 CRAP 全部低于 10。

变异只跑了 `--lines 45,49` 指定的 4 个位点，其余 47 个扫描位点未执行。报告数字时要写明执行了多少位点，不能表述为整个文件全部变异通过。

## 证据边界

上述数字来自 OMP 19.3.0 与 crapper、mutator、dryer 的当前版本，工具升级后行为可能变化。`?mtime` 键是格式归一处理后用于评分，未修改 Bun 本身。变异结果只覆盖指定的 4 个位点。

## See Also

- [Bun 1.5 与 OMP legacy-pi-shim：模块拦截自循环与扩展加载边界](../omp-extensibility/bun-1-5-legacy-pi-shim-and-extension-loading.md)
