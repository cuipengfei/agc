# OMP `registerTool` 的 `loadMode: "essential"` 与独立搜索工具边界

> Source: 本机安装 `@oh-my-pi/pi-coding-agent 19.4.8` `src/extensibility/extensions/types.ts:1134-1166`；`~/.omp/agent/extensions/antigravity-web-search.ts:46-55` 与 `~/.omp/agent/extension-tests/antigravity-web-search.test.ts:83-88`，2026-12-07 至 12-08 直读
> Collected: 2026-12-08
> Published: Unknown

## `ToolDefinition` 字段约束

`packages/coding-agent/src/extensibility/extensions/types.ts:1134-1166` 定义了 `pi.registerTool()` 的注册字段：

- `loadMode?: ToolLoadMode`（`:1148-1150`）：源码注释明确写出 `Extension tools default to "discoverable"; set "essential" to stay top-level.`。需要模型无需先执行工具发现即可直接调用的扩展工具（例如 `antigravity-web-search.ts` 注册的 `agy_web_search`），必须显式配置 `loadMode: "essential"`。
- `approval?: ToolApproval`（`:1155-1157`）：省略时默认值为 `"exec"`；只读检索类扩展工具须显式标注 `approval: "read"`。

## 本机 `antigravity-web-search.ts` 的注册方式与测试边界

- `~/.omp/agent/extensions/antigravity-web-search.ts:46-55` 注册 `{ name: "agy_web_search", label: "Antigravity Web Search", approval: "read", loadMode: "essential", parameters: Type.Object({ query: Type.String({ minLength: 1, maxLength: MAX_QUERY }) }) }`。
- `~/.omp/agent/extension-tests/antigravity-web-search.test.ts:83-88` 通过真实 `@oh-my-pi/pi-coding-agent/extensibility/plugins/legacy-pi-compat` 的 `loadLegacyPiModule` 加载扩展并断言 `registered.name === "agy_web_search"`、`registered.approval === "read"`、`registered.loadMode === "essential"`。
