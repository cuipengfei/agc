# Bun 1.5.0 下 `antigravity-prompt-adapter.ts` 惰性 `Bun.resolveSync` 触发报错与修复摘录

> Source: 本机 OMP v19.8.4 / Bun 1.5.0 运行报错、全量扩展扫描与修复后验证
> Collected: 2026-12-19
> Published: 2026-12-19

## 1. 运行期报错原文

在 OMP 切换到 `antigravity-cli` 模型触发 `before_agent_start` 钩子、且系统提示词包含 `## functions\n\nnamespace functions {` 时，抛出错误：

- `Error: Extension "/home/cpf/.omp/agent/extensions/antigravity-prompt-adapter.ts": The argument 'filename' must be a file URL object, file URL string, or absolute path string. Received 'omp-legacy-pi-bundled:@oh-my-pi/pi-coding-agent'`

## 2. 触发位置与未在启动期暴露的原因

- 源码位置：`/home/cpf/.omp/agent/extensions/antigravity-prompt-adapter.ts` 第 58–61 行，位于 `stripToolInventory()` 函数内部。
- 原实现：惰性初始化 `parse ??= createRequire(Bun.resolveSync("@oh-my-pi/pi-coding-agent", path.resolve(process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"), "install/global")))("@babel/parser").parse`。
- 未在启动探针暴露的原因：该调用不在模块顶层，只在运行期 `before_agent_start` 回调命中 `TARGET_PROVIDER = "antigravity-cli"` 且系统提示词包含 `INVENTORY_START` 时才执行。

## 3. 全量用户扩展扫描

- 扫描范围：`/home/cpf/.omp/agent/extensions/*.ts` 与 `/home/cpf/.omp/.pi/extensions/*.ts`（共 16 个活跃 `.ts` 扩展），检索 `resolveSync`、`require.resolve`、`pi-natives` 与动态 `import(`。
- 扫描结果：仅 `/home/cpf/.omp/agent/extensions/antigravity-prompt-adapter.ts` 第 58 行残留未修复的 `Bun.resolveSync` 调用，其余用户扩展无同类隐患。

## 4. 修复与验证记录

- 修改内容（`/home/cpf/.omp/agent/extensions/antigravity-prompt-adapter.ts` 第 58–64 行）：去掉 `Bun.resolveSync("@oh-my-pi/pi-coding-agent", ...)`，改为直接拼接 `install/global/node_modules/@oh-my-pi/pi-coding-agent/package.json` 传给 `createRequire`，存入 `hostRequire` 后加载 `@babel/parser` 的 `parse`。
- 冒烟验证：模拟 `before_agent_start` 传入 `antigravity-cli` 与含生成的 `namespace functions` 块及代码块示例的系统提示词，确认 `@babel/parser` 正常解析并移除生成块、保留代码块示例与短语改写（`SMOKE TEST PASSED`）。
- OMP 加载探针：`PI_DEBUG_STARTUP=1 omp --no-extensions -e /home/cpf/.omp/agent/extensions/antigravity-prompt-adapter.ts --unknown-flag-probe </dev/null` 输出 `importModule:done` 与 `loadExtensions:done`。
- 单元测试：`bun test ~/.omp/agent/extension-tests/antigravity-prompt-adapter.test.ts`（Bun 1.5.0）结果：16 pass，0 fail，51 expect() calls。
- 同步校验：`./pull.sh` 更新 1 个文件（`omp/agent/extensions/antigravity-prompt-adapter.ts`，`updated=1 would_update=0 unchanged=105 missing=2 protected_slots=50`）。
