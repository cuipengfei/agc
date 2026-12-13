# OMP 19.6.0：`ProviderHooks.stream` 原位覆盖，以及改写 `model.api` 对按 api 判定逻辑的破坏

> Source: 本机 OMP `19.6.0` 安装包 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-ai/src/provider-hooks.ts`、`pi-ai/src/stream.ts`、`pi-ai/src/api-registry.ts`、`pi-ai/src/providers/antigravity-cli.ts`、`pi-coding-agent/src/config/model-registry.ts`、`pi-coding-agent/src/extensibility/extensions/types.ts`、`pi-coding-agent/src/sdk.ts` 直读；本机扩展 `/home/cpf/.omp/agent/extensions/antigravity-schema-adapter.ts` 与其测试 `/home/cpf/.omp/agent/extension-tests/antigravity-schema-adapter.test.ts`；`bun -e` 与 `bun test` 实测输出；2026-12-13
> Collected: 2026-12-13
> Published: Unknown

## `ProviderHooks` 的契约原文

`pi-ai/src/provider-hooks.ts` 文件头注释：

> Provider hooks: request adapters an embedder installs in place of a provider's built-in ones, keyed by provider id.
>
> A hooked provider's models keep their `api`, so option mapping, catalog policy, credentials, and every api-keyed consumer behave as before; only the wire call changes. The coding agent installs hooks from extension `registerProvider` configs.

接口只有两个成员，均可省略；省略的成员保留内置适配器：

```ts
export interface ProviderHooks {
	stream?(model: Model<Api>, context: Context, options: StreamOptions): AssistantMessageEventStream;
	generateImage?(model: Model<Api>, request: ImageGenerationRequest, options: ImageGenerationOptions): Promise<ImageGenerationResult>;
}
```

`setProviderHooks(provider, hooks | undefined)` 安装或还原；`getProviderHooks(provider)` 读取。

## 分发顺序（`pi-ai/src/stream.ts`）

`stream()` 中，provider hook 排在 custom API registry 之前：

```ts
// A provider hook owns every request to the provider, ahead of api-level dispatch.
const hooks = getProviderHooks(model.provider);
if (hooks?.stream) {
    const prepared = prepareProviderRequest(model, requestOptions as StreamOptions);
    return hooks.stream(prepared.model, context, { ...prepared.options, apiKey: ... });
}
// Check custom API registry first (extension-provided APIs like "vertex-claude-api")
const customApiProvider = getCustomApi(model.api);
```

`streamSimple()` 中同样是先走 hook，且注释明确“保留该 api 的选项映射”：

```ts
// A hooked provider keeps its api's option mapping; stream() then hands the request to the hook.
if (getProviderHooks(model.provider)?.stream) {
    const providerModel = getProviderDefinition(model.provider)?.prepareModel?.(model) ?? model;
    const apiKey = ...;
    return streamUnguarded(providerModel, context, mapOptionsForApi(providerModel, requestOptions, apiKey));
}
```

`mapOptionsForApi` 的 `case "antigravity-acp"` 会计算 `reasoning` 并返回 `{ ...base, cwd: options?.cwd, reasoning }`，因此 hook 收到的 `options` 已带映射后的 `reasoning`。

## 部分注册的合法性

`ExtensionAPI.registerProvider(name, config)` 的 `ProviderConfig` 继承 `stream` / `generateImage` / `webSearch` / `discoverModels` / `rules` / `credentials`；`api` 只在注册 `streamSimple` 时必填：

```ts
if (config.streamSimple && !config.api) {
    throw new Error(`Provider ${providerName}: "api" is required when registering streamSimple.`);
}
```

`ModelRegistry.#registerProvider` 中，`config.stream` 走 `setProviderHooks(providerName, hooks)`，与 `streamSimple` 的 `registerCustomApi` 是两条路径。

## 实测：`streamSimple` 经 hook 分发时保留 api 与 reasoning

用真实 `ModelRegistry` 与 catalog 中的 `antigravity-cli` 模型（`api: "antigravity-acp"`, `reasoning: true`）注册 `{ stream }` 后调用 `streamSimple(..., { reasoning: "high" })`，包装 hook 观测到的入参为 `api: "antigravity-acp"`、`reasoning: "high"`，随后进入 `streamAntigravityCli` 并因缺少登录凭据报 `Antigravity CLI requires sign-in`。模型对象未被改写。

## 按 api 判定的宿主逻辑：`antigravityCliReplayedDigests`

`pi-ai/src/providers/antigravity-cli.ts`：

```ts
export function antigravityCliReplayedDigests(
	model: Model | undefined,
	sessions: ReadonlyMap<string, ProviderSessionState>,
	sessionId: string,
): ReadonlySet<string> | undefined {
	if (model?.api !== "antigravity-acp") return undefined;
	for (const [key, state] of sessions) {
		if (state instanceof AgyHost && isSessionKey(key, sessionId)) return state.replayedDigests();
	}
	return undefined;
}
```

`pi-coding-agent/src/session/session-maintenance.ts` 的 `#thinkingWire()` 用它的结果决定 `/shake` 是否跳过活跃 `antigravity-cli` 会话已持有的 `thinking` 块：

```ts
agyDigests: antigravityCliReplayedDigests(model, sessions, this.#host.sessionId()),
```

`#thinkingSavings()` 在 `wire.agyDigests?.has(...)` 为真时返回 `undefined`，即不删。

## 旧形态与失效后果

迁移前 `antigravity-schema-adapter.ts` 的注册：

```ts
const api = "antigravity-schema-compat";
pi.registerProvider("antigravity-cli", {
    api,
    streamSimple(model, context, options = {}) { /* ... */ },
});
pi.on("before_agent_start", async (_event, ctx) => {
    if (ctx.model?.provider !== "antigravity-cli" || ctx.model.api === api) return;
    if (!await pi.setModel({ ...ctx.model, api })) throw new Error("Antigravity credentials are unavailable");
});
```

后果：会话内模型对象的 `api` 变成 `"antigravity-schema-compat"`，`antigravityCliReplayedDigests()` 第一行即返回 `undefined`，`/shake` 不再跳过 `thinking`，在本机会话里出现单次 `/shake` 删除 30 至 101 个 `thinking` 块的情况（计数来自会话 JSONL 的 `shake-delta-v1` 条目）。

## 迁移后形态

```ts
pi.registerProvider("antigravity-cli", {
    stream(model, context, options) {
        const target = model.provider === "antigravity-cli";
        return streamAntigravityCli(
            model as Model<"antigravity-acp">,
            target ? { ...context, tools: projectAntigravityTools(context.tools) } : context,
            options as AntigravityCliOptions,
        );
    },
});
```

不再有 `before_agent_start` 与 `setModel`，`model.api` 保持 `"antigravity-acp"`。

## 可空枚举仍需投影

`bun -e` 对 `normalizeSchemaForMCP(toolWireSchema(tool))` 的实测输出（`anyOf: [enum, null]` 形态）：

```json
{"type":"object","properties":{"topic":{"enum":["general","news",null],"type":["string","null"]},"search_depth":{"enum":["basic","advanced","fast","ultra-fast",null],"type":["string","null"]}}}
```

即 `19.6.0` 仍会把 `null` 放进 `enum`，schema 投影不能下线，只是不再需要改 `api`。

## 验证结果

- `bun test` 覆盖 `antigravity-schema-adapter.test.ts`、`antigravity-prompt-adapter.test.ts`、`antigravity-web-search.test.ts`、`agy-sensitive-guard.test.ts`：47 pass、0 fail、229 个断言。
- `bunx biome lint` 两个改动文件：0 errors、0 warnings。
- 用 `agc_sync.pull.run` 只对 `omp-extensions` 与 `omp-antigravity-extension-tests` 两条清单定向同步；`./sync.py status` 两个副本条目变为 `unchanged`，工作树只有这两个文件被修改。

## 证据边界

- `ProviderHooks` 的注释、分发顺序与 `registerProvider` 校验均来自 19.6.0 安装包源码直读，未在 19.6.0 之前的版本核对。
- `streamSimple` → hook 的实测只覆盖 `antigravity-cli` 一个 provider、一个模型，且因无凭据在进入 `streamAntigravityCli` 后即报错，未完成真实 ACP 请求。
- `/shake` 删除 `thinking` 的块计数来自会话 JSONL 的 `shake-delta-v1` 记录，不是对 `agy` 侧上下文的测量。
- 迁移后尚未在新的 OMP 进程里跑真实长会话验证 `thinking` 保留效果。
