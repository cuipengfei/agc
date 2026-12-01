# OMP 护栏扩展的异步路径解析接口漂移：现场、异常与修复

> Source: 本机 OMP 19.4.0 安装包源码与本机扩展源码、真实扩展回调复现、修复后测试输出，2026-12-01
> Collected: 2026-12-01
> Published: Unknown

## 现象

2026-12-01 一次顶层会话中，读取仓库内文件连续被拒：

```text
无法安全确认读取目标，已阻断该操作。
```

被拒的读取目标（cwd 为 `/home/cpf/code-inside/agc`）：`wiki/index.md`、`raw`、`wiki`。

拦截文案的唯一出处：

```text
/home/cpf/.omp/agent/extensions/agy-sensitive-guard.ts:89
```

`guard()` 的结构是：非 `read`/`grep`/`bash` 直接返回；其余进入 `try`，`protectedInput()` 返回真则给具体原因，任何异常落入 `catch` 给出上面这句固定文案。

同一文案在多次重试后仍然重复，说明每次调用都走到 `catch`，而不是判定命中。

## 复现

以本机工厂函数注册，取出扩展真实注册的 `tool_call` 回调：

```bash
bun --no-env-file -e 'import ext from "/home/cpf/.omp/agent/extensions/agy-sensitive-guard.ts"; let guard; ext({on:(name,fn)=>{guard=fn}}); for(const name of ["wiki/index.md","raw","wiki"]){console.log(name,await guard({toolName:"read",input:{path:name}},{cwd:"/home/cpf/code-inside/agc"}));}'
```

三个目标全部返回同一阻断对象：

```text
{
  block: true,
  reason: "无法安全确认读取目标，已阻断该操作。",
}
```

## 异常

单独执行出错表达式，捕获到：

```text
TypeError The "paths[0]" property must be of type string, got object
```

当前安装包版本与本机路径：

```text
/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/package.json -> version 19.4.0
```

`src/tools/path-utils.ts:1322` 的签名是异步的：

```ts
export async function resolveReadPath(filePath: string, cwd: string): Promise<string> {
	const resolved = resolveToCwd(filePath, cwd);
	for (const candidate of readPathCandidates(resolved)) {
		if (await fileExists(candidate)) return candidate;
	}
	return resolved;
}
```

`resolveSyscallTarget(filePath: string, followFinal: boolean)`（同文件 468 行）按字符串处理入参，函数体第一行 `const target = path.resolve(filePath);`（469 行）收到 Promise 即抛出上述 TypeError，早于 `realpath` 调用。

受保护路径本身的解析是正常的：七个受保护路径逐一调用 `resolveSyscallTarget` 均返回已解析结果，异常只发生在被检查目标的入参上。

## 三处调用点

修复前与修复后：

| 文件 | 行 | 修复前 | 修复后 |
|---|---:|---|---|
| `agy-sensitive-guard.ts` | 66 | `landingProtected(resolveReadPath(clean, cwd), targets)` | `landingProtected(await resolveReadPath(clean, cwd), targets)` |
| `deny-mnemopi-grep.ts` | 159 | `const root = resolveReadPath(parsed.basePath, ctx.cwd);` | `const root = await resolveReadPath(parsed.basePath, ctx.cwd);` |
| `deny-mnemopi-grep.ts` | 209 | `canonical(resolveReadPath(clean, ctx.cwd))` | `canonical(await resolveReadPath(clean, ctx.cwd))` |

## 受保护集合

`deny-mnemopi-grep.ts` 的默认导出同时注册 `createGrepGuard` 与 `createReadGuard`，传入同一份 `locations` 数组。

```ts
const locations: ProtectedLocation[] = [
    { path: path.join(getMemoriesDir(), "mnemopi"), kind: "directory" },
    { path: getHistoryDbPath(), kind: "sqlite-family" },
    { path: getAgentDbPath(), kind: "sqlite-family" },
];
```

`getAgentDbPath()` 的登记来自提交 `0063020`（标题「omp: 扩展拦截范围加入 agent.db 三件套，并新增 read 守卫」）。

用 `createReadGuard([{ path: "/tmp/probe/agent.db", kind: "sqlite-family" }])` 实测，`/tmp/probe/agent.db`、`-wal`、`-shm` 均返回 `block: true`，`/tmp/probe/notes.txt` 返回非阻断。

## 两种相反的失败形态

同一个未等待的 Promise 在两个分支给出不同结果。

`agy-sensitive-guard.ts` 的异常冒到 `guard()` 外层 `catch`，返回固定阻断文案：失败关闭，正常读取被拒。

`deny-mnemopi-grep.ts` 的 `grep` 分支抛异常进入其外层 `catch`，返回「无法安全确认本次 grep 的搜索范围，已拒绝执行」。

`deny-mnemopi-grep.ts` 的 `read` 分支不同，逐候选处理自带 `catch { continue; }`：

```ts
for (const candidate of candidates) {
    ...
    let real: string;
    try {
        const clean = (await splitPathAndSelPreferringLiteral(raw, ctx.cwd)).path;
        real = await canonical(resolveReadPath(clean, ctx.cwd));
    } catch {
        continue;
    }
    if (protectedWithSelector(real, roots)) return blocked(...);
}
```

异常被逐个吞掉，`protectedWithSelector` 从未执行，`read` 对受保护文件的拦截在这段时间内静默失效。观测到的只有「普通读取通过」，看不到任何拦截提示。

## 测试覆盖的缺口

修复前 `deny-mnemopi-grep.test.ts` 只解构一个工厂：

```ts
const { createGrepGuard } = await loadLegacyPiModule(EXTENSION_PATH) as typeof import("../extensions/deny-mnemopi-grep.ts");
```

`createReadGuard` 没有对应用例，因此上面的静默失效在测试里不可见；若已有「拒绝读取受保护数据库」的用例，该缺口会在用例失败时直接暴露。

本次补充的解构与用例：

```ts
const { createGrepGuard, createReadGuard } = await loadLegacyPiModule(EXTENSION_PATH) as typeof import("../extensions/deny-mnemopi-grep.ts");
```

新增用例名：`read 阻断数据库及别名并允许普通文件`。

覆盖两侧：数据库主文件、`-wal`、`-shm`、`-journal`、`.corrupt-*`、`${historyDb}:messages:1-3` 表选择器、`file://` 形式、与安全文件拼接的多路径、指向数据库的 symlink；以及普通 md 文件、普通目录、缺失路径、`skill://omp` 内部 URL 均应放行。

同步清单位于 `manifest.json` 的 `omp-antigravity-extension-tests` 条目，其 `include` 增加了 `deny-mnemopi-grep.test.ts`。

## 验收

```bash
bun --no-env-file test /home/cpf/.omp/agent/extension-tests/agy-sensitive-guard.test.ts /home/cpf/.omp/agent/extension-tests/deny-mnemopi-grep.test.ts omp/agent/extension-tests/agy-sensitive-guard.test.ts omp/agent/extension-tests/deny-mnemopi-grep.test.ts
```

输出：

```text
bun test v1.4.5 (a7733435c)

 60 pass
 0 fail
 220 expect() calls
Ran 60 tests across 4 files. [2.07s]
```

同一轮验收中，原始三个读取目标经扩展真实回调返回 `undefined`（放行）：

```text
ALLOW wiki/index.md
ALLOW raw
ALLOW wiki
```

来源与仓库四组文件逐一按字节比较一致，且不含 symlink。

提交：`75261c5d95`。

## 边界

`resolveReadPath` 由同步改为异步的版本与时间未查到；仓库内只有当前安装版本 19.4.0 的定义，扩展在旧版本上的行为未实测。修复只作用于上述三处，其他未核对的调用点不在本次范围。

修复写入的是本机来源文件，已运行的 OMP 进程仍持有旧扩展代码，需要重启后才会加载新逻辑。
