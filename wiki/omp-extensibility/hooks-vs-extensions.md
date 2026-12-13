# OMP Hooks vs Extensions

> Sources: OMP 18.22.0 与 18.22.2 upstream source code；OMP 19.3.0 本机扩展源码，2026-11-29；OMP 19.4.8 本机扩展源码、`inventory.ts`、`runner.ts`、`host.ts` 与 `reconcile.ts`，2026-12-07 至 12-08 直读; `types.ts:1134-1166` 与 `antigravity-web-search.ts`，2026-12-07 至 12-08；can1357/oh-my-pi v19.4.9 发布说明，2026-12-08
> Raw: [OMP Hooks vs Extensions 源码取证](../../raw/omp-extensibility/2026-09-09-hooks-vs-extensions-source.md); [OMP Extension 与 Hook 关系修正](../../raw/omp-extensibility/2026-09-09-extension-hook-relationship.md); [模型访问接口与提示词改写](../../raw/omp-extensibility/2026-11-18-before-agent-start-model-context-and-adapter.md); [自定义 provider api 与会话级模型切换](../../raw/omp-extensibility/2026-11-18-registerprovider-session-model-switch.md); [当前 Antigravity 兼容扩展](../../raw/omp-auth/2026-11-29-antigravity-compatibility-direct-probe.md); [本机兼容扩展实现与 Babel 修复](../../raw/omp-extensibility/2026-12-08-antigravity-extensions-implementation-and-babel-fix.md); [同架构 ACP 桥接项目源码对照与取舍](../../raw/ai-coding-agents/2026-12-08-antigravity-acp-bridges-audit-and-adoption.md); [OMP `registerTool` `loadMode: "essential"`](../../raw/omp-extensibility/2026-12-08-omp-registertool-essential-loadmode.md); [OMP v19.4.9 发布说明摘录](../../raw/omp/2026-12-08-omp-19-4-9-release-notes.md); [ProviderHooks.stream 与按 api 判定逻辑](../../raw/omp-extensibility/2026-12-13-provider-hooks-stream-and-api-keyed-consumers.md)
> Updated: 2026-12-13

## 结论

Extension 覆盖 HookAPI 的全部用例，并增加 `registerTool` / `registerProvider` / 更宽的 runtime context。Hook 是 legacy 兼容层，由同一个 extension runner 承载。新开发用 ExtensionAPI。

## 能力对比

| 能力 | Extension | Hook |
|---|---|---|
| `pi.on(...)` 事件 handler | ✅ | ✅ |
| `pi.sendMessage(...)` / `pi.appendEntry(...)` | ✅ | ✅ |
| `pi.registerCommand(...)` | ✅ | ✅ |
| `pi.registerMessageRenderer(...)` | ✅ | ✅ |
| `pi.exec(...)` | ✅ | ✅ |
| `pi.registerTool(...)` | ✅ | ❌ |
| `pi.registerProvider(...)` | ✅ | ❌ |
| 完整生命周期管理 | ✅ | ❌ |

## 运行时

- `--hook` 是 `--extension` 的 CLI 别名
- Hook 模块由 extension runner 加载
- 两套 factory/API 不是完全 drop-in（Extension 用 `ExtensionAPI`，Hook 用 `HookAPI`）

## 选型

- **新开发 → ExtensionAPI**
- **旧模块维护 → HookAPI 继续用**
- 不要声称 Extension 是 Hook 的"严格超集"——能力覆盖成立，但 API 不 drop-in

## `before_agent_start` 与模型读取

改写系统提示词的扩展通常需要在处理器里判断当前 provider。OMP 18.22.0 的 `ExtensionContext` 暴露的是属性 `model: Model | undefined`（`types.ts:814`）与查询外观 `models: ExtensionModelQuery`（`types.ts:816`），没有 `getModel()` 方法。

`ExtensionRunner.createContext()`（`runner.ts:1786`）内部确实有一个局部函数 `const getModel = model ? () => model : this.#getModel;`，但它只被 getter 属性 `model`（`runner.ts:1816-1818`）与 `models` 初始化（`runner.ts:1819`）消费，不挂到返回对象上。处理器里写 `ctx.getModel()` 会抛 `undefined is not a function`，运行时报错形态为 `Extension "<path>" error: ctx.getModel is not a function.`。

正确写法是读 getter：

```ts
if (ctx.model?.provider !== "antigravity-cli") return;
```

## 提示词改写的实现与测试

本机 `antigravity-prompt-adapter.ts` 在 `before_agent_start` 中遍历 `event.systemPrompt` 的全部元素，用 `replaceAll` 改写身份句；目标未命中时只 `logger.warn` 一次并返回 `undefined`。其他 provider 与其余提示内容原样保留。

这类处理器的测试要避开手写上下文替身。第一版测试用自造的 `{ getModel: () => ... }` 通过，真实运行立刻失败，因为替身掩盖了接口差异。可行做法是从当前安装版本解析并导入真实的 `ExtensionRunner` 与 `SessionManager`，用 `SessionManager.inMemory(...)` 构造会话，再经 `runner.createContext(model)` 取真实 `ExtensionContext`；这样 provider 分支与字段名都按宿主实现校验。

2026-12-07 至 12-08 的扩展升级把这段处理器分成两层，但都留在 `before_agent_start`。`emitContext`（`runner.ts:2905`）虽然也在 `AgyHost.step()` 之前运行，`host.ts:728`、`host.ts:864` 却对 `writer.output` 计算 `transcriptDigest`，`planTurn`（`reconcile.ts:55-60,77,116`）据此决定续接还是重放。若 `context` 钩子改写了 `assistant` 历史消息，第 N 轮结束时摘要基于未经过 `emitContext()` 的原始输出，第 N+1 轮改写后再交给 `planTurn()` 会与 `this.#ledger` 及 `payload.digest` 失配，退回 `{ kind: "fresh" }` 全量重放；`runner.ts:2945` 还会在消息被改动时清空 `contextHistoryIndex`。这是从源码路径推断的行为，本次没有编写这类钩子做真机复现，因此本机方案只改 `systemPrompt`。

删除重复工具声明时不能靠手写括号扫描。`packages/ai/src/dialect/inventory.ts:29` 的生成格式固定为 `## functions\n\nnamespace functions {\n\n…\n\n} // namespace functions`，本机扩展用精确起止标记定位、再把候选片段交给 Babel 校验。Babel 以 `sourceType: "module"` 解析内置 `eval` 工具声明会抛 `Binding 'eval' in strict mode`，改 `sourceType: "script"` 还不够，`delete`、`default` 等 JavaScript 保留字与带连字符的工具名仍无法解析；最终在只用于校验的副本上把每个 `type <name> = (` 归一化为 `type _t${index++} = (`，原始生成块只删除不改写。测试 fixture 因此加入 `eval`、`delete`、`default`、`my-tool` 四个工具名，三个相关测试文件最后一次运行为 40 pass、0 fail。

## 自定义 provider api 与会话级模型切换

替换某个 provider 的线路调用有两条路：`registerProvider(name, { api, streamSimple })` 注册自定义 api，或 `registerProvider(name, { stream })` 安装 `ProviderHooks.stream`。后者只换线路调用，模型的 `api` 保持不变，选项映射、目录策略、凭据与所有按 `api` 判定的消费者行为照旧；`stream()` 与 `streamSimple()` 都在 custom api registry 之前分派给 hook。

改 `api` 的代价是静默破坏按 `api` 判定的一整类宿主逻辑。`antigravityCliReplayedDigests()` 第一行就是 `if (model?.api !== "antigravity-acp") return undefined;`，而 `session-maintenance.ts` 用它的结果决定 `/shake` 是否跳过活跃会话已持有的 `thinking` 块；自定义 api 一上，该保护即失效。因此优先用 `ProviderHooks.stream`，只在确实需要新 api 名时才注册 `streamSimple`。

内置 api 不能覆盖；`models.yml` 的 `modelOverrides` 中 `api` 只接受已知值，不能用配置新增自定义 api。`pi.setModel` 转到 `session.setModel`，`persist` 默认为 `false`，切换只作用于当前会话；`before_agent_start` 中可按 `ctx.model?.provider` 判断再调用它，但会话级切 `api` 会改变后续所有按 `api` 判定的行为。

扩展目录由加载器自动发现（`loader.ts:725-800`、`builtin.ts:513-524`），显式配置路径不是必要条件。`streamSimple` 与 `ProviderHooks.stream` 收到的 `context.tools` 都可以在代理官方 provider 前替换；上游对应的工具投影在 `host.ts:854-858`。具体 Antigravity 案例见 [ACP provider 文章](../omp-auth/antigravity-cli-acp-provider.md)。

## `registerTool` 的发现级别与审批档位

`packages/coding-agent/src/extensibility/extensions/types.ts:1134-1166` 规定，`pi.registerTool()` 注册的扩展工具默认 `loadMode` 为 `"discoverable"`、`approval` 默认为 `"exec"`。若希望工具直接进入顶层工具面（无需模型先执行发现）且按只读工具处理，须显式指定 `loadMode: "essential"` 与 `approval: "read"`。本机 `antigravity-web-search.ts:46-55` 注册 `agy_web_search` 即采用该组合，并在 `antigravity-web-search.test.ts:83-88` 通过 `loadLegacyPiModule` 验证真实加载注册。

## 外部后台作业与外部子代理（v19.4.9）

`v19.4.9` 发布说明新增两组扩展上下文接口（本机尚未安装该版本）：`ctx.startAsyncJob()` 把扩展自有异步工作注册为原生后台作业，接入 `wait`、作业列表、取消和结果投递（#20785）；`ctx.startAgent()` 把扩展在外部运行的 agent 展示为子代理，进入花名册、Agent Hub 与 subagent HUD，支持 `wait`、`cancel`、同伴消息、操作员对话（含 RPC `steer_subagent` / `cancel_subagent`）、可选 `onFollowUp` 续跑（直到调用 `close()`）以及通过 `agent://`、`history://` 和 RPC 读取记录（#20818）。

## See Also

- [OMP Extension 与 TTSR：执行护栏的分层方法](../omp-ttsr/extension-and-ttsr-layering.md) — Extension 的具体职责与生命周期
- [OMP antigravity-cli：ACP provider](../omp-auth/antigravity-cli-acp-provider.md) — 自定义 api、会话级模型切换与可空枚举工具声明投影的实际案例
