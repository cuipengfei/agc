# 扩展护栏的搜索范围语义与探测脚本的健壮性要求

> Source: 本会话对 OMP 19.3.0 宿主源码、`agy-sensitive-guard.ts` 源码与测试、Bun 测试与覆盖率输出、crapper/mutator/dryer 运行结果的直接核对，2026-11-29
> Collected: 2026-11-29
> Published: Unknown

## 一、宿主 grep 的搜索范围由三段规则决定

本节记录 2026-11-29 的复核。OMP 19.3.0 `src/tools/grep.ts` 与 `src/tools/path-utils.ts` 的行为：

1. `path` 省略时，`GrepTool` 用 `["."]` 作为入口，再按 `session.cwd` 解析，实际扫描整个工作目录。原文注释：`\`!glob\` entries exclude; the rest are what to search (all of cwd when only exclusions were given).`
2. 只有 `!` 开头且磁盘上不存在的条目才按排除项处理，判定函数 `isExclusionEntry` 的条件是 `probeLiteralPathExistsSync(...) === "missing"`。当所有条目都是排除项时，搜索范围回退到 cwd。
3. 名字以 `!` 开头但磁盘上真实存在的路径，作为普通搜索目标。

护栏必须复刻这三段。本次修法是给 `protectedInput` 传入当前工具名，仅对 `grep` 使用 `splitDelimitedPathEntry(..., { exclusionParts: true })`，过滤掉排除项后若无正向条目则对 cwd 做一次判定；`read` 的 `path` 可能真叫 `!notes`，不能全局套用该规则。

实测缺口是 `grep` 的 `path` 指向 `~/.omp/agent`、`~/.codex` 这类目录时，按精确相等匹配的旧实现直接放行，而宿主会递归扫描整棵目录，构成真实绕过。

实现现状是 `protectedInput` 由 `read` 与 `grep` 共用，祖先目录判定对两者都生效：对 `grep` 是补上绕过，对 `read` 则属于保守拒绝，因为 `read` 读目录没有递归语义；代价是读取包含任意受保护文件的父目录会被拒绝。

## 二、断链不等于危险读取

`resolveSyscallTarget` 返回 `null` 有多种原因，旧实现在 `catch` 里一律阻断，导致无关的悬空符号链接也被拒绝。

逐跳 `readlink` 才能区分：

- `ENOENT` / `ENOTDIR`：读取只会落空，放行给工具自行报错。
- `EACCES` 等其余错误：无法确认落点，沿用阻断。
- 达到 40 跳上限：按循环链接处理，阻断。

同时不能用原路径退回比对，否则 `link -> ~/.codex/auth.json` 这类断链会绕过判定。判定改为：每一跳解析出的落点若落在受保护文件或其祖先目录内即阻断。

目录边界用 `path.relative` 判断，`~/.omp/agent-backup` 这类同名前缀的兄弟路径不会被误伤。

## 三、验收工具链的四个实际约束

1. 扩展测试要用宿主真实加载器。测试经 `Bun.resolveSync("@oh-my-pi/pi-coding-agent/extensibility/plugins/legacy-pi-compat", <globalDir>)` 取得 `loadLegacyPiModule`，再用 `ExtensionRunner` 与 `SessionManager.inMemory(...)` 构造真实 `ExtensionContext`。手写上下文替身会掩盖字段差异。
2. Bun 的 LCOV 报告里 `SF:` 行带 `?mtime=` 查询键，例如 `SF:omp/agent/extensions/agy-sensitive-guard.ts?mtime=037201848161770801141`。crapper 按路径匹配，带键的条目匹配失败，输出全部 `0.0%` 覆盖率与虚高的 CRAP（guard 为 90.0）。剔除查询键后同一份覆盖数据给出 guard 9.9、protectedInput 9.0、antigravityPromptAdapter 7.0 等结果。发现覆盖率为零时先看 `SF:` 行。
3. crapper 只从 `target/coverage/**/lcov.info` 与 `coverage/**/lcov.info` 读取覆盖文件，写到 `.metrics/` 下的 LCOV 不会被发现。
4. mutator 用临时目录里的副本执行变异体，测试必须从同一副本加载源码才能观察到改动。直接跑仓库测试时四个位点全部 `SURVIVED`；改为从复制出的 `extensions/` 加载后，结果为 1 个 `KILLED`、3 个 `SURVIVED`；补上 `ENOENT` 与 `ENOTDIR` 两条用例后，四个定向位点才全部 `KILLED`。

## 四、验收结果

最终 CI 同款命令：

```text
bun test omp/agent/extension-tests/antigravity-prompt-adapter.test.ts omp/agent/extension-tests/antigravity-schema-adapter.test.ts omp/agent/extension-tests/agy-sensitive-guard.test.ts tools/agy-acp-diagnose/*.test.ts
```

输出：38 pass，0 fail，9 files，4.47 秒。

其余检查：dryer 在 `--threshold 0.8` 下无候选重复；改动函数 CRAP 全部低于 10；`mutator --lines 45,49` 的 4 个定向位点全部被测试检出；全仓库 `check_evidence.py` 的 evidence errors 与 unreferenced raw 均为 0。

## 五、长时探测脚本必须自带清理保证

第一轮探测脚本被外层截止直接杀掉，`finally` 未执行，留下一个隔离 `verge-mihomo.exe` 进程、占用的 17897/19097 端口，以及一份含节点凭据的临时配置。该配置以目录 775、文件 664 写入，12:33:47 写入、12:39:23 之前删除，可读取窗口少于 5 分 36 秒。

三条要求：

1. 脚本内部硬闹钟。`signal.alarm` 在进程内抛异常，保证 `finally` 执行；只依赖外层超时会绕过清理。
2. 逐条增量写日志。每个节点请求后立即追加并落盘，覆盖「被杀后无报告」的情形。
3. 请求级看门狗。SSE 心跳会让连接持续有数据，单靠 socket 超时不必然触发；用线程 join 上限强制返回并对 `stall` 单独分类。

凭据边界：临时目录用 `mkdtemp`（0700），配置与日志用 `os.open(..., 0o600)` 写入，写配置之前就要建好权限，而不是写完之后再改。

## 六、证据边界

搜索范围三段语义来自对宿主源码的直接阅读，未在真实会话中逐条构造对应工具调用。断链分类由单元测试覆盖（`ENOENT`、`ENOTDIR` 放行，循环链接阻断）；`EACCES` 分支的权限拒绝场景没有单独搭环境，只用循环链接代表「无法确认」的阻断路径。覆盖率与 CRAP 数字来自本次实际运行，依赖 OMP 19.3.0 与 crapper 当前版本。变异只执行了 `--lines 45,49` 指定的 4 个位点，其余 47 个扫描位点未运行，不能表述为整个文件全部变异通过。LCOV 的 `?mtime` 键是格式归一处理后用于评分，未修改 Bun 本身。
